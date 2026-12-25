# SYS-06 · Backpressure and graceful degradation

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 25 minutes · Python 3.10+** · Builds on [SYS-02](../SYS-02/README.md) and [INT-04](../INT-04/README.md).

## Scenario

A warehouse queues shipping labels and optional inventory summaries. During each shift change, workers fall behind. Adding retries immediately makes the delay worse. Determine when the queue will recover and decide which requests to slow first.

**Backpressure** means signaling producers to send less work when consumers cannot keep up. **Load shedding** means intentionally refusing or deferring some new work to protect the rest. Preserve work the system has already accepted.

## Account for every job

```mermaid
flowchart TD
    A[Arrivals] --> B{Room for this priority?}
    B -->|Yes| C[Durable queue]
    B -->|No| D[Ask producer to retry later]
    C --> E[Workers complete 40 per second]
```

First measure the queue without limits. Start empty. Assume constant rates, interchangeable jobs and no failures. Every second, add arrivals and subtract completed jobs. Never let the result drop below zero.

1. For 60 seconds, 50 jobs arrive each second and 40 leave. Ten accumulate each second, leaving 600 waiting.
2. Arrivals fall to 30 per second. Only ten worker slots per second are available to clear the backlog.
3. Divide 600 by ten. Recovery takes another 60 seconds. Dividing by 40 incorrectly assumes all producers stopped.

Save as `backlog.py` and run `python3 backlog.py`. The simulation advances by whole seconds.

Run the example from the guide root with `python3 tools/example.py SYS-06`.

<!-- run-example -->
```python
def run(waiting, arrivals, seconds):
    for _ in range(seconds):
        waiting = max(0, waiting + arrivals - 40)
    return waiting

peak = run(0, 50, 60)
assert peak == 600
assert run(peak, 40, 60) == 600
assert run(0, 10, 60) == 0
print("peak", peak)
print("left after 59s", run(peak, 30, 59))
print("left after 60s", run(peak, 30, 60))
```
```text
peak 600
left after 59s 10
left after 60s 0
```

## Practice

Spend seven minutes designing a limit. During the burst, 35 arrivals per second are labels. Keep the queue from growing and compute how many summaries need deferral.

<details>
<summary>Check the policy</summary>

Reserve 35 slots per second for labels. Accept five summaries and defer ten each second, or 600 total. Ask rate-limited clients to delay and stagger retries. Count deferred requests separately. An empty queue can hide an expanding backlog at clients.

</details>

## Interview

In two minutes, earn one point each for correct growth, recovery time, protected work and a way to detect starvation.

**Handoff.** Show supervisors the oldest label age and deferred summary count. Agree when to resume summaries.

## Sources

- [RabbitMQ flow control](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/flow-control.md) explains slowing publishers when queues fall behind.
- [MDN on HTTP 429](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/status/429/index.md) illustrates signaling a retry delay to rate-limited clients.
