# AIM-01 · Machine learning and baselines

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 30 minutes · DSC-01, ENG-02**. Know how to read a list of records and define a customer goal. Use Python 3.10+ offline.

## Scenario

A printer service wants an urgent queue for branches that cannot ship. A team offers a trained classifier. Can it beat the current rule on a customer it has never seen? All messages and predictions here are invented.

## How it works

A **baseline** is the simplest system worth replacing. A classifier learns from labeled examples. Give both the same unseen cases and count their errors. A branch name or a copied incident can make memorization look like skill.

```mermaid
flowchart LR
    A[Group by account] --> B[Train on Pine]
    A --> C[Reserve Oak]
    B --> D[Freeze classifier]
    D --> E[Compare to rule]
    C --> E
```

Keep Oak out of training, preprocessing and threshold selection. Reserve entire accounts because a new customer is the target. A future-week forecast would call for a time split instead. Within a split, count each incident once.

## Worked example

1. Each row contains account, incident, first message and a human label. A value of 1 means urgent. Find the repeated incident before scoring.
2. Predict what a rule looking for “down” will do with “download”. The dictionary stands in for frozen model outputs.

Run the example from the guide root with `python3 tools/example.py AIM-01`.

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

## Practice

Spend five minutes improving the rule with whole words and the phrase “cannot ship”. Write down its score, then mark which field to exclude from training, initial message or eventual escalation queue.

<details>
<summary>Check your work</summary>

Try `return int("down" in msg.split() or "cannot ship" in msg)` inside a new rule function. It scores 3/3. That estimate is optimistic because you saw Oak while revising it. Test on a fresh account. The eventual queue leaks the answer because it is assigned after routing.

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
- [Group cross-validation](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/cross_validation.rst) shows how to reserve all records of a group together.
