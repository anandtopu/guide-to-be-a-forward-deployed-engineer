# AGT-01 · Workflows and model decisions

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 1 of 6

**25 minutes** · Intermediate · Builds on [AIM-04](../AIM-04/README.md), [SYS-02](../SYS-02/README.md)

**Goal.** Decide where a model can help route requests and when to send the decision to a person.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know structured model outputs and workflow diagrams. Use Python 3.10+ offline.

## Key idea

A workflow is a sequence of decisions and actions. Some steps follow clear rules. Others depend on interpreting language. Give the model one narrow choice and specify what happens if its suggestion is uncertain or outside the allowed choices.

On an application form, a country code can select a regional office directly. A free-text description of a damaged item may need interpretation. Even a convincing suggestion of “warranty claim” gives the system no authority to issue a replacement.

## Scenario

A broadband provider receives requests for billing and network support. Some customers select a category. Others describe a problem in their own words. Managers want faster assignment without silent misrouting.

### How it works

A fixed workflow encodes every branch in advance. A model-directed step can interpret varied language. Keep choices narrow so a model can suggest a queue without changing account details or issuing credits.

```mermaid
flowchart TD
    A[Request] --> B{Known form category?}
    B -->|Yes| C[Assign by rule]
    B -->|No| D[Fixed path to staff]
    B -->|Alternative for missing category| E[Model suggests queue]
    E --> F{Allowed and sufficient evidence?}
    F -->|Yes| C
    F -->|No| D
```

The fixed path sends every uncategorized request to staff. The alternative tries one classification for free text. Both preserve explicit categories. The simulation uses an invented score cutoff. Before using a score of 0.85 as a cutoff, have people check real outcomes at different score levels. This is one way to assess how well the score reflects accuracy.

## Worked example

Use a cutoff of 0.85 for model suggestions. The model may suggest only billing or network. Compare the two paths for each request.

| Request | Fixed path | Assisted path and reason |
| --- | --- | --- |
| Billing selected, message mentions a modem | Billing | Billing because the customer chose it |
| “My modem keeps rebooting” | Staff | Network because 0.93 clears the cutoff |
| “My plan stopped working” | Staff | Staff because 0.51 falls below the cutoff |
| Other request | Staff | Staff because “refund” is outside the allowed choices even at 0.99 |

Only the second request changes queues. The code represents the messages with short keys and uses simulated model choices. Each output line shows the fixed result first and the assisted result second.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-01`.

<!-- run-example -->
```python
allowed = {"billing", "network"}
proposals = {"modem": ("network", 0.93),
             "plan": ("billing", 0.51),
             "other": ("refund", 0.99)}

def route(category, message, assisted):
    if category in allowed:
        return category
    if not assisted:
        return "staff"
    name, score = proposals.get(message, ("unknown", 0))
    return name if name in allowed and 0.85 <= score <= 1 else "staff"

for category, message in [("billing", "modem"), (None, "modem"),
                          (None, "plan"), (None, "other")]:
    print(route(category, message, False), route(category, message, True))
assert route("billing", "modem", True) == "billing"
assert route(None, "plan", True) == "staff"
assert route(None, "other", True) == "staff"
```
```text
billing billing
staff network
staff staff
staff staff
```

</details>

## Practice

### 1. Quick check

The first message mentions a modem but the form says billing. Which queue gets it?

<details>
<summary>Check your reasoning</summary>

Billing. Both paths honor the selected category. This test makes the precedence rule explicit so a surprising result can be discussed with support.

</details>

### 2. Test the missing-model path in five minutes

1. Draw the fixed and assisted routes for an uncategorized message with no classifier result. Then draw them again for a customer who selected “network”.
2. Add calls to `route` with a new message key, `"missing"`, to a scratch copy. Try each category choice with `assisted` set to both true and false.
3. Check where the four requests end up. Name a metric that could look better while harming customers and pair it with a safety check.

<details>
<summary>Check your work</summary>

`assert route(None, "missing", True) == "staff"` exercises the absent result. Catch timeouts at the same boundary in production. Fewer manual reviews can hide more misroutes. Track both using human-checked destinations.
Both uncategorized requests go to staff. Both explicitly categorized requests go to network. A fallback handles missing proposals without losing the customer's original selection.

</details>

## Quiz

1. Where is language interpretation most helpful?
   - A. An explicit billing selection
   - B. A free-text report with no selected category
   - C. Checking whether a queue name is allowed

2. A suggestion of “refund” has a score of 0.99. What should happen?
   - A. Send it to billing automatically.
   - B. Create a refund queue dynamically.
   - C. Ask staff to review it.

3. How could a team decide whether to trust a proposed 0.85 cutoff?
   - A. Count how often the model returns any answer.
   - B. Assume that every score of 0.85 is accurate 85% of the time.
   - C. Compare actual routing errors with human labels across score ranges.

<details>
<summary>Answers and explanations</summary>

1. **B** — A model can interpret varied wording. Exact selections and membership checks already have defined rules.
2. **C** — Refund is outside the two permitted queues regardless of the score.
3. **C** — Scores need calibration on representative cases before they can guide consequential actions.

</details>

## Interview

**Two minutes.** The customer wants automated credits next. What decisions should change? Score one point for each item.

- Explain the value of free-text classification.
- Preserve deterministic validation.
- Separate queue selection from payment approval.

## Handoff

Ask the queue manager to compare routing accuracy and staff workload in shadow mode. No billing writes are authorized by this experiment.

## Sources

- [Anthropic workflow examples](https://github.com/anthropics/anthropic-cookbook/blob/main/patterns/agents/basic_workflows.ipynb) illustrate routing, sequential extraction and parallel work.
- [OpenAI Agents guide](https://github.com/openai/openai-agents-python/blob/main/docs/agents.md) describes model instructions, structured results and tools.

---

[Tools and agents](../../topics/AGT.md) · [Function calling and validation →](../AGT-02/README.md)
