# SYS-02 · Service boundaries and storage choices

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 2 of 6

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-01](../SYS-01/README.md), [DAT-01](../DAT-01/README.md), [INT-01](../INT-01/README.md)

**Goal.** Choose when to acknowledge a request and show how the customer can check what happened next.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

In a synchronous operation, the caller waits for the requested work to finish. In an asynchronous one, the service can accept responsibility now and finish later. The response needs to say exactly which step succeeded.

A print shop gives you a job number as soon as it stores your file. The printer can run out of paper afterward. You still have a valid receipt, and the shop needs a separate way to tell you when the prints are ready.

## Scenario

A store files a damaged delivery claim. The clerk needs a receipt within 500 milliseconds. A separate fraud review sometimes takes two seconds. Ask exactly what the receipt promises. A claim number proves the store filed a report. It cannot promise that finance approved a refund.

### Draw two designs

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

## Worked example

1. In the synchronous design, budget 60 ms for validation and 90 ms for persistence. The slow review pushes the total past the target. If review fails before persistence, there may be no claim to look up.
2. In the asynchronous design, commit a pending claim and its job together. Return a receipt and status URL only after commit. A database outage still blocks acceptance. A worker outage leaves accepted claims waiting.
3. Let the clerk check status. Use a stable client reference so a lost reply cannot create a second claim.

Check the fictional timings with `python3 claims.py` after copying this code into `claims.py`.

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

## Practice

### 1. Quick check

The database is unavailable, but the background worker is healthy. Can the service issue its normal receipt?

<details>
<summary>Check your reasoning</summary>

No. The system has nowhere durable to store the claim and its pending job. Confirming acceptance would leave the clerk with a receipt that might never resolve.

</details>

### 2. Hands-on task

Rehearse a ten-minute worker outage. Allow eight minutes.

1. Draw the asynchronous path. Mark which steps still run while the review worker is stopped.
2. For a claim arriving one minute into the outage, write what the clerk sees immediately and how long that claim will have waited when service resumes.
3. Add one alert, name the operator’s response and describe what to compare after recovery.

<details>
<summary>Review your design</summary>

Track the oldest pending claim. On alert, restore worker processing and compare pending and completed counts. Show “Received, awaiting review.” If a record says approved during the outage, inspect whether acceptance and completion share one state.

The clerk’s claim waits nine minutes before the worker resumes. Actual completion can take longer if earlier claims must be served first.

</details>

## Quiz

1. If review takes 350 ms and other steps cost 150 ms, which statement holds?
   - A. The total exceeds 500 ms
   - B. The total meets the 500 ms limit exactly
   - C. The total is 350 ms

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

1. **B** — The synchronous path adds all three sequential durations.
2. **A** — Committing the claim alone could leave it with no scheduled work.
3. **A** — The age of outstanding work tracks the delay behind a healthy intake service.

</details>

## Interview

In two minutes, score one point each for explaining the promise, failure boundary, durable handoff and independent completion target.

**Handoff.** Finance must agree on a review deadline before the store prints these receipts.

## Sources

- [Azure API guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) describe accepted requests and status monitors for long operations.
- [RabbitMQ queue guidance](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/queues.md) explains durability and redelivery when choosing a separate broker.

---

[← Requirements and capacity estimates](../SYS-01/README.md) · [Systems design](../../topics/SYS.md) · [DNS, TCP, TLS and load balancing →](../SYS-03/README.md)
