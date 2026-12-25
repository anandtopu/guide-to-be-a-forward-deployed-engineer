# EVA-05 · Online experiments and drift

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · EVA-02, OPS-06**. Know how to select evaluation cases and monitor a live service. Use Python 3.10+ offline.

## Scenario

A retailer wants to test a returns assistant during a sale. During ordinary weeks 10% of messages require a damaged-goods inspection. This week the mix looks different. Plan a trial that can stop safely.

## How it works

A shadow run predicts alongside the current service without changing customer outcomes. A randomized trial exposes selected customers to the candidate and compares them with a concurrent control. Assign whole accounts so one customer sees a consistent experience across repeat visits.

```mermaid
flowchart LR
    A[Shadow with writes disabled] --> B[Review misses and case mix]
    B --> C[Ten percent trial]
    C --> D[Expand to half]
    C --> E[Roll back on safety breach]
    B --> F[Hold on distribution change]
```

Draft a local policy. Any missed mandatory inspection triggers rollback during exposure. A shift of ten percentage points or more in inspection share pauses expansion. The on-call support lead owns the switch. These invented thresholds require customer agreement.

## Worked example

1. Randomly assign ten of 100 accounts to an initial trial using a reproducible shuffle. Keep that group when expanding to fifty. Save the actual assignments in production.
2. Compare synthetic windows with a baseline of ten inspection cases per hundred. Require at least one complete observation window and a safety review before changing exposure.

Run the example from the guide root with `python3 tools/example.py EVA-05`.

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

## Practice

Spend five minutes. Double the observation window. Calculate the decision for 39 and 40 inspection cases with zero misses. Choose one benefit metric to compare across groups.

<details>
<summary>Check your work</summary>

39/200 is 19.5%, a 9.5-point shift. Review expansion. At 40/200 the shift reaches ten points, so hold. Compare completed returns per eligible account with uncertainty intervals. A shifted mix alone cannot establish that the model caused harm.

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
