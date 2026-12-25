# AGT-01 · Workflows and model decisions

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 1 of 8

**25 minutes** · Intermediate · Builds on [AIM-04](../AIM-04/README.md), [SYS-02](../SYS-02/README.md)

**Goal.** Decide where a model can help route requests and when to send the decision to a person.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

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

Separate the decision about **when to ask** from the decision about **when to act**. A valid choice on the customer’s form already supplies a route, so the application can skip a model call. Only the remaining messages need interpretation.

For a proposed route, test the destination and the score independently. A high score cannot make an unsupported queue valid. A valid queue can still be a poor guess. When reviewing the pilot, count both the requests routed automatically and the mistakes among those requests. A system that sends nearly everything to staff can look accurate while saving very little work.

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

## Field case

### A high routing score hides a second request

A broadband customer writes “My router is down and I was charged twice.” The model proposes network with a score of 0.96. The network team fixes the outage. Billing never sees the duplicate charge.

The **unit of work** matters. One message can contain two requests, yet a single-choice router can express only one destination. Inspect this synthetic review of ten messages.

| Message type | Messages | Requests | Requests correctly assigned |
| --- | --- | --- | --- |
| Billing only | 4 | 4 | 4 |
| Network only | 4 | 4 | 4 |
| Both | 2 | 4 | 2 |

Every message reached a relevant team. Only 10 of 12 requests reached the right owner. Raising the cutoff might send uncertain messages to staff, but a confident single label still has no place to put the second request.

Add a structured option called `multiple`. Ask a coordinator to review those cases and own the customer reply. Review some apparently simple cases too, or you will never learn how often the model misses a second request.

**Different staffing.** Only one coordinator review is available. Both mixed messages are recognized. If the other goes only to network, what is the best request coverage?

<details>
<summary>Account for every request</summary>

The eight simple requests, two from the reviewed message and one from the other give 11/12. Keep the unassigned billing request visible as pending. Reaching both teams requires another owner or a tested way to create linked tasks.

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

2. A customer reports an outage and a duplicate charge. The router sends the entire message only to network. What would reveal the missed work?
   - A. The fraction of messages assigned at least once
   - B. The share of individual requests reaching the right team
   - C. The average score of messages sent to network

3. How could a team decide whether to trust a proposed 0.85 cutoff?
   - A. Count how often the model returns any answer.
   - B. Assume that every score of 0.85 is accurate 85% of the time.
   - C. Compare actual routing errors with human labels across score ranges.

<details>
<summary>Answers and explanations</summary>

1. **B** — A model can interpret varied wording. Exact selections and membership checks already have defined rules.
2. **B** — One assignment can satisfy the message-level metric while leaving the billing request without an owner.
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
- [OpenAI Agents guide](https://github.com/openai/openai-agents-python/blob/main/docs/agents.md#output-types) describes model instructions, structured results and tools.

---

[Tools and agents](../../topics/AGT.md) · [Function calling and validation →](../AGT-02/README.md)
