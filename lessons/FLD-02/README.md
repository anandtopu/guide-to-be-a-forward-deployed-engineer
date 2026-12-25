# FLD-02 · Pilot rollout and adoption

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 2 of 6

**35 minutes** · Field exercise · Python 3.10+ for the example · Builds on [DSC-05](../DSC-05/README.md), [FLD-01](../FLD-01/README.md), [EVA-01](../EVA-01/README.md)

**Goal.** Measure who actually uses a feature and whether it improves work compared with a similar group.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

The people who try a new tool first may already be faster than their teammates. Comparing those two groups can exaggerate the tool’s contribution. A **holdout** continues using the existing process during the experiment.

Suppose everyone gets a faster laptop during the trial. Both groups might finish reviews sooner. Subtracting the holdout’s improvement gives a better estimate of the change associated with the new tool.

## Scenario

A new queue view is available to 20 eligible reviewers. Ten are randomly offered it. The other ten keep the old view as a **holdout**, a comparison group observed during the same week. The sponsor wants to know whether reviewers use it and whether work finishes faster. A login alone answers neither question.

## Worked example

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
3. Compare changes in mean minutes per case, calculated over **all** work in each arm. Use the same case mix if possible. In the first week, the offered group went from nine to six minutes per case. The holdout went from eight to seven. These times are illustrative.

Seven completions came from reviewers 0, 1, 1, 2, 3, 4 and 5. That is six different people out of ten offered the view, or 60% adoption. The offered group saved three minutes and the holdout saved one, leaving an estimated two minutes per case.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py FLD-02`.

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

</details>

## Practice

### 1. Count distinct reviewers

Eight people get access. Priya finishes four reviews, Alex finishes two and nobody else uses the feature. What are the number of tasks and the adoption percentage?

<details>
<summary>Check your answer</summary>

Six tasks, two distinct users and 2 ÷ 8 = 25% adoption. Repeated actions provide evidence of intensity of use, not more people reached.

</details>

### 2. Report week two

Two people opt out before using the view. The other eight complete a task. Both groups now average six minutes.

1. Draft a two-line invitation that explains how to try the view and turn it off.
2. Calculate week-two adoption and compare handling times with the original baseline.
3. Recommend one follow-up before expanding the trial.

<details>
<summary>Check your work</summary>

“Try one sample review. Select Classic at any time to return. Tell the shift lead if a ticket goes missing.” Adoption is 8/10, not 8/8. The offered arm improved three minutes and the holdout two. Relative gain fell to one minute despite higher adoption. Investigate case mix, spillover between reviewers and missing events before claiming a causal effect.

</details>

## Quiz

1. Ten reviewers were offered a feature. Two decline, six use it and two never start. What is adoption among those offered?
   - A. 80%
   - B. 75%
   - C. 60%

2. The offered group saves four minutes and the holdout saves three. What is the relative improvement?
   - A. One minute
   - B. Seven minutes
   - C. Three minutes

3. Usage rises while more tickets need correction. What should you investigate?
   - A. Rework time and errors in both groups
   - B. Whether to remove opt-outs from the report
   - C. Only the number of sign-ins

<details>
<summary>Answers and explanations</summary>

1. **C** — The original ten are the denominator. Six of them used it.
2. **A** — Subtract the comparison group’s change from the offered group’s improvement.
3. **A** — Higher usage can coincide with worse outcomes. Measure quality and effort together.

</details>

## Interview

Take two minutes. Give yourself one point each for a fixed denominator, an opt-out plan, the holdout adjustment and a reason to delay expansion.

**Handoff.** The shift lead should publish weekly adoption, handling time, errors and opt-outs together. Pause on missing tickets.

## Sources

- [Play 4](https://github.com/usds/playbook/blob/gh-pages/_plays/04.md) recommends small releases and frequent usability tests.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md) connects system performance and user behavior to service improvements.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md) prompts agreement on the baseline, target, timeframe and owner.

---

[← Prototypes and user testing](../FLD-01/README.md) · [Customer delivery](../../topics/FLD.md) · [Escalation and expectation management →](../FLD-03/README.md)
