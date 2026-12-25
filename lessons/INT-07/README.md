# INT-07 · Long-running jobs and compensation

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 7 of 7

**35 minutes** · Intermediate · Builds on [INT-04](../INT-04/README.md)

**Goal.** Resume a job after an uncertain response and compensate a confirmed refusal without duplicating an earlier reservation.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and dictionaries to simulate two independent systems. You should understand retry safety and durable receipt.

## Key idea

A conference organizer reserves a room and then requests a projector. The equipment office can decline, confirm or fail to reply. A refusal may justify releasing the room. Silence warrants a lookup first because the projector might already be on its way.

A workflow needs a separate state for work that has started but whose outcome remains uncertain. Save enough information to ask the right follow-up question when another worker resumes the job.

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

1. Which action is a compensation in the modeled repair workflow?
   - A. Recording the original request time
   - B. Releasing the reserved part after a definite refusal
   - C. Repeating a booking lookup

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

1. **B** — A compensation offsets a business effect that was already completed.
2. **B** — A stable reference lets the worker discover an existing booking before making another request.
3. **A** — Persistent state, a provider-supported key and reconciliation help close the gap between systems.

</details>

## Interview

Take four minutes. Score one each for naming the uncertain state, preventing duplicate reservations and explaining what to do if the release itself fails.

## Handoff

“A is booked. B's part was released. The scheduling lead should reconcile timed-out jobs before confirming further visits.”

## Sources

- [Temporal booking example](https://github.com/temporalio/samples-java/blob/main/core/src/main/java/io/temporal/samples/bookingsaga/TripBookingWorkflowImpl.java) shows registration of compensating actions around service calls.
- [AWS Lambda Powertools](https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md) documents saved results and validation for repeated request keys.

---

[← Legacy connectors and offline transfer](../INT-06/README.md) · [Integrations](../../topics/INT.md) · [Choose another topic →](../../README.md#learn-by-topic)
