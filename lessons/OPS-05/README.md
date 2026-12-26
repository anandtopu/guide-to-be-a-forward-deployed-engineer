# OPS-05 · Logs, metrics and distributed traces

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 5 of 10

**45 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-02](../SYS-02/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Use a request reference to separate time spent waiting in a queue from time spent doing work.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

The lesson runs on your own machine with Python. You need no monitoring product and no cloud account. Every person, company, ticket and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Explain why a service can reply "accepted" before the work is finished, and what a queue and a worker do in between. [SYS-02](../SYS-02/README.md#key-idea) teaches this.
- Name the smallest set of fields another team needs, and say why personal data stays out of logs. [SEC-01](../SEC-01/README.md#key-idea) teaches this.
- Read a Python list, a dictionary and a short function. [ENG-02](../ENG-02/README.md) covers them. This lesson explains any other Python before you need it.
- Turn a count into a percentage. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) is a short primer.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Log.** Lines of text that a program writes while it runs, saying what it did and what went wrong. Taught in [OPS-01](../OPS-01/README.md).
- **Metric.** A number measured again and again and summarized over many requests, such as the count of slow tickets in ten minutes. New in this lesson.
- **Distributed trace.** The timed record of one request as it passes through several programs, tied together by one shared ID. Engineers usually say just "trace". New in this lesson.
- **Span.** One timed operation inside a distributed trace, with a start and an end. New in this lesson.
- **Histogram.** A count of how many measurements fell into each range, such as "under 250 ms". New in this lesson.
- **Metric label.** A named value attached to a metric, such as `service=api`, so you can split the numbers by it. New in this lesson.
- **Clock skew.** The difference between what two machines' clocks say at the same moment. New in this lesson.
- **Worker.** A program that runs in the background, picks up waiting jobs one at a time and does them. Taught in [SYS-02](../SYS-02/README.md).

**Ready check**

<details>
<summary>1. A service replies "accepted" in 40 ms and puts the job in a queue. What does the customer still not know?</summary>

Whether the job is finished. The reply proves that the service took responsibility for the work. A worker does the work later. If that surprised you, reread the [key idea in SYS-02](../SYS-02/README.md#key-idea).

</details>

<details>
<summary>2. An engineer wants to find one slow ticket in the logs. Which is safer to write in each line: the ticket’s subject or a random reference number?</summary>

The random reference. It finds the ticket and tells a stranger nothing. A subject can hold a name, an address or anything else a person typed. If you chose the subject, reread the [key idea in SEC-01](../SEC-01/README.md#key-idea).

</details>

**Pick your path.** New to monitoring: read in order. Know what logs and metrics are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A request can trigger work in several programs. Put the same reference on related events so you can reconstruct one timeline even when other requests happen at the same time.

A restaurant accepts an order in two minutes. Food preparation starts at minute one and ends at minute ten. Adding two minutes and nine minutes would give eleven, but the customer waited ten. Part of preparation overlapped the acknowledgment.

The order number is what makes that timeline possible. The waiter’s pad, the kitchen screen and the bill all carry it, so you can follow one table on a busy night. Software needs the same thing. The number travels with the work, and every program writes it beside each event.

The full record of one order is a **distributed trace**, or **trace** for short. "Distributed" means that the work is spread over several programs. Two other lessons use the word differently. [DSC-03](../DSC-03/README.md) traces a case through people’s hands, and [ENG-06](../ENG-06/README.md) traces one value through a single program.

A **span** records one timed operation inside the trace. "Take the order" is a span from minute zero to minute two. "Prepare the food" is a span from minute one to minute ten. The trace is the whole order. To find how long the customer waited, line up the starts and ends. Do not add the lengths.

Some spans run side by side. Suppose a request launches a 60 ms rate lookup and a 90 ms stock lookup together, and it needs both answers.

| Change | Rate lookup | Stock lookup | Request can continue after |
| --- | --- | --- | --- |
| Today | 60 ms | 90 ms | 90 ms |
| Make the rate lookup 20 ms faster | 40 ms | 90 ms | 90 ms, no gain |
| Make the stock lookup 20 ms faster | 60 ms | 70 ms | 70 ms, a gain of 20 ms |

The longer branch decides when the request can continue. The chain of spans that constrains the finish is the **critical path**. Work on that chain first. A customer who pays for two weeks of tuning on the wrong branch sees no difference.

## Scenario

A support agent waits nearly a second for a newly filed ticket to appear. The API reports success in 40 milliseconds. Both observations can be true. Find the missing time without logging the ticket subject or contact details.

The agent works for Cindermoor Water, a utility whose support desk takes calls about leaks. Leilani leads the desk. She says, "The caller is still on the line and I can’t open the ticket I just filed." Kwame runs the service and answers, "The API is fast. Look at the graph." You have one hour of log entries from two programs. You succeed when you can tell Leilani and Kwame where the time goes, show the evidence for one ticket and name the next measurement.

### How it works

#### 1. Three signals answer three questions

Think of the restaurant again. The manager counts how many tables waited more than thirty minutes tonight. That is a **metric**. The kitchen’s notebook says "19:42, oven two went cold". That is a **log** entry. The order slip for table nine shows every step with its time. That is a **trace**.

| Signal | What it holds | Question it answers | What it cannot tell you |
| --- | --- | --- | --- |
| Metric | A number summarized over many requests | How many tickets are slow, and since when? | Which ticket, or why |
| Trace | The spans of one request across programs | Where did this ticket spend its time? | How common that is |
| Log | One event with its details | What exactly happened at this step? | The whole journey, unless entries share a reference |

People call these signals **telemetry**, meaning measurements a system sends out about itself. Use them in order: from many requests, to one request, to one event.

```mermaid
flowchart TD
    A[Metric shows some tickets are slow] --> B[Pick one slow trace and one normal trace]
    B --> C{Which span is longer?}
    C -->|Queue wait| D[Check queue depth and workers]
    C -->|Work| E[Read that step in the logs]
    D --> F[Confirm on many tickets]
    E --> F
```

The diagram starts with a metric that shows some tickets are slow. You pick one slow trace and one normal trace and compare them. If the queue wait is longer, you check how much work is waiting and how many workers are running. If the work itself is longer, you read the log entries for that step. Either way, you go back to many tickets before you announce a cause.

#### 2. A histogram counts how many fall in each range

Here are ten fictional tickets with the time from filing to visibility, in milliseconds, sorted.

`120, 140, 150, 180, 210, 240, 260, 310, 420, 900`

The sum is 2,930, so the average is 293 ms. That number looks healthy, and no ticket had it. It hides the 900. A **histogram** keeps the shape.

| Range | Tickets in this range | Running total |
| --- | --- | --- |
| 0 to 250 ms | 6 | 6 |
| Over 250, up to 500 ms | 3 | 9 |
| Over 500, up to 1,000 ms | 1 | 10 |

Each range is a **bucket**. With an edge at 500 ms you can say "9 of 10 tickets appeared within half a second", which is a sentence Leilani can use. Choose an edge that equals your target. Without one at 500, you would have to guess how the tickets between two edges are spread.

Measure what the user waits for. Here that is the time from submission to visibility. The API’s own 40 ms measures something else.

#### 3. Labels split a metric, and each combination costs memory

A **metric label** lets you group the numbers. With two services and three outcomes there are 2 × 3 = 6 combinations. The monitoring system keeps a separate line of numbers, called a **time series**, for each one.

Now imagine adding the trace ID as a label. Every ticket has its own, so 20,000 tickets a day would create at least 20,000 new series a day, each used once. The number of distinct combinations is called **cardinality**. Keep it small in metrics. Unique IDs belong in logs and traces.

#### 4. One reference travels with the work

For one slow sample, you need the same trace ID in both services. The API creates a random ID when the request arrives. It writes the ID in its own log entries. It also puts the ID in the message it sends to the queue, beside the job and outside the customer’s data. The worker reads the ID and writes it too. Passing it along like this is called **context propagation**.

There is a web standard for the format, W3C Trace Context. An HTTP request carries a header named `traceparent`. This example value comes from the standard.

`00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`

| Part | Value | Meaning |
| --- | --- | --- |
| Version | `00` | Which edition of the format this is |
| Trace ID | `4bf9...4736` | The whole request. It stays the same everywhere |
| Parent ID | `00f0...02b7` | The span that made this call. It changes at every hop |
| Flags | `01` | The caller may have recorded this trace. `00` means it did not |

The standard also says these fields must never hold personal information. A log line needs very little beside the ID.

```json
{"t": 830, "service": "worker", "trace": "r7", "event": "deliver"}
```

> [!TIP]
> Write down the list of fields a log line may contain and have the code refuse any other. Nobody has to remember to remove the subject when the logger never accepts it.

#### 5. Lay the spans on one line

Now follow one ticket, `r7`, through the two programs. It is the 900 ms ticket in the list above, and it was filed at 0 ms.

```mermaid
sequenceDiagram
    participant A as API
    participant Q as Queue
    participant W as Worker
    A->>Q: Enqueue at 30 ms with trace reference
    Q-->>A: Accepted by 40 ms
    Q->>W: Deliver at 830 ms
    W->>W: Index complete at 900 ms
```

The diagram shows the API putting the ticket in the queue at 30 ms, with its trace reference. The queue confirms by 40 ms, and the API answers the agent. The queue hands the ticket to the worker at 830 ms. The worker finishes adding it to the search index at 900 ms, and only then can the agent find it.

**Queue wait** runs from enqueue to delivery. The API’s final ten milliseconds overlap this interval. Adding every duration would overcount it.

#### 6. Clocks on two machines disagree

Every timestamp comes from some machine’s clock. Suppose the worker’s clock runs 50 ms behind. The delivery would be stamped 780 and the finish 850.

| Measurement | True value | What the logs say | Why |
| --- | --- | --- | --- |
| Queue wait | 800 ms | 750 ms | It subtracts one machine’s clock from another’s |
| Indexing | 70 ms | 70 ms | Both times come from the same clock |

This difference is **clock skew**. A duration measured on one machine is safe from it. A duration that crosses machines carries the error. If a delivery ever appears to happen before its enqueue, suspect the clocks. Never report the negative number as a wait.

## Worked example

Follow only request `r7`. Before you read on, predict which is larger, the wait or the work, and by roughly how much.

| Time | Program | Trace | Event |
| --- | --- | --- | --- |
| 30 ms | API | `r7` | enqueue |
| 31 ms | API | `r8` | enqueue |
| 830 ms | Worker | `r7` | deliver |
| 900 ms | Worker | `r7` | indexed |

1. **Filter by reference.** Keep the three `r7` entries. The entry at 31 ms belongs to `r8` and cannot tell us anything about delivery of `r7`.
2. **Calculate the wait.** It enters the queue at 30 ms and reaches the worker at 830 ms. 830 − 30 = 800 ms.
3. **Calculate the work.** Indexing ends at 900 ms. 900 − 830 = 70 ms.
4. **Check against the total.** The ticket was filed at 0 ms, so the agent waited 900 ms. Adding the API’s 40, the wait of 800 and the work of 70 gives 910. The extra 10 is the overlap between 30 and 40 ms.

The queue accounts for most of the delay. If you doubled the speed of the indexer, the agent would save 35 ms of 900. Leilani and Kwame were both right. He measured the reply, and she measured the result.

These are the pieces of Python that may be new to you.

| Code | What it means |
| --- | --- |
| `events = [("r7", "enqueue", 30), ...]` | A list of tuples. Each tuple holds a reference, a stage and a time in milliseconds |
| `{stage: ms for ref, stage, ms in events if ref == trace}` | Go through the events and name the three parts of each. Keep only the events of this trace. Build a dictionary that stores each time under its stage |
| `{"enqueue", "deliver", "indexed"} <= t.keys()` | True when all three names are among the keys of `t`. Between two sets, `<=` asks whether the right one contains everything in the left one |

Save the Python example as `timeline.py` and run `python3 timeline.py`. The clocks share a simulated time origin. In real services, clock skew can distort elapsed times. Check that clocks are synchronized.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-05`.

<!-- run-example -->
```python
events = [("r7", "enqueue", 30), ("r8", "enqueue", 31),
          ("r7", "deliver", 830), ("r7", "indexed", 900)]

def durations(trace):
    t = {stage: ms for ref, stage, ms in events if ref == trace}
    if not {"enqueue", "deliver", "indexed"} <= t.keys():
        return None
    return t["deliver"] - t["enqueue"], t["indexed"] - t["deliver"]

assert durations("r7") == (800, 70)
assert durations("r8") is None
print("queue and worker ms:", durations("r7"))
```
```text
queue and worker ms: (800, 70)
```

</details>

The function returns `None` for `r8` because two of its three events are missing. It refuses to guess.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reporting the API’s response time as the user’s wait | The graph is green while the agent waits a second | Measure from the user’s action to the result they can see |
| Adding every span to get the total | Overlapping work is counted twice, as in 910 against 900 | Subtract the first start from the last end |
| Treating a missing event as zero | Stuck tickets look like the fastest ones | Mark the duration unknown and count how many are unknown |
| Putting trace IDs or customer names in metric labels | Series multiply, cost grows and personal data spreads | Label by service and outcome. Keep IDs in logs and traces |
| Naming a cause from one slow trace | You fix an oddity and the common delay remains | Compare it with a normal trace, then confirm on many requests |

## Field case

### The slowest branch disappears in the company dashboard

A parcel company wants 95% of quote requests to finish within 500 ms. A dashboard displays a green total. One branch still reports long waits. Start with the counts for the same ten-minute window and the same definition of a completed request.

| Branch | Completed requests | Within 500 ms | Share within target |
| --- | --- | --- | --- |
| Central | 990 | 980 | 99.0% |
| Island | 10 | 2 | 20% |

Across both branches the result is `(980 + 2) / (990 + 10) = 98.2%`. Averaging the two branch percentages gives about 59.5%. Those answer different questions. The first gives each **request** equal weight. The second gives each **branch** equal weight. Neither tells you why Island is slow.

Use a duration histogram with a boundary at 500 ms. Compare longer windows for small branches. Pick a slow trace and a normal trace for the same operation. In the slow sample, 720 of 800 ms passed waiting for the rate provider. Look for repeated occurrences before assigning the cause to that vendor.

**Design a dashboard review.** The manager wants every branch to meet the target individually. What should the display show for Island?

<details>
<summary>State the denominator and uncertainty</summary>

Display 2 of 10 within target and 8 over, alongside the company total. One more success changes the share to 3 of 11. Show the sample count and a longer trend before treating this short window as typical. Investigate severe delays now.

</details>

## Practice

### 1. Basic · Read a trace with a missing event

The log for `r8` has an enqueue event and no delivery event. Can you report a zero-millisecond wait?

<details>
<summary>Check your reasoning</summary>

No. The second timestamp is missing. The request could still be waiting, or its delivery event could have been lost. Mark the duration unknown.

</details>

### 2. Intermediate · Complete and compare a second timeline

Complete a second timeline in eight minutes.

1. In `timeline.py`, keep the check that `durations("r8")` initially returns `None`. Add the new events after that assertion.
2. Append delivery for `r8` at 81 ms and indexing completion at 151 ms. Use the exact event names from `r7` and print the result of `durations("r8")`.
3. Compare wait and processing times across the two requests. Decide which follow-up measurement would help explain the difference.

<details>
<summary>Check the diagnosis</summary>

The second trace waits 50 ms and indexes for 70 ms. Worker duration matches. Inspect queue depth and available workers around each delivery. Missing events previously meant incomplete evidence, never zero latency. Repeated stages from retries would require attempt IDs.

The new tuples are `("r8", "deliver", 81)` and `("r8", "indexed", 151)`. Request r7 waits 750 ms longer in the queue. Check pending work and worker availability before assuming the indexer is slow.

</details>

### 3. Advanced · Explain seven tickets from a messy log

Allow 45 to 60 minutes. Use only the Python standard library.

Kwame exports three seconds of traffic. It has the faults that real logs have: a retry, a clock that runs behind, tickets still waiting and one field that should never have been written. The target is that a ticket becomes visible within 500 ms of being received. Save this as `events.jsonl`, one JSON object to a line. Times are in milliseconds.

```json
{"t": 0, "host": "api", "trace": "a1", "event": "received"}
{"t": 20, "host": "api", "trace": "a1", "event": "enqueue"}
{"t": 40, "host": "api", "trace": "a2", "event": "received"}
{"t": 60, "host": "api", "trace": "a2", "event": "enqueue"}
{"t": 100, "host": "api", "trace": "a3", "event": "received"}
{"t": 115, "host": "api", "trace": "a3", "event": "enqueue"}
{"t": 120, "host": "w1", "trace": "a1", "event": "deliver", "attempt": 1}
{"t": 180, "host": "w1", "trace": "a1", "event": "indexed", "attempt": 1}
{"t": 95, "host": "w2", "trace": "a3", "event": "deliver", "attempt": 1}
{"t": 155, "host": "w2", "trace": "a3", "event": "indexed", "attempt": 1}
{"t": 200, "host": "api", "trace": "a4", "event": "received"}
{"t": 215, "host": "api", "trace": "a4", "event": "enqueue"}
{"t": 300, "host": "api", "trace": "a5", "event": "received"}
{"t": 312, "host": "api", "trace": "a5", "event": "enqueue"}
{"t": 400, "host": "api", "trace": "a6", "event": "received", "subject": "Leak at 14 Elm Row"}
{"t": 410, "host": "api", "trace": "a6", "event": "enqueue"}
{"t": 450, "host": "w1", "trace": "a6", "event": "deliver", "attempt": 1}
{"t": 520, "host": "w1", "trace": "a6", "event": "indexed", "attempt": 1}
{"t": 900, "host": "w1", "trace": "a2", "event": "deliver", "attempt": 1}
{"t": 960, "host": "w1", "trace": "a2", "event": "failed", "attempt": 1}
{"t": 1960, "host": "w1", "trace": "a2", "event": "deliver", "attempt": 2}
{"t": 2030, "host": "w1", "trace": "a2", "event": "indexed", "attempt": 2}
{"t": 2500, "host": "w1", "trace": "a5", "event": "deliver", "attempt": 1}
{"t": 2560, "host": "w1", "trace": "a5", "event": "indexed", "attempt": 1}
{"t": 2990, "host": "api", "trace": "a7", "event": "received"}
{"t": 3000, "host": "api", "trace": "a7", "event": "enqueue"}
```

Write `report.py`, which reads the file and does five things.

1. **Privacy check.** Allow only `t`, `host`, `trace`, `event` and `attempt`. For any other field, print its name and its trace. Never print its value. Exit with code 1 if you find one. This is the smallest-set-of-fields rule from [SEC-01](../SEC-01/README.md).
2. **Clock check.** If a delivery is stamped before its enqueue, give the trace the verdict `clock` and report no duration.
3. **Open tickets.** If a trace has no `indexed` event, use the latest API timestamp in the file as "now" and work out its age. Older than 500 ms means `over`. Otherwise it is `undecided`.
4. **Finished tickets.** Report `within` or `over`, the visible time and the largest of three parts: queue wait, work and the gap between attempts.
5. **Summary.** Print the share within target with its denominator, and count the traces you left out.

Before you run it, write down the share you expect. Then work out the share a careless report would give if it used every trace with an `indexed` event and trusted every clock.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with the file above. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `json.loads(line)` | Turn one line of JSON text into a dictionary |
| `row.keys() - ALLOWED` | The field names in `row` that are not in the allowed set |
| `traces.setdefault(name, []).append(row)` | Find the list stored under `name`, or store an empty one first, then add the row |
| `first.setdefault(event, t)` | Store `t` only if `event` has no value yet, so the earliest time wins |
| `{r["attempt"]: r["t"] for r in rows if ...}` | A dictionary from each attempt number to a time |
| `max(parts, key=parts.get)` | The name in `parts` with the largest value |
| `dict.fromkeys(names, 0)` | A dictionary with every name set to 0 |
| `f"{verdict:<9}"` | The text padded with spaces to nine characters, so the columns line up |
| `sys.argv[1]` and `sys.exit(1)` | The first word typed after the program’s name, and a way to stop with exit code 1 |

```python
"""Explain slow tickets from a mixed log. All data is fictional."""
import json
import sys

ALLOWED = {"t", "host", "trace", "event", "attempt"}
TARGET = 500


def load(path):
    traces, private, last = {}, [], 0
    for line in open(path, encoding="utf-8"):
        row = json.loads(line)
        for field in sorted(row.keys() - ALLOWED):
            private.append((row["trace"], field))      # name the field, never its value
        traces.setdefault(row["trace"], []).append(row)
        if row["host"] == "api":
            last = max(last, row["t"])
    return traces, private, last


def explain(rows, last):
    """Return (verdict, visible ms, note) for one trace."""
    first = {}
    for row in rows:
        first.setdefault(row["event"], row["t"])       # keep the earliest of each event
    start = first["received"]
    if "deliver" in first and first["deliver"] < first["enqueue"]:
        return "clock", None, f"delivered {first['enqueue'] - first['deliver']} ms before enqueue"
    if "indexed" not in first:
        age = last - start
        return ("over" if age > TARGET else "undecided"), age, "still open"
    visible = first["indexed"] - start
    parts = {"queue": first["deliver"] - first["enqueue"]}
    work = {r["attempt"]: r["t"] for r in rows if r["event"] == "deliver"}
    ends = {r["attempt"]: r["t"] for r in rows if r["event"] in ("failed", "indexed")}
    parts["work"] = sum(ends[n] - work[n] for n in work)
    parts["retry gap"] = sum(work[n + 1] - ends[n] for n in work if n + 1 in work)
    biggest = max(parts, key=parts.get)
    return ("within" if visible <= TARGET else "over"), visible, f"mostly {biggest} {parts[biggest]} ms"


traces, private, last = load(sys.argv[1])
count = dict.fromkeys(("within", "over", "clock", "undecided"), 0)
for name in sorted(traces):
    verdict, visible, note = explain(traces[name], last)
    count[verdict] += 1
    shown = "unknown" if visible is None else f"{visible} ms"
    print(f"{name}  {verdict:<9}  {shown:<8}  {note}")
decided = count["within"] + count["over"]
print(f"within target: {count['within']} of {decided} decided, "
      f"{count['clock']} clock suspect, {count['undecided']} undecided")
for trace, field in private:
    print(f"PRIVATE FIELD: {field} in trace {trace}")
sys.exit(1 if private else 0)
```

`python3 report.py events.jsonl` prints this and exits with code 1.

```text
a1  within     180 ms    mostly queue 100 ms
a2  over       1990 ms   mostly retry gap 1000 ms
a3  clock      unknown   delivered 20 ms before enqueue
a4  over       2800 ms   still open
a5  over       2260 ms   mostly queue 2188 ms
a6  within     120 ms    mostly work 70 ms
a7  undecided  10 ms     still open
within target: 2 of 5 decided, 1 clock suspect, 1 undecided
PRIVATE FIELD: subject in trace a6
```

A correct result has these features.

- **The share is 2 of 5.** The careless report sees five finished traces, a1, a2, a3, a5 and a6. It counts a3 as 55 ms and so reports 3 of 5. It never mentions a4, the ticket that has waited longest.
- **The three slow tickets have three causes.** a2 spent 1,000 ms between a failed attempt and its retry. a5 spent 2,188 ms in the queue. a4 has never been delivered. One average would have blended them into one wrong story.
- **a3 has no duration.** The clock on `w2` runs at least 20 ms behind the API’s, and you cannot know how much more. Its own work, from 95 to 155, is still a sound 60 ms because one clock measured both ends.
- **a7 is undecided.** It is 10 ms old. Calling it good or bad would be a guess.
- **The private field is named and its value is not printed.** A report that repeats the address has made a second copy of the leak.

A reviewer would ask who removes the subject from the stored log, and how you will stop the next one. Fix the logger first, then ask the log’s owner to delete the line under their retention rule.

</details>

## Quiz

1. Why can an API’s 40 ms response coexist with 900 ms until visibility?
   - A. Every measurement must use seconds
   - B. The worker can finish long after acknowledgment
   - C. The API duration measures only the worker

2. Branch A finishes 90 of 100 requests within target. B finishes 5 of 10 within target. What fraction of all requests meet the target?
   - A. 70%
   - B. 90%
   - C. 95 of 110, about 86%

3. What is the risk of using a different trace ID as a label for every metric sample?
   - A. The monitoring system may need a separate series per request
   - B. All measurements get averaged into one series
   - C. Logs and traces become impossible to correlate

<details>
<summary>Answers and explanations</summary>

1. **B** — The initial response and the user-visible result mark different milestones.
2. **C** — Add the good counts and divide by the combined total. Averaging 90% and 50% weights branches equally even though their workloads differ.
3. **A** — Each distinct label combination can create a series and increase storage or memory costs.

</details>

## Interview

**Two minutes.** An API answers in 40 ms, yet users say their tickets take a second to appear. Explain how you would find the missing time. Halfway through, the customer adds that nothing about a ticket’s content may leave their network. Score one point for each item.

- User-visible latency: you measure from filing the ticket to seeing it.
- Trace correlation: one reference appears in both programs and travels with the message.
- Avoiding overlap: you subtract starts from ends and do not add span lengths.
- A privacy-preserving log design: an allow-list of fields and a random ID.

## Handoff

Share queue wait with operations. Verify the next change against time to visibility across many tickets.

Tell Leilani, "The ticket you filed waited 800 of its 900 milliseconds in line. The search step took 70." State the limit: this is one ticket, and it does not show how often the queue backs up. Kwame owns the next measurement, which is queue depth and the number of running workers beside each slow delivery. You own the written list of allowed log fields.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The tools behind each signal.** Each entry was checked on 25 December 2026.

| Job | A common tool | What it is |
| --- | --- | --- |
| Create and pass on signals | OpenTelemetry | An open standard with libraries for many languages. Its status page lists traces and metrics as stable for Python, and logs as still in development |
| Store metrics and evaluate alerts | Prometheus | An open-source monitoring system that collects numeric time series |
| Store and view traces | Jaeger | An open-source tracing platform first released by Uber. Version 2 is built on the OpenTelemetry Collector |
| Store traces | Grafana Tempo | An open-source tracing backend that needs only object storage |
| Store logs | Grafana Loki | An open-source log system that indexes labels and leaves the log text unindexed |
| Look at all three | Grafana | Dashboards and queries over many data sources |

A common setup puts a **collector** between your programs and the storage. It is a small service that receives signals, processes them and forwards them.

```mermaid
flowchart LR
    A[API] --> C[Collector]
    W[Worker] --> C
    C --> M[Metrics store]
    C --> T[Trace store]
    C --> L[Log store]
    M --> G[Dashboard]
    T --> G
    L --> G
```

The diagram shows the API and the worker both sending signals to one collector. The collector forwards metrics, traces and logs to three stores, and one dashboard reads all three. The collector can also filter fields before anything is stored, which gives you a second check behind the logger.

**You cannot keep every trace.** Large systems store a sample. **Head sampling** decides at the start of the request, for example "keep 5%". It is simple, and it cannot favor slow or failed requests because nobody knows yet how they will end. **Tail sampling** waits until all or most of the trace has arrived, so it can keep every error and every slow request. It costs more, because something must hold the spans while they wait. Ask which one a customer uses before you say "there is no trace of that failure".

**Queues need extra care.** A worker may start long after the request ended, or take fifty messages in one batch. OpenTelemetry lets a span in one trace point to a span in another with a **span link**. Check how the customer’s queue library carries the reference. If it drops it, every trace ends at the queue.

**Where this lesson’s version breaks.** You had one job with one attempt and a shared clock. Real traces have retries, branches and gaps. Speed targets often use a percentile, the time that a given share of requests did not exceed ([SYS-01](../SYS-01/README.md#key-idea) teaches it). Percentiles calculated on separate servers cannot be averaged into one. Add up the histogram buckets first, then calculate. And a monitoring system can fail too, as the next case shows.

### A real case

On 4 January 2021, the first working day of the year for many people, Slack had a long outage. Its engineers published [an account of it](https://slack.engineering/slacks-outage-on-january-4th-2021/) on 1 February. An external monitoring service paged them when error rates began to rise. Early in the investigation their own dashboard and alerting service stopped working.

They still had logs, and the systems that stored their metrics were running. They could query those directly, which was far less efficient than using prepared dashboards. At 6:57 in the morning, Pacific time, 99% of messages were being sent. Slack’s usual rate is above 99.999%, so a number that sounds high was a sign of real trouble. Soon after 7:00 Slack became unavailable.

The cause was in the network. A hub that linked Slack’s private networks inside Amazon Web Services was overloaded and was dropping packets. Web servers spent more time waiting for replies from other services, so their processors had less to do. Automation read the low processor use as spare capacity and removed servers. Soon afterward a second signal, the share of busy threads, rose sharply. The system then tried to add 1,200 servers in about fourteen minutes.

The dashboards had failed because they ran in one private network and their databases in another, joined by the same kind of hub. Slack wrote that running both in one network would remove that dependency.

Two lessons carry over. Waiting and working look different, and a metric that sees only work can mistake a stuck system for an idle one. And the tools you use to see a failure should not depend on the thing that fails.

### Project task

Make a small queue-backed service explain itself. Allow 60 to 90 minutes, with Python and its built-in SQLite. The service from [SYS-02](../SYS-02/README.md#practice) is a good start, or write a new one with an API and a worker as two processes that share a jobs table. The result prepares you for [CAP-03](../CAP-03/README.md), where you must show when remote readings can be trusted.

1. **Build the basic trace.** Give each request a random trace ID, for example with `secrets.token_hex(16)`. Store it with the job. Have both programs write JSON log lines for received, enqueue, deliver and indexed. Take the enqueue time just before you commit the job. If you take it afterward, a quick worker can be stamped first and the wait comes out negative. Write `show.py`, which takes a trace ID, reads both logs and prints the events in time order. It then prints the wait, the work and the visible time, and says "unknown" if an event is missing.
   *Acceptance check:* send 20 requests and let the worker finish. Every trace has all four events and no wait is negative. For any one of them, the last time minus the first equals the visible time that `show.py` prints. The wait plus the work is never more than the visible time.
2. **Extend it with a histogram.** Add `GET /metrics` to the API. Print how many finished jobs became visible within 100, 250, 500 and 1,000 ms, and in total. Add the age of the oldest waiting job, or 0 when nothing waits. Store the received and indexed times with the job, and use the same two values in the logs, so that both sources agree. Use no trace ID in this output.
   *Acceptance check:* wait until the oldest age is 0. The total equals the number of finished jobs. The count within 500 ms equals the count you get by reading the logs. Send 200 more requests. `/metrics` prints the same number of lines as before, because the counts grew and no new series appeared.
3. **Harden it.** Make the logger raise an error for any field outside your allow-list. Then stop the worker, send five requests and watch `/metrics` for a few seconds.
   *Acceptance check:* put a made-up address in every request body and search the logs for it. You find nothing. While the worker is stopped, the histogram does not change and the oldest age keeps growing, which shows why you need both. Restart the worker more than a second after the last request. The oldest age returns to 0. The total has risen by five and the count within 1,000 ms has not moved, because all five waited longer than that.

### Keep learning

- [Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/) in the OpenTelemetry documentation. Logs, spans and traces in plain words. Suits a Basic reader.
- [Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/), chapter 6 of Google’s Site Reliability Engineering book, free online. Read "Symptoms Versus Causes" and "The Four Golden Signals". Suits an Intermediate reader.
- [HotROD](https://github.com/jaegertracing/jaeger/tree/main/examples/hotrod), the Jaeger project’s demo application. Run it with Docker and look for the source of its delays in the traces. The page links to a written walkthrough. Suits an Intermediate reader who has done [OPS-02](../OPS-02/README.md).
- [Histograms and summaries](https://prometheus.io/docs/practices/histograms/) in the Prometheus documentation. Why buckets can be combined and ready-made percentiles cannot. Suits an Advanced reader.
- [W3C Trace Context](https://www.w3.org/TR/trace-context/). The standard behind the `traceparent` header. Read the examples and the privacy section. Suits an Advanced reader.
- [OpenTelemetry Demo](https://opentelemetry.io/docs/demo/). A shop made of many small services that you can run in containers and explore. Suits an Advanced reader.

## Sources

- [OpenTelemetry traces](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/traces.md) explains span relationships, trace context and span links.
- [OpenTelemetry metrics](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/metrics.md) discusses the cost of high-cardinality attributes.
- [OpenTelemetry context propagation](https://opentelemetry.io/docs/concepts/context-propagation/), [sampling](https://opentelemetry.io/docs/concepts/sampling/) and [Collector](https://opentelemetry.io/docs/collector/) pages describe passing the reference between services, head and tail sampling, and the service in the middle.
- [OpenTelemetry status](https://opentelemetry.io/status/) lists the maturity of each signal by language.
- [W3C Trace Context](https://www.w3.org/TR/trace-context/) defines the header used in the lesson and forbids personal information in it.
- [Prometheus instrumentation advice](https://prometheus.io/docs/practices/instrumentation/) explains the cost of labels, and [Histograms and summaries](https://prometheus.io/docs/practices/histograms/) explains why percentiles cannot be combined.
- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) lists sensitive values to exclude.
- The [Prometheus](https://prometheus.io/docs/introduction/overview/), [Jaeger](https://www.jaegertracing.io/docs/latest/), [Grafana Tempo](https://grafana.com/docs/tempo/latest/), [Grafana Loki](https://grafana.com/docs/loki/latest/) and [Grafana](https://grafana.com/docs/grafana/latest/) documentation support the tool descriptions.
- [Slack’s Outage on January 4th 2021](https://slack.engineering/slacks-outage-on-january-4th-2021/) is the public account used in the real case.
- [OpenTelemetry Astronomy Shop](https://github.com/open-telemetry/opentelemetry-demo) provides a working multi-service application for practicing how to follow a request through dependencies.

---

[← Delivery pipelines and rollback](../OPS-04/README.md) · [Deployment and operations](../../topics/OPS.md) · [Reliability targets and incident response →](../OPS-06/README.md)
