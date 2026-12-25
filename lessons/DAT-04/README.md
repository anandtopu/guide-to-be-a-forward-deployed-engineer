# DAT-04 · Windows, time series and cohorts

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 4 of 9

**30 minutes** · Intermediate · Builds on [DAT-02](../DAT-02/README.md)

**Goal.** Identify the first owner of each ticket, resolve tied event times and calculate wait time for the day a request opened.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ with SQLite 3.25+ for window functions. You should know how a left join keeps unmatched rows.

## Key idea

A hospital tracks how long patients wait after check-in. A patient arrives just before midnight and sees a doctor a few minutes later. When comparing arrival days, include that patient with the earlier day. The date of the consultation answers a different question.

A **cohort** is a group with a shared starting condition. A **time series** puts measurements for successive periods in order. Record whose wait is still unknown alongside each period’s average.

Suppose three patients arrive on Monday. Two have been seen after waits of 4 and 12 minutes. One is still waiting. Report an average of 8 minutes **among the two completed waits**, alongside one pending patient. Recording the pending wait as zero gives about 5.3 minutes and makes a slower clinic look faster. Revisit Monday’s cohort when the last wait is known.

## Scenario

The service lead wants to compare how quickly each day's new tickets find an owner. A report based on the latest owner misses early responders. Two agents can also claim a ticket during the same recorded minute.

### How it works

```mermaid
flowchart LR
    Events --> Rank[Number events inside each ticket]
    Rank --> First[Keep rank one]
    Tickets --> Join[Keep every ticket]
    First --> Join
    Join --> Cohort[Group by opening day]
```

A **window** calculates a value across related rows while keeping each row visible. `PARTITION BY` starts the numbering again for each ticket. The provider gives an increasing event sequence per ticket. Use it to break ties when timestamps match. Our cohort contains tickets opened on one UTC date. `ROW_NUMBER()` labels the earliest record 1. The left join selects that record while retaining tickets that have none.

## Worked example

Count minutes from March 1 at 00:00 UTC. Each day has 1,440 minutes, so `opened // 1440` identifies the opening day, starting at zero.

| Ticket | Opened | First assignment | Wait |
| --- | --- | --- | --- |
| 1 | Minute 1439 | Kim and Lee both appear at 1442. Kim has the earlier sequence. | 3 minutes |
| 2 | Minute 1400 | No event | Unknown |
| 3 | Minute 1500 | Jo at 1510 | 10 minutes |

Ticket 1 opens at 23:59 and gets an owner at 00:02 the next day. It stays with the group that opened on March 1. The query ranks events within each ticket, keeps the first and preserves tickets lacking a match.

Why use a window here? Grouping by ticket and taking `MIN(minute)` would recover 1442 for ticket 1. Matching the result back to events by ticket and minute would find **two** owners. Ordering the two events by `(minute, seq)` gives Kim rank 1 and Lee rank 2. Filter to rank 1 in the join condition so the ticket with no event still appears with an unknown wait.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-04`.

<!-- run-example -->
```python
import sqlite3
from collections import defaultdict

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE tickets(id INTEGER PRIMARY KEY, opened INTEGER);
CREATE TABLE events(ticket INTEGER, minute INTEGER, seq INTEGER, owner TEXT);
INSERT INTO tickets VALUES (1, 1439), (2, 1400), (3, 1500);
INSERT INTO events VALUES (1, 1442, 2, 'Lee'), (1, 1442, 1, 'Kim'),
                          (3, 1510, 1, 'Jo');
""")
rows = db.execute("""
    WITH ranked AS (
        SELECT *, ROW_NUMBER() OVER (
            PARTITION BY ticket ORDER BY minute, seq
        ) AS position FROM events
    )
    SELECT t.id, t.opened, r.owner, r.minute - t.opened
    FROM tickets t LEFT JOIN ranked r
    ON t.id = r.ticket AND r.position = 1 ORDER BY t.id
