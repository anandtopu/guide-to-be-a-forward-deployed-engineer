# OPS-09 · Canary releases and automated aborts

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 9 of 10

**50 minutes** · Advanced · Python 3.10+ for the example · Builds on [OPS-04](../OPS-04/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Write a canary rule that aborts on a real regression, ignores two unlucky requests and never promotes a release on too little traffic.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You can follow every number with a calculator. The Python example runs on your own machine. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a canary and a rollback are, and why zero errors from a group that did nothing proves nothing. [OPS-04](../OPS-04/README.md#key-idea) teaches this.
- Explain why a monthly target and an urgent alert answer different questions. [OPS-06](../OPS-06/README.md#key-idea) teaches this.
- Multiply the chances of separate events. Two coin tosses both land heads 1/2 × 1/2 = 1/4 of the time. [Probability: Independent Events](https://www.mathsisfun.com/data/probability-events-independent.html) at Math is Fun explains it.
- Read a short Python function. [ENG-02](../ENG-02/README.md) covers it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Canary.** The small group that receives a change first, so you can compare outcomes before everyone gets it. Taught in [OPS-04](../OPS-04/README.md).
- **Baseline group.** A second small group, the same size as the canary, that stays on the old version during the same minutes. New in this lesson.
- **Automated abort.** A program that sends the canary’s traffic back to the old version when a rule is met, without waiting for a person. New in this lesson.
- **Luck score.** This lesson’s name for the chance that two equally good versions would split their failures this unevenly, or worse. New in this lesson.
- **Minimum sample.** The number of requests each group must handle before a release may move forward. New in this lesson.
- **False abort.** Stopping a release that was as good as the old version. New in this lesson.
- **Replay.** Sending stored past inputs through a new version in a place where it cannot affect anyone. New in this lesson.
- **Stop rule.** A condition, agreed before the trial starts, that ends the trial early and puts things back the way they were. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

<details>
<summary>1. A new routing rule runs for one account all morning with no errors. That account sent no urgent tickets. Can you widen the release?</summary>

No. The rule was never exercised, so you have no verdict. You need enough relevant cases first. If you said yes, reread the [key idea in OPS-04](../OPS-04/README.md#key-idea).

</details>

<details>
<summary>2. You toss a fair coin three times. What is the chance that all three land heads?</summary>

1/2 × 1/2 × 1/2 = 1/8, which is 12.5%. The whole lesson rests on this step. If it was hard, read the [independent events page](https://www.mathsisfun.com/data/probability-events-independent.html) first.

</details>

**Pick your path.** New to canaries: read in order. Have run one by eye: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **canary** is a small share of live traffic sent to a new version first. A **baseline** is an equally sized share sent to the old version during the same minutes. Both groups live through the same minutes, so a clear difference points to the release.

A bakery tries a new oven on ten loaves. Yesterday’s loaves used different flour. Baking ten loaves in the old oven on the same morning leaves the oven as the main difference.

An **automated abort** sends the canary’s traffic back to the old version without waiting for a person. Before the release, decide how much evidence is enough to stop and how much traffic is enough to continue.

Those are two separate decisions, and mixing them up causes both classic failures.

| Decision | Question | If you get it wrong |
| --- | --- | --- |
| Stop | Is this difference too large to be bad luck? | You abort good releases, and the team switches the automation off |
| Continue | Have we seen enough to say anything? | You widen a bad release because a quiet hour showed no errors |

Two burnt loaves out of ten would worry you. Two burnt loaves out of a thousand would not. And no burnt loaves out of one says nothing about the oven.

## Scenario

A theater ticket seller handles 400 seat reservations a minute. Its new reservation service gets 5% of them, freshly started copies of the old version get another 5%, and the rest stays where it was. Each small group sees 20 requests a minute.

The last release had a simple rule, "abort on two errors". It aborted after two minutes and the team found nothing wrong. The operations lead, Imani, wants to switch automation off. She also remembers a release that ran overnight and sold 60 seats twice. Write a rule for both cases.

The company is Candlemere Tickets. Its box office opens a popular show on Friday, so a wrong decision in either direction costs something Imani can name. A false abort delays the fix her staff are waiting for. A missed problem puts two families in the same seats. You succeed when she can read the rule aloud, agree with every number in it and leave the automation on.

### How it works

#### 1. See why counting to two fails

About 0.4% of reservations normally fail, mostly because the card provider times out. In two minutes the canary gets 40 requests, and two failures are rare. Over 25 such windows, though, the chance of seeing them at least once is about one in four. The old rule could throw away one good release in four.

A small chance, taken many times, becomes a large one. In a single window of 40 requests, two or more failures turn up about 1.1% of the time. The old rule took that chance every two minutes for 50 minutes. You can check it with a calculator.

| Step | Sum | Result |
| --- | --- | --- |
| One request succeeds | 1 − 0.004 | 0.996 |
| All 40 succeed | 0.996 multiplied by itself 40 times, written 0.996⁴⁰ | 85.2% |
| Exactly one of the 40 fails | 40 × 0.004 × 0.996³⁹ | 13.7% |
| Two or more fail in one window | 100% − 85.2% − 13.7% | 1.1% |
| It happens in at least one of 25 windows | 1 − 0.9887²⁵ | about 25% |

The 40 in the third row is there because any one of the 40 requests could be the one that fails. The last row uses 0.9887, the more exact chance that one window stays quiet.

#### 2. Compare two groups that live through the same minutes

Compare the groups instead of counting errors in one. Three details make the comparison fair.

- **Same size.** Then each failure is equally likely to land in either group when the versions are equally good.
- **Same minutes.** A slow card provider hurts both groups alike.
- **Same age.** Start fresh copies of the old version for the baseline. A copy that has run for a week has warm caches, and the canary does not.

#### 3. Ask what coin tosses would do

Suppose the two versions are equally good and receive the same number of requests. When failures are rare, each one is about equally likely to land in either group, like a coin toss. The **luck score** in this lesson is the chance that coin tosses alone would give the canary at least as many of the failures as it received. A score of 25% describes what equal versions would do. It is not a 25% chance that the release is healthy.

Work it out by hand for three failures. Each one lands in the canary (C) or the baseline (B), so there are 2 × 2 × 2 = 8 equally likely results.

| Failures in the canary | Results | How many of 8 | Luck score, this many or more |
| --- | --- | --- | --- |
| 3 | CCC | 1 | 1/8 = 12.5% |
| 2 | CCB, CBC, BCC | 3 | 4/8 = 50% |
| 1 | CBB, BCB, BBC | 3 | 7/8 = 87.5% |
| 0 | BBB | 1 | 8/8 = 100% |

A low score means that luck is a poor explanation. For the statistically minded, it is a one-sided p-value, the idea taught in [EVA-06](../EVA-06/README.md).

Coin tosses must be separate events. If one customer retries a failing booking five times, count one failure.

#### 4. Write four rules, checked in order

| Rule | Local setting for this customer |
| --- | --- |
| Hard stop | Any seat sold twice aborts at once |
| Abort | Luck score below 1% |
| Minimum sample | 1,000 requests in each group before any expansion |
| Hold | Canary failure rate above 1% without enough evidence to abort |

The **hard stop** covers harm that must never happen once. No statistics are needed. The **hold** covers doubt, and a named person settles it.

```mermaid
stateDiagram-v2
    [*] --> Collecting
    Collecting --> Aborted: Strong evidence of harm
    Collecting --> Held: Enough traffic but over limit
    Collecting --> Expanded: Enough traffic and under limit
    Held --> Aborted: Owner rejects
    Held --> Expanded: Owner accepts
    Expanded --> Collecting: Next traffic step
    Expanded --> Finished: All traffic moved
```

The diagram starts in Collecting. Strong evidence of harm leads to Aborted at any time. With enough traffic, a rate over the limit leads to Held and a rate under it leads to Expanded. From Held, the owner either rejects the release or accepts it. From Expanded, the release collects again at the next traffic step, or finishes when all traffic has moved.

Harm can end the release at any time. Moving forward requires enough requests, and a doubtful result waits for a named owner. Each step up starts the collection again.

#### 5. Know what the minimum sample can and cannot see

The **minimum sample** guards against a false "all clear". At the usual rate, 1,000 requests produce about four failures. A release that raised the rate to 2% would produce about twenty and expand only about 1 time in 100. A smaller regression can still get through. If failures doubled to 0.8%, this step would still expand about four times in five. Expanding means "no strong evidence of harm yet", so keep comparing at every larger step.

#### 6. Decide in advance when you will look

Looking repeatedly gives luck more chances. This plan has six scheduled looks, at 2, 10, 20, 30, 40 and 50 minutes. With a 1% threshold at each look, the chance of aborting an equally good release in one traffic step is at most about 6%. Checking more often needs a stricter threshold.

The 6% is a ceiling. You get it by adding 1% six times, as if every look brought entirely new luck. The third exercise measures what really happens.

## Worked example

Follow one bad release through all six looks. At each one, decide what you would do before you read the last column.

| Minute | Requests in each group | Canary failures | Baseline failures | Luck score | Decision |
| --- | --- | --- | --- | --- | --- |
| 2 | 40 | 2 | 0 | 25.0% | Keep collecting |
| 10 | 200 | 4 | 1 | 18.8% | Keep collecting |
| 20 | 400 | 7 | 2 | 9.0% | Keep collecting |
| 30 | 600 | 10 | 3 | 4.6% | Keep collecting |
| 40 | 800 | 13 | 4 | 2.5% | Keep collecting |
| 50 | 1,000 | 16 | 4 | 0.6% | Abort |

```mermaid
xychart-beta
    title "Luck score at each look, in percent"
    x-axis "Minute" ["2", "10", "20", "30", "40", "50"]
    y-axis "Luck score" 0 --> 30
    line "Luck score" [25.0, 18.8, 9.0, 4.6, 2.5, 0.6]
    line "1% limit" [1, 1, 1, 1, 1, 1]
```

The chart plots the luck score from the table. It falls from 25% at minute 2 to 0.6% at minute 50. The flat line is the 1% limit, and the score crosses it only at the last look. Evidence builds up. The canary failed about three to four times as often as the baseline from minute 10 onward, but early on there were too few failures to rule out luck.

Now the three decisions that matter, step by step.

1. **Minute 2.** Each group has 40 requests. The canary has two failures and the baseline has none. The chance that both failures land in the canary by coin toss is 1/2 × 1/2, or 25%. Keep collecting.
2. **Minute 50.** Each group has 1,000 requests. The canary has 16 failures and the baseline has 4. Coin tosses would give the canary 16 or more of 20 failures about 0.6% of the time. That is below 1%, so abort.
3. **A different afternoon.** The card provider slows down. At 1,000 requests the canary has 18 failures and the baseline has 17. The luck score is 50%, so nothing points at the release. Comparing with yesterday’s 0.4% would have blamed it. Hold anyway, because expanding during a slowdown adds risk.

After an abort, route the canary’s 5% to the old version, then make one test reservation through the old path. Check separately any reservations the new version already wrote.

```mermaid
sequenceDiagram
    participant J as Judge
    participant R as Router
    participant O as Old version
    participant I as Imani
    J->>R: Abort release 12
    R->>R: Set canary share to 0
    R-->>J: Share is now 0
    J->>O: Send one test reservation
    O-->>J: Reserved
    J->>I: Aborted at minute 50 and old path works
```

The diagram shows the judge, which is the program that applies the rules. It tells the router to abort release 12. The router sets the canary share to zero and confirms it. The judge then sends one test reservation to the old version, sees it succeed and tells Imani. An abort is finished when the last message arrives. A decision that nobody carried out is only an opinion.

The Python version uses one new tool. `comb(total, k)` counts the ways to choose `k` things from `total`. For three failures, `comb(3, 2)` is 3, the three results in the second row of the table in step 3 above. The function adds up the ways to reach the canary’s count or more, then divides by all possible results.

| Code | What it means |
| --- | --- |
| `2 ** total` | 2 to the power of `total`, which is how many results that many coin tosses can have |
| `sum(comb(total, k) for k in range(canary, total + 1))` | Work out `comb` for each `k` from the canary’s count up to the total, and add the answers |
| `sold_twice=0` | A default. If the caller leaves this value out, it is 0 |
| `if sold_twice or luck(...) < 0.01:` | True when either part is true. Any number except 0 counts as true |
| `for requests, canary, baseline in looks:` | Take each group of three values and give each value a name |
| `f"{score:.1%}"` | The number as a percentage with one decimal place |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-09`.

<!-- run-example -->
```python
from math import comb

def luck(canary, baseline):
    """Chance that fair coin tosses give the canary this many failures or more."""
    total = canary + baseline
    return sum(comb(total, k) for k in range(canary, total + 1)) / 2 ** total

def decide(requests, canary, baseline, sold_twice=0):
    # requests is the count in EACH group. The groups must be the same size.
    if sold_twice or luck(canary, baseline) < 0.01:
        return "abort"
    if requests < 1000:
        return "keep collecting"
    if canary / requests > 0.01:
        return "hold for owner"
    return "expand"

looks = [(40, 2, 0), (1000, 16, 4), (1000, 18, 17), (1000, 5, 4)]
for requests, canary, baseline in looks:
    score = luck(canary, baseline)
    print(requests, canary, baseline, f"{score:.1%}", decide(requests, canary, baseline))

# The old rule aborted on two failures in any window of 40 requests.
one_window = 1 - 0.996 ** 40 - 40 * 0.004 * 0.996 ** 39
print(f"old rule stops a healthy release {1 - (1 - one_window) ** 25:.0%} of the time")

assert decide(40, 0, 0) == "keep collecting"
assert decide(40, 7, 0) == "abort"
assert decide(12, 0, 0, sold_twice=1) == "abort"
```
```text
40 2 0 25.0% keep collecting
1000 16 4 0.6% abort
1000 18 17 50.0% hold for owner
1000 5 4 50.0% expand
old rule stops a healthy release 25% of the time
```

</details>

The order of the `if` lines is the policy. Harm is checked first, so a small sample never delays an abort. The sample is checked next, so a quiet hour never counts as success.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Comparing the canary with yesterday or with the whole service | A slow card provider gets the release blamed, or a busy evening hides a real fault | Run an equal, freshly started baseline group during the same minutes |
| Aborting on a fixed count of errors | Good releases are thrown away, and people stop trusting the automation | Abort when the difference is too large to be luck, plus a hard stop for harm that must never happen |
| Reading "no errors" as a pass | A canary with 12 requests is promoted on no evidence | Require a minimum sample. Below it the answer is "keep collecting" |
| Counting every retry as a new failure | One unlucky customer looks like five failures, and the score drops for the wrong reason | Count each booking once |
| Calling the abort done when the rule fires | The new version keeps serving, or its bad reservations stay in the database | Confirm the traffic share, test the old path and list what the canary wrote |

## Field case

### A quiet payroll service gives the canary nothing to measure

A payroll company wants the same automated canary. Its calculation service handles 240 pay runs a day. With 10% in each group, the canary sees 24 runs a day and needs about 42 days to reach 1,000. The release is due in three days. Worse, a wrong pay amount returns a normal success response, so an error count would stay at zero while people were underpaid.

The engineer, Tomasz, uses a **replay** instead. He sends 5,000 stored pay runs through both versions in an isolated copy inside the company’s network that cannot pay anyone. Then he compares the two amounts for every run.

| Result | Runs |
| --- | --- |
| Same amount | 4,988 |
| Different, matches the planned rounding fix | 11 |
| Different, overtime missing | 1 |

The odd run contains a shift that crossed midnight. It is the only such run in the replay.

**Make the release decision.** The sponsor points out that 1 in 5,000 is 0.02%, far below any failure limit. Do you release?

<details>
<summary>Count the cases that could fail</summary>

Block the release. A canary limit is for failures that come and go. This one repeats every time the same input is sent. Only one run had overtime across midnight, and it was wrong, so the relevant count is 1 of 1. Every night worker could be affected. Fix it, add more midnight shifts and replay again. Then release to one consenting employer whose payroll lead checks the amounts before any payment goes out.

</details>

## Practice

### 1. Basic · Decide on an early lead

After 200 requests in each group the canary has five failures and the baseline has none. What does the rule do?

<details>
<summary>Check your reasoning</summary>

Keep collecting. By coin toss, all five failures land in the canary 1 time in 32, about 3.1%. That is above the 1% threshold, and 200 is below the minimum sample. Seven failures against none would score 1 in 128, about 0.8%, and abort even this early.

</details>

### 2. Intermediate · Adjust the rule for a slower failure

Spend ten minutes on a scratch copy of the example.

1. Predict the decision at 1,000 requests for 12 failures against 3, then for 5 against 4. Add `print(decide(1000, 12, 3))` and check the first prediction.
2. The next release also changes the refund job. It runs once each night at 02:00. The canary starts at 10:00 and finishes its first step at 10:50. Write the change you would make to the plan.
3. Write a two-line abort note with who is told, what customers should notice and the check that proves the old version is serving.

<details>
<summary>Check your work</summary>

The first prints `hold for owner`. A luck score of about 1.8% is too high to abort, but a 1.2% failure rate is over the limit. Five against four expands.

A 50-minute canary cannot see a job that runs at 02:00. Release the job separately after checking it on a copy. Otherwise hold the first step until one refund run has finished and its totals match the ledger.

A sample note reads "Release aborted at 10:50, all traffic on the old version. Imani knows and customers should see normal booking. A test reservation went through and no seat appears twice today."

</details>

### 3. Advanced · Measure the rule before you trust it

Allow 45 to 60 minutes. Use only the Python standard library.

Imani asks two fair questions. "How often will this stop a good release? And could we look every minute, so we catch problems sooner?" She also wants a second signal: the share of seat maps that take over two seconds to load. That happens on 10% of loads on a normal day, so it is far more common than a failed reservation.

You can answer by inventing releases whose true quality you know and watching what the rule does. This is a **simulation**. It draws random numbers and counts results. It extends the idea of planning a test from [EVA-06](../EVA-06/README.md).

Write `calibrate.py`.

1. **One release.** For each look, draw new requests for both groups. A request fails when `rng.random()` is below the group’s failure rate. Return the number of requests per group at which the luck score first drops below the limit, or `None` if it never does.
2. **Many releases.** Run 2,000 of them with `Random(9)`. The 9 is a **seed**, a starting number that makes the same random draws come out every time, so you can compare your table with the one below. Report the share that aborted. When both rates are equal, that share is the false abort rate. When the canary is worse, it is the share of bad releases caught.
3. **The plans.** Compare one look at 1,000 requests, the six looks from the lesson and fifty looks, one every 20 requests. Use a 1% limit for each, then fifty looks with a 0.1% limit.
4. **The signals.** For reservations, use a normal rate of 0.4% and a bad rate of 2%. For slow seat maps, use 10% and 15%.
5. **The luck in your own test.** Run everything again with at least three other seeds. Use only conclusions that hold for all of them.

Before you run it, predict which signal suffers more from looking every minute. Then write Imani a recommendation in three sentences, with the false abort rate, the share caught and the price of the choice you rejected.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and took about 15 seconds. These pieces may be new.

| Code | What it means |
| --- | --- |
| `Random(9)` and `rng.random()` | A source of random numbers with seed 9, and one draw from it between 0 and 1 |
| `canary += rng.random() < canary_rate` | Add 1 when the comparison is true and 0 when it is false |
| `for _ in range(...)` | Repeat a number of times. The underscore says that the counter is not used |
| `@lru_cache(maxsize=None)` | Remember luck scores already worked out, so that each is calculated once |
| `list(range(20, 1001, 20))` | The numbers 20, 40, 60 and so on up to 1,000 |
| `sorted(s for s in stops if s)` | The stops in order, leaving out each `None` |
| `caught[len(caught) // 2]` | The middle item of the list. `//` divides and drops the remainder |

If your code draws its random numbers in another order, your table will differ from this one by a point or two. Compare it with the ranges below it.

```python
"""Measure a canary rule before trusting it. All rates are invented."""
from functools import lru_cache
from math import comb
from random import Random

LOOKS = {"one": [1000],
         "six": [40, 200, 400, 600, 800, 1000],
         "fifty": list(range(20, 1001, 20))}


@lru_cache(maxsize=None)
def luck(canary, baseline):
    total = canary + baseline
    return sum(comb(total, k) for k in range(canary, total + 1)) / 2 ** total


def aborted_at(rng, canary_rate, normal_rate, looks, limit):
    """Requests per group when the rule aborts, or None if it never does."""
    seen = canary = baseline = 0
    for target in looks:
        for _ in range(target - seen):
            canary += rng.random() < canary_rate
            baseline += rng.random() < normal_rate
        seen = target
        if luck(canary, baseline) < limit:
            return seen
    return None


def measure(canary_rate, normal_rate, looks, limit, trials=2000):
    rng = Random(9)                       # the same seed gives the same table
    stops = [aborted_at(rng, canary_rate, normal_rate, LOOKS[looks], limit)
             for _ in range(trials)]
    caught = sorted(s for s in stops if s)
    middle = caught[len(caught) // 2] if caught else "-"
    return len(caught) / trials, middle


print(f"{'signal':<12} {'looks':<6} {'limit':>5} {'false':>6} {'caught':>7} {'median stop':>11}")
for signal, normal, worse in [("reservations", 0.004, 0.02), ("slow maps", 0.10, 0.15)]:
    for looks, limit in [("one", 0.01), ("six", 0.01), ("fifty", 0.01), ("fifty", 0.001)]:
        false, _ = measure(normal, normal, looks, limit)
        caught, middle = measure(worse, normal, looks, limit)
        print(f"{signal:<12} {looks:<6} {limit:>5.1%} {false:>6.1%} {caught:>7.1%} {middle:>11}")
```

```text
signal       looks  limit  false  caught median stop
reservations one     1.0%   0.2%   82.6%        1000
reservations six     1.0%   0.2%   84.4%         600
reservations fifty   1.0%   0.6%   86.8%         520
reservations fifty   0.1%   0.0%   59.7%         680
slow maps    one     1.0%   0.3%   79.3%        1000
slow maps    six     1.0%   1.7%   84.1%         600
slow maps    fifty   1.0%   4.0%   87.4%         400
slow maps    fifty   0.1%   0.2%   61.1%         620
```

One seed is one lucky or unlucky run. These are the lowest and highest results from twelve seeds, 1 to 12.

| Signal | Looks and limit | Good releases stopped | Bad releases caught |
| --- | --- | --- | --- |
| Reservations | One, 1% | 0.1% to 0.4% | 81% to 84% |
| Reservations | Six, 1% | 0.2% to 0.7% | 84% to 86% |
| Reservations | Fifty, 1% | 0.4% to 1.0% | 86% to 88% |
| Reservations | Fifty, 0.1% | 0.0% to 0.1% | 59% to 63% |
| Slow maps | One, 1% | 0.3% to 0.8% | 78% to 81% |
| Slow maps | Six, 1% | 1.2% to 2.6% | 82% to 85% |
| Slow maps | Fifty, 1% | 3.0% to 4.5% | 86% to 88% |
| Slow maps | Fifty, 0.1% | 0.2% to 0.6% | 59% to 62% |

A correct result has these features.

- **Looking more often raises false aborts.** For seat maps they climb from 0.3% to 1.7% to 4.0% with the same 1% limit. That order held for every seed. The common signal suffers more.
- **The rare signal stays at 1% or below.** An equal pair of versions has only about eight reservation failures between them, and with so few the score seldom gets below 1% at all. The ceiling of 6% from the lesson was safe and very loose here.
- **A stricter limit is not free.** Fifty looks at 0.1% almost never stop a good seat-map release. They also catch only about 60% of the bad ones.
- **Early looks are what save customers.** With one look, every bad release runs to 1,000 requests. With six, half of the aborted ones stop by 600.

A sound recommendation reads: "Keep six looks and the 1% limit for both signals. In simulation it stops about 2 good releases in 100 on the seat-map signal, fewer on reservations, and catches about 84 in 100 of the bad ones we described. Looking every minute would stop bad seat-map releases sooner, but it would stop about 4 good ones in 100, and each of those delays a fix your staff are waiting for."

A note that promised "fewer than 2 in 100" would match the table for seed 9 and fail for several other seeds.

A reviewer would ask about the bad releases that were missed, about one in six. For reservations, nearly all of those end in a hold, because a 2% failure rate is over the 1% limit. Seat maps have no hold limit yet and need one of their own. A careful answer also says that the simulation assumes separate requests and a steady failure rate, and that real traffic promises neither.

</details>

## Quiz

1. A canary starts at 14:00, just as the card provider slows down for everyone. Which comparison best shows what the release changed?
   - A. The canary at 14:00 against the whole service at 14:00 yesterday
   - B. The canary against an equal old-version group from 14:00 onward
   - C. The canary against the service’s average failure rate last month

2. The rule needs 1,000 requests per group before expanding and aborts below a 1% luck score. After 40 requests each, the canary has two failures and the baseline none, a score of 25%. What should happen?
   - A. Abort, because the canary has failed more often than the baseline
   - B. Expand, because a score of 25% is far above the 1% abort limit
   - C. Keep collecting, because the evidence supports neither choice yet

3. The policy makes any double-sold seat a hard stop. One appears after 12 canary requests. What should the automation do?
   - A. Abort at once and repair the affected reservations separately
   - B. Wait for the minimum sample so that one event is not over-weighted
   - C. Hold at the current traffic share until the luck score falls below 1%

<details>
<summary>Answers and explanations</summary>

1. **B** — Both groups meet the same provider slowdown, so a difference between them points to the release.
2. **C** — With equal versions, both failures would land in the canary a quarter of the time. Forty requests are too few to call the release healthy.
3. **A** — A hard stop covers harm that should never happen once. Routing traffic back does not undo the sale.

</details>

## Interview

**Two minutes.** Your canary aborted three healthy releases and the team wants it off. What do you change? Traffic then drops to 50 requests a day. Score one point for each item.

- Compare with a same-size group in the same period.
- Separate the evidence to abort from the sample needed to expand.
- Mention that repeated looks raise false alarms.
- Switch to a replay or a named pilot when traffic is too low.

## Handoff

Give the operations lead the four rules, the owner who decides a hold and the test reservation that confirms an abort. The thresholds are local choices for this exercise. Review them after five releases.

State the limit as well. The rule sees only what it counts. A wrong seat price returns a normal success, so no failure count will ever catch it. Imani owns the hold decision. You own the record of each release: the counts at every look, the decision and what was repaired afterward.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Tools that do this for you.** The table was checked on 25 December 2026.

| Tool | How it decides | Worth knowing |
| --- | --- | --- |
| Argo Rollouts | Runs queries against your monitoring system during the release. A failed analysis aborts and returns canary traffic to zero | An inconclusive result pauses the release for a person, like the hold in this lesson. Part of Argo, a graduated project of the Cloud Native Computing Foundation |
| Flagger | Raises the traffic share in steps and checks success rate and duration each time. After a set number of failed checks it rolls back | Works with several service meshes and traffic controllers for Kubernetes. Part of the Flux family, also a graduated project |
| Spinnaker with Kayenta | Compares many metrics between canary and baseline with a statistical test, then gives one score from 0 to 100 | Its guide advises a baseline deployed at the same time as the canary, and marks chosen metrics as critical so that one failure fails the canary |

A tool gives you the machinery. The thresholds, the sample and the hard stops are still yours to choose.

**What teams measure besides errors.** Watch how long requests take and how full the machines are. Add one number that belongs to the business, such as completed bookings a minute. A release that quietly hides the "Pay" button produces no errors at all.

**The canary spends real budget.** Everyone in the canary group is a customer. If the canary has 5% of the traffic and every request in it fails, the whole service fails 5% of its requests until the abort. Compare that with the error budget from [OPS-06](../OPS-06/README.md) before you choose the share and the length of a step.

**Where this lesson’s version breaks.**

- Both groups often share one database. A bad canary can slow the database and hurt the baseline too, so the comparison sees no difference. Keep the ordinary alerts from OPS-06 running as a second line of defense.
- A customer who moves between versions in one visit mixes the evidence. Keep each customer in one group.
- Five watched signals give luck five chances. Pick the few that would change your decision.
- Problems that need hours, such as a slow memory leak or a nightly job, outlast a 50-minute step.
- When the traffic will never be enough, stop pretending it is. Use a replay, a named pilot customer or both, as Tomasz did.

### A real case

On 11 April 2016 virtual machines on Google Compute Engine lost their inbound internet traffic in every region. The full loss lasted 18 minutes. Google published [a detailed report](https://status.cloud.google.com/incident/compute/16007) two days later, and a canary is at the center of it.

Engineers removed a block of unused internet addresses from the network configuration. That was a routine change. A timing gap between two files led the management software to see an inconsistency. It should have kept the last good configuration. A bug made it remove all of the Compute Engine addresses from the new one instead.

A canary step existed for this situation. It sent the new configuration to a single site and checked the result. According to the report, the canary correctly found that the configuration was unsafe. Then a second bug kept that conclusion from reaching the program that pushed changes. The push program took the configuration as valid and rolled it out in stages, a fraction of the sites at a time.

Each site that received it stopped announcing the addresses, and the network sent traffic to the sites that were left. That design hid most of the damage until the end. The last site received the change at 19:07 Pacific time, and by 19:09 more than 95% of inbound traffic was lost. The engineers put back their most recent configuration changes before they knew the cause. The report calls that the correct action.

Take three things from it. A verdict is worth nothing until it reaches the program that acts on it, so silence from the judge must mean "do not continue". Steps that widen automatically need a check at each step, and a system that hides partial failure can hide a bad release. And when you do not know the cause, going back to the last good state comes first.

### Project task

Build a judge and a pusher as two separate programs, and make the pusher safe when the judge is silent. Allow 60 to 90 minutes. Use only the Python standard library and stay with Candlemere’s rules. If you are doing the [topic project](../../topics/OPS.md#topic-project), reuse the result for its Advanced stage. It also prepares you for [CAP-04](../CAP-04/README.md), where a failed upgrade has to stop itself.

Store each window of traffic as a file with one JSON object on a line, such as `{"group": "canary", "booking": "c17", "ok": true, "seat": "c-17"}`. Write a small generator for the files below. Give every booking its own seat unless the table says otherwise.

| File | Requests in each group | Canary failures | Baseline failures |
| --- | --- | --- | --- |
| `healthy` | 1,000 | 5 | 4 |
| `regression` | 1,000 | 16 | 4 |
| `unlucky` | 40 | 2 | 0 |
| `quiet` | 24 | 0 | 0 |

1. **Build the judge.** Write `judge.py`. It takes a file and a release name, applies the four rules and writes `verdict.json` with the release, the decision, the reason and the time. For now, count every line as one request. Its exit code is 0 for expand, 2 for abort and 3 for anything else.
   *Acceptance check:* `healthy` expands, `regression` aborts with a luck score of 0.6%, and `unlucky` and `quiet` both print `keep collecting` and exit with code 3.
2. **Feed it awkward evidence.** Add three files. In `retries`, each group has 200 bookings. One canary booking fails and appears seven more times as a failed retry, and no baseline booking fails. In `nobase`, the canary has 1,000 successful requests and the baseline has none. In `twice`, each group has 12 bookings and all succeed, but the twelfth canary booking has the same seat as the first. Change the judge so that it counts bookings and not lines. A booking has failed if any of its tries failed. After the hard stop, check that both groups hold the same number of bookings. If they do not, the decision is `no verdict`.
   *Acceptance check:* `retries` counts one failure in 200 bookings, a score of 50%, and keeps collecting. Now try it the other way: keep the 200 bookings, but count all eight failed tries. The score is 1/2⁸, about 0.4%, and the judge wrongly aborts. Then put the correct count back. `nobase` reports that there is no verdict and exits with code 3. `twice` aborts with 12 bookings in each group.
3. **Harden the handover.** Write `push.py`, which holds the canary share in `weights.json` and moves it through 0, 5, 25 and 100. It moves forward only if `verdict.json` exists, can be read, names this release, is less than 60 seconds old and says expand. It uses each verdict once. An abort for this release sets the share to 0 whatever its age, because stopping is the safe direction. After every change it reads the file back to confirm the share.
   *Acceptance check:* starting at 5, a fresh expand verdict moves the share to 25. Running the pusher again without a new verdict is refused with a nonzero exit code, and the share stays at 25. The same happens with a verdict for another release, one that is two minutes old and one cut off halfway through the file. A fresh abort sets the share to 0. You can say which of these checks would have stopped the change in the real case. (There the verdict never arrived, so the rule that a verdict must exist and say expand is the one that counts. Delete `verdict.json` and confirm that the pusher refuses.)

### Keep learning

- [Canarying Releases](https://sre.google/workbook/canarying-releases/), chapter 16 of Google’s Site Reliability Workbook, free online. Read "Choosing a Canary Population and Duration" and "Before/After Evaluation Is Risky". Suits an Intermediate reader.
- [How Not To Run an A/B Test](https://www.evanmiller.org/how-not-to-run-an-ab-test.html) by Evan Miller. A short essay on why repeated looks mislead, with a table of how much. Suits an Intermediate reader.
- [Automated Canary Analysis at Netflix with Kayenta](https://netflixtechblog.com/automated-canary-analysis-at-netflix-with-kayenta-3260bc7acc69) on the Netflix technology blog. How one company went from people reading graphs to an automatic score. Suits an Intermediate reader.
- [Argo Rollouts analysis](https://argo-rollouts.readthedocs.io/en/stable/features/analysis/) in the project’s documentation. Read the examples of failed and inconclusive runs, and compare them with your four rules. Suits an Advanced reader.
- [How the Kayenta judge works](https://spinnaker.io/docs/guides/user/canary/judge/) in the Spinnaker documentation. The steps from raw metrics to a score, including what it does when data is missing. Suits an Advanced reader.

## Sources

- [Google SRE Workbook on canarying releases](https://sre.google/workbook/canarying-releases/) defines the canary and its control, explains why before-and-after comparison is risky and says a canary should last at least as long as one unit of work. It also describes how a canary and its control can affect each other.
- [Spinnaker canary best practices](https://spinnaker.io/docs/guides/user/canary/best-practices/) recommends comparing with an equivalent baseline deployed at the same time, not with production.
- [Argo Rollouts analysis](https://github.com/argoproj/argo-rollouts/blob/master/docs/features/analysis.md) shows failed analysis returning canary traffic to zero, and an inconclusive result alongside success and failure. The luck score and thresholds above are this lesson’s own.
- [Flagger’s description of how it works](https://docs.flagger.app/usage/how-it-works) and its [introduction](https://docs.flagger.app/) support its row in the tool table. The [Argo page](https://www.cncf.io/projects/argo/) of the Cloud Native Computing Foundation gives that project’s status.
- [Google Compute Engine Incident 16007](https://status.cloud.google.com/incident/compute/16007) is the public report used in the real case.

---

[← Kubernetes rollout and scaling](../OPS-08/README.md) · [Deployment and operations](../../topics/OPS.md) · [Cloud cost and unit economics →](../OPS-10/README.md)
