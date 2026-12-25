# IVW-02 · Practical coding and SQL

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 45 minutes · ENG-03, DAT-04, INT-02**. Know API cursors, dictionaries and SQL. Python needs its built-in SQLite module. Use Python 3.10+ offline.

## Scenario

A support manager wants the most recent ticket for every account. The API repeats a record across page boundaries and two tickets share a timestamp. Start a 45-minute timer. Attempt the task before viewing the solution.

## How it works

Ask what “latest” means. Here rows represent immutable ticket creation events. Time is an integer in seconds. Higher ticket number wins ties within one account. The same number can appear under another account.

```mermaid
flowchart LR
    A[Follow cursor] --> B[Check account and ticket key]
    B --> C[Keep unique events]
    C --> D[Store in SQLite]
    D --> E[Choose latest within account]
```

Handle identity before ranking. If an existing key has another timestamp, flag a contract problem. Pagination order is unreliable evidence of creation order.

## Worked example

1. **Minutes 0–5.** Clarify identity, ties, empty pages and failure handling. Read only the two-page fixture below.
2. **Minutes 5–20.** Implement cursor traversal and deduplication. Explain how a repeated cursor stops.
3. **Minutes 20–33.** Store unique records and query the winner for each account. Use a sorted index and an account-specific lookup.

Run the example from the guide root with `python3 tools/example.py IVW-02`.

<!-- run-example -->
```python
import sqlite3

pages = {0: ([("A", 1, 9), ("B", 1, 7)], 1),
         1: ([("A", 1, 9), ("A", 2, 9), ("B", 3, 6)], None)}

def ingest(feed):
    page, seen, rows = 0, set(), {}
    while page is not None:
        if page in seen:
            raise ValueError("repeated cursor")
        seen.add(page)
        events, page = feed[page]
        for account, ticket, time in events:
            if rows.setdefault((account, ticket), time) != time:
                raise ValueError("conflicting replay")
    return [(a, t, s) for (a, t), s in rows.items()]

rows = ingest(pages)
assert len(rows) == 4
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
db.close()
print(latest)
assert latest == [("A", 2), ("B", 1)]
try:
    ingest({0: ([], 0)})
except ValueError as error:
    assert str(error) == "repeated cursor"
else:
    raise AssertionError("loop accepted")
```
```text
[('A', 2), ('B', 1)]
```

## Practice

**Minutes 33–43.** Test a conflicting replay separately. Then replace the second page with an empty final page. Describe time and memory costs. Identify why choosing the largest ticket number globally fails.

<details>
<summary>Check your work</summary>

`ingest({0: ([("A", 1, 9), ("A", 1, 8)], None)})` must raise. Replacing the second page with an empty page leaves two unique rows. Appending an empty third page to the original two preserves all four. B's ticket 3 is older than 1. Expected ingestion work is linear in events plus pages. Memory grows with unique keys and cursors. Index maintenance adds roughly logarithmic work per unique insert.

</details>

## Interview

**Two minutes.** **Minutes 43–45.** Explain how you would scale to a million records. Score one point for each item.

- Describe account scoping.
- Explain deterministic ties.
- Move deduplication into persistent storage.
- Preserve checkpoints after durable writes.

## Handoff

Ask the API owner to confirm immutable event IDs and snapshot behavior. Report conflicts before enabling incremental sync.

## Sources

- [Azure API guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) discuss pagination links and duplicate or skipped records.
- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) documents bulk inserts and parameter binding.
