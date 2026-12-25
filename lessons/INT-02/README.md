# INT-02 · Pagination, rate limits and retry budgets

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Prerequisites INT-01, ENG-05**. Use Python 3.10+ functions and test doubles. The provider is a local script with a simulated clock.

## Scenario

A ticket export sometimes stops halfway and sometimes runs forever. The provider returns only two IDs per page. It can throttle requests. You have a five-second waiting budget and a separate cap on calls.

## How it works

```mermaid
flowchart LR
    Fetch --> Status{429?}
    Status -->|Yes| Budget[Check remaining delay budget]
    Budget -->|Fits| Fetch
    Status -->|No| Read[Collect and inspect cursor]
    Read -->|Fresh cursor| Fetch
    Read -->|End| Done
```

A cursor is a provider-issued bookmark. Treat it as opaque. A successful page advances the bookmark. A 429 asks you to slow down. This fake provider sends `Retry-After` as nonnegative whole seconds, so wait the indicated time before requesting the same page again.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Trace the cursor on each request. The function uses a list to record waits without sleeping.

Run the example from the guide root with `python3 tools/example.py INT-02`.

<!-- run-example -->
```python
def export(fetch, wait, budget=5):
    cursor, used, ids = "start", set(), []
    for _ in range(6):
        status, payload = fetch(cursor)
        if status == 429:
            delay = payload["Retry-After"]
            if type(delay) is not int or not 0 <= delay <= budget:
                raise RuntimeError("delay budget")
            wait(delay)
            budget -= delay
            continue
        if status != 200:
            raise RuntimeError("provider error")
        used.add(cursor)
        ids.extend(payload["ids"])
        cursor = payload["next"]
        if cursor is None:
            return ids
        if cursor in used:
            raise RuntimeError("cursor loop")
    raise RuntimeError("call limit")

calls, waits = [], []
pages = iter([(200, {"ids": [7, 8], "next": "b"}),
              (429, {"Retry-After": 2}),
              (200, {"ids": [9], "next": None})])

def fetch(key):
    calls.append(key)
    return next(pages)

ids = export(fetch, waits.append)
assert calls == ["start", "b", "b"] and waits == [2] and ids == [7, 8, 9]
print(ids, calls, waits)
for reply, reason in [
    ((200, {"ids": [], "next": "start"}), "cursor loop"),
    ((429, {"Retry-After": 3}), "delay budget"),
    ((429, {"Retry-After": 0}), "call limit"),
]:
    try:
        export(lambda cursor: reply, lambda seconds: None)
    except RuntimeError as error:
        assert str(error) == reason
    else:
        raise AssertionError(reason)
```

```text
[7, 8, 9] ['start', 'b', 'b'] [2]
```

## Practice

In six minutes change the successful retry delay to five and update the expected waits to `[5]`. Then try six and catch `RuntimeError` around the export. Record waits and call counts on failure.

<details>
<summary>Check your work</summary>

Five fits. Six raises `delay budget` after two calls without waiting. If the cursor changes on a throttle, the export can skip tickets.

</details>

## Interview

In three minutes explain why two limits matter. Score one each for identifying zero-delay loops, preserving the cursor and adding a real network deadline.

## Handoff

“The simulated export returned three IDs. Operations should hold partial files when the budget expires.”

## Sources

- [GitHub pagination](https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/using-pagination-in-the-rest-api.md) shows following the provider's next link. This exercise uses a token instead.
- [GitHub rate limits](https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/rate-limits-for-the-rest-api.md) documents throttling and waiting for the indicated retry delay.
