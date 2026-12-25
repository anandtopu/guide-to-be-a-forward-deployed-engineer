# AGT-07 · Choosing a level of autonomy

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 7 of 8

**30 minutes** · Intermediate · Builds on [AGT-03](../AGT-03/README.md), [AGT-04](../AGT-04/README.md)

**Goal.** Decide for each action whether the system asks first or acts alone, and name the person and evidence behind that choice.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know approvals, stored decisions and tool limits. Use Python 3.10+ offline.

## Key idea

**Autonomy** is how much a system may do before a person has to agree. Set it for each action. One assistant can look things up freely, ask before a refund and never touch the price list.

Think of a new employee at a hardware store. On the first day they can answer questions and fetch stock. After a month of good work they can hold items for customers. They still need a manager for a large refund, because the money is gone if they are wrong.

## Scenario

Ines manages a chain that rents out diggers, lifts and generators. An assistant proposes actions and staff approve every one. They click “approve” about 200 times a day, often within two seconds.

The vendor suggests turning approvals off. Ines wants a rule that removes the pointless clicks and keeps the ones that protect customers.

### How it works

Ask two questions about each action. **Reversibility** asks whether you can fully undo it, and for how long. **Reach** asks how many people one mistake affects. Together they set a ceiling, the most freedom the action can ever earn.

| Level | What the system does | What a person does |
| --- | --- | --- |
| Suggest | Drafts a proposal | Carries out the action |
| Ask first | Prepares the exact action | Approves or rejects it |
| Act and report | Acts, then shows what it did | Reviews and can undo |
| Act alone | Acts within fixed limits | Checks a sample of the log |

Evidence decides how close to the ceiling the action may get. Count the proposals a person checked properly, the corrections and the serious errors. A **serious error** is one the customer has defined in advance, such as sending a machine to the wrong site.

```mermaid
stateDiagram-v2
    [*] --> AskFirst
    AskFirst --> ActAndReport: evidence met and ceiling allows
    ActAndReport --> AskFirst: serious error
    ActAndReport --> AskFirst: model or tool changed
    ActAndReport --> AskFirst: wider reach
```

An action that changes something starts at “ask first” and moves up when its evidence and ceiling allow. A serious error sends it back. So does a new model, a new tool or a larger audience, because the old evidence describes a different system. Permission checks and spending caps apply at every level.

## Worked example

Ines sets a local rule. An action that cannot be undone always asks first. So does one that reaches more than 20 people. Anything else may act and report after 50 properly reviewed proposals with at most two corrections and no serious error. Reading public stock levels changes nothing, so it acts alone from the start.

The two-second clicks do not count as reviews. Ines counts only proposals that someone compared with the customer's order.

| Action | Undo | People reached | Reviewed, corrected, serious | Decision |
| --- | --- | --- | --- | --- |
| Look up stock | Nothing to undo | 0 | Not needed | Acts alone |
| Hold a machine for two hours | Release it | 1 | 60, 1, 0 | Acts and reports |
| Move a delivery | Until loading | 1 | 20, 0, 0 | Asks dispatcher |
| Refund a deposit | Cannot be undone | 1 | 80, 0, 0 | Asks branch manager |
| Change the price list | Restore old list | 900 | 200, 0, 0 | Asks pricing lead |

1. Holding a machine is within the ceiling and has enough evidence. Staff stop approving holds and check a daily list.
2. Moving a delivery has a clean record but only 20 reviews, so the dispatcher keeps approving for now.
3. The refund has a perfect record and still asks, because its ceiling comes from the action.
4. The price list can be restored, but 900 customers may already have seen the wrong price. Reach sets its ceiling.

Be careful with a clean record. If the true serious error rate were 6%, a clean run of 50 would still happen about 5% of the time. That is enough support for a two-hour hold and thin support for something harmful.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-07`.

<!-- run-example -->
```python
# action: (changes data, can undo, people reached, approver)
actions = {
    "look up stock": (False, True, 0, None),
    "hold machine": (True, True, 1, "counter staff"),
    "move delivery": (True, True, 1, "dispatcher"),
    "refund deposit": (True, False, 1, "branch manager"),
    "change prices": (True, True, 900, "pricing lead"),
}
# action: (reviewed, corrected, serious errors)
record = {"hold machine": (60, 1, 0), "move delivery": (20, 0, 0),
          "refund deposit": (80, 0, 0), "change prices": (200, 0, 0)}

def decide(name, evidence):
    if name not in actions:
        return "refuse"
    changes, can_undo, reach, approver = actions[name]
    if not changes:
        return "act alone"
    reviewed, corrected, serious = evidence.get(name, (0, 0, 0))
    allowed = can_undo and reach <= 20
    proven = reviewed >= 50 and corrected <= 2 and serious == 0
    return "act and report" if allowed and proven else f"ask {approver}"

for name in actions:
    print(f"{name}: {decide(name, record)}")

