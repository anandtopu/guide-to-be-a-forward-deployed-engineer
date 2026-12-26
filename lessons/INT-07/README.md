# INT-07 · Long-running jobs and compensation

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 7 of 8

**50 minutes** · Advanced · Builds on [INT-04](../INT-04/README.md)

**Goal.** Resume a job after an uncertain response and compensate a confirmed refusal without duplicating an earlier reservation.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Say what a success reply promises, and why a receiver saves a message before it replies. [INT-04](../INT-04/README.md#key-idea) teaches both.
- Explain what a second worker should do when it receives a job that a first worker may have finished. The [worked example in INT-04](../INT-04/README.md#worked-example) and its field case cover this.
- Explain why a missing reply has two possible causes, and how a stable key makes a retry safe. INT-04 builds on [INT-03](../INT-03/README.md#key-idea), which teaches it.
- Read a Python function that uses dictionaries and sets. The [data structures chapter](https://docs.python.org/3/tutorial/datastructures.html) of the Python tutorial covers them.

Use Python 3.10 or later. The example runs offline and uses dictionaries and sets to stand for two independent systems.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Workflow.** The route a request takes through people and systems. Here a program moves the request along. Taught in [DSC-03](../DSC-03/README.md).
- **Checkpoint.** A saved note of how far you have safely got. In this lesson each job has its own. Taught in [DAT-07](../DAT-07/README.md).
- **Uncertain outcome.** The state of a request that was sent and never answered. It may have worked or not. New in this lesson.
- **Compensation.** A new business action that offsets one that already succeeded, such as releasing a reserved part. New in this lesson.
- **Saga.** A series of separate steps in which each step that can be undone has a matching compensation. New in this lesson.
- **Idempotency key.** A stable reference sent with every attempt of one operation, so the receiver can tell that the attempts belong together. Taught in [INT-03](../INT-03/README.md).
- **Worker.** A program that takes a waiting task, does the work and records the outcome. Taught in [SYS-02](../SYS-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A worker commits a ticket update and loses its connection before it acknowledges the message. The queue hands the message to a second worker. What should that worker do first?</summary>

Look for a saved outcome. If it is there, acknowledge the message and change nothing. If it is not, process the message normally. Today’s lesson has the same problem with a harder twist: the saved outcome sits in somebody else’s system. If you were unsure, reread the [field case in INT-04](../INT-04/README.md#field-case).

</details>

<details>
<summary>2. You ask another service to reserve a part and get no reply. Why is it unsafe to assume the reservation failed?</summary>

The service may have made the reservation and only the reply was lost. A fresh request without the original key could reserve a second part. If that is not clear, reread the [key idea in INT-03](../INT-03/README.md#key-idea).

</details>

**Pick your path.** New to multi-step jobs: read in order. Have built background jobs before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A conference organizer reserves a room and then requests a projector. The equipment office can decline, confirm or fail to reply. A refusal may justify releasing the room. Silence warrants a lookup first because the projector might already be on its way.

A workflow needs a separate state for work that has started but whose outcome remains uncertain. Save enough information to ask the right follow-up question when another worker resumes the job.

### One transaction cannot cover two companies

Inside one database, a transaction makes several changes succeed or fail together. A **workflow** coordinates several actions toward one result, and those actions often live in separate services. Each service commits its own part independently.

Once a room booking is confirmed, rolling back a change in the organizer’s local database leaves the booking in place. The organizer must ask the venue to cancel using the booking reference. That request can itself fail or carry a cancellation fee. Agree on which steps can be reversed and at what cost before promising customers a full reversal.

### Three answers, three different next steps

Every call to another service ends in one of three ways.

| Answer | What you know | Next step |
| --- | --- | --- |
| Accepted | The work was done | Save it and move on |
| Refused | The work was not done and will not be | Undo the earlier steps |
| No reply | Nothing for certain | Ask about this exact request, or send it again with the same key |

The third row is an **uncertain outcome**. Many programs treat it as a refusal, because both arrive as an error in the code. That mistake is expensive. If the projector was booked and you release the room, a projector arrives at a room you no longer have.

### Undo means a new action

A **compensation** is a separate business action that offsets earlier work. It does not erase history. Releasing a room leaves two entries in the venue’s records: a booking and a cancellation.

| | Rollback in a database | Compensation |
| --- | --- | --- |
| When | Before the commit | After the other system has committed |
| Who can see the first action | Nobody | Everybody, until it is offset |
| Can it fail? | The database handles it | Yes. It is one more remote call. |
| Cost | None | Perhaps a fee, or a phone call |

A series of steps with matching compensations is called a **saga**. The name comes from a 1987 research paper, linked in Go deeper. You can build one without any special tool.

### Write down where you are

A job that lasts minutes or days will outlive the program that started it. A server restarts, or a new version is installed. The next worker has only what was saved. So each step updates a **checkpoint** that says what is confirmed, what was asked and under which key.

A customer cares because the failures are visible. A technician arrives without a part. Two parts are reserved for one job while another customer waits. Someone is told "confirmed" when nobody knows.

## Scenario

A repair visit needs a reserved part and a technician appointment. The stock service accepts the reservation, but scheduling is unavailable. A new worker picks up the job. It must avoid reserving another part or telling the customer the visit is confirmed too early.

The visits are for Tolland Heating, which repairs boilers in rented homes. Its stock service and its scheduling service were bought from two suppliers. Marit runs dispatch. She says, "Last week one visit held three pumps, and another was marked confirmed with nobody booked. I would rather hear 'we are checking' than a wrong yes." The company, the people and all job data are fictional. Only the linked real case and the sources describe real systems.

**Ask before coding.** Which step should come first? Can you look up a reservation or a booking by your own job ID? Does each service promise that a repeated key changes nothing, and for how long? Which steps can be undone, by whom and at what cost? How long may a job stay uncertain before a person takes over? Here both services accept your stable job ID as a key. Releasing a part is free. After two timeouts, a person at scheduling checks by hand.

**Success means** that each job holds at most one part and one appointment, however often it is retried. A refused job gives its part back once. An uncertain job says so.

### How it works

```mermaid
flowchart LR
    New --> Held
    Held -->|Timeout| Held
    Held -->|Accepted| Booked
    Held -->|Definitive refusal| Released
```

The diagram shows the states of one visit. A new job reserves its part and becomes held. From held there are three exits. A timeout leaves it held. An accepted appointment makes it booked. A definite refusal leads to the part being released. Only the last two are final.

Each step updates a **checkpoint** describing what the workflow has confirmed. Releasing stock makes sense after a definite rejection. A timeout leaves the schedule uncertain. Check the existing booking or retry with a provider-supported stable key.

#### Step 1. Put the steps in a safe order

Do the step that is easy to undo first. Reserving a part is free to reverse. Sending a technician is not. If the order were swapped and the part turned out to be missing, you would have to cancel a visit that the tenant has already been told about.

#### Step 2. Choose the keys before the first call

Each remote action gets its own stable key made from the job ID, such as `R9-part` and `R9-visit`. A new worker can work out the same keys from the job alone.

#### Step 3. Handle silence without guessing

```mermaid
sequenceDiagram
    participant W as Worker one
    participant J as Job record
    participant S as Scheduling
    participant X as Worker two
    W->>J: Save held
    W->>S: Book with key R9-visit
    S->>S: Booking saved
    Note over W: No reply and the worker stops
    X->>J: Read held
    X->>S: Book with key R9-visit
    S-->>X: Accepted, same booking
    X->>J: Save booked
```

The diagram shows worker one saving that the part is held and then asking scheduling for a visit. Scheduling saves the booking. The reply never arrives and worker one stops. Worker two reads the job record, sees held, and sends the same request with the same key. Scheduling recognizes the key and returns the booking it already made. Worker two saves booked. There is one appointment.

If the provider has no such key, look the booking up by job ID first. If it offers neither, a person has to check.

#### Step 4. Compensate only after a clear refusal

```mermaid
sequenceDiagram
    participant W as Worker
    participant S as Scheduling
    participant J as Job record
    participant P as Stock
    W->>S: Book with key B-visit
    S-->>W: Refused
    W->>J: Save release needed
    W->>P: Release the hold for B
    P-->>W: Released
    W->>J: Save released
```

The diagram shows a refusal. The worker first saves that a release is needed. Then it asks stock to release the hold that belongs to job B. When stock confirms, the worker saves released. If the worker stops between the two saves, the next one reads "release needed" and knows what to finish.

#### Step 5. Give uncertainty a time limit

Retrying forever hides the problem. After an agreed number of tries or an agreed time, stop the automatic work and ask a named person. Keep the part held while they check.

> [!NOTE]
> Tell the customer what is confirmed and nothing more. "Your part is reserved and we are confirming the time" is true in the held state. "Your visit is booked" is not.

## Worked example

Trace two visits, each with a stable job ID.

1. **Job A.** Reserve the part once. The first scheduling request times out, so A remains `held`. A retry confirms the appointment. Another confirmation leaves A `booked` without requesting another part.
2. **Job B.** Reserve a different part. Scheduling explicitly refuses. Release that part and record `released`. Replaying the refusal has no further effect.

The final stock and appointment records both contain only A. A dictionary stores each job’s last confirmed state, and two sets represent stock reservations and appointments. They survive repeated calls within this process.

**Trace every call.** `run` takes a job and the answer that scheduling gives. Each row starts from the state saved by the row above it for the same job.

| Call | State before | What runs | State after | Stock holds | Appointments |
| --- | --- | --- | --- | --- | --- |
| `run("A", "timeout")` | new | Reserve, then no answer | held | A | none |
| `run("A", "accepted")` | held | Book only | booked | A | A |
| `run("A", "accepted")` | booked | Nothing | booked | A | A |
| `run("B", "refused")` | new | Reserve, then release | released | A | A |
| `run("B", "refused")` | released | Nothing | released | A | A |

Read the history `["held", "booked", "booked"]` as three observations of one visit. On the second call, the saved `held` state bypasses the reservation step and lets the worker resolve scheduling. On the third call, neither the `new` nor the `held` branch applies. This matters because adding the same job to a Python set twice still leaves one entry. Checking `reserve_calls` separately proves the worker made exactly one reservation attempt.

Compare the first row with the fourth. Both reserve a part and then hear bad news. After the timeout the part stays held, because the visit may exist. After the refusal the part goes back, because it certainly does not.

### The new Python in this example

[ENG-02](../ENG-02/README.md#how-it-works) explains functions, dictionaries, lists and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `states, stock, appointments = {}, set(), set()` | Create one empty dictionary and two empty sets, and name them in one line |
| `states.get(job, "new")` | The saved state of the job, or `"new"` when the job has none |
| `stock.add(job)` | Put the job in the set. Adding it again changes nothing |
| `stock.discard(job)` | Take the job out of the set. If it is not there, nothing happens |
| `stock == appointments == {"A"}` | True when both sets hold exactly A |
| `"B" not in stock` | True when B is missing from the set |

The function changes `states`, `stock` and `appointments` directly, so each call sees what earlier calls saved.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py INT-07`.

<!-- run-example -->
```python
states, stock, appointments = {}, set(), set()
reserve_calls = []

def run(job, outcome):
    state = states.get(job, "new")
    if state == "new":
        reserve_calls.append(job)
        stock.add(job)
        states[job] = "held"
    if states[job] == "held":
        if outcome == "timeout":
            return "held"
        if outcome == "accepted":
            appointments.add(job)
            states[job] = "booked"
        elif outcome == "refused":
            stock.discard(job)
            states[job] = "released"
        else:
            raise ValueError("unknown response")
    return states[job]

history = [run("A", "timeout"), run("A", "accepted"), run("A", "accepted")]
assert history == ["held", "booked", "booked"]
assert reserve_calls == ["A"] and stock == appointments == {"A"}
rejected = [run("B", "refused"), run("B", "refused")]
assert rejected == ["released", "released"] and "B" not in stock
assert "B" not in appointments
print(history)
print(states)
```

```text
['held', 'booked', 'booked']
{'A': 'booked', 'B': 'released'}
```

</details>

Real workers need persistent checkpoints and recovery for a crash between a remote call and saving its result. This simulation assumes one worker per job. The Advanced exercise removes the first limit.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Treating a timeout as a refusal | The part is released while the technician is already booked | Keep the job held and ask about the same request |
| Making a new key for each retry | Every retry can create one more reservation | Build the key from the job ID and the step |
| Saving the state only after the remote call | A crash in between leaves no sign that a request was sent | Save what you are about to do, make the call, then save the result |
| Undoing by adjusting a total, such as "add one pump" | Running it twice adds two | Release the named reservation, which can only happen once |
| Assuming the compensation always works | A failed release leaves a part locked and nobody notices | Give the release its own state, retries, deadline and owner |

## Field case

### The release succeeds but its receipt disappears

A parts depot has five filters available. Repair R8 reserves one under reservation H17, leaving four. Scheduling definitively declines the visit. The worker asks stock control to release H17 and loses the connection. What should the next worker tell the dispatcher?

A compensation is another remote operation. It can succeed without returning a receipt. Store a pending release with the reservation reference and a stable action ID such as `R8-release-H17` before making the call. On restart, inspect that exact reservation.

| Stock service evidence | Recovery |
| --- | --- |
| H17 released | Record completion and close the job |
| H17 still held | Retry the same release under the provider’s duplicate protection |
| Lookup unavailable | Keep release pending and escalate after the agreed deadline |

A blind instruction to “add one filter” could raise the count to six. A release tied to H17 can change the reservation from held to released only once. Agree on that behavior with the provider. Until confirmed, tell the dispatcher that the appointment was declined and inventory recovery is still being checked.

**Concurrent booking.** Another visit reserves one filter during recovery. The dashboard now shows four available. Can the count prove H17 is still held?

<details>
<summary>Trace both reservations</summary>

Five minus the original hold, plus a successful release, minus the new hold also gives four. Inventory totals mix unrelated jobs. Inspect H17 or its release receipt before taking another action.

</details>

## Practice

### 1. Basic · Separate what is known from what is hoped

Job A times out once. Which fact does the worker know for sure, and which claim would be unsafe to make to the customer?

<details>
<summary>Check your answer</summary>

The part is held. The booking is unconfirmed. Claiming that an appointment definitely failed or succeeded would go beyond the available evidence.

</details>

### 2. Intermediate · Escalate without losing the reservation

Allow 10 minutes.

1. Append two calls to `run("C", "timeout")` in `demo.py`. Save their returned states in a list. Print that list and `reserve_calls.count("C")`.
2. Assume that two consecutive timeouts require a person to check the appointment by job ID. Write a one-sentence escalation note stating what is known and what remains uncertain.
3. Simulate the lookup confirming the booking with `run("C", "accepted")`. Check the state, the membership of C in both sets and the reservation call count again.

<details>
<summary>Check your work</summary>

Both attempts leave C held with one reservation call. After the second timeout, pause automatic work and request a lookup by job key. Releasing stock prematurely can leave a confirmed technician without a part. An escalation could read “Part C is held. Scheduling, check whether job C already has an appointment before we submit anything again.” After confirmation, C should be booked, present in both sets and still have only one reservation call.

</details>

### 3. Advanced · Crash the worker at every possible point

Allow 60 to 80 minutes. Use only the Python standard library, in a new file in a scratch folder.

The worked example never crashes and keeps its state in memory. Build a version whose job state lives in SQLite, and prove that a crash anywhere leaves the same result as a clean run.

- **Two remote services.** Write a `Stock` class that starts with five free parts and a `Schedule` class. They keep their own memory, which survives when the worker dies. `reserve(key)` and `release(key)` change a named hold at most once. `reserve` can lose a set number of replies *after* doing the work.
- **A saved step before every call.** The job moves through `reserving`, `booking`, `releasing` and then `booked`, `released` or `review`. Each state names the call that comes next, so it is on disk before that call is made.
- **A limit.** After three tries without a reply in one state, the job goes to `review` with its part still held.
- **A crash at any point.** Call a function named `tick` before each remote call and before each save. Make it raise `Crash` on a chosen tick. Then start a new worker on the same database.

Run five cases: accepted, refused, accepted with one lost stock reply, refused with one lost stock reply, and a schedule that never answers. For each case, crash at tick 1, then at tick 2, and so on until the job finishes without reaching the crash. Every run must end with the same state, free parts, stock changes and number of visits as the clean run. Hand in the program, its output and one sentence on which line you would remove to make the test fail.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class Crash(Exception):` | Define your own kind of error. `Timeout` is another one, so the program can treat the two differently |
| `class Stock:` | A pattern for an object that keeps its own values and has its own functions. `Stock(5)` makes one |
| `def __init__(self, ...)` | The function that runs when the object is made. `self` is the object itself |
| `with db:` | One transaction, saved when the block ends |
| `def save(...)` inside `run` | A small function that only `run` uses. It can read the values of `run` |
| `"booked" if answer == "accepted" else "releasing"` | One value or the other, depending on the condition |
| `nonlocal ticks` | Let the inner function change the `ticks` of the function around it |
| `while True:` | Repeat until a `return` or a `break` |
| `result[:-1]` | Everything except the last item, which only says whether a crash happened |
| `f"{answer:8}"` | The text padded to eight characters, so the columns line up |

```python
import sqlite3
from contextlib import closing

MAX_TRIES = 3


class Crash(Exception):
    """The worker process dies here."""


class Timeout(Exception):
    """No reply came. The request may or may not have been applied."""


class Stock:
    """A remote service with its own memory. It survives when the worker dies."""

    def __init__(self, free, lost_replies=0):
        self.free, self.holds, self.lost, self.applied = free, {}, lost_replies, []

    def _reply(self):
        if self.lost:
            self.lost -= 1
            raise Timeout

    def reserve(self, key):
        if key not in self.holds:                 # a repeated key changes nothing
            self.free -= 1
            self.holds[key] = "held"
            self.applied.append("reserve")
        self._reply()

    def release(self, key):
        if self.holds.get(key) == "held":         # only this hold, and only once
            self.free += 1
            self.applied.append("release")
        self.holds[key] = "released"              # a late reserve can no longer take effect


class Schedule:
    def __init__(self, answer):
        self.answer, self.visits = answer, set()

    def book(self, key):
        if self.answer == "silent":
            raise Timeout
        if self.answer == "accepted":
            self.visits.add(key)
        return self.answer


def run(db, job, stock, schedule, tick):
    """Advance one job until it stops. Safe to call again after any crash."""

    def save(state, tries=0):
        tick()                                    # a crash here loses the save
        with db:
            db.execute("UPDATE job SET state = ?, tries = ? WHERE id = ?", (state, tries, job))

    while True:
        state, tries = db.execute("SELECT state, tries FROM job WHERE id = ?", (job,)).fetchone()
        if state in ("booked", "released", "review"):
            return state
        tick()                                    # a crash here is before the remote call
        try:
            if state == "reserving":
                stock.reserve(f"{job}-part")
                save("booking")
            elif state == "booking":
                answer = schedule.book(f"{job}-visit")
                save("booked" if answer == "accepted" else "releasing")
            elif state == "releasing":
                stock.release(f"{job}-part")
                save("released")
        except Timeout:                           # still uncertain, so stay in this state
            tries += 1
            save(state if tries < MAX_TRIES else "review", tries)


def trial(answer, lost_replies, crash_at):
    """Run one job, killing the worker at one chosen tick, then start a new worker."""
    stock, schedule, ticks = Stock(5, lost_replies), Schedule(answer), 0

    def tick():
        nonlocal ticks
        ticks += 1
        if ticks == crash_at:
            raise Crash

    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE job (id TEXT PRIMARY KEY, state TEXT, tries INTEGER)")
        db.execute("INSERT INTO job VALUES ('R9', 'reserving', 0)")
        db.commit()
        crashed = False
        while True:
            try:
                state = run(db, "R9", stock, schedule, tick)
                return state, stock.free, stock.applied, len(schedule.visits), crashed
            except Crash:
                crashed = True


for answer, lost in [("accepted", 0), ("refused", 0), ("accepted", 1), ("refused", 1), ("silent", 0)]:
    clean = trial(answer, lost, crash_at=None)
    crash_at = 1
    while True:
        result = trial(answer, lost, crash_at)
        if not result[-1]:
            break                                 # past the last tick, so every point is covered
        assert result[:-1] == clean[:-1], (answer, lost, crash_at, result)
        crash_at += 1
    state, free, applied, visits, _ = clean
    print(f"{answer:8} lost={lost} -> {state:8} free={free} visits={visits} {applied} | {crash_at - 1} crash points agree")
```

```text
accepted lost=0 -> booked   free=4 visits=1 ['reserve'] | 4 crash points agree
refused  lost=0 -> released free=5 visits=0 ['reserve', 'release'] | 6 crash points agree
accepted lost=1 -> booked   free=4 visits=1 ['reserve'] | 6 crash points agree
refused  lost=1 -> released free=5 visits=0 ['reserve', 'release'] | 8 crash points agree
silent   lost=0 -> review   free=4 visits=0 ['reserve'] | 8 crash points agree
```

A correct result has these features.

- **Every crash point agrees.** A clean accepted job has two calls and two saves, so there are four points to crash at. A refusal adds one call and one save, which makes six. Each lost reply adds two more.
- **Parts are never doubled.** The stock service applied `reserve` once in every run, even when its reply was lost and the call was repeated. The key does that work.
- **A refusal ends with five free parts.** The release was applied once, whichever tick the worker died at.
- **Silence ends in review with the part held.** Four parts are free and there is no visit that we know of. A person decides what happens next. A crash can wipe out one counted try, so the worker may call one extra time. The result is the same.
- **What to break.** Delete the `if key not in self.holds` test in `reserve`, so that its three lines run every time. The check fails at tick 2 of the first case. The worker died after the call and before the save, and the next worker took a second part.

**One step further.** This solution loses replies from `reserve` only. Make `release` lose its first reply too, as in the field case. The final states, free parts and visits must not change. The two refused cases gain two crash points each, because the release is sent twice.

Notice the last line of `release`. It records the key as released even if no hold exists. A delayed reservation request that arrives afterward finds the key already used and takes nothing.

A reviewer would ask how two workers are kept off the same job at once. The lease from the [Advanced exercise in INT-04](../INT-04/README.md#practice) is one way. They would also ask how long each provider remembers a key, compared with the longest time a job can wait.

</details>

## Quiz

1. A confirmed appointment refusal triggered a release. Its response was lost. Which action best prevents adding stock twice?
   - A. Increase available stock by one on restart to complete the release
   - B. Check the original reservation and retry its keyed release only if still held
   - C. Mark the reservation released because the appointment was declined

2. The appointment service saved a booking but the response was lost. Which recovery protects against duplicates?
   - A. Start a separate job using a new ID
   - B. Look up the booking under the original job ID
   - C. Release the part and mark the job refused

3. What risk remains if a worker crashes between a remote reservation and saving the held state?
   - A. A new worker may attempt the same reservation again
   - B. The remote service automatically reverts its completed work
   - C. A local set guarantees the real service cannot apply any duplicate

<details>
<summary>Answers and explanations</summary>

1. **B** — The refusal authorizes release but cannot prove the release succeeded. A reservation-specific lookup and repeat-safe action protect inventory.
2. **B** — A stable reference lets the worker discover an existing booking before making another request.
3. **A** — Persistent state, a provider-supported key and reconciliation help close the gap between systems.

</details>

## Interview

**Take 4 minutes.** An interviewer says: "A job reserves stock in one system and books a technician in another. The second call times out. Walk me through what your code does, including after a restart." Answer aloud, then score yourself.

Score one each for naming the uncertain state, preventing duplicate reservations and explaining what to do if the release itself fails.

If the interviewer adds that the scheduling supplier offers no keys and no lookup, say that code alone cannot make this safe. Move that step behind a person, or ask the supplier for one of the two before launch.

## Handoff

“A is booked. B’s part was released. The scheduling lead should reconcile timed-out jobs before confirming further visits.”

A fuller note lists each open job with its state, its keys and how long it has waited. Name who checks uncertain bookings and who may release a part by hand. Say what each status shown to the customer means. State what was tested: which crash points, how many lost replies, and that the real suppliers have not been part of the test yet.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**Teams either keep a job table or use a workflow engine.** A workflow engine is a service that saves each step for you and starts another worker when one dies. Vendors often call this durable execution. The details below were checked on 25 December 2026.

| Option | What it gives you | What you still write |
| --- | --- | --- |
| A job table and a worker, as in the exercise | Full control and nothing new to install | Retries, timers, resuming, a screen to see stuck jobs |
| [Temporal](https://docs.temporal.io/design-patterns/saga-pattern), open source, self-hosted or as a cloud service | Saved progress, automatic retries, long waits and a web view of each run | Steps that are safe to repeat, and each compensation |
| [AWS Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html), managed | `Retry` and `Catch` rules per step. A Standard workflow can run for up to a year, an Express one for up to five minutes. | Compensations as extra steps. An Express workflow that you start and do not wait for may run more than once, so its steps must tolerate repeats. |
| [Cloudflare Workflows](https://developers.cloudflare.com/changelog/post/2026-06-05-saga-rollbacks/), managed | Since June 2026, a rollback function can be declared beside each step | What each rollback does, and making it safe to repeat |

No engine can tell you whether a silent supplier did the work. You still need the key, the lookup or the person.

**Register the undo before the call.** Temporal’s own [trip booking sample](https://github.com/temporalio/samples-java/blob/016353cc6031f57a1c227013b0961f2d8ec45fbe/core/src/main/java/io/temporal/samples/bookingsaga/TripBookingWorkflowImpl.java#L18-L41) adds each cancellation *before* it makes the booking. A comment in the code explains why: the call may time out and still have succeeded. The cancellation must therefore cope with a booking that never happened. This looks different from the lesson’s rule to wait for a refusal, and both are sound. The sample abandons the whole trip after a failure, so it cancels everything by key. Tolland wants to keep the visit if it can, so it finds out first.

**Find the point of no return.** Microsoft’s [saga pattern guide](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga) sorts steps into three kinds.

```mermaid
flowchart LR
    A[Steps you can undo] --> B[Pivot step]
    B --> C[Steps you must finish]
    B -->|Refused| D[Undo in a sensible order]
```

The diagram shows steps that can be undone coming first. Then comes the pivot, the step after which there is no way back. The steps after it are repeated until they succeed. If the pivot is refused, the earlier steps are undone. For Tolland, reserving the part can be undone, the confirmed visit is the pivot, and sending the tenant a message must be finished.

**Let holds expire.** Many systems release a reservation by themselves after a time. A card payment works like this. Stripe’s guide to [placing a hold](https://docs.stripe.com/payments/place-a-hold-on-a-payment-method) says that uncaptured funds are released when the authorization expires, typically after seven days online. An expiry protects you when a compensation never runs. It also sets a deadline for your job, because the hold can vanish while you wait.

**Check that keys are supported.** Many APIs accept an `Idempotency-Key` header. A common definition is still being written at the IETF, the group that publishes many internet standards. On 25 December 2026 it was an [active Internet-Draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/), which is work in progress and not a standard. Its details can still change. Read each supplier’s own page for how long keys last.

**Team habits that prevent surprises.**

- Store a "complete by" time on every step. A small separate program looks for jobs past it. Microsoft’s [scheduler agent supervisor pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor) describes this.
- Put three numbers on the dispatcher’s screen: jobs uncertain, jobs waiting for a release, and the age of the oldest.
- Practice the compensation in a test system before launch. It runs rarely, so faults in it stay hidden.
- Decide what to do with jobs that are halfway through when you change the steps.

**Where the lesson’s version breaks.** State is lost when the process ends. One worker handles each job. The compensation always succeeds. And nobody is told when a job waits too long.

### A real case

Netflix releases most of its software through a tool named Spinnaker. On 15 December 2025 Jacob Meyers and Rob Zienert described how one part of it was rebuilt, in [How Temporal Powers Reliable Cloud Operations at Netflix](https://netflixtechblog.com/how-temporal-powers-reliable-cloud-operations-at-netflix-73c69ccb5953).

A release is a chain of steps. For steps that change cloud servers, one service asks another, called Clouddriver, to do the work and then keeps asking whether it is done. Clouddriver splits the request into smaller operations.

The trouble will look familiar. An operation could fail halfway, so the team had written its own saga framework to undo the earlier parts. The post calls it a big step forward and also more code to look after. The state of each task was kept inside one running copy of Clouddriver. If that copy crashed, the state was lost, and the caller waited until it gave up. The framework helped with some operations and was not adopted for every cloud provider. About 4 percent of deployments still failed because of passing faults, and some release pipelines take days, so a rerun was costly.

Netflix moved these operations to Temporal, which stores the progress outside the worker. The post reports that such failures fell from 4 percent to 0.0001 percent. That is the company’s own figure.

One detail matters most here. Temporal repeats steps by default, so the team had to rewrite each step to be safe to repeat. The post says that this alone fixed several older problems. The lesson to take is about order: save the state somewhere that survives the worker, and make every step repeatable. The tool comes after that.

### Project task

Build a two-step booking that survives being killed. Allow 60 to 120 minutes. You need only Python. The work prepares you for [CAP-01](../CAP-01/README.md), where an importer must survive a lost reply, and for the Advanced stage of the [topic project](../../topics/INT.md).

The scenario is fictional. Dunmore Marquees rents out tents. Each order reserves a tent and then books a crew. The crew service refuses every fourth order.

1. **Build the basic version.** Keep 20 orders in a SQLite job table. Write the tent and crew services as Python functions with their own SQLite file. Move each order to booked or released.
   *Acceptance check:* 15 orders are booked and 5 are released. The services show 15 tents held, 5 released and 15 crew bookings. Running the program again changes nothing.
2. **Extend it.** Put both services behind one small `http.server` program on a fixed port, such as 8765, that reads the key from an `Idempotency-Key` header. [INT-01](../INT-01/README.md#go-deeper) builds a first server like this. Make it do the work and then close the connection without replying, for about one request in five. Give the worker a short timeout, such as 0.3 seconds, and a limit of eight tries per step. A timeout, a closed connection and a refused connection all mean the same thing to the worker: no answer. In Python, `except OSError` around `urllib.request.urlopen` catches all three.
   *Acceptance check:* the totals are the same as in step 1. With no lost replies the server would receive 45 requests: 20 to reserve, 20 to book and 5 to release. Your count is higher, because each lost reply is sent again.
3. **Harden it.** Make the worker process end at random with `os._exit(1)`, about one time in twelve, before a call or before a save. That call stops Python at once, with no clean-up, much like a power cut. Write a small program that starts it again until it finishes. Add a report that lists every order in review, and every order that has stayed in one state for longer than a limit you choose.
   *Acceptance check:* after several forced exits the totals still match step 1. In a second run, stop the service program partway through. Unfinished orders end in review after eight tries, and the report names each one. No tent is released without a refusal. Allow about two minutes for this run, because every unfinished order waits through eight timeouts.

### Keep learning

- [Compensating Transaction pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction) in the Azure Architecture Center. It explains with a travel example why undoing is specific to each business. Suits an Intermediate reader.
- [Pattern: Saga](https://microservices.io/patterns/data/saga.html) by Chris Richardson. It compares a central coordinator with services that react to each other’s events. Suits an Intermediate reader.
- [Build a Temporal application in Python](https://learn.temporal.io/getting_started/python/hello_world_in_python/). A first workflow with a worker, about 15 minutes by the tutorial’s own estimate. Suits an Intermediate reader.
- [How we built saga rollbacks for Cloudflare Workflows](https://blog.cloudflare.com/rollbacks-for-workflows/), 25 June 2026. The design questions a team met when it added compensation to an engine. Suits an Advanced reader.
- [Sagas](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf) by Hector Garcia-Molina and Kenneth Salem, 1987. Read the first four pages for the original idea and its airline example. Suits an Advanced reader.

## Sources

- [Temporal booking example](https://github.com/temporalio/samples-java/blob/016353cc6031f57a1c227013b0961f2d8ec45fbe/core/src/main/java/io/temporal/samples/bookingsaga/TripBookingWorkflowImpl.java#L18-L41) shows registration of compensating actions around service calls.
- [AWS Lambda Powertools](https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md) documents saved results and validation for repeated request keys.
- [Temporal saga pattern](https://docs.temporal.io/design-patterns/saga-pattern) describes compensations run in reverse order and registered before each step.
- [Azure saga pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga) defines compensable, pivot and retryable steps.
- [Choosing a Step Functions workflow type](https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html) and [error handling](https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html) give the time limits, the execution guarantees and the `Retry` and `Catch` fields.
- [Cloudflare changelog, June 2026](https://developers.cloudflare.com/changelog/post/2026-06-05-saga-rollbacks/) announces rollback support.
- [Stripe, place a hold](https://docs.stripe.com/payments/place-a-hold-on-a-payment-method) documents authorization windows and release on expiry.
- [The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) shows the draft’s status.
- [How Temporal Powers Reliable Cloud Operations at Netflix](https://netflixtechblog.com/how-temporal-powers-reliable-cloud-operations-at-netflix-73c69ccb5953) is the source for the real case.

---

[← Legacy connectors and offline transfer](../INT-06/README.md) · [Integrations](../../topics/INT.md) · [Fixed-width, mainframe and EDI files →](../INT-08/README.md)
