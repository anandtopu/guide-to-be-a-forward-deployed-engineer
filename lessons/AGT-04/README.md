# AGT-04 · Prompt injection defenses and tool limits

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 4 of 8

**30 minutes** · Intermediate · Builds on [AGT-02](../AGT-02/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Prevent a document from authorizing changes and stop tool calls before a resource limit is exceeded.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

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

Separate two decisions that can look identical in a conversation. “The supplier asks to change its address” is a useful summary. Changing the address is a separate operation requiring permission. Read-only access lets the assistant report the request to the operator.

For a permitted tool, compute the remaining allowance before dispatch. Subtract the resources already committed from the original limits. Compare each dimension separately. A cheap call that takes too long still fails. Apply the check to every proposal, including retries. In the simulation calls run one at a time, so their durations add up.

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

## Field case

### Two allowed lookups race for one budget

A supplier summary needs separate price and stock lookups. Both are authorized. The assistant proposes both at once. The following fictional trace leaves six cents and 200 ms for the entire run.

| Call | Maximum cost | Expected duration | Balance read by worker |
| --- | --- | --- | --- |
| Price | 4 cents | 90 ms | 6 cents |
| Stock | 4 cents | 80 ms | 6 cents |

Each worker checks the balance before either records its spend. Both calls pass and together could cost eight cents. This is a **race condition**. The outcome depends on how operations overlap.

Make the balance check and reservation **atomic**, so other workers see either the entire change or none of it. If price reserves four cents first, stock sees two and stops. Reserve before contacting the supplier. Release unused funds only once the actual charge is known. Inform the buyer that availability remains unverified.

Running one call at a time simplifies accounting, but can slow an otherwise affordable pair. A shared balance also protects against several workers handling the same run.

**New limits.** The buyer approves eight cents and a 120 ms wall-clock deadline. Assume two call slots and zero coordination overhead. Which schedule could fit?

<details>
<summary>Compare the schedules</summary>

Sequential execution needs about 170 ms. Parallel execution could finish in about 90 ms. Reserve both costs before dispatch and enforce the common deadline. Expected durations cannot guarantee that both responses arrive in time.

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

2. Two workers can each spend four cents. Six cents remain. Which control guarantees that both cannot spend the same balance?
   - A. Let each worker check the shared balance before placing a call.
   - B. Subtract charges when both calls finish.
   - C. Check and reserve each maximum charge in one atomic operation.

3. Why keep a call-count limit when time and money are already capped?
   - A. To determine which user is signed in
   - B. To bound repeated cheap or fast calls
   - C. To guarantee that every answer is correct

<details>
<summary>Answers and explanations</summary>

1. **B** — External content can suggest an action but cannot grant permission.
2. **C** — Separate reads may both see six cents. After an atomic reservation the second worker sees only two cents.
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
- [Agent runner limits](https://github.com/openai/openai-agents-python/blob/main/docs/running_agents.md#L172-L197) distinguishes parallel proposals from the number of function calls actually running.

---

[← State, durable execution and approvals](../AGT-03/README.md) · [Tools and agents](../../topics/AGT.md) · [Model Context Protocol and connectors →](../AGT-05/README.md)
