# AIM-06 · AI serving costs and routing

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 6 of 6

**30 minutes** · Intermediate · Builds on [AIM-03](../AIM-03/README.md), [SYS-01](../SYS-01/README.md)

**Goal.** Compare routing strategies using the full cost of a resolved case, including retries and staff time.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know cost per request and workload estimates. Use Python 3.10+ offline.

## Key idea

A customer may need several model calls before a problem is solved. Count those calls as expenses. Count the customer's resolved problem only once. Measuring **cost per resolution** makes the comparison meaningful when two routes take different numbers of steps.

A clinic spends $6 handling 12 messages from three patients. If only two patients' requests are resolved, each resolution costs $3. The $0.50 message average answers a different question and conceals the unfinished work.

## Scenario

A membership service closes 100 cases a day. Twenty ambiguous requests require manual review after a small model runs. Finance asks whether a second model can lower the cost per resolved case.

### How it works

Separate the original request, any retry, escalation and review. A retry repeats an attempt after a temporary failure. Escalation sends a difficult case to a more capable model. Count every billable attempt, then divide by the number of cases actually resolved.

```mermaid
flowchart LR
    A[100 cases] --> B[Small model]
    B --> C[80 resolved]
    B --> D[20 difficult]
    D --> E[Second model]
    E --> F[Remaining human review]
```

Use fictional prices in dollars per thousand tokens. Each small attempt uses 500 input and 100 output tokens at $0.02 and $0.05 respectively. The second model uses 800 input and 200 output at $0.10 and $0.20. Each human review costs $2.

Decide what counts as a resolution before comparing prices. For example, a support lead could count a case only if it stays closed for seven days. Compare two batches after both have had that long to reopen. Keep the cost of failed attempts in the numerator even when the associated cases never qualify as resolved.

Separate **shared costs** from the costs that change with routing. Both options here run the small model on the same batch. When deciding whether to add a second model, compare its total bill with the human work it saves. Include the small model again when reporting the full cost.

## Worked example

1. Divide the token counts by 1,000 to use the quoted rates. A small attempt costs 0.5 × $0.02 for input plus 0.1 × $0.05 for output, or $0.015. With 100 initial attempts and five fully billed retries, that costs $1.575.
2. Send the 20 difficult cases straight to staff. Their reviews add 20 × $2, bringing the batch to $41.575.
3. Try the second model on all 20 cases, with two extra attempts. Each attempt costs 0.8 × $0.10 plus 0.2 × $0.20, or $0.12. The 22 attempts cost $2.64. If the model resolves 15 cases, five human reviews add $10.
4. Add $1.575, $2.64 and $10 to get $14.215. Assuming all remaining cases are resolved by staff, the cost per resolution falls from $0.41575 to $0.14215.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-06`.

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

</details>

## Field case

### Find the hidden multiplier on the provider bill

A supervisor expects at most three model requests per customer case. Their application makes an initial attempt and two retries. The client library inside each attempt also retries twice on certain temporary failures. A **retry budget** caps the total extra attempts allowed for one operation.

Read this fictional trace of a single case. Each number is a distinct provider request. The provider finished processing, but the client lost each response and timed out.

| Application attempt | Provider request IDs |
| --- | --- |
| 1 | 101, 102, 103 |
| 2 | 104, 105, 106 |
| 3 | 107, 108, 109 |

Three attempts at each layer multiply to nine. Assume finance verifies that each completed request costs $0.04. That unresolved case consumed $0.36 before staff stepped in. A timeout alone cannot establish whether a request was billed. Reconcile provider usage against request IDs.

Let one layer own retries, with three total attempts and a case deadline. After that, route to staff. Shortening the wait can increase manual reviews, so measure both charges together.

**Finance changes the limit.** The library stays at two retries. The application may spend at most $0.20 per case on model requests. How many complete application attempts can it allow in the worst case?

<details>
<summary>Check both levels of the budget</summary>

One. A fully retried application attempt costs 3 × $0.04 = $0.12. Two could consume $0.24. To use the remaining $0.08 safely, the application would need control over the individual provider attempts.

</details>

## Practice

### 1. Quick check

Why does the small model have 105 billed attempts but only 100 incoming cases?

<details>
<summary>Check your reasoning</summary>

Five retries consume tokens on existing cases. They add cost without creating five new customer problems.

</details>

### 2. Find the break-even point in five minutes

1. Use the second model's token prices and 22 attempts to calculate its total charge.
2. Compare `routed(1)` and `routed(2)` to `direct`. Write the smallest number of reviews that must be avoided to save money.
3. Keep the expense of `routed(15)` fixed but assume ten cases reopen. Divide by the remaining resolutions and explain the change.

<details>
<summary>Check your work</summary>

The second stage costs $2.64. Two avoided reviews save $4 and beat that charge. At 90 resolutions, $14.215 / 90 is about $0.158 per resolution. A surprisingly low figure often means dividing by attempts or omitting staff.
A single small attempt costs $0.015. Counting only the original 100 attempts would omit $0.075. In the reopened-case calculation the work already took place, so its cost stays in the numerator.

</details>

## Quiz

1. A service permits one retry. Each service attempt calls a client that permits two retries. What is the maximum number of provider requests for one case?
   - A. Three
   - B. Five
   - C. Six

2. An additional model costs $5 per batch. Each avoided review saves $2. What is the minimum number of reviews it must prevent for a strict saving?
   - A. Five
   - B. Two
   - C. Three

3. What could make a cheaper model call increase cost per resolution?
   - A. Shorter outputs with unchanged quality
   - B. More retries and human interventions
   - C. Lower input rates with unchanged demand

<details>
<summary>Answers and explanations</summary>

1. **C** — The service can run twice. Each run may issue an initial request plus two more, giving 2 × 3 = 6.
2. **C** — Two save $4. Three save $6, which covers the extra $5 with $1 left.
3. **B** — Extra attempts and staff time can outweigh the lower unit price.

</details>

## Interview

**Two minutes.** A provider offers free retries. What else could make escalation unattractive? Score one point for each item.

- Show both token rates.
- Name a latency or quality risk.
- Specify how reopened cases affect resolution counts.

## Handoff

Ask finance to verify billable usage. Support should track reopens and handling time alongside cost before changing routing.

## Sources

- [OpenAI Python client](https://github.com/openai/openai-python/blob/main/README.md#retries) documents automatic retry behavior that can increase attempt counts.
- [Azure production guidance](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/productionizing.md) relates capacity to token demand and discusses handling short bursts.

---

[← Context management and fallback](../AIM-05/README.md) · [Models and prompts](../../topics/AIM.md) · [Choose another topic →](../../README.md#learn-by-topic)
