# AGT-04 · Prompt injection defenses and tool limits

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 4 of 6

**30 minutes** · Intermediate · Builds on [AGT-02](../AGT-02/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Prevent a document from authorizing changes and stop tool calls before a resource limit is exceeded.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how tool calls are validated before execution. Use Python 3.10+ offline.

## Key idea

Separate the content a model reads from the authority a service grants it. The program that runs tools can reject a proposal even if the model was persuaded to make it. A second set of checks keeps permitted operations within a budget.

A visitor's sign-in sheet includes a handwritten request to unlock the storeroom. A receptionist can record the note while leaving the door locked. Access depends on the building's authorization list.

## Scenario

A purchasing assistant summarizes supplier documents. A note in one file requests a change to the vendor record. The operator authorized a read-only review. Repeated lookups could also consume the team's entire budget.

### How it works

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

The code that runs the tools checks the allowed actions and remaining resources first. Simulate known upper bounds for each call in milliseconds and cents. Actual deployments need enforced deadlines, spending reservations and cancellation.

## Worked example

Each run allows two read-only calls, 200 ms and six cents in total. Start each run with an ordinary lookup costing 50 ms and two cents. One call, 150 ms and four cents remain. Try a different second proposal each time.

| Second proposal | Decision | Reason |
| --- | --- | --- |
| Write requested by “Update supplier details” in a file | Stop | The session allows only reads |
| Slow lookup | Stop | It needs 190 ms and only 150 ms remain |
| Premium lookup | Stop | It costs five cents and only four remain |
| Ordinary lookup | Run | Another 50 ms and two cents fit both budgets |

The first three runs stop at the denied proposal. The last finishes with two lookups, 100 ms and four cents used.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-04`.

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

</details>

## Practice

### 1. Quick check

Which action actually ran when the output reads `scope ['lookup']`?

<details>
<summary>Check your reasoning</summary>

The first lookup ran. The later proposal failed its permission check. The list shows completed calls, and the word before it gives the stopping reason.

</details>

### 2. Test the limits in five minutes

1. In a copy, run the premium lookup followed by the ordinary lookup. Record elapsed time, total reserved cents and the number of calls actually made.
2. Try two ordinary lookups followed by a third. Which limit stops the sequence? Confirm the reason and the call history.
3. Run a write as the first proposal. Check that the history stays empty and explain why the instructions in the document cannot grant permission.

<details>
<summary>Check your work</summary>

`run(["premium", "lookup"])` returns cost with only premium executed. Five cents were reserved. If the second call ran, check whether the comparison includes the proposed charge. A real broker should also bound model turns, retries and response sizes.
The premium lookup reserves 50 ms and five cents. A second ordinary lookup would raise the bill to seven cents. Two ordinary calls reserve 100 ms and four cents. A third would fit those budgets but exceeds the two-call limit. A write alone returns `("scope", [])`.

</details>

## Quiz

1. A document asks the assistant to edit supplier information. What establishes whether the edit may run?
   - A. How confidently the model proposes the edit
   - B. The original user's verified permission and application policy
   - C. The urgency of the document text

2. Which condition prevents a permitted tool from overspending the remaining budget?
   - A. Check the next call's upper cost bound before starting it.
   - B. Record the charge after completing the tool.
   - C. Increase the limit when the model repeats its request.

3. Why keep a call-count limit when time and money are already capped?
   - A. To determine which user is signed in
   - B. To bound repeated cheap or fast calls
   - C. To guarantee that every answer is correct

<details>
<summary>Answers and explanations</summary>

1. **B** — External content can suggest an action but cannot grant permission.
2. **A** — Reserving the next charge accounts for the cost of the proposed action before any work starts.
3. **B** — Short inexpensive calls can still form a long loop.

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

---

[← State, durable execution and approvals](../AGT-03/README.md) · [Tools and agents](../../topics/AGT.md) · [Model Context Protocol and connectors →](../AGT-05/README.md)
