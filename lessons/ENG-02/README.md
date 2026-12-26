# ENG-02 · Python, files and data validation

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 2 of 8

**50 minutes** · Basic · Builds on [ENG-01](../ENG-01/README.md)

**Goal.** Convert two different exports into matching records, preserving identifiers and explaining which rows need human review.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first lesson in the guide that asks you to read a Python program. You need no programming experience, because every piece of the program is explained before you run it. You need Python 3.10 or later and no network. All names, tickets and files here are fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Open a terminal, move into a folder and run a Python file with `python3 demo.py`. The [worked example in ENG-01](../ENG-01/README.md#worked-example) teaches all three. On Windows, type `py -3` in place of `python3`.
- Save a plain text file with an editor such as Notepad, TextEdit or VS Code.
- Add or subtract whole hours from a clock time.
- Optional. For a slower start with Python, work through [An Informal Introduction to Python](https://docs.python.org/3/tutorial/introduction.html), chapter 3 of the official tutorial.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **CSV.** Short for comma-separated values. A text file in which each line is a row and commas separate the cells. New in this lesson.
- **JSON.** A text format that writes data as named fields inside braces and lists inside square brackets. New in this lesson.
- **String.** A piece of text held by a program, written between quotation marks. `"007"` is a string and `7` is a number. New in this lesson.
- **Dictionary.** A Python value that stores named items. You look up an item by its name, called a key, as in `row["id"]`. New in this lesson.
- **Parse.** To read text in a known format and turn it into values a program can work with. New in this lesson.
- **Validation.** Checking that a value meets a rule you agreed, such as “the ID is not blank”. New in this lesson.
- **Normalization.** Rewriting values that mean the same thing so that they look the same, such as putting every time on one clock. New in this lesson.
- **UTC offset.** How far a local clock runs ahead of or behind Coordinated Universal Time (UTC), the world’s reference clock. `+02:00` means two hours ahead. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. You saved demo.py in a folder named scratch. Your terminal is working in the folder above it. Which two commands run the file?</summary>

`cd scratch` moves the terminal into the folder. `python3 demo.py` runs the file, or `py -3 demo.py` on Windows. If that was unfamiliar, repeat steps 2 and 3 of the [worked example in ENG-01](../ENG-01/README.md#worked-example).

</details>

<details>
<summary>2. A clock that runs two hours ahead of UTC shows 10:00. What time is it in UTC?</summary>

08:00. The clock is ahead, so subtract the two hours. If you got 12:00, reread the entry for UTC offset above.

</details>

**Pick your path.** New to Python: read in order. Have written a loop and a function before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A bus pass labeled “003” can be different from pass “3”. A spreadsheet might treat both as the same number. Decide what each field means before converting it. Leave a pass number as text, convert a passenger count to a number and check that the count is sensible.

**Normalization** gives equivalent inputs the same representation. **Validation** decides whether there is enough reliable information to do that conversion.

Separate the file format from the rule for each field. CSV normally gives you text for every cell. In JSON, `"003"` is text and `3` is a number. Converting the number back to text produces `"3"`. There is no way to know whether the original pass had zero, one or two leading zeros. Ask for the source value when that distinction matters.

Here is that decision for three fields on a bus report.

| Field | What it means | Keep it as | Check before accepting |
| --- | --- | --- | --- |
| Pass number `003` | A label that identifies one pass | Text, exactly as written | It is not blank |
| Passenger count `3` | An amount you can add up | A whole number | It is zero or more, and plausible for one bus |
| Departure `10:00+02:00` | One moment in time | A date and time with its offset | The date is real and the offset is present |

A customer cares because each mistake here is silent. An ID that loses its zeros points at a different ticket, or at none. A row that is dropped without a record is work nobody knows is missing. A time read on the wrong clock makes a two-hour-old ticket look new.

## Scenario

A dispatcher receives a spreadsheet export every morning and a JSON attachment at night. Manual copying splits “Hall, north” into two fields. Keep the original ticket identifiers, including leading zeros, and explain every rejection.

The dispatcher says: “I retype these every day and I get them wrong. Load both files for me. If a row is unusable, do not guess. Tell me which row and what is wrong with it, so I can ask whoever sent it.” You succeed when every good row from both files has the same shape, every bad row is listed with a reason, and the two counts add up to the number of rows received.

This is the morning export. It is a CSV file with a header line and two rows.

```csv
id,subject,at
007,"Hall, north",2026-04-03T10:00:00+02:00
,Lift,2026-04-03T10:00:00+02:00
```

This is the night attachment. It is JSON, with two tickets in a list.

```json
[
  {"id": "8", "subject": "Café", "at": "2026-04-03T08:00:00+00:00"},
  {"id": "9", "subject": "Gate", "at": "yesterday"}
]
```

### How it works

The importer does four things in order: parse, validate, normalize and set aside what it cannot use.

```mermaid
flowchart LR
    CSV[CSV export] --> Parse[Parse into dictionaries]
    JSON[JSON attachment] --> Parse
    Parse --> Validate{Do the rules pass}
    Validate -->|Complete| Normalize[Normalize and accept]
    Validate -->|Invalid| Quarantine[Quarantine with a reason]
```

The diagram shows both files entering one parse step, which turns each row into a dictionary. Each dictionary is then checked against the rules. A complete row is normalized and accepted. An invalid row goes to quarantine with the reason it failed.

#### Step 1. Parsing turns two formats into one shape

A **parser** reads a format’s punctuation and quoting rules. The two files follow different rules.

| | CSV | JSON |
| --- | --- | --- |
| What it looks like | Lines of cells separated by commas. The first line usually names the columns | Named fields inside braces, lists inside square brackets |
| Types of value | Every cell is text | Text, numbers, true, false, null, lists and objects |
| A comma inside a value | Wrap the whole value in double quotes | Nothing special. Text is always in double quotes |
| A missing value | An empty cell, or a row that stops early | The field is absent, or its value is `null` |
| How Python reads it | `csv.DictReader` gives one dictionary per row | `json.loads` gives a list of dictionaries |

Look at the first CSV row. It contains three commas. The quotes around `"Hall, north"` tell the parser that the second comma is part of the subject, so the row has three cells. Splitting the line at every comma would give four pieces.

After parsing, every ticket is a **dictionary**: a set of named values that you look up by key. The four rows become these four dictionaries. Notice that all four have the same keys, whichever file they came from.

```python
{"id": "007", "subject": "Hall, north", "at": "2026-04-03T10:00:00+02:00"}
{"id": "",    "subject": "Lift",        "at": "2026-04-03T10:00:00+02:00"}
{"id": "8",   "subject": "Café",        "at": "2026-04-03T08:00:00+00:00"}
{"id": "9",   "subject": "Gate",        "at": "yesterday"}
```

Every value here is a **string**, a piece of text. `"007"` keeps both zeros because nothing has tried to read it as a number.

#### Step 2. Validation checks each field against a rule

A **validator** checks the business rules behind the values. The parser already confirmed that the files are well formed. The validator asks whether each row is usable.

| Field | Rule | Why the dispatcher needs it |
| --- | --- | --- |
| `id` | Text that is not blank once spaces are trimmed from both ends | Without a stable reference, nobody can find the ticket again |
| `subject` | Text that is not blank once trimmed | A ticket with no subject cannot be sent to a team |
| `at` | A complete date and time that includes an offset | Without the offset, one clock reading could mean many different moments |

The checks run in that order and stop at the first failure. The name of the failing field becomes the reason.

#### Step 3. Normalization gives equal things one form

Both feeds must produce the same record shape. Here IDs and subjects are nonempty strings and timestamps include an offset. An **offset** says how far a clock is ahead of or behind Coordinated Universal Time (UTC). The importer trims stray spaces from the ID and subject and converts every accepted time to UTC for comparison. Apart from those outer spaces, it never changes an ID.

Read the first timestamp in two pieces. The clock says 10:00 and the offset says the clock runs two hours ahead of UTC. Subtract two hours to get 08:00 UTC. A clock reading of 01:00 at the same offset would move to 23:00 **on the previous date**. This is why the program converts a complete date and time together.

#### Step 4. Unusable rows go to quarantine with a reason

Set invalid rows aside with a reason for correction. The holding area is called a **quarantine**. Each entry records the row number and the failing field, which is enough for the dispatcher to ask the sender one precise question.

Then count. The number of accepted rows plus the number of quarantined rows must equal the number of rows received. If it does not, a row has gone missing inside your own program.

```mermaid
sequenceDiagram
    participant L as Loop over rows
    participant N as normalize function
    participant A as Accepted list
    participant R as Rejected list
    L->>N: Row 1 with id 007
    N-->>L: id, subject and UTC time
    L->>A: Add the record
    L->>N: Row 2 with a blank id
    N-->>L: ValueError naming id
    L->>R: Add row 2 and the reason id
```

The diagram follows the first two rows. The loop hands row 1 to the `normalize` function, gets back the ID, subject and UTC time, and adds that record to the accepted list. It hands over row 2, which has a blank ID. This time `normalize` answers with an error that names `id`, and the loop adds the row number and that reason to the rejected list.

#### The Python you need to read the example

The example uses only the pieces of Python below. They are listed in roughly the order they appear. Read the table once, then keep it open beside the code.

| Code | What it means |
| --- | --- |
| `import csv, io, json` | Load three tools that come with Python. One reads CSV, one lets text stand in for a file, one reads JSON |
| `from datetime import datetime, timezone` | Load Python’s tools for dates and times |
| `sheet = io.StringIO('''...''')` | A **variable** is a name for a value, and `=` gives the name its value. Triple quotes hold text that runs over several lines. `io.StringIO` wraps the text so the CSV reader can treat it like an open file |
| `# The morning export` | A comment. Python ignores everything after `#` on a line |
| `def normalize(row):` | Define a **function**, a named block of steps you can run again and again. `row` is the value handed in. The indented lines below belong to the function |
| `"""Return ..."""` | A note for people who read the function. It does not change what the function does |
| `for key in ("id", "subject", "at"):` | A **loop**. Run the indented lines once for each of the three names |
| `row.get(key)` | Look up `key` in the dictionary `row`. The result is `None`, Python’s word for no value, when the key is missing |
| `row["id"]` | The value stored under `id`. If the key is missing, this form stops with an error, so the program checks with `row.get` first |
| `if a or not b:` | Run the indented lines when the condition is true. `or` needs only one side to be true. `not` turns true into false and false into true |
| `isinstance(value, str)` | True when the value is a string |
| `value.strip()` | The same text with spaces removed from both ends. An `if` treats empty text as false |
| `raise ValueError(key)` | Stop the function at once and report a problem. The report is called an **exception**. This one carries the name of the field |
| `try:` and `except ValueError:` | Run the indented lines under `try`. If one of them raises a `ValueError`, jump to the lines under `except` and carry on from there, so the program does not stop |
| `datetime.fromisoformat(text)` | Parse text such as `2026-04-03T10:00:00+02:00` into a date and time. It raises `ValueError` for text such as `yesterday` |
| `stamp.tzinfo is None` | True when the parsed time carries no offset |
| `stamp.astimezone(timezone.utc)` | The same moment, shown on the UTC clock |
| `return a, b, c` | Hand three values back to the caller as one group. The group is called a **tuple** |
| `list(csv.DictReader(sheet)) + json.loads(feed)` | Parse both inputs and join the results into one **list**, an ordered collection |
| `accepted, rejected = [], []` | Create two empty lists |
| `for number, row in enumerate(rows, 1):` | Loop over the rows and count them, starting from 1 |
| `accepted.append(x)` | Add `x` to the end of the list |
| `except ValueError as error:` | As above, and call the problem `error`. `str(error)` gives its text, which here is the name of the field |
| `(number, str(error))` | A tuple of two values: the row number and the reason |
| `[r[:2] for r in accepted]` | Build a new list that holds the first two items of each accepted record |
| `accepted[0][2]` | Python counts positions from 0. This is the first accepted record, `[0]`, and the third item inside it, `[2]` |
| `len(rows)` | The number of items in the list |
| `a == b` | True when the two values are equal. One `=` names a value, and two compare values |
| `assert condition` | Stop with an error unless the condition is true. Each one checks a prediction |
| `print(...)` | Show values in the terminal |

Indentation matters in Python. The spaces at the start of a line say which block the line belongs to.

## Worked example

Process two CSV rows followed by two JSON rows. Compare the ID, subject and time before deciding whether to accept each record.

| Row | Input detail | Decision |
| --- | --- | --- |
| 1 · CSV | ID `007`, quoted subject “Hall, north”, 10:00 at UTC+02:00 | Accept. The comma belongs to the subject and the ID keeps both zeros. |
| 2 · CSV | Empty ID | Reject. There is no stable ticket reference. |
| 3 · JSON | ID `8`, subject “Café”, 08:00 UTC on the same date | Accept. Its timestamp matches row 1 after conversion. |
| 4 · JSON | Time given as “yesterday” | Reject. There is no precise timestamp. |

Now follow each row through the program.

1. **Parse.** The CSV reader produces rows 1 and 2. The JSON reader produces rows 3 and 4. Joined together, they are the four dictionaries shown in step 1 above.
2. **Row 1.** The ID `"007"` is a string and is not blank. The subject `"Hall, north"` passes the same check. The time parses and carries the offset `+02:00`. `normalize` converts 10:00 at two hours ahead to 08:00 UTC and returns the ID, the subject and that time. The loop appends the record to `accepted`.
3. **Row 2.** The ID is `""`, an empty string. `"".strip()` is still empty, so the first check fails and `normalize` raises `ValueError("id")`. It never looks at the subject or the time. The loop catches the error and appends `(2, "id")` to `rejected`.
4. **Row 3.** The ID `"8"` and the subject `"Café"` pass. The time 08:00 at `+00:00` is already UTC. The record is accepted. Its time is the same moment as row 1’s, and the second `assert` checks that.
5. **Row 4.** The ID and subject pass. `datetime.fromisoformat("yesterday")` raises a `ValueError`, because the text is not a date. The `except` line inside `normalize` catches it and raises `ValueError("at")`, so the reason names the field. The loop appends `(4, "at")`.
6. **Reconcile.** Two records are accepted and two are rejected. 2 + 2 = 4, the number of rows received. The last `assert` checks that sum.

The importer accepts two rows and reports the other two by row number and field. The example uses UTF-8, which supports characters such as é. Each `assert` checks an expected result and stops the script if the prediction fails.

In the code, `row.get(key)` returns `None` when the field is missing. Check the type before calling `strip()`, which removes whitespace at both ends. That order lets the validator report a missing ID without trying to trim a nonexistent string.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there. On Windows, run `py -3 demo.py`.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-02`. On Windows, run `py -3 tools/example.py ENG-02`.

<!-- run-example -->
```python
import csv, io, json
from datetime import datetime, timezone

# The morning export. CSV is text: a header line, then one line per row.
sheet = io.StringIO('''id,subject,at
007,"Hall, north",2026-04-03T10:00:00+02:00
,Lift,2026-04-03T10:00:00+02:00
''')
# The night attachment. JSON is text too: a list of objects with named fields.
feed = '''[
  {"id": "8", "subject": "Café", "at": "2026-04-03T08:00:00+00:00"},
  {"id": "9", "subject": "Gate", "at": "yesterday"}
]'''

def normalize(row):
    """Return (id, subject, time in UTC), or raise ValueError naming the bad field."""
    for key in ("id", "subject", "at"):
        value = row.get(key)                    # None when the field is missing
        if not isinstance(value, str) or not value.strip():
            raise ValueError(key)
    try:
        stamp = datetime.fromisoformat(row["at"])
        if stamp.tzinfo is None:                # a clock reading with no offset
            raise ValueError
    except ValueError:
        raise ValueError("at")
    return row["id"].strip(), row["subject"].strip(), stamp.astimezone(timezone.utc)

rows = list(csv.DictReader(sheet)) + json.loads(feed)
accepted, rejected = [], []
for number, row in enumerate(rows, 1):          # count rows from 1
    try:
        accepted.append(normalize(row))
    except ValueError as error:
        rejected.append((number, str(error)))

assert [r[:2] for r in accepted] == [("007", "Hall, north"), ("8", "Café")]
assert accepted[0][2] == accepted[1][2]
assert rejected == [(2, "id"), (4, "at")]
assert len(accepted) + len(rejected) == len(rows)
print("accepted", len(accepted), "rejected", len(rejected), rejected)
```

```text
accepted 2 rejected 2 [(2, 'id'), (4, 'at')]
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Splitting each CSV line at every comma | “Hall, north” becomes two cells and the time lands in the wrong column | Give the whole file to `csv.DictReader`, which follows the quoting rules |
| Converting an ID to a number | `007` becomes `7`, and it may now match a different ticket | Keep identifiers as strings from the first read to the last write |
| Assuming a time with no offset is UTC, or is local | The record is accepted and may be hours away from the truth | Reject it with the reason `at` and ask the sender which clock they used |
| Skipping a bad row without recording it | The counts no longer add up and nobody knows a ticket is missing | Quarantine the row with its number and reason, then check that accepted plus rejected equals received |
| Opening the export in a spreadsheet and saving it again before import | The spreadsheet may rewrite IDs and dates in its own style | Import the file exactly as it was delivered and keep that original |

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

### 1. Basic · Count the fields in a quoted row

The first CSV subject includes a comma. How many fields belong in that row, and what would a plain split on commas produce?

<details>
<summary>Check your answer</summary>

Three fields belong in the row. Splitting on every comma produces four pieces. A CSV reader treats the comma inside the quoted subject as part of its text.

</details>

### 2. Intermediate · Repair a timestamp without guessing

Allow 8 minutes.

1. In your scratch `demo.py`, append a third object to the JSON array with string ID `10`, subject `Pump` and timestamp `2026-04-03T08:00:00`. Put it before the closing square bracket and separate the objects with a comma.
2. Predict the new rejected row number and reason. Add that pair to the rejection assertion and run the script.
3. Assume the vendor confirms the time is UTC. Add its explicit offset, restore the original rejection assertion and extend the expected accepted list. Run again and reconcile all five rows.

<details>
<summary>Check your work</summary>

Expect two accepted and three rejected, including `(5, "at")`. The missing offset makes the instant ambiguous. Confirm UTC with the producer before appending `+00:00`. Rerun for three accepted and two rejected. A malformed JSON document fails earlier, so report a file-level error separately.

</details>

### 3. Advanced · Import a supplier file from disk and account for every record

Allow 45 to 60 minutes. Use only the Python standard library.

The worked example kept its data inside the program. A real import reads a file that someone else produced. Save this text as `tickets.csv` in an empty folder. It has a header and eight records. Count the records yourself before you write any code.

```csv
id,subject,at
007,"Door
jammed",2026-04-03T08:00:00+00:00
008,Alarm,2026-04-03T08:02:00+00:00,urgent
009,Lift
0010,"Hall, north",2026-04-03T10:05:00+02:00
007,Door again,2026-04-03T09:00:00+00:00
011,   ,2026-04-03T09:10:00+00:00
012,Pump,2026-04-03T09:15:00
013,Café,2026-04-03T23:30:00-03:00
```

Save this second file as `tomorrow.csv`.

```csv
id,subject,subject,at
014,Gate,Gate 2,2026-04-04T08:00:00+00:00
```

Write `import_tickets.py`. It takes a file name on the command line, as in `python3 import_tickets.py tickets.csv`, and must do six things.

1. **Read the file safely.** A quoted subject may contain a line break, and some editors add an invisible marker at the start of a file.
2. **Check the header first.** If the column names are not exactly `id`, `subject`, `at`, stop before reading any record and say why.
3. **Quarantine with one reason per record.** Use `extra column` when a record has more than three values. Otherwise use the name of the first field that fails the rules from the lesson. Use `duplicate id` when a record repeats the ID of a record you already accepted.
4. **Normalize.** Trim the ID and subject. Print each accepted time in UTC in the form `2026-04-03T08:00:00Z`.
5. **Protect the customer’s text.** Never print a subject. Print how many characters it has.
6. **Reconcile.** Print the accepted, rejected and total counts, and the number of records for each reason. Stop with an error if accepted plus rejected differs from the total.

Before you run it, predict the three counts and the date on which ticket 013 lands in UTC. Hand in the program and its output for both files.

Start from `normalize` in the worked example. You also need these pieces of Python.

| Code | What it means |
| --- | --- |
| `import sys` and `sys.argv[1]` | The first word typed after the program’s name, here the name of the file to read |
| `with open(path, newline="", encoding="utf-8-sig") as stream:` | Open the file for the indented lines and close it afterward. `newline=""` leaves line breaks to the CSV reader. `utf-8-sig` skips the invisible marker if there is one |
| `reader = csv.DictReader(stream, restkey="_extra")` | Read one dictionary per record and keep surplus values under `_extra` |
| `reader.fieldnames` | The column names from the header, as a list |
| `raise SystemExit("reason")` | Stop the whole program and print the reason |
| `seen = set()`, `seen.add(x)`, `x in seen` | A **set** holds each value once. Create an empty one, add a value, ask whether a value is there |
| `stamp.strftime("%Y-%m-%dT%H:%M:%SZ")` | Write a date and time as text in the form you describe |
| `Counter(reasons)` | Count how often each value appears in a list. Load it with `from collections import Counter` |
| `f"stopped: {path}"` | Text with a value filled in where the braces are |

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and 3.14. The line `if __name__ == "__main__":` means “run what follows only when this file is started directly”. In the last line, `_` is a name for a value the program does not need.

```python
import csv
import sys
from collections import Counter
from datetime import datetime, timezone

AGREED = ["id", "subject", "at"]


def normalize(row):
    """Return (id, subject, UTC time as text), or raise ValueError with a reason code."""
    if row.get("_extra"):
        raise ValueError("extra column")
    for key in AGREED:
        value = row.get(key)
        if not isinstance(value, str) or not value.strip():
            raise ValueError(key)
    try:
        stamp = datetime.fromisoformat(row["at"].strip())
        if stamp.tzinfo is None:
            raise ValueError
    except ValueError:
        raise ValueError("at")
    utc = stamp.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return row["id"].strip(), row["subject"].strip(), utc


def load(path):
    accepted, rejected, seen, total = [], [], set(), 0
    with open(path, newline="", encoding="utf-8-sig") as stream:
        reader = csv.DictReader(stream, restkey="_extra")
        if reader.fieldnames != AGREED:
            raise SystemExit(f"stopped: header {reader.fieldnames} is not {AGREED}")
        for number, row in enumerate(reader, 1):
            total += 1
            try:
                record = normalize(row)
                if record[0] in seen:
                    raise ValueError("duplicate id")
                seen.add(record[0])
                accepted.append(record)
            except ValueError as error:
                rejected.append((number, str(error)))
    return accepted, rejected, total


if __name__ == "__main__":
    accepted, rejected, total = load(sys.argv[1])
    assert len(accepted) + len(rejected) == total
    print("accepted", len(accepted), "rejected", len(rejected), "total", total)
    for record in accepted:
        print(" ", record[0], record[2], "subject", len(record[1]), "characters")
    print("quarantine", rejected)
    print("reasons", sorted(Counter(reason for _, reason in rejected).items()))
```

```text
$ python3 import_tickets.py tickets.csv
accepted 3 rejected 5 total 8
  007 2026-04-03T08:00:00Z subject 11 characters
  0010 2026-04-03T08:05:00Z subject 11 characters
  013 2026-04-04T02:30:00Z subject 4 characters
quarantine [(2, 'extra column'), (3, 'at'), (5, 'duplicate id'), (6, 'subject'), (7, 'at')]
reasons [('at', 2), ('duplicate id', 1), ('extra column', 1), ('subject', 1)]
$ python3 import_tickets.py tomorrow.csv
stopped: header ['id', 'subject', 'subject', 'at'] is not ['id', 'subject', 'at']
```

A correct result has these features.

- **Eight records on nine lines.** The first record spans two lines of the file. Its subject is `Door`, a line break and `jammed`, which is 11 characters. You get 12 if your editor, like Notepad on Windows, marks each line end with two characters. If you counted nine, you split the file by lines before parsing it. `newline=""` hands the line breaks to the CSV reader untouched.
- **Three accepted.** They are 007, 0010 and 013. The ID `0010` keeps both leading zeros.
- **Ticket 013 lands on 4 April.** 23:30 on a clock three hours behind UTC is 02:30 the next day in UTC. A program that converted only the time and kept the date would file it a day early.
- **Five rejected, each with one reason.** Record 2 has a fourth value, record 3 has no time, record 5 repeats ID 007, record 6 has a subject made only of spaces and record 7 has no offset.
- **The header check stops the second file.** Nothing from `tomorrow.csv` is loaded. Your wording may differ, but no record may be accepted.

Three choices deserve a sentence in your hand-in. `utf-8-sig` reads ordinary UTF-8 and also skips the invisible marker some editors write at the start of a file. Without it, the first column can arrive with the marker glued to its name, and the header check fails for a reason nobody can see. A `set` named `seen` holds the IDs already accepted, so the duplicate check stays fast for a large file. And the program accepts the first 007 and quarantines the second. Whether the first or the second is the right one is the dispatcher’s decision, so say that you chose and why.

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

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson loaded four rows that lived inside the program. A real import keeps the same four steps and changes almost everything around them.

| | In this lesson | On a real project |
| --- | --- | --- |
| Size | Four rows held in memory | Millions of rows. A CSV reader can hand over one row at a time. A JSON array must be read whole, which is why large feeds often use JSON Lines, one object per line |
| Rules | Three checks written as code | A schema: field names, types and limits written down as data that a tool checks |
| Quarantine | A list of pairs | A table or file with a batch ID, record number and reason code, plus a way to replay corrected records |
| The supplier | Assumed to behave | A written agreement on columns and types, tested on every delivery. [ENG-05](../ENG-05/README.md) teaches those tests |
| Time | Offsets only | Named time zones as well, because a place’s offset changes when its clocks change |

**The formats are looser than they look.**

- **CSV has no single enforced standard.** The nearest thing, [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180.txt), is an informational document from 2005. Python’s own `csv` documentation warns that the lack of a well-defined standard means subtle differences often exist between applications. Test with a real file from the real supplier.
- **JSON allows repeated names.** [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259.txt) says the names within an object should be unique and that behavior is unpredictable when they are not. Python’s `json` module accepts `{"id": "8", "id": "9"}` and keeps only the last value, without a warning.
- **Timestamps have dialects.** [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339.txt) lets a time end in `Z` to mean UTC. Python’s `datetime.fromisoformat` accepts a wider range of ISO 8601 text from Python 3.11 onward. Before that it read only the forms Python itself writes, and those never end in `Z`. Record the Python version beside your test results.

**Tools teams use.** Versions are those listed on the Python Package Index on 25 December 2026.

- **pandas**, version 3.1.2, reads CSV into a table in one call. By default it works out a type for each column, which is the bus-pass problem again. Its [`read_csv` documentation](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html) says to use `str` or `object` as the `dtype`, together with suitable `na_values` settings, to keep values as written.
- **Pydantic**, version 2.14.4, describes itself as data validation using Python type hints. You declare a record’s fields and types once, and it reports every field that fails.
- **[JSON Schema](https://json-schema.org/)** is a vocabulary for describing what a JSON document must contain. Validators exist for most languages, so you and the supplier can check the same file with different tools.
- **[Table Schema](https://specs.frictionlessdata.io/table-schema/)** from Frictionless Data does the same job for CSV, where every value arrives as text and the schema says what it should be.

**Team habits that prevent surprises.**

- Keep the delivered file unchanged. Write accepted and quarantined records somewhere else.
- Reconcile on every run: received equals accepted plus quarantined.
- Log record numbers and reason codes. Keep customer text out of logs.
- Treat a changed header as a reason to stop the whole file.
- When a value is ambiguous, ask the producer. A guess that is usually right hides the cases where it is wrong.

A record on a real project moves through a small set of states.

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> Parsed: Format is readable
    Received --> FileRejected: Header or format is wrong
    Parsed --> Accepted: Every rule passes
    Parsed --> Quarantined: A rule fails
    Quarantined --> Corrected: Producer supplies the value
    Corrected --> Parsed: Replay
    Accepted --> [*]
    FileRejected --> [*]
```

A record starts as Received. If the file’s header or format is wrong, the whole file is rejected. Otherwise the record is Parsed. A parsed record is Accepted when every rule passes or Quarantined when one fails. A quarantined record becomes Corrected when the producer supplies the missing value, and is then parsed and checked again.

**Where this lesson’s version breaks.**

- **Local times across a clock change.** An offset fixes one moment. A rule such as “09:00 every day in Lisbon” needs a named zone. Python’s [`zoneinfo`](https://docs.python.org/3/library/zoneinfo.html) module provides them.
- **Replays.** Loading a corrected file twice must not create two tickets. [INT-03](../INT-03/README.md) teaches safe retries.
- **Changing feeds.** Suppliers add, rename and retype columns. [DAT-06](../DAT-06/README.md) covers data quality and schema change in depth.
- **Mixed encodings.** This lesson assumed UTF-8. Older exports may use another encoding, and reading one with the wrong setting corrupts characters such as é.

### A real case

Scientists who study genes share long lists of gene names as spreadsheet files. Some human genes had short names such as SEPT8, DEC1 and MARCH3. Opened with default settings, Microsoft Excel read names like these as dates and stored a date in place of the name. The name on the page was gone, and nothing warned the person who opened the file.

A [2021 study in PLOS Computational Biology](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1008984) measured how far the damage had spread. Its authors recall that a 2016 screen of 18 journals found the problem in about one fifth of papers that came with Excel gene lists. They then scanned 166,139 genomics articles published from 2014 to 2020. Of those, 11,117 included an Excel gene list, and 3,436 of those contained gene name errors. That is 30.9%. The rate had not fallen after the 2016 warning. It was higher partly because the new scan also caught names that had been turned into five-digit numbers, the form in which Excel stores a date internally.

The study reports that the committee responsible for human gene names had by then changed many of these names. In October 2023 Microsoft announced that [settings to turn off several automatic conversions](https://techcommunity.microsoft.com/blog/microsoft365insiderblog/control-data-conversions-in-excel-for-windows-and-mac/4215336), first offered the year before, were broadly available in Excel for Windows and Mac. The list includes removing leading zeros and converting a string of letters and numbers to a date.

Take three things from it. A gene name is an identifier, like the bus pass, and a tool that guesses types will treat some identifiers as numbers or dates. The errors were silent and survived expert review, so only a rule checked at import would have caught them. And the fix on the producer’s side took years, which is why your importer must defend itself.

### Project task

Build an importer for a small tool-lending library. Allow 60 to 90 minutes. You need Python and a text editor. Invent all the data. The work prepares you for [CAP-01](../CAP-01/README.md), where you ingest events from two accounts and reconcile the counts.

The library’s front desk exports loans as CSV with the columns `loan_id`, `tool`, `member` and `due`. Its website sends reservations as JSON with the same four fields. Loan IDs look like `00412`. Due times carry offsets.

1. **Build the basic version.** Write ten CSV rows and ten JSON objects by hand. Plant three faults in each file, such as a blank ID, a missing tool name and a due time with no offset. Add two good rows that are easy to spoil: a tool name with a comma and an ID with leading zeros. Load both into one list of records and one quarantine list.
   *Acceptance check:* the program prints accepted, rejected and total, and the first two add up to the third. An ID such as `00412` is printed with all its zeros. Every rejected record has a row number and one reason.
2. **Extend it to files.** Read the two files from disk. Check the CSV header against the agreed list before reading records, and catch extra columns. JSON has no header, so check the field names of each object. Write `accepted.csv` and `quarantine.csv`. The quarantine file holds the source file name, record number and reason, and no member names.
   *Acceptance check:* running the program twice produces identical output files. Changing one name in the CSV header makes the program stop without writing an accepted file. A search of `quarantine.csv` finds no member name.
3. **Harden it.** Add a `corrections.csv` in which the desk supplies the missing values for quarantined records. Each line names the source file and record number it corrects. Replay it so that corrected records are accepted exactly once, however many times you run the import. Add `assert` checks for a due time that crosses midnight when converted to UTC. Commit the program, the sample files and a `SETUP.md` as you did in [ENG-01](../ENG-01/README.md).
   *Acceptance check:* after the replay, the quarantine holds only records that are still unresolved. A second replay changes nothing. A fresh clone reproduces the same counts with one command.

### Keep learning

- [The Python Tutorial](https://docs.python.org/3/tutorial/index.html), chapters 3 to 5 and chapter 8. They cover text and lists, loops and functions, dictionaries, and errors and exceptions, in that order. Suits a Basic reader who wants every construct in this lesson explained at length.
- [Working with JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON) on MDN. A gentle account of JSON’s structure. Its code is JavaScript, but the format is the same. Suits a Basic reader.
- [csv: CSV file reading and writing](https://docs.python.org/3/library/csv.html) in the Python documentation. Read the sections on `DictReader`, on dialects and on why files are opened with `newline=""`. Suits an Intermediate reader.
- [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180.txt). Section 2 defines the quoting rules in seven short points. Read it to settle an argument with a supplier. Suits an Intermediate reader.
- [Pydantic’s getting started guide](https://pydantic.dev/docs/validation/latest/get-started/). Rebuild this lesson’s validator as a declared model and compare the error reports. Suits an Intermediate reader.
- [Parse, don’t validate](https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/) by Alexis King. An essay on turning input into a type that cannot hold a bad value, so later code never has to check again. Its examples are in Haskell. Suits an Advanced reader.

## Sources

- [Python CSV documentation](https://github.com/python/cpython/blob/3.12/Doc/library/csv.rst#L150-L171) explains how a dictionary reader maps columns and handles surplus or missing values.
- [Python JSON documentation](https://github.com/python/cpython/blob/3.12/Doc/library/json.rst) shows how arrays become lists and when decoding raises an error.
- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) covers timezone conversion while preserving the instant.
- [csv module introduction](https://docs.python.org/3/library/csv.html) warns that CSV has no well-defined standard. [json: Repeated Names Within an Object](https://docs.python.org/3/library/json.html) states that only the last value is kept.
- [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180.txt), [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259.txt) and [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339.txt) define CSV conventions, JSON and Internet timestamps.
- [datetime.fromisoformat](https://docs.python.org/3/library/datetime.html) records the change in Python 3.11.
- [pandas read_csv](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html) documents `dtype`. The [pandas](https://pypi.org/project/pandas/) and [pydantic](https://pypi.org/project/pydantic/) pages on the Python Package Index give the versions.
- [JSON Lines](https://jsonlines.org/) describes the one-object-per-line format.
- [Gene name errors: Lessons not learned](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1008984), Abeysooriya and others, PLOS Computational Biology, 2021, gives the counts in the real case.
- [Control data conversions in Excel for Windows and Mac](https://techcommunity.microsoft.com/blog/microsoft365insiderblog/control-data-conversions-in-excel-for-windows-and-mac/4215336), Microsoft 365 Insider blog, lists the automatic conversions that can be turned off.

---

[← Terminal, Git and reproducible setup](../ENG-01/README.md) · [Software engineering](../../topics/ENG.md) · [Collections, algorithms and complexity →](../ENG-03/README.md)
