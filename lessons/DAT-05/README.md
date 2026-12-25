# DAT-05 · Indexes and query plans

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 5 of 9

**30 minutes** · Intermediate · Builds on [DAT-02](../DAT-02/README.md)

**Goal.** Compare two database access plans and decide whether an index suits the actual filter and sort order.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ with SQLite 3.24+. You should know how SQL filters and orders rows. The sample runs in memory.

## Key idea

A directory groups addresses by town, then street. Finding all streets beginning with P in one town is straightforward. Finding every street beginning with P across the country may mean opening each town’s section.

An **index** arranges database keys in a chosen order. The best order depends on the question. A **query plan** describes how the database intends to retrieve and arrange the matching rows.

A common index structure is a **B-tree**. Its upper levels direct a search toward pages containing the desired range of keys. Once the database reaches the right part of the index, it can read neighboring entries in order. Keeping that structure current takes space and work on each insert or indexed value change.

A scan can still be a sensible choice. If a report needs nearly every row and many columns outside the index, reading the table once may cost less than looking up rows individually through an index.

## Scenario

A dispatcher opens the latest five tickets for one depot. The screen stalls as other depots add millions of records. Before buying more capacity, investigate which rows the database must visit.

### How it works

```mermaid
flowchart LR
    Read[Depot and time filter] --> Scan[Inspect table then sort]
    Read --> Index[Seek depot in ordered index]
    Index --> Five[Read five timestamps]
    Scan --> Five
```

Here the first key groups one depot’s entries together. The second keeps recent times first within that group. The query only requests timestamps, so the index can supply the result directly.

## Worked example

Number 50,000 opening times from 0 to 49,999. Assign each to a depot using its final two digits. Depot 7 therefore has openings at 7, 107, 207 and so on.

Ask for the newest five openings at depot 7 with times of at least 49,000. Ten rows qualify, from 49,007 through 49,907 in steps of 100. Reading the newest first returns **49,907, 49,807, 49,707, 49,607 and 49,507**.

Before indexing, `SCAN` means walking the table. After indexing, `SEARCH` narrows the search to that depot and time range. The `DESC` ordering places the newest entries first. The program checks that both plans return identical results.

Read `(depot, opened DESC)` as a two-part address. First seek the group where depot equals 7. Within that group, the newest qualifying time appears first. After reading five matches the database can stop because later entries cannot be newer. An index containing all the values needed to answer the query is called a **covering index**. Adding a description to the requested columns would force an extra visit to the table with this design.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-05`.

<!-- run-example -->
```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tickets(depot INTEGER, opened INTEGER)")
db.executemany("INSERT INTO tickets VALUES (?, ?)", ((n % 100, n) for n in range(50000)))
query = "SELECT opened FROM tickets WHERE depot=? AND opened>=? ORDER BY opened DESC LIMIT 5"
args = (7, 49000)

def capture():
    details = [r[-1] for r in db.execute("EXPLAIN QUERY PLAN " + query, args)]
    return " ".join(details), db.execute(query, args).fetchall()

