# APP-03 · Concurrent edits and optimistic UI

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 3 of 4

**45 minutes** · Intermediate · Python 3.10+ with SQLite · Builds on [APP-02](../APP-02/README.md)

**Goal.** Reject an edit based on an old version and let the operator recover their work.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Describe a screen as a set of states, each with a message and a next move. [APP-02](../APP-02/README.md#key-idea) teaches this.
- Say what a transaction is and why only one connection writes to SQLite at a time. [DAT-03](../DAT-03/README.md#scenario) teaches this.
- Read an HTTP request with headers and say what a status code in the 400s means. [INT-01](../INT-01/README.md#key-idea) teaches this.
- Read a short SQL `UPDATE` with a `WHERE` clause. The [SQLite tutorial on UPDATE](https://www.sqlitetutorial.net/sqlite-update/) covers it in a few minutes.

You need Python 3.10 or later, which includes SQLite. Nothing here uses a network.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Stale.** Describes data that was correct when it was read and may have changed since. Taught in [SYS-04](../SYS-04/README.md).
- **Transaction.** A group of changes that the database keeps together or throws away together. Taught in [DAT-03](../DAT-03/README.md).
- **Version.** A number stored with a record that goes up by one on every saved change. This lesson also calls it a revision. New in this lesson.
- **Lost update.** A saved change that disappears because someone else then saved from an older copy. New in this lesson.
- **Optimistic interface.** A screen that shows your change at once, marked as unconfirmed, while the server decides. New in this lesson.
- **ETag.** A label the server attaches to one exact version of a record it sends out. The client sends it back to show which version it read. New in this lesson.
- **Invariant.** A rule that must be true after every accepted change, such as “the bay never holds more than 12 pallets”. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. An operator pressed Save and the screen shows “Saving”. No answer has come back yet. May the screen say “Saved”?</summary>

No. The page knows only that a request left. “Saved” needs a successful answer from the service. Until then the screen is in its own state, with its own message. If that was not clear, reread the [key idea of APP-02](../APP-02/README.md#key-idea).

</details>

<details>
<summary>2. A table holds ticket 42 with version 2. A program runs an UPDATE that ends with WHERE id = 42 AND version = 1. How many rows change, and does the database report an error?</summary>

No rows change, and there is no error. An `UPDATE` that matches nothing is a normal result, so the program has to look at the count of changed rows. This lesson is built on that count. If it surprised you, read the [SQLite tutorial on UPDATE](https://www.sqlitetutorial.net/sqlite-update/) first.

</details>

**Pick your path.** New to shared editing: read in order. Know what a version check is: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

When two people read the same record, the second person to save may be unaware of the first edit. A version check lets the service spot this conflict before it writes.

Two planners open a rota at revision 6. One changes Tuesday and saves revision 7. The second edits Friday. Saving the entire old rota would undo Tuesday. Reapplying the Friday change after reviewing revision 7 can preserve both decisions.

Follow that rota on paper, first with no check.

| Moment | Rota in the database | First planner’s screen | Second planner’s screen |
| --- | --- | --- | --- |
| Both open it | Tue Ana, Fri Ben | Tue Ana, Fri Ben | Tue Ana, Fri Ben |
| First planner saves | Tue **Cy**, Fri Ben | Tue Cy, Fri Ben | Tue Ana, Fri Ben |
| Second planner saves the whole form | Tue **Ana**, Fri **Dee** | Tue Cy, Fri Ben | Tue Ana, Fri Dee |

Look at Tuesday in the last row. It is Ana again. The second planner never touched Tuesday. Their form still held the old value, and saving the form wrote it back. Nothing failed and nobody saw an error. Cy will not turn up on Tuesday.

A **lost update** is a successful change erased by a later save based on stale data. It is the quietest kind of data loss, because every single step reported success.

The cure is to give the record a **version**, a number that goes up by one on every saved change. Each screen remembers the version it read. When it saves, it says “change this, provided it is still version 6”. The service compares. If the record has moved on to version 7, it refuses and writes nothing.

There are two ways to keep people from colliding. In an **optimistic** design you let people edit in parallel and settle conflicts at save time. [DAT-03](../DAT-03/README.md#field-case) met it as optimistic concurrency control. In a **pessimistic** design the first person locks the record and everyone else waits. A database lock makes competing writes wait while a short transaction finishes, and that is fine for a few milliseconds. Holding a lock while a person considers a form can block everyone else for minutes, or until Monday if they go home. Prefer a short check at submission when collisions are uncommon and users can resolve them.

The refusal is only half of the design. The person who was refused spent time on their edit. A customer will accept “someone changed this first”. They will not accept typing a long note again. So the goal has two parts: never overwrite silently, and never throw the draft away.

## Scenario

Mei and Sam both open ticket 42. Mei assigns it to Shipping. Sam, looking at an older copy, selects Refunds. Silent overwrites make ownership unpredictable. Protect the confirmed owner and preserve Sam’s draft for review.

The support manager says: “Twice this week a ticket moved to another team and nobody knows who moved it. I want the first decision to stand until a person looks at both.” You succeed when Sam’s late save changes nothing, Sam can see Mei’s choice beside their own, and they can still act on their draft. Every name and number in this lesson is fictional, except in the linked real case and the sources.

### How it works

#### Step 1. Separate the draft from the confirmed value

Sam’s screen holds two values that are easy to mix up. The confirmed value is what the service last said is stored. The draft is what Sam has chosen and nobody has accepted yet. Keep them in two places in the code and show them as two things on the screen.

An **optimistic interface** immediately shows a proposed edit while the server decides. It feels fast because the person does not wait for a round trip. It is honest only while it carries a visible “Saving” status. The word optimistic is used twice in this lesson, for two related bets. The screen bets that the save will be accepted. The version check bets that conflicts are rare. Both need a plan for losing.

This is the life of one tab.

```mermaid
stateDiagram-v2
    [*] --> Viewing
    Viewing --> Editing : user changes a field
    Editing --> Saving : Save pressed
    Saving --> Viewing : 200 saved
    Saving --> Conflict : 412 old version
    Saving --> Unknown : no answer
    Conflict --> Viewing : draft discarded
    Conflict --> Editing : draft revised
    Unknown --> Saving : same save again
```

The diagram shows six states. A person moves from Viewing to Editing by changing a field, and to Saving by pressing Save. Three things can happen next. An acceptance returns the tab to Viewing with the new value. A refusal leads to Conflict, and from there the person either discards the draft or revises it. Silence leads to Unknown, where the draft is kept and the same save can be sent again.

| State | What Sam sees | Is the draft kept? |
| --- | --- | --- |
| Saving | “Refunds · Saving” | Yes |
| Viewing, after 200 | “Refunds · Saved” | It became the confirmed value |
| Conflict | “Not saved. Mei chose Shipping. Your choice was Refunds” | Yes, beside the confirmed value |
| Unknown | “Not confirmed yet. Your choice is still here” | Yes |

#### Step 2. Send back the version you read

Each tab keeps the version it actually read. With HTTP, the version travels in two headers. A strong `ETag` is a server-issued label for a particular representation, which means one exact copy of the record as it was sent. The client sends that label back in `If-Match`. A mismatch produces HTTP 412, meaning the required condition failed.

```text
Sam's tab reads the ticket         GET /tickets/42
The service answers                200 OK
                                   ETag: "1"
                                   {"team": "Intake"}

Sam's tab saves                    PUT /tickets/42
                                   If-Match: "1"
                                   {"team": "Refunds"}
The service answers                412 Precondition Failed
                                   ETag: "2"
                                   {"team": "Shipping"}
```

The label is for the server to understand. A client stores it and returns it unchanged. A label that starts with `W/` is weak. It says two copies mean the same without being identical, and `If-Match` never accepts it.

```mermaid
sequenceDiagram
    participant A as Mei
    participant S as Service
    participant B as Sam
    S->>A: Ticket 42 version 1
    S->>B: Ticket 42 version 1
    A->>S: Ship if version 1
    S->>A: Saved version 2
    B->>S: Refund if version 1
    S->>B: 412 reload and compare
```

The diagram shows the service sending version 1 of ticket 42 to both tabs. Mei asks for Shipping on the condition that the ticket is still at version 1. It is, so the service saves and answers with version 2. Sam asks for Refunds on the same condition. It is no longer true, so the service answers 412 and Sam’s tab has to reload and compare.

#### Step 3. Check and write in one operation

The second tab learns of the conflict because the server checks and changes the version in one operation. Checking first and writing later leaves room for another write in between. This is how it goes wrong when the service uses two separate steps.

| Order | Request from Mei | Request from Sam | Version stored |
| --- | --- | --- | --- |
| 1 | Reads version 1. It matches | | 1 |
| 2 | | Reads version 1. It matches | 1 |
| 3 | Writes Shipping | | 2 |
| 4 | | Writes Refunds | 3 |

Both checks passed and Mei’s choice is gone. The check was correct when it was made and out of date when it was used. So put the condition inside the write itself.

```sql
UPDATE tickets SET team = 'Refunds', version = version + 1
WHERE id = 42 AND version = 1
```

The database runs one such statement on a row at a time. Either the row is still at version 1 and changes, or no row matches. The program then reads the count of changed rows: 1 means saved, 0 means conflict. A count of 0 can also mean the ticket does not exist, so a real service reads the ticket afterwards to tell 412 from 404.

#### Step 4. Decide what to answer

A save can fail for different reasons, and the person needs to hear which one.

```mermaid
flowchart TD
    A[A save arrives] --> B{Does it name a version}
    B -->|No| C[428 send the version]
    B -->|Yes| D{Is that version current}
    D -->|No| E[412 with the current record]
    D -->|Yes| F{Do the business rules hold}
    F -->|No| G[422 with the reason]
    F -->|Yes| H[200 with the new version]
```

The diagram asks three questions in order. A save that names no version is refused with 428, a status code defined for this purpose. A save that names an old version gets 412 and the current record. A save that would break a business rule gets 422 and the reason. HTTP defines 422 for a request that is well formed and still cannot be carried out. Some services answer 409 here, so agree the code with whoever writes the client. Only a save that passes all three is stored.

A version check answers one question: has anyone changed this since you looked? It says nothing about who may change the ticket or whether the result makes sense. Those are separate checks, and the [field case](#field-case) shows why the last one matters.

#### Step 5. Offer a way out of the conflict

A good conflict screen shows both values, names them and asks for a decision.

| | Saved now | Your draft |
| --- | --- | --- |
| Team | Shipping, chosen by Mei at 10:02 | Refunds |
| Action | **Discard my draft** | **Review and save mine** |

If Sam chooses to save, the tab sends Refunds again with the version Sam has just reviewed. The same check applies. If a third person has saved in the meantime, Sam gets another refusal and sees that newer value too. There is no “force” button that skips the check, because it would overwrite something nobody looked at.

As in APP-02, move keyboard focus to the conflict heading, since it is the result of Sam’s own action, and announce the message in the status region.

## Worked example

Before you read the steps, predict two things. How many rows does Sam’s `UPDATE` change? Which team does the ticket show at the end?

Both tabs show **Intake** as the owner of ticket 42 at version 1. The service has already checked both operators’ access.

| Save attempt | Version the tab sends | What the database does |
| --- | --- | --- |
| Mei chooses Shipping | 1 | Finds version 1, saves Shipping and advances to version 2. The service returns 200. |
| Sam chooses Refunds | 1 | Finds no row for ticket 42 at version 1. Nothing changes and the service returns 412. |

A single SQL statement checks the version and changes the row together. Sam’s tab can now show **Shipping** as the current owner and **Refunds** as the unsaved draft.

Here is the same story as values you can check line by line.

1. **Both tabs read.** `mei, sam = read(), read()` gives both the pair `("Intake", 1)`. Each keeps its own copy.
2. **Sam starts a draft.** `draft` is `"Refunds"`. It lives in Sam’s tab. The database has not heard of it.
3. **Mei saves.** `save("Shipping", mei[1])` sends version 1. The row matches, so the count of changed rows is 1. The row becomes `("Shipping", 2)` and the function returns 200.
4. **Sam saves.** `save(draft, sam[1])` also sends version 1. The row is at version 2, so the `WHERE` clause matches nothing. The count is 0 and the function returns 412.
5. **Sam’s tab shows both.** It reads the ticket again and gets Shipping. The variable `draft` still says Refunds. The last line prints the status, the confirmed team and the draft.

| After step | Row in the database | Mei’s copy | Sam’s copy | Sam’s draft |
| --- | --- | --- | --- | --- |
| 1 | Intake, version 1 | Intake, 1 | Intake, 1 | none |
| 2 | Intake, version 1 | Intake, 1 | Intake, 1 | Refunds |
| 3 | Shipping, version 2 | Shipping, 2 | Intake, 1 | Refunds |
| 4 | Shipping, version 2 | Shipping, 2 | Intake, 1 | Refunds |
| 5 | Shipping, version 2 | Shipping, 2 | Shipping, 2 | Refunds |

Step 4 changed nothing in the database. That is the protection. Step 5 kept the last column. That is the recovery.

Save this offline simulation as `tabs.py` and run `python3 tabs.py`. In the code, `with db:` commits the change, and `result.rowcount` is the count of changed rows.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `sqlite3.connect(":memory:")` | Open a database that lives in memory and disappears when it is closed |
| `.fetchone()` | The first row the `SELECT` found, as a tuple such as `("Intake", 1)` |
| `team=?` with `(team, version)` | Each question mark is a slot. SQLite fills the slots from the tuple, in order |
| `return 200 if result.rowcount else 412` | Return 200 when the count is above zero, and 412 when it is zero |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py APP-03`.

<!-- run-example -->
```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tickets(id INTEGER PRIMARY KEY, team TEXT, version INTEGER)")
db.execute("INSERT INTO tickets VALUES(42, 'Intake', 1)")

def read():
    return db.execute("SELECT team, version FROM tickets WHERE id=42").fetchone()

def save(team, version):
    with db:
        result = db.execute(
            "UPDATE tickets SET team=?, version=version+1 WHERE id=42 AND version=?",
            (team, version))
        return 200 if result.rowcount else 412

mei, sam = read(), read()
draft = "Refunds"
assert save("Shipping", mei[1]) == 200
status = save(draft, sam[1])
assert status == 412 and read() == ("Shipping", 2)
print(status, "current:", read()[0], "draft:", draft)
db.close()
```

```text
412 current: Shipping draft: Refunds
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reading the version in one statement and updating in another with no condition | Two requests both pass the check, and one change is lost | Put `AND version = ?` in the `UPDATE` and test the count of changed rows |
| Fetching the latest version just before saving | The check always passes, so it protects nothing | Send the version that was on the screen when the person made the decision |
| Clearing the form after a 412 | The person types everything again, or gives up | Keep the draft and show it beside the confirmed value |
| Retrying a 412 automatically with the new version | The program overwrites a change that no person has seen | Show the conflict and ask. Send the reviewed version with the new attempt |
| Showing “Saved” as soon as the button is pressed | The operator walks away from a change that was refused | Show “Saving” until the service answers 200 |

## Field case

### Two harmless edits overbook a loading bay

A bay can take 12 pallets. Both planners open booking B8 at revision 9. One changes the number of trucks. The other edits pallets per truck. The controls are different, so the product manager suggests merging the changes automatically.

| Version | Trucks | Pallets per truck | Space required |
| --- | --- | --- | --- |
| Original | 2 | 4 | 8 |
| First planner’s save | 3 | 4 | 12 |
| Second planner’s draft | 2 | 5 | 10 |
| Proposed merge | 3 | 5 | 15 |

A **business invariant** is a rule that must hold after every accepted change. Here it is `trucks × pallets_per_truck ≤ 12`. Version checks catch a stale starting point. Only checking the proposed combined state catches the capacity breach.

After the first save, reject the second planner’s revision 9 edit. Load revision 10 and show “3 trucks confirmed. Applying your change to those three trucks would require 15 spaces. Only 12 are available.” Preserve the draft. When the user revises it, check capacity and expected version together on the server.

**Try a different boundary.** The bay now has two separate bookings. Each planner increases a different booking from 5 to 7 pallets. Is a version per booking enough?

<details>
<summary>Trace the competing writes</summary>

Each sees 7 + 5 = 12. Both can save their own unchanged version while the combined load reaches 14. Coordinate writes through one shared bay and time-slot record. For example, lock it inside a transaction, recompute the total, and commit only if it fits. Every writer must follow that rule.

</details>

## Practice

### 1. Basic · Say what Sam’s screen shows after the refusal

If the service reports 412 for Sam, which team owns the ticket and what should remain on Sam’s screen?

<details>
<summary>Check your reasoning</summary>

Shipping is confirmed. Show Refunds as an unsaved draft beside the newer assignment so Sam can compare them.

</details>

### 2. Intermediate · Reverse the race

Reverse the race in ten minutes.

1. In `tabs.py`, keep both initial reads. Save Refunds using Sam’s original version first. Check the returned status.
2. Store Mei’s Shipping proposal in `draft`. Attempt to save it with her original version. Predict the returned status and the result of `read()`.
3. Update the assertions and run the file. Sketch Mei’s conflict screen with separate actions for accepting or revising the current assignment.

<details>
<summary>Expected state</summary>

Sam saves Refunds at version 2. Mei sees 412, confirmed Refunds and draft Shipping. Offer “Discard draft” or “Review changes.” Require explicit confirmation before resubmitting against version 2. If both writes succeed, inspect the version predicate and increment.

</details>

### 3. Advanced · Protect a shared bay when saves race and replies get lost

Allow 45 to 60 minutes. Use only the Python standard library.

This exercise builds the second half of the field case, where two separate bookings share one bay. It adds a problem you have not met yet. Ana’s save is accepted and the reply is lost. Her tab sends the same save again. The version has moved on because of her own change, so a plain version check tells her that someone else got there first. [APP-01](../APP-01/README.md#practice) solved lost replies with a reference on every operation. Combine the two.

Bay `north` holds 12 pallets and is at version 1. It has two bookings, B8 and B9, each with 1 truck of 5 pallets. Write `save(db, bay, actor, reference, seen, booking, trucks, per_truck)`, which returns a status and some detail, and follows these rules in this order.

| Rule | Answer |
| --- | --- |
| No version was sent, so `seen` is `None` | 428 |
| This reference was already accepted with the same content | 200, with the version it created. Nothing is written |
| This reference was already accepted with different content | 409 |
| The bay is no longer at version `seen` | 412, with the current bay and all its bookings |
| The bay’s total would pass its capacity | 422, with the space needed and the capacity |
| Otherwise | Update the booking, raise the bay’s version and add one row to a `changes` table, all in one transaction. Answer 200 |

1. Keep one version on the bay, and none on the bookings.
2. Take SQLite’s write lock before you read anything, with `BEGIN IMMEDIATE`. Open connections with `isolation_level=None` so that you control the transaction yourself.
3. Print the result of these six saves in order: Ana with no version; Ana sets B8 to 1 × 7 from version 1; Ben sets B9 to 1 × 7 from version 1; Ben tries again from version 2 with a new reference; Ana repeats her accepted save exactly, still naming version 1; Ana reuses that reference for 1 × 6.
4. Prove it under a real race. Start two threads with their own connections that save at the same moment from the same version. Repeat 50 times and count the rounds with exactly one 200 and one 412.

Before you run it, write down the six statuses you expect. Hand in the program, its output and one sentence on why the check for a repeated reference comes before the version check.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and 3.14.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `with closing(connect(path)) as db:` | Use the connection for the indented lines, then close it |
| `@contextmanager` and `yield` | Turn a function into something `with` can use. The part before `yield` runs first, then the indented block, then the rest |
| `except BaseException:` and `raise` | Catch any error at all, undo the work, then pass the same error on |
| `{r[0]: r[1:] for r in rows}` | Build a dictionary from the rows. The first item is the key and the remaining items are the value |
| `{**old, booking: (trucks, per_truck)}` | A copy of the dictionary `old` with one entry added or replaced |
| `sum(t * p for t, p in wanted.values())` | Multiply each pair and add up the results |
| `(200, ...) if same else (409, ...)` | Gives the first tuple when `same` is true, and the second when it is not |
| `f"needs {needs} spaces"` | An **f-string**. Python replaces each part in braces with its value |
| `threading.Thread(target=planner, args=a)` | Prepare a second line of work that runs `planner`. `t.start()` begins it and `t.join()` waits for it to end |
| `threading.Barrier(2)` | A meeting point. `start.wait()` holds each thread until both have arrived |
| `with TemporaryDirectory() as tmp:` | Make a temporary folder and delete it afterward. `Path(tmp) / "bays.db"` is a file inside it |
| `db.executescript(SCHEMA)` | Run several SQL statements from one piece of text |
| `rounds.count([200, 412])` | How many items in the list equal `[200, 412]` |
| `[race(path, n) for n in range(50)]` | Run 50 races, with `n` going from 0 to 49, and keep every result in a list |

```python
import sqlite3, threading
from contextlib import closing, contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory

SCHEMA = """
CREATE TABLE bays(id TEXT PRIMARY KEY, capacity INTEGER NOT NULL, version INTEGER NOT NULL);
CREATE TABLE bookings(bay TEXT, id TEXT, trucks INTEGER, per_truck INTEGER, PRIMARY KEY(bay, id));
CREATE TABLE changes(bay TEXT, reference TEXT, actor TEXT, booking TEXT, trucks INTEGER,
                     per_truck INTEGER, version INTEGER, PRIMARY KEY(bay, reference));
INSERT INTO bays VALUES ('north', 12, 1);
INSERT INTO bookings VALUES ('north', 'B8', 1, 5), ('north', 'B9', 1, 5);
"""


def connect(path):
    return sqlite3.connect(path, timeout=10, isolation_level=None)


@contextmanager
def write_lock(db):
    db.execute("BEGIN IMMEDIATE")  # take the write lock before the first read
    try:
        yield
        db.execute("COMMIT")
    except BaseException:
        db.execute("ROLLBACK")
        raise


def read(db, bay):
    version = db.execute("SELECT version FROM bays WHERE id=?", (bay,)).fetchone()[0]
    rows = db.execute("SELECT id, trucks, per_truck FROM bookings WHERE bay=? ORDER BY id", (bay,))
    return {"version": version, "bookings": {r[0]: r[1:] for r in rows}}


def save(db, bay, actor, reference, seen, booking, trucks, per_truck):
    if seen is None:
        return 428, "send the version you read"
    with write_lock(db):
        first = db.execute("SELECT booking, trucks, per_truck, version FROM changes "
                           "WHERE bay=? AND reference=?", (bay, reference)).fetchone()
        if first:
            same = first[:3] == (booking, trucks, per_truck)
            return (200, f"already saved as version {first[3]}") if same else (409, "reference reused")
        current = read(db, bay)
        if current["version"] != seen:
            return 412, current
        wanted = {**current["bookings"], booking: (trucks, per_truck)}
        needs = sum(t * p for t, p in wanted.values())
        capacity = db.execute("SELECT capacity FROM bays WHERE id=?", (bay,)).fetchone()[0]
        if needs > capacity:
            return 422, f"needs {needs} spaces, bay has {capacity}"
        db.execute("UPDATE bookings SET trucks=?, per_truck=? WHERE bay=? AND id=?",
                   (trucks, per_truck, bay, booking))
        db.execute("UPDATE bays SET version=? WHERE id=?", (seen + 1, bay))
        db.execute("INSERT INTO changes VALUES (?,?,?,?,?,?,?)",
                   (bay, reference, actor, booking, trucks, per_truck, seen + 1))
        return 200, f"saved as version {seen + 1}"


def race(path, number):
    """Two planners save at the same moment from the same version."""
    with closing(connect(path)) as db:
        seen = read(db, "north")["version"]
    start, results = threading.Barrier(2), []

    def planner(name, booking):
        with closing(connect(path)) as db:
            start.wait()
            results.append(save(db, "north", name, f"{name}-{number}", seen, booking, 1, 4)[0])

    threads = [threading.Thread(target=planner, args=a) for a in (("ana", "B8"), ("ben", "B9"))]
    for t in threads: t.start()
    for t in threads: t.join()
    return sorted(results)


with TemporaryDirectory() as tmp:
    path = Path(tmp) / "bays.db"
    with closing(connect(path)) as db:
        db.executescript(SCHEMA)
        print("1 no version   ", save(db, "north", "ana", "a1", None, "B8", 1, 7))
        print("2 ana saves    ", save(db, "north", "ana", "a1", 1, "B8", 1, 7))
        print("3 ben is stale ", save(db, "north", "ben", "b1", 1, "B9", 1, 7))
        print("4 ben reapplies", save(db, "north", "ben", "b2", 2, "B9", 1, 7))
        print("5 ana retries  ", save(db, "north", "ana", "a1", 1, "B8", 1, 7))
        print("6 ref reused   ", save(db, "north", "ana", "a1", 2, "B8", 1, 6))
    rounds = [race(path, n) for n in range(50)]
    with closing(connect(path)) as db:
        version = read(db, "north")["version"]
        logged = db.execute("SELECT count(*) FROM changes").fetchone()[0]
    print("7 fifty races  ", rounds.count([200, 412]), "with one winner")
    print("8 final state  ", "version", version, "changes logged", logged)
    assert version == logged + 1 == 52
```

```text
1 no version    (428, 'send the version you read')
2 ana saves     (200, 'saved as version 2')
3 ben is stale  (412, {'version': 2, 'bookings': {'B8': (1, 7), 'B9': (1, 5)}})
4 ben reapplies (422, 'needs 14 spaces, bay has 12')
5 ana retries   (200, 'already saved as version 2')
6 ref reused    (409, 'reference reused')
7 fifty races   50 with one winner
8 final state   version 52 changes logged 51
```

A correct result has these features.

- **Line 3 returns the whole bay.** Ben sees that B8 now has 7 pallets, so he can judge his own change before he tries again.
- **Line 4 is refused for a different reason.** Ben has reviewed version 2, so the version check passes. The rule about 12 pallets does not, because 7 + 7 = 14. With a version on each booking, both changes would have been stored.
- **Line 5 is the lost reply.** Ana names version 1, which is old. The reference is recognized first, so she hears that her change is already version 2. If you see 412 here, your version check runs before the reference check, and Ana is being told that she conflicts with herself. The HTTP standard allows this answer: a server may reply with success to a failed `If-Match` when the change has already been applied, and it names a lost response as one reason.
- **Line 7 shows 50 of 50.** The write lock makes the second thread wait until the first has committed, and then its version is old. If some rounds show two 200s, look for a read that happens before `BEGIN IMMEDIATE`.
- **Line 8 adds up.** One accepted save plus 50 race winners makes 51 changes. The bay started at version 1, so it ends at 52.

The `changes` table does two jobs. It recognizes repeats, and it is an audit trail of who changed what, which answers the support manager’s question about who moved the ticket. A reviewer would also ask where `actor` comes from. In a real service it is taken from the signed-in session, never from the request.

</details>

## Quiz

1. A booking allows at most 20 boxes. One edit raises shipments from 2 to 4. Another changes boxes per shipment from 4 to 6. What should happen when combining the drafts?
   - A. Apply both because they edit different fields
   - B. Save the combined row and increment its version twice
   - C. Recheck capacity and block the combined change

2. Why put the version check inside the SQL update?
   - A. It removes the need to read the updated record
   - B. It avoids checking permissions
   - C. It prevents another writer slipping in between the check and the change

3. Another edit arrives while Sam reviews the conflict. What should a resubmission do?
   - A. Apply the same check against the version Sam reviewed
   - B. Use an unconditional write because Sam already confirmed
   - C. Overwrite the latest record after one warning

<details>
<summary>Answers and explanations</summary>

1. **C** — Each edit alone fits, but 4 × 6 gives 24 boxes. A new version number cannot make an invalid combination safe.
2. **C** — One conditional write succeeds only if the stored version still matches.
3. **A** — Reviewing one revision cannot confirm a later change the operator never saw.

</details>

## Interview

In two minutes, defend retaining a stale draft. Score one point each for the atomic check, distinct pending state, explicit review and a test with reversed arrival order.

## Handoff

Tell the support manager what was shown and what still has to be checked.

“When two people edit the same ticket, the first save stands. The second person is told, sees both choices and keeps their draft.” Ask support to verify both tab orders and confirm that a rejected edit never displays “Saved.”

The outcome is a refused late save with the draft intact. The limit is that both tabs were simulated in one script. The next action is a rehearsal with two people in two browsers, and the support lead owns it. The service owner should list every other program that writes to tickets, because one that ignores the version can still overwrite people.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The version check has many names.** You will rarely write it by hand. Most tools have it built in and leave it switched off until you ask for it.

| Where | What carries the version | What a conflict looks like |
| --- | --- | --- |
| HTTP | `ETag` and `If-Match` | 412. A server may also answer 428 when the condition is missing |
| Ruby on Rails | A `lock_version` column | `StaleObjectError` |
| SQLAlchemy, a Python database library | The `version_id_col` setting | `StaleDataError` |
| Amazon DynamoDB | A version attribute and a condition on the write | `ConditionalCheckFailedException` |
| Kubernetes | `resourceVersion` on every object | 409 |

The status code differs between products. Read the contract before you write the client.

**Catching the error is your job.** The Rails documentation says so directly: the application is responsible for dealing with the conflict by rolling back, merging or applying its own logic. It also recommends putting `lock_version` in a hidden form field. Without that, each request reads a fresh version and the check never sees that the form was old. That is the second row of the mistakes table, in a mature framework.

**Some conflicts can be retried by a program.** The DynamoDB guide shows a loop that reads the item again and repeats the write, with a limit on attempts. That is right for “take 3 from the stock”, because the instruction still makes sense on the new value. It is wrong for “set the owner to Refunds”, because a person chose that after looking at something that has changed. Ask which kind each save is.

**Front-end libraries undo the screen for you.** React has a hook named `useOptimistic`, and TanStack Query documents an `onMutate` step that saves the old value so it can be put back. Both return the screen to the confirmed value after a failure. Neither knows that the text the person typed is precious. Store the draft separately.

**There are four broad strategies.** Choose one per kind of record.

| Strategy | Good for | Cost |
| --- | --- | --- |
| Last save wins | Values nobody will miss, such as a column width | Silent loss |
| Version check | Records with few collisions and a clear owner | A person must resolve each conflict |
| Edit lock with an expiry | Long edits that cannot be merged, such as a drawing | Others wait, and someone must release forgotten locks |
| Automatic merge | Shared text and notes | Merged data can still break a business rule |

For shared text, teams often use a **CRDT**, a conflict-free replicated data type. It is a data structure designed so that copies edited separately can always be combined into the same result. Yjs is a widely used open-source library for it. It guarantees that everyone ends up with the same document. It cannot know that your bay holds 12 pallets.

**Team habits.**

- Add the version column when the table is created. Adding it later means finding every program that writes to the table.
- Count conflicts and record them. A sudden rise often means two teams now share a screen that was built for one.
- Test with two real connections and both arrival orders.
- Show who made the other change and when. Most conflicts end with a short conversation.

**Where this lesson’s version breaks.** It protects one record in one database. An import job that writes without a condition still overwrites everyone. Work done offline can be hundreds of versions behind, so a screen per conflict no longer helps.

### A real case

Wikipedia lets anyone edit the same page at the same time, so it has needed an answer to this lesson for a long time. Its help page on [edit conflicts](https://en.wikipedia.org/wiki/Help:Edit_conflict) walks through the mechanism with two editors, Alice and Bob. Both open revision 1. Bob publishes revision 2. When Alice publishes, the software sees that her text is based on revision 1. It first tries to combine the two versions line by line, and it interrupts her only if both changed the same few lines.

When it cannot combine them, Alice sees both versions, with her own text kept in a separate box. On the standard screen that box sits below the other editor’s version, a long way down on a big page. The software group at Wikimedia Germany redesigned the screen after volunteers asked for it, and its [project page](https://meta.wikimedia.org/wiki/WMDE_Technical_Wishes/Edit_Conflicts) records what they learned. Testers of an early version said it was hard to find their own changes and unclear which column would be saved. The redesign was released in November 2018 as a beta feature that editors could switch on. It shows the clashing paragraphs in pairs, the current one in yellow and yours in blue. In March 2020 it became the default on the German, Arabic and Persian Wikipedias.

One detail deserves attention. At first, the other person’s paragraph was selected in advance. Someone who pressed Publish without choosing lost their own edit. The project page says the team changed this, so that you must choose a version for every pair and get a warning if you do not. A separate [help page](https://www.mediawiki.org/wiki/Help:Paragraph-based_Edit_Conflict_Interface) still describes the older behavior, so check the wiki you use. The project page also says that no further work is planned beyond serious bugs, and that the screen does not yet suit every case.

Take three things from it. Detecting the conflict was the easy part, and the screen took several rounds of testing with users. A default choice in a conflict screen is a silent decision about whose work is lost. And combining line by line suits prose, where lines rarely depend on each other. A tool that only compares lines has no way to know that 3 trucks of 5 pallets do not fit in the bay.

### Project task

Build a shared booking page for a village hall in your own workspace. It takes 60 to 90 minutes and needs Python and a browser. Two volunteers keep the same room record, with a holder and a note. The scenario is fictional. The work prepares you for [CAP-05](../CAP-05/README.md), where an approval has to apply to the exact version a supervisor saw.

1. **Build the basic version.** Write `hall_service.py` with `http.server` and a SQLite file, listening on `127.0.0.1`. `GET /rooms/main` returns the record with an `ETag` header such as `"v1"`. `PUT /rooms/main` requires `If-Match`. Write a client script with `urllib.request` that acts as two volunteers.
   *Acceptance check:* both volunteers read `"v1"`. The first `PUT` answers 200 with `"v2"`. The second answers 412, with `"v2"` in the header and the first volunteer’s record in the body. A `PUT` with no `If-Match` answers 428.
2. **Extend it.** Serve one HTML page from the same service. Show the two fields, a status region and, after a 412, a table with “Saved now” beside “Your draft” and two buttons: “Discard my draft” and “Save my draft over this”. The second button sends the version from the 412 answer.
   *Acceptance check:* open the page in two tabs and save in the first. Save in the second. It says the change was not saved, focus is on the conflict heading and both values are visible. Now save again in the first tab, then press “Save my draft over this” in the second. You get a second conflict with the newer value. Press it once more and the draft is saved.
3. **Harden it.** Send a reference with every save and store one audit row per accepted change in the same transaction. Recognize a repeated reference before checking the version. Then start 20 threads that all save from the same `ETag` at once.
   *Acceptance check:* exactly one thread gets 200 and 19 get 412. The number of audit rows equals the number of accepted saves. Repeating an accepted save with its old `If-Match` answers 200 and adds no row. Stop the service while the page is open and press Save: the page says the change is not confirmed, and the typed text is still there.

This task was prototyped while writing the lesson, with Python 3.12 on Windows and a Chromium-based browser. All the checks passed.

### Keep learning

- [HTTP conditional requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests) on MDN. Read the part on avoiding the lost update problem, which has diagrams of two clients. Suits a Basic or Intermediate reader.
- [Optimistic Offline Lock](https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html) by David Rice, in Martin Fowler’s pattern catalog. A one-page summary that explains when to bet on conflicts being rare. Suits an Intermediate reader.
- [Optimistic locking with version number](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/BestPractices_OptimisticLocking.html) in the DynamoDB guide. A short worked version in Python with a bounded retry and an honest list of costs. Suits an Intermediate reader.
- [useOptimistic](https://react.dev/reference/react/useOptimistic) in the React reference. Read the example of a delete that fails and comes back. Suits an Intermediate reader who builds screens.
- [Local-first software](https://www.inkandswitch.com/essay/local-first/) from Ink & Switch. A long essay on tools where every device holds a full copy, and what that asks of merging. Suits an Advanced reader.

## Sources

- [MDN on ETag](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/etag/index.md) explains resource version identifiers.
- [MDN on If-Match](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/if-match/index.md) describes strong comparisons and failed preconditions.
- [PostgreSQL UPDATE](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ref/update.sgml) explains row conditions, affected row counts and RETURNING for conditional writes.
- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1) defines `If-Match` and names the lost update problem. [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html#section-3) defines 428.
- [Rails optimistic locking](https://api.rubyonrails.org/classes/ActiveRecord/Locking/Optimistic.html), [SQLAlchemy version counters](https://docs.sqlalchemy.org/en/20/orm/versioning.html), [DynamoDB optimistic locking](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/BestPractices_OptimisticLocking.html) and the [Kubernetes API conventions](https://github.com/kubernetes/community/blob/main/contributors/devel/sig-architecture/api-conventions.md#concurrency-control-and-consistency) support the table of version checks.
- [React useOptimistic](https://react.dev/reference/react/useOptimistic) and [TanStack Query optimistic updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) describe how each returns to the confirmed value after a failure.
- [SQLite transactions](https://www.sqlite.org/lang_transaction.html) documents `BEGIN IMMEDIATE`.
- [Yjs README](https://github.com/yjs/yjs/blob/main/README.md) describes the library as a CRDT implementation.
- [Help: Edit conflict](https://en.wikipedia.org/wiki/Help:Edit_conflict), [WMDE Technical Wishes: Edit Conflicts](https://meta.wikimedia.org/wiki/WMDE_Technical_Wishes/Edit_Conflicts) and [Help: Paragraph-based Edit Conflict Interface](https://www.mediawiki.org/wiki/Help:Paragraph-based_Edit_Conflict_Interface) support the real case.

---

[← Frontend state and accessible interaction](../APP-02/README.md) · [Customer applications](../../topics/APP.md) · [Streaming and cancellation →](../APP-04/README.md)
