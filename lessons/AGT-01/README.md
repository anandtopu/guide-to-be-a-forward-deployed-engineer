# AGT-01 · Workflows and model decisions

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 25 minutes · AIM-04, SYS-02**. Know structured model outputs and workflow diagrams. Use Python 3.10+ offline.

## Scenario

A broadband provider receives requests for billing and network support. Some customers select a category. Others describe a problem in their own words. Managers want faster assignment without silent misrouting.

## How it works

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

The fixed path sends every uncategorized request to staff. The alternative tries one classification for free text. Both preserve explicit categories. The simulation uses an invented score cutoff. A reported confidence number needs calibration against real labels before anyone trusts it.

## Worked example

1. The first customer selected billing. The second says “my modem keeps rebooting”. The third says “my plan stopped working”. Choose a queue or request review.
2. Compare the fixed and proposed paths. Only unstructured messages need a proposed classification. The dictionary represents frozen model results.

Run the example from the guide root with `python3 tools/example.py AGT-01`.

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

## Practice

Take five minutes. Draw both paths for an unavailable classifier. Add a new unknown message and a test showing the outcome. Determine which success measure could hide a dangerous failure.

<details>
<summary>Check your work</summary>

`assert route(None, "missing", True) == "staff"` exercises the absent result. Catch timeouts at the same boundary in production. Fewer manual reviews can hide more misroutes. Track both using human-checked destinations.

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
