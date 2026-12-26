# EVA-05 · Online experiments and drift

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 5 of 7

**50 minutes** · Advanced · Builds on [EVA-02](../EVA-02/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Design a gradual rollout and distinguish a change in customer traffic from a safety failure.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Earlier lessons scored a system on saved cases. This one lets a few real customers use it while you watch. Every company, person and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). The examples need Python 3.10 or later and run offline.

**You should be able to**

- Explain why the same system makes more errors when hard cases become more common, and how weighting corrects for it. The [field case in EVA-02](../EVA-02/README.md#field-case) teaches this.
- Say why an operator can be paged while the monthly target is still being met. [OPS-06](../OPS-06/README.md#worked-example) teaches this.
- Turn a count into a percentage and take an average. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) and [How to Find the Mean](https://www.mathsisfun.com/mean.html) at Math is Fun are enough.
- Read a short Python function with `if` and `return`. [ENG-02](../ENG-02/README.md#how-it-works) explains both. This lesson explains any other Python before it uses it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Input drift.** The mix of cases arriving now differs from the mix you measured before. New in this lesson.
- **Percentage point.** The plain distance between two percentages. From 10% to 15% is five percentage points. New in this lesson.
- **Randomized assignment.** Using chance to decide which customers get the new service, so that nobody’s judgment shapes the groups. New in this lesson.
- **Exposure.** The moment a customer actually receives a response from the new service. New in this lesson.
- **Holdout.** The group that keeps the existing service during the trial, so that you have something to compare with. Many teams call it the control group. Taught in [FLD-02](../FLD-02/README.md).
- **Shadow testing.** Running a new system beside the old one and saving its answers, while customers see only the old one. Taught in [EVA-01](../EVA-01/README.md).
- **Stop rule.** A condition, agreed before the trial starts, that ends it early. Taught in [DSC-01](../DSC-01/README.md).
- **Rollback (release).** Returning a service to a behavior that is known to work. Taught in [OPS-04](../OPS-04/README.md).

**Ready check**

<details>
<summary>1. In EVA-02 a system failed on 4% of routine requests and 20% of medicine requests. Medicine requests rose from 20 to 100 per 1,000. Total errors rose from about 43 to 56. Did the system get worse?</summary>

No. Both rates stayed the same. More of the requests were of the kind it handles badly. If that felt unfamiliar, reread the [field case in EVA-02](../EVA-02/README.md#field-case).

</details>

<details>
<summary>2. In OPS-06 one unit of the monthly allowance was left, and three checks in a row had just failed. Should the operator be paged?</summary>

Yes. The page is about harm happening now. The monthly allowance is about the whole month. A trial needs the same two views, so reread the [worked example in OPS-06](../OPS-06/README.md#worked-example) if you hesitated.

</details>

**Pick your path.** New to live trials: read in order. Have run an A/B test: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Input drift** means that the mix of cases has changed. An observed score can change as a consequence even if the service behaves exactly as before on each kind of case. A comparison group exposed to the same conditions helps separate these effects.

A school help desk gets twice as many password resets during enrollment. Its average response time falls because those requests are quick. Before crediting a new assistant, compare similar requests from schools that used it and schools that kept their usual process.

Put small numbers on the help desk. A password reset takes 2 minutes. Any other request takes 10 minutes. Nobody works faster in either week.

| Week | Password resets | Other requests | Total minutes | Average |
| --- | --- | --- | --- | --- |
| Ordinary | 20 | 80 | 20 × 2 + 80 × 10 = 840 | 8.4 |
| Enrollment | 40 | 60 | 40 × 2 + 60 × 10 = 680 | 6.8 |

The average fell by 1.6 minutes and nothing improved. If a new assistant had gone live that Monday, it would have received the credit.

When a live number moves, there are three possible reasons.

| Reason | Example | What separates it from the others |
| --- | --- | --- |
| The mix of cases changed | More password resets | Look at each kind of case on its own |
| Something else changed at the same time | A holiday, an outage, a price change | A group that kept the old service through the same days |
| The new service changed the result | Faster or safer answers | What remains different between the two groups |

A customer cares because each reason calls for a different action. Crediting the assistant for a holiday buys the wrong product. Blaming it for a holiday throws away the right one.

## Scenario

A retailer wants to test a returns assistant during a sale. During ordinary weeks 10% of messages require a damaged-goods inspection. This week the mix looks different. Plan a trial that can stop safely.

The retailer is Skelby Outdoor, which sells tents and stoves. Oona runs operations. Wendell leads the on-call support team. Some damaged goods, such as a leaking gas stove, must be inspected before a refund. If the assistant skips that step, a dangerous item can go back on the shelf.

Oona says: "The sale is our busiest week, so it is the best time to prove this works. It is also the worst week for something to go wrong. I want to know when we stop, and who stops it."

She has the inspection count for each day of this week, out of 100 messages a day.

| Day | Monday | Tuesday | Wednesday | Thursday | Friday |
| --- | --- | --- | --- | --- | --- |
| Messages needing inspection | 10 | 11 | 10 | 16 | 25 |

```mermaid
xychart-beta
    title "Inspection cases per 100 messages"
    x-axis [Mon, Tue, Wed, Thu, Fri]
    y-axis "Cases" 0 --> 30
    line [10, 11, 10, 16, 25]
```

The line stays near the usual 10 until Wednesday, then climbs to 25 on Friday, when the sale opened. The chart shows that the mix moved. It says nothing yet about whether an assistant is safe.

Success is a plan that names who sees the assistant and when, what makes the trial stop or pause, who acts, and what will count as evidence that the assistant helped.

### How it works

#### Step 1. Start where nobody can be hurt

A **shadow** run predicts alongside the current service without changing customer outcomes. The assistant reads real messages and its answers are saved. It cannot send a reply or change a record. Read the misses and check the case mix here first, because a mistake costs nothing yet.

After that, widen in stages. Each stage answers a different question.

| Stage | Accounts using the assistant | Question it answers |
| --- | --- | --- |
| Shadow | 0 of 100 | Does it miss inspections on real messages? |
| First trial | 10 of 100 | Does anything unsafe or broken happen with real customers? |
| Wider trial | 50 of 100 | Does it help, compared with the other 50? |
| Full use | Nearly all | Does it still work next month? |

```mermaid
flowchart TD
    A[Shadow with writes disabled] --> B[Review misses and case mix]
    B --> C[Ten percent trial]
    B --> F[Hold on distribution change]
    C --> D[Expand to half]
    C --> E[Roll back on safety breach]
    C --> F
```

The diagram starts with the shadow run and a review of misses and case mix. A clean review leads to the ten percent trial. A change in the mix leads to a hold. From the trial there are three ways out: expand to half, hold, or roll back if safety is breached.

#### Step 2. Let chance choose the groups, one account at a time

A **randomized trial** exposes selected customers to the candidate and compares them with a group that keeps using the existing service over the same period. The candidate is the new service. The second group is the **holdout**.

Chance matters because every other way of choosing brings a hidden difference. If Wendell picks friendly customers, the assistant will look good. If customers volunteer, the keen ones go first. With **randomized assignment**, friendly, keen and difficult customers land in both groups at about the same rate. Whatever the sale does to customers, it does to both groups.

Assign whole accounts so one customer sees a consistent experience across repeat visits. Then count accounts when you ask how much evidence you have. A thousand messages from four accounts are four assignments.

#### Step 3. Record assignment and exposure separately

Track **assignment** separately from **exposure**. An account assigned to the candidate might never visit during the trial. Record its assignment anyway, and separately log when it actually receives a candidate response. Comparing only frequent visitors can distort the result if the new service changes how often people return.

```mermaid
sequenceDiagram
    participant A as Account
    participant R as Router
    participant L as Trial log
    participant C as Candidate
    R->>L: Assigned to candidate before any visit
    A->>R: First message
    R->>C: Pass message on
    C-->>A: Reply
    C->>L: Exposed at 09.14
```

The router writes the assignment to the log before the account has sent anything. When the first message arrives, the router passes it to the candidate, which replies. Only then does the log record an exposure. An account that never writes has an assignment and no exposure.

Here is how the distortion happens. Suppose 100 accounts are assigned to each group and each has one item to return. Some customers dislike the assistant’s first screen and phone instead.

| | Assigned | Used the service | Resolved after using it | Did not use it | Resolved another way |
| --- | --- | --- | --- | --- | --- |
| Candidate | 100 | 50 | 40 | 50 | 10 |
| Current service | 100 | 80 | 52 | 20 | 4 |

Look only at people who used each service. The candidate resolves 40 of 50, or 80%. The current service resolves 52 of 80, or 65%. The candidate seems far better.

Now look at everyone assigned. The candidate group resolves 40 + 10 = 50 of 100. The current group resolves 52 + 4 = 56 of 100. The candidate is worse. It drove away the customers with difficult returns and kept the easy ones.

Chance made the two groups of 100 alike. The 50 and the 80 selected themselves. So judge the benefit on everyone assigned, and use exposure to investigate why. FLD-02 taught the same rule for an [offered group](../FLD-02/README.md#key-idea).

#### Step 4. Measure drift in percentage points

A **percentage point** is the distance between two percentages. A change from 10% to 15% is five percentage points. Relative to 10%, it is a 50% increase. Both sentences are true, so a policy must say which one it means.

Draft a local policy. Any missed mandatory inspection triggers rollback during exposure. A shift of ten percentage points or more in inspection share pauses expansion. Measure the absolute difference, so a drop and a rise of the same size count equally. The on-call support lead owns the switch. These invented thresholds require customer agreement.

The policy compares the five-point shift against the ten-point threshold, so that shift alone would allow review for expansion.

Why pause at all, when both groups live through the same sale? The comparison between groups stays fair. The plan around it may not. Oona agreed to a trial with about 10 inspections in 100 messages. At 25 in 100, the assistant meets the dangerous kind of case more than twice as often, and the inspection team may not cope. A pause lets a person confirm that the plan still fits.

#### Step 5. Check safety before counting

The rules need an order. The policy checks for a safety miss first, even when too few messages have arrived to judge the traffic mix.

```mermaid
flowchart TD
    A[New window of messages] --> B{Any missed inspection?}
    B -->|Yes| R[Roll back now]
    B -->|No| C{At least 100 messages?}
    C -->|No| W[Wait]
    C -->|Yes| D{Shift of ten points or more?}
    D -->|Yes| H[Hold and investigate]
    D -->|No| X[Review for expansion]
```

A window of messages meets three questions in order. Any missed inspection leads straight to rollback. With no miss, fewer than 100 messages means wait. With enough messages, a shift of ten points or more means hold. Otherwise a person reviews the case for expansion.

Why 100 messages? Small windows wobble. Suppose the true share is still 10% and the messages are unrelated. In a window of 20 messages, four or more inspections, which is a share of at least 20%, turn up by luck about 13% of the time. In a window of 100, a share of at least 20% turns up about 0.2% of the time. The larger window seldom raises a false alarm.

The safety rule needs no such minimum. One skipped inspection is a real event with a real stove in it. You do not need a rate to act on it.

Notice the last box. The program never expands by itself. It offers the window to a person.

## Worked example

1. **Assign.** Randomly assign ten of 100 accounts to an initial trial using a reproducible shuffle. Keep that group when expanding to fifty. The first ten accounts in the shuffled list are the trial, and the first fifty are the expansion, so the ten are always inside the fifty. Nobody is switched back and forth. Save the actual assignments in production, because a later version of the program could shuffle differently.

2. **Set the arithmetic.** Compare synthetic windows with a baseline of ten inspection cases per hundred. The rule is: hold when the share differs from 10% by ten points or more. For 25 inspections in 100 messages, the share is 25% and the distance is 15 points. The code multiplies both sides of the percentage-point comparison by the total message count to keep the calculation in whole numbers. It compares |100 × 25 − 10 × 100| = 1,500 with 10 × 100 = 1,000.

3. **Predict.** Before reading the table, decide each outcome yourself. The third window has the same mix as the second and one missed inspection.

| Window | Inspections | Messages | Missed | Share | Shift | First rule that applies | Outcome |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 10 | 100 | 0 | 10% | 0 points | None | Review for expansion |
| 2 | 25 | 100 | 0 | 25% | 15 points | Mix | Hold |
| 3 | 25 | 100 | 1 | 25% | 15 points | Safety | Roll back |
| 4 | 3 | 20 | 0 | 15% | Not judged | Too few messages | Wait |

4. **Read window 2.** This is Friday’s traffic. The assistant missed nothing. The team pauses because the sale changed the work, and nobody should blame the assistant for that. Wendell checks that the inspection team can cope and that the assistant was tested on enough damaged goods. Then Oona decides whether the plan still holds.

5. **Read window 3.** The mix is identical and one inspection was missed. The safety rule takes priority and the team rolls back. Whether the sale made the miss more likely is a question for tomorrow. The stove is a question for now. Wendell also has to find that return and stop it reaching the shelf, because a rollback repairs nothing that already happened.

6. **Do not read too much into window 1.** Zero misses in ten inspections is weak evidence. A service that misses one inspection in ten would still get through ten in a row about 35% of the time, since 0.9 multiplied by itself ten times is 0.35. Require at least one complete observation window and a safety review before changing exposure. [EVA-06](../EVA-06/README.md) shows how to work out what a clean run can prove.

The program shuffles the accounts, applies the three rules in order and prints the first three windows. The assertions test the edges: no messages, too few messages, a shift of exactly ten points and a miss inside a normal mix.

These are the pieces of Python that may be new to you.

| Code | What it does |
| --- | --- |
| `list(range(100))` | Makes a list of the numbers 0 to 99. Each number stands for one account |
| `Random(17).shuffle(accounts)` | Puts the list in a random order. The 17 is a **seed**, a starting number. The same seed gives the same order, so you can repeat the draw |
| `accounts[:10]` | The first ten items of the list |
| `set(...)` | A collection that holds each item once and has no order |
| `trial < expanded` | For two sets, true when everything in `trial` is also in `expanded` and `expanded` holds more |
| `abs(x)` | The size of `x` without its sign, so a drop of ten points counts like a rise of ten |
| `gate(*row)` | Hands the three values in `row` to `gate` as `inspections`, `total` and `misses` |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py EVA-05`.

<!-- run-example -->
```python
from random import Random

accounts = list(range(100))
Random(17).shuffle(accounts)
trial = set(accounts[:10])
expanded = set(accounts[:50])
assert trial < expanded and len(trial) == 10

def gate(inspections, total, misses):
    if misses:
        return "rollback"
    if total < 100:
        return "wait"
    if abs(100 * inspections - 10 * total) >= 10 * total:
        return "hold"
    return "review for expansion"

for row in [(10, 100, 0), (25, 100, 0), (25, 100, 1)]:
    print(gate(*row))
assert gate(0, 0, 0) == "wait"
assert gate(3, 20, 0) == "wait"
assert gate(20, 100, 0) == "hold"
assert gate(10, 100, 1) == "rollback"
```
```text
review for expansion
hold
rollback
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Comparing this week with last week | The sale, the weather and the assistant are mixed into one number | Compare two groups over the same days |
| Analyzing only customers who used the new service | Customers it drove away vanish from the result | Compare everyone assigned. Use exposure to explain the difference |
| Assigning each message at random | One customer meets two services, and messages are counted as if they were separate customers | Assign whole accounts and count accounts |
| Waiting for a full window after a safety miss | More customers are exposed while the counter fills | Check safety first, with no minimum |
| Treating a mix shift as proof that the assistant failed | A useful trial is cancelled because of a sale | Hold, look at each kind of case, then decide |

## Field case

### One busy account reverses the trial result

A retailer assigns entire accounts to a returns trial so the same customer sees a consistent experience. The first report celebrates a higher self-service resolution rate. Operations asks whether a typical account benefited. Those questions use different units.

Inspect a fictional pilot with four accounts. Each cell counts requests resolved without staff out of requests received.

| Group | Busy account | Small account |
| --- | --- | --- |
| Candidate | 90/100 | 1/10 |
| Current service | 80/100 | 6/10 |

Pool requests and the candidate leads with 91/110, about 83%, against 86/110, about 78%. Give each account equal weight instead. The candidate averages (90% + 10%)/2 = 50%. The current service averages (80% + 60%)/2 = 70%.

The request view helps forecast staff workload. The account view shows how strongly one busy customer influences that forecast. The 220 requests came from only four assigned accounts. Treating them as 220 independent assignments would overstate the evidence.

Keep the original success measure, report both views, and recruit more accounts in each volume band before expanding. Continue to enforce the inspection stop rule independently.

**A new customer mix.** Forecast 50 requests from each volume band per group. If the observed rates hold, which service resolves more?

<details>
<summary>Reweight by the proposed traffic</summary>

The candidate resolves 45 + 5 = 50 per 100. The current service resolves 40 + 30 = 70. This scenario shows sensitivity to the mix. It cannot establish the effect for a new customer without more observations.

</details>

## Practice

### 1. Basic · Keep one account in one group

Why keep all visits from an account in the same experiment group?

<details>
<summary>Check your reasoning</summary>

A customer switching paths mid-case could carry earlier advice into a later visit. Consistent assignments keep the experience predictable and reduce interference between the two groups.

</details>

### 2. Intermediate · Check both sides of a rollout threshold

Allow five minutes.

1. For 200 messages, calculate the inspection shares for 39 and 40 cases. Subtract the usual 10% from each and express the difference in percentage points.
2. In a copy, print `gate(39, 200, 0)` and `gate(40, 200, 0)`. Repeat the first call with one missed inspection. Explain which condition takes priority.
3. Choose one benefit measure to compare across accounts. Write the action and owner for each of the three outcomes.

<details>
<summary>Check your work</summary>

39/200 is 19.5%, a 9.5-point shift. Review expansion. At 40/200 the shift reaches ten points, so hold. Compare completed returns per eligible account with uncertainty intervals, which [EVA-06](../EVA-06/README.md) teaches. A shifted mix alone cannot establish that the model caused harm.
With a missed inspection, roll back even when the case mix is within limits. The support lead restores the existing service. Analysts investigate a hold or bring a safe window to review.

</details>

### 3. Advanced · Report a trial that a dashboard got wrong

Allow 45 to 60 minutes. Use only the Python standard library.

Twelve accounts took part in a two-week trial, six in each group. A dashboard says "Assistant resolves 73%, current service 64%" and, on another page, "Resolution fell from 73% to 60% in the sale". Oona wants to know what is true. The production constraint is that customers can always phone, so some assigned accounts never saw the assistant.

Copy this data.

```python
# account, group assigned, returns, resolved without staff, candidate replies shown, missed inspections
ROWS = [
    ("A01", "candidate", 120, 102, 115, 0), ("A02", "candidate", 10, 6, 9, 0),
    ("A03", "candidate", 12, 3, 0, 0),      ("A04", "candidate", 8, 6, 8, 0),
    ("A05", "candidate", 10, 2, 0, 0),      ("A06", "candidate", 20, 13, 18, 0),
    ("B01", "current", 90, 63, 0, 0),       ("B02", "current", 10, 5, 0, 0),
    ("B03", "current", 20, 12, 0, 0),       ("B04", "current", 8, 4, 0, 0),
    ("B05", "current", 12, 6, 0, 0),        ("B06", "current", 25, 15, 0, 0),
]
# Everyone's returns in two weeks. Kind of case: (cases, resolved without staff)
ORDINARY = {"simple": (900, 720), "inspection": (100, 10)}
SALE = {"simple": (750, 570), "inspection": (250, 25)}
```

Build these parts.

1. **Three views.** Print the pooled rate for each group, the average of the account rates for each group, and the same average for candidate accounts that were shown at least one reply. Say which one answers "did a typical assigned account benefit?"
2. **A luck check on accounts.** If the assistant made no difference, the group labels are arbitrary. Any six of the twelve accounts could have been called "candidate". `itertools.combinations` lists all 924 ways. Count how many give a gap between group averages at least as large as the real one, in either direction. The share of labelings that do is your luck score.
3. **Split the drop.** Work out the overall resolution rate in each week. Then apply the sale week’s rates to the ordinary week’s mix, as EVA-02 did with [weighting](../EVA-02/README.md#field-case). Report how many points of the drop come from the mix and how many from the rates.

Hand in the program, its output and three sentences for Oona: whether to expand, what the drop means and what you would collect next.

Some Python that helps here:

| Code | What it does |
| --- | --- |
| `r[3]` | The fourth value in a row, because Python counts from 0. In `ROWS` that is the number resolved without staff |
| `sum(r[3] for r in ROWS)` | Takes that value from every row and adds them up |
| `[r for r in ROWS if r[1] == "candidate"]` | A new list with only the candidate rows |
| `combinations(range(12), 6)` | Every way to pick six of the positions 0 to 11, one after another |
| `ORDINARY.items()` | Each kind of case with its pair of numbers. `.values()` gives the pairs alone |
| `f"{rate:.1%}"` | Text that shows 0.733 as `73.3%` |

Compare gaps with a tiny allowance, such as `>= abs(seen) - 1e-9`. Computers round decimals, and without it an exact tie can be missed.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data, and move the import to the top of the file.

```python
from itertools import combinations


def pooled(rows):
    return sum(r[3] for r in rows) / sum(r[2] for r in rows)


def account_average(rows):
    return sum(r[3] / r[2] for r in rows) / len(rows)


def relabel(rows):
    """Count the ways to deal out the group labels that give a gap at least this large."""
    rates = [r[3] / r[2] for r in rows]
    size = sum(r[1] == "candidate" for r in rows)
    everyone = sum(rates)

    def gap(chosen):
        inside = sum(rates[i] for i in chosen)
        return inside / size - (everyone - inside) / (len(rows) - size)

    seen = gap([i for i, r in enumerate(rows) if r[1] == "candidate"])
    gaps = [gap(c) for c in combinations(range(len(rows)), size)]
    extreme = sum(abs(g) >= abs(seen) - 1e-9 for g in gaps)
    return seen, extreme, len(gaps)


def overall(week):
    return sum(done for _, done in week.values()) / sum(n for n, _ in week.values())


def with_mix_of(week, mix):
    """This week's rates, combined with another week's mix of cases."""
    total = sum(n for n, _ in mix.values())
    return sum(week[k][1] / week[k][0] * mix[k][0] / total for k in week)


new = [r for r in ROWS if r[1] == "candidate"]
old = [r for r in ROWS if r[1] == "current"]
shown = [r for r in new if r[4] > 0]
assert not {r[0] for r in new} & {r[0] for r in old}, "an account is in both groups"
print("accounts", len(new), "and", len(old), "| missed inspections", sum(r[5] for r in new))
print(f"pooled requests      candidate {pooled(new):.1%}  current {pooled(old):.1%}")
print(f"account average      candidate {account_average(new):.1%}  current {account_average(old):.1%}")
print(f"only accounts shown  candidate {account_average(shown):.1%}  ({len(shown)} of {len(new)} accounts)")
gap, extreme, ways = relabel(ROWS)
print(f"gap {100 * gap:+.1f} points; {extreme} of {ways} relabelings are as large ({extreme / ways:.0%})")

before, now, steady = overall(ORDINARY), overall(SALE), with_mix_of(SALE, ORDINARY)
print(f"ordinary {before:.1%}, sale {now:.1%}, sale rates on the ordinary mix {steady:.1%}")
print(f"mix {100 * (now - steady):+.1f} points, rates {100 * (steady - before):+.1f} points")
```

```text
accounts 6 and 6 | missed inspections 0
pooled requests      candidate 73.3%  current 63.6%
account average      candidate 55.0%  current 56.7%
only accounts shown  candidate 71.2%  (4 of 6 accounts)
gap -1.7 points; 874 of 924 relabelings are as large (95%)
ordinary 73.0%, sale 59.5%, sale rates on the ordinary mix 69.4%
mix -9.9 points, rates -3.6 points
```

A correct result has these features.

- **Three views, three stories.** The pooled rate is 132 of 180 against 105 of 165, and account A01 supplies 102 of the 132. The account averages are 55.0% and 56.7%. The third view drops A03 and A05, who phoned instead, and jumps to 71.2%. The account average over everyone assigned answers the question about a typical assigned account.
- **The luck check.** The gap is 1.7 points against the candidate, and 874 of the 924 possible labelings give a gap at least that large. This is about the most ordinary result chance could produce. Twelve accounts cannot show a benefit or rule one out.
- **The drop.** Overall resolution fell from 73.0% to 59.5%, which is 13.5 points. With the ordinary mix, the sale week’s rates would give 0.9 × 76% + 0.1 × 10% = 69.4%. So 9.9 points come from the mix and 3.6 from a lower rate on simple cases, 76% against 80%.
- **What the split does not show.** The 3.6 points compare two different weeks. They could come from the assistant, the sale or new staff. Only the two groups within the same week can separate those.

A fair note to Oona reads: "Do not expand yet. Six accounts a side cannot tell us whether the assistant helps, and the dashboard’s lead comes from one large customer. Most of the drop during the sale came from more damaged goods, so expect it again next sale. We should add accounts in each size band and find out why two of six candidate accounts phoned." No inspection was missed, which is good news about six candidate accounts and no guarantee for the next hundred.

A reviewer would look for one more thing: part 2 shuffles accounts, because the account is the unit that was assigned. Shuffling labels on the 345 returns would claim far more evidence than the trial collected.

</details>

## Quiz

1. Two accounts resolve 9/10 and 1/2 requests without staff. Giving each account equal weight, what is the average resolution rate?
   - A. About 83%
   - B. About 17%
   - C. 70%

2. The team pauses expansion at a shift of ten percentage points. In 100 messages, the inspection share rises from 10% to 20% with no misses. What follows?
   - A. Doubling the share requires an immediate safety rollback.
   - B. A one-point shift permits expansion.
   - C. A ten-point shift triggers a hold.

3. A mandatory inspection is missed after only 20 messages in a live trial. What should the operator do?
   - A. Roll back immediately.
   - B. Expand the trial to reduce uncertainty.
   - C. Wait for all 100 messages.

<details>
<summary>Answers and explanations</summary>

1. **C** — The two account rates are 90% and 50%, averaging 70%. Pooling ten successes across twelve requests would give the larger account more influence.
2. **C** — The hold activates at a change of ten percentage points, including the boundary.
3. **A** — The safety condition takes precedence over sample size in this policy.

</details>

## Interview

**Two minutes.** The sale ends tomorrow. Should you accelerate? Score one point for each item.

- Explain account assignment.
- Name one safety threshold.
- Separate drift from causal impact.

## Handoff

The support lead should disable exposure on a missed inspection and verify fallback routing. Analysts should review sample size and delayed outcomes before any expansion.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

The lesson used 100 accounts, one kind of drift and a list shuffled in memory. Real trials keep the same rules and automate the bookkeeping.

**Assignment is usually a calculation.** Instead of storing a shuffled list, a flag service turns the account ID into a number that always comes out the same, and compares it with the rollout percentage. The OpenFeature specification calls the ID a [targeting key](https://github.com/open-feature/spec/blob/v0.9.0/specification/sections/03-evaluation-context.md#requirement-311). [flagd](https://github.com/open-feature/flagd/blob/main/docs/reference/custom-operations/fractional-operation.md), an open-source flag service from the same project, documents its split as deterministic, or sticky: the same key always lands in the same bucket. Still log the assignment. Someone will change the percentages later.

**The first check is a head count.** If you planned an even split, the two groups should be about the same size. A larger gap than luck explains is a **sample ratio mismatch**. Treat each account as a coin toss and compare two trials that both look like 48 to 52.

| Accounts logged | Share | Chance of a split at least this uneven, with a fair coin |
| --- | --- | --- |
| 48 and 52 | 48% | About 76% |
| 4,800 and 5,200 | 48% | About 0.007% |

The first is ordinary. The second means that something is losing accounts from one group, and no result from that trial can be trusted until you find it. [GrowthBook’s troubleshooting page](https://docs.growthbook.io/kb/experiments/troubleshooting-experiments), from an open-source experiment platform, lists common causes. A frequent one is recording exposure in the browser. Blockers and crawlers lose events there, and the groups become uneven when one version loses more than the other, for example because its page is slower.

**Drift tools watch every column.** [Evidently](https://github.com/evidentlyai/evidently/blob/v0.7.23/README.md), at version 0.7.23 since September 2026, compares a reference dataset with current data. Its [data drift preset](https://docs.evidentlyai.com/metrics/preset_data_drift) picks a test for each column and, by default, reports drift for the whole dataset when at least half the columns drift. A default like that cannot know that inspection share is the column that matters to Oona. Set a separate rule for the few things that carry risk.

**Drift comes in more than one form.**

| What changed | Example | Would an input monitor see it? | What to do |
| --- | --- | --- | --- |
| The mix of inputs | More damaged goods | Yes | Look at each kind of case and reweight |
| The right answer | A new policy adds lithium batteries to mandatory inspection | No, the messages look the same | Update the labels and score again |
| The service | The model supplier ships a new version | No | Record versions and rerun the saved cases |

**A live trial moves through states, and somebody owns each change.**

```mermaid
stateDiagram-v2
    [*] --> Shadow
    Shadow --> Trial: Owner approves
    Trial --> Held: Mix shift or uneven groups
    Held --> Trial: Cause explained
    Held --> RolledBack: Safety miss
    Trial --> RolledBack: Safety miss
    Trial --> Wider: Review passed
    Wider --> RolledBack: Safety miss
    Wider --> Complete: Benefit shown
    Wider --> Ended: No benefit by the end date
    RolledBack --> Shadow: Fix and start again
    Complete --> [*]
    Ended --> [*]
```

A trial leaves Shadow when its owner approves. It can be Held for a mix shift or uneven groups and resumes once the cause is explained. Holding stops the expansion while customers in the trial still use the assistant, so a safety miss from Trial, Held or Wider leads to RolledBack. The way back starts in Shadow. Only a review moves the trial to Wider. From there a shown benefit completes it, and a trial with no benefit by the end date is Ended.

**Team habits that prevent surprises.**

- Write the success measure, the stop rule, the group sizes and the end date before the first exposure.
- Rehearse the rollback during the shadow stage, and time it.
- Run the trial over whole weeks, because Mondays differ from Saturdays.
- Wait for late outcomes. A refund that looked resolved can come back as a complaint ten days later.

**Where this lesson’s version breaks.** Accounts can affect each other, for example when both groups wait for the same inspection team. Customers react to novelty, and that wears off. A policy that rolls back on one miss suits a rare and serious harm. For a common and mild one, it would stop every trial, and [OPS-09](../OPS-09/README.md) shows a rule that compares groups instead.

### A real case

A team at MSN, Microsoft’s news site, tested a change to the image carousel on its page. Version A rotated 12 cards. Version B rotated 16. The team expected more cards to bring more engagement. The first results said the opposite: engagement had fallen. Microsoft’s experimentation group tells the story in [Diagnosing Sample Ratio Mismatch in A/B Testing](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/), published in September 2020.

A warning came with the results. The number of users in the two groups did not match the split the team had configured, by more than chance would explain. So the team investigated before acting. Some users of version B had engaged with it so heavily that an automatic filter took them for bots and removed them from the analysis. The most enthusiastic users of B had vanished from B’s numbers. After the fix, the result reversed. Version B had increased engagement.

This is step 3 of the lesson at full scale. Chance had made the groups alike. A filter then removed people from one group because of how they behaved after exposure, and the remaining groups were no longer comparable.

The article reports that about 6% of A/B tests at Microsoft showed such a mismatch, so it is an ordinary problem even for an expert team. Every test there must pass the head-count check before anyone analyzes its results.

Take two things from it. Count the groups before you read the benefit. And when customers are missing from a result, ask whether the change you are testing is the reason.

### Project task

Build a trial simulator that can catch its own mistakes. Allow 90 to 120 minutes. You need only Python. The work prepares you for [CAP-02](../CAP-02/README.md), where you must show quality results that a customer can question.

A fictional chain of garden centers, Pinmoor Plants, wants to trial an assistant that answers delivery questions. Some orders contain weedkiller, and a person must approve those deliveries. Call them approval cases. You may invent every other detail.

Two helpers save you from looking up syntax. A **hash** turns any text into a long number that looks random and never changes for the same text. [EVA-02](../EVA-02/README.md#practice) used one as a fingerprint. Here its remainder after dividing by 100 deals accounts into 100 equal buckets.

```python
import hashlib
from math import comb


def bucket(trial, account):
    """A number from 0 to 99 that is always the same for this trial and account."""
    text = f"{trial}:{account}"
    return int(hashlib.sha256(text.encode()).hexdigest(), 16) % 100


def split_luck(a, b):
    """Chance that fair coin tosses split at least as unevenly as a and b."""
    tosses, small = a + b, min(a, b)
    ways = sum(comb(tosses, k) for k in range(small + 1))
    return min(1, 2 * ways / 2 ** tosses)
```

`comb(tosses, k)` counts the ways to get exactly `k` heads. `split_luck(48, 52)` returns about 0.76, the first row of the head-count table above.

1. **Build the basic version.** Create 1,000 account IDs. Accounts in buckets below 10 form the first trial, and buckets below 50 form the wider one. Give each account 4, 6, 10 or 40 requests and its own base resolution rate between 50% and 80%. Simulate the wider trial with a benefit you choose, then print the group sizes and the average account rate for each group.
   **Check.** Two runs with the same trial name give the same assignment. Every account in the first trial is also in the wider one. The two groups hold roughly 500 accounts each. Their sizes usually differ by fewer than 60, because a hash behaves like a coin.
2. **Extend it.** Add the luck score from the Advanced exercise. With 1,000 accounts you cannot list every labeling, so shuffle the labels 200 times with a fixed seed and use the share of shuffles whose gap is at least as large as the real one. Then set the benefit to zero and run 200 trials. Give each trial a new name, so that the hash deals new groups, and draw new results. If you reuse one set of groups, any lucky difference between them repeats in every trial and spoils the count.
   **Check.** With no benefit, roughly 5% of the trials give a luck score of 5% or less. Anything from 2% to 9% is reasonable for 200 trials. With a real benefit of five points, more than half of the trials do.
3. **Harden it.** Make 10% of requests approval cases in week one and 25% in week two, in both groups. Let the assistant and the current service each resolve only one in ten of them without staff. Then add a logging fault that drops every candidate account with 10 or 40 requests. Write a gate that checks, in order, safety misses, the head count and the mix shift, before it prints any benefit. Fail the head count when `split_luck` is below 0.001. A limit of 5% would stop one honest trial in twenty.
   **Check.** An ordinary week prints a benefit. In week two both groups' averages fall, and the gate holds for the mix. With the logging fault, the gate stops at the head count and prints no benefit. With the fault and one missed approval together, it says roll back. `python3 -m unittest` passes with one test for each rule and one for their order. [ENG-05](../ENG-05/README.md#practice) shows how to write such tests.

Finish with half a page for the customer: what the trial can show, what makes it stop and who owns the switch.

### Keep learning

- [Canarying Releases](https://sre.google/workbook/canarying-releases/) in Google’s free Site Reliability Workbook. Read "Choosing a Canary Population and Duration" and "Before/After Evaluation Is Risky" for the reasons behind stages and same-day comparison. Suits an Intermediate reader.
- [Data drift preset](https://docs.evidentlyai.com/metrics/preset_data_drift) in the Evidently documentation. Read the use cases, then turn the two weeks of counts in the Advanced exercise into one row per return and run it on them. Suits an Intermediate reader.
- [flagd fractional operation](https://github.com/open-feature/flagd/blob/main/docs/reference/custom-operations/fractional-operation.md). Read how one key always lands in the same bucket, and why the flag’s name is mixed in. Suits an Intermediate reader.
- [Diagnosing Sample Ratio Mismatch in A/B Testing](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/) from Microsoft’s experimentation group. Read the diagnosis steps for a checklist you can copy. Suits an Advanced reader.
- [Troubleshooting experiments](https://docs.growthbook.io/kb/experiments/troubleshooting-experiments) in the GrowthBook documentation. Read Problem 2 for the ways assignment and exposure logs come apart. Suits an Advanced reader.

## Sources

- [OpenFeature evaluation context, v0.9.0](https://github.com/open-feature/spec/blob/v0.9.0/specification/sections/03-evaluation-context.md#requirement-311) defines targeting keys for identifying subjects during rollout.
- [flagd fractional operation](https://github.com/open-feature/flagd/blob/main/docs/reference/custom-operations/fractional-operation.md) documents sticky assignment by key.
- [Evidently README, v0.7.23](https://github.com/evidentlyai/evidently/blob/v0.7.23/README.md) shows how reference and current data distributions can be compared. The [data drift preset](https://docs.evidentlyai.com/metrics/preset_data_drift) states the 50% default, and [PyPI](https://pypi.org/project/evidently/) gives the release date.
- [Python random module](https://github.com/python/cpython/blob/3.12/Doc/library/random.rst) documents shuffling and limitations on reproducibility.
- [Microsoft Experimentation Platform, 2020](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/) is the source of the carousel case and the 6% figure.
- [GrowthBook troubleshooting guide](https://docs.growthbook.io/kb/experiments/troubleshooting-experiments) supports the causes of uneven groups.
- [Google SRE Workbook, Canarying Releases](https://sre.google/workbook/canarying-releases/) supports comparing groups over the same period instead of before and after.

---

[← Agent traces and model graders](../EVA-04/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Sample size and uncertainty →](../EVA-06/README.md)
