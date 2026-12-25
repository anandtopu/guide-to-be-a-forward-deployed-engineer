# DAT-06 · Data quality and schema evolution

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 6 of 8

**30 minutes** · Intermediate · Builds on [DAT-02](../DAT-02/README.md), [ENG-02](../ENG-02/README.md)

**Goal.** Convert records from two vendor formats, hold uncertain data for review and reconcile the outcome with the input count.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ dictionaries, exceptions and counters. All vendor records are synthetic.

## Key idea

A grocery supplier formerly reported each price in cents. Its new file says “price 300” and omits the currency unit. The same digits could represent three dollars or three hundred. A guess can create a costly billing error.

A **schema** describes what fields mean and which values they accept. A version identifies a specific agreement. Preserve ambiguous records in a separate review area, often called **quarantine**, so someone can correct and replay them.

When a file changes, check **compatibility** by asking whether the old reader would still reach the right decision. Adding an optional delivery note might be safe if the reader ignores unfamiliar fields. Changing the meaning of an existing number can be dangerous even when the file parses perfectly. Ask the producer to label the version explicitly, then translate each supported version into one internal format before applying billing rules.

## Scenario

A courier upgrades its export from grams to a weight field with a separate unit. The shipping team spots a thousandfold jump in recorded weight. Decide which rows are safe to invoice while keeping the original feed for correction.

### How it works

```mermaid
flowchart LR
    Feed --> Profile[Count repeated IDs]
    Profile --> Shape[Check version and fields]
    Shape --> Normalize[Grams and UTC]
    Shape --> Hold[Quarantine]
    Profile --> Hold
```

**Profiling** means checking a batch for patterns such as repeated IDs before transforming it. Without a trusted revision number, two rows sharing one ID could disagree. Hold both. Map only documented schemas. Here version 1 names grams explicitly and version 2 requires a unit. Require a timezone offset in both.

## Worked example

Profile a seven-row shipment file before adding anything to billing. Each rejected row contributes one reason.

| IDs | Observation | Decision |
| --- | --- | --- |
| A and B | A reports 500 grams. B reports 2 kilograms. | Accept both as 500 and 2,000 grams. |
| C appears twice | The rows disagree, giving 500 and 700 grams. | Hold both until the sender confirms the correct weight. |
| D | Unknown weight unit | Hold for a unit. |
| E | Local timestamp without an offset | Hold for a timezone. |
| F | No weight | Hold for a measurement. |

Two accepted plus five held accounts for all seven rows. The sample assumes IDs and versions exist and requires positive integer amounts. A real review queue should also retain a restricted reference to each original row.

The example makes two passes. First it counts occurrences of each ID across the entire file. Only then does it decide which rows can load. Imagine accepting the first C immediately. The next C would reveal a conflict after an invoice might already exist. With two passes both rows encounter a count of two and go to review. For a file too large to hold in memory, stage the rows in a table and group by ID there.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-06`.

<!-- run-example -->
```python
from collections import Counter
from datetime import datetime, timezone

stamp = "2026-02-10T11:00:00+01:00"
v1 = dict(id="A", v=1, grams=500, at=stamp)
v2 = dict(id="B", v=2, weight=2, unit="kg", at=stamp)
rows = [v1, v2, dict(v1, id="C"), dict(v1, id="C", grams=700),
        dict(v2, id="D", unit="?"), dict(v2, id="E", at=stamp[:19]),
        dict(v1, id="F", grams=None)]
ids = Counter(r["id"] for r in rows)
accepted, held = {}, Counter()
for r in rows:
    key = r["id"]
    if ids[key] > 1:
        held["duplicate"] += 1
        continue
    if r["v"] == 1:
        amount, unit = r.get("grams"), "g"
    elif r["v"] == 2:
        amount, unit = r.get("weight"), r.get("unit")
    else:
        held["version"] += 1
        continue
    if type(amount) is not int or amount <= 0:
        held["amount"] += 1
    elif unit not in ("g", "kg"):
        held["unit"] += 1
    else:
        dt = datetime.fromisoformat(r["at"])
        if dt.tzinfo is None:
            held["offset"] += 1
        else:
            accepted[key] = amount * (1000 if unit == "kg" else 1), dt.astimezone(timezone.utc)

