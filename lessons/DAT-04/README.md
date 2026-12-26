# DAT-04 · Windows, time series and cohorts

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 4 of 9

**55 minutes** · Intermediate · Builds on [DAT-02](../DAT-02/README.md)

**Goal.** Identify the first owner of each ticket, resolve tied event times and calculate wait time for the day a request opened.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every query is shown with its input rows and exact result rows, so you can follow on paper. To run them you need Python 3.10 or later with SQLite 3.25 or later. `python3 -c "import sqlite3; print(sqlite3.sqlite_version)"` prints your version. Names, companies and numbers are fictional, apart from the public case and links under [Go deeper](#go-deeper).

**You should be able to**

- Read a query that uses `LEFT JOIN`, `GROUP BY` and `COUNT`, and say what one output row means. See the [worked example in DAT-02](../DAT-02/README.md#worked-example).
- Explain why a condition on the right-hand table of a left join belongs in `ON`, and why `COUNT(column)` and `AVG` skip `NULL`. See [How it works in DAT-02](../DAT-02/README.md#how-it-works).
- Divide whole numbers and keep the remainder. Section 3.1.1 of the [Python tutorial](https://docs.python.org/3/tutorial/introduction.html) shows the `//` and `%` operators.
- Optional. Run a Python file from a terminal, as in the [worked example in DAT-01](../DAT-01/README.md#worked-example).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Window function.** A SQL function that calculates across related rows and still keeps every row visible. New in this lesson.
- **Partition (window function).** The rows a window function treats as belonging together, such as all the events of one ticket. New in this lesson.
- **Window frame.** The rows inside a partition that one calculation includes, such as “everything up to this row”. New in this lesson.
- **Tie.** Two rows with the same value in the column you sort by.
- **Cohort.** A group of things that share a starting condition, such as all tickets opened on one day. New in this lesson.
- **Time series.** One measurement for each period, listed in time order. New in this lesson.
- **Left join.** A join that keeps every row of the first table, matched or not. Taught in [DAT-02](../DAT-02/README.md).
- **NULL.** The marker a database shows where a value is missing. Taught in [DAT-02](../DAT-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A query reads FROM tickets t LEFT JOIN events e ON e.ticket = t.id. Ticket 2 has no events. What does its row look like, and what happens to it if you add WHERE e.owner = 'Kim'?</summary>

Ticket 2 appears once, with `NULL` in every column from `events`. The added `WHERE` removes it, because comparing a missing owner with a name gives `NULL` and `WHERE` keeps only rows whose test is true. If that surprised you, reread [How it works in DAT-02](../DAT-02/README.md#how-it-works). This lesson uses the same rule to keep unanswered tickets in a report.

</details>

<details>
<summary>2. A counter starts at 0 at midnight and rises by one each minute. On which day does minute 1,439 fall, and on which day does minute 1,500 fall?</summary>

A day has 24 × 60 = 1,440 minutes. Minute 1,439 is the last minute of the first day, because 1,439 divided by 1,440 is 0 with 1,439 left over. Minute 1,500 is on the second day: 1 with 60 left over, which is 01:00. If that was not obvious, read section 3.1.1 of the [Python tutorial](https://docs.python.org/3/tutorial/introduction.html).

</details>

**Pick your path.** New to window functions: read in order. Can already write `ROW_NUMBER() OVER (PARTITION BY ...)`: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A hospital tracks how long patients wait after check-in. A patient arrives just before midnight and sees a doctor a few minutes later. When comparing arrival days, include that patient with the earlier day. The date of the consultation answers a different question.

A **cohort** is a group with a shared starting condition. A **time series** puts measurements for successive periods in order. Record whose wait is still unknown alongside each period’s average.

Suppose three patients arrive on Monday. Two have been seen after waits of 4 and 12 minutes. One is still waiting. Report an average of 8 minutes **among the two completed waits**, alongside one pending patient. Recording the pending wait as zero gives about 5.3 minutes and makes a slower clinic look faster. Revisit Monday’s cohort when the last wait is known.

Those rules say what to report. A **window function** is the SQL tool that produces it. Picture the results sheet of a fun run, with one line for each runner. A helper writes each runner’s position within their age group in the margin. No line is removed and nothing is added up. The helper looked at one age group at a time, as if through a window, put those runners in order of finishing time and numbered them.

| runner | age_group | minutes |
| --- | --- | --- |
| Ada | under 40 | 31 |
| Ben | under 40 | 28 |
| Cy | 40 plus | 35 |
| Dee | 40 plus | 33 |

You already know one way to work inside groups. `GROUP BY age_group` with `MIN(minutes)` returns two rows, 28 and 33. It gives the fastest time in each group and loses the name of the runner who ran it. A window function returns all four rows and adds a column.

| runner | age_group | minutes | position |
| --- | --- | --- | --- |
| Ben | under 40 | 28 | 1 |
| Ada | under 40 | 31 | 2 |
| Dee | 40 plus | 33 | 1 |
| Cy | 40 plus | 35 | 2 |

```mermaid
flowchart LR
    R[Four runner rows] --> G[GROUP BY age group]
    R --> W[Window over age group]
    G --> G2[Two rows, one per group]
    W --> W2[Four rows, each with a position]
```

The diagram shows the same four rows taking two paths. `GROUP BY` squeezes them into one row per group. The window keeps all four and writes a position beside each.

| | `GROUP BY` | Window function |
| --- | --- | --- |
| Rows returned | One per group | One per input row |
| The row’s other columns | Lost, unless you group by them | Still there |
| Typical question | How many, how much in total | Which came first, what came before, what is the total so far |

A customer cares because “time to first response” is written into many support agreements. A report that takes the latest owner, counts a late-night ticket on the wrong day or treats an unanswered ticket as a zero wait gives a number that looks precise and flatters the team.

## Scenario

The service lead wants to compare how quickly each day’s new tickets find an owner. A report based on the latest owner misses early responders. Two agents can also claim a ticket during the same recorded minute.

The desk’s system stamps each assignment with a minute and with a sequence number that rises by one for every event on a ticket. The lead wants one line for each opening day, showing the tickets opened, the tickets that have an owner and the average wait of those that do. You succeed when a ticket opened at 23:59 counts on the day it opened, a tie resolves the same way on every run and an unanswered ticket stays visible.

Time is stored as whole minutes counted from 1 March at 00:00 UTC. UTC is the world’s reference clock, so the count means the same thing in every office.

`tickets`. One row means one request.

| id | opened | Clock time in UTC |
| --- | --- | --- |
| 1 | 1439 | 1 March, 23:59 |
| 2 | 1400 | 1 March, 23:20 |
| 3 | 1500 | 2 March, 01:00 |

`events`. One row means one assignment of a ticket to an owner. The rows are listed in the order they were loaded.

| ticket | minute | seq | owner |
| --- | --- | --- | --- |
| 1 | 1442 | 2 | Lee |
| 1 | 1442 | 1 | Kim |
| 3 | 1510 | 1 | Jo |
| 3 | 1530 | 2 | Ana |

Ticket 1 was claimed twice in minute 1442. Ticket 2 has no owner yet. Ticket 3 went to Jo and was handed to Ana twenty minutes later.

### How it works

```mermaid
flowchart LR
    Events --> Rank[Number events inside each ticket]
    Rank --> First[Keep rank one]
    Tickets --> Join[Keep every ticket]
    First --> Join
    Join --> Cohort[Group by opening day]
```

The diagram shows the route from raw rows to the report. Events are numbered inside each ticket and only number one is kept. Every ticket is then joined to its first event, if it has one. The joined rows are grouped by the day the ticket opened. The six steps below build that route one query at a time.

#### Step 1. Turn a minute count into a day

```sql
SELECT id, opened, opened / 1440 AS day FROM tickets;
```

| id | opened | day |
| --- | --- | --- |
| 1 | 1439 | 0 |
| 2 | 1400 | 0 |
| 3 | 1500 | 1 |

SQLite divides two whole numbers and drops the remainder, so every minute from 0 to 1439 gives day 0. Day 0 is 1 March. Real tables store full timestamps, and each database has its own function for cutting one down to a date. The idea is the same: the day comes from the **opening** time.

#### Step 2. See why GROUP BY cannot name the first owner

`GROUP BY` can find the earliest minute for each ticket.

```sql
SELECT ticket, MIN(minute) AS first_minute
FROM events GROUP BY ticket;
```

| ticket | first_minute |
| --- | --- |
| 1 | 1442 |
| 3 | 1510 |

The owner is gone. A common fix joins this result back to `events` on the ticket and the minute. For ticket 1 that returns two rows, Lee and Kim, because both events carry minute 1442. One ticket now has two “first” owners, which is the fan-out you met in DAT-02. A window keeps the owner beside the number, so there is nothing to join back.

#### Step 3. Number the rows inside each ticket

```sql
SELECT ticket, minute, seq, owner,
       ROW_NUMBER() OVER (
           PARTITION BY ticket ORDER BY minute, seq
       ) AS position
FROM events;
```

| ticket | minute | seq | owner | position |
| --- | --- | --- | --- | --- |
| 1 | 1442 | 1 | Kim | 1 |
| 1 | 1442 | 2 | Lee | 2 |
| 3 | 1510 | 1 | Jo | 1 |
| 3 | 1530 | 2 | Ana | 2 |

All four rows are still there. Read the new column in three parts.

- `OVER (...)` turns `ROW_NUMBER()` into a window function. Everything inside the brackets describes the window.
- `PARTITION BY ticket` puts the rows into one **partition** per ticket. The numbering starts again at 1 in each.
- `ORDER BY minute, seq` sorts the rows inside a partition before they are numbered. It does not sort the query’s output.

#### Step 4. Break ties on purpose

Leave `seq` out of the `ORDER BY` and ask two ranking functions the same question.

| ticket | owner | minute | `ROW_NUMBER()` | `RANK()` |
| --- | --- | --- | --- | --- |
| 1 | Kim | 1442 | 1 or 2 | 1 |
| 1 | Lee | 1442 | 2 or 1 | 1 |
| 3 | Jo | 1510 | 1 | 1 |
| 3 | Ana | 1530 | 2 | 2 |

`ROW_NUMBER()` must hand out a 1 and a 2, and nothing in the query says who gets which. On the run behind this lesson Lee got 1, because Lee’s row was loaded first. Reload the file in another order and Kim gets it. `RANK()` gives tied rows the same number, so both show 1. That is honest about the tie, and it leaves ticket 1 with two first owners.

A stable answer needs a **tie-breaker**, a further column that separates the tied rows. Here the source system supplies one. The sequence number says Kim’s claim was recorded first. Adding `seq` to the `ORDER BY` makes Kim position 1 on every run.

> [!WARNING]
> A tie-breaker you invent, such as the owner’s name, makes the result repeatable. It does not make it true. Say in the report which tie rule you used and where it came from.

#### Step 5. Keep position one and keep every ticket

The numbered rows go into a `WITH` block named `ranked`. The report starts from `tickets`, so no ticket can go missing, and left joins the first event. In `SELECT *`, the star means every column.

```sql
WITH ranked AS (
    SELECT *, ROW_NUMBER() OVER (
        PARTITION BY ticket ORDER BY minute, seq
    ) AS position FROM events
)
SELECT t.id, t.opened, r.owner, r.minute - t.opened AS wait
FROM tickets t LEFT JOIN ranked r
  ON t.id = r.ticket AND r.position = 1;
```

| id | opened | owner | wait |
| --- | --- | --- | --- |
| 1 | 1439 | Kim | 3 |
| 2 | 1400 | NULL | NULL |
| 3 | 1500 | Jo | 10 |

The test `r.position = 1` sits in `ON`. Move it to `WHERE` and the result has two rows, because ticket 2 has no position to compare. The rule from DAT-02 applies unchanged.

#### Step 6. Group the tickets into daily cohorts

Treat the three rows from step 5 as a table called `firsts` and group it by opening day.

```sql
SELECT opened / 1440 AS day, COUNT(*) AS opened,
       COUNT(wait) AS assigned, AVG(wait) AS avg_wait
FROM firsts GROUP BY day;
```

| day | opened | assigned | avg_wait |
| --- | --- | --- | --- |
| 0 | 2 | 1 | 3.0 |
| 1 | 1 | 1 | 10.0 |

This result is a small time series, with one row per day. `COUNT(*)` counts the tickets in the cohort. `COUNT(wait)` counts the ones with a known wait. `AVG(wait)` skips the `NULL`, so day 0 averages one ticket. Read the three numbers together: day 0 answered one ticket of two, in 3 minutes. The share with a known value is called **coverage**, and an average without it cannot be judged.

## Worked example

Count minutes from March 1 at 00:00 UTC. Each day has 1,440 minutes, so `opened // 1440` identifies the opening day, starting at zero.

| Ticket | Opened | First assignment | Wait |
| --- | --- | --- | --- |
| 1 | Minute 1439 | Kim and Lee both appear at 1442. Kim has the earlier sequence. | 3 minutes |
| 2 | Minute 1400 | No event | Unknown |
| 3 | Minute 1500 | Jo at 1510, then Ana at 1530 | 10 minutes |

Before reading on, predict the list of waits for day 0 and for day 1. Then follow each ticket.

1. **Ticket 1.** It opens at 23:59 and gets an owner at 00:02 the next day. Ordering its two events by `(minute, seq)` gives Kim position 1 and Lee position 2. The wait is 1442 − 1439 = 3 minutes. The opening minute gives 1439 // 1440 = 0, so it stays with the group that opened on March 1.
2. **Ticket 2.** It has no event, so nothing matches in the left join. Its owner and wait are `NULL`. It opened in minute 1400, which is day 0.
3. **Ticket 3.** Jo’s event is position 1. Ana’s later event is position 2 and is ignored. The wait is 1510 − 1500 = 10 minutes. The opening minute gives 1500 // 1440 = 1.
4. **The cohorts.** Day 0 holds the waits 3 and unknown. Day 1 holds 10.
5. **The summary.** Day 0 has 2 tickets opened, 1 assigned and an average of 3.0. Day 1 has 1, 1 and 10.0.

```mermaid
sequenceDiagram
    participant C as Customer
    participant D as Desk system
    participant K as Kim
    participant L as Lee
    C->>D: Open ticket 1 at minute 1439
    K->>D: Claim at minute 1442
    D-->>K: Recorded as seq 1
    L->>D: Claim at minute 1442
    D-->>L: Recorded as seq 2
    D-->>C: First owner Kim after 3 minutes
```

The diagram follows ticket 1. The customer opens it at minute 1439. Kim and Lee both claim it during minute 1442. The desk system records Kim’s claim as sequence 1 and Lee’s as sequence 2, so the report names Kim and a wait of 3 minutes.

The program below runs the query from step 5, groups the waits by day in Python and prints them. It then runs the cohort query from step 6 and prints the daily rows. `defaultdict(list)` is a dictionary that starts an empty list for each new day. The daily query pastes the text of the first query in brackets, so its result acts as a table. `GROUP BY 1` means group by the first column of the output.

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
                          (3, 1510, 1, 'Jo'), (3, 1530, 2, 'Ana');
""")
FIRST = """
    WITH ranked AS (
        SELECT *, ROW_NUMBER() OVER (
            PARTITION BY ticket ORDER BY minute, seq
        ) AS position FROM events
    )
    SELECT t.id, t.opened, r.owner, r.minute - t.opened AS wait
    FROM tickets t LEFT JOIN ranked r
    ON t.id = r.ticket AND r.position = 1
"""
rows = db.execute(FIRST + "ORDER BY t.id").fetchall()
assert rows[0] == (1, 1439, "Kim", 3)
assert rows[1] == (2, 1400, None, None)
groups = defaultdict(list)
for ticket, opened, owner, wait in rows:
    groups[opened // 1440].append(wait)
assert dict(groups) == {0: [3, None], 1: [10]}
print(dict(groups))
daily = db.execute(f"""
    SELECT opened / 1440, COUNT(*), COUNT(wait), AVG(wait)
    FROM ({FIRST}) GROUP BY 1 ORDER BY 1
""").fetchall()
assert daily == [(0, 2, 1, 3.0), (1, 1, 1, 10.0)]
print(daily)
db.close()
```

```text
{0: [3, None], 1: [10]}
[(0, 2, 1, 3.0), (1, 1, 1, 10.0)]
```

</details>

Day zero has one three-minute wait and one unassigned ticket. Treating the missing wait as zero falsely rewards an unanswered ticket. It would give day 0 an average of 1.5 minutes and make it look faster than day 1, when half of its tickets have no owner at all.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Sorting a window by a timestamp alone | Tied rows are numbered in whatever order the database meets them, so the first owner can change between runs | Add a tie-breaker that the source system guarantees, such as a sequence number |
| Filtering on the position in `WHERE` after a left join | Tickets with no event vanish and the report looks fully answered | Put `position = 1` in the join’s `ON` |
| Storing or averaging an unknown wait as zero | The slowest cohort gets the best average | Leave it `NULL` and show opened and assigned beside the average |
| Grouping by the day of the first assignment | A ticket opened at 23:59 moves to the next day’s figures | Derive the day from the opening time |
| Taking the latest event as the first response | A handoff replaces the person who answered first | Sort ascending and keep position 1 |

## Field case

### A running backlog skips the busiest moment

At the start of a shift the backlog is zero. During minute 60 a ticket opens, then another opens, then one closes. The service records that order in a sequence number. A staffing rule calls for backup whenever two tickets are waiting at once.

A **window frame** is the set of rows included in a calculation for the current row. `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` spells one out: from the first row of the partition down to this row. If you write only an `ORDER BY`, SQL uses a default frame. Run this query in SQLite and compare the two running totals. The `VALUES` list stands in for a table of three changes.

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

In its default frame, the first sum includes every event tied with the current row, so all three count at once. It reports `1, 1, 1`. The second stops at each event in order. It reports `1, 2, 1`. Only the event view exposes the staffing trigger. Use the minute view for an end-of-minute balance.

**Less data.** The vendor drops the sequence. Could a different order change the decision?

<details>
<summary>Identify the missing evidence</summary>

Opening, closing and opening gives balances of 1, 0 and 1. Both histories end at one ticket. Ask for an authoritative order or finer timestamps before claiming the threshold was crossed. Sorting by ticket ID would merely invent an order.

</details>

## Practice

### 1. Basic · Pick the first owner in a tie

Ticket 1’s two events have the same minute. Lee’s row appears first in the input. Which person should count as first owner under the agreed rule?

<details>
<summary>Check your answer</summary>

Kim. The source supplied sequence 1 for Kim and 2 for Lee. Insertion order can change when the same file is reloaded.

</details>

### 2. Intermediate · Complete a late assignment

Allow 6 minutes. Work in the `demo.py` you saved from the worked example.

1. Before the line beginning `rows = db.execute`, insert `db.execute("INSERT INTO events VALUES (2, 1460, 1, 'Ali')")`.
2. Work out how many minutes ticket 2 waited and which opening day it belongs to. Update the assertion about `rows[1]`, the expected dictionary of waits and the expected `daily` rows.
3. Run the script. Calculate the mean for day zero by hand and compare it with the printed row. Compare the number of tickets included in the mean before and after adding the event.

<details>
<summary>Check your work</summary>

Ticket 2 waited 60 minutes. Both tickets remain in day zero. Their mean is 31.5 minutes. If the original unassigned ticket vanished, inspect whether a rank filter moved into `WHERE`. The row is `(2, 1400, "Ali", 60)`, day zero’s waits are `[3, 60]` and the first daily row is `(0, 2, 2, 31.5)`. Previously only one of those two requests had a known wait. The average rose from 3 to 31.5 although nobody worked more slowly. The cohort became complete.

</details>

### 3. Advanced · Restate a week when events arrive late

Allow 45 to 60 minutes. Use Python and its built-in SQLite.

The desk’s event feed now arrives in files, and files are imperfect. A file can come late, and it can repeat an event that an earlier file already delivered. The service lead has added a production rule: the weekly table must show every day, even a day with no tickets, and when late events change a day that was already published, the report must say which days were **restated**.

Minutes count from the start of day 0. A ticket and a sequence number together identify one event.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE tickets(id INTEGER PRIMARY KEY, opened INTEGER);
CREATE TABLE deliveries(file INTEGER, ticket INTEGER, minute INTEGER,
                        seq INTEGER, owner TEXT);
INSERT INTO tickets VALUES (1, 100), (2, 1439), (3, 1500), (4, 1600),
                           (5, 4400), (6, 4500), (7, 5800);
INSERT INTO deliveries VALUES
  (1, 1, 130, 1, 'Kim'), (1, 1, 200, 2, 'Lee'),
  (1, 2, 1442, 2, 'Ana'), (1, 2, 1442, 1, 'Jo'),
  (1, 3, 1520, 1, 'Kim'), (1, 5, 4460, 2, 'Lee'), (1, 6, 4530, 1, 'Ana');
""")
LATE = [(2, 5, 4410, 1, "Jo"), (2, 4, 3000, 1, "Lee"), (2, 1, 130, 1, "Kim")]
DAYS = 5
```

Do these things.

1. Write one query that returns a row for each of the five days with the day, tickets opened, tickets assigned, average wait and a running total of tickets opened so far. Count each event once, however many files delivered it. You need a list of the five days to start from. Insert the days into a small table, or build them in the query with [`WITH RECURSIVE`](https://www.sqlite.org/lang_with.html#recursive_query_examples).
2. Put the query in a `report` function that checks its own output. It must return five rows, the opened column must add up to the number of tickets, and the last running total must equal that number too.
3. Run the report. Insert the `LATE` rows, run it again and print the days whose row changed.

Hand in the program, its output and two sentences for the service lead explaining why day 1 changed so much.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and SQLite 3.49. Put it below the starting code.

```python
REPORT = """
WITH RECURSIVE days(day) AS (
    SELECT 0 UNION ALL SELECT day + 1 FROM days WHERE day + 1 < ?
),
events AS (              -- one row per event, however often it was delivered
    SELECT ticket, minute, seq, owner FROM (
        SELECT *, ROW_NUMBER() OVER (
            PARTITION BY ticket, seq ORDER BY file) AS copy
        FROM deliveries)
    WHERE copy = 1
),
ranked AS (              -- one row per event, numbered inside its ticket
    SELECT *, ROW_NUMBER() OVER (
        PARTITION BY ticket ORDER BY minute, seq) AS position
    FROM events
),
firsts AS (              -- one row per ticket, assigned or not
    SELECT t.id, t.opened / 1440 AS day, r.minute - t.opened AS wait
    FROM tickets t
    LEFT JOIN ranked r ON r.ticket = t.id AND r.position = 1
),
daily AS (               -- one row per calendar day, busy or not
    SELECT d.day, COUNT(f.id) AS opened, COUNT(f.wait) AS assigned,
           AVG(f.wait) AS avg_wait
    FROM days d LEFT JOIN firsts f ON f.day = d.day
    GROUP BY d.day
)
SELECT day, opened, assigned, avg_wait,
       SUM(opened) OVER (
           ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS opened_so_far
FROM daily ORDER BY day
"""


def report():
    rows = db.execute(REPORT, (DAYS,)).fetchall()
    tickets = db.execute("SELECT COUNT(*) FROM tickets").fetchone()[0]
    assert len(rows) == DAYS, "every day must appear once"
    assert sum(r[1] for r in rows) == tickets == rows[-1][4], "opened"
    assert all(r[2] <= r[1] for r in rows), "assigned cannot exceed opened"
    return rows


before = report()
for row in before:
    print(row)
db.executemany("INSERT INTO deliveries VALUES (?, ?, ?, ?, ?)", LATE)
after = report()
restated = [new for old, new in zip(before, after) if old != new]
print("restated:", restated)
assert [r[0] for r in restated] == [1, 3]
db.close()
```

```text
(0, 2, 2, 16.5, 2)
(1, 2, 1, 20.0, 4)
(2, 0, 0, None, 4)
(3, 2, 2, 45.0, 6)
(4, 1, 0, None, 7)
restated: [(1, 2, 2, 710.0, 4), (3, 2, 2, 20.0, 6)]
```

A correct result has these features.

- **Five rows, including an empty day.** Day 2 shows 0 opened, 0 assigned and no average. The `days` block is a small calendar that the query builds for itself. It starts at 0 and keeps adding 1 until it has `DAYS` rows. The report left joins the tickets to it. A report that starts from tickets cannot show a day on which nothing opened.
- **Each event counted once.** The third late row repeats Kim’s event on ticket 1. The first window numbers the copies of each `(ticket, seq)` pair and keeps copy 1, so day 0 stays at 16.5.
- **Ticket 2 waits 3 minutes on day 0.** It opened at minute 1439 and Jo’s claim has the lower sequence number in minute 1442.
- **Day 3 falls from 45.0 to 20.0.** The late file carries sequence 1 for ticket 5, at minute 4410. The earlier file held only sequence 2, at 4460. The true first response was 10 minutes, and (10 + 30) / 2 = 20.
- **Day 1 rises from 20.0 to 710.0.** Ticket 4 opened at minute 1600 and found an owner at minute 3000, a wait of 1,400 minutes. Before the late file it had no owner, so the average covered ticket 3 alone. Now (20 + 1,400) / 2 = 710.
- **The running total ends at 7** and the opened column adds up to 7, the number of tickets.

For the service lead: “Day 1’s earlier average of 20 minutes covered one ticket of two. The other waited 1,400 minutes, and it entered the average only when it was finally assigned.”

A reviewer would ask what the published table said on the day it first went out, and whether it showed the assigned count beside the average. They would also ask how long after a day ends its row should be treated as final.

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

Say what stands behind that sentence. The outcome is a daily table of tickets opened, tickets assigned and average wait, with each ticket counted on the day it opened. The limit is that an average covers only the tickets that have an owner, so recent days will change as the rest are assigned. The tie rule uses the desk system’s sequence number, and the service lead should confirm that the number reflects the order in which claims were made. Analytics owns the report. The service lead owns the definition of a first response.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The first-row pattern is everywhere.** “Latest address per customer”, “first order per account” and “remove duplicate rows” are all step 5 with different columns. Some databases offer a shorter spelling. PostgreSQL has `SELECT DISTINCT ON`, which keeps the first row of each group and, as its [reference page](https://www.postgresql.org/docs/current/sql-select.html) warns, picks an unpredictable row unless you add an `ORDER BY`. Snowflake has [`QUALIFY`](https://docs.snowflake.com/en/sql-reference/constructs/qualify), which filters on a window function the way `HAVING` filters on an aggregate. The tie rule matters just as much in both.

**You will meet more window functions than `ROW_NUMBER`.** All of these are in SQLite 3.25 and later.

| Function | What it returns for the current row | Typical use |
| --- | --- | --- |
| `ROW_NUMBER()` | 1, 2, 3 in order, with no repeats | First or latest row per group |
| `RANK()` and `DENSE_RANK()` | The same number for tied rows, with or without gaps afterward | Leaderboards where ties are real |
| `LAG(x)` and `LEAD(x)` | The value of `x` on the previous or next row | Time between two events, change since yesterday |
| `SUM(x) OVER (ORDER BY ...)` | A running total | Backlog, cumulative sign-ups |
| `AVG(x) OVER (... ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)` | An average over the last seven rows | Smoothing a noisy daily series |

**Time zones decide which day a ticket belongs to.** Store times in UTC, then convert to the customer’s business time zone before you cut out the date. A ticket opened at 23:30 in Chicago is already the next day in UTC. Ask the customer which clock defines “a day” and write the answer beside the query.

**Recent cohorts are always incomplete.** Yesterday’s tickets have had one day to find an owner and last month’s have had thirty. Teams handle this in three ways. They show coverage beside every average. They mark the newest rows as provisional. Or they measure every cohort at the same age, such as “share assigned within 60 minutes”, which is final once the hour has passed.

**Averages hide slow tickets.** In the Advanced exercise one wait of 1,400 minutes moved a daily average from 20 to 710. Service teams often add a median, the middle value when the waits are sorted, or a 90th percentile, the wait that nine tickets in ten stay within. A count of tickets over the agreed limit helps too.

**Where this lesson’s version breaks.** A sequence number may not exist, and clocks on different servers can disagree by seconds. A window function also sorts every partition, which is slow on a large table without a suitable index. [DAT-05](../DAT-05/README.md) covers that. [DAT-08](../DAT-08/README.md) covers reports that many people depend on, where every definition needs an owner.

### A real case

The Office for National Statistics counts deaths in England and Wales, and its article [Impact of registration delays on mortality statistics](https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/deaths/articles/impactofregistrationdelaysonmortalitystatisticsinenglandandwales/2022), released on 9 July 2024, describes the choice this lesson is about. Every death has two dates: the day it occurred and the day it was registered. Most of the office’s mortality publications are based on the registration date, which gives timely and stable figures. The limitation, it says, is that it only learns of a death when it is registered.

Registration should happen within five days. A death referred to a coroner can be registered only when the investigation is finished, and the article says such delays occasionally extend into years. For deaths registered in 2022 the median delay was seven days. For deaths certified by a coroner it was 26 days, against six days for deaths certified by a doctor. For drug-related deaths it was 225 days.

Map this onto the support desk. The date of death is the opening day and defines the cohort. The registration is the first assignment. The delay is the wait, and a death not yet registered is a ticket with no owner. A table by date of occurrence is incomplete for recent periods, and the missing records are not typical. Deaths that need a coroner take longest to appear.

Take three things from it. Say which date defines a period, because the two give different tables. Publish how complete each period is. Expect the slow cases to arrive last and to change the picture when they do.

### Project task

Build a first-response report for a bike repair shop. It takes 60 to 90 minutes and needs only Python and the SQLite that ships with it. The scenario is fictional.

Wexcombe Cycles takes in bikes for repair. Each job is logged when the bike is dropped off, and a mechanic claims it on one of two workshop tablets. Both tablets can log a claim in the same minute. The owner wants to know how long bikes wait for a mechanic on each drop-off day.

1. **Build the basic version.** Create `jobs` with an ID and a drop-off minute, and `claims` with the job, a minute, a sequence number and a mechanic. Load about twelve jobs across five days. Include two claims on one job in the same minute, a job that was handed to a second mechanic and two jobs nobody has claimed. Write a query that returns each job with its first mechanic and its wait.
   *Acceptance check:* the result has one row per job. The tied job names the mechanic with the lower sequence number. The unclaimed jobs show `NULL`. Loading the claims in reverse order gives the same result.
2. **Extend it to a daily time series.** Leave one of the five days with no jobs. Return a row for every day with jobs dropped off, jobs claimed, average wait and a running total of jobs. Add the change in average wait since the previous day, using `LAG`.
   *Acceptance check:* the empty day shows 0, 0 and no average. The change column is empty on the first day, on the empty day and on the day after it. The jobs column adds up to the number of jobs, and so does the last running total. Claiming one of the unclaimed jobs changes only the row for the day it was dropped off, and the change column of the day after it.
3. **Harden it.** Put both queries in functions and write a test file with `unittest`, Python’s built-in test tool. [test_tickets.py](../DAT-01/test_tickets.py) from DAT-01 is a short pattern to copy. Shuffle the claims twenty times and test that the result never changes. Load some claims twice and test that the report is unchanged. Then add two new jobs: one whose first claim is stamped before its drop-off, and one with two claims in the same minute and no sequence number. Add a column that flags both, and leave their waits out of the average.
   *Acceptance check:* `python3 -m unittest` passes. When you move `position = 1` from `ON` to `WHERE`, the one-row-per-job test fails. The job with an unresolvable tie is flagged as a tie and names no mechanic. Adding the two new jobs leaves that day’s average unchanged.

This prepares you for [CAP-03](../CAP-03/README.md), where readings arrive late and a dispatcher has to know when the numbers can be trusted.

### Keep learning

- [Window Functions](https://www.sqlite.org/windowfunctions.html) in the SQLite documentation. The official reference for the database used here. Read section 2 for partitions and frames and section 3 for the built-in functions. Suits an Intermediate reader.
- [PostgreSQL tutorial, 3.5 Window Functions](https://www.postgresql.org/docs/current/tutorial-window.html). A short introduction on a salary table, including the default frame that the field case trips over. Suits a Basic or Intermediate reader.
- [SQL Window Functions](https://www.thoughtspot.com/sql-tutorial/sql-window-functions) in the SQL tutorial first published by Mode and now hosted by ThoughtSpot. Worked queries on public bike-share trips, covering `ROW_NUMBER`, `RANK`, `LAG` and `LEAD`. Suits a Basic reader who wants more examples.
- [PostgreSQL Exercises, Aggregation](https://pgexercises.com/questions/aggregates/). Practice questions you answer in the browser. The later ones use window functions to rank members and to calculate a rolling average. Suits an Intermediate reader.
- [The `deduplicate` macro in dbt-utils 1.3.0](https://github.com/dbt-labs/dbt-utils/blob/1.3.0/macros/sql/deduplicate.sql). About a hundred lines of open-source SQL that write the first-row pattern four ways: a `ROW_NUMBER` filter by default, `QUALIFY` on Snowflake, Redshift and Databricks, `DISTINCT ON` on PostgreSQL and an array trick on BigQuery. Suits an Advanced reader.

## Sources

- [PostgreSQL 18 window tutorial](https://github.com/postgres/postgres/blob/REL_18_0/doc/src/sgml/advanced.sgml#L438-L511) explains how a running sum treats tied values in the default window frame.
- [SQLite window tests](https://github.com/sqlite/sqlite/blob/version-3.50.4/test/window1.test) illustrate partitioned calculations and row-number syntax.
- [SQLite Window Functions](https://www.sqlite.org/windowfunctions.html) defines peers and the default frame, describes `row_number`, `rank`, `lag` and `lead`, and records that window functions arrived in [release 3.25.0](https://www.sqlite.org/releaselog/3_25_0.html) on 15 September 2018.
- [PostgreSQL SELECT reference](https://www.postgresql.org/docs/current/sql-select.html) describes `DISTINCT ON`. [Snowflake QUALIFY](https://docs.snowflake.com/en/sql-reference/constructs/qualify) describes filtering on a window function.
- [Impact of registration delays on mortality statistics in England and Wales](https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/deaths/articles/impactofregistrationdelaysonmortalitystatisticsinenglandandwales/2022), Office for National Statistics, 9 July 2024, is the source for the real case and its figures.
- [dbt-utils 1.3.0, deduplicate.sql](https://github.com/dbt-labs/dbt-utils/blob/1.3.0/macros/sql/deduplicate.sql) shows the first-row pattern written for several databases.

---

[← Transactions, constraints and isolation](../DAT-03/README.md) · [Data and SQL](../../topics/DAT.md) · [Indexes and query plans →](../DAT-05/README.md)
