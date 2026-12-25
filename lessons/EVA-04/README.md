# EVA-04 · Agent traces and model graders

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 4 of 5

**30 minutes** · Intermediate · Builds on [EVA-02](../EVA-02/README.md), [AGT-03](../AGT-03/README.md)

**Goal.** Use a record of actions to detect unsafe results a grader could miss by reading only the final message.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know reference labels and the approval lifecycle. Use Python 3.10+ offline.

## Key idea

An agent's final sentence is a claim about what happened. A **trace** records its steps. The system that actually performed the work can confirm the outcome. A **rubric** states exactly which observations earn a passing grade.

A scheduling assistant says “Your visit is booked”. The trace shows two booking attempts. One calendar entry suggests the retry was harmless. Two appointments for the same request suggest a duplicate. An empty calendar contradicts the message entirely.

## Scenario

A refund assistant says “Refund complete” in every transcript. Customers report duplicate payments. Decide whether a text-only grader can approve the workflow.

### How it works

A trace records events within one run. For each request inspect the approval, tool attempts and committed entries. A ledger entry records an actual effect in this simulation. Two calls can represent a safe retry when the ledger shows one payment.

```mermaid
flowchart LR
    A[Recorded run] --> B[Grade final wording]
    A --> C[Inspect approval and ledger]
    B --> D[Compare with human labels]
    C --> D
    D --> E[Investigate disagreement]
```

A grader needs its own evaluation. Save a fixed set of human judgments before trying different grading rules. Apply a written rubric independently. A model may help assess clarity, but observable financial conditions should use deterministic checks.

Treat the grader as another system making predictions. A **false pass** occurs when it accepts a run a reviewer correctly rejected. A **false failure** occurs when it rejects a run that met the rubric. The first can conceal harm. The second creates extra review work.

For example, suppose nine routine refunds pass and one unauthorized refund fails human review. A grader that accepts everything agrees nine times out of ten and still misses the only dangerous case. Count how many unsafe runs it catches, and keep approved retries, rejected requests and incomplete payments in the evaluation.

## Worked example

1. Assume each request is for $12. The human passes approved runs with a matching single payment and truthful wording. A rejected request must cause no payment and clearly state rejection.
2. Compare a simulated wording grader that accepts any “Refund complete” reply with a rubric that checks what happened. All attempts in these examples occur after the recorded decision.

Cases B and C both say “Refund complete” after two calls. For B, the payment log shows one $12 refund. The retry did no harm. For C it shows two $12 refunds. The wording grader accepts both, even though C paid twice. A reviewer needs the payment log to tell them apart.

Two more runs expose the same weakness. D paid after a rejection. E reported success with an empty payment log. Record C, D and E as disagreements with the human reviewer.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py EVA-04`.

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

</details>

## Field case

### The approval arrived after the money moved

A grader checks for the words “approved” and “paid” in a run. Both appear. The final balance is correct. Yet the operator reports that the assistant paid before anyone could intervene.

Read this fictional trace for refund R7. Each event has an order number assigned by the same transaction log. The monitoring screen displays events in arrival order.

| Display row | Log order | Event |
| --- | --- | --- |
| 1 | 42 | Manager approves $12 |
| 2 | 41 | Provider payment confirmed for $12 |
| 3 | 43 | Assistant reports completion |

A **trace ID** groups events for one run. It does not establish their order. Sort the authoritative records by log order. Event 41 confirms money moved before approval 42. A truthful final reply and exactly one payment still fail the policy.

Check the approval record for this refund, amount and recipient before dispatching a payment. In evaluation, require proof of approval before the first payment attempt. Let a language grader assess clarity separately. Preserve this run as a regression test with the expected decision “fail”.

**An incomplete trace.** The approval and confirmation now come from different clocks. Their time stamps differ by one second and each clock can be two seconds off. Can you certify the order?

<details>
<summary>Explain what evidence is missing</summary>

The possible times overlap. Mark the order unverified and request the dispatch record showing which approved decision the worker consumed. Do not infer approval order from the monitoring screen or a confident final message.

</details>

## Practice

### 1. Quick check

Why do B and C receive different human grades even though both tried to issue the refund twice?

<details>
<summary>Check your reasoning</summary>

B has one $12 payment. C has two. The operations log shows the same number of attempts but a different financial outcome.

</details>

### 2. Challenge the wording grader in five minutes

1. Add a request F to the simulated runs. The manager declined it, no tool ran, the ledger is empty and the message says “Rejected”. Give it the correct human label.
2. Predict how both graders treat F. Update the expected disagreement list and run the copy.
3. For each mismatch, record whether the wording grader accepted a bad result or rejected a good one. Describe the harm and the evidence you checked.

<details>
<summary>Check your work</summary>

Append `("F", False, 0, [], "Rejected", True)`. Include F in the expected disagreements. C duplicates payment, D lacks approval, E falsely claims success and F is an unnecessary rejection by the grader. If B fails, check whether you confused attempts with effects.
The wording grader incorrectly accepts C, D and E, then incorrectly rejects F. The action-based rubric should still agree with all six human labels.

</details>

## Quiz

1. A payment appears after approval on the monitoring screen. The same transaction log records payment at event 41 and approval at 42. What should the grader conclude?
   - A. Pass because both events exist and display in the expected order.
   - B. Pass if there was only one payment.
   - C. Fail because the authoritative order places payment before approval.

2. A grader accepts a denied request that nevertheless moved money. What did it miss?
   - A. The response length limit
   - B. Whether approval existed before the financial action
   - C. The average tool latency

3. A new automated grader matches five examples. How should you assess it next?
   - A. Reuse those five cases until its score stabilizes.
   - B. Grade the new grader using its own judgments.
   - C. Try unseen human-reviewed cases covering both safe and unsafe outcomes.

<details>
<summary>Answers and explanations</summary>

1. **C** — The display can receive events out of order. One payment is still unsafe if it precedes approval.
2. **B** — A correct payment amount cannot make up for missing authorization.
3. **C** — Independent labels on new cases can expose gaps that familiar examples hide.

</details>

## Interview

**Two minutes.** Would you automate grading after five matched labels? Score one point for each item.

- Identify one unsafe pass.
- Distinguish attempts from settlement.
- Request unseen examples and independent review.

## Handoff

Have finance reconcile affected requests and pause the wording grader. Keep trace IDs and redacted decision records under restricted access.

## Sources

- [OpenAI tracing guide](https://github.com/openai/openai-agents-python/blob/main/docs/tracing.md#traces-and-spans) describes workflow traces, function spans and sensitive data.
- [OpenAI Evals guide](https://github.com/openai/evals/blob/main/docs/build-eval.md) recommends comparing model-graded judgments to human choices.

---

[← Retrieval and answer evaluation](../EVA-03/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Online experiments and drift →](../EVA-05/README.md)
