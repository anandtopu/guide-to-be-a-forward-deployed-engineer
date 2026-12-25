# AGT-06 · Memory, delegation and handoffs

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 6 of 6

**30 minutes** · Intermediate · Builds on [AGT-03](../AGT-03/README.md), [AGT-04](../AGT-04/README.md)

**Goal.** Hand a specialist the minimum useful information and stop transfers when time or the case budget runs out.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know paused workflows, expiration and limits on model actions. Use Python 3.10+ offline.

## Key idea

Conversation memory is short-lived working information. A separately verified business record can outlast a conversation. Before forwarding anything, ask which facts the recipient needs and how long the recipient may use them.

A courier needs a parcel ID and destination. Sending an entire customer chat would also reveal private complaints. After the delivery session ends, the order can remain in the company's records without leaving the courier's temporary access open.

## Scenario

A hotel assistant delegates a missing invoice to a billing specialist. The chat contains a guest's dietary preferences. Billing needs a booking reference and a verified payment status. It should never receive the full transcript.

### How it works

Conversation state helps answer a current request. Durable facts come from a verified source with an owner and retention policy. A handoff transfers responsibility for the next step. Delegation can also mean asking a specialist for a result while the original assistant retains control.

```mermaid
flowchart LR
    A[Temporary conversation] --> B[Select permitted fields]
    C[Verified booking facts] --> B
    B --> D[Billing specialist]
    D --> E[Resolution]
    D --> F[Human if expired or repeated]
```

A payload is the data sent with a request. Select the smallest set of fields that lets the specialist act. Check authorization again when reading persisted facts. Give each case a handoff limit shared across agents. Without a shared counter each agent could start a fresh loop.

Decide who owes the guest an answer. If reception asks billing for an invoice number and then replies to the guest, reception still owns the conversation. If billing takes over a dispute, the transfer also needs an explicit record of the new owner. Otherwise two teams may reply or both may wait.

A **retention period** controls how long information is kept. An **access period** controls how long a particular session may use it. The hotel can retain a payment record after the chat expires. A later invoice request needs a fresh authorization check before any specialist reads that record.

## Worked example

Assume both specialists have verified access to booking H4. Each successful transfer takes one minute. The case allows two transfers, and chat access expires at minute ten.

1. Start at minute three. Billing receives the booking reference H4 and status “paid”. Reception gets those same facts at minute four. Neither receives room 22 or the dietary note.
2. Try to return the case to billing at minute five. Both transfers have been used, so the workflow stops for a human.
3. Start a fresh run at minute nine. Billing receives the case once. The next transfer would begin at minute ten, so the conversation expires before reception receives it. The separate booking record still says “paid”.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-06`.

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

</details>

## Field case

### A filtered handoff still carries the old chat

Reception sends billing a compact record for booking H4. The billing specialist unexpectedly mentions a meal preference. A handoff can carry several kinds of context. Filtering only the new record may leave the original conversation attached.

Reconstruct this fictional handoff as the receiving specialist would see it.

| Input channel | Contents |
| --- | --- |
| Saved chat | Guest requested a vegetarian meal |
| Earlier tool result | Room 22 and booking H4 |
| New transfer record | H4, paid, invoice requested |

Billing needs the verified booking reference, payment state and task. Assemble those values from approved sources and inspect the complete outgoing request, including prior history and earlier tool results. The test should fail if room or meal information reaches the recipient, even when the final reply is perfectly polite.

A summary can be shorter yet still include the private fact. Prefer an explicit field list and give billing a way to request missing information through an authorized lookup. That may require another interaction when a guest has multiple invoices.

**A new billing rule.** The specialist must distinguish a deposit from the final payment. How should the record and the test change?

<details>
<summary>Extend the smallest useful record</summary>

Add a verified payment type tied to H4. Test deposit, final payment and an unknown type that requires clarification. Confirm the receiving specialist can see the type and still receives neither the chat nor the room details. Recheck permission before the transfer.

</details>

## Practice

### 1. Quick check

If the first handoff begins at minute nine, why does the next one fail?

<details>
<summary>Check your reasoning</summary>

The first transfer takes one simulated minute. The second would start at minute ten, exactly when temporary access expires.

</details>

### 2. Test a new destination in five minutes

1. In a copy, call `delegate` at minute three with billing first and marketing second. Predict the last successful transfer and inspect the returned fields.
2. Repeat with billing and reception starting at minute nine. Compare the stopping reasons and verify that neither transfer includes the dietary note or room number.
3. Write a checklist for someone reopening the expired request. Include one piece of state that must survive a worker restart.

<details>
<summary>Check your work</summary>

`delegate(3, ["billing", "marketing"])` reaches billing only, then stops for a human. Verify identity, case ownership and current status again. If a note leaks, check for whole-object serialization instead of deliberate field selection.
The second run returns `"expired"` after billing. Keep the number of transfers already used with the case so a restart cannot silently restore its budget.

</details>

## Quiz

1. A billing handoff record contains only approved fields. Which test could still uncover an accidental disclosure?
   - A. Verify that the final invoice omits the guest’s meal preference.
   - B. Check the full input received by billing, including history and earlier tool results.
   - C. Inspect only the fields in the new transfer record.

2. How could two agents exceed the two-transfer limit before the case expires?
   - A. They both check the same expiration time.
   - B. Each starts a new transfer counter on receipt.
   - C. They read the same booking reference.

3. Temporary chat access has expired. Which response is appropriate?
   - A. Erase the booking regardless of retention policy.
   - B. Automatically renew access because a booking exists.
   - C. Stop transfers and revalidate the request before reopening.

<details>
<summary>Answers and explanations</summary>

1. **B** — The framework may attach prior context alongside the transfer record. Check the actual receiving boundary.
2. **B** — Resetting the allowance defeats the intended case-wide limit.
3. **C** — A persistent booking and temporary permission to act on it have separate lifetimes.

</details>

## Interview

**Two minutes.** What if a specialist restarts halfway through? Score one point for each item.

- Name the durable source of truth.
- Save the remaining budget with the case.
- Revalidate expiry before resuming.

## Handoff

The reception lead should own unresolved transfers. Engineering must persist the shared counter and implement actual deletion of expired chat data. This simulation only blocks later access.

## Sources

- [OpenAI handoffs](https://github.com/openai/openai-agents-python/blob/main/docs/handoffs.md#input-filters) documents filtering the history passed to the next agent.
- [Session memory](https://github.com/openai/openai-agents-python/blob/main/docs/sessions/index.md) distinguishes conversation history from saved execution state.
- [Agent runner limits](https://github.com/openai/openai-agents-python/blob/main/docs/running_agents.md) describes bounded turns and handling exhausted runs.

---

[← Model Context Protocol and connectors](../AGT-05/README.md) · [Tools and agents](../../topics/AGT.md) · [Choose another topic →](../../README.md#learn-by-topic)