assert decide("refund deposit", {"refund deposit": (9999, 0, 0)}) == "ask branch manager"
assert decide("hold machine", {"hold machine": (60, 1, 1)}) == "ask counter staff"
assert decide("hold machine", {}) == "ask counter staff"  # new model, no record
assert decide("sell machine", record) == "refuse"
print(f"clean run of 50 at 6% risk: {0.94 ** 50:.1%}")
```
```text
look up stock: act alone
hold machine: act and report
move delivery: ask dispatcher
refund deposit: ask branch manager
change prices: ask pricing lead
clean run of 50 at 6% risk: 4.5%
```

</details>

## Field case

### The undo button that expires in ten minutes

A city recreation department lets an assistant cancel a swimming class when an instructor calls in sick. The project plan lists cancellation as reversible, so it was set to act and report. Read this fictional log.

| Time | Event |
| --- | --- |
| 16:00 | Assistant cancels the 18:00 class, but the sick note was for Thursday |
| 16:10 | System texts 34 families that the class is off |
| 16:45 | Supervisor opens the hourly report and sees the mistake |
| 16:50 | Supervisor restores the class. Eleven families do not come |

The record was reversible all afternoon. The effect was reversible for ten minutes, until the texts went out. An **undo window** only helps if someone looks inside it, and an hourly report cannot protect a ten-minute window. Reach also grew from one record to 34 families.

The team delays the texts by 60 minutes for classes at least two hours away and alerts the supervisor at once. Families still get an hour's notice. If nobody acknowledges within 30 minutes, the texts stay on hold and the case goes to the duty manager. With less than two hours to go, it asks before it cancels.

**An evening call.** At 22:00 an instructor cancels a 07:00 class. The duty manager left at 21:00 and the first supervisor arrives at 06:30. Families need to know before they leave home at about 06:40. Can the same rule handle this?

<details>
<summary>Check who can look inside the window</summary>

No. Nobody acknowledges by 22:30 and the duty manager has gone home, so the texts wait on hold until 06:30. That leaves ten minutes to review them and reach families. Send an on-call manager an “ask first” request tonight, with the instructor's message attached. If the city has nobody on call, report that gap. An empty shift is no reason for the assistant to approve itself.

</details>

## Practice

### 1. Quick check

The dispatcher has now reviewed 55 delivery changes with one correction and no serious error. The vendor then replaces the model. What level applies the next morning?

<details>
<summary>Check your reasoning</summary>

Ask first. The 55 reviews met the rule, but they describe the previous model. Keep them as history and start a new count.

</details>

### 2. Add an action in ten minutes

1. The assistant should email a rental summary to one customer. In a scratch copy, add it to `actions` with your own values and an approver.
2. Give it 70 reviews, 2 corrections and no serious errors. Predict the result, then run it.
3. The team now wants to send the same email to all 400 active customers. Decide what changes, and write one sentence that explains it to the sales lead.

<details>
<summary>Check your work</summary>

Sending has an effect outside the system, so the first value is `True`. A sent email cannot be recalled reliably, so `can_undo` is `False`. The result is “ask” followed by your approver, whatever the record says.

Sending to 400 people breaks the 20-person limit as well. You might say, “The assistant prepares the mailing, and you approve the final text and recipient list.”

</details>

## Quiz

1. An assistant has issued 500 supervised refunds with no errors. Refunds cannot be taken back. Under the lesson's rule, what level applies?
   - A. Act and report, because 500 clean reviews exceed the minimum.
   - B. Act alone, because a perfect record removes the need for a person.
   - C. Ask first, because the ceiling comes from the action itself.

2. A setting can be restored within 15 minutes of a change. Staff review the change report every four hours. How should you treat the change?
   - A. As hard to undo, because most reviews come too late.
   - B. As reversible, because the system keeps a restore option.
   - C. As read-only, because the report records what happened.

3. Staff approve 200 proposals a day at two seconds each. What is the best first change?
   - A. Remove all approvals, because staff rarely reject anything.
   - B. Drop approval for proven, reversible, small actions and study the rest.
   - C. Add a second approver to every proposal so each one gets four seconds.

<details>
<summary>Answers and explanations</summary>

1. **C** — Evidence can raise an action only as far as its ceiling. An irreversible action stays at ask first.
2. **A** — For most changes, the option to restore expires before anyone reads the report. Shorten the review time or delay the effect.
3. **B** — Fewer, better reviews protect customers more than many quick ones.

</details>

## Interview

**Two minutes.** A sponsor wants the agent to run without approvals by next month. How do you respond? Score one point for each item.

- Split the request into separate actions.
- Use reversibility and reach to set a ceiling for each.
- State the evidence, the owner and what sends an action back.

## Handoff

Give the operations lead the action table, the named approvers and a backup for each. Record the thresholds as the customer's own decision, with a review date. Test that one person can return every action to “ask first” in a single step.

## Sources

- [Levels of Autonomy for AI Agents](https://arxiv.org/abs/2506.12469) treats autonomy as a design choice separate from capability. It warns that approvers can disengage and approve without real review.
- [OpenAI's practical guide to building agents](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf) recommends rating tools by write access, reversibility, permissions and financial impact, with human oversight of sensitive or irreversible actions until confidence grows. This lesson's fixed ceiling is stricter, and its numeric thresholds are local examples.

---

[← Memory, delegation and handoffs](../AGT-06/README.md) · [Tools and agents](../../topics/AGT.md) · [Sandboxing generated code →](../AGT-08/README.md)
