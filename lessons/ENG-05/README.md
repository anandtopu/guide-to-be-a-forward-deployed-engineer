# ENG-05 · Unit, integration and contract tests

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 5 of 8

**30 minutes** · Beginner · Builds on [ENG-02](../ENG-02/README.md)

**Goal.** Reproduce a type mismatch with a simulated service and prove that uncertain requests go to review.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and its built-in test tools. No connection to a vendor is needed.

## Key idea

A clinic accepts a yes-or-no consent field. A person can read “no” on a form. Software that checks only whether the box contains text could interpret the same answer as yes.

A **contract** states how each value is represented and what it means. A useful test supplies two similar-looking values with different meanings and checks the decision made for each.

## Scenario

The priority service is down during development. Yesterday its response changed from `{"urgent": false}` to `{"urgent": "false"}`. Night staff received an alert, or page, for every ticket. A nonempty Python string is **truthy**, meaning an ordinary `if` treats it as true.

### How it works

```mermaid
flowchart LR
    Stub[Simulated service] --> V{Boolean field?}
    V -->|Yes| Route
    V -->|No| Review
    Route --> Queue
```

A **unit test** checks a decision directly. A **contract test** checks that both sides agree on field names and types. An **integration test** checks how pieces interact. Here a **stub** stands in for the unavailable service and supplies predefined responses, the validator enforces the contract and an in-memory list stands in for the queue.

## Worked example

Send three responses through the priority rule. The first and last are genuine Boolean values. The middle response contains a string.

| Value of `urgent` | Old decision | Corrected decision |
| --- | --- | --- |
| `true` | Page | Page |
| `"false"` | Page because the text is nonempty | Review because the type is wrong |
| `false` | Normal | Normal |

The first test intentionally reproduces the false alarm. A `try` block catches the failed assertion and prints the old result. The remaining tests verify the corrected queue order of page, review and normal.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-05`.

<!-- run-example -->
```python
from unittest.mock import Mock

def old(row):
    return "page" if row["urgent"] else "normal"

def route(row):
    if type(row.get("urgent")) is not bool:
        return "review"
    return "page" if row["urgent"] else "normal"

drift = {"urgent": "false"}
try:
    assert old(drift) == "review"
except AssertionError:
    print("Old rule failed:", old(drift))
else:
    raise AssertionError("expected to reproduce the bug")

assert route({"urgent": False}) == "normal"
assert route({"urgent": True}) == "page"
for invalid in (drift, {}, {"urgent": 1}, {"urgent": None}):
    assert route(invalid) == "review"

fetch = Mock(side_effect=[{"urgent": True}, drift, {"urgent": False}])
queue = [route(fetch()) for _ in range(3)]
assert fetch.call_count == 3 and queue == ["page", "review", "normal"]
print(queue)
```

```text
Old rule failed: page
['page', 'review', 'normal']
```

</details>

The tests show how this consumer handles known examples. A live provider might send a different document shape. Confirm sample responses with its owner before deployment.

## Practice

### 1. Quick check

A row contains an actual Boolean false. A second row contains the text “false”. Where should the corrected function send each one?

<details>
<summary>Check your answer</summary>

Boolean false is a valid nonurgent signal, so it enters the normal queue. The string violates the agreed field type, so it goes to review. Guessing the sender’s intent could hide a broken integration.

</details>

### 2. Expose a misleading equality test · 7 minutes

1. In `demo.py` add `{"urgent": 0}` as the fourth response in `side_effect`. Update the loop length and expected call count to four. Predict the fourth queue entry and extend the expected list.
2. Run the script. Then replace the invalid-field condition with `if row.get("urgent") not in (True, False):` and rerun.
3. Identify the first failing assertion. Restore the strict type check and rerun all four responses.

<details>
<summary>Check your work</summary>

The fourth item belongs in review. Python compares 0 equal to False and 1 equal to True. The membership check lets both slip through. Restore the explicit type check and rerun the invalid cases. The standalone check containing the integer 1 fails first, before the queue is built.

</details>

## Quiz

1. Which test examines the routing decision without exercising the queue?
   - A. Call `route` directly with a known Boolean
   - B. Run the full fetch-and-append loop
   - C. Send one ticket through a live vendor

2. What does a passing test against a stub establish?
   - A. The provider still sends that exact shape
   - B. The live provider meets the response deadline
   - C. The consumer handled the supplied examples as expected

3. Which assertion catches an accidental switch from a Boolean type check to equality?
   - A. True routes to page
   - B. A missing field routes to review
   - C. Integer 1 routes to review

<details>
<summary>Answers and explanations</summary>

1. **A** — A direct call isolates the decision from transport and queue behavior.
2. **C** — A stub supplies predefined data. Independent provider evidence is needed to verify current behavior.
3. **C** — In Python, 1 compares equal to True even though the two values have different types.

</details>

## Interview

Take three minutes. Score one point each for reproducing the false page, separating the three levels of evidence and naming a response shape the stub misses.

## Handoff

“The local check holds ambiguous requests for review. The on-call lead must staff that queue and confirm the vendor's Boolean contract.”

## Sources

- [Python mock examples](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.mock.rst) show scripted return values and side effects.
- [Python unittest](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.rst) illustrates how to check expected results and failure cases.
- [Python JSON decoder](https://github.com/python/cpython/blob/3.12/Doc/library/json.rst) shows Boolean and string values decode to distinct types.

---

[← Graphs, intervals and state](../ENG-04/README.md) · [Software engineering](../../topics/ENG.md) · [Debugging an unfamiliar codebase →](../ENG-06/README.md)
