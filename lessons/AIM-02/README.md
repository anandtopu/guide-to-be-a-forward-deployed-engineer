# AIM-02 · Tokens, attention and generation

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 2 of 7

**30 minutes** · Beginner · Builds on [AIM-01](../AIM-01/README.md)

**Goal.** Explain how a model chooses the next piece of text and leave room for its reply.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know simple averages and the purpose of a baseline. Use Python 3.10+ offline.

## Key idea

A **token** is a piece of text that a particular model recognizes. It can be shorter than a word. A model's **context window** limits how many tokens it can work with at once, including the answer in this exercise.

A meeting summary tool can use 100 units. The notes take 70 and the instructions take 10. If the summary needs 15, there are only 5 left for an example. Adding a second example of 8 units would push the request over budget.

## Scenario

A help desk wants a short shipping update. Long demonstrations sometimes crowd out the actual reply. Trace one generation step and allocate enough room for the answer.

### How it works

A tokenizer divides text into tokens and looks up a numeric ID for each one. An embedding maps each ID to numbers. Attention assigns weights to earlier or current positions, mixing information relevant to the current prediction. A model converts the result into scores and then a probability distribution for the next token. It repeats with the chosen token appended.

```mermaid
flowchart LR
    A[Text] --> B[Token IDs]
    B --> C[Embeddings]
    C --> D[Weighted context]
    D --> E[Next token]
    E --> B
```

The loop grows the sequence. The relative importance of the earlier tokens can change at each step. Greedy decoding chooses a most likely token. Sampling can select a less likely token from that distribution, so repeated requests can diverge.

A token ID is an address in a table. Consecutive IDs can represent unrelated pieces of text. Looking up a row gives the **embedding**, a list of learned numbers the model can calculate with.

Inside one attention calculation, the current position supplies a **query** describing what it needs. Each visible position supplies a **key** for comparison and a **value** to contribute. Higher query–key matches receive more weight. A calculation called **softmax** turns the comparison scores into positive weights that sum to one over the visible positions. The model multiplies each value by its weight and adds the results. These weights refer to input positions. The probabilities used to generate a reply refer to possible next tokens and come from a later calculation.

## Worked example

1. Give “parcel” the pair (1, 0) and “late” the pair (0, 1). Weight the first by 0.25 and the second by 0.75. Adding the weighted pairs gives (0.25, 0.75), so the second coordinate dominates.
2. For this illustration only, use those numbers directly as probabilities for “arrived” and “delayed”. A draw of 0.10 falls in the first quarter and selects “arrived”. A draw of 0.80 selects “delayed”.
3. Budget the shared window of 16 units. Subtract six for instructions, two for “parcel late” and four for the reply. Four units remain for examples.

This teaching model counts words and leaves out the extra computations that real models use to transform vectors, track word order and format messages.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-02`.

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

</details>

## Field case

### The most likely first word leads to a weaker phrase

A warehouse asks why a reply generator keeps printing “parcel delivered” when another completion looks more likely overall. **Greedy decoding** selects the highest probability at each step. To score a whole phrase, multiply the probability of its first token by the probability of its second *given the first*. Each first token changes the next prediction.

Use this invented two-token generator. It always stops after the second token.

| First token | Probability | Possible next tokens and probabilities |
| --- | --- | --- |
| parcel | 0.60 | delivered 0.51, delayed 0.49 |
| shipment | 0.40 | delayed 0.95, delivered 0.05 |

Greedy decoding takes “parcel” and then “delivered”. That path has probability 0.60 × 0.51 = 0.306. “Shipment delayed” scores 0.40 × 0.95 = 0.38. The remaining paths score 0.294 and 0.02. All four sum to one.

Exploring more paths costs extra work and can find a more probable phrase. Neither score tells us where the package is. Fetch the carrier status before drafting a customer update.

**A new output rule.** The carrier confirms a delay. If you can emit either phrase ending in “delayed”, which has the higher original score? Would starting with the greedy first token find it?

<details>
<summary>Compare the two permitted paths</summary>

“Shipment delayed” wins at 0.38 against 0.294. Starting with “parcel” discards the better path before the second decision. Both allowed phrases now agree with the record.

</details>

## Practice

### 1. Quick check

The rule chooses “arrived” for draws below 0.25 and “delayed” otherwise. If a draw is 0.20, which reply does `draw` choose? What about exactly 0.25?

<details>
<summary>Check your reasoning</summary>

The first quarter of the interval selects “arrived”. A draw of 0.25 selects “delayed” because the comparison is strictly less than 0.25.

</details>

### 2. Budget a longer reply in five minutes

1. In a copy, increase the output allowance from four to six in both the `fits` function and the final printed calculation.
2. Find the largest example size that fits. Change the two checks so the first accepts that size and the second rejects one more.
3. Rerun the example. Sketch where a real tokenizer would replace the word count and list one more source of overhead.

<details>
<summary>Check your work</summary>

The instruction and case consume eight. Six output units leave two for examples. Check `fits(2)` and reject three. If an API still truncates, count the actual model's tokens including role labels and tool definitions. Word counts break on punctuation and multilingual input.
The last line should say `example allowance 2`. The two selected words stay the same because budgeting does not change the supplied draws.

</details>

## Quiz

1. The first token has probability 0.7. Given that token, the second has probability 0.5. What probability does the model assign to the pair?
   - A. 0.70
   - B. 0.60
   - C. 0.35

2. The same prompt produces two different replies. Which observation is consistent with sampling?
   - A. Different draws can select different tokens from unchanged probabilities.
   - B. The model must have learned from the first request.
   - C. Each reply must have used a different vocabulary.

3. A window holds 40 tokens. Instructions and framing take 9, the case takes 18 and the reply needs 10. How many remain for examples?
   - A. 3
   - B. 9
   - C. 13

<details>
<summary>Answers and explanations</summary>

1. **C** — Multiply 0.7 by 0.5 because only half the paths starting with that first token continue with the specified second token.
2. **A** — Giving several tokens positive probability permits several outcomes.
3. **A** — The three commitments total 37, leaving three slots.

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
- [Transformers generation strategies](https://github.com/huggingface/transformers/blob/main/docs/source/en/generation_strategies.md#greedy-search) describes greedy selection and sampling.
- [PyTorch attention reference](https://github.com/pytorch/pytorch/blob/main/torch/nn/functional.py#L6527-L6551) shows the query and key comparison, softmax and weighted sum in order. Look at the final five lines with dropout disabled.

---

[← Machine learning and baselines](../AIM-01/README.md) · [Models and prompts](../../topics/AIM.md) · [Model choice and hosting →](../AIM-03/README.md)
