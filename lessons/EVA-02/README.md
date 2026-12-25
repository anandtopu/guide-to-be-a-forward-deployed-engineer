# EVA-02 · Representative evaluation sets

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · EVA-01, AIM-01**. Know confusion counts and why test cases must stay separate. Use Python 3.10+ offline.

## Scenario

A parcel company reports nearly perfect triage accuracy. Most examples ask for tracking updates. A missed medicine delivery can be urgent. Build a small evaluation set that makes the team confront rare and unclear requests.

## How it works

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

1. Cover the reviewer labels. Write a one-sentence rule for “medicine” with no deadline. Label the ten cases yourself.
2. Compare two simulated reviews. Index from one. The adjudicator assigns Q to missing deadlines and U to a documented lack of doses.

Run the example from the guide root with `python3 tools/example.py EVA-02`.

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

## Practice

Spend five minutes. Replace case 10 in the held-out selection with case 3. Identify the failed coverage check and restore an ambiguous case. Save your guide with the split.

<details>
<summary>Check your work</summary>

The test loses Q. Choose case 8 or restore 10. In a real split, group near-duplicates and accounts together. Version the actual records and restrict access. A tuple alone cannot prevent a person from reading the answers.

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
