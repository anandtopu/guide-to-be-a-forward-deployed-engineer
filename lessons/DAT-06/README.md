# DAT-06 · Data quality and schema evolution

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 6 of 9

**50 minutes** · Intermediate · Builds on [DAT-02](../DAT-02/README.md), [ENG-02](../ENG-02/README.md)

**Goal.** Convert records from two vendor formats, hold uncertain data for review and reconcile the outcome with the input count.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every step is shown with its input rows and its result, so you can follow on paper. To run the code you need Python 3.10 or later, which includes SQLite. All vendor records are synthetic. Names, companies and numbers are fictional, apart from the public case and links under [Go deeper](#go-deeper).

**You should be able to**

- Read a small file into Python dictionaries, check each field and set a bad row aside with a reason. See the [worked example in ENG-02](../ENG-02/README.md#worked-example).
- Turn a timestamp with an offset, such as `11:00+01:00`, into UTC. See [How it works in ENG-02](../ENG-02/README.md#how-it-works).
- Read a query that uses `GROUP BY`, `COUNT` and `LEFT JOIN`. See [How it works in DAT-02](../DAT-02/README.md#how-it-works).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Contract schema.** The part of an agreement between a sender and a receiver that describes each field in a record: its name, its type and what its value means. This lesson says **schema** for short. New in this lesson.
- **Schema evolution.** The way a schema changes over time while programs keep using it. New in this lesson.
- **Compatible.** A change is compatible when a program written for the other version still reaches the right decision. New in this lesson.
- **Profiling.** Looking at a whole batch for patterns, such as repeated IDs, before you change or load any of it. New in this lesson.
- **Shadow mode.** Running a new feed or program beside the old one and comparing results, while only the old one has any effect. New in this lesson.
- **Quarantine.** A holding area for rows you cannot use yet, each with the reason. Taught in [ENG-02](../ENG-02/README.md).
- **Normalization.** Rewriting values that mean the same thing so that they look the same. Taught in [ENG-02](../ENG-02/README.md).
- **UTC offset.** How far a local clock runs ahead of or behind the world’s reference clock. Taught in [ENG-02](../ENG-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. An importer receives 40 rows. It accepts 33 and quarantines 6. What should it do next?</summary>

Stop and report an error. 33 + 6 = 39, so one row has disappeared inside the program. Accepted plus quarantined must equal received. If you were ready to load the 33 rows, reread the [worked example in ENG-02](../ENG-02/README.md#worked-example).

</details>

<details>
<summary>2. A table called feed has rows with IDs A, B, C and C. What does SELECT id, COUNT(*) FROM feed GROUP BY id HAVING COUNT(*) > 1 return?</summary>

One row: C and 2. `GROUP BY` makes one group for each ID and `COUNT(*)` counts its rows. `HAVING` keeps only the groups that pass a test, in the way `WHERE` keeps rows. If the grouping was unclear, reread [How it works in DAT-02](../DAT-02/README.md#how-it-works).

</details>

**Pick your path.** New to changing file formats: read in order. Already write importers: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A grocery supplier used to report each price in cents. Its new file says "price 300" and leaves out the unit. The same digits could mean three dollars or three hundred. If you guess and guess wrong, a shop gets a very expensive bill.

The number did not break. The agreement about what it means did. A **contract schema** is that agreement written down: the name of each field, its type and what its value stands for. The rest of this lesson just says **schema**. Other lessons also use the word for the layout of a database or the shape of an AI reply. When a supplier changes the file, the schema has a new **version**, and your program must know which version it is reading.

| What you see | What you know | What you should do |
| --- | --- | --- |
| `price_cents: 300` | Three dollars. The name carries the unit | Load it |
| `price: 3, currency_unit: dollar` | Three dollars. A second field carries the unit | Convert it to 300 cents and load it |
| `price: 300` | Nothing certain | Hold it and ask |

The third row is a job for **quarantine**, the holding area from ENG-02. A held row costs you a question to the supplier. A wrong guess costs the customer money and costs you their trust.

Files keep changing for as long as a business uses them. This is called **schema evolution**. A change is **compatible** when a program written for the other version still reaches the right decision. Ask that question each time, because "the file still opens" is a much weaker test.

| Change in the file | Does an old program still read it? | Does it still decide correctly? |
| --- | --- | --- |
| A new optional field, `delivery_note` | Yes, if it ignores fields it does not know | Yes |
| `grams` is renamed to `weight` | No, it finds no `grams` | It stops, which is annoying and safe |
| `weight` stays, but now means kilograms | Yes, without any error | No. Every weight is wrong by a thousand |

The last line is the dangerous one. Nothing fails, and the numbers are wrong. Ask the supplier to put a version in every record. Then translate each version you support into one internal format before any billing rule sees it.

## Scenario

A courier upgrades the system that exports its shipments. The old export gave each weight in grams. The new one has a weight field and a separate unit. The day after the switch, the shipping team sees recorded weights jump a thousandfold.

The billing manager asks, "Which of these rows can I invoice today, and what do I tell the customer about the rest?" Invoices go out this afternoon, and a wrong invoice takes days to undo. Decide which rows are safe while keeping the original feed for correction. You succeed when every received row is either accepted in grams or held with one reason, and the two counts add up to the number received.

### How it works

```mermaid
flowchart LR
    Feed --> Profile[Count repeated IDs]
    Profile --> Shape[Check version and fields]
    Shape --> Normalize[Grams and UTC]
    Shape --> Hold[Quarantine]
    Profile --> Hold
```

The diagram shows one feed going through two checks. The first looks at the whole batch for repeated IDs. The second looks at one row at a time. A row that passes both is converted to grams and UTC. A row that fails either one goes to quarantine. The six steps below build this route.

#### Step 1. Write down what each version means

| | Version 1 | Version 2 |
| --- | --- | --- |
| Weight | `grams`, a whole number above 0 | `weight`, a whole number above 0 |
| Unit | Always grams, given by the field name | `unit`, either `g` or `kg` |
| Time | `at`, with an offset | `at`, with an offset |

This small table is your schema for both versions. Get the supplier to confirm it. The jump in the scenario came from skipping this step: a row saying `weight: 500, unit: g` was read by a program that assumed kilograms, so half a kilogram became half a tonne.

#### Step 2. Look at the whole batch first

**Profiling** means looking for patterns across a batch before you change any of it. The first question is whether an ID repeats.

Four rows arrive in a table called `feed`. One row means one shipment.

| line | id | grams |
| ---: | --- | ---: |
| 1 | P | 250 |
| 2 | Q | 800 |
| 3 | R | 400 |
| 4 | Q | 950 |

```sql
SELECT id, COUNT(*) AS copies
FROM feed GROUP BY id HAVING COUNT(*) > 1;
```

| id | copies |
| --- | ---: |
| Q | 2 |

Shipment Q has two weights. Nothing in the file says which one is right, so hold lines 2 **and** 4. Keeping the later one feels natural, but a later line in a file is not proof of a later measurement. If the supplier sent a revision number, you could choose. [DAT-07](../DAT-07/README.md) shows how.

#### Step 3. Let the version choose the rule

Read the version field, then apply that version’s column of the schema. Do not decide by looking at which fields happen to be there. A version you have never seen goes to quarantine, even when its fields look familiar. The supplier may have kept a name and changed its meaning.

#### Step 4. Check in a fixed order and keep the first reason

Run the checks in the same order for every row and stop at the first failure. Then each held row carries exactly one reason, and the reasons add up.

| Order | Check | Reason if it fails |
| ---: | --- | --- |
| 1 | The ID appears once in the batch | `duplicate` |
| 2 | The version is 1 or 2 | `version` |
| 3 | The amount is a whole number above 0 | `amount` |
| 4 | The unit is `g` or `kg` | `unit` |
| 5 | The time has an offset | `offset` |

#### Step 5. Translate into one internal format

Every accepted row leaves this step looking the same: an ID, a weight in grams and a time in UTC. A version 1 row with 500 grams stays 500. A version 2 row with 2 kg becomes 2 × 1,000 = 2,000. The time `11:00+01:00` becomes 10:00 UTC. The billing rules after this point never need to know that two versions exist, and a version 3 will need one new translation and no change to billing.

#### Step 6. Hold, correct and try again

A held row is waiting for an answer. Keep the original exactly as it arrived, with its line number and reason. When the supplier answers, send the corrected row through the **same** checks.

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> Accepted : all checks pass
    Received --> Held : first failing check
    Held --> Received : supplier sends a correction
    Accepted --> [*]
```

The diagram shows the life of one row. It is received and then either accepted or held. A correction sends a held row back to the start, so it meets every check again. No arrow leads straight from held to accepted.

At any moment, accepted plus held must equal received. Report that sum with every batch.

## Worked example

Seven rows arrive in a shipment file. Both versions are mixed together, because half of the depots have upgraded.

| line | id | version | Amount as sent | at |
| ---: | --- | ---: | --- | --- |
| 1 | A | 1 | `grams: 500` | `2026-02-10T11:00:00+01:00` |
| 2 | B | 2 | `weight: 2, unit: kg` | `2026-02-10T11:00:00+01:00` |
| 3 | C | 1 | `grams: 500` | `2026-02-10T11:00:00+01:00` |
| 4 | C | 1 | `grams: 700` | `2026-02-10T11:00:00+01:00` |
| 5 | D | 2 | `weight: 2, unit: ?` | `2026-02-10T11:00:00+01:00` |
| 6 | E | 2 | `weight: 2, unit: kg` | `2026-02-10T11:00:00` |
| 7 | F | 1 | `grams: None` | `2026-02-10T11:00:00+01:00` |

Before you read on, decide how many rows can be invoiced and give a reason for each of the others.

1. **Profile the batch.** Six IDs appear, and C appears twice. Every other ID appears once.
2. **A.** Version 1 names grams. 500 is a whole number above 0, and the time has an offset. Accept 500 grams at 10:00 UTC.
3. **B.** Version 2 gives 2 and `kg`. Accept 2 × 1,000 = 2,000 grams at 10:00 UTC.
4. **C, both lines.** The rows disagree, giving 500 and 700 grams. Hold both until the sender confirms the correct weight.
5. **D.** The unit is `?`. The weight could be 2 grams or 2,000. Hold it for a unit.
6. **E.** The weight is fine, and the time has no offset. It could be 11:00 in any country. Hold it for a time zone.
7. **F.** The weight is missing. Hold it for a measurement. Missing is different from zero.
8. **Reconcile.** Accepted: 2. Held: 2 duplicates, 1 unit, 1 offset and 1 amount, which is 5. 2 + 5 = 7, the number received.

```mermaid
sequenceDiagram
    participant I as Importer
    participant C as ID counts
    participant H as Held rows
    participant B as Billing
    I->>C: Count every ID in the file
    I->>C: Line 3 is C
    C-->>I: C appears twice
    I->>H: Hold line 3 as duplicate
    I->>C: Line 4 is C
    C-->>I: C appears twice
    I->>H: Hold line 4 as duplicate
    I->>B: Send only A and B
```

The diagram follows the two rows for C. The importer counts every ID first. When it reaches line 3 it asks for C’s count, hears two and holds the row. The same happens at line 4. Only A and B reach billing.

Why two passes? Imagine one pass that accepts the first C straight away. The next C would reveal the conflict after an invoice might already exist. With two passes, both rows meet a count of two and go to review. When a file is too large to hold in memory, load the rows into a table first and group by ID there, as in Step 2.

The sample assumes that every row has an ID and a version, and it requires whole-number amounts. A real review queue should also keep a reference to each original row, in storage that only the right people can open.

The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 covers most of the code below. These pieces are new.

| Code | What it means |
| --- | --- |
| `dict(id="A", v=1, grams=500)` | Another way to write `{"id": "A", "v": 1, "grams": 500}` |
| `dict(v1, id="C")` | A copy of `v1` with a different ID |
| `stamp[:19]` | The first 19 characters of the time, which cuts off the offset |
| `Counter(r["id"] for r in rows)` | A dictionary that counts. `ids["C"]` is 2 here. A name it has never seen counts as 0 |
| `held["unit"] += 1` | Add one to the count for that reason |
| `continue` | Skip the rest of the steps for this row and go to the next row |
| `type(amount) is not int` | True unless the amount is a whole number. Text such as `"500"` and a missing value both fail |
| `1000 if unit == "kg" else 1` | Use 1000 when the unit is `kg`, and 1 otherwise |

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

For the billing manager, the answer is: "Invoice A and B today. Five rows are waiting, and each one needs one fact from the courier."

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Guessing the unit from the size of the number | "2 must be kilograms" works until someone ships a 2 gram letter | Take the unit from the schema or a field, and hold the row when neither gives it |
| Keeping the last of two rows with the same ID | The disagreement disappears and one customer may be billed wrongly | Hold both and ask, unless the source sends a revision number |
| Filling a missing value with 0 or a default | A shipment with no weight is billed as weightless | Hold it as missing |
| Fixing held rows by editing the original file | Nobody can show what the supplier sent | Keep the original and store the correction beside it |
| Reporting only the accepted rows | The customer believes the file was complete | Report received, accepted and held, with the reasons |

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

### 1. Basic · Count the rows that go to review

Two rows share ID C but disagree on weight. How many rows belong in review, and why would keeping the last one be risky?

<details>
<summary>Check your answer</summary>

Both rows belong in review. File order does not establish which record is newer or correct. Keeping only the last one would hide the disagreement.

</details>

### 2. Intermediate · Guard the importer against two changes

Allow 8 minutes. Work in the `demo.py` you saved from the worked example.

1. Before `ids = Counter(...)` append a copy of `v2` with ID G and version 3. Predict the new reason and extend the expected `held` dictionary. Run once.
2. Next add `rows.append(dict(v2, id="H", at="unknown"))` before counting. Observe the parsing error. Think about how a missing `at` field differs from a malformed one.
3. Wrap only timestamp parsing in a `try` block. For missing or malformed timestamps, increment `held["timestamp"]` once and continue. Update the expected reasons and check that every row is accounted for.

<details>
<summary>Check your work</summary>

Add `rows.append(dict(v2, id="G", v=3))` before profiling. Expect two accepted, six held and `"version": 1`. Missing or malformed dates currently stop this simplified example. Catch parsing errors per row before using a real export.

For H, catch `(KeyError, TypeError, ValueError)` around `datetime.fromisoformat(r["at"])`. After the fix, two accepted plus seven held equals nine rows. Preserve the separate offset check for valid dates missing their timezone.

</details>

### 3. Advanced · Decide whether a new feed may take over

Allow 60 minutes. Use Python and its built-in SQLite. This task turns the field case into a program and adds the left join from [DAT-02](../DAT-02/README.md#how-it-works).

The courier wants to switch billing to its new export tonight. It has sent the same day’s shipments in both forms. The old feed is trusted and already in grams. The new feed arrives as lines of JSON. The courier’s project manager writes, "Six rows in each file and the totals match, so we are good to go." You have to say yes or no, with evidence.

Start from this data and these tables.

```python
import json
import sqlite3

AT = "2026-03-02T09:00:00+00:00"
OLD = [("S1", 500), ("S2", 2000), ("S3", 750), ("S4", 1200), ("S5", 300), ("S6", 900)]
NEW = [json.dumps(dict(id=i, v=2, weight=w, unit=u, at=AT)) for i, w, u in [
    ("S1", 500, "g"), ("S2", 2, "kg"), ("S3", 1200, "g"),
    ("S4", 750, "g"), ("S6", 900, "lb"), ("S7", 300, "g")]]
CORRECTIONS = {5: json.dumps(dict(id="S6", v=2, weight=900, unit="g", at=AT))}

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE old_feed(id TEXT PRIMARY KEY, grams INTEGER NOT NULL);
CREATE TABLE received(line INTEGER PRIMARY KEY, raw TEXT NOT NULL);
CREATE TABLE new_feed(id TEXT PRIMARY KEY, grams INTEGER NOT NULL, line INTEGER NOT NULL);
CREATE TABLE held(line INTEGER PRIMARY KEY, reason TEXT NOT NULL, corrected TEXT);
""")
```

`CORRECTIONS` arrives an hour later. It says that line 5 should have had the unit `g`.

You need a few more pieces of Python and SQL.

| Code | What it means |
| --- | --- |
| `json.dumps(record)` and `json.loads(text)` | Turn a dictionary into one line of JSON text, and turn it back |
| `for i, w, u in [...]` | Split each group of three into an ID, a weight and a unit |
| `db.executescript(...)` | Run several SQL statements in a row |
| `CASE WHEN a THEN x WHEN b THEN y ELSE z END` | SQL that picks a value. It uses the first test that is true |
| `UNION ALL` between two `SELECT` statements | Put the rows of the second result under the rows of the first. Both need the same number of columns |
| `ORDER BY 1` | Sort by the first column |

One left join can find shipments that the new feed lacks. Think about which table you must start from to find the extras.

Do these things.

1. Store every new line in `received` exactly as it came. Translate it. Put it in `new_feed` or in `held` with one reason.
2. Write one query that compares the feeds shipment by shipment. It must label each shipment `same`, `changed`, `missing` from the new feed or `extra` in it.
3. Print a report with received, accepted and waiting counts, both totals, every shipment that is not `same`, and a decision. Allow the switch only when nothing is waiting and every shipment is `same`.
4. Apply the correction to the held line without editing `received`. Report again.

Hand in the program, its output and a two-sentence reply to the project manager.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and SQLite 3.49. Put it below the starting code. `lambda sql: ...` defines a small function in one line.

```python
from datetime import datetime

FACTOR = {"g": 1, "kg": 1000}


def translate(raw):
    """Return (id, grams, None) or (None, None, reason)."""
    try:
        row = json.loads(raw)
    except ValueError:
        return None, None, "not json"
    if row.get("v") != 2:
        return None, None, "version"
    if type(row.get("weight")) is not int or row["weight"] <= 0:
        return None, None, "amount"
    if row.get("unit") not in FACTOR:
        return None, None, "unit"
    try:
        if datetime.fromisoformat(row["at"]).tzinfo is None:
            return None, None, "offset"
    except (KeyError, TypeError, ValueError):
        return None, None, "timestamp"
    return row["id"], row["weight"] * FACTOR[row["unit"]], None


def load():
    db.executemany("INSERT INTO old_feed VALUES (?, ?)", OLD)
    for line, raw in enumerate(NEW, start=1):
        db.execute("INSERT INTO received VALUES (?, ?)", (line, raw))
        key, grams, reason = translate(raw)
        if reason:
            db.execute("INSERT INTO held VALUES (?, ?, NULL)", (line, reason))
        else:
            db.execute("INSERT INTO new_feed VALUES (?, ?, ?)", (key, grams, line))


def correct(fixes):
    """Try held lines again. The received line is never edited."""
    for line, raw in fixes.items():
        key, grams, reason = translate(raw)
        if reason is None:
            db.execute("INSERT INTO new_feed VALUES (?, ?, ?)", (key, grams, line))
            db.execute("UPDATE held SET corrected = ? WHERE line = ?", (raw, line))


COMPARE = """
SELECT o.id, o.grams, n.grams,
       CASE WHEN n.id IS NULL THEN 'missing'
            WHEN n.grams = o.grams THEN 'same' ELSE 'changed' END AS verdict
FROM old_feed o LEFT JOIN new_feed n ON n.id = o.id
UNION ALL
SELECT n.id, NULL, n.grams, 'extra'
FROM new_feed n LEFT JOIN old_feed o ON o.id = n.id
WHERE o.id IS NULL
ORDER BY 1
"""


def report(title):
    one = lambda sql: db.execute(sql).fetchone()[0]
    received, accepted = one("SELECT COUNT(*) FROM received"), one("SELECT COUNT(*) FROM new_feed")
    waiting = one("SELECT COUNT(*) FROM held WHERE corrected IS NULL")
    assert received == accepted + waiting, "a line is unaccounted for"
    rows = db.execute(COMPARE).fetchall()
    problems = [row for row in rows if row[3] != "same"]
    print(f"{title}: received {received} = accepted {accepted} + waiting {waiting}")
    print("  totals", one("SELECT SUM(grams) FROM old_feed"), one("SELECT SUM(grams) FROM new_feed"))
    for row in problems:
        print("  ", row)
    print("  decision:", "switch" if not problems and not waiting else "keep the old feed")


load()
report("First load")
correct(CORRECTIONS)
report("After correction")
db.close()
```

```text
First load: received 6 = accepted 5 + waiting 1
  totals 5650 4750
   ('S3', 750, 1200, 'changed')
   ('S4', 1200, 750, 'changed')
   ('S5', 300, None, 'missing')
   ('S6', 900, None, 'missing')
   ('S7', None, 300, 'extra')
  decision: keep the old feed
After correction: received 6 = accepted 6 + waiting 0
  totals 5650 5650
   ('S3', 750, 1200, 'changed')
   ('S4', 1200, 750, 'changed')
   ('S5', 300, None, 'missing')
   ('S7', None, 300, 'extra')
  decision: keep the old feed
```

A correct result has these features.

- **The project manager’s facts are true and the answer is still no.** After the correction both feeds have six shipments and 5,650 grams. S3 and S4 have swapped weights, and S7 stands where S5 should be. Billing from the new feed would charge S3 and S4 wrongly, skip S5 and bill an S7 that the old feed does not know.
- **S6 changes between the reports.** At first it is waiting, so the comparison shows it as missing. After the correction it is `same` and leaves the list.
- **The comparison looks both ways.** The first half starts from the old feed and finds changed and missing shipments. It can never show S7, because S7 is not in the old feed. The second half starts from the new feed to find extras. `UNION ALL` puts the two results in one list.
- **The original line 5 still says `lb`.** Query `received` to check. The correction sits in `held.corrected`, so you can show what arrived and what changed.
- **Duplicates stop the load.** `new_feed.id` is a primary key, so a repeated ID raises an error here. A production version would profile first, as in the worked example.

For the project manager: "The totals match because the errors cancel out: S3 and S4 have each other’s weights, and S7 appears where S5 should be. Please check those four against the scale records, and we will rerun the comparison before we switch."

A reviewer would ask whether S7 might be S5 under a new number, and who at the courier can confirm it. They would also ask how many clean days in a row you want before the old feed is turned off.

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

Three details make that handoff useful. It says what can be billed now. It gives the held rows an owner outside your team, because only the vendor knows the missing facts. It says where the evidence is. Add a date for the next check, or held rows tend to stay held.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Suppliers change files without telling you.** Expect it. Record the version, the column names and the row count of every delivery, and compare them with the last one. A new column or a missing one should reach a person before it reaches a report.

**Teams write the agreement down as a data contract.** A data contract is a schema plus promises about quality, timing and ownership, kept in a file that both sides review. The [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/) is one open format for it. Several tools check parts of such an agreement.

| Tool | What it checks | When it runs |
| --- | --- | --- |
| [JSON Schema](https://json-schema.org/understanding-json-schema/reference/object) | Fields, types and required properties of one JSON record | When a record arrives |
| [Pandera](https://pandera.readthedocs.io/en/stable/) | Columns, types and value rules of a table held in Python | Inside your import code |
| [dbt data tests](https://docs.getdbt.com/docs/build/data-tests) | Rules such as unique, not null and accepted values on database tables | After a table is built |
| [dbt model contracts](https://docs.getdbt.com/docs/mesh/govern/model-contracts) | The names and types of a table’s columns | While the table is being built |
| [Confluent Schema Registry](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html) | Whether a new schema is compatible with an earlier one | Before a new version is accepted |

**Compatibility has a direction.** The Schema Registry documentation uses three words that you will hear in meetings.

- **Backward compatible.** A program with the new schema can read data written with the old one. You need this to reprocess last year’s files. It is the registry’s default.
- **Forward compatible.** A program with the old schema can read data written with the new one. You need this when the supplier upgrades before you do.
- **Full.** Both are true.

In the scenario the supplier upgraded first, so the courier needed forward compatibility. Moving the unit into a new field broke it.

**No tool knows what a number means.** A checker can prove that `weight` is a whole number and `unit` is `kg`. In the field case it would pass 750 kg for a small parcel. Add rules that carry business knowledge, such as "nothing over 70 kg goes by bike", and compare with a second source when you can.

**Where this lesson’s version breaks.** A quarantine that nobody reads is a slow way to lose data. Give it an owner, an age limit and a count on a dashboard. Decide as well when a batch is too bad to load at all. If 40% of rows are held, the file format has probably changed, and loading the other 60% may mislead people more than waiting.

### A real case

On 19 July 2024 the security company CrowdStrike sent out a small data file, and the Windows computers that loaded it began to crash. The company’s [root cause analysis](https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf) describes two parts of one product that disagreed about a schema.

CrowdStrike’s program runs on each customer’s computer. Data files tell it which behavior to look for, so the company can add detections without changing the program. In February 2024 a new version of the program brought in a new type of rule. The written definition of that rule had 21 input fields. The program supplied only 20 values.

For months nothing went wrong, because of what field 21 contained. In the tests, and in the first files sent to customers, it held a wildcard, which means "match anything". The program had no reason to look at the missing value.

The file of 19 July was the first to ask for a real comparison in field 21. A checking tool had examined it before release. The tool also expected 21 inputs, so the file passed. On customers' computers the program tried to read a 21st value that did not exist, read past the end of its data and crashed the system.

Compare this with the courier. The file followed the written definition, and a checker confirmed it. The program that had to read the file did not follow the same definition, and no test had put a real value in that field. Afterward the company made its build step check the number of fields and made the program check the number of values it was given. It also added tests that put a real value in every field, and it now releases such files in stages.

Take three things from it. Test a new file with the program that will really read it, because a separate checker can share the wrong assumption. When you profile a feed, look for fields that are always empty or always the same, since nobody has tested what happens when they change. And let a new format prove itself on a small group, or in shadow mode, before everyone depends on it.

A schema can also fail on the meaning of a number, as in this lesson’s field case. [ENG-05](../ENG-05/README.md#a-real-case) tells how a wrong unit in a file contributed to the loss of a NASA spacecraft.

### Project task

Build an intake checker for a seed merchant. It takes 60 to 90 minutes and needs only Python and the SQLite that ships with it. The scenario is fictional.

Pomfret Seeds buys seed lots from two growers. Each lot has a germination rate, the share of seeds expected to sprout. Alder Farm sends a percentage, so 85 means 85%. Birch Farm sends a fraction, so 0.85 means 85%. The merchant prints the rate on the packet, and a wrong one brings a complaint from every buyer.

1. **Build the basic version.** Write about twelve lots as lines of JSON. Each has a lot ID, a contract name such as `alder-1` or `birch-1`, a variety such as `Red beet`, a rate and a test time. Include a repeated lot ID, a missing rate and a time with no offset. Use three SQLite tables, as in the Advanced exercise: every line as received, accepted lots and held lines with a reason. Translate every rate to a percentage.
   *Acceptance check:* accepted plus held equals received. A rate of 1 becomes 1% from Alder and 100% from Birch. A Birch rate of 0.57 is stored as exactly 57. In Python `0.57 * 100` gives `56.99999999999999`, so do the sum with `Decimal(str(rate))` from the `decimal` module. SQLite cannot store a `Decimal`, so convert the finished percentage with `float()` just before you save it.
2. **Extend it with a change of format.** Keep the contracts in a small dictionary or JSON file, outside the checking code. For each contract, store the number that means 100%: 100 for `alder-1` and 1 for `birch-1`. Birch announces `birch-2`, which sends percentages. Send a `birch-2` lot before you add the contract. Then add the contract and write a replay step that puts one held line through the same checks.
   *Acceptance check:* the first attempt is held with the reason `contract`. After you add one entry and change no checking code, the replay accepts the lot and removes it from the held table. Accepted plus held still equals received, and the original line is unchanged.
3. **Harden it.** Hold any rate outside 0% to 100% with the reason `range`. Then find the mistake a range check cannot catch: a Birch-style 0.85 sent under `alder-1` is a legal 0.85%. Make a small table of last season’s percentage for each variety. Hold a lot with the reason `moved` when it differs by more than 20 percentage points, or when its variety has no earlier rate. Test all of this in a `unittest` file. [ENG-05](../ENG-05/README.md#practice) shows how such a file works.
   *Acceptance check:* `python3 -m unittest` passes. A `birch-1` rate of 85 is held as `range`. The 0.85 lot is accepted when you switch the comparison off, and held as `moved` when it is on. Delete the checks for duplicate, contract, missing rate, range, offset and last season one at a time. At least one test must fail each time.

This prepares you for [CAP-01](../CAP-01/README.md), where your importer must report every rejected row.

### Keep learning

- [Understanding JSON Schema, object](https://json-schema.org/understanding-json-schema/reference/object). A friendly guide to describing the fields of a record. Read the parts on properties, required properties and additional properties. Suits a Basic or Intermediate reader.
- [Schema evolution and compatibility](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html) in the Confluent documentation. It lists which changes are backward and forward compatible. Skip the Kafka details if you are new to it. Suits an Intermediate reader.
- [Table Schema](https://specs.frictionlessdata.io/table-schema/), an open specification from the Frictionless Data project. It shows how to describe the columns of a table, including constraints and values that mean "missing". Suits an Intermediate reader.
- [Pandera documentation](https://pandera.readthedocs.io/en/stable/). An open-source Python library. Rebuild the checks from this lesson in it. Suits an Intermediate reader who already uses pandas.
- [CrowdStrike root cause analysis](https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf). Read the first six pages. They list each finding beside the change made to prevent it. Suits an Intermediate or Advanced reader.

## Sources

- [JSON Schema validation vocabulary](https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-validation.md#required) defines required properties for versioned contracts.
- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) explains how offset-aware timestamps convert to UTC.
- [Confluent, Schema evolution and compatibility](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html) defines backward, forward and full compatibility and gives the default.
- [dbt, Model contracts](https://docs.getdbt.com/docs/mesh/govern/model-contracts) and [Data tests](https://docs.getdbt.com/docs/build/data-tests), [Pandera](https://pandera.readthedocs.io/en/stable/) and the [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/) describe what each tool checks.
- [CrowdStrike, External Technical Root Cause Analysis, Channel File 291](https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf), 6 August 2024, is the source for the real case and its figures.

---

[← Indexes and query plans](../DAT-05/README.md) · [Data and SQL](../../topics/DAT.md) · [Pipelines, backfills and change capture →](../DAT-07/README.md)
