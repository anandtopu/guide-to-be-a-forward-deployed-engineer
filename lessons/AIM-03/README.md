# AIM-03 · Model choice and hosting

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 3 of 6

**30 minutes** · Intermediate · Builds on [AIM-02](../AIM-02/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Select a hosting option that meets every customer requirement and explain why a cheaper option can fail.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know token budgets and customer data boundaries. Use Python 3.10+ offline.

## Key idea

Hosting determines where software runs and who looks after it. A **managed endpoint** is a service you call while a provider operates it. A model license describes permitted uses. Each needs its own review.

A school may approve a server in its building but download a model licensed only for research. A paid tutoring service still needs permission for commercial use. A server's location cannot answer that licensing question.

## Scenario

An insurer wants to sort incoming claims. Policy text must stay on approved infrastructure. Procurement needs a shortlist by Friday. A managed endpoint, a small laptop model and a larger model on rented private hardware are available for comparison.

### How it works

**Weights** are the numbers learned during training. An **open-weight** model makes those numbers available for download under its license. **Local** describes where computation runs. A model can be both. Check the actual license for commercial use and review retention, logging and network paths separately.

```mermaid
flowchart LR
    A[Ten fixed cases] --> B[Score each option]
    B --> C[Privacy and license checks]
    C --> D[Quality and latency checks]
    D --> E[Compare eligible costs]
```

All entries below are simulated. The managed option lacks residency approval, meaning the customer has yet to approve where its data would be processed or stored. The other two have hypothetical local approvals. Only the laptop and managed licenses have cleared review. Dollar costs include an assumed share of hosting and staff time for ten requests. No benchmark or vendor quote is implied.

Running a trained model on a new claim is called **inference**. Trace one inference from the adjuster’s screen to the answer. The application sends claim text to a server, waits for capacity, runs the model and returns a prediction. A logging service might keep another copy of the text. Include that service when checking where data travels.

Record the exact model version, input format and generation settings for each trial. If the laptop uses a smaller model, a quality difference could come from the model itself. To isolate the effect of hosting, run the same model and settings on each eligible host.

## Worked example

Use the same ten claims for every option. The reference labels are `1100101010`, where 1 means an adjuster must review the claim and 0 means routine handling. The laptop predicts `1100101011`. Only the last decision differs, so it gets nine right.

Require at least nine correct answers, a maximum observed delay of 800 ms and both approvals.

| Option | Correct | Slowest reply | Cost per ten | Decision |
| --- | --- | --- | --- | --- |
| Managed | 10 | 350 ms | $0.12 | Hold for residency approval |
| Laptop | 9 | 720 ms | $0.18 | Eligible for pilot |
| Private | 10 | 500 ms | $0.31 | Hold for license approval |

Only the laptop meets every condition. The managed option costs less, but the customer has yet to approve where its data would go.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-03`.

<!-- run-example -->
```python
truth = "1100101010"
# predictions, residency, license, worst ms, dollars per ten
options = {
    "managed": ("1100101010", False, True, 350, 0.12),
    "laptop":  ("1100101011", True, True, 720, 0.18),
    "private": ("1100101010", True, False, 500, 0.31),
}

def assess(pred, resident, licensed, ms, cost):
    correct = sum(a == b for a, b in zip(pred, truth, strict=True))
    allowed = resident and licensed and correct >= 9 and ms <= 800
    return correct, allowed, cost

for name, row in options.items():
    print(name, *assess(*row))
assert assess(*options["laptop"])[1]
assert not assess(*options["private"])[1]
```
```text
managed 10 False 0.12
laptop 9 True 0.18
private 10 False 0.31
```

</details>

## Field case

### A fast laptop meets the morning queue

An insurer gives you a fictional arrival log. Three claims arrive at the same instant when a branch opens. Each takes 320 ms of compute on a warm laptop. A **worker** here is an independent slot that handles one request at a time. Every reply must arrive within 800 ms of submission.

With one slot and no other overhead, draw the queue.

| Claim | Waiting time | Processing time | Reply after submission |
| --- | --- | --- | --- |
| A | 0 ms | 320 ms | 320 ms |
| B | 320 ms | 320 ms | 640 ms |
| C | 640 ms | 320 ms | 960 ms |

The third claim fails even though the model itself never takes more than 320 ms. Two independent slots could finish A and B together, then C at 640 ms. Two processes sharing one processor may slow each other down. Replay the burst on approved hardware and measure from the branch client before pricing a second device.

**A new network path.** An approved remote host has two independent slots at the same speed. Each request also spends 100 ms traveling each way, outside the worker. Does the burst fit? Find the largest round-trip delay that would work.

<details>
<summary>Trace the final reply</summary>

C arrives at the host at 100 ms, starts at 420 ms, finishes at 740 ms and reaches the branch at 840 ms. The round trip can consume at most 800 − 640 = 160 ms.

</details>

## Practice

### 1. Quick check

The private option gets all ten answers right in the original table. Why does it fail?

<details>
<summary>Check your reasoning</summary>

Its commercial license has not cleared review. The eligibility calculation requires every condition to hold.

</details>

### 2. Revisit the shortlist in five minutes

1. Give the private option license approval and change the laptop's worst delay from 720 to 900 ms in a copy of `options`.
2. Predict which eligibility flags will change. Adjust the two assertions to check the revised decision, then run the copy.
3. Recommend one option and name a performance measurement you still need before purchase.

<details>
<summary>Check your work</summary>

Only private hosting passes, at $0.31 per batch. A ranking by accuracy alone would still admit the unapproved endpoint. Investigate slower laptop runs by separating initial loading from repeated requests. Retest with realistic concurrency and input lengths.
The laptop assertion should now check `not assess(*options["laptop"])[1]`. The private assertion should check `assess(*options["private"])[1]`.

</details>

## Quiz

1. A managed model costs half as much but lacks required residency approval. How should you classify it?
   - A. Pending approval and ineligible for this pilot
   - B. Eligible if ten cases pass
   - C. Eligible if responses are fast

2. Why should prediction lists follow the same case order as the labels?
   - A. The fastest responses should appear first.
   - B. Sorting predictions by label removes duplicate cases.
   - C. Each comparison must pair the prediction with its own case.

3. Three claims arrive together. Two independent workers each take 300 ms per claim. Ignoring other overhead, when does the last claim finish?
   - A. 300 ms
   - B. 600 ms
   - C. 900 ms

<details>
<summary>Answers and explanations</summary>

1. **A** — The customer made data location a condition of use.
2. **C** — Misaligned rows can reward incorrect answers and punish correct ones.
3. **B** — The first two requests finish together after 300 ms. The third then needs another 300 ms.

</details>

## Interview

**Two minutes.** An executive wants the cheapest provider. The security reviewer asks where prompts are logged. Respond to both. Score one point for each item.

- State a measurable quality floor.
- Keep the two approval checks separate.
- Name missing operational evidence.

## Handoff

Recommend a controlled laptop pilot under the original assumptions. Have procurement verify terms and operations measure real response times and utilization before purchase.

## Sources

- [Microsoft model comparison](https://github.com/microsoft/generative-ai-for-beginners/blob/main/02-exploring-and-comparing-different-llms/README.md#L64-L70) distinguishes provider terms, artifact availability and deployment control.
- [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/README.md) illustrates how a single inference runtime can support local and cloud hardware.
- [Azure load testing](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/productionizing.md#load-testing) shows how to test a running application under concurrent demand.

---

[← Tokens, attention and generation](../AIM-02/README.md) · [Models and prompts](../../topics/AIM.md) · [Prompt design and structured responses →](../AIM-04/README.md)
