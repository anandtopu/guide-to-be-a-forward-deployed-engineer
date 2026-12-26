# ENG-06 · Debugging an unfamiliar codebase

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 6 of 8

**45 minutes** · Intermediate · Builds on [ENG-05](../ENG-05/README.md)

**Goal.** Trace a calendar-day error to the first wrong transformation and keep boundary cases as regression tests.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You will trace a tiny reporting pipeline on your own computer. Use Python 3.10 or later. On Windows, type `py -3` wherever this lesson says `python3`. The core lesson needs no network. Keep a copy of each failing input, because it becomes a test. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Read a short Python program with functions, loops, lists and dictionaries. [ENG-02](../ENG-02/README.md) explains each piece in a table.
- Write an assertion and explain why a test should fail before the fix. [ENG-05](../ENG-05/README.md#worked-example) teaches both.
- Read a timestamp with an offset, such as `2026-03-03T04:59:00+00:00`, and convert it to another clock. The [worked example in ENG-02](../ENG-02/README.md#worked-example) does one conversion step by step. The page [UTC explained](https://www.timeanddate.com/time/aboututc.html) is a short outside primer.
- Search a folder of files for a word, in your editor or with a terminal command. [ENG-01](../ENG-01/README.md) teaches the terminal.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **UTC offset.** How far a local clock runs ahead of or behind Coordinated Universal Time (UTC), the world’s reference clock. It is written like `-05:00`. Taught in [ENG-02](../ENG-02/README.md).
- **Instant.** One exact moment, the same everywhere on Earth. Clocks in different places show it with different readings. New in this lesson.
- **Trace (by hand).** To follow one record through a program and write down its value after every step. New in this lesson.
- **Boundary case.** An input that sits right at an edge where behavior changes, such as one minute before midnight. New in this lesson.
- **Regression test.** A test you keep after fixing a bug, so the same bug cannot come back unnoticed. New in this lesson.
- **Named time zone.** A region’s full set of clock rules, such as `America/Los_Angeles`, including the dates when its clocks change. A fixed offset holds no dates. New in this lesson.
- **Daylight saving time.** The practice of moving clocks forward in spring and back in autumn. On those two days the local clock skips an hour or repeats one.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A ticket is stamped 04:59 UTC on 3 March. The office clock runs five hours behind UTC. What time and date does the office clock show?</summary>

It shows 23:59 on 2 March. Subtract five hours from 04:59. The subtraction passes midnight, so the date moves back one day. If that took more than a moment, reread the [worked example in ENG-02](../ENG-02/README.md#worked-example), which converts a time with an offset.

</details>

<details>
<summary>2. You fix a bug, then write a test for it, and the test passes. What have you not shown yet?</summary>

You have not shown that the test can detect the bug. A test proves that only when it fails on the old code and passes on the new code. If this was new, reread the [worked example in ENG-05](../ENG-05/README.md#worked-example).

</details>

**Pick your path.** New to debugging other people’s code: read in order. Comfortable with timestamps and offsets: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Imagine a receipt stamped 01:00 Wednesday in London in January. In a city five hours behind London, it was still 20:00 Tuesday. Both clocks describe the same purchase. Removing the time before converting the clock makes it impossible to recover the right sales day.

That receipt is a small model of a bug you will meet in code you did not write. The method for finding such a bug is the same every time. Follow one record through the program. Write down the value you expect after each step. Compare it with the value the program produced. The earliest step where the two differ is where the search narrows.

Think of a parcel that arrives dented. The carrier scanned it at every depot. It was intact at the first depot, intact at the second and dented at the third. You do not inspect the whole network. You look at what happened between the second scan and the third. Following one record through a program and noting its value after each step is called a **trace**, and it gives you the same kind of scans.

In an unfamiliar codebase the hard part is knowing where to begin. Start from something the user can point to, such as the heading “Tickets by day”. Search the project for that label. If the display reads a field named `ticket_day`, search for the code that **writes** that field. Follow its inputs until you reach the original timestamp. If several functions write that field, use the report name or a failing test to identify which one runs here.

Keep one record that fails and another that succeeds. Compare the same intermediate values for both before you decide which function to change. The failing record shows where the first wrong value appears. The passing record shows which steps you can leave alone, and it exposes a repair that fixes one case by breaking another.

| Step | What you do | What you write down |
| --- | --- | --- |
| 1. Reproduce | Get one record with the wrong result and a similar one with the right result | Both inputs and the answers the customer expects |
| 2. Walk backward | Go from the wrong number on the screen back to the raw input | The list of steps, in order |
| 3. Replay forward | Send both records through every step | The expected value and the actual value after each step |
| 4. Find the first mismatch | Stop at the earliest step where the two differ | The name of that step |
| 5. Fix and pin | Change that step only and keep both records as tests | Two regression tests |

Two words make the rest easier. An **instant** is one exact moment, the same everywhere on Earth. A clock reading is how one place writes that moment down. The receipt’s instant has two readings, 01:00 Wednesday and 20:00 Tuesday. A bug of this kind almost always confuses a reading with the instant.

A customer cares because a wrong day changes decisions. If Monday’s late tickets are counted on Tuesday, Monday night looks quiet and gets fewer staff. A repair made at the wrong step is worse, because the report now has two bugs that sometimes cancel out.

## Scenario

A logistics customer runs a report called Tickets by day. The dispatcher says Monday’s report is missing a late ticket, and the same ticket appears in Tuesday’s total.

The customer uses a fixed business clock for this report. It runs five hours behind UTC all year, written UTC−05:00. You have never seen the code and you have no access to production. You must locate the first bad value before you edit anything.

The dispatcher puts it this way: “The ticket came in at 23:59 on Monday 2 March. I watched it arrive. Your report says Tuesday.” You succeed when you can name the first step that produces a wrong value, change only that step, and leave behind tests that fail if the bug returns.

The fictional project has three files that matter.

```text
reports/render.py   prints the table under the heading "Tickets by day"
reports/daily.py    builds the rows and writes the field ticket_day
ingest/parse.py     turns the raw text of each ticket into a timestamp
```

You do not know that yet. Finding it out is step 1.

### How it works

#### Step 1. Start from what the user can point to

The dispatcher can point to a heading on a screen. Search the project for those exact words. In a Git repository, `git grep` searches every tracked file and `-n` adds line numbers.

```text
$ git grep -n "Tickets by day"
reports/render.py:12:    print("Tickets by day")
```

Open that file. A few lines below the heading, the code prints `row["ticket_day"]`. Now search for the field.

```text
$ git grep -n "ticket_day"
reports/daily.py:31:    row["ticket_day"] = stamp.date().isoformat()
reports/render.py:15:    print(row["ticket_day"], row["count"])
```

One line reads the field and one line writes it. The writer is the line to study. Your editor’s search across files does the same job if you prefer it.

> [!TIP]
> Search for the exact words on the screen before you read any code. A label, an error message or a column name leads you to the right file faster than reading from the top of the project.

#### Step 2. Walk backward to the raw input

From the writer, follow each value back to where it came from. `stamp` comes from `ingest/parse.py`, which reads the raw text of a ticket. Write the steps in the order the data travels.

```mermaid
flowchart TD
    Raw[Raw timestamp text] --> Parse[Parse into an instant]
    Parse --> Local[Convert to the shift clock]
    Local --> Day[Take the calendar day]
    Day --> Count[Count tickets per day]
    Parse --> Early[Old code takes the day too early]
    Early --> Count
```

The diagram shows the path a ticket should take down the main line. The raw text is parsed into an instant, the instant is converted to the shift clock, the calendar day is taken from that clock and the tickets are counted per day. The side branch shows what the old code does. It takes the day straight after parsing and skips the conversion.

Each step has one job. Parsing should preserve the instant. Conversion should show the business clock. Only then should the code extract the calendar date. A date alone has already lost the hour needed for conversion.

#### Step 3. Choose two records and write the expected values first

Pick the dispatcher’s ticket and a neighbor that the report counts correctly. Both arrive on 3 March by the UTC clock, two minutes apart. Work out by hand what each step should produce.

| Step | Failing record | Passing record |
| --- | --- | --- |
| Raw text | `2026-03-03T04:59:00+00:00` | `2026-03-03T05:01:00+00:00` |
| After parsing | 3 March 04:59 UTC | 3 March 05:01 UTC |
| On the shift clock | 2 March 23:59 | 3 March 00:01 |
| Calendar day | 2 March | 3 March |

You wrote these before running anything. That matters. If you run the program first, it is easy to read its output and decide it looks reasonable.

#### Step 4. Replay forward and stop at the first mismatch

Three pieces of Python do the work in this lesson.

- `datetime.fromisoformat(raw)` parses the text into a timestamp. The text ends in `+00:00`, so the result knows its offset. Python calls such a timestamp **aware**. A timestamp with no offset is **naive**, and Python cannot place it on the world’s timeline.
- `stamp.astimezone(shift)` gives the same instant as read on another clock. It never changes the moment.
- `.date()` throws the time away and keeps the calendar date of whichever clock the value is on.

Two aware timestamps on different clocks are equal when they are the same instant. So `local == stamp` is true for 23:59 on the shift clock and 04:59 UTC. That check confirms the conversion kept the instant. It says nothing about the calendar date, which differs between the two.

Now compare your table with the program, one step at a time. Stop at the first row where they differ. Everything before that row is cleared. The defect is in that step or in the value handed to it.

```mermaid
stateDiagram-v2
    [*] --> Reproduce
    Reproduce --> Trace: wrong output confirmed
    Trace --> Mismatch: one step gives a wrong value
    Mismatch --> Fix: change that step only
    Fix --> Trace: the passing record broke
    Fix --> Pinned: both records pass
    Pinned --> [*]
```

The diagram shows the loop. You reproduce the wrong output, then trace both records. When one step gives a wrong value you have the mismatch, and you change that step only. If the passing record breaks, you go back to tracing. When both records pass, you pin them as tests and stop.

Use the trace to rule out other explanations. If the raw timestamp already says the wrong hour, investigate the source. If the shift clock is right but the report date is wrong, inspect which value feeds the date calculation.

#### Step 5. Fix that step only, then pin both records

Change the one step that produced the first wrong value. Then keep both records as tests. A **regression test** is a test you keep after a fix so that a later change that breaks either case raises an error.

The passing record earns its place. A tempting repair is to move every ticket back one day. That fixes the dispatcher’s ticket and breaks the neighbor. With both records pinned, that repair fails at once.

#### The new Python in this example

[ENG-02](../ENG-02/README.md) explained functions, loops, lists, `assert` and the first date tools. These are the additions.

| Code | What it means |
| --- | --- |
| `from collections import Counter` | Load a dictionary made for counting. Every new key starts at zero |
| `timezone(timedelta(hours=-5))` | A clock that always runs five hours behind UTC. A `timedelta` is a length of time |
| `cases = [("...", "..."), ...]` | A list of pairs. Each pair holds the raw text and the date you expect |
| `for raw, expected in cases:` | Take one pair at a time and name its two parts |
| `.isoformat()` | Write a date as text, such as `2026-03-02` |
| `stamp.astimezone(shift).date().isoformat()` | Read it from left to right: change the clock, keep the date, write it as text |
| `totals = Counter()` and `totals[day(stamp)] += 1` | Start with no counts, then add one to the count for that day |
| `stamp.strftime("%H:%M")` | Write only the hour and minute as text |
| `cases[0][0]` | Positions count from 0. This is the first pair, and the first item in it |
| `a != b` | True when the two values differ |

## Worked example

Before you read the steps, predict one thing. The old code calls `.date()` on the parsed timestamp. Which date does it give the 04:59 ticket?

Compare two events on March 3 UTC. Subtract five hours to read each timestamp on the shift clock, then extract its local date.

1. **Parse the failing record.** The raw text is `2026-03-03T04:59:00+00:00`. Parsing gives 3 March 04:59 with offset +00:00. Your table says the same. This step is cleared.
2. **Convert it to the shift clock.** 04:59 minus five hours is 23:59 on 2 March. The program’s `local` value shows 23:59. The assertion `local == stamp` holds, so the instant survived. This step is cleared too.
3. **Take the calendar day.** Your table says 2 March. The old code uses `stamp.date()`. `stamp` is still on the UTC clock, so the answer is 3 March. This is the first mismatch. The old code took the date from the wrong clock.
4. **Apply the repair to the same record.** The corrected function converts first and takes the date second: `stamp.astimezone(shift).date()`. It returns 2 March.
5. **Replay the passing record.** `2026-03-03T05:01:00+00:00` is 00:01 on 3 March on the shift clock. The old code says 3 March and the corrected code says 3 March. The old code was right here by coincidence, because the two clocks happen to share a date at that moment.
6. **Count.** The corrected report has one ticket on 2 March and one on 3 March.

| UTC time | Shift time | Old report date | Correct date |
| --- | --- | --- | --- |
| 04:59 | March 2 at 23:59 | March 3 | March 2 |
| 05:01 | March 3 at 00:01 | March 3 | March 3 |

The adjusted report counts one ticket per day. The script prints these four columns in order. A regression test keeps both examples so a later change that breaks either case raises an error.

The script also checks its own reproduction. One assertion states that the old method gives the wrong day for the first record. If someone changes the example so that the bug no longer shows, that line fails.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-06`.

<!-- run-example -->
```python
from collections import Counter
from datetime import datetime, timedelta, timezone

shift = timezone(timedelta(hours=-5))
cases = [
    ("2026-03-03T04:59:00+00:00", "2026-03-02"),
    ("2026-03-03T05:01:00+00:00", "2026-03-03"),
]

def day(stamp):
    return stamp.astimezone(shift).date().isoformat()

totals = Counter()
for raw, expected in cases:
    stamp = datetime.fromisoformat(raw)
    old = stamp.date().isoformat()
    local = stamp.astimezone(shift)
    assert local == stamp
    assert day(stamp) == expected
    totals[day(stamp)] += 1
    print(stamp.strftime("%H:%M"), local.strftime("%H:%M"), old, day(stamp))

assert datetime.fromisoformat(cases[0][0]).date().isoformat() != cases[0][1]
assert totals == {"2026-03-02": 1, "2026-03-03": 1}
```

```text
04:59 23:59 2026-03-03 2026-03-02
05:01 00:01 2026-03-03 2026-03-03
```

</details>

The old code extracted the UTC date too early. The second record appears correct by coincidence. Keeping both cases catches a tempting fix that moves every record back a day.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Editing code before you can reproduce the wrong output | You cannot tell whether your change fixed anything | Get one failing input and the expected answer first, and run it |
| Repairing the place where the symptom shows | The count looks right for the reported ticket and wrong for others, and the real defect stays | Trace backward and change the earliest step with a wrong value |
| Keeping only the failing record | A repair that shifts every ticket by a day passes your only test | Keep a passing neighbor and a case exactly on the boundary |
| Taking the date before converting the clock | Tickets near midnight land on the neighboring day | Convert the full timestamp to the business clock, then take the date |
| Reading the program’s output before writing what you expect | Wrong values look plausible and you clear a broken step | Fill in the expected column by hand first |

## Field case

### A missing hour turns out to be two readings with the same label

An electricity customer reports 5 kWh missing from a Los Angeles meter on November 1, 2020. The importer accepted both readings. Operations suspects a network loss. Follow the values through the report before asking the vendor to resend anything.

| Input time in UTC | Local clock | Energy | Report key |
| --- | --- | ---: | --- |
| 08:15 | 01:15 at UTC−07:00 | 5 kWh | M4, 01:15 |
| 09:15 | 01:15 at UTC−08:00 | 7 kWh | M4, 01:15 |

Clocks moved back an hour. Both conversions are correct. A **key** is what the program uses to distinguish entries. Here the report keeps a dictionary per day and assigns each value to the meter and displayed time. The second write replaces the first, leaving 7 kWh where the source sums to 12.

Put a check just before and after building the dictionary. Expect two distinct intervals and 12 kWh. Keep the meter and UTC instant as identity, then display local labels with their offsets. Verify both readings with `ZoneInfo("America/Los_Angeles")` using a timezone database. Windows does not supply one to Python, so install the `tzdata` package there first.

**New requirement.** Operations wants a single 01:00 row grouping both repeated hours. Should the report keep the latest reading?

<details>
<summary>Separate identity from display</summary>

Keep both source intervals. Group them for display and sum their energy to 12 kWh, labeling the repeated hour explicitly. This works because each reading measures energy for its own interval. A cumulative meter register would need a different calculation.

</details>

## Practice

### 1. Basic · Read one traced line

Read the first printed line. Which two values show the same instant, and which date belongs on the shift report?

<details>
<summary>Check your answer</summary>

04:59 UTC equals 23:59 on the preceding local day. The shift report should use March 2. Seeing different clock readings is expected. The bug is using March 3 for the shift.

</details>

### 2. Intermediate · Test the exact boundary

Allow 5 minutes. Work in the `demo.py` you saved from the worked example.

1. Add a case to `cases` for `2026-03-03T05:00:00+00:00`. Predict the local date, then update the final counts.
2. Run `python3 demo.py`. Label each row as before, at or after midnight. Explain why both previous cases still matter.
3. Temporarily move every result back one day. In `day`, replace the return line with `return (stamp.date() - timedelta(days=1)).isoformat()`. Identify which cases disprove that approach. Restore the conversion.

<details>
<summary>Check your work</summary>

Midnight starts March 3. The totals become one on March 2 and two on March 3. A previous-day answer suggests an inclusive end boundary. Treat the next midnight as the start of the next shift. Subtracting one day works only on the early example. The tests at and after midnight catch the regression. The script stops at its first failed assertion, so you see one failure at a time. Swap the order of the last two cases to see the other one fail.

</details>

### 3. Advanced · Find the first wrong step in a report that follows the seasons

Allow 45 to 60 minutes. Use only the Python standard library. On Windows, run `py -3 -m pip install tzdata` first, because Python has no time zone database there without it.

The customer opens a second site in Chicago. Its dispatcher writes: “In July, tickets opened just after midnight are counted on the day before. In January the report is right.” Chicago follows daylight saving time, so its clock is not a fixed distance from UTC.

Save this code as `report.py`. Treat it as code you did not write, and do not edit it yet.

```python
from collections import Counter
from datetime import datetime, timedelta, timezone

SITE_CLOCK = timezone(timedelta(hours=-6))  # "Chicago is six hours behind UTC"


def parse(raw):                      # step 1: text to instant
    return datetime.fromisoformat(raw)


def localize(stamp):                 # step 2: instant to the site's clock
    return stamp.astimezone(SITE_CLOCK)


def day_key(local):                  # step 3: site clock to calendar day
    return local.date().isoformat()


def count_by_day(raws):              # step 4: count tickets per day
    return Counter(day_key(localize(parse(raw))) for raw in raws)
```

Do these four things in a second file, saved in the same folder.

1. **Trace.** Write `trace(raw)`, which returns the value after each of the first three steps. Run it for a January record, `2026-01-13T05:30:00+00:00`, and for the July complaint, `2026-07-07T05:30:00+00:00`.
2. **Compare with a trusted reference.** Write `expected(raw)`, which computes the same three values with `ZoneInfo("America/Chicago")`. Write `first_mismatch(raw)`, which returns the first step where the two differ, or `None`. Say which step is first wrong for July and what January shows.
3. **Fix and pin.** Repair that step only. You may now edit `report.py`, or replace the one function from your second file as the solution does. Pin eight records as regression tests: the two above, one minute before and exactly at a July midnight, the minute before and the minute after the clocks go forward on 8 March 2026, and the two readings of 01:30 on 1 November 2026, when the clocks go back.
4. **Add a production check.** Generate one ticket per hour for 96 hours starting at `2026-10-31T00:00:00+00:00` and count them per site day. The day the clocks go back must hold 25 tickets. Then print whether the two 01:30 readings are equal with `==`, and whether they are equal after you convert both to UTC.

Hand in the program, its output and two sentences: where the first mismatch was, and what you would use to tell two tickets apart.

These pieces of Python help.

| Code | What it means |
| --- | --- |
| `import report` and `report.parse(raw)` | Load the file `report.py` from the same folder and use one of its functions |
| `ZoneInfo("America/Chicago")` | A named time zone, used wherever a `timezone` fits. Load it with `from zoneinfo import ZoneInfo` |
| `for step in got:` | Loop over the keys of the dictionary `got`, in the order they were added |
| `first_mismatch(raw)[0]` | The first item of the group of values that the function returned |
| `report.localize = localize` | Swap the function inside the loaded module for your own version. It lets you try a repair without editing the file. A real repair belongs in `report.py` |
| `Counter(... for raw in raws)` | Work out one value per record and count how often each appears |
| `assert condition, raw` | As before, and print `raw` when the condition is false |
| `cases[-2:]` | The last two items of the list |
| `stamp.strftime("%H:%M %z")` | The hour and minute, followed by the offset, such as `01:30 -0600` |
| `start + timedelta(hours=h)` | The moment `h` hours after `start` |
| `dict(sorted(totals.items()))` | The same counts with the days in order |

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.11, 3.12 and 3.14. Save it beside `report.py` and run it.

```python
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import report

SITE = ZoneInfo("America/Chicago")
UTC = timezone.utc


def trace(raw):
    """Run one record through the code under test and keep every intermediate value."""
    stamp = report.parse(raw)
    local = report.localize(stamp)
    return {"1 parse": stamp.isoformat(), "2 localize": local.isoformat(),
            "3 day_key": report.day_key(local)}


def expected(raw):
    """The same three values from a trusted reference, the named time zone."""
    stamp = datetime.fromisoformat(raw)
    local = stamp.astimezone(SITE)
    return {"1 parse": stamp.isoformat(), "2 localize": local.isoformat(),
            "3 day_key": local.date().isoformat()}


def first_mismatch(raw):
    got, want = trace(raw), expected(raw)
    for step in got:
        if got[step] != want[step]:
            return step, got[step], want[step]
    return None


january = "2026-01-13T05:30:00+00:00"
july = "2026-07-07T05:30:00+00:00"
for name, raw in (("january", january), ("july", july)):
    print(name, trace(raw))
    print("   first mismatch:", first_mismatch(raw))
assert first_mismatch(january) is None
assert first_mismatch(july)[0] == "2 localize"


def localize(stamp):                 # the repair changes step 2 only
    return stamp.astimezone(SITE)


report.localize = localize

cases = [
    ("2026-01-13T05:30:00+00:00", "2026-01-12"),  # winter, 23:30 the evening before
    ("2026-07-07T04:59:00+00:00", "2026-07-06"),  # summer, one minute before midnight
    ("2026-07-07T05:00:00+00:00", "2026-07-07"),  # summer, exactly midnight
    ("2026-07-07T05:30:00+00:00", "2026-07-07"),  # the customer's complaint
    ("2026-03-08T07:59:00+00:00", "2026-03-08"),  # last minute before clocks go forward
    ("2026-03-08T08:00:00+00:00", "2026-03-08"),  # first minute after
    ("2026-11-01T06:30:00+00:00", "2026-11-01"),  # 01:30 before clocks go back
    ("2026-11-01T07:30:00+00:00", "2026-11-01"),  # 01:30 again, one hour later
]
for raw, day in cases:
    assert first_mismatch(raw) is None, raw
    assert report.count_by_day([raw]) == {day: 1}, raw

a, b = (report.localize(report.parse(raw)) for raw, _ in cases[-2:])
print("repeated hour:", a.strftime("%H:%M %z"), "and", b.strftime("%H:%M %z"),
      "| a == b:", a == b,
      "| equal as UTC:", a.astimezone(UTC) == b.astimezone(UTC),
      "| gap:", b.astimezone(UTC) - a.astimezone(UTC))
assert a.astimezone(UTC) != b.astimezone(UTC)

start = datetime(2026, 10, 31, 0, 0, tzinfo=UTC)
hourly = [(start + timedelta(hours=h)).isoformat() for h in range(96)]
totals = report.count_by_day(hourly)
print("hourly tickets per site day:", dict(sorted(totals.items())))
assert totals["2026-11-01"] == 25 and sum(totals.values()) == 96
print("all checks passed")
```

```text
january {'1 parse': '2026-01-13T05:30:00+00:00', '2 localize': '2026-01-12T23:30:00-06:00', '3 day_key': '2026-01-12'}
   first mismatch: None
july {'1 parse': '2026-07-07T05:30:00+00:00', '2 localize': '2026-07-06T23:30:00-06:00', '3 day_key': '2026-07-06'}
   first mismatch: ('2 localize', '2026-07-06T23:30:00-06:00', '2026-07-07T00:30:00-05:00')
repeated hour: 01:30 -0500 and 01:30 -0600 | a == b: True | equal as UTC: False | gap: 1:00:00
hourly tickets per site day: {'2026-10-30': 5, '2026-10-31': 24, '2026-11-01': 25, '2026-11-02': 24, '2026-11-03': 18}
all checks passed
```

A correct result has these features.

- **First mismatch.** July goes wrong at step 2. The program shows 23:30 at −06:00 and the reference shows 00:30 at −05:00. The day in step 3 is wrong too, but it is wrong because of what step 2 handed over. Changing `day_key` would be repairing the symptom.
- **January.** The January record matches at every step. Chicago is six hours behind UTC in winter, so the hand-written offset is right for part of the year. That is why the bug survived its first tests.
- **The repair.** Only `localize` changes. It now asks a named time zone, which knows the dates when the offset changes.
- **The 25-hour day.** 1 November holds 25 tickets and the five days add up to 96. The unrepaired code gives 24 for 1 November, because a fixed offset makes every day 24 hours long.
- **The equality surprise.** The two 01:30 readings are an hour apart, and `a == b` still prints `True`. The Python documentation states that when two aware timestamps share the same time zone object, the comparison ignores the offset and looks only at the clock reading. Converted to UTC, they differ by one hour.

A good pair of sentences: the first wrong value appears in `localize`, which applies a fixed −06:00 where Chicago is at −05:00 in July. Tickets are told apart by their UTC instant, never by a local clock reading, because a local reading can repeat.

A reviewer would ask one more thing. Counts for past days were produced by the old code. Fixing the code does not fix the stored numbers, so someone has to decide whether to recompute them.

</details>

## Quiz

1. Which pair of inputs gives the most useful starting point for a suspected midnight bug?
   - A. Two copies of the same record from yesterday
   - B. Two otherwise similar events just before and after local midnight
   - C. Two unrelated events at noon in different cities

2. Two distinct UTC readings map to the same local clock time with different offsets. Conversion is correct but a dictionary retains only one. Where should you inspect first?
   - A. The key used to store each reading
   - B. The order in which the report sorts its final rows
   - C. The number of decimal places used to display energy

3. A new office observes daylight saving time. What would make the test representative?
   - A. Reuse today’s offset throughout the year
   - B. Use its named timezone and add cases near both clock changes
   - C. Compare calendar dates without hours

<details>
<summary>Answers and explanations</summary>

1. **B** — Keeping other details fixed helps isolate the effect of the date boundary.
2. **A** — A key using only the local clock can repeat when clocks move back. A per-meter UTC instant keeps these two readings distinct.
3. **B** — A named timezone can apply different offsets at different instants. A fixed offset cannot express seasonal changes.

</details>

## Interview

Take three minutes. A second office follows daylight saving time. Award one point each for locating the first faulty conversion, requesting the named timezone and proposing transition-day tests with trusted timezone data.

## Handoff

“Two local dates now reconcile. Reporting operations should confirm each site’s calendar rule before refreshing historical counts.”

Add what the fix does not cover. The repair changes how new reports are built. Counts already stored for past days came from the old code. Reporting operations owns the decision to recompute them, and each site’s manager owns the answer to which clock the site’s day follows.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson’s pipeline had four steps in one file. A real codebase has thousands of files, and nobody reads them all. The method stays the same and the tools get stronger.

| Your question | Tool | What it gives you |
| --- | --- | --- |
| Where do these words on the screen come from? | [`git grep -n`](https://git-scm.com/docs/git-grep), or [ripgrep](https://github.com/BurntSushi/ripgrep) outside a repository | Every file and line that contains the text |
| Who last changed this line, and in which commit? | [`git blame`](https://git-scm.com/docs/git-blame) | The commit and author beside each line of a file |
| When did this piece of code appear or vanish? | [`git log -S`](https://git-scm.com/docs/git-log) followed by the text | The commits that added or removed that text |
| Which commit introduced the bug? | [`git bisect`](https://git-scm.com/docs/git-bisect) | A search through history that halves the suspects at each step |
| What is this value right now? | `breakpoint()`, which opens the [pdb debugger](https://docs.python.org/3/library/pdb.html), or a log line | The program paused at that line, with every variable open to inspection |

**Bisecting is the trace idea applied to history.** If the report was right last month and is wrong today, some commit in between changed it. `git bisect` checks out a commit in the middle and asks you whether the bug is present. Each answer removes half of the remaining commits. With `git bisect run` and a script that exits with 0 for good and 1 for bad, Git does the whole search without you. The project task below has you do this.

**You rarely get production access.** Ask the customer for one record that shows the problem and one similar record that does not, with personal data removed. Ask for the exact report name, the time the person looked and the clock that person works by. With those you can reproduce most data bugs on a laptop. [OPS-05](../OPS-05/README.md) covers the logs and traces that a running system gives you.

**Time zone habits that prevent this class of bug.**

- Store and compare instants in UTC. Convert to a local clock at the edge, when a person will read the value or when a business rule is written in local time, such as “a day starts at midnight in Chicago”.
- Use a named time zone and never a hand-written offset for a place that changes its clocks. The rules live in the [IANA Time Zone Database](https://www.iana.org/time-zones), which is updated as governments change them. Changes can come late. Release 2026f, dated 27 October 2026, recorded that Cuba would not move its clocks back on 1 November, five days later.
- Keep that database current where your code runs. The Python [zoneinfo documentation](https://docs.python.org/3/library/zoneinfo.html) notes that Windows has no system copy, so Python projects there depend on the `tzdata` package.
- Use the UTC instant as the identity of an event. A local reading can repeat or be skipped.

**Team habits.**

- Write down each guess and what disproved it. Debugging notes stop you from testing the same idea twice and let a colleague take over.
- Commit the smallest failing input together with its regression test.
- After a fix, search for the same pattern elsewhere. A date taken before a conversion is rarely written only once.

**Where this lesson’s version breaks.** Some bugs do not reproduce on demand because they depend on timing. [ENG-07](../ENG-07/README.md) covers work that overlaps. Some fields are written by several functions, and a cache can serve an old value long after the code is fixed. Stored results that were computed by the old code stay wrong until someone recomputes them, which [DAT-07](../DAT-07/README.md) treats under backfills.

### A real case

At midnight UTC on 1 January 2017 a leap second was added to the world’s clocks. Cloudflare’s engineering blog describes [how that second broke part of its DNS service](https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/). DNS is the system that turns a name such as `example.com` into the address of a computer. Some lookups began to fail for customers who used a kind of DNS record called a CNAME, which points one name at another.

The failure showed up in a random-number function. Cloudflare’s DNS server, written in the Go language, asks other servers called resolvers for some answers, and picks one with a weighted random choice. Go’s `rand.Int63n` raises an error, called a panic, when it is given a negative number. The first wrong value was produced earlier. The code measured how long each lookup took by subtracting one reading of the clock from another. It assumed that time cannot go backward. During the leap second the clock stepped back, so a subtraction could give a negative duration. The server smooths many measurements into one figure per resolver. After a few bad ones that figure went negative too, and it was handed to the random-number function.

The post reports that at the peak about 0.2% of DNS queries were affected. The most affected machines were patched in 90 minutes and the fix was everywhere by 06:45 UTC. The fix went in at the first wrong value. It stopped negative durations from being recorded, so they could not reach the choice of resolver. Go itself changed later. The [Go 1.9 release notes](https://go.dev/doc/go1.9) describe a `time` package that tracks a steady clock inside each time value, so subtracting two of them is safe when the wall clock is adjusted.

Take two things from this. The line that fails is often far from the line that is wrong. The server already caught the panic and kept running, and customers still saw failed lookups until the bad measurement was dealt with. The boundary case, a minute with 61 seconds, is exactly the input a regression test should keep.

### Project task

Hunt a bug through a history you did not write. It takes 60 to 90 minutes and needs Python and Git 2.28 or later. On Windows, install `tzdata` as in the Advanced exercise. The work prepares you for [CAP-01](../CAP-01/README.md), where you inherit a ticket integration and must change it safely.

The fictional setting: a gym in Lisbon counts class attendance by local day. Members say that late-evening classes in summer are counted on the wrong day. The report was correct a few weeks ago.

Save this script as `make_history.py` in a new, empty folder and run it once with `python3 make_history.py`. It creates a Git repository with eight commits. One of them introduced the bug. Do not read the commits yet.

```python
"""Create a small Git history in the current folder. One commit hides a bug."""
import subprocess

GOOD = "    return stamp.astimezone(SITE).date().isoformat()\n"
BAD = "    return stamp.date().isoformat()\n"
HEAD = ("from datetime import datetime\nfrom zoneinfo import ZoneInfo\n\n"
        'SITE = ZoneInfo("Europe/Lisbon")\n\n\ndef class_day(raw):\n'
        "    stamp = datetime.fromisoformat(raw)\n")
notes = ["Add class_day", "Document the input format", "Add the weekly summary",
         "Rename a variable", "Speed up day lookup", "Add the instructor column",
         "Tidy imports", "Add the monthly summary"]


def git(*args):
    subprocess.run(["git", *args], check=True, capture_output=True)


git("init", "-b", "main")
git("config", "user.name", "Practice")
git("config", "user.email", "practice@example.com")
for number, note in enumerate(notes, 1):
    body = BAD if number >= 5 else GOOD
    with open("attendance.py", "w", encoding="utf-8", newline="\n") as file:
        file.write(HEAD + body + f"\n\n# change {number}: {note}\n")
    git("add", "attendance.py")
    git("commit", "-m", note)
print("created", len(notes), "commits")
```

Reading the script gives the answer away, so treat it as a sealed box until you finish step 2.

1. **Build the basic version.** Write `check.py`. It imports `class_day` from `attendance` and exits with status 0 when a class at `2026-07-14T23:30:00+00:00` is counted on `2026-07-15`, and with status 1 otherwise. That class starts at 00:30 Lisbon summer time. Use `sys.exit`.
   *Acceptance check:* on the latest commit, `python3 check.py` exits with status 1. Print the status with `echo $?` in a Unix shell or `echo $LASTEXITCODE` in PowerShell.
2. **Extend it with a search through history.** Run `git bisect start HEAD HEAD~7`, which tells Git that the latest commit is bad and the first one is good. Run `git bisect run python3 check.py`, or `git bisect run py -3 check.py` on Windows. When it finishes, run `git bisect reset`. Open the commit Git named with `git show` and trace the July record through the old line and the new line by hand.
   *Acceptance check:* Git reports one commit as the first bad commit after testing only two or three of the eight. You can say in one sentence which step of the pipeline that commit removed.
3. **Harden it.** Repair `attendance.py` on `main`. Replace `check.py` with a `test_attendance.py`. Pin the July record, a January record that both versions count correctly, one minute before midnight and midnight itself in July, and both 2026 clock changes in Lisbon, on 29 March and 25 October. For 25 October, convert `00:30` and `01:30` UTC to Lisbon time. Assert that both read 01:30 there and that they are different instants in UTC. Give each case its own test. Commit the repair and the tests together, as one commit.
   *Acceptance check:* `python3 -m unittest -v` passes on your repair. Bring back the buggy file with `git checkout HEAD~1 -- attendance.py` and run the tests again. The July record and the midnight test fail. The January test and the test one minute before midnight still pass, because the UTC date and the Lisbon date agree there. Restore your repair with `git checkout HEAD -- attendance.py`.

### Keep learning

- [Debugging and Profiling](https://missing.csail.mit.edu/2026/debugging-profiling/) from MIT’s Missing Semester course, 2026 edition. Read the debugging half for print debugging, logging and debuggers. Suits a Basic reader.
- [git bisect](https://git-scm.com/docs/git-bisect) in the Git documentation. Read the basic commands and the section on `bisect run`. Suits an Intermediate reader doing the project task.
- [datetime](https://docs.python.org/3/library/datetime.html) in the Python documentation. Read “Aware and Naive Objects” and the comparison rules for `datetime`. They explain the equality surprise in the Advanced exercise. Suits an Intermediate reader.
- [zoneinfo](https://docs.python.org/3/library/zoneinfo.html) in the Python documentation. It contains the Los Angeles example from 1 November 2020 that the field case is built on. Suits an Intermediate reader.
- [How and why the leap second affected Cloudflare DNS](https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/). A short incident write-up that walks from the symptom back to the first wrong value. Suits any reader.
- [PEP 495, Local Time Disambiguation](https://peps.python.org/pep-0495/). The design document for the `fold` attribute that tells the two readings of a repeated hour apart. Suits an Advanced reader.

## Sources

- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) explains how timezone conversion preserves an instant.
- [Python zoneinfo](https://github.com/python/cpython/blob/3.12/Doc/library/zoneinfo.rst#L63-L89) shows two UTC instants mapping to one local clock reading with different offsets.
- [Python datetime, current documentation](https://docs.python.org/3/library/datetime.html) states that two aware values with the same time zone object are compared by clock reading alone.
- [How and why the leap second affected Cloudflare DNS](https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/) gives the cause, the share of queries affected, the timeline and the fix.
- [Go 1.9 release notes](https://go.dev/doc/go1.9) describe the later change to the `time` package.
- [git bisect](https://git-scm.com/docs/git-bisect) documents the search and how `bisect run` reads a script’s exit status.
- [IANA Time Zone Database](https://www.iana.org/time-zones) lists the current release, its date and the change for Cuba, and explains why the data changes.

---

[← Unit, integration and contract tests](../ENG-05/README.md) · [Software engineering](../../topics/ENG.md) · [Concurrency and bounded work →](../ENG-07/README.md)
