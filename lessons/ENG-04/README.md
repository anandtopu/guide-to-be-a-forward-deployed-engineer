# ENG-04 · Graphs, intervals and state

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Prerequisites ENG-03**. Use dictionaries and sets with Python 3.10+. The import scheduler runs entirely in memory.

## Scenario

An operator adds a rule requiring tickets before assignments. A second rule requires assignments before tickets. Both jobs now wait forever, and the warehouse still needs its independent stock report.

## How it works

```mermaid
flowchart LR
    Accounts --> Tickets
    Tickets --> Assignments
    Assignments --> Tickets
    Stock --> Report
```

A directed edge points from a prerequisite to a dependent job. Tickets and assignments form a **cycle**, a path back to the starting job. Stock and report have no path into that loop. Store prerequisites with each job so the scheduler can ask what is ready now.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Mark the jobs with no prerequisites before looking at the result. Each round represents a wave of imports. Here every runnable import succeeds immediately.

Run the example from the guide root with `python3 tools/example.py ENG-04`.

<!-- run-example -->
```python
from graphlib import CycleError, TopologicalSorter

def plan(deps):
    sorter = TopologicalSorter(deps)
    cycle = []
    try:
        sorter.prepare()
    except CycleError as error:
        cycle = error.args[1]
    waves = []
    while sorter.is_active():
        ready = sorted(sorter.get_ready())
        waves.append(ready)
        sorter.done(*ready)
    return waves, cycle

jobs = {"accounts": [], "tickets": ["accounts", "assignments"],
        "assignments": ["tickets"], "stock": [], "report": ["stock"]}
waves, cycle = plan(jobs)
assert waves == [["accounts", "stock"], ["report"]]
assert cycle[0] == cycle[-1] and set(cycle) == {"tickets", "assignments"}
print("Ready waves", waves)
print("Circular dependency involving", sorted(set(cycle)))

jobs["tickets"] = ["accounts"]
fixed, cycle = plan(jobs)
assert fixed == [["accounts", "stock"], ["report", "tickets"], ["assignments"]]
assert not cycle
print("Repaired", fixed)
```

```text
Ready waves [['accounts', 'stock'], ['report']]
Circular dependency involving ['assignments', 'tickets']
Repaired [['accounts', 'stock'], ['report', 'tickets'], ['assignments']]
```

`prepare` identifies the cycle. Catch that specific error to keep draining safe work. Only mark a real import done after its success is confirmed.

## Practice

Take eight minutes. Add `"billing": ["tickets"]` before the first run. List blocked jobs and actual cycle members separately. Predict billing's wave after repair, then update the assertion.

<details>
<summary>Check your work</summary>

Billing waits behind the cycle without belonging to it. After repair it runs beside assignments in the third wave. If billing appears sooner, inspect the direction of its edge. Print `cycle` before repair to trace the loop in order.

</details>

## Interview

In four minutes explain what changes if stock fails. Award one point each for holding report, allowing independent accounts to finish and distinguishing a failed dependency from a circular one.

## Handoff

“The stock report can proceed. The integration owner should verify that tickets can be created without initial assignments before removing that prerequisite.”

## Sources

- [Python graphlib](https://github.com/python/cpython/blob/3.12/Doc/library/graphlib.rst) documents how ready jobs can still be read after cycle detection.
- [CPython scheduler source](https://github.com/python/cpython/blob/3.12/Lib/graphlib.py) shows when completed nodes release successors.
