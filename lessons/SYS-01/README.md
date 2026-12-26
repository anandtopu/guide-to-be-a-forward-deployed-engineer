# SYS-01 · Requirements and capacity estimates

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 1 of 8

**40 minutes** · Basic · Calculator or Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Estimate peak request rate and storage from a workload, then identify which promises need a load test.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first lesson on systems design. You can do every step with a calculator.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Turn a customer’s wish into a number you can measure, and say what a baseline is. [DSC-01](../DSC-01/README.md#key-idea) teaches this.
- Multiply and divide with a calculator, and convert one unit into another by cancelling. [How to Safely Convert Between Units](https://www.mathsisfun.com/measure/unit-conversion-method.html) at Math is Fun covers it in about ten minutes.
- Optional. Run one command in a terminal to try the Python check. [ENG-01](../ENG-01/README.md) teaches that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Request.** One message that a program sends to a service to ask for something, such as “save this record”. The service sends one answer back. Taught in [INT-01](../INT-01/README.md).
- **Throughput.** The amount of work a service finishes in a period of time, such as 20 requests per second. New in this lesson.
- **Peak factor.** How many times busier the busiest moment is than the average moment. A peak factor of 20 means the rush is twenty times the average. New in this lesson.
- **Payload.** The data that one message carries, measured in bytes. New in this lesson.
- **Retention (data).** How long data is kept before it is deleted. New in this lesson.
- **Tail latency.** The time taken by the slowest few requests. Latency is the time one request takes from start to finish. New in this lesson.
- **Load test.** A rehearsal that sends a service a realistic amount of traffic and records how fast it answers and how often it fails. New in this lesson.
- **Connection pool.** A fixed number of open lines to a service that requests take turns to use. When every line is busy, the next request waits. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A shop serves 180 customers in 30 minutes. How many is that per minute, and per second?</summary>

It is 6 customers per minute, from 180 ÷ 30. One minute has 60 seconds, so that is 6 ÷ 60 = 0.1 customers per second. If the second step felt unsure, read [How to Safely Convert Between Units](https://www.mathsisfun.com/measure/unit-conversion-method.html) first.

</details>

<details>
<summary>2. In DSC-01, what do you call the number you measure before you change anything, and why do you measure it first?</summary>

It is the baseline. You measure it first so that a later result has something to be compared with. In this lesson the daily count and the busiest minute are baselines too. If the word was new, reread the [key idea in DSC-01](../DSC-01/README.md#key-idea).

</details>

**Pick your path.** New to sizing a system: read in order. Can already turn a daily count into a rate per second: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Processing capacity depends on how quickly work arrives. Storage depends on how much data accumulates and how long it stays. These are two separate questions with two separate answers, so always put units beside your estimates.

A school collects 600 forms in ten minutes. That averages one form per second. If 120 arrive in the last ten seconds, that burst averages twelve per second. The school still stores 600 forms. To check speed during the rush, measure even the slower responses, often called tail latency.

Look at what the school example shows. The person at the desk has to keep up with twelve forms a second for a short time. The filing cabinet has to hold 600 forms for the whole year. A faster clerk does nothing for the cabinet, and a bigger cabinet does nothing for the queue at the desk. A computer service works the same way.

| | How fast work arrives | How much data piles up |
| --- | --- | --- |
| The question | Can the service keep up at the busiest moment? | Is there room for everything we must keep? |
| What you need to know | The count in the busiest short period | The total count, the size of each item and the retention |
| Unit of the answer | Requests per second | Bytes, usually written as GB |
| What a short rush changes | A lot | Nothing, if the daily total is the same |
| How you check it | A load test | Arithmetic, then a look at the real disk after a week |

A useful estimate has a count, a time window and a unit of work. “20 requests per second during the busiest minute” has all three: the count is 20, the window is the busiest minute and the unit of work is a request. “20” on its own has only the count. One request carrying 100 events costs one connection but may still produce 100 database writes, so quote both rates when they differ.

The same care applies to speed. To describe slow requests, sort the observed durations from fastest to slowest. A **percentile** is a position in that order. The 95th percentile is the duration that 95% of the requests did not exceed. Under the nearest-rank convention, the 95th percentile of 100 requests is the 95th duration in that order. The average can look good even when those last few requests cause people to retry.

A customer cares for two reasons. If you guess too low, the service fails at opening time, which is the moment the customer notices most. If you guess too high, the customer pays every month for machines that sit idle. An estimate with units and stated assumptions lets the customer see which risk they are taking.

## Scenario

A retailer plans to send 86,400 inventory events every day. An **event** is a record that one thing happened, such as one box scanned onto a shelf. The retailer’s operations manager wants a storage quote and a guarantee that the service will survive opening time.

The manager puts it this way: “We send about eighty-six thousand updates a day. Tell me how much disk to buy, and promise me it will not fall over at eight in the morning when every store opens.” Before naming a machine, ask for the size of an event, the busiest interval, the retention period and whether several events travel in one request. You succeed when the manager has a storage figure with its assumptions, a peak rate with its unit, and a clear statement of which promise still needs a test.

Here are the questions and the answers the manager gives.

| Question you ask | Why you need it | The manager’s answer |
| --- | --- | --- |
| How many events on a normal day? | It sets the daily total | 86,400 |
| How many in the busiest minute? | It sets the peak | 1,200, just after 08:00 |
| How big is one event? | It sets the bytes per item | 2 KB every time |
| How long must you keep them? | It sets the retention | 30 days, by contract |
| Does one request carry one event or many? | It turns events into requests | One event per request |

### How it works

An estimate is a short chain of multiplications and divisions. The chain splits in two, one side for speed and one side for storage.

```mermaid
flowchart TD
    A[Events per day] --> B[Divide by seconds per day]
    B --> C[Multiply by peak factor]
    A --> D[Multiply by bytes and days retained]
    D --> E[Payload storage]
```

Both branches start from the events per day. The first divides by the seconds in a day and multiplies by the peak factor, which estimates the rate the service must handle. The second multiplies by the bytes per event and the days retained, which counts the bytes kept over time. A brief rush changes peak demand without necessarily changing the day’s total.

The six steps below use the school from the key idea, because its numbers are small. The worked example then repeats the steps with the retailer’s numbers.

#### Step 1. Write the unit beside every number

A unit is the word that says what a number counts, such as forms, seconds or bytes. Units behave like numbers in a fraction. When the same unit appears above and below the line, it cancels.

`600 forms ÷ 10 minutes = 60 forms per minute`

A unit with “per” in it is a **rate**. To change minutes into seconds, divide by the number of seconds in a minute and let the minutes cancel.

`60 forms per minute ÷ 60 seconds per minute = 1 form per second`

If the units left at the end are not the units you wanted, the calculation is wrong, however reasonable the number looks. This one check catches most estimating mistakes.

#### Step 2. Turn a total into an average rate

Divide the total count by the length of the period, in seconds.

`10 minutes × 60 seconds per minute = 600 seconds`

`600 forms ÷ 600 seconds = 1 form per second`

The average is the rate you would see if the work arrived perfectly evenly. It almost never does.

#### Step 3. Find the peak

Ask for the count in the busiest short window, then turn that into a rate the same way.

`120 forms ÷ 10 seconds = 12 forms per second`

The **peak factor** is the peak rate divided by the average rate.

`12 forms per second ÷ 1 form per second = 12`

The factor has no unit, because forms per second cancelled. It tells you how spiky the workload is. The chart below shows a fictional morning for the retailer in the scenario. The flat line is the daily average. The other line is what arrives minute by minute around opening time.

```mermaid
xychart-beta
    title "Fictional arrivals around opening time"
    x-axis ["07:57", "07:58", "07:59", "08:00", "08:01", "08:02", "08:03", "08:04", "08:05"]
    y-axis "Events per second" 0 --> 22
    line "Arrivals" [1, 1, 2, 20, 16, 9, 4, 2, 1]
    line "Daily average" [1, 1, 1, 1, 1, 1, 1, 1, 1]
```

| Minute | 07:57 | 07:58 | 07:59 | 08:00 | 08:01 | 08:02 | 08:03 | 08:04 | 08:05 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Arrivals, events per second | 1 | 1 | 2 | 20 | 16 | 9 | 4 | 2 | 1 |
| Daily average, events per second | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |

The chart has two lines, and the table gives the same numbers. The lower line stays flat at 1 event per second, which is the daily average. The upper one sits near the average until 07:59, jumps to 20 events per second at 08:00, then falls back through 16, 9, 4 and 2 to reach 1 again by 08:05. A service sized for the flat line would be twenty times too small for one minute each morning.

The window you choose changes the peak you find. The busiest second is usually spikier than the busiest minute, and the busiest minute is spikier than the busiest hour. Say which window you used.

> [!NOTE]
> A peak factor is a measurement or an assumption. Write down which. “20, measured from last Tuesday’s log” and “20, a guess until we get a log” lead to different conversations with the customer.

#### Step 4. Separate items from requests

The service does one unit of connection work per request, whatever the request carries. Suppose each class teacher uploads a bundle of 30 forms in one request.

`600 forms ÷ 30 forms per request = 20 requests`

The desk now handles 20 arrivals. The cabinet still receives 600 forms. Sending items in groups like this is called **batching**. It lowers the request rate and leaves the stored data unchanged.

#### Step 5. Size storage on its own line

Storage is a count multiplied by a size multiplied by a time. Suppose each scanned form is 50 KB and the school keeps one day of forms.

`600 forms × 50 KB per form = 30,000 KB = 30 MB`

Two details matter here.

- **Say which kilobyte you mean.** This lesson uses decimal units, so 1 KB is 1,000 bytes, 1 MB is 1,000 KB and 1 GB is 1,000 MB. Some tools count in steps of 1,024 instead and call the units KiB, MiB and GiB. The two differ by 2.4% at each step, which is enough to make a quote disagree with a disk.
- **The first figure is the payload only.** A real system also stores extra copies for safety, indexes that make lookups fast, and backups. Give the payload figure first and add each of those as its own labelled line.

#### Step 6. Sort your promises into two kinds

Some promises are about totals. “We need room for 30 days of events” is one of them. Arithmetic can support a promise like that.

Other promises are about behaviour under pressure. “Every request is answered within 200 ms at opening time” is one of them. Arithmetic cannot support it, because the answer depends on how requests queue behind one another, and only a run of the real system shows that.

```mermaid
flowchart TD
    P[A promise the customer wants] --> Q{Is it about a total or about speed}
    Q -->|Total| R[Check it with arithmetic and units]
    Q -->|Speed at peak| S[Replay a realistic burst in a load test]
    S --> T[Report slow responses and errors]
    R --> U[State the assumptions beside the figure]
```

The diagram starts with a promise and asks one question. A promise about a total goes to arithmetic, and you state the assumptions beside the figure. A promise about speed at the peak goes to a load test that replays a realistic burst, and you report the slow responses and the errors.

When you read a load test, look past the average. Here are twenty response times from a fictional test, in milliseconds, already sorted.

`40, 42, 45, 45, 48, 50, 52, 55, 55, 58, 60, 62, 65, 70, 75, 80, 90, 120, 900, 1500`

| Summary | How to find it | Value |
| --- | --- | --- |
| Average | Add all twenty values, 3,512 ms, and divide by 20 | 175.6 ms |
| Median, the 50th percentile | 50% of 20 is 10, so take the 10th value | 58 ms |
| 95th percentile | 95% of 20 is 19, so take the 19th value | 900 ms |

This way of picking a percentile is the **nearest-rank** rule: multiply the percentage by the number of values, round up to a whole position and read the value at that position. The typical request took 58 ms. The average of 175.6 ms would pass a 200 ms promise. The 95th percentile shows that at least two people in twenty waited 900 ms or longer. Those are the people who press the button again.

## Worked example

Now do the retailer’s estimate. Before you read the steps, predict two things. Will the peak rate be closer to 1 or to 20 requests per second? Will 30 days of events need more or less than 10 GB?

Every line below keeps its units. Read the Result column from top to bottom and check that each unit follows from the line above.

**Part 1. The rate.**

| Line | Calculation | Result |
| --- | --- | --- |
| 1 | 24 hours per day × 60 minutes per hour | 1,440 minutes per day |
| 2 | 1,440 minutes per day × 60 seconds per minute | 86,400 seconds per day |
| 3 | 86,400 events per day ÷ 86,400 seconds per day | 1 event per second, on average |
| 4 | 86,400 events per day ÷ 1,440 minutes per day | 60 events per minute, on average |
| 5 | 1,200 events in the busiest minute ÷ 60 events in an average minute | Peak factor of 20 |
| 6 | 1 event per second × 20 | 20 events per second at the peak |
| 7 | 20 events per second ÷ 1 event per request | 20 requests per second at the peak |

Line 3 is a coincidence that makes the numbers easy. The retailer sends as many events in a day as the day has seconds. Line 5 uses the busiest minute from the manager’s answer. You can check line 6 another way: 1,200 events per minute ÷ 60 seconds per minute is 20 events per second.

**Part 2. The storage.**

| Line | Calculation | Result |
| --- | --- | --- |
| 8 | 2 KB per event × 1,000 bytes per KB | 2,000 bytes per event |
| 9 | 86,400 events per day × 2,000 bytes per event | 172,800,000 bytes per day |
| 10 | 172,800,000 bytes per day ÷ 1,000,000 bytes per MB | 172.8 MB per day |
| 11 | 172.8 MB per day × 30 days | 5,184 MB |
| 12 | 5,184 MB ÷ 1,000 MB per GB | 5.184 GB |

In bytes, line 11 is 86,400 × 2,000 × 30 = 5,184,000,000 bytes. Expect that much before indexes, extra copies (often called replicas) and backups.

**Part 3. What you can promise.**

Notice that the peak factor of 20 appears in Part 1 and nowhere in Part 2. The rush lasts about a minute. It does not make the day’s total any larger.

You can give the manager the storage figure today, with its assumptions: 2 KB per event, 30 days, one copy, payload only. You can give the peak rate too. You cannot yet promise that the service survives opening time. That promise is about speed under a burst, so it waits for a load test that replays 1,200 events in one minute and reports the slow responses and the errors.

The Python example does the same arithmetic in one function. It returns the peak rate and the stored bytes, and it checks two edge cases: a day with no events and a retention of zero days. You can check by hand, or save it as `size.py` and run `python3 size.py`.

The code is optional. [ENG-02](../ENG-02/README.md) explains functions, `assert` and `print`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `24 * 60 * 60` and `daily / SECONDS_PER_DAY` | `*` multiplies and `/` divides |
| `peak_factor=20` in the `def` line | A default. A call that leaves this value out gets 20 |
| `rate, size = estimate(86400, 30)` | The function returns two values. Give each one its own name |
| `f"{rate:g} requests/s"` | Text with a value filled in where the braces are. `:g` drops trailing zeros, so 20.0 prints as 20 |
| `{size / 1e9:.3f}` | `1e9` is 1,000,000,000, so this turns bytes into GB. `:.3f` shows three decimal places |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-01`.

<!-- run-example -->
```python
SECONDS_PER_DAY = 24 * 60 * 60


def estimate(daily, days, peak_factor=20, bytes_per_event=2000):
    average = daily / SECONDS_PER_DAY          # events per second
    peak = average * peak_factor               # events per second
    stored = daily * bytes_per_event * days    # bytes
    return peak, stored


assert SECONDS_PER_DAY == 86400
assert estimate(86400, 30) == (20, 5184000000)
assert estimate(0, 30) == (0, 0)
assert estimate(86400, 0) == (20, 0)
rate, size = estimate(86400, 30)
print(f"{rate:g} requests/s, {size / 1e9:.3f} GB")
```
```text
20 requests/s, 5.184 GB
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Dropping the units | You multiply events by a number meant for requests, and nobody can tell from the result | Write the unit beside every number and check that the final unit is the one you wanted |
| Multiplying storage by the peak factor | The quote becomes 103.68 GB when the payload is 5.184 GB, twenty times too much | Use the peak factor for the rate only. Storage uses the day’s total |
| Promising speed from the average rate | One request per second sounds easy, and the service fails when 20 arrive each second at 08:00 | Ask for the busiest minute and size for that. Test before you promise |
| Reporting only the average response time | An average of 175.6 ms hides two requests that took 900 ms and 1,500 ms | Report the median and the 95th percentile beside the error count |
| Quoting the payload as the disk to buy | The disk fills early, because copies, indexes and backups were left out | Give the payload figure first, then add each extra as its own labelled line |

## Field case

### How many scanners can one depot bring online?

A distribution company is opening 40 depots. Each has 30 handheld scanners that upload once every 10 seconds. A request occupies one connection to the inventory service for an average of 250 ms. The shared connection pool has 50 slots.

**First estimate the work in progress.** If uploads are evenly spread, 1,200 scanners produce 120 requests per second. In a steady system, average work in progress equals throughput multiplied by average time in the system. Here a connection stays occupied for 0.25 seconds, so the expected number busy is `120 × 0.25 = 30`. That average appears comfortable.

**Now observe a restart.** All scanners were set up with the same clock. They send within one second. Even if every call takes exactly 250 ms, the pool can finish only `50 × 4 = 200` requests in that second. At least 1,000 are unfinished. Averages conceal a queue long enough for clients to time out.

Spread uploads across the interval with a stable per-device offset. Replay both schedules in a test and record connection wait separately from processing time.

**Make the release decision.** The vendor now takes 500 ms on average. Is staggering enough?

<details>
<summary>Check the capacity limit</summary>

At 120 requests per second, the steady workload needs 60 busy connections on average. With 50 slots, throughput at that service time is about 100 per second. The queue grows even with perfect spacing. Agree on a lower upload rate or more upstream capacity and retest before adding depots.

</details>

## Practice

### 1. Basic · Double the retention

If retention doubles from 30 to 60 days, does the service need twice as many requests per second?

<details>
<summary>Check your reasoning</summary>

The arrival pattern stays fixed. Retained bytes double once the full 60 days have accumulated. Longer retention could affect later read performance, which needs separate measurement.

</details>

### 2. Intermediate · Size a batched delivery

Size a batched delivery in five minutes.

1. Keep the same event pattern. Group exactly five events per request. Write the peak in both events per second and requests per second.
2. Keep 30 days of data with two total copies. Calculate physical payload storage before overhead. In `size.py` you can divide `rate` by five and multiply `size` by two to check your result.
3. Write one sentence explaining why a smaller request count need not reduce the bytes stored.

<details>
<summary>Check the units</summary>

Expect four requests per second at twenty events per second, assuming evenly filled batches. The two copies together require 10.368 GB. If your estimate multiplies storage by twenty, check whether the peak lasts all day.

</details>

### 3. Advanced · Size a service from an hour of arrivals

Allow 30 to 45 minutes. Use only the Python standard library.

A bike-share operator gives you one hour of dock events, from 17:00 to 18:00. Each event has the second of the hour it arrived, how long the service took to store it and its size in bytes. The function below produces the same hour every time it runs, so your numbers can be compared with the solution. Copy it into a new file.

You do not need to follow every line of it. These pieces may be new.

| Code | What it means |
| --- | --- |
| `for second in range(3600):` | Run the indented lines once for each number from 0 to 3599 |
| `if 1800 <= second < 1980:` | True from second 1800 up to and including second 1979 |
| `for _ in range(count):` | Repeat the lines `count` times. The underscore marks a number the loop does not use |
| `a % b` and `2**31` | `%` gives the remainder after dividing. `**` means to the power of |
| `state = (state * 1103515245 + 12345) % 2**31` | Scramble one whole number into the next. The same start always gives the same run of numbers, so everyone gets the same hour |

```python
def trace():
    """One (second, duration_ms, size_bytes) tuple per event. All values are fictional."""
    state, rows = 12345, []
    for second in range(3600):
        count = 2                       # quiet baseline
        if 1800 <= second < 1980:
            count = 12                  # three-minute rush from 17:30:00
        if second == 1800:
            count = 90                  # everyone docks as the clock strikes the half hour
        for _ in range(count):
            state = (state * 1103515245 + 12345) % 2**31
            duration = 40 + state % 60
            if state % 50 == 0:
                duration = 800 + state % 700
            rows.append((second, duration, 600 + state % 400))
    return rows
```

The operator adds four facts. A whole day has 60,000 events. Events are kept for 90 days in two copies. Indexes add 30% on top of the payload. The service reaches its database through a connection pool with 8 slots.

Produce these results, each with its unit.

1. The number of events in the hour and the average rate in events per second.
2. The busiest minute and the busiest second, each as a rate, and the peak factor for each window.
3. The mean duration and the 50th, 95th and 99th percentiles, using the nearest-rank rule from step 6.
4. The average number of busy connections at the average rate, in the busiest minute and in the busiest second. Use the rule from the field case: busy connections equal the arrival rate multiplied by the average time each one is held.
5. The storage for 90 days, in GB, including copies and indexes.

Hand in the program, its output and a five-line note for the operator. The note says which figures you can promise from arithmetic and which need a load test.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the `trace` function.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `sorted(values)` | A new list in order, smallest first |
| `ordered[ceil(...) - 1]` | `ceil` rounds up to a whole number. Positions count from 0, so the first value sits at position 0 |
| `per_second, per_minute = {}, {}` | Two empty dictionaries, used here as tallies |
| `per_second[second] = per_second.get(second, 0) + 1` | Add 1 to the tally for that second. The 0 is used when the second has no tally yet |
| `second // 60` | Divide and drop the remainder. Second 1805 falls in minute 30 |
| `max(per_second.values())` | The largest tally in the dictionary |
| `[d for _, d, _ in rows]` | A list of the middle value of each row, the duration |
| `sum(size for _, _, size in rows)` | Add up the third value of each row |
| `{average:.2f}` | Inside f-string braces, show two decimal places. `:.0f` shows none |
| `60_000` | The number 60000. Python ignores the underscore |

```python
from math import ceil


def percentile(values, p):
    """Nearest-rank percentile: the value at position ceil(p/100 * n) in sorted order."""
    ordered = sorted(values)
    return ordered[ceil(p / 100 * len(ordered)) - 1]


rows = trace()
total = len(rows)
average = total / 3600                                  # events per second

per_second, per_minute = {}, {}
for second, _, _ in rows:
    per_second[second] = per_second.get(second, 0) + 1
    per_minute[second // 60] = per_minute.get(second // 60, 0) + 1
busiest_second = max(per_second.values())               # events in one second
busiest_minute = max(per_minute.values())               # events in one minute
minute_rate = busiest_minute / 60                       # events per second

durations = [d for _, d, _ in rows]
mean_ms = sum(durations) / total
mean_bytes = sum(size for _, _, size in rows) / total

print(f"events {total}, average {average:.2f} events/s")
print(f"busiest minute {busiest_minute} events = {minute_rate:.1f} events/s, "
      f"peak factor {minute_rate / average:.1f}")
print(f"busiest second {busiest_second} events/s, peak factor {busiest_second / average:.1f}")
print(f"mean {mean_ms:.0f} ms, p50 {percentile(durations, 50)} ms, "
      f"p95 {percentile(durations, 95)} ms, p99 {percentile(durations, 99)} ms")

POOL = 8
for label, rate in (("average", average), ("busiest minute", minute_rate),
                    ("busiest second", busiest_second)):
    busy = rate * mean_ms / 1000                        # events/s x s/event = connections
    print(f"{label}: {busy:.1f} connections busy of {POOL}")
print(f"pool can finish about {POOL * 1000 / mean_ms:.0f} events/s")

DAILY, DAYS, COPIES, OVERHEAD = 60_000, 90, 2, 1.3
stored = DAILY * mean_bytes * DAYS * COPIES * OVERHEAD  # bytes
print(f"mean event {mean_bytes:.0f} bytes, storage {stored / 1e9:.1f} GB")

assert total == 3600 * 2 + 180 * 10 + 78
assert percentile([10, 20, 30, 40], 50) == 20
assert percentile([10, 20, 30, 40], 100) == 40
```

```text
events 9078, average 2.52 events/s
busiest minute 798 events = 13.3 events/s, peak factor 5.3
busiest second 90 events/s, peak factor 35.7
mean 90 ms, p50 70 ms, p95 98 ms, p99 1100 ms
average: 0.2 connections busy of 8
busiest minute: 1.2 connections busy of 8
busiest second: 8.1 connections busy of 8
pool can finish about 89 events/s
mean event 798 bytes, storage 11.2 GB
```

A correct result has these features.

- **Count.** The hour has 9,078 events: 2 per second for 3,600 seconds, 10 extra per second for the 180 seconds of the rush, and 78 extra in the first second of the rush.
- **Two peak factors.** The busiest minute gives 5.3 and the busiest second gives 35.7. Both are true. A note that says “peak factor 5” without naming the window would hide the second that causes the trouble.
- **Percentiles.** The 95th percentile is 98 ms and looks healthy. The 99th is 1,100 ms. One event in fifty is slow, which is 2% of them, so the slow ones sit beyond the 95th position and only the 99th percentile shows them. If your 99th percentile is below your 95th, you sorted in the wrong direction.
- **Connections.** The average needs a fraction of one connection. The busiest second needs 8.1 on average, and the pool has 8. The pool can finish about 89 events per second and 90 arrive. This is a borderline case. The arithmetic says a queue will form at 17:30:00 and cannot say how long requests will wait in it.
- **Storage.** 60,000 events per day × 798 bytes per event × 90 days × 2 copies × 1.3 comes to about 11.2 GB.

A good note for the operator reads something like this. “Ninety days of events need about 11.2 GB, counting two copies and indexes. That figure assumes 60,000 events a day at about 800 bytes each. The service is quiet on average. At 17:30:00, 90 events arrive in one second, and the 8-slot pool finishes about 89 a second, so requests will queue. One event in fifty already takes about a second. Before we promise a response time at 17:30, we should replay this hour in a load test and report the 99th percentile and the errors.”

A reviewer would also ask what one hour cannot show. It is one day’s rush. A wet Friday or a public event could be worse, so ask for a week of logs before you fix the pool size.

</details>

## Quiz

1. A batch of 100 scanners each sends one update every 5 seconds. If sends are evenly spaced and each occupies a connection for 0.2 seconds, how many connections are busy on average?
   - A. 4
   - B. 20
   - C. 100

2. What do you need to convert peak event rate into peak request rate?
   - A. How events are batched during the peak
   - B. How many replicas store each event
   - C. How long backups are kept

3. Which check best supports a response-time promise at opening time?
   - A. Check the average rate on a quiet day
   - B. Divide daily storage by network speed
   - C. Replay realistic bursts and measure slow responses and errors

<details>
<summary>Answers and explanations</summary>

1. **A** — The rate is 100 / 5 = 20 updates per second. Multiplying by 0.2 seconds gives four busy connections on average. A synchronized burst could require more.
2. **A** — One request may carry several events, and the batch size may change during a rush.
3. **C** — A timed replay tests behavior when requests compete for service.

</details>

## Interview

In 90 seconds, answer “Will one server handle this?” Give one point each for units, peak duration, storage overhead and a proposed load test measuring tail latency.

Repeat until you can score four without notes. A strong answer starts with a question back to the interviewer, such as “How many requests arrive in the busiest minute?”

## Handoff

Ask the customer to share the busiest minute’s count and payload distribution before operations commits capacity.

A good handoff gives the customer an outcome, a limitation, a next action and an owner. Here is one for the retailer.

> “Thirty days of inventory events need about 5.2 GB for the payload alone, at 2 KB per event and one copy. Copies, indexes and backups come on top, and we will list each one. The peak is about 20 requests per second for a minute after 08:00, taken from your count of 1,200 events in the busiest minute. We have not yet shown that the service answers quickly during that minute. Please send one week of per-minute counts and a sample of real event sizes by Thursday. I will run a replay of the opening minute, and your operations lead decides on capacity after seeing the slow responses and the errors.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used one day, one event size and one peak factor. A real project keeps the same chain of units and changes the inputs.

| | In this lesson | On a real project |
| --- | --- | --- |
| Daily count | One round number | Weeks of logs, with weekdays, weekends and month end counted separately |
| Peak | One busiest minute | The busiest second, minute and hour, each named |
| Event size | 2 KB every time | A spread of sizes. A few very large payloads can dominate the bytes |
| Storage | Payload only | Payload, copies, indexes, backups and growth, each on its own line |
| Speed promise | Left for a test | A load test with a pass mark agreed before it runs |

**The rule in the field case has a name.** “Average work in progress equals throughput multiplied by average time in the system” is Little’s law. It holds for long-run averages in a system that is steady, which is why it described the evenly spread scanners well and said nothing useful about the restart. Use it to check whether a pool is roughly large enough. Do not use it to promise a response time.

**Teams test with a load-testing tool.** Two free ones are common. [Grafana k6](https://github.com/grafana/k6/blob/master/README.md) is distributed under an open-source licence and runs test scripts written in JavaScript. [Locust](https://docs.locust.io/en/stable/what-is-locust.html) describes its tests as regular Python code. Both were actively maintained when this lesson was checked in December 2026, each with a release in the previous two months. Both report response times and failures, which are the two things step 6 asked for.

**A load test has a type.** The k6 documentation names six, and a team picks one on purpose.

| Test type | What it shows |
| --- | --- |
| Smoke | The script works and the service handles light traffic |
| Average-load | Behaviour under a normal day |
| Stress | Behaviour when traffic is above the normal level |
| Soak | Problems that appear only after hours of steady use |
| Spike | Behaviour during a sudden short surge, such as opening time |
| Breakpoint | The level at which the service stops coping |

The retailer’s promise about 08:00 calls for a spike test. A storage promise calls for none.

**Peaks are often made by clocks.** The scanners in the field case all sent at the same instant because they shared a schedule. Amazon’s engineers describe the general fix in the Builders' Library: they consider adding a little randomness, called **jitter**, to all timers, periodic jobs and other delayed work, so that spikes spread out and the service behind them is easier to scale. When you see a peak on the exact minute or hour, ask what is scheduled then.

**Team habits that prevent surprises.**

- Keep the estimate in a short document with every assumption on its own line and a date beside it.
- Leave headroom. A service that needs every connection at the estimated peak has no room for the day the estimate is wrong.
- Re-run the estimate when the customer adds a site, a product line or a retention rule.
- After launch, compare the estimate with what the disk and the dashboards show, and correct the document.

**Where this lesson’s version breaks.** A single peak factor ignores how long the peak lasts. A fixed event size ignores large payloads. An estimate of requests per second ignores that some requests cost far more work than others. Retries during a slow period add traffic that no daily count predicts, which [SYS-08](../SYS-08/README.md) covers. Queues that absorb a burst are the subject of [SYS-06](../SYS-06/README.md).

### A real case

In 2016 Niantic launched the game Pokémon GO on Google Cloud. Google’s Director of Customer Reliability Engineering, Luke Stone, described the launch in a [post on the Google Cloud blog](https://cloud.google.com/blog/products/containers-kubernetes/bringing-pokemon-go-to-life-on-google-cloud) dated 29 September 2016. The teams had made an estimate before the launch. They set a target for player traffic, which the post calls 1X, and they added a worst-case estimate of roughly five times that target. Real traffic reached fifty times the target, ten times the worst case. The post says traffic passed expectations within 15 minutes of the launch in Australia and New Zealand.

The game’s main database, Cloud Datastore, was the place where the growth showed. Google’s engineers provisioned extra capacity to stay ahead of it, and the two companies reviewed the architecture part by part while they fixed problems in turn. Before the launch in Japan they upgraded the container platform so that more than a thousand additional nodes could be added, and they replaced the load balancer with one built for HTTPS traffic. The post reports that sign-ups in Japan were three times those of the launch in the United States two weeks earlier, and that the Japanese launch went off without incident.

Take three things from it. An estimate is a range with assumptions, and even a careful worst case can be wrong by a factor of ten. The estimate still did its job, because everyone knew what 1X meant and could say how far past it they were. And the fix for the next launch came from measuring the first one, which is the habit of comparing the estimate with reality.

### Project task

Build a capacity note for a customer of your own. Allow 60 to 90 minutes. You need Python and nothing else.

A fictional company, Saltmarsh Leisure, runs nine swimming pools. Every turnstile sends an event when a swimmer enters or leaves. The manager tells you, “We want every entry stored for a year, and the gates must not freeze at the start of school holidays.” You may invent every number, and you must write each one down.

Step 3 needs some Python that this lesson has not used. Come back to this table when you reach it.

| Code | What it means |
| --- | --- |
| `gate = threading.Semaphore(4)` and `with gate:` | Create four slots. `with gate:` waits for a free slot, runs the indented lines and gives the slot back |
| `time.sleep(0.05)` | Wait 50 ms |
| `time.perf_counter()` | A stopwatch reading in seconds. Take one before and one after, then subtract |
| `class Handler(BaseHTTPRequestHandler):` with `def do_GET(self):` | Describe how your server answers. The server runs `do_GET` for each `GET` request it receives |
| `self.send_response(200)` and `self.end_headers()` | Send a status code, then finish the headers. Both go inside `do_GET` |
| `ThreadingHTTPServer(("127.0.0.1", 8000), Handler).serve_forever()` | Start the server on your own machine at port 8000. Stop it with Ctrl+C |
| `urllib.request.urlopen("http://127.0.0.1:8000/").read()` | Send one request and wait for the whole answer |
| `threading.Thread(target=send).start()` | Run your function `send` in the background, so that several requests can be in progress at once |

1. **Build the basic version.** Write `capacity.py` with a function that takes events per day, a peak factor, bytes per event, retention in days and a number of copies. It prints the average rate, the peak rate and the storage, each with its unit. List your assumptions as comments at the top.
   **Check.** With the retailer’s inputs from this lesson and one copy, your program prints 20 requests per second and 5.184 GB. With zero events per day it prints zero for both and does not crash.
2. **Extend it.** Invent one hour of arrivals as a list of seconds, with a rush in it. You can adapt the `trace` function from the Advanced exercise. Compute the busiest second and the busiest minute, the peak factor for each, and the 50th, 95th and 99th percentiles of an invented list of durations.
   **Check.** Your percentile function returns 20 for the list 10, 20, 30, 40 at the 50th percentile. Your 99th percentile is at least as large as your 95th. Your note names the window behind each peak factor.
3. **Harden it.** Test a speed promise for real. Start a small web server on your own machine with Python’s `http.server` module. Use its `ThreadingHTTPServer` class, so that several requests can be in progress at once. Make each request wait for one of four slots and then sleep for 50 ms, to stand in for a slow database behind a pool of four connections. A `threading.Semaphore(4)` gives you the four slots. Send 40 requests spaced 50 ms apart, then 40 requests all at once, and record the response time of each.
   **Check.** The spaced run has a 95th percentile close to the 50 ms of work. The all-at-once run has a 95th percentile several times larger, because the last requests wait behind the first. Forty requests through four slots make ten groups of 50 ms, so 500 ms is the least you should expect. When this task was checked on a Windows laptop the two figures were about 75 ms and about 500 ms. With other programs running, the second figure rose to between 620 and 1,070 ms. Compare your two runs with each other, not with these numbers. Your note states one promise the arithmetic supports and one that still needs a test with production-like traffic.

Keep the note. Capacity arithmetic with stated assumptions is one of the things you hand over in the portfolio project [CAP-03](../CAP-03/README.md).

### Keep learning

- [How to Safely Convert Between Units](https://www.mathsisfun.com/measure/unit-conversion-method.html) at Math is Fun. Work the kilometres-per-hour example until cancelling units feels automatic. Suits a Basic reader.
- [Back-of-the-envelope calculations](https://github.com/donnemartin/system-design-primer/blob/master/README.md#back-of-the-envelope-calculations) in the System Design Primer. Read the section and the two appendix tables it links, powers of two and latency numbers. They are the reference figures interviewers expect. Suits a Basic or Intermediate reader.
- [Service Level Objectives](https://sre.google/sre-book/service-level-objectives/), chapter 4 of Google’s Site Reliability Engineering book, free online. It explains why a metric is better read as a distribution than as an average, with an example where 5% of requests are twenty times slower than the typical one. Suits an Intermediate reader.
- [Load test types](https://grafana.com/docs/k6/latest/testing-guides/test-types/) in the Grafana k6 documentation. Read it before you plan a test, so you can say which type you are running and why. Suits an Intermediate reader.
- [Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) in the Amazon Builders' Library. Read the part on jitter for the thinking behind the staggered scanners. Suits an Advanced reader.

## Sources

- [System Design Primer](https://github.com/donnemartin/system-design-primer/blob/master/README.md) frames request rates and rough estimates in design interviews.
- [Digital Services Playbook, Play 9](https://github.com/usds/playbook/blob/gh-pages/_plays/09.md) asks how hosting adapts to demand spikes.
- [Kubernetes API Priority and Fairness](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/cluster-administration/flow-control.md#seats-occupied-by-a-request) illustrates how a real API accounts for occupied capacity. The scanner model assumes one slot per request.
- [Percentile](https://en.wikipedia.org/wiki/Percentile) on Wikipedia defines the nearest-rank method used in step 6 and in the Advanced exercise.
- [Little’s law](https://en.wikipedia.org/wiki/Little%27s_law) on Wikipedia states the rule used in the field case and the condition that the system is steady.
- [NIST, the binary prefixes](https://physics.nist.gov/cuu/Units/binary.html) separates the decimal prefixes such as kilo, meaning 1,000, from the binary prefixes such as kibi, meaning 1,024.
- [Google Cloud, Bringing Pokémon GO to life on Google Cloud](https://cloud.google.com/blog/products/containers-kubernetes/bringing-pokemon-go-to-life-on-google-cloud), 29 September 2016, gives the 1X target, the 5X worst case, the 50X result and the changes made before the launch in Japan.
- [Grafana k6, Load test types](https://grafana.com/docs/k6/latest/testing-guides/test-types/) names the six test types. The [k6 releases page](https://github.com/grafana/k6/releases/latest) and the [Locust releases page](https://github.com/locustio/locust/releases/latest) showed a release of each tool in November or December 2026, opened 25 December 2026.
- [Amazon Builders' Library, Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) supports the advice to add jitter to timers and periodic work.
- [Google, Site Reliability Engineering, chapter 4](https://sre.google/sre-book/service-level-objectives/) supports reading latency as a distribution.

---

[Systems design](../../topics/SYS.md) · [Service boundaries and storage choices →](../SYS-02/README.md)
