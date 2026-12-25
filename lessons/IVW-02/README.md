# IVW-02 · Practical coding and SQL

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 2 of 9

**45 minutes** · Intermediate · Builds on [ENG-03](../ENG-03/README.md), [DAT-04](../DAT-04/README.md), [INT-02](../INT-02/README.md)

**Goal.** Find one latest ticket per account and explain your answer when the input repeats or conflicts.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know API cursors, dictionaries and SQL. Python needs its built-in SQLite module. Use Python 3.10+ offline.

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

Make two decisions separately. First ask whether a row describes a ticket you have already seen. Then rank the surviving tickets in each account. For example, a replay of A’s ticket 7 is the same ticket. B’s ticket 7 is a different one, even if both arrive at noon.

Agree on what one result row represents before writing a query. If the user wants the latest *ticket*, the number and timestamp must come from the same record. Suppose account P has ticket 9 at second 2 and ticket 4 at second 8. Taking the maximum of each column independently invents ticket 9 at second 8. Order the actual rows within P instead. A sorted lookup can stop at the first row. A window function can rank every row if the user later wants the top three.

## Scenario

A support manager wants the most recent ticket for every account. The API repeats a record across page boundaries and two tickets share a timestamp. Start a 45-minute timer. Attempt the task before viewing the solution.

### How it works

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

1. **Minutes 0–5.** Clarify identity, ties, empty pages and failure handling. Start with this fixture. Each row is (account, ticket, second).
   - Page 0 has (A, 1, 9) and (B, 1, 7). Continue to page 1.
   - Page 1 has (A, 1, 9), (A, 2, 9) and (B, 3, 6). This is the last page.
2. **Minutes 5–20.** Implement cursor traversal and deduplication. Explain how a repeated cursor stops.
3. **Minutes 20–33.** Store unique records and query the winner for each account. Use a sorted index and an account-specific lookup.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-02`.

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

</details>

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

### 1. Choose the winner by hand

Account C has ticket 12 at second 3 and tickets 8 and 9 at second 5. A later page repeats 8 at second 5. Write the unique count and the winning ticket.

<details>
<summary>Check your answer</summary>

There are three unique tickets. Time eliminates 12. The tie rule picks 9 over 8. The identical replay changes neither result.

</details>

### 2. Test a bad replay and an empty last page

**Minutes 33–43.** Test a conflicting replay separately. Then replace the second page with an empty final page. Describe time and memory costs. Identify why choosing the largest ticket number globally fails.

<details>
<summary>Check your work</summary>

`ingest({0: ([("A", 1, 9), ("A", 1, 8)], None)})` must raise. Replacing the second page with an empty page leaves two unique rows. Appending an empty third page to the original two preserves all four. B's ticket 3 is older than 1. Expected ingestion work is linear in events plus pages. Memory grows with unique keys and cursors. Index maintenance adds roughly logarithmic work per unique insert.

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

## Handoff

Ask the API owner to confirm immutable event IDs and snapshot behavior. Report conflicts before enabling incremental sync.

## Sources

- [Azure API guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md#L565-L572) discuss pagination links and duplicate or skipped records.
- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst#L170-L192) documents bulk inserts and parameter binding.

---

[← Customer discovery and decomposition](../IVW-01/README.md) · [Interview practice](../../topics/IVW.md) · [Learning and debugging live →](../IVW-03/README.md)
