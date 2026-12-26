# SYS-02 · Service boundaries and storage choices

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 2 of 8

**45 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-01](../SYS-01/README.md), [DAT-01](../DAT-01/README.md), [INT-01](../INT-01/README.md)

**Goal.** Choose when to acknowledge a request and show how the customer can check what happened next.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Tell a promise about a total from a promise about speed, and say why the second needs a test. [SYS-01](../SYS-01/README.md#how-it-works) teaches this.
- Say what one row in a table stands for and why two accounts can both have a ticket 42. [DAT-01](../DAT-01/README.md#key-idea) teaches this.
- Read an HTTP request and response, and say what the status codes 201 and 400 mean. [INT-01](../INT-01/README.md#key-idea) teaches this.
- Read a short Python function and run it in a terminal. [ENG-02](../ENG-02/README.md) covers the Python you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Synchronous.** The caller waits while the work is done and gets the result in the same reply. New in this lesson.
- **Asynchronous.** The service accepts the work now, replies straight away and finishes the work later. New in this lesson.
- **Durable.** Stored so that it survives a crash or a restart. A value held only in a program’s memory is not durable. New in this lesson.
- **Transaction.** A group of database changes that either all happen or none happen. Taught in [DAT-03](../DAT-03/README.md).
- **Worker.** A program that runs in the background, picks up waiting jobs one at a time and does them. New in this lesson.
- **Message broker.** A separate service that holds messages from one program until another program collects them. Many teams call the waiting line inside it a queue. New in this lesson.
- **Transactional outbox.** A database table of messages that the application still owes to another system, written in the same transaction as the business change. New in this lesson.
- **Idempotent.** Safe to repeat. Sending the same request twice leaves the same result as sending it once. Taught in [INT-03](../INT-03/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A customer wants two promises: room for 30 days of records, and an answer within half a second at the busiest minute. Which one can arithmetic support?</summary>

The first. Storage is a total, so you can multiply it out. The second is about speed under pressure, and only a load test supports it. If the split felt unfamiliar, reread [step 6 in SYS-01](../SYS-01/README.md#how-it-works).

</details>

<details>
<summary>2. In INT-01 the server answered a create request with status 201 and an ID. What does the app now know?</summary>

It knows the ticket was created and can be read later by that ID. A 201 reports finished work. This lesson adds 202, which means the request was accepted and the work is not finished. If status codes felt unfamiliar, reread the [key idea in INT-01](../INT-01/README.md#key-idea).

</details>

**Pick your path.** New to service design: read in order. Know what a queue and a background worker are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

In a synchronous operation, the caller waits for the requested work to finish. In an asynchronous one, the service can accept responsibility now and finish later. The response needs to say exactly which step succeeded.

A print shop gives you a job number as soon as it stores your file. The printer can run out of paper afterward. You still have a valid receipt, and the shop needs a separate way to tell you when the prints are ready.

The job number is an **acknowledgment**: a reply that says “we have your request”. Everything in this lesson comes from three questions about that reply.

| Question | Print shop | A software service |
| --- | --- | --- |
| What exactly has succeeded? | The file is stored. Nothing is printed yet | The request is saved. The slow step has not run |
| Where is the request kept, and would it survive a crash? | On the shop’s disk, not in the assistant’s head | In a durable store, not in a program’s memory |
| How will the customer learn the rest? | A text message, or they come back and ask | A status page they can check, or a notification |

The two styles trade different things.

| | Synchronous | Asynchronous |
| --- | --- | --- |
| The caller gets | The final result | A receipt and a way to check later |
| Time to reply | As long as the slowest step | Only as long as it takes to save the request |
| When a slow step fails | The caller sees the failure at once | The receipt is still valid, and the work waits |
| Extra parts to build | None | A place to hold pending work, a worker and a status check |
| Suits | Quick steps that the caller needs before moving on | Slow or unreliable steps that the caller can wait for |

Choose storage by asking what must still be true after a crash. A database transaction can keep a business record and its pending work together. A queue can absorb bursts and distribute work to many consumers, but a separate broker creates another failure boundary. A cache, which is a fast store of copies, can speed up status lookups while the database remains **authoritative**. The authoritative store holds the copy that counts as correct when two stores disagree, and some teams call it the source of truth. Start with the smallest set of systems that can keep the promises on the receipt.

A **service boundary** is the line where one program hands work to another: the device to the API, the API to the database, the worker to the review service. Each side of a boundary can fail while the other keeps running. A customer cares because a boundary in the wrong place produces the worst kind of failure, a receipt in someone’s hand for work that no system remembers.

## Scenario

A store files a damaged delivery claim. The clerk needs a receipt within 500 milliseconds. A separate fraud review sometimes takes two seconds. Ask exactly what the receipt promises. A claim number proves the store filed a report. It cannot promise that finance approved a refund.

The retailer’s store operations lead puts it this way: “The clerk has a customer standing at the counter. They need a claim number on the screen in half a second, every time. I do not mind if the fraud check takes longer, as long as nobody is told a refund is approved before it is.” You succeed when the clerk gets a receipt inside the limit, the receipt says only what is true, no accepted claim can be lost, and the clerk has a way to see what happened next.

The steps and their usual times are these. The numbers are fictional.

| Step | What it does | Typical time |
| --- | --- | --- |
| Validation | Checks the clerk’s identity, the store and the fields on the form | 60 ms |
| Persistence | Saves the claim in the claims database | 90 ms |
| Fraud review | Calls a separate review service | 100 ms on a good day, 2,000 ms on a bad one |

### How it works

There are two ways to arrange those steps.

```mermaid
flowchart TD
    A[Store device] -->|Authenticated request| B[Claims API]
    B -->|Synchronous| C[Review service]
    C --> D[Claims database]
    B -->|Asynchronous| E[Claim and pending job in one transaction]
    E --> D
    D --> F[Worker claims pending job]
    F --> C
```

The untrusted device crosses into the service at the API. Check identity and store membership there. Both designs keep the authoritative claim in the database. The review service should accept calls only from authorized applications. In the asynchronous path, a worker (a background process) picks up each pending job.

The seven steps below build the asynchronous design one decision at a time.

#### Step 1. Write the promise on the receipt

Start with the words, before any diagram. What will the clerk’s screen say? “Claim 1042 received, awaiting review” promises that the claim is stored. “Claim 1042 approved” promises a decision. The design has to make the words true at the moment they appear.

#### Step 2. Add up the time

In the synchronous design the clerk waits for every step.

`60 ms validation + 2,000 ms review + 90 ms persistence = 2,150 ms`

That is more than four times the 500 ms limit. On a good day the review takes 100 ms and the total is 250 ms, which passes. A design that passes on good days and fails on bad ones cannot support the promise in the scenario.

#### Step 3. Move the slow step behind a durable handoff

Take the review out of the clerk’s wait. The API validates the claim, saves it and replies.

`60 ms validation + 90 ms persistence = 150 ms`

The review still has to happen, so the API must leave a note that says “this claim needs a review”. Call that note a **job**. The claim and its job are written in one database transaction, so they are saved together or not at all. The moment the database confirms that the whole group is saved is called the **commit**. If anything fails before that moment, the database undoes every change in the group. That undoing is called a **rollback**.

Why together? Consider the two ways it could go wrong if they were separate writes.

| If the program stops after | The database holds | What goes wrong |
| --- | --- | --- |
| Saving the claim, before saving the job | A claim with no job | The clerk has a receipt and nobody ever reviews the claim |
| Saving the job, before saving the claim | A job with no claim | The worker picks up a job that points at nothing |

One transaction removes both rows of that table. This is why the lesson builds on [DAT-01](../DAT-01/README.md): the claim and the job are two kinds of row, and you decide what one row of each means before you write either.

> [!WARNING]
> Reply only after the transaction commits. A receipt sent a moment before the save is a receipt for something that a crash can still erase.

#### Step 4. Let a worker do the slow step

A **worker** is a separate program that loops: find the oldest pending job, do it, record the result, mark the job done. It runs whether or not any clerk is waiting. If the review service is slow, the worker waits and the clerks do not.

A claim now moves through a small set of states.

```mermaid
stateDiagram-v2
    [*] --> Pending: Claim and job committed
    Pending --> Approved: Worker saves a pass
    Pending --> Rejected: Worker saves a fail
    Approved --> [*]
    Rejected --> [*]
```

A claim starts as Pending when the claim and its job are committed. It becomes Approved or Rejected when the worker saves the review result. If the worker is stopped or the review fails, the claim stays Pending and waits. Nothing is lost, and nothing is decided.

#### Step 5. Give the customer a way to check

A receipt for unfinished work is only useful if the holder can find out how it ended. The receipt carries the claim number and a **status URL**, an address the clerk’s device can ask later, such as `/claims/1042`. HTTP has a status code for this reply. Where 201 means created, **202 Accepted** means the request was taken in and the work is not finished.

#### Step 6. Make the request safe to repeat

Suppose the receipt is lost on the way back to the store. The clerk sees an error and presses the button again. Without protection the store now has two claims for one damaged delivery.

The fix is a stable client reference. The device makes up an identifier once, such as `c-771`, and sends the same one on every attempt. The service stores it with the claim. When it sees a reference it already holds for that store, it returns the original receipt and creates nothing new.

#### Step 7. Choose the smallest set of stores

You now need somewhere to keep three things: the claims, the pending jobs and the status. The table compares the usual choices.

| Store | What it is good at | What survives a crash | What it adds |
| --- | --- | --- | --- |
| Database table | Keeping a business record and its pending job together | Everything committed | Nothing new to run |
| Separate message broker | Absorbing bursts and sharing work among many workers | Depends on how the queue is configured | Another service that can fail, and a second write to coordinate |
| Cache | Answering repeated status checks quickly | Nothing you should rely on | Copies that can be out of date, the subject of [SYS-04](../SYS-04/README.md) |

For the claims desk, one database does all three jobs. The claim row holds the status, and a jobs table holds the pending work. A broker becomes worth its cost when the volume or the number of workers outgrows a table, and the field case below shows what you must add when you adopt one.

```mermaid
sequenceDiagram
    participant S as Store device
    participant A as Claims API
    participant D as Database
    participant W as Worker
    participant R as Review service
    S->>A: POST claim with reference c-771
    A->>D: Save claim and job together
    D-->>A: Committed
    A-->>S: 202 with claim number and status link
    W->>D: Take oldest pending job
    W->>R: Review claim
    R-->>W: Pass
    W->>D: Save result and mark job done
    S->>A: GET status
    A-->>S: Approved
```

The diagram shows the asynchronous path over time. The store device posts a claim with its reference. The API saves the claim and the job together and waits for the commit. Only then does it answer 202 with the claim number and a status link. Separately, the worker takes the oldest pending job, asks the review service, saves the result and marks the job done. When the device later asks for the status, the API reads it from the database and answers Approved.

## Worked example

Trace one claim through both designs. Before you read on, predict the clerk’s wait in each design when the review takes 2,000 ms.

1. In the synchronous design, budget 60 ms for validation and 90 ms for persistence. The slow review pushes the total past the target. If review fails before persistence, there may be no claim to look up.
2. In the asynchronous design, commit a pending claim and its job together. Return a receipt and status URL only after commit. A database outage still blocks acceptance. A worker outage leaves accepted claims waiting.
3. Let the clerk check status. Use a stable client reference so a lost reply cannot create a second claim.

Here is step 1 with the numbers written out.

| Design | Review time | Calculation | Clerk waits | Within 500 ms? |
| --- | --- | --- | --- | --- |
| Synchronous | 100 ms | 60 + 100 + 90 | 250 ms | Yes |
| Synchronous | 2,000 ms | 60 + 2,000 + 90 | 2,150 ms | No |
| Asynchronous | 2,000 ms | 60 + 90 | 150 ms | Yes |

Here is step 2 as a timeline for claim 1042, filed by the Alder store at 09:00:00. Times are in seconds after 09:00.

| Time | What happens | Claim row | Job row | What the clerk can see |
| --- | --- | --- | --- | --- |
| 0.000 | Request arrives with reference `c-771` | None | None | A spinner |
| 0.060 | Validation passes | None | None | A spinner |
| 0.150 | Transaction commits | Pending | Pending | A spinner |
| 0.150 | API replies 202 | Pending | Pending | “Claim 1042 received, awaiting review” |
| 1.000 | Worker takes the job and calls the review service | Pending | Pending | The same message |
| 3.000 | Review passes. Worker saves the result | Approved | Done | The same, until the screen refreshes |
| 4.000 | Device asks `/claims/1042` | Approved | Done | “Claim 1042 approved” |

Read the two middle columns down the page. There is no moment at which a claim exists without a job, or a job without a claim. That is the single transaction from step 3 doing its work.

Step 3 covers the lost reply. Suppose the 202 at 0.150 never reaches the store. The clerk presses the button again and the device sends reference `c-771` a second time. The service finds that reference for Alder, creates nothing and replies with claim 1042 again.

The Python example models only the timing and the receipt. It returns the status the clerk would see and the time to reply, and it refuses to issue a receipt when the database is down. Check the fictional timings with `python3 claims.py` after copying this code into `claims.py`.

[ENG-02](../ENG-02/README.md) explains functions, `if`, loops and `None`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `database_up=True` in the `def` line | A default. A call that leaves this value out gets `True` |
| `receipt(2000, True, False)` | Values are matched by position: 2,000 ms, asynchronous, database down |
| `for mode in (False, True):` | Run the lines twice, first for the synchronous design and then for the asynchronous one |
| `status, latency = receipt(2000, mode)` | The function returns two values. Give each one its own name |
| `latency <= 500` | A comparison. It prints as `True` or `False` |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-02`.

<!-- run-example -->
```python
def receipt(review_ms, asynchronous, database_up=True):
    if not database_up:
        return "unavailable", None
    if asynchronous:
        return "pending", 60 + 90
    return "reviewed", 60 + review_ms + 90

assert receipt(100, False) == ("reviewed", 250)
assert receipt(2000, True, False) == ("unavailable", None)
for mode in (False, True):
    status, latency = receipt(2000, mode)
    print(status, latency, latency <= 500)
```
```text
reviewed 2150 False
pending 150 True
```

</details>

The first output line is the synchronous design: the clerk would see a reviewed claim after 2,150 ms, which misses the limit. The second is the asynchronous design: a pending receipt after 150 ms, which meets it.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Wording a receipt as if the work were finished | The clerk tells the customer a refund is on its way, and the review later rejects it | Write the receipt text first. Say “received, awaiting review” for accepted work |
| Replying before the transaction commits | A crash a moment later erases the claim, and the clerk holds a number for nothing | Commit first, then reply |
| Saving the claim and the job as two separate writes | A crash between them leaves a claim that nobody will ever review | Write both in one transaction |
| Holding pending jobs only in the program’s memory | A restart forgets every accepted claim that was waiting | Keep pending work in a durable store |
| Giving no way to check the outcome | Clerks file the claim again to see whether it worked, and duplicates appear | Return a status URL and accept a stable client reference |
| Adding a broker and a cache on day one | There are three systems to keep in agreement, and three ways to fail | Start with the database. Add a store when a measurement shows the need |

## Field case

### A refund exists in the database but never reached finance

The finance system accepts messages through a separate broker. A claim reviewer saves refund R84 in the claims database, then sends a message to finance. The process stops between those two actions. Finance sees nothing. Reversing the order creates a different risk. Finance might start a payment for a database change that later fails.

Use a **transactional outbox**. It is a table of messages the application still owes another service. The claim change and the promise to send its event share one database transaction.

```text
After commit    refunds[R84] = approved     outbox[E9] = pending
After delivery  finance receives E9         outbox[E9] = pending
After receipt   finance confirms E9         outbox[E9] = sent
```

A separate process delivers pending rows. In this design, the sender waits for an application receipt from finance. A broker acknowledgment by itself only confirms the broker’s part of the delivery. Now the application can recover work by reading the table. This also makes it possible to measure the age of the oldest unsent refund. There is still an interval between delivery and recording the receipt.

**Rehearse a crash.** Finance records E9 and its payment instruction, but the sender dies before recording the receipt. Draw the two stores after the sender restarts. How many payments should be scheduled?

<details>
<summary>Follow the event across both stores</summary>

The sender finds E9 pending and sends it again. Finance must recognize E9 and return its existing receipt. One way is to store the unique event ID and the payment instruction in the same local transaction. One instruction survives. Any later call to an external payment provider needs its own retry protection.

</details>

## Practice

### 1. Basic · Receipt without a database

The database is unavailable, but the background worker is healthy. Can the service issue its normal receipt?

<details>
<summary>Check your reasoning</summary>

No. The system has nowhere durable to store the claim and its pending job. Confirming acceptance would leave the clerk with a receipt that might never resolve.

</details>

### 2. Intermediate · Rehearse a worker outage

Rehearse a ten-minute worker outage. Allow eight minutes.

1. Draw the asynchronous path. Mark which steps still run while the review worker is stopped.
2. For a claim arriving one minute into the outage, write what the clerk sees immediately and how long that claim will have waited when service resumes.
3. Add one alert, name the operator’s response and describe what to compare after recovery.

<details>
<summary>Review your design</summary>

Track the oldest pending claim. On alert, restore worker processing and compare pending and completed counts. Show “Received, awaiting review.” If a record says approved during the outage, inspect whether acceptance and completion share one state.

The clerk’s claim waits nine minutes before the worker resumes. Actual completion can take longer if earlier claims must be served first.

</details>

### 3. Advanced · Build the claims desk and crash it on purpose

Allow 60 to 75 minutes. Use only the Python standard library. The `sqlite3` module gives you a real database with real transactions, held in memory.

Build the asynchronous design from this lesson and the outbox from the field case, then prove that it survives a crash at each dangerous point. A crash is simulated by raising an exception at a chosen line.

1. **Tables.** Create `claims` with an ID, a store, a client reference, an amount, a status and a received time. Make the pair of store and client reference unique. Create `jobs` with an ID, a claim ID and a state. Create `outbox` with an event ID as its key, a claim ID and a state.
2. **`accept`.** Insert the claim and its pending job in one transaction and return a receipt with the claim number and a status URL. If the store and reference already exist, return the original receipt. Add a `crash` option that raises between the two inserts.
3. **`work_once`.** Take the oldest pending job. Call a `review` function that approves amounts up to 200. Then, in one transaction, save the result, mark the job done and add an outbox event if the claim was approved. Add a `crash` option that raises after the review and before the save.
4. **`deliver`.** Send each pending outbox event to a `Finance` object and mark it sent after finance confirms. Finance must keep one payment instruction per event ID. Add a `crash` option that raises after finance confirms and before the event is marked sent.
5. **One number to watch.** Write `oldest_pending_age(now)`, the age in seconds of the oldest claim whose job is still pending, or 0 when nothing is waiting.

Then run this script and print what the database holds after each step: accept the same Alder claim twice, crash an accept for Birch and retry it, check the age at second 600 with the worker stopped, crash the worker once and restart it, crash the delivery once and run it again.

Hand in the program, its output and three sentences: which crash would have lost work without the single transaction, how many times the review ran for the Alder claim and why that is acceptable, and what an operator should alert on.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

[DAT-01](../DAT-01/README.md#worked-example) explains `CREATE TABLE`, `INSERT`, `SELECT` and `.fetchone()`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `UNIQUE (store, client_ref)` | The database refuses a second row with the same pair |
| `db.execute(sql, (store, client_ref))` | Each `?` in the SQL is a gap. The values fill the gaps in order. `(claim_id,)` is a group of one value, and the comma is required |
| `.lastrowid` | The ID the database gave to the row just inserted |
| `with db:` | Commit the changes at the end of the indented lines. If an error stops them, undo them all |
| `except sqlite3.IntegrityError:` | Runs when an insert breaks a table rule, here `UNIQUE` |
| `JOIN claims c ON c.id = j.claim_id` | Put each job beside its claim. `j` and `c` are short names for the two tables |
| `ORDER BY j.id LIMIT 1` and `MIN(...)` | Keep only the first row in ID order. `MIN` gives the smallest value |
| `UPDATE claims SET status = ? WHERE id = ?` | Change a value in the rows that match |
| `.fetchall()` and `for (event_id,) in` | Take every result row and loop over them. Each row holds one value, so unpack that one |
| `class Crash(Exception):` | Define your own kind of error, so that `except Crash` catches this one and no other |
| `class Finance:` with `def __init__(self):` | A **class** describes a kind of object that keeps its own data. `Finance()` makes one and runs `__init__`. `self` is the object itself |
| `self.instructions.setdefault(event_id, ...)` | Store the value only if that key is not there yet. This is what makes a repeat harmless |
| `0 if row[0] is None else now - row[0]` | Choose between two values on one line |
| `while work_once(db, review):` and `pass` | Repeat for as long as the function returns `True`. `pass` means do nothing |

```python
import sqlite3

SCHEMA = """
CREATE TABLE claims (id INTEGER PRIMARY KEY, store TEXT NOT NULL, client_ref TEXT NOT NULL,
                     amount INTEGER NOT NULL, status TEXT NOT NULL, received_at INTEGER NOT NULL,
                     UNIQUE (store, client_ref));
CREATE TABLE jobs (id INTEGER PRIMARY KEY, claim_id INTEGER NOT NULL REFERENCES claims(id),
                   state TEXT NOT NULL);
CREATE TABLE outbox (event_id TEXT PRIMARY KEY, claim_id INTEGER NOT NULL, state TEXT NOT NULL);
"""


class Crash(Exception):
    """Stands in for the process stopping at a chosen line."""


def accept(db, store, client_ref, amount, now, crash=False):
    """Store the claim and its review job together, then return the receipt."""
    try:
        with db:                                    # one transaction: both rows or neither
            claim_id = db.execute(
                "INSERT INTO claims (store, client_ref, amount, status, received_at) "
                "VALUES (?, ?, ?, 'pending', ?)", (store, client_ref, amount, now)).lastrowid
            if crash:
                raise Crash("stopped between the two inserts")
            db.execute("INSERT INTO jobs (claim_id, state) VALUES (?, 'pending')", (claim_id,))
    except sqlite3.IntegrityError:                  # same store and reference: a repeat
        claim_id = db.execute("SELECT id FROM claims WHERE store = ? AND client_ref = ?",
                              (store, client_ref)).fetchone()[0]
    return {"claim": claim_id, "status_url": f"/claims/{claim_id}"}


def status(db, claim_id):
    return db.execute("SELECT status FROM claims WHERE id = ?", (claim_id,)).fetchone()[0]


def work_once(db, review, crash=False):
    """Review the oldest pending job. Save the result, the job state and the event together."""
    job = db.execute("SELECT j.id, c.id, c.amount FROM jobs j JOIN claims c ON c.id = j.claim_id "
                     "WHERE j.state = 'pending' ORDER BY j.id LIMIT 1").fetchone()
    if job is None:
        return False
    job_id, claim_id, amount = job
    result = review(amount)                         # slow call, outside any transaction
    if crash:
        raise Crash("stopped after the review, before saving it")
    with db:
        db.execute("UPDATE claims SET status = ? WHERE id = ?", (result, claim_id))
        db.execute("UPDATE jobs SET state = 'done' WHERE id = ?", (job_id,))
        if result == "approved":
            db.execute("INSERT INTO outbox VALUES (?, ?, 'pending')", (f"E{claim_id}", claim_id))
    return True


def deliver(db, finance, crash=False):
    """Send every pending event to finance. Mark it sent only after finance confirms."""
    for (event_id,) in db.execute("SELECT event_id FROM outbox WHERE state = 'pending'").fetchall():
        finance.receive(event_id)
        if crash:
            raise Crash("stopped after finance confirmed, before recording it")
        with db:
            db.execute("UPDATE outbox SET state = 'sent' WHERE event_id = ?", (event_id,))


class Finance:
    def __init__(self):
        self.instructions = {}                      # event ID -> payment instruction

    def receive(self, event_id):
        self.instructions.setdefault(event_id, f"pay for {event_id}")
        return "received"


def oldest_pending_age(db, now):
    row = db.execute("SELECT MIN(c.received_at) FROM jobs j JOIN claims c ON c.id = j.claim_id "
                     "WHERE j.state = 'pending'").fetchone()
    return 0 if row[0] is None else now - row[0]


def count(db, table):
    return db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]


db = sqlite3.connect(":memory:")
db.executescript(SCHEMA)
reviews = []


def review(amount):
    reviews.append(amount)
    return "approved" if amount <= 200 else "rejected"


first = accept(db, "alder", "c-771", 120, now=0)
again = accept(db, "alder", "c-771", 120, now=5)            # the clerk's lost reply, retried
print("same receipt", first == again, "| claims", count(db, "claims"), "jobs", count(db, "jobs"))

try:
    accept(db, "birch", "c-771", 950, now=10, crash=True)
except Crash:
    pass
print("after crashed accept | claims", count(db, "claims"), "jobs", count(db, "jobs"))
accept(db, "birch", "c-771", 950, now=20)

print("worker stopped | status", status(db, 1), "| oldest pending age", oldest_pending_age(db, 600))

try:
    work_once(db, review, crash=True)
except Crash:
    pass
print("after crashed worker | status", status(db, 1), "| reviews", len(reviews))
while work_once(db, review):
    pass
print("after restart | alder", status(db, 1), "| birch", status(db, 2), "| reviews", len(reviews))

finance = Finance()
try:
    deliver(db, finance, crash=True)
except Crash:
    pass
deliver(db, finance)
print("finance instructions", len(finance.instructions), "| outbox",
      db.execute("SELECT event_id, state FROM outbox").fetchall())
print("oldest pending age", oldest_pending_age(db, 700))

assert first == again and count(db, "claims") == 2 and count(db, "jobs") == 2
assert status(db, 1) == "approved" and status(db, 2) == "rejected"
assert len(reviews) == 3 and len(finance.instructions) == 1
```

```text
same receipt True | claims 1 jobs 1
after crashed accept | claims 1 jobs 1
worker stopped | status pending | oldest pending age 600
after crashed worker | status pending | reviews 1
after restart | alder approved | birch rejected | reviews 3
finance instructions 1 | outbox [('E1', 'sent')]
oldest pending age 0
```

A correct result has these features.

- **A repeated request creates nothing.** The second accept for Alder returns the same receipt, and the tables still hold one claim and one job. Alder and Birch both use the reference `c-771` without colliding, because the reference is unique within a store. That is the two-accounts idea from DAT-01.
- **A crashed accept leaves no trace.** After the crash between the two inserts, the counts are still 1 and 1. If you see 2 claims and 1 job, your inserts are not in one transaction.
- **A stopped worker loses nothing.** At second 600 the Alder claim is still pending and has waited 600 seconds. That number is the alert.
- **The review ran three times for two claims.** The worker crashed after reviewing the Alder claim and before saving, so it reviewed that claim again after the restart. That is acceptable only because a review can be repeated without harm. A step that moves money could not be repeated this way.
- **Finance holds one instruction.** The event was delivered twice, because the first delivery crashed before it was marked sent. Finance kept one instruction for event E1. Only the approved Alder claim produced an event.

A reviewer would also ask what you left out. One worker never competes with another for the same job here. A job that always fails would be retried forever, so a real worker counts attempts and sets failing jobs aside for a person. The review call has no time limit.

</details>

## Quiz

1. Finance commits an instruction for event E3, but its acknowledgment is lost. The sender retries. Which behavior preserves one instruction?
   - A. Mark every outgoing event as sent before delivery
   - B. Issue a fresh event ID for each attempt
   - C. Look up E3 and return its original receipt if already recorded

2. Which records must commit together in this design?
   - A. Claim and pending review job
   - B. Review result and customer login
   - C. Claim and final approval

3. Which observation best detects a review worker that stopped picking up jobs?
   - A. The oldest unprocessed claim keeps getting older
   - B. The median request size is unchanged
   - C. The API still returns receipts

<details>
<summary>Answers and explanations</summary>

1. **C** — The receiver must durably associate E3 with its instruction. A fresh ID makes the same work look new. Marking sent too early can lose work.
2. **A** — Committing the claim alone could leave it with no scheduled work.
3. **A** — The age of outstanding work tracks the delay behind a healthy intake service.

</details>

## Interview

In two minutes, score one point each for explaining the promise, failure boundary, durable handoff and independent completion target.

A good prompt to practise with is “A step in our checkout sometimes takes five seconds. Should the customer wait for it?” Repeat until you can score four without notes.

## Handoff

Finance must agree on a review deadline before the store prints these receipts.

A good handoff gives an outcome, a limitation, a next action and an owner. Here is one for the store operations lead.

> “With the new design the clerk gets a claim number in about 150 ms, even when the fraud review is slow. The number means the claim is safely stored. It does not mean a refund is approved, and the screen will say ‘received, awaiting review’ until the review finishes. We have not yet agreed how long a claim may wait. Finance needs to set that deadline, because it decides when the system alerts someone. Could you and the finance lead agree a figure by Friday? I will set the alert on the oldest waiting claim to match.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 100 minutes.

### In the field

**The reply has a standard shape.** Microsoft’s Azure Architecture Center describes the asynchronous request-reply pattern in terms any HTTP API can use. The API validates the request and answers 202 as quickly as it can. The reply carries a `Location` header that points to a status address, and may carry `Retry-After` to say how soon to ask. The status address answers 200 with the current state while the work is in progress. The same page notes that you can require an idempotency key, so that a client who never saw the 202 can retry without queuing the work twice.

**Client references are a published feature of real APIs.** Stripe, a payments company, documents an `Idempotency-Key` header. For its version 1 API it saves the status code and body of the first request made with a key and returns that saved response to any retry. It removes keys once they are at least 24 hours old, and it suggests random identifiers such as version 4 UUIDs. “Safe to repeat” always comes with a time window.

**The database is often the first queue.** PostgreSQL has a clause for exactly this. `SELECT ... FOR UPDATE SKIP LOCKED` lets several workers each take a different pending row without waiting for one another. The PostgreSQL manual warns that skipping locked rows gives an inconsistent view of the data and says it can be used to avoid lock contention when multiple consumers read a queue-like table. Solid Queue, the job system configured by default in new Rails 8 applications, stores jobs in a SQL database and uses that clause where the database supports it.

**Plan for a broker to deliver a message more than once.** When volume outgrows a table, teams move pending work to a broker such as RabbitMQ or Amazon SQS. Each broker and queue type makes its own delivery promise, so read it before you rely on it. The Amazon SQS guide says its standard queues deliver each message at least once, that more than one copy might be delivered, and that messages can occasionally arrive out of order. The consequence is the one from the field case: every consumer must cope with seeing a message twice.

**An outbox needs something to empty it.** The process that reads the outbox and publishes its rows is called a relay. The pattern’s reference page at microservices.io warns that the relay might publish a message more than once. Debezium, an open-source tool that captures database changes, ships an outbox event router for this job. Its documentation expects an outbox table with five columns by default: `id`, `aggregatetype`, `aggregateid`, `type` and `payload`.

| Where pending work lives | Good first choice when | Watch for |
| --- | --- | --- |
| A table in the application database | Volume is modest and the work must commit with a business record | Workers polling too often, and long transactions |
| A separate broker | Many workers, bursts, or several consuming systems | Duplicates, ordering, and the second write that the outbox solves |
| The program’s memory | Never, for work a customer has a receipt for | Everything is lost on restart |

**Team habits that prevent surprises.**

- Alert on the age of the oldest pending item. A count of pending items looks healthy during a quiet hour even when nothing is moving.
- Count attempts. After a set number of failures, move the job aside for a person and keep the rest of the line moving.
- Agree the receipt wording with the customer’s operations lead, and use the same words in the app and the support script.
- Give every boundary a time limit, so a slow dependency cannot hold a worker forever.

**Where this lesson’s version breaks.** One worker hides the problem of two workers taking the same job. A review that is safe to repeat hides the problem of steps that are not, such as sending money, which [INT-07](../INT-07/README.md) takes up. A queue that receives work faster than it drains is the subject of [SYS-06](../SYS-06/README.md).

### A real case

In September 2017 the engineer who writes at brandur.org published [Transactionally Staged Job Drains in Postgres](https://brandur.org/job-drain). It describes the problem from step 3 of this lesson as it appears in ordinary web applications that use a background job queue.

The post starts with a job that is put on a queue inside a database transaction. A worker can pick the job up before the transaction commits, look for the data it needs and find nothing. If the transaction rolls back, the job refers to data that was discarded and can never succeed. The common fix is to queue the job after the commit. The post points out that a crash between the commit and the queue step then loses the job, which is the first row of the table in step 3.

The solution it gives is the outbox under another name. Jobs are inserted into a `staged_jobs` table in the same transaction as the data, so they are invisible until the commit and vanish on a rollback. A separate process called an enqueuer reads staged jobs in batches, sends them to the real queue and deletes them only after they are sent. If the enqueuer crashes part-way, it sends some jobs again. The post states the result plainly: at-least-once delivery is guaranteed.

There is a follow-up from a different project. The README of [Solid Queue](https://github.com/rails/solid_queue/blob/main/README.md), the database-backed job system that Rails 8 configures by default, calls keeping jobs in the same database as the application’s data a powerful yet sharp tool. It warns that logic built on this can break if the jobs later move to a database of their own, and it says Solid Queue is set up in a separate database by default for that reason. It also documents an option, `enqueue_after_transaction_commit`, for teams that prefer not to depend on that behaviour.

Take three things from it. The claim-and-job transaction in this lesson answers a problem that ordinary web applications really have. Committing work and its job together buys safety at the price of tying the queue to the database. And every version of the pattern ends at the same place: delivery happens at least once, so the receiving side has to be safe to repeat.

### Project task

Build a small asynchronous service on your own machine and prove that a receipt survives a crash. Allow 75 to 100 minutes. You need Python and nothing else.

A fictional company, Kestrel Couriers, wants drivers to report a damaged parcel from a handheld device. The device needs a report number within 300 ms. A photo check that runs afterward takes about four seconds. The operations manager tells you, “A driver must never lose a report, and must never be told the parcel is written off before someone has looked.”

1. **Build the basic version.** Write a small HTTP service with Python’s `http.server` and `sqlite3`, using a database file on disk. `POST /reports` validates the input, saves the report and a pending job in one transaction and answers 202 with the report number and a `Location` header. `GET /reports/<number>` returns the status.
   **Check.** A request with `curl -i` shows `202` and a `Location` line. Stop the service straight after a 202 and start it again. The report and its job are both still there, and the status is still pending.
2. **Extend it.** Write the worker as a second program. It takes the oldest pending job, sleeps four seconds to stand in for the photo check, saves a result and marks the job done. Accept a client reference on `POST /reports` and return the original report number when the same driver sends the same reference again.
   **Check.** With the worker stopped, `POST` still answers 202 inside 300 ms and `GET` shows pending. With the worker running, the status changes within a few seconds. Sending one reference three times leaves one report row.
3. **Harden it.** Kill the worker in the middle of a job and start it again. Add `GET /health` that reports the age of the oldest pending job. When a report is written off, add a row to an outbox table in the same transaction, and write a relay that appends each event to a `billing.log` file and then marks it sent. Kill the relay between those two steps and run it again.
   **Check.** The interrupted job completes exactly once in the database. `/health` shows the age growing while the worker is stopped and returning to zero afterward. After the relay is killed and rerun, a reader that ignores repeated event IDs finds one billing entry per report.

Keep the service. Proving that one reply can be lost without creating a second record is the heart of the first portfolio project, [CAP-01](../CAP-01/README.md).

### Keep learning

- [Asynchronous Request-Reply pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) in the Azure Architecture Center. Read the Solution and the Problems and considerations sections for the 202 reply, the status address and the two headers. Suits an Intermediate reader.
- [Idempotent requests](https://docs.stripe.com/api/idempotent_requests) in the Stripe API reference. One page that shows how a real payments API lets a client retry safely. Suits a Basic or Intermediate reader.
- [Pattern: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) at microservices.io. A short statement of the problem, the solution and the catch that the relay may publish twice. Suits an Intermediate reader.
- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) by Malcolm Featonby in the Amazon Builders' Library. It explains how AWS treats requests that carry the same caller and the same client request identifier as duplicates. Suits an Advanced reader.
- [The Locking Clause](https://www.postgresql.org/docs/current/sql-select.html) in the PostgreSQL manual’s page on SELECT. Read the paragraph on `SKIP LOCKED` before you build a job table that several workers share. Suits an Advanced reader.

## Sources

- [Azure API guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) describe accepted requests and status monitors for long operations.
- [RabbitMQ queue guidance](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/queues.md) explains durability and redelivery when choosing a separate broker.
- [AWS transactional outbox sample](https://github.com/aws-samples/transactional-outbox-pattern/blob/main/README.md) explains the two-write failure and why consumers must handle duplicates.
- [Azure Architecture Center, Asynchronous Request-Reply pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) supports the 202 reply, the `Location` and `Retry-After` headers, the status address and the idempotency key. Opened 25 December 2026.
- [Stripe, Idempotent requests](https://docs.stripe.com/api/idempotent_requests) documents the `Idempotency-Key` header, the saved first response and the 24-hour removal.
- [PostgreSQL, SELECT](https://www.postgresql.org/docs/current/sql-select.html) documents `SKIP LOCKED` and its use with queue-like tables.
- [Solid Queue README](https://github.com/rails/solid_queue/blob/main/README.md) states that it is configured by default in new Rails 8 applications, uses `FOR UPDATE SKIP LOCKED` where available and offers `enqueue_after_transaction_commit`.
- [Amazon SQS standard queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html) states at-least-once delivery, possible duplicate copies and possible reordering.
- [Pattern: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) states that the message relay might publish a message more than once.
- [Debezium outbox event router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html) lists the default outbox columns. Stable documentation, opened 25 December 2026.
- [Transactionally Staged Job Drains in Postgres](https://brandur.org/job-drain), 20 September 2017, describes the staged jobs table, the enqueuer and at-least-once delivery.
- [Python sqlite3](https://docs.python.org/3/library/sqlite3.html) documents that a connection used in a `with` block commits on success and rolls back on an uncaught exception.

---

[← Requirements and capacity estimates](../SYS-01/README.md) · [Systems design](../../topics/SYS.md) · [DNS, TCP, TLS and load balancing →](../SYS-03/README.md)
