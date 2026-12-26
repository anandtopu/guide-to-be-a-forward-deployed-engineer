# DAT-05 · Indexes and query plans

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 5 of 9

**50 minutes** · Intermediate · Builds on [DAT-02](../DAT-02/README.md)

**Goal.** Compare two database access plans and decide whether an index suits the actual filter and sort order.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every query below is shown with its input rows, its plan and its result, so you can follow on paper. To run the code you need Python 3.10 or later with SQLite 3.24 or later. The sample database lives in memory. Names, companies and numbers are fictional, apart from the public case and links under [Go deeper](#go-deeper).

**You should be able to**

- Read a query that uses `WHERE`, `ORDER BY` and `GROUP BY`, and say which rows it returns. See [How it works in DAT-02](../DAT-02/README.md#how-it-works).
- Say what one row of a table stands for. See the [worked example in DAT-02](../DAT-02/README.md#worked-example).
- Use the remainder operator `%`. Section 3.1.1 of the [Python tutorial](https://docs.python.org/3/tutorial/introduction.html) shows it.
- Optional, for the code. Run a Python file from a terminal, as in the [worked example in DAT-01](../DAT-01/README.md#worked-example), and read a function, a loop and a list. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains all three.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Index.** A sorted copy of chosen columns that lets a database find rows quickly. New in this lesson.
- **Query plan.** The steps the database intends to take to answer one query. New in this lesson.
- **Scan.** Reading every row of a table, or every entry of an index, from one end to the other. New in this lesson.
- **Page (database).** A fixed-size block of a database file. The database reads and writes whole pages. New in this lesson.
- **B-tree.** The usual shape of an index: a few layers of pages that lead from a starting page to the right sorted entries. New in this lesson.
- **Covering index.** An index that holds every column a query needs, so the table is never opened. New in this lesson.
- **Partial index.** An index that keeps entries only for rows that match a condition. New in this lesson.
- **Query.** One question written in SQL. Taught in [DAT-02](../DAT-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A tickets table holds opening times 100, 120, 150 and 170 for depot 7, and 160 for depot 9. What does SELECT opened FROM tickets WHERE depot = 7 AND opened >= 110 ORDER BY opened DESC LIMIT 2 return?</summary>

It returns 170 and then 150. `WHERE` keeps 120, 150 and 170. `ORDER BY opened DESC` puts the largest first. `LIMIT 2` may be new to you: it returns the first two rows of the sorted result and stops. If `WHERE` or `ORDER BY` was new, reread [How it works in DAT-02](../DAT-02/README.md#how-it-works). This lesson asks how the database finds those two rows.

</details>

<details>
<summary>2. Tickets are numbered from 0 and ticket n goes to depot n % 100. Which depot gets ticket 49,907, and what are the first three tickets of that depot?</summary>

Depot 7, because 49,907 divided by 100 is 499 with 7 left over. Its first three tickets are 7, 107 and 207. The worked example builds its data this way. If `%` was new, read section 3.1.1 of the [Python tutorial](https://docs.python.org/3/tutorial/introduction.html).

</details>

**Pick your path.** New to indexes: read in order. Have created an index before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Picture a printed directory that lists every address in the country, grouped by town and then by street. Finding all the streets in one town that begin with P is easy. You open the book at the town, move to P and read until the letter changes. Finding every street in the country that begins with P is slow, because each town has its own P section and you must open them all.

A database table has the same problem. Its rows sit in roughly the order they arrived, so a question about one depot may mean reading every row. An **index** is a sorted copy of a few chosen columns, kept beside the table, with a pointer from each entry back to its full row. The order of the columns in the index is like town, then street. It makes some questions quick and leaves others slow.

You do not tell the database how to find your rows. You write what you want, and a part of the database called the **planner** picks a route. The route it picks is the **query plan**. You can ask to see it before you change anything.

| | Without an index | With a suitable index |
| --- | --- | --- |
| Where it starts | The first row of the table | The first matching entry |
| What it reads | Every row | Only the entries that match |
| Sorting | A separate step at the end | Already done, because entries are stored in order |
| Cost of adding a row | Write the row | Write the row and one entry in every index |

The last line of the table is the price. Each index takes disk space, and every insert must keep it up to date. A customer cares about both sides. A screen that stalls costs a dispatcher minutes each day. An index that nobody needed slows down every save.

## Scenario

A courier company runs a dispatch desk. A dispatcher opens a screen that shows the latest five tickets for one depot. It used to appear at once. As other depots added millions of records, it began to stall, and somebody has proposed a bigger server.

The head of dispatch says, "My depot has the same number of tickets as last year. Why did my screen get slower?" Before the company buys more capacity, find out which rows the database must visit to fill that screen. You succeed when you can show the plan before and after a change, prove that both return the same five tickets and say what the change costs each time a ticket is saved.

### How it works

```mermaid
flowchart LR
    Read[Depot and time filter] --> Scan[Inspect table then sort]
    Read --> Index[Seek depot in ordered index]
    Index --> Five[Read five timestamps]
    Scan --> Five
```

The diagram shows two routes to the same five rows. The upper route inspects the whole table and then sorts what it kept. The lower route goes straight to one depot in an ordered index and reads the newest entries first. The six steps below follow both routes on a table small enough to check by hand.

`tickets`. One row means one request. SQLite gives each row a hidden number called the `rowid`, which works as its address.

| rowid | depot | opened | note |
| ---: | ---: | ---: | --- |
| 1 | 7 | 100 | a |
| 2 | 3 | 110 | b |
| 3 | 7 | 120 | c |
| 4 | 9 | 130 | d |
| 5 | 3 | 140 | e |
| 6 | 7 | 150 | f |
| 7 | 9 | 160 | g |
| 8 | 7 | 170 | h |

The question is a small version of the dispatcher’s screen: the newest two tickets for depot 7 that opened at 110 or later.

```sql
SELECT opened FROM tickets
WHERE depot = 7 AND opened >= 110
ORDER BY opened DESC LIMIT 2;
```

| opened |
| ---: |
| 170 |
| 150 |

#### Step 1. Answer it with no index

The rows are in arrival order, and depot 7 is spread through them. The database has no way to know that row 5 is not for depot 7 until it reads row 5. It reads all 8 rows, keeps 120, 150 and 170, sorts them newest first and returns two. This is a **scan**.

With 8 rows nobody notices. With 8 million the screen reads 8 million rows to show five. That answers the head of dispatch: the work grows with **everyone’s** tickets.

#### Step 2. Build a sorted copy

```sql
CREATE INDEX recent ON tickets(depot, opened DESC);
```

The database makes one entry for each row and sorts the entries by depot, then by opening time with the newest first.

| Entry | depot | opened | Points to rowid |
| ---: | ---: | ---: | ---: |
| 1 | 3 | 140 | 5 |
| 2 | 3 | 110 | 2 |
| 3 | 7 | 170 | 8 |
| 4 | 7 | 150 | 6 |
| 5 | 7 | 120 | 3 |
| 6 | 7 | 100 | 1 |
| 7 | 9 | 160 | 7 |
| 8 | 9 | 130 | 4 |

Now follow the question. Go to the first entry for depot 7, which is entry 3. It holds 170, so keep it. Entry 4 holds 150, so keep that too. Two rows are enough, so stop. The database read 2 entries in place of 8 rows, and it had nothing to sort.

#### Step 3. See how it finds the starting entry

How did the database land on entry 3 without reading entries 1 and 2? It stores the entries in **pages**, which are fixed-size blocks of the file. Above them sits a small page that says which range each lower page holds. Large indexes repeat this in more layers. The structure is called a **B-tree**.

```mermaid
flowchart TD
    Top[Start page lists the ranges] --> A[Page with depot 3 entries]
    Top --> B[Page with depot 7 entries]
    Top --> C[Page with depot 9 entries]
    B --> Row8[Read 170]
    B --> Row6[Read 150]
```

The diagram shows the start page pointing to three lower pages, one for each depot in our small table. The search picks the page for depot 7 and reads two entries there. It never opens the other two.

The layers are what make this work at scale. Suppose each page can hold 100 entries. One layer reaches 100 entries, two layers reach 100 × 100 = 10,000, and three reach 1,000,000. Finding a starting point among a million entries then takes three page reads.

#### Step 4. Ask the database which route it chose

Put `EXPLAIN QUERY PLAN` in front of a query. SQLite describes the plan and does not run the query. These are the exact lines for our question.

| Index present | Plan lines |
| --- | --- |
| None | `SCAN tickets` and `USE TEMP B-TREE FOR ORDER BY` |
| `(depot, opened DESC)` | `SEARCH tickets USING COVERING INDEX recent (depot=? AND opened>?)` |

Read the lines one word at a time.

- `SCAN` means it will read everything from one end to the other.
- `SEARCH` means it will go to a starting point and read only a part.
- `USE TEMP B-TREE FOR ORDER BY` means the rows come out in the wrong order, so it must sort them in a temporary structure.
- `(depot=? AND opened>?)` lists the conditions the index can use to narrow the search. SQLite prints `>` here even when you wrote `>=`.

The wording changes between SQLite versions, and other databases use other words. Look for the same three facts in any of them: how much it reads, whether it sorts and which index it uses.

#### Step 5. Choose the column order

The same columns in another order make a different index. To see the effect, use the 50,000 tickets of the [worked example](#worked-example) and ask for the newest five at depot 7 from 49,000 onward. SQLite can report how many small internal steps a query took. Fewer steps means less work, and the count does not depend on how busy your computer is.

| Index | What the plan does | Steps |
| --- | --- | ---: |
| None | Scans 50,000 rows, then sorts | 151,093 |
| `(depot)` | Finds depot 7, looks up each of its rows, then sorts | 2,597 |
| `(opened)` | Walks back in time through every depot, looking up each row to check its depot | 2,497 |
| `(opened DESC, depot)` | Walks back in time through every depot, checking the depot inside the index | 2,003 |
| `(depot, opened DESC)` | Goes to depot 7 and reads five entries | 43 |

The counts are from SQLite 3.49. Yours may differ a little, and the order should be the same. Two rules explain the last line.

1. **Columns you compare with `=` come first.** All of depot 7 then sits together.
2. **The column you sort by, or compare with `>` or `<`, comes next.** Inside depot 7 the entries are already in time order.

The word `DESC` matters less than the order of the columns. SQLite can read an index backward, and `(depot, opened)` also takes 43 steps here.

#### Step 6. Count what the index does not give you

Our question asks only for `opened`, and the index holds `opened`. The table is never touched. That makes `recent` a **covering index** for this query, and the plan says so.

Now ask for `note` as well. The entry for 170 does not contain a note. It points to row 8, so the database makes a second trip to the table, and another to row 6. For two rows that is nothing. For a report that returns every ticket with its note, it would mean 8 entries plus 8 trips, where a plain scan reads 8 rows once. When a query needs most of the table, a scan is often the right plan, and the planner will choose it.

## Worked example

Number 50,000 opening times from 0 to 49,999. Assign each to a depot using its final two digits. Depot 7 therefore has openings at 7, 107, 207 and so on.

The dispatcher asks for the newest five openings at depot 7 with times of at least 49,000. Before you read on, predict the five times and how many rows match the filter.

1. **Find the matches.** Depot 7’s times end in 07. From 49,000 upward they are 49,007, 49,107 and so on to 49,907, in steps of 100. That is ten rows.
2. **Order and cut.** Reading the newest first and stopping at five returns **49,907, 49,807, 49,707, 49,607 and 49,507**.
3. **Without an index.** The plan says `SCAN`. The database checks 50,000 rows, keeps ten, sorts them and returns five.
4. **With `recent`.** Read `(depot, opened DESC)` as a two-part address. First seek the group where depot equals 7. Within that group the newest time appears first. After reading five matches the database can stop, because later entries cannot be newer. It never looks at the other five matches.
5. **Compare the answers.** Both plans must return the same five times. An index may change the speed of a query. It must never change the result.

```mermaid
sequenceDiagram
    participant S as Dispatch screen
    participant P as Planner
    participant I as Index recent
    S->>P: Newest five for depot 7
    P->>I: Go to depot 7
    I-->>P: 49907 then 49807 then 49707
    I-->>P: 49607 then 49507
    P-->>S: Five times and stop
```

The diagram follows the indexed route. The screen asks for five tickets. The planner sends the search to depot 7 in the index, which hands back times from the newest down. After the fifth the search stops. The table does not appear, because the index covers this query.

The program below captures the plan and the rows, creates the index, captures both again and compares them. It also checks a depot that does not exist, which must return nothing.

These pieces of Python may be new to you.

| Code | What it means |
| --- | --- |
| `((n % 100, n) for n in range(50000))` | Produce 50,000 pairs, one at a time: `(0, 0)`, `(1, 1)` and so on. Each pair is one row, a depot and a time |
| `db.executemany(sql, pairs)` | Run the same `INSERT` once for each pair |
| `?` in the SQL and `args` | Each `?` is a gap. The values in `args` fill the gaps in order, so the same query can ask about another depot |
| `r[-1] for r in ...` | Take the last item of each row. SQLite puts the readable plan text in the last column |
| `" ".join(details)` | Join the plan lines into one piece of text, with a space between them |
| `before, baseline = capture()` | `capture` returns two values. Give each one its own name |
| `(49907,)` | A row with one column. The comma tells Python that it is a row, not a number in brackets |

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

The plan names the strategy. It does not measure time. Measure elapsed time separately, on a copy of real data, with the real number of users. Remember the other side as well: each future insert also maintains an index entry.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Putting the sort column before the `=` column | The search walks through every depot to find one | Put `=` columns first, then the sort or range column |
| Creating one index for each column | With separate indexes on `depot` and `opened`, SQLite picks one of them and still sorts. Every insert now maintains both | Build one index for the whole question |
| Wrapping the column in a function, as in `WHERE lower(ref) = 'ab7'` | An index on `ref` is sorted by `ref`, so it cannot be used and the plan shows a scan | Store the value in one form, or index the expression `lower(ref)` |
| Testing on ten rows | Every plan is fast and the slow one ships | Load as many rows as the customer has, with the same mix of values |
| Reading the plan and skipping the results | A "faster" rewrite quietly returns different rows | Compare the full result before and after |

## Field case

### Index only the open queue

Dispatch runs a live queue every ten seconds. The depot has a million tickets, of which 8,000 are open. Auditors run a separate historical search once a month. Storage is tight. Do both views need an index containing every ticket?

A **partial index** keeps entries only for rows matching a condition. The open queue represents 0.8% of the table, so an open-only index would hold 8,000 entries. That ratio predicts entry count. Actual file size also depends on how the database stores keys and pages.

Try this variation in a fresh copy of the example, immediately before `db.close()`. `ALTER TABLE` adds a column to the table and `UPDATE` changes rows that are already there. Mark the final 400 tickets open, then build the smaller index.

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

### 1. Basic · Explain a query that never opens the table

This report asks only for opening times. Why might the database answer from the index without reading each full ticket?

<details>
<summary>Check your answer</summary>

The index already stores both depot and opening time. They supply the filter, ordering and all requested output. This is called a covering index for this query.

</details>

### 2. Intermediate · Try an all-depot timeline

Allow 7 minutes. Work in the `demo.py` you saved from the worked example.

1. In a scratch copy insert `print(before, after)` immediately after `after, indexed = capture()`. Run the original script and note where it searches or sorts.
2. In the same copy, just before `db.close()`, add `query = "SELECT opened FROM tickets WHERE opened>=? ORDER BY opened DESC LIMIT 5"` and then `args = (49000,)` on its own line.
3. Add `print(capture())` after those two lines. Run again and compare the all-depot plan with the first two. Write down which timestamps you expect when you drop the depot filter.

<details>
<summary>Check your work</summary>

The all-depot result starts at 49999 and ends at 49995. Each depot has its own time order. A global timeline can require a separate sort. Inspect the local plan for a temporary sorting structure. Plan wording varies across SQLite versions. On SQLite, `USE TEMP B-TREE FOR ORDER BY` indicates an extra sorting step. Keep the comma in `(49000,)` so Python passes one parameter as a tuple.

</details>

### 3. Advanced · Serve three screens with two indexes

Allow 45 to 60 minutes. Use Python and its built-in SQLite.

The courier’s ticket table has grown, and three screens read from it. Tickets are saved all day, so the database owner allows **at most two new indexes** and wants to see what each one costs. A colleague has already suggested indexing every column that appears in a `WHERE`.

| Screen | How often | Question |
| --- | --- | --- |
| Queue | Every ten seconds, per dispatcher | The newest five open tickets for one depot, with their notes |
| Lookup | A few hundred times a day | One ticket by its reference, in any mix of capitals |
| Monthly | Once a month, at night | The number of tickets for each depot |

Start from this data. It has 60,000 tickets, of which 1,600 are open. Depot 7 has 40 open ones.

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("""CREATE TABLE tickets(
    id INTEGER PRIMARY KEY, depot INTEGER, state TEXT,
    opened INTEGER, ref TEXT, note TEXT)""")
db.execute("BEGIN")
db.executemany("INSERT INTO tickets VALUES (?, ?, ?, ?, ?, ?)", (
    (n, n % 40, "open" if n % 500 < 40 and n % 3 == 0 else "closed",
     n, f"AB{n:06d}", f"note {n}") for n in range(60000)))
db.execute("COMMIT")

SCREENS = {
    "queue": ("""SELECT id, opened, note FROM tickets
                 WHERE depot = ? AND state = 'open'
                 ORDER BY opened DESC LIMIT 5""", (7,)),
    "lookup": ("SELECT id, note FROM tickets WHERE lower(ref) = ?", ("ab031007",)),
    "monthly": ("""SELECT depot, COUNT(*) FROM tickets
                   GROUP BY depot ORDER BY depot""", ()),
}


def work(sql, args=()):
    """Run a statement. Return its rows and the steps SQLite took."""
    steps = 0

    def tick():
        nonlocal steps
        steps += 1

    db.set_progress_handler(tick, 1)
    rows = db.execute(sql, args).fetchall()
    db.set_progress_handler(None, 0)
    return rows, steps
```

Six pieces of this code may be new.

| Code | What it means |
| --- | --- |
| `isolation_level=None` with `BEGIN` and `COMMIT` | Save all 60,000 rows as one unit, which is much faster than saving each one. [DAT-03](../DAT-03/README.md#how-it-works) explains this fully |
| `f"AB{n:06d}"` | Text with `n` filled in, padded with zeros to six digits. Ticket 31007 gets `AB031007` |
| `SCREENS` | A dictionary. Each screen’s name leads to its query and the values for its `?` gaps |
| `nonlocal steps` | Let the small function `tick` change the `steps` counter that belongs to `work` |
| `db.set_progress_handler(tick, 1)` | Ask SQLite to call `tick` after every internal step. This gives the step counts used in Step 5 |
| `lower(ref)` | SQL for the reference in small letters, so `AB031007` and `ab031007` match |

You will also need `PRAGMA page_count`. It is a SQLite command that returns one number, the pages in the database. Read it with `db.execute("PRAGMA page_count").fetchone()[0]`.

Do these things.

1. Write a `measure` function that prints the plan and the steps for each screen, the steps for inserting one open ticket at depot 7, and the size of the database from `PRAGMA page_count`.
2. Run it with no index. Then choose at most two indexes and run it again. Check that all three screens return exactly the same rows.
3. Write three sentences for the database owner: what you added, what you left alone and why, and what it costs.

Hand in the program, its output and the three sentences.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and SQLite 3.49. Put it below the starting code.

```python
def measure(title):
    print(title)
    results = {}
    for name, (sql, args) in SCREENS.items():
        plan = [r[-1] for r in db.execute("EXPLAIN QUERY PLAN " + sql, args)]
        results[name], steps = work(sql, args)
        print(f"  {name:8}{steps:>8} steps  {' + '.join(plan)}")
    _, insert = work("INSERT INTO tickets VALUES (60000, 7, 'open', 60000, 'AB060000', 'new')")
    db.execute("DELETE FROM tickets WHERE id = 60000")
    pages = db.execute("PRAGMA page_count").fetchone()[0]
    print(f"  one insert {insert} steps, database {pages} pages")
    return results


before = measure("No index")
db.execute("""CREATE INDEX open_queue ON tickets(depot, opened DESC)
              WHERE state = 'open'""")
db.execute("CREATE INDEX by_ref ON tickets(lower(ref))")
after = measure("Two indexes")
assert after == before, "an index must never change an answer"
print([row[0] for row in after["queue"]], after["lookup"], after["monthly"][0])
db.close()
```

```text
No index
  queue     183423 steps  SCAN tickets + USE TEMP B-TREE FOR ORDER BY
  lookup    240011 steps  SCAN tickets
  monthly   720540 steps  SCAN tickets + USE TEMP B-TREE FOR GROUP BY
  one insert 17 steps, database 593 pages
Two indexes
  queue         55 steps  SEARCH tickets USING INDEX open_queue (depot=?)
  lookup        16 steps  SEARCH tickets USING INDEX by_ref (<expr>=?)
  monthly   720540 steps  SCAN tickets + USE TEMP B-TREE FOR GROUP BY
  one insert 34 steps, database 845 pages
[59007, 58527, 56007, 55527, 53007] [(31007, 'note 31007')] (0, 1500)
```

Your step counts may differ by version. A correct result has these features.

- **The queue uses a partial index.** The field case introduced it. Each choice below was run on the same data.

  | Index for the queue | Steps | Pages added |
  | --- | ---: | ---: |
  | `(depot, opened DESC)` | 916 | 191 |
  | `(depot, state, opened DESC)` | 56 | 294 |
  | `(depot, opened DESC) WHERE state = 'open'` | 55 | 8 |

  The first one reaches depot 7 and then steps over closed tickets until it has found five open ones. The other two are equally quick, and the partial index is far smaller. A page here is 4,096 bytes, so 8 pages is 32 KB and 294 pages is about 1.2 MB.
- **The lookup indexes the expression.** An index on plain `ref` leaves the plan at `SCAN` and 240,011 steps, because the query asks about `lower(ref)`.
- **The monthly count still scans.** It needs every ticket, and it runs once a month at night. An index would not spare it from reading 60,000 entries.
- **The insert doubles from 17 to 34 steps.** A closed ticket would cost less, because it has no entry in `open_queue`.
- **The rows match.** Without the `assert`, a mistyped condition in the partial index could go unnoticed.

For the database owner: "I added a small index on open tickets for the queue and one on the lowercase reference for the lookup. I left the monthly count alone, because it has to read every ticket anyway. Saving an open ticket now takes about twice the database steps, and the file grew by about 1 MB, so please measure save time at your busiest hour before we release."

A reviewer would ask what happens when a dispatcher closes a ticket, since that removes an entry from `open_queue`. They would also ask whether 1,600 open tickets is a normal day.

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

The sentence makes a narrow claim on purpose. A plan on a laptop shows the route, and the customer’s live traffic decides whether the route is worth its price. Say which query was tested, on how many rows, and that both plans returned the same tickets. The dispatcher’s team owns the definition of a fast enough screen. The database owner decides when the index is built.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Find the query before you find the index.** On a real system you rarely know which query is slow. PostgreSQL has an extension called [`pg_stat_statements`](https://www.postgresql.org/docs/current/pgstatstatements.html) that adds up calls and time for every statement. Start with the statements that use the most total time. A 20 ms query that runs a million times a day matters more than a 5 second report that runs once.

**Ask for the actual numbers.** SQLite’s `EXPLAIN QUERY PLAN` shows only an intention. Server databases can also run the query and report what happened.

| Database | Command | What to compare |
| --- | --- | --- |
| SQLite | `EXPLAIN QUERY PLAN` | `SCAN` or `SEARCH`, and any temporary B-tree |
| PostgreSQL | [`EXPLAIN (ANALYZE, BUFFERS)`](https://www.postgresql.org/docs/current/using-explain.html) | Estimated rows against actual rows, and pages read |

In PostgreSQL, `EXPLAIN ANALYZE` really executes the statement. Wrap an `UPDATE` or `DELETE` in a transaction and roll it back. A `Seq Scan` line is PostgreSQL’s name for reading the whole table.

**The planner works from estimates.** It keeps **statistics**, which are summaries of each column such as how many values are missing. In PostgreSQL a command called [`ANALYZE`](https://www.postgresql.org/docs/current/sql-analyze.html) builds them. On a large table it reads a random sample of rows. The server also runs it on its own as data changes. If the estimate is far from the truth, the planner can pick a poor route. When estimated and actual rows in a plan differ a hundredfold, look at the statistics before you add an index.

**Building an index can block people.** A plain `CREATE INDEX` in PostgreSQL locks out writes to the table until it is done. [`CREATE INDEX CONCURRENTLY`](https://www.postgresql.org/docs/current/sql-createindex.html) lets writes continue. It takes longer, and a failed build leaves an unusable index that you must drop. [DAT-09](../DAT-09/README.md) teaches how to change a live database in safe stages.

**Rules soften as databases improve.** PostgreSQL 18 added a **skip scan**, which can sometimes use an index when the query leaves out its first column. It works best when that column has few different values. Treat column order as the starting rule, then read the plan on the customer’s version.

**Where this lesson’s version breaks.** One user, one query and a table in memory hide a great deal. Real pages come from disk or from a cache. Many queries compete. Unused indexes pile up over the years, so teams review them and remove those that no query reads.

### A real case

On 19 February 2026 Clerk, a company that provides sign-in for other companies' applications, had an outage caused by a query plan. Its [postmortem](https://clerk.com/blog/2026-02-19-system-outage-postmortem) gives the timeline.

Nobody had changed the query or the index. PostgreSQL ran its routine automatic `ANALYZE`, which looks at a sample of rows. One column was empty in 99.9996% of rows. The sample happened to contain only empty values, so the planner concluded that the column was always empty. It chose a new plan that expected to find no filled values. There were more than 17,000. Engineers call a sudden change like this a **plan flip**.

The query ran often, so those extra rows took up nearly all of the database’s capacity. Requests queued, and more than 95% of traffic was turned away with status 429, which means "too many requests".

The team first suspected one customer whose traffic had jumped at the same moment. They blocked that traffic and nothing improved. The jump turned out to be that customer’s software retrying after Clerk’s own failures. About seventy minutes after the incident was reported, the team identified the plan as the cause. They ran `ANALYZE` again by hand, the old plan returned and the database began to recover.

Afterward the team raised the sample size for that table and rewrote the query so that the planner’s choice was predictable. They also began adding an alert for plan flips.

Take three things from it. A plan is a decision the database makes again and again, and it can change while your code stays still. A very lopsided column is a warning sign, because a sample can miss the rare values. And when a database slows down suddenly, compare today’s plan with yesterday’s before you blame the traffic.

### Project task

Build a small plan review for a photo archive. It takes 60 to 90 minutes and needs only Python and the SQLite that ships with it. The scenario is fictional.

Tarnbrook Archive keeps 40,000 photos in 50 collections. Volunteers complain about two pages. One shows the newest 20 photos in a collection. The other shows the 20 oldest photos that still need a caption, which is about one photo in a hundred. The director also runs a yearly count of photos by collection.

1. **Build the basic version.** Create `photos` with an ID, a collection, the time it was taken and a caption that may be `NULL`. Fill it with a fixed random seed, for example `random.Random(7)`, so that every run makes the same photos. Write the three queries. End every `ORDER BY` with the ID, so that photos taken at the same time always come out in the same order. Print each plan and its steps.
   *Acceptance check:* two runs print the same results. All three plans show a scan and a temporary B-tree.
2. **Extend it with at most two indexes.** Design one for each volunteer page. Record steps, pages and the cost of one insert, before and after.
   *Acceptance check:* neither page’s plan contains a temporary B-tree, and each takes less than a hundredth of the steps it took before. Your note explains why the caption page may still print the word `SCAN` and be quick.
3. **Harden it.** Put the plans under test with `unittest`. [ENG-05](../ENG-05/README.md#practice) shows how a `unittest` file works. Compare the results of an indexed copy and a plain copy for every collection, including one that does not exist. Then build a lopsided version in which one collection holds 90% of the photos, run `ANALYZE` and check the plans again. Open connections with `sqlite3.connect(":memory:", cached_statements=0)`. Python otherwise reuses prepared statements and can show you the old plan after an index is dropped.
   *Acceptance check:* `python3 -m unittest` passes on both versions of the data. When the test drops an index, the plan check fails and names the page that lost its index.

This prepares you for [CAP-02](../CAP-02/README.md), where you compare two ways of finding an answer and must prove that the results agree.

### Keep learning

- [Query Planning](https://www.sqlite.org/queryplanner.html) in the SQLite documentation. A picture-by-picture explanation on a table of fruit prices, from no index to a covering index. The best next read for a Basic or Intermediate reader.
- [EXPLAIN QUERY PLAN](https://www.sqlite.org/eqp.html) in the SQLite documentation. The meaning of every line you saw in this lesson, with a warning that the format may change. Suits an Intermediate reader.
- [Multicolumn Indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html) in the PostgreSQL manual. One page that states the column order rule from Step 5 exactly and explains when a skip scan can bend it. Suits an Intermediate reader.
- [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) in the PostgreSQL manual. Start with the first section to learn cost and row estimates, then read the part on `EXPLAIN ANALYZE`. Suits an Intermediate or Advanced reader.
- [Running 10 Million PostgreSQL Indexes in Production](https://www.heap.io/blog/running-10-million-postgresql-indexes-in-production). An analytics company explains why it creates a partial index for every event its customers define, and what that costs. Suits an Advanced reader.
- [HypoPG](https://github.com/HypoPG/hypopg), an open-source PostgreSQL extension. It lets you pretend an index exists and see whether the planner would use it, before you pay to build it. Suits an Advanced reader.

## Sources

- [PostgreSQL 18, partial indexes](https://github.com/postgres/postgres/blob/REL_18_0/doc/src/sgml/indices.sgml#L841-L926) shows why a query must guarantee the index condition before that index can supply every result.
- [PostgreSQL 18, index guidance](https://github.com/postgres/postgres/blob/REL_18_0/doc/src/sgml/indices.sgml) explains leading equality keys, range searches and maintenance overhead for B-tree indexes. The [PostgreSQL 18 release notes](https://www.postgresql.org/docs/18/release-18.html) record the skip scan.
- [SQLite query plan tests](https://github.com/sqlite/sqlite/blob/version-3.50.4/test/eqp.test) show scan, search and covering-index output.
- [SQLite, EXPLAIN QUERY PLAN](https://www.sqlite.org/eqp.html), [Partial Indexes](https://www.sqlite.org/partialindex.html) and [CREATE INDEX](https://www.sqlite.org/lang_createindex.html) define the plan wording, indexes with a condition and indexes on expressions.
- [PostgreSQL, Statistics Used by the Planner](https://www.postgresql.org/docs/current/planner-stats.html) and [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) describe statistics, estimated rows and actual rows. [ANALYZE](https://www.postgresql.org/docs/current/sql-analyze.html) describes the random sample and the automatic runs. [CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) describes concurrent builds, and [`pg_stat_statements`](https://www.postgresql.org/docs/current/pgstatstatements.html) describes query totals.
- [Postmortem: Clerk System Outage (February 19, 2026)](https://clerk.com/blog/2026-02-19-system-outage-postmortem) is the source for the real case and its figures.

---

[← Windows, time series and cohorts](../DAT-04/README.md) · [Data and SQL](../../topics/DAT.md) · [Data quality and schema evolution →](../DAT-06/README.md)
