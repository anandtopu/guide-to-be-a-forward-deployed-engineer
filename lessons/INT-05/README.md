# INT-05 · Synchronization and reconciliation

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 5 of 8

**30 minutes** · Intermediate · Builds on [INT-03](../INT-03/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Compare a baseline with two edited copies, recover missing records and protect changes made by both sides.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ dictionaries and sets. You know how to apply changes by key. This offline exercise compares one account at one agreed snapshot time.

## Key idea

You and a colleague both start with a meeting at 10. You move it to 11 and your colleague moves it to 12. Neither new time matches the original, so choosing one automatically loses someone’s edit. If your colleague left it at 10, your 11 o’clock change would be the only edit to consider.

The baseline represents the last version both sides accepted. It lets you distinguish a one-sided edit from a conflict.

With only the two current values, 11 and 12, you cannot tell whether the meeting moved earlier, later or twice in different directions. A **three-way comparison** uses the baseline as the third value.

| Last agreed | Your copy | Colleague’s copy | What the history reveals |
| --- | --- | --- | --- |
| 11 | 11 | 12 | Only your colleague changed it. |
| 12 | 11 | 12 | Only you changed it. |
| 10 | 11 | 12 | Both changed it differently. |

The visible disagreement is identical in all three rows. Once a change is agreed and saved on both sides, update the baseline for that record. Otherwise the next edit will be judged against an outdated starting point.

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

Inspect the loop’s input before following its decisions. The `|` operator takes the **union** of the three sets of keys, including every ID seen in any copy. Looping over the source alone would miss B’s deletion. Looping over the local copy alone would miss E’s creation. The sample keeps the original baseline fixed for the repeat test and returns proposed actions without publishing local edits.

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

## Field case

### A completed change feed omits an unchanged ticket

A connector switches from a nightly full export to a **delta feed**. A full export lists everything in scope. A delta lists changes since a saved point. Applying the full-export removal rule to a delta could erase most of a customer’s records.

Start with agreed titles A Door, B Fan and C Lamp. The local team changes C to Bulb. Read this synthetic feed using the completion rules illustrated by Microsoft Graph.

| Response | Records | Link |
| --- | --- | --- |
| First page | A becomes Hinge | Next page |
| Second page | Empty | Next page |
| Final page | B explicitly removed | Next round of changes |

Continue through the empty page because a continuation link remains. Reconstruct the source view by starting from the saved source snapshot, changing A and removing B. The resulting source still contains C Lamp. C never appeared in the changes, so its source title stays as it was.

Now compare against the baseline and local copy. Adopt Hinge, remove B and keep Bulb pending. Save the new feed position with the durable changes and any unresolved work.

**One missing marker.** Suppose the last page instead contains no records and supplies the same kind of completion link. Should B disappear?

<details>
<summary>Explain what completion guarantees</summary>

Keep B Fan. The link means this round of changes is complete. An unchanged ticket can be absent from every page. Only a confirmed removal or a separate complete snapshot justifies deleting B here.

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

2. A complete delta feed lists a change to A. Ticket B appeared in the saved snapshot and has no removal marker. What should the connector infer?
   - A. B has been deleted because this round is complete
   - B. B must have the same new value as A
   - C. The feed provides no change for B, so retain its prior source value

3. Which result after a second complete run supports safe reconciliation?
   - A. All actions repeat and update every row
   - B. The baseline automatically overwrites local changes
   - C. No additional repairs, with unresolved edits still visible

<details>
<summary>Answers and explanations</summary>

1. **A** — Both sides already agree. The equality check skips work.
2. **C** — A delta omits unchanged records. Completion ends the round without turning a list of changes into a full inventory.
3. **C** — The known repairs have already been applied. Pending edits and unresolved conflicts still need attention.

</details>

## Interview

Take four minutes. Award one point each for preserving C, identifying the missing baseline risk and proving repeat runs leave repaired rows unchanged.

## Handoff

“E is restored in the simulation. Support should review C and approve D's local edit before sync resumes.”

## Sources

- [Microsoft Graph delta overview](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-overview.md#L35-L49) distinguishes a page continuation link from a link for the next round of changes.
- [Microsoft Graph user examples](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-users.md) show explicit removal markers.
- [dbt incremental guidance](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/build/incremental-models.md) explains updating records with a stable unique key.

---

[← Webhooks and message queues](../INT-04/README.md) · [Integrations](../../topics/INT.md) · [Legacy connectors and offline transfer →](../INT-06/README.md)
