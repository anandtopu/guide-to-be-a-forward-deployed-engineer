# SYS-04 · Caching and consistency

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 4 of 6

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-02](../SYS-02/README.md)

**Goal.** Show when a cached answer becomes stale and refresh one customer’s data without disturbing another’s.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A cache is a fast place to keep a copy of information. A copy becomes stale when the original changes. You can set a deadline for rechecking it, or remove the copy when a change happens. Removing a saved entry so it must be fetched again is called invalidation.

A cinema saves a seating map for a minute. If someone books the last seat ten seconds later, the map could still show it for another fifty seconds. Before confirming payment, check the actual booking record.

## Scenario

Two stores both call their service desk ticket 42. Operators refresh the ticket view every few seconds. The database is busy, so the team proposes caching. Can you cut reads without showing another store’s ticket or hiding a reassignment indefinitely?

### Put a deadline on a copy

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

## Worked example

At second 0, an operator opens Alder’s ticket 42. The cache stores Mei as the owner until second 5. At second 1 the database changes Alder’s owner to Jo. Birch’s ticket 42 still belongs to Sam. The two tickets have separate cache entries because their account names differ.

| Time | Read of Alder’s ticket 42 | Why |
| --- | --- | --- |
| Second 2 | A direct read shows Jo. A cached read shows Mei. | The original copy still has three seconds left. |
| Second 5 | The cached read shows Jo. | The deadline has arrived. The cache reads the database again. |

Save as `cache.py` and run `python3 cache.py`. The clock is simulated in seconds.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-04`.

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

</details>

The cached owner can lag for up to five seconds here. That bound assumes a fresh source, immediate reads, no concurrent refills and no stale fallback during failure.

## Practice

### 1. Quick check

A cache entry was saved at second 0 with a five-second lifetime. Should a read at exactly second 5 return the old copy?

<details>
<summary>Check your reasoning</summary>

The example checks `now >= deadline`, so it refreshes the entry at second 5. Reads before that deadline may return stale data.

</details>

### 2. Hands-on task

In eight minutes, add targeted invalidation to `cache.py`.

1. Before the edit, load Birch at second 0 and assert its owner is Sam. This puts both keys in the cache.
2. After saving Jo, remove just Alder’s key. Assert `b in cache` immediately, before reading Birch again.
3. Update the stale-read assertion at second 2 to expect the current owner. Trace the new expiry time and adjust the last print label to match the new timeline.

<details>
<summary>Check the change</summary>

Use `cache.pop(a, None)` after saving Jo. At second 2 the next read returns Jo. Birch remains Sam. If repeated reads delay expiry, check whether every hit accidentally resets the deadline.

The reload at second 2 sets a new deadline at second 7. The previous `at expiry` label for second 5 would now be misleading. Use `before expiry` or move that check to second 7.

</details>

## Quiz

1. What makes a cache key safe for these two stores with ticket 42?
   - A. The verified account and ticket together, with access checked separately
   - B. A ticket number and the operator’s job title
   - C. A longer expiry time

2. A read at second 2 reloads the entry with a five-second lifetime. When does it expire?
   - A. Second 7
   - B. Second 10
   - C. Second 5

3. What could break the five-second bound even when the cache expires on time?
   - A. Checking permissions on every request
   - B. Using an account-specific key
   - C. Reloading from a replica that still has old data

<details>
<summary>Answers and explanations</summary>

1. **A** — The same number identifies different tickets across stores.
2. **A** — The new deadline starts at the reload.
3. **C** — A stale source can refill the cache with an already outdated answer.

</details>

## Interview

In two minutes, score one point each for key choice, authorization, visibility delay and a reason to bypass the cache.

**Handoff.** Show the refresh interval in the view. Require a fresh version check before reassignment.

## Sources

- [Redis EXPIRE](https://github.com/redis/docs/blob/main/content/commands/expire.md) documents key lifetimes and refreshing deadlines.
- [OWASP tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) separates access checks from cache namespacing.

---

[← DNS, TCP, TLS and load balancing](../SYS-03/README.md) · [Systems design](../../topics/SYS.md) · [Replication, partitioning and availability →](../SYS-05/README.md)
