# OPS-06 · Reliability targets and incident response

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 6 of 10

**50 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [OPS-05](../OPS-05/README.md)

**Goal.** Calculate a monthly reliability allowance and decide when current customer impact requires an immediate alert.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need a pencil, a timer for the drill and Python for the short example. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a metric is, and why a missing event is not a zero. [OPS-05](../OPS-05/README.md#worked-example) teaches both.
- Measure what the user waits for, and not only what one server reports. [OPS-05](../OPS-05/README.md#key-idea) teaches this.
- Turn a fraction such as 3 out of 1,000 into a percentage and back. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) covers it.
- Read a short Python function that returns true or false. [ENG-02](../ENG-02/README.md) covers it. This lesson explains any other Python before you need it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Incident.** An unplanned fault that stops or weakens something customers depend on, and that someone is working to fix. New in this lesson.
- **On-call.** It is this person’s turn to respond to urgent problems, at any hour. New in this lesson.
- **Page (alert).** An urgent notification that interrupts the on-call person and asks for action now. Taught in [DSC-01](../DSC-01/README.md).
- **Service level indicator (SLI).** The measured share of events that went well, such as 57 fresh checks out of 60. New in this lesson.
- **Service level objective (SLO).** The target for that share over a named period, such as at least 99.9% in a month. New in this lesson.
- **Error budget.** The number of bad events you can have in the period and still meet the target. New in this lesson.
- **Burn rate.** How fast you are spending the error budget, compared with the pace that would spend exactly all of it by the end of the period. New in this lesson.
- **Metric.** A number measured again and again and summarized over many requests. Taught in [OPS-05](../OPS-05/README.md).

**Ready check**

<details>
<summary>1. A log shows that a job was queued. There is no entry for its delivery. Is the wait zero?</summary>

No. The wait is unknown. The job may still be waiting, or its entry may be lost. This lesson goes one step further and counts missing evidence as bad. If you answered zero, reread the [worked example in OPS-05](../OPS-05/README.md#worked-example).

</details>

<details>
<summary>2. One request in every 1,000 may fail. How many may fail in 30,000 requests, and what percentage must succeed?</summary>

30 may fail, because 30,000 ÷ 1,000 = 30. The share that must succeed is 99.9%. If the step from "1 in 1,000" to "0.1%" was slow, work through [Introduction to Percents](https://www.mathsisfun.com/percentage.html).

</details>

**Pick your path.** New to reliability targets: read in order. Know what an SLO is: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A reliability target should describe something the user depends on. A monthly allowance helps the team evaluate performance over time. An alert tells an operator that a problem needs attention now.

Suppose a bakery promises 99 of every 100 pickups will be ready on time. With 500 pickups it can miss five. Even two delays in a row may justify checking the oven now because every order currently baking could be affected.

The bakery is asking two questions, and they need two answers.

| Question | Looks at | Answer |
| --- | --- | --- |
| Are we keeping our promise this month? | All 500 pickups | "Two late so far. Three more are allowed" |
| Does someone need to act right now? | The last few pickups | "Two in a row. Check the oven" |

A shop that watches only the first number discovers the broken oven after five angry customers. A shop that watches only the second never learns whether its promise is realistic. You need both, and one can be green while the other is red.

Define an eligible event before choosing a percentage. A scheduled check expected every minute yields 60 opportunities per hour. Counting only the 59 responses that arrived would hide a missed check. The measured fraction of good events is a **service level indicator**. Its target over a named window is a **service level objective**. The allowed failures form an **error budget**. Agree with the operator on what makes an event usable.

## Scenario

A dispatcher sees a green status page while trucks are following old routes. A successful request can return an outdated location. Define **fresh** as a scheduled check that finds a position with an age between 0 and 60 seconds inclusive. Every expected check counts. A missed check is bad too.

The dispatcher is Soraya, at Kestrelby Haulage. She plans routes for six depots from a live map. The status page is green because the map service answers every request with "200 OK". Some of the positions in those answers are too old to plan with. Emeka is on-call this week for the location feed. Renske, the operations director, wants one number each month that tells her whether the feed can be trusted. You succeed when Emeka is called while there is still time to help Soraya, and Renske gets a number that includes the checks nobody received.

### How it works

#### 1. Decide what a good event is

Start with a sentence the user would agree with. Soraya says, "I can plan if the position is less than about a minute old." That becomes a rule that a program can check: the age is from 0 to 60 seconds, inclusive.

Then decide what happens at the edges.

| Check result | Good or bad | Reason |
| --- | --- | --- |
| Age 60 seconds | Good | The rule includes the limit |
| Age 61 seconds | Bad | Past the limit |
| No answer | Bad | Soraya has no usable position |
| Age −5 seconds | Bad | A position from the future means a clock is wrong |

#### 2. Count against what you expected

Suppose a schedule expects 60 checks in one hour. 59 arrive, and 57 of those are fresh.

| Method | Calculation | Result |
| --- | --- | --- |
| Divide by the checks that arrived | 57 ÷ 59 | 96.6% |
| Divide by the checks that were expected | 57 ÷ 60 | 95.0% |

The second is the honest **service level indicator (SLI)**. The first improves whenever the monitoring breaks, because lost checks vanish from the sum. If nothing arrived except one fresh check, it would report 100%.

#### 3. Set the target, and the budget follows

The customer’s **service level objective (SLO)** is at least 99.9% fresh checks per month. The **error budget** is the number of bad checks they can tolerate while still meeting that goal. Work it out with small numbers first.

| Scheduled checks | Target | Allowed bad checks |
| --- | --- | --- |
| 100 | 99% | 1 |
| 1,000 | 99.9% | 1 |
| 30,000 | 99.9% | 30 |

The rule behind the table is: allowed bad events = expected events × (100% − target).

The same idea works for time. A 30-day month has 43,200 minutes. A target of 99% allows 432 bad minutes, which is just over seven hours. 99.9% allows 43.2 minutes. 99.99% allows 4.3 minutes, less time than most people need to wake up and open a laptop. Each extra nine costs money and people, so choose the lowest target that keeps the user’s work safe. A target of 100% leaves no budget, and no real service meets it.

#### 4. Page on current harm

A **page** interrupts someone’s dinner or sleep. Send one only when a person must act now. The local rule here is three bad checks in a row at one site. One bad check may be a network hiccup. Three in a row means Soraya has been planning blind for a while and still is.

```mermaid
flowchart TD
    A[Scheduled check] --> B{Position age from 0 to 60 seconds?}
    B -->|Yes| C[Count fresh]
    B -->|No or missing| D[Spend one unit of budget]
    D --> E[Check recent impact and alert]
```

The diagram shows each scheduled check going to one question: is the position from 0 to 60 seconds old? A yes is counted as fresh. A no, or a missing answer, spends one unit of the monthly budget. The same bad check then goes to a second test, which looks at recent impact and decides whether to alert.

#### 5. Compare speeds with a burn rate

Counting failures in a row works for one check a minute. A service with thousands of requests a minute needs a rate. The **burn rate** compares the share that is failing now with the share you are allowed.

Return to the bakery, which allows 1 late pickup in 100. In the last hour, 4 of 50 pickups were late.

1. The share failing now is 4 ÷ 50 = 8%.
2. The share allowed is 1%.
3. The burn rate is 8% ÷ 1% = 8.

A burn rate of 1 would spend the whole month’s budget exactly at the end of the month. A burn rate of 8 spends it eight times as fast, so a full budget would last one eighth of the month. The number tells you how urgent the problem is, whatever the size of the service.

#### 6. Run the incident from alert to review

An **incident** starts when someone is working on a fault that affects customers. It passes through the same states every time.

```mermaid
stateDiagram-v2
    [*] --> Detected: alert or phone call
    Detected --> Owned: one person takes it
    Owned --> Mitigated: harm to users stops
    Mitigated --> Verified: user confirms
    Verified --> Reviewed: causes and fixes recorded
    Mitigated --> Owned: harm returns
    Reviewed --> [*]
```

The diagram starts when an alert or a phone call detects the fault. One named person takes ownership. The team then **mitigates**, which means it stops the harm to users even if the cause is still unknown. A user confirms that their work is possible again. Last, the team records the causes and the fixes. If the harm returns after mitigation, the incident goes back to its owner.

The order matters. Emeka’s first job is to give Soraya a safe way to work. Finding the cause can take hours, and trucks are moving now. [FLD-03](../FLD-03/README.md) teaches what to tell customers while this happens.

> [!WARNING]
> An alert that has cleared is one piece of evidence. It does not show that delayed work has caught up or that the user can do their job. Check on the user’s own screen before you close.

## Worked example

1. For 30,000 scheduled checks in a fictional month, allow one bad result per thousand. Round down to whole events.
2. The prior part of the month has 26 bad checks. Read the latest five checks in chronological order. A missing value counts exactly once.
3. Track budget and paging separately. Paging means sending an urgent notification to the on-call person. Three consecutive bad samples at one site trigger a page even with budget left. An impossible negative age also counts as bad in this example.

Before you read the table, predict two things. How many bad checks remain in the budget at the end, and at which row does the page go out?

| Check | Age | Good or bad | Bad in a row | Budget left | Page? |
| --- | --- | --- | --- | --- | --- |
| Before these five | | 26 bad so far | | 30 − 26 = 4 | |
| 1 | 20 seconds | Good | 0 | 4 | No |
| 2 | 60 seconds | Good, on the limit | 0 | 4 | No |
| 3 | 81 seconds | Bad | 1 | 3 | No |
| 4 | Missing | Bad | 2 | 2 | No |
| 5 | 92 seconds | Bad | 3 | 1 | **Yes** |

The five ages are 20 seconds, 60 seconds, 81 seconds, missing and 92 seconds. The first two pass. The final three fail in a row, so page the operator now. The monthly allowance is 30 bad checks. Subtract 26 earlier failures and these three to see why one bad check remains in the budget even as the alert fires.

Renske’s monthly number is still on target at this moment. Emeka’s phone is ringing anyway. Both are correct. If the fault lasts two more checks, the month is lost as well. The first uses up the last unit of the budget and the second goes past it.

These are the pieces of Python that may be new to you.

| Code | What it means |
| --- | --- |
| `ages[-3:]` | The last three items of the list |
| `all(bad(x) for x in ages[-3:])` | True when `bad` is true for every one of those items |
| `30_000 // 1000` | 30,000 divided by 1,000 and rounded down to a whole number. The underscore only makes the number easier to read |
| `sum(map(bad, ages))` | Run `bad` on every age and add up the answers. True counts as 1 and false as 0 |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-06`.

<!-- run-example -->
```python
def bad(age):
    return age is None or age < 0 or age > 60

def page(ages):
    return len(ages) >= 3 and all(bad(x) for x in ages[-3:])

assert not bad(60) and bad(61) and bad(None)
assert not page([90, 95]) and page([65, None, 70])
ages = [20, 60, 81, None, 92]
remaining = 30_000 // 1000 - 26 - sum(map(bad, ages))
print("Budget left", remaining, "Page", page(ages))
```

```text
Budget left 1 Page True
```

</details>

The rule has a blind spot. A feed that fails every second check never reaches three in a row, and half of Soraya’s positions are useless. The Advanced exercise uses a rate, which catches that.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Measuring whether the server replied | The status page is green while trucks follow old routes | Measure whether the answer was usable |
| Dividing by the checks that arrived | The number improves when monitoring breaks | Divide by the checks the schedule expected |
| Waiting for the budget to run out before paging | The first person to notice is an angry customer | Page on current harm. Review the budget over the month |
| Paging on every single bad check | People learn to ignore the phone, and miss the real one | Require a pattern, such as three in a row or a fast burn rate |
| Closing the incident when the alert clears | Delayed work is still wrong, and nobody told the dispatcher | Verify a fresh result on the user’s screen and check the backlog |

## Field case

### An outage starts while the monthly target is still green

A shipping API promises that 99.9% of eligible dispatch requests will return a usable label within two seconds. Count timeouts and errors as failures. For a planning month of exactly 1,000,000 requests, the team can miss 1,000. So far it has missed 200.

At noon a new release produces 50 failures in 5,000 requests over five minutes. Including those five minutes, 250 of 500,000 eligible requests this month have failed. Success is still 99.95%. Why page someone?

- The observed failure fraction is `50 / 5,000 = 1%`. The allowed fraction is 0.1%.
- **Burn rate** compares those fractions. A rate of 10 means each new group of requests spends ten times its sustainable share.
- At the current traffic and failure rate, 50 failures every five minutes would exhaust the remaining projected allowance of 750 in 75 minutes. That forecast depends on traffic staying steady.

Check by release version and region, stop expansion, and compare a known working version. Watch short and longer windows to tell an isolated burst from a continuing problem. Recalculate the actual monthly allowance from eligible traffic.

**Rehearse the alert.** A rule requires the condition to stay active for ten minutes. It first appears at 12:00, clears at 12:08 and returns at 12:09. Evaluations run every minute. When could it first fire?

<details>
<summary>Trace the pending period</summary>

At 12:19 if the same condition persists. The clear evaluation reset the pending period. A severe incident may need a separate fast alert when waiting ten minutes would risk too much customer harm.

</details>

## Practice

### 1. Basic · Count the edge and the gap

A scheduled check shows an age of exactly 60 seconds. The following check never arrives. How many bad checks should the report count?

<details>
<summary>Check your reasoning</summary>

One. The first sample meets the inclusive limit. The missing sample still belongs in the total and counts as bad.

</details>

### 2. Intermediate · Run a ten-minute incident drill

Run an incident drill using the sample as the last five checks before 14:00 UTC. The 30,000 checks represent the full month’s planned total.

1. At 14:00 UTC, Depot 6 has failed its last three checks. Write a one-line alert naming the site, symptom, owner and first action.
2. Take two minutes to draft a customer update. Include what dispatch should do while the location feed is unreliable and when to expect the next update.
3. At 14:05 the next three ages are 25, 32 and 28. Add `print(page([25, 32, 28]))` to a scratch copy of the Python block and run it to test the alert condition. Decide which evidence you need before closing the incident.

<details>
<summary>Check your work</summary>

"Depot 6 location feed is stale for three checks. Fleet on-call, inspect the last source timestamp and queue depth." At 14:00 tell dispatch to verify routes by phone and promise an update at 14:05. The added line prints `False`, so the three fresh checks clear this paging condition. Verify a newly sent position on the dispatcher’s screen, check the backlog has drained and ask dispatch to confirm. Fresh readings do not erase earlier failures. If all checks disappear, a separate monitor must detect the absent schedule.

</details>

### 3. Advanced · Replay alerts that watch two windows

Allow 45 to 60 minutes. Use only the Python standard library.

Kestrelby’s quote service has thousands of requests a minute, so three in a row means nothing there. You will test a published alert design against four invented problems before anyone’s phone depends on it. The design comes from [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) in Google’s Site Reliability Workbook, for a 99.9% target over 30 days.

| Kind | Burn rate above | In the last | And also in the last |
| --- | --- | --- | --- |
| Page | 14.4 | 1 hour | 5 minutes |
| Page | 6 | 6 hours | 30 minutes |
| Ticket | 1 | 3 days | 6 hours |

A ticket is work for office hours. Both windows must be above the limit. The long window shows that the problem is large enough to matter. The short window shows that it is still happening. Where does 14.4 come from? It is the pace that spends 2% of the budget in one hour. A 30-day month has 720 hours, and 2% of 720 is 14.4. The other two come from the same sum. Spending 5% in six hours is 5% × 720 ÷ 6 = 6. Spending 10% in three days, which is 72 hours, is 10% × 720 ÷ 72 = 1.

Write `burn.py`. It takes the number of requests and failures in each minute, starts after three healthy days and reports, for each rule, the minute it fires and the minute it first clears. It also reports the share of the month’s budget that was spent. Replay these four problems.

| Name | Traffic | Failures | Watch for |
| --- | --- | --- | --- |
| Blip | 1,000 a minute | 500 in the first minute, then none | 10 hours |
| Outage | 1,000 a minute | 50 a minute for 40 minutes | 10 hours |
| Slow leak | 1,000 a minute | 3 a minute, without end | 2 days |
| Quiet site | 1 request every 6 minutes | Only the first request | 10 hours |

1. Before you run anything, predict which ones page, which one opens a ticket and which stay silent.
2. Run the replay. For the outage, say why the alert clears soon after the failures stop although the last hour still looks bad.
3. One result will be a nuisance. Add an option that fixes it, and prove that the outage alert still fires at the same minute.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `totals[-1]` | The last item of a list. Each entry of `totals` is the sum so far, so the failures in a window are one subtraction |
| `lambda m: 3` | A small function written on one line without a name. This one returns 3 for every minute `m` |
| `[requests(m) for m in range(HEALTHY)]` | Call the function `requests` for every minute from 0 up to `HEALTHY` and collect the answers |
| `def burn(...)` inside `replay` | A function that only `replay` uses. It can read the variables around it |
| `floor=0` | A default. The caller may leave this value out |
| `fired.setdefault(rule, m)` | Store `m` only if this rule has no minute yet, so the first one is kept |
| `*args, **options` | Collect whatever values the caller gave and pass them on unchanged |
| `f"{spent:.1%}"` | The number as a percentage with one decimal place |

```python
"""Replay burn-rate alerts against invented traffic. All data is fictional."""
ALLOWED = 0.001                          # the SLO is 99.9%, so 0.1% may fail
MONTH = 30 * 24 * 60                     # minutes in a 30-day month
HEALTHY = 3 * 24 * 60                    # every replay starts after three good days
RULES = [("page", 14.4, 60, 5), ("page", 6, 360, 30), ("ticket", 1, 4320, 360)]


def running_total(values):
    totals = [0]
    for value in values:
        totals.append(totals[-1] + value)
    return totals


def replay(requests, failures, minutes, floor=0):
    """requests(m) and failures(m) give the counts for minute m of the replay."""
    seen = [requests(m) for m in range(HEALTHY)] + [requests(m) for m in range(minutes)]
    bad = [0] * HEALTHY + [failures(m) for m in range(minutes)]
    all_seen, all_bad = running_total(seen), running_total(bad)

    def burn(end, window):
        failed = all_bad[end] - all_bad[end - window]
        total = all_seen[end] - all_seen[end - window]
        return (failed / total / ALLOWED if total else 0), failed

    fired, cleared = {}, {}
    for m in range(1, minutes + 1):
        for rule in RULES:
            kind, limit, long, short = rule
            long_burn, long_failed = burn(HEALTHY + m, long)
            short_burn, _ = burn(HEALTHY + m, short)
            if long_burn > limit and short_burn > limit and long_failed >= floor:
                fired.setdefault(rule, m)
            elif rule in fired:
                cleared.setdefault(rule, m)
    budget = sum(seen) / len(seen) * MONTH * ALLOWED
    return fired, cleared, sum(bad) / budget


def show(name, *args, **options):
    fired, cleared, spent = replay(*args, **options)
    print(f"{name}: spent {spent:.1%} of the month")
    for rule, minute in fired.items():
        end = f"clears at {cleared[rule]}" if rule in cleared else "still active"
        print(f"    {rule[0]} {rule[1]}x fires at minute {minute}, {end}")
    if not fired:
        print("    silent")


def busy(m):
    return 1000


def quiet(m):
    return 1 if m % 6 == 0 else 0        # ten requests an hour


if __name__ == "__main__":
    show("blip", busy, lambda m: 500 if m == 0 else 0, 600)
    show("outage", busy, lambda m: 50 if m < 40 else 0, 600)
    show("slow leak", busy, lambda m: 3, 2880)
    show("quiet site", quiet, lambda m: 1 if m == 0 else 0, 600)
    show("quiet site, floor of 3", quiet, lambda m: 1 if m == 0 else 0, 600, floor=3)
    show("outage, floor of 3", busy, lambda m: 50 if m < 40 else 0, 600, floor=3)
```

```text
blip: spent 1.2% of the month
    silent
outage: spent 4.6% of the month
    page 14.4x fires at minute 18, clears at 44
slow leak: spent 20.0% of the month
    ticket 1x fires at minute 1441, still active
quiet site: spent 13.9% of the month
    page 14.4x fires at minute 1, clears at 6
    page 6x fires at minute 1, clears at 31
    ticket 1x fires at minute 1, clears at 361
quiet site, floor of 3: spent 13.9% of the month
    silent
outage, floor of 3: spent 4.6% of the month
    page 14.4x fires at minute 18, clears at 44
```

A correct result has these features.

- **The blip is silent.** Half of one minute’s requests failed, which is bad and brief. It spent 1.2% of the month. Nobody could have acted in time.
- **The outage pages at minute 18.** Failures run at 5%, a burn rate of 50. The one-hour window needs more than 1.44% failed, and 5% × 18 ÷ 60 = 1.5%.
- **It clears at minute 44.** The failures stop after minute 40. Four minutes later only one bad minute is left in the five-minute window, which is 1%. The one-hour window is still above the limit, so an alert without the short window would keep ringing for a problem that has ended.
- **The slow leak opens a ticket after one day.** It fails 0.3%, a burn rate of 3, too slow for either page. After 24 hours it has spent 10% of the month. Two days cost 20%. Someone should fix it this week, during the day.
- **The quiet site wakes someone for one failure.** One bad request out of ten in an hour is 10%, a burn rate of 100. The single failure really does spend 13.9% of a month that has only 7,200 requests, because the budget is 7.2 failures. The workbook describes the same case and prints a burn rate of 1,000x. Its own figures, 10% failing and 0.1% allowed, give 100.

The worked fix is a floor: at least three failures in the long window. It silences the quiet site, and the outage still fires at minute 18. It has a price. A quiet site that is truly broken now needs three failed requests, which takes up to 18 minutes. The other remedy is the one from this lesson’s scenario. Send a scheduled check every minute, so that even a quiet site has enough events to judge.

A reviewer would ask what happens when no data arrives at all. With no requests, this code calculates a burn rate of zero and stays silent. You need a separate alert for missing data.

</details>

## Quiz

1. A service aims for 99.9% good requests. In one window 20 of 2,000 requests fail. How fast is that window consuming the allowed failure fraction?
   - A. 10 times the sustainable rate
   - B. Exactly the sustainable rate
   - C. 100 times the sustainable rate

2. The alert requires three consecutive missing or stale positions. Ages from 0 to 60 seconds are fresh. Which sequence triggers it?
   - A. 61 seconds, missing, 65 seconds
   - B. Missing, 40 seconds, missing
   - C. 61 seconds, 60 seconds, 65 seconds

3. The last three checks are fresh again. How does this affect the earlier failures?
   - A. The monthly target is automatically met
   - B. The last three failures disappear from the budget
   - C. The immediate alert clears while prior bad checks stay counted

<details>
<summary>Answers and explanations</summary>

1. **A** — 20 / 2,000 is 1%. The allowed fraction is 0.1%. Their ratio is 10. This alone cannot establish the whole month’s outcome.
2. **A** — Ages 61 and 65 both exceed the limit, and the missing reading between them also counts as bad.
3. **C** — Short-term alerting and monthly performance cover different time periods.

</details>

## Interview

**Two minutes.** A director says, "We are inside our monthly target. Why did you wake someone at 3 a.m.?" Explain why you would page before the budget is spent. Score one point for each item.

- Quantifying current harm: how many recent checks or requests failed, and what the user could not do.
- Computing the remaining budget: the allowance, what is spent and how long the rest lasts at this pace.
- Giving a user-visible recovery check: what you look at on the user’s screen before you close.

## Handoff

The incident lead records the impact interval and gives fleet operations the next update time.

Tell Renske, "The feed has one bad check left this month. Three positions in a row were unusable at Depot 6, and dispatch confirmed routes by phone." State the limit: the target counts checks, and it does not count the wrong turns that drivers made. Emeka owns the cause and the fix. Soraya owns the word "recovered". You own the definition of a fresh check and the alert that watches for missing data.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Three words that customers mix up.** The SLI is the measurement. The SLO is the team’s own target. A **service level agreement (SLA)** is a contract with a consequence, such as a refund, when a target is missed. Teams usually set the SLO stricter than the SLA, so they hear about trouble before it costs money. Contract wording belongs to the customer’s legal team.

**The tools teams use.** Each entry was checked on 25 December 2026.

| Job | A common tool | What it does |
| --- | --- | --- |
| Evaluate alert rules | Prometheus | Runs a query on a schedule. A `for` setting makes the condition hold for a time before the alert fires |
| Route alerts to people | Alertmanager, part of the Prometheus project | Groups related alerts into one notification, silences planned work and sends to a phone or chat service |
| Generate SLO alerts | Sloth | Turns a short file with a target into Prometheus rules that use several windows and burn rates |
| Notice missing data | The `absent()` function in Prometheus | Returns a result when a series has no data, so that silence can raise an alert |

**Who does what in a large incident.** Google’s published practice names three main roles. The **incident commander** leads and decides. The **operations lead** works on the system. The **communications lead** tells everyone else what is happening. On a small team one person may hold all three. Say so aloud, so that nobody assumes someone else is talking to the customer.

**What happens when the budget is gone.** Agree on this before it happens. Google’s published example policy stops all releases except urgent and security fixes until the service is back within its target. Without an agreed consequence, the number is a decoration.

**The review afterward.** A **blameless postmortem** is a written account of what happened, what the impact was and what will change. It assumes that people acted sensibly on what they knew, and looks for the conditions that misled them. Give each action an owner and a date. Actions with neither rarely happen.

**Where this lesson’s version breaks.** One rule at one site is easy to reason about. With six depots behind one broken network link you get six pages for one fault, so group them. Choosing a target needs a conversation about cost, and the first target is usually a guess that you correct after a month or two. The budget also depends on how often you check. An hour without a feed is 60 bad checks at one a minute and 120 at two a minute, so state the schedule beside the target.

### A real case

On 12 June 2025 many Google Cloud services began to reject requests around the world. Google published [a detailed incident report](https://status.cloud.google.com/incidents/ow5i3PPK96RduMcb1SsW) the next day. Every request to its interfaces passes a policy check, made by a system called Service Control. New code for an extra check had been rolled out from 29 May. The faulty path had never run, because no policy had triggered it.

At about 10:45, Pacific time, a policy with unintended blank fields was saved. It was copied to every region within seconds. Service Control met the blank fields, could not handle them and crashed, again and again.

Google’s engineers were working on the incident within two minutes. They found the root cause within ten. They had built an off switch for that code path, and it was fully rolled out within about 40 minutes. Smaller regions recovered first. In some larger regions, all the restarting programs asked the same database for data at once and overloaded it. In one of them full recovery took up to about 2 hours 40 minutes. Some products then needed longer to work through delayed jobs.

The first public notice appeared about one hour after the crashes began, because the system behind Google’s status page was affected by the same outage. Some customers ran their own monitoring on Google Cloud. It failed too, and they had no signal.

Notice how this lesson’s ideas fit. Harm was stopped before the code was repaired. An alert that clears is not the end, since the backlog came later. And a status page or a monitor that shares the fault of the service it watches will be quiet when you need it. Ask every customer, "If this whole platform stops, what tells you?"

### Project task

Build a freshness monitor for a feed and run a game day, which is a planned rehearsal of a failure. Allow 60 to 90 minutes, with Python and its built-in SQLite. To keep it quick, treat a position as fresh when it is at most one second old and check twice a second. The result prepares you for [CAP-03](../CAP-03/README.md), where a remote depot goes offline.

1. **Build the monitor.** Write `feed.py`, which saves the current time to a file several times a second. Write `check.py`, which runs on a schedule, reads the file, works out the age and stores one row for each scheduled check in SQLite. After three bad checks in a row it adds one line to `pages.log` with the site, the symptom, the owner and the first action. It adds no second line until a good check has come in between. Count an empty or unreadable file as a missing position. A read can land in the middle of a write, and one such check does not page anyone.
   *Acceptance check:* stop the feed for four seconds and start it again. Exactly one page is written, and a reader who knows nothing else can say what to do first.
2. **Extend it with an honest report.** Give each check a number that comes from the clock, so that you can tell which ones never ran. With two checks a second, the number is the time in seconds times two, rounded down. Sleep until the next number begins, and make the number the table’s primary key so that no check is stored twice. Write `report.py`, which prints the SLI for a period against the checks that were expected and against the checks that arrived, then the budget left for a target of 90%. A negative number means the budget is overspent.
   *Acceptance check:* stop `check.py` itself for four seconds during a period in which the feed is healthy. The number of expected checks is larger than the number of rows, and the expected-based SLI is the lower of the two.
3. **Harden it with a watchdog and a game day.** Write `watchdog.py` as a separate program that raises its own alert when the newest check is more than three seconds old. Then ask a partner to break something without telling you what. They write down the time and pick one fault: stop the feed, stop `check.py`, or make the feed keep running while it saves a time that is five seconds old. If you have no partner, let a script pick one at random. Write a one-page review with a timeline, the impact, what misled you and two actions with owners.
   *Acceptance check:* with `check.py` stopped, `check.py` raises nothing and the watchdog does. Your timeline gives the time of the first bad or missing check, the alert, the mitigation and the user-visible confirmation, and it matches the stored rows and the gaps in their numbers.

This is a timeline from a trial run in which the feed kept running and saved old times. Yours will differ by a few tenths of a second.

| Seconds | Event | Evidence |
| --- | --- | --- |
| 0.0 | The partner makes the feed save old times | The partner’s note |
| 0.3 | First bad check | Stored row, age over 1 second |
| 1.3 | Page after the third bad check | `pages.log` |
| 5.0 | The feed is put right | Your note |
| 5.3 | First fresh check | Stored row, age under 1 second |

Ten checks were bad. What misled the operator is that the feed program was running the whole time, so "is it running?" was the wrong first question. That becomes an action: change the first step in the page to "compare the saved time with the clock".

### Keep learning

- [Service level objectives](https://sre.google/sre-book/service-level-objectives/), chapter 4 of Google’s Site Reliability Engineering book, free online. Read it for SLI, SLO and SLA side by side. Suits a Basic reader.
- [The Art of SLOs](https://sre.google/resources/practices-and-processes/art-of-slos/). Free slides, a handbook and worked answers for a workshop in which you write SLOs for a fictional mobile game. Suits a Basic or Intermediate reader.
- [PagerDuty’s Incident Response Guide](https://docs.pagerduty.com/ops-guides/incident-response-guide). A company’s own procedures for on-call, severity levels and roles. Suits an Intermediate reader.
- [SLO engineering case studies](https://sre.google/workbook/slo-engineering-case-studies/), chapter 3 of the Site Reliability Workbook. Evernote and The Home Depot describe how they introduced SLOs. Suits an Intermediate reader.
- [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/), chapter 5 of the same book. Six ways to alert, each fixing a fault in the one before. Read it with your `burn.py` open. Suits an Advanced reader.
- [Sloth](https://github.com/slok/sloth). Write a short target file and read the Prometheus rules it generates. Suits an Advanced reader.

## Sources

- [Sloth example](https://github.com/slok/sloth/blob/main/examples/getting-started.yml) defines an event ratio and a 99.9% objective.
- [Prometheus alert rules](https://github.com/prometheus/prometheus/blob/main/docs/configuration/alerting_rules.md) explain pending alerts and runbook annotations. The sample’s consecutive-check rule is local.
- [Prometheus query functions](https://prometheus.io/docs/prometheus/latest/querying/functions/) document `absent()`, and the [Alertmanager page](https://prometheus.io/docs/alerting/latest/alertmanager/) describes grouping, silences and routing.
- [Service level objectives](https://sre.google/sre-book/service-level-objectives/) defines SLI, SLO and SLA. [Implementing SLOs](https://sre.google/workbook/implementing-slos/) recommends the ratio of good events to all events.
- [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) gives the windows, burn rates and the low-traffic problem used in the Advanced exercise.
- [Incident Response](https://sre.google/workbook/incident-response/), [Example error budget policy](https://sre.google/workbook/error-budget-policy/) and [Postmortem culture](https://sre.google/sre-book/postmortem-culture/) support the roles, the policy and the review.
- [Google Cloud incident report, 12 June 2025](https://status.cloud.google.com/incidents/ow5i3PPK96RduMcb1SsW) is the public record used in the real case.

---

[← Logs, metrics and distributed traces](../OPS-05/README.md) · [Deployment and operations](../../topics/OPS.md) · [Recovery, backups and continuity →](../OPS-07/README.md)
