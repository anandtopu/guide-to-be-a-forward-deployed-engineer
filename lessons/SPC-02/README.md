# SPC-02 · Model adaptation and fine-tuning

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 2 of 5

**40 minutes** · Advanced · Builds on [AIM-04](../AIM-04/README.md), [EVA-02](../EVA-02/README.md)

**Goal.** Choose between updating the evidence, improving examples and training a model, then test for regressions.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know extraction contracts and held-out evaluation. Use Python 3.10+ offline.

## Key idea

Model adaptation changes how a model responds. Before spending money on training, separate a missing fact from a recurring mistake in applying a known rule. A **regression** is a case that used to pass and now fails.

A library assistant gives last month's closing time. Supply the current calendar first. If the time is correct but users need it in a 24-hour format, show a conversion example and validate the result. Those two errors call for different fixes.

**Fine-tuning** updates model parameters from examples of desired behavior. A common approach called LoRA freezes the existing weights and learns a smaller adjustment in selected layers, reducing the number of trainable parameters. Both approaches encode patterns from a particular training set. For a changing policy, retrieving the approved version at request time lets the team update a document and verify its date without retraining.

## Scenario

A distributor wants a model trained on every product manual. Two problems motivate the request. Yesterday's warranty change is missing from answers. Even with the correct warranty supplied, the assistant sometimes omits the required unit.

### How it works

A prompt example demonstrates the desired format. Retrieval supplies current facts. Supervised fine-tuning trains behavior using input and target-output pairs. A low-rank adapter is a small set of additional model weights. It learns changes while the original model weights stay fixed.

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

Hold out ten product families. Keep the same approved facts and base model for both conditions. Each position in these simulated human judgments represents one family, numbered from 1 on the left. A 1 means correct and a 0 means incorrect.

| Method | Format | Facts |
| --- | --- | --- |
| Prompt examples | `1111111000` | `1111111110` |
| Adapter | `1111111110` | `1111111101` |

1. Require better formatting with no previously correct fact lost. Formatting improves from seven to nine correct families. Compare the ninth position in the facts column. It changes from 1 to 0, so hold the trial even though family ten improved.
2. Estimate setup cost. Four GPU hours at $3 per hour cost $12. Two review hours at $40 per hour add $80, bringing the total to $92. No training occurs.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SPC-02`.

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

</details>

## Field case

### Which labeling mistakes are worth training on?

A facilities team routes maintenance notes into trades. In a development sample, “water under the electrical panel” goes to plumbing. The handbook reserves this combination for urgent electrical review. Two labelers disagree because one follows the symptom and the other follows the risk.

A **supervised example** pairs the text available at decision time with the desired response. Agree on the rule with the duty engineer before creating examples. Keep the same work order and its follow-up messages in one data split. Otherwise a model could see a near copy of the test case during training.

Compare two frozen candidates on 200 separate, previously unseen jobs. Twenty require urgent review.

| Candidate | Correct routes | Urgent jobs missed |
| --- | --- | --- |
| Prompt with worked examples | 180 | 1 |
| Fine-tuned model | 189 | 3 |

Overall accuracy improves from 90% to 94.5%. Urgent recall, the fraction of true emergencies caught, falls from 19/20 to 17/20. The team requires no increase in urgent misses on this set. Keep manual review and examine the disagreements before expanding.

**Investigate a suspicious score.** A proposed training export includes a field named `final_trade`, filled in after the technician closes the job. Where can you use it?

<details>
<summary>Identify the information available at prediction time</summary>

Use it as evidence when preparing reviewed target labels, subject to the agreed urgency rule. Exclude it from the input. Evaluate with exactly the fields that exist when a new job arrives. Reserve fresh cases for the next release decision after tuning on these errors.

</details>

## Practice

### 1. Quick check

How many product families gain correct formatting in the example?

<details>
<summary>Check your reasoning</summary>

The original format string has seven successes and the adapter has nine. Two additional families now pass the format check.

</details>

### 2. Design a comparison in eight minutes

1. Mark where each method got the facts right in the two factual score strings. List one gain and one loss that an overall accuracy figure hides.
2. Write an input and expected output for one training family. Reserve a different family as a test with the same format and a different duration. Keep it out of development.
3. Budget 1,000 trial requests at $0.02 each on top of the setup cost. State whether to proceed and which failure would force you to disable the adapter.

<details>
<summary>Check your work</summary>

Both methods get nine facts right. Family nine regresses while ten improves. A training pair could normalize “two years” to an integer and unit. Reserve another family's “18 months” for testing. Trial cost adds $20 to $92, excluding storage and operations.
Total estimated spend is $112. The original hold decision stands because a previously correct fact changed. One possible training target for “two years” is `{"duration":2,"unit":"years"}`. A test target for “18 months” is `{"duration":18,"unit":"months"}`.

</details>

## Quiz

1. A model learns from work orders that include the trade assigned after each job closed. Which evaluation most closely resembles routing a new order?
   - A. Include the final trade in the input because it is accurate
   - B. Test on unseen jobs with only intake fields and use reviewed outcomes as labels
   - C. Test on an earlier message from each training order

2. Why reserve entire product families for evaluation?
   - A. It tests whether the behavior transfers beyond families seen during training.
   - B. It guarantees the test distribution will exactly match live traffic.
   - C. It reduces the time needed to label training data.

3. The team must preserve every previously correct fact. Formatting improves and nine of ten product families still get correct answers. What would block the trial?
   - A. A previously correct family now has a factual error.
   - B. The format and factual score strings have equal length.
   - C. The same family remains incorrect and every earlier success is preserved.

<details>
<summary>Answers and explanations</summary>

1. **B** — Only intake fields are available at prediction time. Keeping related messages together also reduces leakage between training and evaluation.
2. **A** — Similar examples from one family can otherwise make memorization look like generalization.
3. **A** — The policy protects individual correct facts as well as the total.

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

---

[← Inference performance and GPU sizing](../SPC-01/README.md) · [Specialist systems](../../topics/SPC.md) · [Voice and real-time interaction →](../SPC-03/README.md)
