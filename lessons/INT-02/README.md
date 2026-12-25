# INT-02 · Pagination, rate limits and retry budgets

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 2 of 7

**30 minutes** · Intermediate · Builds on [INT-01](../INT-01/README.md), [ENG-05](../ENG-05/README.md)

**Goal.** Fetch every page without skipping IDs, waiting too long or following the same cursor forever.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ functions and test doubles. The provider is a local script with a simulated clock.

## Key idea

A records clerk gives you a numbered slip for the next box of files. You arrive at the counter and hear “come back in five minutes”. You still need the same box. Keep the slip until you actually collect the records.

**Pagination** divides a large result into smaller pages. **Rate limiting** restricts how often a client may ask for work. A wait budget limits the total time spent obeying delays. A call limit protects against rapid repeated requests even when each delay is zero.

## Scenario

A ticket export sometimes stops halfway and sometimes runs forever. The provider returns only two IDs per page. It can throttle requests, meaning it temporarily asks the client to slow down. You have a five-second waiting budget and a separate cap on calls.

### How it works

```mermaid
flowchart LR
    Fetch --> Status{429?}
    Status -->|Yes| Budget[Check remaining delay budget]
    Budget -->|Fits| Fetch
    Status -->|No| Read[Collect and inspect cursor]
    Read -->|Fresh cursor| Fetch
    Read -->|End| Done
```

A **cursor** is a provider-issued bookmark. Send the supplied value unchanged. Guessing the next value can skip records. A successful page advances the bookmark. A 429 asks you to slow down. This fake provider sends `Retry-After` as nonnegative whole seconds, so wait the indicated time before requesting the same page again.

## Worked example

Export three tickets from a provider that returns up to two IDs at a time. Start with a five-second wait budget and a maximum of six calls.

| Call | Cursor sent | Provider reply | Client action |
| --- | --- | --- | --- |
| 1 | `start` | 200, IDs 7 and 8, next cursor `b` | Save both IDs. Request `b`. |
| 2 | `b` | 429, `Retry-After: 2` | Keep `b`. Wait two seconds, leaving three seconds available. |
| 3 | `b` | 200, ID 9, no next cursor | Save 9 and stop. |

**Result.** Two pages took three calls. Each ticket appears once in the export `[7, 8, 9]`. The simulated client records `[2]` as its wait history so you can test the delay instantly.

If the final page had pointed back to `start`, the client would stop with a cursor-loop error. It already collected that page. Retrying `b` is safe because the 429 supplied no ticket data.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py INT-02`.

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

</details>

## Practice

### 1. Quick check

The trace shows `["start", "b", "b"]`. Why does the repeated bookmark represent a legitimate retry here, while a successful response pointing back to the same bookmark would be a problem?

<details>
<summary>Check your answer</summary>

The first request for b was throttled, so no page was collected for that bookmark. A successful page pointing to itself would ask the client to fetch a page it already collected.

</details>

### 2. Test the exact delay budget · 6 minutes

1. In the successful `pages` fixture change the delay from two to five seconds. Update the expected `waits` list to `[5]` and rerun.
2. Change the same delay to six. Wrap the call assigning `ids` in `try` and catch `RuntimeError`. In that handler print the error, `calls` and `waits`, then stop with `raise SystemExit` so the later success assertion cannot read an undefined result.
3. Run the script from the beginning each time to reset the page iterator. Compare how many requests and waits occurred in each case.

<details>
<summary>Check your work</summary>

Five fits. Six raises `delay budget` after two calls without waiting. If the cursor changes on a throttle, the export can skip tickets. For five seconds the trace still has three calls. For six seconds it stops at `["start", "b"]` and the waits list stays empty.

</details>

## Quiz

1. A page is empty but contains an unseen next cursor. What does this client do?
   - A. Stop because the result list is empty
   - B. Repeat the current cursor until it returns data
   - C. Continue with the provided cursor

2. After waiting three seconds out of five, the next response requests another three. What should happen?
   - A. Stop and report that the requested delay exceeds the budget
   - B. Restart the five-second budget on this response
   - C. Wait only the remaining two seconds, then retry

3. Every request gets a 429 with a delay of zero. Which limit stops this demonstration?
   - A. The six-call limit
   - B. Daily storage allowance
   - C. Wait budget alone

<details>
<summary>Answers and explanations</summary>

1. **C** — This contract uses an absent next cursor, represented by `None`, as its end signal.
2. **A** — Retrying early would disregard the server’s delay. Resetting the budget could exceed the client’s allowed wait.
3. **A** — Zero-second waits never reduce the remaining time. Counting attempts still guarantees a stop.

</details>

## Interview

In three minutes explain why two limits matter. Score one each for identifying zero-delay loops, preserving the cursor and adding a real network deadline.

## Handoff

“The simulated export returned three IDs. Operations should hold partial files when the budget expires.”

## Sources

- [GitHub pagination](https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/using-pagination-in-the-rest-api.md) shows following the provider's next link. This exercise uses a token instead.
- [GitHub rate limits](https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/rate-limits-for-the-rest-api.md) documents throttling and waiting for the indicated retry delay.

---

[← HTTP, REST and API contracts](../INT-01/README.md) · [Integrations](../../topics/INT.md) · [Retry a support ticket import safely →](../INT-03/README.md)
