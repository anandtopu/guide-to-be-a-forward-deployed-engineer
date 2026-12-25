# DAT-08 · Warehouses, lineage and operational analytics

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Prerequisites DAT-04, DAT-07**. Use Python 3.10+ and dictionary lookups. Model an offline warehouse as three in-memory tables.

## Scenario

Finance asks why Monday's dispatch dashboard lost a shipment after a timestamp correction. The nightly job usually rebuilds only yesterday. Show where each number came from and repair both dates without reprocessing the whole year.

## How it works

```mermaid
flowchart LR
    Raw[Raw event revisions] --> Fact[One current fact per shipment]
    Fact --> Daily[Daily totals]
    Daily --> Tile[Dispatch dashboard]
```

A **fact table** records measurable activity at a declared level of detail. Here one row represents one dispatched shipment. A **partition** groups rows by UTC dispatch date. **Lineage** traces the dashboard through those partitions back to exact source revisions. Store the source key with the fact so an analyst can follow the chain.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Here each row is a shipment, revision and UTC day. Trace A's move from Monday to Tuesday before calculating totals.

Run the example from the guide root with `python3 tools/example.py DAT-08`.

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

The fixture scans all facts to demonstrate the rule. A large warehouse can restrict reads to affected partitions when the storage layout supports it. Keep a full rebuild as a test oracle.

## Practice

In seven minutes move B to Tuesday too. Record both changed dates and show what a Tuesday-only refresh would display.

<details>
<summary>Check your work</summary>

Monday becomes zero, Tuesday two and Wednesday one. A Tuesday-only refresh leaves Monday at one, inflating the total to four. Explicitly clear empty partitions.

</details>

## Interview

In three minutes score one each for declaring the fact grain, tracing Monday to B revision 1 and explaining when missing history forces a wider rebuild.

## Handoff

“The corrected total remains three. Finance can verify B against Monday's source. The warehouse owner should refresh dependent dashboard caches after validation.”

## Sources

- [OpenLineage specification](https://github.com/OpenLineage/OpenLineage/blob/main/spec/OpenLineage.md) describes jobs, input datasets and outputs as lineage entities.
- [dbt incremental models](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/build/incremental-models.md) explain updating by unique key and the distinction between incremental and full refreshes.
