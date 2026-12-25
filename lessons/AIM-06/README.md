# AIM-06 · AI serving costs and routing

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · AIM-03, SYS-01**. Know cost per request and workload estimates. Use Python 3.10+ offline.

## Scenario

A membership service closes 100 cases a day. Twenty ambiguous requests require manual review after a small model runs. Finance asks whether a second model can lower the cost per resolved case.

## How it works

Separate the original request, any retry, escalation and review. A retry repeats an attempt after a transient failure. Escalation sends a difficult case to a more capable model. Count every billable attempt, then divide by the number of cases actually resolved.

```mermaid
flowchart LR
    A[100 cases] --> B[Small model]
    B --> C[80 resolved]
    B --> D[20 difficult]
    D --> E[Second model]
    E --> F[Remaining human review]
```

Use fictional prices in dollars per thousand tokens. Each small attempt uses 500 input and 100 output tokens at $0.02 and $0.05 respectively. The second model uses 800 input and 200 output at $0.10 and $0.20. Each human review costs $2.

## Worked example

1. Calculate a single small attempt by hand. Five retries have full billable usage in this simulation.
2. Compare sending twenty cases straight to staff with escalating all twenty. Assume the second model resolves fifteen and has two extra attempts. Humans resolve all remaining cases.

Run the example from the guide root with `python3 tools/example.py AIM-06`.

<!-- run-example -->
```python
def bill(attempts, inputs, outputs, in_price, out_price):
    return attempts * (inputs * in_price + outputs * out_price) / 1000

small = bill(105, 500, 100, 0.02, 0.05)
large = bill(22, 800, 200, 0.10, 0.20)

def routed(solved):
    if not 0 <= solved <= 20:
        raise ValueError("invalid resolution count")
    return small + large + (20 - solved) * 2

direct = small + 20 * 2
for total in (direct, routed(15)):
    print(f"batch ${total:.3f}, per resolution ${total/100:.5f}")
assert abs(small - 1.575) < 1e-9
assert routed(1) > direct and routed(2) < direct
```
```text
batch $41.575, per resolution $0.41575
batch $14.215, per resolution $0.14215
```

## Practice

Spend five minutes finding the minimum number of reviews the second model must save. Recalculate if the escalated path resolves only 90 cases in total while costs stay unchanged.

<details>
<summary>Check your work</summary>

The second stage costs $2.64. Two avoided reviews save $4 and beat that charge. At 90 resolutions, $14.215 / 90 is about $0.158 per resolution. A surprisingly low figure often means dividing by attempts or omitting staff.

</details>

## Interview

**Two minutes.** A provider offers free retries. What else could make escalation unattractive? Score one point for each item.

- Show both token rates.
- Name a latency or quality risk.
- Specify how reopened cases affect resolution counts.

## Handoff

Ask finance to verify billable usage. Support should track reopens and handling time alongside cost before changing routing.

## Sources

- [OpenAI Python client](https://github.com/openai/openai-python/blob/main/README.md) documents automatic retry behavior that can increase attempt counts.
- [Azure production guidance](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/productionizing.md) relates capacity to token demand and discusses handling short bursts.
