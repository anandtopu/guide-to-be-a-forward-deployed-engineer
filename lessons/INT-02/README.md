# INT-02 · Pagination, rate limits and retry budgets

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 2 of 8

**45 minutes** · Intermediate · Builds on [INT-01](../INT-01/README.md), [ENG-05](../ENG-05/README.md)

**Goal.** Fetch every page without skipping IDs, waiting too long or following the same cursor forever.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Read the status code and headers of an HTTP response, and say what a 4xx code asks of the client. [INT-01](../INT-01/README.md#status-codes-say-how-it-went) teaches this.
- Test code against a stand-in for a service that is not available. [ENG-05](../ENG-05/README.md#how-it-works) teaches stubs.
- Read Python that passes one function to another and that raises and catches exceptions. Sections 8.3 and 8.4 of the [Python tutorial](https://docs.python.org/3/tutorial/errors.html) cover exceptions. You need Python 3.10 or later.

The provider in this lesson is a local script with a simulated clock. Nothing uses the network and nothing really waits.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Status code.** A three-digit number at the top of a response that says how the request went. Taught in [INT-01](../INT-01/README.md).
- **Stub.** A stand-in for a real service that returns answers you prepared in advance. Taught in [ENG-05](../ENG-05/README.md).
- **Pagination.** Splitting a long list into smaller parts called pages, so that a client fetches it a piece at a time. New in this lesson.
- **Cursor.** A bookmark that the provider hands you with one page so that you can ask for the next. You send it back exactly as you received it. New in this lesson.
- **Rate limit.** A cap on how many requests a client may send in a period of time. New in this lesson.
- **Throttle.** To refuse or delay requests from a client that is sending too many. New in this lesson.
- **Retry budget.** A limit you set in advance on how much retrying a job may do, counted in seconds of waiting, number of calls or both. New in this lesson.
- **Deadline.** The moment by which the whole job must finish, including the time spent on the network. Taught in [ENG-07](../ENG-07/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A server answers a request with status 400. Should the client send the same request again?</summary>

No. A 4xx code means the client appears to have made a mistake, so the same request fails again. The client changes the request first. This lesson adds one 4xx code where the right change is to wait: 429. If the status ranges are not familiar, reread [Status codes say how it went in INT-01](../INT-01/README.md#status-codes-say-how-it-went).

</details>

<details>
<summary>2. In ENG-05 a stub stood in for the priority service. Why test against a stub when the real service exists?</summary>

A stub returns the responses you prepared, in the order you chose. The test gives the same result every time, runs without the network and can produce rare replies on demand. In this lesson both the provider and the clock are stand-ins, so a test of a two-second wait finishes instantly. If that idea is new, reread [How it works in ENG-05](../ENG-05/README.md#how-it-works).

</details>

**Pick your path.** New to pagination and rate limits: read in order. Know what a cursor and a 429 are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A records office hands out files one box at a time. With each box the clerk gives you a numbered slip for the next one. Sometimes you reach the counter and hear “come back in five minutes”. You still need the same box, so you keep the same slip until you have actually collected it.

APIs hand out large results in the same way. **Pagination** splits a long list into pages, and each page comes with a bookmark for the next. **Rate limiting** is the server telling a client to slow down. A careful client follows the bookmarks, waits when it is told to, and decides in advance how long it will wait and how many calls it will make. Those advance limits are its **retry budget**.

### Why lists come in pages

A server will not send 400,000 tickets in one response. The response would be slow to build, and one dropped connection would lose all of it. So the server returns a **page** of, say, 100 tickets and a way to ask for the next page. The client repeats the request until the server says there is nothing left.

There are two common ways to ask for the next page, and they behave differently when the list changes while you read it.

With **offset pagination** the client says “skip the first N items and give me the next K”. With **cursor pagination** the client sends back a **cursor**, a bookmark the provider issued with the previous page. The cursor means “continue after the last item I gave you”.

Take a list of four ticket IDs and a page size of two. You read the first page. Then someone deletes ticket 7.

| Step | Offset pagination | Cursor pagination |
| --- | --- | --- |
| List at the start | 7, 8, 9, 10 | 7, 8, 9, 10 |
| First request | Skip 0, take 2. You get 7 and 8. | No cursor yet. You get 7 and 8 and a cursor meaning “after 8”. |
| Ticket 7 is deleted | The list is now 8, 9, 10 | The list is now 8, 9, 10 |
| Second request | Skip 2, take 2. The server skips 8 and 9. You get 10. | “After 8”. You get 9 and 10. |
| Your export | 7, 8, 10. Ticket 9 is missing. | 7, 8, 9, 10 |

The offset client did nothing wrong and still lost a ticket. The page boundary moved underneath it. An insertion near the front of the list has the opposite effect and makes an item appear on two pages.

| | Offset pagination | Cursor pagination |
| --- | --- | --- |
| The request says | Skip N, take K | Continue from this bookmark |
| When items are added or removed during the read | Items can be skipped or repeated | The read continues from the same place |
| Jump straight to page 50 | Possible | Not possible. You walk the pages in order. |
| Client’s job | Compute the next offset | Send the cursor back unchanged |

A cursor protects you from moving boundaries. It does not freeze the data. A ticket edited during a long export may appear in its old or its new form. Ask each provider how its cursors behave during changes and whether it can hold a fixed snapshot for the whole export.

### Why a server says slow down

A provider serves many customers from shared machines. To keep one busy client from crowding out the rest, it sets a **rate limit**, a cap on requests per period. A client that goes over is **throttled**. The usual signal is status 429, Too Many Requests. The response may carry a `Retry-After` header that says how long to wait. The value is either a number of seconds, as in `Retry-After: 120`, or a date and time.

In INT-01 a 4xx code meant “change the request”. For 429 the change is the time. You send the same request for the same page, later.

### Why the client needs limits of its own

A loop that fetches pages and obeys waits can run forever in three different ways. Each needs its own guard.

| How the loop never ends | Guard | What the guard counts |
| --- | --- | --- |
| The provider keeps saying “wait” and the waits add up | A wait budget | Total seconds spent waiting |
| The provider keeps saying “wait zero seconds” | A call limit | Number of requests, whatever the delays |
| A page’s next cursor points back to a page already read | A record of used cursors | Cursors of pages collected so far |

The second row is easy to miss. Zero-second waits never use up a wait budget, so a client with only that guard sends requests as fast as it can for as long as the provider answers.

A customer cares about each failure. An export that hangs holds up whoever is waiting for the file. An export that skips records produces a report that looks complete and is wrong. A client that keeps sending requests while throttled can get its access suspended by the provider.

## Scenario

Lockwell runs parcel lockers and keeps its support tickets with an outside help-desk provider. Every night a script exports the day’s tickets into Lockwell’s reporting database. Rosa leads support operations. The company, the people and all numbers here are fictional. Only the linked real case and the sources describe real systems.

Rosa describes the problem like this: “Some nights the export stops halfway. Last Tuesday it ran until morning, and the provider wrote to us about the traffic. I need every ticket exactly once, and I need the job to give up cleanly when it cannot finish.” You succeed when the export returns every ID once, waits only as long as it was told to, and stops with a named reason when a limit is reached.

To keep the arithmetic small, the provider in this lesson returns two IDs per page. It can throttle requests. You have a five-second waiting budget and a separate cap of six calls.

### How it works

The export is one loop with three rules.

#### Rule 1. Follow the provider’s cursor

Start with the cursor `start`. Each successful page returns some IDs and a `next` value. If `next` holds a cursor, request that page. If `next` is empty, the list has ended and the export returns.

Treat the cursor as a sealed envelope. Send the value back exactly as you received it. Do not add one to it, decode it or build your own. A guessed cursor can skip records, and the provider may change what is inside the envelope at any time.

The end signal is the missing cursor and nothing else. A page with no IDs and a fresh cursor is not the end. The provider may have filtered that page’s items out, and later pages can still hold data.

#### Rule 2. On a 429, keep the cursor and wait within budget

A 429 carried no ticket data, so nothing was collected for that cursor. Keep the same cursor. Read the delay. If the delay is a whole number from zero up to the seconds left in the budget, wait that long, subtract it from the budget and request the same page again. If it is anything else, stop with the reason `delay budget`.

#### Rule 3. Stop for a named reason

| Outcome | Trigger | Result |
| --- | --- | --- |
| Finished | A page arrives with no next cursor | The list of IDs is returned |
| `delay budget` | The delay is not a whole number, is negative or is larger than the seconds left | The export stops before waiting |
| `cursor loop` | A successful page names a next cursor that was already used for a collected page | The export stops |
| `provider error` | Any status other than 200 or 429 | The export stops, so an error document is never read as a page |
| `call limit` | Six calls were made without finishing | The export stops |

```mermaid
flowchart TD
    Fetch[Request the current cursor] --> Throttled{Status 429?}
    Throttled -->|Yes| Budget{Delay fits budget?}
    Budget -->|Yes| Wait[Wait and keep cursor]
    Wait --> Fetch
    Budget -->|No| StopBudget[Stop for delay budget]
    Throttled -->|No| Ok{Status 200?}
    Ok -->|No| StopError[Stop for provider error]
    Ok -->|Yes| Read[Save IDs and read next cursor]
    Read -->|None| Done[Return every ID]
    Read -->|Already used| StopLoop[Stop for cursor loop]
    Read -->|New| Fetch
```

The diagram shows one pass through the loop. The client requests the page at the current cursor and looks at the status. A 429 leads to the budget check. If the delay fits, the client waits and asks for the same cursor again. If not, it stops for the delay budget. Any status other than 429 or 200 stops the export with a provider error. A 200 leads to saving the IDs and reading the next cursor. No next cursor ends the export with every ID. A cursor that was already used stops it for a cursor loop. A new cursor starts the next pass. Around the whole loop sits a counter that stops the export after six calls.

The set of used cursors holds the cursors of **successfully read pages** only. That detail separates a retry from a loop. Asking for `b` twice because the first attempt was throttled is a legitimate retry. A successful page that points back to a cursor already collected is a loop.

## Worked example

Export three tickets from a provider that returns up to two IDs at a time. Start with a five-second wait budget and a limit of six calls. Before you read the trace, predict the list of cursors the client sends, in order.

```mermaid
sequenceDiagram
    participant C as Export client
    participant P as Ticket provider
    C->>P: Page at cursor start
    P-->>C: 200 with IDs 7 and 8 and next cursor b
    C->>P: Page at cursor b
    P-->>C: 429 with Retry-After 2
    Note over C: Keep cursor b and wait 2 seconds
    C->>P: Page at cursor b again
    P-->>C: 200 with ID 9 and no next cursor
```

The diagram shows three requests from the export client to the ticket provider. The first returns IDs 7 and 8 and the cursor `b`. The second asks for `b` and is throttled with a two-second delay. The client keeps `b`, waits and asks again. The third returns ID 9 with no next cursor, which ends the export.

Now follow the client’s own records through the same three calls.

| Call | Cursor sent | Provider reply | Used cursors afterward | IDs afterward | Budget left | Client action |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `start` | 200, IDs 7 and 8, next cursor `b` | `start` | 7, 8 | 5 s | Save both IDs. Request `b`. |
| 2 | `b` | 429, `Retry-After: 2` | `start` | 7, 8 | 3 s | Keep `b`. Wait two seconds. |
| 3 | `b` | 200, ID 9, no next cursor | `start`, `b` | 7, 8, 9 | 3 s | Save 9 and stop. |

**Result.** Two pages took three calls. Each ticket appears once in the export `[7, 8, 9]`. The cursors sent were `start`, `b`, `b`. The simulated client records `[2]` as its wait history, so you can test the delay without waiting.

Look at call 2 in the table. The used set still holds only `start`. Adding `b` on the 429 would wrongly classify the retry in call 3 as a loop.

The program then feeds the same client three providers that never finish. Trace the first two by hand.

1. **A page that points at itself.** Every reply is 200 with no IDs and next cursor `start`. Call 1 collects the page for `start` and records it as used. The next cursor is `start`, which is already used. The export stops with `cursor loop` after one call.
2. **A delay that outgrows the budget.** Every reply is 429 with a three-second delay. On call 1 the delay fits the five-second budget, so the client waits three seconds and has two left. On call 2 the delay of three is larger than two. The export stops with `delay budget` after two calls and one wait.
3. **Zero-second delays.** Every reply is 429 with a delay of zero. Work out for yourself which guard stops this one. The quiz asks about it.

Two details of the code make it testable. The export function receives `fetch` and `wait` as arguments. In a test, `fetch` is a stub that returns prepared replies and `wait` is `waits.append`, which records the delay in a list. In production you would pass a function that calls the provider and `time.sleep`. The reply is a pair of a status and a dictionary. The dictionary carries the `Retry-After` value that a real response would carry as a header.

The check `type(delay) is not int` is deliberately strict. It refuses the text `"2"`, the decimal `2.5` and the value `True`, which Python would otherwise accept as the number 1.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `budget=5` in the `def` line | A default. A caller that leaves `budget` out gets 5 |
| `used = set()`, `used.add(x)`, `x in used` | A **set** holds each value once. Create an empty one, add a value, ask whether a value is there |
| `for _ in range(6):` | Repeat six times. The underscore marks a value the loop does not use |
| `0 <= delay <= budget` | True when `delay` lies between the two limits |
| `budget -= delay` | Subtract the delay from the budget |
| `continue` | Skip the rest of this pass and start the next one |
| `ids.extend(more)` | Add every item of another list to the end of `ids` |
| `pages = iter([...])` and `next(pages)` | Hand out the items of the list one at a time, one for each call to `next` |
| `lambda cursor: reply` | A small function with no name. It takes a cursor and always returns `reply` |
| `else:` after `except` | Runs only when no error was raised. Here that means the guard failed to stop the export |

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

The single printed line shows the exported IDs, the cursors sent and the waits. The loop at the end prints nothing. It passes only if each never-ending provider is stopped for the expected reason.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Moving to the next cursor after a 429 | The throttled page is never collected, and the export looks complete with records missing | Keep the same cursor until that page returns 200 |
| Building the next cursor yourself | Records are skipped or repeated, and the client breaks when the provider changes its cursor format | Send back the provider’s value unchanged |
| Guarding only the total wait | A stream of zero-second throttles keeps the client calling without end | Add a limit on the number of calls |
| Stopping when a page has no items | Pages after the empty one are never read | Stop only on the provider’s end signal, here a missing next cursor |
| Reading the body before checking the status | An error document is treated as a page of results | Check the status first and stop on anything unexpected |

## Field case

### A nightly export obeys every wait and still misses cutoff

A billing team starts its final export at 21:59:50 UTC. At 22:00:00 it must hand either a complete file or a delay notice to finance. The client allows five seconds of waiting and six calls. Each network call in the rehearsal takes three seconds.

| Elapsed | Event | Time left until cutoff |
| --- | --- | ---: |
| 0–3 s | First page succeeds and supplies cursor B | 7 s |
| 3–6 s | Request for B returns 429 with a two-second delay | 4 s |
| 6–8 s | Client waits as instructed | 2 s |
| 8–11 s | Retry would return the final page | One second late |

The local counters allow another request. A **deadline** covers the whole operation, including time spent receiving data and any final file write. Here the expected retry alone needs longer than the remaining time. Keep the partial file separate, save the confirmed progress and notify finance. Resume at B if the provider still accepts that cursor. In production use a clock measuring elapsed time to enforce the overall budget.

**Header change.** At 21:59:56 a different provider returns an HTTP date equivalent to 22:00:01 UTC for the earliest retry. Can this client proceed?

<details>
<summary>Compare the two clocks</summary>

The implied delay is five seconds and only four remain. Defer the export. The sample accepts integer seconds only. A provider adapter must parse a supported date using a reliable UTC clock and avoid treating an unrecognized date as zero delay.

</details>

## Practice

### 1. Basic · Tell a retry from a loop

The trace shows `["start", "b", "b"]`. Why does the repeated bookmark represent a legitimate retry here, while a successful response pointing back to the same bookmark would be a problem?

<details>
<summary>Check your answer</summary>

The first request for b was throttled, so no page was collected for that bookmark. A successful page pointing to itself would ask the client to fetch a page it already collected.

</details>

### 2. Intermediate · Test the exact delay budget

Allow six minutes.

1. In the successful `pages` fixture change the delay from two to five seconds. Update the expected `waits` list to `[5]` and rerun.
2. Change the same delay to six. Wrap the call assigning `ids` in `try` and catch `RuntimeError`. In that handler print the error, `calls` and `waits`, then stop with `raise SystemExit` so the later success assertion cannot read an undefined result.
3. Run the script from the beginning each time to reset the page iterator. Compare how many requests and waits occurred in each case.

<details>
<summary>Check your work</summary>

Five fits. Six raises `delay budget` after two calls without waiting. If the cursor changes on a throttle, the export can skip tickets. For five seconds the trace still has three calls. For six seconds it stops at `["start", "b"]` and the waits list stays empty.

</details>

### 3. Advanced · Export against a deadline and resume from a checkpoint

Allow 45 to 60 minutes. Use only the Python standard library.

The field case showed that a wait budget is not a deadline. Rosa now wants the production rule: “At the cutoff I get a complete file or a clear notice. If it is a notice, the next run picks up where this one stopped. It must not start again from the first page.”

Write a new `export` with these rules.

1. **One clock.** The function receives a `clock` object with `now()`, which returns elapsed seconds, `utc()`, which returns the matching date and time, and `sleep(seconds)`. Write a fake clock for tests. The fake provider adds three seconds to the clock on every call, to stand for network time.
2. **A deadline that includes network time.** Before each call, pause if the call cannot finish in time, taking three seconds per call. After a 429, pause without waiting if the delay plus the next call would pass the deadline.
3. **Both forms of `Retry-After`.** Accept a whole number of seconds, which the fake provider passes as a Python integer, or an HTTP date such as `Fri, 25 Dec 2026 22:00:01 GMT`. Turn a date into seconds with the clock’s `utc()`. A value you cannot read must pause the export. It must never be treated as zero.
4. **A checkpoint.** Pausing raises an exception that carries the reason, the cursor to resume from and the IDs collected so far. The function accepts a starting cursor so a later run can continue.
5. **The old guards stay.** Keep the call limit, and pause when it is reached so that a later run can continue. A cursor loop and an unexpected status still stop the export with an error.

Reproduce the field case with a ten-second deadline. Then resume from the checkpoint and show that the two runs together hold every ID once. Hand in the program, its output and two sentences on what the next run needs to have saved.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class Paused(Exception):` | A **class** is a plan for objects that keep data and functions together. This one is a new kind of exception |
| `def __init__(self, ...):` | Runs when the object is created. `self` is that object, and `self.cursor` is a value it keeps |
| `super().__init__(reason)` | Let the ordinary exception store the reason, so that printing it shows the text |
| `timedelta(seconds=6)` | A length of time that you can add to a date and time |
| `parsedate_to_datetime(value)` | Turn an HTTP date into a date and time. It raises `ValueError` for text such as `soon` |
| `ceil((when - utc_now).total_seconds())` | The seconds between two moments, rounded up to a whole number |
| `max(0, x)` | The larger of the two, so a date in the past gives 0 |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |
| `fetch` defined inside `provider` | A function defined inside another one. It still remembers `clock` and `replies` after `provider` has returned it |
| `run("resume", ..., deadline=10)` | Pass a value by its name |
| `f"cursor {stop.cursor!r}"` | Text with the value filled in. `!r` shows it with its quotation marks |
| `[...] * 9` | A list with the same item nine times |
| `len(set(ids))` | How many different values the list holds. Comparing it with `len(ids)` counts the duplicates |

```python
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from math import ceil


class Paused(Exception):
    """The export stopped early. Carry what is needed to resume."""

    def __init__(self, reason, cursor, ids):
        super().__init__(reason)
        self.cursor, self.ids = cursor, ids


class FakeClock:
    """Elapsed seconds for budgets, plus the matching UTC time for dates."""

    def __init__(self, start):
        self.start, self.elapsed, self.sleeps = start, 0, []

    def now(self):
        return self.elapsed

    def utc(self):
        return self.start + timedelta(seconds=self.elapsed)

    def sleep(self, seconds):
        self.sleeps.append(seconds)
        self.elapsed += seconds


def delay_from(value, utc_now):
    """Return whole seconds to wait, or None when the value cannot be trusted."""
    if type(value) is int:
        return value if value >= 0 else None
    if not isinstance(value, str):
        return None
    try:
        when = parsedate_to_datetime(value)
    except ValueError:
        return None
    if when.tzinfo is None:
        return None
    return max(0, ceil((when - utc_now).total_seconds()))


def export(fetch, clock, deadline, cursor="start", max_calls=6, call_seconds=3):
    used, ids = set(), []
    for _ in range(max_calls):
        if clock.now() + call_seconds > deadline:
            raise Paused("deadline", cursor, ids)
        status, payload = fetch(cursor)
        if status == 429:
            delay = delay_from(payload.get("Retry-After"), clock.utc())
            if delay is None:
                raise Paused("unreadable Retry-After", cursor, ids)
            if clock.now() + delay + call_seconds > deadline:
                raise Paused("deadline", cursor, ids)
            clock.sleep(delay)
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
    raise Paused("call limit", cursor, ids)


def provider(clock, replies, call_seconds=3):
    replies = iter(replies)

    def fetch(cursor):
        clock.elapsed += call_seconds  # each call takes three seconds on the wire
        return next(replies)

    return fetch


START = datetime(2026, 12, 25, 21, 59, 50, tzinfo=timezone.utc)
PAGE_1 = (200, {"ids": [7, 8], "next": "b"})
PAGE_2 = (200, {"ids": [9], "next": None})


def run(label, replies, deadline, cursor="start"):
    clock = FakeClock(START)
    try:
        ids = export(provider(clock, replies), clock, deadline, cursor)
        print(f"{label}: done {ids} at {clock.now()} s, slept {clock.sleeps}")
        return ids, None
    except Paused as stop:
        print(f"{label}: paused ({stop}) at {clock.now()} s, "
              f"cursor {stop.cursor!r}, kept {stop.ids}, slept {clock.sleeps}")
        return stop.ids, stop.cursor


run("roomy deadline", [PAGE_1, (429, {"Retry-After": 2}), PAGE_2], deadline=20)
first, cursor = run("field case", [PAGE_1, (429, {"Retry-After": 2}), PAGE_2], deadline=10)
second, _ = run("resume", [PAGE_2], deadline=10, cursor=cursor)
print("combined", first + second, "duplicates", len(first + second) - len(set(first + second)))
run("date header", [PAGE_1, (429, {"Retry-After": "Fri, 25 Dec 2026 22:00:01 GMT"}), PAGE_2], deadline=10)
run("date fits", [PAGE_1, (429, {"Retry-After": "Fri, 25 Dec 2026 21:59:57 GMT"}), PAGE_2], deadline=10)
run("bad header", [PAGE_1, (429, {"Retry-After": "soon"}), PAGE_2], deadline=60)
run("zero delays", [(429, {"Retry-After": 0})] * 9, deadline=60)

assert first == [7, 8] and cursor == "b" and second == [9]
assert delay_from("Fri, 25 Dec 2026 22:00:01 GMT", START + timedelta(seconds=6)) == 5
assert delay_from("Fri, 25 Dec 2026 21:00:00 GMT", START) == 0
assert delay_from(True, START) is None and delay_from(-1, START) is None
```

```text
roomy deadline: done [7, 8, 9] at 11 s, slept [2]
field case: paused (deadline) at 6 s, cursor 'b', kept [7, 8], slept []
resume: done [9] at 3 s, slept []
combined [7, 8, 9] duplicates 0
date header: paused (deadline) at 6 s, cursor 'b', kept [7, 8], slept []
date fits: done [7, 8, 9] at 10 s, slept [1]
bad header: paused (unreadable Retry-After) at 6 s, cursor 'b', kept [7, 8], slept []
zero delays: paused (call limit) at 18 s, cursor 'start', kept [], slept [0, 0, 0, 0, 0, 0]
```

A correct result has these features.

- **Roomy deadline.** With 20 seconds the export finishes at 11 seconds: three calls of three seconds and one two-second wait.
- **Field case.** With 10 seconds the export pauses at 6 seconds, before waiting. A two-second wait plus a three-second call would end at 11. The checkpoint holds cursor `b` and IDs 7 and 8, and the list of sleeps is empty.
- **Resume.** A second run that starts at `b` returns ID 9. The combined list is `[7, 8, 9]` with 0 duplicates. If you see 7 and 8 twice, your second run started from `start`.
- **Date header.** At 21:59:56 a retry time of 22:00:01 is a five-second delay. Five plus three does not fit in the four seconds left, so the export pauses. A retry time of 21:59:57 is a one-second delay and finishes exactly at 10 seconds.
- **Bad header.** The text `soon` pauses the export with its own reason even though 60 seconds were available. A solution that waits zero seconds here is wrong.
- **Zero delays.** Six calls and six zero-second sleeps end in a call-limit pause at 18 seconds.

The next run needs the cursor and the IDs already written, saved somewhere that survives the process. It also needs to know whether the provider still honors an old cursor. If it does not, the safe fallback is a fresh export into a new file.

A reviewer would ask three questions. Does the checkpoint get saved before the notice is sent? Is the partial file kept apart from complete files, so finance never loads it by mistake? And is `clock.now()` backed by a clock that only moves forward, such as `time.monotonic()`, in production?

</details>

## Quiz

1. A page is empty but contains an unseen next cursor. What does this client do?
   - A. Stop because the result list is empty
   - B. Repeat the current cursor until it returns data
   - C. Continue with the provided cursor

2. A job has seven seconds left. Its next response requires four seconds of waiting. The retry requires at least four seconds on the network. What should the client do?
   - A. Shorten the requested wait by one second
   - B. Start the retry immediately and charge the delay afterward
   - C. Keep the current cursor and defer the unfinished export

3. Every request gets a 429 with a delay of zero. Which limit stops this demonstration?
   - A. The six-call limit
   - B. Daily storage allowance
   - C. Wait budget alone

<details>
<summary>Answers and explanations</summary>

1. **C** — This contract uses an absent next cursor, represented by `None`, as its end signal.
2. **C** — The wait and minimum request time together require eight seconds. The client cannot meet the deadline while respecting the provider’s delay.
3. **A** — Zero-second waits never reduce the remaining time. Counting attempts still guarantees a stop.

</details>

## Interview

**Three minutes.** Explain why an export client needs two separate limits. Then the interviewer adds a hard cutoff time. Score one point for each item.

- Identify the zero-delay loop that a wait budget alone cannot stop.
- Preserve the cursor across a throttled request.
- Add a real deadline that includes time on the network.

## Handoff

“The simulated export returned three IDs. Operations should hold partial files when the budget expires.”

Say what was not tested. The provider and the clock were stand-ins, so real network time and the provider’s real limits are still unknown. Rosa’s operations team owns the rule for partial files. The engineer who runs the export owns the budget values and should set them from the provider’s published limits and the nightly cutoff.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Bookmarks look different at every provider.** Read each provider’s page on pagination before you write the loop.

| Provider | How you ask for the next page | How the end is signaled | Page size |
| --- | --- | --- | --- |
| [GitHub REST API](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api) | Follow the address marked `rel="next"` in the `link` response header | No `rel="next"` entry | `per_page`, at most 100 on most endpoints |
| [Stripe API v1](https://docs.stripe.com/api/pagination) | Send the ID of the last object you received as `starting_after` | `has_more` is false | `limit` from 1 to 100, 10 by default |
| [Slack Web API](https://docs.slack.dev/apis/web-api/pagination/) | Send `next_cursor` from `response_metadata` back as `cursor` | `next_cursor` is empty, null or absent | `limit`, at most 1,000. Slack recommends 100 to 200. |

**Rate limits carry more than one header.** GitHub’s [rate limit guide](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) is a good example of a full contract. Each response reports how many requests remain in `x-ratelimit-remaining` and when the count resets in `x-ratelimit-reset`. A throttled request gets a 403 or a 429, so this lesson’s loop, which looks only for 429, would need a rule for both. If `retry-after` is present, the client waits that many seconds. If it is absent and no requests remain, the client waits until the reset time. Otherwise the guide says to wait at least one minute, then to lengthen the wait after each further refusal and give up after a set number of tries. It warns that a client that keeps sending requests while limited may be banned. A standard set of headers named `RateLimit` and `RateLimit-Policy` is being written at the IETF. On 25 December 2026 it was still an [Internet-Draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/), so do not assume a provider sends them.

**When no delay is given, back off.** A provider that answers 429 or 503 without `Retry-After` leaves the wait to you. The usual answer is **exponential backoff**: wait a short time, then double it after each failure, up to a cap. Add **jitter**, a random part, so that many clients throttled at the same moment do not all return at the same moment. The [AWS SDK retry documentation](https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html) gives its formula as a random fraction of the smaller of 20 seconds and the base delay doubled once per retry. The chart uses the one-second base that page gives for throttling errors. On 25 December 2026 the page said these timings were opt-in, through the setting `AWS_NEW_RETRIES_2026=true`, until they become the default.

```mermaid
xychart-beta
    title "Longest possible wait before each retry"
    x-axis "Retry number" [1, 2, 3, 4, 5, 6, 7]
    y-axis "Seconds" 0 --> 25
    line [1, 2, 4, 8, 16, 20, 20]
```

The chart plots the longest wait against the retry number. It doubles from 1 second at the first retry to 16 seconds at the fifth. The sixth would be 32 seconds, so the 20-second cap takes over and the line goes flat. With jitter, each real wait is a random value between zero and the plotted number.

**Libraries will do the waiting, inside limits you choose.**

| Tool | What it does | Settings to know |
| --- | --- | --- |
| [urllib3 `Retry`](https://urllib3.readthedocs.io/en/stable/reference/urllib3.util.html) | Retries failed HTTP requests for Python programs | `respect_retry_after_header` is on by default and applies to 413, 429 and 503. `total` caps the retries, `backoff_factor` and `backoff_max` shape the waits, and `backoff_jitter` adds randomness. The default list of methods it retries after an error response leaves out POST. |
| AWS SDKs, standard retry mode | Retry calls to AWS services | Three attempts by default, counting the first. Backoff with jitter. A retry quota stops retries when too many calls are failing. |

Read those defaults before you rely on them.

**Retries multiply.** A retry adds load to a service that is already struggling. The Amazon Builders' Library article on [timeouts, retries and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) gives the arithmetic. Suppose a request passes through five layers and each layer tries three times before giving up. The database at the bottom can see 3 × 3 × 3 × 3 × 3 = 243 times its normal load. Google’s SRE book describes two budgets for [handling overload](https://sre.google/sre-book/handling-overload/): at most three attempts per request, and a per-client cap that keeps retries to about 10% of traffic. [SYS-08](../SYS-08/README.md) works through this problem.

**Team habits that prevent surprises.**

- Save a checkpoint after every collected page: the cursor, a count and where the rows went. Keep ticket text out of logs.
- Write a partial export to a different place from a complete one, and make the job’s exit status say which it produced.
- Run one export at a time for each credential, at a quiet hour, so the export does not use up the limit that live users need.

**Where this lesson’s version breaks.** It holds every ID in memory. It loses its place when the process dies. It has no timeout on a single call, so one stalled connection can use up the whole night. The Advanced exercise and the project task fix the first two.

### A real case

Slack’s engineering blog describes how its API outgrew its first pagination design in [Evolving API Pagination at Slack](https://slack.engineering/evolving-api-pagination-at-slack/), written by Michael Hahn and published on 15 August 2017.

Slack’s API began with no pagination. Lists grew, and the team added offset pagination with `count` and `page` parameters. The article names two problems with it. The database had to read every row up to the offset and then throw those rows away, which got slower the deeper a client went. And on a list that receives frequent writes, the page window shifted between requests. In the article’s example, new messages arrive after the first page is read and the second request returns the same results again. The article also notes that some methods were designed for a few hundred records and later returned hundreds of thousands.

The replacement was cursor pagination with one shape across methods. A client sends `cursor` and `limit`. The response carries `next_cursor` inside `response_metadata`, and an empty string means the list has ended. On the server, the query asks for one row more than the limit. The extra row is not returned, and its ID becomes the next cursor. Slack encodes the cursor in Base64. The article’s sample cursor `dXNlcjpXMDdRQ1JQQTQ=` decodes to `user:W07QCRPA4`. The stated reason is that the server can change what is inside a cursor for each method without changing the interface. The article is also open about the cost: a cursor gives no total count and no way to jump to a page.

Take three things from it. The skipped and repeated items in this lesson’s key idea happened in a real product. A cursor is encoded so that the provider can change it, which is why you send it back unchanged. And the end signal is specific to the provider: Slack’s is an empty string, where this lesson uses a missing value.

### Project task

Build a paginated provider and a resumable exporter on your own computer. Allow 60 to 90 minutes. You need only Python. The work prepares you for [CAP-01](../CAP-01/README.md), where you ingest events for two accounts, and for the timed exercise in [IVW-02](../IVW-02/README.md).

1. **Build the basic version.** Write a provider with `http.server` that holds 25 fictional ticket IDs and answers `GET /tickets?cursor=...` with a JSON body of two IDs and a `next` cursor, or `null` at the end. Write a client with `urllib.request` that uses this lesson’s loop and writes each ID to a file as it arrives.
   *Acceptance check:* the file holds 25 IDs with no repeats, and the provider’s log shows 13 requests.
2. **Extend it.** Make the provider answer every fourth request with status 429 and a real `Retry-After: 1` header. Two things differ from the lesson’s stub. `urllib.request` raises `HTTPError` for a 429, so catch it and read its status and headers. And a real header arrives as text, so turn `"1"` into a whole number, and treat text that is not a number as unreadable. Give the client a wait budget and a call limit sized for this job. Then add an offset mode to both sides. After the client has read three pages, delete one ID from the first page inside the provider.
   *Acceptance check:* the cursor client still exports every remaining ID once. The offset client misses exactly one ID that still exists, and you can name it before you run the test. With 13 pages and every fourth request refused, the cursor client makes 17 requests and waits 4 seconds in total.
3. **Harden it.** After each collected page, save a checkpoint file with the next cursor and the number of IDs written so far. The process can die after it writes a page and before it saves the checkpoint. So when it resumes, first cut the output file back to the number of IDs in the checkpoint. Stop the client with Ctrl+C partway through and start it again. Add one deadline for the whole run, measured with `time.monotonic()`, and a timeout on each call. When the deadline passes, the client exits with a nonzero status and leaves a file whose name says it is partial.
   *Acceptance check:* after an interrupted run and a resumed run, the output still holds every ID once. A fresh run with a deadline of three seconds, against the provider that still refuses every fourth request, ends with a partial file, a saved checkpoint and a nonzero exit status. A test fails if a complete-looking file is ever produced by a run that did not reach the end signal.

### Keep learning

- [Best practices for using the REST API](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api) from GitHub. A provider’s own list of what a polite client does, including how to react to rate limit errors. Suits an Intermediate reader.
- [Evolving API Pagination at Slack](https://slack.engineering/evolving-api-pagination-at-slack/). Read it for the server’s side of the design, including the trade-offs the team accepted. Suits an Intermediate reader.
- [urllib3 `Retry`](https://urllib3.readthedocs.io/en/stable/reference/urllib3.util.html). Read every parameter once, then configure a client for the provider in the project task. Suits an Intermediate reader.
- [Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) from the Amazon Builders' Library. It explains why retries can make an outage worse and how backoff, jitter and local retry limits help. Suits an Advanced reader.
- [Handling Overload](https://sre.google/sre-book/handling-overload/), chapter 21 of Google’s Site Reliability Engineering book, free online. Read the part on deciding when to retry. Suits an Advanced reader.

## Sources

- [HTTP Retry-After syntax](https://github.com/httpwg/http-core/blob/bde37f634681bd5462568b73aa722af9c9a3ef5e/rfc9110.xml#L5750-L5785) gives both the date and delay forms of the field.
- [GitHub pagination](https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/using-pagination-in-the-rest-api.md) shows following the provider’s next link. This exercise uses a token instead.
- [GitHub rate limits](https://github.com/github/docs/blob/main/content/rest/using-the-rest-api/rate-limits-for-the-rest-api.md) documents throttling and waiting for the indicated retry delay.
- [RFC 6585, section 4](https://www.rfc-editor.org/rfc/rfc6585.html) defines status 429 and allows a `Retry-After` header with it.
- [Evolving API Pagination at Slack](https://slack.engineering/evolving-api-pagination-at-slack/) supports the comparison of offset and cursor pagination and the real case.
- [Slack API pagination](https://docs.slack.dev/apis/web-api/pagination/) gives the current end signal and the `limit` range.
- [Stripe API pagination](https://docs.stripe.com/api/pagination) documents `starting_after`, `has_more` and the `limit` range.
- [urllib3 utilities reference](https://urllib3.readthedocs.io/en/stable/reference/urllib3.util.html) lists the `Retry` parameters and their defaults.
- [AWS SDK retry behavior](https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html) gives the default of three attempts, the backoff formula with its 20-second cap, the retry quota and the opt-in setting.
- [RateLimit header fields for HTTP](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/) shows the draft’s status and the header names it defines.

---

[← HTTP, REST and API contracts](../INT-01/README.md) · [Integrations](../../topics/INT.md) · [Retry a support ticket import safely →](../INT-03/README.md)
