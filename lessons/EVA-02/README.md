# EVA-02 · Representative evaluation sets

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 2 of 5

**35 minutes** · Intermediate · Builds on [EVA-01](../EVA-01/README.md), [AIM-01](../AIM-01/README.md)

**Goal.** Create a small labeled test set that covers routine, rare and ambiguous requests and record how you settled disagreements.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know confusion counts and why test cases must stay separate. Use Python 3.10+ offline.

## Key idea

An evaluation set is a collection of cases with expected outcomes. A **held-out** set stays separate while the team develops the solution. A **labeling guide** tells different reviewers how to assign the same categories consistently.

A parking team marks “gate stuck open” as a fault. One reviewer also marks “gate opens slowly” as a fault while another considers it normal. Timing the gate and agreeing on a threshold gives reviewers a shared rule for future cases.

## Scenario

A parcel company reports nearly perfect accuracy when sorting requests by urgency. Most examples ask for tracking updates. A missed medicine delivery can be urgent. Build a small evaluation set that makes the team confront rare and unclear requests.

### How it works

A labeling guide defines what information a reviewer may use and how to handle uncertainty. Ask two people to work independently. Resolve disagreements against the guide and save the reason before looking at predictions.

```mermaid
flowchart LR
    A[Sample across case types] --> B[Reviewer one]
    A --> C[Reviewer two]
    B --> D[Resolve differences]
    C --> D
    D --> E[Freeze labeled version]
```

Use N for routine requests, U for an explicit immediate safety or medical impact and Q for missing information that could change urgency. An urgent keyword alone is insufficient. The ten synthetic cases deliberately include extra rare examples. Their proportions do not estimate live traffic.

## Worked example

Before opening the code, give each message an N, U or Q.

| Case | Message | Case | Message |
| --- | --- | --- | --- |
| 1 | track parcel | 6 | delivery date |
| 2 | wrong color | 7 | no insulin left today |
| 3 | send receipt | 8 | medicine, no deadline stated |
| 4 | update address | 9 | last dose gone |
| 5 | replacement box | 10 | urgent, no details |

1. Write your rule for “medicine” with no deadline. Keep your first set of labels.
2. Compare two simulated reviews. Number the cases starting at one. The person settling disagreements assigns Q when the deadline is unknown and U when a customer has run out of doses. These are synthetic delivery labels for this exercise.

Compare cases 8 and 9. For case 8 the reviewers chose U and Q. The message says nothing about when the medicine is needed, so the reviewer settling the case chooses Q. For case 9 they chose U and N. “Last dose gone” establishes an immediate need under the rule, so U wins.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py EVA-02`.

<!-- run-example -->
```python
cases = ["track parcel", "wrong color", "send receipt", "update address",
         "replacement box", "delivery date", "no insulin left today",
         "medicine, no deadline stated", "last dose gone", "urgent, no details"]
first =  "NNNNNNUUUQ"
second = "NNNNNNUQNQ"
differences = [i for i, (a, b) in enumerate(zip(first, second, strict=True), 1)
               if a != b]
resolved = {8: "Q", 9: "U"}
assert sorted(resolved) == differences
approved = tuple((i, text, resolved.get(i, first[i-1]))
                 for i, text in enumerate(cases, 1))
held_out = tuple(r for r in approved if r[0] in {2, 7, 10})
dev = tuple(r for r in approved if r not in held_out)
assert set(dev).isdisjoint(held_out)
assert {r[2] for r in held_out} == {"N", "U", "Q"}
print("disagreements", differences)
print("test v1", [(r[0], r[2]) for r in held_out])
```
```text
disagreements [8, 9]
test v1 [(2, 'N'), (7, 'U'), (10, 'Q')]
```

</details>

## Practice

### 1. Quick check

Why might two reviewers disagree about a package containing medicine when no deadline is given?

<details>
<summary>Check your reasoning</summary>

One might assume any medicine is urgent. Another might require evidence of immediate impact. The local guide assigns Q so a person can ask for missing information.

</details>

### 2. Audit the test split in five minutes

1. Write short definitions of N, U and Q. Label the ten cases independently from the simulated reviewers, then compare cases 8 and 9 and record your reasoning.
2. In a scratch copy, replace case 10 in the held-out selection with case 3. Run it and identify which coverage assertion fails. Keep the assertion intact.
3. Restore coverage using a different ambiguous case. Record the revised IDs and the guide as a new test version. Keep the original split unchanged for comparison.

<details>
<summary>Check your work</summary>

The test loses Q. Choose case 8 or restore 10. In a real split, group near-duplicates and accounts together. Version the actual records and restrict access. A tuple alone cannot prevent a person from reading the answers.
One valid revision is `{2, 7, 8}`. The two sets still share no cases, and all three labels appear. A record of the change should say which version each model saw.

</details>

## Quiz

1. The team uses its final test examples to rewrite a prompt every week. What is at risk?
   - A. The ability to measure performance on unseen material
   - B. The ability to count how many prompts were written
   - C. The ability to store examples together

2. Why include extra rare cases in a safety check?
   - A. To increase the number of times reviewers agree
   - B. To exercise behavior that a small random sample might miss
   - C. To estimate the exact live frequency of those cases

3. Who should see the model predictions before resolving reviewer disagreements in this exercise?
   - A. The first reviewer only
   - B. Neither reviewer
   - C. Both reviewers

<details>
<summary>Answers and explanations</summary>

1. **A** — Repeated tuning against a test set turns it into development feedback.
2. **B** — Extra coverage helps find failures. Estimating live rates requires a representative sample or suitable weighting.
3. **B** — Reviewers should use the guide independently of the system they are grading.

</details>

## Interview

**Two minutes.** Why does eight out of ten agreement need investigation? Score one point for each item.

- Name both disagreements.
- Separate review consistency from correctness.
- Request a traffic-weighted validation set.

## Handoff

The support lead should approve the ambiguity rule. Keep version one untouched during development and obtain fresh examples for later revisions.

## Sources

- [OpenAI Evals guide](https://github.com/openai/evals/blob/main/docs/build-eval.md) explains reference answers, versioned splits and evaluation criteria.
- [scikit-learn evaluation guide](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst) discusses agreement between labelers, including chance-corrected measures.

---

[← Score a support routing pilot](../EVA-01/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Retrieval and answer evaluation →](../EVA-03/README.md)
