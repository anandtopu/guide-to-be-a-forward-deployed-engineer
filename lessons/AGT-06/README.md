# AGT-06 · Memory, delegation and handoffs

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · AGT-03, AGT-04**. Know paused workflows, expiration and limits on model actions. Use Python 3.10+ offline.

## Scenario

A hotel assistant delegates a missing invoice to a billing specialist. The chat contains a guest's dietary preferences. Billing needs a booking reference and a verified payment status. It should never receive the full transcript.

## How it works

Conversation state helps answer a current request. Durable facts come from a verified source with an owner and retention policy. A handoff transfers responsibility for the next step. Delegation can also mean asking a specialist for a result while the original assistant retains control.

```mermaid
flowchart LR
    A[Temporary conversation] --> B[Select permitted fields]
    C[Verified booking facts] --> B
    B --> D[Billing specialist]
    D --> E[Resolution]
    D --> F[Human if expired or repeated]
```

Select the smallest payload that lets the specialist act. Check authorization again when reading persisted facts. Give each case a handoff limit shared across agents. Without a shared counter each agent could start a fresh loop.

## Worked example

1. Simulate time in minutes. At minute ten the conversation expires, even though the independently maintained booking remains.
2. Inspect the payload. Trace a return from billing to reception and a request for a third transfer. The example assumes authenticated specialists with approved access to this booking.

Run the example from the guide root with `python3 tools/example.py AGT-06`.

<!-- run-example -->
```python
chat = {"booking": "H4", "note": "vegetarian", "expires": 10}
records = {"H4": {"status": "paid", "room": 22}}

def delegate(now, route):
    payloads = []
    for person in route:
        if now >= chat["expires"]:
            return "expired", payloads
        if person not in {"billing", "reception"} or len(payloads) >= 2:
            return "human", payloads
        booking = chat["booking"]
        payloads.append((person, booking, records[booking]["status"]))
        now += 1
    return "done", payloads

path = ["billing", "reception", "billing"]
print(delegate(3, path))
print(delegate(9, path))
assert delegate(3, ["billing"])[1] == [("billing", "H4", "paid")]
assert delegate(10, path) == ("expired", [])
assert delegate(3, path)[0] == "human"
assert records["H4"]["status"] == "paid"
```
```text
('human', [('billing', 'H4', 'paid'), ('reception', 'H4', 'paid')])
('expired', [('billing', 'H4', 'paid')])
```

## Practice

Take five minutes. Replace the second destination with “marketing”. Predict the last successful handoff. List the fields a human must verify before reopening an expired request.

<details>
<summary>Check your work</summary>

`delegate(3, ["billing", "marketing"])` reaches billing only, then stops for a human. Verify identity, case ownership and current status again. If a note leaks, check for whole-object serialization instead of deliberate field selection.

</details>

## Interview

**Two minutes.** What if a specialist restarts halfway through? Score one point for each item.

- Name the durable source of truth.
- Save the remaining budget with the case.
- Revalidate expiry before resuming.

## Handoff

The reception lead should own unresolved transfers. Engineering must persist the shared counter and implement actual deletion of expired chat data. This simulation only blocks later access.

## Sources

- [OpenAI handoffs](https://github.com/openai/openai-agents-python/blob/main/docs/handoffs.md) documents filtering the history passed to the next agent.
- [Session memory](https://github.com/openai/openai-agents-python/blob/main/docs/sessions/index.md) distinguishes conversation history from saved execution state.
- [Agent runner limits](https://github.com/openai/openai-agents-python/blob/main/docs/running_agents.md) describes bounded turns and handling exhausted runs.
