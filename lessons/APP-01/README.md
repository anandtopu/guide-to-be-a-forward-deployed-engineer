# APP-01 · Backend service and persistence

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 1 of 4

**45 minutes** · Intermediate · Builds on [INT-01](../INT-01/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Prove that a newly started service can retrieve a record it previously acknowledged.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Read an HTTP request and its response, and say what the methods GET and POST and the status codes 200, 201, 400 and 404 mean. [INT-01](../INT-01/README.md#key-idea) teaches this.
- Explain what a transaction and a commit are, and what Python’s `with db:` block does to a SQLite connection. [DAT-03](../DAT-03/README.md#how-it-works) teaches this.
- Read a short SQL statement that creates a table, inserts a row or selects one. [DAT-02](../DAT-02/README.md) covers it.
- Run a Python file from a terminal and read a function that uses a dictionary and `try` with `except`. [ENG-01](../ENG-01/README.md) covers the terminal. Sections 8.1 to 8.3 of the [Python tutorial on errors](https://docs.python.org/3/tutorial/errors.html) cover `try`.

You need Python 3.10 or later, which includes SQLite. The test calls the service inside Python, so nothing here uses a network.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Backend.** The part of an application that runs on a server, away from the user’s screen. It receives requests, applies the rules and stores the data. New in this lesson.
- **Persistence.** Keeping data so that it is still there after the program that wrote it has stopped. New in this lesson.
- **Process.** One running copy of a program. When it stops, everything it kept in memory is gone. Taught in [OPS-01](../OPS-01/README.md).
- **Commit (database).** The step that makes a transaction’s changes permanent and visible to everyone. Taught in [DAT-03](../DAT-03/README.md).
- **Handler.** The function a service runs for one incoming request. It reads the request and decides the response. New in this lesson.
- **WSGI.** The Web Server Gateway Interface, a Python convention for how a web server passes a request to application code and gets the response back. New in this lesson.
- **Tenant.** One customer, site or team whose data must stay separate from every other one’s inside a shared system. Taught in [SEC-03](../SEC-03/README.md).
- **Audit trail.** A list of who changed what and when. Entries are only ever added, so the list can be trusted later. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A program inserts a row inside a transaction and crashes before the commit. A second program then opens the same database. Does it see the row?</summary>

No. A transaction that never committed is rolled back, so the row was never stored. This lesson depends on that rule. If it was new, reread [How it works in DAT-03](../DAT-03/README.md#how-it-works).

</details>

<details>
<summary>2. A kiosk sends POST /tickets and the response starts with 400. Was a ticket created, and which side has to change something?</summary>

No ticket was created. A status code that starts with 4 means the server refused what the client sent, so the kiosk must correct the request. If you were unsure, reread the [key idea of INT-01](../INT-01/README.md#key-idea).

</details>

**Pick your path.** New to backend work: read in order. Know what a commit and a request handler are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Imagine a café order shown on a cashier’s screen. The screen can go blank without losing the order if the kitchen can still find it by its number. The order lives in the kitchen’s records. The screen was only showing it.

A **backend** is the kitchen of an application. It is a program on a server that receives requests, applies the customer’s rules and manages the stored data. **Persistence** means the data survives the program that wrote it. A **commit** is the point at which the database accepts a change as a completed transaction. A backend makes one promise above all others: once it has told you a record is saved, it can find that record again later, even if the program has been stopped and started in between.

To test that promise, do what you would do in the café. Switch the screen off, open a fresh one and look up the order number without entering the order again.

It helps to ask of every value: where does it live, and what ends its life?

| Where the value lives | What ends its life | Survives a restart of the service? |
| --- | --- | --- |
| A Python variable or dictionary | The process stops | No |
| A SQLite database opened as `:memory:` | The connection that opened it closes | No |
| A database file on the machine’s disk | The disk or the machine is replaced | Yes |
| A database file on storage that outlives the machine | That storage is deleted | Yes, and it survives a replaced machine too |

A **process** is one running copy of a program. Restarting a service ends one process and starts another. The new process begins with empty memory. Only what was written to storage outside the process is still there.

The machine that runs the service is often called the **host**. Storage kept apart from any one host, which a new host can attach to and read, is called a **persistent volume**. That is the last row of the table above. Attaching it is called mounting.

A customer cares because the failure is silent. The technician sees “Saved”. The work order is gone the next morning. Nobody finds out until a repair is missed, and then nobody can say which other records were lost.

Two different promises hide behind the word “saved”. The first is that the record survives a restart of the program. This lesson tests that one. The second is that the record survives the loss of the machine. That needs storage that outlives the machine, or a backup you have restored at least once. Be clear with the customer about which promise you tested.

## Scenario

Field technicians log repairs from a kiosk in a workshop. The kiosk sends each repair to a small service, which answers with a ticket number. Tickets disappear whenever the service restarts, and it restarts every night for updates.

The workshop manager says: “My technicians type the repair once. When the screen says saved, I need it to still be there tomorrow. Show me that it is.” You succeed when a technician can create a ticket, keep its ID and read the same record after the service has been restarted. Every name and number in this lesson is fictional, except in the linked real case and the sources.

Here is what the kiosk shows for each answer the service can give.

| Service answers | Kiosk screen | What the technician does next |
| --- | --- | --- |
| 201 Created with an ID | “Saved as ticket 1” | Moves to the next repair |
| 400 Bad Request | “Add a title for the repair” | Fills in the title and saves again |
| 404 Not Found on a lookup | “No ticket with that number” | Checks the number |
| Nothing, because the connection dropped | “Not confirmed yet” | Must not assume either way. The [field case](#field-case) covers this |

### How it works

#### Step 1. A request arrives at a handler

The kiosk sends an HTTP request, as in INT-01. The service runs one function for it, called a **handler**. The handler looks at the method and the path. `POST /tickets` means “create a ticket”. `GET /tickets/1` means “read ticket 1”. Anything else gets 404.

You do not need a network to test a handler. Python has a convention called the **Web Server Gateway Interface**, or WSGI. A real web server turns each request into a dictionary and calls your application function with it. In this lesson a small function named `call` plays the web server. It builds the dictionary, calls the application and collects the status and the response bytes in memory. The handler cannot tell the difference, so the test exercises the real request logic.

#### Step 2. Check the input before writing

The handler reads the JSON body and looks for a title. Checking input against the rules is called **validation**. If the title is missing, empty or not text, the handler answers 400 and writes nothing. A kiosk screen may check the same thing first, to give faster feedback. The backend still checks, because it cannot know that every request comes from a well-behaved screen.

The handler also removes spaces from both ends of the title before it stores it. Putting a value into one standard form before you store or compare it is called **normalization**, which [ENG-02](../ENG-02/README.md) teaches. It matters later, when the service has to decide whether two requests ask for the same thing.

#### Step 3. Write, commit, then answer

The order of these three steps is the whole lesson.

1. Insert the row inside a transaction.
2. Commit. Python’s `with db:` block commits when the block ends without an error and rolls back if an error escapes it.
3. Only then build the 201 response with the new ID.

An answer sent to the client is called an **acknowledgement**. An acknowledged record is one the service has said it saved. If the service acknowledged before the commit and then crashed, the technician would hold a ticket number for a row that was never stored.

The insert and its commit are **atomic**. An atomic step happens completely or not at all, and no other request can see it half done. That is what a transaction gives you.

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> Rejected : title missing
    Received --> Written : insert runs
    Written --> Committed : commit succeeds
    Written --> Discarded : crash or error
    Committed --> Acknowledged : reply reaches kiosk
    Committed --> Unknown : reply is lost
    Rejected --> [*]
    Discarded --> [*]
    Acknowledged --> [*]
    Unknown --> [*]
```

The diagram follows one create request. A request with no title is rejected and nothing is stored. Otherwise the insert runs. From there a crash or an error discards the row, and a successful commit keeps it. After the commit there are still two endings. The reply reaches the kiosk and the ticket is acknowledged, or the reply is lost and the kiosk does not know what happened. Notice that Committed comes before Acknowledged. There is no arrow from Written to Acknowledged.

#### Step 4. A restart is a new process reading old storage

After a restart, a new process opens the same database file. It has no memory of earlier requests. Everything it knows about ticket 1 comes from the file.

```mermaid
flowchart LR
    Kiosk[Kiosk] -->|POST tickets| A[Service before restart]
    A -->|insert and commit| File[(jobs.db on disk)]
    Kiosk -->|GET ticket 1| B[Service after restart]
    B -->|select| File
```

The diagram shows the kiosk talking to two copies of the service at different times. The first copy inserts a row into the file `jobs.db` and commits. The second copy, started later, selects the row from the same file. The two copies never talk to each other. The file is the only thing they share.

#### Step 5. Test the promise from outside

A useful test closes every connection, builds a fresh service on the same file and reads the ticket by the ID the client kept. It also asks for a ticket that was never created and expects 404, so you know the service is not answering 200 to everything.

Replacing the machine tests a different promise. It may need storage that outlives the machine, or recovery from a backup.

#### What this small service leaves out

The lesson’s service has one table and trusts every caller. A service for a real customer also has to know who is asking. You will meet these four words on every project. Each is taught in full elsewhere.

| Word | Plain meaning | In the workshop |
| --- | --- | --- |
| **Session** | The service’s record that this person has already signed in, so they are not asked on every request | The technician signs in at the start of a shift |
| **Role** | A named set of things a person may do | A technician may create tickets. A supervisor may also close them |
| **Tenant** | One customer or site whose data is kept apart from the others | Each depot sees only its own tickets |
| **Audit trail** | An add-only list of who changed what and when | Who created ticket 1 and at what time |

[SEC-02](../SEC-02/README.md) teaches sign-in and [SEC-03](../SEC-03/README.md) teaches roles and tenants. A service that has checked that a caller may act for a depot treats that depot as the caller’s authorized tenant.

One more idea appears in the field case. When a reply is lost, the client cannot tell whether its request was stored. If the client gives each operation its own reference before the first attempt, the service can recognize a repeat. That reference is an **idempotency key**, which [INT-03](../INT-03/README.md) teaches. The Advanced exercise below adds a tenant, an idempotency key and an audit trail to this service.

## Worked example

Before you read the steps, predict two things. What does the service answer when the kiosk sends an empty object? After a restart, which values come back for ticket 1?

1. **An invalid request.** The kiosk sends `POST /tickets` with the body `{}`. The handler finds no title and answers `400 Bad Request` with `{"error": "title"}`. The table is still empty.
2. **A valid request.** The kiosk sends `{"title": "Door"}` to the same address. The handler strips spaces from the title, inserts a row and commits. The database gives the row the ID 1. The handler answers `201 Created` with `{"id": 1}`.
3. **A restart.** The script builds a fresh service from the same file. Nothing from the first service is reused.
4. **A lookup.** The kiosk sends `GET /tickets/1`. The path splits into the parts `""`, `"tickets"` and `"1"`. The fresh service selects the row with ID 1 and answers `200 OK` with `{"id": 1, "title": "Door"}`. The record survived.
5. **A lookup that should fail.** `GET /tickets/2` finds no row and answers `404 Not Found`.

| Step | Request | Rows in `jobs.db` afterwards | Response |
| --- | --- | --- | --- |
| 1 | `POST /tickets` with `{}` | none | 400, `{"error": "title"}` |
| 2 | `POST /tickets` with `{"title": "Door"}` | (1, Door) | 201, `{"id": 1}` |
| 3 | Fresh service, same file | (1, Door) | none |
| 4 | `GET /tickets/1` | (1, Door) | 200, `{"id": 1, "title": "Door"}` |
| 5 | `GET /tickets/2` | (1, Door) | 404, `{"error": "missing"}` |

```mermaid
sequenceDiagram
    participant K as Kiosk
    participant A as First service
    participant F as jobs.db
    participant B as Fresh service
    K->>A: POST tickets with no title
    A-->>K: 400 Bad Request
    K->>A: POST tickets titled Door
    A->>F: Insert row 1 and commit
    A-->>K: 201 Created with ID 1
    K->>B: GET tickets 1
    B->>F: Select row 1
    B-->>K: 200 OK with title Door
```

The diagram shows the same five steps as messages. The first service refuses the empty request without touching the file. It writes and commits row 1 before it answers 201. The fresh service has never seen the kiosk before. It reads row 1 from the file and answers 200.

Three parts of the code are worth reading closely.

- **`service(path)`** returns the application function. Calling `service(path)` a second time gives a new function that shares nothing with the first except the file path. That is how the script imitates a restart.
- **`with closing(sqlite3.connect(path)) as db`** opens a connection for one request and closes it when the request is done. Inside it, `with db:` wraps the insert in a transaction and commits it.
- **`call(app, method, path, data)`** plays the web server. It returns the status text and the decoded JSON body, so the assertions can compare whole responses.

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. The test gateway sends complete, small JSON bodies. The temporary file survives both service instances and disappears when the script finishes.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `def app(env, start):` inside `service` | A function defined inside another one. It can still use `path`, the value that `service` was given. `return app` hands the function itself back to the caller |
| `text.split("/")` | Cut the text at every slash. `/tickets/1` becomes the list `["", "tickets", "1"]` |
| `with ... as db:` | Use the thing named `db` for the indented lines, and tidy it up afterward, even after an error |
| `elif` and `else` | `elif` tests another condition when the ones above it were false. `else` runs when none of them was true |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |
| `(title.strip(),)` | A tuple with one item. The comma makes it a tuple. SQLite puts its values in place of the question marks |
| `row.lastrowid`, `.fetchone()` | The ID the database gave the new row, and the first row a `SELECT` found, or `None` |
| `json.dumps(data).encode()` | Write the data as JSON text, then turn the text into bytes, which is what a network carries |
| `io.BytesIO(raw)` | Wrap bytes so that they can be read like an open file. The handler reads its request body from it |
| `data=None` in a `def` line | A default. A caller that leaves `data` out gets `None` |
| `lambda status, headers: ...` | A small function with no name, written on one line. This one records the status |
| `b"".join(result)` | Join a list of byte pieces into one |
| `with TemporaryDirectory() as tmp:` | Make a temporary folder and delete it when the indented lines end |
| `Path(tmp) / "jobs.db"` | The path of the file `jobs.db` inside that folder |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py APP-01`.

<!-- run-example -->
```python
import io, json, sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
from wsgiref.util import setup_testing_defaults

def service(path):
    def app(env, start):
        route = env["PATH_INFO"].split("/")
        method = env["REQUEST_METHOD"]
        status, data = "404 Not Found", {"error": "missing"}
        with closing(sqlite3.connect(path)) as db:
            db.execute("CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY, title TEXT)")
            if method == "POST" and route == ["", "tickets"]:
                try:
                    body = json.loads(env["wsgi.input"].read(int(env["CONTENT_LENGTH"])))
                    title = body.get("title") if isinstance(body, dict) else None
                except ValueError:
                    title = None
                if isinstance(title, str) and title.strip():
                    with db:
                        row = db.execute("INSERT INTO tickets(title) VALUES (?)", (title.strip(),))
                    status, data = "201 Created", {"id": row.lastrowid}
                else:
                    status, data = "400 Bad Request", {"error": "title"}
            elif method == "GET" and route[:2] == ["", "tickets"] and len(route) == 3:
                row = db.execute("SELECT id,title FROM tickets WHERE id=?", (route[2],)).fetchone()
                if row:
                    status, data = "200 OK", {"id": row[0], "title": row[1]}
        start(status, [("Content-Type", "application/json")])
        return [json.dumps(data).encode()]
    return app

def call(app, method, path, data=None):
    raw = json.dumps(data).encode()
    env = {"PATH_INFO": path, "REQUEST_METHOD": method, "wsgi.input": io.BytesIO(raw),
           "CONTENT_LENGTH": str(len(raw)), "CONTENT_TYPE": "application/json"}
    setup_testing_defaults(env)
    statuses = []
    result = app(env, lambda status, headers: statuses.append(status))
    return statuses[0], json.loads(b"".join(result))

with TemporaryDirectory() as tmp:
    path = Path(tmp) / "jobs.db"
    app = service(path)
    assert call(app, "POST", "/tickets", {})[0] == "400 Bad Request"
    created = call(app, "POST", "/tickets", {"title": "Door"})
    assert created == ("201 Created", {"id": 1})
    app = service(path)
    found = call(app, "GET", "/tickets/1")
    assert found == ("200 OK", {"id": 1, "title": "Door"})
    assert call(app, "GET", "/tickets/2")[0] == "404 Not Found"
    print(found)
```

```text
('200 OK', {'id': 1, 'title': 'Door'})
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Keeping tickets in a Python dictionary or a `:memory:` database | Every test inside one run passes. Every ticket is gone after the first restart | Store them in a database file on storage that outlives the process, and add a restart test |
| Testing the “restart” with the same service object or the same open connection | The test passes even when nothing was written to the file | Build a fresh service, or start a new process, that shares only the file path |
| Writing the response inside the transaction block | The client can receive 201 before the commit has finished. A crash in that gap loses an acknowledged record | Leave the `with db:` block first, then build and send the response |
| Starting the service with a different database path after a restart | The lookup answers 404 and looks like data loss | Log the full path at startup and check the configured storage location before you declare a loss |
| Treating a passed restart test as proof against losing the machine | Tickets vanish when the host or container is replaced | Put the file on storage that outlives the machine and test a real replacement |

The third row is easy to get wrong in a real handler. While preparing this lesson, a version of the project task wrote its reply before leaving the transaction block. Stopping the process straight after the reply lost the record that the client had just been told was saved.

## Field case

### A repair saved twice after a kiosk lost Wi-Fi

At a rail depot, one completed brake inspection should create one work order. At 08:14 the kiosk submits work for axle 3. The service commits order 901. The connection drops before the kiosk gets a response. At 08:15 the technician presses Save again. From the kiosk’s perspective the first request could also have failed *before* commit.

A database-generated order number cannot identify that retry. The kiosk never received it. Give the **operation** an identity before the first attempt. Save a reference such as `K7-118` with the draft, reuse it across restarts and enforce uniqueness on `(depot_id, reference)` in storage.

| Request at depot East | What the service can establish | Reply |
| --- | --- | --- |
| K7-118, axle 3 | New reference, commit succeeds | Created 901 |
| K7-118, axle 3 | Same normalized inspection fields | Existing 901 |
| K7-118, axle 4 | Reused reference with different work | Conflict, review draft |

An atomic insert with a uniqueness check settles simultaneous attempts. On conflict, read the original within the authorized depot and compare the fields. Silently overwriting axle 3 would erase inspection history.

**Test the design.** Two technicians inspect the same axle independently. Would a unique key on depot and axle alone work?

<details>
<summary>Compare the records that should survive</summary>

Keep two orders with distinct operation references. A retry repeats one inspection. A second inspection is a new event even if every measured value is identical. After restarting the service, look up both references and replay the first. Expect two rows and the original number for the replay.

</details>

## Practice

### 1. Basic · Name the evidence for a restart claim

A POST request returns 201. What evidence would make you confident the record survives a restart?

<details>
<summary>Check your reasoning</summary>

Keep the returned ID. Start a fresh service against the same persistent storage and read the record by ID. Compare the saved contents with the original request.

</details>

### 2. Intermediate · Point the restart at the wrong file

Test a mistaken storage setting in five minutes.

1. In your copy of `demo.py`, leave the first `app = service(path)` alone. Change only the second one to `app = service(Path(tmp) / "empty.db")`.
2. Predict the status and response body for ticket 1. Run the file and inspect the failing check. Temporarily print `found` above its assertion if needed.
3. Update the expected `found` tuple and rerun. Then restore the original path and assertion together. Explain why the two results differ.

<details>
<summary>Check your work</summary>

Expect 404. Verify the configured storage location before declaring data loss. Reopening the original file restores the ticket.

With the empty file, `found` is `("404 Not Found", {"error": "missing"})`. The temporary directory lasts only for one run. Test both service instances inside that run.

</details>

### 3. Advanced · Make a retried save return the first ticket and leave an audit trail

Allow 45 to 60 minutes. Use only the Python standard library.

This exercise turns the field case into code. It combines this lesson with the uniqueness constraint from [DAT-03](../DAT-03/README.md) and the idempotency key from [INT-03](../INT-03/README.md). Start from a copy of `demo.py` and keep its `call` function.

Change the service so that it meets these rules.

| Rule | Detail |
| --- | --- |
| Tickets belong to a depot | The routes become `POST /depots/<depot>/tickets` and `GET /depots/<depot>/tickets/<id>`. A lookup through the wrong depot answers 404 |
| A save carries a reference | The body is `{"reference": "K7-118", "title": "Brake check axle 3"}`. Both fields are required |
| A replay returns the first ticket | The same depot, reference and title answers 200 with the original ID and `"replayed": true`. No new row is written |
| A reused reference with different work is refused | The same depot and reference with another title answers 409 |
| References are unique per depot only | The same reference at another depot creates a new ticket |
| Every created ticket has one audit row | The ticket and its audit row are written in one transaction. If the audit row fails, the ticket is not stored either |

Then write a script that proves each rule, with a fresh service between the first save and the replay. To prove the last rule, give the `audit` table a `CHECK(action <> '')` constraint and build one service that writes an empty action.

Hand in the program, its output and two sentences: why the database has to enforce the uniqueness, and why a replay writes no audit row.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `db.executescript(SCHEMA)` | Run several SQL statements from one piece of text |
| `"INSERT ... " "ON CONFLICT ..."` | Two pieces of text side by side become one. It keeps long lines short |
| `done.rowcount` | The number of rows the statement changed. It is 0 when the insert was skipped |
| `route[3:4]` | A list with only the fourth part of the path, or an empty list when there is no fourth part. `route[3]` would stop with an error |
| `except sqlite3.IntegrityError:` | Catch the error SQLite raises when a write breaks a rule of the table, such as `CHECK` or `UNIQUE` |
| `service(path, action="")` | Pass a value by its name. It replaces the default `"created"` |

```python
import io, json, sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
from wsgiref.util import setup_testing_defaults

SCHEMA = """
CREATE TABLE IF NOT EXISTS tickets(
    id INTEGER PRIMARY KEY, depot TEXT NOT NULL, reference TEXT NOT NULL,
    title TEXT NOT NULL, UNIQUE(depot, reference));
CREATE TABLE IF NOT EXISTS audit(
    id INTEGER PRIMARY KEY, depot TEXT NOT NULL, ticket_id INTEGER NOT NULL,
    action TEXT NOT NULL CHECK(action <> ''));
"""


def text(body, name):
    value = body.get(name) if isinstance(body, dict) else None
    return value.strip() if isinstance(value, str) and value.strip() else None


def create(db, depot, body, action):
    reference, title = text(body, "reference"), text(body, "title")
    if not reference or not title:
        return "400 Bad Request", {"error": "reference and title"}
    with db:  # one transaction: the ticket and its audit row, or neither
        done = db.execute(
            "INSERT INTO tickets(depot, reference, title) VALUES (?,?,?) "
            "ON CONFLICT(depot, reference) DO NOTHING", (depot, reference, title))
        if done.rowcount == 1:
            db.execute("INSERT INTO audit(depot, ticket_id, action) VALUES (?,?,?)",
                       (depot, done.lastrowid, action))
    if done.rowcount == 1:  # the commit has finished, so 201 is now true
        return "201 Created", {"id": done.lastrowid}
    first = db.execute("SELECT id, title FROM tickets WHERE depot=? AND reference=?",
                       (depot, reference)).fetchone()
    if first[1] == title:
        return "200 OK", {"id": first[0], "replayed": True}
    return "409 Conflict", {"error": "reference reused", "id": first[0]}


def service(path, action="created"):
    def app(env, start):
        route = env["PATH_INFO"].split("/")
        method = env["REQUEST_METHOD"]
        status, data = "404 Not Found", {"error": "missing"}
        with closing(sqlite3.connect(path)) as db:
            db.executescript(SCHEMA)
            if route[:2] == ["", "depots"] and route[3:4] == ["tickets"]:
                depot = route[2]
                if method == "POST" and len(route) == 4:
                    try:
                        body = json.loads(env["wsgi.input"].read(int(env["CONTENT_LENGTH"])))
                    except ValueError:
                        body = None
                    try:
                        status, data = create(db, depot, body, action)
                    except sqlite3.IntegrityError:
                        status, data = "500 Internal Server Error", {"error": "not saved"}
                elif method == "GET" and len(route) == 5:
                    row = db.execute("SELECT id, title FROM tickets WHERE depot=? AND id=?",
                                     (depot, route[4])).fetchone()
                    if row:
                        status, data = "200 OK", {"id": row[0], "title": row[1]}
        start(status, [("Content-Type", "application/json")])
        return [json.dumps(data).encode()]
    return app


def call(app, method, path, data=None):
    raw = json.dumps(data).encode()
    env = {"PATH_INFO": path, "REQUEST_METHOD": method, "wsgi.input": io.BytesIO(raw),
           "CONTENT_LENGTH": str(len(raw)), "CONTENT_TYPE": "application/json"}
    setup_testing_defaults(env)
    statuses = []
    result = app(env, lambda status, headers: statuses.append(status))
    return statuses[0], json.loads(b"".join(result))


def counts(path):
    with closing(sqlite3.connect(path)) as db:
        return (db.execute("SELECT count(*) FROM tickets").fetchone()[0],
                db.execute("SELECT count(*) FROM audit").fetchone()[0])


with TemporaryDirectory() as tmp:
    path = Path(tmp) / "depot.db"
    axle3 = {"reference": "K7-118", "title": "Brake check axle 3"}
    axle4 = {"reference": "K7-118", "title": "Brake check axle 4"}
    print("1 first save  ", call(service(path), "POST", "/depots/east/tickets", axle3))
    app = service(path)  # a fresh service, as after a restart
    print("2 replay      ", call(app, "POST", "/depots/east/tickets", axle3))
    print("3 changed work", call(app, "POST", "/depots/east/tickets", axle4))
    print("4 other depot ", call(app, "POST", "/depots/west/tickets", axle3))
    print("5 wrong depot ", call(app, "GET", "/depots/west/tickets/1"))
    print("6 right depot ", call(app, "GET", "/depots/east/tickets/1"))
    broken = service(path, action="")  # the audit row breaks its CHECK rule
    new = {"reference": "K7-119", "title": "Wheel check axle 1"}
    print("7 audit fails ", call(broken, "POST", "/depots/east/tickets", new), counts(path))
    print("8 retry       ", call(app, "POST", "/depots/east/tickets", new), counts(path))
    assert counts(path) == (3, 3)
```

```text
1 first save   ('201 Created', {'id': 1})
2 replay       ('200 OK', {'id': 1, 'replayed': True})
3 changed work ('409 Conflict', {'error': 'reference reused', 'id': 1})
4 other depot  ('201 Created', {'id': 2})
5 wrong depot  ('404 Not Found', {'error': 'missing'})
6 right depot  ('200 OK', {'id': 1, 'title': 'Brake check axle 3'})
7 audit fails  ('500 Internal Server Error', {'error': 'not saved'}) (2, 2)
8 retry        ('201 Created', {'id': 3}) (3, 3)
```

A correct result has these features.

- **Line 2 comes from a fresh service.** The replay finds ticket 1 through the file, so the protection survives a restart. A set of seen references kept in memory would fail here.
- **Line 3 does not overwrite.** The stored title is still “Brake check axle 3”, as line 6 shows.
- **Line 4 creates ticket 2.** The uniqueness rule covers the pair of depot and reference, the same rule as quiz question 1.
- **Line 5 answers 404.** Ticket 1 exists, but it belongs to depot East. Answering 404 keeps one depot from learning which ticket numbers another depot has.
- **Line 7 leaves the counts at (2, 2).** The ticket insert had already run when the audit insert failed. The error left the `with db:` block, so both were rolled back. If you see (3, 2), your two inserts are in separate transactions.
- **Line 8 succeeds with the same reference.** A failed save leaves nothing behind, so the kiosk can retry safely.

Two details catch people. The code tests `rowcount`, because `lastrowid` is no sign that a row was added. After a skipped insert it is 0 on a new connection, and the ID of an earlier row on a connection that has inserted before. And the uniqueness must live in the database. A check in Python that reads first and inserts second leaves a gap in which two requests can both find nothing and both insert.

A replay writes no audit row because nothing changed. The audit trail records changes to the data. A reviewer would also ask what is missing: the caller’s identity comes from the path here, and a real service takes the depot from the signed-in session instead.

</details>

## Quiz

1. Two kiosks both send reference 58 for different depots. References are unique only within a depot. Which rule prevents duplicate saves while preserving both orders?
   - A. Make reference 58 unique across all depots
   - B. Use a unique pair of verified depot and reference
   - C. Create a new reference every time the client times out

2. When can this service safely tell the client that a new ticket was stored?
   - A. As soon as it allocates a number
   - B. Once JSON parsing succeeds
   - C. After the database commit succeeds

3. The lab passes, but replacing a host loses tickets. What should you check first?
   - A. Whether it uses the same HTTP client
   - B. Whether the new host mounts the same persistent volume
   - C. Whether the service process has the same process ID

<details>
<summary>Answers and explanations</summary>

1. **B** — The pair separates independent depots and identifies retries within each depot. A new reference on retry would lose the link to the first attempt.
2. **C** — An allocated number can still belong to a transaction that rolls back.
3. **B** — This test reopens one file. Host replacement also requires storage to remain accessible.

</details>

## Interview

Take three minutes. Score one each for identifying the commit boundary, testing a fresh instance and naming a missing production control such as authenticated account scoping.

## Handoff

Tell the workshop manager what was shown and what was not.

“The same file preserved ticket 1. Platform operations should test volume retention during an actual host replacement.”

The outcome is a ticket that survived a restart of the service. The limit is that the test reopened one file on one machine. The next action is a host replacement test, and platform operations own it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The web server changes, the handler idea stays.** Python’s own documentation warns that `http.server` is not recommended for production because it implements only basic security checks. Teams use a framework for the handlers and a separate server program to run it. Flask, Django and FastAPI are the common Python frameworks. All three published releases during 2026. Gunicorn describes itself as a WSGI server for UNIX. Uvicorn serves ASGI, an asynchronous interface whose [HTTP specification](https://asgi.readthedocs.io/en/latest/specs/www.html) says it was designed as a superset of WSGI. FastAPI builds on Starlette, which is an ASGI library. The handler you wrote here maps directly onto a route function in any of them.

**The database is usually a separate service.** SQLite’s own guidance says it works well as the database for most low to medium traffic websites. It is one file on one machine. As soon as a customer runs two copies of the service on two machines, each copy would have its own file and they would disagree. That is when teams move to a database server such as PostgreSQL, which every copy of the service connects to.

**Where the file lives decides what it survives.** Containers make this easy to get wrong, because a file written inside a container looks like any other file.

| Event | Python variable | File in the container’s own layer | File on a volume | Backup stored elsewhere |
| --- | --- | --- | --- | --- |
| The process restarts inside the same container | Lost | Kept | Kept | Kept |
| The container is replaced | Lost | Lost | Kept | Kept |
| The machine or its disk is lost | Lost | Lost | Lost, unless the volume is network storage | Kept |

Docker’s documentation says data written to a container’s own layer does not persist when the container is destroyed, and it describes volumes as the persistent store. The Kubernetes documentation says the same about files inside a container, and it defines a PersistentVolume as storage whose lifecycle is independent of any Pod that uses it. A Pod is the small group of containers that Kubernetes runs as one unit. One difference matters here. When a container crashes on Kubernetes, it restarts with a clean state, so a crash there belongs in the second row of the table, not the first.

**“Committed” has settings.** SQLite’s `synchronous` setting controls how hard it pushes each commit to the disk. Its documentation says a commit survives an application crash under every setting. With write-ahead logging and `synchronous=NORMAL`, a commit can be rolled back by a power loss or an operating system crash. Many teams accept that trade for speed. Decide it on purpose and write it down, because it changes what “saved” means.

**Team habits.**

- Run a restart test in the automated test suite, with a real second process when you can.
- Log the database location at startup, so a wrong path is visible in the first line of the log.
- Restore a backup into a scratch environment on a schedule. A backup that has never been restored is a hope.
- Give every create request an idempotency key, as [INT-03](../INT-03/README.md) teaches, so a retry after a lost reply cannot create a second record.
- Take the tenant from the signed-in session, never from a value the client can type.

**Where this lesson’s version breaks.** It opens a new connection for every request, which is slow under load. It has no sign-in. It creates its table on every request. And its restart test runs inside one process, so it cannot catch a reply sent before the commit. The project task below uses a real process for that reason.

### A real case

This case is documented platform behavior, not a single incident. Heroku is a hosting platform that runs applications in containers it calls dynos. Its Dev Center has a page named [SQLite on Heroku](https://devcenter.heroku.com/articles/sqlite3), last updated on 7 October 2026.

The page explains that SQLite keeps its data in files on disk, and that the platform’s filesystem is ephemeral. You can write to it and read from it, but its contents are cleared periodically. The page then states the consequence plainly: an application that used SQLite there would lose its entire database at least once every 24 hours. The [dynos page](https://devcenter.heroku.com/articles/dynos#ephemeral-filesystem) gives the mechanism. Each dyno gets its own filesystem with a fresh copy of the deployed code, and any files written are discarded the moment the dyno stops or restarts, including automatic restarts.

The SQLite page adds a second problem that would remain even if the disk were persistent. Each dyno would run its own copy of the database, so the dynos serving one application would hold different data. Its advice is to use PostgreSQL, a database service that lives outside the dynos.

Map that onto this lesson. On such a platform every `POST` would answer 201, and the commit would be real. The lesson’s restart test would pass on a developer’s laptop, where the file stays put. The loss would come later, at the storage layer, when the platform replaced the container. That is quiz question 3 in a real product. Take two things from it. A commit is only as durable as the storage under the file. And the test that catches this replaces the machine, so ask the platform owner what happens to the disk on a restart before you promise anything.

### Project task

Build a parcel locker log in your own workspace. It takes 60 to 90 minutes and needs only Python. Drivers at a site place parcels in lockers, and the service records each drop. The scenario is fictional. The work prepares you for [CAP-01](../CAP-01/README.md), where lost replies have to be reconciled across two accounts.

1. **Build the basic version.** Write `locker_service.py` with `http.server` and a SQLite file. It takes the database path and a port on the command line and listens on `127.0.0.1`. `POST /sites/<site>/drops` with a reference and a locker creates a drop. `GET /sites/<site>/drops/<id>` reads it. Write `restart_test.py`, which starts the service as a child process, creates a drop, stops that child, starts a new one on the same file and reads the drop.
   *Acceptance check:* the second process answers 200 with the same reference and locker. Point the second process at a different file and the same test fails with 404.
2. **Extend it.** Make a replayed reference return the first drop, refuse a reused reference with a different locker, keep sites apart and write one audit row per created drop in the same transaction.
   *Acceptance check:* three identical POST requests leave one drop and one audit row. A changed locker answers 409. A lookup through another site answers 404.
3. **Harden it.** Create a second drop and stop the child process immediately after the 201 arrives, without letting it clean up. In Python, call `kill()` on the child you started. Start a new process and read the drop. Then copy the database while the service is running with `sqlite3.Connection.backup` and count the rows in the copy.
   *Acceptance check:* the drop is still there after the kill. If it is missing, check whether your handler writes the reply inside the transaction block. The copy holds the same number of drops and audit rows as the original. You can say in two sentences which losses your test covers and which it does not.

This task was prototyped while writing the lesson, with Python 3.12 on Windows. All three checks passed once the reply was moved after the commit.

### Keep learning

- [Python `sqlite3`: how to use the connection context manager](https://docs.python.org/3/library/sqlite3.html#how-to-use-the-connection-context-manager). Read this section and the one on transaction control. It states exactly when `with db:` commits and rolls back, and that it does not close the connection. Suits an Intermediate reader.
- [Client-server overview](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview) from MDN. A gentle walk through what a server does with a request, with pictures. Suits a Basic reader who wants more background on backends.
- [The Twelve-Factor App: Processes](https://12factor.net/processes). One short page arguing that service processes should keep nothing that must persist, and that such data belongs in a backing service. Suits a Basic or Intermediate reader.
- [Appropriate uses for SQLite](https://www.sqlite.org/whentouse.html). The authors’ own account of where a single database file fits and where a database server fits better. Suits an Intermediate reader choosing storage for a pilot.
- [Persistent Volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/) in the Kubernetes documentation. Read the introduction and the lifecycle section to see how storage is kept apart from the containers that use it. Suits an Advanced reader.
- [Atomic commit in SQLite](https://www.sqlite.org/atomiccommit.html). A step-by-step account of what a database does to make a commit survive a crash or a power failure. Suits an Advanced reader.

## Sources

- [PEP 3333](https://github.com/python/peps/blob/main/peps/pep-3333.rst) defines the WSGI application interface.
- [Python wsgiref](https://github.com/python/cpython/blob/3.12/Doc/library/wsgiref.rst) documents default values for test requests.
- [Python SQLite](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) covers file-backed connections and transaction handling.
- [PostgreSQL INSERT](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ref/insert.sgml) describes conflict targets and the behavior of ON CONFLICT DO NOTHING. Comparing the original payload is an application decision.
- [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html) documents `ON CONFLICT DO NOTHING` for the SQLite used in the Advanced exercise.
- [SQLite on Heroku](https://devcenter.heroku.com/articles/sqlite3) and [Heroku dynos](https://devcenter.heroku.com/articles/dynos#ephemeral-filesystem) describe the ephemeral filesystem and its effect on a SQLite file.
- [SQLite PRAGMA synchronous](https://www.sqlite.org/pragma.html#pragma_synchronous) states which crashes a commit survives under each setting.
- [Docker storage](https://docs.docker.com/engine/storage/) and [Kubernetes volumes](https://kubernetes.io/docs/concepts/storage/volumes/) state that files in a container’s own layer are lost with the container.
- [Python `http.server`](https://docs.python.org/3/library/http.server.html) carries the warning against production use.
- [Flask](https://pypi.org/project/Flask/), [Django](https://pypi.org/project/Django/), [FastAPI](https://pypi.org/project/fastapi/), [Starlette](https://pypi.org/project/starlette/), [Gunicorn](https://pypi.org/project/gunicorn/) and [Uvicorn](https://pypi.org/project/uvicorn/) on PyPI give each project’s description and release dates.

---

[Customer applications](../../topics/APP.md) · [Frontend state and accessible interaction →](../APP-02/README.md)
