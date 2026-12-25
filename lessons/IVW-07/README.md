# IVW-07 · Behavioral stories and project deep dive

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 7 of 9

**35 minutes** · Timed interview · Python 3.10+ for the example · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Tell a two-minute story that makes your personal decision, evidence and correction clear.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

“We improved the rollout” leaves the interviewer guessing what you did. Try a sentence with a decision and a way to check it. “I asked the night shift to try the new handoff. They found a missing escalation number, so I added it and watched the next shift complete the call.” This is a fictional model for the level of detail to aim for.

Choose the moment when another reasonable person might have decided differently. Write down what you knew **at that time**. Later evidence can explain a correction, but it cannot justify the original choice retroactively.

For the handoff example, a colleague might have suggested training everyone immediately. Rehearsing with one shift first delayed training by a day and exposed the missing number while the old procedure was still available. Now the interviewer can ask, “What would have made you train everyone immediately?”

## Scenario

A manager asks, “Tell me about a time you changed a customer’s mind and then discovered you were partly wrong.” Pick a real experience you can discuss. Volunteer work, coursework and internal tools are useful if you describe your actual responsibility.

**Ownership** means you can explain what you decided, what others did and how you checked the result. Do not invent numbers to make the story sound stronger.

## Worked example

```mermaid
flowchart TD
    A[Specific constraint] --> B[Choice you made]
    B --> C[Evidence and outcome]
    C --> D[What you would change]
    D --> E[Technical follow-up]
```

1. **Ten minutes.** Make four private story cards. For conflict record both viewpoints. For ownership record what you personally drove. For failure name the first warning. For learning name the correction and where you applied it.
2. **Five minutes.** Identify evidence for each. Use a permitted metric, a test result or a concrete observation. If attribution is uncertain, state that limitation. Omit private names, tickets and financial details.
3. **Five minutes.** Allocate a two-minute answer. Use this timing check with section durations from a recording. It checks pacing only.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-07`.

<!-- run-example -->
```python
def review(seconds):
    required = {"context", "choice", "evidence", "learning"}
    if set(seconds) != required or min(seconds.values()) <= 0:
        return "incomplete"
    return f"{120 - sum(seconds.values())} seconds left"

trial = dict(context=25, choice=45, evidence=30, learning=15)
assert review({}) == "incomplete"
assert review(dict(trial, learning=0)) == "incomplete"
assert review(dict(trial, context=30)) == "0 seconds left"
print(review(trial), review(dict(trial, context=45)))
```

```text
5 seconds left -15 seconds left
```

</details>

## Field case

### An interviewer challenges your impact claim

A candidate rehearses this fictional opening. “My dashboard cut the handoff delay in half.” The interviewer asks what else changed that week.

Prepare a small **evidence table** before rehearsing. Give each claim a source you are allowed to describe and a limit on what it proves.

| Claim | Evidence | Limit |
| --- | --- | --- |
| I added an age indicator | My reviewed change and a test at the ten-minute boundary | Verifies the feature |
| Typical delay fell from 12 to 6 minutes | Median wait across 40 cases in each of two weeks | Different cases each week |
| The dashboard caused the drop | A second dispatcher also joined the shift | The effects are mixed |

The median is the middle of the ordered observations, averaging the two middle values for these even samples. The six-minute drop is half the original median. The dashboard’s individual contribution remains unknown.

> **Revised answer** “I built the age indicator after watching an operator search the queue. The median fell from twelve to six minutes during launch week. Staffing also changed. I should have tracked shifts with comparable coverage before attributing the full drop to the dashboard.”

**Your employer bars sharing volumes and timings.** Your notes show an operator found the overdue item unaided during a supervised exercise. Use that evidence in a shorter answer.

<details>
<summary>Try a version without private metrics</summary>

“I proposed an age indicator and tested its boundary. In a supervised exercise the operator found the overdue item unaided. We changed staffing at launch, so I couldn’t isolate the effect on waiting times.” Use only observations you made and are permitted to share.

</details>

## Practice

### 1. Separate the result from the claim

A teammate built a filter. You wrote a replay test. All ten sample tickets passed, but nobody has run it live. Replace “I fixed production alerts” with two accurate sentences.

<details>
<summary>Check your answer</summary>

“My teammate built the filter and I designed a replay for ten sample tickets. All ten passed, and we still need a live check before we can claim fewer missed alerts.”

</details>

### 2. Rehearse an interruption

**Ten minutes.** Record a first attempt. Ask a partner to interrupt after your decision with “How did you know?” Prepare a 30-second technical answer and a plain-language answer. If the timer is negative, cut background first.

<details>
<summary>Check your work</summary>

An illustrative answer for a fictional rehearsal is “Support wanted to turn off duplicate alerts. I compared event IDs and proposed grouping retries. Our first check still hid separate tickets from two accounts. I added the account to the key and asked operations to verify both appeared. That passed the fixture. We hadn’t measured live volume yet.”

Notice where the speaker acknowledges a mistake and distinguishes fixture evidence from impact. Replace the entire story with your own experience. Without a metric, explain exactly what someone observed and what remains unknown.

</details>

## Quiz

1. What best establishes personal responsibility in a team project?
   - A. The team’s delivery date and total project budget
   - B. The decision you made and how others contributed
   - C. The architecture diagram without a description of your contribution

2. You replay ten test tickets successfully but have no live measurements. Which claim can you support?
   - A. The tested cases passed and live impact is unknown
   - B. The pilot eliminated the failure for every case like these ten
   - C. The production error rate fell to zero during the replay

3. Your answer runs 15 seconds over. What should you trim first?
   - A. Background unrelated to your decision
   - B. The first evidence that changed your mind
   - C. Your explanation of what you corrected

<details>
<summary>Answers and explanations</summary>

1. **B** — A specific action lets the interviewer ask about your reasoning while preserving credit for others.
2. **A** — A test can establish its observed result. Additional evidence is needed for customer impact.
3. **A** — Preserve the choice, its consequences and what you learned.

</details>

## Interview

**Five minutes.** Score one point each for identifying your decision, crediting another person, showing evidence, exposing a limitation and describing a later change. Retry if your answer depends on an unexplained “we.”

**Handoff.** Write a two-line follow-up for your interviewer explaining the decision you would revisit and the evidence you would seek. Keep your personal cards private.

## Sources

- [U.S. Digital Services Playbook, Play 1](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md#checklist) recommends documenting observed behavior and sharing findings with the team.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md#a-four-week-plan) suggest rehearsing ownership, disagreement and failed decisions.
- [Vergadia’s customer skills](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/five-skills.md#L5-L12) adapts explanations to the listener and emphasizes follow-through.

---

[← Take-home and live defense](../IVW-06/README.md) · [Interview practice](../../topics/IVW.md) · [Customer presentation and pushback →](../IVW-08/README.md)
