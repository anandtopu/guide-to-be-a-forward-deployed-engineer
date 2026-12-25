# RET-06 · Natural language to SQL

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · DAT-04, AIM-04, SEC-03**. Know SQL grouping, row limits and access control. Use Python 3.10+ offline.

## Scenario

A clinic supervisor asks for counts of open requests, requests by team and “our average.” The reporting interface may read only the current clinic's summary. An answer to the third question could mean cost, wait time or workload.

## How it works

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

1. Load fictional rows for two clinics. The reporting view fixes the authorized clinic for this demo. Enable SQLite's query-only setting after setup.
2. Compare answers to independent counts from the fixture. Apply a deterministic order before the two-row limit and confirm the ambiguous question never runs a query.

Run the example from the guide root with `python3 tools/example.py RET-06`.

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

## Practice

In five minutes, write a reference query for the open count using the underlying fixture. Identify one missing team and a safe way to show it.

<details>
<summary>Check your work</summary>

`SELECT count(*) FROM cases WHERE clinic='A' AND state='open'` returns three during fixture verification. A result of four signals missing clinic scope. Ward is on the next page. Label partial results and add bounded pagination.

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
