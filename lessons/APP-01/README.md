# APP-01 · Backend service and persistence

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 1 of 4

**35 minutes** · Intermediate · Builds on [INT-01](../INT-01/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Prove that a newly started service can retrieve a record it previously acknowledged.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and SQLite. You know HTTP responses and database commits. The test calls the service inside Python, so you won’t need a running web server.

## Key idea

A backend receives requests and manages stored data. **Persistence** means the data survives the lifetime of the program that wrote it. A commit is the point at which the database accepts the change as a completed transaction.

Imagine a café order shown on a cashier’s screen. The screen can go blank without losing the order if the kitchen can still retrieve it by number. To test that promise, open a fresh screen and look up the number without re-entering the order.

Trace the lifetime of a value. A variable belongs to a running process. An in-memory database can hold many rows but usually disappears when its last connection closes. A database file can outlive both, provided the storage survives too. A useful test closes every connection and opens the same file from a new process. Replacing the host tests a different promise and may require persistent storage or recovery from a backup.

## Scenario

Field technicians log repairs from a kiosk. Tickets disappear whenever the service restarts. A technician needs to create a ticket, keep its ID and read the same record after a restart.

### How it works

```mermaid
flowchart LR
    Post[POST tickets] --> Service
    Get[GET by ID] --> Service
    Service --> File[(SQLite file)]
    Restart[Fresh service] --> File
```

A request handler can be replaced while the database survives. Use a file on persistent storage, commit before reporting success and return a stable ID. The Web Server Gateway Interface (WSGI) is a convention for passing web requests to Python applications. Here `call` plays the server. It passes a dictionary to `app` and collects the HTTP status and response bytes in memory. This tests the request logic without a network.

## Worked example

1. Send `POST /tickets` with an empty object `{}`. The kiosk gets `400 Bad Request` because there is no title. No ticket was created.
2. Send `{"title": "Door"}` to the same address. The service writes to `jobs.db` and returns `201 Created` with ticket ID 1.
3. Start a fresh service using that file. Ask for `GET /tickets/1`. Receiving `200 OK` with ID 1 and title “Door” confirms the record survived the restart.

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. The test gateway sends complete, small JSON bodies. The temporary file survives both service instances and disappears when the script finishes.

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

## Field case

### A repair saved twice after a kiosk lost Wi-Fi

At a rail depot, one completed brake inspection should create one work order. At 08:14 the kiosk submits work for axle 3. The service commits order 901. The connection drops before the kiosk gets a response. At 08:15 the technician presses Save again. From the kiosk's perspective the first request could also have failed *before* commit.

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

### 1. Quick check

A POST request returns 201. What evidence would make you confident the record survives a restart?

<details>
<summary>Check your reasoning</summary>

Keep the returned ID. Start a fresh service against the same persistent storage and read the record by ID. Compare the saved contents with the original request.

</details>

### 2. Hands-on task

Test a mistaken storage setting in five minutes.

1. In your copy of `demo.py`, leave the first `app = service(path)` alone. Change only the second one to `app = service(Path(tmp) / "empty.db")`.
2. Predict the status and response body for ticket 1. Run the file and inspect the failing check. Temporarily print `found` above its assertion if needed.
3. Update the expected `found` tuple and rerun. Then restore the original path and assertion together. Explain why the two results differ.

<details>
<summary>Check your work</summary>

Expect 404. Verify the configured storage location before declaring data loss. Reopening the original file restores the ticket.

With the empty file, `found` is `("404 Not Found", {"error": "missing"})`. The temporary directory lasts only for one run. Test both service instances inside that run.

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

“The same file preserved ticket 1. Platform operations should test volume retention during an actual host replacement.”

## Sources

- [PEP 3333](https://github.com/python/peps/blob/main/peps/pep-3333.rst) defines the WSGI application interface.
- [Python wsgiref](https://github.com/python/cpython/blob/3.12/Doc/library/wsgiref.rst) documents default values for test requests.
- [Python SQLite](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) covers file-backed connections and transaction handling.
- [PostgreSQL INSERT](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ref/insert.sgml) describes conflict targets and the behavior of ON CONFLICT DO NOTHING. Comparing the original payload is an application decision.

---

[Customer applications](../../topics/APP.md) · [Frontend state and accessible interaction →](../APP-02/README.md)
