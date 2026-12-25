# DAT-02 · SQL joins, aggregation and nulls

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 25 minutes · Prerequisites DAT-01**. You know how a ticket relates to its assignments. Use Python 3.10+ with built-in SQLite to run SQL offline.

## Scenario

A shift lead asks for open tickets and total handoffs per account, including customers who have no tickets. After one transfer the old report says two tickets are open. Did anyone create a new one?

## How it works

```mermaid
flowchart LR
    Events --> Rollup[Count events per ticket]
    Rollup --> Join
    Tickets --> Join
    Accounts --> Join
    Join --> Totals[One row per account]
```

A **join** pairs rows with matching keys. Joining one ticket to two assignments produces two rows. Aggregate assignments first to restore one row per ticket. A left join preserves every account and fills missing matches with SQL `NULL`. Count a ticket column, since `COUNT(*)` also counts an unmatched account row.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Predict which number changes after a second assignment. This customer counts all assignments, including the initial one, in the handoff column.

Run the example from the guide root with `python3 tools/example.py DAT-02`.

<!-- run-example -->
```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE accounts(name TEXT);
CREATE TABLE tickets(account TEXT, number INTEGER, state TEXT);
CREATE TABLE events(account TEXT, number INTEGER);
INSERT INTO accounts VALUES ('A'), ('B'), ('C');
INSERT INTO tickets VALUES ('A', 42, 'open'), ('B', 42, 'closed');
INSERT INTO events VALUES ('A', 42);
""")

def report():
    return db.execute("""
        WITH per_ticket AS (
            SELECT account, number, COUNT(*) AS n
            FROM events GROUP BY account, number
        )
        SELECT a.name, COUNT(t.number), COALESCE(SUM(e.n), 0)
        FROM accounts a
        LEFT JOIN tickets t ON t.account = a.name AND t.state = 'open'
        LEFT JOIN per_ticket e ON e.account = t.account AND e.number = t.number
        GROUP BY a.name ORDER BY a.name
    """).fetchall()

assert report() == [("A", 1, 1), ("B", 0, 0), ("C", 0, 0)]
db.execute("INSERT INTO events VALUES ('A', 42)")
assert report() == [("A", 1, 2), ("B", 0, 0), ("C", 0, 0)]
print(report())
db.close()
```

```text
[('A', 1, 2), ('B', 0, 0), ('C', 0, 0)]
```

`COALESCE` replaces an absent sum with zero. The open filter belongs inside the join so customers with only closed tickets survive.

## Practice

In five minutes insert `('A', 43, 'open')` into tickets before printing. Predict the new row. Adjust the assertions to test the changed result. Then move the open filter to `WHERE` just before grouping and inspect what disappears.

<details>
<summary>Check your work</summary>

A becomes `('A', 2, 2)`. The new ticket adds no handoffs. Moving the filter drops B and C. Restore it to `ON`.

</details>

## Interview

Take three minutes. Score one each for naming the unit of a row before and after grouping, explaining the zero rows and proving an extra transfer cannot inflate ticket count.

## Handoff

“Only assignments increased. The shift lead should confirm whether first assignment belongs in the transfer metric.”

## Sources

- [PostgreSQL join guide](https://github.com/postgres/postgres/blob/master/doc/src/sgml/queries.sgml) explains the difference between filtering before and after an outer join.
- [PostgreSQL 16 aggregate definitions](https://github.com/postgres/postgres/blob/REL_16_STABLE/doc/src/sgml/func.sgml) distinguish counting rows from counting non-null expressions.
