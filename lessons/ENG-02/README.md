# ENG-02 · Python, files and data validation

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 30 minutes · Prerequisites ENG-01**. Practice reading rows and handling exceptions in Python 3.10+. No packages or network needed.

## Scenario

A dispatcher receives a spreadsheet export every morning and a JSON attachment at night. Manual copying splits “Hall, north” into two fields. Keep the original ticket identifiers, including leading zeros, and explain every rejection.

## How it works

```mermaid
flowchart LR
    CSV --> Parse
    JSON --> Parse
    Parse --> Validate
    Validate -->|Complete| Normalize
    Validate -->|Invalid| Quarantine
```

A parser understands file syntax. A validator checks the business rules behind the values. Both feeds must produce the same record shape. Here IDs and subjects are nonempty strings and timestamps include an offset. Convert accepted times to UTC for comparison. Set invalid rows aside with a reason for correction.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. The two in-memory files stand in for UTF-8 vendor exports. Predict whether `007` keeps its zeros.

Run the example from the guide root with `python3 tools/example.py ENG-02`.

<!-- run-example -->
```python
import csv, io, json
from datetime import datetime, timezone

sheet = io.StringIO('id,subject,at\n007,"Hall, north",2026-04-03T10:00:00+02:00\n'
                    ',Lift,2026-04-03T10:00:00+02:00\n')
feed = '[{"id":"8","subject":"Café","at":"2026-04-03T08:00:00+00:00"},' \
       '{"id":"9","subject":"Gate","at":"yesterday"}]'

def normalize(row):
    for key in ("id", "subject", "at"):
        if not isinstance(row.get(key), str) or not row[key].strip():
            raise ValueError(key)
    try:
        stamp = datetime.fromisoformat(row["at"])
        if stamp.tzinfo is None:
            raise ValueError
    except ValueError:
        raise ValueError("at")
    return row["id"].strip(), row["subject"].strip(), stamp.astimezone(timezone.utc)

accepted, rejected = [], []
for i, row in enumerate([*csv.DictReader(sheet), *json.loads(feed)], 1):
    try:
        accepted.append(normalize(row))
    except ValueError as error:
        rejected.append((i, str(error)))

assert [r[:2] for r in accepted] == [("007", "Hall, north"), ("8", "Café")]
assert accepted[0][2] == accepted[1][2]
assert rejected == [(2, "id"), (4, "at")]
print("accepted", len(accepted), "rejected", len(rejected), rejected)
```

```text
accepted 2 rejected 2 [(2, 'id'), (4, 'at')]
```

## Practice

Spend eight minutes adding a fifth row. Use a valid ID and subject with `2026-04-03T08:00:00`. Update the rejection assertion and your count. When the repair succeeds, extend the expected accepted list too. Then repair the record.

<details>
<summary>Check your work</summary>

Expect two accepted and three rejected, including `(5, "at")`. The missing offset makes the instant ambiguous. Confirm UTC with the producer before appending `+00:00`. Rerun for three accepted and two rejected. A malformed JSON document fails earlier, so report a file-level error separately.

</details>

## Interview

In three minutes explain how to import a much larger file. Score one each for streaming CSV rows, preserving quoted names and reporting rejected counts without exposing customer text. Explain the memory cost of loading the JSON array.

## Handoff

“Two rows loaded. The dispatcher should request the missing ID and exact time before replaying the remaining two.”

## Sources

- [Python CSV documentation](https://github.com/python/cpython/blob/3.12/Doc/library/csv.rst) explains quoted fields and mapping column names to values.
- [Python JSON documentation](https://github.com/python/cpython/blob/3.12/Doc/library/json.rst) shows how arrays become lists and when decoding raises an error.
- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) covers timezone conversion while preserving the instant.
