# INT-05 · Synchronization and reconciliation

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Prerequisites INT-03, DAT-07**. Use Python 3.10+ dictionaries and sets. You know how to apply changes by key. This offline exercise compares one account at one agreed snapshot time.

## Scenario

A help desk missed a webhook during maintenance. A manager also edited a local title while the source team changed it remotely. Repair the missing row without erasing either person's work.

## How it works

```mermaid
flowchart LR
    Base[Last agreed copy] --> Compare
    Local --> Compare
    Source --> Compare
    Compare --> Repair
    Compare --> Review
    Compare --> Keep
```

**Reconciliation** compares the current stores against their last agreed values. When local still matches the baseline, apply the source change. If only local changed, keep it pending publication. If both changed differently, record a conflict. Absence here is meaningful only because the source export is complete and scoped to the same account.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. The letters are ticket IDs. Predict which titles will remain untouched. An operator note lives outside this comparison because only the local team owns it.

Run the example from the guide root with `python3 tools/example.py INT-05`.

<!-- run-example -->
```python
base = {"A": "Door", "B": "Fan", "C": "Lamp", "D": "Gate"}
local = {"A": "Door", "B": "Fan", "C": "Bulb", "D": "Ramp"}
source = {"A": "Hinge", "C": "Switch", "D": "Gate", "E": "Desk"}

def reconcile(base, local, source):
    result = local.copy()
    actions = {}
    for key in sorted(base.keys() | local.keys() | source.keys()):
        old, here, there = base.get(key), local.get(key), source.get(key)
        if here == there:
            continue
        if here != old:
            actions[key] = "pending" if there == old else "review"
        elif there is None:
            del result[key]
            actions[key] = "remove"
        else:
            result[key] = there
            actions[key] = "copy"
    return result, actions

fixed, actions = reconcile(base, local, source)
assert fixed == {"A": "Hinge", "C": "Bulb", "D": "Ramp", "E": "Desk"}
assert actions["C"] == "review" and actions["E"] == "copy"
again, pending = reconcile(base, fixed, source)
assert again == fixed and pending == {"C": "review", "D": "pending"}
print(actions)
```

```text
{'A': 'copy', 'B': 'remove', 'C': 'review', 'D': 'pending', 'E': 'copy'}
```

## Practice

Spend seven minutes simulating an export interrupted before E arrived. Explain why dropping rows from a partial export is risky.

<details>
<summary>Check your work</summary>

E cannot be repaired. Even B's deletion becomes uncertain. Stop before reconciliation until all pages arrive or require explicit deletion markers. Never advance a shared checkpoint over unresolved edits.

</details>

## Interview

Take four minutes. Award one point each for preserving C, identifying the missing baseline risk and proving repeat runs leave repaired rows unchanged.

## Handoff

“E is restored in the simulation. Support should review C and approve D's local edit before sync resumes.”

## Sources

- [Microsoft Graph delta overview](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-overview.md) distinguishes page continuation, completion and resynchronization.
- [Microsoft Graph user examples](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-users.md) show explicit removal markers.
- [dbt incremental guidance](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/build/incremental-models.md) explains updating records with a stable unique key.
