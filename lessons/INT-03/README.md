# INT-03 · Retry a support ticket import safely

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 3 of 8

**60 minutes** · Intermediate · Builds on [INT-02](../INT-02/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Handle a lost response by retrying safely, preserving one ticket per event and limiting repeated attempts.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Explain why a client repeats a request and why it limits its retries in advance. [INT-02](../INT-02/README.md#key-idea) teaches this.
- Say what a transaction, a commit and a uniqueness constraint do. [DAT-03](../DAT-03/README.md#key-idea) teaches all three.
- Read SQL `INSERT` and `SELECT` statements run from Python. The [sqlite3 tutorial](https://docs.python.org/3/library/sqlite3.html#tutorial) in the Python documentation is enough.
- Write a Python function that catches one kind of exception, and run tests with `unittest`. The [basic example](https://docs.python.org/3/library/unittest.html#basic-example) shows what a test looks like.

Use Python 3.10 or later with SQLite 3.24 or later, which Python includes. The lab runs offline with fictional data.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Transaction.** A group of database changes that succeed or fail together. Taught in [DAT-03](../DAT-03/README.md).
- **Constraint.** A rule the database itself enforces, such as “these two columns together must be unique”. Taught in [DAT-03](../DAT-03/README.md).
- **Timeout.** Giving up on a reply after a set wait. The request may still have succeeded.
- **Webhook.** An HTTP message that one system sends to another to announce that something happened. New in this lesson.
- **Idempotency.** The property that repeating an operation has the same intended effect as doing it once. New in this lesson.
- **Idempotency key.** A stable reference sent with every attempt of one operation, so the receiver can tell that the attempts belong together. New in this lesson.
- **Receipt.** The receiver’s lasting record that links a key to the result it produced the first time. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. An export client asks for page `b` and receives a 429. Which cursor does it send next, and why?</summary>

It sends `b` again after waiting. The 429 carried no data, so nothing was collected for that cursor. A retry repeats the same request. This lesson asks what happens when the first attempt did succeed and the client could not know. If the retry rules are unfamiliar, reread the [key idea in INT-02](../INT-02/README.md#key-idea).

</details>

<details>
<summary>2. Two cashiers each see “one seat left” and each start a sale. Every sale is its own transaction. What stops both bookings from being stored?</summary>

A uniqueness constraint. If each seat on each trip has a unique booking key, the database accepts the first booking and rejects the second, whatever the two screens showed. A transaction on its own only keeps the steps of one sale together. This lesson uses the same kind of constraint to stop a second ticket. If that was not clear, reread the [key idea in DAT-03](../DAT-03/README.md#key-idea).

</details>

**Pick your path.** New to retries and duplicates: read in order. Know what an idempotency key is: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

You submit a reservation form and the confirmation screen goes blank. The desk may already have booked your seat. If you give the same booking reference when you try again, staff can find the existing reservation and will not create a second one.

Software has this problem every time a reply gets lost. **Idempotency** means that repeating an operation has the same intended effect as doing it once. An **idempotency key** is a stable reference, sent with every attempt, that tells the receiver which attempts belong together.

### A missing reply has two explanations

A sender that calls another system usually sees one of three things.

| What the sender sees | What may have happened | Safe next step |
| --- | --- | --- |
| A success reply | The work was done | Stop |
| A 4xx error reply, such as a 400 | The work was refused | Fix the request. Sending it again unchanged will not help. |
| No reply before the timeout | The request never arrived. Or it arrived, the work was done and the reply was lost. | Send the same request again with the same key |

The exception to the second row is the 429 from INT-02, where you wait and send the same request again. A 5xx reply belongs with the third row, because the server may have failed partway through the work. The lab leaves both out and looks only at the missing reply.

The third row is the hard one. From the sender’s side the two explanations look identical. If the sender gives up, an event may be lost. If it retries and the receiver treats the retry as new, the work is done twice. Only one arrangement is safe in both cases: the sender retries, and the receiver recognizes the repeat.

### Some operations repeat safely and some do not

Compare two commands that both start from zero seats.

| Command | After one attempt | After two attempts | Safe to repeat? |
| --- | --- | --- | --- |
| Set the number of seats to two | 2 | 2 | Yes |
| Add two seats | 2 | 4 | No |

Creating a ticket behaves like the second command. Each attempt adds a row unless the receiver detects the duplicate. INT-01 flagged the same thing about POST: sent twice, it can create two tickets. So an operation of this kind needs explicit duplicate detection, and the idempotency key is what the detection looks at.

### What makes a good key

| Property | Why it matters | In this lesson |
| --- | --- | --- |
| Chosen once, before the first network call | Every attempt carries it, including attempts after a restart | The provider’s event ID, such as `evt-731` |
| Names the decision, not the content | Two separate incidents can have the same subject line | The key is never the subject text |
| Unique within a stated scope | Two customers may use the same ID | The pair of account and event ID |
| New for a new decision | A second, deliberate request must not be swallowed as a repeat | A second incident arrives as `evt-732` |

Choose the key when the customer makes a decision, before the first network call. Keep it for retries, including after a restart. If the customer deliberately books two more seats later, issue a fresh key even when the seat count and customer name are identical.

A customer cares because duplicates cost real effort and sometimes money. A duplicated ticket sends two agents to the same problem. A duplicated order ships twice. The opposite mistake is as bad: a receiver that drops anything that looks similar will lose genuine new requests.

## Scenario

“When our warehouse printer breaks, two agents sometimes call us about the same ticket. Can you stop the double calls without dropping new requests?”

That request comes from the support manager of one customer account. You run an import service that several customers of a help-desk product share. Each customer has an account, such as `alder` or `birch`. The accounts, the events and the tickets are fictional. Only the linked real case and the sources describe real systems.

The help desk sends a **webhook**, an HTTP message announcing an event. Your importer creates a ticket, but the reply gets lost. The sender sees a timeout. It cannot tell whether the importer saved the ticket.

**Ask before coding.** Which ID survives a retry? Can two customers use the same ID? Can a subject change during redelivery? For this exercise, the provider sends one immutable `ticket.created` event per request. Immutable means the creation event’s fields cannot change. Its ID survives retries and is unique within one customer account. Edits arrive as separate events outside this lab. Assume the importer has already verified the sender and identified the account.

**Success means** one local ticket for any number of deliveries of the same event, with the same ticket ID on every successful response. Two customers reporting the same issue must still get separate tickets.

### How it works

The fix has a part on each side. The receiver makes a repeat harmless. The sender repeats only when it is useful, and only a limited number of times.

#### Trace the failure · 5 minutes

```mermaid
sequenceDiagram
    participant S as Help desk
    participant I as Importer
    participant D as SQLite
    S->>I: alder / evt-731
    I->>D: Insert ticket and commit
    D-->>I: Ticket 1 saved
    I--xS: Reply lost
    S->>I: Retry alder / evt-731
    I->>D: Try insert, then read by key
    D-->>I: Existing ticket 1
    I-->>S: Ticket 1
```

The diagram shows the help desk delivering event `evt-731` for account `alder`. The importer inserts a ticket and commits it, and the database confirms ticket 1. The importer’s reply is lost on the way back. The help desk retries the same event. This time the importer’s insert is skipped, it reads the existing row by its key and it answers with ticket 1.

Cover the bottom half of the diagram. If the importer blindly inserted a row on every delivery, how many tickets would the warehouse see? The first commit survives the lost reply, so the second delivery would create a second ticket.

#### The receiver: let the database decide

The receiver stores the key with the ticket and tells the database that the pair of account and event ID must be unique. Then every delivery runs the same three steps inside one transaction.

```mermaid
flowchart TD
    Event[Event arrives] --> Key{Account and event ID present?}
    Key -->|No| Reject[Reject before writing]
    Key -->|Yes| Insert[Insert unless the key exists]
    Insert --> Read[Read the row for that key]
    Read --> Same{Stored subject matches?}
    Same -->|No| Flag[Roll back and investigate]
    Same -->|Yes| Reply[Commit and reply with the ticket ID]
```

The diagram shows the receiver’s path for one delivery. An event with a blank account or event ID is rejected before anything is written, because it has no reliable key. Otherwise the receiver tries to insert the ticket, and the database skips the insert if the key already exists. The receiver then reads the row for that key. If the stored subject differs from the delivered one, it rolls back and flags the event for investigation. If it matches, it commits and replies with the ticket ID. A first delivery and a repeat take the same path and end with the same reply.

It is tempting to check first in application code: look for the ticket, and insert only if it is missing. That works with one worker and fails with two.

```mermaid
sequenceDiagram
    participant A as Worker A
    participant D as Database
    participant B as Worker B
    A->>D: Is there a ticket for evt-731?
    B->>D: Is there a ticket for evt-731?
    D-->>A: No
    D-->>B: No
    A->>D: Insert ticket
    B->>D: Insert ticket
    Note over D: Two tickets for one event
```

The diagram shows two workers that receive the same event at almost the same moment. Both ask the database whether a ticket exists and both are told no. Both then insert. Without a constraint the database now holds two tickets for one event. With the uniqueness constraint, the database itself refuses the second insert, however the two workers' steps interleave.

#### The sender: retry only a timeout, and only a few times

The sender resends the same event with the same key. It retries when it gets no reply, because that is the one case where a repeat can help. It does not retry a refusal such as a key conflict, because the same request would be refused again. And it stops after a fixed number of attempts, so an outage does not turn into an endless stream of requests. This is the retry budget from INT-02, applied to one request.

```mermaid
stateDiagram-v2
    [*] --> Attempt1
    Attempt1 --> Done: reply received
    Attempt1 --> Wait1: timeout
    Wait1 --> Attempt2: after 1 second
    Attempt2 --> Done: reply received
    Attempt2 --> Wait2: timeout
    Wait2 --> Attempt3: after 2 seconds
    Attempt3 --> Done: reply received
    Attempt3 --> Failed: timeout
    Done --> [*]
    Failed --> [*]
```

The diagram shows the sender’s policy as states. It makes a first attempt. A reply ends the work. A timeout leads to a one-second wait and a second attempt. A second timeout leads to a two-second wait and a third attempt. A third timeout ends in failure, which is reported to the caller with no further wait. Any error other than a timeout also goes straight to the caller, from whichever attempt raised it.

Together the two halves give the result the customer asked for. The sender may deliver an event more than once. The receiver creates the ticket once.

## Worked example

**Run the importer · 10 minutes.**

**1.** Run these commands from the repository root. The demo simulates a lost reply inside Python so you can repeat the failure without a network.

```sh
python3 -B lessons/INT-03/lab.py
```

```text
Attempt 1: response lost after commit
Attempt 2: received ticket 1
Stored tickets: 1
```

The file `lab.py` uses some Python that goes beyond [ENG-02](../ENG-02/README.md#how-it-works).

| Code | What it means |
| --- | --- |
| `def receive(..., *, lose_reply=False):` | `lose_reply` has a default. After the lone star, a caller must write its name, as in `lose_reply=True` |
| `all(isinstance(s, str) and s.strip() for s in (...))` | True when every value is text that is not blank |
| `ticket_id, original = ....fetchone()` | Take the first row the `SELECT` found and name its two values |
| `with closing(...) as db:` | Use the connection for the indented lines, then close it |
| `receive(db, *EVENT)` | The star hands over the three items of `EVENT` as separate values |
| `f"Attempt 1: {error}"` | An **f-string**. Python replaces the part in braces with its value |
| `if __name__ == "__main__":` | Run what follows only when this file is started directly |

**2.** Open [lab.py](lab.py). Find the `UNIQUE (account, event_id)` constraint, then read the two statements in `receive`.

```sql
INSERT INTO tickets (account, event_id, subject) VALUES (?, ?, ?)
ON CONFLICT (account, event_id) DO NOTHING
```

Read the question marks as slots for the account, event ID and subject. The first insert fills a new row. On redelivery, the pair `(alder, evt-731)` already exists. The conflict clause skips the insert and execution continues to the lookup. That is how both paths can return ticket 1. Skipping the insert alone would leave the sender without a ticket number.

The database enforces the key even if two workers try to insert at once. A separate “check first, insert later” in application code alone could let both workers conclude that the ticket is missing. The next `SELECT` reads the winning row. If the subject changed, the importer flags a conflict and preserves the original. On success the transaction commits as Python exits `with db`. Find where the timeout happens relative to that line.

Now follow the two attempts with their real values. The event is account `alder`, event ID `evt-731`, subject `Shipping label printer offline`.

| | Attempt 1 | Attempt 2 |
| --- | --- | --- |
| Key check | All three values are nonblank text | Same |
| `INSERT` | No row has this key. A row is created with ID 1. | The key exists. The insert is skipped. |
| `SELECT` by key | Returns ID 1 and the stored subject | Returns ID 1 and the stored subject |
| Subject comparison | Equal | Equal |
| Leaving `with db` | The new row is committed | Nothing new to commit |
| After the block | The demo raises `TimeoutError` to stand for the lost reply | The function returns 1 |
| What the sender sees | A timeout | Ticket 1 |
| Rows in `tickets` | 1 | 1 |

The timeout is raised after the `with db` block has ended, so the commit has already happened. That ordering is the whole failure: the work is saved and only the news of it is lost. An error raised inside the block behaves differently. The changed-subject check raises `ValueError` before the block ends, so the transaction rolls back, as DAT-03 showed.

**3.** Predict these outcomes after the first commit, then check [the tests](test_lab.py).

| New delivery | Expected result | Why |
| --- | --- | --- |
| alder, evt-731, same subject | Return ticket 1 | Redelivery |
| birch, evt-731, same subject | New ticket | Different account |
| alder, evt-732, same subject | New ticket | Another incident |
| alder, evt-731, different subject | Reject and investigate | Provider contract violated |
| alder, blank ID, same subject | Reject before writing | No reliable key |

```sh
python3 -B -m unittest discover -s lessons/INT-03 -v
```

Expect **9 tests** and `OK`. Five check the receiver, including a replay after closing and reopening a temporary database. Four check the reference sender. The demo itself starts with an empty in-memory database on every run.

> [!TIP]
> On Windows the command may be `python` or `py` in place of `python3`. The `-B` option only stops Python from writing cache files into the lesson folder.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Creating a fresh key inside the retry loop | Every retry looks like a new event, so each one creates another ticket | Choose the key once, before the first attempt, and store it with the pending request |
| Checking for a duplicate only in application code | Two workers both see no ticket and both insert | Put a uniqueness constraint on the key and let the database refuse the second insert |
| Leaving the account out of the key | Another customer’s event with the same ID returns the first customer’s ticket, and their own is never created | Include the account in both the constraint and the lookup |
| Using the subject as the key | Two separate incidents with the same subject collapse into one ticket | Use the ID the provider guarantees to be stable and unique |
| Retrying every kind of error | A rejected event is sent again and again and is rejected each time | Retry only a timeout. Let validation failures and conflicts reach the caller at once. |

## Field case

### A replay arrives after the duplicate record expires

A help desk keeps active tickets in a fast database for a day. A scheduled job moves older tickets and their event IDs into an archive. The import service checks only the active table. The provider allows an operator to replay a failed delivery for seven days.

Follow a single incident through that policy.

1. Monday at 09:00, event `evt-19` creates ticket 88 for Alder. Its response is lost.
2. Tuesday at 10:00, the archive job removes the row from the active table.
3. Thursday at 09:00, a support agent replays the event. After 72 hours the active table can accept the same key again, even with its uniqueness constraint.

Separate ticket storage from the **receipt**, the durable mapping from account and event ID to the original result. Keep the receipt and enough information to detect conflicting requests through the full replay period, plus a margin for delivery delays. Create the receipt and ticket in one transaction. At 20,000 new events a day, an eight-day policy holds roughly 160,000 receipts. Check retention rules with the customer before choosing which fields to keep.

**Longer recovery.** Disaster exercises sometimes replay a month of messages. Can an eight-day receipt policy still guarantee one ticket per event?

<details>
<summary>Set an honest recovery boundary</summary>

Only if older replays use another reliable check. Reconcile archived event IDs before enabling those writes, or extend receipt retention with approval. Hold unverifiable messages for review. A matching subject alone cannot identify the original incident.

</details>

## Practice

### 1. Basic · Count the sends and waits

The sender times out once and the next attempt returns ticket 1. How many calls to `send` and `wait` should the sender have made? Which reference should remain the same?

<details>
<summary>Check your answer</summary>

Two sends and one wait of one second. Both sends must carry the same account and event ID. A fresh ID could create an additional ticket for the same incident.

</details>

### 2. Intermediate · Implement a bounded retry policy

**Build the sender · 20 minutes.** Your customer also owns the system sending these events. They want a retry policy with a hard limit so an outage will not trigger an endless stream of requests.

1. Create `lessons/INT-03/my_retry.py` with this starter. The caller supplies `send()`, which resends the same event, and `wait(seconds)`, which records delays in tests.

   ```python
   def send_with_retry(send, wait):
       return send()
   ```

2. Run the practice check below. The starter passes the immediate success case but fails when a timeout occurs.

   ```sh
   python3 -B lessons/INT-03/test_lab.py --practice RetryTests
   ```

3. Implement **three total attempts**. Return the first successful result immediately. After the first timeout, call `wait(1)`. After the second, call `wait(2)`. Let the third timeout reach the caller. Let any other exception reach the caller immediately, even if an earlier attempt timed out. Catching only `TimeoutError` keeps validation failures from triggering retries.
4. Repeat the practice check. Look for **4 tests** and `OK`. This command imports your file. Default test discovery always checks the reference solution.

<details>
<summary>Check your work</summary>

Compare your code with [one worked answer](retry_solution.py). The loop handles the first two attempts and delays. The third call can sit outside the loop because there is no later attempt to schedule. If it fails, the exception reaches the caller.

| Symptom | Check |
| --- | --- |
| `No module named 'my_retry'` | Save your file alongside `test_lab.py`. |
| Two tickets appear for one event | Check whether the sender generated a fresh event ID on retry. |
| Another customer’s ticket disappears | Check whether the constraint and lookup both include the account. |
| The final timeout test fails | Trace the calls. The last send should end the sequence without a wait. |

</details>

### 3. Advanced · Keep a receipt that outlives the ticket

Allow 50 to 70 minutes. Use only the Python standard library. Work in a new file outside the lesson folder.

The field case showed the weakness of the lab’s design. The key lives on the ticket row, so when an archive job removes the row, the key goes with it. Build the fix, with three production constraints from the customer.

- The provider can replay an event for seven days. Keep receipts for eight days, one day of margin.
- The customer’s retention rules say the receipt must not hold ticket text. Store a fingerprint of the subject, made with SHA-256 from `hashlib`, and compare fingerprints.
- An event too old to check against a receipt must be held for review. It must not create a ticket.

Write these parts. Pass day numbers in as plain integers so that your tests control time.

1. **Two tables.** `tickets` holds the active tickets with the day each was created. `receipts` holds account, event ID, fingerprint, ticket ID and the day the event occurred, with the account and event ID as its primary key.
2. **`receive`.** In one transaction, look up the receipt. If there is none, insert the ticket and then the receipt. If there is one with the same fingerprint, return its ticket ID. If the fingerprint differs, raise a conflict. Before any of that, refuse blank keys, and hold any event that occurred more than eight days before today.
3. **`archive` and `purge`.** `archive` deletes tickets created before today from the active table. `purge` deletes receipts for events that occurred more than eight days before today.
4. **A trace.** Reproduce the field case: a first delivery on day 0, the archive on day 1, a replay on day 3. Then send a changed subject on day 3, a replay on day 8, a purge and a replay on day 9, and a new event on day 9. Also show what happens when a second receipt for the same key is inserted in a transaction together with a new ticket.

Hand in the program, its output and one line that says how many receipts the store holds at 20,000 events a day.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class Conflict(Exception):` | Create a new kind of exception with its own name, so `except Conflict` catches only that kind |
| `db.executescript("""...""")` | Run several SQL statements from one piece of text |
| `sha256(subject.encode("utf-8")).hexdigest()` | Turn the subject into bytes, then into a fingerprint of 64 characters |
| `.lastrowid` and `.rowcount` | The ID the database gave the new row, and the number of rows a statement changed |
| `f"SELECT COUNT(*) FROM {table}"` | Fills in the table name. Do this only with names your own code chose. Values from outside belong in `?` slots |
| `receive(db, *EVENT, occurred_day=0, today=3)` | Three values from the tuple, then two passed by name |
| `20_000` | The number 20,000. Python ignores the underscore |

```python
import sqlite3
from contextlib import closing
from hashlib import sha256

RETENTION_DAYS = 8  # seven-day replay window plus one day of margin


class Conflict(Exception):
    """Same key, different content. Someone must investigate."""


class Held(Exception):
    """Too old to check against a receipt. Hold for manual review."""


def setup(db):
    db.executescript("""
        CREATE TABLE tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account TEXT NOT NULL,
            subject TEXT NOT NULL,
            created_day INTEGER NOT NULL
        );
        CREATE TABLE receipts (
            account TEXT NOT NULL,
            event_id TEXT NOT NULL,
            fingerprint TEXT NOT NULL,
            ticket_id INTEGER NOT NULL,
            occurred_day INTEGER NOT NULL,
            PRIMARY KEY (account, event_id)
        );
    """)


def fingerprint(subject):
    return sha256(subject.encode("utf-8")).hexdigest()


def receive(db, account, event_id, subject, occurred_day, today):
    """Return the ticket ID for this event, creating the ticket at most once."""
    if not all(isinstance(s, str) and s.strip() for s in (account, event_id, subject)):
        raise ValueError("account, event_id and subject must all be nonempty strings")
    if today - occurred_day > RETENTION_DAYS:
        raise Held("older than the receipt window")

    mark = fingerprint(subject)
    with db:  # the ticket and its receipt commit together or not at all
        seen = db.execute(
            "SELECT fingerprint, ticket_id FROM receipts WHERE account = ? AND event_id = ?",
            (account, event_id),
        ).fetchone()
        if seen is None:
            ticket_id = db.execute(
                "INSERT INTO tickets (account, subject, created_day) VALUES (?, ?, ?)",
                (account, subject, today),
            ).lastrowid
            # If another worker stored this key first, the primary key rejects this
            # row, the error leaves the block and the new ticket is rolled back.
            db.execute(
                "INSERT INTO receipts VALUES (?, ?, ?, ?, ?)",
                (account, event_id, mark, ticket_id, occurred_day),
            )
            return ticket_id
        if seen[0] != mark:
            raise Conflict("same key, different subject")
        return seen[1]


def archive(db, today):
    """Take tickets created before today out of the active table. Receipts stay."""
    with db:
        return db.execute("DELETE FROM tickets WHERE created_day < ?", (today,)).rowcount


def purge(db, today):
    """Delete receipts that no replay inside the window can still need."""
    with db:
        return db.execute(
            "DELETE FROM receipts WHERE occurred_day < ?", (today - RETENTION_DAYS,)
        ).rowcount


def count(db, table):
    return db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]


EVENT = ("alder", "evt-19", "Shipping label printer offline")

with closing(sqlite3.connect(":memory:")) as db:
    setup(db)
    print("day 0 first delivery -> ticket", receive(db, *EVENT, occurred_day=0, today=0))
    print("day 1 archive moved", archive(db, today=1), "ticket out of the active table")
    again = receive(db, *EVENT, occurred_day=0, today=3)
    print("day 3 replay -> ticket", again, "| active tickets", count(db, "tickets"),
          "| receipts", count(db, "receipts"))
    try:
        receive(db, "alder", "evt-19", "Wrong parcel", occurred_day=0, today=3)
    except Conflict as error:
        print("day 3 changed subject ->", error)
    try:
        with db:
            db.execute("INSERT INTO tickets (account, subject, created_day) VALUES ('alder', 'x', 3)")
            db.execute("INSERT INTO receipts VALUES ('alder', 'evt-19', 'x', 99, 0)")
    except sqlite3.IntegrityError:
        print("day 3 second worker -> receipt refused, active tickets", count(db, "tickets"))
    print("day 8 replay -> ticket", receive(db, *EVENT, occurred_day=0, today=8))
    print("day 9 purge removed", purge(db, today=9), "receipt")
    try:
        receive(db, *EVENT, occurred_day=0, today=9)
    except Held as error:
        print("day 9 replay -> held:", error, "| active tickets", count(db, "tickets"))
    print("day 9 new event -> ticket", receive(db, "alder", "evt-20", EVENT[2], occurred_day=9, today=9))
    print("receipts kept at 20,000 events a day:", 20_000 * (RETENTION_DAYS + 1))
    assert again == 1 and count(db, "tickets") == 1 and count(db, "receipts") == 1
```

```text
day 0 first delivery -> ticket 1
day 1 archive moved 1 ticket out of the active table
day 3 replay -> ticket 1 | active tickets 0 | receipts 1
day 3 changed subject -> same key, different subject
day 3 second worker -> receipt refused, active tickets 0
day 8 replay -> ticket 1
day 9 purge removed 1 receipt
day 9 replay -> held: older than the receipt window | active tickets 0
day 9 new event -> ticket 2
receipts kept at 20,000 events a day: 180000
```

A correct result has these features.

- **Day 3 replay.** It returns ticket 1 while the active table holds 0 tickets. The answer came from the receipt. If your replay returns ticket 2, the key is still tied to the ticket row.
- **Changed subject.** It raises the conflict and stores nothing. The comparison used fingerprints, and the receipts table has no column of ticket text.
- **Second worker.** The duplicate receipt is refused by the primary key. Because the ticket and the receipt were inserted in one transaction, the extra ticket is rolled back and the active count stays at 0. A real worker would then call `receive` again and find the receipt. This refusal is what makes the design safe. Python’s `sqlite3` opens the transaction at the first `INSERT`, so the lookup before it does not lock anything, and two workers can both find no receipt.
- **Day 8 and day 9.** On day 8 the event is exactly eight days old and is still answered from its receipt. On day 9 the purge removes that receipt, and the same replay is held. It does not create a ticket. The two rules use the same boundary, so an event is never accepted after its receipt has gone.
- **New event on day 9.** It gets ticket 2. The table uses `AUTOINCREMENT` so that an ID freed by the archive is never given to a different ticket.
- **Size.** The store keeps receipts for today and the eight days before it, which is nine days of events: 180,000 at 20,000 a day. The field case’s figure of roughly 160,000 counted eight.

A reviewer would ask what happens to held events, and who looks at them. They would also ask whether a fingerprint of the subject alone is enough. If the provider’s event had more fields, the fingerprint should cover every field that must not change.

</details>

## Quiz

1. A receipt is the importer’s only duplicate check. It expires after one day. A valid replay arrives on day three. What risk remains?
   - A. The same event may create another ticket
   - B. The provider must issue a new event ID
   - C. The importer must reject all events from that account

2. Which event should trigger an investigation under this exercise’s contract?
   - A. Same subject, new event ID
   - B. Different account, same event ID
   - C. Same account and ID, different subject

3. The third attempt times out. What should the sender do?
   - A. Return the timeout to the caller without waiting again
   - B. Generate a new event ID and start again
   - C. Wait four seconds before reporting the failure

<details>
<summary>Answers and explanations</summary>

1. **A** — Uniqueness protects stored keys. Once the only evidence expires, the importer can treat an old event as new.
2. **C** — Each creation event is immutable within an account. Changed content under its key conflicts with the stored event.
3. **A** — The allowed attempts are exhausted. Another delay serves no retry, and a fresh ID risks a duplicate.

</details>

## Interview

**Take 5 minutes.** A second worker receives the same event. Later, someone adds a call to an email service after each commit. Can you promise customers exactly one email? Draw the failure window and explain your response to both an engineer and a support manager.

Score one point per item. Repeat the drill until you can give all four answers without notes.

- Explain how a lost response can hide a successful commit.
- Justify the account and event key, including the case of two different tickets with the same subject.
- Separate a temporary timeout from a conflicting payload. Bound retries and explain why adding random variation to delays can spread retry traffic.
- Identify that SQLite protects only the local write. Propose saving a pending email in the same transaction, then having a worker send it with a stable key honored by the email provider. If the provider cannot deduplicate, a lost email acknowledgement still leaves uncertainty.

## Handoff · 5 minutes

Write three sentences to the support manager. State the verified result, one limitation and a rollout check. For example, “In our replay test, two deliveries produced one ticket. We have only tested the ticket import, so follow-up emails need a separate check. During a one-account pilot, support operations will reconcile distinct event IDs with ticket counts and pause the rollout if they differ.”

In a real deployment, use durable storage shared by the workers, retain keys throughout the provider’s replay window, and investigate rejected events. Avoid logging ticket text. The fixed delays here make tests predictable. Set real timeouts and retry limits against the customer’s latency budget.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**The key usually travels in a header.** Stripe’s API is a widely copied example. Its page on [idempotent requests](https://docs.stripe.com/api/idempotent_requests) says the client sends an `Idempotency-Key` header of up to 255 characters and suggests a random version 4 UUID. For its v1 API, Stripe saves the status code and body of the first request made with a key and returns that saved response to every retry, including a saved 500 error. It compares the parameters of a retry with the original and returns an error if they differ. It removes keys once they are at least 24 hours old, and a key reused after that is treated as new. A common header for all APIs is being standardized at the IETF. On 25 December 2026 [The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) was an active Internet-Draft, so it is not yet a standard.

**Receivers store the key in one of three ways.**

| Design | How it works | Good for | Watch for |
| --- | --- | --- | --- |
| Constraint on the business table | The key is a unique column pair on the ticket itself. This is the lab. | Small services where the row lives as long as the key is needed | The key disappears when the row is archived |
| Separate receipt table | A table maps each key to a fingerprint and the saved result. The Advanced exercise builds one. | Replays that outlive the business row, and replies that must be repeated exactly | Retention. The store grows with traffic and needs a purge. |
| A managed utility | A library wraps your function and keeps the records for you, as the [Powertools for AWS Lambda idempotency utility](https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md) does | Teams on that platform who want the standard behavior | Defaults. Its records expire after one hour unless you change `expires_after_seconds`. |

**The same key can arrive while the first attempt is still running.** A receipt that is written only at the end cannot help then. Real systems treat this as its own case. Stripe’s page says a request that conflicts with another one still executing gets no saved result and can be retried. The Powertools utility raises `IdempotencyAlreadyInProgressError`, which its documentation calls safe to retry. In the lab the database’s lock and the uniqueness constraint play that part.

**Retry rules are written per response.** The Amazon EC2 guide on [ensuring idempotency](https://docs.aws.amazon.com/ec2/latest/devguide/ec2-api-idempotency.html) ends with a small table that is a good model for any sender: do not retry a 200, do not retry a 400-series error, and retry a 500-series error with backoff. For providers that signal throttling with 429, add a row for it: wait, then retry. Add jitter to the waits, as the [Go deeper section of INT-02](../INT-02/README.md#go-deeper) explains.

**Work outside the database needs its own key.** The transaction protects the ticket. It does not protect an email, a payment or a call to another service made after the commit. The usual pattern is the one in the interview question: save a “pending” row in the same transaction, let a worker perform the outside action later, and give that action a stable key of its own. [INT-04](../INT-04/README.md) builds the worker and [INT-07](../INT-07/README.md) handles the case where the outside action must be undone.

**Team habits that prevent surprises.**

- Write the key into the API contract: its name, its scope, how long it is remembered and what a mismatch returns.
- Deliver every test event twice in automated tests. A duplicate is then a test failure and not a production surprise.
- Log the key and the outcome of each attempt. Leave the payload out of logs.
- Set receipt retention from the provider’s replay window plus a margin, and write down who approved it. Where retention is a legal or regulatory question, the customer’s compliance team decides.
- Alert on conflicts. A changed payload under an old key means one of the two systems has broken the contract.

**Where the lab’s version breaks.** It uses one SQLite file, so it cannot serve workers on several machines. Its key dies with the ticket row. Its sender waits fixed times with no jitter. It trusts that the sender was verified somewhere else.

### A real case

Amazon EC2 has a call named `RunInstances` that starts virtual machines. Malcolm Featonby, a principal engineer at Amazon Web Services, uses it as the example in the Amazon Builders' Library article [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/).

The problem is this lesson’s. A customer wants at most one instance for a workload. The call times out with no reply. The article points out that simply retrying could start a second instance, and that the customer would otherwise have to work out afterward whether the first one exists.

AWS put the fix in the API contract. The caller supplies a unique client request identifier, which EC2 calls `ClientToken`. The AWS command-line tool and SDKs create one when the caller does not and reuse it on retries. A retry with the same token gets a response that means the same as the first one. The service stores the original parameters with the token, so a retry that changes them is refused. The EC2 guide names that error `IdempotentParameterMismatch` and limits a token to 64 ASCII characters. The article stresses that recording the token and creating the resources must happen as one all-or-nothing step. Otherwise a token could exist with no instance, or an instance with no token.

The article also deals with time. Keeping every token forever is described as impractical. For instances, AWS keeps the token for the lifetime of the resource plus an interval.

Each part maps onto the lab. The token is your account and event ID. The parameter mismatch is your changed-subject rejection. The all-or-nothing step is the ticket and its key committing together. The retention question is the field case. What to take from it: idempotency was designed into the contract, with the sender’s tools generating the key, and was not left for each caller to invent.

### Project task

Build an order endpoint that survives a flaky network. Allow 60 to 120 minutes. You need only Python. The work prepares you for [CAP-01](../CAP-01/README.md), where you must reconcile a lost reply, and for the take-home in [IVW-06](../IVW-06/README.md).

The scenario is fictional. A bakery supplier lets cafes place a standing order through an API. A cafe’s ordering script sometimes loses its connection just after sending.

1. **Build the basic version.** Write a receiver function, or a small `http.server` service, that accepts a cafe ID, an idempotency key and an order body. Store orders in SQLite with a uniqueness constraint on the cafe and the key. Return the order ID.
   *Acceptance check:* sending the same order five times leaves one row and returns the same order ID five times. The same key from a second cafe creates a second order.
2. **Extend it.** Store a fingerprint of the order body with the key. Refuse a reused key whose body differs, with a stable error code. Add a switch that makes the receiver lose its reply after the commit for every third request it handles. Count the requests. With a random one in three, some order will usually lose all three replies. Send 50 different orders through your `send_with_retry` from exercise 2. Pass a `wait` that only records the delay, so the run does not take half a minute. If you built a `http.server` service, a dropped connection reaches the client as a `ConnectionError` or a `URLError`, so have `send` turn those into `TimeoutError`.
   *Acceptance check:* the table holds exactly 50 orders. Those 50 orders took exactly 74 sends, because 24 replies were lost. A reused key with a different quantity is refused and the stored order is unchanged.
3. **Harden it.** Move the keys into a receipt table with a retention period and a purge, as in the Advanced exercise. Hold requests that are too old to check. Deliver the same key from two threads at once, each with its own database connection. One thread will often get `sqlite3.IntegrityError` from the receipt table. Catch it, look the key up again and return the stored order ID. Restart the receiver in the middle of a run of 50 orders. Log the key and the outcome of every attempt without the order body.
   *Acceptance check:* the two threads produce one order and both receive its ID. The interrupted run still ends with exactly 50 orders. Your log lets a reader count attempts per key, and it contains no order contents. You can state in two sentences how long keys are kept and why.

### Keep learning

- [Idempotent requests](https://docs.stripe.com/api/idempotent_requests) in the Stripe API reference. One short page that states a complete policy: header, key length, what is saved, mismatch handling and expiry. Suits a Basic or Intermediate reader.
- [UPSERT](https://www.sqlite.org/lang_upsert.html) in the SQLite documentation. It explains `ON CONFLICT`, which constraints it applies to and when it was added. Read it before you change the lab’s SQL. Suits an Intermediate reader.
- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) from the Amazon Builders' Library. Read it for the reasoning behind each design choice, including late-arriving retries. Suits an Intermediate or Advanced reader.
- [Designing robust and predictable APIs with idempotency](https://stripe.com/blog/idempotency) by Brandur Leach on the Stripe blog, 22 February 2017. It walks through the failure cases of a request one at a time. Suits an Intermediate reader.
- [Implementing Stripe-like Idempotency Keys in Postgres](https://brandur.org/idempotency-keys) by the same author. A full design for a receipt table when one request has several steps. Suits an Advanced reader.
- [The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/). The draft standard. Read it to see how a contract for keys is worded. Suits an Advanced reader.

## Sources

- [AWS Powertools guidance on expiration windows](https://github.com/aws-powertools/powertools-lambda-python/blob/b1412ee9fb05773943087381c947ee3d6f6122a9/docs/utilities/idempotency.md#L348-L353) shows how a previously seen request can be treated as new after its record expires.
- [GitHub webhook guidance](https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md) gives a concrete example of a delivery ID that survives redelivery. Check each provider’s contract separately.
- [SQLite UPSERT tests](https://github.com/sqlite/sqlite/blob/master/test/upsert1.test) demonstrate targeted conflict handling in cases 101 and 102.
- [CPython’s SQLite documentation](https://github.com/python/cpython/blob/3.10/Doc/library/sqlite3.rst#how-to-use-the-connection-context-manager) explains when a transaction commits or rolls back.
- [AWS Lambda Powertools](https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md#payload-validation) covers key selection, expiration and changed payloads.
- [Stripe’s Node SDK](https://github.com/stripe/stripe-node#network-retries) shows how an API client combines bounded retries, increasing delays and idempotency keys.
- [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html) states that the syntax was added in version 3.24.0 and applies only to uniqueness constraints.
- [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests) documents the header, the saved response, the parameter comparison and the 24-hour removal.
- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) and the [Amazon EC2 idempotency guide](https://docs.aws.amazon.com/ec2/latest/devguide/ec2-api-idempotency.html) support the real case, the error name and the retry table.
- [The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) shows the draft’s status.

---

[← Pagination, rate limits and retry budgets](../INT-02/README.md) · [Integrations](../../topics/INT.md) · [Webhooks and message queues →](../INT-04/README.md)
