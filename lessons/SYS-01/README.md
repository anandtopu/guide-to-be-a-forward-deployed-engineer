# SYS-01 · Requirements and capacity estimates

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Beginner · 20 minutes · Calculator or Python 3.10+** · Builds on [DSC-01](../DSC-01/README.md).

## Scenario

A retailer plans to send 86,400 inventory events every day. Its manager wants a storage quote and a guarantee that the service will survive opening time. Before naming a machine, ask for the size of an event, the busiest interval, the retention period and whether several events travel in one request.

## Size two different things

Assume one event per request, a peak twenty times the daily average and a fixed payload of 2 KB. Use decimal units here, so 1 KB is 1,000 bytes. The fictional contract keeps events for 30 days.

```mermaid
flowchart TD
    A[Events per day] --> B[Divide by seconds per day]
    B --> C[Multiply by peak factor]
    A --> D[Multiply by bytes and days retained]
    D --> E[Payload storage]
```

The upper calculation estimates the rate the service must handle. The lower one counts bytes kept over time. A brief rush changes peak demand without necessarily changing the day’s total.

1. Multiply 24 by 60 by 60. That gives 86,400 seconds per day.
2. Divide the daily count by that number. At one request per second on average, the peak is twenty.
3. Multiply 86,400 by 2,000 by 30. Expect 5,184,000,000 bytes before indexes, replicas and backups.

Check by hand or save as `size.py` and run `python3 size.py`.

Run the example from the guide root with `python3 tools/example.py SYS-01`.

<!-- run-example -->
```python
def estimate(daily, days):
    peak = daily / 86400 * 20
    return peak, daily * 2000 * days

assert estimate(86400, 30) == (20, 5184000000)
assert estimate(0, 30) == (0, 0)
assert estimate(86400, 0) == (20, 0)
rate, size = estimate(86400, 30)
print(f"{rate:g} requests/s, {size / 1e9:.3f} GB")
```
```text
20 requests/s, 5.184 GB
```

## Practice

Take five minutes. The client batches exactly five events per request and wants two total copies of the payload. Keep the same event pattern. Write down peak requests, peak events and physical payload storage.

<details>
<summary>Check the units</summary>

Expect four requests per second at twenty events per second, assuming evenly filled batches. Both copies need 10.368 GB. If your estimate multiplies storage by twenty, check whether the peak lasts all day.

</details>

## Interview

In 90 seconds, answer “Will one server handle this?” Give one point each for units, peak duration, storage overhead and a proposed load test measuring tail latency.

**Handoff.** Ask the customer to share the busiest minute’s count and payload distribution before operations commits capacity.

## Sources

- [System Design Primer](https://github.com/donnemartin/system-design-primer/blob/master/README.md) frames request rates and rough estimates in design interviews.
- [Digital Services Playbook, Play 9](https://github.com/usds/playbook/blob/gh-pages/_plays/09.md) asks how hosting adapts to demand spikes.
