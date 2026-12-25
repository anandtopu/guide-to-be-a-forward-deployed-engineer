# DAT-03 · Transactions, constraints and isolation

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 3 of 8

**35 minutes** · Intermediate · Builds on [DAT-02](../DAT-02/README.md)

**Goal.** Make an assignment and its audit entry succeed or fail together, then distinguish a busy database from a duplicate assignment.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ with SQLite and a disposable local file. You should recognize a primary key and a query result.

## Key idea

A ticket office has one seat left. A booking removes it from inventory and adds a passenger to the list. If the passenger record fails, the seat should become available again. That all-or-nothing rule is called **atomicity**.

A **commit** makes the changes permanent. A **rollback** undoes unfinished changes. Group the steps that must stay consistent so the database can make that decision once.

Now let two cashiers read “one seat left” before either has completed a sale. Both could follow the all-or-nothing rule and still sell the same seat if the database permits two bookings. Give each seat on each trip a unique booking key. Even if both screens show availability, only one booking can claim that key. A transaction protects the steps of a sale. The key protects a rule across sales.

## Scenario

Two dispatchers try to assign the same pickup. Compliance requires an audit reason with every assignment. A phone disconnect between writes must never leave an unexplained owner.

### How it works

```mermaid
flowchart LR
    Begin --> Assign --> Audit
    Audit -->|Reason valid| Commit
    Audit -->|Rejected| Rollback
```

A **transaction** groups changes into one decision. A **constraint** is a rule the database enforces. Here `NOT NULL` rejects the missing reason represented by Python’s `None`. A blank string would need an additional check. Propagate that error out of the transaction so both writes roll back. **Isolation** controls what other connections see during the decision. This lab uses SQLite's single-writer behavior.

## Worked example

Two database connections, A and B, try to assign ticket 42.

1. A assigns Sam without an audit reason. The second insert violates the rule requiring a reason. SQLite rolls back both changes when the error leaves the transaction block.
2. A tries again with Mei and the reason “shift start”. Before A commits, B sees no assignment and tries to assign Sam. With a zero lock timeout, B immediately reports that another writer is busy.
3. A commits. B can now read the assignment and its matching audit entry.

The stored result is one owner, Mei, with one reason, “shift start”. No partial record from Sam’s failed attempt remains.

Watch where Python catches the error. The `with a` block manages a transaction on connection A. If the audit insert fails and the exception reaches the edge of the block, the connection rolls back the earlier assignment. Catching and suppressing that exception **inside** the block could let the assignment commit by itself. The surrounding `closing(...)` block has a different job. It closes the database connection when the exercise ends.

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

Connection B sees the committed pair only after A exits the successful block. The primary key also prevents a second initial assignment later.

## Field case

### A dispatcher saves an old screen after the lock has cleared

Two dispatchers load ticket 42 while Mei owns it. Both see revision 6. At 10:02, Dana transfers it to Inez and commits revision 7. At 10:04, Ali presses Save on the original form to assign Sam. No one holds a write lock now. A simple update by ticket number would overwrite Dana’s decision.

Add a revision column that increases on every change. Send the revision originally read along with the new owner. For this extended schema, Ali would run the following statement.

```sql
UPDATE assignment
SET owner = 'Sam', revision = revision + 1
WHERE ticket = 42 AND revision = 6
```

Inspect the cursor’s `rowcount` inside the transaction. One changed row permits the matching audit insert. Zero means the row no longer matches. End the attempt without an audit entry claiming success, then reload the ticket. Here Ali sees Inez at revision 7 and must reconsider the transfer.

This approach, called **optimistic concurrency control**, avoids holding a database lock while someone edits a form. It requires a clear path for resolving stale edits.

**Surprise.** The ticket returns to Mei at revision 8 before Ali saves. Would checking only the original owner work?

<details>
<summary>Compare the two conditions</summary>

An owner check would match Mei again and hide two intervening transfers. Revision 6 still fails to match 8. Show Ali the updated history and request a fresh decision.

</details>

## Practice

### 1. Quick check

Sam’s first write has a valid ticket and owner but no audit reason. What should the next dispatcher see immediately after the attempt fails?

<details>
<summary>Check your answer</summary>

Neither table should have a row. If the assignment survived, the next dispatcher would see an owner without the required explanation.

</details>

### 2. Repeat the competing write after commit · 8 minutes

1. Find the final two assertions that use connection B. Immediately before them, after the `with a` block ends, insert a second attempt by B. Keep it inside the outer block that holds both connections open.
2. Use `try` around `with b:` and call `record(b, "Sam", "backup")` inside that transaction. Catch `sqlite3.IntegrityError` outside it and print the error. Add an `else` branch that fails if Sam unexpectedly wins.
3. Run the script. Compare this error with the earlier lock error. Verify the existing assertions on both tables still pass.

<details>
<summary>Check your work</summary>

Expect a duplicate ticket error and one unchanged audit row. A busy writer might become available. A committed owner requires a decision about reassignment. Reread the record before retrying. If the second attempt still reports “locked”, check that the new `try` lines up with `with a` rather than its contents.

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

## Sources

- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) documents connection context commit and rollback and the lock timeout.
- [SQLite lock tests](https://github.com/sqlite/sqlite/blob/master/test/lock.test#L154-L199) demonstrate readers and competing writes on separate connections.

---

[← SQL joins, aggregation and nulls](../DAT-02/README.md) · [Data and SQL](../../topics/DAT.md) · [Windows, time series and cohorts →](../DAT-04/README.md)
