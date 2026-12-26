# DAT-08 · Warehouses, lineage and operational analytics

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 8 of 9

**55 minutes** · Advanced · Builds on [DAT-04](../DAT-04/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Trace a dashboard total to its source records and repair the exact dates affected by a correction.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every step is shown with its rows, so you can follow on paper. To run the code you need Python 3.10 or later. The worked example models the warehouse as three in-memory tables. The Advanced exercise uses the SQLite that ships with Python. Names, companies and numbers are fictional, apart from the public case and links under [Go deeper](#go-deeper).

**You should be able to**

- Explain why the higher revision of a record wins, whatever order the files arrive in. See the [worked example in DAT-07](../DAT-07/README.md#worked-example).
- Read `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)` and a daily `GROUP BY`. See [How it works in DAT-04](../DAT-04/README.md#how-it-works).
- Look up a value in a Python dictionary. [ENG-02](../ENG-02/README.md) covers the Python you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Data warehouse.** A database that collects copies of records from other systems so that people can analyze them. It has nothing to do with a building full of parcels. New in this lesson.
- **Lineage.** The trail from a displayed number back to the records and calculations that produced it. New in this lesson.
- **Fact table.** A table of events or measurements, such as one row for each dispatched shipment. New in this lesson.
- **Grain.** What exactly one row stands for, said in one sentence. New in this lesson.
- **Incremental refresh.** Recalculating only the summaries that a change could have affected. A full refresh recalculates all of them. New in this lesson.
- **Additive.** Safe to add up. Shipment counts are additive across days. Percentages are not. New in this lesson.
- **Partition (storage).** One of the groups that a large set of records is divided into. In this lesson there is one group per date. Taught in [SYS-05](../SYS-05/README.md).
- **Revision.** A number the source raises each time it changes a record. Taught in [DAT-07](../DAT-07/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. Your table stores shipment A at revision 2. A file arrives with A at revision 1, then with A at revision 2 again. What changes in the table?</summary>

Nothing. Revision 1 is older than the stored one, and the second copy of revision 2 is equal to it. Only a higher revision replaces the row. If you expected a change, reread the [worked example in DAT-07](../DAT-07/README.md#worked-example). This lesson asks what has to happen to the reports when a revision **does** replace a row.

</details>

<details>
<summary>2. A table holds A revision 1, A revision 2 and B revision 1. You number the rows with PARTITION BY shipment ORDER BY rev DESC. Which rows get number 1?</summary>

A revision 2 and B revision 1. The numbering starts again for each shipment, and `DESC` puts the highest revision first. If that was not clear, reread [How it works in DAT-04](../DAT-04/README.md#how-it-works). This lesson uses the query to pick the version that currently counts.

</details>

**Pick your path.** New to warehouses: read in order. Already build daily summary tables: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A teacher records attendance per student per day. A corrected entry moves one visit from Monday to Tuesday. Tuesday must gain a visit and Monday must lose one. Updating only Tuesday counts the same visit twice.

**Lineage** is the trail from a displayed number to the source records and calculations that produced it. Following that trail tells you which old totals to revisit when a fact changes.

A **data warehouse** brings records together for analysis. It can preserve each source version, select the current version of each record and compute summaries from that selection. Think of the teacher’s papers. There is a pile of signed slips, a clean register copied from the slips and a chart on the wall drawn from the register.

| Layer | At the school | Question it answers |
| --- | --- | --- |
| Raw records | Every slip, including the wrong one | What did the source tell us, and when did it change? |
| Current facts | The register | What do we believe now? |
| Summary | The wall chart | How many visits on each day? |

An auditor needs to see the original Monday entry and its correction. The attendance chart should count only the corrected visit. Keep the layers separate and you can serve both.

When a slip changes, someone has to redraw the chart. A **full refresh** recalculates every summary. An **incremental refresh** limits the work to summaries that might have changed. It saves time only if you can identify all the affected groups reliably.

| | Full refresh | Incremental refresh |
| --- | --- | --- |
| Work | Every group, every time | Only the affected groups |
| Main risk | Slow and costly on years of data | A group you forgot stays wrong |
| Good use | Small tables, changed calculations, checking | Large tables with a few changes a day |

A customer cares because a wrong total looks exactly like a right one. Finance pays an invoice from it. A manager moves staff because of it. When someone asks "where does this number come from?", you want an answer in minutes, with record IDs in it.

## Scenario

Fernhollow Distribution sends parcels for small shops. Finance asks why Monday’s dispatch dashboard lost a shipment after a timestamp correction. The nightly job usually rebuilds only yesterday. Show where each number came from and repair both dates without reprocessing the whole year.

Ingrid runs finance. She says, "I approved the carrier’s invoice against Monday’s total of two. This morning Monday says one. I don’t mind a correction. I mind not knowing which shipment moved." You succeed when you can name the records behind any daily total, both affected dates are right and an independent recount agrees for every day.

### How it works

```mermaid
flowchart LR
    Raw[Raw event revisions] --> Fact[One current fact per shipment]
    Fact --> Daily[Daily totals]
    Daily --> Tile[Dispatch dashboard]
```

The diagram shows four stages in a row. Raw event revisions feed a table with one current fact per shipment. That table feeds the daily totals, and the totals feed the dashboard. Data flows along the arrows. An investigation walks back against them. The six steps below do both.

#### Step 1. Keep every revision

The raw table only ever gains rows. Its key is the shipment and the revision together, because one shipment can have several.

| shipment | rev | day |
| --- | ---: | --- |
| A | 1 | 03-02 |
| B | 1 | 03-02 |
| C | 1 | 03-04 |
| A | 2 | 03-03 |

Shipment A was first recorded on Monday, 2 March. Revision 2 says it left on Tuesday, 3 March. Both rows stay. The dates in this lesson leave out the year to keep the tables narrow. Real tables store full dates.

#### Step 2. Choose one current fact per shipment

A **fact table** records measurable activity at a declared level of detail. That level is its **grain**. Here one row represents one dispatched shipment. Say the grain in a sentence before you write any query. If one row could also mean a parcel or a revision, every count built on the table is in doubt.

```sql
INSERT INTO fact
SELECT shipment, rev, day FROM (
    SELECT *, ROW_NUMBER() OVER (
        PARTITION BY shipment ORDER BY rev DESC
    ) AS newest FROM raw
) WHERE newest = 1;
```

The inner query numbers the revisions of each shipment from the newest down. The outer query keeps number 1. `INSERT INTO fact SELECT ...` stores the rows that the query returns.

| shipment | rev | day |
| --- | ---: | --- |
| A | 2 | 03-03 |
| B | 1 | 03-02 |
| C | 1 | 03-04 |

The `rev` column is not needed for counting. Store the source key with the fact so an analyst can follow the chain.

#### Step 3. Walk back from a number to its records

Ask which facts are behind Monday’s total, and join them to the raw rows they came from.

```sql
SELECT f.shipment, f.rev, r.day
FROM fact f JOIN raw r
  ON r.shipment = f.shipment AND r.rev = f.rev
WHERE f.day = '03-02';
```

| shipment | rev | day |
| --- | ---: | --- |
| B | 1 | 03-02 |

That is Ingrid’s answer. Monday now holds B alone. The raw table shows that A used to be there and which revision moved it.

#### Step 4. Walk forward from a change to every total it touches

Now go the other way. Revision 2 of A changed one fact. Which summaries contained that fact, or contain it now?

```mermaid
flowchart TD
    Change[Newer revision of a shipment] --> Before[Read the date stored now]
    Before --> Old[Mark the old date]
    Before --> New[Mark the new date]
    Old --> Rebuild[Rebuild marked dates]
    New --> Rebuild
    Rebuild --> Check[Compare with a full recount]
```

The diagram starts with a newer revision. First read the date that is stored now. Mark that old date, and mark the new date from the revision. Rebuild the marked dates, then compare the result with a full recount.

The order matters. Once you replace the fact, the old date is gone from the fact table. Read it first.

A daily summary is usually stored in a **partition** per date, so rebuilding a date touches that date’s block and leaves the rest of the year alone. The word means something different here from the window partition in DAT-04. That one is a group of rows inside a single query.

#### Step 5. Replace a date, never adjust it

You could subtract one from Monday and add one to Tuesday. If the job stops halfway and runs again, it subtracts twice. Rebuild each marked date from the facts, inside one transaction.

```sql
DELETE FROM daily WHERE day = '03-02';
INSERT INTO daily
SELECT day, COUNT(*) FROM fact
WHERE day = '03-02' GROUP BY day;
```

Then do the same for `03-03`. Run the pair once or ten times, and the stored rows are the same.

| day | shipped before | shipped after both dates |
| --- | ---: | ---: |
| 03-02 | 2 | 1 |
| 03-03 | no row | 1 |
| 03-04 | 1 | 1 |

Always delete first. A date that has lost its last shipment produces no new row, and the old row would stay behind.

#### Step 6. Know what may be added up

Finance will ask for a week, and it is tempting to add the seven daily rows. That works for some measures only. Suppose Ana and Bo ordered on Monday, and Ana, Bo and Cy ordered on Tuesday.

| Measure | Monday | Tuesday | Two days | May you add the days? |
| --- | ---: | ---: | ---: | --- |
| Orders | 2 | 3 | 5 | Yes. Each order is on one day |
| Different customers | 2 | 3 | 3 | No. Adding gives 5 and counts Ana and Bo twice |
| Share on time | 1 of 2 | 3 of 3 | 4 of 5 | No. Add the counts, then divide |

A measure you can add is called **additive**. For a share, store both counts. For different customers, go back to the facts and count again. The [field case](#field-case) works through a share.

## Worked example

Monday starts with shipments A and B. Tuesday has none. C shipped on Wednesday. A correction moves A from Monday to Tuesday.

Before you look at the table, predict two things. What are the three daily totals after the correction? What would they add up to if the job rebuilt only Tuesday?

| Day | Original total | Corrected total | Current source records |
| --- | --- | --- | --- |
| Monday, March 2 | 2 | 1 | B, revision 1 |
| Tuesday, March 3 | 0 | 1 | A, revision 2 |
| Wednesday, March 4 | 1 | 1 | C, revision 1 |

Now trace the repair.

1. **Before the correction.** The current facts are A, B and C, all at revision 1. The totals are 2, 0 and 1, which makes three shipments.
2. **Read the old date.** The stored fact for A points to revision 1, dated Monday. Remember Monday.
3. **Load and switch.** Add revision 2 of A to the raw records. Point the current fact for A at it. The new date is Tuesday.
4. **Mark the dates.** The affected dates are Monday and Tuesday. Wednesday is not on the list, so nobody touches it.
5. **Rebuild Monday.** Count the current facts dated Monday. Only B is left, so the total is 1.
6. **Rebuild Tuesday.** Count the current facts dated Tuesday. A is there, so the total is 1.
7. **Check.** Recount every day from the facts. All three days agree with the stored totals, and they still add up to three.

If the job had rebuilt only Tuesday, the totals would be 2, 1 and 1. They add up to four, and only three shipments exist.

```mermaid
sequenceDiagram
    participant J as Refresh job
    participant F as Current facts
    participant D as Daily totals
    J->>F: Which date does A have now
    F-->>J: Monday
    J->>F: Point A at revision 2 on Tuesday
    J->>F: Count Monday and Tuesday
    F-->>J: One and one
    J->>D: Replace Monday and Tuesday
```

The diagram shows the refresh job talking to two tables. It asks the facts for A’s stored date and hears Monday. It points A at revision 2, dated Tuesday. It counts both dates from the facts, hears one and one, and replaces both daily totals.

In the program, `raw` keeps both source versions. `facts["A"]` holds the key of the version that currently counts, which is a pair such as `("A", 2)`. `daily` stores the derived totals. After changing the selection, looking up only the current version reveals Tuesday. Saving the previous key before switching preserves the evidence that Monday also needs work.

Six pieces of Python are worth knowing before you open it.

- `Counter(...)` from the standard library counts how often each value appears. Asking it for a date it has never seen gives 0.
- `{key[0]: key for key in raw}` builds a dictionary with one entry for each raw key. `key[0]` is the shipment.
- `raw["A", 2] = "03-03"` stores a value under a key made of two parts, the shipment and the revision.
- `rebuild()` is the full refresh. It counts every day again from the current facts.
- `{raw[previous], raw[facts["A"]]}` is a **set**, which holds each value once. If a correction leaves the date alone, the set has one date and the program rebuilds it once.
- `sum(raw[key] == day for key in facts.values())` counts the facts on one day. Python treats `True` as 1 and `False` as 0 when it adds.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-08`.

<!-- run-example -->
```python
from collections import Counter

raw = {("A", 1): "03-02", ("B", 1): "03-02", ("C", 1): "03-04"}
facts = {key[0]: key for key in raw}

def rebuild():
    return Counter(raw[key] for key in facts.values())

daily = rebuild()
assert daily["03-02"] == 2 and daily["03-03"] == 0
previous = facts["A"]
raw["A", 2] = "03-03"
facts["A"] = ("A", 2)
affected = {raw[previous], raw[facts["A"]]}
assert daily != rebuild()
for day in affected:
    daily[day] = sum(raw[key] == day for key in facts.values())

assert daily == rebuild() and sum(daily.values()) == 3
assert daily["03-04"] == 1
print("Rebuild", sorted(affected))
print("Totals", sorted(daily.items()))
print("Monday sources", sorted(key for key in facts.values() if raw[key] == "03-02"))
```

```text
Rebuild ['03-02', '03-03']
Totals [('03-02', 1), ('03-03', 1), ('03-04', 1)]
Monday sources [('B', 1)]
```

</details>

The example scans all facts to demonstrate the rule. A large warehouse can restrict reads to affected partitions when the storage layout supports it. Use a full rebuild as an independent check on the incremental calculation. In a large system, run that comparison on a sample or a planned schedule.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Rebuilding only the new date | The shipment is counted on two days | Read the stored date first and rebuild both |
| Adding and subtracting one | A rerun changes the total a second time | Delete the date and count it again from the facts |
| Updating summary rows without deleting | A date that became empty keeps its old total | Delete each marked date before you insert |
| Averaging daily percentages | A quiet day weighs as much as a busy one | Store both counts and divide at the end |
| Checking only the grand total | Two opposite errors cancel out | Compare every date with a full recount |

## Field case

### A weekly service metric changes while the shipment total stays flat

A warehouse promises next-day delivery on at least 90% of eligible shipments. Its dashboard stores one daily percentage per depot. During review the service lead notices the weekly figure looks unusually poor.

| Day with activity | On time | Eligible | Daily rate |
| --- | ---: | ---: | ---: |
| Monday | 1 | 2 | 50% |
| Tuesday | 98 | 98 | 100% |

Averaging the two percentages gives 75%. That calculation gives each day equal weight. The promise applies to shipments, so combine the counts first. The numerator is 99 on-time shipments and the denominator is 100 eligible shipments. The correct rate is 99%.

Store both counts at the depot and date level. Keep a reference to the eligibility rule and the source revisions used by each run. Analysts can then recompute weekly rates even when volumes vary. A day with no eligible shipments contributes zero to both counts. If the whole week has no eligible shipments, show “no eligible shipments” instead of a zero success rate.

**Late correction.** Ten Tuesday shipments were late. The source updates their delivery times without changing dispatch dates. What should the repair touch?

<details>
<summary>Follow the downstream calculation</summary>

Rebuild Tuesday’s counts as 88 of 98. Refresh the weekly calculation to 89 of 100 and flag the missed target. Recheck cached reports and alerts based on the weekly rate. A shipment-count check alone would still pass.

</details>

## Practice

### 1. Basic · Name the source behind Monday

After A moves to Tuesday, which shipment supplies Monday’s total? Which source revision should an analyst inspect?

<details>
<summary>Check your answer</summary>

B is the only remaining Monday shipment. The current fact for B points to revision 1. A’s original Monday record remains available for history but no longer contributes to Monday’s total.

</details>

### 2. Intermediate · Move Monday’s last shipment

Allow 7 minutes. Work in the `demo.py` you saved from the worked example.

1. Append a second correction after the worked example. Save `previous = facts["B"]`. Add `raw["B", 2] = "03-03"` and update `facts["B"] = ("B", 2)`.
2. Refresh Tuesday only using `daily["03-03"] = rebuild()["03-03"]`. Print the sum of `daily.values()` and compare it with the number of current shipments.
3. Recompute `affected` using B’s previous and new raw dates. Repeat the example’s refresh loop for both dates. Check `daily == rebuild()` and print the Monday count explicitly.

<details>
<summary>Check your work</summary>

Monday becomes zero, Tuesday two and Wednesday one. A Tuesday-only refresh leaves Monday at one, inflating the total to four. Explicitly clear empty partitions. If a rebuild produces no Monday row, looking up the missing date in a Python `Counter` gives zero. In a stored summary table, remove or overwrite the stale Monday row yourself.

</details>

### 3. Advanced · Prove an incremental refresh against a full one

Allow 60 to 75 minutes. Use Python and its built-in SQLite. This task combines the lesson with the revision rule from [DAT-07](../DAT-07/README.md#how-it-works).

Fernhollow now has two depots. A correction can change a shipment’s day, its depot or whether it was on time, and it can cancel the shipment. Files arrive out of order and sometimes twice. The operations manager wants a refresh that finishes in seconds and says, "Show me it can’t drift."

1. Create three tables. `raw` holds the shipment, revision, depot, customer, day and an on-time flag of 0 or 1. `fact` holds the current revision of each shipment. `daily` holds the shipped count, the on-time count and the number of the run that wrote the row, with depot and day as its key. A canceled shipment has no day.
2. Write `refresh(run, changes, new_place_only)`. It loads a batch, ignores older and repeated revisions, collects the affected depot and day pairs and rebuilds only those. Do it all in one transaction. When `new_place_only` is true, leave out the old pair on purpose.
3. Write `differences()`, which compares every stored row with a full recount. SQL’s `EXCEPT` helps. `first EXCEPT second` returns the rows of the first query that the second does not contain, so run it in both directions.
4. Generate 300 random batches of one to four changes with a fixed random seed. Shuffle each batch and load it twice. Check for differences after every run. Do this with the bug and without it.
5. For the correct version, count the summary rows you rebuilt and the rows a full refresh would have rebuilt. Then pick a stored total and list the shipment revisions behind it.
6. For one week, compare the number of different customers with the sum of the seven daily numbers.

These pieces of code help.

| Code | What it means |
| --- | --- |
| `with db:` | Commit if the block finishes, roll back if it fails. DAT-07 used it for each file |
| `INSERT OR IGNORE` and `INSERT OR REPLACE` | When a row with the same key exists, keep the stored row, or replace it |
| `.fetchone()` and `.fetchall()` | The first result row, or `None` if there is none, and a list of all result rows |
| `places.add((depot, day))` | Put a pair into a set. Adding the same pair again changes nothing |
| `rng = Random(8)` | A source of random choices that gives the same choices on every run. Load it with `from random import Random` |
| `rng.random()`, `rng.randrange(1, 5)` and `rng.choice(items)` | A number from 0 up to 1, a whole number from 1 to 4, and one item of a list |
| `rng.shuffle(changes)` | Put the list into random order |
| `latest.get(shipment, 0)` | The stored value, or 0 when the shipment is not there yet |
| `f"2026-03-{n:02}"` | Text with a value filled in. `:02` pads the number to two digits |
| `COUNT(DISTINCT customer)` | SQL that counts each customer once |

Hand in the program, its output and two sentences to the operations manager about how you know the summary has not drifted.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and SQLite 3.49.

```python
import sqlite3
from random import Random

db = sqlite3.connect(":memory:")
RESET = """
DROP TABLE IF EXISTS raw; DROP TABLE IF EXISTS fact; DROP TABLE IF EXISTS daily;
CREATE TABLE raw(shipment INTEGER, rev INTEGER, depot TEXT, customer TEXT, day TEXT,
                 on_time INTEGER, PRIMARY KEY (shipment, rev));
CREATE TABLE fact(shipment INTEGER PRIMARY KEY, rev INTEGER, depot TEXT, customer TEXT,
                  day TEXT, on_time INTEGER);
CREATE TABLE daily(depot TEXT, day TEXT, shipped INTEGER, on_time INTEGER, run INTEGER,
                   PRIMARY KEY (depot, day));
"""


def make_change(rng, latest):
    """Return one new revision. It creates, moves, corrects or cancels a shipment."""
    if not latest or rng.random() < 0.4:
        shipment = len(latest) + 1
    else:
        shipment = rng.choice(sorted(latest))
    latest[shipment] = latest.get(shipment, 0) + 1
    day = None if rng.random() < 0.1 else f"2026-03-{rng.randrange(1, 29):02}"
    return (shipment, latest[shipment], rng.choice(["East", "West"]),
            f"C{rng.randrange(12):02}", day, rng.randrange(2))


def refresh(run, changes, new_place_only):
    """Load revisions, then rebuild only the depot-days they can have changed."""
    places = set()
    with db:
        for change in changes:
            shipment, rev, depot, _, day, _ = change
            db.execute("INSERT OR IGNORE INTO raw VALUES (?, ?, ?, ?, ?, ?)", change)
            old = db.execute("SELECT depot, day, rev FROM fact WHERE shipment = ?",
                             (shipment,)).fetchone()
            if old and old[2] >= rev:
                continue                                  # an older or repeated revision
            if old and not new_place_only:
                places.add((old[0], old[1]))              # the place it is leaving
            places.add((depot, day))                      # the place it is joining
            db.execute("INSERT OR REPLACE INTO fact VALUES (?, ?, ?, ?, ?, ?)", change)
        places = {place for place in places if place[1]}  # a canceled shipment has no day
        for depot, day in places:
            db.execute("DELETE FROM daily WHERE depot = ? AND day = ?", (depot, day))
            db.execute("""INSERT INTO daily SELECT depot, day, COUNT(*), SUM(on_time), ?
                FROM fact WHERE depot = ? AND day = ? GROUP BY depot, day""", (run, depot, day))
    return len(places)


def differences():
    """Rows found in the stored summary or in a full recalculation, but not in both."""
    stored = "SELECT depot, day, shipped, on_time FROM daily"
    full = """SELECT depot, day, COUNT(*), SUM(on_time) FROM fact
              WHERE day IS NOT NULL GROUP BY depot, day"""
    return (db.execute(f"{stored} EXCEPT {full}").fetchall()
            + db.execute(f"{full} EXCEPT {stored}").fetchall())


def simulate(new_place_only):
    db.executescript(RESET)
    rng, latest, rebuilt, full_cost = Random(8), {}, 0, 0
    for run in range(1, 301):
        changes = [make_change(rng, latest) for _ in range(rng.randrange(1, 5))]
        rng.shuffle(changes)                              # revisions can arrive out of order
        for _ in range(2):                                # and every batch arrives twice
            rebuilt += refresh(run, changes, new_place_only)
        full_cost += db.execute("SELECT COUNT(*) FROM daily").fetchone()[0]
        if differences():
            return run, rebuilt, full_cost
    return None, rebuilt, full_cost


print("new place only, first wrong run:", simulate(new_place_only=True)[0])
wrong, rebuilt, full_cost = simulate(new_place_only=False)
print("old and new place, first wrong run:", wrong)
print(f"summary rows rebuilt: {rebuilt}, against {full_cost} with a full refresh every run")

depot, day, shipped, on_time, run = db.execute(
    "SELECT * FROM daily ORDER BY run DESC, depot, day LIMIT 1").fetchone()
print(f"{depot} {day}: {shipped} shipped, {on_time} on time, written by run {run}")
print("sources:", db.execute("""SELECT f.shipment, f.rev FROM fact f
    JOIN raw r ON r.shipment = f.shipment AND r.rev = f.rev
    WHERE f.depot = ? AND f.day = ? ORDER BY f.shipment""", (depot, day)).fetchall())

week = "FROM fact WHERE day BETWEEN '2026-03-02' AND '2026-03-08'"
exact = db.execute(f"SELECT COUNT(DISTINCT customer) {week}").fetchone()[0]
per_day = db.execute(f"SELECT COUNT(DISTINCT customer) {week} GROUP BY day").fetchall()
print("customers that week:", exact, "| daily counts added up:", sum(n for (n,) in per_day))
```

```text
new place only, first wrong run: 2
old and new place, first wrong run: None
summary rows rebuilt: 1048, against 13226 with a full refresh every run
East 2026-03-01: 6 shipped, 4 on time, written by run 300
sources: [(88, 1), (123, 4), (173, 2), (190, 1), (254, 1), (258, 1)]
customers that week: 12 | daily counts added up: 42
```

Your random data will differ. These features should not.

- **The buggy version fails early.** Here it is wrong at run 2, as soon as a correction moves a shipment. With 40 different seeds it failed between run 2 and run 5. The correct version has no difference in 300 runs, whatever the seed.
- **The refresh does far less work.** It rebuilt 1,048 rows where 300 full refreshes would have rebuilt 13,226. That is about 8%.
- **The traced sources match the total.** Six shipments, six revisions. Shipment 123 counts at revision 4, so three earlier versions are in `raw` and not in the total.
- **The second load of each batch does nothing.** Every revision is by then equal to or older than the stored one, so no pair is marked.
- **Customers do not add up.** Twelve different customers ordered in the week. The daily numbers add up to 42.

If your correct version shows a difference, look at two places. Did you read the old pair before replacing the fact? Do you delete before you insert, so that an empty pair disappears?

A reviewer would ask what happens when the calculation itself changes, for example when "on time" gets a new definition. Every stored row is then out of date, so that release needs a full refresh.

</details>

## Quiz

1. A depot reports 8 on time out of 10 on Monday and 90 out of 90 on Tuesday. What is its two-day rate per shipment?
   - A. 90%
   - B. 98%
   - C. 80%

2. A dispatch moves from Monday to Wednesday. Which daily totals must be refreshed in this model?
   - A. Only Wednesday
   - B. Every date between Monday and Wednesday inclusive
   - C. Monday and Wednesday

3. A total matches the expected number of shipments. Why compare each day too?
   - A. The sum cannot include revisions
   - B. A full comparison prevents future source edits
   - C. Two incorrect daily values could cancel each other out

<details>
<summary>Answers and explanations</summary>

1. **B** — Together 98 of 100 arrived on time. Averaging the two daily rates would give the quiet day the same weight as the busy day.
2. **C** — Each total groups independent dispatches by day. The shipment leaves one group and enters the other.
3. **C** — One day could have an extra shipment while another lacks one. The grand total would conceal both errors.

</details>

## Interview

In three minutes score one each for explaining what one fact row represents, tracing Monday to B revision 1 and explaining when missing history forces a wider rebuild.

## Handoff

“The corrected total remains three. Finance can verify B against Monday’s source. The warehouse owner should refresh dependent dashboard caches after validation.”

Add one thing for Ingrid: the list of dates whose totals changed, each with its old and new value. She approved an invoice from the old number, so she decides whether anything has to be reopened.

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 120 minutes.

### In the field

**The layers have standard names.** Teams that follow Ralph Kimball’s method design a **star schema**. A fact table sits in the middle and links to **dimension tables**, which describe the depot, the customer and the date. Kimball’s guidance calls declaring the grain the pivotal step, and it warns against mixing different grains in one fact table. It also recommends the rule from step 6. For a ratio, store the parts that can be added and divide at the end.

**Tools rebuild for you, and you still choose what.** [dbt](https://docs.getdbt.com/docs/build/incremental-models) is a widely used tool that builds warehouse tables from SQL. Its documentation shows an incremental model of daily active users that reads events from the latest stored day onward. That handles late arrivals on the latest day. A correction that moves a record out of an older day falls outside the filter, so that day stays wrong. Teams use three remedies.

| Remedy | How it works | What it misses |
| --- | --- | --- |
| A look-back window | Rebuild the last few days on every run. dbt’s [microbatch strategy](https://docs.getdbt.com/docs/build/incremental-microbatch) has a `lookback` setting | A correction older than the window |
| Affected groups from a change log | Rebuild the old and new place of each change, as in this lesson | Changes the source never reported |
| A scheduled full refresh | Rebuild everything, for example every weekend | Nothing in the data, but it costs the most |

Many teams combine the last two.

**Partitions save money as well as time.** Cloud warehouses such as [BigQuery](https://docs.cloud.google.com/bigquery/docs/partitioned-tables) can skip the partitions that a query’s date filter rules out. A query without that filter reads the whole table.

**Lineage can be recorded by machines.** [OpenLineage](https://openlineage.io/docs/) is an open standard for it. Each time a job runs, it sends events that name the job, the run, the input datasets and the output datasets. [Marquez](https://github.com/MarquezProject/marquez) is an open-source service that collects those events and draws the graph. This usually stops at tables. "Which rows made this number?" still needs source keys in your own tables, as in step 2.

**Where this lesson’s version breaks.** Here every revision passes through your job, so you see each old date. If the source overwrites records and tells you only the new value, the old date must come from your own stored fact. If someone has already overwritten that too, you cannot name the dates and need a wider rebuild. Summaries can also depend on other summaries. The daily repair is finished only when the weekly table, the cached report and the alert that read from it are refreshed too.

### A real case

In November 2016 Facebook published [an update on its metrics](https://about.fb.com/news/2016/11/an-update-on-metrics-and-reporting/) that corrected several numbers it had been showing to partners. Two of them are step 6 of this lesson.

The first was organic reach, the number of people a Page’s unpaid posts had reached. One dashboard showed a summary for 7 or 28 days. The company said this figure had been calculated as a simple sum of daily reach, when repeat visitors should have been counted once. A person who came back on five days counted five times. Facebook said that the corrected 7-day summary would be 33% lower on average and the 28-day summary 55% lower. The bug had been live since May. The daily numbers, the graphs and the exported data were not affected.

The second was the average time people spent on an Instant Article. It should have been the total reading time divided by the total views. The company had calculated an average across a histogram, which is a table of time ranges and counts. It reported that the average had been 7 to 8% too high since August of the previous year.

Take three things from it. As the post describes them, both errors were in a calculation made on top of the data. For reach, the longer window was further off, as you would expect when repeats pile up. And the correction for reach said which number was wrong, by about how much, since when and what was unaffected. Use the same four parts when you tell a customer that a dashboard was wrong.

### Project task

Build a small warehouse for a bike hire shop. It takes 75 to 120 minutes and needs only Python and SQLite. The scenario is fictional.

Copperline Cycles hires out bikes from four stations. Staff correct trips for up to ten days: a wrong station, a wrong day, a trip that never happened. Every Monday the manager reads trips, average minutes per trip and the number of different riders. She says, "Last week’s figures changed twice after I had sent them to the council."

Keep the database in a file, so that each command can open it again. `sys.argv` from [ENG-02](../ENG-02/README.md) holds the words typed after the program’s name, such as `check`. `json.dumps(record)` turns a dictionary into one line of JSON text. `sys.exit(1)` ends the program with [exit code](../OPS-01/README.md) 1, which means failure.

1. **Build the basic version.** Create 40 trips over two weeks, each with a trip ID, revision, station, day, minutes and rider. Store raw revisions, current facts and one summary row per station and day with the trip count and the total minutes. Add a `trace` command that takes a station and a day and prints the trip IDs and revisions behind the total.
   *Acceptance check:* for every summary row, the number of traced trips equals the stored count.
2. **Extend it with corrections and a run log.** Add a refresh that rebuilds only the affected station-days and writes its run number into each row. After each run, append one JSON line with the run number, the input revisions and the output station-days. The first load is run 1, and it gets a line too.
   *Acceptance check:* after 200 random corrections, every summary row equals a full recount. For every summary row, the log line of its run lists that station-day.
3. **Harden it.** Add the weekly report. Divide total minutes by total trips, and count riders from the facts. Print an "as of" run number on it. Add a `check` command that compares every station-day with a full recount and ends with exit code 1 if any differ.
   *Acceptance check:* change two stored counts by hand, with `UPDATE daily SET trips = trips + 1 WHERE station = ? AND day = ?` for one row and `trips - 1` for another. The grand total still matches, and `check` still fails and names both station-days.

This prepares you for [CAP-03](../CAP-03/README.md), where a display must say how fresh and how complete its numbers are.

### Keep learning

- [Getting started with data lineage](https://www.getdbt.com/blog/getting-started-with-data-lineage) from dbt Labs. A short, plain account of what teams use lineage for. Suits a Basic reader.
- [Grain](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/) and [additive facts](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/additive-semi-additive-non-additive-fact/) from the Kimball Group. One paragraph each, from the people who made the terms common. Suits an Intermediate reader.
- [Incremental models](https://docs.getdbt.com/docs/build/incremental-models) in the dbt documentation. Read the parts on the unique key and on rebuilding with a full refresh. Suits an Intermediate reader.
- [Why DuckDB](https://duckdb.org/why_duckdb). DuckDB is a free analytical database that runs inside your own program. Try the project in it when SQLite feels slow. Suits an Intermediate reader.
- [OpenLineage getting started](https://openlineage.io/getting-started/). Sends lineage events to Marquez on your own computer. It needs Docker. Suits an Advanced reader.

## Sources

- [OpenLineage specification](https://github.com/OpenLineage/OpenLineage/blob/main/spec/OpenLineage.md) describes jobs, input datasets and outputs as lineage entities. [Marquez](https://github.com/MarquezProject/marquez) describes itself as a service that collects and visualizes that metadata.
- [dbt incremental models](https://docs.getdbt.com/docs/build/incremental-models#defining-a-unique-key) explain the choice of unique key when an existing fact changes, and contain the daily active users example. [dbt microbatch](https://docs.getdbt.com/docs/build/incremental-microbatch) documents `lookback`.
- Kimball Group on [grain](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/), [star schemas](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/star-schema-olap-cube/) and [additive facts](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/additive-semi-additive-non-additive-fact/) is the source for those terms and for storing the parts of a ratio.
- [BigQuery partitioned tables](https://docs.cloud.google.com/bigquery/docs/partitioned-tables) describes skipping partitions with a filter.
- [An Update on Metrics and Reporting](https://about.fb.com/news/2016/11/an-update-on-metrics-and-reporting/), Facebook, November 2016, is the source for the real case.

---

[← Pipelines, backfills and change capture](../DAT-07/README.md) · [Data and SQL](../../topics/DAT.md) · [Live schema changes and cutover →](../DAT-09/README.md)
