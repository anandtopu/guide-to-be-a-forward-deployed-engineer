# EVA-05 · Online experiments and drift

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 5 of 5

**35 minutes** · Intermediate · Builds on [EVA-02](../EVA-02/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Design a gradual rollout and distinguish a change in customer traffic from a safety failure.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how to select evaluation cases and monitor a live service. Use Python 3.10+ offline.

## Key idea

**Input drift** means that the mix of cases has changed. An observed score can change as a consequence even if the service behaves exactly as before on each kind of case. A comparison group exposed to the same conditions helps separate these effects.

A school help desk gets twice as many password resets during enrollment. Its average response time falls because those requests are quick. Before crediting a new assistant, compare similar requests from schools that used it and schools that kept their usual process.

## Scenario

A retailer wants to test a returns assistant during a sale. During ordinary weeks 10% of messages require a damaged-goods inspection. This week the mix looks different. Plan a trial that can stop safely.

### How it works

A shadow run predicts alongside the current service without changing customer outcomes. A randomized trial exposes selected customers to the candidate and compares them with a group that keeps using the existing service over the same period. Assign whole accounts so one customer sees a consistent experience across repeat visits.

```mermaid
flowchart LR
    A[Shadow with writes disabled] --> B[Review misses and case mix]
    B --> C[Ten percent trial]
    C --> D[Expand to half]
    C --> E[Roll back on safety breach]
    B --> F[Hold on distribution change]
```

Draft a local policy. Any missed mandatory inspection triggers rollback during exposure. A shift of ten percentage points or more in inspection share pauses expansion. Measure the absolute difference, so a drop and a rise of the same size count equally. The on-call support lead owns the switch. These invented thresholds require customer agreement.

Track **assignment** separately from **exposure**. An account assigned to the candidate might never visit during the trial. Record its assignment anyway, and separately log when it actually receives a candidate response. Comparing only frequent visitors can distort the result if the new service changes how often people return.

A **percentage point** is the distance between two percentages. A change from 10% to 15% is five percentage points. Relative to 10%, it is a 50% increase. The policy compares the five-point shift against the ten-point threshold, so that shift alone would allow review for expansion. It checks for a safety miss first, even when too few messages have arrived to judge the traffic mix.

## Worked example

1. Randomly assign ten of 100 accounts to an initial trial using a reproducible shuffle. Keep that group when expanding to fifty. Save the actual assignments in production.
2. Compare synthetic windows with a baseline of ten inspection cases per hundred. The code multiplies both sides of the percentage-point comparison by the total message count to keep the calculation in whole numbers. Require at least one complete observation window and a safety review before changing exposure.

Consider three windows of 100 messages. With ten inspections and no misses, the team can review expansion. With 25 inspections and no misses, the change from 10% to 25% is 15 percentage points, so the team pauses. With the same 25 inspections and one miss, the safety rule takes priority and the team rolls back.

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
assert gate(20, 100, 0) == "hold"
assert gate(10, 100, 1) == "rollback"
```
```text
review for expansion
hold
rollback
```

</details>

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

### 1. Quick check

Why keep all visits from an account in the same experiment group?

<details>
<summary>Check your reasoning</summary>

A customer switching paths mid-case could carry earlier advice into a later visit. Consistent assignments keep the experience predictable and reduce interference between the two groups.

</details>

### 2. Check both sides of a rollout threshold in five minutes

1. For 200 messages, calculate the inspection shares for 39 and 40 cases. Subtract the usual 10% from each and express the difference in percentage points.
2. In a copy, print `gate(39, 200, 0)` and `gate(40, 200, 0)`. Repeat the first call with one missed inspection. Explain which condition takes priority.
3. Choose one benefit measure to compare across accounts. Write the action and owner for each of the three outcomes.

<details>
<summary>Check your work</summary>

39/200 is 19.5%, a 9.5-point shift. Review expansion. At 40/200 the shift reaches ten points, so hold. Compare completed returns per eligible account with uncertainty intervals. A shifted mix alone cannot establish that the model caused harm.
With a missed inspection, roll back even when the case mix is within limits. The support lead restores the existing service. Analysts investigate a hold or bring a safe window to review.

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

## Sources

- [OpenFeature evaluation context](https://github.com/open-feature/spec/blob/main/specification/sections/03-evaluation-context.md#L24-L29) defines targeting keys for identifying subjects during rollout.
- [Evidently examples](https://github.com/evidentlyai/evidently/blob/main/README.md) show how reference and current data distributions can be compared.
- [Python random module](https://github.com/python/cpython/blob/3.12/Doc/library/random.rst) documents shuffling and limitations on reproducibility.

---

[← Agent traces and model graders](../EVA-04/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Choose another topic →](../../README.md#learn-by-topic)
