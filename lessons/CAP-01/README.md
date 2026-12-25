# CAP-01 · Support ticket integration

[Home](../../README.md) / [Portfolio projects](../../topics/CAP.md) / Lesson 1 of 3

**120 minutes** · Project · Python 3.10+ for the example · Builds on [INT-03](../INT-03/README.md), [EVA-01](../EVA-01/README.md), [DAT-06](../DAT-06/README.md)

**Goal.** Build and demonstrate a ticket importer that survives a lost reply and reports every rejected row.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Separate **delivery attempts** from **business events**. If a store sends one incident three times, the delivery log should explain three attempts while the help desk still sees one incident. The pair (account, event ID) tells you which attempts belong together. Keep the customer's first report intact if a later attempt disagrees.

A **retry** repeats a delivery because the sender lacks a reliable outcome. A **correction** changes what the sender means. Treating both as updates destroys the evidence needed to tell them apart.

Write the rules beside your database design. A new key creates one record. An existing key with matching fields returns that record’s number. An existing key with different fields needs review. Enforce the key in the database so two requests arriving together cannot both decide the key is free. Keep a separate process for approved corrections that records the change and its author.

## Scenario

A retailer wants to automate urgent support routing. Its help desks reuse numbers across accounts and retry deliveries. The sponsor asks for proof that important reports survive every retry. Your deliverable is a reproducible ingestion demo, an exception report and a recommendation about paging.

Use only the synthetic messages below. The caller has already authenticated the sender and resolved the account. Event IDs are permanent within that account. A new subject under an existing ID is a contract conflict. Do not turn it into another ticket.

```mermaid
flowchart TD
    A[Validate delivery] -->|Missing key| B[Report for repair]
    A -->|Valid| C[Write under account plus event]
    C -->|Changed subject| D[Preserve original and flag]
    C -->|Success or retry| E[Return existing ticket number]
    E --> F[Reconcile distinct incidents]
    F --> G[Evaluate routing separately]
```

## Worked example

