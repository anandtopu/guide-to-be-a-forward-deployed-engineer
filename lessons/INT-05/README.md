# INT-05 · Synchronization and reconciliation

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 5 of 7

**30 minutes** · Intermediate · Builds on [INT-03](../INT-03/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Compare a baseline with two edited copies, recover missing records and protect changes made by both sides.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ dictionaries and sets. You know how to apply changes by key. This offline exercise compares one account at one agreed snapshot time.

## Key idea

You and a colleague both start with a meeting at 10. You move it to 11 and your colleague moves it to 12. Neither new time matches the original, so choosing one automatically loses someone’s edit. If your colleague left it at 10, your 11 o’clock change would be the only edit to consider.

The baseline represents the last version both sides accepted. It lets you distinguish a one-sided edit from a conflict.

## Scenario

A help desk missed a webhook during maintenance. A manager also edited a local title while the source team changed it remotely. Repair the missing row without erasing either person's work.

### How it works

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

Each letter below identifies a ticket. Compare the last agreed title with today’s local and source copies. A dash means the ticket is absent. The example assumes the export is complete.

| Ticket | Last agreed | Local | Source | Action and reason |
| --- | --- | --- | --- | --- |
| A | Door | Door | Hinge | Copy Hinge. Only the source changed. |
| B | Fan | Fan | — | Remove B. The source deleted it and local has no edits. |
| C | Lamp | Bulb | Switch | Keep Bulb for review. Both sides edited the title. |
| D | Gate | Ramp | Gate | Keep Ramp pending publication. Only local changed. |
| E | — | — | Desk | Copy the new ticket. |

Run the comparison again. Only C and D still need decisions. The source owns the shared title field. A local operator note would stay outside this comparison. In the program `None` represents an absent ID because all titles are text.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py INT-05`.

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

</details>

## Practice

### 1. Quick check

Look at C and D in the sample. Both local titles changed. Why does only one need a conflict review?

<details>
<summary>Check your answer</summary>

For C the source also changed, choosing Switch while local chose Bulb. For D the source is still Gate. Only the local copy changed to Ramp, so it stays pending publication.

</details>

### 2. Detect an incomplete export · 7 minutes

1. At the end of your script create `partial = source.copy()` and remove E using `partial.pop("E")`. Leave the real source intact.
2. Run `candidate, proposed = reconcile(base, local, partial)` and print the proposed changes. Compare them with the complete run. Identify the removal you can no longer justify.
3. Add a condition before reconciliation that requires a confirmed final page. Test both the incomplete and complete cases, preserving the original local dictionary on the incomplete path.

<details>
<summary>Check your work</summary>

E cannot be repaired. Even B's deletion becomes uncertain. Stop before reconciliation until all pages arrive or require explicit deletion markers. Never advance a shared checkpoint over unresolved edits. For example, set `complete = False` and use `candidate, proposed = reconcile(base, local, source) if complete else (local.copy(), {})`. A real connector needs completion evidence from the provider and must pass the corresponding assembled export.

</details>

## Quiz

1. Which title wins automatically if both sides independently changed a record to the same new value?
   - A. The matching value stays in place
   - B. The older baseline is restored
   - C. Both values are sent for conflict review

2. A source export stops after page one. Can absent records now be removed locally?
   - A. Yes, if the records were present in the previous snapshot
   - B. No, the unseen pages could still contain them
   - C. Only for IDs in alphabetical order

3. Which result after a second complete run supports safe reconciliation?
   - A. All actions repeat and update every row
   - B. The baseline automatically overwrites local changes
   - C. No additional repairs, with unresolved edits still visible

<details>
<summary>Answers and explanations</summary>

1. **A** — Both sides already agree. The equality check skips work.
2. **B** — Deletion by absence requires reliable evidence of a complete export for the same scope.
3. **C** — The known repairs have already been applied. Pending edits and unresolved conflicts still need attention.

</details>

## Interview

Take four minutes. Award one point each for preserving C, identifying the missing baseline risk and proving repeat runs leave repaired rows unchanged.

## Handoff

“E is restored in the simulation. Support should review C and approve D's local edit before sync resumes.”

## Sources

- [Microsoft Graph delta overview](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-overview.md) distinguishes page continuation, completion and resynchronization.
- [Microsoft Graph user examples](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-users.md) show explicit removal markers.
- [dbt incremental guidance](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/build/incremental-models.md) explains updating records with a stable unique key.

---

[← Webhooks and message queues](../INT-04/README.md) · [Integrations](../../topics/INT.md) · [Legacy connectors and offline transfer →](../INT-06/README.md)
