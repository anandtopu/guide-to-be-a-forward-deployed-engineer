# AGT-03 · State, durable execution and approvals

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · AGT-02, INT-03**. Know approval boundaries, SQL and safe retries. Use Python 3.10+ offline.

## Scenario

A shop offers a $12 refund. The manager reviews the amount overnight. The worker may restart before receiving the decision or immediately after applying it. Can support safely resume twice?

## How it works

A durable workflow records what it is waiting for. Store a stable request ID, immutable amount and status outside the worker. A verified reviewer may change a pending request once. A resumed worker reads that saved decision and records the local effect using the same ID.

```mermaid
flowchart LR
    A[Pending] --> B[Rejected]
    A --> C[Approved]
    C --> D[Ledger entry keyed by request]
    D --> E[Replay sees same entry]
```

Rejection ends the workflow. Approval allows one ledger entry, even if delivery of the completion message fails. The example simulates the decision service with SQLite and uses temporary storage. It never moves money.

## Worked example

1. Predict the ledger before review, after rejection and after two approved resumes.
2. Close and reopen the file between calls. Amounts use cents. The query copies only approved requests and ignores an existing entry with the same ID.

Run the example from the guide root with `python3 tools/example.py AGT-03`.

<!-- run-example -->
```python
import sqlite3
from contextlib import closing
from tempfile import TemporaryDirectory

def resume(path, request):
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("""
          INSERT INTO ledger SELECT id, cents FROM requests
          WHERE id=? AND status='approved'
          ON CONFLICT(id) DO NOTHING
        """, (request,))
        return db.execute("SELECT * FROM ledger ORDER BY id").fetchall()

with TemporaryDirectory() as folder:
    path = folder + "/refund.db"
    with closing(sqlite3.connect(path)) as db:
        db.executescript("""
          CREATE TABLE requests(id TEXT PRIMARY KEY,cents,status);
          CREATE TABLE ledger(id TEXT PRIMARY KEY,cents);
          INSERT INTO requests VALUES ('A',1200,'pending'),('B',1200,'pending');
        """)
        assert resume(path, "A") == []
        with db:
            for key, vote in [("A", "rejected"), ("B", "approved")]:
                db.execute("UPDATE requests SET status=? WHERE id=? AND status='pending'",
                           (vote, key))
    assert resume(path, "A") == []
    for key in "ABB":
        print(key, resume(path, key))
    assert resume(path, "B") == [("B", 1200)]
```
```text
A []
B [('B', 1200)]
B [('B', 1200)]
```

## Practice

Take five minutes. Simulate a delayed approval for A after rejection. Predict the number of updated rows and the ledger contents. Then explain why external payments require another safeguard.

<details>
<summary>Check your work</summary>

Add `("A", "approved")` after B in the vote list. The pending condition matches zero rows, so the output stays unchanged. A duplicate external payment could still happen after a timeout. Require provider-side deduplication and reconcile receipts.

</details>

## Interview

**Two minutes.** The amount changes after approval. How do you recover? Score one point for each item.

- Require a new review.
- Use a stable effect ID.
- Separate a database commit from provider settlement.

## Handoff

Finance should reconcile B against a provider receipt before marking it paid. The exercise proves local ledger behavior only.

## Sources

- [OpenAI approval flow](https://github.com/openai/openai-agents-python/blob/main/docs/human_in_the_loop.md) shows how to pause and restore execution after review.
- [OpenAI testing guide](https://github.com/openai/openai-agents-python/blob/main/docs/testing.md) demonstrates checking approval and rejection with a simulated refund tool.
