# DSC-04 · Value, feasibility and uncertainty

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 4 of 5

**25 minutes** · Beginner · Paper or optional Python 3.10+ · Builds on [DSC-03](../DSC-03/README.md)

**Goal.** Calculate monthly hours saved after review work and test whether a different assumption changes your recommendation.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

**Adoption** is the share of eligible work that actually uses a change. If a shortcut saves two minutes and only 30 of 100 requests use it, you save one hour. Counting all 100 would predict more than three hours.

Use this formula on paper. **Hours saved = cases using the change × minutes saved per case ÷ 60.** Include time spent checking or correcting the new output.

## Scenario

After observing the queue, a manager asks how many hours the team could recover each month. A shorter wait benefits a store. Only reduced **active work** releases operator time. Keep separate estimates for those two outcomes.

## Worked example

Assume 1,200 eligible requests a month, each costing six minutes of active work today. An adopted change replaces that work with handling plus review. All numbers are fictional estimates.

| Change | Handling minutes | Review minutes | Constraint |
| --- | ---: | ---: | --- |
| Keyword rule | 3 | 1 | Requires a stable vocabulary |
| Shorter intake form | 4 | 0 | Requires the form owner’s approval |
| Model suggestion | 1 | 2 | Requires approved data and a reviewer |

```mermaid
flowchart TD
    A[Eligible cases] --> B[Cases using change]
    B --> C[Old work minus handling and review]
    C --> D[Monthly hours recovered]
    A --> E[Remaining cases use old process]
```

Only adopted cases contribute savings. Assume every remaining case takes the original six minutes. At 25% adoption, the rule handles 300 cases. Two minutes saved per case gives 600 minutes, or ten hours.

| Monthly hours released | 25% adoption, 300 requests | 75% adoption, 900 requests |
| --- | ---: | ---: |
| Rule | 10 | 30 |
| Form | 10 | 30 |
| Model suggestion | 15 | 45 |

The model saves three minutes each time if review takes two minutes. A longer review can change the ranking. A negative result means extra work.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DSC-04`.

<!-- run-example -->
```python
def hours(adoption, handling, review):
    return 1200 * adoption * (6 - handling - review) / 60

assert hours(.25, 3, 1) == 10
assert hours(0, 1, 2) == 0
assert hours(.75, 1, 6) == -15
for name, work, review in [("rule", 3, 1), ("form", 4, 0), ("model", 1, 2)]:
    print(name, hours(.25, work, review), hours(.75, work, review))
```
```text
rule 10.0 30.0
form 10.0 30.0
model 15.0 45.0
```

</details>

## Practice

### 1. Find the break-even point

A suggested response takes one minute to produce. A manual response takes six. How long can the operator spend reviewing the suggestion before all the time savings disappear?

<details>
<summary>Check your answer</summary>

Five minutes. One minute of preparation plus five of review equals the six-minute manual baseline. At six minutes of review the new method adds work.

</details>

### 2. Choose a trial under a new constraint

Reviewers now expect four minutes per suggestion. The form owner can approve a trial this week.

1. Recalculate the model row at both adoption levels.
2. Compare the result with the form. Which would you test first?
3. Write one measurement that would make you reverse the choice.

<details>
<summary>Compare approaches</summary>

The model saves one minute per adopted case, giving five or fifteen hours. Try the form if it preserves all required details. Track follow-up minutes per request. Two extra minutes of clarification erase its expected benefit. If you calculated 45 hours again, check whether you subtracted the new review time.

</details>

## Quiz

1. A rule saves two minutes per case. Out of 600 eligible cases, half use it. How many hours are released?
   - A. 5
   - B. 20
   - C. 10

2. A new view cuts the customer’s wait by 12 minutes while the employee still works for six. How many staff minutes are released per case?
   - A. Six
   - B. Zero
   - C. Twelve

3. A form saves two minutes up front but triggers three extra minutes of follow-up per use. What changed?
   - A. There is no change in total work
   - B. The team still saves two minutes
   - C. Each use adds one minute of work

<details>
<summary>Answers and explanations</summary>

1. **C** — 300 uses times two minutes is 600 minutes, or ten hours.
2. **B** — Customer waiting and active labor have different clocks. Measure each separately.
3. **C** — Three extra minutes more than consume the two saved. Include the downstream cost.

</details>

## Interview

Take 90 seconds to defend the estimate. Award one point each for a fixed workload, explicit adoption, review time and an unmeasured cost such as maintenance.

**Handoff.** Tell the manager these are capacity estimates. Ask operators to time both routine cases and rework before committing staffing changes.

## Sources

- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md) connects a measured change to a business decision.
- [Digital Services Playbook, Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md) explains why usage and service performance both matter.

---

[← Workflow observation and decomposition](../DSC-03/README.md) · [Discovery and scope](../../topics/DSC.md) · [Scope, constraints and acceptance →](../DSC-05/README.md)
