# OPS-09 · Canary releases and automated aborts

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 9 of 10

**35 minutes** · Intermediate · Python 3.10+ for the example · Builds on [OPS-04](../OPS-04/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Write a canary rule that aborts on a real regression, ignores two unlucky requests and never promotes a release on too little traffic.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **canary** is a small share of live traffic sent to a new version first. A **baseline** is an equally sized share sent to the old version during the same minutes. Both groups live through the same minutes, so a clear difference points to the release.

A bakery tries a new oven on ten loaves. Yesterday's loaves used different flour. Baking ten loaves in the old oven on the same morning leaves the oven as the main difference.

An **automated abort** sends the canary's traffic back to the old version without waiting for a person. Before the release, decide how much evidence is enough to stop and how much traffic is enough to continue.

## Scenario

A theater ticket seller handles 400 seat reservations a minute. Its new reservation service gets 5% of them, freshly started copies of the old version get another 5%, and the rest stays where it was. Each small group sees 20 requests a minute.

The last release had a simple rule, "abort on two errors". It aborted after two minutes and the team found nothing wrong. The operations lead, Imani, wants to switch automation off. She also remembers a release that ran overnight and sold 60 seats twice. Write a rule for both cases.

### How it works

About 0.4% of reservations normally fail, mostly because the card provider times out. In two minutes the canary gets 40 requests, and two failures are rare. Over 25 such windows, though, the chance of seeing them at least once is about one in four. The old rule could throw away one good release in four.

Compare the groups instead. Suppose the two versions are equally good and receive the same number of requests. When failures are rare, each one is about equally likely to land in either group, like a coin toss. The **luck score** in this lesson is the chance that coin tosses alone would give the canary at least as many of the failures as it received. A score of 25% describes what equal versions would do. It is not a 25% chance that the release is healthy.

Coin tosses must be separate events. If one customer retries a failing booking five times, count one failure.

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

Harm can end the release at any time. Moving forward requires enough requests, and a doubtful result waits for a named owner. Each step up starts the collection again.

| Rule | Local setting for this customer |
| --- | --- |
| Hard stop | Any seat sold twice aborts at once |
| Abort | Luck score below 1% |
| Minimum sample | 1,000 requests in each group before any expansion |
| Hold | Canary failure rate above 1% without enough evidence to abort |

The **minimum sample** guards against a false "all clear". At the usual rate, 1,000 requests produce about four failures. A release that raised the rate to 2% would produce about twenty and almost never expand. A smaller regression can still get through. If failures doubled to 0.8%, this step would still expand about four times in five. Expanding means "no strong evidence of harm yet", so keep comparing at every larger step.

Looking repeatedly gives luck more chances. This plan has six scheduled looks, at 2, 10, 20, 30, 40 and 50 minutes. With a 1% threshold at each look, the chance of aborting an equally good release in one traffic step is at most about 6%. Checking more often needs a stricter threshold.

## Worked example

1. **Minute 2.** Each group has 40 requests. The canary has two failures and the baseline has none. The chance that both failures land in the canary by coin toss is 1/2 × 1/2, or 25%. Keep collecting.
2. **Minute 50.** Each group has 1,000 requests. The canary has 16 failures and the baseline has 4. Coin tosses would give the canary 16 or more of 20 failures about 0.6% of the time. That is below 1%, so abort.
3. **A different afternoon.** The card provider slows down. At 1,000 requests the canary has 18 failures and the baseline has 17. The luck score is 50%, so nothing points at the release. Comparing with yesterday's 0.4% would have blamed it. Hold anyway, because expanding during a slowdown adds risk.

After an abort, route the canary's 5% to the old version, then make one test reservation through the old path. Check separately any reservations the new version already wrote.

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

## Field case

### A quiet payroll service gives the canary nothing to measure

A payroll company wants the same automated canary. Its calculation service handles 240 pay runs a day. With 10% in each group, the canary sees 24 runs a day and needs about 42 days to reach 1,000. The release is due in three days. Worse, a wrong pay amount returns a normal success response, so an error count would stay at zero while people were underpaid.

The engineer, Tomasz, uses a **replay** instead. He sends 5,000 stored pay runs through both versions in an isolated copy inside the company's network that cannot pay anyone. Then he compares the two amounts for every run.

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

### 1. Quick check

After 200 requests in each group the canary has five failures and the baseline has none. What does the rule do?

<details>
<summary>Check your reasoning</summary>

Keep collecting. By coin toss, all five failures land in the canary 1 time in 32, about 3.1%. That is above the 1% threshold, and 200 is below the minimum sample. Seven failures against none would score 1 in 128, about 0.8%, and abort even this early.

</details>

### 2. Adjust the rule for a slower failure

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

## Quiz

1. A canary starts at 14:00, just as the card provider slows down for everyone. Which comparison best shows what the release changed?
   - A. The canary at 14:00 against the whole service at 14:00 yesterday
   - B. The canary against an equal old-version group from 14:00 onward
   - C. The canary against the service's average failure rate last month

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

## Sources

- [Google SRE Workbook on canarying releases](https://sre.google/workbook/canarying-releases/) defines the canary and its control, explains why before-and-after comparison is risky and says a canary should last at least as long as one unit of work.
- [Spinnaker canary best practices](https://spinnaker.io/docs/guides/user/canary/best-practices/) recommends comparing with an equivalent baseline deployed at the same time, not with production.
- [Argo Rollouts analysis](https://github.com/argoproj/argo-rollouts/blob/master/docs/features/analysis.md) shows failed analysis returning canary traffic to zero, and an inconclusive result alongside success and failure. The luck score and thresholds above are this lesson's own.

---

[← Kubernetes rollout and scaling](../OPS-08/README.md) · [Deployment and operations](../../topics/OPS.md) · [Cloud cost and unit economics →](../OPS-10/README.md)
