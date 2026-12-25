# IVW-08 · Customer presentation and pushback

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 8 of 8

**25 minutes** · Timed interview · Python 3.10+ for the example · Builds on [FLD-06](../FLD-06/README.md)

**Goal.** Deliver a recommendation that acknowledges a real benefit and a reason to delay expansion.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

A **comparison store** helps you ask how much improvement might have happened anyway. If a pilot saves four minutes and a similar store saves three without the pilot, the extra gain is about one minute. This estimate depends on the stores having comparable trends.

Treat the first slide as a decision someone could repeat after the meeting. Use three short lines.

1. **Request.** Say which action needs a decision and by when.
2. **Evidence.** Show what changed, over what period and for whom. Separate the observed result from a projection to more sites.
3. **Condition.** State the unresolved risk and the test that would change your recommendation.

When the sponsor challenges a number, reproduce it from the original counts. When the sponsor challenges the decision, return to the agreed condition. Those are different conversations.

## Scenario

The sponsor liked your inventory pilot and wants it enabled at 120 stores tomorrow. Your demo has five minutes. A fast screen recording is useful only if the audience can tell whether the next deployment is safe.

Use this fictional evidence. Staff time fell from eight to five minutes per adjustment at two test stores. A comparison store improved from eight to seven. One urgent stock discrepancy went unseen. The pilot agreement blocks expansion on any urgent miss.

## Worked example

```mermaid
flowchart TD
    A[Lead with recommendation] --> B[Show one ordinary adjustment]
    B --> C[Replay missed discrepancy]
    C --> D[Explain the decision rule]
    D --> E[Request a named next step]
```

1. **Prepare for five minutes.** Choose a visible before-and-after example. On paper draw a queue with an urgent item hidden by a filter. Switch the filter off and show the missing row. Keep a screenshot or a paper backup.
2. **Check the numbers.** The comparison change is one minute. Subtract it to estimate the extra gain. Assume 300 cases per month at each pilot store. The counts below describe two stores only.
3. **Rehearse for five minutes.** Use 30 seconds for the recommendation, 90 for the ordinary case, 60 for the mistake, 60 for the numbers and 60 for the next decision.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-08`.

<!-- run-example -->
```python
def recommend(gain, urgent_misses):
    return "one more store" if urgent_misses == 0 and gain > 0 else "hold"

gain = (8 - 5) - (8 - 7)
hours = 2 * 300 * gain / 60
assert recommend(gain, 0) == "one more store"
assert recommend(0, 0) == recommend(2, 1) == "hold"
assert sum([30, 90, 60, 60, 60]) == 300
print(hours, "hours per month across pilot stores", recommend(gain, 1))
```

```text
20.0 hours per month across pilot stores hold
```

</details>

## Field case

### The sponsor asks you to skip the failed demo

You have five minutes. An executive asks, “Could we just show the improvement today and handle the missed discrepancy with operations later?” Support staff in the room still need to know which screen they can trust tomorrow.

Prepare a two-panel paper backup from this fictional replay.

| Inventory row | Standard view | Filtered view |
| --- | --- | --- |
| 41, ordinary adjustment | Visible | Visible |
| 42, urgent discrepancy with no category | Visible | Hidden |
| 43, ordinary adjustment | Visible | Visible |

First show row 41 to explain why the shorter list is attractive. Then ask a volunteer to locate row 42 on the right. Restore the standard view and point to the uncategorized item. The replay demonstrates how a failure can occur. Confirm the live incident separately before claiming the same cause.

> **Opening line** “I recommend keeping the standard view tomorrow. We measured faster handling, but the filtered queue can hide urgent work. I’m asking for a supervised retest.”

Write the decision and the name of the operations lead on the last slide. Leave a blank for the date of the retest.

**The sponsor offers a compromise.** Enable the filter at one store and tell staff to check both lists every hour. The agreement still blocks expansion after any urgent miss. Respond in two sentences.

<details>
<summary>Keep the decision actionable</summary>

“An hourly check leaves urgent work hidden between reviews, and the stop rule still applies. Let’s replay uncategorized cases with that store’s team on Thursday while its standard view stays live.”

</details>

## Practice

### 1. Check the sponsor’s arithmetic

Use the pilot’s extra gain per adjustment and 300 adjustments a month. Calculate hours saved at one store, then at two. Name one assumption needed for a 120-store projection.

<details>
<summary>Check your answer</summary>

The extra gain is two minutes. One store saves roughly 600 minutes or 10 hours, two save 20 hours. Extending this to all stores assumes comparable volume and similar use.

</details>

### 2. Answer a request to expand tomorrow

**Ten minutes.** A partner plays a sponsor who says “Why waste 1,200 hours every month?” Give a 30-second response. Then demonstrate how a limited next step would differ from general availability. Repeat once without slides.

<details>
<summary>Check your work</summary>

The 1,200-hour estimate multiplies ten hours by 120 stores. It assumes identical traffic, workflows and adoption across every store. Acknowledge the potential, then show the missed discrepancy and the agreed stop rule. Offer a replay using new high-priority cases, followed by one additional supervised store only if the evidence clears the rule. If the demonstration fails, disclose it, show the backup and give a time for verification.

</details>

## Quiz

1. Times fall from eight to five minutes at pilot stores and eight to seven elsewhere. What is the estimated extra gain per adjustment?
   - A. One minute
   - B. Two minutes
   - C. Three minutes

2. The agreement blocks expansion after any urgent miss. The pilot missed one. What should you recommend?
   - A. Enable the feature only at low-volume stores
   - B. Enable one more store with an extra manual check
   - C. Pause expansion and retest the failure

3. How should you describe 1,200 hours across 120 stores?
   - A. A projection that depends on traffic and adoption
   - B. A lower bound on savings
   - C. A measured result across all stores

<details>
<summary>Answers and explanations</summary>

1. **B** — Subtract the one-minute comparison improvement from the three-minute pilot improvement.
2. **C** — The gain is useful evidence, but the agreed safety condition failed.
3. **A** — Only two stores participated. State how the estimate is calculated and what could change it.

</details>

## Interview

**Five minutes.** Score one point each for stating a decision first, showing an actual failure, doing the comparison math, responding respectfully and winning agreement on a next checkpoint.

**Handoff.** “Inventory operations will replay urgent cases Thursday. On Friday the sponsor and operations lead will decide whether to authorize one monitored site with immediate fallback.”

## Sources

- [U.S. Digital Services Playbook, Play 4](https://github.com/usds/playbook/blob/gh-pages/_plays/04.md#key-questions) asks which gaps appeared at each usability test and how the team addressed them.
- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md#L5-L10) connects an observed change to its business meaning and a decision.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md#L5-L13) prompts agreement on the baseline, target, timeframe and owner.

---

[← Behavioral stories and project deep dive](../IVW-07/README.md) · [Interview practice](../../topics/IVW.md) · [Choose another topic →](../../README.md#learn-by-topic)
