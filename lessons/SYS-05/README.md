# SYS-05 · Replication, partitioning and availability

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Python 3.10+** · Builds on [SYS-02](../SYS-02/README.md) and [DAT-03](../DAT-03/README.md).

## Scenario

Three customers share an order database. A promotion doubles Alder’s writes. Overall traffic stays below the published capacity, but Birch sees timeouts. How can both statements be true?

A **shard** stores part of the data. A **replica** stores another copy of one part. Routing multiple customers to the same shard ties their performance together. Replication can help reads and recovery while keeping a single writer per shard.

## Draw the placement

```mermaid
flowchart TD
    A[Alder and Birch] --> X[Writer X]
    B[Cedar] --> Y[Writer Y]
    X -->|Asynchronous copy| R[Replica X]
    Y -->|Asynchronous copy| S[Replica Y]
```

Assume each writer can handle 100 changes per second. Alder sends 50, Birch 30 and Cedar 40. Writer X starts at 80. When Alder doubles, X receives 130 while Y still receives 40. Unused capacity on Y cannot automatically accept writes belonging to X.

## Measure the imbalance

Copy into `placement.py` and run `python3 placement.py`. The routing table stays fixed while traffic changes. The final check simulates reading an older order version from a replica.

Run the example from the guide root with `python3 tools/example.py SYS-05`.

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

## Practice

Take ten minutes. After the existing checks, move Birch to Y with `route["Birch"] = "Y"` and call `load(100)` again. Compute both loads. Then ask what happens if X fails before version 8 reaches its replica.

<details>
<summary>Check the proposal</summary>

X receives 100 and Y receives 70. X has no spare capacity. If 100 concerns you, plan additional headroom. Changing a routing map alone would strand rows in production. Copy, reconcile and coordinate cutover first. Promoting version 7 can lose a previously acknowledged change. Prevent competing writers and reconcile recent orders before reopening writes.

</details>

## Interview

In two minutes, score one point each for locating the overloaded shard, explaining read lag, describing failover risk and proposing a verification step.

**Handoff.** Ask operations to chart writes and replication lag per shard during the promotion. Route order confirmations to an up-to-date source.

## Sources

- [System Design Primer on sharding](https://github.com/donnemartin/system-design-primer/blob/master/README.md#sharding) describes placement across databases.
- [PostgreSQL high availability](https://github.com/postgres/postgres/blob/master/doc/src/sgml/high-availability.sgml) explains standby reads and asynchronous replication trade-offs.
