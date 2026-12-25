# SYS-05 · Replication, partitioning and availability

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 5 of 8

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-02](../SYS-02/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Locate an overloaded database partition and explain which updates could be missing after switching to a replica.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Partitioning divides records between storage locations. Replication makes additional copies. These solve different problems. One spreads work across locations, while the other gives you another place to read or recover data.

Imagine two service counters divided by surname. When most visitors have names starting with A, the second counter can sit idle. Printing a second copy of the first counter’s register helps recover it if damaged. It does nothing by itself to redistribute visitors.

A **partition key** chooses which group of records a request will reach. Grouping by customer makes it cheap to list one customer's orders. A single very busy customer can then saturate one partition. Distributing by order ID spreads that load but a customer-wide report may need to query multiple partitions and combine the results. Draw the most frequent read and the largest write burst before choosing a key.

## Scenario

Three customers share an order database. A promotion doubles Alder’s writes. Overall traffic stays below the published capacity, but Birch sees timeouts. How can both statements be true?

A **shard** stores part of the data. A **replica** stores another copy of one part. Routing multiple customers to the same shard ties their performance together. A writer handles changes. An asynchronous replica receives copies later, which can help with reads but introduces a delay called replication lag. If a writer fails, switching service to a replacement is called failover.

### Draw the placement

```mermaid
flowchart TD
    A[Alder and Birch] --> X[Writer X]
    B[Cedar] --> Y[Writer Y]
    X -->|Asynchronous copy| R[Replica X]
    Y -->|Asynchronous copy| S[Replica Y]
```

Assume each writer can handle 100 changes per second. Alder sends 50, Birch 30 and Cedar 40. Writer X starts at 80. When Alder doubles, X receives 130 while Y still receives 40. Unused capacity on Y cannot automatically accept writes belonging to X.

## Worked example

At the peak, writer X receives 100 changes per second from Alder and 30 from Birch. Writer Y receives 40 from Cedar. The combined rate is 170 out of 200, yet X receives 30 more changes per second than it can process. Birch shares that wait even though its own traffic stayed steady.

Now follow a single order. The writer has saved version 8 while its replica still holds version 7. A customer reading the replica sees the previous version. The gap of one tells you how many versions behind the copy is. You would need timestamps to measure the delay in seconds.

Copy the example into `placement.py` and run `python3 placement.py`. The routing table stays fixed while traffic changes.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-05`.

<!-- run-example -->
```python
route = {"Alder": "X", "Birch": "X", "Cedar": "Y"}

def load(alder):
    totals = {"X": 0, "Y": 0}
    for name, rate in [("Alder", alder), ("Birch", 30), ("Cedar", 40)]:
        totals[route[name]] += rate
    return totals

assert load(50) == {"X": 80, "Y": 40}
peak = load(100)
assert sum(peak.values()) < 200 and max(peak.values()) > 100
primary, replica = 8, 7
assert replica < primary
print("writes/s", peak["X"], peak["Y"])
print("version gap", primary - replica)
```
```text
writes/s 130 40
version gap 1
```

</details>

## Field case

### A reservation vanishes after the confirmation screen

A travel desk writes seat reservations to a primary database. A nearby replica serves the booking history. A **replication position** identifies how far through the ordered change log a server has progressed. Receiving a change and applying it to the readable state are distinct steps.

| Time | Primary committed through | Replica received through | Replica applied through |
| --- | --- | --- | --- |
| 09:10:00 | 810 | 810 | 810 |
| 09:10:01 | 811, seat 14B | 811 | 810 |
| 09:10:03 | 811 | 811 | 811 |

At 09:10:01 a fresh query on the replica can still report no booking. A customer may click Reserve again. A **read-your-writes** guarantee means that after a successful save the same customer can see that change on their next read.

A simple implementation routes the confirmation lookup to the primary. A more selective one carries a position from the write and reads from a replica only after it has replayed that position on the same history. Set a short wait limit and fall back to the primary if necessary.

**Policy review.** The database now waits for a standby to store each log record durably. Does that alone fix the screen?

<details>
<summary>Separate durability from visibility</summary>

No. Stored log entries can still be waiting for replay. Waiting for application on a designated synchronous standby can make a fresh read there work, at the cost of slower writes. An unrelated asynchronous replica could still lag. Test the actual routing path.

</details>

## Practice

### 1. Quick check

Alder and Birch together send 130 changes per second to a writer that can handle 100. How quickly does unfinished work grow?

<details>
<summary>Check your reasoning</summary>

If the writer accepts every request, unfinished work grows by 30 changes per second. Free capacity at writer Y cannot process those changes under the current routing rules.

</details>

### 2. Hands-on task

Test a new assignment and a failure. Allow ten minutes.

1. After the existing checks in `placement.py`, move Birch to Y with `route["Birch"] = "Y"`. Predict each writer’s rate and print `load(100)`.
2. Subtract each new load from its capacity. Identify which writer has the smallest safety margin.
3. Sketch the sequence when X accepts version 8, its copy holds version 7 and X stops. Describe what a customer could read if the copy becomes the writer.

<details>
<summary>Check the proposal</summary>

X receives 100 and Y receives 70. X has no spare capacity. If 100 concerns you, plan additional headroom. Changing a routing map alone would strand rows in production. Copy, reconcile and coordinate cutover first. Promoting version 7 can lose a previously acknowledged change. Prevent competing writers and reconcile recent orders before reopening writes.

A safe move also needs an ownership handoff. Keep the old routing until copied rows and recent changes reconcile, then ensure only the designated writer accepts new updates.

</details>

## Quiz

1. A dashboard shows 170 writes per second against 200 total capacity. Why might clients queue?
   - A. The total must include all reads
   - B. One writer may exceed its own limit
   - C. The peak rate must equal the average

2. The primary has committed position 42. A standby has stored position 42 but applied only through 41. Which route guarantees the new order is visible now, assuming a fresh transaction and no subsequent writes?
   - A. Read from the primary
   - B. Read from the standby because it stored 42
   - C. Choose either server at random

3. What is risky about promoting a lagging replica?
   - A. Every account automatically moves to it
   - B. Customers can lose sight of acknowledged changes
   - C. The replica will necessarily recover every recent change

<details>
<summary>Answers and explanations</summary>

1. **B** — The placement of writes determines each writer’s load.
2. **A** — Durable storage of the change log and visibility in a query occur at different stages. The primary already exposes the committed change.
3. **B** — An update confirmed by the old writer may never have reached the promoted copy.

</details>

## Interview

In two minutes, score one point each for locating the overloaded shard, explaining read lag, describing failover risk and proposing a verification step.

**Handoff.** Ask operations to chart writes and replication lag per shard during the promotion. Route order confirmations to an up-to-date source.

## Sources

- [System Design Primer on sharding](https://github.com/donnemartin/system-design-primer/blob/master/README.md#sharding) describes placement across databases.
- [PostgreSQL high availability](https://github.com/postgres/postgres/blob/master/doc/src/sgml/high-availability.sgml) explains standby reads and asynchronous replication trade-offs.
- [PostgreSQL synchronous_commit settings](https://github.com/postgres/postgres/blob/master/doc/src/sgml/config.sgml) distinguish durable receipt from remote_apply on configured synchronous standbys.

---

[← Caching and consistency](../SYS-04/README.md) · [Systems design](../../topics/SYS.md) · [Backpressure and graceful degradation →](../SYS-06/README.md)
