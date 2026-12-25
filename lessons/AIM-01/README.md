# AIM-01 · Machine learning and baselines

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 1 of 6

**30 minutes** · Beginner · Builds on [DSC-01](../DSC-01/README.md), [ENG-02](../ENG-02/README.md)

**Goal.** Compare two ways to flag urgent messages and spot a test that gives one an unfair advantage.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how to read a list of records and define a customer goal. Use Python 3.10+ offline.

## Key idea

A classifier assigns a category using information available when a request arrives. A **label** is the answer a person has checked. Keep some labeled examples out of development so you can see how the classifier handles fresh material.

Imagine sorting damaged parcels by their photos. A bright sticker added after inspection gives away the decision. It would make a training result look impressive but would be missing from every new photo. This is **data leakage**.

## Scenario

A printer service wants an urgent queue for branches that cannot ship. A team offers a trained classifier. Can it beat the current rule on a customer it has never seen? All messages and predictions here are invented.

### How it works

A **baseline** is the simplest system worth replacing. A trained classifier learns from labeled examples. Give both the same unseen cases and count their errors. A branch name or a copied incident can make memorization look like skill.

```mermaid
flowchart LR
    A[Group by account] --> B[Train on Pine]
    A --> C[Reserve Oak]
    B --> D[Freeze classifier]
    D --> E[Compare to rule]
    C --> E
```

Keep Oak out of training and every choice made during development, including how you prepare inputs and which score counts as urgent. Reserve entire accounts because a new customer is the target. A future-week forecast would call for a time split instead. Within a split, count each incident once.

How does a classifier learn? A **feature** is an input the model can use, such as whether a message contains “cannot ship”. During training, the model predicts a label for each example. A **loss function** gives larger penalties to worse predictions. A training algorithm adjusts the model’s internal numbers to reduce that penalty across the examples.

Keep three jobs separate. Use training data to learn those numbers, validation data to choose a cutoff, and an untouched test set to estimate how the chosen system performs. The small comparison below skips training and validation and starts with recorded predictions.

## Worked example

Each row contains an account, incident number, first message and human label. A label of 1 means urgent. Pine incident 1 and Oak incident 2 each appear twice. Keep Pine for development and count each Oak incident only once in the test.

| Oak incident | Human decision | Rule matching “down” | Simulated classifier |
| --- | --- | --- | --- |
| 2 · cannot ship | Urgent | Routine | Urgent |
| 3 · download form | Routine | Urgent | Routine |
| 4 · ink price | Routine | Routine | Urgent |

The rule misses “cannot ship” and finds “down” inside “download”, so it gets only one of three right. The classifier gets two right but raises a false alarm on ink prices. Its predictions were recorded before scoring. No model training is needed for this comparison.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-01`.

<!-- run-example -->
```python
rows = [("Pine", 1, "printer down", 1),
        ("Pine", 1, "printer down", 1),
        ("Oak", 2, "cannot ship", 1),
        ("Oak", 2, "cannot ship", 1),
        ("Oak", 3, "download form", 0),
        ("Oak", 4, "ink price", 0)]
