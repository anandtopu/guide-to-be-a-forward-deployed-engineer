# ENG-03 · Collections, algorithms and complexity

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 30 minutes · Prerequisites ENG-02**. Use Python 3.10+ lists and dictionaries offline. The input has already passed validation.

## Scenario

Dispatch can staff only three queues per customer. Each incoming event counts as one unit of work. A previous report changed winners whenever two queues tied and the input file arrived in a different order.

## How it works

```mermaid
flowchart LR
    A[Events] --> B[Group by account]
    B --> C[Count per queue]
    C --> D[Rank within account]
    D --> E[Take three]
```

A dictionary separates accounts. A counter per account turns repeated queue names into one count each. Rank by **descending count, then ascending queue name**. A Python tuple compares its first field first, so using a negative count makes the busiest queue sort first. Assume lowercase queue codes.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Predict which of the three single-event queues will miss the cutoff. The first implementation fully sorts the counts. The second uses a heap, a structure that can keep the best few entries seen so far.

Run the example from the guide root with `python3 tools/example.py ENG-03`.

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

For one account with `n` events and `q` queues, counting costs expected O(n) time and O(q) memory. Sorting takes O(q log q) time. A heap with small fixed `k` uses O(q log k) selection time for `k ≥ 2` and O(k) extra entries. Both retain the counters.

## Practice

In five minutes add a second A/mail event. Write the new shortlist before rerunning. Update both expected results. Try reversing input with the queue-name tie rule removed.

<details>
<summary>Check your work</summary>

A gets lift 2, mail 2, desk 1. B stays unchanged. Without a tie rule, first appearance can decide which one-event queue wins. Compare both input orders.

</details>

## Interview

Take three minutes. Score one point each for explaining account separation, naming a deterministic tie rule and choosing a full sort when nearly every queue must be returned.

## Handoff

“Dispatch gets a repeatable shortlist. The lead should confirm that event volume reflects workload before allocating shifts.”

## Sources

- [Python collections](https://github.com/python/cpython/blob/3.12/Doc/library/collections.rst) shows how Counter counts repeated values.
- [Python heapq](https://github.com/python/cpython/blob/3.12/Doc/library/heapq.rst) compares small selections with full sorting.
