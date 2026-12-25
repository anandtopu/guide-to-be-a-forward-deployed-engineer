# DAT-08 · Warehouses, lineage and operational analytics

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 8 of 9

**30 minutes** · Intermediate · Builds on [DAT-04](../DAT-04/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Trace a dashboard total to its source records and repair the exact dates affected by a correction.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and dictionary lookups. Model an offline warehouse as three in-memory tables.

## Key idea

A teacher records attendance per student per day. A corrected entry moves one visit from Monday to Tuesday. Tuesday must gain a visit and Monday must lose one. Updating only Tuesday counts the same visit twice.

**Lineage** is the trail from a displayed number to the source records and calculations that produced it. Following that trail tells you which old totals to revisit when a fact changes.

A **data warehouse** brings records together for analysis. It can preserve each source version, select the current version of each record and compute summaries from that selection. These layers answer different questions. An auditor needs to see the original Monday entry and its correction. The attendance chart should count only the corrected visit.

A **full refresh** recalculates every summary. An **incremental refresh** limits the work to summaries that might have changed. It saves time only if you can identify all the affected groups reliably.

## Scenario

Finance asks why Monday's dispatch dashboard lost a shipment after a timestamp correction. The nightly job usually rebuilds only yesterday. Show where each number came from and repair both dates without reprocessing the whole year.

### How it works

```mermaid
flowchart LR
    Raw[Raw event revisions] --> Fact[One current fact per shipment]
    Fact --> Daily[Daily totals]
    Daily --> Tile[Dispatch dashboard]
```

A **fact table** records measurable activity at a declared level of detail. Here one row represents one dispatched shipment. A **partition** groups rows by UTC dispatch date. Here the trail runs from the dashboard through the affected partitions to exact source revisions. Store the source key with the fact so an analyst can follow the chain.

## Worked example

Monday starts with shipments A and B. Tuesday has none. C shipped on Wednesday. A correction moves A from Monday to Tuesday.

| Day | Original total | Corrected total | Current source records |
| --- | --- | --- | --- |
| Monday, March 2 | 2 | 1 | B, revision 1 |
| Tuesday, March 3 | 0 | 1 | A, revision 2 |
| Wednesday, March 4 | 1 | 1 | C, revision 1 |

Save A’s previous date before replacing its current revision. Refresh both the old and new dates. The resulting dashboard shows one shipment per day and still three overall. Verify those daily values against a full recalculation.

Follow A through the program’s three collections. `raw` keeps both source versions. `facts["A"]` selects the one that currently counts. `daily` stores the derived totals. After changing the selection, looking up only the current version reveals Tuesday. Saving the previous key before switching preserves the evidence that Monday also needs work. Recounting both days from current facts produces the same result even if the repair runs twice.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-08`.

<!-- run-example -->
```python
from collections import Counter

raw = {("A", 1): "03-02", ("B", 1): "03-02", ("C", 1): "03-04"}
facts = {key[0]: key for key in raw}

def rebuild():
    return Counter(raw[key] for key in facts.values())

daily = rebuild()
assert daily["03-02"] == 2 and daily["03-03"] == 0
previous = facts["A"]
raw["A", 2] = "03-03"
facts["A"] = ("A", 2)
affected = {raw[previous], raw[facts["A"]]}
assert daily != rebuild()
for day in affected:
    daily[day] = sum(raw[key] == day for key in facts.values())

assert daily == rebuild() and sum(daily.values()) == 3
assert daily["03-04"] == 1
print("Rebuild", sorted(affected))
print("Totals", sorted(daily.items()))
print("Monday sources", sorted(key for key in facts.values() if raw[key] == "03-02"))
```

```text
Rebuild ['03-02', '03-03']
Totals [('03-02', 1), ('03-03', 1), ('03-04', 1)]
Monday sources [('B', 1)]
```

</details>

The fixture scans all facts to demonstrate the rule. A large warehouse can restrict reads to affected partitions when the storage layout supports it. Use a full rebuild as an independent check on the incremental calculation. In a large system, run that comparison on a sample or a planned schedule.

## Field case

### A weekly service metric changes while the shipment total stays flat

A warehouse promises next-day delivery on at least 90% of eligible shipments. Its dashboard stores one daily percentage per depot. During review the service lead notices the weekly figure looks unusually poor.

| Day with activity | On time | Eligible | Daily rate |
| --- | ---: | ---: | ---: |
| Monday | 1 | 2 | 50% |
| Tuesday | 98 | 98 | 100% |

Averaging the two percentages gives 75%. That calculation gives each day equal weight. The promise applies to shipments, so combine the counts first. The numerator is 99 on-time shipments and the denominator is 100 eligible shipments. The correct rate is 99%.

Store both counts at the depot and date level. Keep a reference to the eligibility rule and the source revisions used by each run. Analysts can then recompute weekly rates even when volumes vary. A day with no eligible shipments contributes zero to both counts. If the whole week has no eligible shipments, show “no eligible shipments” instead of a zero success rate.

**Late correction.** Ten Tuesday shipments were late. The source updates their delivery times without changing dispatch dates. What should the repair touch?

<details>
<summary>Follow the downstream calculation</summary>

Rebuild Tuesday’s counts as 88 of 98. Refresh the weekly calculation to 89 of 100 and flag the missed target. Recheck cached reports and alerts based on the weekly rate. A shipment-count check alone would still pass.

</details>

## Practice

### 1. Quick check

After A moves to Tuesday, which shipment supplies Monday’s total? Which source revision should an analyst inspect?

<details>
<summary>Check your answer</summary>

B is the only remaining Monday shipment. The current fact for B points to revision 1. A’s original Monday record remains available for history but no longer contributes to Monday’s total.

</details>

### 2. Move Monday’s last shipment · 7 minutes

1. Append a second correction after the worked example. Save `previous = facts["B"]`. Add `raw["B", 2] = "03-03"` and update `facts["B"] = ("B", 2)`.
2. Refresh Tuesday only using `daily["03-03"] = rebuild()["03-03"]`. Print the sum of `daily.values()` and compare it with the number of current shipments.
3. Recompute `affected` using B’s previous and new raw dates. Repeat the example’s refresh loop for both dates. Check `daily == rebuild()` and print the Monday count explicitly.

<details>
<summary>Check your work</summary>

Monday becomes zero, Tuesday two and Wednesday one. A Tuesday-only refresh leaves Monday at one, inflating the total to four. Explicitly clear empty partitions. If a rebuild produces no Monday row, looking up the missing date in a Python `Counter` gives zero. In a stored summary table, remove or overwrite the stale Monday row yourself.

</details>

## Quiz

1. A depot reports 8 on time out of 10 on Monday and 90 out of 90 on Tuesday. What is its two-day rate per shipment?
   - A. 90%
   - B. 98%
   - C. 80%

2. A dispatch moves from Monday to Wednesday. Which daily totals must be refreshed in this model?
   - A. Only Wednesday
   - B. Every date between Monday and Wednesday inclusive
   - C. Monday and Wednesday

3. A total matches the expected number of shipments. Why compare each day too?
   - A. The sum cannot include revisions
   - B. A full comparison prevents future source edits
   - C. Two incorrect daily values could cancel each other out

<details>
<summary>Answers and explanations</summary>

1. **B** — Together 98 of 100 arrived on time. Averaging the two daily rates would give the quiet day the same weight as the busy day.
2. **C** — Each total groups independent dispatches by day. The shipment leaves one group and enters the other.
3. **C** — One day could have an extra shipment while another lacks one. The grand total would conceal both errors.

</details>

## Interview

In three minutes score one each for explaining what one fact row represents, tracing Monday to B revision 1 and explaining when missing history forces a wider rebuild.

## Handoff

“The corrected total remains three. Finance can verify B against Monday's source. The warehouse owner should refresh dependent dashboard caches after validation.”

## Sources

- [OpenLineage specification](https://github.com/OpenLineage/OpenLineage/blob/main/spec/OpenLineage.md) describes jobs, input datasets and outputs as lineage entities.
- [dbt incremental models](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/build/incremental-models.md#L100-L129) explain the choice of unique key when an existing fact changes.

---

[← Pipelines, backfills and change capture](../DAT-07/README.md) · [Data and SQL](../../topics/DAT.md) · [Live schema changes and cutover →](../DAT-09/README.md)
