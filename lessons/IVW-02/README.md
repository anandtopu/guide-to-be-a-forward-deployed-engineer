# IVW-02 · Practical coding and SQL

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 2 of 9

**75 minutes** · Intermediate · Python 3.10+ with its built-in SQLite · Builds on [ENG-03](../ENG-03/README.md), [DAT-04](../DAT-04/README.md), [INT-02](../INT-02/README.md)

**Goal.** Find one latest ticket per account and explain your answer when the input repeats or conflicts.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill for a practical coding round. You get a small, messy data task, write working code while you talk, and defend it. You learn the idea first, then run a 45-minute drill, then score yourself. Every name and number here is fictional, apart from the public pages linked under [Go deeper](#go-deeper) and [Sources](#sources).

**Timed attempt.** Keep every solution closed until your timer stops. The drill runs from the [worked example](#worked-example) through exercise 2 in [Practice](#practice) to the [interview](#interview). Take the [quiz](#quiz) afterward. SQLite ships with Python, and nothing uses the network.

**You should be able to**

- Count and look things up with a Python dictionary, and sort by two fields at once. [ENG-03](../ENG-03/README.md#worked-example) teaches both.
- Read a SQL query that numbers rows inside a group with `ROW_NUMBER()`. [DAT-04](../DAT-04/README.md#worked-example) teaches it.
- Follow a cursor from one page of an API to the next, and say why pages can shift while you read. [INT-02](../INT-02/README.md#key-idea) teaches it.
- Run a Python file from a terminal. [ENG-01](../ENG-01/README.md) covers that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Cursor.** A bookmark that an API hands you so you can ask for the next page. Taught in [INT-02](../INT-02/README.md).
- **Replay.** A record that arrives again after you already have it. Taught in [INT-03](../INT-03/README.md).
- **Composite key.** A key made of several fields together, such as account plus ticket number. Taught in [DAT-01](../DAT-01/README.md).
- **Tie rule.** The agreed way to order two rows that are equal on the first sort field. Taught in [ENG-03](../ENG-03/README.md).
- **Window function.** A SQL function that calculates across related rows and still keeps every row visible. Taught in [DAT-04](../DAT-04/README.md).
- **Index.** A sorted copy of chosen columns that lets a database find rows quickly. Taught in [DAT-05](../DAT-05/README.md).
- **Fixture.** A small, fixed set of test inputs with answers you already know. Taught in [FLD-04](../FLD-04/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. Three rows hold a time and a ticket number: time 9 ticket 1, time 9 ticket 2, time 7 ticket 5. You sort by time descending, then ticket descending. Which row is first?</summary>

Time 9, ticket 2. The two rows at time 9 beat the row at time 7. Between them the second field decides, and 2 is larger than 1. If that was not obvious, reread the ranking rule in [ENG-03](../ENG-03/README.md#worked-example).

</details>

<details>
<summary>2. A list holds IDs 7, 8, 9, 10. You read the first two. Someone deletes 7. You ask the server to skip two and give you the rest. What arrives, and what did you miss?</summary>

Only 10 arrives. The list is now 8, 9, 10, so skipping two skips 8 and 9. You never see 9. If you expected 9 and 10, reread the key idea in [INT-02](../INT-02/README.md#key-idea).

</details>

**Pick your path.** New to coding interviews: read in order. Comfortable with cursors and window functions: start the timer at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Make two decisions separately. First ask whether a row describes a ticket you have already seen. Then rank the surviving tickets in each account. For example, a replay of A’s ticket 7 is the same ticket. B’s ticket 7 is a different one, even if both arrive at noon.

Agree on what one result row represents before writing a query. If the user wants the latest *ticket*, the number and timestamp must come from the same record. Suppose account P has ticket 9 at second 2 and ticket 4 at second 8. Taking the maximum of each column independently invents ticket 9 at second 8. Order the actual rows within P instead. A sorted lookup can stop at the first row. A window function can rank every row if the user later wants the top three.

Think of sorting post for a block of flats. “Invoice 7” for flat A and “invoice 7” for flat B are two letters. A photocopy of flat A’s invoice 7 is the same letter again. You decide that first. Only then do you ask which letter in each flat’s pile is the newest.

| Decision | Question | What answers it | What goes wrong if you skip it |
| --- | --- | --- | --- |
| Identity | Have I seen this ticket before? | A **composite key**: account plus ticket number | A replay counts twice, or two accounts’ tickets merge into one |
| Order | Which ticket in this account is latest? | A sort by time, then a **tie rule** | The answer changes from run to run when two times are equal |

The first decision has three outcomes, and each needs its own action.

```mermaid
flowchart TD
    A[Row arrives] --> B{Key seen before}
    B -->|No| C[Store it]
    B -->|Yes| D{Same created time}
    D -->|Yes| E[Skip the replay]
    D -->|No| F[Stop and report a conflict]
```

The diagram starts when a row arrives. A new key is stored. A known key with the same created time is an identical **replay**, and you skip it. A known key with a different created time means two deliveries disagree about the same ticket. You stop and report a conflict, because you cannot tell which one is true.

**Why a customer cares.** A support manager uses this list to decide which accounts to call. A report that merges two customers’ tickets, or shows a ticket that never existed, sends someone to the wrong customer.

**Why an interviewer cares.** One public set of interview notes, based on what candidates report, lists pagination, retries, rate limits and messy input under practical coding. This drill scores whether you pin down the rules before you type, and whether your code fails loudly when the input breaks them.

## Scenario

A support manager wants the most recent ticket for every account. The API repeats a record across page boundaries and two tickets share a timestamp. Start a 45-minute timer. Attempt the task before viewing the solution.

The manager says it like this: “Every morning I want one line per account with its newest ticket. Yesterday’s list had the same ticket twice and I don’t trust it.” You succeed when your program prints exactly one ticket for each account, gives the same answer on every run, and stops with a clear message when the feed misbehaves.

The feed arrives as pages. Each page gives you some rows and a **cursor** for the next page. The last page has no cursor. A row has three fields: an account, a ticket number and the second at which the ticket was created.

The drill has five timed parts.

| Minutes | Where | What you do |
| --- | --- | --- |
| 0–5 | [Worked example](#worked-example) | Ask about identity, ties, empty pages and failures |
| 5–20 | Worked example | Follow the cursor and remove replays |
| 20–33 | Worked example | Store the rows in SQLite and query one winner per account |
| 33–43 | [Practice](#practice), exercise 2 | Test a bad replay and an empty last page. State the costs |
| 43–45 | [Interview](#interview) | Explain how the design changes at a million records |

### How it works

Ask what “latest” means. Here rows represent immutable ticket creation events. Time is an integer in seconds. Higher ticket number wins ties within one account. The same number can appear under another account.

**Immutable** means a ticket’s created time never changes after it is written. That one fact is what lets you call a second delivery with a different time a conflict.

#### Step 1. Agree the rules before you type

In an interview you ask these questions aloud and write the answers at the top of your file as comments. In the drill, try to recall the questions before you look back here.

| Question | Answer in this lesson | What it decides in your code |
| --- | --- | --- |
| What identifies one ticket? | Account plus ticket number | The dictionary key and the database key |
| What does latest mean? | The largest created second | The first sort field |
| Two tickets share a second. Which wins? | The higher ticket number | The second sort field |
| Can a row arrive twice? | Yes, across a page boundary | You need the identity check |
| What if a repeat disagrees? | Treat it as a broken promise by the API | Raise an error |
| What ends the feed? | A page with no next cursor. A page may be empty | The loop condition |

#### Step 2. Follow the cursor and keep each ticket once

```mermaid
flowchart TD
    A[Follow cursor] --> B[Check account and ticket key]
    B --> C[Keep unique events]
    C --> D[Store in SQLite]
    D --> E[Choose latest within account]
```

The diagram shows the whole pipeline from top to bottom. You follow the cursor, check each row’s account and ticket key, keep only new rows, store them in SQLite, and last choose the latest row within each account. Handle identity before ranking. Pagination order is unreliable evidence of creation order.

Trace a feed that is not the drill. It has two pages and four rows. Each row is (account, ticket, second).

| Step | Page | Row | Key seen before? | Action | Unique tickets so far |
| ---: | ---: | --- | --- | --- | ---: |
| 1 | 0 | (P, 4, 8) | No | Store second 8 under key (P, 4) | 1 |
| 2 | 0 | (Q, 4, 8) | No. Same number, different account | Store second 8 under key (Q, 4) | 2 |
| 3 | 1 | (P, 4, 8) | Yes, with the same second | Skip the replay | 2 |
| 4 | 1 | (P, 9, 2) | No | Store second 2 under key (P, 9) | 3 |

Four rows arrived and three tickets exist. If the key had been the ticket number alone, step 2 would have looked like a replay of step 1 and account Q would have vanished.

The loop also needs a way to stop. A page that names itself as the next page would keep you fetching for ever. Keep a set of cursors you have already used, and raise an error when one comes back.

#### Step 3. Store the rows and rank inside each account

SQLite is a database that lives in a file or in memory, and Python can talk to it with no setup. Once the three unique rows are in a table, you need one row per account.

| Way to pick the latest row | How it works | When to use it |
| --- | --- | --- |
| Sorted lookup | For each account, sort its rows by created descending and ticket descending, and take the first | You want exactly one row per account |
| **Window function** | `ROW_NUMBER()` numbers the rows inside each account in that same order. You keep number 1 | You may want the top two or three later |

The sorted lookup for one account is short. The reference solution runs it once for each account, inside a larger query.

```sql
SELECT ticket FROM tickets WHERE account = 'P'
ORDER BY created DESC, ticket DESC LIMIT 1;
```

It returns ticket 4. Here is the window version, for every account at once.

```sql
SELECT account, ticket, created FROM (
    SELECT account, ticket, created, ROW_NUMBER() OVER (
        PARTITION BY account ORDER BY created DESC, ticket DESC) AS position
    FROM tickets)
WHERE position = 1 ORDER BY account;
```

`PARTITION BY account` restarts the numbering for each account. Inside P the rows are numbered (4 at second 8) as 1 and (9 at second 2) as 2. Inside Q the only row is number 1. The outer query keeps number 1 from each account, so the result is P’s ticket 4 and Q’s ticket 4.

An **index** on account, created descending and ticket descending keeps the rows in exactly the order the lookup needs. For one account, the database goes straight to that account’s first entry and sorts nothing.

> [!WARNING]
> The order in which rows arrive tells you nothing about when tickets were created. Never write “the last row I received for an account is its latest ticket”.

#### The new Python in this lesson

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, dictionaries, `raise` and `try`. [DAT-01](../DAT-01/README.md) shows how Python opens a database and runs one statement. These pieces are new. You may use them in the drill.

| Code | What it means |
| --- | --- |
| `while cursor is not None:` | Repeat the indented lines until the cursor is `None` |
| `visited = set()`, `visited.add(x)`, `x in visited` | A set holds each value once. Create it, add to it, ask whether a value is there |
| `rows, cursor = feed[cursor]` | Look up one page and name its two parts. The right side is read first, with the old cursor |
| `times.setdefault(key, created)` | Store `created` if the key is new. Either way, hand back the value now stored |
| `[(a, t, c) for (a, t), c in times.items()]` | Turn a dictionary whose keys are pairs back into a list of rows |
| `db.executemany("INSERT ... VALUES (?,?,?)", rows)` | Run the insert once per row. Each `?` is filled with one value, so data never becomes part of the SQL text |
| `db.execute(query).fetchall()` | Run a query and hand back every result row as a list |
| `else:` after `try` and `except` | Runs only if the lines under `try` raised nothing |

## Worked example

This is the drill. Start your 45-minute timer now. Open an empty Python file. Talk while you work, even if you are alone.

1. **Minutes 0–5.** Clarify identity, ties, empty pages and failure handling. Write your questions first. Then take the answers from the table in step 1 of [How it works](#how-it-works), as if the interviewer had given them. Start with this fixture. Each row is (account, ticket, second).
   - Page 0 has (A, 1, 9) and (B, 1, 7). Continue to page 1.
   - Page 1 has (A, 1, 9), (A, 2, 9) and (B, 3, 6). This is the last page.
2. **Minutes 5–20.** Implement cursor traversal and deduplication. Explain how a repeated cursor stops.
3. **Minutes 20–33.** Store unique records and query the winner for each account. Use a sorted index and an account-specific lookup.

You may type the fixture as a Python dictionary from page number to a pair of rows and next page, with `None` for the end. Before you run anything, write down how many unique tickets you expect and which ticket wins in each account.

When your query prints a result, go straight to exercise 2 in [Practice](#practice) for minutes 33–43 and to the [interview](#interview) for minutes 43–45.

**Stop reading here until your timer has stopped.** Everything below in this section is for review.

<details>
<summary>After the timer · A sample answer for minutes 0–33, with commentary</summary>

This is one good performance. Compare the moves, in order, with what you did.

| Minute | What the candidate says or does | The move |
| --- | --- | --- |
| 0 | “Before I write anything: is a ticket identified by its number, or by account and number together?” | Read the data first. Ticket 1 appears in both A and B |
| 1 | “Two of A’s tickets share second 9. Which should win?” Then writes `# tie: higher ticket number wins` at the top of the file. | Gets a tie rule and writes it down |
| 2 | “(A, 1, 9) is on both pages. If it came back with a different second, should I keep the first, keep the last or stop?” | Turns a hidden assumption into a decision |
| 3 | “Can a page be empty, and what marks the end?” | Asks where paging loops break |
| 4 | Writes on paper: “Expect 4 unique. A wins with 2. B wins with 1.” | A prediction turns the run into a test |
| 5 | Writes the loop with a `visited` set first, then says “if a cursor comes back I raise, because otherwise this never ends”. | Handles the failure path early |
| 10 | Uses a dictionary keyed by `(account, ticket)` and says “`setdefault` stores the first second I see and hands back the stored one, so one comparison covers both new rows and replays”. | Explains a library call in one sentence |
| 15 | Runs the function and prints the count before touching SQL. Sees 4. | Tests each stage alone |
| 20 | Creates the table and says “I am adding an index on account, created descending, ticket descending, because that is the order my lookup needs”. | Ties the index to the query |
| 24 | Writes the lookup with `ORDER BY created DESC, ticket DESC LIMIT 1` and says “I am sorting real rows. A maximum of each column could pair a number with another ticket’s time”. | Names the classic wrong answer |
| 30 | Runs it, sees A with 2 and B with 1, and checks against the paper prediction. | Compares with a prediction made earlier |
| 32 | “B’s ticket 3 has the biggest number in the feed and it loses, because it is older than ticket 1.” | Points at the row that proves the ordering |

**The fixture.** Five rows arrived. The second (A, 1, 9) matches a stored key and time, so it is a replay, and four tickets exist. In account A, tickets 1 and 2 tie at second 9, and the higher number wins, so A’s latest is ticket 2. In account B, ticket 1 at second 7 is newer than ticket 3 at second 6, so B’s latest is ticket 1.

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

The candidate starts typing at once and works in silence. After twenty minutes the file holds this.

```python
tickets = {}
page = 0
while True:
    events, page = pages[page]
    for account, ticket, created in events:
        tickets[ticket] = (account, created)
    if page is None:
        break
latest = max(tickets)
print(latest)
```

It runs and prints `3`. Here is what is wrong with it.

| What happened | What it costs |
| --- | --- |
| No questions before coding | Identity, ties and conflicts are all guesses |
| The dictionary is keyed by ticket number alone | The replay of A’s ticket 1 overwrites B’s ticket 1. B is left with ticket 3 only |
| A later row silently replaces an earlier one | A conflicting replay would change the data and nobody would know |
| `while True` with no memory of cursors | A page that points to itself hangs the program |
| `max(tickets)` | It prints 3, which is B’s older ticket. Account A has no answer at all |
| No SQL, though the task asked for it | Half the task is not attempted |
| Silence | Nobody can tell a thought-out choice from luck |

The code runs. It answers a different question from the one the manager asked.

</details>

<details>
<summary>After the timer · Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-02`.

<!-- run-example -->
```python
import sqlite3

# Each page is (rows, next_cursor). A row is (account, ticket, created_second).
pages = {0: ([("A", 1, 9), ("B", 1, 7)], 1),
         1: ([("A", 1, 9), ("A", 2, 9), ("B", 3, 6)], None)}


def ingest(feed):
    """Follow the cursor and return each ticket once. Stop on a loop or a conflict."""
    cursor, visited, created_by_key = 0, set(), {}
    while cursor is not None:
        if cursor in visited:
            raise ValueError("repeated cursor")
        visited.add(cursor)
        events, cursor = feed[cursor]
        for account, ticket, created in events:
            # setdefault stores the first time seen for a key and returns the stored time.
            if created_by_key.setdefault((account, ticket), created) != created:
                raise ValueError("conflicting replay")
    return [(account, ticket, created) for (account, ticket), created in created_by_key.items()]


rows = ingest(pages)
assert len(rows) == 4  # five rows arrived and one was an identical replay

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE tickets(account, ticket, created);
CREATE INDEX recent ON tickets(account, created DESC, ticket DESC);
""")
db.executemany("INSERT INTO tickets VALUES (?,?,?)", rows)
latest = db.execute("""
SELECT a.account, (SELECT ticket FROM tickets t
    WHERE t.account = a.account ORDER BY created DESC, ticket DESC LIMIT 1)
FROM (SELECT DISTINCT account FROM tickets) a ORDER BY a.account
""").fetchall()
ranked = db.execute("""
SELECT account, ticket FROM (
    SELECT account, ticket, ROW_NUMBER() OVER (
        PARTITION BY account ORDER BY created DESC, ticket DESC) AS position
    FROM tickets)
WHERE position = 1 ORDER BY account
""").fetchall()
db.close()

print(latest)
assert latest == [("A", 2), ("B", 1)]
assert ranked == latest  # the window-function version agrees

try:
    ingest({0: ([], 0)})  # page 0 names itself as the next page
except ValueError as error:
    assert str(error) == "repeated cursor"
else:
    raise AssertionError("loop accepted")
```

```text
[('A', 2), ('B', 1)]
```

The program answers the question twice, once with a sorted lookup and once with a window function, and checks that both agree. The last block checks that a looping feed is refused.

</details>

### Common mistakes

Read this table after your attempt.

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Taking `MAX(ticket)` and `MAX(created)` separately | The result can pair a number with another ticket’s time, a ticket that never existed. | Sort the real rows inside each account and take the first. |
| Sorting by time with no tie rule | A’s tickets 1 and 2 tie at second 9, and the winner can differ between runs. | Add the ticket number as the second sort field. |
| Looping until the cursor is empty, with no memory | A page that points to itself keeps the program fetching for ever. | Remember every cursor you used and raise an error on a repeat. |

## Field case

### A missing ticket that deduplication cannot recover

A second provider uses **offset pagination**. Each request says how many rows to skip and how many to return. You receive two rows per page in descending creation order. The API re-evaluates the list on each request.

1. The current order is A9, B7, C4, D2. A9 means account A’s ticket 9. Read the first two rows. Your local store now contains A9 and B7.
2. An administrator archives A9. The visible order becomes B7, C4, D2.
3. Ask the server to skip two and return the next two. It skips B7 and C4 and returns D2. There is no next page.

Draw a box around C4 on the initial list. It belonged to the result throughout the import and never reached your code. A uniqueness constraint can remove repeats only among rows you received. Sorting the local table again cannot help.

**Interview response.** “Does the API offer a snapshot, a fixed view of the result for the duration of the export? If so, I’ll keep its identifier with the next page position. Otherwise I’ll mark the import provisional and reconcile against an independent export.”

**The snapshot expires after page one.** You can obtain a new snapshot. Which records should you publish?

<details>
<summary>Choose a consistent cut of the data</summary>

Restart into a separate staging table for the new snapshot. Publish only after its final page and checks succeed. Reusing the previous offset with the new snapshot can recreate the same omission. Keep the previous complete report visible with its timestamp while rebuilding.

</details>

## Practice

### 1. Basic · Choose the winner by hand

Account C has ticket 12 at second 3 and tickets 8 and 9 at second 5. A later page repeats 8 at second 5. Write the unique count and the winning ticket.

<details>
<summary>Check your answer</summary>

There are three unique tickets. Time eliminates 12. The tie rule picks 9 over 8. The identical replay changes neither result.

Do the two decisions in order. Identity first: four rows arrive, and the second (C, 8, 5) matches a key and a time you already hold, so three tickets exist. Order second: the latest second is 5, two tickets share it, and the higher number wins.

</details>

### 2. Intermediate · Test a bad replay and an empty last page

**Minutes 33–43.** Test a conflicting replay separately. Then replace the second page with an empty final page. Describe time and memory costs. Identify why choosing the largest ticket number globally fails.

<details>
<summary>Check your work</summary>

`ingest({0: ([("A", 1, 9), ("A", 1, 8)], None)})` must raise. Replacing the second page with an empty page leaves two unique rows. Appending an empty third page to the original two preserves all four. B’s ticket 3 is older than 1. Expected ingestion work is linear in events plus pages. Memory grows with unique keys and cursors. Index maintenance adds roughly logarithmic work per unique insert.

**A sample answer for these ten minutes.**

1. Write a test where (A, 1) arrives with second 9 and then second 8. Check that the message is “conflicting replay”.
2. Replace page 1 with `([], None)`, predict “two unique rows”, then run it.
3. Put the original page 1 back with next page 2, add page 2 as `([], None)`, and check that all four tickets survive.
4. Say the costs. “Each row costs one dictionary lookup, so the work grows in step with rows plus pages. Memory holds one entry per unique ticket and one per cursor. Each insert into the index costs about the logarithm of the table size, because the index is kept sorted. That means doubling the table adds roughly one more comparison.”
5. Answer the last question. “The largest ticket number overall gives 3. That is one ticket for the whole feed, and it is B’s older one.”

**A common mistake.** Testing only that an error is raised. If your loop guard and your conflict check both raise `ValueError`, a test that accepts any `ValueError` cannot tell you which one fired. Check the message.

**If your empty-page test hangs.** Your loop is waiting for a row to arrive before it reads the next cursor. Read the cursor from every page, including an empty one.

</details>

### 3. Advanced · Make the import survive a crash

Allow 60 to 90 minutes. The drill kept everything in memory. A real import runs for minutes, and the network drops. Rewrite the importer so that the database does the remembering. This combines the cursor from [INT-02](../INT-02/README.md) with a database key from [DAT-01](../DAT-01/README.md).

Use this feed. Cursors are strings, and the first one is `"start"`.

```python
FEED = {
    "start": ([("A", 1, 100), ("B", 7, 100)], "p2"),
    "p2": ([("B", 7, 100), ("A", 2, 130), ("C", 1, 90)], "p3"),
    "p3": ([("A", 3, 130), ("C", 2, 95), ("B", 8, 60)], "p4"),
    "p4": ([("C", 2, 95), ("C", 3, 95)], None),
}
```

Write `sync(db, fetch)`, where `fetch(cursor)` returns one page. Meet four requirements.

1. The `tickets` table has a primary key on account and ticket. A replay is ignored by the database. A replay with a different created time stops the import.
2. After each page, the next cursor is saved in a small table **in the same transaction** as that page’s rows. A **transaction** is a group of changes that the database applies all together or not at all.
3. If `fetch` fails on the third call, running `sync` again finishes the job. The second run must fetch only the pages that were not saved.
4. A query returns the two latest tickets for each account, newest first, with the usual tie rule.

Hand in the program and its output. Say in one sentence why the cursor is saved in the same transaction as the rows.

<details>
<summary>Compare with a worked solution</summary>

**What a correct result looks like.** Ten rows arrive and 8 unique tickets are stored. The first run stops with 4 tickets saved and the cursor at `p3`. The second run fetches only `p3` and `p4`. The two latest per account are A: 3 then 2, B: 7 then 8, C: 3 then 2. A third run fetches nothing. A conflicting replay on page `p2` leaves 2 tickets stored and the saved cursor still at `p2`.

Check the three orderings by hand. In A, tickets 2 and 3 tie at second 130, so 3 comes first. In B, ticket 7 at second 100 is newer than ticket 8 at second 60, so the smaller number comes first. In C, tickets 2 and 3 tie at second 95.

**Why one transaction.** If the rows were saved and the program died before saving the cursor, the next run would fetch the same page again, and the primary key would make that harmless. If the cursor were saved first and the rows were lost, the next run would skip a page for ever. Saving both together removes the second case.

This solution was run as shown. The Python and SQL that go beyond the drill are these.

| Code | What it means |
| --- | --- |
| `with db:` | Everything indented is one transaction. It is saved if the block finishes and undone if anything inside raises an error |
| `ON CONFLICT(account, ticket) DO NOTHING` | If that key is already stored, skip the insert without an error |
| `DO UPDATE SET next_cursor = excluded.next_cursor` | If the key is already stored, overwrite the column. `excluded` is the row you tried to insert |
| `def fetch(cursor):` inside `counting` | A function that remembers the `feed` and `calls` of the function around it |
| `dict(FEED, p2=...)` | A copy of `FEED` with the value for `p2` replaced |

```python
import os
import sqlite3
import tempfile

FEED = {
    "start": ([("A", 1, 100), ("B", 7, 100)], "p2"),
    "p2": ([("B", 7, 100), ("A", 2, 130), ("C", 1, 90)], "p3"),
    "p3": ([("A", 3, 130), ("C", 2, 95), ("B", 8, 60)], "p4"),
    "p4": ([("C", 2, 95), ("C", 3, 95)], None),
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS tickets(
    account TEXT, ticket INTEGER, created INTEGER, PRIMARY KEY (account, ticket));
CREATE TABLE IF NOT EXISTS import_state(
    feed TEXT PRIMARY KEY, next_cursor TEXT, done INTEGER);
"""


def sync(db, fetch, first="start"):
    """Import pages until the feed ends. Safe to run again after a crash."""
    db.executescript(SCHEMA)
    state = db.execute("SELECT next_cursor, done FROM import_state WHERE feed = 'tickets'").fetchone()
    cursor, done = state if state else (first, 0)
    visited = set()
    while not done:
        if cursor in visited:
            raise ValueError("repeated cursor")
        visited.add(cursor)
        events, next_cursor = fetch(cursor)  # if this fails, nothing was written for the page
        with db:  # one transaction: the page's rows and the checkpoint commit together
            for account, ticket, created in events:
                db.execute("INSERT INTO tickets VALUES (?,?,?) ON CONFLICT(account, ticket) DO NOTHING",
                           (account, ticket, created))
                stored = db.execute("SELECT created FROM tickets WHERE account = ? AND ticket = ?",
                                    (account, ticket)).fetchone()[0]
                if stored != created:
                    raise ValueError(f"conflicting replay for {account} ticket {ticket}")
            done = int(next_cursor is None)
            db.execute("""INSERT INTO import_state VALUES ('tickets', ?, ?)
                          ON CONFLICT(feed) DO UPDATE SET next_cursor = excluded.next_cursor,
                                                          done = excluded.done""", (next_cursor, done))
        cursor = next_cursor


def top_two(db):
    rows = db.execute("""
        SELECT account, ticket FROM (
            SELECT account, ticket, ROW_NUMBER() OVER (
                PARTITION BY account ORDER BY created DESC, ticket DESC) AS position
            FROM tickets)
        WHERE position <= 2 ORDER BY account, position""").fetchall()
    result = {}
    for account, ticket in rows:
        result.setdefault(account, []).append(ticket)
    return result


def counting(feed, fail_on=None):
    """Wrap a feed so the test can count fetches and break one of them."""
    calls = []

    def fetch(cursor):
        calls.append(cursor)
        if len(calls) == fail_on:
            raise ConnectionError("network dropped")
        return feed[cursor]

    return fetch, calls


with tempfile.TemporaryDirectory() as folder:
    path = os.path.join(folder, "tickets.db")

    # Run 1: the third fetch fails.
    db = sqlite3.connect(path)
    fetch, calls = counting(FEED, fail_on=3)
    try:
        sync(db, fetch)
    except ConnectionError as error:
        saved = db.execute("SELECT COUNT(*) FROM tickets").fetchone()[0]
        print(f"run 1 stopped: {error}, {saved} tickets saved, next cursor",
              db.execute("SELECT next_cursor FROM import_state").fetchone()[0])
    db.close()

    # Run 2: a new process would open the same file and carry on.
    db = sqlite3.connect(path)
    fetch, calls = counting(FEED)
    sync(db, fetch)
    total = db.execute("SELECT COUNT(*) FROM tickets").fetchone()[0]
    print(f"run 2 fetched {calls}, {total} unique tickets")
    resumed = top_two(db)
    for account, tickets in resumed.items():
        print(account, tickets)

    # Run 3: nothing left to do.
    fetch, calls = counting(FEED)
    sync(db, fetch)
    assert calls == [] and top_two(db) == resumed
    db.close()

    # A clean one-shot import gives the same answer as the interrupted one.
    clean = sqlite3.connect(":memory:")
    sync(clean, counting(FEED)[0])
    assert top_two(clean) == resumed == {"A": [3, 2], "B": [7, 8], "C": [3, 2]}

    # A conflicting replay stops the import and leaves the bad page unwritten.
    bad = dict(FEED, p2=([("A", 2, 130), ("B", 7, 101)], "p3"))
    conflict = sqlite3.connect(":memory:")
    try:
        sync(conflict, counting(bad)[0])
    except ValueError as error:
        kept = conflict.execute("SELECT COUNT(*) FROM tickets").fetchone()[0]
        cursor = conflict.execute("SELECT next_cursor FROM import_state").fetchone()[0]
        print(f"{error}: {kept} tickets kept, checkpoint still at {cursor}")
        assert (kept, cursor) == (2, "p2")
    else:
        raise AssertionError("conflict accepted")
```

```text
run 1 stopped: network dropped, 4 tickets saved, next cursor p3
run 2 fetched ['p3', 'p4'], 8 unique tickets
A [3, 2]
B [7, 8]
C [3, 2]
conflicting replay for B ticket 7: 2 tickets kept, checkpoint still at p2
```

**What a reviewer looks for.** The interrupted import and a clean one-shot import give the same answer, and a test proves it. The bad page left nothing behind: ticket A 2 arrived on that page before the conflict and is not in the table. The `visited` set only remembers cursors within one run, which you should say aloud as a limit.

</details>

## Quiz

1. Which key identifies an immutable ticket when customers reuse ticket numbers?
   - A. Account and ticket number
   - B. Account and creation time
   - C. Ticket number alone

2. The highest number wins a time tie. Which ordering puts the latest row first within an account?
   - A. Ticket descending, time descending
   - B. Time descending, ticket ascending
   - C. Time descending, ticket descending

3. A feed returns a cursor that has already been visited. What should this importer do?
   - A. Restart from the first page
   - B. Stop and report a cursor loop
   - C. Treat the repeated cursor as the natural end of the feed

<details>
<summary>Answers and explanations</summary>

1. **A** — Two customers can share a number. Two different tickets in one account can have the same time.
2. **C** — Creation time ranks first. Only equal times use the ticket number.
3. **B** — A loop could hide later pages. Failing explicitly prevents an endless fetch and a false success.

</details>

## Interview

**Minutes 43–45.** Explain how you would scale to a million records. Score one point for each item.

- Describe account scoping.
- Explain deterministic ties.
- Move deduplication into persistent storage.
- Preserve checkpoints after durable writes.

**Deterministic** means the same input always gives the same output. **Durable** means the data survives a crash because it has been written to disk. A **checkpoint** is a saved note of how far you got. Speak for two minutes, then stop the timer and open the answers.

<details>
<summary>After the timer · A sample closing</summary>

> “Four things change at a million records. First, everything stays scoped to the account. The key is still account plus ticket, and the index starts with account, so finding one account’s latest ticket reads the first entry for that account and never sorts the whole table.
>
> Second, the order stays deterministic. I sort by created time and then by ticket number, so two tickets in the same second always come out the same way, on any machine.
>
> Third, I move deduplication out of my Python dictionary and into the database. A dictionary with a million keys may still fit in memory, but it disappears when the process dies. A primary key on account and ticket lets the database ignore a replay, and I compare the stored time to catch a conflict.
>
> Fourth, checkpoints. I save the next cursor in the same transaction as the page’s rows, and only then move on. A crash then costs me one page at most, and the primary key makes fetching that page twice harmless.
>
> One thing code cannot fix. If the API re-evaluates its list while I read, a row can be skipped, and I will never know. I would ask the API owner whether events are immutable and whether a cursor holds a snapshot.”

The first four paragraphs earn one point each. The last names the limit from the field case without being asked.

</details>

<details>
<summary>After the timer · A weak closing, and what is missing</summary>

> “For a million records I’d switch to a bigger database like Postgres, add some indexes, and maybe run the import on several threads so it goes faster. We could also add caching.”

| What happened | What is missing |
| --- | --- |
| A bigger database | Any reason this size needs one. Nothing in the task says SQLite cannot hold a million small rows. |
| “Some indexes” | Which columns, in which order, and for which query. |
| Several threads | The cursor. Each page’s cursor comes from the page before it, so the pages cannot be fetched in parallel. |
| Nothing about crashes | Where deduplication lives, and where the import resumes after a failure. |

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

Give yourself 0, 1 or 2 for each row. Use your file and, if you recorded it, your narration.

| Behaviour | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Agree the rules first | Started typing at once | Asked about identity or ties, not both | Had identity, tie rule, conflict rule and end condition before coding |
| Identity | Keyed on ticket number alone | Composite key, conflicts overwritten | Composite key, identical replays skipped, conflicts raised |
| Cursor loop | Can run for ever | Stops on a repeat with no message, or fails on an empty page | Raises a named error on a repeated cursor and handles an empty page |
| Ranking | A global maximum, or `MAX` per column | Per-account sort with no tie rule | Real rows sorted by time then ticket, inside each account |
| Tests | None | The happy path, or one failure case | Conflict and empty last page, each with a prediction first |
| Explanation | Silent, or costs not mentioned | Costs stated when asked | Narrated choices, stated costs and gave all four interview points |

**Read your total out of 12.**

- **10 to 12.** Move to the Advanced exercise, then try a public exercise from [Keep learning](#keep-learning) against a timer.
- **7 to 9.** Repeat the drill tomorrow with a changed fixture. Add an account C, and make two of its tickets tie.
- **6 or fewer.** Reread [How it works](#how-it-works), trace the P and Q feed on paper, then run the drill again with the reference solution closed.

Write down your lowest row. Start the next attempt with it.

</details>

## Handoff

A good handoff gives the customer an outcome, a limitation, a next action and an owner. Write the note you would send the support manager after this exercise. Then compare.

> “The morning list now shows one newest ticket per account, and a repeated record no longer appears twice. The import stops with a message if the feed delivers the same ticket with two different created times, so you will hear about conflicts before they reach the list. I can’t yet promise that no ticket is skipped while the feed is being read. Please ask the API owner to confirm two things: that ticket events are never edited after creation, and whether a cursor holds a fixed snapshot. Until both are confirmed I will keep the daily full import and hold back incremental sync.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**This problem has a name.** Engineers call it “latest row per group”, and every SQL database has more than one way to do it.

| Way | Where it works | What to know |
| --- | --- | --- |
| `ROW_NUMBER()` window function | PostgreSQL, SQLite 3.25.0 and later, and other SQL databases | SQLite added window functions on 15 September 2018 and used PostgreSQL’s behavior as its reference |
| `SELECT DISTINCT ON (account)` | PostgreSQL. Its manual calls it an extension of the SQL standard | Keeps the first row of each group. The PostgreSQL manual warns that the first row is unpredictable unless `ORDER BY` puts the wanted row first, and its own example fetches the most recent weather report for each location |
| Sorted lookup per group | Everywhere | Fast when an index matches the sort, as in this lesson |

**Databases can do the identity check for you.** The Advanced exercise used `INSERT ... ON CONFLICT`, often called an upsert. SQLite has had it since version 3.24.0, released on 4 June 2018, and modelled the syntax on PostgreSQL’s.

**Real APIs page in different ways.** Read the paging section of an API’s reference before you write a loop.

| API | How you get the next page | What its documentation says |
| --- | --- | --- |
| Stripe | Pass the ID of the last object you received as `starting_after` | List methods use cursor-based pagination and return a `has_more` flag |
| GitHub REST | Follow the URL marked `rel="next"` in the `link` response header | Some endpoints accept `per_page` to change the page size |
| Azure services | Follow an opaque `nextLink` URL | Microsoft’s guidelines tell service teams to document that items may be skipped or duplicated across pages unless the service takes a snapshot |

**Offset paging is the risky kind.** Markus Winand, author of the site Use The Index, Luke, describes two problems with skip-and-take. The database still has to fetch and discard every skipped row. And when a new row is inserted between two page requests, the next page can repeat a row you already have. His alternative is to filter on the last value you saw, known as the seek method or keyset pagination.

A restartable import needs two tables. The Advanced exercise built them.

```mermaid
erDiagram
    TICKETS {
        text account
        int ticket
        int created
    }
    IMPORT_STATE {
        text feed
        text next_cursor
        int done
    }
```

TICKETS holds one row per ticket, keyed by account and ticket together. IMPORT_STATE holds one row per feed, with the next cursor to fetch and a flag that says whether the feed has ended.

**Team habits that prevent surprises.**

- Write the tie rule into the query and into a test. A rule that lives only in someone’s head changes when they leave.
- Reconcile counts. Compare rows received, replays skipped and rows stored after every run.
- Keep the fixture. The five-row feed from the drill becomes a test that runs on every change.

**Where this lesson’s version breaks.**

- Tickets that can be edited need a version or an updated time, and “latest” needs a new definition.
- Timestamps from several servers can disagree by seconds. Ask the provider for a sequence number, as [DAT-04](../DAT-04/README.md) did.
- A dictionary of every key will not fit in memory for ever. The database key replaces it.

### A real case

Interview questions are usually private. The Guardian, a UK news organization, is an exception. Its Product and Engineering department publishes the exercises it uses in recruitment in a public repository, [guardian/coding-exercises](https://github.com/guardian/coding-exercises). This is a snapshot of that repository as opened on 25 December 2026. Its most recent change was on 27 August 2026.

The README says the exercise is a 45 to 60 minute session in which the candidate and a Guardian engineer work as a pair, with the candidate usually at the keyboard. It says the exercise lets the team assess your approach to a problem, what you prioritise, how you communicate your thinking and how you respond to suggestions. It adds that searching online is fine and encouraged. The interviewer says at the start which exercise from the repository you will work on.

One of them, [Election results](https://github.com/guardian/coding-exercises/blob/main/election-results/README.md), has the same shape as this drill. A supplier’s file of results is updated through the night. Each row lists a constituency followed by vote counts and party codes. The core task includes finding the winner in each constituency. The extensions ask for bad rows to be explained in language a journalist might understand, and for an override file whose values take priority over the supplier’s.

One winner per constituency is one latest ticket per account. A malformed row plays the part of the conflicting replay: the program has to say what is wrong in plain words. The override file is a rule for which of two sources to believe. The README also describes a trial that allows AI tools with full disclosure. It asks candidates who use them to plan before prompting, to work in small steps and to be able to explain every line. It strongly discourages using AI to solve all the exercises in advance, and says rehearsed solutions tend to hurt in the live session. Other employers set different rules, so ask your recruiter.

### Project task

Build a small importer of your own. Allow 60 to 120 minutes. You need only Python.

A fictional water company, Elderwick Water, reads meters at pumping sites. A supplier sends the readings as numbered JSON files, each with a list of readings and the name of the next file. The operations lead wants the latest reading for every site each morning.

1. **Build the basic version.** Write a script that creates four page files. Each reading has a site, a reading ID and a taken-at second. Include one reading that repeats across two files, two readings at one site with the same second, and the same reading ID at two different sites. Write `import_readings.py` to follow the files, keep each reading once, store them in SQLite and print the latest reading per site.
   **Check.** You wrote the expected winners on paper before the first run and the output matches. Running the import twice, each time into an empty database, prints the same result.
2. **Extend it.** Move the identity check into the database with a primary key and `ON CONFLICT`. Change the conflict rule: record each conflicting reading in a `conflicts` table with both values and carry on, then print a count. Add a query for the three latest readings per site.
   **Check.** A page file you edit to change one repeated reading’s second produces exactly one row in `conflicts`. The unique count is unchanged. On a first run into an empty database, rows received equal rows stored plus replays skipped plus conflicts recorded.
3. **Harden it.** Save the next file name in the same transaction as each page. Add a `--fail-after N` option that stops the program after N pages, and a test that runs the import with it and then without it. Then make a file that names an earlier file as next. Write five lines for the operations lead: the result, the limit, what you need from the supplier and who decides.
   **Check.** The interrupted run followed by a normal run gives the same table as one clean run, and the second run opens only the remaining files. The looping file stops the import with a message that names the file. A friend can repeat your five lines back to you.

This is a small version of the first portfolio project, [CAP-01](../CAP-01/README.md), where you ingest two accounts’ events and reconcile the counts.

### Keep learning

- [guardian/coding-exercises](https://github.com/guardian/coding-exercises). Pick one exercise, set 60 minutes and narrate. Read the README first. If you are applying there, note its advice against solving them all in advance. Suits an Intermediate reader.
- [SQLite, Window Functions](https://www.sqlite.org/windowfunctions.html). Sections 1 to 3 use small tables you can paste into a session. Suits an Intermediate reader.
- [PostgreSQL, SELECT](https://www.postgresql.org/docs/current/sql-select.html). Read the `DISTINCT` clause for `DISTINCT ON`. Suits an Intermediate reader.
- [We need tool support for keyset pagination](https://use-the-index-luke.com/no-offset) by Markus Winand. A short case against offset paging, with the SQL for the alternative. Suits an Advanced reader.
- [Stripe API reference, Pagination](https://docs.stripe.com/api/pagination). A clear, real example of cursor paging. Suits a Basic or Intermediate reader.
- [Python `sqlite3` documentation](https://docs.python.org/3/library/sqlite3.html). The tutorial at the top covers connections, placeholders and `executemany`. Suits a Basic reader who has not used SQLite from Python.

## Sources

- [Azure API guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md#L565-L572) discuss pagination links and duplicate or skipped records.
- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst#L170-L192) documents bulk inserts and parameter binding.
- [The Guardian, coding-exercises](https://github.com/guardian/coding-exercises) describes the pairing exercise, what it assesses and the AI tools trial. The [Election results](https://github.com/guardian/coding-exercises/blob/main/election-results/README.md) brief is summarized under A real case. Opened 25 December 2026. Last changed 27 August 2026.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md) list pagination, retries, rate limits and messy input under practical coding, as reported by candidates.
- [SQLite, Window Functions](https://www.sqlite.org/windowfunctions.html) documents `row_number()` and records that window functions arrived in version 3.25.0 on 15 September 2018.
- [SQLite, UPSERT](https://www.sqlite.org/lang_upsert.html) documents `ON CONFLICT` and records its arrival in version 3.24.0 on 4 June 2018.
- [PostgreSQL, SELECT](https://www.postgresql.org/docs/current/sql-select.html) defines `DISTINCT ON` and gives the weather report example.
- [Markus Winand, We need tool support for keyset pagination](https://use-the-index-luke.com/no-offset), updated 8 September 2023, explains the cost of offset paging, the repeated rows it causes when data changes, and the seek method.
- [Stripe API reference, Pagination](https://docs.stripe.com/api/pagination) and [GitHub, Using pagination in the REST API](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api) describe cursor parameters and link headers. Opened 25 December 2026.

---

[← Customer discovery and decomposition](../IVW-01/README.md) · [Interview practice](../../topics/IVW.md) · [Learning and debugging live →](../IVW-03/README.md)
