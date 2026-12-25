# FLD-01 · Prototypes and user testing

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **25 minutes** · Builds on [DSC-03](../DSC-03/README.md)

## Scenario

A warehouse clerk taps “Done” on a replacement order, then phones support to ask if anything shipped. Your goal is to let them save a draft without dispatching a truck. Before building the page, try a **paper prototype**. Each card shows what the clerk sees after an action.

```mermaid
flowchart TD
    A[Choose replacement] --> B[Review order]
    B -->|Save draft| C[Draft saved · nothing sent]
    B -->|Request dispatch| D[Confirm destination]
    D -->|Cancel| B
```

1. Draw cards for choosing an item, reviewing it, and seeing the result. In the first version label the draft button “Done”. You play the computer, swapping cards when a peer taps a control.
2. Read only “Prepare a replacement for tomorrow and leave it for your manager. Do not send it.” Record the first tap, questions and seconds spent at each card. Avoid pointing or giving clues.
3. Check whether the user can state what happened. A pause is a clue to investigate, never proof of confusion. In these invented notes, the largest pause is on review.

Run the example from the guide root with `python3 tools/example.py FLD-01`.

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

## Practice

Change one label and repeat with another peer. Log a direct quote, time at review, final state and accidental sends. If alone, walk each branch yourself and label it a walkthrough. Keep user validation open.

<details>
<summary>Check your work</summary>

Try “Save draft” and keep the success message explicit. A pass requires a saved draft, zero dispatches and a correct explanation from the participant. The code checks only system state. If time improves but the person thinks a shipment went out, fix the confirmation and retest. Different participants can differ in experience.

</details>

## Interview

In two minutes defend testing before coding. Score one point each for a neutral task, one observed behavior, one change and evidence that would disprove your idea.

**Handoff.** Ask the warehouse lead to watch the next trial and record accidental requests as well as completions.

## Sources

- [Digital Services Playbook 1](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md) recommends observing real tasks and testing prototypes with users.
- [Play 3](https://github.com/usds/playbook/blob/gh-pages/_plays/03.md) asks whether users can finish unaided and understand their current step.
