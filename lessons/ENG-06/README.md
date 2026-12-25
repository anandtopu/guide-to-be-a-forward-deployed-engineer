# ENG-06 · Debugging an unfamiliar codebase

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 6 of 8

**25 minutes** · Beginner · Builds on [ENG-05](../ENG-05/README.md)

**Goal.** Trace a calendar-day error to the first wrong transformation and keep boundary cases as regression tests.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ to trace a tiny offline reporting pipeline. Keep a copy of each failing input.

## Key idea

Imagine a receipt stamped 01:00 Wednesday in London in January. In a city five hours behind London, it was still 20:00 Tuesday. Both clocks describe the same purchase. Removing the time before converting the clock makes it impossible to recover the right sales day.

When investigating an unfamiliar program, write down the expected value at each step. The earliest mismatch narrows the search for the defect.

## Scenario

A dispatcher’s Monday report is missing a late ticket. It appears in Tuesday’s totals. The customer uses a fixed UTC−05:00 business clock for this report. You have no production access. Locate the first bad value before editing anything.

### How it works

```mermaid
flowchart LR
    Raw --> Parse --> Localize --> Day --> Count
```

Start at the wrong count and follow the data back to the source. Then replay one record forward. Parsing should preserve the instant, conversion should show the business clock and only then should the code extract the calendar date. A date alone has already lost the hour needed for conversion.

## Worked example

Compare two events on March 3 UTC. Subtract five hours to read each timestamp on the shift clock, then extract its local date.

| UTC time | Shift time | Old report date | Correct date |
| --- | --- | --- | --- |
| 04:59 | March 2 at 23:59 | March 3 | March 2 |
| 05:01 | March 3 at 00:01 | March 3 | March 3 |

The adjusted report counts one ticket per day. The script prints these four columns in order. A **regression test** keeps both examples so a later change that breaks either case raises an error.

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

## Practice

### 1. Quick check

Read the first printed line. Which two values show the same instant, and which date belongs on the shift report?

<details>
<summary>Check your answer</summary>

04:59 UTC equals 23:59 on the preceding local day. The shift report should use March 2. Seeing different clock readings is expected. The bug is using March 3 for the shift.

</details>

### 2. Test the exact boundary · 5 minutes

1. Add a case to `cases` for `2026-03-03T05:00:00+00:00`. Predict the local date, then update the final counts.
2. Run `python3 demo.py`. Label each row as before, at or after midnight. Explain why both previous cases still matter.
3. Temporarily move every result back one day by subtracting `timedelta(days=1)` from the unconverted date in `day`. Identify which cases disprove that approach. Restore the conversion.

<details>
<summary>Check your work</summary>

Midnight starts March 3. The totals become one on March 2 and two on March 3. A previous-day answer suggests an inclusive end boundary. Treat the next midnight as the start of the next shift. Subtracting one day works only on the early example. The tests at and after midnight catch the regression.

</details>

## Quiz

1. Which pair of inputs gives the most useful starting point for a suspected midnight bug?
   - A. Two copies of the same record from yesterday
   - B. Two otherwise similar events just before and after local midnight
   - C. Two unrelated events at noon in different cities

2. What information disappears if the program extracts only the UTC date first?
   - A. The order of dictionary keys
   - B. The site's preferred display format
   - C. The hour needed to determine the local date

3. A new office observes daylight saving time. What would make the test representative?
   - A. Reuse today’s offset throughout the year
   - B. Use its named timezone and add cases near both clock changes
   - C. Compare calendar dates without hours

<details>
<summary>Answers and explanations</summary>

1. **B** — Keeping other details fixed helps isolate the effect of the date boundary.
2. **C** — A UTC date spans parts of two different local dates in this example.
3. **B** — A named timezone can apply different offsets at different instants. A fixed offset cannot express seasonal changes.

</details>

## Interview

Take three minutes. A second office follows daylight saving time. Award one point each for locating the first faulty conversion, requesting the named timezone and proposing transition-day tests with trusted timezone data.

## Handoff

“Two local dates now reconcile. Reporting operations should confirm each site's calendar rule before refreshing historical counts.”

## Sources

- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) explains how timezone conversion preserves an instant.
- [Python zoneinfo](https://github.com/python/cpython/blob/3.12/Doc/library/zoneinfo.rst) shows regional rules and the timezone database dependency for changing offsets.

---

[← Unit, integration and contract tests](../ENG-05/README.md) · [Software engineering](../../topics/ENG.md) · [Concurrency and bounded work →](../ENG-07/README.md)
