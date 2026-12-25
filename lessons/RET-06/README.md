# RET-06 · Natural language to SQL

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 6 of 6

**35 minutes** · Intermediate · Builds on [DAT-04](../DAT-04/README.md), [AIM-04](../AIM-04/README.md), [SEC-03](../SEC-03/README.md)

**Goal.** Turn a question into a bounded read-only report and ask for clarification when a metric is ambiguous.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know SQL grouping, row limits and access control. Use Python 3.10+ offline.

## Key idea

An **intent** names a report the application knows how to produce. A database **view** exposes a chosen set of rows and columns. Separating those decisions helps control both what calculation runs and whose data it sees.

A branch manager asks for “sales this month”. The service may offer approved reports for order count and net revenue. Returning a dollar figure without clarifying the measure could answer the wrong question even if the arithmetic is flawless.

## Scenario

A clinic supervisor asks for counts of open requests, requests by team and “our average.” The reporting interface may read only the current clinic's summary. An answer to the third question could mean cost, wait time or workload.

### How it works

Translate a recognized question into an approved query. Give ambiguous requests a clarification path. A reporting view exposes only the columns a report needs. Apply account restrictions in the trusted service and keep the connection read-only while serving questions.

```mermaid
flowchart LR
    A[Question] --> B[Approved intent]
    B --> C[Bounded view query]
    B --> D[Ask for metric]
    C --> E[Compare known answer]
```

The exercise uses an exact phrase map. A model could propose an intent, but the service still selects SQL. Never execute arbitrary proposed SQL with the database owner's privileges.

## Worked example

1. Clinic A has two lab cases, one open and one done, plus an open desk case and an open ward case. Clinic B has another open lab case. The reporting view includes only A. Enable SQLite’s query-only setting after setup.
2. For “open count”, count one open case from each of A’s three teams. The answer is three. B’s lab case is outside the view.
3. For “by team”, count all states. Lab leads with two. Desk and ward tie at one each. Read `ORDER BY 2 DESC,1` as descending count, then ascending team name. Desk comes before ward, so the two-row limit returns lab and desk.
4. For “our average”, ask which metric and period the supervisor means. The service runs no query until the question matches an approved report.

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

## Practice

### 1. Quick check

Why are there three open cases for clinic A but two rows in the team report?

<details>
<summary>Check your reasoning</summary>

The open count is a single total. The team report groups all states by team and returns only the first two groups. The two outputs measure different things.

</details>

### 2. Check the report in five minutes

1. In a copy, insert a reference query before `db.close()`. Count open records directly in the synthetic table and restrict it to clinic A.
2. Compare its result with `answer("open count")`. Then list the teams by hand, sorting by count descending and name ascending on ties.
3. Identify which team falls beyond the limit. Write a second bounded query for that page and a clarifying question for “our average.”

<details>
<summary>Check your work</summary>

`SELECT count(*) FROM cases WHERE clinic='A' AND state='open'` returns three during fixture verification. A result of four signals missing clinic scope. Ward is on the next page. Label partial results and add bounded pagination.
Use the same grouped query with `LIMIT 2 OFFSET 2` to see ward with one case. Ask the supervisor which measure and reporting period they mean. Only this test harness should read the base table.

</details>

## Quiz

1. Why does query-only mode still need a clinic filter?
   - A. It forces all views to use the same columns.
   - B. It prevents writes but may still allow reads across clinics.
   - C. It prevents sorting by clinic.

2. The report returns at most two groups. What work can still be large?
   - A. Counting records across all matching groups
   - B. Formatting two output rows
   - C. Reading the two group names aloud

3. A user asks for “our average” without a metric. Which action is safest?
   - A. Choose average waiting time because it is common.
   - B. Ask which measure and period they mean.
   - C. Return an average of all numeric columns.

<details>
<summary>Answers and explanations</summary>

1. **B** — Write restrictions and row visibility address different risks.
2. **A** — The database may scan and aggregate many records before applying the limit.
3. **B** — A valid calculation needs a defined quantity and population.

</details>

## Interview

**Two minutes.** What changes for multiple supervisors? Score one point for each item.

- Derive clinic from identity.
- Restrict database privileges to approved views.
- Explain why a row limit cannot bound all query work.

## Handoff

Reporting operations should enforce read-only roles and query deadlines. This demo's shared connection alone cannot isolate arbitrary SQL.

## Sources

- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) documents parameter binding and read-only database connections.
- [PostgreSQL row security](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ddl.sgml) explains how policies restrict which rows a role can see.

---

[← Index freshness and invalidation](../RET-05/README.md) · [Search and retrieval](../../topics/RET.md) · [Choose another topic →](../../README.md#learn-by-topic)