train = {r[:2] for r in rows if r[0] == "Pine"}
test = {r[:2]: r[2:] for r in rows if r[0] == "Oak"}
assert train.isdisjoint(test) and len(test) == 3
model = {("Oak", 2): 1, ("Oak", 3): 0, ("Oak", 4): 1}
rule = lambda msg: int("down" in msg)
assert rule("download form") == 1 and rule("cannot ship") == 0
print("rule correct", sum(rule(m) == y for m, y in test.values()))
print("model correct", sum(model[k] == test[k][1] for k in test))
```
```text
rule correct 1
model correct 2
```

</details>

## Field case

### A better score that overwhelms dispatch

A **threshold** turns a model score into a decision. Dispatch flags scores at or above the threshold. A larger score indicates a higher rank for urgent review. You would need separate evidence to interpret 0.8 as an 80% chance of urgency.

A dispatcher can investigate four alerts per shift. On a fictional development shift, people reviewed all 40 distinct incidents afterward, including ones that never raised an alert. They found five urgent incidents.

| Score band | Urgent | Routine |
| --- | --- | --- |
| 0.8 and above | 3 | 1 |
| At least 0.5 and below 0.8 | 2 | 3 |
| Below 0.5 | 0 | 31 |

At 0.8 you send four alerts and miss two emergencies. At 0.5 you catch all five but send nine alerts. A promise to catch every emergency would depend on someone actually handling those five extra alerts. Quietly dropping the overflow defeats that promise.

Run both settings alongside normal dispatch with no change to the live queue. Ask dispatch to measure time to review and compare each setting with the current rule on untouched branches.

**Shift change.** A second dispatcher doubles capacity. Does either threshold now meet a zero-miss requirement within capacity?

<details>
<summary>Check the staffing decision</summary>

No. Eight reviews still leave one of nine alerts waiting. The table cannot tell you whether that last alert is urgent. Keep normal dispatch while testing another threshold against individual scores.

</details>

## Practice

### 1. Quick check

Oak sends urgent incident 2 twice, routine incident 3 once and routine incident 4 once. How many distinct urgent Oak incidents need a response?

<details>
<summary>Check your reasoning</summary>

One. Both “cannot ship” rows refer to incident 2. Treating them as separate emergencies would count the same mistake twice.

</details>

### 2. Improve the rule in five minutes

1. In a scratch copy, keep the original rule and write `revised(msg)`. Match “down” as a whole word or “cannot ship” as a phrase.
2. Use the existing sum for the rule score with `revised(m)`. Record the score out of three and one new message the rule could miss.
3. Mark which input you must exclude from training, the initial message or the eventual escalation queue. Identify where to test your revision next.

<details>
<summary>Check your work</summary>

Try `return int("down" in msg.split() or "cannot ship" in msg)` inside a new rule function. It scores 3/3. That estimate is optimistic because you saw Oak while revising it. Test on a fresh account. The eventual queue leaks the answer because it is assigned after routing.
For a new failure, try “nothing prints”. This rule misses it. Keep that example for development and reserve a separate customer for the next comparison.

</details>

## Quiz

1. What split best tests a first deployment at a new branch?
   - A. Randomly reserve requests from every branch.
   - B. Reserve an entire unseen branch.
   - C. Reserve the last hour of a familiar branch.

2. One branch contributed 80 of 100 incidents. What would show whether performance transfers across branches?
   - A. Report each held-out branch separately with its incident count.
   - B. Give every message equal weight and pool the results.
   - C. Repeat the test on the largest branch to reduce noise.

3. You change a rule after seeing every test error. What evidence should you seek next?
   - A. A random reordering of those errors
   - B. The revised score on the same errors
   - C. A score on previously unseen cases

<details>
<summary>Answers and explanations</summary>

1. **B** — A new branch may have its own language and practices. A group split tests that change.
2. **A** — A pooled result can hide failures at smaller branches. Counts also show which estimates have little evidence.
3. **C** — The old test influenced the rule, so the new score on those cases can be optimistic.

</details>

## Interview

**Two minutes.** Would you deploy the classifier after the comparison? What if one branch supplied most rows? Score one point for each item.

- Explain the duplicate risk.
- Name the downstream field.
- Request another held-out account and a count of missed outages.

## Handoff

Tell dispatch that the original rule caught fewer cases correctly here. Have the evaluation owner compare missed outages across fresh branches before changing the queue.

## Sources

- [scikit-learn pitfalls](https://github.com/scikit-learn/scikit-learn/blob/main/doc/common_pitfalls.rst) explains how unavailable features and preprocessing can leak test information.
- [Group cross-validation](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/cross_validation.rst#L658-L666) shows how to reserve all records of a group together.
- [scikit-learn decision thresholds](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/classification_threshold.rst#L9-L29) separates a model’s prediction score from the decision to take action.

---

[Models and prompts](../../topics/AIM.md) · [Tokens, attention and generation →](../AIM-02/README.md)
