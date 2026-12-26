# AGT-03 · State, durable execution and approvals

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 3 of 8

**60 minutes** · Advanced · Builds on [AGT-02](../AGT-02/README.md), [INT-03](../INT-03/README.md)

**Goal.** Resume an approved action after a restart and check that retries create only one local record.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

AGT-02 stopped a model from doing things the user may not do. This lesson handles actions that are allowed only after a person says yes. The answer may come hours later, and programs restart in the meantime. Everything here is fictional and offline, apart from the linked sources and the case under [Go deeper](#go-deeper). No example moves money.

**You should be able to**

- Explain what a dispatcher does with a tool call before anything runs. [AGT-02](../AGT-02/README.md#how-it-works) teaches this.
- Say why a lost reply leaves two possible explanations, and how an idempotency key makes a retry safe. [INT-03](../INT-03/README.md#key-idea) teaches both.
- Read SQL `INSERT`, `UPDATE` and `SELECT` statements run from Python. The [sqlite3 tutorial](https://docs.python.org/3/library/sqlite3.html#tutorial) in the Python documentation is enough. Use Python 3.10 or later.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **State (job).** What is true about a job right now, such as waiting, running or finished. Taught in [ENG-04](../ENG-04/README.md).
- **State machine.** A list of the states a job can be in, together with the moves allowed between them. New in this lesson.
- **Durable.** Stored so that it survives a crash or a restart. Taught in [SYS-02](../SYS-02/README.md).
- **Approval.** A recorded decision by a named person that allows one exact action. New in this lesson.
- **Ledger.** A lasting list of effects that have been completed. New in this lesson.
- **Idempotency key.** A stable reference sent with every attempt of one operation, so the receiver can tell that the attempts belong together. Taught in [INT-03](../INT-03/README.md).
- **Reconciliation.** Comparing two systems' records of the same events to find and settle differences. Taught in [INT-05](../INT-05/README.md).

**Ready check**

<details>
<summary>1. You send a request to create a ticket and get no reply. What are the two explanations, and which next step is safe in both cases?</summary>

Either the request never arrived, or it arrived, the ticket was created and the reply was lost. Sending the same request again with the same idempotency key is safe in both cases, provided the receiver recognizes the key. If that was hazy, reread the [key idea in INT-03](../INT-03/README.md#key-idea).

</details>

<details>
<summary>2. A model proposes a refund tool call with a valid order number and amount. Name two checks the dispatcher makes before any refund could run.</summary>

It checks the shape of the arguments, and it checks that this session may act on this order. This lesson adds a third check: has a person approved this exact refund? If the first two were unfamiliar, reread [How it works in AGT-02](../AGT-02/README.md#how-it-works).

</details>

**Pick your path.** New to durable work: read in order. Know idempotency keys well: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **durable** workflow stores enough information to continue after its process stops. A **ledger** records completed effects. Keeping a stable identifier ties each decision to the exact effect it permits.

Imagine a print shop approving 100 flyers. If the overnight worker restarts, it should find the approval under the same job number. If a customer now wants 500 copies, the old approval cannot justify the larger order.

Three habits in that shop make the job safe. Each one has a counterpart in software.

| In the print shop | In software | What it prevents |
| --- | --- | --- |
| The job sheet is on paper, pinned to the board | State is saved in a database | Losing the job when the worker goes home |
| The approval names the job, the design and 100 copies | The approval names the request ID and the exact amount | Using an old yes for a new question |
| Finished jobs go in a book, one line per job number | A ledger with the request ID as its unique key | Printing the same job twice |

Agents need this more than most programs do. The loop in AGT-01 kept its history in a Python list. If the program stops, the list is gone. That is fine for a lookup that takes a second. It fails when the next step is "ask the manager", because the manager may answer tomorrow.

A customer cares because the two ways to get this wrong both hurt. Forget an approval and a customer waits for money that never comes. Repeat an approved action and the business pays twice.

## Scenario

A shop offers a $12 refund. The manager reviews the amount overnight. The worker may restart before receiving the decision or immediately after applying it. Can support safely resume twice?

The support lead puts it this way: "The assistant can suggest refunds, and my manager approves them after closing time. Our servers restart at night. In the morning I press resume, and if I am not sure it worked I press it again. Promise me that pressing twice never pays twice." You succeed when an unapproved refund never reaches the ledger, and an approved one appears exactly once however many times someone resumes it.

### How it works

There are four parts: save the state, restrict the moves, record the effect once, and know which failures this does not cover.

#### Step 1. Save what the run is waiting for

When the agent reaches an action that needs a person, the program stops the loop on purpose. It writes down everything needed to continue, then it can exit. Here is what to save.

| Saved value | Example | Why it is needed |
| --- | --- | --- |
| Request ID | `B` | Ties the decision, the effect and every retry together |
| The exact action and its terms | Refund, 1,200 cents | The reviewer approves these terms and no others |
| Status | `pending` | Tells the next worker what may happen |
| The agent’s history so far | The goal and earlier tool results | The model keeps nothing between calls, so the loop needs it to go on |

A verified reviewer may change a pending request once. A resumed worker reads that saved decision. It never asks the model again whether the refund was approved.

Amounts are stored in cents as whole numbers. $12 is 1,200 cents. Whole numbers avoid the rounding errors that decimals can bring.

#### Step 2. Allow only the legal moves

Think of a refund as a small **state machine**. The stored state determines which changes are legal. The decision starts pending and may become approved or rejected.

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Rejected: reviewer says no
    Pending --> Approved: reviewer says yes
    Approved --> Recorded: worker writes one ledger entry
    Recorded --> Recorded: resume again, nothing changes
    Rejected --> [*]
    Recorded --> [*]
```

The diagram shows four states. A request starts as Pending. A reviewer moves it to Rejected or Approved. Rejected is an end. From Approved, a worker writes one ledger entry and the request counts as Recorded. Resuming a recorded request leads back to Recorded, so nothing changes. There is no arrow from Rejected to Approved, and none from Pending straight to Recorded.

A decision arriving late can change only a still-pending row. The database checks the old state as part of the update, closing the gap between checking and saving. In SQL the rule is one condition.

```sql
UPDATE requests SET status = 'approved' WHERE id = 'A' AND status = 'pending'
```

If A was already rejected, no row matches and nothing is changed. The database reports how many rows it changed, so your code can tell the reviewer that the decision came too late.

#### Step 3. Record the effect once

A second rule protects the ledger. The request ID is its unique key. Inserting the same approved request twice leaves one entry. This property is called **idempotency**.

Read the worker’s statement from the inside out.

| Piece of SQL | Meaning |
| --- | --- |
| `SELECT id, cents FROM requests WHERE id = ? AND status = 'approved'` | Find this request, and only if it is approved |
| `INSERT INTO ledger ...` | Copy the result into the ledger. If nothing was found, nothing is copied |
| `ON CONFLICT(id) DO NOTHING` | If the ledger already has this ID, skip quietly |

The amount is copied from the saved request. It does not come from the person pressing resume or from the model.

The two rules guard different doors. The update rule stops a reviewer from changing a settled decision. The unique key stops a worker from repeating a completed action in this ledger.

#### Step 4. Find the crash that this does not cover

Everything so far lives in one database, where a transaction makes a change happen completely or not at all. Real refunds also involve a payment provider, which has its own records. No transaction covers both. Ask what is true if the worker stops at each point.

```mermaid
sequenceDiagram
    participant W as Worker
    participant D as Your database
    participant P as Payment provider
    W->>D: Save intent to pay B
    W->>P: Pay 1200 cents with key refund-B
    P-->>W: Receipt
    W->>D: Save receipt for B
```

The diagram shows a worker, your database and a payment provider. The worker saves its intent to pay B in your database. It sends the payment to the provider with the key `refund-B`. The provider returns a receipt. The worker saves the receipt in your database.

| The worker stops | What your database says | What the provider did |
| --- | --- | --- |
| Before saving the intent | Approved, nothing sent | Nothing |
| After the intent, before the payment | Intent saved, no receipt | Nothing |
| After the payment, before saving the receipt | Intent saved, no receipt | Paid |
| After saving the receipt | Receipt saved | Paid |

Look at rows two and three. Your database holds exactly the same thing in both. From your side alone you cannot tell whether the money moved. That is the lost reply from INT-03 again, and the answer is the same: repeat the request with the same key, while the provider still honors it.

> [!WARNING]
> An approval permits an action. It does not promise that the action happens once. Protection against repeats has to come from the system that performs the effect.

## Worked example

The example uses SQLite, the small database that ships with Python, to play the part of the saved state and the ledger. It never contacts a provider. Predict the ledger after each step.

1. Start with two pending refunds, A and B, each for 1,200 cents. Resuming A before review leaves the ledger empty because only approved requests can create an entry.
2. The manager rejects A and approves B. Resume A again. The ledger is still empty.
3. Resume B twice. The first call stores one entry for B worth 1,200 cents. The second finds the same request ID and skips the duplicate. Both calls return the same one-row ledger.

Here are the same events with the contents of both tables.

| Event | Request A | Request B | Ledger |
| --- | --- | --- | --- |
| Start | pending | pending | Empty |
| Resume A | pending | pending | Empty, because A is not approved |
| Manager votes | rejected | approved | Empty, because a vote pays nothing |
| Resume A | rejected | approved | Empty |
| Resume B | rejected | approved | B 1,200 |
| Resume B again | rejected | approved | B 1,200, unchanged |

Each call opens its own database connection, commits any changes and closes the connection. That stands in for a new process after a restart, because nothing is remembered in a Python variable. The saved decisions survive between calls. The temporary file lasts for this example only.

The program prints the request being resumed and the ledger that comes back.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `with TemporaryDirectory() as folder:` | Make a temporary folder and delete it when the indented lines end |
| `db.executescript("""...""")` | Run several SQL statements from one piece of text |
| `(request,)` | A tuple with one item. The comma makes it a tuple. SQLite puts its value in place of the question mark |
| `.fetchall()` | All the rows the `SELECT` found, as a list of tuples |
| `for key, vote in [("A", "rejected"), ...]:` | Loop over pairs and name both parts |
| `for key in "ABB":` | Loop over the letters of the text, one at a time |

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

In `with closing(...) as db, db:` the first part closes the connection at the end. The second part commits the changes, or rolls them back if an error occurs.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Keeping the waiting approval in a Python variable | The nightly restart erases it, and nobody knows a customer is waiting | Save the request before you ask the reviewer |
| Checking the status in Python and updating in a second statement | Two reviewers both read `pending`, and the later vote overwrites the earlier one | Put the old state in the `WHERE` clause and look at the number of changed rows |
| Editing the amount on an approved request | A yes for $12 pays out $50 | Treat changed terms as a new request that needs its own review |
| Making a new idempotency key for each attempt | The provider sees two separate payments and makes both | Derive the key from the request ID and save it before sending |
| Reading "no receipt" as "not paid" | A payment that did happen is sent again | Show it as unconfirmed, then retry with the same key or ask the provider |

## Field case

### A payment succeeds just before the worker crashes

The local ledger tracks approved refunds. The payment provider maintains a separate record of money actually sent. **Reconciliation** means comparing the records to resolve disagreements. Replaying the local workflow alone cannot reveal what the provider did.

Follow this fictional sequence for approved refund B.

| Elapsed time | Event |
| --- | --- |
| 0 seconds | Worker saves intent B for 1,200 cents |
| 1 second | Provider accepts request with key refund-B |
| 2 seconds | Worker crashes before recording the receipt |
| 8 seconds | Replacement worker sees no receipt |

The provider promises that repeating the same key with identical payment details for 24 hours returns the original result without paying twice. At second eight, reuse `refund-B` with the original amount and destination. Save the returned receipt against B. Creating a new key for each attempt could send 2,400 cents for one approval.

Show support “payment unconfirmed” while the outcome is unknown. This delays a definite answer but avoids promising a failure or a success you cannot substantiate.

**A weekend interruption.** The replacement starts 30 hours later. A recent-payments screen shows no refund. Can the worker send B again?

<details>
<summary>Decide whether a retry is safe</summary>

Pause automatic payment. The key guarantee has expired and the screen may lag. Have payments operations confirm whether the provider already paid or can still settle the old request. Retry only after authoritative confirmation that neither is possible and the approval is still valid.

</details>

## Practice

### 1. Basic · Predict the ledger after two resumes

What should you see in the ledger after the second approved resume of B? And what would you see if someone resumed A at the same moment?

<details>
<summary>Check your reasoning</summary>

One entry for B worth 1,200 cents. The second attempt uses the same request ID and hits the uniqueness check. Resuming A adds nothing, because A was rejected and the `SELECT` finds no approved row to copy.

</details>

### 2. Intermediate · Simulate a late vote in five minutes

1. In a copy of the example, add an approval for A after the original rejection and the approval for B.
2. Predict how many rows each vote changes. To see the counts, assign the result of the existing `db.execute` update to `cursor` and print `cursor.rowcount` inside the loop.
3. Run the copy. Check the ledger after the last vote and explain how you would handle a payment provider timing out after a transfer.

<details>
<summary>Check your work</summary>

Add `("A", "approved")` after B in the vote list. The pending condition matches zero rows, so the output stays unchanged. A duplicate external payment could still happen after a timeout. Require provider-side deduplication and reconcile receipts.
The update counts should be 1, 1 and 0. If A appears in the ledger, check the condition that restricts decisions to pending requests.

</details>

### 3. Advanced · Crash the worker on purpose and count the payments

Allow 60 to 75 minutes. Use only the Python standard library.

Build the worker from Step 4 and prove what happens at each crash point. Write a stand-in provider as a Python class. It remembers each key for 24 hours. A repeated key with the same amount returns the first receipt and pays nothing. A repeated key with a different amount raises an error. It keeps a list of payments, so you can count them.

Requirements:

1. Store one approved request, B, for 1,200 cents. Save the amount that was approved in a separate column from the current amount.
2. Save the time of the first send before you call the provider.
3. Let the worker crash on request, either just before the send or just after it.
4. If the current amount differs from the approved amount, return the request to `pending` and pay nothing.
5. If 23 hours or more have passed since the first send and there is no receipt, set the status to `unknown` and stop. Stopping an hour early avoids racing the end of the provider’s promise.
6. Test no crash and both crash points. Resume each one after 8 seconds and after 30 hours. Print the final status and the number of payments. Then show what happens when a retry uses a fresh key.

<details>
<summary>Compare with a worked solution</summary>

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class Crash(Exception):` and `pass` | Create a new kind of exception. `pass` means there is nothing more to add |
| `class Provider:` | A **class** is a plan for objects that keep data and functions together |
| `def __init__(self):` | Runs when `Provider()` creates an object. `self` is that object, and `self.payments` is a list it keeps |
| `self.keys[key][0]` | The first item stored under that key, which is the time of the first send |
| `f"receipt-{len(self.payments)}"` | An **f-string**. Python replaces the part in braces with its value |
| `crash=None` in a `def` line | A default, used when the caller leaves the value out |
| `elif` | Test another condition when the one above it was false |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |
| `{str(crash):12}` and `{wait:6}` | Pad the value with spaces to that many characters, so the columns line up |
| `print(..., *scenario(crash, wait))` | The star hands over the two results as separate values |

```python
import sqlite3
from contextlib import closing
from tempfile import TemporaryDirectory

HOUR = 3600
KEY_LIFE = 24 * HOUR          # the fictional provider's promise
SAFE_WINDOW = KEY_LIFE - HOUR  # stop an hour early, never at the last second

class Crash(Exception):
    pass

class Provider:
    """A stand-in payment provider. It remembers a key for 24 hours."""
    def __init__(self):
        self.keys, self.payments = {}, []

    def refund(self, key, cents, now):
        if key in self.keys and now - self.keys[key][0] < KEY_LIFE:
            _, first_cents, receipt = self.keys[key]
            if first_cents != cents:
                raise ValueError("same key, different details")
            return receipt
        self.payments.append(cents)
        receipt = f"receipt-{len(self.payments)}"
        self.keys[key] = (now, cents, receipt)
        return receipt

def setup(path):
    with closing(sqlite3.connect(path)) as db:
        db.executescript("""
          CREATE TABLE requests(id TEXT PRIMARY KEY, cents INTEGER,
            approved_cents INTEGER, status TEXT, first_sent INTEGER, receipt TEXT);
          INSERT INTO requests VALUES ('B', 1200, 1200, 'approved', NULL, NULL);
        """)

def work(path, provider, now, crash=None, key="refund-B"):
    with closing(sqlite3.connect(path)) as db:
        status, cents, approved, first_sent = db.execute(
            "SELECT status, cents, approved_cents, first_sent FROM requests").fetchone()
        if status != "approved":
            return status
        if cents != approved:                       # the approval covered other terms
            with db:
                db.execute("UPDATE requests SET status='pending', approved_cents=NULL")
            return "pending"
        if first_sent is None:
            with db:                                # save the intent before sending
                db.execute("UPDATE requests SET first_sent=?", (now,))
        elif now - first_sent >= SAFE_WINDOW:       # the key may no longer protect us
            with db:
                db.execute("UPDATE requests SET status='unknown'")
            return "unknown"
        if crash == "before send":
            raise Crash
        receipt = provider.refund(key, approved, now)
        if crash == "after send":
            raise Crash
        with db:
            db.execute("UPDATE requests SET status='paid', receipt=?", (receipt,))
        return "paid"

def scenario(crash, resume_after, edit=None, new_key=False):
    provider = Provider()
    with TemporaryDirectory() as folder:
        path = folder + "/refund.db"
        setup(path)
        try:
            work(path, provider, 0, crash)
        except Crash:
            pass
        if edit:
            with closing(sqlite3.connect(path)) as db, db:
                db.execute("UPDATE requests SET cents=?", (edit,))
        key = "refund-B-second-try" if new_key else "refund-B"
        status = work(path, provider, resume_after, key=key)
    return status, len(provider.payments)

for crash in (None, "before send", "after send"):
    for wait in (8, 30 * HOUR):
        print(f"{str(crash):12} resume after {wait:6} s ->", *scenario(crash, wait))
print("amount edited after approval ->", *scenario("before send", 8, edit=5000))
print("fresh key on retry ->", *scenario("after send", 8, new_key=True))
for crash in (None, "before send", "after send"):
    for wait in (8, 30 * HOUR):
        assert scenario(crash, wait)[1] <= 1
```

```text
None         resume after      8 s -> paid 1
None         resume after 108000 s -> paid 1
before send  resume after      8 s -> paid 1
before send  resume after 108000 s -> unknown 0
after send   resume after      8 s -> paid 1
after send   resume after 108000 s -> unknown 1
amount edited after approval -> pending 0
fresh key on retry -> paid 2
```

Read the table as a reviewer would.

- **Within the window.** Every row ends as `paid` with one payment. After the late crash, the retry receives the first receipt.
- **After 30 hours.** Both crash points end as `unknown`. In one of them nothing was paid. In the other the money had already moved. The worker cannot tell them apart, so it stops and a person asks the provider. This is a real cost, and it is smaller than a double payment.
- **The edited amount.** The request returns to `pending` and pays nothing. The yes covered 1,200 cents.
- **The fresh key.** Two payments for one approval. This is the bug the design exists to prevent.

The solution has limits worth naming. The clock is a number you pass in, which makes the test repeatable. If two workers run at once, both may send, and the shared key is what protects you. The function also handles one request in the table. A real worker selects by request ID, as the worked example does.

</details>

## Quiz

1. A payment worker restarts after a lost response. The provider still honors the original key and payment details. Which action preserves that protection?
   - A. Generate a new key for this attempt.
   - B. Repeat the original key with identical payment details.
   - C. Reuse the key after changing the amount to the latest request.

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

1. **B** — The provider can identify the original logical action while its protection is valid. A different key or amount can defeat that guarantee.
2. **C** — The old decision covered the original terms. Changed terms need a new decision.
3. **A** — A local uniqueness constraint governs that database. Reconcile the provider’s receipt separately.

</details>

## Interview

**Two minutes.** The amount changes after approval. How do you recover? Score one point for each item.

- Require a new review.
- Use a stable effect ID.
- Separate a database commit from provider settlement.

## Handoff

Tell the support lead what you can promise: pressing resume twice leaves one ledger entry. Then say what you cannot promise yet. Finance should reconcile B against a provider receipt before marking it paid. The exercise proves local ledger behavior only. Finance owns that comparison, and you own the list of requests whose outcome is unknown.

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 120 minutes.

### In the field

**Teams rarely write all of this by hand.** A **durable execution** system saves progress for you and restarts unfinished work. Learn the ideas first, because each product still leaves one job to you: making the outside effect safe to repeat.

| Tool | How it continues after a stop | What its documentation asks of you |
| --- | --- | --- |
| [Temporal](https://docs.temporal.io/workflow-execution) | It records events and replays your workflow code against that history | Make [activities](https://docs.temporal.io/activity-definition#idempotency) idempotent. An activity is the step that touches the outside world, and it can run more than once |
| [LangGraph](https://docs.langchain.com/oss/python/langgraph/interrupts) | It saves the state of the graph and waits at an interrupt | The interrupted node starts again from its beginning, so put side effects after the interrupt or make them idempotent |
| [AWS Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html#connect-wait-token) | It pauses until a task token is returned, for up to a year | Set a heartbeat timeout so that a forgotten approval does not wait forever |
| [OpenAI Agents SDK](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/human_in_the_loop.md#recovering-after-a-crash) | You save the paused run’s state and load it later | Approval does not guarantee that the tool runs exactly once. Use a stable key and reconcile |

**The saved state is sensitive.** It holds the pending action and the decision. The OpenAI guide says to keep it in storage your server controls, and to load only state you can trust. Send the reviewer the details they may see and an identifier for the decision. Check on the server who the reviewer is and whether they may approve this amount.

**Approvals age.** Give each one an expiry date. Read the facts again just before you act, because an order can be refunded by hand while the approval waits. Tell the reviewer exactly what will happen, with the amount and the recipient. If reviewers approve dozens in a row without reading, you ask too often. [AGT-07](../AGT-07/README.md) covers which actions deserve a question.

**Old runs meet new code.** A request saved on Monday may be resumed on Friday by a newer version. Store a version number with the state, and test that new code can read old requests before you release it.

**Team habits that prevent surprises.**

- A daily report that compares your ledger with the provider’s records, with an owner for each difference.
- A visible list of requests in `unknown`, with their age.
- A crash test in the build that stops the worker at every point in the table from Step 4.

**Where this lesson’s version breaks.** One SQLite file serves one machine. The ledger entry and the payment are separate, and the core example leaves out the second.

### A real case

In April 2019 two Airbnb engineers described how the company [avoids double payments](https://medium.com/airbnb-engineering/avoiding-double-payments-in-a-distributed-payments-system-2981f6b070bb) in a system made of many services. They built a shared library called Orpheus, so that each product team would not have to solve the problem again.

The library splits a request into three phases. First it records the payment details in the database. Then it calls the outside service, with no database work in between. Then it records the response. Compare that with the diagram in Step 4. The authors say they learned the hard way to keep network calls out of the database phases.

Several of their rules match this lesson. The client saves the idempotency key before calling the service, and reuses it for retries. The content of the request must not change between attempts. A refund can use a key built from the payment itself, so that one payment is refunded only once. Each request also takes a lease, a temporary claim that expires, so that two copies do not run at the same time. The post warns that reading this information from a delayed copy of the database can cause a duplicate payment.

Take one more thing from it. The authors sort errors into those worth retrying and those that are not, and they say a wrong label hurts in both directions. One stops a good payment forever. The other can pay twice. So the retry decision belongs in a design review, with the payments team in the room.

### Project task

Build an approval desk that survives being switched off. It takes 75 to 120 minutes with Python and SQLite. It is the hardest part of [CAP-05](../CAP-05/README.md), built on its own first.

The setting is fictional. A tour operator’s assistant proposes goodwill credits after a delayed trip. A duty manager approves them. Use a real file such as `desk.db`, because the point is to survive between processes.

1. **Build the basic version.** Write one script with the commands `propose`, `list`, `approve`, `reject` and `resume`. Each command runs as its own process.
   *Acceptance check:* propose a credit, close the terminal, open a new one and approve it. Running `resume` three times leaves one ledger row. A rejected credit never reaches the ledger.
2. **Extend it.** Save a scripted agent’s history with the request. After `resume`, load the history and let the scripted model write a final message to the traveler. Add an expiry time to each approval. Refuse a decision that arrives after the request was settled, and say so.
   *Acceptance check:* the final message appears after a restart and uses an earlier tool result that existed only in the saved history. An expired approval creates no ledger row and tells the manager why. Reject a credit and then run `approve` on it. The command prints that the request was already rejected, the status stays `rejected` and `resume` adds nothing.
3. **Harden it.** Add a stand-in provider with its own database file, which stores one payment per key. Check the expiry only before the first send. After that the money may already have moved, so finish or settle the request. Call `os._exit(1)` just before the provider call, and then just after it, to imitate a power cut. Add a `reconcile` command that compares the two files.
   *Acceptance check:* after either crash, `resume` ends with exactly one payment in the provider’s file. Now crash just after the call and move the saved time of the first send back by 30 hours, which imitates an expired promise. `resume` stops at `unknown`, and `reconcile` reports one payment without a receipt.

### Keep learning

- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) in the Amazon Builders' Library. It explains how Amazon thinks about request identifiers and late retries. Suits an Intermediate or Advanced reader.
- [Idempotent requests](https://docs.stripe.com/api/idempotent_requests) in Stripe’s API reference. A real provider’s rules, including how long keys are kept and what happens when the details change. Suits an Intermediate reader.
- [Human in the loop](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/human_in_the_loop.md) in the OpenAI Agents SDK. Read "Keep approval state on the server" and "Recovering after a crash". Suits an Advanced reader.
- [Interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts) in the LangGraph documentation. Read the rules about side effects before an interrupt. Suits an Advanced reader.
- [Implementing Stripe-like idempotency keys in Postgres](https://brandur.org/idempotency-keys) by Brandur Leach. A long, careful walk through crash points in a real request. Suits an Advanced reader.

## Sources

- [OpenAI approval flow](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/human_in_the_loop.md#recovering-after-a-crash) explains why a restored approval can repeat an external payment and when to reconcile.
- [OpenAI testing guide](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/testing.md#test-tool-approval-and-rejection) demonstrates checking approval and rejection with a simulated refund tool.
- [SQLite upsert](https://www.sqlite.org/lang_upsert.html) documents `ON CONFLICT ... DO NOTHING`.
- [Temporal on activities](https://docs.temporal.io/activity-definition#idempotency), [LangGraph interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts) and [AWS Step Functions callbacks](https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html#connect-wait-token) support the comparison table. Opened 25 December 2026.
- [Avoiding double payments in a distributed payments system](https://medium.com/airbnb-engineering/avoiding-double-payments-in-a-distributed-payments-system-2981f6b070bb) by Jon Chew and Ninad Khisti is the real case.

---

[← Function calling and validation](../AGT-02/README.md) · [Tools and agents](../../topics/AGT.md) · [Prompt injection defenses and tool limits →](../AGT-04/README.md)
