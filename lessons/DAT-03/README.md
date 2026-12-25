# DAT-03 · Transactions, constraints and isolation

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Prerequisites DAT-02**. Use Python 3.10+ with SQLite and a disposable local file. You should recognize a primary key and a query result.

## Scenario

Two dispatchers try to assign the same pickup. Compliance requires an audit reason with every assignment. A phone disconnect between writes must never leave an unexplained owner.

## How it works

```mermaid
flowchart LR
    Begin --> Assign --> Audit
    Audit -->|Reason valid| Commit
    Audit -->|Rejected| Rollback
```

A **transaction** groups changes into one decision. A database constraint rejects missing reasons. Propagate that error out of the transaction so both writes roll back. **Isolation** controls what other connections see during the decision. This lab uses SQLite's single-writer behavior.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. The first assignment intentionally breaks the audit rule. Then two independent connections overlap. A zero lock timeout exposes contention immediately.

Run the example from the guide root with `python3 tools/example.py DAT-03`.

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

Connection B sees the committed pair only after A exits the successful block. The primary key also prevents a second initial assignment later.

## Practice

Spend eight minutes repeating B's insert after A commits. Catch `sqlite3.IntegrityError` outside `with b`. Check both tables.

<details>
<summary>Check your work</summary>

Expect a duplicate ticket error and one unchanged audit row. A busy writer might become available. A committed owner requires a decision about reassignment. Reread the record before retrying.

</details>

## Interview

Take four minutes. A colleague wants to catch the audit exception inside the transaction. Award one point each for identifying the accidental commit risk, demonstrating rollback and distinguishing lock contention from a duplicate.

## Handoff

“The test preserved one owner and reason. Dispatch should review conflicting requests. Production locking behavior needs validation on the actual database.”

## Sources

- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) documents connection context commit and rollback and the lock timeout.
- [SQLite lock tests](https://github.com/sqlite/sqlite/blob/master/test/lock.test) demonstrate readers and competing writes on separate connections.
