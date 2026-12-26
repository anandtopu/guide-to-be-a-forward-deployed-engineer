# FLD-01 · Prototypes and user testing

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 1 of 8

**40 minutes** · Basic · Field exercise · Python 3.10+ for the example · Builds on [DSC-03](../DSC-03/README.md)

**Goal.** Watch someone try a prototype, find the first moment of confusion and test a single change.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a field exercise. You will draw screens on paper, hand them to another person and watch. You need paper or index cards, a pen, a timer and, ideally, a person for ten minutes. The Python example is optional.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Time the steps of a task and tell waiting from hands-on work, as you did in the [worked example of DSC-03](../DSC-03/README.md#worked-example).
- Write a short instruction in plain sentences and read it aloud.
- Draw a box with two labelled buttons in it. No drawing skill is needed.
- Optional. Run one command in a terminal for the Python check. [ENG-01](../ENG-01/README.md) teaches that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Prototype.** A rough, cheap version of a product, made to answer one question before anyone builds the real thing. New in this lesson.
- **Paper prototype.** Screens drawn by hand on paper or cards. A person swaps the cards to play the part of the computer. New in this lesson.
- **Participant.** The person who tries the prototype while you watch. Choose someone who does the real job, or could. New in this lesson.
- **Facilitator.** The person who runs the session. They read the task, stay quiet and step in only when the participant is completely stuck. New in this lesson.
- **Task prompt.** The goal you read to the participant. It uses their words and names no button. New in this lesson.
- **Assisted attempt.** A try in which you gave a hint or an explanation. It can show that a hint works. It cannot show that the screen works alone. New in this lesson.
- **Comprehension check.** A question at the end that asks the participant to say what they think just happened. New in this lesson.
- **Workflow.** The route a request takes through people and systems. Taught in [DSC-03](../DSC-03/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. A clerk sends a form at minute 4. The supervisor opens it at minute 12 and signs at minute 13. How much of the approval step was waiting?</summary>

Eight minutes. The form waited from 4 to 12, and the review took one minute. If that was not quick, repeat the timeline exercise in [DSC-03](../DSC-03/README.md#worked-example).

</details>

<details>
<summary>2. You watch an operator stop for twenty seconds in the middle of a task. Can you say why from the pause alone?</summary>

No. A pause gives you a question to ask. It does not give you the reason. [DSC-03](../DSC-03/README.md#key-idea) makes the same point about waits in a workflow.

</details>

**Pick your path.** New to user testing: read in order. Have run a usability session before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **prototype** is a rough version of a product that lets you test an idea cheaply. It can be three index cards with one screen drawn on each. You hand it to a person who does the real job, give them a goal in their own words and let them decide where to tap.

The goal has to leave the route open. “Keep this order for the night shift” reveals whether a person can find the save action. “Press Save draft” tests only whether they can follow your directions.

Here is the same idea away from software. Before you print 200 party invitations, you hand one draft to a friend and ask, “When do you need to arrive, and where?” You do not point at the date. If your friend hunts around the page for it, you have learned that the layout hides the date, and it cost you one sheet of paper. If you had asked, “Can you read the date in the bottom corner?”, your friend would have found it and you would have learned nothing.

**Choose the cheapest prototype that can answer your question.** Paper is enough for some questions and useless for others.

| Your question | Cheapest prototype that can answer it | Why |
| --- | --- | --- |
| Does a clerk understand this button label? | Paper cards | The words and their order are all you need to show. |
| Can a clerk get through five screens on a handheld scanner? | A clickable mock-up on the real device | Screen size, scrolling and thumbs change the answer. |
| Does a screen reader announce the error? | Working controls with assistive software | Only real code talks to a screen reader. |
| Is saving fast enough on the warehouse network? | Working code on that network | Paper has no delay. |

**Write down the observation you need before you make the prototype.** For a label test, you need three things from each person.

| What you record | Why it matters | Example note |
| --- | --- | --- |
| The first choice | It shows what the screen suggested before any help arrived. | First tap on the review card: Done |
| What the person expected | It tells you which words or shapes misled them. | “I thought Done would send it.” |
| How they describe the outcome | A correct tap with a wrong belief is still unsafe. | “I don’t know whether it saved.” |

One rule keeps your notes honest. If you had to explain a label midway through the trial, mark the attempt as **assisted**. An assisted attempt tells you that the screen plus your explanation works. The clerk on the night shift will not have you standing next to them.

**Why a customer cares.** A label you change on a card costs a minute. The same label, found after release, costs retraining, support calls and sometimes a truck sent to the wrong dock. Testing first also gives the customer’s staff a say in the tool before it lands on them, which makes later adoption easier.

> [!TIP]
> The screen is under test. The person is helping you test it. Say so at the start of every session. People who think they are being examined hide their confusion, and confusion is the thing you came to see.

## Scenario

A warehouse clerk taps “Done” on a replacement order, then phones support to ask whether anything shipped. Your goal is to let clerks save a draft without dispatching a truck. Before anyone builds the page, you will try a **paper prototype**. Each card shows what the clerk sees after one action.

Three words carry the scenario. A **replacement order** asks the depot to send a new part for broken equipment. A **draft** is an order that has been stored and not yet sent, so a manager can check it in the morning. To **dispatch** an order is to send it to the depot, where a truck is loaded.

Four people have a stake in the screen.

| Person | What they need | What they can tell you |
| --- | --- | --- |
| Night-shift clerk | To leave an order for the manager and go home sure that nothing shipped | What the screen seems to say |
| Warehouse lead | No truck sent without approval | Which mistakes cost money |
| Support agent | Fewer “did it ship?” calls | What clerks ask on the phone |
| You | Evidence about the label before the page is built | Nothing yet. That is why you test |

Your constraint is time. You have one afternoon, paper, and two clerks who can each spare fifteen minutes. Success is narrow and checkable: a clerk who gets no hint stores a draft, dispatches nothing and can tell you what happened.

### How it works

A test is a loop with five steps. Each one leaves something on paper.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Write the question and the observation you need | One sentence and a blank note sheet |
| 2 | Draw one card for each thing the person can see | A stack of cards |
| 3 | Write the task as a goal | A script you can read aloud |
| 4 | Read the goal, then watch and stay quiet | Notes with times, taps and quotes |
| 5 | Score three checks and change one thing | A result and one new card |

**Step 1 comes first because a prototype without a question tests nothing.** “Is the screen good?” has no answer. “Can a clerk store an order without sending it, and say so afterwards?” does.

**Step 2 uses paper because paper is quick to change.** You play the computer. When the participant taps a drawn button, you put down the card that the real screen would show next.

**Step 3 strips out hints.** A task that repeats the label of the button you hope the person will find is a hint. If the button says Save draft, a task that says “save a draft” has told the person where to tap. The safest task uses no button word at all.

**Step 4 is the hard one.** You will want to help. Stay quiet, count seconds and write down what you hear. When someone asks what a button does, turn the question back: “What would you expect it to do?”

**Step 5 scores the attempt on three separate checks.** The stored result must be right. The person must have had no help. The person must be able to say what happened. Then you change one thing, so that you know what caused any difference in the next trial.

```mermaid
flowchart TD
    A[Write the question] --> B[Draw the cards]
    B --> C[Read the goal aloud]
    C --> D[Watch and stay quiet]
    D --> E{All three checks pass}
    E -->|Yes| F[Repeat with a new person]
    E -->|No| G[Change one thing]
    G --> C
```

The diagram reads from top to bottom. You write the question, draw the cards, read the goal aloud and watch without helping. Then you ask whether all three checks passed. If they did, you repeat the same test with a new person. If any check failed, you change one thing and read the same goal to the next participant.

## Worked example

You will run one session with the first version of the cards and score it. The single change, and the second session, are yours to do in [Practice](#practice).

### Step 1. Write the question and draw the cards

The question is: **can a clerk store a replacement order for the manager without dispatching it, and say afterwards what happened?**

Draw these cards. In this first version the button that stores a draft is labelled “Done”, because that is what the current system calls it.

| Card | What the clerk sees | Controls you draw |
| --- | --- | --- |
| Choose replacement | A list of three parts for pallet jack 7 | Each part can be tapped |
| Review order | The chosen part, quantity 1, destination Dock 4 | **Done** and **Request dispatch** |
| Result | A tick and the word “Done” | None |
| Confirm destination | “Send to Dock 4 today?” | **Confirm** and **Cancel** |

The cards connect like this. The diagram shows the design you are aiming for, where the storing button says what it does.

```mermaid
flowchart TD
    A[Choose replacement] --> B[Review order]
    B -->|Save draft| C[Draft saved · nothing sent]
    B -->|Request dispatch| D[Confirm destination]
    D -->|Cancel| B
```

The clerk starts by choosing a replacement and arrives at the review card. From there one button stores a draft and shows that nothing was sent. The other button asks for dispatch and leads to a card that confirms the destination. Cancel on that card returns to the review. In version 1 the first of those buttons reads “Done” and the result card shows only a tick.

### Step 2. Write the script

A script keeps every session the same, so that a difference between two sessions comes from the cards. This one fits on half a page.

| Part | Version 1 script, filled in |
| --- | --- |
| Question | Can a clerk store a replacement order without dispatching it, and say what happened? |
| Participant | One warehouse clerk who has not seen the cards. Fifteen minutes. |
| Roles | You facilitate and play the computer. A colleague takes notes if one is free. |
| Say first | “Thank you for helping. We are testing these screens, not you. Nothing here is real, so nothing will ship. Please say what you are thinking as you go. I will stay quiet while you work.” |
| Task, read once | “Prepare a replacement for tomorrow and leave it for your manager. Do not send it.” |
| Record | The first tap on each card. Seconds on each card. Every question, word for word. Any hint you gave. |
| Ask at the end | “What do you think just happened to the order?” Then, “What did you expect to see on that screen?” |
| Rules for you | Do not point. Do not name a button. If asked what something means, say, “What would you expect it to do?” If the clerk is completely stuck, give one hint and mark the attempt as assisted. |

Check the task against the cards. It contains “prepare”, “leave” and “send”. None of those words is printed on a button, so the task gives nothing away.

Compare a few prompts before you write your own.

| Leading prompt | What it really tests | Neutral prompt |
| --- | --- | --- |
| “Tap Done to keep the order.” | Whether the clerk can find a word you just said | “Leave this order for your manager. Do not send it.” |
| “Would you use the dispatch button here?” | Whether the clerk agrees with you | “This part is needed at Dock 4 today. Get it moving.” |
| “Is this screen clear?” | Politeness | “What do you think happens if you tap that?” |

### Step 3. Run the session

Read only the task. Start the timer when you put down the first card. Do not point or give clues.

```mermaid
sequenceDiagram
    participant F as Facilitator
    participant C as Clerk
    participant P as Computer
    F->>C: Reads the goal aloud
    C->>P: Taps a part after 3 seconds
    P-->>C: Shows the review card
    Note over C: Pauses for 18 seconds
    C->>P: Taps Done
    P-->>C: Shows the result card
    F->>C: Asks what just happened
    C-->>F: Says they do not know whether it saved
```

The diagram shows three roles: the facilitator, the clerk and the person playing the computer. In this session you are both the facilitator and the computer. The facilitator reads the goal. The clerk taps a part after 3 seconds and the computer shows the review card. The clerk pauses for 18 seconds, taps Done and sees the result card. The facilitator then asks what just happened, and the clerk says they do not know whether it saved.

Here is the note sheet from that session.

| Card | Seconds | First tap | What the clerk said |
| --- | ---: | --- | --- |
| Choose replacement | 3 | The drive wheel | Nothing |
| Review order | 18 | Done | “Done… does Done mean it goes?” |
| Result | 5 | None | “I don’t know whether it saved.” |

The session took 3 + 18 + 5 = 26 seconds. The longest stretch was the 18 seconds on the review card.

One exchange on the review card matters for scoring.

> **Clerk** “Does Done mean it goes?”
>
> **Facilitator** “What would you expect it to do?”
>
> **Clerk** “I suppose it means I’m finished.” *(taps Done)*

The facilitator explained nothing, so the attempt stays unaided. If the reply had been “Done just stores it”, the same tap would count as assisted.

### Step 4. Score three checks

| Check | Question | Session 1 | Result |
| --- | --- | --- | --- |
| Stored result | What was stored, and did anything ship? | A draft. No dispatch. | Pass |
| Help | Did you give a hint or an explanation? | No. You turned the question back. | Unaided |
| Understanding | Can the clerk say what happened? | “I don’t know whether it saved.” | Fail |

Nothing shipped, and the session still failed. Record it as a **failed comprehension check**. A clerk who is unsure will do what the real clerk did, which is phone support or enter the order again.

Now deal with the pause. A pause is a clue to investigate. It is never proof of confusion, because the clerk could have been reading the part number. So you ask the second closing question.

> **Facilitator** “What did you expect to see on that screen?”
>
> **Clerk** “Done sounds like finished and gone. I was looking for something that said it would wait for my manager.”

Sort what you now hold into two columns before you touch the cards.

| You observed | The clerk’s interpretation |
| --- | --- |
| 18 seconds on the review card before the first tap | “Done sounds like finished and gone.” |
| A question about the Done button | “I was looking for something that said it would wait.” |
| A draft stored and nothing dispatched | |
| “I don’t know whether it saved.” | |

The left column is evidence. The right column is one person’s explanation, and it gives you a hypothesis to test: the label does not say what will happen. You test it by changing that one label and running the same task with a new person.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. It checks one of the three things you scored by hand, the stored result, and reports the slowest card. The numbers are the seconds from the note sheet. From the repository root, run `python3 tools/example.py FLD-01`.

If you would like to read the code, [ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. These pieces are new.

| Code | What it means |
| --- | --- |
| `max(steps, key=steps.get)` | The name with the largest value. `key=steps.get` tells Python to compare the seconds, since it would otherwise compare the names |
| `final == "draft" and not sent` | True only when both parts hold: the state is a draft, and no truck was sent |
| `inspect(...)[1]` | The second of the two values the function returns. Counting starts at 0 |
| `... is False` | True when the value is exactly `False` |

<!-- run-example -->
```python
def inspect(steps, final, sent):
    """Return the slowest card and whether the stored result is safe."""
    slowest = max(steps, key=steps.get)            # the card with the most seconds
    return slowest, final == "draft" and not sent  # safe means a draft and no truck


observed = {"choose": 3, "review": 18, "result": 5}  # seconds on each card
assert inspect(observed, "draft", True)[1] is False  # a draft exists but a truck left
assert inspect(observed, "draft", False)[1]          # a draft exists and nothing shipped
print(inspect(observed, "unknown", False))           # nobody can say what was stored
```

```text
('review', False)
```

</details>

The printed line says that the review card was slowest and that a session with an unknown stored result is not safe. The two assertions cover the other cases: a draft with a truck sent fails, and a draft with nothing sent passes. Notice what the function cannot see. It has no input for the clerk’s understanding or for your hints. Those two checks stay with the person holding the note sheet.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Naming the button in the task | Everyone succeeds, and the first real clerk still phones support. | State the goal in the clerk’s words. Check that no button word appears in it. |
| Explaining a label, then counting the attempt as a success | Your notes say the screen works when it needed you. | Mark the attempt as assisted. Fix the screen and test it on a new person. |
| Treating a pause as proof of confusion | You redesign the card where someone was only reading. | Ask what the person expected to see. Record the answer as their interpretation. |
| Checking only what was stored | A clerk stores a draft, believes a truck left and phones support. | Ask every participant what they think just happened. |
| Changing three things between sessions | The second session goes better and you cannot say why. | Change one thing. Keep the task and the other cards the same. |

## Field case

### A clerk saves the order twice

You give two clerks the revised draft screen. Each can now find “Save draft”. One creates two drafts for the same truck. Before proposing a warning dialog, reconstruct what the clerk saw.

| Elapsed time | Screen | Observed action |
| --- | --- | --- |
| 0 seconds | Save draft | Taps once |
| 2 seconds | Save draft, unchanged | Taps again |
| 4 seconds | Draft saved | Asks which draft the manager will see |

> **Facilitator** “What did you expect after the first tap?”
>
> **Clerk** “The scanner sometimes misses touches. I figured it missed that one.”

Write the explanation down as the clerk’s interpretation. Your observation proves only that the screen looked unchanged and the clerk tapped twice. Test a cheaper hypothesis before adding a dialog to every order.

Draw a fourth card saying **Saving draft…**. Show it immediately. Keep the delay at four seconds and prevent a second submission during that interval. Afterward show the saved draft number. Ask the next clerk to identify the record their manager should open. Count attempted taps separately from stored drafts.

**The connection drops during the wait.** The clerk still needs to go home. Sketch the next card.

<details>
<summary>Compare a recovery card</summary>

“Still checking whether draft 48 was saved. Check status before starting another draft.” Use 48 only if you issued that reference before submission. Offer a lookup by that reference. A disabled button helps during a delay, but a retry also needs protection against creating another record.

</details>

## Practice

### 1. Basic · Remove the hint

Your script says “Press Retry and then assign this ticket to yourself.” Rewrite it as a goal. Name a behavior you would record.

<details>
<summary>Check your answer</summary>

Try “The queue failed to load. You need to take responsibility for this ticket.” Record the first button they choose and whether ownership actually changes.

</details>

### 2. Intermediate · Run a second trial

1. Change only “Done” to another label. Leave the other cards as they were.
2. Give a second participant the same task. Record one quote, seconds spent on review, final state and accidental sends.
3. Ask, “What do you expect to happen now?” Record their answer before explaining the design.

Working solo? Trace each branch yourself and label the result a walkthrough. Keep user validation open.

<details>
<summary>Check your work</summary>

Try “Save draft” and keep the success message explicit. A pass requires a saved draft, zero dispatches and a correct explanation from the participant. The code checks only system state. If time improves but the person thinks a shipment went out, fix the confirmation and retest. Different participants can differ in experience.

</details>

### 3. Advanced · Report on seven sessions

A week later you have notes from seven sessions. Three clerks saw version A, where the storing button says “Done”. Three clerks and one shift supervisor saw version B, where it says “Save draft”. Every session used the same task. The warehouse lead asks, “Did the new label fix it? Can we build it?”

| Session | Role | Version | Hint given | Stored result | Truck sent | Explained it correctly |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | Clerk | A · Done | No | Draft | No | No. “I don’t know whether it saved.” |
| P2 | Clerk | A · Done | Yes. You said what Done does. | Draft | No | Yes |
| P3 | Clerk | A · Done | No | Dispatch requested | Yes | Yes. “I think I just sent it.” |
| P4 | Clerk | B · Save draft | No | Draft | No | Yes |
| P5 | Clerk | B · Save draft | No | Draft | No | No. “It’s on its way to the depot.” |
| P6 | Clerk | B · Save draft | No | Draft | No | Yes |
| P7 | Supervisor | B · Save draft | No | Draft | No | Yes |

An unaided pass needs all three checks: no hint, a draft stored with no truck sent, and a correct explanation. Work on paper or in Python. Hand in four things.

1. The number of clerks who passed unaided in each version, as a fraction.
2. For each session that did not pass, the check it failed.
3. What you do with P7, and why.
4. Three sentences for the warehouse lead: what the sessions show, what they cannot show and the one change you would test next.

<details>
<summary>Compare with a worked solution</summary>

**1. Version A: 0 of 3 clerks. Version B: 2 of 3 clerks.**

**2. Each failure has a different cause.** P1 failed understanding. P2 was assisted, so the attempt cannot count as unaided even though everything else was right. P3 failed the stored result, because a truck was requested. P5 stored a draft and believed a truck had left, which fails understanding. Quiz question 3 asks about the same situation.

**3. Report P7 on its own line.** A supervisor approves orders every day and is not the person the screen is for. Adding P7 to the clerks would turn 2 of 3 into 3 of 4 and make the label look better than the clerks’ sessions show.

**4. One possible answer.** “With the Save draft label, two of three clerks stored an order without help and could say what happened, against none of three with Done. Six clerks on paper cannot tell us how the handheld behaves on a busy shift, and different people saw each version. One clerk still believed a truck had left, so next I would change only the result card to say that nothing has been sent, and test it with three new clerks.”

**How to check yourself.** A correct answer has 0 of 3 and 2 of 3. If you got 1 of 3 for version A, you counted P2, who had a hint. If you got 3 of 3 for version B, you scored P5 on the stored result alone. If you got 3 of 4, you mixed the supervisor in with the clerks. If your next change touches the label again, look at P5: the label worked for that clerk and the confirmation did not.

This Python version prints the same result. It was run as shown.

Reading it is optional. These pieces go beyond the worked example in [ENG-02](../ENG-02/README.md).

| Code | What it means |
| --- | --- |
| `state != "draft" or sent` | True when the state is anything but a draft, or a truck was sent |
| `[s for s in SESSIONS if ...]` | A new list of the sessions that pass the test. `s[2]` is the third value in a session |
| `problems(*s[3:])` | `s[3:]` is everything from the fourth value on. The star hands those values over as separate inputs |
| `if problems(...)` | An empty list counts as false, so this keeps the sessions that had at least one problem |
| `"passed" if not problems(...) else "did not pass"` | One text or the other, depending on the condition |
| `f"{label}: ..."` | An **f-string**. Python replaces each part in braces with its value |
| `', '.join(why)` | Join the reasons into one text with commas between them |

```python
SESSIONS = [
    # id, role, label on the button, got a hint, stored state, truck sent, explained it correctly
    ("P1", "clerk", "Done", False, "draft", False, False),
    ("P2", "clerk", "Done", True, "draft", False, True),
    ("P3", "clerk", "Done", False, "dispatch requested", True, True),
    ("P4", "clerk", "Save draft", False, "draft", False, True),
    ("P5", "clerk", "Save draft", False, "draft", False, False),
    ("P6", "clerk", "Save draft", False, "draft", False, True),
    ("P7", "supervisor", "Save draft", False, "draft", False, True),
]


def problems(hint, state, sent, explained):
    """Return every reason this session is not an unaided pass."""
    found = []
    if hint:
        found.append("assisted")
    if state != "draft" or sent:
        found.append("wrong state")
    if not explained:
        found.append("wrong understanding")
    return found


for label in ("Done", "Save draft"):
    clerks = [s for s in SESSIONS if s[2] == label and s[1] == "clerk"]
    failed = [(s[0], problems(*s[3:])) for s in clerks if problems(*s[3:])]
    print(f"{label}: {len(clerks) - len(failed)} of {len(clerks)} clerks passed unaided")
    for name, why in failed:
        print(f"  {name} did not pass: {', '.join(why)}")

for s in SESSIONS:
    if s[1] != "clerk":
        result = "passed" if not problems(*s[3:]) else "did not pass"
        print(f"Reported separately: {s[0]} ({s[1]}) {result}")
```

```text
Done: 0 of 3 clerks passed unaided
  P1 did not pass: wrong understanding
  P2 did not pass: assisted
  P3 did not pass: wrong state
Save draft: 2 of 3 clerks passed unaided
  P5 did not pass: wrong understanding
Reported separately: P7 (supervisor) passed
```

A reviewer would look for three things: each failure is tied to one named check, the supervisor is kept apart from the clerks, and the proposed next step changes one thing.

</details>

## Quiz

1. Which prompt tests whether an operator can discover the right control?
   - A. Can you click the button next to Submit?
   - B. Save a draft using the Draft button.
   - C. Prepare this order so I can approve it tomorrow without dispatching it.

2. A clerk pauses for 16 seconds, asks what a button means and saves after you explain it. What should your notes say?
   - A. The label caused a 16-second delay
   - B. The clerk completed the task unaided after a short pause
   - C. The clerk completed the save with assistance

3. A participant saves a draft in three seconds and thinks a truck has left. Which result should you report?
   - A. Failure to create the draft
   - B. Correct system state with an incorrect understanding
   - C. Success because no truck left

<details>
<summary>Answers and explanations</summary>

1. **C** — The goal describes a real task and leaves the route open.
2. **C** — Record the pause, question and hint. The explanation changed the trial, so it cannot establish unaided success.
3. **B** — Both the stored state and the person’s understanding matter for safe operation.

</details>

## Interview

**Give a two-minute answer, then score it.** “We are short of time. Why test on paper before we write the code?”

Give yourself one point for each observable behavior.

- You state a neutral task that names no control.
- You name one behavior you would observe, such as the first tap or what the person says happened.
- You commit to one change between trials.
- You say what evidence would disprove your idea.

Repeat until you can score four without reading.

## Handoff

After the session, send the warehouse lead a short note. A good handoff gives an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “One clerk tried a paper version of the order screen today. With the button labelled Done, they stored a draft and nothing shipped, but they could not tell whether it had saved. This was one person with paper cards, so it cannot tell us how the handheld behaves on a busy shift. Tomorrow at 14:00 I will run the same task with one changed label. Please watch that trial and tally accidental dispatch requests as well as completed drafts. You decide afterwards whether the new label goes to the build team.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | A draft was stored, nothing shipped, and the clerk could not tell whether it had saved. |
| Limitation | One person, paper cards. |
| Next action | The same task with one changed label, tomorrow at 14:00. |
| Owner | The warehouse lead watches, tallies accidental requests and decides. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used paper, one clerk and a note sheet. A real project keeps the loop and adds people, rounds and rules about data.

| | In this lesson | On a real project |
| --- | --- | --- |
| Participants | One or two people you could find | About five per round, or three or four from each distinct group, over several rounds |
| Session | A few minutes | Usually 30 to 60 minutes, with a break between sessions |
| Roles | You do everything | A moderator, a note-taker and quiet observers |
| Prototype | Paper cards | Sketches first, then a coded prototype on the real device |
| Record | A note sheet | An issues log, and recordings where people have agreed to them |
| Output | One changed label | A short list of findings, each tied to what people did |

**How many people.** Jakob Nielsen’s widely quoted model says a first study with five users finds about 85% of the usability problems in a design, assuming each user reveals about 31% of them. His advice is to spend the budget on several small rounds: test, fix, test again. He also gives the limit. If your users fall into distinct groups, such as clerks and supervisors, test each group. That is why P7 sat on a separate line in the Advanced exercise.

**How sessions run.** The UK government’s Service Manual says moderated sessions usually last 30 to 60 minutes, that you should plan no more than six one-hour sessions in a day and leave at least 15 minutes between them. It asks the moderator to explain that the service is being tested and the participant is not, to ask people to say their thoughts as they go, to stay mostly quiet, and to help someone back on track if they get completely stuck. The 18F method adds a division of labor: observers keep a rolling issues log and pass questions to the moderator, so the participant hears one voice.

**What teams build with.** GOV.UK’s guidance describes two kinds of prototype: quick sketches for early ideas, and coded prototypes that behave like a real site, which it calls better for user research because they are more realistic. UK government teams build those with the GOV.UK Prototype Kit, a tool that anyone can use to make interactive prototypes. The same guidance gives two rules that apply to any tool. Do not copy prototype code into production, because it was never written to be secure or fast. Protect a prototype with a password so nobody mistakes it for a real service.

**People’s data.** A session produces notes, quotes and sometimes recordings of real staff. The Service Manual tells teams to decide in advance whether to record, and to store personal data securely. On a customer site, the customer’s legal or privacy team decides what you may record, how long you keep it and who may see it. Ask before the first session.

**Why early.** Jakob Nielsen’s article on paper prototyping repeats a common software estimate: a change made before coding is roughly a hundred times cheaper than the same change after implementation. Treat the number as a rule of thumb.

The simple version in this lesson breaks in four places.

- **Colleagues are not users.** A peer who knows the product will find the button. Use peers to rehearse your script, then test with people who do the job.
- **Paper hides time and failure.** Cards cannot show a slow save, a dropped connection or a touch the scanner missed. The [field case](#field-case) needed a “Saving draft…” card for that reason, and some questions need working code.
- **People are polite.** Nielsen lists filtered responses as a weakness of thinking aloud: participants may hold back to seem capable. Trust what they do over what they say they like.
- **Small rounds find problems. They do not measure rates.** “Two of three clerks” tells you where to look next. It cannot tell the sponsor what percentage of 400 clerks will succeed. [FLD-02](../FLD-02/README.md) teaches the measurement that can.

> [!WARNING]
> Never run a prototype against live systems. A clerk who taps “Request dispatch” on a clickable mock-up connected to the real depot has sent a real truck. Use invented orders and a prototype that cannot write anywhere.

### A real case

In the summer of 2012 the UK’s Government Digital Service was preparing to launch GOV.UK, the single website that replaced its older government sites. Before launch, the team ran four rounds of one-to-one lab sessions in London, Manchester, Birmingham and Glasgow. Each round had twelve participants, chosen to match the content being tested, and the team aimed to include at least two people with disabilities in every round. One finding was as small as a label. The only way back to the home page was to click the GOV.UK logo, and very few people realised they could. The team added a “Home” link to the top of every page. A second finding concerned search. Each result carried two links, one to the content and one to its section, and the section link led people down the wrong path. The team removed it. A third was that two kinds of page put their tabs in different places, which confused people, so the tabs were moved to match. The team described the fixes in [Learning from user testing](https://gds.blog.gov.uk/2012/08/24/learning-from-user-testing/) and the method in [Testing GOV.UK with real users](https://gds.blog.gov.uk/2012/10/05/testing-gov-uk-with-real-users/), and said testing would continue after launch.

Take three things from it. Each finding came from what people did, such as failing to find the way home. Each fix was one small change that could be tested again in the next round. And a team with a national launch date still made time for four rounds, and fixed what it found before launch.

### Project task

Run a complete paper test of your own. Allow 60 to 90 minutes. You need paper or index cards, a pen, a timer, a text editor and one or two willing people.

A fictional bike repair shop, Copperwheel Cycles, uses a tablet at the workbench. When a mechanic marks a job “Ready”, the customer gets a text message telling them to collect the bike. Mechanics often need to park a job that is waiting for parts, and several have texted customers by mistake. You may invent every other detail.

1. **Build the basic version.** Write your question in one sentence. Draw three or four cards for parking a job, with the labels the shop uses today. Write a half-page script with the same eight parts as the one in this lesson. Run it with one person and fill in a note sheet.
   **Check.** No word in your task appears on a button. The note sheet has a first tap and a time for every card, the stored result, whether you gave a hint, and the person’s own words about what happened.
2. **Extend it.** Score the three checks. Choose one change and redraw only that card. Run the same task with a second person. Write a findings table with both sessions side by side, and mark every line as observed or as the participant’s interpretation.
   **Check.** Lay the two sets of cards next to each other. They differ in exactly one place. A reader of your table can tell which statements you saw and which you were told.
3. **Harden it.** Add the cards that paper usually hides: a “Parking job…” card for a four-second delay and a card for a lost connection. Write one line of consent to read out before each session and one line on where your notes are kept. Then give your script and cards to someone else and let them run a session while you take notes.
   **Check.** The other person runs the session without asking you a question. Your half-page readout ends with a paragraph titled “What this cannot show”.

Keep the script, the cards and the readout. They are a small version of the work behind the supervisor’s approval step in [CAP-05](../CAP-05/README.md), where a person must understand what an agent is about to do before allowing it.

### Keep learning

- [Using moderated usability testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing) in the GOV.UK Service Manual. Read the advice on designing tasks and on running a session. It is the clearest official guide to the kind of session you just ran. Suits a Basic reader.
- [Usability test scripts and handouts](https://sensible.com/download-files/) by Steve Krug. Free files to adapt, including the script he reads at the start of a session and a sheet of neutral things a facilitator can say. Suits a Basic reader.
- [Thinking Aloud: The #1 Usability Tool](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/) by Jakob Nielsen. A short account of why asking people to talk as they work is cheap and robust, and where it misleads. Suits a Basic reader.
- [Why You Only Need to Test with 5 Users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) by Jakob Nielsen. Read it for the argument behind small repeated rounds, and for the caveat about distinct user groups. Suits an Intermediate reader.
- [Making prototypes](https://www.gov.uk/service-manual/design/making-prototypes) in the GOV.UK Service Manual, with the [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk/). Read these when paper stops being enough and you need a coded prototype. Suits an Intermediate or Advanced reader who can run a local web project.

## Sources

- [Digital Services Playbook 1](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md#checklist) recommends observing real tasks and testing prototypes with users.
- [Play 3](https://github.com/usds/playbook/blob/gh-pages/_plays/03.md#checklist) asks whether users can finish unaided and understand their current step.
- [GOV.UK Service Manual, Using moderated usability testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing) gives the session lengths, the limit of six one-hour sessions a day and the moderator’s conduct. Page last updated 3 October 2017.
- [18F Methods, Usability testing](https://guides.18f.org/methods/validate/usability-testing/) describes the rolling issues log and how observers pass questions to the moderator. The site was archived on 20 January 2025.
- [Jakob Nielsen, Why You Only Need to Test with 5 Users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/), 18 March 2000, gives the 85% and 31% figures and the advice on distinct user groups.
- [Jakob Nielsen, Thinking Aloud: The #1 Usability Tool](https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/), 15 January 2012, lists filtered responses among the method’s weaknesses.
- [Jakob Nielsen, Paper Prototyping: Getting User Data Before You Code](https://www.nngroup.com/articles/paper-prototyping/), 13 April 2003, gives the hundredfold estimate for the cost of late changes.
- [GOV.UK Service Manual, Making prototypes](https://www.gov.uk/service-manual/design/making-prototypes), published 18 October 2016, describes sketches and coded prototypes and the rules on production code and passwords.
- [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk/) says who the kit is for and what it makes.
- [Government Digital Service, Learning from user testing](https://gds.blog.gov.uk/2012/08/24/learning-from-user-testing/), 24 August 2012, reports the Home link, tab and search findings.
- [Government Digital Service, Testing GOV.UK with real users](https://gds.blog.gov.uk/2012/10/05/testing-gov-uk-with-real-users/), 5 October 2012, reports the four rounds, the cities, the twelve participants per round and the aim of including people with disabilities.

All outside pages were opened on 25 December 2026.

---

[Customer delivery](../../topics/FLD.md) · [Pilot rollout and adoption →](../FLD-02/README.md)
