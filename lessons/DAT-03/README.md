# DAT-03 · Transactions, constraints and isolation

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 3 of 9

**55 minutes** · Intermediate · Builds on [DAT-02](../DAT-02/README.md)

**Goal.** Make an assignment and its audit entry succeed or fail together, then distinguish a busy database from a duplicate assignment.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Use Python 3.10 or later with its built-in SQLite. The example writes a database file into a temporary folder and deletes it at the end.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Read a `SELECT` statement and say what a query result is. [DAT-02](../DAT-02/README.md#how-it-works) teaches this. You should also know that `INSERT INTO ... VALUES` adds one row, as the [worked example in DAT-01](../DAT-01/README.md#worked-example) shows.
- Say what a primary key is and what the database does with a second row that has the same key. See step 5 under [How it works](../DAT-01/README.md#how-it-works) in DAT-01.
- Read a Python `try` and `except` block and a `with` block. Sections 8.3 and 8.8 of the [Python tutorial on errors](https://docs.python.org/3/tutorial/errors.html#handling-exceptions) cover both.
- Save a Python file and run it from a terminal. [ENG-01](../ENG-01/README.md) teaches that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Transaction.** A group of changes that the database treats as one. Either all of them are kept or none are. New in this lesson.
- **Commit (database).** The step that makes a transaction’s changes permanent and visible to everyone. New in this lesson.
- **Rollback (transaction).** The step that throws away a transaction’s unfinished changes, as if they had never been made. New in this lesson.
- **Constraint.** A rule about the data that the database checks on every change, such as “this column may not be empty”. New in this lesson.
- **Connection.** One open line between a program and a database. Two people saving at once are two connections. New in this lesson.
- **Lock.** A marker the database sets while one connection is writing, so that another cannot write at the same moment. New in this lesson.
- **Isolation.** The rules for what one connection can see of another connection’s unfinished work. New in this lesson.
- **Primary key.** The column, or group of columns, whose value picks out exactly one row. Taught in [DAT-01](../DAT-01/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A table was created with the column ticket as its primary key. It holds a row for ticket 42. What happens when a program inserts another row for ticket 42?</summary>

The database refuses the second row and reports an error. The first row is unchanged. In Python the error is `sqlite3.IntegrityError`. If that surprised you, reread step 5 under [How it works](../DAT-01/README.md#how-it-works) in DAT-01.

</details>

<details>
<summary>2. A Python try block prints “one”, then raises an error, then has a line that prints “two”. Its except block prints “three”. What appears on the screen?</summary>

“one”, then “three”. When the error is raised, Python skips the rest of the `try` block and jumps to the matching `except` block. The line that prints “two” never runs. This lesson depends on where that jump lands. If it was new, read section 8.3 of the [Python tutorial on errors](https://docs.python.org/3/tutorial/errors.html#handling-exceptions).

</details>

**Pick your path.** New to transactions: read in order. Have used commit and rollback before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A ticket office has one seat left. A booking removes it from inventory and adds a passenger to the list. If the passenger record fails, the seat should become available again. That all-or-nothing rule is called **atomicity**.

A **commit** makes the changes permanent. A **rollback** undoes unfinished changes. Group the steps that must stay consistent so the database can make that decision once.

Such a group of steps is called a **transaction**. Here are the three ways the booking can end.

| What happens | Seats left | Passenger list | Acceptable? |
| --- | --- | --- | --- |
| Both steps succeed, then commit | 0 | Ana | Yes. The sale is complete |
| The passenger record fails, then rollback | 1 | Empty | Yes. It is as if nobody tried |
| The passenger record fails and there is no transaction | 0 | Empty | No. A seat is gone and nobody holds it |

The third row is the one a transaction exists to prevent. Nothing crashed and no error stayed on screen, yet the office now owns a seat it can never sell.

Now let two cashiers read “one seat left” before either has completed a sale. Both could follow the all-or-nothing rule and still sell the same seat if the database permits two bookings. Give each seat on each trip a unique booking key. Even if both screens show availability, only one booking can claim that key.

A rule like that key, one the database checks for you on every change, is called a **constraint**. You need both. The transaction guards the steps inside one sale. The constraint guards a rule that holds across every sale.

A customer cares because both failures leave records that nobody can explain. A half-finished change gives an owner with no reason beside it, or a payment with no order. A missing constraint sends two drivers to the same pickup. Each one costs a phone call, an apology and somebody’s afternoon.

## Scenario

A courier company runs a dispatch desk. Two dispatchers, working on separate screens, try to assign the same pickup, ticket 42. Compliance requires an audit reason with every assignment. A phone disconnect between the two writes must never leave an owner that nobody can explain.

The operations manager puts it this way: “Every owner on that screen must have a reason next to it. A ticket never has two owners. And when a save is refused, tell my dispatcher whether to wait a moment or to look at the ticket again.” You succeed when a failed save leaves both tables untouched, a second dispatcher is told the database is busy while the first is still saving, and the same dispatcher is told the ticket is already assigned once the first save is complete.

The desk has two tables.

| Table | One row means | Columns | Rule |
| --- | --- | --- | --- |
| `assignment` | The owner of one ticket | `ticket`, `owner` | `ticket` is the primary key, so a ticket has at most one row |
| `audit` | The reason for one assignment | `ticket`, `reason` | `reason` is `NOT NULL`, so it cannot be missing |

### How it works

Steps 1 to 3 make one save safe. Steps 4 to 6 deal with two people saving at once.

#### Step 1. A transaction is a bracket around changes

A transaction has a beginning and exactly one of two endings. Every change made in between is provisional. The connection that made the changes can see them, and nothing is final until the ending.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Open : first change
    Open --> Open : next change
    Open --> Committed : commit
    Open --> Discarded : rollback
    Committed --> [*]
    Discarded --> [*]
```

The diagram shows the life of one transaction. It starts idle. The first change opens it, and further changes keep it open. From the open state there are two exits. A commit leads to Committed, where every change is kept. A rollback leads to Discarded, where every change is thrown away. Step 3 shows how an error becomes a rollback.

In SQL the bracket is written with three words.

```sql
BEGIN;
INSERT INTO assignment VALUES (42, 'Mei');
INSERT INTO audit VALUES (42, 'shift start');
COMMIT;
```

Replace `COMMIT` with `ROLLBACK` and both rows disappear.

#### Step 2. Constraints say what may never be stored

A **constraint** is a rule the database enforces. You declare it once, when you create the table, and the database checks it on every insert and update from every program.

| Constraint | The rule | Where you have met it |
| --- | --- | --- |
| `NOT NULL` | This column must have a value | `audit.reason` in this lesson |
| `PRIMARY KEY` or `UNIQUE` | No two rows may share this value | `assignment.ticket` here, and the keys in DAT-01 |
| `FOREIGN KEY` | This value must match a row in another table | Tickets pointing at accounts in DAT-01 |
| `CHECK` | Each row must pass a test you write | The Advanced exercise below |

Here `NOT NULL` rejects the missing reason represented by Python’s `None`. A blank string would need an additional check, because an empty piece of text is still a value.

When a statement breaks a constraint, the database refuses that statement and reports an error. SQLite does not undo the statements that came before it. The assignment row from the first insert is still sitting there, provisional. Undoing it is the transaction’s job, and your program has to ask for it.

#### Step 3. Let the error end the transaction

In Python, `sqlite3.connect(...)` returns a connection. Call it `a`. `a.execute("...")` sends one SQL statement, and each `?` in the statement is a placeholder that Python fills from the values listed after it. The value `None` is stored as SQL `NULL`. The `sqlite3` module opens a transaction for you just before the first `INSERT`. You choose the ending with a `with` block on the connection.

```python
with a:
    a.execute("INSERT INTO assignment VALUES (42, ?)", (owner,))
    a.execute("INSERT INTO audit VALUES (42, ?)", (reason,))
```

The rule is short. If the block finishes normally, the connection commits. If an exception leaves the block, the connection rolls back.

```mermaid
flowchart LR
    Begin --> Assign --> Audit
    Audit -->|Reason valid| Commit
    Audit -->|Rejected| Rollback
```

The diagram shows the two writes in order, followed by a fork. If the audit row is accepted, the transaction commits and both rows are kept. If the audit row is rejected, the transaction rolls back and the assignment row goes with it.

So the error has to travel out of the block. If you catch it inside, the block ends normally, and Python commits whatever is there.

```python
with a:
    a.execute("INSERT INTO assignment VALUES (42, ?)", ("Sam",))
    try:
        a.execute("INSERT INTO audit VALUES (42, ?)", (None,))
    except sqlite3.IntegrityError:
        pass  # the error stops here, so the block ends normally
```

This version stores Sam as the owner and stores no reason. It is the exact record the compliance team forbade, and the program reports no error.

> [!WARNING]
> Catch a database error outside the transaction block, never inside it. An error swallowed inside the block turns a failed save into a half save.

#### Step 4. Other connections see only finished work

A **connection** is one open line between a program and the database. Two dispatchers are two connections. Call them A and B.

**Isolation** is the set of rules for what B can see of A’s unfinished work. While one cashier is halfway through a booking, the other cashier’s screen should not show it. It might still be canceled.

SQLite follows that rule strictly. Changes made on one connection are invisible to every other connection until the commit. While A’s transaction is open, B reads the last committed state. After A commits, B’s next read shows both new rows together. B never sees an owner without its reason.

#### Step 5. One writer at a time

A **lock** is how the database keeps two writers from changing the same thing at the same moment. SQLite uses a simple version. Only one connection may be writing at a time. Others can still read.

While A’s transaction is open and has written something, A holds the write lock. If B tries to write, SQLite makes B wait. If the lock is still held when B’s waiting time runs out, B gets the error `database is locked`. Python’s default waiting time is five seconds. The example below sets B’s to zero so that you see the refusal at once.

```mermaid
sequenceDiagram
    participant A as Connection A
    participant D as Database file
    participant B as Connection B
    A->>D: Insert owner Mei with a reason
    D-->>A: Stored but not committed
    B->>D: Read the assignment table
    D-->>B: No rows yet
    B->>D: Insert owner Sam
    D-->>B: Refused because the database is locked
    A->>D: Commit
    B->>D: Read the assignment table
    D-->>B: Owner Mei
```

The diagram shows two connections and one database file. A inserts an owner and a reason and has not committed. B reads and is shown no rows. B tries to insert a different owner and is refused, because A holds the write lock. A commits. B reads again and sees Mei.

#### Step 6. Two refusals that need different answers

B can be refused for two unrelated reasons, and the dispatcher needs to hear which one it was.

| | Busy | Duplicate |
| --- | --- | --- |
| What happened | Another connection is in the middle of a save | A committed row already holds that key |
| Python error | `sqlite3.OperationalError` | `sqlite3.IntegrityError` |
| Will the same save work in a moment? | Probably. The other save will finish | No. It will be refused every time |
| What to tell the dispatcher | Wait a moment and try again | Look at the ticket. Someone already owns it |

So the program waits briefly and retries a busy save a few times. For a duplicate it stops and shows the person the current state.

This lab uses SQLite’s single-writer behavior. Other databases let several connections write at once and lock smaller things, so the timing differs. [Go deeper](#go-deeper) explains what changes.

## Worked example

Two database connections, A and B, try to assign ticket 42. Both tables start empty. Before you read on, predict what each table holds after each of the three steps.

1. **A assigns Sam without an audit reason.** The first insert stores Sam, provisionally. The second insert violates the rule requiring a reason. SQLite rolls back both changes when the error leaves the transaction block.
2. **A tries again with Mei and the reason “shift start”.** Both inserts succeed. Before A commits, B sees no assignment and tries to assign Sam. With a zero lock timeout, B immediately reports that another writer is busy.
3. **A commits.** B can now read the assignment and its matching audit entry.

Here is the committed state after each step, which is what B would read.

| After step | `assignment` | `audit` | What the program prints |
| --- | --- | --- | --- |
| 1 | Empty | Empty | `Invalid audit rolled back` |
| 2, while A is still open | Empty | Empty | `Second writer busy` |
| 3 | 42, Mei | 42, shift start | `Committed owner Mei` |

Step 2 deserves a second look. A’s two rows exist, and A itself could read them. B cannot, because they are not committed. B’s own write is refused for a different reason: A holds the write lock. B was not refused because ticket 42 is taken. From B’s side, ticket 42 still looks free.

Watch where Python catches the error. The `try` sits outside the `with a` block, as step 3 requires. The surrounding `closing(...)` block has a different job. It closes the database connection when the exercise ends.

A few other lines in the program are worth knowing before you open it.

- `TemporaryDirectory()` creates a folder that is deleted at the end. The example needs a real file, because two connections must open the same database. Two connections to `":memory:"` would each get a separate, empty database.
- `sqlite3.connect(path, timeout=0)` gives B no waiting time, so a held lock is reported immediately.
- `record()` does the two inserts. It does not commit. The caller decides where the transaction ends.
- `.fetchall()` returns the result rows as a list. `assert not ...` therefore checks that a table is empty.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-03`.

<!-- run-example -->
```python
import sqlite3
from tempfile import TemporaryDirectory
from pathlib import Path
from contextlib import closing

def record(db, owner, reason):
    db.execute("INSERT INTO assignment VALUES (42, ?)", (owner,))
    db.execute("INSERT INTO audit VALUES (42, ?)", (reason,))

with TemporaryDirectory() as folder:
    path = Path(folder) / "shift.db"
    with closing(sqlite3.connect(path)) as a, closing(sqlite3.connect(path, timeout=0)) as b:
        a.execute("CREATE TABLE assignment(ticket INTEGER PRIMARY KEY, owner TEXT)")
        a.execute("CREATE TABLE audit(ticket INTEGER, reason TEXT NOT NULL)")
        try:
            with a:
                record(a, "Sam", None)
        except sqlite3.IntegrityError:
            print("Invalid audit rolled back")
        assert not a.execute("SELECT * FROM assignment").fetchall()
        assert not a.execute("SELECT * FROM audit").fetchall()

        with a:
            record(a, "Mei", "shift start")
            assert not b.execute("SELECT * FROM assignment").fetchall()
            try:
                with b:
                    record(b, "Sam", "backup")
            except sqlite3.OperationalError as error:
                assert "locked" in str(error)
                print("Second writer busy")
            else:
                raise AssertionError("unexpected second write")
        assert b.execute("SELECT * FROM audit").fetchall() == [(42, "shift start")]
        assert b.execute("SELECT * FROM assignment").fetchall() == [(42, "Mei")]
        print("Committed owner Mei")
```

```text
Invalid audit rolled back
Second writer busy
Committed owner Mei
```

</details>

Connection B sees the committed pair only after A leaves the block. The primary key also prevents a second initial assignment later.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Catching the database error inside the `with` block | The block ends normally and commits. The owner is stored without a reason | Let the exception leave the block and catch it outside |
| Reading “is the ticket free?” and then inserting, with no key on the ticket | Two dispatchers both read “free” and both insert. The ticket has two owners | Put a primary key or unique constraint on the ticket and handle the refusal |
| Retrying every database error | A duplicate is retried again and again and can never succeed | Retry only a busy database. Show every other refusal to the person |
| Keeping a transaction open while a person thinks or a network call runs | Every other writer is refused until it ends | Gather the input first. Open the transaction only for the writes |
| Testing with one connection, or with `":memory:"` | Locking and isolation never appear, so the test proves nothing about two users | Test with two connections to the same database file |

## Field case

### A dispatcher saves an old screen after the lock has cleared

Two dispatchers load ticket 42 while Mei owns it. Both see revision 6. At 10:02, Dana transfers it to Inez and commits revision 7. At 10:04, Ali presses Save on the original form to assign Sam. No one holds a write lock now. A simple update by ticket number would overwrite Dana’s decision.

Add a revision column that increases on every change. Send the revision originally read along with the new owner. For this extended schema, Ali would run the following statement.

```sql
UPDATE assignment
SET owner = 'Sam', revision = revision + 1
WHERE ticket = 42 AND revision = 6
```

In Python, `db.execute(...)` returns a **cursor**, an object that describes the statement’s result. Its `rowcount` says how many rows an `UPDATE` changed. Inspect it inside the transaction. One changed row permits the matching audit insert. Zero means the row no longer matches. End the attempt without an audit entry claiming success, then reload the ticket. Here Ali sees Inez at revision 7 and must reconsider the transfer.

This approach, called **optimistic concurrency control**, avoids holding a database lock while someone edits a form. It requires a clear path for resolving stale edits.

**Surprise.** The ticket returns to Mei at revision 8 before Ali saves. Would checking only the original owner work?

<details>
<summary>Compare the two conditions</summary>

An owner check would match Mei again and hide two intervening transfers. Revision 6 still fails to match 8. Show Ali the updated history and request a fresh decision.

</details>

## Practice

### 1. Basic · Predict the tables after a failed save

Sam’s first write has a valid ticket and owner but no audit reason. What should the next dispatcher see immediately after the attempt fails?

<details>
<summary>Check your answer</summary>

Neither table should have a row. If the assignment survived, the next dispatcher would see an owner without the required explanation.

</details>

### 2. Intermediate · Repeat the competing write after commit

Allow 8 minutes. Work in the `demo.py` you saved from the worked example.

1. Find the final two assertions that use connection B. Immediately before them, after the `with a` block ends, insert a second attempt by B. Keep it inside the outer block that holds both connections open.
2. Use `try` around `with b:` and call `record(b, "Sam", "backup")` inside that transaction. Catch `sqlite3.IntegrityError` outside it and print the error. Add an `else` branch that fails if Sam unexpectedly wins.
3. Run the script. Compare this error with the earlier lock error. Verify the existing assertions on both tables still pass.

<details>
<summary>Check your work</summary>

Expect a duplicate ticket error and one unchanged audit row. A busy writer might become available. A committed owner requires a decision about reassignment. Reread the record before retrying. If the second attempt still reports “locked”, check that the new `try` lines up with `with a` rather than its contents.

</details>

### 3. Advanced · Save a transfer from an old screen without losing anyone’s work

Allow 45 to 60 minutes. Use Python and its built-in SQLite.

Build the save path for the field case and make it fit for a busy dispatch desk. The desk has added three production rules.

- **No silent overwrite.** A save made from an old screen must change nothing and must say so.
- **No empty reasons.** A reason that is missing or made only of spaces must be refused by the database, and the owner must stay as it was.
- **Retry only what can succeed.** A busy database may be retried, at most three times. Any other refusal goes straight back to the caller.

Start from these two tables and one row. Use a database file in a temporary folder and two connections opened with `timeout=0`, as in the worked example.

```sql
CREATE TABLE assignment(ticket INTEGER PRIMARY KEY, owner TEXT NOT NULL,
                        revision INTEGER NOT NULL);
CREATE TABLE audit(ticket INTEGER NOT NULL, revision INTEGER NOT NULL,
                   owner TEXT NOT NULL,
                   reason TEXT NOT NULL CHECK (length(trim(reason)) > 0),
                   PRIMARY KEY (ticket, revision));
INSERT INTO assignment VALUES (42, 'Mei', 6);
```

Do these things.

1. Write `transfer(db, ticket, new_owner, reason, seen_revision)`. In one transaction it changes the owner and adds 1 to the revision, but only if the stored revision still equals `seen_revision`. It then inserts an audit row for the new revision. It returns `"saved"` or `"stale"`.
2. Write `with_retry(action, attempts=3, pause=...)`. It calls `action` and retries only when the database is busy. `pause` is a function called between attempts. In real use it would sleep for a moment.
3. Run this sequence and print the owner, revision and number of audit rows after each event.
   - Dana transfers to Inez from revision 6.
   - Ali transfers to Sam from his old screen, still at revision 6.
   - Someone transfers to Sam from revision 7 with a missing reason, then with a reason of three spaces.
   - A second program starts writing and holds the lock. Run `other.execute("BEGIN IMMEDIATE")` on the second connection to imitate it. That statement opens a transaction and takes the write lock at once. A transfer to Sam with two attempts must give up.
   - The same transfer with three attempts succeeds, because the second program finishes during the first pause. Pass `pause=lambda attempt: other.rollback()` to imitate that. A `lambda` is a small function written on one line.
4. Finish with a check that the number of audit rows equals the current revision minus 6.

Hand in the program, its output and two sentences on what a dispatcher should see for “stale” and for “busy”.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

```python
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory


def transfer(db, ticket, new_owner, reason, seen_revision):
    """Change the owner and write the audit row together. Return 'saved' or 'stale'."""
    with db:  # commit if the block ends normally, roll back if an exception leaves it
        changed = db.execute(
            "UPDATE assignment SET owner = ?, revision = revision + 1 "
            "WHERE ticket = ? AND revision = ?",
            (new_owner, ticket, seen_revision),
        ).rowcount
        if changed == 0:
            return "stale"
        db.execute("INSERT INTO audit VALUES (?, ?, ?, ?)",
                   (ticket, seen_revision + 1, new_owner, reason))
        return "saved"


def with_retry(action, attempts=3, pause=lambda attempt: None):
    """Retry only when the database is busy. Every other error goes to the caller."""
    for attempt in range(1, attempts + 1):
        try:
            return action(), attempt
        except sqlite3.OperationalError as error:
            if "locked" not in str(error) or attempt == attempts:
                raise
            pause(attempt)


def state(db):
    row = db.execute("SELECT owner, revision FROM assignment WHERE ticket = 42").fetchone()
    audits = db.execute("SELECT COUNT(*) FROM audit WHERE ticket = 42").fetchone()[0]
    return row + (audits,)


with TemporaryDirectory() as folder:
    path = Path(folder) / "dispatch.db"
    with closing(sqlite3.connect(path, timeout=0)) as app, \
         closing(sqlite3.connect(path, timeout=0)) as other:
        app.executescript("""
            CREATE TABLE assignment(ticket INTEGER PRIMARY KEY, owner TEXT NOT NULL,
                                    revision INTEGER NOT NULL);
            CREATE TABLE audit(ticket INTEGER NOT NULL, revision INTEGER NOT NULL,
                               owner TEXT NOT NULL,
                               reason TEXT NOT NULL CHECK (length(trim(reason)) > 0),
                               PRIMARY KEY (ticket, revision));
            INSERT INTO assignment VALUES (42, 'Mei', 6);
        """)

        print("1 Dana:", transfer(app, 42, "Inez", "customer asked for Inez", 6), state(app))
        print("2 Ali, old screen:", transfer(app, 42, "Sam", "backup", 6), state(app))

        for bad_reason in (None, "   "):
            try:
                transfer(app, 42, "Sam", bad_reason, 7)
            except sqlite3.IntegrityError as error:
                print("3 rejected:", error, state(app))

        other.execute("BEGIN IMMEDIATE")  # another program starts writing and holds the lock
        try:
            with_retry(lambda: transfer(app, 42, "Sam", "night shift", 7), attempts=2)
        except sqlite3.OperationalError as error:
            print("4 gave up after 2 attempts:", error, state(app))

        result, attempt = with_retry(lambda: transfer(app, 42, "Sam", "night shift", 7),
                                     pause=lambda attempt: other.rollback())
        print(f"5 saved on attempt {attempt}:", result, state(app))

        owner, revision, audits = state(app)
        assert (owner, revision, audits) == ("Sam", 8, 2)
        assert audits == revision - 6  # one audit row for every change since revision 6
        print(app.execute("SELECT revision, owner, reason FROM audit ORDER BY revision").fetchall())
```

```text
1 Dana: saved ('Inez', 7, 1)
2 Ali, old screen: stale ('Inez', 7, 1)
3 rejected: NOT NULL constraint failed: audit.reason ('Inez', 7, 1)
3 rejected: CHECK constraint failed: length(trim(reason)) > 0 ('Inez', 7, 1)
4 gave up after 2 attempts: database is locked ('Inez', 7, 1)
5 saved on attempt 2: saved ('Sam', 8, 2)
[(7, 'Inez', 'customer asked for Inez'), (8, 'Sam', 'night shift')]
```

A correct result has these features.

- **Line 1.** Dana’s save matches revision 6, so one row changes. The state is Inez, revision 7, one audit row.
- **Line 2.** Ali’s save still says revision 6. The `UPDATE` matches no row, `rowcount` is 0 and the function returns `"stale"` before any audit row is written. The state does not move.
- **The two lines marked 3.** The update succeeds inside the transaction and the revision is briefly 8. Then the audit insert breaks a constraint. The exception leaves the `with db` block, so the update is rolled back. The state is still Inez, revision 7, one audit row. If your state shows Sam at revision 8 with one audit row, the error was caught inside the transaction.
- **Line 4.** Both attempts meet a held lock. The function raises the busy error to the caller after the second attempt. It does not report success and does not loop forever.
- **Line 5.** The first attempt is refused, the pause lets the other program finish and the second attempt saves. The state is Sam, revision 8, two audit rows.
- **The final check.** Two changes were made since revision 6 and the audit table holds two rows. A ticket whose revision and audit count disagree has lost part of a save.

A reviewer would also ask what you left out. A busy error is recognized here by the word “locked” in its message, which is fragile. Python 3.11 and later also expose SQLite’s own error code on the exception. A real `pause` should wait a little longer each time and add a random part, so that two blocked programs do not retry in step. And the dispatcher who gets “stale” needs to see the current owner and its history before deciding again, as the field case said.

</details>

## Quiz

1. The audit statement fails. Why let the exception leave the transaction block?
   - A. To ensure the transaction manager rolls back the preceding assignment
   - B. To make Python commit only the earlier statement
   - C. To close every connection to the database

2. Why does connection B immediately receive a lock error during A’s write?
   - A. The ticket number is too large for SQLite
   - B. The zero timeout prevents waiting for another writer
   - C. The supplied reason is invalid

3. A form loaded revision 6. Its conditional update completes with zero changed rows. What should the dispatcher see?
   - A. A successful transfer because no lock error occurred
   - B. A prompt to reload and review the current state
   - C. An automatic retry using the newest revision

<details>
<summary>Answers and explanations</summary>

1. **A** — In this example the connection context manager rolls back when the block exits with an exception.
2. **B** — A holds the write lock. B is configured to report contention immediately.
3. **B** — The original condition did not match a row. Substituting a newer revision without reviewing it could overwrite someone else’s work.

</details>

## Interview

Take four minutes. A colleague wants to catch the audit exception inside the transaction. Award one point each for identifying the accidental commit risk, demonstrating rollback and distinguishing lock contention from a duplicate.

## Handoff

“The test preserved one owner and reason. Dispatch should review conflicting requests. Production locking behavior needs validation on the actual database.”

Say what stands behind each sentence. The outcome is that a failed save left both tables empty and a second writer could not add a second owner. The limit is that this ran on SQLite with two connections on one machine. The next action is to repeat the two-writer test on the database the customer runs. The dispatch lead owns the rule for who wins a conflict. You own the test and its result.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Production databases let many people write at once.** SQLite’s one-writer rule suits a phone app or a small internal tool. PostgreSQL, MySQL, SQL Server and Oracle let many transactions write at the same time and lock single rows instead of the whole database. The story of the two dispatchers then plays out differently. In PostgreSQL the second insert of the same key is not refused at once. It waits to see whether the first transaction commits, as the documentation on [index uniqueness checks](https://www.postgresql.org/docs/current/index-unique-checks.html) describes. If the first one commits, the second gets a unique violation. If the first one rolls back, the second goes through. The final state matches this lesson, and the timing differs. An error also has a wider effect there. After any statement fails, PostgreSQL [refuses the later statements](https://www.postgresql.org/docs/current/tutorial-transactions.html) in that transaction until you roll back. That is why the handoff asks for a test on the real database.

**Isolation comes in levels.** SQLite showed you the strictest behavior. Shared databases offer weaker levels because they are faster. Each level is defined by the surprises it still allows. This table follows [PostgreSQL’s documentation](https://www.postgresql.org/docs/current/transaction-iso.html).

| Level | What it guarantees | A surprise it still allows in PostgreSQL |
| --- | --- | --- |
| Read committed | You never see another transaction’s uncommitted work | A row you read a moment ago can differ when you read it again in the same transaction |
| Repeatable read | Your whole transaction sees the data as it was at its first query | Two transactions that each look correct alone can combine into a result no one-at-a-time order would give |
| Serializable | The result matches some order in which the transactions ran one at a time | None of these |

The two stronger levels have a price. PostgreSQL can cancel a transaction that conflicts with another one, and the program must run it again from the start.

Defaults differ. PostgreSQL uses read committed. MySQL’s InnoDB engine uses repeatable read, according to its [reference manual](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html). SQLite’s transactions are serializable, as its page on [isolation](https://www.sqlite.org/isolation.html) says. The same name can also hide different behavior. The 2017 study under [A real case](#a-real-case) found that MySQL’s repeatable read still let one transaction overwrite another’s change, which PostgreSQL refuses at that level. Ask which database and which level the customer runs before you reason about two users.

**“Read, then write” is the pattern to distrust.** Under read committed, two transactions can both read “one seat left” and both sell it. Teams use four defenses.

| Defense | How it works | Cost |
| --- | --- | --- |
| A constraint | A unique key or a `CHECK` makes the bad state impossible to store | You must handle the refusal |
| A row lock | `SELECT ... FOR UPDATE` locks the row it reads. A second transaction that asks for the same row in the same way waits | Waiting, and deadlocks if two programs lock rows in different orders |
| A revision check | The field case. The update names the revision it expects | The person has to decide again when the save is stale |
| Serializable isolation with retry | The database cancels one of two transactions that conflict | The program must retry the whole transaction. PostgreSQL marks these failures with the code 40001 |

**Frameworks can place the bracket for you.** Django’s `transaction.atomic()` and its `ATOMIC_REQUESTS` setting commit when a request finishes and roll back when it raises, as the [Django documentation](https://docs.djangoproject.com/en/stable/topics/db/transactions/) explains. Find out where the customer’s framework puts the bracket before you add your own.

**Where this lesson’s version breaks.**

- A program can commit and then lose the reply. It does not know whether to retry. [INT-03](../INT-03/README.md) makes that retry safe.
- A transaction covers one database. When two systems must change together, you need the patterns in [INT-07](../INT-07/README.md).
- A copy of the database can lag behind the original. [SYS-05](../SYS-05/README.md) covers that.
- Changing a table’s structure also takes locks, which matters on a live system. See [DAT-09](../DAT-09/README.md).

### A real case

In 2017 two Stanford researchers, Todd Warszawski and Peter Bailis, published [ACIDRain: Concurrency-Related Attacks on Database-Backed Web Applications](https://www.bailis.org/papers/acidrain-sigmod2017.pdf). They examined 12 popular self-hosted online shop applications, written in four languages and deployed on more than two million websites. They found and verified 22 attacks that let a customer corrupt the stock count, overspend a gift card or take goods without paying.

The gift card attack is the two cashiers from this lesson. Eight of the 22 attacks were on gift cards or vouchers. In Magento, OpenCart and Oscar, for example, a buyer could purchase one gift card and spend it many times by sending several checkout requests at the same moment. Each request checked the card, found it still good and went ahead.

The paper opens with an incident outside the study. On 2 March 2014 the Bitcoin exchange Flexcoin was attacked with thousands of simultaneous transfer requests, which moved coins between accounts before the balances were updated. The paper reports that all the coins stored there were stolen and the exchange shut down.

Two details matter for your work. All 22 attacks worked under the default isolation level of widely used databases. And 17 of them came from application code that did not group its statements into the right transaction, so they worked even at the strongest isolation level those databases offer. The paper notes that when a program does not open a transaction, databases such as MySQL and PostgreSQL run each statement as its own transaction.

Take three things from it. Test a save with two connections at the same moment. Put the rule in the database as a unique key, a `CHECK` or a revision test, because a read followed by a write enforces nothing. And find out which statements share a transaction in the customer’s code.

### Project task

Build a parts reservation for a repair shop. It takes 60 to 90 minutes and needs only Python and the SQLite that ships with it. The scenario is fictional.

Fernhill Cycles repairs bicycles. When a mechanic takes a job, the shop reserves the part it needs. A reservation must lower the stock count and record which job holds the part. Stock can never go below zero, and a job can hold a given part once.

1. **Build the basic version.** Create `parts` with a stock count and a `CHECK` that the count is at least zero. Create `reservations` with a primary key of job and part. Write `reserve(db, job, part)`, which lowers the stock by one and inserts the reservation in one transaction. Start with two brake cables. Reserve one for job 1. Try to reserve it for job 1 again. Reserve one for job 2. Try to reserve one for job 3.
   *Acceptance check:* two reservations exist and the stock is 0. The second attempt for job 1 is refused by the primary key and leaves the stock where it was. The attempt for job 3 is refused by the `CHECK` and leaves no reservation row. The stock plus the number of reservations still equals 2.
2. **Extend it to two connections.** Use a database file and two connections with a zero timeout. Start again with one cable in stock and no reservations. Connection A reserves it and stays open: run its two writes inside `with a:` and let B act before the block ends, as the worked example does. Connection B reads the stock with `fetchall()`, so that its read is finished before A commits, then tries to reserve. A commits. B tries again. Turn each refusal into a message a mechanic would understand.
   *Acceptance check:* B reads a stock of 1 while A is open. B’s first attempt reports that the database is busy. B’s second attempt reports that the part is out of stock. The final state is a stock of 0 and exactly one reservation.
3. **Harden it.** Give each reservation request its own ID and make it unique, so that a request sent twice reserves once and the second call reports that it was already done. Look for the request ID before you lower the stock. Otherwise a repeat of the last reservation reports “out of stock”. Add a retry that repeats only a busy database, at most three times. Write a test file with `unittest`, Python’s built-in test tool. [test_tickets.py](../DAT-01/test_tickets.py) from DAT-01 is a short pattern to copy. Include a test that raises an error between the two writes, and a test that closes a connection without committing and then opens a new one to look.
   *Acceptance check:* `python3 -m unittest` reports at least six passing tests. After every test, the stock plus the number of reservations equals the starting stock. Moving the `try` and `except` inside the transaction block makes at least one test fail.

This prepares you for [INT-03](../INT-03/README.md), which makes a retry safe across a network, and for [CAP-05](../CAP-05/README.md), where one gated write needs duplicate protection and an audit trail.

### Keep learning

- [PostgreSQL tutorial, 3.4 Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html). The classic bank transfer example in two pages, with savepoints for undoing part of a transaction. Suits a Basic reader.
- [How to use the connection context manager](https://docs.python.org/3/library/sqlite3.html#how-to-use-the-connection-context-manager) and [Transaction control](https://docs.python.org/3/library/sqlite3.html#transaction-control) in the Python documentation. The exact rules behind `with a:`, and the newer `autocommit` setting. Suits an Intermediate reader.
- [Isolation In SQLite](https://www.sqlite.org/isolation.html) and the section on [deferred, immediate and exclusive transactions](https://www.sqlite.org/lang_transaction.html#immediate). What one connection sees of another, and when a write lock is taken. Suits an Intermediate reader doing the project task.
- [PostgreSQL documentation, 13.2 Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html). The reference for the three levels, with worked examples of what each one allows. Suits an Intermediate or Advanced reader.
- [Hermitage](https://github.com/ept/hermitage) by Martin Kleppmann. A set of two-session test scripts that show what the isolation levels of PostgreSQL, MySQL, Oracle and SQL Server really allow. Suits an Advanced reader.

## Sources

- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) documents connection context commit and rollback and the lock timeout.
- [SQLite lock tests](https://github.com/sqlite/sqlite/blob/b67e86f7304968052d2a0427dd48d70f23e5ddb8/test/lock.test#L154-L199) demonstrate readers and competing writes on separate connections.
- [Isolation In SQLite](https://www.sqlite.org/isolation.html) states that there is one writer at a time, that transactions are serializable and that changes are invisible to other connections before commit.
- [PostgreSQL, 13.2 Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) gives the default level, the table of levels and the need to retry. [Serialization Failure Handling](https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html) gives the code 40001.
- [PostgreSQL, Index Uniqueness Checks](https://www.postgresql.org/docs/current/index-unique-checks.html) describes a second inserter waiting for the first transaction to end.
- [MySQL 8.4 Reference Manual, Transaction Isolation Levels](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html) gives InnoDB’s default. [Appropriate Uses For SQLite](https://www.sqlite.org/whentouse.html) compares SQLite with client/server databases.
- [ACIDRain](https://www.bailis.org/papers/acidrain-sigmod2017.pdf), Warszawski and Bailis, SIGMOD 2017, is the source for the real case and its figures.

---

[← SQL joins, aggregation and nulls](../DAT-02/README.md) · [Data and SQL](../../topics/DAT.md) · [Windows, time series and cohorts →](../DAT-04/README.md)
