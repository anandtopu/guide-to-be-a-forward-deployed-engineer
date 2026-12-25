# IVW-04 · System design at a whiteboard

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Advanced · 40 minutes · SYS-02, SEC-03, OPS-05**. Know tenant access, capacity estimates and tracing. Use Python 3.10+ offline.

## Scenario

A help desk serves 6,000 customer accounts in two regions. At peak, each account creates four tickets per minute. The sponsor requires no cross-account reads and no silent loss of acknowledged tickets. Take 40 minutes to draw and defend the design.

## How it works

```mermaid
flowchart LR
    A[Verified session] --> B[Regional API]
    B --> C[Replicated ticket and outbox]
    C --> D[Relay]
    D --> E[Fair worker queue]
    E --> F[Account-scoped status]
    C --> G[Durable receipt]
```

A ticket and its pending delivery record commit together. A relay publishes pending work. Consumers deduplicate by tenant and event ID. Return a durable receipt only after the required replica confirms persistence. The receipt confirms intake. Completion is a later status.

## Worked example

1. **Minutes 0–6.** Ask about bursts, queue delay, residency and recovery targets. Assume both regions may hold the data. Mark each account boundary.
2. **Minutes 6–14.** Convert peak arrivals to requests per second. Each worker pool processes 300 per second. Allow per-tenant quotas to protect small accounts.
3. **Minutes 14–25.** Trace one write, retry and read. Verify tenant membership before each action and scope database keys, messages and caches. Follow one trace ID through outbox age and processing latency.
4. **Minutes 25–33.** One worker region fails for two minutes. Assume the separate replicated intake tier stays healthy. Model a 30-second processing pause, then one pool for 90 seconds.

Run the example from the guide root with `python3 tools/example.py IVW-04`.

<!-- run-example -->
```python
rate = 6000 * 4 // 60
capacity = 300

def backlog(waiting, seconds, pools):
    return max(0, waiting + seconds * (rate - pools * capacity))

assert backlog(0, 120, 2) == 0
paused = backlog(0, 30, 0)
pending = backlog(paused, 90, 1)
print("per second", rate, "queued", pending)
assert pending == 21000
assert backlog(pending, 104, 2) > 0
assert backlog(pending, 105, 2) == 0
print("seconds to recover", pending // (2 * capacity - rate))
```
```text
per second 400 queued 21000
seconds to recover 105
```

## Practice

**Minutes 33–38.** Now the outage includes a required storage replica. Mark the acknowledgment boundary. Explain whether the original backlog calculation still applies.

<details>
<summary>Check your work</summary>

Without the required durability confirmation, pause acknowledgments and tell clients to retry using stable keys. Fence the old writer before promotion. Validate replica state and reestablish the agreed redundancy. The 21,000 estimate assumes uninterrupted intake. Count client retries separately when admission stops.

</details>

## Interview

**Two minutes.** **Minutes 38–40.** The sponsor proposes immediate asynchronous replication. Score one point for each item.

- Name the acknowledged-loss risk.
- Defend tenant isolation on retries.
- Explain the 200-per-second net drain.
- Define an alert on oldest queued age.

## Handoff

The incident lead should publish intake and processing status separately. Test failover and reconcile accepted request IDs before reopening writes.

## Sources

- [OWASP multi-tenant guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) follows verified tenant context across components.
- [PostgreSQL high availability](https://github.com/postgres/postgres/blob/master/doc/src/sgml/high-availability.sgml) describes failover and the data-loss window with asynchronous replication.
