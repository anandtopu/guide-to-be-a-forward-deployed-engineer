# ENG-05 · Unit, integration and contract tests

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 30 minutes · Prerequisites ENG-02**. Use Python 3.10+ and its built-in test tools. No connection to a vendor is needed.

## Scenario

The priority service is down during development. Yesterday its response changed from `{"urgent": false}` to `{"urgent": "false"}`. Night staff received a page for every ticket because a nonempty Python string is truthy.

## How it works

```mermaid
flowchart LR
    Stub[Simulated service] --> V{Boolean field?}
    V -->|Yes| Route
    V -->|No| Review
    Route --> Queue
```

A **unit test** checks a decision directly. A **contract test** checks that both sides agree on field names and types. An **integration test** checks how pieces interact. Here a stub supplies recorded shapes, the validator enforces the contract and an in-memory list stands in for the queue.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Predict which branch the old function takes. The first assertion intentionally catches its wrong answer. A missing failure makes the demonstration stop.

Run the example from the guide root with `python3 tools/example.py ENG-05`.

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

The tests show how this consumer handles known examples. A live provider might send a different document shape. Confirm sample responses with its owner before deployment.

## Practice

In seven minutes add a fourth stub response, `{"urgent": 0}`. Update the loop length, call count and expected queue. Try changing the type check to `row.get("urgent") in (True, False)` as the acceptance rule.

<details>
<summary>Check your work</summary>

The fourth item belongs in review. Python compares 0 equal to False and 1 equal to True. The membership check lets both slip through. Restore the explicit type check and rerun the invalid cases.

</details>

## Interview

Take three minutes. Score one point each for reproducing the false page, separating the three levels of evidence and naming a response shape the stub misses.

## Handoff

“The local check holds ambiguous requests for review. The on-call lead must staff that queue and confirm the vendor's Boolean contract.”

## Sources

- [Python mock examples](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.mock.rst) show scripted return values and side effects.
- [Python unittest](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.rst) illustrates how to check expected results and failure cases.
- [Python JSON decoder](https://github.com/python/cpython/blob/3.12/Doc/library/json.rst) shows Boolean and string values decode to distinct types.
