# ENG-04 · Graphs, intervals and state

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 4 of 8

**30 minutes** · Intermediate · Builds on [ENG-03](../ENG-03/README.md)

**Goal.** Schedule work that can finish, identify a circular dependency and explain which other tasks must wait.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use dictionaries and sets with Python 3.10+. The import scheduler runs entirely in memory.

## Key idea

A baker can weigh flour while the oven heats. Mixing waits for the flour. Baking waits for both the mixed batter and a hot oven. The order of these tasks comes from prerequisites.

A **graph** represents each job as a point and each requirement as an arrow. A job moves from waiting to ready when all its prerequisites finish. Even if tasks can overlap in time, they may still compete for the same oven.

## Scenario

An operator adds a rule requiring tickets before assignments. A second rule requires assignments before tickets. Both jobs now wait forever, and the warehouse still needs its independent stock report.

### How it works

```mermaid
flowchart LR
    Accounts --> Tickets
    Tickets --> Assignments
    Assignments --> Tickets
    Stock --> Report
```

A directed edge points from a prerequisite to a dependent job. Tickets and assignments form a **cycle**, a path back to the starting job. Stock and report have no path into that loop. Store prerequisites with each job so the scheduler can ask what is ready now.

## Worked example

Accounts and stock can start immediately. The report requires stock. Tickets require accounts and assignments, while assignments require tickets.

| Wave | With the cycle | After removing the requirement for assignments before tickets |
| --- | --- | --- |
| 1 | Accounts and stock | Accounts and stock |
| 2 | Report | Report and tickets |
| 3 | Blocked on tickets and assignments | Assignments |

Each wave contains jobs ready together. Here they all finish successfully. The original cycle blocks two imports but leaves the stock report available. The repaired order lets a ticket exist before its first assignment.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-04`.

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

</details>

`prepare` identifies the cycle. Catch that specific error so `get_ready` can still return independent jobs. A valid order with each prerequisite first is a **topological order**. Only mark a real import done after its success is confirmed.

## Practice

### 1. Quick check

The tickets job is blocked. Should stock and report both run immediately? Name the first step available to the stock team.

<details>
<summary>Check your answer</summary>

Stock can run immediately. Report still needs stock to finish. Independence from a broken branch does not remove the dependencies within the healthy branch.

</details>

### 2. Add a job downstream of a cycle · 8 minutes

1. Insert `jobs["billing"] = ["tickets"]` immediately before `waves, cycle = plan(jobs)`. Draw the extra arrow on paper.
2. List jobs that cannot run and circle only the ones on the loop. Print `cycle` before the repair to check the route.
3. Predict the new final wave after repair. Update the `fixed` assertion and run the script. Keep the two independent jobs in the first wave.

<details>
<summary>Check your work</summary>

Billing waits behind the cycle without belonging to it. After repair it runs beside assignments in the third wave. If billing appears sooner, inspect the direction of its edge. Print `cycle` before repair to trace the loop in order. The final wave should be `["assignments", "billing"]`. If both jobs require the same exclusive resource for overlapping time intervals, run one after the other even though both are ready.

</details>

## Quiz

1. What does `"report": ["stock"]` mean in this model?
   - A. Report and stock must start together
   - B. Report waits for stock
   - C. Stock waits for report

2. A job depends on a cycle, but no member of the cycle depends on that job. How should it appear?
   - A. As another member of the loop
   - B. As finished because it is outside the loop
   - C. As blocked by the loop

3. Two independent imports each need the only scanner from 09:00 to 09:10. What changes?
   - A. A resource check must prevent the overlap
   - B. Mark both done when they request the scanner
   - C. Add a dependency in each direction

<details>
<summary>Answers and explanations</summary>

1. **B** — The dictionary lists prerequisites on the right of each job name.
2. **C** — A downstream job can be unable to start even though no path leads back to it.
3. **A** — Readiness expresses dependency order. Scheduling also has to respect limited resources.

</details>

## Interview

In four minutes explain what changes if stock fails. Award one point each for holding report, allowing independent accounts to finish and distinguishing a failed dependency from a circular one.

## Handoff

“The stock report can proceed. The integration owner should verify that tickets can be created without initial assignments before removing that prerequisite.”

## Sources

- [Python graphlib](https://github.com/python/cpython/blob/3.12/Doc/library/graphlib.rst) documents how ready jobs can still be read after cycle detection.
- [CPython scheduler source](https://github.com/python/cpython/blob/3.12/Lib/graphlib.py) shows when completed nodes release successors.

---

[← Collections, algorithms and complexity](../ENG-03/README.md) · [Software engineering](../../topics/ENG.md) · [Unit, integration and contract tests →](../ENG-05/README.md)
