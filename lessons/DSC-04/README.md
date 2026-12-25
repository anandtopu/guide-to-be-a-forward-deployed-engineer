# DSC-04 · Value, feasibility and uncertainty

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Beginner · 25 minutes · Paper or optional Python 3.10+** · Builds on [DSC-03](../DSC-03/README.md).

## Scenario

After observing the queue, a manager asks how many hours the team could recover each month. A shorter wait benefits a store. Only reduced **active work** releases operator time. Keep separate estimates for those two outcomes.

## Compare the same workload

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

Repeat for 75% and for both alternatives. Check by hand or save as `value.py` and run `python3 value.py`. A negative result means more work.

Run the example from the guide root with `python3 tools/example.py DSC-04`.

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

## Practice

Spend five minutes revising the recommendation. Reviewers now expect four minutes per model suggestion. The form owner can approve a trial this week. Which change would you test? Include a measurable reason to reverse your choice.

<details>
<summary>Compare approaches</summary>

The model saves one minute per adopted case, giving five or fifteen hours. Try the form if it preserves all required details. Track follow-up minutes per request. Two extra minutes of clarification erase its expected benefit. If you calculated 45 hours again, check whether you subtracted the new review time.

</details>

## Interview

Take 90 seconds to defend the estimate. Award one point each for a fixed workload, explicit adoption, review time and an unmeasured cost such as maintenance.

**Handoff.** Tell the manager these are capacity estimates. Ask operators to time both routine cases and rework before committing staffing changes.

## Sources

- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md) connects a measured change to a business decision.
- [Digital Services Playbook, Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md) explains why usage and service performance both matter.
