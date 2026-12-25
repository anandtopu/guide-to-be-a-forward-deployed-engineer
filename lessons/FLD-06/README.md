# FLD-06 · Executive readout and expansion

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **30 minutes** · Builds on [FLD-02](../FLD-02/README.md)

## Scenario

A director asks whether to fund deployment to every depot. Users like the tool. The pilot reduced average handling time from nine to six minutes. The comparison group improved by one minute too. The director needs the value of an additional deployment and the remaining risk.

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

Run the example from the guide root with `python3 tools/example.py FLD-06`.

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

## Practice

Make a one-page decision note. One urgent case was missed. Include baseline, comparison, base estimate, plausible range and the next checkpoint. Then test zero misses and an up-front $2,400 integration cost. How long until the base case repays that investment?

<details>
<summary>Check your work</summary>

“Nine minutes fell to six. After the comparison adjustment we estimate 40 staff hours per month, worth $400 net if reused. At one to three minutes saved the net ranges from −$200 to $1,000. Hold expansion because an urgent case was missed. Operations will review that case and a fresh sample next Friday.”

With no misses, the base case takes six months to repay $2,400. The low case never breaks even. This range is a sensitivity check, not a confidence interval.

</details>

## Interview

Take 90 seconds. Score one point each for leading with a decision, distinguishing capacity from cash, naming the missed case and specifying what would change your answer.

**Handoff.** Ask finance to validate the hourly value and operations to sign off on safety before the next site starts.

## Sources

- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md) connects an observed change to its business meaning and a decision.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md) prompts agreement on the baseline, target, timeframe and owner.
