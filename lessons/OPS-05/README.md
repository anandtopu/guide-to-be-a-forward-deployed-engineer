# OPS-05 · Logs, metrics and distributed traces

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Python 3.10+** · Builds on [SYS-02](../SYS-02/README.md) and [SEC-01](../SEC-01/README.md).

## Scenario

A support agent waits nearly a second for a newly filed ticket to appear. The API reports success in 40 milliseconds. Both observations can be true. Find the missing time without logging the ticket subject or contact details.

## Combine three signals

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

1. Start with a histogram of time from submission to visibility, grouped by service and outcome. Avoid putting a unique trace ID in metric labels. That creates a separate series for each request.
2. For one slow sample, use an opaque trace ID to find structured logs from both services. Carry trace context in message metadata and connect the worker operation to the producer.
3. Calculate queue wait from enqueue to delivery. The API’s final ten milliseconds overlap this interval. Adding every duration would overcount it.

## Reconstruct a trace

Save as `timeline.py` and run `python3 timeline.py`. The clocks share a simulated time origin. Real services need synchronized clocks and checks for skew.

Run the example from the guide root with `python3 tools/example.py OPS-05`.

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

## Practice

Spend eight minutes investigating `r8`. After the missing-data assertion, add delivery at 81 and completion at 151. Compare the traces and propose a follow-up measurement.

<details>
<summary>Check the diagnosis</summary>

The second trace waits 50 ms and indexes for 70 ms. Worker duration matches. Inspect queue depth and available workers around each delivery. Missing events previously meant incomplete evidence, never zero latency. Repeated stages from retries would require attempt IDs.

</details>

## Interview

In two minutes, earn one point each for user-visible latency, trace correlation, avoiding overlap and a privacy-preserving log design.

**Handoff.** Share queue wait with operations. Verify the next change against time to visibility across many tickets.

## Sources

- [OpenTelemetry traces](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/traces.md) explains span relationships and trace context.
- [OpenTelemetry metrics](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/metrics.md) discusses the cost of high-cardinality attributes.
- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) lists sensitive values to exclude.
