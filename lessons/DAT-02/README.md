# DAT-02 · SQL joins, aggregation and nulls

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 2 of 9

**50 minutes** · Basic · Builds on [DAT-01](../DAT-01/README.md)

**Goal.** Count open tickets and assignments separately while keeping customers with zero open tickets in the report.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is your first meeting with SQL. Every query is shown with its input tables and exact result rows, so you can follow on paper. To run them, use Python 3.10 or later, which includes SQLite.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a table, a row, a column and a primary key are. [DAT-01](../DAT-01/README.md) teaches all four.
- Explain why a ticket is identified by its account and its number together, and why one ticket can have several assignment rows. See steps 2 and 4 under [How it works](../DAT-01/README.md#how-it-works) in DAT-01.
- Add and count small whole numbers in your head.
- Optional. Run a Python file from a terminal. The part called Run it on your computer in the [worked example of DAT-01](../DAT-01/README.md#worked-example) shows how.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **SQL.** The language you use to ask a database questions and to change its rows. New in this lesson.
- **Query.** One question written in SQL. Its answer is a small table of result rows. New in this lesson.
- **Aggregation.** Turning several rows into one summary value, such as a count or a total. New in this lesson.
- **Join.** A step in a query that pairs rows from two tables when their key columns match. New in this lesson.
- **Left join.** A join that keeps every row of the first table, even when nothing in the second table matches it. New in this lesson.
- **NULL.** The marker a database shows where a value is missing. It is different from zero and from empty text. New in this lesson.
- **Fan-out.** What happens when a join makes one row appear several times because it matched several rows on the other side. New in this lesson.
- **Primary key.** The column, or group of columns, whose value picks out exactly one row. Taught in [DAT-01](../DAT-01/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. In DAT-01, Cedar opened request 8. Nina accepted it and Kai took over. How many rows does the Tickets table hold for Cedar 8, and how many does Assignments hold?</summary>

One ticket row and two assignment rows. A handoff adds a row to Assignments and leaves Tickets alone. If you said two tickets, reread the [worked example in DAT-01](../DAT-01/README.md#worked-example). The whole of this lesson depends on that difference.

</details>

<details>
<summary>2. Alder and Birch each have a ticket 42. Which columns must match before you can say that an assignment row belongs to a ticket row?</summary>

Both the account and the ticket number. The number alone would attach Birch’s handoffs to Alder’s ticket. If that was not obvious, reread step 2 under [How it works](../DAT-01/README.md#how-it-works) in DAT-01.

</details>

**Pick your path.** New to SQL: read in order. Can already write a `LEFT JOIN` and a `GROUP BY`: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A café has one order with three drinks and another with one drink. The drinks list has four rows, but the till should still report two orders. Count the drinks for each order first. Now each order has a single row containing its drink count.

**Aggregation** turns several rows into a summary such as a count or total. Always decide whether your question is about orders, drinks or customers before counting.

Here is the drinks list. One row means one drink.

| Order | Drink |
| --- | --- |
| 1 | latte |
| 1 | tea |
| 1 | latte |
| 2 | tea |

You can sort these four rows into piles in more than one way. Each pile is called a **group**, and you count inside each group.

| Group the rows by | Groups you get | The question it answers |
| --- | --- | --- |
| Order | Order 1 has 3 rows. Order 2 has 1 row | How many drinks are in each order? |
| Drink | Latte has 2 rows. Tea has 2 rows | How many of each drink were sold? |

The four rows are the same in both cases. Only the question changed.

**SQL** is a language for asking questions of tables. One question is called a **query**. A query is built from a few clauses, and each clause has one job.

| Clause | Its job | Ask yourself |
| --- | --- | --- |
| `FROM` | Names the table whose rows you start with | What does one starting row mean? |
| `JOIN ... ON` | Adds columns from another table where a rule matches | Can one row match several rows on the other side? |
| `WHERE` | Keeps only the rows that pass a test | Which rows should be left out? |
| `GROUP BY` | Sorts the remaining rows into groups | What does one output row mean? |
| `SELECT` | Lists the columns you want back | Is each one a group column or a summary? |
| `ORDER BY` | Sorts the output | What order will a reader expect? |

`SELECT` is written first, but it is easier to read a query in the order of this table: the starting rows, the matching rule, the filter, the groups, then the columns you want back and their order. Every query in this lesson can be read that way.

A customer cares because both common mistakes look like real numbers. A report that counts a ticket twice sends a manager to hire staff the team does not need. A report that leaves out customers with no tickets hides the ones who have stopped calling, and those may be the ones about to leave.

## Scenario

A shift lead at the support desk from DAT-01 asks for a report with one line for each account. It should show how many tickets are open and how many handoffs those open tickets have had. Customers who have no tickets must still appear, with zeros.

The lead also has a complaint about the report in use today. “After one transfer the old report says two tickets are open. Did anyone create a new one?” Nobody did. Your job is to explain where the 2 came from, and to write a report that a transfer cannot inflate.

The desk has three tables. They are shown here as they stand after the transfer.

`accounts`. One row means one customer.

| name |
| --- |
| A |
| B |
| C |

`tickets`. One row means one support request.

| account | number | state |
| --- | --- | --- |
| A | 42 | open |
| B | 42 | closed |

`events`. One row means one assignment of a ticket to an owner. This is the Assignments table from DAT-01 without the owner’s name.

| account | number | step |
| --- | --- | --- |
| A | 42 | 1 |
| A | 42 | 2 |

Account A has one open ticket that has been assigned twice. Account B has one closed ticket. Account C has never opened a ticket. This report counts the first assignment as a handoff, so A’s ticket has two.

```mermaid
erDiagram
    ACCOUNT ||--o{ TICKET : has
    ACCOUNT {
        text name
    }
    TICKET ||--o{ EVENT : records
    TICKET {
        text account
        int number
        text state
    }
    EVENT {
        text account
        int number
        int step
    }
```

The diagram shows the three tables as boxes with their columns. One account has zero or more tickets. One ticket has zero or more events. Those two “or more” links are where a count can go wrong.

You succeed when the report has exactly three rows, A shows 1 open ticket and 2 handoffs, B and C show zeros, and one more transfer changes only the handoff number.

### How it works

You will build the report in seven small steps. Each step shows a query and the rows it returns from the three tables above.

#### Step 1. Ask one table a question

```sql
SELECT number, state
FROM tickets
WHERE account = 'A';
```

| number | state |
| --- | --- |
| 42 | open |

`FROM tickets` starts with the two ticket rows. `WHERE account = 'A'` keeps the rows whose account is A, which leaves one. `SELECT number, state` returns two of its columns. Text values go inside single quotes. Capital letters make the clauses easy to spot. SQL accepts `select` just as well.

#### Step 2. Count rows, then count them in groups

`COUNT(*)` counts rows.

```sql
SELECT COUNT(*) FROM events;
```

| COUNT(*) |
| --- |
| 2 |

Add `GROUP BY` and the count is made once for each group.

```sql
SELECT account, number, COUNT(*) AS n
FROM events
GROUP BY account, number;
```

| account | number | n |
| --- | --- | --- |
| A | 42 | 2 |

Both event rows have the same account and number, so they form one group. The output has one row for that group, and `n` is its size. `AS n` gives the count column a short name.

In `events`, one row means one handoff. In this result, one row means one ticket that has had handoffs. Every `GROUP BY` changes what a row means, so say the new meaning to yourself each time.

#### Step 3. Join two tables and watch a row repeat

A **join** pairs rows with matching keys. The rule after `ON` says what “matching” means. A ticket is identified by account and number together, so the rule must compare both.

```sql
SELECT t.account, t.number, t.state, e.step
FROM tickets AS t
JOIN events AS e
  ON e.account = t.account AND e.number = t.number;
```

| account | number | state | step |
| --- | --- | --- | --- |
| A | 42 | open | 1 |
| A | 42 | open | 2 |

The letters `t` and `e` are short names for the two tables. `t.state` means the state column of tickets.

Two things happened.

- **Ticket A 42 appears twice.** Joining one ticket to two assignments produces two rows. This is **fan-out**. In the result, one row means one handoff. It no longer means one ticket.
- **Ticket B 42 is gone.** It has no events, so it matched nothing. A plain `JOIN` keeps only rows that found a partner.

That explains the lead’s complaint. The old report was this query.

```sql
SELECT t.account, COUNT(*) AS open_tickets
FROM tickets AS t
JOIN events AS e
  ON e.account = t.account AND e.number = t.number
WHERE t.state = 'open'
GROUP BY t.account;
```

| account | open_tickets |
| --- | --- |
| A | 2 |

It counted the joined rows and called the answer “open tickets”. The joined rows are handoffs. Before the transfer A had one handoff, so the report said 1 and looked right. After the transfer it said 2. Accounts B and C are missing as well.

#### Step 4. Keep rows that have no partner

A **left join** preserves every row on the left, which is the table named first. When nothing on the right matches, the row is still returned, and the right-hand columns are filled with `NULL`.

```sql
SELECT a.name, t.number, t.state
FROM accounts AS a
LEFT JOIN tickets AS t ON t.account = a.name;
```

| name | number | state |
| --- | --- | --- |
| A | 42 | open |
| B | 42 | closed |
| C | NULL | NULL |

Account C has no ticket, and it is still in the result. That row is the reason to start the report from `accounts`.

#### Step 5. Understand NULL before you count

Think of a paper form with a box for a phone number. One person left the box empty. The empty box does not say the number is zero. It does not say the person has no phone. It says nothing was written. Now take two forms with empty phone boxes and ask whether the two people share a number. You cannot say yes, and you cannot say no.

SQL `NULL` marks a missing value in the same way, and SQL answers questions about it in the same careful way.

| Expression | Result | Why |
| --- | --- | --- |
| `1 = 1` | true | Both values are known and equal |
| `1 = 2` | false | Both values are known and different |
| `1 = NULL` | NULL | The missing value might be 1 or might not. The answer is unknown |
| `NULL = NULL` | NULL | Two empty boxes. Nobody can say they hold the same thing |
| `NULL IS NULL` | true | `IS NULL` asks whether the box is empty, and that has a definite answer |
| `NULL + 1` | NULL | Arithmetic on a missing value gives a missing value |
| `COALESCE(NULL, 0)` | 0 | `COALESCE` returns the first of its values that is not `NULL` |

Three rules follow, and you need all three for the report.

**Rule 1. `WHERE` keeps a row only when its test is true.** A test that comes out `NULL` is not true, so the row is dropped. That is why `= NULL` never finds anything.

```sql
SELECT a.name
FROM accounts AS a
LEFT JOIN tickets AS t ON t.account = a.name
WHERE t.number = NULL;
```

This returns no rows at all. Change the last line to `WHERE t.number IS NULL` and it returns one row, C. That second form is the standard way to list accounts with no tickets.

**Rule 2. `COUNT(*)` counts rows. `COUNT(column)` counts the rows where that column is not `NULL`.**

```sql
SELECT a.name, COUNT(*) AS joined_rows, COUNT(t.number) AS tickets
FROM accounts AS a
LEFT JOIN tickets AS t ON t.account = a.name
GROUP BY a.name;
```

| name | joined_rows | tickets |
| --- | --- | --- |
| A | 1 | 1 |
| B | 1 | 1 |
| C | 1 | 0 |

C’s group holds one row, the one the left join kept. `COUNT(*)` counts it and says 1. `COUNT(t.number)` looks inside it, finds no ticket number and says 0. Count a ticket column, since `COUNT(*)` also counts an unmatched account row.

**Rule 3. `SUM` skips `NULL` values, and the sum of no values at all is `NULL`.** It is not 0. When you know that “nothing there” truly means zero, wrap the sum in `COALESCE(..., 0)`. The worked example shows this on account C.

> [!NOTE]
> Tools show `NULL` in different ways. Python prints it as `None`. Some tools show an empty cell, and others print the word NULL. It is the same marker each time.

#### Step 6. Put the open filter in the right place

The report counts open tickets only. You can write that condition in two places, and the two give different rows.

Put it in `ON`, as part of the matching rule.

```sql
SELECT a.name, t.number, t.state
FROM accounts AS a
LEFT JOIN tickets AS t
  ON t.account = a.name AND t.state = 'open';
```

| name | number | state |
| --- | --- | --- |
| A | 42 | open |
| B | NULL | NULL |
| C | NULL | NULL |

B’s closed ticket no longer counts as a match. B has no match now, so the left join keeps B with `NULL` in the ticket columns.

Put it in `WHERE`, after the join.

```sql
SELECT a.name, t.number, t.state
FROM accounts AS a
LEFT JOIN tickets AS t ON t.account = a.name
WHERE t.state = 'open';
```

| name | number | state |
| --- | --- | --- |
| A | 42 | open |

`WHERE` runs on the joined rows from step 4. B’s row has the state `closed`, so its test is false. C’s row has the state `NULL`, so its test is `NULL`. Neither is true, and both rows are dropped.

> [!WARNING]
> A condition on the right-hand table of a `LEFT JOIN` belongs in `ON`. In `WHERE` it removes the very rows the left join was written to keep, and nothing warns you.

#### Step 7. Summarize first, then join

Now put the pieces in a safe order. Fan-out happened because tickets were joined to raw event rows. So summarize the events first. Group them with `GROUP BY account, number`, as in step 2, so each ticket with activity has one summary row. Joining a ticket to one summary row cannot repeat the ticket.

```mermaid
flowchart LR
    Events --> Rollup[Count events per ticket]
    Rollup --> Join
    Tickets --> Join
    Accounts --> Join
    Join --> Totals[One row per account]
```

The diagram shows events rolled up into one count per ticket. That roll-up, the tickets and the accounts meet in the join, and the result is grouped into one row per account.

SQL lets you name the roll-up at the top of the query with `WITH`. The name works like a table for the rest of the statement and then disappears.

```sql
WITH per_ticket AS (
    SELECT account, number, COUNT(*) AS n
    FROM events GROUP BY account, number
)
SELECT a.name, COUNT(t.number), COALESCE(SUM(e.n), 0)
FROM accounts a
LEFT JOIN tickets t ON t.account = a.name AND t.state = 'open'
LEFT JOIN per_ticket e ON e.account = t.account AND e.number = t.number
GROUP BY a.name ORDER BY a.name;
```

Read it clause by clause. It starts from accounts, so every customer is present. It left joins open tickets, with the open filter in `ON`. It left joins the per-ticket summary on both key columns. It groups by account. It counts a ticket column and turns a missing sum into zero. The word `AS` before a short table name is optional, and this query leaves it out.

## Worked example

The shift lead wants one output row per account, with the open count and total assignments on open tickets. Before the transfer, `events` holds one row for A 42. After it, `events` holds two. Predict the three report rows before and after, then follow the query from step 7 through the tables as they stand after the transfer.

1. **The roll-up.** `per_ticket` groups the two event rows into one summary row, as in step 2: A, 42, with `n` = 2.
2. **Accounts left join open tickets.** This gives the first table of step 6. A matches its open ticket. B’s ticket is closed and C has none, so both are kept with `NULL`.
3. **Left join the roll-up.** A’s ticket matches the summary row and picks up `n` = 2. For B and C the ticket columns are `NULL`. The test `e.account = t.account` compares with a missing value, so it is never true, and nothing matches. The left join keeps both rows and fills `e.n` with `NULL`.

| a.name | t.number | t.state | e.n |
| --- | --- | --- | --- |
| A | 42 | open | 2 |
| B | NULL | NULL | NULL |
| C | NULL | NULL | NULL |

Three rows, one for each account. Nothing has fanned out.

4. **Group by account and summarize.** Each group holds one row here. Trace account C.

| Expression | Value for C | Reason |
| --- | --- | --- |
| `COUNT(*)` | 1 | The preserved row counts. |
| `COUNT(t.number)` | 0 | No ticket number is present. |
| `SUM(e.n)` | `NULL` | There are no known counts to add. |

For A, `COUNT(t.number)` is 1 and `SUM(e.n)` is 2. B behaves exactly like C.

5. **Turn the missing sums into zeros.** `COALESCE(SUM(e.n), 0)` leaves A’s 2 alone and gives 0 for B and C.

| Account | Before the transfer | After a second assignment on A’s ticket |
| --- | --- | --- |
| A | 1 open, 1 handoff | 1 open, 2 handoffs |
| B | 0 open, 0 handoffs | 0 open, 0 handoffs |
| C | 0 open, 0 handoffs | 0 open, 0 handoffs |

Summarizing assignments first keeps A’s ticket count at one. Starting the report from accounts keeps B and C visible.

Translate a missing count to zero only when you know what an absent entry means. Here the complete assignment list lets us conclude that a ticket without entries has had zero assignments. If the events came from a feed that sometimes arrives late, a missing count would mean “not known yet”, and printing 0 would mislead the lead.

The program below builds the three tables with one event, checks both reports, adds the transfer and checks again. It prints two lines. The first is the old report after the transfer, with its wrong 2. The second is the new report.

These pieces of Python carry the SQL.

- `sqlite3.connect(":memory:")` opens an empty database that lasts until the program ends.
- `db.executescript("...")` runs several SQL statements in a row. `db.execute("...")` runs one.
- `.fetchall()` returns every result row as a Python list. Each row is a group of values in brackets, such as `('A', 1, 2)`.
- `def report():` gives the query a name, so the program can run it before and after the transfer.
- `assert` compares a result with the rows you expect and stops the program if they differ.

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
CREATE TABLE events(account TEXT, number INTEGER, step INTEGER);
INSERT INTO accounts VALUES ('A'), ('B'), ('C');
INSERT INTO tickets VALUES ('A', 42, 'open'), ('B', 42, 'closed');
INSERT INTO events VALUES ('A', 42, 1);
""")

def old_report():
    # The report the team had: join every event to its ticket, count the rows.
    return db.execute("""
        SELECT t.account, COUNT(*)
        FROM tickets t
        JOIN events e ON e.account = t.account AND e.number = t.number
        WHERE t.state = 'open'
        GROUP BY t.account ORDER BY t.account
    """).fetchall()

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

assert old_report() == [("A", 1)]
assert report() == [("A", 1, 1), ("B", 0, 0), ("C", 0, 0)]
db.execute("INSERT INTO events VALUES ('A', 42, 2)")  # the transfer
print("old report:", old_report())
assert report() == [("A", 1, 2), ("B", 0, 0), ("C", 0, 0)]
print(report())
db.close()
```

```text
old report: [('A', 2)]
[('A', 1, 2), ('B', 0, 0), ('C', 0, 0)]
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Counting rows after joining tickets to their events | One ticket is counted once per handoff, so a transfer looks like a new ticket | Summarize the events per ticket first, then join the summary |
| Using `COUNT(*)` after a `LEFT JOIN` | An account with no tickets shows 1, because the kept row is counted | Count a column from the right-hand table, such as `COUNT(t.number)` |
| Writing `= NULL` | The test is never true, so the query returns nothing and raises no error | Write `IS NULL` or `IS NOT NULL` |
| Filtering the right-hand table in `WHERE` | Accounts with no open ticket vanish from the report | Move the condition into the join’s `ON` |
| Joining on the ticket number alone | Birch’s events attach to Alder’s ticket 42 | Compare every column of the key in `ON` |

## Field case

### A refund report triples a charge

An open ticket has two labor entries worth $10 each and three assignment events. Finance needs total labor cost and assignment count. Joining both lists directly to the ticket gives every labor entry a match with every event.

Try this standalone query in SQLite. `VALUES` lists rows by hand, so `labor(ticket, dollars) AS (VALUES (42,10), (42,10))` makes a small table called `labor` with two columns and two rows. Both tables exist only while the statement runs.

```sql
WITH labor(ticket, dollars) AS (VALUES (42,10), (42,10)),
     events(ticket, step) AS (VALUES (42,1), (42,2), (42,3))
SELECT COUNT(*), SUM(l.dollars), SUM(DISTINCT l.dollars)
FROM labor AS l JOIN events AS e ON l.ticket = e.ticket
```

Expect `6, 60, 10`. The join produces two times three rows. Summing those rows counts each charge three times. `DISTINCT` counts equal values once, so `SUM(DISTINCT l.dollars)` throws away one legitimate charge because both cost $10.

Instead, group labor by ticket to get $20 and events by ticket to get 3. Join the two summaries to the ticket list. Include account in every key when different customers can reuse a ticket number. Check each summary independently against the source before trusting the combined result.

**Changed input.** A second ticket has one $8 entry and no assignments. What should appear on the combined report?

<details>
<summary>Preserve the unassigned ticket</summary>

Start from tickets and left join both summaries. The second row has $8 and zero assignments after replacing the absent event count with zero. The grand totals are $28 and three assignments. An inner join to events would hide $8.

</details>

## Practice

### 1. Basic · Explain two zeros

Account B has a closed ticket. C has never opened one. Why do these two accounts show the same result?

<details>
<summary>Check your answer</summary>

This report measures open work. Both accounts have zero open tickets and zero assignments on open tickets. A report on total historical volume would distinguish them.

</details>

### 2. Intermediate · Keep the empty accounts

Allow 6 minutes. Work in the `demo.py` you saved from the worked example.

1. In `demo.py` insert `db.execute("INSERT INTO tickets VALUES ('A', 43, 'open')")` between the last assertion and `print(report())`. Predict A’s row, then add a new assertion for it.
2. Run the script once. Then delete `AND t.state = 'open'` from the first join in `report()` and insert `WHERE t.state = 'open'` just before `GROUP BY a.name`.
3. Print `report()` just above the first `assert report()` line to see the changed rows. Identify why that assertion fails, restore the filter to the join and rerun.

<details>
<summary>Check your work</summary>

A becomes `('A', 2, 2)`. The new ticket adds no handoffs. Moving the filter drops B and C. Restore it to `ON`. The extra assertion can read `assert report()[0] == ("A", 2, 2)`. Restoring the filter allows the original tests and the new one to pass together.

</details>

### 3. Advanced · Repair a three-list report and prove its totals

Allow 45 to 60 minutes. Use Python and its built-in SQLite.

The support desk now records labor. One row in `labor` means one piece of work on a ticket, with its price in whole dollars. A price can be missing, because some work is logged before finance prices it. Tickets are identified by account and number, as in DAT-01, and two accounts both have a ticket 42.

A colleague wrote the query called `NAIVE` and it returns the same strange numbers for two different customers. Finance has added a production rule: every total on the report must be provable from the source tables, and unpriced work must be shown as a count. It must never be folded into the dollars as a silent zero.

Copy this into a new file.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE accounts(name TEXT PRIMARY KEY);
CREATE TABLE tickets(account TEXT, number INTEGER, state TEXT,
                     PRIMARY KEY (account, number));
CREATE TABLE events(account TEXT, number INTEGER, step INTEGER,
                    PRIMARY KEY (account, number, step));
CREATE TABLE labor(account TEXT, number INTEGER, dollars INTEGER);
INSERT INTO accounts VALUES ('Alder'), ('Birch'), ('Cedar'), ('Dune');
INSERT INTO tickets VALUES
  ('Alder', 42, 'open'), ('Alder', 43, 'open'), ('Alder', 44, 'closed'),
  ('Birch', 42, 'open'), ('Cedar', 7, 'closed');
INSERT INTO events VALUES
  ('Alder', 42, 1), ('Alder', 42, 2), ('Alder', 42, 3),
  ('Alder', 44, 1), ('Birch', 42, 1), ('Birch', 42, 2), ('Cedar', 7, 1);
INSERT INTO labor VALUES
  ('Alder', 42, 30), ('Alder', 42, 30), ('Alder', 43, NULL),
  ('Alder', 44, 50), ('Birch', 42, 20), ('Birch', 42, 15);
""")

NAIVE = """
SELECT t.account, COUNT(*), COUNT(e.step), SUM(l.dollars)
FROM tickets t
JOIN events e ON e.number = t.number
JOIN labor l ON l.number = t.number
WHERE t.state = 'open'
GROUP BY t.account ORDER BY t.account
"""
print("naive:", db.execute(NAIVE).fetchall())
```

Do these things.

1. Run it. The naive query prints 20 and 475 for both Alder and Birch. Explain where 20 and 475 come from, using the rows above. Name each of its mistakes.
2. Write a query that returns one row per account with five columns: the account, open tickets, handoffs on open tickets, priced labor dollars on open tickets, and the number of unpriced labor entries on open tickets. All four accounts must appear.
3. Write a `reconcile` function. For each of the four numeric columns it adds up the report and compares the total with a separate query that reads one source list, restricted to open tickets. It also checks that the report has as many rows as there are accounts. It stops with an error on any difference.
4. Add one more handoff to Alder 42 and a $25 labor entry to Alder 43. Run the report and the reconciliation again.

Hand in the program, its output and one sentence for finance on what the unpriced column means.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the starting code. The `f"..."` strings paste the text of `OPEN` into each check, so the rule for “open tickets only” is written once.

```python
REPORT = """
WITH handoffs AS (
    SELECT account, number, COUNT(*) AS n
    FROM events GROUP BY account, number
),
cost AS (
    SELECT account, number,
           SUM(dollars) AS priced,
           COUNT(*) - COUNT(dollars) AS unpriced
    FROM labor GROUP BY account, number
)
SELECT a.name,
       COUNT(t.number)              AS open_tickets,
       COALESCE(SUM(h.n), 0)        AS handoffs,
       COALESCE(SUM(c.priced), 0)   AS priced_dollars,
       COALESCE(SUM(c.unpriced), 0) AS unpriced_entries
FROM accounts a
LEFT JOIN tickets t ON t.account = a.name AND t.state = 'open'
LEFT JOIN handoffs h ON h.account = t.account AND h.number = t.number
LEFT JOIN cost c ON c.account = t.account AND c.number = t.number
GROUP BY a.name ORDER BY a.name
"""

OPEN = "JOIN tickets t ON t.account = x.account AND t.number = x.number AND t.state = 'open'"
CHECKS = {
    "accounts": "SELECT COUNT(*) FROM accounts",
    "open tickets": "SELECT COUNT(*) FROM tickets WHERE state = 'open'",
    "handoffs": f"SELECT COUNT(*) FROM events x {OPEN}",
    "priced dollars": f"SELECT COALESCE(SUM(x.dollars), 0) FROM labor x {OPEN}",
    "unpriced entries": f"SELECT COUNT(*) FROM labor x {OPEN} WHERE x.dollars IS NULL",
}


def reconcile(rows):
    totals = [len(rows)] + [sum(row[i] for row in rows) for i in range(1, 5)]
    for (label, sql), total in zip(CHECKS.items(), totals):
        source = db.execute(sql).fetchone()[0]
        print(f"  {label}: report {total}, source {source}")
        assert total == source, label


rows = db.execute(REPORT).fetchall()
for row in rows:
    print(row)
reconcile(rows)

db.execute("INSERT INTO events VALUES ('Alder', 42, 4)")
db.execute("INSERT INTO labor VALUES ('Alder', 43, 25)")
rows = db.execute(REPORT).fetchall()
print("after one more handoff and one priced entry:", rows[0])
reconcile(rows)
assert rows[0] == ("Alder", 2, 4, 85, 1)
db.close()
```

```text
naive: [('Alder', 20, 20, 475), ('Birch', 20, 20, 475)]
('Alder', 2, 3, 60, 1)
('Birch', 1, 2, 35, 0)
('Cedar', 0, 0, 0, 0)
('Dune', 0, 0, 0, 0)
  accounts: report 4, source 4
  open tickets: report 3, source 3
  handoffs: report 5, source 5
  priced dollars: report 95, source 95
  unpriced entries: report 1, source 1
after one more handoff and one priced entry: ('Alder', 2, 4, 85, 1)
  accounts: report 4, source 4
  open tickets: report 3, source 3
  handoffs: report 6, source 6
  priced dollars: report 120, source 120
  unpriced entries: report 1, source 1
```

A correct result has these features.

- **You can explain 20 and 475.** The naive query joins on the ticket number alone. Five event rows have the number 42, three from Alder and two from Birch. Four labor rows have the number 42, with prices 30, 30, 20 and 15. Each open ticket 42 is paired with every combination, which is 5 × 4 = 20 rows. Each of the four prices appears five times, so the sum is 5 × 95 = 475. It has three mistakes. The join ignores the account. Two lists are joined before either is summarized. And it starts from tickets with plain joins, so Alder 43, Cedar and Dune cannot appear.
- **Four rows, with real zeros.** Cedar has only a closed ticket and Dune has none. Both show zeros because the report starts from accounts and the open filter sits in `ON`.
- **Alder is 2, 3, 60, 1.** Ticket 42 has three handoffs and two $30 entries. Ticket 43 has no handoffs and one unpriced entry. The $50 on closed ticket 44 is left out.
- **Unpriced work is counted.** `COUNT(*) - COUNT(dollars)` is the number of rows whose price is `NULL`. For Alder 43 the priced sum is `NULL` and the unpriced count is 1, so finance sees $60 with one entry still to price. A `COALESCE` inside the labor roll-up would have hidden that.
- **Every total reconciles.** The checks read one source list each and join it only to its own ticket. An event or a labor entry belongs to exactly one ticket, so that join cannot repeat a row. The totals are 3 open tickets, 5 handoffs, $95 and 1 unpriced entry.
- **New rows move only their own columns.** After step 4, Alder shows 2, 4, 85, 1. The open ticket count stays at 2. The unpriced count stays at 1, because the old entry on ticket 43 still has no price.

A reviewer would ask two more things. What should happen to a labor row whose ticket does not exist? Nothing here would catch it, so add a foreign key or a check that counts such rows. And who decides that “no events” means zero handoffs? Write that assumption next to the query.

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

Say what stands behind that sentence. The old report counted handoffs and labeled them tickets. The new one counts each separately. The limit is that it was checked on three accounts and treats a ticket with no events as zero handoffs. The shift lead owns the definition of a handoff. You own the query and its check against the source tables.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Fan-out grows with the number of tables.** Real reports often join five or more, and any one-to-many link among them can repeat rows. These habits catch it.

- Write what one row means at the top of every query and every `WITH` block, such as “one row per open ticket”.
- Count the rows before and after each join. If a join to a summary changes the count, the summary was not one row per key.
- Reconcile every total against a separate query on its source list, as in the Advanced exercise.
- Keep a tiny set of test rows that includes an empty account, a repeated number and a `NULL`.

**Tools guard against it.** Looker, a reporting tool, has a feature called symmetric aggregates. Its [documentation](https://docs.cloud.google.com/looker/docs/best-practices/understanding-symmetric-aggregates) walks through three orders whose totals sum to 124.84. Joined to their six order items, the same sum comes out as 223.44. Looker avoids this by using the primary key the analyst declared to count each order’s total once. The data transformation tool dbt ships four built-in data tests: `unique`, `not_null`, `accepted_values` and `relationships`, as its [data tests page](https://docs.getdbt.com/docs/build/data-tests#generic-data-tests) lists. Teams put `unique` on the key of every table they build, so a query that fans out fails its test before anyone reads the report.

**There are more kinds of join.** You used two. Here is the full set.

| Join | Rows it keeps | Typical use |
| --- | --- | --- |
| `JOIN`, also written `INNER JOIN` | Only pairs that match | Facts that must have a partner |
| `LEFT JOIN` | Every left row, matched or not | Keeping zeros, and finding rows with no partner |
| `RIGHT JOIN` | Every right row, matched or not | Rare. Most teams swap the tables and write a left join |
| `FULL JOIN` | Every row from both sides | Comparing two lists that should agree |
| `CROSS JOIN` | Every left row paired with every right row | Building a grid, such as every account for every day |

SQLite added `RIGHT` and `FULL OUTER JOIN` in version 3.39.0, released on 25 June 2022. Print `sqlite3.sqlite_version` in Python to see which version you have.

**NULL has more traps than the ones above.**

- `NOT IN` returns no rows when the list contains a `NULL`. The PostgreSQL wiki’s [Don’t Do This](https://wiki.postgresql.org/wiki/Don%27t_Do_This#Don't_use_NOT_IN) page explains why and what to write instead.
- `AVG` skips `NULL` values. The average of 10, a missing value and 20 is 15. If the missing value should count as zero, the true average is 10.
- Sorting differs between databases. PostgreSQL puts `NULL` last in an ascending sort unless you write `NULLS FIRST`, as its [SELECT reference](https://www.postgresql.org/docs/current/sql-select.html) states. Say which you want when the order matters.
- Grouping treats all `NULL` values as one group, even though `NULL = NULL` is not true.

**Dialects differ.** Every database speaks its own version of SQL. SQLite is lenient. Its [quirks page](https://www.sqlite.org/quirks.html) notes that it accepts an output column that is neither grouped nor summarized, where most databases raise an error. A query that runs on your laptop’s SQLite can fail on the customer’s PostgreSQL, so test on the real engine before a demo.

**Where this lesson’s version breaks.** The report has no dates, and most real questions do. [DAT-04](../DAT-04/README.md) adds time. Three rows hide performance problems that millions of rows expose, which [DAT-05](../DAT-05/README.md) covers. Source lists contain duplicates and bad values, the subject of [DAT-06](../DAT-06/README.md). And when a language model writes the SQL, the same checks apply, as [RET-06](../RET-06/README.md) shows.

### A real case

In 2019, Wired reported [what happened to a driver whose license plate read NULL](https://www.wired.com/story/null-license-plate-landed-one-hacker-ticket-hell/). Security researcher Joseph Tartaro registered the vanity plate in California in late 2016. In 2018 he paid a $35 ticket. Soon afterward, dozens of citations arrived by post for cars he did not own, some from a city he said he had never visited. Some were dated before he had the plate.

According to the article, it appears that a database had now linked the plate NULL to his details, so that whenever an officer left the plate number off a citation, the fine went to him. At one point he faced $12,049 in fines. The motor vehicle department and the processing company voided most of them, which brought the amount to $6,262, and more kept arriving. After Wired asked the company about the fines, its online records showed $140. The company said it was unable to comment, so the exact mechanism is not public.

The lesson’s idea is plain to see. A missing plate number and a plate that spells N-U-L-L are different facts. The pattern of fines suggests that a blank was stored or compared as the word, so every citation with no plate matched one real person. With a true SQL `NULL` that match cannot happen: a `NULL` key equals nothing, so a row with a missing plate matches nobody.

Take three things from it. Store a missing value as `NULL`, never as a word or a special number such as “N/A” or 9999. Decide what a row with a missing key should join to, and the answer is nearly always nothing. Test your import with a real value that looks like a placeholder, because one day a customer will have one.

### Project task

Build a wholesale report for a bakery. It takes 60 to 90 minutes and needs only Python and the SQLite that ships with it. The scenario is fictional.

Saltmarsh Bakery sells bread to cafés. Each café numbers its own orders, so two cafés can both have an order 12. The owner wants one line per café each Monday.

1. **Build the basic version.** Create `customers`, `orders` and `order_lines` in SQLite. An order belongs to a customer and has a status of `active` or `canceled`. An order line belongs to an order and has an item and a quantity. Load four cafés, six orders and about twelve lines. Include one café with no orders and one whose only order is canceled. Write a query that returns each café with its number of active orders.
   *Acceptance check:* the result has four rows. The café with no orders and the café with only a canceled order both show 0. The column adds up to the result of `SELECT COUNT(*) FROM orders WHERE status = 'active'`.
2. **Extend it with a second list.** Add `deliveries`. An order can have none, one or several deliveries. Each has a number of crates, and the driver sometimes forgets to record it. Give at least one active order two lines and two deliveries, so that a careless join would repeat rows. Extend the report to show active orders, loaves ordered, deliveries made, crates recorded and deliveries with no crate count.
   *Acceptance check:* each numeric column matches a separate query that reads one source table. Adding a delivery to an active order changes only the delivery columns. A delivery with no crate count raises the last column by one and leaves the crate total alone.
3. **Harden it.** Put the report in a function and write a test file with `unittest`, Python’s built-in test tool. [test_tickets.py](../DAT-01/test_tickets.py) from DAT-01 is a short pattern to copy. Test that the row count equals the number of customers. Test each total against its source. Test that no customer appears twice. Add a café whose name is the four letters NULL and a row whose status is missing, decide how each should be counted, and test your decision.
   *Acceptance check:* `python3 -m unittest` passes. When you move the status filter from `ON` to `WHERE`, at least one test fails. When you join deliveries and order lines without summarizing them first, at least one test fails. The café named NULL appears as an ordinary customer.

This prepares you for [CAP-01](../CAP-01/README.md), where a decision has to be defended with row counts.

### Keep learning

- [SQLBolt](https://sqlbolt.com/). Short interactive lessons you do in the browser. Lessons 6 to 11 cover joins, outer joins, NULLs and aggregates. Suits a Basic reader who wants more practice.
- [PostgreSQL tutorial, 2.6 Joins Between Tables](https://www.postgresql.org/docs/current/tutorial-join.html) and [2.7 Aggregate Functions](https://www.postgresql.org/docs/current/tutorial-agg.html). The official introduction, with `HAVING`, which filters groups after they are counted. Suits a Basic reader.
- [Select Star SQL](https://selectstarsql.com/). A free interactive book built on one real dataset. Chapters 2 to 4 cover aggregation, grouping and joins. Suits a Basic or Intermediate reader.
- [PostgreSQL documentation, 7.2 Table Expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN). The precise rules for every join type, with a small example of a condition in `ON` against the same condition in `WHERE`. Suits an Intermediate reader.
- [NULL in Modern SQL](https://modern-sql.com/concept/null). A thorough account of comparisons, the unknown result and null-aware comparison. Suits an Intermediate reader.

## Sources

- [PostgreSQL join guide](https://github.com/postgres/postgres/blob/8a2dc9a38fa17f09e75fcb58b39420579ae7b2f9/doc/src/sgml/queries.sgml#L468-L533) explains the difference between filtering before and after an outer join.
- [PostgreSQL 16 aggregate definitions](https://github.com/postgres/postgres/blob/REL_16_STABLE/doc/src/sgml/func.sgml) distinguish counting rows from counting non-null expressions.
- [SQLite built-in aggregate functions](https://www.sqlite.org/lang_aggfunc.html#count) states that `count(X)` counts the rows where X is not NULL and that `count(*)` counts all rows in the group.
- [SQLite release 3.39.0](https://www.sqlite.org/releaselog/3_39_0.html) records the addition of `RIGHT` and `FULL OUTER JOIN` on 25 June 2022.
- [Understanding symmetric aggregates](https://docs.cloud.google.com/looker/docs/best-practices/understanding-symmetric-aggregates) gives the 124.84 and 223.44 example. [dbt data tests](https://docs.getdbt.com/docs/build/data-tests#generic-data-tests) lists the four built-in tests.
- [PostgreSQL wiki, Don’t Do This](https://wiki.postgresql.org/wiki/Don%27t_Do_This#Don't_use_NOT_IN) documents the behavior of `NOT IN` with a NULL. [Quirks, Caveats, and Gotchas In SQLite](https://www.sqlite.org/quirks.html) documents the lenient `GROUP BY`.
- [How a ‘NULL’ License Plate Landed One Hacker in Ticket Hell](https://www.wired.com/story/null-license-plate-landed-one-hacker-ticket-hell/), Wired, 13 August 2019, is the source for the real case and its figures.

---

[← Relational models and business objects](../DAT-01/README.md) · [Data and SQL](../../topics/DAT.md) · [Transactions, constraints and isolation →](../DAT-03/README.md)
