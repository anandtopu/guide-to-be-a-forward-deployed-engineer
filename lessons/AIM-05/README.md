# AIM-05 · Context management and fallback

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 5 of 6

**25 minutes** · Intermediate · Builds on [AIM-04](../AIM-04/README.md)

**Goal.** Keep a customer's latest correction in a short prompt and ask for clarification when trusted evidence is missing.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know extraction contracts and conversation turns. Use Python 3.10+ offline.

## Key idea

Every piece of context uses part of a fixed allowance. Decide which details must survive before trimming a conversation. A **fallback** is the safe action to take if you cannot assemble enough reliable information.

A diner first books for four and then changes to six. A short summary that still says four is dangerous. Keep “six” and check the reservation system for availability. An old note saying a large table was free yesterday cannot confirm today's booking.

## Scenario

A dispatcher first requests delivery to York, then corrects the destination to Leeds. A pasted note mentions York. The assistant must preserve the correction and avoid guessing a departure time.

### How it works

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

1. Count words as simulated tokens. Reserve four of the 14 units for the reply. That leaves ten for input, ignoring formatting costs.
2. Keep the rule “use timetable” (two words), the correction “Change to Leeds” (three) and the verified entry “Leeds 09:30” (two). Here the last word of the correction always names a city.
3. Three units remain. The four-word note “York departs at five” and the longer York history both stay out. The answer is “Leeds 09:30”.
4. Remove the verified Leeds entry. The assistant now asks to confirm the schedule because it has no trusted time for the requested destination.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-05`.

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

</details>

## Practice

### 1. Quick check

When both York and Leeds have scheduled departures, which city should determine the answer?

<details>
<summary>Check your reasoning</summary>

Leeds. The latest user correction selects the destination, and the trusted timetable supplies its departure time.

</details>

### 2. Fit a note without changing the route in five minutes

1. Count the words in the rule, correction, verified schedule and optional note. Include the four-unit reply reserve.
2. In a scratch copy, pass the smallest `limit` that retains the note to the call assigning `context, answer`. Check the keys and answer.
3. Remove the Leeds entry in a separate call. Predict the fallback and explain which update a summary of only the oldest messages would lose.

<details>
<summary>Check your work</summary>

Set the limit to 15. Seven required input units plus four answer units leave four for the note. Verify `"untrusted" in context` and the same Leeds answer. If York wins, trace the role that supplied the destination.
The oldest message omits the Leeds correction. Without a verified Leeds time, `pack({"York": "05:00"})` returns an empty context and `"confirm schedule"`, even if the note fits.

</details>

## Quiz

1. A prompt is too long. What should you trim first?
   - A. The latest user correction
   - B. The verified departure time
   - C. An unrelated historical exchange

2. The note states a departure time but the verified schedule is empty. What should the assistant do?
   - A. Ask for a verified schedule.
   - B. Use the previous destination.
   - C. Quote the note as confirmed.

3. The required input takes seven units and the output takes four. What happens at a limit of ten with a valid timetable?
   - A. Ask for a shorter request.
   - B. Accept the prompt and drop the reserve.
   - C. Use the note as the schedule.

<details>
<summary>Answers and explanations</summary>

1. **C** — The latest correction fixes the destination. The verified time supports the reply. Old unrelated text can go.
2. **A** — A spare token budget cannot make a note authoritative.
3. **A** — Even without optional content the request needs eleven units.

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

---

[← Prompt design and structured responses](../AIM-04/README.md) · [Models and prompts](../../topics/AIM.md) · [AI serving costs and routing →](../AIM-06/README.md)
