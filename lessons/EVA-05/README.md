# EVA-05 · Online experiments and drift

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 5 of 5

**35 minutes** · Intermediate · Builds on [EVA-02](../EVA-02/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Design a gradual rollout and distinguish a change in customer traffic from a safety failure.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how to select evaluation cases and monitor a live service. Use Python 3.10+ offline.

## Key idea

**Drift** means that the mix of cases has changed. An observed score can change as a consequence even if the service behaves exactly as before on each kind of case. A comparison group exposed to the same conditions helps separate these effects.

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

1. Which phase can collect candidate predictions without changing customer outcomes?
   - A. An expansion to half the accounts
   - B. A live split assigning ten accounts to the candidate
   - C. A shadow run with writes disabled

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

1. **C** — During shadowing, the current service continues to make every customer-facing decision.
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

- [OpenFeature evaluation context](https://github.com/open-feature/spec/blob/main/specification/sections/03-evaluation-context.md) defines targeting keys for identifying subjects during rollout.
- [Evidently examples](https://github.com/evidentlyai/evidently/blob/main/README.md) show how reference and current data distributions can be compared.
- [Python random module](https://github.com/python/cpython/blob/3.12/Doc/library/random.rst) documents shuffling and limitations on reproducibility.

---

[← Agent traces and model graders](../EVA-04/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Choose another topic →](../../README.md#learn-by-topic)
