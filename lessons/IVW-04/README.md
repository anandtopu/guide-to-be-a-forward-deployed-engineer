# IVW-04 · System design at a whiteboard

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 4 of 8

**40 minutes** · Advanced · Builds on [SYS-02](../SYS-02/README.md), [SEC-03](../SEC-03/README.md), [OPS-05](../OPS-05/README.md)

**Goal.** Connect a capacity estimate to a drawing that shows exactly when a customer can trust a receipt.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know tenant access, capacity estimates and tracing. Use Python 3.10+ offline.

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

An **acknowledgment** is a promise. If you tell a customer “saved” while their ticket exists only in one worker’s memory, a restart can break that promise. Draw where a ticket must survive before you send the receipt. Work out processing speed separately.

## Scenario

A help desk serves 6,000 customer accounts in two regions. At peak, each account creates four tickets per minute. The sponsor requires no cross-account reads and no silent loss of acknowledged tickets. Take 40 minutes to draw and defend the design.

### How it works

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

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-04`.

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

</details>

## Practice

### 1. Calculate recovery headroom

Both worker pools are available again. Each can process 300 tickets per second and 400 new tickets arrive per second. How long to clear 21,000 waiting tickets?

<details>
<summary>Check your answer</summary>

600 slots per second minus 400 new arrivals leaves 200 for old work. Divide 21,000 by 200 to get 105 seconds, assuming constant rates.

</details>

### 2. Redraw the receipt boundary

**Minutes 33–38.** Now the outage includes a required storage replica. Mark the acknowledgment boundary. Explain whether the original backlog calculation still applies.

<details>
<summary>Check your work</summary>

Without the required durability confirmation, pause acknowledgments and tell clients to retry using stable keys. Fence the old writer before promotion. Validate replica state and reestablish the agreed redundancy. The 21,000 estimate assumes uninterrupted intake. Count client retries separately when admission stops.

</details>

## Quiz

1. 6,000 accounts each send four tickets per minute. What is the average rate during that peak minute?
   - A. 24,000 per second
   - B. 1,500 per second
   - C. 400 per second

2. Processing pauses for 30 seconds at 400 arrivals per second. How many tickets accumulate?
   - A. 9,000
   - B. 21,000
   - C. 12,000

3. A required replica is offline. When can intake promise the agreed durability?
   - A. After the required durable writes succeed
   - B. As soon as the request reaches memory
   - C. After a worker reads the ticket

<details>
<summary>Answers and explanations</summary>

1. **C** — Multiply by four and divide by 60 to convert a minute to seconds.
2. **C** — The pause adds 12,000 tickets. A later period of reduced capacity adds more.
3. **A** — Wait or return a retryable failure if the storage policy cannot be met. A processing queue alone cannot establish that promise.

</details>

## Interview

**Minutes 38–40.** The sponsor proposes immediate asynchronous replication. Score one point for each item.

- Name the acknowledged-loss risk.
- Defend tenant isolation on retries.
- Explain the 200-per-second net drain.
- Define an alert on oldest queued age.

## Handoff

The incident lead should publish intake and processing status separately. Test failover and reconcile accepted request IDs before reopening writes.

## Sources

- [OWASP multi-tenant guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) follows verified tenant context across components.
- [PostgreSQL high availability](https://github.com/postgres/postgres/blob/master/doc/src/sgml/high-availability.sgml) describes failover and the data-loss window with asynchronous replication.

---

[← Learning and debugging live](../IVW-03/README.md) · [Interview practice](../../topics/IVW.md) · [Applied AI design →](../IVW-05/README.md)
