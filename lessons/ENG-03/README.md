# ENG-03 · Collections, algorithms and complexity

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 3 of 8

**30 minutes** · Beginner · Builds on [ENG-02](../ENG-02/README.md)

**Goal.** Rank the busiest queues for each account and prove the result stays the same when the order of events changes.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ lists and dictionaries offline. The input has already passed validation.

## Key idea

A library wants the two most borrowed books. Blue has nine loans, Amber seven and Green seven. Counting tells us Blue wins. It leaves two candidates for the second place. If the library agrees to sort ties alphabetically, Amber wins even when Green was scanned first.

The choice of what to count and how to break ties belongs in the report specification. The choice of how to compute it can change as data grows.

## Scenario

Dispatch can staff only three queues per customer. Each incoming event counts as one unit of work. A previous report changed winners whenever two queues tied and the input file arrived in a different order.

### How it works

```mermaid
flowchart LR
    A[Events] --> B[Group by account]
    B --> C[Count per queue]
    C --> D[Rank within account]
    D --> E[Take three]
```

A dictionary separates accounts. A counter per account turns repeated queue names into one count each. Rank by **descending count, then ascending queue name**. A Python tuple compares its first field first, so using a negative count makes the busiest queue sort first. Assume lowercase queue codes.

## Worked example

Account A sends five events in order, for lift, gate, lift, desk and mail. Account B sends one mail event.

1. Count separately. A has two lift events and one each for gate, desk and mail. B has one mail event.
2. Rank by count, then alphabetically for ties. Lift wins first place for A. Desk and gate take the two remaining places ahead of mail.
3. Repeat with the events reversed. A still gets lift, desk and gate. B still gets mail.

The first implementation sorts all counts. The second uses a **heap**, a structure that can keep just the best few entries during selection. Both must produce those same shortlists.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-03`.

<!-- run-example -->
```python
from collections import Counter, defaultdict
from heapq import nsmallest

events = [("A", q) for q in "lift gate lift desk mail".split()]
events += [("B", "mail")]

def report(rows, k, use_heap):
    counts = defaultdict(Counter)
    for account, queue in rows:
        counts[account][queue] += 1

    def rank(item):
        queue, count = item
        return -count, queue

    result = {}
    for account, queues in counts.items():
        if use_heap:
            result[account] = nsmallest(k, queues.items(), key=rank)
        else:
            result[account] = sorted(queues.items(), key=rank)[:k]
    return result

expected = {"A": [("lift", 2), ("desk", 1), ("gate", 1)], "B": [("mail", 1)]}
assert report(events, 3, False) == expected
assert report(reversed(events), 3, True) == expected
assert report([], 3, True) == {}
print(report(events, 3, True))
```

```text
{'A': [('lift', 2), ('desk', 1), ('gate', 1)], 'B': [('mail', 1)]}
```

</details>

**Big O** describes how work or memory grows with input size. O(n) means doubling the input roughly doubles the work. The symbol `k` is the requested number of results.

For one account with `n` events and `q` queues, counting costs expected O(n) time and O(q) memory. Sorting takes O(q log q) time. A heap with small fixed `k` uses O(q log k) selection time for `k ≥ 2` and O(k) extra entries. Both retain the counters.

## Practice

### 1. Quick check

If B has only one queue and the report asks for three, which queues should B’s supervisor see?

<details>
<summary>Check your answer</summary>

Only B’s mail queue qualifies. Three is the maximum for each account. Filling empty slots from A would mix customers’ work.

</details>

### 2. Test both ranking methods under a tie · 6 minutes

1. Add `events.append(("A", "mail"))` below the existing B event. Count each queue on paper and write the new top three in order.
2. Update A’s list in `expected` and run the script. Both assertions use that same expected ranking.
3. Change `return -count, queue` to `return -count`. Print both reports before the assertions and run again. Compare all three positions. Restore the tie rule.

<details>
<summary>Check your work</summary>

A gets lift 2, mail 2, desk 1. B stays unchanged. Without a tie rule, first appearance can decide which one-event queue wins. Compare both input orders. For A the forward order becomes lift, mail, gate. The reversed input produces mail, lift, desk. Comparing just the counts can hide this difference.

</details>

## Quiz

1. Why group by account before ranking?
   - A. To make all queue names globally unique
   - B. To remove duplicate names from the input before counting
   - C. To count each customer’s workload independently

2. Why can `nsmallest` find the busiest queues here?
   - A. It uses the last field of the ranking key first
   - B. A larger count produces a smaller negative number
   - C. It switches to descending order for tuples

3. What extra memory is still needed when the result contains only three queues?
   - A. Only three independent counters per account
   - B. One copy of every raw input row
   - C. A counter for every distinct queue in each account

<details>
<summary>Answers and explanations</summary>

1. **C** — The same queue name can have different workloads under different customers.
2. **B** — A count of 8 maps to −8, which sorts before −3.
3. **C** — The heap limits selection space, while the exact counts here are built first for every queue.

</details>

## Interview

Take three minutes. Score one point each for explaining account separation, naming a deterministic tie rule and choosing a full sort when nearly every queue must be returned.

## Handoff

“Dispatch gets a repeatable shortlist. The lead should confirm that event volume reflects workload before allocating shifts.”

## Sources

- [Python collections](https://github.com/python/cpython/blob/3.12/Doc/library/collections.rst) shows how Counter counts repeated values.
- [Python heapq](https://github.com/python/cpython/blob/3.12/Doc/library/heapq.rst) compares small selections with full sorting.

---

[← Python, files and data validation](../ENG-02/README.md) · [Software engineering](../../topics/ENG.md) · [Graphs, intervals and state →](../ENG-04/README.md)
