# FLD-06 · Executive readout and expansion

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 6 of 8

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [FLD-02](../FLD-02/README.md)

**Goal.** Present a business decision using measured results, likely costs and a reason to stop.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

**Released capacity** means time a team can use for other work. **Cash savings** require an actual drop in spending. If a clerk saves an hour and helps more customers on the same salary, that can be valuable even though payroll stays the same.

Give a budget owner both the estimate and the condition behind it. “We could handle 30 more requests if we can move the saved time to the busy shift” is a claim someone can test.

Keep three lines in your estimate. The first converts time into potential value. The second subtracts recurring expenses to get the **monthly net value**. The third lists one-time setup costs. With $500 of monthly value, $300 of monthly costs and a $1,000 installation, the net is $200 a month. Five full months at that rate recover the setup cost. A three-month contract would end too early. Ask how long the customer expects to use the system and whether usage will take time to grow.

## Scenario

A director asks whether to fund deployment to every depot. Users like the tool. The pilot reduced average handling time from nine to six minutes. The comparison group improved by one minute too. The director needs the value of an additional deployment and the remaining risk.

## Worked example

```mermaid
flowchart TD
    A[Adjust for comparison group] --> B[Estimate monthly capacity released]
    B --> C[Subtract ongoing cost]
    C --> D{Safety and economic checks pass?}
    D -->|No| E[Hold and investigate]
    D -->|Yes| F[Request limited expansion]
```

1. Use two minutes per case as the estimated relative gain. At 1,200 cases a month, one minute per case equals 20 hours. The estimate covers all cases, so do not apply adoption a second time.
2. Value an hour of released capacity at $30. It only creates value if staff can redeploy that time. Subtract $800 monthly running costs.
3. The pilot agreement requires positive value and zero missed urgent cases. Vary time saved before making a recommendation.

At two minutes saved per case, the pilot frees 40 hours. At $30 per hour that is $1,200 of potential capacity. After $800 in costs, the estimated gain is $400 a month. One missed urgent case still blocks expansion. Show the director both results.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py FLD-06`.

<!-- run-example -->
```python
def decision(minutes, misses):
    capacity = 1200 * minutes / 60
    net = capacity * 30 - 800
    return int(net), "expand one site" if net > 0 and misses == 0 else "hold"

assert decision(2, 0) == (400, "expand one site")
assert decision(2, 1) == (400, "hold")
for minutes in [1, 2, 3]:
    print(minutes, decision(minutes, 1))
```

```text
1 (-200, 'hold')
2 (400, 'hold')
3 (1000, 'hold')
```

</details>

## Field case

### Finance asks which shift can actually use the hours

A follow-up pilot clears the urgent-case check. The original estimate releases 40 hours a month at $30 per hour. The finance director asks, “Can we cover the Saturday queue with those hours?”

A **sensitivity check** changes one assumption and recomputes the decision. Ask the roster planner where the saved minutes occur. In this fictional month the planner finds 24 hours on shifts with a waiting queue. The other 16 fall in quiet periods with no work that can move between shifts.

| Planning assumption | Usable hours | Monthly value after $800 operating cost |
| --- | ---: | ---: |
| All saved time can be reused | 40 | $1,200 − $800 = $400 |
| Current roster | 24 | $720 − $800 = −$80 |

The original timing evidence still holds. Its financial interpretation changed. Funding a full rollout now would assume the team can rearrange work it has yet to identify.

**Decision request.** “Approve one week of schedule testing. The roster lead will document tasks that fit the released time. Finance will review the result before the next depot starts.”

**The planner finds five additional usable hours a month** but coordination costs another $100 monthly. Does this clear the positive-value condition?

<details>
<summary>Recalculate before recommending expansion</summary>

Twenty-nine hours are worth $870. Monthly cost rises to $900, leaving a $30 shortfall. Hold expansion. At $30 per hour, even 30 usable hours would only cover the cost. The agreement requires a positive margin.

</details>

## Practice

### 1. Check the investment threshold

Running costs are $800 a month and usable staff time is valued at $30 per hour. Find the minimum number of whole hours that covers costs. Check both sides of the threshold.

<details>
<summary>Check your answer</summary>

At 26 hours the value is $780, which is $20 short. At 27 hours it is $810. The smallest whole number is 27, assuming every hour can be reused.

</details>

### 2. Make an expansion decision

1. Write the first line of your decision note. One urgent case was missed.
2. Add the baseline, comparison, base estimate, plausible range and a named next checkpoint.
3. Consider a different pilot with zero misses and a $2,400 up-front cost. Calculate how long the base case would take to repay the investment.

<details>
<summary>Check your work</summary>

“Nine minutes fell to six. After the comparison adjustment we estimate 40 staff hours per month, worth $400 net if reused. At one to three minutes saved the net ranges from −$200 to $1,000. Hold expansion because an urgent case was missed. Operations will review that case and a fresh sample next Friday.”

With no misses, the base case takes six months to repay $2,400. The low case never breaks even. This range is a sensitivity check, not a confidence interval.

</details>

## Quiz

1. A pilot saves three minutes and a comparison site saves one. Which number should you use as the estimated extra improvement?
   - A. Three minutes
   - B. Two minutes
   - C. Four minutes

2. The project creates $400 of estimated monthly value after costs. An urgent case was missed. What does the agreement require?
   - A. Hold expansion and investigate the miss
   - B. Cover the miss with a larger value estimate
   - C. Scale to every site

3. What would justify reporting actual cash savings rather than additional capacity?
   - A. A shift plan that assigns the released time to more reviews
   - B. A modeled reduction in staffing hours valued at the current wage
   - C. Verified lower overtime payments attributable to the change

<details>
<summary>Answers and explanations</summary>

1. **B** — The comparison site suggests that one minute may have been saved without the pilot.
2. **A** — The agreement makes safety an independent condition.
3. **C** — A reduction in payments is a spending change. Faster work alone does not establish one.

</details>

## Interview

Take 90 seconds. Score one point each for leading with a decision, distinguishing capacity from cash, naming the missed case and specifying what would change your answer.

**Handoff.** Ask finance to validate the hourly value and operations to sign off on safety before the next site starts.

## Sources

- [U.S. Digital Services Playbook, Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md#checklist) asks the product owner to document estimated costs and funding sources.
- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md#L5-L10) connects an observed change to its business meaning and a decision.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md#L5-L13) prompts agreement on the baseline, target, timeframe and owner.

---

[← Product feedback and reusable patterns](../FLD-05/README.md) · [Customer delivery](../../topics/FLD.md) · [Engagement economics and statements of work →](../FLD-07/README.md)
