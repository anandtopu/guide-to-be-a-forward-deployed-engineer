# INT-07 · Long-running jobs and compensation

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 7 of 7

**35 minutes** · Intermediate · Builds on [INT-04](../INT-04/README.md)

**Goal.** Resume a job after an uncertain response and compensate a confirmed refusal without duplicating an earlier reservation.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and dictionaries to simulate two independent systems. You should understand retry safety and durable receipt.

## Key idea

A conference organizer reserves a room and then requests a projector. The equipment office can decline, confirm or fail to reply. A refusal may justify releasing the room. Silence warrants a lookup first because the projector might already be on its way.

A workflow needs a separate state for work that has started but whose outcome remains uncertain. Save enough information to ask the right follow-up question when another worker resumes the job.

A **workflow** coordinates several actions toward one result. Separate services can commit those actions independently. Once a room booking is confirmed, rolling back a change in the organizer’s local database leaves the booking in place. The organizer must ask the venue to cancel using the booking reference. That request can itself fail or carry a cancellation fee. Agree on which steps can be reversed and at what cost before promising customers a full reversal.

## Scenario

A repair visit needs a reserved part and a technician appointment. The stock service accepts the reservation, but scheduling is unavailable. A new worker picks up the job. It must avoid reserving another part or telling the customer the visit is confirmed too early.

### How it works

```mermaid
flowchart LR
    New --> Held
    Held -->|Timeout| Held
    Held -->|Accepted| Booked
    Held -->|Definitive refusal| Released
```

Each step updates a **checkpoint** describing what the workflow has confirmed. A **compensation** is a separate business action that offsets earlier work. Releasing stock makes sense after a definite rejection. A timeout leaves the schedule uncertain. Check the existing booking or retry with a provider-supported stable key.

## Worked example

Trace two visits, each with a stable job ID.

1. **Job A.** Reserve the part once. The first scheduling request times out, so A remains `held`. A retry confirms the appointment. Another confirmation leaves A `booked` without requesting another part.
2. **Job B.** Reserve a different part. Scheduling explicitly refuses. Release that part and record `released`. Replaying the refusal has no further effect.

The final stock and appointment records both contain only A. A dictionary stores each job’s last confirmed state, and two sets represent stock reservations and appointments. They survive repeated calls within this process.

Read the history `["held", "booked", "booked"]` as three observations of one visit. On the second call, the saved `held` state bypasses the reservation step and lets the worker resolve scheduling. On the third call, neither the `new` nor the `held` branch applies. This matters because adding the same job to a Python set twice still leaves one entry. Checking `reserve_calls` separately proves the worker made exactly one reservation attempt.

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

Real workers need persistent checkpoints and recovery for a crash between a remote call and saving its result. This simulation assumes one worker per job.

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

### 1. Quick check

Job A times out once. Which fact does the worker know for sure, and which claim would be unsafe to make to the customer?

<details>
<summary>Check your answer</summary>

The part is held. The booking is unconfirmed. Claiming that an appointment definitely failed or succeeded would go beyond the available evidence.

</details>

### 2. Escalate without losing the reservation · 8 minutes

1. Append two calls to `run("C", "timeout")` in `demo.py`. Save their returned states in a list. Print that list and `reserve_calls.count("C")`.
2. Assume that two consecutive timeouts require a person to check the appointment by job ID. Write a one-sentence escalation note stating what is known and what remains uncertain.
3. Simulate the lookup confirming the booking with `run("C", "accepted")`. Check the state, the membership of C in both sets and the reservation call count again.

<details>
<summary>Check your work</summary>

Both attempts leave C held with one reservation call. After the second timeout, pause automatic work and request a lookup by job key. Releasing stock prematurely can leave a confirmed technician without a part. An escalation could read “Part C is held. Scheduling, check whether job C already has an appointment before we submit anything again.” After confirmation, C should be booked, present in both sets and still have only one reservation call.

</details>

## Quiz

1. A confirmed appointment refusal triggered a release. Its response was lost. Which action best prevents adding stock twice?
   - A. Increase available stock by one on restart
   - B. Check the original reservation and retry the keyed release only if still held under the provider’s duplicate protection
   - C. Mark it released because the appointment was declined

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

Take four minutes. Score one each for naming the uncertain state, preventing duplicate reservations and explaining what to do if the release itself fails.

## Handoff

“A is booked. B's part was released. The scheduling lead should reconcile timed-out jobs before confirming further visits.”

## Sources

- [Temporal booking example](https://github.com/temporalio/samples-java/blob/main/core/src/main/java/io/temporal/samples/bookingsaga/TripBookingWorkflowImpl.java#L18-L41) shows registration of compensating actions around service calls.
- [AWS Lambda Powertools](https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md) documents saved results and validation for repeated request keys.

---

[← Legacy connectors and offline transfer](../INT-06/README.md) · [Integrations](../../topics/INT.md) · [Choose another topic →](../../README.md#learn-by-topic)
