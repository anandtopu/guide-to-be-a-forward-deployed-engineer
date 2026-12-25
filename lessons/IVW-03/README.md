# IVW-03 · Learning and debugging live

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · ENG-06**. Know how to reduce a bug to a small test and read Python functions. Use Python 3.10+ offline.

## Scenario

An unfamiliar reporting utility counts deliveries by depot. It works on the morning file. After a second file is appended, some deliveries disappear from the report. Take 30 minutes to diagnose the problem aloud.

## How it works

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

1. **Minutes 0–5.** Read `original` below. Predict totals for grouped and interleaved input. Cover the remainder of the example.
2. **Minutes 5–12.** Reproduce the loss with three strings. Print each key and group size before constructing the dictionary.
3. **Minutes 12–18.** Read the linked library section about consecutive keys. Explain why each group must be consumed before advancing.
4. **Minutes 18–24.** Fix the issue without relying on file ordering. Compare against the worked solution.

Run the example from the guide root with `python3 tools/example.py IVW-03`.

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

## Practice

**Minutes 24–28.** The maintainer wants to retain `groupby`. Write a one-line correction and compare it to the counter on a large unsorted file. Add an empty-file check.

<details>
<summary>Check your work</summary>

`original(sorted(rows))` groups equal strings together, and `original([])` returns an empty dictionary. Sorting materializes input and usually costs more than one counting pass. A counter retains one entry per distinct depot. If a test unexpectedly reports zero groups, verify whether an earlier inspection consumed a generator.

</details>

## Interview

**Two minutes.** **Minutes 28–30.** The client asks whether last month's totals are safe. Score one point for each item.

- Give the minimal failing order.
- Explain adjacent runs and replacement.
- Present a passing regression.
- Name the historical uncertainty.

## Handoff

Tell reporting operations to reconcile source counts with prior totals and regenerate affected dates. Repeated depot names still require a separate decision about case and spelling.

## Sources

- [Python itertools documentation](https://github.com/python/cpython/blob/3.12/Doc/library/itertools.rst) explains consecutive keys and the underlying shared iterator.
- [CPython iterator tests](https://github.com/python/cpython/blob/3.12/Lib/test/test_itertools.py) demonstrate empty inputs, grouping by keys and advancing past groups.
