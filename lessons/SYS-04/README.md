# SYS-04 · Caching and consistency

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Python 3.10+** · Builds on [SYS-02](../SYS-02/README.md).

## Scenario

Two stores both call their service desk ticket 42. Operators refresh the ticket view every few seconds. The database is busy, so the team proposes caching. Can you cut reads without showing another store’s ticket or hiding a reassignment indefinitely?

## Put a deadline on a copy

A **read-through cache** handles lookup for its caller. A miss triggers a read from the authoritative store and fills the cache. A hit returns the saved copy until its time to live (TTL) expires.

```mermaid
flowchart TD
    A[Authorize account and ticket] --> B{Fresh entry for both keys?}
    B -->|Yes| C[Return cached owner]
    B -->|No| D[Read current owner]
    D --> E[Cache with deadline]
    E --> C
```

Assume each operator may see all owners in their own store. The service checks access before every lookup. Account identity comes from the verified session. Use direct reads when a decision requires the latest owner.

## Trace one edit

Save as `cache.py` and run `python3 cache.py`. The clock is simulated in seconds. Predict what the operator sees at seconds 2 and 5 after an edit at second 1.

Run the example from the guide root with `python3 tools/example.py SYS-04`.

<!-- run-example -->
```python
a, b = ("alder", 42), ("birch", 42)
store = {a: "Mei", b: "Sam"}
cache = {}

def read(key, now):
    if key not in cache or now >= cache[key][1]:
        cache[key] = (store[key], now + 5)
    return cache[key][0]

assert read(a, 0) == "Mei"
store[a] = "Jo"
assert read(b, 1) == "Sam"
assert read(a, 2) != store[a]
print("direct", store[a], "cached", read(a, 2))
print("at expiry", read(a, 5))
assert read(a, 5) == "Jo"
```
```text
direct Jo cached Mei
at expiry Jo
```

The cached owner can lag for up to five seconds here. That bound assumes a fresh source, immediate reads, no concurrent refills and no stale fallback during failure.

## Practice

Spend eight minutes adding invalidation after the edit. Remove only Alder’s key. Update the stale assertion and prove Birch’s entry survives by loading Birch before the edit and asserting `b in cache` after removal, before any reread.

<details>
<summary>Check the change</summary>

Use `cache.pop(a, None)` after saving Jo. At second 2 the next read returns Jo. Birch remains Sam. If repeated reads delay expiry, check whether every hit accidentally resets the deadline.

</details>

## Interview

In two minutes, score one point each for key choice, authorization, visibility delay and a reason to bypass the cache.

**Handoff.** Show the refresh interval in the view. Require a fresh version check before reassignment.

## Sources

- [Redis EXPIRE](https://github.com/redis/docs/blob/main/content/commands/expire.md) documents key lifetimes and refreshing deadlines.
- [OWASP tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) separates access checks from cache namespacing.
