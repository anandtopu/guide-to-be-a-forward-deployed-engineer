# SYS-01 · Requirements and capacity estimates

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 1 of 6

**20 minutes** · Beginner · Calculator or Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Estimate peak request rate and storage from a workload, then identify which promises need a load test.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Processing capacity depends on how quickly work arrives. Storage depends on how much data accumulates and how long it stays. Always put units beside your estimates.

A school collects 600 forms in ten minutes. That averages one form per second. If 120 arrive in the last ten seconds, that burst averages twelve per second. The school still stores 600 forms. To check speed during the rush, measure even the slower responses, often called tail latency.

A useful estimate has a numerator, a time window and a unit of work. One request carrying 100 events costs one connection but may still produce 100 database writes. Quote both rates. To describe slow requests, sort the observed durations. Under the nearest-rank convention, the 95th percentile of 100 requests is the 95th duration in that order. The average can look good even when those last few requests cause people to retry.

## Scenario

A retailer plans to send 86,400 inventory events every day. Its manager wants a storage quote and a guarantee that the service will survive opening time. Before naming a machine, ask for the size of an event, the busiest interval, the retention period and whether several events travel in one request.

### Size two different things

Assume one event per request, a peak twenty times the daily average and a fixed payload (the data carried by each event) of 2 KB. Use decimal units here, so 1 KB is 1,000 bytes. The fictional contract keeps events for 30 days.

```mermaid
flowchart TD
    A[Events per day] --> B[Divide by seconds per day]
    B --> C[Multiply by peak factor]
    A --> D[Multiply by bytes and days retained]
    D --> E[Payload storage]
```

The upper calculation estimates the rate the service must handle. The lower one counts bytes kept over time. A brief rush changes peak demand without necessarily changing the day’s total.

## Worked example

1. Multiply 24 by 60 by 60. That gives 86,400 seconds per day.
2. Divide the daily count by that number. At one request per second on average, the peak is twenty.
3. Multiply 86,400 by 2,000 by 30. Expect 5,184,000,000 bytes before indexes, replicas and backups.

Check by hand or save as `size.py` and run `python3 size.py`.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-01`.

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

</details>

## Field case

### How many scanners can one depot bring online?

A distribution company is opening 40 depots. Each has 30 handheld scanners that upload once every 10 seconds. A request occupies one connection to the inventory service for an average of 250 ms. The shared connection pool has 50 slots.

**First estimate the work in progress.** If uploads are evenly spread, 1,200 scanners produce 120 requests per second. In a steady system, average work in progress equals throughput multiplied by average time in the system. Here a connection stays occupied for 0.25 seconds, so the expected number busy is `120 × 0.25 = 30`. That average appears comfortable.

**Now observe a restart.** All scanners were set up with the same clock. They send within one second. Even if every call takes exactly 250 ms, the pool can finish only `50 × 4 = 200` requests in that second. At least 1,000 are unfinished. Averages conceal a queue long enough for clients to time out.

Spread uploads across the interval with a stable per-device offset. Replay both schedules in a test and record connection wait separately from processing time.

**Make the release decision.** The vendor now takes 500 ms on average. Is staggering enough?

<details>
<summary>Check the capacity limit</summary>

At 120 requests per second, the steady workload needs 60 busy connections on average. With 50 slots, throughput at that service time is about 100 per second. The queue grows even with perfect spacing. Agree on a lower upload rate or more upstream capacity and retest before adding depots.

</details>

## Practice

### 1. Quick check

If retention doubles from 30 to 60 days, does the service need twice as many requests per second?

<details>
<summary>Check your reasoning</summary>

The arrival pattern stays fixed. Retained bytes double once the full 60 days have accumulated. Longer retention could affect later read performance, which needs separate measurement.

</details>

### 2. Hands-on task

Size a batched delivery in five minutes.

1. Keep the same event pattern. Group exactly five events per request. Write the peak in both events per second and requests per second.
2. Keep 30 days of data with two total copies. Calculate physical payload storage before overhead. In `size.py` you can divide `rate` by five and multiply `size` by two to check your result.
3. Write one sentence explaining why a smaller request count need not reduce the bytes stored.

<details>
<summary>Check the units</summary>

Expect four requests per second at twenty events per second, assuming evenly filled batches. The two copies together require 10.368 GB. If your estimate multiplies storage by twenty, check whether the peak lasts all day.

</details>

## Quiz

1. A batch of 100 scanners each sends one update every 5 seconds. If sends are evenly spaced and each occupies a connection for 0.2 seconds, how many connections are busy on average?
   - A. 4
   - B. 20
   - C. 100

2. What do you need to convert peak event rate into peak request rate?
   - A. How events are batched during the peak
   - B. How many replicas store each event
   - C. How long backups are kept

3. Which check best supports a response-time promise at opening time?
   - A. Check the average rate on a quiet day
   - B. Divide daily storage by network speed
   - C. Replay realistic bursts and measure slow responses and errors

<details>
<summary>Answers and explanations</summary>

1. **A** — The rate is 100 / 5 = 20 updates per second. Multiplying by 0.2 seconds gives four busy connections on average. A synchronized burst could require more.
2. **A** — One request may carry several events, and the batch size may change during a rush.
3. **C** — A timed replay tests behavior when requests compete for service.

</details>

## Interview

In 90 seconds, answer “Will one server handle this?” Give one point each for units, peak duration, storage overhead and a proposed load test measuring tail latency.

**Handoff.** Ask the customer to share the busiest minute’s count and payload distribution before operations commits capacity.

## Sources

- [System Design Primer](https://github.com/donnemartin/system-design-primer/blob/master/README.md) frames request rates and rough estimates in design interviews.
- [Digital Services Playbook, Play 9](https://github.com/usds/playbook/blob/gh-pages/_plays/09.md) asks how hosting adapts to demand spikes.
- [Kubernetes API Priority and Fairness](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/cluster-administration/flow-control.md#seats-occupied-by-a-request) illustrates how a real API accounts for occupied capacity. The scanner model assumes one slot per request.

---

[Systems design](../../topics/SYS.md) · [Service boundaries and storage choices →](../SYS-02/README.md)
