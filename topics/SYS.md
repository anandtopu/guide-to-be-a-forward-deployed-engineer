# Systems design

[All topics](../README.md#learn-by-topic) / 6 lessons · [Study plans](../PLAN.md)

A service works at one branch. What changes when hundreds of branches start sending records together? Estimate demand and follow one request through a failure.

**Useful before the first lesson** · [Turn a vague request into a pilot](../lessons/DSC-01/README.md)

## Lessons

### 1. [Requirements and capacity estimates](../lessons/SYS-01/README.md)

Estimate peak request rate and storage from a workload, then identify which promises need a load test.

SYS-01 · 20 min · [Worked example](../lessons/SYS-01/README.md#worked-example) · [Practice](../lessons/SYS-01/README.md#practice) · [Quiz](../lessons/SYS-01/README.md#quiz)

[Field case · How many scanners can one depot bring online?](../lessons/SYS-01/README.md#field-case)

### 2. [Service boundaries and storage choices](../lessons/SYS-02/README.md)

Choose when to acknowledge a request and show how the customer can check what happened next.

SYS-02 · 30 min · [Worked example](../lessons/SYS-02/README.md#worked-example) · [Practice](../lessons/SYS-02/README.md#practice) · [Quiz](../lessons/SYS-02/README.md#quiz)

[Field case · A refund exists in the database but never reached finance](../lessons/SYS-02/README.md#field-case)

### 3. [DNS, TCP, TLS and load balancing](../lessons/SYS-03/README.md)

Read a failed web request one stage at a time and choose a next check supported by the evidence.

SYS-03 · 25 min · [Worked example](../lessons/SYS-03/README.md#worked-example) · [Practice](../lessons/SYS-03/README.md#practice) · [Quiz](../lessons/SYS-03/README.md#quiz)

[Field case · Read a slow request without double-counting the handshake](../lessons/SYS-03/README.md#field-case)

### 4. [Caching and consistency](../lessons/SYS-04/README.md)

Show when a cached answer becomes stale and refresh one customer’s data without disturbing another’s.

SYS-04 · 30 min · [Worked example](../lessons/SYS-04/README.md#worked-example) · [Practice](../lessons/SYS-04/README.md#practice) · [Quiz](../lessons/SYS-04/README.md#quiz)

[Field case · How a late reader puts an old price back](../lessons/SYS-04/README.md#field-case)

### 5. [Replication, partitioning and availability](../lessons/SYS-05/README.md)

Locate an overloaded database partition and explain which updates could be missing after switching to a replica.

SYS-05 · 30 min · [Worked example](../lessons/SYS-05/README.md#worked-example) · [Practice](../lessons/SYS-05/README.md#practice) · [Quiz](../lessons/SYS-05/README.md#quiz)

[Field case · A reservation vanishes after the confirmation screen](../lessons/SYS-05/README.md#field-case)

### 6. [Backpressure and graceful degradation](../lessons/SYS-06/README.md)

Predict how long a queue takes to clear and protect urgent work when arrivals exceed capacity.

SYS-06 · 25 min · [Worked example](../lessons/SYS-06/README.md#worked-example) · [Practice](../lessons/SYS-06/README.md#practice) · [Quiz](../lessons/SYS-06/README.md#quiz)

[Field case · A queue can drain and still miss a deadline](../lessons/SYS-06/README.md#field-case)

## Try it without notes

Sketch a queue accepting 120 records per second. A slowdown cuts processing to 90 per second for one minute. How much space would you reserve for the extra work?

<details>
<summary>What a good answer covers</summary>

At least 1,800 records accumulate before allowing for bursts. Identify where they wait, what a client sees and what capacity will clear the queue.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