before, baseline = capture()
db.execute("CREATE INDEX recent ON tickets(depot, opened DESC)")
after, indexed = capture()
assert "SCAN" in before and "SEARCH" in after and "recent" in after
assert indexed == baseline == [(49907,), (49807,), (49707,), (49607,), (49507,)]
assert not db.execute(query, (107, 49000)).fetchall()
print("SCAN -> SEARCH using recent")
print([row[0] for row in indexed])
db.close()
```

```text
SCAN -> SEARCH using recent
[49907, 49807, 49707, 49607, 49507]
```

</details>

Ten rows match both conditions. The index lets SQLite stop after five. The plan identifies the strategy. Measure elapsed time separately. Each future insert also maintains an index entry.

## Field case

### Index only the open queue

Dispatch runs a live queue every ten seconds. The depot has a million tickets, of which 8,000 are open. Auditors run a separate historical search once a month. Storage is tight. Do both views need an index containing every ticket?

A **partial index** keeps entries only for rows matching a condition. The open queue represents 0.8% of the table, so an open-only index would hold 8,000 entries. That ratio predicts entry count. Actual file size also depends on how the database stores keys and pages.

Try this variation in a fresh copy of the example, immediately before `db.close()`. Mark the final 400 tickets open, then build the smaller index.

```python
db.execute("ALTER TABLE tickets ADD COLUMN state TEXT DEFAULT 'closed'")
db.execute("UPDATE tickets SET state='open' WHERE opened>=49600")
db.execute("CREATE INDEX live ON tickets(depot, opened DESC) WHERE state='open'")
query = "SELECT opened FROM tickets WHERE depot=? AND state='open' ORDER BY opened DESC LIMIT 5"
args = (7,)
print(capture())
```

Expect 49907, 49807, 49707 and 49607. Inspect whether the planner chooses `live` or the existing `recent`. Closing a ticket removes its entry from `live`, so measure close latency as well as read speed.

**Filter change.** Dispatch now wants open and paused tickets. Can the smaller index alone return the complete list?

<details>
<summary>Check which rows the index holds</summary>

Paused tickets have no entries in `live`. Keep a broader access path or test a partial index covering both states. Include an actual paused ticket in the result check.

</details>

## Practice

### 1. Quick check

This report asks only for opening times. Why might the database answer from the index without reading each full ticket?

<details>
<summary>Check your answer</summary>

The index already stores both depot and opening time. They supply the filter, ordering and all requested output. This is called a covering index for this query.

</details>

### 2. Try an all-depot timeline · 7 minutes

1. In a scratch copy insert `print(before, after)` immediately after `after, indexed = capture()`. Run the original script and note where it searches or sorts.
2. In the same copy, just before `db.close()`, add `query = "SELECT opened FROM tickets WHERE opened>=? ORDER BY opened DESC LIMIT 5"` and then `args = (49000,)` on its own line.
3. Add `print(capture())` after those two lines. Run again and compare the all-depot plan with the first two. Write down which timestamps you expect when you drop the depot filter.

<details>
<summary>Check your work</summary>

The all-depot result starts at 49999 and ends at 49995. Each depot has its own time order. A global timeline can require a separate sort. Inspect the local plan for a temporary sorting structure. Plan wording varies across SQLite versions. On SQLite, `USE TEMP B-TREE FOR ORDER BY` indicates an extra sorting step. Keep the comma in `(49000,)` so Python passes one parameter as a tuple.

</details>

## Quiz

1. For a single-depot timeline, why put the depot first in the index?
   - A. It places matching depot records together in time order
   - B. It guarantees each depot has the same ticket count
   - C. It avoids all future maintenance work

2. An index contains open tickets only. Which query can get every matching row from that index alone if it also contains depot and opening time?
   - A. Opening times for open tickets at depot 7
   - B. Opening times for all tickets at depot 7
   - C. Opening times for paused or open tickets yesterday

3. The dashboard must also return a ticket description. What should you revisit?
   - A. Whether SQL can still order by opening time
   - B. Whether the depot number should become a string
   - C. Whether extra table lookups are worth the cost of a larger index

<details>
<summary>Answers and explanations</summary>

1. **A** — The database can seek the selected depot’s part of the index and read the newest times there.
2. **A** — Only the first filter guarantees each matching row is indexed. The other searches may need entries absent from an open-only index.
3. **C** — The existing keys omit descriptions. Fetching the extra field can add reads, while storing more index data can add maintenance cost.

</details>

## Interview

Take three minutes. Award one point each for explaining the column order, comparing results on identical data and proposing a benchmark covering both read latency and insert cost.

## Handoff

“The local plan switched to indexed search. The database owner should measure real traffic and disk growth before approving rollout.”

## Sources

- [PostgreSQL’s partial index guide](https://github.com/postgres/postgres/blob/master/doc/src/sgml/indices.sgml#L842-L926) shows why a query must guarantee the index condition before that index can supply every result.
- [SQLite query plan tests](https://github.com/sqlite/sqlite/blob/master/test/eqp.test) show scan, search and covering-index output.
- [PostgreSQL index guidance](https://github.com/postgres/postgres/blob/master/doc/src/sgml/indices.sgml) explains leading equality keys, range searches and maintenance overhead for B-tree indexes.

---

[← Windows, time series and cohorts](../DAT-04/README.md) · [Data and SQL](../../topics/DAT.md) · [Data quality and schema evolution →](../DAT-06/README.md)
