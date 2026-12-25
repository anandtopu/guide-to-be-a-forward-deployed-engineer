# RET-05 · Index freshness and invalidation

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · RET-04, DAT-07**. Know incremental ingestion and document authorization. Use Python 3.10+ offline.

## Scenario

A weekend fare changes from $9 to $12. A contractor loses access. Later, the page is withdrawn. A help center promises that stale search hits, cached answers and clickable citations disappear within 60 seconds of each change.

## How it works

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

## Worked example

1. At each event, compare the current set of permitted keys with all three copies.
2. Simulate a worker replacing every copy after a known delay. Probe both during and after cleanup. Existing screenshots or downloaded files are outside this contract.

Run the example from the guide root with `python3 tools/example.py RET-05`.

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

## Practice

Take five minutes. Change the deletion delay to 61 seconds. Predict which physical copies and which visible keys remain. Run it and diagnose the failing assertion.

<details>
<summary>Check your work</summary>

All three copies retain the agent key. Intersecting each with an empty current set yields zero visible results. Alert on the missed deadline, retry deletion and recheck every copy. Production verification needs measured timestamps and independent read probes.

</details>

## Interview

**Two minutes.** What if the permissions service is unavailable? Score one point for each item.

- Deny unverified reads.
- Distinguish invisibility from physical cleanup.
- Name the owner and deadline.

## Handoff

Search operations should alert on the oldest pending change. Have support retest existing citation links after each revocation.

## Sources

- [Elasticsearch refresh guide](https://github.com/elastic/elasticsearch/blob/main/docs/reference/elasticsearch/rest-apis/refresh-parameter.md) explains when changes become searchable and the cost of immediate refresh.
- [Redis DEL reference](https://github.com/redis/docs/blob/main/content/commands/del.md) describes explicit key removal and repeated deletion of missing keys.