1. **15 minutes.** Draw the boundary above. Use the [mock interview](../../PLAN.md#mock-interview) events. Add a missing ID and a conflicting subject. Write down the expected number of rows before running code.
2. **35 minutes.** Implement an importer using SQLite. Commit before responding, fail the first response and close the connection. Reopen the file to replay the same event. Keep a result for every attempt. Try the task before reading this implementation.
3. **25 minutes.** Reconcile attempts against stored tickets and review reasons. Check both accounts even when the subject is identical. An empty report is a failure if any event was discarded.
4. **20 minutes.** Run `python3 lessons/EVA-01/lab.py` on its separate labeled sample. Score urgent recall and false alarms. Keep the integration result and routing decision separate.

The reference importer below models one sender and serialized writes. The unique key also protects against duplicate insertion. The report is an in-memory rehearsal. A production service needs a durable exception queue and a retention policy.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py CAP-01`.

<!-- run-example -->
```python
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

def accept(path, account, event, subject, lose_reply=False):
    if not all(isinstance(s, str) and s.strip() for s in (account, event, subject)):
        return "invalid", None
    with closing(sqlite3.connect(path)) as db:
        with db:
            db.execute("""CREATE TABLE IF NOT EXISTS tickets(
                id INTEGER PRIMARY KEY, account TEXT, event TEXT,
                subject TEXT, UNIQUE(account,event))""")
            write = db.execute("""INSERT INTO tickets(account,event,subject)
                VALUES (?,?,?) ON CONFLICT(account,event) DO NOTHING""",
                (account, event, subject))
            number, original = db.execute(
                "SELECT id,subject FROM tickets WHERE account=? AND event=?",
                (account, event)).fetchone()
        if lose_reply:
            raise TimeoutError("receipt lost")
        if original != subject:
            return "conflict", number
        return ("created" if write.rowcount else "repeat"), number

with TemporaryDirectory() as folder:
    path = Path(folder) / "pilot.db"
    first = ("alder", "7", "Card reader down")
    try:
        accept(path, *first, lose_reply=True)
    except TimeoutError:
        print("Unknown outcome. Retry same key.")
    else:
        raise AssertionError("expected lost receipt")

    events = [first, ("birch", "7", first[2]), first,
              ("birch", "", "No signal"), ("alder", "7", "Receipt jam")]
    report = [accept(path, *e) for e in events]
    assert report == [("repeat", 1), ("created", 2), ("repeat", 1),
                      ("invalid", None), ("conflict", 1)]
    with closing(sqlite3.connect(path)) as db:
        stored = db.execute("SELECT account,event,subject FROM tickets ORDER BY id").fetchall()
    assert stored == [first, events[1]]
    print([state for state, number in report])
    print("Stored", len(stored), "Review", [i for i, row in enumerate(report, 1)
                                             if row[0] in {"invalid", "conflict"}])
```

```text
Unknown outcome. Retry same key.
['repeat', 'created', 'repeat', 'invalid', 'conflict']
Stored 2 Review [4, 5]
```

</details>

## Field case

### Reconcile a timeout with a five-row report

Your reviewer says, “I counted six calls to the importer. Why does the report have five rows?” Reconstruct the run before changing the counter.

The demonstration separates a deliberately lost reply from the five rows in the batch. A **reconciliation** accounts for each attempt and checks its effects against an independent record. The sender can record a timeout even when it has no ticket number yet.

| Attempt | Batch row | Sender sees | What the receiver stores |
| --- | --- | --- | --- |
| 1 | Before batch | Unknown outcome | Alder 7 as ticket 1 |
| 2 | 1 | Repeat | Existing ticket 1 |
| 3 | 2 | Created | Birch 7 as ticket 2 |
| 4 | 3 | Repeat | Existing ticket 1 |
| 5 | 4 | Invalid | No write |
| 6 | 5 | Conflict | Original Alder subject preserved |

Add this table to your project evidence. The batch has only one “created” response, yet the database holds two tickets. The first write committed before its reply vanished. Use distinct attempt numbers for investigation and keep the business key stable across retries. A dashboard counting successful responses alone would misstate the number of incidents.

**Change the failure point.** Simulate losing the connection before the first insert. Which batch row changes, and which checks should remain identical?

<details>
<summary>Trace the earlier failure</summary>

Row 1 now creates ticket 1. Row 2 still creates ticket 2. The rejected row numbers, stored keys and original subjects remain unchanged. To try this locally, raise the simulated timeout before calling `accept` in the initial `try` block and update the first expected batch status.

</details>

## Practice

### 1. Plan the assertions

On paper, send (A, 9, outage) twice, then (B, 9, outage), then (A, 9, refund). Predict the four statuses and the final contents before writing any SQL.

<details>
<summary>Check your answer</summary>

Expect a new record, a repeat, another new record and a conflict. The stored keys are (A, 9) and (B, 9). Both retain the subject “outage”. Check the keys and values in addition to the count.

</details>

### 2. Package the replay and a launch decision

**Final 25 minutes**

1. Replay the five-event list again before the temporary folder closes. Prove that the two IDs and the original subject survive.
2. Package the script and a test transcript. Include a rejection report with row numbers and reason codes, without repeating ticket text.
3. Write a four-sentence launch recommendation covering the replay, exceptions, routing results and next decision.

Your reviewer should be able to run a saved copy with `python3 importer.py` and the separate evaluation with the command above. Include both commands and prerequisites in your project README.

<details>
<summary>Check your work</summary>

A second full pass yields three repeats, one invalid and one conflict. No new ticket appears. A total of two alone is insufficient proof. A missing account could have been replaced by an extra row elsewhere. Compare key sets and verify the saved subject.

A sample memo might read “The retry rehearsal stored one ticket per account despite a lost receipt. Support should correct the missing identifier and investigate the conflicting subject. In a separate evaluation the candidate caught three of four urgent tickets, compared with four of four for the baseline. Keep live routing unchanged and ask the on-call lead to review the missed case.”

If your first retry creates a new row, verify that the transaction committed before the timeout and that both calls use the same file.

</details>

## Quiz

1. An importer commits a ticket and the reply is lost. Which retry is safe under this contract?
   - A. Resend the same account, event ID and content
   - B. Search for the subject alone and reuse the first matching ticket
   - C. Generate a fresh event ID to distinguish the second delivery

2. The same event key arrives with a different subject. What should the importer do?
   - A. Create a second incident using the same key
   - B. Treat arrival order as proof of a newer subject
   - C. Flag a conflict and keep the original

3. A replay preserves every ticket but the router misses an urgent case. Which conclusion follows?
   - A. The replay passed and the routing decision still needs review
   - B. Automated paging is ready
   - C. The import must be missing a row

<details>
<summary>Answers and explanations</summary>

1. **A** — The original key lets the importer recognize the completed write after a restart.
2. **C** — The event is immutable. A disagreement is evidence for the owner to resolve.
3. **A** — Storing incidents and detecting urgency are separate responsibilities with distinct tests.

</details>

## Interview

Use five minutes to defend the project. Award two points each for a repeatable run, account isolation, failure recovery, outcome-based evaluation and an actionable customer memo. Require eight of ten and no silent data loss. Explain how you would add a durable outbox before introducing external side effects.

**Handoff.** The integration owner tracks rejected events. The support lead owns the independent paging decision. Put both names and the next review date on the first page.

## Sources

- [GitHub webhook delivery guidance](https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md#L51-L60) illustrates an identifier preserved on redelivery.
- [SQLite conflict tests](https://github.com/sqlite/sqlite/blob/master/test/upsert1.test#L18-L35) demonstrate targeted uniqueness handling.
- [Scikit-learn evaluation reference](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst) defines precision and recall for the separate routing check.

---

[Portfolio projects](../../topics/CAP.md) · [Permission-aware knowledge assistant →](../CAP-02/README.md)
