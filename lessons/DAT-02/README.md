# DAT-02 · SQL joins, aggregation and nulls

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 2 of 9

**25 minutes** · Beginner · Builds on [DAT-01](../DAT-01/README.md)

**Goal.** Count open tickets and assignments separately while keeping customers with zero open tickets in the report.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

You know how a ticket relates to its assignments. Use Python 3.10+ with built-in SQLite to run SQL offline.

## Key idea

A café has one order with three drinks and another with one drink. The drinks list has four rows, but the till should still report two orders. Count the drinks for each order first. Now each order has a single row containing its drink count.

**Aggregation** turns several rows into a summary such as a count or total. Always decide whether your question is about orders, drinks or customers before counting.

SQL is a language for asking questions of tables. Read a query by identifying the starting rows in `FROM`, the matching rule in `JOIN ... ON` and any remaining filter in `WHERE`. Then ask what makes a group in `GROUP BY`. The expressions in `SELECT` describe the columns you want back.

For the café, grouping by order number produces two groups of sizes three and one. Grouping by drink name would instead answer how many of each drink were sold, even if the starting rows were identical.

## Scenario

A shift lead asks for open tickets and total handoffs per account, including customers who have no tickets. After one transfer the old report says two tickets are open. Did anyone create a new one?

### How it works

```mermaid
flowchart LR
    Events --> Rollup[Count events per ticket]
    Rollup --> Join
    Tickets --> Join
    Accounts --> Join
    Join --> Totals[One row per account]
```

A **join** pairs rows with matching keys. Joining one ticket to two assignments produces two rows. First group the assignments using `GROUP BY account, number` so each ticket with activity has one summary row. A **left join** preserves every row on the left, here every account. SQL `NULL` marks a missing value on the right. Count a ticket column, since `COUNT(*)` also counts an unmatched account row.

## Worked example

Account A has one open ticket, 42. B’s ticket 42 is closed. C has no tickets. The shift lead wants one output row per account, with the open count and total assignments on open tickets. This report counts the initial assignment as a handoff.

| Account | Before the transfer | After a second assignment on A’s ticket |
| --- | --- | --- |
| A | 1 open, 1 handoff | 1 open, 2 handoffs |
| B | 0 open, 0 handoffs | 0 open, 0 handoffs |
| C | 0 open, 0 handoffs | 0 open, 0 handoffs |

Summarizing assignments first keeps A’s ticket count at one. Starting the report from accounts keeps B and C visible. In the SQL, `a`, `t` and `e` stand for accounts, tickets and event summaries.

Trace account C before aggregation. The left join keeps C and fills the unmatched ticket fields with `NULL`. This leaves one output row at this step.

| Expression | Value for C | Reason |
| --- | --- | --- |
| `COUNT(*)` | 1 | The preserved row counts. |
| `COUNT(t.number)` | 0 | No ticket number is present. |
| `SUM(e.n)` | `NULL` | There are no known counts to add. |

Translate a missing count to zero only when you know what an absent entry means. Here the complete assignment list lets us conclude that a ticket without entries has had zero assignments.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-02`.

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

</details>

`COALESCE` replaces an absent sum with zero. The open filter belongs inside the join so customers with only closed tickets survive.

## Field case

### A refund report triples a charge

An open ticket has two labor entries worth $10 each and three assignment events. Finance needs total labor cost and assignment count. Joining both lists directly to the ticket gives every labor entry a match with every event.

Try this standalone query in SQLite. The two small tables after `WITH` exist only while the statement runs. The letter aliases name them inside the calculation.

```sql
WITH labor(ticket, dollars) AS (VALUES (42,10), (42,10)),
     events(ticket, step) AS (VALUES (42,1), (42,2), (42,3))
SELECT COUNT(*), SUM(l.dollars), SUM(DISTINCT l.dollars)
FROM labor AS l JOIN events AS e ON l.ticket = e.ticket
```

Expect `6, 60, 10`. The join produces two times three rows. Summing those rows counts each charge three times. Asking for distinct amounts throws away one legitimate charge because both cost $10.

Instead, group labor by ticket to get $20 and events by ticket to get 3. Join the two summaries to the ticket list. Include account in every key when different customers can reuse a ticket number. Check each summary independently against the source before trusting the combined result.

**Changed input.** A second ticket has one $8 entry and no assignments. What should appear on the combined report?

<details>
<summary>Preserve the unassigned ticket</summary>

Start from tickets and left join both summaries. The second row has $8 and zero assignments after replacing the absent event count with zero. The grand totals are $28 and three assignments. An inner join to events would hide $8.

</details>

## Practice

### 1. Quick check

Account B has a closed ticket. C has never opened one. Why do these two accounts show the same result?

<details>
<summary>Check your answer</summary>

This report measures open work. Both accounts have zero open tickets and zero assignments on open tickets. A report on total historical volume would distinguish them.

</details>

### 2. Keep the empty accounts · 6 minutes

1. In `demo.py` insert `db.execute("INSERT INTO tickets VALUES ('A', 43, 'open')")` between the last assertion and `print(report())`. Predict A’s row, then add a new assertion for it.
2. Run the script once. Then delete `AND t.state = 'open'` from the first join and insert `WHERE t.state = 'open'` just before `GROUP BY a.name`.
3. Print `report()` before the first assertion to see the changed rows. Identify why the original assertion fails, restore the filter to the join and rerun.

<details>
<summary>Check your work</summary>

A becomes `('A', 2, 2)`. The new ticket adds no handoffs. Moving the filter drops B and C. Restore it to `ON`. The extra assertion can read `assert report()[0] == ("A", 2, 2)`. Restoring the filter allows the original tests and the new one to pass together.

</details>

## Quiz

1. A ticket has two $10 charges and four assignments. Both lists are joined directly by ticket. What does summing the joined charge column return?
   - A. $20
   - B. $40
   - C. $80

2. Which expression returns zero when a left join preserves an account with no matching ticket?
   - A. `COUNT(t.number)`
   - B. `COUNT(*)`
   - C. `COUNT(a.name)`

3. Why can a filter on ticket state in `WHERE` remove empty accounts?
   - A. It runs on joined rows and the missing ticket cannot satisfy the condition
   - B. It automatically groups customers by ticket state
   - C. It turns closed tickets into open ones

<details>
<summary>Answers and explanations</summary>

1. **C** — Each of the two charges appears four times, creating eight $10 rows. Sum by ticket before joining to other lists.
2. **A** — The unmatched account row has a null ticket number. Counting that column skips the missing value.
3. **A** — A filter in the join limits matches while preserving the account. A later filter can remove the entire row.

</details>

## Interview

Take three minutes. Score one each for naming the unit of a row before and after grouping, explaining the zero rows and proving an extra transfer cannot inflate ticket count.

## Handoff

“Only assignments increased. The shift lead should confirm whether first assignment belongs in the transfer metric.”

## Sources

- [PostgreSQL join guide](https://github.com/postgres/postgres/blob/master/doc/src/sgml/queries.sgml#L468-L533) explains the difference between filtering before and after an outer join.
- [PostgreSQL 16 aggregate definitions](https://github.com/postgres/postgres/blob/REL_16_STABLE/doc/src/sgml/func.sgml) distinguish counting rows from counting non-null expressions.

---

[← Relational models and business objects](../DAT-01/README.md) · [Data and SQL](../../topics/DAT.md) · [Transactions, constraints and isolation →](../DAT-03/README.md)
