# OPS-05 · Logs, metrics and distributed traces

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 5 of 8

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-02](../SYS-02/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Use a request reference to separate time spent waiting in a queue from time spent doing work.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A request can trigger work in several programs. Put the same reference on related events so you can reconstruct one timeline even when other requests happen at the same time.

A restaurant accepts an order in two minutes. Food preparation starts at minute one and ends at minute ten. Adding two minutes and nine minutes would give eleven, but the customer waited ten. Part of preparation overlapped the acknowledgment.

## Scenario

A support agent waits nearly a second for a newly filed ticket to appear. The API reports success in 40 milliseconds. Both observations can be true. Find the missing time without logging the ticket subject or contact details.

### Combine three signals

A **metric** summarizes measurements across many requests. A **log** records one event. A **trace** links work belonging to a request, including operations that continue after the caller receives a response.

```mermaid
sequenceDiagram
    participant A as API
    participant Q as Queue
    participant W as Worker
    A->>Q: Enqueue at 30 ms with trace reference
    Q-->>A: Accepted by 40 ms
    Q->>W: Deliver at 830 ms
    W->>W: Index complete at 900 ms
```

1. Start with a histogram, a count of observations in each duration range. Use time from submission to visibility and group by service and outcome. Avoid putting a unique trace ID in metric labels. That creates a separate series for each request.
2. For one slow sample, use a trace ID that reveals no customer details to find related log entries in both services. Carry trace context in message metadata and connect the worker operation to the producer.
3. Calculate queue wait from enqueue to delivery. The API’s final ten milliseconds overlap this interval. Adding every duration would overcount it.

## Worked example

Follow only request `r7`. It enters the queue at 30 ms and reaches the worker at 830 ms, a wait of 800 ms. Indexing ends at 900 ms, so the worker spends another 70 ms. The queue accounts for most of the delay. The entry at 31 ms belongs to `r8` and cannot tell us anything about delivery of `r7`.

Save the Python example as `timeline.py` and run `python3 timeline.py`. The clocks share a simulated time origin. In real services, clock skew (differences between machine clocks) can distort elapsed times. Check that clocks are synchronized.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-05`.

<!-- run-example -->
```python
events = [("r7", "enqueue", 30), ("r8", "enqueue", 31),
          ("r7", "deliver", 830), ("r7", "indexed", 900)]

def durations(trace):
    t = {stage: ms for ref, stage, ms in events if ref == trace}
    if not {"enqueue", "deliver", "indexed"} <= t.keys():
        return None
    return t["deliver"] - t["enqueue"], t["indexed"] - t["deliver"]

assert durations("r7") == (800, 70)
assert durations("r8") is None
print("queue and worker ms:", durations("r7"))
```
```text
queue and worker ms: (800, 70)
```

</details>

## Practice

### 1. Quick check

The log for `r8` has an enqueue event and no delivery event. Can you report a zero-millisecond wait?

<details>
<summary>Check your reasoning</summary>

No. The second timestamp is missing. The request could still be waiting, or its delivery event could have been lost. Mark the duration unknown.

</details>

### 2. Hands-on task

Complete a second timeline in eight minutes.

1. In `timeline.py`, keep the check that `durations("r8")` initially returns `None`. Add the new events after that assertion.
2. Append delivery for `r8` at 81 ms and indexing completion at 151 ms. Use the exact event names from `r7` and print the result of `durations("r8")`.
3. Compare wait and processing times across the two requests. Decide which follow-up measurement would help explain the difference.

<details>
<summary>Check the diagnosis</summary>

The second trace waits 50 ms and indexes for 70 ms. Worker duration matches. Inspect queue depth and available workers around each delivery. Missing events previously meant incomplete evidence, never zero latency. Repeated stages from retries would require attempt IDs.

The new tuples are `("r8", "deliver", 81)` and `("r8", "indexed", 151)`. Request r7 waits 750 ms longer in the queue. Check pending work and worker availability before assuming the indexer is slow.

</details>

## Quiz

1. Why can an API’s 40 ms response coexist with 900 ms until visibility?
   - A. Every measurement must use seconds
   - B. The worker can finish long after acknowledgment
   - C. The API duration measures only the worker

2. Which field best connects one request’s queue events to its worker events?
   - A. The customer’s full email address
   - B. The total number of active workers
   - C. A unique request reference carried between the programs

3. What is the risk of using a different trace ID as a label for every metric sample?
   - A. The monitoring system may need a separate series per request
   - B. All measurements get averaged into one series
   - C. Logs and traces become impossible to correlate

<details>
<summary>Answers and explanations</summary>

1. **B** — The initial response and the user-visible result mark different milestones.
2. **C** — A shared reference links events without copying customer details.
3. **A** — Each distinct label combination can create a series and increase storage or memory costs.

</details>

## Interview

In two minutes, earn one point each for user-visible latency, trace correlation, avoiding overlap and a privacy-preserving log design.

**Handoff.** Share queue wait with operations. Verify the next change against time to visibility across many tickets.

## Sources

- [OpenTelemetry traces](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/traces.md) explains span relationships and trace context.
- [OpenTelemetry metrics](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/metrics.md) discusses the cost of high-cardinality attributes.
- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) lists sensitive values to exclude.

---

[← Delivery pipelines and rollback](../OPS-04/README.md) · [Deployment and operations](../../topics/OPS.md) · [Reliability targets and incident response →](../OPS-06/README.md)
