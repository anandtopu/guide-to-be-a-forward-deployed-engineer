# IVW-06 · Take-home and live defense

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **120 minutes** · Builds on [INT-03](../INT-03/README.md), [ENG-08](../ENG-08/README.md)

## Scenario

A repair partner exports equipment replacements each night. Build a small importer that reports which rows are safe to accept. A duplicate replacement can cost hundreds of dollars. The interviewer will rerun the same feed and ask what happens.

Treat this as a two-hour take-home. Work locally with invented rows. Follow the actual hiring team’s rules on assistants and outside resources.

```mermaid
flowchart TD
    A[Read account and event] --> B{Key and units valid?}
    B -->|No| C[Return reason]
    B -->|Yes| D{Seen this key?}
    D -->|No| E[Record replacement]
    D -->|Yes| F[Compare payload and report repeat or conflict]
```

1. **0–15 minutes.** State your assumptions. An event is immutable inside an account. Quantity is a positive integer. Conflicting quantities require investigation. Keep the original.
2. **15–65 minutes.** Start from the four rows below. Hide the solution after the fixture. Implement validation and replay using an in-memory mapping. Keep a status for every row.
3. **65–90 minutes.** Rerun against the same store. Add a case for another account and a malformed quantity. Show the two runs and the retained record.

Run the example from the guide root with `python3 tools/example.py IVW-06`.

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

## Practice

**90–110 minutes.** Package your script, exact run command, expected results and a short note to the partner. Identify a limitation you deliberately left out. Explain how you checked any AI-generated suggestion. Do not claim work you did not do.

<details>
<summary>Check your work</summary>

Try a fresh directory containing only your script. The first four rows produce one new record, one repeat and two problems. The second pass creates nothing. The store does not survive process exit. For a nightly job, use a durable account-event constraint and commit its receipt with the write. If you saved this example as `feed.py`, include `python3 feed.py` and its two output lines. The function assumes text identifiers. Extend validation before accepting arbitrary input.

</details>

## Interview

**110–120 minutes.** Defend the design. “Why not overwrite the quantity?” Award one point each for an immutable key, non-destructive conflict handling, a repeat run, transparent tool use and a prioritized next step.

**Handoff.** “We held a quantity conflict and a missing ID. Please confirm the correction process and send a stable ID for the missing row. We’ll rerun a corrected fixture before enabling imports.”

## Sources

- [Tangible Markets assessment](https://github.com/tangiblemarkets/fde-assignment/blob/ebdbb6c7fbf880a0cc7ae8a2f355c670f764b570/fde-assignment-candidate.md) pairs validation with client communication and a tool-use note. The example here is a separate practice task.
- [Google code review guide](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md) reviews intended behavior, complexity and test evidence.
