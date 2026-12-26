# RET-05 · Index freshness and invalidation

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 5 of 7

**55 minutes** · Advanced · Builds on [RET-04](../RET-04/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Test whether a withdrawn page disappears from every copy on time and whether revoked users lose access immediately.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

So far the documents in this topic stood still. Now they change while people are reading. Every company, page and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). The examples need Python 3.10 or later and no network.

**You should be able to**

- Filter passages by the reader’s role before ranking them, and attach a citation to each claim. [RET-04](../RET-04/README.md#how-it-works) teaches both.
- Explain why a late message must not overwrite a newer one, and what a deletion marker is for. [DAT-07](../DAT-07/README.md#how-it-works) teaches both.
- Read a short Python program with functions, loops, tuples and `assert`. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains them.
- Say what a Python set is. Section 5.4 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html#sets) is enough. Less common operations are explained before you meet them.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Authoritative record.** The one place that decides what is true now, such as the system where staff publish and withdraw pages. New in this lesson.
- **Cache.** A saved copy of an answer, kept so that the next request for it is faster. Taught in [SYS-04](../SYS-04/README.md).
- **Stale.** Out of date. A copy is stale when the original has changed and the copy has not. Taught in [SYS-04](../SYS-04/README.md).
- **Invalidation.** Marking or removing a saved copy so that nobody uses it again. Taught in [SYS-04](../SYS-04/README.md).
- **Read check.** A comparison with the authoritative record, made at the moment someone reads a copy. New in this lesson.
- **Citation resolver.** The small service that opens the right page when a reader clicks a citation. New in this lesson.
- **Probe (access check).** A test read that asks a running service what a certain person would see right now. New in this lesson.
- **Deletion marker.** A stored row that says a record was deleted at a certain revision. Many tools call it a tombstone. Taught in [DAT-07](../DAT-07/README.md).

**Ready check**

<details>
<summary>1. A student asks about a policy that only staff may read. Why does RET-04 remove the staff policy before ranking, and what does the student see?</summary>

Removing it first means the restricted text never travels any further, and it cannot take the place of a page the student may read. The student sees the same reply as for a policy that does not exist. If that was unfamiliar, reread [How it works in RET-04](../RET-04/README.md#how-it-works).

</details>

<details>
<summary>2. Your table holds page P at revision 4, marked as deleted. A message with revision 3 and the full text of P arrives. What should happen?</summary>

Nothing. Revision 3 is older than 4, so the message is ignored and the page stays deleted. Without the stored marker there would be nothing to compare with, and the page would come back. If you would save the text, reread [How it works in DAT-07](../DAT-07/README.md#how-it-works).

</details>

**Pick your path.** New to copies that go out of date: read in order. Have run a search index in production: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Invalidation** marks a saved result as unusable. Removing every stored copy can take longer. While cleanup runs, the service needs an independent way to reject any read that is no longer allowed.

A library withdraws a book at noon. The catalog might still list it at 12:01. A checkout clerk consulting the current withdrawal list can block a loan even before the listing disappears. Verify both the refusal and the eventual removal.

The library has two lists with different jobs. The withdrawal list is the **authoritative record**. It decides what is true now. The catalog is a copy, made so that visitors can find books quickly. Copies are useful and they are always a little behind.

The clerk’s glance at the withdrawal list is a **read check**. It happens at the moment of the loan, so it does not matter how old the catalog is. Updating the catalog is **cleanup**. It still has to happen, because a listing for a missing book wastes everyone’s time.

| | Read check | Cleanup |
| --- | --- | --- |
| Question it answers | May this person see this version now? | Is the old copy gone? |
| When it runs | On every read | In the background, after a change |
| How fast it must be | Immediate | Within an agreed deadline |
| If it fails | Someone sees what they must not see | Old data sits in storage and search results are poor |

A customer cares because both failures reach the public. A passenger is quoted last month’s fare and demands it. A contractor whose access ended this morning still reads internal notes this afternoon. "It will clear up within the hour" is no answer to either.

## Scenario

A weekend fare changes from $9 to $12. A contractor loses access. Later, the page is withdrawn. A help center promises that stale search hits, cached answers and clickable citations disappear within 60 seconds of each change.

The support lead says: "When I press withdraw, I want it gone. If a computer somewhere needs a minute to tidy up, fine. But nobody reads that page during the minute, and I want to see proof." You succeed when a test shows two things for each change. No reader ever gets the old page after the change, and no copy still holds it after 60 seconds.

### How it works

An index serves search. A cache stores prior replies. A **citation resolver** maps a link back to the source. Treat each as a copy that can go stale. Check current access on every read even while copies are being cleaned.

```mermaid
flowchart LR
    A[Source change] --> B[Replace or delete index entry]
    A --> C[Evict cached results]
    A --> D[Invalidate citation targets]
    B --> E[Probe as old and current users]
    C --> E
    D --> E
```

The diagram starts with one change at the source. Three jobs follow from it, one for each copy: replace or delete the search entry, evict (throw out) the saved answers and invalidate the citation targets. All three lead to the same last step. You probe as a user who lost access and as one who still has it.

#### Step 1. List every copy

Start with a tiny help center of two pages. P1 says "Weekend fare is $9". P2 says "Small dogs ride free". Yesterday somebody asked two questions, and the assistant saved its replies.

| Copy | What it holds | Written from |
| --- | --- | --- |
| Search index | Two passages | P1 version 1, P2 version 1 |
| Answer cache | "The weekend fare is $9 [P1]" | P1 version 1 |
| Answer cache | "Yes, small dogs ride free, and you pay $9 [P2] [P1]" | P1 version 1, P2 version 1 |
| Citation resolver | Two links | P1 version 1, P2 version 1 |

Now P1 moves to version 2 with a $12 fare. How many stored items are out of date? Four: one passage, **both** answers and one link. The answer about dogs is easy to miss, because its question never mentions a fare.

So save the sources with every answer: the page IDs and the version of each. Without that list, you cannot tell which answers a change has spoiled. The only safe choice left is to empty the whole cache.

#### Step 2. Check the source at read time

When a reader asks, find a candidate in the copy as usual. Before showing it, ask the authoritative record two questions. Is this version still the current one? May this person read it now? Show the item only if both answers are yes for every page behind it.

```mermaid
sequenceDiagram
    participant C as Contractor
    participant H as Help center
    participant K as Answer cache
    participant S as Authoritative record
    C->>H: What is the weekend fare
    H->>K: Look up saved answer
    K-->>H: Answer written from P1 version 2
    H->>S: Is P1 version 2 current, may this person read it
    S-->>H: Version is current, access ended 10 seconds ago
    H-->>C: I cannot answer that, please contact support
    Note over K: The saved answer is still stored
```

The diagram follows a contractor who asks 10 seconds after losing access. The cache still holds a saved answer. The help center asks the authoritative record about it. The version is current, but this person’s access has ended, so the answer is withheld. The reply is the neutral one from RET-04. The saved answer is still stored at that point, and nobody without access has seen it.

> [!WARNING]
> Decide in advance what happens when the authoritative record does not answer. If the service cannot verify current permissions, withhold the protected result. Showing it "just this once" turns every outage into a leak.

#### Step 3. Keep two clocks

There are two clocks to measure. **Read safety** starts at the instant the authoritative record changes. **Cleanup time** measures how long obsolete entries remain in storage. A stale entry can still occupy disk while the service correctly refuses to display it.

| Seconds after the fare change | In the search index | What a passenger sees |
| --- | --- | --- |
| 0 | $9 | Nothing from the old version |
| 20 | $9 | Nothing from the old version |
| 30 | $12, cleanup done | $12 |

Read safety took 0 seconds. Cleanup took 30. Report the two numbers separately. An average of them means nothing.

A tempting shortcut is to give each copy a short life, such as five minutes, and wait. SYS-04 calls that a time to live. A short cache lifetime alone would leave a window of exposure. In the worst case the contractor reads for five more minutes.

#### Step 4. Wait until the change is visible

"The index accepted my delete" and "searchers no longer find the page" are two different events. Many search engines collect writes and make them visible in batches. That step is called a **refresh**. Until it runs, a search reads the earlier picture of the index.

Say a delete is accepted at second 5 and the next refresh runs at second 20. For 15 seconds the index says "done" and still returns the page. So never take the acknowledgment as proof. Search for the page and see.

#### Step 5. Probe as people

A **probe** is a test read. Run it as two people after every change: one who should now be refused and one who should still be served. The second one matters as much as the first. A service that is broken and refuses everybody passes every refusal test.

Probe each copy by its own door. Search for the page. Ask the saved question. Click an old citation link. One clean copy tells you nothing about the others.

## Worked example

The program below simulates one page. It uses one small key for each user, and each key contains a user, a page version and a price. `("agent", "v1", 9)` means that the agent may see version 1 at $9. A production index often stores one shared copy with access filters. A permission change must still prevent every unauthorized read immediately.

In this exercise the authoritative set lists every currently valid combination of reader, page version and price. A read succeeds only when a stored combination also belongs to that set.

Before you read the table, predict two things. Ten seconds after the fare rises, what does the agent get? Fifty seconds after the contractor loses access, how many keys does each copy hold?

Follow one fare through search, the answer cache and the citation service. Each delay is measured from its own event.

| Event | What the reader can see immediately | Keys left in each store after cleanup |
| --- | --- | --- |
| Fare rises from $9 to $12 | The $9 copy fails the version check. | After 30 seconds, both the agent and contractor have a $12 entry for version 2. |
| Contractor loses access | Only the agent can read the $12 fare. | After 45 seconds, only the agent’s entry remains. |
| Page is withdrawn | Neither user can read the fare. | After 60 seconds, all three stores are empty. |

Work through the first two rows slowly.

1. **The fare rises.** The valid set becomes `("agent", "v2", 12)` and `("contractor", "v2", 12)`. Search still holds the two v1 keys. The agent reads. The stored key is `("agent", "v1", 9)`. It is not in the valid set, so the agent gets nothing for now. That is the answer to the first prediction. No price is better than a wrong price.
2. **Cleanup at 30 seconds.** Each copy is replaced with the two v2 keys. The agent reads again and gets $12.
3. **The contractor loses access.** The valid set shrinks to `("agent", "v2", 12)`. The contractor’s key is still stored in all three copies. A read finds it, looks for it in the valid set and withholds it. The agent still gets $12.
4. **Cleanup at 45 seconds.** The contractor’s key is removed. At 50 seconds each copy holds one key, the agent’s.

The simulation accepts updates that finish by the 60-second deadline and leaves late copies untouched for inspection. Probe both during and after cleanup. Existing screenshots or downloaded files are outside this contract.

These pieces of Python do the work.

| Code | What it means |
| --- | --- |
| `{(u, "v1", 9) for u in users}` | A set built by a loop. It holds one key for each user |
| `old.copy()` | A separate set with the same keys, so that changing one store leaves the others alone |
| `{k for k in store if k[0] == user and k in current}` | The read check. `k[0]` is the first item of a key, the user. Keep a stored key only if it belongs to this user and is valid now |
| `store.clear()` then `store.update(current)` | Empty the copy, then fill it with the valid keys. This is the cleanup |
| `s.isdisjoint(old)` | True when the two sets share nothing, so no old key is left |
| `all(... for s in copies)` | True when the test holds for every copy |
| `set()` and `not any(copies)` | An empty set, and a test that every copy is empty. Python treats an empty set as false |

An `assert` line stops the program if its condition is false. The probes are written as asserts. The program prints one line for each cleanup that met the deadline.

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Relying on a short lifetime for saved answers | A revoked reader keeps access until the timer runs out | Check permission and version on every read, and use the lifetime only as a backstop |
| Saving an answer without its sources | A page changes and nobody knows which answers repeat the old text | Store the page IDs and versions beside each answer |
| Testing only that the revoked user is refused | A service that is down for everyone passes the test | Pair each refusal with a reader who must still succeed |
| Checking search and forgetting the links | An old chat message still opens the withdrawn page | Send citation clicks through the same read check |
| Treating "delete accepted" as "delete visible" | The report says clean while searchers still find the page | Search for the page after the refresh and record that time |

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

### 1. Basic · Separate the two clocks

If a contractor loses permission now and cleanup takes 45 seconds, how long should the contractor still be able to read the page?

<details>
<summary>Check your reasoning</summary>

Zero seconds. The current permission list excludes the contractor immediately. The 45 seconds describe cleanup.

</details>

### 2. Intermediate · Miss the cleanup deadline

Allow ten minutes.

1. In a scratch copy, change only the deletion delay from 60 to 61 seconds. Predict what remains in search, the cache and the citation store.
2. Before the empty-store assertion, print `copies` and `[read(s, "agent", set()) for s in copies]`. Compare stored and visible data. Expect the original assertion to fail.
3. Retry deletion with `apply("retry", set(), 5)` before the assertion. Run again and write a short alert describing the original breach. Keep the original deadline unchanged.

<details>
<summary>Check your work</summary>

All three copies retain the agent key. Intersecting each with an empty current set yields zero visible results. Alert on the missed deadline, retry deletion and recheck every copy. Production verification needs measured timestamps and independent read probes.
The retry should report zero keys and restore the checks. It cannot undo the missed deadline. Record the first failure even when no stale response was visible.

</details>

### 3. Advanced · Audit a delivery log second by second

Allow 45 to 60 minutes. Use only the Python standard library. This exercise combines the revisions from DAT-07 with the two clocks.

A ferry line keeps two copies of its help pages: a search index and a store of saved answers. You have the source’s own history, the log of messages that reached each copy, and the list of answers that were saved. A message for `answers` means "remove every answer written from an older revision of this page".

```python
# When the source changed: (second, page, revision, text, or None if withdrawn)
SOURCE = [
    (0, "fares", 1, "Weekend fare is 9 dollars"),
    (0, "pets", 1, "Small dogs ride free"),
    (100, "fares", 2, "Weekend fare is 12 dollars"),
    (200, "pets", 2, None),
]
# When a message reached a copy: (second, copy, page, revision, text or None)
DELIVERIES = [
    (0, "search", "fares", 1, "Weekend fare is 9 dollars"),
    (0, "search", "pets", 1, "Small dogs ride free"),
    (130, "search", "fares", 2, "Weekend fare is 12 dollars"),
    (145, "answers", "fares", 2, None),
    (210, "search", "pets", 2, None),
    (225, "search", "pets", 1, "Small dogs ride free"),
    (275, "answers", "pets", 2, None),
]
# Answers saved for reuse: (second, name, {page: revision it was written from})
SAVED = [
    (50, "fare answer", {"fares": 1}),
    (60, "dog answer", {"fares": 1, "pets": 1}),
    (160, "dog answer", {"fares": 2, "pets": 1}),
]
DEADLINE, END = 60, 400
```

Replay seconds 0 to 400. An item is stale in a given second if any page behind it has moved to another revision or was withdrawn.

1. **Trust every message.** Apply each search message without looking at its revision. For each stored item, print its longest unbroken run of stale seconds and whether it met the 60-second deadline.
2. **Compare revisions.** Ignore a search message whose revision is not newer than the last one applied. Keep that number after a withdrawal. Print the same report.
3. **Add a read check.** Withhold any item whose sources are not current. Measure how long a stale item could be *shown*.
4. **Make the check cheaper.** Someone proposes that the read check reload its list of current pages only every 30 seconds, at seconds 0, 30, 60 and so on. Measure again.

Hand in the four reports and three sentences for the support lead: which deadline was missed and why, what the read check changed, and whether you accept the proposal in step 4.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data. Four pieces may be new.

| Code | What it means |
| --- | --- |
| `{name: s for name, s in answers.items() if ...}` | Copy the dictionary and keep only the entries that pass the test |
| `s.get(page, rev) >= rev` | The revision this answer used. If the answer never used the page, `get` returns `rev` itself and the answer stays |
| `second % guard_refresh` | The remainder of a division. Here it is the number of seconds since the last reload |
| `run.get(item, 0) + 1` | One more than the count so far, starting from 0 |

```python
def source_at(second):
    """Newest revision of each page at this second, or None if withdrawn."""
    pages = {}
    for when, page, rev, text in SOURCE:
        if when <= second:
            pages[page] = rev if text is not None else None
    return pages


def replay(check_revisions):
    """For each second, list what the copies hold as (copy, name, sources)."""
    search, newest, answers, history = {}, {}, {}, []
    for second in range(END + 1):
        for when, name, sources in SAVED:
            if when == second:
                answers[name] = sources
        for when, copy, page, rev, text in DELIVERIES:
            if when != second:
                continue
            if copy == "answers":  # remove answers written from an older revision
                answers = {name: s for name, s in answers.items()
                           if s.get(page, rev) >= rev}
            elif rev > newest.get(page, 0) or not check_revisions:
                newest[page] = rev  # kept after a withdrawal: the deletion marker
                search.pop(page, None)
                if text is not None:
                    search[page] = {page: rev}
        history.append([("search", n, s) for n, s in search.items()]
                       + [("answers", n, s) for n, s in answers.items()])
    return history


def current(sources, pages):
    return all(pages[page] == rev for page, rev in sources.items())


def longest_stretch(history, guard_refresh=None):
    """Longest run of seconds in which each stale item could be shown.

    guard_refresh None: no check at read time. 0: ask the source on every read.
    30: the check uses a list of current pages that it reloads every 30 seconds.
    """
    run, worst = {}, {}
    for second, held in enumerate(history):
        shown = set()
        for copy, name, sources in held:
            if guard_refresh is not None:
                age = second % guard_refresh if guard_refresh else 0
                if not current(sources, source_at(second - age)):
                    continue  # the guard withholds it
            if not current(sources, source_at(second)):
                shown.add((copy, name))
        run = {item: run.get(item, 0) + 1 for item in sorted(shown)}
        for item, length in run.items():
            worst[item] = max(worst.get(item, 0), length)
    return worst


for check in (False, True):
    print("revision check", "on" if check else "off")
    for (copy, name), length in sorted(longest_stretch(replay(check)).items()):
        verdict = "missed" if length > DEADLINE else "ok"
        print(f"  {copy} {name}: {length} s, {verdict}")
history = replay(True)
print("guard asks the source:", longest_stretch(history, 0))
print("guard reloads every 30 s:", longest_stretch(history, 30))
```

```text
revision check off
  answers dog answer: 75 s, missed
  answers fare answer: 45 s, ok
  search fares: 30 s, ok
  search pets: 176 s, missed
revision check on
  answers dog answer: 75 s, missed
  answers fare answer: 45 s, ok
  search fares: 30 s, ok
  search pets: 10 s, ok
guard asks the source: {}
guard reloads every 30 s: {('answers', 'dog answer'): 20, ('answers', 'fare answer'): 20, ('search', 'fares'): 20, ('search', 'pets'): 10}
```

A correct result has these features.

- **Late message.** With no revision check, the pets page is removed at second 210 and comes back at 225. It stays until the end of the log, 176 seconds. With the check on, only the 10 seconds from 200 to 209 remain.
- **The hidden dependency.** The first dog answer goes away at 145, although its question is about dogs, because it also quoted the fare. The report cannot show you a mistake here, because the later 75-second run hides it. Look at what your `answers` copy holds at second 150. It should be empty. If the dog answer is still there, you compared only the page named in the question.
- **The missed deadline.** The second dog answer goes stale at 200 and is removed at 275. That is 75 seconds, so the deadline was missed in both runs. The revision check cannot help, because the message itself was late.
- **Read check.** When it asks the source on every read, no stale item is ever shown. The cleanup breach still has to be reported.
- **The cheaper check.** The list loaded at second 90 is used until 119, so the old fare is shown for 20 seconds. The page withdrawn at 200 is shown until the reload at 210. The guard has become a copy too. Reject the proposal for permissions and withdrawals, or get the customer to accept a written limit of 30 seconds.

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

Tell the support lead what the evidence shows: withdrawn pages are refused at once, and stored copies are gone within 60 seconds. Say what the promise does not cover, such as screenshots and downloaded files. The support lead owns the list of links to retest. Search operations owns the alert.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**One entry has a life.** It helps to give each stored item a state and to count how many sit in each.

```mermaid
stateDiagram-v2
    [*] --> Current
    Current --> Obsolete: source changes
    Obsolete --> Removed: cleanup arrives
    Obsolete --> Overdue: deadline passes
    Overdue --> Removed: retry succeeds
    Removed --> [*]
```

The diagram shows a stored item that starts as current. A change at the source makes it obsolete. Usually the cleanup removes it. If the deadline passes first, it is overdue until a retry succeeds. The read check withholds it in both the obsolete and the overdue state. The number to alert on is the age of the oldest obsolete item.

**Search products leave part of this to you.** These behaviors come from the official documentation, opened on 25 December 2026. Look up the version you run, because defaults change.

| Product | Documented behavior | What it means for you |
| --- | --- | --- |
| Elasticsearch | By default [a write returns before the change is visible](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/refresh-parameter). A request can wait for the next refresh with `refresh=wait_for` | Use the waiting option for withdrawals, then probe |
| Elasticsearch | It can compare your own revision numbers through an [external version](https://www.elastic.co/docs/api/elasticsearch/operation/operation-delete). After a delete it remembers the number for the time set in [`index.gc_deletes`](https://www.elastic.co/docs/reference/elasticsearch/index-settings/index-modules), 60 seconds by default | A message delayed by two minutes can bring a page back. This is the field case with a shorter clock |
| Azure AI Search, which Microsoft’s pages now also call Foundry IQ, for files in Azure Storage | Its [indexer notices changed files automatically and does not track deleted ones](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted). You set up a soft delete policy, and you must do it before the first run | Test a deletion on day one |
| Amazon Bedrock Knowledge Bases | After you add, change or remove files [you must sync the data source](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-data-source-sync-ingest.html). A sync processes only what changed | The gap between syncs is your cleanup time |

**Permissions go stale too.** A read check is only as fresh as the permission data behind it, as step 4 of the Advanced exercise shows. Large systems copy permission lists around the world for speed. Google’s paper on [Zanzibar](https://www.usenix.org/conference/atc19/presentation/pang), its shared permission service, describes how checks respect the order of changes. If you remove a person and then add new content, an old permission list must not be used to show them the new content.

**There are more copies than you think.** Ask about chat history, email notifications, exports, the browser’s own cache, logs and backups. Some must be kept. The customer’s legal or compliance team decides how long, and the read check cannot reach a file that somebody downloaded.

**Team habits that prevent surprises.**

- Keep a list of every copy, with its owner, its cleanup method and its deadline. Adding a copy means adding a row.
- Keep one test page for the purpose. Every hour, publish it, change it, withdraw it, and measure both clocks through every door.
- Compare the whole index with the source once a day. Messages do get lost, and a comparison finds what no message will ever fix.
- Practice the urgent withdrawal by hand before you need it.

**Where this lesson’s version breaks.** The simulation asks the source on every read at no cost. In production that adds time to each request, so teams check a few results in one call. They also separate a change of wording from a change of access, so that revoking one person does not hide the page from everyone until the index catches up.

### A real case

In February 2025 the security company Lasso published [Wayback Copilot](https://www.lasso.security/blog/lasso-major-vulnerability-in-microsoft-copilot). Its researchers had found that Microsoft Copilot could return content from one of their own private code repositories. The repository had been public on GitHub for a short time by mistake. GitHub now answered "not found", as it should. But Bing had indexed the page while it was public and kept a cached copy, and Copilot could still draw on it.

They then looked for others. They listed repositories that were public at some point in 2024 and no longer were, and searched Bing’s cache for them. By Lasso’s own count, that recovered data from 20,580 repositories and affected 16,290 organizations. Treat both as the company’s figures. TechCrunch [reported the findings](https://techcrunch.com/2025/02/26/thousands-of-exposed-github-repositories-now-private-can-still-be-accessed-through-copilot/) the same week. Amazon told it that AWS was not affected. Lasso removed its references to AWS on legal advice and said it stood by the research.

According to Lasso, Microsoft rated the issue low severity and called the caching acceptable. Even so, the links to cached pages had disappeared from Bing by December 2024. Lasso then tested again. People could no longer open the cached pages, but Copilot could still answer from them.

You can see this lesson’s parts in the story. The source changed at once. The copy in another company’s index did not. One door was closed and another stayed open, which only a probe through each door reveals. GitHub’s own checks could not protect the copy, because it belonged to someone else. So treat anything that was public, even briefly, as copied. Lasso advised the affected companies to replace the exposed keys.

### Project task

Build a small help center that can prove a withdrawal. Allow 60 to 120 minutes. You need only Python and SQLite. The work prepares you for [CAP-02](../CAP-02/README.md), where a saved result must never bypass current permissions.

Use two database files. `source.db` holds `pages` (page, revision, text, time changed) and `access` (page, person). `copies.db` holds `search` (page, revision, text) and `answers` (question, sources as JSON, reply). Write six one-line pages and two people, Ana and Ben.

1. **Build the basic version.** Write `publish`, which raises the page’s revision by one, saves the time and stores `NULL` as the text of a withdrawn page. Write `sync`, which copies newer revisions into `search` with the conditional upsert from [DAT-07](../DAT-07/README.md#how-it-works), the one that ends in `WHERE excluded.rev > ...`. It also deletes answers written from older revisions. It returns the number of rows it changed in `search`.
   *Acceptance check:* the first sync reports 6 and a second reports 0. Edit one page, withdraw one and add one. The next sync reports 3 and the one after it 0.
2. **Extend it.** Add three ways in, one function each: search for a word, ask a saved question and open a citation by page and revision. Send all three through one read check against `source.db`. Let Ana and Ben both read the fare page, save an answer from it, then remove Ben from `access` and do **not** sync.
   *Acceptance check:* Ben is refused by all three functions and Ana is served by all three. A direct query on `copies.db` still finds the passage and the answer, which proves that the check did the work.
3. **Harden it.** Write `pending(now)`, which lists every page whose copies are behind the source, oldest first, with its age in seconds. Pass the time in as a number so that tests do not wait. Then deliver revision 1 of the withdrawn page again. One trap to look for: `pages` keeps only the time of the latest change, so a second edit before the sync makes an old problem look new. If you want the true age, keep one row for each change.
   *Acceptance check:* 75 seconds after an edit with no sync, `pending` names the page with age 75 and your 60-second alert fires. After a sync the list is empty. The late revision 1 changes no row, and searching for a word from the withdrawn page finds nothing even with the read check switched off.

### Keep learning

- [Near real-time search](https://www.elastic.co/docs/manage-data/data-store/near-real-time-search) in the Elasticsearch documentation. A one-page explanation of why a stored change is not searchable at once. Suits an Intermediate reader.
- [Changed and deleted blobs](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted) from Microsoft. Read the opening section to see how a product handles deletions, and what goes wrong if you turn that on late. Suits an Intermediate reader.
- [Document-level access control](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview) from Microsoft. Read how permissions travel from the source into the index, and ask of each approach how a revocation gets there. Suits an Advanced reader.
- [Zanzibar: Google’s Consistent, Global Authorization System](https://www.usenix.org/conference/atc19/presentation/pang), USENIX 2019. Read the introduction and section 2.2 on the "new enemy" problem, which covers a stale permission meeting new content. The paper and the talk are free. Suits an Advanced reader.

## Sources

- [Elasticsearch refresh guide](https://github.com/elastic/elasticsearch/blob/3e8a8bd1888e8d46ae0a4770648f1ef35295e5f9/docs/reference/elasticsearch/rest-apis/refresh-parameter.md#L10-L28) explains when changes become searchable and the cost of immediate refresh.
- [Redis DEL reference](https://github.com/redis/docs/blob/4233ea4cfc4b81081243da27aac04a8ac6070e7b/content/commands/del.md) describes explicit key removal and repeated deletion of missing keys.
- [Elasticsearch delete operation](https://www.elastic.co/docs/api/elasticsearch/operation/operation-delete) and [index settings](https://www.elastic.co/docs/reference/elasticsearch/index-settings/index-modules) support the external version comparison and the 60-second default of `index.gc_deletes`.
- [Azure AI Search change and delete detection](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted) states that deletions are not detected without a policy.
- [Amazon Bedrock Knowledge Bases sync](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-data-source-sync-ingest.html) describes incremental syncs and what happens to deleted documents.
- [Lasso Security](https://www.lasso.security/blog/lasso-major-vulnerability-in-microsoft-copilot) and [TechCrunch, 26 February 2025](https://techcrunch.com/2025/02/26/thousands-of-exposed-github-repositories-now-private-can-still-be-accessed-through-copilot/) are the basis of the real case. The figures are Lasso’s own.

---

[← Citations, abstention and permissions](../RET-04/README.md) · [Search and retrieval](../../topics/RET.md) · [Natural language to SQL →](../RET-06/README.md)
