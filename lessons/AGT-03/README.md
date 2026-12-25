# AGT-03 · State, durable execution and approvals

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 3 of 6

**35 minutes** · Intermediate · Builds on [AGT-02](../AGT-02/README.md), [INT-03](../INT-03/README.md)

**Goal.** Resume an approved action after a restart and check that retries create only one local record.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know approval boundaries, SQL and safe retries. Use Python 3.10+ offline.

## Key idea

A **durable** workflow stores enough information to continue after its process stops. A **ledger** records completed effects. Keeping a stable identifier ties each decision to the exact effect it permits.

Imagine a print shop approving 100 flyers. If the overnight worker restarts, it should find the approval under the same job number. If a customer now wants 500 copies, the old approval cannot justify the larger order.

## Scenario

A shop offers a $12 refund. The manager reviews the amount overnight. The worker may restart before receiving the decision or immediately after applying it. Can support safely resume twice?

### How it works

A durable workflow records what it is waiting for. Store a stable request ID, amount that cannot change after review and status outside the worker. A verified reviewer may change a pending request once. A resumed worker reads that saved decision and records the local effect using the same ID.

```mermaid
flowchart LR
    A[Pending] --> B[Rejected]
    A --> C[Approved]
    C --> D[Ledger entry keyed by request]
    D --> E[Replay sees same entry]
```

Rejection ends the workflow. Approval allows one ledger entry, even if delivery of the completion message fails. The example simulates the decision service with SQLite and uses temporary storage. It never moves money.

## Worked example

1. Start with two pending refunds, A and B, each for 1,200 cents. Resuming A before review leaves the ledger empty because only approved requests can create an entry.
2. The manager rejects A and approves B. Resume A again. The ledger is still empty.
3. Resume B twice. The first call stores one entry for B worth 1,200 cents. The second finds the same request ID and skips the duplicate. Both calls return the same one-row ledger.

Each call opens its own database connection, commits any changes and closes the connection. The saved decisions survive between calls. The temporary file lasts for this example only.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-03`.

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

</details>

## Practice

### 1. Quick check

What should you see in the ledger after the second approved resume of B?

<details>
<summary>Check your reasoning</summary>

One entry for B worth 1,200 cents. The second attempt uses the same request ID and hits the uniqueness check.

</details>

### 2. Simulate a late vote in five minutes

1. In a copy of the example, add an approval for A after the original rejection and the approval for B.
2. Predict how many rows each vote changes. To see the counts, assign the result of the existing `db.execute` update to `cursor` and print `cursor.rowcount` inside the loop.
3. Run the copy. Check the ledger after the last vote and explain how you would handle a payment provider timing out after a transfer.

<details>
<summary>Check your work</summary>

Add `("A", "approved")` after B in the vote list. The pending condition matches zero rows, so the output stays unchanged. A duplicate external payment could still happen after a timeout. Require provider-side deduplication and reconcile receipts.
The update counts should be 1, 1 and 0. If A appears in the ledger, check the condition that restricts decisions to pending requests.

</details>

## Quiz

1. Which fact lets a restarted worker continue safely?
   - A. The worker's old process ID
   - B. A saved decision linked to the original request and amount
   - C. The last message displayed to the customer

2. The customer changes the amount after approval. Which response preserves the approval boundary?
   - A. Keep the ID and update the amount in place.
   - B. Replay the old approval against the new amount.
   - C. Submit a fresh request for review.

3. A local ledger contains one row after a provider timeout. What can you conclude?
   - A. The local entry exists and provider settlement still needs confirmation.
   - B. The external payment definitely failed.
   - C. The external payment definitely succeeded once.

<details>
<summary>Answers and explanations</summary>

1. **B** — A persisted request preserves both what was approved and the identity used for replay.
2. **C** — The old decision covered the original terms. Changed terms need a new decision.
3. **A** — A local uniqueness constraint governs that database. Reconcile the provider's receipt separately.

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

---

[← Function calling and validation](../AGT-02/README.md) · [Tools and agents](../../topics/AGT.md) · [Prompt injection defenses and tool limits →](../AGT-04/README.md)
