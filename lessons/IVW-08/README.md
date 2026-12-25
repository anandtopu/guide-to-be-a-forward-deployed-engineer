# IVW-08 · Customer presentation and pushback

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **25 minutes** · Builds on [FLD-06](../FLD-06/README.md)

## Scenario

The sponsor liked your inventory pilot and wants it enabled at 120 stores tomorrow. Your demo has five minutes. A fast screen recording is useful only if the audience can tell whether the next deployment is safe.

Use this fictional evidence. Staff time fell from eight to five minutes per adjustment at two test stores. A comparison store improved from eight to seven. One urgent stock discrepancy went unseen. The pilot agreement blocks expansion on any urgent miss.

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

Run the example from the guide root with `python3 tools/example.py IVW-08`.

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

## Practice

**Ten minutes.** A partner plays a sponsor who says “Why waste 1,200 hours every month?” Give a 30-second response. Then demonstrate how a limited next step would differ from general availability. Repeat once without slides.

<details>
<summary>Check your work</summary>

The 1,200-hour estimate multiplies ten hours by 120 stores. It assumes identical traffic, workflows and adoption across every store. Acknowledge the potential, then show the missed discrepancy and the agreed stop rule. Offer a replay using new high-priority cases, followed by one additional supervised store only if the evidence clears the rule. If the demonstration fails, disclose it, show the backup and give a time for verification.

</details>

## Interview

**Five minutes.** Score one point each for stating a decision first, showing an actual failure, doing the comparison math, responding respectfully and winning agreement on a next checkpoint.

**Handoff.** “Inventory operations will replay urgent cases Thursday. On Friday the sponsor and operations lead will decide whether to authorize one monitored site with immediate fallback.”

## Sources

- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md) connects an observed change to its business meaning and a decision.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md) prompts agreement on the baseline, target, timeframe and owner.
