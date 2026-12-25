# ENG-06 · Debugging an unfamiliar codebase

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 25 minutes · Prerequisites ENG-05**. Use Python 3.10+ to trace a tiny offline reporting pipeline. Keep a copy of each failing input.

## Scenario

A dispatcher sees a ticket under Tuesday in a Monday shift report. The customer uses a fixed UTC−05:00 business clock for this report. You have no production access. Locate the first bad value before editing anything.

## How it works

```mermaid
flowchart LR
    Raw --> Parse --> Localize --> Day --> Count
```

Start at the wrong count and follow the data back to the source. Then replay one record forward. Parsing should preserve the instant, conversion should show the business clock and only then should the code extract the calendar date. A date alone has already lost the hour needed for conversion.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. These synthetic events sit two minutes apart across local midnight. Predict each calendar date in UTC and on the shift clock. Inspect the first trace where they diverge.

Run the example from the guide root with `python3 tools/example.py ENG-06`.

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

The old code extracted the UTC date too early. The second record appears correct by coincidence. Keeping both cases catches a tempting fix that moves every record back a day.

## Practice

Take five minutes to add the exact boundary, `05:00:00+00:00`. Update the expected totals. Record one sentence explaining why both previous cases still matter.

<details>
<summary>Check your work</summary>

Midnight starts March 3. The totals become one on March 2 and two on March 3. A previous-day answer suggests an inclusive end boundary. Treat the next midnight as the start of the next shift.

</details>

## Interview

Take three minutes. A second office follows daylight saving time. Award one point each for locating the first faulty conversion, requesting the named timezone and proposing transition-day tests with trusted timezone data.

## Handoff

“Two local dates now reconcile. Reporting operations should confirm each site's calendar rule before refreshing historical counts.”

## Sources

- [Python datetime](https://github.com/python/cpython/blob/3.12/Doc/library/datetime.rst) explains how timezone conversion preserves an instant.
- [Python zoneinfo](https://github.com/python/cpython/blob/3.12/Doc/library/zoneinfo.rst) shows regional rules and the timezone database dependency for changing offsets.
