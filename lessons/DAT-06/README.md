# DAT-06 · Data quality and schema evolution

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Prerequisites DAT-02, ENG-02**. Use Python 3.10+ dictionaries, exceptions and counters. All vendor records are synthetic.

## Scenario

A courier upgrades its export from grams to a weight field with a separate unit. The shipping team spots a thousandfold jump in recorded weight. Decide which rows are safe to invoice while keeping the original feed for correction.

## How it works

```mermaid
flowchart LR
    Feed --> Profile[Count repeated IDs]
    Profile --> Shape[Check version and fields]
    Shape --> Normalize[Grams and UTC]
    Shape --> Hold[Quarantine]
    Profile --> Hold
```

Profile the batch before conversion. Without a trusted revision number, two rows sharing one ID could disagree. Hold both. Map only documented schemas. Here version 1 names grams explicitly and version 2 requires a unit. Require a timezone offset in both.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Predict the rejection counts. The fixture uses positive integer amounts and emits one reason per rejected row.

Run the example from the guide root with `python3 tools/example.py DAT-06`.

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

## Practice

In six minutes add version 3 with ID G. Extend the expected held reasons, then reconcile counts. Then discuss missing timestamp fields.

<details>
<summary>Check your work</summary>

Add `dict(v2, id="G", v=3)` before profiling. Expect two accepted, six held and `"version": 1`. Missing or malformed dates currently stop this simplified example. Catch parsing errors per row before using a real export.

</details>

## Interview

Take three minutes. Score one each for avoiding guessed units, holding both duplicates and reconciling every received row.

## Handoff

“Billing can verify two normalized weights. The vendor owner should resolve five held rows. Store their source positions and reasons in restricted storage.”

## Sources

- [JSON Schema validation vocabulary](https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-validation.md) defines required properties for versioned contracts.
- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) explains how offset-aware timestamps convert to UTC.
