# INT-04 · Webhooks and message queues

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Prerequisites INT-03**. Use Python 3.10+ and SQLite. You know why the same event may arrive twice. Simulate one verified webhook sender, one ticket and one worker.

## Scenario

A parts supplier sends whole-ticket snapshots. A receiver once acknowledged a message before saving it, then restarted. Another time, an older delivery reopened a closed ticket. Prevent both outcomes without endlessly retrying malformed records.

## How it works

```mermaid
flowchart LR
    Sender --> Store[Commit inbox]
    Store --> Ack[Reply accepted]
    Store --> Worker
    Worker --> Apply
    Worker --> Stale
    Worker --> Review
```

The receiver acknowledges **durable receipt**. A worker later records the business outcome. Use immutable delivery IDs to recognize repeats and revision numbers to order distinct snapshots. Invalid data goes to a review queue, sometimes called a dead-letter queue.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Predict the final status after revision 1 arrives behind revision 2. Watch the database reopen before processing.

Run the example from the guide root with `python3 tools/example.py INT-04`.

<!-- run-example -->
```python
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
import sqlite3

def receive(db, event):
    with db:
        result = db.execute("""
            INSERT INTO inbox VALUES (?, ?, ?, 'pending')
            ON CONFLICT(id) DO NOTHING
        """, event)
    return "accepted" if result.rowcount else "duplicate"

with TemporaryDirectory() as tmp:
    path = Path(tmp) / "inbox.db"
    with closing(sqlite3.connect(path)) as db:
        db.execute("CREATE TABLE inbox(id TEXT PRIMARY KEY, rev INTEGER, state TEXT, outcome TEXT)")
        db.execute("CREATE TABLE ticket(rev INTEGER, state TEXT)")
        db.execute("INSERT INTO ticket VALUES (0, 'open')")
        event = ("a", 2, "closed")
        assert receive(db, event) == "accepted"
        assert receive(db, event) == "duplicate"
        receive(db, ("b", 1, "open"))
        receive(db, ("c", 3, "???"))

    with closing(sqlite3.connect(path)) as db:
        pending = db.execute("SELECT id,rev,state FROM inbox WHERE outcome='pending' ORDER BY rowid")
        for key, rev, state in pending.fetchall():
            with db:
                if state not in ("open", "closed"):
                    outcome = "review"
                else:
                    changed = db.execute("UPDATE ticket SET rev=?,state=? WHERE rev<?", (rev,state,rev))
                    outcome = "applied" if changed.rowcount else "stale"
                db.execute("UPDATE inbox SET outcome=? WHERE id=?", (outcome,key))
        rows = db.execute("SELECT id,outcome FROM inbox ORDER BY id").fetchall()
        assert rows == [("a","applied"), ("b","stale"), ("c","review")]
        assert db.execute("SELECT * FROM ticket").fetchone() == (2, "closed")
        print(rows)
```

```text
[('a', 'applied'), ('b', 'stale'), ('c', 'review')]
```

## Practice

In seven minutes add a valid revision 4 reopening the ticket with a fresh ID. Update the checks.

<details>
<summary>Check your work</summary>

Expect one new applied row and `(4, "open")`. If the row is missing, check whether you reused an immutable delivery ID.

</details>

## Interview

In four minutes score one each for placing the acknowledgement after commit, preserving the newest snapshot and explaining why partial updates might instead require missing revisions first.

## Handoff

“The ticket stayed closed. Supplier operations should correct delivery c and issue a new event.”

## Sources

- [GitHub webhook guidance](https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md) covers asynchronous work and IDs that survive redelivery.
- [RabbitMQ dead letters](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/dlx.md) describes routing rejected messages away from the normal queue.
- [Python SQLite](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) explains the commit boundary used here.
