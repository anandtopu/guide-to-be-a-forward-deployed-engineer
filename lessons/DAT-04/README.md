# DAT-04 · Windows, time series and cohorts

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Prerequisites DAT-02**. Use Python 3.10+ with SQLite 3.25+ for window functions. You should know how a left join keeps unmatched rows.

## Scenario

The service lead wants to compare how quickly each day's new tickets find an owner. A report based on the latest owner misses early responders. Two agents can also claim a ticket during the same recorded minute.

## How it works

```mermaid
flowchart LR
    Events --> Rank[Number events inside each ticket]
    Rank --> First[Keep rank one]
    Tickets --> Join[Keep every ticket]
    First --> Join
    Join --> Cohort[Group by opening day]
```

A **window** calculates a value across related rows while keeping each row visible. `PARTITION BY` starts the numbering again for each ticket. The provider gives an increasing event sequence per ticket. Use it to break ties when timestamps match. Our **cohort** is the group opened on one UTC date.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. One account uses minute offsets from the start of March 1 UTC. Which cohort should include a ticket opened at 23:59 and assigned after midnight?

Run the example from the guide root with `python3 tools/example.py DAT-04`.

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

Day zero has one three-minute wait and one unassigned ticket. Treating the missing wait as zero falsely rewards an unanswered ticket.

## Practice

Take six minutes. Add an event for ticket 2 at minute 1460 with sequence 1. Update the assertions and calculate the first day's mean wait.

<details>
<summary>Check your work</summary>

Ticket 2 waited 60 minutes. Both tickets remain in day zero. Their mean is 31.5 minutes. If the original unassigned ticket vanished, inspect whether a rank filter moved into `WHERE`.

</details>

## Interview

In three minutes explain what happens if two event times tie and no sequence exists. Score one each for asking about ordering guarantees, separating a deterministic fallback from historical certainty and reporting cohort coverage.

## Handoff

“Day zero has one unanswered request. Analytics should show assignment coverage beside average wait and confirm the tie rule.”

## Sources

- [PostgreSQL window tutorial](https://github.com/postgres/postgres/blob/master/doc/src/sgml/advanced.sgml) shows row numbering within ordered partitions.
- [SQLite window tests](https://github.com/sqlite/sqlite/blob/master/test/window1.test) illustrate partitioned calculations and row-number syntax.
