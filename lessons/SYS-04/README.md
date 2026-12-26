# SYS-04 · Caching and consistency

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 4 of 8

**45 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-02](../SYS-02/README.md)

**Goal.** Show when a cached answer becomes stale and refresh one customer’s data without disturbing another’s.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Point to the store that holds the authoritative record in a design, and say what a transaction commit is. [SYS-02](../SYS-02/README.md#how-it-works) teaches this.
- Explain why two accounts can each have a ticket 42, and what identifies one of them. [DAT-01](../DAT-01/README.md#key-idea) teaches this.
- Read a short Python program that uses a dictionary and a function. [ENG-02](../ENG-02/README.md) covers the Python you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Cache.** A fast place to keep a copy of an answer, so the next person who asks does not have to wait for the original. New in this lesson.
- **Source of truth.** The one store whose value counts as correct when copies disagree. This guide also calls it the authoritative store. Taught in [SYS-02](../SYS-02/README.md).
- **Hit and miss.** A hit is a read that the cache answers from its copy. A miss is a read that finds no usable copy and has to go to the source. New in this lesson.
- **Stale.** Out of date. A copy is stale when the original has changed and the copy has not. New in this lesson.
- **Time to live.** How long a copy may be used before it must be fetched again. It is usually written TTL. New in this lesson.
- **Invalidation.** Removing a copy from the cache so that the next read fetches a fresh one. New in this lesson.
- **Cache key.** The label a copy is stored under and looked up by. Two reads share a copy only when their keys are equal. New in this lesson.
- **Cache-aside.** An arrangement where the application looks in the cache first, reads the source on a miss and stores the copy itself. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. In SYS-02, which store held the authoritative claim, and what was a cache allowed to do?</summary>

The database held the authoritative claim. A cache was allowed to make status lookups faster while the database stayed authoritative. This lesson is about that second sentence. If it felt unfamiliar, reread the [key idea in SYS-02](../SYS-02/README.md#key-idea).

</details>

<details>
<summary>2. A parking ticket is printed at 10:00:20 and is valid for 60 seconds. At what time does it stop being valid?</summary>

At 10:01:20. The clock starts when the ticket is printed, so you add the 60 seconds to 10:00:20. It does not matter when the driver arrived or when the price last changed. A cached copy’s deadline works the same way.

</details>

**Pick your path.** New to caching: read in order. Know what a TTL and a cache key are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A cache is a fast place to keep a copy of information. A copy becomes stale when the original changes. You can set a deadline for rechecking it, or remove the copy when a change happens. Removing a saved entry so it must be fetched again is called invalidation.

A cinema saves a seating map for a minute. If someone books the last seat ten seconds later, the map could still show it for another fifty seconds. Before confirming payment, check the actual booking record.

The cinema example holds the whole subject. The saved map makes the page fast. It can be wrong for a while. The fix for the page is to accept a bounded delay, and the fix for the payment is to skip the copy and read the real record. The two tools for keeping a copy honest work differently.

| | A deadline on the copy | Removing the copy on a change |
| --- | --- | --- |
| Usual name | Time to live, or TTL | Invalidation |
| What it needs to know | Nothing about changes. Only the time | Every place where the original can change |
| How stale a copy can get | Up to the length of the deadline | In the best case, hardly at all |
| How it fails | The copy is wrong until the deadline | One missed change leaves a copy wrong with no limit |
| Common practice | Use it always, as the safety net | Add it where the deadline alone is too slow |

Start by writing a **freshness requirement** for each read. “Menus may be a minute old” allows a saved copy with an expiry. “Charge the price just confirmed” needs a current check during the transaction. Also estimate the benefit. If 900 of 1,000 reads hit the cache and each miss causes one database lookup, 100 lookups remain. Track their timing too. Many keys expiring together can send those misses to storage at once.

A customer cares in two directions. A cache is often the cheapest way to make a slow page fast and to take load off a struggling database. It is also a new way to show someone the wrong thing: an old price, a seat that is gone, or another customer’s data. The second kind of mistake is the one that ends contracts, so the key and the freshness rule are design decisions and deserve a review.

## Scenario

Two stores both call their service desk ticket 42. Operators refresh the ticket view every few seconds. The database is busy, so the team proposes caching. Can you cut reads without showing another store’s ticket or hiding a reassignment indefinitely?

The service desk manager puts it this way: “My operators hammer the refresh button, and the database team says most of the load is the same few tickets read again and again. Cache it if that helps. But if someone at Birch ever sees an Alder ticket, we lose both accounts. And when I reassign a ticket, the new owner has to see it within a few seconds.” You succeed when repeated reads stop reaching the database, no read can return another store’s ticket, and you can state in seconds how long a reassignment may stay hidden.

Write the freshness requirement for each read before you design anything.

| Read | Who does it | Freshness requirement | Use the cache? |
| --- | --- | --- | --- |
| Show a ticket’s owner on the ticket view | Operators, every few seconds | May be up to 5 seconds old | Yes |
| Decide who may reassign a ticket | The reassignment action | Must be the current owner | No. Read the database |

### How it works

A **read-through cache** handles lookup for its caller. A miss triggers a read from the authoritative store and fills the cache. A hit returns the saved copy until its time to live (TTL) expires. When the application carries out those steps itself, as the ticket service does in the diagrams below, the arrangement is called cache-aside. The rules about staleness are the same either way.

```mermaid
flowchart TD
    A[Authorize account and ticket] --> B{Fresh entry for both keys?}
    B -->|Yes| C[Return cached owner]
    B -->|No| D[Read current owner]
    D --> E[Cache with deadline]
    E --> C
```

Assume each operator may see all owners in their own store. The service checks access before every lookup. Account identity comes from the verified session. Use direct reads when a decision requires the latest owner.

The diagram reads from the top. The service first checks that this operator may see this account’s ticket. It then asks whether the cache holds an entry for that account and that ticket whose deadline has not passed. If so, it returns the cached owner. If not, it reads the current owner from the database, stores it with a deadline and returns it.

The six steps below take that picture apart.

#### Step 1. Hits and misses

Think of a receptionist who keeps a notepad. The first time someone asks who owns ticket 42, the receptionist phones the back office, writes the answer on the pad and reads it out. That is a **miss**. The next person who asks gets the answer straight from the pad. That is a **hit**. The pad is the cache, and the back office is the source of truth.

The share of reads that are hits is the **hit ratio**. It tells you how much load the cache removes.

`900 hits ÷ 1,000 reads = 90% hit ratio`

`1,000 reads − 900 hits = 100 database lookups`

The database does one tenth of the work it did before. The same arithmetic tells you what happens if the cache is emptied or switched off: all 1,000 reads reach the database again.

```mermaid
sequenceDiagram
    participant O as Operator
    participant S as Ticket service
    participant C as Cache
    participant D as Database
    O->>S: Show Alder ticket 42
    S->>C: Get alder 42
    C-->>S: Miss
    S->>D: Read owner
    D-->>S: Mei
    S->>C: Store Mei until second 5
    S-->>O: Mei
    O->>S: Show Alder ticket 42 again
    S->>C: Get alder 42
    C-->>S: Hit with Mei
    S-->>O: Mei
```

The diagram shows two reads of the same ticket. On the first, the cache has nothing, so the service reads the owner from the database, stores Mei in the cache with a deadline of second 5 and answers the operator. On the second, the cache answers with Mei and the database is not asked at all.

#### Step 2. A deadline on every copy

The receptionist writes the time beside each note and agrees to phone again once a note is five seconds old. That agreed lifetime is the **time to live**. The deadline is the time the note was written plus the lifetime.

`written at second 0 + 5 seconds to live = deadline at second 5`

A read before the deadline is a hit, even if the back office has changed its answer in the meantime. A read at or after the deadline is a miss. So the longest a copy can stay wrong is the lifetime, as long as the conditions in step 6 hold.

The deadline counts from when the copy was written. It does not count from when the original last changed, because the cache has no idea when that was.

#### Step 3. A key that names everything the answer depends on

The pad needs a label for each note. If the receptionist writes only “ticket 42: Mei”, the next caller from Birch who asks about ticket 42 is told Mei, who works for Alder. The label left out something the answer depends on.

A **cache key** must contain every input that changes the answer. Here that is the account and the ticket number together.

| Key design | Alder asks for ticket 42 | Birch asks for ticket 42 | Result |
| --- | --- | --- | --- |
| Ticket number only | Stores “42: Mei” | Finds “42” and returns Mei | Birch sees Alder’s data |
| Account and ticket number | Stores “alder, 42: Mei” | Finds nothing under “birch, 42” and reads Sam | Each store sees its own ticket |

This is the two-hotels idea from DAT-01, applied to a cache. Take the account from the verified session on the server. A value typed or sent by the user’s device is not safe to build a key from.

> [!WARNING]
> A good key does not replace the access check. Check that this person may see this ticket before every lookup, hit or miss. Someone whose access was removed a minute ago must not keep reading from the cache.

#### Step 4. Removing one copy when you know it changed

Five seconds is the worst case with a deadline alone. Often the service itself makes the change, so it knows the exact moment a copy went wrong. It can then remove that one entry, and the next read becomes a miss and fetches the new value. That is **invalidation**.

Remove only the key that changed. Emptying the whole cache to correct one ticket turns every other customer’s next read into a miss, which sends a wave of lookups to the database. That is what the goal means by refreshing one customer’s data without disturbing another’s.

#### Step 5. Reads that must skip the cache

Go back to the freshness table in the scenario. The ticket view may be five seconds old. The reassignment may not be old at all. Before the service changes who owns a ticket, it reads the current owner from the database and checks that nothing changed since the operator’s screen was drawn. The cache makes the view fast. The database makes the decision.

#### Step 6. What a deadline does not promise

The five-second limit is true only under conditions. Each one is a way for a real system to break the limit.

| Condition | How it breaks |
| --- | --- |
| The source is itself up to date | The cache refills from a database copy that is behind, and stores an old answer with a new deadline |
| Nothing fills the cache late | A slow reader stores an old value after the copy was removed. The field case shows this |
| Hits do not move the deadline | If every hit restarts the clock, a popular entry never expires |
| The cache does not serve expired copies | Some systems return an old copy when the source is down. That can be the right choice, and it must be a stated one |

There is also a load problem. If many copies are stored at the same moment with the same lifetime, they all expire at the same moment, and their misses arrive at the database together. It is the same kind of synchronized burst as the scanners in the [SYS-01 field case](../SYS-01/README.md#field-case).

## Worked example

At second 0, an operator opens Alder’s ticket 42. The cache stores Mei as the owner until second 5. At second 1 the database changes Alder’s owner to Jo. Birch’s ticket 42 still belongs to Sam. The two tickets have separate cache entries because their account names differ.

Before you read the trace, predict two things. What does a cached read of Alder’s ticket return at second 2? What does it return at second 5?

| Second | What happens | Database, Alder 42 | Cache, alder 42 | Cache, birch 42 | Hit or miss | Operator sees |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Alder’s ticket is read | Mei | Mei until 5 | Empty | Miss | Mei |
| 1 | The owner is changed to Jo in the database | Jo | Mei until 5 | Empty | No read | Nothing new |
| 1 | Birch’s ticket is read | Jo | Mei until 5 | Sam until 6 | Miss | Sam |
| 2 | Alder’s ticket is read | Jo | Mei until 5 | Sam until 6 | Hit | Mei, which is stale |
| 5 | Alder’s ticket is read | Jo | Jo until 10 | Sam until 6 | Miss | Jo |

Follow the fourth column. The entry written at second 0 keeps saying Mei at seconds 1 and 2, because nothing has told the cache about the change and the deadline has not arrived. At second 5 the deadline has arrived, so the read is a miss. The service reads Jo from the database and stores it with a new deadline of second 10.

Now follow the fifth column. Birch’s entry is written at second 1 and is never touched by anything that happens to Alder’s ticket. The keys differ, so the entries are independent.

| Time | Read of Alder’s ticket 42 | Why |
| --- | --- | --- |
| Second 2 | A direct read shows Jo. A cached read shows Mei. | The original copy still has three seconds left. |
| Second 5 | The cached read shows Jo. | The deadline has arrived. The cache reads the database again. |

The Python example is the same trace in code. `store` is the database, `cache` holds each copy with its deadline, and `read` is the read-through function. The key is a pair of account and ticket number. Save as `cache.py` and run `python3 cache.py`. The clock is simulated in seconds.

[ENG-02](../ENG-02/README.md) explains functions, `if` and reading a value from a dictionary. These pieces may be new.

| Code | What it means |
| --- | --- |
| `a, b = ("alder", 42), ("birch", 42)` | Name two pairs on one line. A pair can be the key of a dictionary |
| `store[a] = "Jo"` | Store a value under a key. It replaces any value already there |
| `key not in cache` | True when the dictionary has nothing under that key |
| `now >= cache[key][1]` | `cache[key]` is a pair of owner and deadline. `[0]` is the owner and `[1]` is the deadline. `>=` means at or after |
| `!=` | Not equal |
| `cache.pop(a, None)` | Remove the entry under `a`, and do nothing if there is none. The example does not use it. Exercise 2 needs it |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Building the key from the ticket number alone | A Birch operator is shown the owner of Alder’s ticket 42 | Put every input that changes the answer in the key, starting with the account |
| Checking access only when the cache misses | Someone whose access was removed keeps reading cached tickets until they expire | Check access before every lookup, hit or miss |
| Using a cached value to make a decision | A ticket is reassigned on the strength of an owner who was replaced three seconds ago | Read the source of truth inside the action that changes it |
| Restarting the deadline on every hit | A ticket that is read constantly never expires and stays wrong | Set the deadline once, when the copy is written |
| Emptying the whole cache to correct one entry | Every customer’s next read misses at once and the database is flooded | Remove the one key that changed |

## Field case

### How a late reader puts an old price back

A parts distributor changes a filter from $18 to $21. The price service uses **cache-aside**. On a miss it reads the database, stores a copy for 60 seconds and returns the value. A writer removes the cached copy immediately after committing a change. Look at the order in which two requests finish.

| Time | Catalog reader | Price editor |
| --- | --- | --- |
| 10:00:00 | Cache miss, reads $18 at version 7 | |
| 10:00:01 | Paused before filling cache | Commits $21 at version 8 |
| 10:00:02 | | Invalidates the price key |
| 10:00:03 | Writes version 7 into the empty cache | |

The invalidation happened exactly as designed. It removed nothing that could stop the delayed fill. A later reader could see $18 until 10:01:03. Expiry starts when the copy is **written**.

For a browsing page, agree on acceptable staleness. For checkout, revalidate the price against the authoritative version and ask the buyer to confirm a change. Log the two versions to reproduce the race.

**Test a proposed fix.** Keep the highest committed version separately. The writer records 8 before the delayed reader attempts to publish 7. What must the cache operation do?

<details>
<summary>Check the race in the fix</summary>

Check the recorded version and install the value atomically, rejecting 7. Separate check and write operations leave the same gap. If the version record disappears, reload from the authoritative store before accepting a delayed fill. Keep checkout validation even when this optimization works.

</details>

## Practice

### 1. Basic · A read at the deadline

A cache entry was saved at second 0 with a five-second lifetime. Should a read at exactly second 5 return the old copy?

<details>
<summary>Check your reasoning</summary>

The example checks `now >= deadline`, so it refreshes the entry at second 5. Reads before that deadline may return stale data.

</details>

### 2. Intermediate · Add targeted invalidation

In eight minutes, add targeted invalidation to `cache.py`.

1. Before the edit, load Birch at second 0 and assert its owner is Sam. This puts both keys in the cache.
2. After saving Jo, remove just Alder’s key. Assert `b in cache` immediately, before reading Birch again.
3. Update the stale-read assertion at second 2 to expect the current owner. Trace the new expiry time and adjust the last print label to match the new timeline.

<details>
<summary>Check the change</summary>

Use `cache.pop(a, None)` after saving Jo. At second 2 the next read returns Jo. Birch remains Sam. If repeated reads delay expiry, check whether every hit accidentally resets the deadline.

The reload at second 2 sets a new deadline at second 7. The previous `at expiry` label for second 5 would now be misleading. Use `before expiry` or move that check to second 7.

</details>

### 3. Advanced · Stop the late fill and flatten the expiry peak

Allow 60 to 75 minutes. Use only the Python standard library and a simulated clock.

The parts distributor from the field case asks you to make its price cache safe for production. The database behind it can serve about 100 lookups per second. Build a `Store` and a `Cache`, then show four results with numbers.

1. **A versioned source.** `Store.write(key, value)` saves the value and raises that key’s version by one. `Store.read(key)` returns the value and its version and counts the read.
2. **A guarded fill.** `Cache.fill(key, value, version, now)` stores a copy with a deadline. `Cache.invalidate(key, version)` removes the copy and records that version as the lowest one a later fill may carry. `fill` must check that record and store the value as one step, and refuse a fill with a lower version. Add a `guard` switch so you can show the behaviour without the check.
3. **Reproduce the field case.** A reader reads the price at version 1. An editor writes a new price and invalidates. The reader’s fill arrives late. Show the price a customer sees one second later, with the guard off and on.
4. **Spread the deadlines.** Load 1,000 keys at second 0 with a lifetime of 60 seconds, and read every key once a second for 80 seconds. Record the database lookups in each second. Then give each key a lifetime that differs by up to 10% either way, fixed per key, and run it again. Use `zlib.crc32` to derive the difference from the key, because Python’s built-in `hash` of a string changes between runs.
5. **Share one lookup.** Fifty operators ask for the same uncached key in the same instant. Count the database lookups when each reader fetches for itself and when readers of the same key share one fetch.
6. **Keep accounts apart.** Cache the same part number for Alder and Birch, change Alder’s price and invalidate it, and show that Birch’s copy is untouched.

Hand in the program, its output and three sentences: whether each result respects the limit of 100 lookups per second, what happens when the cache is first switched on, and what the record of lowest versions costs you.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

It uses several more pieces of Python.

| Code | What it means |
| --- | --- |
| `class Store:` with `def __init__(self):` | A **class** describes a kind of object that keeps its own data. `Store()` makes one and runs `__init__`. `self` is the object itself, so `self.reads` is its own counter |
| `Cache(ttl=60, guard=guard)` | Name the values you pass. `jitter` is left out, so it takes its default of 0.0 |
| `self.rows.get(key, (None, 0))[1] + 1` | The stored version plus one. A key that is not there counts as version 0 |
| `entry if entry and now < entry[2] else None` | Choose on one line. Return the entry when it exists and its deadline has not arrived. Otherwise return `None` |
| `crc32(repr(key).encode()) % 1000 / 1000` | Turn the key into text, then bytes, then a number that is always the same for that key. `%` keeps the remainder, so the result lies between 0 and 0.999 |
| `max(a, b)` | The larger of the two |
| `for key, (value, version) in loaded.items():` | Loop over a dictionary, unpacking each key and the pair stored under it |
| `[("alder", f"P-{n}") for n in range(1000)]` | A list of 1,000 keys, from `P-0` to `P-999`. The braces in an f-string are filled with a value |
| `self.reads += 1` | Add 1 to the counter |
| `misses[1:]` | Everything after the first item |
| `[PRICE] * 50` | A list that holds the same key 50 times |

```python
from zlib import crc32


class Store:
    """The authoritative store. Each change to a key raises its version by one."""

    def __init__(self):
        self.rows, self.reads = {}, 0

    def write(self, key, value):
        version = self.rows.get(key, (None, 0))[1] + 1
        self.rows[key] = (value, version)
        return version

    def read(self, key):
        self.reads += 1
        return self.rows[key]


class Cache:
    def __init__(self, ttl, jitter=0.0, guard=True):
        self.ttl, self.jitter, self.guard = ttl, jitter, guard
        self.entries = {}       # key -> (value, version, deadline)
        self.floor = {}         # key -> lowest version a fill may carry

    def get(self, key, now):
        entry = self.entries.get(key)
        return entry if entry and now < entry[2] else None

    def lifetime(self, key):
        spread = crc32(repr(key).encode()) % 1000 / 1000    # 0.000 to 0.999, fixed per key
        return self.ttl * (1 - self.jitter + 2 * self.jitter * spread)

    def fill(self, key, value, version, now):
        """Check the version and install the value as one step. Refuse a late fill."""
        if self.guard and version < self.floor.get(key, 0):
            return False
        self.entries[key] = (value, version, now + self.lifetime(key))
        return True

    def invalidate(self, key, version):
        self.entries.pop(key, None)
        self.floor[key] = max(self.floor.get(key, 0), version)


def read_many(cache, store, keys, now, coalesce):
    """Serve reads that arrive in the same instant. Fills land after all of them have asked."""
    loaded, results = {}, []
    for key in keys:
        entry = cache.get(key, now)
        if entry is None:
            if not (coalesce and key in loaded):
                loaded[key] = store.read(key)
            entry = loaded[key]
        results.append(entry[0])
    for key, (value, version) in loaded.items():
        cache.fill(key, value, version, now)
    return results


# Part A. The late reader from the field case, without and with the guard.
PRICE = ("alder", "F-100")
for guard in (False, True):
    store, cache = Store(), Cache(ttl=60, guard=guard)
    store.write(PRICE, 18)
    value, version = store.read(PRICE)              # second 0: reader misses and reads 18
    newest = store.write(PRICE, 21)                 # second 1: editor commits 21
    cache.invalidate(PRICE, newest)                 # second 2: editor clears the key
    accepted = cache.fill(PRICE, value, version, now=3)     # second 3: the late fill arrives
    shown = read_many(cache, store, [PRICE], now=4, coalesce=True)[0]
    print(f"guard {guard}: late fill accepted {accepted}, price shown at second 4 is {shown}")

# Part B. One thousand keys loaded together, each read once a second for 80 seconds.
for jitter in (0.0, 0.1):
    store, cache = Store(), Cache(ttl=60, jitter=jitter)
    keys = [("alder", f"P-{n}") for n in range(1000)]
    for key in keys:
        store.write(key, 10)
    misses = []
    for now in range(81):
        before = store.reads
        read_many(cache, store, keys, now, coalesce=True)
        misses.append(store.reads - before)
    print(f"jitter {jitter}: cold start {misses[0]} lookups, "
          f"worst later second {max(misses[1:])} lookups")

# Part C. Fifty operators ask for one uncached key in the same instant.
for coalesce in (False, True):
    store, cache = Store(), Cache(ttl=60)
    store.write(PRICE, 21)
    read_many(cache, store, [PRICE] * 50, now=0, coalesce=coalesce)
    print(f"coalesce {coalesce}: {store.reads} lookups for 50 readers")

# Part D. Two accounts use the same part number.
store, cache = Store(), Cache(ttl=60)
other = ("birch", "F-100")
store.write(PRICE, 21)
store.write(other, 30)
read_many(cache, store, [PRICE, other], now=0, coalesce=True)
cache.invalidate(PRICE, store.write(PRICE, 22))
print("after alder change: alder cached", cache.get(PRICE, 1) is not None,
      "| birch cached", cache.get(other, 1) is not None)

assert cache.get(other, 1)[0] == 30
assert read_many(cache, store, [PRICE], now=1, coalesce=True) == [22]
```

```text
guard False: late fill accepted True, price shown at second 4 is 18
guard True: late fill accepted False, price shown at second 4 is 21
jitter 0.0: cold start 1000 lookups, worst later second 1000 lookups
jitter 0.1: cold start 1000 lookups, worst later second 99 lookups
coalesce False: 50 lookups for 50 readers
coalesce True: 1 lookups for 50 readers
after alder change: alder cached False | birch cached True
```

A correct result has these features.

- **The late fill.** With the guard off, the old price of 18 goes back into the cache and a customer sees it at second 4. It would stay until second 63. With the guard on, the fill carrying version 1 is refused because the editor recorded version 2, and the customer sees 21.
- **The expiry peak.** With one shared lifetime, all 1,000 copies expire at second 60 and the database receives 1,000 lookups in that second, ten times what it can serve. With lifetimes spread between 54 and 66 seconds, the worst second after the start has 99 lookups, just inside the limit. If your second figure is still 1,000, your difference is not fixed per key or is zero.
- **The cold start.** Both runs begin with 1,000 lookups in second 0, because an empty cache misses on everything. Spreading the deadlines does not help here. Switching a cache on, or restarting it, needs its own plan, such as warming it slowly.
- **The shared lookup.** Fifty readers cause 50 lookups when each fetches for itself and 1 when they share.
- **The two accounts.** After Alder’s price changes, Alder’s entry is gone and Birch’s is still cached at 30.

The record of lowest versions is not free. It grows with every key that is ever invalidated, so a real system gives those records a lifetime of their own. That lifetime must be longer than the slowest reader could be delayed. If a record is gone when a late fill arrives, the safe choice is the one from the field case: reload from the source instead of trusting the fill.

A reviewer would also ask what the simulation hides. Real fills and invalidations run on different machines at the same time, so “as one step” has to be something the cache server itself guarantees.

</details>

## Quiz

1. What makes a cache key safe for these two stores with ticket 42?
   - A. The verified account and ticket together, with access checked separately
   - B. A ticket number and the operator’s job title
   - C. A longer expiry time

2. A read fetched version 3 at second 1. An editor saves version 4 and clears the cache at second 2. The reader fills the cache at second 3 with a five-second lifetime. With no more changes, when can that stale entry expire?
   - A. Second 6
   - B. Second 7
   - C. Second 8

3. What could break the five-second bound even when the cache expires on time?
   - A. Checking permissions on every request
   - B. Using an account-specific key
   - C. Reloading from a replica that still has old data

<details>
<summary>Answers and explanations</summary>

1. **A** — The same number identifies different tickets across stores.
2. **C** — The delayed fill starts the five-second lifetime at second 3. Clearing the key at second 2 could not remove a future write.
3. **C** — A stale source can refill the cache with an already outdated answer.

</details>

## Interview

In two minutes, score one point each for key choice, authorization, visibility delay and a reason to bypass the cache.

A good prompt to practise with is “Our dashboard is slow. Can we just cache it?” Repeat until you can score four without notes.

## Handoff

Show the refresh interval in the view. Require a fresh version check before reassignment.

A good handoff gives an outcome, a limitation, a next action and an owner. Here is one for the service desk manager.

> “The ticket view now reads from a cache, so repeated refreshes of the same ticket no longer reach the database. Each store’s tickets are stored under that store’s account, and access is checked on every read. A reassignment can take up to 5 seconds to appear on other operators' screens, and the view says ‘updated within the last 5 seconds’. The reassign button always reads the current owner from the database first. We have not yet measured what happens if the cache is restarted at a busy time. I will test that this week, and your database lead decides whether the result is acceptable.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 100 minutes.

### In the field

**The cache is usually a separate server.** The dictionary in this lesson lives inside one program. A real service runs many copies of the program, so they share a cache server that they reach over the network. Three are common.

| Server | Notes from the project’s own pages, checked in December 2026 |
| --- | --- |
| [Redis](https://github.com/redis/redis/blob/unstable/README.md) | Actively released. Its README says version 8.0 and later are offered under your choice of three licences: RSALv2, SSPLv1 or AGPLv3. Earlier versions carry different terms, which the README lists |
| [Valkey](https://valkey.io/topics/introduction/) | A project under LF Projects that describes itself as open source and BSD licensed. Its README says it was forked from Redis before Redis moved to source-available licences |
| [Memcached](https://github.com/memcached/memcached/blob/master/doc/protocol.txt) | A simpler cache with a plain text protocol. It is the one in the real case below |

Licence terms affect what a customer may deploy, and they change over time. Read the project’s current licence file before you recommend a server. The customer’s legal or procurement team decides which is acceptable.

**“As one step” is a server feature.** The field case needed a check and a write that nothing can come between. Cache servers provide this. The Redis `SET` command takes an `NX` option that stores a value only if the key does not already exist, and from version 8.4 an `IFEQ` option that stores only if the current value equals one you name. Memcached has a `cas` command, which its protocol document describes as storing the data only if no one else has updated it since you last fetched it.

**Browsers and networks cache too.** The same ideas appear in HTTP. The standard for HTTP caching, RFC 9111, has a `max-age` value that is a time to live in seconds. It separates a private cache, which serves one user, from a shared cache, which serves many. Its `private` directive tells shared caches not to store a response. MDN’s guide warns that personalized content stored in a shared cache may be shown to other users.

**Two lifetimes are better than one.** The Amazon Builders' Library article on caching describes a soft and a hard time to live. The client tries to refresh a copy once the soft one passes. If the refresh fails, it keeps using the copy until the hard one. The same article describes the shared lookup from the Advanced exercise: allow only one pending request for an uncached item. It also warns that a cold or unavailable cache sends a surge of traffic to the service behind it.

**Ways to keep copies honest.** Teams combine these.

| Approach | How it works | Weakness |
| --- | --- | --- |
| Deadline only | Every copy expires after a fixed time | Wrong for up to the full lifetime |
| Delete on write | The writer removes the key after committing | A late fill can put an old value back |
| Version check | A fill is accepted only if it is not older than the latest known change | Needs a version on every record |

**Team habits that prevent surprises.**

- Write the freshness requirement for every cached read in the design document, with the name of the person who agreed it.
- Give every key a prefix that names the account.
- Measure the hit ratio, and measure what the database can serve with the cache switched off.
- Never cache an access decision for longer than the customer accepts for removing access.

**Where this lesson’s version breaks.** One program with one dictionary has no races. A cache server shared by many programs has the late fill, the expiry peak and the cold start all at once. A source that is itself a delayed copy breaks the staleness limit, which [SYS-05](../SYS-05/README.md) explains.

### A real case

In 2013 engineers at Facebook published [Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) at the USENIX NSDI conference. The paper describes a cache that, by their account, handled billions of requests per second in front of their databases.

Their arrangement is the cache-aside design from the field case. A web server asks the cache first. On a miss it reads the database and puts the value in the cache. On a write, it updates the database and then sends a delete to the cache. The paper says they delete instead of updating the cached value because deletes are idempotent, the word from SYS-02 for safe to repeat.

Section 3.2.1 names two problems. The first they call a stale set: a web server sets a value in the cache that does not reflect the latest value, because concurrent updates were reordered. That is the late reader putting the old price back. The second they call a thundering herd: a key that is read and written heavily keeps being invalidated, so many readers miss at once and all go to the database.

One mechanism, the lease, addresses both. When a client misses, the cache hands it a token tied to that key. The client must present the token when it stores the value. If a delete for that key arrived in the meantime, the token is no longer valid and the store is refused. For the herd, the cache hands out a token for a given key only once every 10 seconds by default. Other clients that miss on that key are told to wait briefly and try again, by which time the value is usually there. On a set of keys prone to herds, the paper reports that the peak rate of database queries fell from 17,000 per second to 1,300 per second.

Take three things from it. The race in the field case is real. The fix has the same shape as the answer to the field case: the cache itself decides, in one step, whether a fill is still allowed. And the number worth reporting was the peak load on the database, the same measure SYS-01 told you to size for.

### Project task

Build a cache in front of a slow lookup, then try to make it show the wrong thing. Allow 75 to 100 minutes. You need Python and nothing else.

A fictional company, Ostler and Finch Opticians, has twelve branches. Its website shows the free appointment slots for a branch and a date, and the lookup behind it takes about 50 ms. The practice manager tells you, “The page is slow at lunchtime. Make it fast, but never let two people book the same slot, and never show one branch’s diary to another.”

1. **Build the basic version.** Write a `slots(branch, date)` function that sleeps 50 ms and returns a list from a dictionary, to stand in for the database. Put a read-through cache in front of it with a 30-second lifetime and a key made of branch and date. Read 1,000 times across a handful of branches and dates, and print the hit ratio and the total time with and without the cache.
   **Check.** The hit ratio is printed and is above 90%. A test shows that two branches asking for the same date receive their own lists.
2. **Extend it.** Add `book(branch, date, slot)`. It must read the source of truth, refuse a slot that is already taken, save the booking and then invalidate that one key. Write the freshness requirement for the page and for the booking as two comment lines at the top of the file.
   **Check.** A test books the last free slot, then tries to book it again from a page that was drawn before the first booking, and the second attempt is refused. After the booking, the page for that branch shows the slot as taken, and the cached pages of the other branches were not removed.
3. **Harden it.** Add a version to each diary and refuse a late fill, as in the Advanced exercise. Spread the lifetimes by up to 10%. Make simultaneous misses on one key share a single lookup. Then switch the cache off and count the lookups per second that the source would receive at lunchtime, using the arithmetic from SYS-01.
   **Check.** A test reproduces the late fill and shows it refused. After a cold start, no later second has more misses than a limit you chose and wrote down. Your notes contain one sentence of the form “if the cache restarts at lunchtime, the database receives N lookups per second and can serve M”.

Keep the tests. A cached answer that must respect who is asking, and must change when access is removed, is one of the things you prove in the portfolio project [CAP-02](../CAP-02/README.md).

### Keep learning

- [HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) on MDN. Read the sections on private and shared caches. It shows the ideas in this lesson at work in every browser. Suits a Basic reader.
- [Cache](https://github.com/donnemartin/system-design-primer/blob/master/README.md#cache) in the System Design Primer. A compact tour of where caches sit and the common update patterns, including cache-aside. Suits a Basic or Intermediate reader.
- [Caching challenges and strategies](https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies) in the Amazon Builders' Library. Read it for soft and hard lifetimes, caching of errors, and what happens to the service behind a cache when the cache is cold. Suits an Intermediate reader.
- [SET](https://redis.io/docs/latest/commands/set/) in the Redis command reference. Read the `NX`, `IFEQ` and expiry options, then try them on a local server. Suits an Intermediate reader.
- [Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala). The paper behind the real case, free to download. Read sections 2 and 3 for leases and for how a cache behaves at very large scale. Suits an Advanced reader.

## Sources

- [Redis EXPIRE](https://github.com/redis/docs/blob/main/content/commands/expire.md) documents key lifetimes and refreshing deadlines.
- [OWASP tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) separates access checks from cache namespacing.
- [System Design Primer on cache-aside](https://github.com/donnemartin/system-design-primer/blob/master/README.md#cache-aside) walks through the read and fill sequence. The interleaving above is a constructed failure.
- [Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala), NSDI 2013, describes the look-aside cache, delete on write, stale sets, thundering herds, leases and the fall from 17K to 1.3K database queries per second.
- [Amazon Builders' Library, Caching challenges and strategies](https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies) supports soft and hard time to live, one pending request per uncached item and the surge from a cold cache.
- [Redis SET](https://redis.io/docs/latest/commands/set/) documents `NX` and, since 8.4.0, `IFEQ`. The [Redis README](https://github.com/redis/redis/blob/unstable/README.md) states the licences for each range of versions, and the [releases page](https://github.com/redis/redis/releases/latest) showed a release in December 2026. Both opened 25 December 2026.
- [Valkey introduction](https://valkey.io/topics/introduction/) and the [Valkey README](https://github.com/valkey-io/valkey/blob/unstable/README.md) describe the project, its licence and its origin.
- [Memcached protocol](https://github.com/memcached/memcached/blob/master/doc/protocol.txt) describes the `cas` command.
- [RFC 9111, HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html), June 2022, defines `max-age`, `private`, shared and private caches and the cache key. [MDN, HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) gives the warning about personalized responses.

---

[← DNS, TCP, TLS and load balancing](../SYS-03/README.md) · [Systems design](../../topics/SYS.md) · [Replication, partitioning and availability →](../SYS-05/README.md)
