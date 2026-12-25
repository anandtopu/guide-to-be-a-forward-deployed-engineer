# FLD-02 · Pilot rollout and adoption

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **35 minutes** · Builds on [DSC-05](../DSC-05/README.md), [FLD-01](../FLD-01/README.md), [EVA-01](../EVA-01/README.md)

## Scenario

A new queue view is available to 20 eligible reviewers. Ten are randomly offered it. The other ten keep the old view as a **holdout**, a comparison group observed during the same week. The sponsor wants to know whether reviewers use it and whether work finishes faster. A login alone answers neither question.

```mermaid
flowchart TD
    A[20 eligible reviewers] --> B[10 offered view]
    A --> C[10 continue usual work]
    B --> D[Count unique completed tasks by user]
    D --> E[Compare weekly outcomes]
    C --> E
```

1. Fix the roster before launch. Show one training example and a switch back to the old view. Keep people who decline in the offered group for the outcome comparison.
2. Define adoption as the fraction offered who complete at least one review in the new view this week. Count unique reviewers. Verify all events belong to the roster and week. Here the intersection excludes unknown IDs such as 23. Flag those rows separately for investigation.
3. Compare changes in mean minutes per case, calculated over **all** work in each arm. Use the same case mix if possible. Numbers here are illustrative.

Run the example from the guide root with `python3 tools/example.py FLD-02`.

<!-- run-example -->
```python
offered = set(range(10))

def adoption(completed):
    return len(offered.intersection(completed)) / len(offered)

assert adoption([]) == 0
assert adoption([1, 1, 23]) == 0.1
before, after = (9, 8), (6, 7)  # offered and holdout
saving = (before[0] - after[0]) - (before[1] - after[1])
print(f"{adoption([0,1,1,2,3,4,5]):.0%} adopted, {saving} min relative gain")
```

```text
60% adopted, 2 min relative gain
```

## Practice

Draft the onboarding note, opt-out path and week-two report. Two people opt out before using the view. The other eight complete a task. Both groups now average six minutes. Recalculate against the original baseline.

<details>
<summary>Check your work</summary>

“Try one sample review. Select Classic at any time to return. Tell the shift lead if a ticket goes missing.” Adoption is 8/10, not 8/8. The offered arm improved three minutes and the holdout two. Relative gain fell to one minute despite higher adoption. Investigate case mix, spillover between reviewers and missing events before claiming a causal effect.

</details>

## Interview

Take two minutes. Give yourself one point each for a fixed denominator, an opt-out plan, the holdout adjustment and a reason to delay expansion.

**Handoff.** The shift lead should publish weekly adoption, handling time, errors and opt-outs together. Pause on missing tickets.

## Sources

- [Play 4](https://github.com/usds/playbook/blob/gh-pages/_plays/04.md) recommends small releases and frequent usability tests.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md) connects system performance and user behavior to service improvements.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md) prompts agreement on the baseline, target, timeframe and owner.
