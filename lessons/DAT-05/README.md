# DAT-05 · Indexes and query plans

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Prerequisites DAT-02**. Use Python 3.10+ with SQLite 3.24+. You should know how SQL filters and orders rows. The sample runs in memory.

## Scenario

A dispatcher opens the latest five tickets for one depot. The screen stalls as other depots add millions of records. Before buying more capacity, investigate which rows the database must visit.

## How it works

```mermaid
flowchart LR
    Read[Depot and time filter] --> Scan[Inspect table then sort]
    Read --> Index[Seek depot in ordered index]
    Index --> Five[Read five timestamps]
    Scan --> Five
```

An **index** stores search keys in an order that helps a query find matching records. Here the first key groups one depot's entries together. The second keeps recent times first within that group. The query only requests timestamps, so the index can supply the result directly.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. This synthetic table has 50,000 rows spread across 100 depots. Guess how many entries remain relevant when the depot and lower time bound are both applied.

Run the example from the guide root with `python3 tools/example.py DAT-05`.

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

Ten rows match both conditions. The index lets SQLite stop after five. The plan identifies the strategy. Measure elapsed time separately. Each future insert also maintains an index entry.

## Practice

In seven minutes print `before` and `after`. Remove the depot condition and its argument. Rerun only the plan capture and compare the ordering cost.

<details>
<summary>Check your work</summary>

Each depot has its own time order. A global timeline can require a separate sort. Inspect the local plan for a temporary sorting structure. Plan wording varies across SQLite versions.

</details>

## Interview

Take three minutes. Award one point each for explaining the column order, comparing results on identical data and proposing a benchmark covering both read latency and insert cost.

## Handoff

“The local plan switched to indexed search. The database owner should measure real traffic and disk growth before approving rollout.”

## Sources

- [SQLite query plan tests](https://github.com/sqlite/sqlite/blob/master/test/eqp.test) show scan, search and covering-index output.
- [PostgreSQL index guidance](https://github.com/postgres/postgres/blob/master/doc/src/sgml/indices.sgml) explains leading equality keys, range searches and maintenance overhead for B-tree indexes.
