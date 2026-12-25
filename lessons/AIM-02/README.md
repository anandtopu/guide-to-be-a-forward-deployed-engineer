# AIM-02 · Tokens, attention and generation

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 30 minutes · AIM-01**. Know simple averages and the purpose of a baseline. Use Python 3.10+ offline.

## Scenario

A help desk wants a short shipping update. Long demonstrations sometimes crowd out the actual reply. Trace one generation step and allocate enough room for the answer.

## How it works

A tokenizer turns text into IDs. An embedding maps each ID to numbers. Attention assigns weights to earlier or current positions, mixing information relevant to the current prediction. A model converts the result into scores and then a probability distribution for the next token. It repeats with the chosen token appended.

```mermaid
flowchart LR
    A[Text] --> B[Token IDs]
    B --> C[Embeddings]
    C --> D[Weighted context]
    D --> E[Next token]
    E --> B
```

The loop grows the sequence. Greedy decoding chooses a most likely token. Sampling can select a less likely token from that distribution, so repeated requests can diverge.

## Worked example

1. Simulate the final two words of a prompt. Give “late” three times the weight of “parcel”. Predict which embedding coordinate will dominate.
2. Use invented weights, a two-token vocabulary for the reply and a shared window of 16 units. This teaching model counts words and omits learned projections, position information and extra message overhead.

Run the example from the guide root with `python3 tools/example.py AIM-02`.

<!-- run-example -->
```python
words = "parcel late".split()
ids = [{"parcel": 0, "late": 1}[w] for w in words]
table = [(1, 0), (0, 1)]
vectors = [table[i] for i in ids]
weights = [0.25, 0.75]
context = [sum(w * v[j] for w, v in zip(weights, vectors))
           for j in range(2)]
assert context == [0.25, 0.75]
# Treat these normalized coordinates as toy probabilities.
def draw(u):
    return "arrived" if u < context[0] else "delayed"

def fits(examples):
    return 6 + len(words) + examples + 4 <= 16

assert fits(4) and not fits(5)
print(ids, context)
print(draw(0.1), draw(0.8))
print("example allowance", 16 - 6 - len(words) - 4)
```
```text
[0, 1] [0.25, 0.75]
arrived delayed
example allowance 4
```

## Practice

In five minutes, reserve six output units instead of four and adjust the two boundary tests. Sketch where a real tokenizer would enter the estimate.

<details>
<summary>Check your work</summary>

The instruction and case consume eight. Six output units leave two for examples. Check `fits(2)` and reject three. If an API still truncates, count the actual model's tokens including role labels and tool definitions. Word counts break on punctuation and multilingual input.

</details>

## Interview

**Two minutes.** Why can two replies differ? What changes when the prompt doubles? Score one point for each item.

- Trace one token through attention.
- Contrast fixed selection with sampling.
- Reserve generation space before adding examples.

## Handoff

Ask the platform owner to measure real formatted prompt lengths and truncations. These invented probabilities illustrate variability and cannot establish shipping status.

## Sources

- [OpenAI tiktoken](https://github.com/openai/tiktoken/blob/main/README.md) documents model-specific encodings and byte-pair tokenization.
- [Hugging Face course](https://github.com/huggingface/course/blob/main/chapters/en/chapter1/4.mdx) introduces attention layers and transformer architectures.
- [Transformers generation strategies](https://github.com/huggingface/transformers/blob/main/docs/source/en/generation_strategies.md) describes greedy selection and sampling.
