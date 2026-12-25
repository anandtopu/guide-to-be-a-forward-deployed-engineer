# IVW-03 · Learning and debugging live

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 3 of 8

**30 minutes** · Intermediate · Builds on [ENG-06](../ENG-06/README.md)

**Goal.** Reproduce a disappearing count with three records, then explain the fix and its limits.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how to reduce a bug to a small test and read Python functions. Use Python 3.10+ offline.

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

A **run** is an uninterrupted stretch of equal values. Think of passing red, red, blue, red houses on a street. You see three red houses in two separate runs. An operation that reports one count per run can give you two different counts for red.

## Scenario

An unfamiliar reporting utility counts deliveries by depot. It works on the morning file. After a second file is appended, some deliveries disappear from the report. Take 30 minutes to diagnose the problem aloud.

### How it works

The utility uses Python's `itertools.groupby`. Before reading the reference, predict what happens to the two North records in a North, South, North sequence. Does the library collect every occurrence or just one adjacent run?

```mermaid
flowchart LR
    A[Alternating depot names] --> B[Inspect yielded groups]
    B --> C[Compare with documentation]
    C --> D[Fix ordering or use a counter]
    D --> E[Repeat with several input orders]
```

Inspect the intermediate groups before changing the file reader. If all input rows appear there, the fault lies later. A dictionary assignment with an existing key replaces the prior value.

## Worked example

1. **Minutes 0–5.** Predict totals for North, North, South and then North, South, North. Use this implementation.

   ```python
   from itertools import groupby

   def original(rows):
       return {key: len(list(group)) for key, group in groupby(rows)}
   ```
2. **Minutes 5–12.** Reproduce the loss with three strings. Print each key and group size before constructing the dictionary.
3. **Minutes 12–18.** Trace the groups by hand or read the linked library section. The runs share one input iterator. Moving to the next run consumes any unread items in the previous one. Explain why each group must be consumed before advancing.
4. **Minutes 18–24.** Fix the issue without relying on file ordering. Compare against the worked solution.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-03`.

<!-- run-example -->
```python
from itertools import groupby
from collections import Counter

def original(rows):
    return {key: len(list(group)) for key, group in groupby(rows)}

rows = ["North", "South", "North"]
expected = {"North": 2, "South": 1}
print([(key, list(group)) for key, group in groupby(rows)])
print("original", original(rows))
print("fixed", dict(Counter(rows)))
assert original(sorted(rows)) == expected
assert original(rows) != expected
assert Counter(iter(rows)) == expected
assert Counter([]) == {}
assert sum(Counter(rows).values()) == len(rows)
```
```text
[('North', ['North']), ('South', ['South']), ('North', ['North'])]
original {'North': 1, 'South': 1}
fixed {'North': 2, 'South': 1}
```

</details>

## Practice

### 1. Catch the overwrite

Trace the original function with East, East, West, East. Write each key and run length. Compare the sum of the final dictionary values with the row count.

<details>
<summary>Check your answer</summary>

The runs are (East, 2), (West, 1), (East, 1). The last East count replaces the first. The final total is 2 even though there are 4 rows.

</details>

### 2. Fix the original function under a constraint

**Minutes 24–28.** The maintainer wants to retain `groupby`. Write a one-line correction and compare it to the counter on a large unsorted input such as `rows = ["East", "West", "East"] * 10_000`. Add an empty-file check.

<details>
<summary>Check your work</summary>

`original(sorted(rows))` groups equal strings together, and `original([])` returns an empty dictionary. Sorting materializes input and usually costs more than one counting pass. A counter retains one entry per distinct depot. If a test unexpectedly reports zero groups, verify whether an earlier inspection consumed a generator.

</details>

## Quiz

1. What does Python’s itertools.groupby collect together?
   - A. Adjacent values with the same key
   - B. Every value with the same key across all files
   - C. All values after sorting internally

2. Which input exposes the bug in a dictionary built from run lengths?
   - A. North, North, South
   - B. North, South, North
   - C. North, North, North

3. For an unsorted stream, what does a Counter need to retain to count each depot?
   - A. One count per distinct depot
   - B. Only the current run
   - C. Every delivery in arrival order

<details>
<summary>Answers and explanations</summary>

1. **A** — A key change starts another run. The input order is preserved.
2. **B** — The second North run writes to a key that already exists.
3. **A** — It updates a running count for each key as new records arrive.

</details>

## Interview

**Minutes 28–30.** The client asks whether last month's totals are safe. Score one point for each item.

- Give the minimal failing order.
- Explain adjacent runs and replacement.
- Present a passing regression.
- Name the historical uncertainty.

## Handoff

Tell reporting operations to reconcile source counts with prior totals and regenerate affected dates. Repeated depot names still require a separate decision about case and spelling.

## Sources

- [Python itertools documentation](https://github.com/python/cpython/blob/3.12/Doc/library/itertools.rst) explains consecutive keys and the underlying shared iterator.
- [CPython iterator tests](https://github.com/python/cpython/blob/3.12/Lib/test/test_itertools.py) demonstrate empty inputs, grouping by keys and advancing past groups.

---

[← Practical coding and SQL](../IVW-02/README.md) · [Interview practice](../../topics/IVW.md) · [System design at a whiteboard →](../IVW-04/README.md)