""").fetchall()
assert rows[0] == (1, 1439, "Kim", 3)
assert rows[1] == (2, 1400, None, None)
groups = defaultdict(list)
for ticket, opened, owner, wait in rows:
    groups[opened // 1440].append(wait)
assert dict(groups) == {0: [3, None], 1: [10]}
print(dict(groups))
db.close()
```

```text
{0: [3, None], 1: [10]}
```

</details>

Day zero has one three-minute wait and one unassigned ticket. Treating the missing wait as zero falsely rewards an unanswered ticket.

## Field case

### A running backlog skips the busiest moment

At the start of a shift the backlog is zero. During minute 60 a ticket opens, then another opens, then one closes. The service records that order in a sequence number. A staffing rule calls for backup whenever two tickets are waiting at once.

A **window frame** is the set of rows included in a calculation for the current row. Run this query in SQLite and compare the two running totals.

```sql
WITH changes(minute, seq, delta) AS (
  VALUES (60, 1, 1), (60, 2, 1), (60, 3, -1)
)
SELECT seq,
       SUM(delta) OVER (ORDER BY minute) AS by_minute,
       SUM(delta) OVER (
         ORDER BY minute, seq
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS by_event
FROM changes ORDER BY seq
```

The first sum includes all events tied at minute 60 in its default frame. It reports `1, 1, 1`. The second starts at the first row and stops at each event in order. It reports `1, 2, 1`. Only the event view exposes the staffing trigger. Use the minute view for an end-of-minute balance.

**Less data.** The vendor drops the sequence. Could a different order change the decision?

<details>
<summary>Identify the missing evidence</summary>

Opening, closing and opening gives balances of 1, 0 and 1. Both histories end at one ticket. Ask for an authoritative order or finer timestamps before claiming the threshold was crossed. Sorting by ticket ID would merely invent an order.

</details>

## Practice

### 1. Quick check

Ticket 1’s two events have the same minute. Lee’s row appears first in the input. Which person should count as first owner under the agreed rule?

<details>
<summary>Check your answer</summary>

Kim. The source supplied sequence 1 for Kim and 2 for Lee. Insertion order can change when the same file is reloaded.

</details>

### 2. Complete a late assignment · 6 minutes

1. Before the query beginning `rows = db.execute`, insert `db.execute("INSERT INTO events VALUES (2, 1460, 1, 'Ali')")`.
2. Work out how many minutes ticket 2 waited and which opening day it belongs to. Update the assertion about `rows[1]` and the expected dictionary of waits.
3. Run the script. Calculate the mean for day zero. Compare the number of tickets included in the mean before and after adding the event.

<details>
<summary>Check your work</summary>

Ticket 2 waited 60 minutes. Both tickets remain in day zero. Their mean is 31.5 minutes. If the original unassigned ticket vanished, inspect whether a rank filter moved into `WHERE`. The row is `(2, 1400, "Ali", 60)` and day zero’s waits are `[3, 60]`. Previously only one of those two requests had a known wait.

</details>

## Quiz

1. A ticket opens Monday at 23:58 UTC and gets its first owner Tuesday at 00:05 UTC. Which opening cohort and wait belong in the report?
   - A. Monday and seven minutes
   - B. Tuesday and five minutes
   - C. Tuesday and seven minutes

2. A request opens at 23:59 and gets an owner at 00:02. Which result fits this report?
   - A. One minute in the opening day and two in the next day
   - B. Three minutes in the day it was assigned
   - C. Three minutes in the day it opened

3. Two records have equal times and no reliable ordering field. What can an alphabetical tie rule establish?
   - A. That both events belong to one person
   - B. The earliest event in historical time
   - C. A repeatable choice with uncertainty about the actual first owner

<details>
<summary>Answers and explanations</summary>

1. **A** — The opening date defines membership. Count two minutes to midnight and five more to the first assignment.
2. **C** — The entire wait belongs to the cohort defined by the opening date.
3. **C** — A tie rule makes the result reproducible. It cannot replace evidence about the event sequence.

</details>

## Interview

In three minutes explain what happens if two event times tie and no sequence exists. Score one each for asking about ordering guarantees, separating a deterministic fallback from historical certainty and reporting cohort coverage.

## Handoff

“Day zero has one unanswered request. Analytics should show assignment coverage beside average wait and confirm the tie rule.”

## Sources

- [PostgreSQL window tutorial](https://github.com/postgres/postgres/blob/master/doc/src/sgml/advanced.sgml#L451-L506) explains how a running sum treats tied values in the default window frame.
- [SQLite window tests](https://github.com/sqlite/sqlite/blob/master/test/window1.test) illustrate partitioned calculations and row-number syntax.

---

[← Transactions, constraints and isolation](../DAT-03/README.md) · [Data and SQL](../../topics/DAT.md) · [Indexes and query plans →](../DAT-05/README.md)
