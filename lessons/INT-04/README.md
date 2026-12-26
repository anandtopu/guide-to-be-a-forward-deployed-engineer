# INT-04 · Webhooks and message queues

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 4 of 8

**45 minutes** · Intermediate · Builds on [INT-03](../INT-03/README.md)

**Goal.** Acknowledge a saved delivery, prevent older snapshots from undoing newer ones and isolate invalid messages for review.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Explain why the same event may arrive twice, and how a stable key makes the repeat harmless. [INT-03](../INT-03/README.md#key-idea) teaches this.
- Read an `INSERT` with `ON CONFLICT ... DO NOTHING` and say what it does when the key already exists. The [worked example in INT-03](../INT-03/README.md#worked-example) walks through one.
- Say when a `with db:` block in Python commits and when it rolls back. The same worked example shows both.
- Read a short Python loop over database rows. The [sqlite3 tutorial](https://docs.python.org/3/library/sqlite3.html#tutorial) covers it.

Use Python 3.10 or later, which includes SQLite. The example runs offline. It simulates one verified webhook sender, one ticket and one worker.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Webhook.** An HTTP message that one system sends to another to announce that something happened. Taught in [INT-03](../INT-03/README.md).
- **Polling.** Asking another system on a schedule whether anything has changed. New in this lesson.
- **Message queue.** A store that holds tasks in order until something is ready to process them. New in this lesson.
- **Worker.** A program that takes a waiting task, does the work and records the outcome. Taught in [SYS-02](../SYS-02/README.md).
- **Acknowledgement.** A reply that says “I have taken responsibility for this message”. New in this lesson.
- **Snapshot.** A message that carries the whole state of a record at one revision. New in this lesson.
- **Broker.** A service that runs queues, hands each message to a worker and waits for its acknowledgement. New in this lesson.
- **Dead-letter queue.** A separate place for messages that could not be processed, kept for a person to inspect. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. An importer commits ticket 1 for event `evt-731`, and its reply is lost. The sender retries with the same key. What does the sender receive, and how many tickets exist?</summary>

It receives ticket 1, and one ticket exists. The uniqueness constraint makes the database skip the second insert, and the importer reads the existing row by its key. If that was not clear, reread the [key idea in INT-03](../INT-03/README.md#key-idea).

</details>

<details>
<summary>2. Inside a `with db:` block, a function updates a row and then raises an error. A second function updates a row, leaves the block, and then raises an error. Which update is saved?</summary>

Only the second. An error inside the block rolls the transaction back. An error after the block comes too late, because the commit happened when the block ended. This lesson’s receiver replies only after that point. If you were unsure, reread step 2 of the [worked example in INT-03](../INT-03/README.md#worked-example).

</details>

**Pick your path.** New to webhooks and queues: read in order. Have built a webhook receiver before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A parcel desk scans a delivery before sending a receipt. Sorting can wait until the next shift because the parcel and its reference are already stored. If the desk sent a receipt before keeping the parcel, a shift change could lose it.

A **queue** holds tasks for later processing. A **worker** takes a saved task, performs the work and records the outcome. The sender and the customer may care about different milestones, so explain exactly what your receipt guarantees.

### Two ways to learn that something changed

With **polling**, the receiver asks periodically whether anything changed. A **webhook** reverses that direction. The supplier contacts the receiver when a change occurs.

| | Polling | Webhook |
| --- | --- | --- |
| Who starts the call | The receiver, on a schedule | The supplier, when something changes |
| Delay before you know | Up to one polling interval | Usually seconds |
| Cost when nothing changes | One wasted request per interval | None |
| Typical trouble | Rate limits and paging, as in INT-02 | The receiver is slow or down when the call arrives |

A webhook puts the receiver on someone else’s clock. The supplier waits only so long for a reply. A slow receiver can miss the supplier’s response deadline, so keep the immediate work small and let a worker handle the rest.

### What a receipt promises

An **acknowledgement** is a reply that says “I have taken responsibility for this message”. The receiver has three possible moments to send it, and a crash treats each one differently.

| Order of steps | A crash between the steps means | Result |
| --- | --- | --- |
| Reply, then save | The supplier believes the message arrived. Nothing was stored. | The event is lost and nobody knows |
| Save, then reply | The supplier gets no reply and sends again. The saved copy is recognized by its ID. | One repeat, absorbed |
| Save, do all the work, then reply | The supplier’s deadline passes during slow work, so it sends again | Repeats pile up while the receiver is busiest |

The middle row is the one to build. The receiver acknowledges **durable receipt**, meaning it saved the notification before sending a successful reply. Durable means the saved copy survives a restart. The reply promises that the message is safe. It does not promise that the ticket has changed yet.

### The price is a backlog

That choice creates a backlog when work arrives faster than workers can finish it. If 12 messages arrive each minute and a worker completes eight, 20 messages accumulate over five minutes. The sum is (12 - 8) × 5 = 20. If arrivals then stop, the worker needs 20 ÷ 8 = 2.5 minutes to catch up, and the last message waits that long.

A fast receipt alone tells you little about how long a customer waits for an update. Watch the age of the oldest unprocessed message as well as the reply time.

### Deliveries repeat and arrive out of order

A supplier that retries after a missing reply will sometimes deliver a message twice. Messages can also overtake each other on the way. So a receiver needs two identifiers, and they answer different questions.

| Identifier | Question it answers | Used by |
| --- | --- | --- |
| Delivery ID | Have I already saved this exact message? | The receiver, when it saves |
| Revision number | Is this state newer than the one I hold? | The worker, when it applies |

A customer cares because both classic webhook failures are silent. A lost event leaves a ticket open forever. An old message applied late reopens finished work.

## Scenario

A parts supplier sends whole-ticket snapshots. A receiver once acknowledged a message before saving it, then restarted. Another time, an older delivery reopened a closed ticket. Prevent both outcomes without endlessly retrying malformed records.

The receiver belongs to Pellham Lifts, a company that maintains lifts in office buildings. When a part is ordered, the supplier, Dorrow Parts, tracks it on a ticket and sends a webhook each time the ticket changes. Nadia runs the Pellham service desk. Her technicians read those tickets to decide which building to visit. Both companies, the people and every delivery are fictional. Only the linked real case and the sources describe real systems.

Nadia describes the two incidents. On one morning a ticket never showed its part as shipped, and a technician waited a day. The supplier’s log showed a successful delivery. On another day a ticket that had been closed appeared open again, and a second technician was sent to a finished job.

**Ask before coding.** What does a success reply mean to the supplier, and how long does it wait for one? Does the delivery ID stay the same when a message is sent again? Is each message a whole snapshot or a partial edit? What tells you which of two messages is newer? Which ticket states are allowed? For this exercise, the supplier resends a delivery with the same immutable ID until it gets a success reply. Every message is a whole snapshot with a revision number that only goes up. The allowed states are `open` and `closed`. Assume the receiver has already verified that the supplier sent the message.

**Success means** that a delivery which received a success reply can be found after a restart. The ticket ends at its highest valid revision, in whatever order the messages arrive. A message with an invalid state changes nothing and stays visible for a person to review.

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

The diagram shows the path of one delivery. The sender’s message is committed to an inbox. Once it is stored, the receiver replies that it was accepted. Separately, a worker takes the stored message and applies it, marks it stale or sends it to review.

The webhook is the supplier’s HTTP notification. A **snapshot** contains the entire ticket state at a particular revision. A worker later records the business outcome. Use immutable delivery IDs to recognize repeats and revision numbers to order distinct snapshots. Invalid data goes to a review queue, sometimes called a dead-letter queue.

Four rules turn that picture into code.

#### Rule 1. Save, then reply

First look at the failure Nadia saw on the first morning.

```mermaid
sequenceDiagram
    participant S as Supplier
    participant R as Receiver
    participant D as Database
    S->>R: Delivery a
    R-->>S: Accepted
    Note over R: Restart before the save
    R->>D: Read pending rows
    D-->>R: None
```

The diagram shows a receiver that replies too early. The supplier sends delivery a and gets an accepted reply. The receiver restarts before it has saved anything. When it comes back and looks for pending work, the database has none. The supplier has its success reply, so it will never send delivery a again.

Now the same delivery with the order reversed.

```mermaid
sequenceDiagram
    participant S as Supplier
    participant R as Receiver
    participant D as Database
    participant W as Worker
    S->>R: Delivery a
    R->>D: Insert inbox row and commit
    D-->>R: Saved
    R-->>S: Accepted
    Note over R: A restart here loses nothing
    W->>D: Read pending rows
    D-->>W: Delivery a
    W->>D: Update ticket and record outcome
```

The diagram shows the receiver inserting an inbox row and committing it before it replies. A restart after the reply loses nothing, because the row is on disk. Later a worker reads the pending rows, finds delivery a, updates the ticket and records the outcome. Had the restart come before the reply, the supplier would have sent delivery a again, which rule 2 handles.

The **inbox** is a table with one row per delivery. It is the scanned parcel on the shelf. The success reply can be any status in the 200 range. Many receivers use 202 Accepted, which HTTP defines as accepted for processing that has not been completed.

#### Rule 2. Recognize a repeat by its delivery ID

The inbox uses the delivery ID as its primary key. Saving the same delivery twice inserts nothing the second time, exactly as the ticket import did in INT-03. The supplier still gets a success reply, because from its side the message is safely delivered. The worker never sees a second job.

#### Rule 3. Let the revision decide what is newer

A delivery with a fresh ID can still carry old news. The worker compares the snapshot’s revision with the ticket’s revision and updates the ticket only if the snapshot is newer. Because a snapshot holds the whole state, skipping an older one loses nothing. A partial edit, such as “add this note”, could not be skipped so easily. Each edit would have to be applied in order, and a gap would mean waiting for the missing revision.

#### Rule 4. Park what can never succeed

A message with a state outside the allowed set will be just as invalid on the hundredth attempt. Retrying it blocks the work behind it. The worker records it for review and moves on. The ticket keeps its last valid state.

Each inbox row therefore has a small life.

```mermaid
stateDiagram-v2
    [*] --> Pending: saved before the reply
    Pending --> Applied: valid and newer
    Pending --> Stale: valid but older
    Pending --> Review: invalid state
    Applied --> [*]
    Stale --> [*]
    Review --> [*]
```

The diagram shows the states of one inbox row. It starts as pending when the receiver saves it. The worker moves it to applied if the snapshot is valid and newer than the ticket, to stale if it is valid but older, and to review if its state is invalid. A fresh delivery that repeats the ticket’s current revision also counts as stale, because it brings nothing new. Each of those three is final for that row.

> [!NOTE]
> The worker changes the ticket and records the outcome in one transaction. If it crashes halfway, both changes roll back and the row is still pending for the next run.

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

**Trace the receiver.** `receive` runs one statement inside `with db:` and looks at `rowcount`, the number of rows the statement changed.

| Call | Rows inserted | Returns | Inbox afterward |
| --- | --- | --- | --- |
| `("a", 2, "closed")` | 1 | `accepted` | a |
| `("a", 2, "closed")` again | 0 | `duplicate` | a |
| `("b", 1, "open")` | 1 | `accepted` | a, b |
| `("c", 3, "???")` | 1 | `accepted` | a, b, c |

The receiver accepts delivery c even though its state is nonsense. Its job is to store what arrived. Judging the content is the worker’s job. Every row starts with the outcome `pending`.

Then the first connection closes. Nothing has touched the ticket, which is still open at revision 0. This is the restart. All three rows are in a file on disk, so the second connection finds them.

**Trace the worker.** It reads the pending rows in the order they were saved and handles each in its own transaction. The key line is the `UPDATE`, which changes the ticket only `WHERE rev < ?`, that is, only when the ticket’s revision is lower than the snapshot’s.

| Row | State allowed? | Ticket before | Test in the `UPDATE` | Rows changed | Outcome | Ticket after |
| --- | --- | --- | --- | --- | --- | --- |
| a, revision 2, closed | Yes | 0, open | 0 < 2 is true | 1 | `applied` | 2, closed |
| b, revision 1, open | Yes | 2, closed | 2 < 1 is false | 0 | `stale` | 2, closed |
| c, revision 3, `???` | No | 2, closed | Not run | | `review` | 2, closed |

Delivery b arrived after a but describes an earlier moment, so the ticket stays closed. Delivery c has the highest revision of all and still changes nothing, because the state check comes first.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `with closing(sqlite3.connect(path)) as db:` | Use the connection for the indented lines, then close it. The second one stands for a restart |
| `with TemporaryDirectory() as tmp:` | Make a temporary folder and delete it afterward. `Path(tmp) / "inbox.db"` is a file inside it |
| `db.execute("... (?, ?, ?, 'pending')", event)` | SQLite fills the question marks from the tuple `event`, in order |
| `"accepted" if result.rowcount else "duplicate"` | Gives the first text when a row was added, and the second when the count is 0 |
| `.fetchall()` and `.fetchone()` | All the rows a `SELECT` found, as a list of tuples, and the first row alone |
| `for key, rev, state in ...:` | Take each row apart into three named values |
| `if state not in (...):` and `else:` | The first block runs when the state is not one of the two allowed. The `else` block runs otherwise |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Replying with success before the commit | A restart loses the message, and the supplier never sends it again | Reply only after the `with db:` block that saves the row has ended |
| Doing all the work before replying | Slow work passes the supplier’s deadline, so it resends while the receiver is busiest | Save, reply, and leave the work to a worker |
| Ordering messages by delivery ID or arrival time | An old snapshot that arrives late overwrites newer state | Compare revision numbers and apply only a newer one |
| Retrying an invalid message forever | The same error repeats and the messages behind it wait | Record it for review and continue with the next message |
| Treating a redelivered message as already done | Work that never committed is skipped | Look for the committed outcome. Process the message normally if there is none. |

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

### 1. Basic · Find what survives a restart

The sender receives an “accepted” response, then the service restarts before a worker runs. What should another worker be able to find?

<details>
<summary>Check your answer</summary>

A pending inbox row with the original ID, revision and state. The sender knows the service took responsibility. The ticket may still show the previous state until processing completes.

</details>

### 2. Intermediate · Reopen a closed ticket with a newer event

Allow 7 minutes.

1. In `demo.py`, inside the first database connection, add `receive(db, ("d", 4, "open"))` immediately after delivery c.
2. Predict the outcome for each delivery. Add the expected pair for d to the `rows` assertion and update the final ticket assertion. Run the script and inspect the printed list.
3. Call `receive` a second time with the same d before closing the connection. Print its result. Verify that the expected row list stays unchanged.

<details>
<summary>Check your work</summary>

Expect one new applied row and `(4, "open")`. If the row is missing, check whether you reused an immutable delivery ID. Delivery c remains in review even after d arrives. The repeated d returns `"duplicate"`. The sample assumes a delivery ID always has identical content.

</details>

### 3. Advanced · Lease jobs to workers and park the ones that keep failing

Allow 50 to 70 minutes. Use only the Python standard library. Work in a new file in a scratch folder.

The worked example has one worker that never crashes. The field case showed what a real queue adds: a worker can die at any point, and the queue then hands the job to another worker. Build that behavior, with three production constraints.

- **A lease.** A worker that claims a job holds it for 30 seconds. If the job is not acknowledged by then, the queue offers it again.
- **A delivery limit.** A job that has been handed out three times without an acknowledgement is parked as `dead` on the next claim. It must not block the jobs behind it.
- **One business action per delivery.** A redelivered job whose result is already committed must be acknowledged without being applied or relabelled.

Write these parts. Pass the time in as a plain number of seconds so that your trace controls the clock.

1. **Three tables.** Keep `inbox` and `ticket`, and give the ticket a `changes` counter that goes up by one on every applied update. Add `queue` with the delivery ID, the number of times the job has been handed out and the time from which it is free to claim.
2. **`receive`.** Save the inbox row and its queue row in one transaction.
3. **`claim`.** Take the oldest job that is free. If it has reached the limit, mark it `dead` and remove it. Otherwise count the handout and set its lease.
4. **`work`.** Claim a job. In one transaction, read the inbox row. If it already has an outcome, keep that outcome. If it is pending, validate it, apply it if newer and record the outcome. Acknowledge by deleting the queue row in a second, separate transaction. Add a way to simulate a crash just before the commit and just after it.
5. **A trace.** Receive deliveries a, a again, b and c from the worked example, plus `("p", 4, "open")`. Crash after the commit on a. Process b and c. Crash before the commit on p every time it is handed out. Show the redelivery of a after its lease ends, and show p being parked.

Hand in the program, its output, and one sentence on what would be recorded for delivery a if the worker skipped the check for an existing outcome.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class Crash(Exception):` | Create a new kind of exception with its own name. `raise Crash(key)` stops the step, as a real crash would |
| `db.executescript("""...""")` | Run several SQL statements from one piece of text |
| `return None, 0` | Hand back two values. `key, receives = claim(db, now)` takes them apart again |
| `crash=None, check_record=True` | Defaults, used when the caller leaves these values out |
| `f"{key} dead"` | An **f-string**. Python replaces the part in braces with its value. `{now:>2}` pads the number to two characters |
| `def step(db, now, **options):` | Collect any extra named values in a dictionary called `options`. `work(db, now, **options)` passes them on by name |
| `[receive(db, event, now=0) for event in EVENTS]` | Call `receive` for each event and keep the answers in a list |

```python
import sqlite3
from contextlib import closing

LEASE = 30        # seconds a worker may hold a job before the queue offers it again
MAX_RECEIVES = 3  # after this many deliveries the job is parked as dead


class Crash(Exception):
    """Stands for a worker that dies at a chosen point."""


def setup(db):
    db.executescript("""
        CREATE TABLE inbox (id TEXT PRIMARY KEY, rev INTEGER, state TEXT, outcome TEXT NOT NULL);
        CREATE TABLE queue (id TEXT PRIMARY KEY, receives INTEGER NOT NULL, free_at INTEGER NOT NULL);
        CREATE TABLE ticket (rev INTEGER, state TEXT, changes INTEGER);
        INSERT INTO ticket VALUES (0, 'open', 0);
    """)


def receive(db, event, now):
    """Save the delivery and its job together. Only then may the caller reply."""
    with db:
        new = db.execute(
            "INSERT INTO inbox VALUES (?, ?, ?, 'pending') ON CONFLICT (id) DO NOTHING", event
        ).rowcount
        if new:
            db.execute("INSERT INTO queue VALUES (?, 0, ?)", (event[0], now))
    return "accepted" if new else "duplicate"


def claim(db, now):
    """Lease the oldest free job, or park it once it has used up its deliveries."""
    with db:
        job = db.execute(
            "SELECT id, receives FROM queue WHERE free_at <= ? ORDER BY rowid LIMIT 1", (now,)
        ).fetchone()
        if job is None:
            return None, 0
        key, receives = job
        if receives >= MAX_RECEIVES:
            db.execute("UPDATE inbox SET outcome = 'dead' WHERE id = ?", (key,))
            db.execute("DELETE FROM queue WHERE id = ?", (key,))
            return key, 0
        db.execute(
            "UPDATE queue SET receives = receives + 1, free_at = ? WHERE id = ?",
            (now + LEASE, key),
        )
        return key, receives + 1


def work(db, now, crash=None, check_record=True):
    """One worker step: claim, then apply and record together, then acknowledge."""
    key, receives = claim(db, now)
    if key is None:
        return "nothing free"
    if receives == 0:
        return f"{key} dead"
    with db:
        rev, state, outcome = db.execute(
            "SELECT rev, state, outcome FROM inbox WHERE id = ?", (key,)
        ).fetchone()
        if outcome != "pending" and check_record:
            result = f"{key} already {outcome}"
        else:
            if state not in ("open", "closed"):
                outcome = "review"
            else:
                changed = db.execute(
                    "UPDATE ticket SET rev = ?, state = ?, changes = changes + 1 WHERE rev < ?",
                    (rev, state, rev),
                ).rowcount
                outcome = "applied" if changed else "stale"
            db.execute("UPDATE inbox SET outcome = ? WHERE id = ?", (outcome, key))
            result = f"{key} {outcome}"
        if crash == "before commit":
            raise Crash(key)  # an error leaves the block, so the whole step rolls back
    if crash == "after commit":
        raise Crash(key)      # the result is saved but the acknowledgement never happens
    with db:
        db.execute("DELETE FROM queue WHERE id = ?", (key,))  # the acknowledgement
    return f"{result}, receive {receives}, acknowledged"


def step(db, now, **options):
    try:
        print(f"t={now:>2}", work(db, now, **options))
    except Crash as error:
        print(f"t={now:>2} {error} crashed {options['crash']}")


EVENTS = [("a", 2, "closed"), ("a", 2, "closed"), ("b", 1, "open"), ("c", 3, "???"), ("p", 4, "open")]

with closing(sqlite3.connect(":memory:")) as db:
    setup(db)
    print("receive", [receive(db, event, now=0) for event in EVENTS])
    step(db, 0, crash="after commit")
    step(db, 1)
    step(db, 2)
    step(db, 3, crash="before commit")
    step(db, 4)
    step(db, 31)
    step(db, 34, crash="before commit")
    step(db, 65, crash="before commit")
    step(db, 96)
    outcomes = db.execute("SELECT id, outcome FROM inbox ORDER BY id").fetchall()
    ticket = db.execute("SELECT * FROM ticket").fetchone()
    waiting = db.execute("SELECT COUNT(*) FROM queue").fetchone()[0]
    print("outcomes", outcomes)
    print("ticket", ticket, "| jobs still queued", waiting)
    assert outcomes == [("a", "applied"), ("b", "stale"), ("c", "review"), ("p", "dead")]
    assert ticket == (2, "closed", 1) and waiting == 0

with closing(sqlite3.connect(":memory:")) as db:
    setup(db)
    receive(db, EVENTS[0], now=0)
    step(db, 0, crash="after commit")
    step(db, 31, check_record=False)
    print("without the record check:", db.execute("SELECT id, outcome FROM inbox").fetchall())
```

```text
receive ['accepted', 'duplicate', 'accepted', 'accepted', 'accepted']
t= 0 a crashed after commit
t= 1 b stale, receive 1, acknowledged
t= 2 c review, receive 1, acknowledged
t= 3 p crashed before commit
t= 4 nothing free
t=31 a already applied, receive 2, acknowledged
t=34 p crashed before commit
t=65 p crashed before commit
t=96 p dead
outcomes [('a', 'applied'), ('b', 'stale'), ('c', 'review'), ('p', 'dead')]
ticket (2, 'closed', 1) | jobs still queued 0
t= 0 a crashed after commit
t=31 a stale, receive 2, acknowledged
without the record check: [('a', 'stale')]
```

A correct result has these features.

- **Delivery a is applied once.** At `t=0` the worker commits the result and dies before acknowledging. At `t=31` the lease has ended, the job is handed out a second time, and the worker finds the outcome `applied` already recorded. It acknowledges and changes nothing. The ticket’s `changes` counter ends at 1.
- **The record check matters even with revisions.** The last three lines rerun that case without the check. The revision test stops a second update, so the ticket is still right. But the worker now relabels delivery a as `stale`, and the record of what happened is wrong. Anyone auditing the inbox would conclude that a was never applied.
- **A crash before the commit leaves no trace.** Each time p crashes, its ticket update and its outcome roll back together. The ticket never shows revision 4.
- **The failing job does not block the queue.** While a and p are leased, `t=4` reports nothing free, which is correct. After three handouts p is parked at `t=96`, at least 90 seconds after its first handout at `t=3`. Three leases of 30 seconds set that floor.
- **`dead` and `review` mean different things.** Delivery c was read, judged invalid and recorded in one attempt. Delivery p never finished an attempt. Both need a person, for different reasons.

A reviewer would ask how two workers are stopped from claiming the same job at the same instant. With several connections the claim must be one atomic step, which a broker provides. They would also ask how the lease compares with the slowest real job, and who looks at the dead rows.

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

**Take 4 minutes.** An interviewer says: “A supplier’s webhook closed a ticket, and ten minutes later the ticket was open again. Our logs also show one delivery we acknowledged and cannot find. Design the receiver.” Answer aloud, then score yourself.

Score one each for these three points.

- Placing the acknowledgement after the commit, and saying what that reply does and does not promise.
- Preserving the newest snapshot by comparing revisions, with the delivery ID used only to recognize repeats.
- Explaining why partial updates might instead require the missing revisions first.

## Handoff

“The ticket stayed closed. Supplier operations should correct delivery c and issue a new event.”

A fuller note names owners and limits. Say what was tested: four arrivals, one restart and one worker, on synthetic data. Say what an accepted reply means, so nobody reads it as “the ticket is updated”. Name who reviews parked messages. State what is not covered yet: checking the sender’s signature, more than one worker, and an alert on the age of the oldest pending message.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**Every provider publishes its own delivery contract. Read it first.** The details below were checked on 25 December 2026, and they differ more than you might expect.

| Question | [Stripe webhooks](https://docs.stripe.com/webhooks) | [GitHub webhooks](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks) |
| --- | --- | --- |
| How fast must you reply? | Return a 2xx quickly, before any complex logic | Reply with a 2XX within 10 seconds |
| Is a failed delivery sent again? | Yes, with exponential backoff for up to three days in live mode | No. GitHub [does not automatically redeliver](https://docs.github.com/en/webhooks/using-webhooks/handling-failed-webhook-deliveries) failed deliveries, so you request redelivery yourself |
| How do you spot a repeat? | Log the event IDs you have processed | The `X-GitHub-Delivery` header is unique per delivery and stays the same on redelivery |

Both tell you to hand the work to a queue and process it asynchronously. Stripe adds that it does not guarantee the order of events. A supplier that never resends changes your design: the inbox alone cannot recover a delivery that never arrived, so you also need the reconciliation that [INT-05](../INT-05/README.md) teaches.

**Check who sent it.** This lesson assumed a verified sender. In practice the provider signs each message. The **signature** is a short code computed from the message and a secret that only the two of you hold. You recompute it over the exact bytes you received and compare. Stripe sends a `Stripe-Signature` header that includes a timestamp, and its libraries reject timestamps more than five minutes old by default, which limits replays of a captured message. GitHub sends `X-Hub-Signature-256`. Both compute it with HMAC and SHA-256, a standard recipe that Python’s `hmac` module provides. Compare signatures with [`hmac.compare_digest`](https://docs.python.org/3/library/hmac.html) and not with `==`, whose timing can give an attacker hints about the right value. The [Standard Webhooks](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md) specification proposes common header names, `webhook-id`, `webhook-timestamp` and `webhook-signature`, so that receivers need not learn a new scheme for each provider.

**Real queues give you the lease and the limit.** You built both by hand in the Advanced exercise. A broker ships them.

| Tool | How acknowledgement works | Where failed messages go |
| --- | --- | --- |
| RabbitMQ | A consumer acknowledges each delivery. With [manual acknowledgements](https://www.rabbitmq.com/docs/confirms), a delivery left unacknowledged when the connection closes is requeued and marked as redelivered. | A dead-letter exchange that you configure |
| Amazon SQS | A received message is hidden for a [visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html), 30 seconds by default and at most 12 hours. The consumer deletes it when done. | A [dead-letter queue](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html) after `maxReceiveCount` receives |
| Celery | By default a task is acknowledged just before it runs. The [`acks_late`](https://docs.celeryq.dev/en/stable/userguide/tasks.html) option moves the acknowledgement to after it returns, for tasks that are idempotent. | Depends on the broker underneath |

When the acknowledgement comes after the work, each of these can hand the same message to a worker twice, so you still need the record check you wrote. When it comes first, a crash can lose the message. That is Celery’s default. RabbitMQ offers the same choice as automatic acknowledgement, which its documentation calls “fire-and-forget”. It gives up safety for speed.

**Team habits that prevent surprises.**

- Alert on the age of the oldest pending message, not only on queue length. Age is what the customer feels.
- Alert when anything lands in the dead-letter or review queue, and name the person who reads it.
- Build the replay tool before you need it: a command that puts a corrected or parked message back through the normal path.
- Set message expiry on purpose. The real case below shows what an expiry chosen for normal days does on a bad one.

**Where the lesson’s version breaks.** It has one worker and one database file. It trusts the sender. It never deletes old inbox rows. And it assumes whole snapshots, which many real feeds do not send.

### A real case

On 21 October 2018, routine maintenance on network equipment cut the link between a GitHub network hub and its main data center on the US East Coast. GitHub’s [October 21 post-incident analysis](https://github.blog/2018-10-30-oct21-post-incident-analysis/), written by Jason Warner and published nine days later, says the link came back after 43 seconds. The database problems that followed led to 24 hours and 11 minutes of degraded service. [SYS-05](../SYS-05/README.md#go-deeper) follows the database side of the same incident. Here the subject is the webhooks.

Early in the incident GitHub made a deliberate choice. It paused webhook delivery and GitHub Pages builds so that it would not put at risk data it had already received from users. The post describes this as putting data integrity ahead of site usability and time to recovery. That is this lesson’s separation in action: events went on being queued while their delivery was held.

Holding work builds a backlog. When processing resumed, the post reports more than five million hook events and 80 thousand Pages builds in the queue. GitHub had to drain it without flooding the partner systems that receive those webhooks.

Then a hidden rule surfaced. About 200,000 webhook payloads had outlived an internal time-to-live and were dropped. Engineers paused the processing and raised the limit. The post also admits that GitHub’s public estimates of the repair time, based on how fast the backlog was draining, missed some variables.

There are three things to take from it. A queue lets you choose what to pause, and GitHub made that choice to protect its users' data. An expiry on queued messages is a data-loss rule, so size it for your longest plausible outage. And if you receive someone else’s webhooks, some may never come, so keep a second way to find out what you missed.

### Project task

Build a webhook receiver that survives restarts, repeats and bad messages. Allow 60 to 120 minutes. You need only Python. The work prepares you for [CAP-01](../CAP-01/README.md), where an integration must reconcile a lost reply, and for [INT-07](../INT-07/README.md), where a worker’s job runs for a long time.

The scenario is fictional. A facilities company receives “work order changed” webhooks from a contractor’s system.

1. **Build the basic version.** Write a receiver with `http.server` that accepts `POST /hooks`. Read the delivery ID from a header and the snapshot from the JSON body. Save both to a SQLite inbox with the ID as primary key, then reply 202. Write a separate worker script that processes pending rows with the revision rule.
   *Acceptance check:* send three deliveries, stop the receiver before the worker has run, start it again and run the worker. Exactly three rows are processed. Sending one of them again leaves three rows and still returns 202.
2. **Extend it.** Add a signature. The sender computes an HMAC with SHA-256 over the delivery ID and the raw body, using a secret read from an environment variable, and sends it in a header. The receiver recomputes it and compares with `hmac.compare_digest`. Then write a sender script that delivers revisions out of order, repeats one and sends one invalid state.
   *Acceptance check:* a request with a wrong signature gets a 401 and stores nothing. After the worker runs, the work order holds its highest valid revision, the repeat created no second row and the invalid message is in review.
3. **Harden it.** Add the lease, the delivery limit and the record check from the Advanced exercise. Have the worker print the age of the oldest pending row on every pass. Add a replay command that puts a parked row back to pending after you correct it. Then load it: deliver 12 messages a minute for five minutes to a worker limited to eight a minute. To save time, run both ten times faster for 30 seconds.
   *Acceptance check:* killing the worker in the middle of a job never produces a second business action. The backlog at the end of the load is about 20, give or take one for the job in progress. The last message waits about two and a half minutes, or 15 seconds at the faster speed, and your printed ages show it. A replayed row is processed once. Your notes say in two sentences what a 202 from your receiver promises and what it does not.

### Keep learning

- [Best practices for using webhooks](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks) in the GitHub documentation. A one-page checklist: reply fast, verify the signature, use the delivery ID, expect missed deliveries. Suits a Basic or Intermediate reader.
- [Work Queues](https://www.rabbitmq.com/tutorials/tutorial-two-python), the second RabbitMQ tutorial for Python. It builds a worker with acknowledgements and durable messages in about 60 lines. You need a local RabbitMQ to run it, though reading it is useful on its own. Suits an Intermediate reader.
- [Receive Stripe events in your webhook endpoint](https://docs.stripe.com/webhooks). Read the best-practice sections on duplicates, ordering and quick replies as a model of a written delivery contract. Suits an Intermediate reader.
- [Consumer Acknowledgements and Publisher Confirms](https://www.rabbitmq.com/docs/confirms) in the RabbitMQ documentation. The full account of what each kind of acknowledgement guarantees. Suits an Advanced reader.
- [Standard Webhooks specification](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md). Read it from the sender’s side: signing, retry schedules and what to tell consumers. Suits an Advanced reader.

## Sources

- [RabbitMQ consumer recovery](https://github.com/rabbitmq/rabbitmq-website/blob/a426647fcea21f1aabe16e6cff6b608989036750/docs/confirms.md#L526-L542) explains why unacknowledged deliveries can reach another worker.
- [GitHub webhook guidance](https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md) covers asynchronous work and IDs that survive redelivery.
- [RabbitMQ dead letters](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/dlx.md) describes routing rejected messages away from the normal queue.
- [Python SQLite](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) explains the commit boundary used here.
- [RFC 9110, section 15.3.3](https://www.rfc-editor.org/rfc/rfc9110.html#name-202-accepted) defines 202 Accepted.
- [Stripe webhooks](https://docs.stripe.com/webhooks) documents quick replies, retries for up to three days, duplicate events, ordering and the signature header.
- [Handling failed webhook deliveries](https://docs.github.com/en/webhooks/using-webhooks/handling-failed-webhook-deliveries) states that GitHub does not automatically redeliver.
- [Amazon SQS visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html) and [dead-letter queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html) give the default and maximum timeout and the receive limit.
- [Celery tasks](https://docs.celeryq.dev/en/stable/userguide/tasks.html) describes the default acknowledgement and `acks_late`.
- [Standard Webhooks specification](https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md) lists the three headers and the signing scheme.
- [October 21 post-incident analysis](https://github.blog/2018-10-30-oct21-post-incident-analysis/) is the source for every figure in the real case.

---

[← Retry a support ticket import safely](../INT-03/README.md) · [Integrations](../../topics/INT.md) · [Synchronization and reconciliation →](../INT-05/README.md)