assert accepted["B"][0] == 2000 and accepted["A"][1].hour == 10
assert held == {"duplicate": 2, "unit": 1, "offset": 1, "amount": 1}
assert len(accepted) + sum(held.values()) == len(rows)
print(len(accepted), "accepted", dict(held))
```

```text
2 accepted {'duplicate': 2, 'unit': 1, 'offset': 1, 'amount': 1}
```

</details>

## Field case

### A supplier migration passes every row check and still bills too much

Before switching the billing feed, ask the supplier to export the same three shipments in both versions. Process the new version in **shadow mode**. It produces comparison results while the existing feed remains the only one allowed to issue invoices.

| Shipment | Old grams | New weight and unit | New grams |
| --- | ---: | --- | ---: |
| S1 | 500 | 500 g | 500 |
| S2 | 2000 | 2 kg | 2000 |
| S3 | 750 | 750 kg | 750000 |

All identifiers match. Every new amount is a positive integer and every unit belongs to the allowed list. Yet the original total is 3,250 grams and the new total is 752,500 grams. Subtracting gives 749,250 extra grams, all attributable to S3.

Keep the old feed active while the supplier checks S3 against the scale record. Dividing every kilogram amount by a thousand to compensate would also corrupt S2. Save the corrected pair as a regression case and repeat the comparison before switching feeds.

**A subtler failure.** The next file reports S1 as 750 g and S3 as 500 g, leaving S2 correct. Does matching the total authorize rollout?

<details>
<summary>Reconcile at invoice level</summary>

The total is 3,250 grams again, yet S1 gained 250 grams and S3 lost 250. Compare normalized weights per shipment and check for missing or extra IDs. The two errors may affect different customers.

</details>

## Practice

### 1. Quick check

Two rows share ID C but disagree on weight. How many rows belong in review, and why would keeping the last one be risky?

<details>
<summary>Check your answer</summary>

Both rows belong in review. File order does not establish which record is newer or correct. Keeping only the last one would hide the disagreement.

</details>

### 2. Guard the importer against two changes · 8 minutes

1. Before `ids = Counter(...)` append a copy of `v2` with ID G and version 3. Predict the new reason and extend the expected `held` dictionary. Run once.
2. Next add `rows.append(dict(v2, id="H", at="unknown"))` before counting. Observe the parsing error. Think about how a missing `at` field differs from a malformed one.
3. Wrap only timestamp parsing in a `try` block. For missing or malformed timestamps, increment `held["timestamp"]` once and continue. Update the expected reasons and check that every row is accounted for.

<details>
<summary>Check your work</summary>

Add `rows.append(dict(v2, id="G", v=3))` before profiling. Expect two accepted, six held and `"version": 1`. Missing or malformed dates currently stop this simplified example. Catch parsing errors per row before using a real export.

For H, catch `(KeyError, TypeError, ValueError)` around `datetime.fromisoformat(r["at"])`. After the fix, two accepted plus seven held equals nine rows. Preserve the separate offset check for valid dates missing their timezone.

</details>

## Quiz

1. Which rule makes it safe to convert a value of 2 into 2,000 grams?
   - A. The documented version and unit identify kilograms
   - B. All new files look like version 2
   - C. Earlier shipments were heavy

2. Both versions contain the same IDs, row count and total weight. Which check detects weights exchanged between two shipments?
   - A. Count rows with missing units
   - B. Compare normalized grams for each shipment ID
   - C. Compare the average weight across the batch

3. A timestamp is valid except for a missing offset. What should this importer do?
   - A. Remove the time and keep the date
   - B. Assume the server’s local timezone
   - C. Hold it for confirmation of the source timezone

<details>
<summary>Answers and explanations</summary>

1. **A** — The format must establish what the number measures before conversion.
2. **B** — Two opposite changes cancel out in a total and average. A comparison keyed by shipment reveals both differences.
3. **C** — A local clock reading without the source offset cannot identify the correct UTC instant under this contract.

</details>

## Interview

Take three minutes. Score one each for avoiding guessed units, holding both duplicates and reconciling every received row.

## Handoff

“Billing can verify two normalized weights. The vendor owner should resolve five held rows. Store their source positions and reasons in restricted storage.”

## Sources

- [JSON Schema validation vocabulary](https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-validation.md#L284-L305) defines required properties for versioned contracts.
- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) explains how offset-aware timestamps convert to UTC.

---

[← Indexes and query plans](../DAT-05/README.md) · [Data and SQL](../../topics/DAT.md) · [Pipelines, backfills and change capture →](../DAT-07/README.md)
