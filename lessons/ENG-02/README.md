# ENG-02 · Python, files and data validation

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 2 of 8

**30 minutes** · Beginner · Builds on [ENG-01](../ENG-01/README.md)

**Goal.** Convert two different exports into matching records, preserving identifiers and explaining which rows need human review.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Practice reading rows and handling exceptions in Python 3.10+. No packages or network needed.

## Key idea

A bus pass labeled “003” can be different from pass “3”. A spreadsheet might treat both as the same number. Decide what each field means before converting it. Leave a pass number as text, convert a passenger count to a number and check that the count is sensible.

**Normalization** gives equivalent inputs the same representation. **Validation** decides whether there is enough reliable information to do that conversion.

Separate the file format from the rule for each field. CSV normally gives you text for every cell. In JSON, `"003"` is text and `3` is a number. Converting the number back to text produces `"3"`. There is no way to know whether the original pass had zero, one or two leading zeros. Ask for the source value when that distinction matters.

## Scenario

A dispatcher receives a spreadsheet export every morning and a JSON attachment at night. Manual copying splits “Hall, north” into two fields. Keep the original ticket identifiers, including leading zeros, and explain every rejection.

### How it works

```mermaid
flowchart LR
    CSV --> Parse
    JSON --> Parse
    Parse --> Validate
    Validate -->|Complete| Normalize
    Validate -->|Invalid| Quarantine
```

CSV stores fields in delimited rows. JSON can represent a list of records with named fields. A parser reads the format’s punctuation and quoting rules. A validator checks the business rules behind the values. Both feeds must produce the same record shape. Here IDs and subjects are nonempty strings and timestamps include an offset. An offset says how far a clock is ahead of or behind Coordinated Universal Time (UTC). Convert accepted times to UTC for comparison. Set invalid rows aside with a reason for correction.

## Worked example

Process two CSV rows followed by two JSON rows. Compare the ID, subject and time before deciding whether to accept each record.

| Row | Input detail | Decision |
| --- | --- | --- |
| 1 · CSV | ID `007`, quoted subject “Hall, north”, 10:00 at UTC+02:00 | Accept. The comma belongs to the subject and the ID keeps both zeros. |
| 2 · CSV | Empty ID | Reject. There is no stable ticket reference. |
| 3 · JSON | ID `8`, subject “Café”, 08:00 UTC on the same date | Accept. Its timestamp matches row 1 after conversion. |
| 4 · JSON | Time given as “yesterday” | Reject. There is no precise timestamp. |

The importer accepts two rows and reports the other two by row number and field. The example uses UTF-8, which supports characters such as é. Each `assert` checks an expected result and stops the script if the prediction fails.

Read the first timestamp in two pieces. The clock says 10:00 and the offset says the clock runs two hours ahead of UTC. Subtract two hours to get 08:00 UTC. A clock reading of 01:00 at the same offset would move to 23:00 **on the previous date**. This is why the program converts a complete date and time together.

In the code, `row.get(key)` returns `None` when the field is missing. Check the type before calling `strip()`, which removes whitespace at both ends. That order lets the validator report a missing ID without trying to trim a nonexistent string.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-02`.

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

</details>

## Field case

### A valid timestamp hides an unexpected column

A service desk expects exactly three columns. A supplier sends this export. On a small file, walk through the rows before deciding whether to turn on the nightly import.

```csv
id,subject,at
007,"Door
jammed",2026-04-03T08:00:00+00:00
008,Alarm,2026-04-03T08:02:00+00:00,urgent
009,Lift
```

A **record** is one logical row. A quoted field can contain a newline, so the first record occupies physical lines 2 and 3. A line-by-line split would invent an extra ticket. Open a CSV file with `newline=""` and give the whole stream to the reader.

With `csv.DictReader(stream, restkey="_extra")`, inspect each dictionary before calling `normalize`.

- Record 1 has all three fields. Keep the newline within the subject.
- Record 2 has a valid ID, subject and time. Its fourth value appears under `_extra` as a list. The current validator would silently discard a potential priority signal.
- Record 3 has `None` for the missing time. Ask for the original value.

Under a policy allowing partial loads, accept one and hold two. Record the batch ID, record number and reason. Report the unexpected column to the supplier without copying subjects into logs.

**New export.** Tomorrow the header reads `id,subject,subject,at`. Can the same row checks protect the import?

<details>
<summary>Decide when to stop</summary>

Stop before processing records. A dictionary has only one slot for each key, so the second subject can overwrite the first. Compare the parsed header against the agreed list before trusting any row.

</details>

## Practice

### 1. Quick check

The first CSV subject includes a comma. How many fields belong in that row, and what would a plain split on commas produce?

<details>
<summary>Check your answer</summary>

Three fields belong in the row. Splitting on every comma produces four pieces. A CSV reader treats the comma inside the quoted subject as part of its text.

</details>

### 2. Repair a timestamp without guessing · 8 minutes

1. In your scratch `demo.py`, append a third object to the JSON array with string ID `10`, subject `Pump` and timestamp `2026-04-03T08:00:00`. Put it before the closing square bracket and separate the objects with a comma.
2. Predict the new rejected row number and reason. Add that pair to the rejection assertion and run the script.
3. Assume the vendor confirms the time is UTC. Add its explicit offset, restore the original rejection assertion and extend the expected accepted list. Run again and reconcile all five rows.

<details>
<summary>Check your work</summary>

Expect two accepted and three rejected, including `(5, "at")`. The missing offset makes the instant ambiguous. Confirm UTC with the producer before appending `+00:00`. Rerun for three accepted and two rejected. A malformed JSON document fails earlier, so report a file-level error separately.

</details>

## Quiz

1. A CSV row has all required values and a fourth field. What detects the extra value before it disappears?
   - A. Check whether the three required fields are nonblank
   - B. Parse the time and compare the accepted count to the row count
   - C. Read with a reserved extra-field key and inspect it before selecting fields

2. A valid JSON row contains a blank subject. Where should the problem be reported?
   - A. During timezone conversion
   - B. During field validation for that row
   - C. As a failure to decode the whole document

3. Which pair represents the same instant on the same date?
   - A. 08:00 UTC and 10:00 at UTC+02:00
   - B. 08:00 UTC and 08:00 at UTC+02:00
   - C. 08:00 UTC and 10:00 at UTC−02:00

<details>
<summary>Answers and explanations</summary>

1. **C** — A surplus field can accompany three perfectly valid values. Inspect the reader’s full output before projecting only the agreed fields.
2. **B** — The JSON parser can read an empty string. The business rule requires a nonblank value.
3. **A** — Subtract two hours from a clock reading at UTC+02:00 to obtain UTC.

</details>

## Interview

In three minutes explain how to import a much larger file. Score one each for streaming CSV rows, preserving quoted names and reporting rejected counts without exposing customer text. Explain the memory cost of loading the JSON array.

## Handoff

“Two rows loaded. The dispatcher should request the missing ID and exact time before replaying the remaining two.”

## Sources

- [Python CSV documentation](https://github.com/python/cpython/blob/3.12/Doc/library/csv.rst#L150-L171) explains how a dictionary reader maps columns and handles surplus or missing values.
- [Python JSON documentation](https://github.com/python/cpython/blob/3.12/Doc/library/json.rst) shows how arrays become lists and when decoding raises an error.
- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) covers timezone conversion while preserving the instant.

---

[← Terminal, Git and reproducible setup](../ENG-01/README.md) · [Software engineering](../../topics/ENG.md) · [Collections, algorithms and complexity →](../ENG-03/README.md)
