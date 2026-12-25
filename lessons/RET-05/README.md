# RET-05 · Index freshness and invalidation

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 5 of 7

**35 minutes** · Intermediate · Builds on [RET-04](../RET-04/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Test whether a withdrawn page disappears from every copy on time and whether revoked users lose access immediately.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know incremental ingestion and document authorization. Use Python 3.10+ offline.

## Key idea

**Invalidation** marks a saved result as unusable. Removing every stored copy can take longer. While cleanup runs, the service needs an independent way to reject any read that is no longer allowed.

A library withdraws a book at noon. The catalog might still list it at 12:01. A checkout clerk consulting the current withdrawal list can block a loan even before the listing disappears. Verify both the refusal and the eventual removal.

## Scenario

A weekend fare changes from $9 to $12. A contractor loses access. Later, the page is withdrawn. A help center promises that stale search hits, cached answers and clickable citations disappear within 60 seconds of each change.

### How it works

An index serves search. A cache stores prior replies. A citation resolver maps a link back to the source. Treat each as a copy that can go stale. Check current access on every read even while copies are being cleaned.

```mermaid
flowchart LR
    A[Source change] --> B[Replace or delete index entry]
    A --> C[Evict cached results]
    A --> D[Invalidate citation targets]
    B --> E[Probe as old and current users]
    C --> E
    D --> E
```

Simulate one page with a versioned key per user. A production index often stores one shared copy with access filters. A permission change must still prevent every unauthorized read immediately.

There are two clocks to measure. **Read safety** starts at the instant the authoritative record changes. **Cleanup time** measures how long obsolete entries remain in storage. A stale entry can still occupy disk while the service correctly refuses to display it.

In this exercise the authoritative set lists every currently valid combination of reader, page version and price. A read succeeds only when a stored combination also belongs to that set. If the service cannot verify current permissions, withhold the protected result. A short cache lifetime alone would leave a window of exposure.

## Worked example

Each saved key contains a user, page version and price. Follow one fare through search, the answer cache and the citation service. Each delay is measured from its own event.

| Event | What the reader can see immediately | Keys left in each store after cleanup |
| --- | --- | --- |
| Fare rises from $9 to $12 | The $9 copy fails the version check. | After 30 seconds, both the agent and contractor have a $12 entry for version 2. |
| Contractor loses access | Only the agent can read the $12 fare. | After 45 seconds, only the agent’s entry remains. |
| Page is withdrawn | Neither user can read the fare. | After 60 seconds, all three stores are empty. |

The simulation accepts updates that finish by the 60-second deadline and leaves late copies untouched for inspection. Probe both during and after cleanup. Existing screenshots or downloaded files are outside this contract.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py RET-05`.

<!-- run-example -->
```python
users = {"agent", "contractor"}
old = {(u, "v1", 9) for u in users}
copies = [old.copy() for _ in ("search", "cache", "citation")]

def read(store, user, current):
    return {k for k in store if k[0] == user and k in current}

def apply(event, current, delay):
    if delay > 60:
        return "late"
    for store in copies:
        store.clear()
        store.update(current)
    assert all(s == current for s in copies)
    print(event, delay, "seconds", len(current), "keys")
    return "clean"

changed = {(u, "v2", 12) for u in users}
assert all(not read(s, "agent", changed) for s in copies)
apply("price", changed, 30)
assert all(s.isdisjoint(old) for s in copies)
active = {("agent", "v2", 12)}
assert all(not read(s, "contractor", active) for s in copies)
assert all(read(s, "agent", active) == active for s in copies)
apply("revoke", active, 45)
assert all(len(s) == 1 for s in copies)
apply("delete", set(), 60)
assert all(not s for s in copies)
assert apply("probe", changed, 61) == "late" and not any(copies)
```
```text
price 30 seconds 2 keys
revoke 45 seconds 1 keys
delete 60 seconds 0 keys
```

</details>

## Field case

### A delayed update brings back a deleted fare

A search team confirms that a deleted page disappeared. Fifteen seconds after deletion a support agent sees its title again. Reconstruct this fictional delivery log for one page. The source assigns a larger revision number to every change.

| Seconds since deletion | Delivery | Search state with unconditional writes |
| --- | --- | --- |
| 0 | Delete revision 9 | Absent |
| 12 | Delayed update revision 8 | Visible at $12 |
| 22 | Duplicate delete revision 9 | Absent |

Measuring only at second 60 misses ten seconds of exposure. A search refresh can make the latest write visible faster, including an incorrect one.

Save a **tombstone**, a record that the page was deleted at revision 9. Compare revisions and apply changes in one indivisible operation. Ignore older deliveries and treat the repeated deletion as already applied. Remove the page content while retaining the minimal revision record according to the retention policy. Continue checking current source status when serving a result.

**A longer outage.** The team proposes expiring tombstones after 24 hours to save space. A disconnected importer can replay events from the last 72 hours. Demonstrate the risk.

<details>
<summary>Replay a late event</summary>

At hour 25, revision 8 could arrive after the tombstone expires. Keep revision evidence beyond the replay horizon when permitted, or require a fresh check against the authoritative source before indexing an old delivery. Test the interval between writes as well as the final state.

</details>

## Practice

### 1. Quick check

If a contractor loses permission now and cleanup takes 45 seconds, how long should the contractor still be able to read the page?

<details>
<summary>Check your reasoning</summary>

Zero seconds. The current permission list excludes the contractor immediately. The 45 seconds describe cleanup.

</details>

### 2. Miss the cleanup deadline in five minutes

1. In a scratch copy, change only the deletion delay from 60 to 61 seconds. Predict what remains in search, the cache and the citation store.
2. Before the empty-store assertion, print `copies` and `[read(s, "agent", set()) for s in copies]`. Compare stored and visible data. Expect the original assertion to fail.
3. Retry deletion with `apply("retry", set(), 5)` before the assertion. Run again and write a short alert describing the original breach. Keep the original deadline unchanged.

<details>
<summary>Check your work</summary>

All three copies retain the agent key. Intersecting each with an empty current set yields zero visible results. Alert on the missed deadline, retry deletion and recheck every copy. Production verification needs measured timestamps and independent read probes.
The retry should report zero keys and restore the checks. It cannot undo the missed deadline. Record the first failure even when no stale response was visible.

</details>

## Quiz

1. A new price is authoritative but an old reply is cached. Which read is safe?
   - A. Return the old reply until its timer expires.
   - B. Verify the current version before using the cached reply.
   - C. Read any copy with the right user ID.

2. An index accepts a deletion at second 5. Search still returns the page at second 15. What does the acknowledgement establish?
   - A. The index received the change, but readers may still see an older snapshot.
   - B. The search deadline was missed because ten seconds elapsed.
   - C. The cached answer and every citation have been cleared.

3. Search and cache checks pass after deletion. Which test remains essential?
   - A. Recount only search records.
   - B. Increase the cache size.
   - C. Try opening a previously issued citation.

<details>
<summary>Answers and explanations</summary>

1. **B** — Access alone cannot prove that a price is current.
2. **A** — A write can finish before a search refresh. Check visibility independently in each store against the 60-second deadline.
3. **C** — An independent citation service could still serve a withdrawn page.

</details>

## Interview

**Two minutes.** What if the permissions service is unavailable? Score one point for each item.

- Deny unverified reads.
- Distinguish invisibility from physical cleanup.
- Name the owner and deadline.

## Handoff

Search operations should alert on the oldest pending change. Have support retest existing citation links after each revocation.

## Sources

- [Elasticsearch refresh guide](https://github.com/elastic/elasticsearch/blob/main/docs/reference/elasticsearch/rest-apis/refresh-parameter.md#L10-L28) explains when changes become searchable and the cost of immediate refresh.
- [Redis DEL reference](https://github.com/redis/docs/blob/main/content/commands/del.md) describes explicit key removal and repeated deletion of missing keys.

---

[← Citations, abstention and permissions](../RET-04/README.md) · [Search and retrieval](../../topics/RET.md) · [Natural language to SQL →](../RET-06/README.md)
