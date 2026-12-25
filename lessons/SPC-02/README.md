# SPC-02 · Model adaptation and fine-tuning

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Advanced · 40 minutes · AIM-04, EVA-02**. Know extraction contracts and held-out evaluation. Use Python 3.10+ offline.

## Scenario

A distributor wants a model trained on every product manual. Two problems motivate the request. Yesterday's warranty change is missing from answers. Even with the correct warranty supplied, the assistant sometimes omits the required unit.

## How it works

A prompt example demonstrates the desired format. Retrieval supplies current facts. Supervised fine-tuning trains behavior using input and target-output pairs. A low-rank adapter learns a smaller set of changes that can be attached to a fixed base model.

```mermaid
flowchart LR
    A[Inspect failure] --> B[Current fact missing]
    A --> C[Wrong format with correct fact]
    B --> D[Retrieve approved revision]
    C --> E[Examples and validation]
    E --> F[Trial adapter if errors persist]
```

Keep changing policies in a versioned source. First give the model one explicit example, such as “12 months” becoming `{"duration":12,"unit":"months"}`. Validate every result. Consider training only if consistent residual errors justify maintenance and evaluation costs.

## Worked example

1. Hold out ten product families. Keep the same approved facts and base model for both conditions. The flags below are fictional human checks of format and factual correctness for each response.
2. Require a format improvement with no previously correct fact lost. Estimate adapter cost as four GPU hours at $3 plus two review hours at $40. No training occurs.

Run the example from the guide root with `python3 tools/example.py SPC-02`.

<!-- run-example -->
```python
examples = ("1111111000", "1111111110")
adapter = ("1111111110", "1111111101")

def compare(old, new):
    gain = new[0].count("1") - old[0].count("1")
    lost = [i for i, (a, b) in enumerate(zip(old[1], new[1], strict=True), 1)
            if a == "1" and b == "0"]
    return gain, lost, "trial" if gain > 0 and not lost else "hold"

print("setup dollars", 4 * 3 + 2 * 40)
print(compare(examples, adapter))
assert compare(examples, adapter) == (2, [9], "hold")
assert compare(examples, (adapter[0], examples[1]))[2] == "trial"
assert compare(examples, examples)[2] == "hold"
```
```text
setup dollars 92
(2, [9], 'hold')
```

## Practice

Take eight minutes. Explain why comparing only aggregate factual accuracy misses the regression. Design one training pair and one held-out pair from different families. Budget $0.02 per request for 1,000 trial requests.

<details>
<summary>Check your work</summary>

Both methods get nine facts right. Family nine regresses while ten improves. A training pair could normalize “two years” to an integer and unit. Reserve another family's “18 months” for testing. Trial cost adds $20 to $92, excluding storage and operations.

</details>

## Interview

**Two minutes.** The warranty changes daily. What do you version and how do you recover? Score one point for each item.

- Separate knowledge from formatting.
- Preserve unseen families.
- Disable the adapter on factual regression.

## Handoff

Keep the example-based path and current retrieval source. The model owner should investigate family nine and record the base, adapter and index versions before retrying.

## Sources

- [Microsoft fine-tuning lesson](https://github.com/microsoft/generative-ai-for-beginners/blob/main/18-fine-tuning/README.md) compares prompting, retrieval and model adaptation.
- [Hugging Face TRL guide](https://github.com/huggingface/trl/blob/main/docs/source/sft_trainer.md) documents supervised prompt and completion pairs.
- [Microsoft LoRA](https://github.com/microsoft/LoRA/blob/main/README.md) illustrates adding trainable low-rank matrices to a model.
