# IVW-06 · Take-home and live defense

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 6 of 9

**120 minutes** · Timed interview · Python 3.10+ for the example · Builds on [INT-03](../INT-03/README.md), [ENG-08](../ENG-08/README.md)

**Goal.** Deliver a small importer that a reviewer can rerun and explain what survives a restart.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

A useful take-home states a promise that another person can test. Suppose East submits replacement 7 twice. Both times the order says two units. The second delivery should leave the total at two. If a third delivery claims three units, show the disagreement and preserve the original.

Decide which mistakes can be corrected automatically. Removing spaces around an event ID is safe only when the sender agrees those spaces carry no meaning. Converting `"007"` to the number `7` would merge two IDs if leading zeros matter. Put one line in the submission for each decision.

> “I treat identifiers as text, trim outer whitespace and preserve leading zeros. I reject a blank identifier. Please confirm whether whitespace is significant before we import a real file.”

This gives a reviewer a testable assumption and gives the customer a precise question to answer.

## Scenario

A repair partner exports equipment replacements each night. Build a small importer that reports which rows are safe to accept. A duplicate replacement can cost hundreds of dollars. The interviewer will rerun the same feed and ask what happens.

Treat this as a two-hour take-home. Work locally with invented rows. Follow the actual hiring team’s rules on assistants and outside resources.

## Worked example

```mermaid
flowchart TD
    A[Read account and event] --> B{Key and units valid?}
    B -->|No| C[Return reason]
    B -->|Yes| D{Seen this key?}
    D -->|No| E[Record replacement]
    D -->|Yes| F[Compare payload and report repeat or conflict]
```

1. **0–15 minutes.** State your assumptions. An event is immutable inside an account. Quantity is a positive integer. Conflicting quantities require investigation. Keep the original.
2. **15–65 minutes.** Use these four (account, event, units) rows in order. `("east", "7", 2)`, `("east", "7", 2)`, `("east", "7", 3)` and `("west", "", 4)`. Implement validation and replay using an in-memory mapping. Keep a status for every row.
3. **65–90 minutes.** Rerun against the same store. Add a case for another account and a malformed quantity. Show the two runs and the retained record.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-06`.

<!-- run-example -->
```python
rows = [("east", "7", 2), ("east", "7", 2),
        ("east", "7", 3), ("west", "", 4)]
stored = {}

def accept(account, event, units):
    if not account.strip() or not event.strip() or type(units) is not int or units <= 0:
        return "invalid"
    key = (account.strip(), event.strip())
    if key in stored:
        return "repeat" if stored[key] == units else "conflict"
    stored[key] = units
    return "new"

first = [accept(*row) for row in rows]
second = [accept(*row) for row in rows]
assert stored == {("east", "7"): 2}
assert second == ["repeat", "repeat", "conflict", "invalid"]
assert accept("west", "7", False) == "invalid"
assert accept("west", "7", 1) == "new"
print(first)
print(second)
```

```text
['new', 'repeat', 'conflict', 'invalid']
['repeat', 'repeat', 'conflict', 'invalid']
```

</details>

## Field case

### Defend the importer against a one-line change

A reviewer points at your test suite. “These tests pass. How do you know they would catch the mistake we care about?”

Use a **mutation test**. Deliberately make one plausible mistake in a disposable copy and show that a specific check fails. Here a tempting shortcut uses the event number as the entire key. Many single-customer samples still pass.

| Input in a fresh store | Correct status | Status with event-only key |
| --- | --- | --- |
| East, 7, two units | New | New |
| East, 7, two units | Repeat | Repeat |
| West, 7, four units | New | Conflict |

Only the third row distinguishes the versions. Check both stored quantities as well as the status. Otherwise a program could print “new” twice while silently replacing East’s record. Restore the original key and show the test passing again.

**Submission note.** “I verified account isolation with overlapping event numbers. A deliberately shortened key failed the West case. The demo still loses its store when the process exits.”

**The reviewer changes West’s quantity to two.** Predict the faulty status and decide whether your check still protects both accounts.

<details>
<summary>Compare the failure modes</summary>

The faulty importer now calls West a repeat because both quantities match. It still holds only one key. Require a new status for West and two distinct stored account-event pairs. A test that only rules out conflicts would now pass the broken version.

</details>

## Practice

### 1. Write the missing test

Start with an empty store. Process East event 7 for two units. Then submit West event 7 for four units and West event 8 for zero units. Predict the two new statuses and list the stored keys.

<details>
<summary>Check your answer</summary>

West 7 is new because the account differs. West 8 is invalid because the quantity must be positive. The store holds (East, 7) and (West, 7).

</details>

### 2. Give the reviewer a reproducible submission

**90–110 minutes.** Package your script, exact run command, expected results and a short note to the partner. Identify a limitation you deliberately left out. Explain how you checked any AI-generated suggestion. Do not claim work you did not do.

<details>
<summary>Check your work</summary>

Try a fresh directory containing only your script. The first four rows produce one new record, one repeat and two problems. The second pass creates nothing. The store does not survive process exit. For a nightly job, use a durable account-event constraint and commit its receipt with the write. If you saved this example as `feed.py`, include `python3 feed.py` and its two output lines. The function assumes text identifiers. Extend validation before accepting arbitrary input.

</details>

## Quiz

1. A known account and event arrive with a different positive quantity. What should this importer do?
   - A. Preserve the first value and report a conflict
   - B. Use the most recently received quantity as a correction
   - C. Treat it as an identical retry

2. What best demonstrates repeat delivery handling?
   - A. Two imports with a brand new store each time
   - B. Two imports with the same store and a check of the retained rows
   - C. Comparing two output files without examining retained records

3. Which extra test exposes the in-memory implementation’s lifetime limit?
   - A. Add whitespace to an ID
   - B. Restart the process before replay
   - C. Repeat a row within the first run

<details>
<summary>Answers and explanations</summary>

1. **A** — The partner promised immutable events. A disagreement needs investigation.
2. **B** — State must survive between attempts for the second attempt to detect a duplicate.
3. **B** — The dictionary disappears on exit. A nightly job needs durable state.

</details>

## Interview

**110–120 minutes.** Defend the design. “Why not overwrite the quantity?” Award one point each for an immutable key, non-destructive conflict handling, a repeat run, transparent tool use and a prioritized next step.

**Handoff.** “We held a quantity conflict and a missing ID. Please confirm the correction process and send a stable ID for the missing row. We’ll rerun a corrected fixture before enabling imports.”

## Sources

- [OWASP tenant isolation checks](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#verify-tenant-isolation) test separate accounts through the same application path.
- [Tangible Markets assessment](https://github.com/tangiblemarkets/fde-assignment/blob/ebdbb6c7fbf880a0cc7ae8a2f355c670f764b570/fde-assignment-candidate.md#L44-L67) pairs validation with client communication and a tool-use note. The example here is a separate practice task.
- [Google code review guide](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#tests) reviews intended behavior, complexity and test evidence.

---

[← Applied AI design](../IVW-05/README.md) · [Interview practice](../../topics/IVW.md) · [Behavioral stories and project deep dive →](../IVW-07/README.md)
