# AIM-03 · Model choice and hosting

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · AIM-02, SEC-01**. Know token budgets and customer data boundaries. Use Python 3.10+ offline.

## Scenario

An insurer wants intake triage. Policy text must stay on approved infrastructure. Procurement needs a shortlist by Friday. A managed endpoint, a small laptop model and a larger model on rented private hardware are available for comparison.

## How it works

**Open weights** describe access to model parameters. **Local** describes where computation runs. A model can be both. Check the actual license for commercial use and review retention, logging and network paths separately.

```mermaid
flowchart LR
    A[Ten fixed cases] --> B[Score each option]
    B --> C[Privacy and license checks]
    C --> D[Quality and latency checks]
    D --> E[Compare eligible costs]
```

All entries below are simulated. The managed option lacks a residency approval. The other two have hypothetical local approvals. Only the laptop and managed licenses have cleared review. Dollar costs include an assumed share of hosting and staff time for ten requests. No benchmark or vendor quote is implied.

## Worked example

1. Read the ten binary labels. Each position is one case shared across all predictions.
2. Apply a floor of nine correct and a maximum observed delay of 800 ms. A single failed requirement removes an option even if it wins on cost.

Run the example from the guide root with `python3 tools/example.py AIM-03`.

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

## Practice

Take five minutes. Assume private hosting receives a signed license review while laptop latency rises to 900 ms. Update the data and both eligibility assertions. Prepare a recommendation.

<details>
<summary>Check your work</summary>

Only private hosting passes, at $0.31 per batch. A ranking by accuracy alone would still admit the unapproved endpoint. Investigate slower laptop runs by separating initial loading from repeated requests. Retest with realistic concurrency and input lengths.

</details>

## Interview

**Two minutes.** An executive wants the cheapest provider. The security reviewer asks where prompts are logged. Respond to both. Score one point for each item.

- State a measurable quality floor.
- Keep the two approval checks separate.
- Name missing operational evidence.

## Handoff

Recommend a controlled laptop pilot under the original assumptions. Have procurement verify terms and operations measure real response times and utilization before purchase.

## Sources

- [Microsoft model comparison](https://github.com/microsoft/generative-ai-for-beginners/blob/main/02-exploring-and-comparing-different-llms/README.md) distinguishes provider terms, artifact availability and deployment control.
- [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/README.md) illustrates how a single inference runtime can support local and cloud hardware.
