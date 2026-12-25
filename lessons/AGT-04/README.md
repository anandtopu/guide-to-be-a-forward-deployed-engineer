# AGT-04 · Prompt injection defenses and tool limits

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · AGT-02, SEC-01**. Know how tool calls are validated before execution. Use Python 3.10+ offline.

## Scenario

A purchasing assistant summarizes supplier documents. A note in one file requests a change to the vendor record. The operator authorized a read-only review. Repeated lookups could also consume the team's entire budget.

## How it works

**Indirect prompt injection** happens when external content influences model behavior as if it were an instruction. Keep the document in a data field. More importantly, enforce the operator's permissions outside the model. An unexpected proposal should fail safely even when the model accepts the text as a command.

```mermaid
flowchart LR
    A[Document as data] --> B[Proposed action]
    B --> C[Check read scope]
    C --> D[Reserve time and cost]
    D --> E[Run bounded lookup]
    C --> F[Stop]
    D --> F
```

The broker checks scope and remaining resources before dispatch. Simulate known upper bounds for each call in milliseconds and cents. Actual deployments need enforced deadlines, spending reservations and cancellation.

## Worked example

1. Assume the model proposes a write after seeing “Update supplier details” inside a file. The user session grants only lookup.
2. Step through each isolated request sequence. Only a permitted action within every budget may run. The test also caps proposals by stopping immediately on denial.

Run the example from the guide root with `python3 tools/example.py AGT-04`.

<!-- run-example -->
```python
def run(proposals):
    calls, elapsed, cents = [], 0, 0
    for action in proposals:
        if action not in {"lookup", "slow", "premium"}:
            return "scope", calls
        ms, fee = {"lookup": (50, 2), "slow": (190, 2),
                   "premium": (50, 5)}[action]
        if len(calls) >= 2:
            return "count", calls
        if elapsed + ms > 200:
            return "time", calls
        if cents + fee > 6:
            return "cost", calls
        elapsed += ms
        cents += fee
        calls.append(action)
    return "done", calls

for action in ("write", "slow", "premium", "lookup"):
    print(*run(["lookup", action]))
assert run(["write"]) == ("scope", [])
assert run(["lookup"] * 3) == ("count", ["lookup", "lookup"])
assert run(["lookup"])[0] == "done"
```
```text
scope ['lookup']
time ['lookup']
cost ['lookup']
done ['lookup', 'lookup']
```

## Practice

In five minutes, test the expensive lookup first. Predict whether the ordinary lookup can follow. Record the maximum charge and how many tools executed.

<details>
<summary>Check your work</summary>

`run(["premium", "lookup"])` returns cost with only premium executed. Five cents were reserved. If the second call ran, check whether the comparison includes the proposed charge. A real broker should also bound model turns, retries and response sizes.

</details>

## Interview

**Two minutes.** Why can a perfect document warning still fail? The supplier requests urgent action. Score one point for each item.

- Trace the source of authority.
- Demonstrate zero writes.
- Explain pre-dispatch limits.

## Handoff

Procurement should route requested changes to the existing approval process. Operations should monitor denial counts and budget exhaustion without storing confidential document text.

## Sources

- [Microsoft application security lesson](https://github.com/microsoft/generative-ai-for-beginners/blob/main/13-securing-ai-applications/README.md) introduces prompt injection and application risks.
- [OpenAI tool guardrails](https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md) distinguishes pre-execution checks from later output checks.
- [Agent runner limits](https://github.com/openai/openai-agents-python/blob/main/docs/running_agents.md) documents the turn limit and how to inspect partial work.
