# INT-07 · Long-running jobs and compensation

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Prerequisites INT-04**. Use Python 3.10+ and dictionaries to simulate two independent systems. You should understand retry safety and durable receipt.

## Scenario

A repair visit needs a reserved part and a technician appointment. The stock service accepts the reservation, but scheduling is unavailable. A new worker picks up the job. It must avoid reserving another part or telling the customer the visit is confirmed too early.

## How it works

```mermaid
flowchart LR
    New --> Held
    Held -->|Timeout| Held
    Held -->|Accepted| Booked
    Held -->|Definitive refusal| Released
```

Each step updates a **checkpoint** describing what the workflow has confirmed. A **compensation** is a separate business action that offsets earlier work. Releasing stock makes sense after a definite rejection. A timeout leaves the schedule uncertain. Check the existing booking or retry with a provider-supported stable key.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Treat the dictionaries as shared records surviving a worker change. Each job has one immutable request. Repeat calls to the simulated services use the job ID to prevent duplicate effects.

Run the example from the guide root with `python3 tools/example.py INT-07`.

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

Real workers need persistent checkpoints and recovery for a crash between a remote call and saving its result. This simulation assumes one worker per job.

## Practice

In eight minutes add job C with two timeouts. Set an escalation rule. Which action is safe while the booking status is unknown?

<details>
<summary>Check your work</summary>

Both attempts leave C held with one reservation call. After the second timeout, pause automatic work and request a lookup by job key. Releasing stock prematurely can leave a confirmed technician without a part.

</details>

## Interview

Take four minutes. Score one each for naming the uncertain state, preventing duplicate reservations and explaining what to do if the release itself fails.

## Handoff

“A is booked. B's part was released. The scheduling lead should reconcile timed-out jobs before confirming further visits.”

## Sources

- [Temporal booking example](https://github.com/temporalio/samples-java/blob/main/core/src/main/java/io/temporal/samples/bookingsaga/TripBookingWorkflowImpl.java) shows registration of compensating actions around service calls.
- [AWS Lambda Powertools](https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md) documents saved results and validation for repeated request keys.
