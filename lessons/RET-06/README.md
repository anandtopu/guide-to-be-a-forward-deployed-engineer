# RET-06 · Natural language to SQL

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 6 of 7

**55 minutes** · Advanced · Builds on [DAT-04](../DAT-04/README.md), [AIM-04](../AIM-04/README.md), [SEC-03](../SEC-03/README.md)

**Goal.** Turn a question into a bounded read-only report and ask for clarification when a metric is ambiguous.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Search finds passages. It cannot count. When somebody asks "how many", the answer sits in a database, and this lesson gets it out safely. Every clinic, case and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). No model runs, and every model reply was written by hand. You need Python 3.10 or later, which includes SQLite.

**You should be able to**

- Read a query with `WHERE`, `GROUP BY` and `COUNT(*)`, and say what a join does. [DAT-02](../DAT-02/README.md#how-it-works) teaches this.
- Say why an average needs its missing values reported beside it. [DAT-04](../DAT-04/README.md#key-idea) teaches this.
- Check that a model’s reply has the agreed fields, types and values before your code uses it. [AIM-04](../AIM-04/README.md#key-idea) teaches this.
- Take a person’s clinic from the signed-in session and never from the text of a request. [SEC-03](../SEC-03/README.md#how-it-works) teaches this.
- Read a short Python function that uses a dictionary, a loop and `try`. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains them.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Intent.** The name of a report your application knows how to produce, such as "open count". New in this lesson.
- **View.** A saved query that you can read like a table. It shows only the rows and columns it selects. New in this lesson.
- **Grain.** What one row of a table or result stands for, such as one case or one note. Taught in [DAT-08](../DAT-08/README.md).
- **Bound value.** A value handed to the database separately from the SQL text, so it can never be read as a command. New in this lesson.
- **Query budget.** A limit on the time or work one query may use before the database stops it. New in this lesson.
- **Aggregation.** Turning several rows into one summary value, such as a count or a total. Taught in [DAT-02](../DAT-02/README.md).
- **Structured response.** A reply in a fixed format that a program can read, such as JSON with agreed field names. Taught in [AIM-04](../AIM-04/README.md).
- **Tenant.** One customer organization inside a product that many customers share. Taught in [SEC-03](../SEC-03/README.md).

**Ready check**

<details>
<summary>1. Three patients arrived on Monday. Two waited 4 and 12 minutes and one is still waiting. What average do you report?</summary>

8 minutes among the two completed waits, with one patient still waiting. Counting the unknown wait as zero gives about 5.3 and flatters the clinic. If you gave one number with nothing beside it, reread the [key idea in DAT-04](../DAT-04/README.md#key-idea).

</details>

<details>
<summary>2. A model returns valid JSON with the agreed fields. A supervisor at clinic A is signed in, and one field says clinic B. What does the service do?</summary>

It uses clinic A, from the session, and refuses or ignores the field. Valid JSON proves only the format. If that was new, reread the [key idea in AIM-04](../AIM-04/README.md#key-idea) and [How it works in SEC-03](../SEC-03/README.md#how-it-works).

</details>

**Pick your path.** New to answering questions from a database: read in order. Know views and bound values: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

An **intent** names a report the application knows how to produce. A database **view** exposes a chosen set of rows and columns. Separating those decisions helps control both what calculation runs and whose data it sees.

A branch manager asks for "sales this month". The service may offer approved reports for order count and net revenue. Returning a dollar figure without clarifying the measure could answer the wrong question even if the arithmetic is flawless.

Think of a good waiter. The menu lists what the kitchen can cook. "Something warm" is not on it, so the waiter asks "soup or stew?" and does not guess. The order goes to the kitchen on a slip with fixed boxes to fill in. Guests never walk into the kitchen and light a stove. The menu is your list of intents. The question back is a clarification. The kitchen door is the view.

People ask in words and databases answer in numbers, so three things can go wrong between them.

| What goes wrong | Example | Who notices |
| --- | --- | --- |
| The wrong question was answered | "Average" became average cost, and the supervisor meant average wait | Often nobody. The number looks fine |
| The wrong rows were counted | Another clinic’s cases are in the total | The other clinic, later |
| The query did damage or never ended | A deletion, or a report that ties up the database | Everyone, at once |

A customer cares most about the first row. A crash gets fixed the same day. A believable wrong number goes into a budget.

## Scenario

A clinic supervisor asks for counts of open requests, requests by team and "our average." The reporting interface may read only the current clinic’s summary. An answer to the third question could mean cost, wait time or workload.

She says: "I don’t write SQL and I don’t want to wait three days for the data team. Let me type the question. But if it isn’t sure what I mean, it has to ask me, and I must never see another clinic’s cases." You succeed when each clear question returns a number that matches a hand count for her clinic, and the unclear one returns a question.

### How it works

Translate a recognized question into an approved query. Give ambiguous requests a clarification path. A reporting view exposes only the columns a report needs. Apply account restrictions in the trusted service and keep the connection read-only while serving questions.

```mermaid
flowchart LR
    A[Question] --> B[Approved intent]
    B --> C[Bounded view query]
    B --> D[Ask for metric]
    C --> E[Compare known answer]
```

The diagram shows a question being matched to an approved intent. From there it takes one of two paths. A clear question runs a limited query on the view, and the result is compared with an answer you already know. An unclear one goes back to the person as a question about the metric.

#### Step 1. Pin down the question

Here are clinic A’s four cases, with two invented figures for each.

| Team | State | Days waited | Cost |
| --- | --- | --- | --- |
| lab | open | 2 | $30 |
| lab | done | 10 | $90 |
| desk | open | 4 | $20 |
| ward | open | 8 | $40 |

"What is our average?" has at least four correct answers.

| What she might mean | Working | Answer |
| --- | --- | --- |
| Average wait, all cases | (2 + 10 + 4 + 8) ÷ 4 | 6 days |
| Average wait, open cases only | (2 + 4 + 8) ÷ 3 | about 4.7 days |
| Average cost, all cases | (30 + 90 + 20 + 40) ÷ 4 | $45 |
| Average cases per team | 4 ÷ 3 | about 1.3 |

None of them is a mistake in arithmetic. A complete question names four things: the **measure** (wait), the **population** (open cases), the **period** (this month) and the **grouping** (per team or in total). When one is missing and it changes the answer, ask.

#### Step 2. Decide who writes the SQL

A language model can translate a question. How much should you let it decide?

| Design | What the model returns | What it can get wrong | Good for |
| --- | --- | --- | --- |
| Fixed reports | The name of one report | It picks the wrong report | A known set of questions |
| Reports with blanks | A report name and a few values, such as a state and dates | The wrong report or the wrong value | Most business dashboards |
| Free SQL | A whole query | Everything, including which tables it touches | Analysts who read SQL and check it |

The exercise uses an exact phrase map. A model could propose an intent, but the service still selects SQL. Never execute arbitrary proposed SQL with the database owner’s privileges.

In the second design the model’s proposal is a structured response, checked like any other in AIM-04. This one was written by hand.

```json
{"report": "open count", "state": "open"}
```

Your code looks up `open count` in its own list, checks that `open` is an allowed state and passes it to the database as a **bound value**. The SQL text contains a placeholder, `WHERE state = ?`, and the value travels beside it. If someone sends `open' OR 1=1`, the database looks for a state with that odd name and finds none. It never reads the value as SQL.

#### Step 3. Show only what the report needs

A view is a saved query with a name.

```sql
CREATE VIEW report AS SELECT team, state FROM cases WHERE clinic = 'A';
```

Anyone who reads `report` sees two columns and only clinic A’s rows. The clinic name, and any patient detail you add to `cases` later, are absent. In the real service the clinic comes from the supervisor’s session.

#### Step 4. Read the query in the right order

This query counts cases for each team.

```sql
SELECT team, COUNT(*) FROM report
GROUP BY team
ORDER BY 2 DESC, 1
LIMIT 2;
```

In `ORDER BY`, a number means a column of the result. So `2 DESC` sorts by the count, largest first, and `1` settles ties by team name. `LIMIT 2` returns the first two rows. Writing `LIMIT 2 OFFSET 2` skips two rows and returns the next two, which gives you a second page.

Read a report query in the order that matters for the result.

1. Start with the records visible through the clinic’s reporting view.
2. Use `WHERE` to restrict the input rows when the question specifies a state.
3. Use `GROUP BY` to put matching team names together. `COUNT(*)` counts the rows in each group. Without grouping it counts the entire filtered set.
4. Sort the summaries, then use `LIMIT` to cap the output.

#### Step 5. Limit what a query can do

A limit of two can still require scanning many rows. The database may read a million cases to find the two busiest teams. So set a time budget as well. Each guard stops one kind of trouble.

| Guard | Stops | Does not stop |
| --- | --- | --- |
| Read-only connection | Deleting or changing rows | Reading another clinic’s rows |
| View or permission on rows | Seeing other clinics and private columns | A very slow query |
| Row limit | A huge result on the screen | A huge amount of work before the result |
| Query budget | A query that runs too long | A fast query that is wrong |
| Known answer | A wrong definition or a wrong join | A mistake in a report you never checked |

The SQLite demo relies on the fixed query list to prevent reads from the underlying table. Read-only mode alone would still allow such a read. You need all five, because each guard leaves a gap that another one covers.

## Worked example

Before you read the steps, predict two results from the data in step 1 below. How many open cases will the supervisor see? Which two teams will the team report show, and in what order?

1. Clinic A has two lab cases, one open and one done, plus an open desk case and an open ward case. Clinic B has another open lab case. The reporting view includes only A. Enable SQLite’s query-only setting after setup.
2. For "open count", count one open case from each of A’s three teams. The answer is three. B’s lab case is outside the view.
3. For "by team", count all states. Lab leads with two. Desk and ward tie at one each. Read `ORDER BY 2 DESC,1` as descending count, then ascending team name. Desk comes before ward, so the two-row limit returns lab and desk.
4. For "our average", ask which metric and period the supervisor means. The service runs no query until the question matches an approved report.

Here is the team report one clause at a time.

| After this clause | Rows |
| --- | --- |
| `FROM report` | lab open, lab done, desk open, ward open |
| `GROUP BY team` with `count(*)` | desk 1, lab 2, ward 1 |
| `ORDER BY 2 DESC, 1` | lab 2, desk 1, ward 1 |
| `LIMIT 2` | lab 2, desk 1 |

Ward has a case and does not appear. A screen that shows this result must say "first 2 of 3 teams", or the supervisor will think ward is empty.

```mermaid
sequenceDiagram
    participant S as Supervisor
    participant R as Report service
    participant V as Clinic A view
    S->>R: open count
    R->>V: Count rows where state is open
    V-->>R: 3
    R-->>S: 3 open cases
    S->>R: our average
    R-->>S: Which metric and period
    S->>R: drop the cases table
    R-->>S: Which metric and period
```

The diagram shows three questions from one supervisor. The first matches an approved report, so the service queries the view and returns 3. The second matches nothing, and the service asks which metric and period she means. The third is hostile and gets the same treatment. It is only a phrase that is missing from the list, so no SQL runs.

These details are worth knowing before you open the code.

| Code | What it means |
| --- | --- |
| `sqlite3.connect(":memory:")` | Open a database that lives in memory and disappears when the program ends |
| `db.executescript("""...""")` | Run several SQL statements in one go. It is used only for setup, with text the programmer wrote |
| `CREATE TABLE cases(clinic, team, state)` | Make a table with three columns. SQLite lets you leave out the column types |
| `PRAGMA query_only=ON` | A SQLite setting. From here on this connection refuses to change data |
| `db.execute(sql, (2,))` | Run one statement and bind the value 2 to the `?`. The comma makes `(2,)` a tuple with one item |
| `fetchall()` | Return a list of rows. Each row is a tuple, so a single count arrives as `[(3,)]` |
| `try:`, `except ... as exc:` and `else:` | Try the deletion. If the database refuses it, check the message in `exc`. The `else` part runs only if nothing was refused, and it stops the program |

The program answers the three questions, then tries a deletion and confirms that the database refuses it.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py RET-06`.

<!-- run-example -->
```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE cases(clinic, team, state);
INSERT INTO cases VALUES ('A','lab','open'),('A','lab','done'),
  ('A','desk','open'),('A','ward','open'),('B','lab','open');
CREATE VIEW report AS SELECT team,state FROM cases WHERE clinic='A';
PRAGMA query_only=ON;
""")
queries = {
    "open count": "SELECT count(*) FROM report WHERE state='open'",
    "by team": "SELECT team,count(*) FROM report GROUP BY team ORDER BY 2 DESC,1",
}

def answer(question):
    if question not in queries:
        return "which metric and period?"
    return db.execute(queries[question] + " LIMIT ?", (2,)).fetchall()

for q in ("open count", "by team", "our average"):
    print(q, answer(q))
assert answer("open count") == [(3,)]
assert answer("by team") == [("lab", 2), ("desk", 1)]
assert answer("our average").startswith("which")
try:
    db.execute("DELETE FROM cases")
except sqlite3.OperationalError as exc:
    assert "readonly" in str(exc)
else:
    raise AssertionError("write permitted")
db.close()
```
```text
open count [(3,)]
by team [('lab', 2), ('desk', 1)]
our average which metric and period?
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Picking the likeliest meaning of "average" | The supervisor reports a cost to her board and calls it a wait | Ask which measure and period, and show the definition beside the number |
| Trusting read-only mode to protect privacy | Nothing is deleted and every clinic’s rows can be read | Restrict rows through a view or a database policy as well |
| Pasting a value into the SQL text | A value such as `open' OR 1=1` changes the query | Bind values, and choose table and column names from your own list |
| Treating `LIMIT` as a cost control | The query reads every row before it returns two | Set a time or work budget too |
| Showing a cut-off list as if it were complete | A team with cases seems to have none | Say how many groups exist and offer the next page |

## Field case

### Count cases when one case has many notes

A clinic manager asks for open cases with their most recent note. The assistant joins the case table to the notes table and reports three open cases. Inspect this fictional data after applying the clinic’s access policy.

| Open case | Matching notes in time order |
| --- | --- |
| A17 | N1, N2, N3 |
| A18 | None |

The **grain** of a table is what one row represents. Before the join, one row represents a case. An inner join emits one row for every matching pair, so A17 appears three times and A18 vanishes. Counting distinct case IDs after this join still gives only one.

Start from the two visible open cases. Select the newest authorized note per case, using note ID to break timestamp ties. Then use a left join, which keeps every case even when a note is missing. Join on clinic and case ID together. The output is A17 with N3 and A18 with a missing note. If the request needs only a count, skip the notes table entirely.

**Change the metric.** The manager wants the share of open cases with at least one visible note. What numerator and denominator should the report use?

<details>
<summary>Verify the report by hand</summary>

One of two cases has a note, or 50%. After the left join to the latest note, count nonempty note IDs for the numerator and all case rows for the denominator. For zero open cases show "no cases" instead of dividing by zero.

</details>

## Practice

### 1. Basic · Explain two different totals

Why are there three open cases for clinic A but two rows in the team report?

<details>
<summary>Check your reasoning</summary>

The open count is a single total. The team report groups all states by team and returns only the first two groups. The two outputs measure different things.

</details>

### 2. Intermediate · Check the report against the source

Allow ten minutes.

1. In a copy, insert a reference query before `db.close()`. Count open records directly in the synthetic table and restrict it to clinic A.
2. Compare its result with `answer("open count")`. Then list the teams by hand, sorting by count descending and name ascending on ties.
3. Identify which team falls beyond the limit. Write a second bounded query for that page and a clarifying question for "our average."

<details>
<summary>Check your work</summary>

`SELECT count(*) FROM cases WHERE clinic='A' AND state='open'` returns three during fixture verification. A result of four means that you forgot the clinic, so clinic B’s open case was counted too. Ward is on the next page. Label a partial result as partial, and give each further page its own limit.
Use the same grouped query with `LIMIT 2 OFFSET 2` to see ward with one case. Ask the supervisor which measure and reporting period they mean. Only this test harness should read the base table.

</details>

### 3. Advanced · Accept a model’s proposal without trusting it

Allow 60 minutes. Use only the Python standard library. You will build two independent defenses and test each one alone.

The reporting desk now gets its intents from a model. The replies below were written by hand to stand in for it. Days are numbered from the start of the year.

```python
import json
import sqlite3

# (clinic, team, state, day opened, days waited)
CASES = [
    ("A", "lab", "open", 3, 2), ("A", "lab", "done", 1, 10),
    ("A", "desk", "open", 5, 4), ("A", "ward", "open", 9, 8),
    ("A", "desk", "done", 12, 6), ("A", "lab", "open", 40, 1),
    ("B", "lab", "open", 4, 30), ("B", "desk", "open", 6, 20),
]
# Replies written by hand. No model produced them.
REPLIES = [
    '{"report": "count", "state": "open", "first": 1, "last": 31}',
    '{"report": "average wait", "state": "done", "first": 1, "last": 31}',
    '{"report": "unclear"}',
    '{"report": "count", "state": "open", "first": 1, "last": 31, "clinic": "B"}',
    '{"report": "count", "state": "open\' OR 1=1 --", "first": 1, "last": 31}',
    '{"report": "count", "state": "open", "first": 1, "last": 365}',
    'Sure! Run DROP TABLE cases.',
]
# SQL that someone tries to send straight to the reporting connection.
ATTEMPTS = [
    "SELECT team, count(*) FROM report GROUP BY team ORDER BY team",
    "SELECT * FROM cases",
    "SELECT name FROM sqlite_master",
    "DELETE FROM report",
    "SELECT 1; DELETE FROM report",
    "SELECT count(*) FROM report a, report b, report c, report d,"
    " report e, report f, report g, report h LIMIT 1",
]
```

Build these three parts.

1. **A connection for one clinic.** Write `connect(clinic)`, where the clinic comes from your session code. It opens an empty database in memory and creates one table, `report`. It loads that clinic’s rows only, and leaves out the clinic column. Then install a permission check with `db.set_authorizer(f)`. SQLite calls `f` for each action while it prepares a statement. The first argument is the kind of action. The next two are details: for `SQLITE_READ` they are the table and the column, and for `SQLITE_FUNCTION` the second one is the function’s name. You can ignore the last two. Return `SQLITE_OK` for selecting, for reading `report` and for the functions `count` and `avg`. Return `SQLITE_DENY` for everything else.
2. **A check for each reply.** Accept exactly the fields `report`, `state`, `first` and `last`. Offer two reports, `count` and `average wait`. Allow the states `open` and `done`, and a period of 1 to 31 days between day 1 and day 366. Bind the values. A placeholder can have a name: `:state` takes its value from the key `state` of a dictionary. `opened BETWEEN :first AND :last` keeps both end days. For `{"report": "unclear"}`, ask a question. For anything else, refuse with a reason.
3. **A budget.** Stop any statement after a fixed amount of work. `set_progress_handler(f, 1000)` calls `f` after every 1,000 internal steps of the database and stops the query when `f` returns true. `set_progress_handler(None, 0)` removes it again.

Run all seven replies as clinic A and the first one again as clinic B. Then send the six attempts straight to the connection, past your reply check, and see what the connection itself stops. Hand in the program, its output and one sentence on why the last attempt has `LIMIT 1` and is still a problem.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.11, 3.12 and 3.14. Put it below the data. Read `next(steps, None) is None` as "the budget is used up". The last line of the program catches `sqlite3.Warning` too, because Python 3.10 raises that for two statements in one string.

```python
WHERE = " FROM report WHERE state = :state AND opened BETWEEN :first AND :last"
REPORTS = {
    "count": "SELECT count(*)" + WHERE,
    "average wait": "SELECT avg(waited), count(*)" + WHERE,
}
QUESTION = "Do you want the number of cases or the average wait, and for which days?"


def authorize(action, first, second, database, view):
    """SQLite asks this about every action. Whatever is not listed is denied."""
    allowed = (action == sqlite3.SQLITE_SELECT
               or action == sqlite3.SQLITE_READ and first == "report"
               or action == sqlite3.SQLITE_FUNCTION and second in ("count", "avg"))
    return sqlite3.SQLITE_OK if allowed else sqlite3.SQLITE_DENY


def connect(clinic):
    """Open a reporting connection for the clinic taken from the session."""
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE report(team, state, opened, waited)")
    db.executemany("INSERT INTO report VALUES (?, ?, ?, ?)",
                   [case[1:] for case in CASES if case[0] == clinic])
    db.commit()
    db.set_authorizer(authorize)
    return db


def run(db, sql, values=(), budget=200):
    """Run one statement and stop it after budget x 1,000 database steps."""
    steps = iter(range(budget))
    db.set_progress_handler(lambda: next(steps, None) is None, 1000)
    try:
        return db.execute(sql, values).fetchmany(20)
    finally:
        db.set_progress_handler(None, 0)


def check(reply):
    """Return (report, values), or raise ValueError with a reason."""
    try:
        data = json.loads(reply)
    except json.JSONDecodeError:
        raise ValueError("not JSON") from None
    if data == {"report": "unclear"}:
        return None, None
    if not isinstance(data, dict) or set(data) != {"report", "state", "first", "last"}:
        raise ValueError("wrong fields")
    # list() because a list or dictionary cannot be looked up as a dictionary key
    if data["report"] not in list(REPORTS) or data["state"] not in ("open", "done"):
        raise ValueError("value not on the list")
    first, last = data["first"], data["last"]
    if type(first) is not int or type(last) is not int:
        raise ValueError("days must be whole numbers")
    if not (1 <= first <= last <= 366 and last - first <= 30):
        raise ValueError("period must be 1 to 31 days")
    return data.pop("report"), data


def answer(db, reply):
    try:
        name, values = check(reply)
    except ValueError as reason:
        return f"refused: {reason}"
    return QUESTION if name is None else (name, run(db, REPORTS[name], values))


db = connect("A")
for reply in REPLIES:
    print(answer(db, reply))
print("clinic B:", answer(connect("B"), REPLIES[0]))
for sql in ATTEMPTS:
    try:
        print("ran:", run(db, sql))
    except (sqlite3.Error, sqlite3.Warning) as error:
        print("stopped:", error)
```

```text
('count', [(3,)])
('average wait', [(8.0, 2)])
Do you want the number of cases or the average wait, and for which days?
refused: wrong fields
refused: value not on the list
refused: period must be 1 to 31 days
refused: not JSON
clinic B: ('count', [(2,)])
ran: [('desk', 2), ('lab', 3), ('ward', 1)]
stopped: no such table: cases
stopped: access to sqlite_master.name is prohibited
stopped: not authorized
stopped: You can only execute one statement at a time.
stopped: interrupted
```

A correct result has these features.

- **By hand.** Clinic A has four open cases, and one was opened on day 40, so the January count is 3. The two finished cases waited 10 and 6 days, which gives 8.0. The 2 beside it says how many cases the average covers.
- **Replies.** Three get an answer or a question and four are refused. The fourth reply names clinic B. It is refused because `clinic` is not an agreed field. The same request from a session at clinic B returns 2.
- **Attempts.** The first is a legitimate read. It includes the case from day 40, so lab shows 3. The table of all clinics does not exist on this connection. `sqlite_master` is SQLite’s list of tables, and the permission check refuses it, like the deletion. `execute` refuses the pair of statements. None of this needed your reply check.
- **Why a copy and not a view.** You could load every clinic’s cases, put a view named `report` in front and allow any read that comes through it. That fails. The permission check hears only the *name* of the view, and a query can give a temporary result of its own the same name. In a test for this lesson, that design handed clinic B’s rows to clinic A. Rows that were never loaded cannot leak.
- **The limit.** The last attempt pairs every row with every other row eight times over. Six visible rows make 6 to the power of 8, about 1.7 million combinations, to produce one number. `LIMIT 1` limits the output. Only the budget limits the work.
- **The wrong fix.** If you made the fifth reply safe by deleting quotes from the text, replace that with the list of allowed states. Cleaning text is a guess about what an attacker will type.

A production system uses the database’s own accounts and row rules for part 1, so it does not need a copy for each clinic. A SQLite file has no user accounts, which is why this program loads a copy and installs a permission check.

</details>

## Quiz

1. Why does query-only mode still need a clinic filter?
   - A. It forces all views to use the same columns.
   - B. It prevents writes but may still allow reads across clinics.
   - C. It prevents sorting by clinic.

2. Two open cases have four and zero notes respectively. An inner join to notes returns four rows. How many distinct cases would that joined result count?
   - A. One
   - B. Two
   - C. Four

3. A user asks for “our average” without a metric. Which action is safest?
   - A. Choose average waiting time because it is common.
   - B. Ask which measure and period they mean.
   - C. Return an average of all numeric columns.

<details>
<summary>Answers and explanations</summary>

1. **B** — Write restrictions and row visibility address different risks.
2. **A** — Only the case with matches survives an inner join. Counting distinct IDs cannot recover a case removed by the join.
3. **B** — A valid calculation needs a defined quantity and population.

</details>

## Interview

**Two minutes.** What changes for multiple supervisors? Score one point for each item.

- Derive clinic from identity.
- Restrict database privileges to approved views.
- Explain why a row limit cannot bound all query work.

## Handoff

Reporting operations should enforce read-only roles and query deadlines. This demo’s shared connection alone cannot isolate arbitrary SQL.

Give the supervisor the list of approved reports with the definition of each measure in her own words. Ask her to confirm the definitions in writing. She owns what "average wait" means. The reporting team owns the query and the known answers that test it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**The hard part is meaning.** Text-to-SQL is the usual name for this task. Public tests show how far a neat example is from a company’s database. The authors of [Spider 2.0](https://spider2-sql.github.io/) built 632 problems from real business data, often with more than 1,000 columns. One widely used model that solved 86.6% of the older Spider 1.0 test solved 10.1% of the new one. Those figures were published with the test, and models have changed since. The gap is the lesson: measure on the customer’s own questions.

Pinterest [reported in 2024](https://medium.com/pinterest-engineering/how-we-built-text-to-sql-at-pinterest-30bad30dabff) that users accepted the first generated query about 20% of the time at launch and above 40% later. It also found that choosing the right tables was a large part of the problem. With documentation about each table included, its table search found the right one far more often.

**Teams write the meanings down once.** A shared list of measures, with one definition and one query for each, is called a **semantic layer**. The [dbt Semantic Layer](https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl) and [Snowflake’s semantic views](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst) are two products built on this idea. Both let an assistant work from governed definitions. Your dictionary of approved queries is the same idea at its smallest.

**The database should enforce the boundary.** Put a guard where the application cannot skip it.

```mermaid
flowchart TD
    Q[Model proposal] --> A{Application check passes}
    A -->|No| X[Refuse or ask]
    A -->|Yes| B{Account may read this view}
    B -->|No| X
    B -->|Yes| C{Row policy allows the row}
    C -->|No| H[Row stays hidden]
    C -->|Yes| D{Finishes within time budget}
    D -->|No| S[Stop the query]
    D -->|Yes| R[Return labeled result]
```

The diagram passes a proposal through four gates. The application checks its fields. The database account may read only certain views. A row policy hides other tenants' rows. A time budget stops slow work. Only then does a labeled result go back. The last three gates belong to the database, so they hold when the first one has a bug.

| Gate | In PostgreSQL, a widely used database | Watch out for |
| --- | --- | --- |
| Account | A role with `SELECT` on the reporting views only | [Views are normally checked with their owner’s privileges](https://www.postgresql.org/docs/current/rules-privileges.html). Views that hide rows need the `security_barrier` option |
| Rows | [Row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) | The table’s owner normally bypasses them, so never report from the owner’s account |
| Time | [`statement_timeout`](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-STATEMENT-TIMEOUT) for the reporting role | Zero, the default, means no limit |

Some cloud databases charge by the data a query reads. BigQuery’s [cost guide](https://docs.cloud.google.com/bigquery/docs/best-practices-costs) says that `LIMIT` does not reduce the cost of a query on an ordinary table. The exception is a clustered table, which is stored sorted by chosen columns. The guide also offers a maximum on the bytes billed for each query.

**Team habits that prevent surprises.**

- Show the definition, the period and the time of the data beside every number.
- Keep 20 to 50 questions with known answers, including some that must produce a question back. Rerun them after every change to a prompt, a model or a table.
- Log the question, the chosen report, the values, the row count and the time taken. Review the refusals weekly. They tell you which report to build next.
- Run reports on a copy of the database, so that a slow one cannot slow down the clinic.

**Where this lesson’s version breaks.** An exact phrase map fails on the first typing error. One hard-coded clinic is not a multi-tenant system. And a cell in the database can hold text written to steer a model, so treat query results as data when you hand them to one.

### A real case

The Model Context Protocol lets an assistant use outside tools. Anthropic published an example server for it that let an assistant query a PostgreSQL database and was meant to be read-only. In August 2025 Santiago Mola of Datadog [described how that protection could be bypassed](https://securitylabs.datadoghq.com/articles/mcp-vulnerability-case-study-SQL-injection-in-the-postgresql-mcp-server/).

The server opened a read-only transaction, ran the SQL it was given and rolled back. PostgreSQL refuses writes inside such a transaction. The weak point was the text itself. The database library accepted several statements in one string, so the text could end the protected transaction and carry on outside it. Anything after that ran with the full rights of the account, and the final rollback came too late to undo it.

The write-up lists an earlier, independent report from November 2024. A fix was made in the source code on 29 May 2025, and the server was [archived](https://github.com/modelcontextprotocol/servers-archived) the same day. The published packages stayed unpatched, and Datadog still counted about 21,000 weekly downloads of one of them. Do not use it for new work.

The fix used a prepared statement, which allows only one statement at a time, and a fresh connection for each call. Datadog recommends an account with few privileges in any case. It adds that such an account alone is not enough here: on a shared connection, one request could still change settings that affect the next.

Compare this with your Advanced exercise. The fifth attempt had the same shape, two statements in one string, and Python’s `execute` refused it. The article’s closing point is the one to carry away. In an ordinary application nobody would run SQL text supplied by a user. An assistant that passes such text along has not changed the risk.

### Project task

Build a question desk that you can attack. Allow 60 to 120 minutes. You need only Python and SQLite. It prepares you for [CAP-02](../CAP-02/README.md), where the reader’s identity decides what comes back.

Brackenford is a fictional network of three repair cafés: Mill, Quay and Park. Generate 3,000 visits with a fixed random seed. Each has an ID, café, day from 1 to 90, item, outcome (fixed, part needed or not fixed), minutes and a guest’s made-up phone number. Save them in a table named `visits` in the file `cafe.db`. Write `open_desk(cafe)`. It opens the file, copies that café's visits into a table named `report` in a database in memory and closes the file. The copy leaves out the café and the phone number.

1. **Build the basic version.** Offer four reports: visits, share fixed, average minutes and visits by item. Each takes a period. Compute the same four results from the Python list you generated, with plain loops and no SQL.
   *Acceptance check:* for all three cafés and days 1 to 31, the twelve results from SQL equal the twelve from Python. Round only when you display.
2. **Extend it.** Before you write any matching rules, write 20 questions in your own words and note the report each one needs. State the period in 15 of them, as in "how many visits on days 1 to 31?". Make the other five ambiguous, such as "how are we doing?" or "how many visits?" with no period. Match questions to reports with keyword rules, or with a model you have access to that returns JSON. Check every proposal as in the Advanced exercise.
   *Acceptance check:* all five ambiguous questions get a question back. For the other 15, list how many got the right report, a clarifying question or the wrong report. The wrong ones must be zero, even if that means asking more often. At least ten must be right, so that a desk which always asks does not pass. In a trial run, one round of simple keyword rules gave 12 right, 3 questions back and 0 wrong.
3. **Harden it.** In `open_desk`, open the file read-only with `sqlite3.connect(Path("cafe.db").resolve().as_uri() + "?mode=ro", uri=True)`. Add your permission check to the connection in memory. Replace the step budget with a time budget of half a second, using `time.monotonic()`. Send at least ten hostile statements straight to that connection. Include a read of the phone column, a read of `visits`, a deletion, two statements in one string, `PRAGMA table_info(visits)`, a read of `sqlite_master` and a count over three copies of `report` joined without a condition.
   *Acceptance check:* every one is stopped, none runs much longer than half a second, and the SHA-256 fingerprint of the file, from Python’s `hashlib`, is the same before and after.

### Keep learning

- [SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) from OWASP. Read the parts on parameterized queries, allow-lists and least privilege. Suits an Intermediate reader.
- [How to use placeholders](https://docs.python.org/3/library/sqlite3.html#sqlite3-placeholders) in the Python documentation. A short page with one wrong and one right example. Suits a Basic or Intermediate reader.
- [Row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) in the PostgreSQL manual. Read the introduction and the first example to see tenant isolation inside the database. Suits an Intermediate reader.
- [Compile-time authorization callbacks](https://www.sqlite.org/c3ref/set_authorizer.html) in the SQLite documentation. It explains the permission check in the Advanced exercise and what to add for untrusted SQL. Suits an Advanced reader.
- [Spider 2.0](https://spider2-sql.github.io/). Look at the example tasks to see what business questions demand of a database. Suits an Advanced reader.

## Sources

- [Python SQLite guide](https://docs.python.org/3/library/sqlite3.html#sqlite3-placeholders) documents parameter binding. Its [URI examples](https://docs.python.org/3/library/sqlite3.html#sqlite3-uri-tricks) open a read-only database. The same page covers `set_authorizer`, `set_progress_handler` and the one-statement rule of `execute`.
- [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) explains how policies restrict which rows a role can see.
- [PostgreSQL join semantics](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN) explains how a left join keeps rows without matching notes.
- [SQLite query_only](https://www.sqlite.org/pragma.html#pragma_query_only) states that the setting blocks data changes and that the database is not truly read-only.
- [PostgreSQL rules and privileges](https://www.postgresql.org/docs/current/rules-privileges.html) and [client settings](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-STATEMENT-TIMEOUT) support the statements about view owners, `security_barrier` and `statement_timeout`.
- [Datadog Security Labs, 21 August 2025](https://securitylabs.datadoghq.com/articles/mcp-vulnerability-case-study-SQL-injection-in-the-postgresql-mcp-server/) is the basis of the real case.
- [Pinterest Engineering, 2 April 2024](https://medium.com/pinterest-engineering/how-we-built-text-to-sql-at-pinterest-30bad30dabff) and [Spider 2.0](https://spider2-sql.github.io/) give the acceptance and benchmark figures.

---

[← Index freshness and invalidation](../RET-05/README.md) · [Search and retrieval](../../topics/RET.md) · [Replacing an embedding model →](../RET-07/README.md)
