# IVW-04 · System design at a whiteboard

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 4 of 9

**40 minutes** · Advanced · Builds on [SYS-02](../SYS-02/README.md), [SEC-03](../SEC-03/README.md), [OPS-05](../OPS-05/README.md)

**Goal.** Connect a capacity estimate to a drawing that shows exactly when a customer can trust a receipt.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know tenant access, capacity estimates and tracing. Use Python 3.10+ offline.

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

An **acknowledgment** is a promise. If you tell a customer “saved” while their ticket exists only in one worker’s memory, a restart can break that promise. Draw where a ticket must survive before you send the receipt. Work out processing speed separately.

On a whiteboard, label each arrow with what can fail and what remains afterward. A request interrupted before storage may need a retry. A reply interrupted after storage may leave the caller uncertain about a completed write. Ask the caller to keep the same request identifier in both cases. Have the service look it up within the verified customer account and return the saved receipt on a matching retry. Then ask which failure the receipt must survive, from a single process restart to loss of an entire region.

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

## Field case

### A receipt arrives before the status page catches up

During the whiteboard exercise the interviewer draws a second database beside the first. “Let customers read status from this copy. Why waste capacity on the writer?”

A replica can hold a durable copy of a change before its query engine makes that change visible. Ask which event the receipt guarantees. For this design both regions must store the change durably before the service replies. Applying the change to the readable copy can happen later.

| Elapsed time | Observed event |
| --- | --- |
| 40 ms | Writer commits ticket 51 for account Pine locally |
| 95 ms | Required remote log confirms durable storage |
| 100 ms | Pine receives its receipt |
| 120 ms | Remote status lookup cannot yet find ticket 51 |
| 300 ms | Remote query engine applies the change |

An immediate “ticket missing” can cause the clerk to submit a second request. For a short period after creation, send authorized status reads to the writer. This costs extra traffic but gives Pine a consistent view. Carry the verified account into every lookup, including fallback reads.

**The writer becomes unreachable at 110 ms.** A client asks again at 120 ms. Draft the response and show what prevents a duplicate.

<details>
<summary>Defend a temporary unknown state</summary>

If the service can verify the receipt and the caller’s rights, show “Accepted. Status is catching up.” Otherwise report temporary unavailability without disclosing a ticket. Preserve the account-scoped request key on retries. Reconcile the replicated log before promoting another writer.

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

2. After 30 seconds with no processing, a pool serves 300 per second for another 90 seconds. Arrivals stay at 400 per second. How many tickets are waiting if the queue started empty?
   - A. 9,000
   - B. 12,000
   - C. 21,000

3. A required replica is offline. When can intake promise the agreed durability?
   - A. After the required durable writes succeed
   - B. After a local commit while the required copy is still pending
   - C. After queuing a replication request without waiting for its result

<details>
<summary>Answers and explanations</summary>

1. **C** — Multiply by four and divide by 60 to convert a minute to seconds.
2. **C** — The pause adds 400 × 30 = 12,000. The remaining 90 seconds add (400 − 300) × 90 = 9,000.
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

- [OWASP multi-tenant guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#tenant-aware-asynchronous-work) follows verified tenant context across components.
- [PostgreSQL high availability](https://github.com/postgres/postgres/blob/master/doc/src/sgml/high-availability.sgml#L49-L75) describes failover and the data-loss window with asynchronous replication.

---

[← Learning and debugging live](../IVW-03/README.md) · [Interview practice](../../topics/IVW.md) · [Applied AI design →](../IVW-05/README.md)
