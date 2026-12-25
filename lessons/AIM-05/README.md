# AIM-05 · Context management and fallback

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 25 minutes · AIM-04**. Know extraction contracts and conversation turns. Use Python 3.10+ offline.

## Scenario

A dispatcher first requests delivery to York, then corrects the destination to Leeds. A pasted note mentions York. The assistant must preserve the correction and avoid guessing a departure time.

## How it works

Treat context as a limited work surface. Keep authoritative instructions separate from user intent, historical messages and unverified documents. Select the latest correction before optional history. Reserve space for an answer and any formatting overhead.

```mermaid
flowchart LR
    A[Latest user correction] --> B[Reserve mandatory space]
    B --> C[Choose verified schedule]
    C --> D[Fit optional notes as data]
    D --> E[Answer or clarify]
```

The answer uses only a verified timetable. Labels help distinguish sources, but the program enforces which record may supply the time. Pasted content never sets the active route.

## Worked example

1. Count whitespace units as simulated tokens. The shared window has 14 units, including four reserved for the output. Formatting costs are omitted.
2. The latest request is already normalized into a destination. Try to fit the long history after the required entries. Predict the outcome without a verified schedule.

Run the example from the guide root with `python3 tools/example.py AIM-05`.

<!-- run-example -->
```python
history = ["Arrange delivery to York " * 10, "Change to Leeds"]
note = "York departs at five"

def pack(schedule, limit=14):
    latest = history[-1]
    city = latest.split()[-1]
    if city not in schedule:
        return {}, "confirm schedule"
    keep = {"rule": "use timetable", "user": latest,
            "verified": f"{city} {schedule[city]}"}
    left = limit - 4 - sum(len(x.split()) for x in keep.values())
    if left < 0:
        return {}, "shorten request"
    for role, text in [("untrusted", note), ("past", history[0])]:
        size = len(text.split())
        if size <= left:
            keep[role] = text
            left -= size
    return keep, keep["verified"]

context, answer = pack({"Leeds": "09:30"})
print(list(context), answer)
print(pack({})[1])
assert answer == "Leeds 09:30" and "past" not in context
assert pack({"York": "05:00"})[1] == "confirm schedule"
assert pack({"Leeds": "09:30"}, 10)[1] == "shorten request"
```
```text
['rule', 'user', 'verified'] Leeds 09:30
confirm schedule
```

## Practice

In five minutes, increase the window just enough to retain the note. Record which message would be lost by keeping only the oldest turns.

<details>
<summary>Check your work</summary>

Set the limit to 15. Seven required input units plus four answer units leave four for the note. Verify `"untrusted" in context` and the same Leeds answer. If York wins, trace the role that supplied the destination.

</details>

## Interview

**Two minutes.** What if the timetable is stale? Explain which evidence you would discard. Score one point for each item.

- State who controls the destination.
- Account for the reply allowance.
- Ask for confirmation on stale evidence.

## Handoff

Dispatch should verify timetable freshness and unresolved destinations. Engineering should measure real token counts on formatted inputs before enabling longer histories.

## Sources

- [OpenAI Agents sessions](https://github.com/openai/openai-agents-python/blob/main/docs/sessions/index.md) describes which conversation history survives across turns.
- [OpenAI tiktoken](https://github.com/openai/tiktoken/blob/main/README.md) demonstrates choosing the correct encoding for token counts.
