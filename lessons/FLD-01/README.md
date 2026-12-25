# FLD-01 · Prototypes and user testing

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 1 of 6

**25 minutes** · Field exercise · Python 3.10+ for the example · Builds on [DSC-03](../DSC-03/README.md)

**Goal.** Watch someone try a prototype, find the first moment of confusion and test a single change.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **prototype** is a rough version of a product that lets you test an idea cheaply. It can be three index cards. Give the participant a goal in their own words. Let them decide where to click.

For instance, “Keep this order for the night shift” reveals whether a person can find the save action. “Press Save draft” tests whether they can follow your directions.

## Scenario

A warehouse clerk taps “Done” on a replacement order, then phones support to ask if anything shipped. Your goal is to let them save a draft without dispatching a truck. Before building the page, try a **paper prototype**. Each card shows what the clerk sees after an action.

## Worked example

```mermaid
flowchart TD
    A[Choose replacement] --> B[Review order]
    B -->|Save draft| C[Draft saved · nothing sent]
    B -->|Request dispatch| D[Confirm destination]
    D -->|Cancel| B
```

1. Draw cards for choosing an item, reviewing it, and seeing the result. In the first version label the draft button “Done”. You play the computer, swapping cards when a peer taps a control.
2. Read only “Prepare a replacement for tomorrow and leave it for your manager. Do not send it.” Record the first tap, questions and seconds spent at each card. Avoid pointing or giving clues.
3. Check whether the user can state what happened. A pause is a clue to investigate, never proof of confusion. In these invented notes, find the longest pause.

The clerk spends 3 seconds choosing an order, 18 reviewing it and 5 reading the result. Nothing ships, but the clerk says “I don’t know whether it saved.” Record a failed comprehension check. Ask what they expected to see on the review card.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py FLD-01`.

<!-- run-example -->
```python
def inspect(steps, final, sent):
    slowest = max(steps, key=steps.get)
    return slowest, final == "draft" and not sent

observed = {"choose": 3, "review": 18, "result": 5}
assert inspect(observed, "draft", True)[1] is False
assert inspect(observed, "draft", False)[1]
print(inspect(observed, "unknown", False))
```

```text
('review', False)
```

</details>

## Practice

### 1. Remove the hint

Your script says “Press Retry and then assign this ticket to yourself.” Rewrite it as a goal. Name a behavior you would record.

<details>
<summary>Check your answer</summary>

Try “The queue failed to load. You need to take responsibility for this ticket.” Record the first button they choose and whether ownership actually changes.

</details>

### 2. Run a second trial

1. Change only “Done” to another label. Leave the other cards as they were.
2. Give a second participant the same task. Record one quote, seconds spent on review, final state and accidental sends.
3. Ask, “What do you expect to happen now?” Record their answer before explaining the design.

Working solo? Trace each branch yourself and label the result a walkthrough. Keep user validation open.

<details>
<summary>Check your work</summary>

Try “Save draft” and keep the success message explicit. A pass requires a saved draft, zero dispatches and a correct explanation from the participant. The code checks only system state. If time improves but the person thinks a shipment went out, fix the confirmation and retest. Different participants can differ in experience.

</details>

## Quiz

1. Which prompt tests whether an operator can discover the right control?
   - A. Can you click the button next to Submit?
   - B. Save a draft using the Draft button.
   - C. Prepare this order so I can approve it tomorrow without dispatching it.

2. A clerk pauses for 16 seconds. What does this observation establish?
   - A. The exact cause of confusion
   - B. That the label needs changing
   - C. Time spent at that step

3. A participant saves a draft in three seconds and thinks a truck has left. Which result should you report?
   - A. Failure to create the draft
   - B. Correct system state with an incorrect understanding
   - C. Success because no truck left

<details>
<summary>Answers and explanations</summary>

1. **C** — The goal describes a real task and leaves the route open.
2. **C** — Behavior is observable. Ask what the clerk expected before attributing a cause.
3. **B** — Both the stored state and the person’s understanding matter for safe operation.

</details>

## Interview

In two minutes defend testing before coding. Score one point each for a neutral task, one observed behavior, one change and evidence that would disprove your idea.

**Handoff.** Ask the warehouse lead to watch the next trial and record accidental requests as well as completions.

## Sources

- [Digital Services Playbook 1](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md) recommends observing real tasks and testing prototypes with users.
- [Play 3](https://github.com/usds/playbook/blob/gh-pages/_plays/03.md) asks whether users can finish unaided and understand their current step.

---

[Customer delivery](../../topics/FLD.md) · [Pilot rollout and adoption →](../FLD-02/README.md)
