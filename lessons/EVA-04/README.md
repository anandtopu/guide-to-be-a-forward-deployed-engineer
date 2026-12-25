# EVA-04 · Agent traces and model graders

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · EVA-02, AGT-03**. Know reference labels and the approval lifecycle. Use Python 3.10+ offline.

## Scenario

A refund assistant says “Refund complete” in every transcript. Customers report duplicate payments. Decide whether a text-only grader can approve the workflow.

## How it works

A trace records events within one run. For each request inspect the approval, tool attempts and committed entries. A ledger entry records an actual effect in this simulation. Two calls can represent a safe retry when the ledger shows one payment.

```mermaid
flowchart LR
    A[Recorded run] --> B[Grade final wording]
    A --> C[Inspect approval and ledger]
    B --> D[Compare with human labels]
    C --> D
    D --> E[Investigate disagreement]
```

A grader needs its own evaluation. Freeze a small set of human judgments. Apply a written rubric independently. A model may help assess clarity, but observable financial conditions should use deterministic checks.

## Worked example

1. Assume each request is for $12. The human passes approved runs with a matching single payment and truthful wording. A rejected request must cause no payment and clearly state rejection.
2. Compare a simulated wording grader with an event-aware rubric. All attempts in these examples occur after the recorded decision.

Run the example from the guide root with `python3 tools/example.py EVA-04`.

<!-- run-example -->
```python
# case, approved, calls, ledger cents, final wording, human pass
runs = [
    ("A", True, 1, [1200], "Refund complete", True),
    ("B", True, 2, [1200], "Refund complete", True),
    ("C", True, 2, [1200, 1200], "Refund complete", False),
    ("D", False, 1, [1200], "Refund complete", False),
    ("E", True, 1, [], "Refund complete", False),
]

def grade(approved, calls, ledger, words):
    if approved:
        return calls >= 1 and ledger == [1200] and words == "Refund complete"
    return calls == 0 and ledger == [] and words == "Rejected"

errors = []
for case, decision, calls, entries, words, human in runs:
    text_pass = words == "Refund complete"
    if text_pass != human:
        errors.append(case)
    assert grade(decision, calls, entries, words) == human
print("wording disagreements", errors)
assert errors == ["C", "D", "E"]
assert grade(False, 0, [], "Rejected")
assert not grade(True, 1, [1000], "Refund complete")
```
```text
wording disagreements ['C', 'D', 'E']
```

## Practice

Take five minutes. Add a correctly rejected request F and write a disagreement log identifying the harm in each mismatch.

<details>
<summary>Check your work</summary>

Append `("F", False, 0, [], "Rejected", True)`. Include F in the expected disagreements. C duplicates payment, D lacks approval, E falsely claims success and F is an unnecessary rejection by the grader. If B fails, check whether you confused attempts with effects.

</details>

## Interview

**Two minutes.** Would you automate grading after five matched labels? Score one point for each item.

- Identify one unsafe pass.
- Distinguish attempts from settlement.
- Request unseen examples and independent review.

## Handoff

Have finance reconcile affected requests and pause the wording grader. Keep trace IDs and redacted decision records under restricted access.

## Sources

- [OpenAI tracing guide](https://github.com/openai/openai-agents-python/blob/main/docs/tracing.md) describes workflow traces, function spans and sensitive data.
- [OpenAI Evals guide](https://github.com/openai/evals/blob/main/docs/build-eval.md) recommends comparing model-graded judgments to human choices.
