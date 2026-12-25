# INT-04 · Webhooks and message queues

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 4 of 7

**35 minutes** · Intermediate · Builds on [INT-03](../INT-03/README.md)

**Goal.** Acknowledge a saved delivery, prevent older snapshots from undoing newer ones and isolate invalid messages for review.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and SQLite. You know why the same event may arrive twice. Simulate one verified webhook sender, one ticket and one worker.

## Key idea

A parcel desk scans a delivery before sending a receipt. Sorting can wait until the next shift because the parcel and its reference are already stored. If the desk sent a receipt before keeping the parcel, a shift change could lose it.

A **queue** holds tasks for later processing. A **worker** takes a saved task, performs the work and records the outcome. The sender and the customer may care about different milestones, so explain exactly what your receipt guarantees.

With **polling**, the receiver asks periodically whether anything changed. A **webhook** reverses that direction. The supplier contacts the receiver when a change occurs. A slow receiver can miss the supplier’s response deadline, so keep the immediate work small and let a worker handle the rest.

That choice creates a backlog when work arrives faster than workers can finish it. If 12 messages arrive each minute and a worker completes eight, 20 messages accumulate over five minutes. A fast receipt alone tells you little about how long a customer waits for an update.

## Scenario

A parts supplier sends whole-ticket snapshots. A receiver once acknowledged a message before saving it, then restarted. Another time, an older delivery reopened a closed ticket. Prevent both outcomes without endlessly retrying malformed records.

### How it works

```mermaid
flowchart LR
    Sender --> Store[Commit inbox]
    Store --> Ack[Reply accepted]
    Store --> Worker
    Worker --> Apply
    Worker --> Stale
    Worker --> Review
```

The webhook is the supplier’s HTTP notification. A **snapshot** contains the entire ticket state at a particular revision. The receiver acknowledges **durable receipt**, meaning it saved the notification before sending a successful reply. A worker later records the business outcome. Use immutable delivery IDs to recognize repeats and revision numbers to order distinct snapshots. Invalid data goes to a review queue, sometimes called a dead-letter queue.

## Worked example

Start with an open ticket at revision 0. The receiver saves each new delivery before replying. Close and reopen the database to represent a restart between receiving and processing.

| Delivery | Worker’s decision | Ticket afterward |
| --- | --- | --- |
| a, revision 2, closed | Apply the newer snapshot | Closed, revision 2 |
| a again | The inbox already has a, so the worker gets no second job | Closed, revision 2 |
| b, revision 1, open | Mark stale because 1 is older than 2 | Closed, revision 2 |
| c, revision 3, unknown state | Send to review because the state is invalid | Closed, revision 2 |

Four arrivals leave three inbox rows. Run with assertions enabled as shown, since the two calls for delivery a occur inside assertions.

The two identifiers answer different questions. Delivery `a` appears twice, so the inbox keeps one copy. Delivery `b` has a fresh ID, so the inbox accepts it. Only the worker can tell that its contents are older by comparing ticket revisions. The example assumes each delivery ID always carries the same contents. If that guarantee is unavailable, compare a repeated ID with the saved payload and flag disagreements before calling it a duplicate.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py INT-04`.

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

</details>

## Field case

### The webhook receipt and the worker acknowledgement mean different things

A supplier receives a success response for delivery D9. The customer later sees the same work item delivered to two workers. Operations suspects the supplier retried. Trace both acknowledgements before escalating.

Imagine replacing the local inbox worker with a queue service, also called a **broker**. The receiver waits for confirmed durable storage before replying to the supplier. The broker separately waits for each worker to acknowledge completed work.

| Time | Evidence |
| --- | --- |
| 11:00 | D9 saved and the supplier receives its receipt |
| 11:01 | Worker A commits revision 8 and records D9 as processed |
| 11:02 | A loses its connection before acknowledging the broker |
| 11:03 | The broker delivers D9 to worker B |

One incoming webhook can therefore produce two processing attempts. Have B compare the delivery ID and content with the committed record. If they match, acknowledge the new delivery without repeating the business action. Store the processed record with the ticket update so they survive or fail together.

Acknowledging early would shorten the time the broker waits. It would also leave a gap where a crashed worker could lose the only pending copy.

**Different evidence.** A dies before its database transaction commits. What should B do with a message flagged as redelivered?

<details>
<summary>Check the committed state</summary>

Redelivery proves an earlier attempt was possible. It cannot establish success. With no committed outcome, apply the normal validation and revision checks, commit the result and then acknowledge this delivery.

</details>

## Practice

### 1. Quick check

The sender receives an “accepted” response, then the service restarts before a worker runs. What should another worker be able to find?

<details>
<summary>Check your answer</summary>

A pending inbox row with the original ID, revision and state. The sender knows the service took responsibility. The ticket may still show the previous state until processing completes.

</details>

### 2. Reopen a closed ticket with a newer event · 7 minutes

1. In `demo.py`, inside the first database connection, add `receive(db, ("d", 4, "open"))` immediately after delivery c.
2. Predict the outcome for each delivery. Add the expected pair for d to the `rows` assertion and update the final ticket assertion. Run the script and inspect the printed list.
3. Call `receive` a second time with the same d before closing the connection. Print its result. Verify that the expected row list stays unchanged.

<details>
<summary>Check your work</summary>

Expect one new applied row and `(4, "open")`. If the row is missing, check whether you reused an immutable delivery ID. Delivery c remains in review even after d arrives. The repeated d returns `"duplicate"`. The sample assumes a delivery ID always has identical content.

</details>

## Quiz

1. A worker commits the update and its delivery ID together, then loses the broker connection before acknowledging. What should a second worker do with the identical delivery?
   - A. Apply the business action again because the broker retried it
   - B. Confirm the saved result and acknowledge the new delivery
   - C. Return a new webhook receipt to the supplier and leave the message pending

2. Why can the worker ignore revision 1 after revision 2 here?
   - A. Each revision contains the complete state
   - B. All updates arrive in source order
   - C. The delivery ID automatically sorts by time

3. A message contains a state outside the allowed set. What should this worker do?
   - A. Apply the state because its revision is high
   - B. Keep replaying it until queues empty
   - C. Record it for review and keep the current valid ticket state

<details>
<summary>Answers and explanations</summary>

1. **B** — A missing broker acknowledgement can cause another delivery after a successful commit. The durable record tells the second worker what happened.
2. **A** — A newer whole snapshot supersedes the earlier one. A sequence of partial edits might require every step.
3. **C** — Retrying identical invalid content cannot resolve the bad value. Review keeps the problem visible.

</details>

## Interview

In four minutes score one each for placing the acknowledgement after commit, preserving the newest snapshot and explaining why partial updates might instead require missing revisions first.

## Handoff

“The ticket stayed closed. Supplier operations should correct delivery c and issue a new event.”

## Sources

- [RabbitMQ consumer recovery](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/confirms.md#L526-L542) explains why unacknowledged deliveries can reach another worker.
- [GitHub webhook guidance](https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md) covers asynchronous work and IDs that survive redelivery.
- [RabbitMQ dead letters](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/dlx.md) describes routing rejected messages away from the normal queue.
- [Python SQLite](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) explains the commit boundary used here.

---

[← Retry a support ticket import safely](../INT-03/README.md) · [Integrations](../../topics/INT.md) · [Synchronization and reconciliation →](../INT-05/README.md)
