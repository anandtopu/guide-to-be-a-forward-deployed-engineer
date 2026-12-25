# SYS-06 · Backpressure and graceful degradation

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 6 of 8

**25 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-02](../SYS-02/README.md), [INT-04](../INT-04/README.md)

**Goal.** Predict how long a queue takes to clear and protect urgent work when arrivals exceed capacity.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A queue stores work that has arrived but has yet to finish. The amount waiting is the backlog. Every new arrival uses some of the capacity you hoped to spend clearing it.

A kitchen can finish six lunches per minute. With ten lunches already waiting and four new orders each minute, only two slots remain for old orders. It takes five minutes to clear the backlog even though the kitchen is working at full speed.

Two clocks matter. **Queue wait** is the delay for one item before processing starts. **Drain time** is how long until the whole backlog disappears. In the kitchen above, with newcomers joining at the back, all ten original lunches can finish in under two minutes at a steady six per minute. Five minutes is the time until no backlog remains, including new arrivals. Decide which clock the customer's deadline refers to.

## Scenario

A warehouse queues shipping labels and optional inventory summaries. During each shift change, workers fall behind. Adding retries immediately makes the delay worse. Determine when the queue will recover and decide which requests to slow first.

**Backpressure** means signaling producers to send less work when consumers cannot keep up. **Load shedding** means intentionally refusing or deferring some new work to protect the rest. Preserve work the system has already accepted.

### Account for every job

```mermaid
flowchart TD
    A[Arrivals] --> B{Room for this priority?}
    B -->|Yes| C[Durable queue]
    B -->|No| D[Ask producer to retry later]
    C --> E[Workers complete 40 per second]
```

## Worked example

First measure the queue without limits. Start empty. Assume constant rates, interchangeable jobs and no failures. Every second, add arrivals and subtract completed jobs. Never let the result drop below zero.

1. For 60 seconds, 50 jobs arrive each second and 40 leave. Ten accumulate each second, leaving 600 waiting.
2. Arrivals fall to 30 per second. Only ten worker slots per second are available to clear the backlog.
3. Divide 600 by ten. Recovery takes another 60 seconds. Dividing by 40 incorrectly assumes all producers stopped.

Save as `backlog.py` and run `python3 backlog.py`. The simulation advances by whole seconds.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-06`.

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

</details>

## Field case

### A queue can drain and still miss a deadline

A parcel hub has 600 routine address checks waiting when 30 express labels arrive together. The carrier closes its manifest in **20 seconds**. Workers complete 15 jobs per second in total. All jobs take equal effort and workers are ready. Nothing else arrives during this test.

A single first-in, first-out queue seems fair. It takes 40 seconds to get through the routine checks and another 2 seconds to finish the labels. A graph showing a falling backlog would look healthy while every express parcel misses the truck.

Reserve capacity for express work. Two completions per second clear 30 labels in 15 seconds. The remaining 13 per second complete 195 routine checks in that time. Let routine jobs use spare express capacity once those labels clear. This gives routine traffic a guaranteed share even when express traffic is sustained.

**Run a tougher shift.** At the start of the next test, 90 express labels have the same deadline. The warehouse requires at least 10 routine completions per second. How would you divide capacity? What if there are 110 labels?

<details>
<summary>Check the two promises together</summary>

Allocate five per second to express and ten to routine. The 90 labels finish in 18 seconds. At most 100 can finish in 20 seconds with this allocation. For 110, negotiate more capacity or a changed promise before accepting all the work. Retries add demand. Variable job times also require safety margin.

</details>

## Practice

### 1. Quick check

If a queue starts with 600 jobs and both arrivals and completions hold steady at 40 per second, how many jobs remain after one minute?

<details>
<summary>Check your reasoning</summary>

There are still 600 waiting. Workers are finishing jobs, but each finished job is replaced by an arrival. Clearing the backlog requires some spare capacity.

</details>

### 2. Hands-on task

Spend seven minutes setting limits on incoming jobs. Use the one-minute burst from the example.

1. Of the 50 jobs arriving each second, 35 are labels. Reserve space for every label and calculate how many summaries can enter without growing the queue.
2. Compute total deferred summaries over the burst. In `backlog.py`, use `run(0, accepted_per_second, 60)` to verify the limit you chose.
3. Once fresh arrivals fall to 30 per second, choose a retry rate that clears deferred work without rebuilding the queue. Explain how you would notice summaries waiting indefinitely.

<details>
<summary>Check the policy</summary>

Reserve 35 slots per second for labels. Accept five summaries and defer ten each second, or 600 total. Ask rate-limited clients to delay and stagger retries. Count deferred requests separately. An empty queue can hide an expanding backlog at clients.

For example, retry five deferred summaries per second alongside 30 new arrivals. The combined rate of 35 leaves five spare slots and clears 600 deferred summaries in 120 seconds. Track how long the oldest deferred summary has waited.

</details>

## Quiz

1. A worker group finishes 25 jobs per second. New jobs arrive at 15 per second. How long until a backlog of 300 disappears at these steady rates?
   - A. 12 seconds
   - B. 20 seconds
   - C. 30 seconds

2. A rate-limited client retries immediately on every refusal. What is the likely effect?
   - A. More worker capacity per second
   - B. Lower peak arrival rate
   - C. Higher attempted load during the busy period

3. Which observation helps detect deferred summaries being neglected?
   - A. The age of the oldest deferred summary
   - B. The number of label workers
   - C. The number of active API servers

<details>
<summary>Answers and explanations</summary>

1. **C** — Only 25 − 15 = 10 completions per second reduce the total backlog. Dividing 300 by 25 ignores the new arrivals.
2. **C** — Immediate retries add requests while the original bottleneck remains.
3. **A** — Age reveals prolonged delay even when the server queue looks empty.

</details>

## Interview

In two minutes, earn one point each for correct growth, recovery time, protected work and a way to detect starvation.

**Handoff.** Show supervisors the oldest label age and deferred summary count. Agree when to resume summaries.

## Sources

- [RabbitMQ flow control](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/flow-control.md) explains slowing publishers when queues fall behind.
- [MDN on HTTP 429](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/status/429/index.md) illustrates signaling a retry delay to rate-limited clients.
- [Kubernetes priority levels and queuing](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/cluster-administration/flow-control.md#priority-levels) illustrates workload isolation and lending spare capacity. The parcel rates are teaching assumptions.

---

[← Replication, partitioning and availability](../SYS-05/README.md) · [Systems design](../../topics/SYS.md) · [Tenancy models and noisy neighbors →](../SYS-07/README.md)
