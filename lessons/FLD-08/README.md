# FLD-08 · Status reports, risks and decisions

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 8 of 8

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [FLD-03](../FLD-03/README.md), [DSC-05](../DSC-05/README.md)

**Goal.** Turn a noisy week into a one-page report that asks a named person for one decision by a date.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A weekly report helps the right person act while there is still time. Agree on what each color means before you use it.

- **Green** means the date holds and you need nothing.
- **Amber** means the date holds only if a named person does something by a named day.
- **Red** means the date will be missed under the current plan.

A friend driving you to the airport says, “We make the flight if we leave at the next exit.” That tells you what to do and when. “Traffic is worrying” does not. Amber should sound like the first sentence.

Behind the report sits a short log. A **risk** might happen. An **issue** is happening now. An **assumption** is something you treat as true without having checked it. A **decision** is a choice someone made, with the reason.

## Scenario

A science museum is replacing paper tickets with scanners at two gates. The work must finish by the end of working day 20. Today is day 10. Ines sponsors the project, Tomas runs the network and Bea leads the front desk.

Your notes from the week look like this.

1. All 12 scanners arrived.
2. The network port for the gates is still closed. The request has no date.
3. A curator loves the new screens.
4. Only one volunteer will know gate 2’s fallback. Her training is on day 17.
5. Someone said, “School groups will just use paper lists.”
6. Ines agreed on day 9 to open the main gate first and add gate 2 a week later.
7. The team fixed 14 defects.

Ines has two minutes to read your report.

## Worked example

1. Find the item that controls the date. Testing takes six working days once the port opens. If the port opens by the end of day 14, testing fills days 15 to 20.
2. Choose the color. It is day 10 and Tomas has promised no date. The finish still holds if he acts in time, so the project is amber.
3. Sort the notes. Item 2 is an issue. Item 4 is a risk. Item 5 is an assumption until someone asks the bookings team. Item 6 is a decision. Items 1, 3 and 7 are activity and can stay out.
4. Give every entry an owner and a day.

| Kind | Entry | Owner | Due |
| --- | --- | --- | --- |
| Issue | The gate network port is closed, so testing cannot start | Tomas | Day 14 |
| Risk | If the volunteer misses training, nobody at gate 2 knows the fallback | Bea | Day 17 |
| Assumption | School groups will use paper lists | Ines | Day 12 |
| Decision | Open the main gate first, since it carries most visitors | Ines | Made on day 9 |

> **Amber.** Scanners open on time only if Tomas opens the gate network port by the end of day 14.
>
> **Decision needed.** Ines, please decide by noon on day 11 whether this port goes ahead of Tomas’s other work, and get his date.
>
> **Changed this week.** You decided to open the main gate first.
>
> **Watching.** Bea will train gate 2’s volunteer on day 17. You will confirm how school groups arrive by day 12.

The log entries change as facts arrive.

```mermaid
stateDiagram-v2
    [*] --> Assumption
    [*] --> Risk
    Assumption --> Closed: checked and true
    Assumption --> Issue: checked and false
    Risk --> Closed: can no longer happen
    Risk --> Issue: it happened
    Issue --> Decision: someone must choose
    Issue --> Closed: owner fixed it
    Decision --> [*]
```

A false assumption becomes an issue, and so does a risk that happens. An owner fixes an issue, or someone must choose. Decisions stay on record.

Suppose you report green because the scanners arrived. On day 15 the port is still closed and the project jumps to red. Ines has lost the days when she could have helped.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py FLD-08`.

<!-- run-example -->
```python
FINISH = 20  # last working day before opening

def status(today, days_of_work_left, promised=None, done=False):
    latest = FINISH - days_of_work_left
    if done and today <= latest:
        return "green", "no action needed"
    start = max(today, promised or today)
    if start > latest:
        return "red", f"days late {start - latest}"
    return "amber", f"needed by end of day {latest}"

def check(entry):
    kind, text, owner, due = entry
    if kind not in {"risk", "assumption", "issue", "decision"}:
        raise ValueError("unknown kind")
    if not owner or not due:
        raise ValueError(kind + " needs an owner and a date")
    return kind

log = [("issue", "gate network closed", "Tomas", 14),
       ("risk", "gate 2 has no trained volunteer", "Bea", 17),
       ("decision", "open the main gate first", "Ines", 9)]
print(*[check(entry) for entry in log])
print("today", *status(10, 6))
print("promised day 16", *status(10, 6, promised=16))
print("opened day 13", *status(13, 6, done=True))
assert status(15, 6) == ("red", "days late 1")
try:
    check(("issue", "gate network closed", "", 14))
    raise AssertionError("ownerless issue was logged")
except ValueError as error:
    print(error)
```

```text
issue risk decision
today amber needed by end of day 14
promised day 16 red days late 2
opened day 13 green no action needed
issue needs an owner and a date
```

</details>

## Field case

### Three green reports and a missed date

A grain cooperative is moving its weighbridge records to a new system. The supplier reports green three times, then says the harvest date will be missed.

Put two other numbers beside the reports. **Slack** is the working days left minus the working days the present team still needs.

| Week | Reported | Work left, days | Time left, days | Slack |
| --- | --- | ---: | ---: | ---: |
| 1 | Green, 60% complete | 20 | 25 | 5 |
| 2 | Green, 80% complete | 19 | 20 | 1 |
| 3 | Green, 90% complete | 18 | 15 | −3 |

The percentage climbed while the work left barely moved. The supplier counted finished tasks and left out newly found work.

Agree on a local rule. Slack of three days or more is green. Below three is amber with a named action. Below zero is red. Week 2 becomes amber, so the cooperative hears a week earlier.

**In week 3 the cooperative offers a tester.** If she starts on Tuesday, the work left falls from 18 to 13 days. There are still 15 days until the deadline. What color do you report?

<details>
<summary>Recalculate and name the condition</summary>

Slack becomes 15 − 13 = 2 days, which is amber. “Amber. We finish in time if the tester starts on Tuesday. If she has not started by that evening, this is red.”

</details>

## Practice

### 1. Sort four notes

Label each note as a risk, an assumption, an issue or a decision. “The printer at gate 2 is broken.” “We expect the old tickets to scan.” “If it rains on opening day, queues will form indoors.” “Bea chose printed maps over a phone app.”

<details>
<summary>Check your answer</summary>

They are an issue, an assumption, a risk and a decision, in that order. “We expect” suggests that nobody has checked.

</details>

### 2. Rewrite the report on day 13

Tomas now promises the port for the end of day 16. The team says the school group screen accounts for two of the six testing days. Leaving it out of the first release is possible.

1. Work out the status with the screen, then without it.
2. Find the log entry that affects that choice.
3. Rewrite the report in 120 words or fewer, with one request to one person. Ask a peer to say who must do what by when.

<details>
<summary>Check your work</summary>

With six days of testing the project is red and finishes on day 22, two days late. With four days the latest port date moves to day 16, so it would be amber and depend on Tomas keeping his promise. The school group assumption now matters, and its check was due on day 12.

“Red. The port opens at the end of day 16 and testing needs six days, so we finish two days late. Ines, please decide by noon on day 14. Either open two days later, or leave the school group screen out and open on time. The second choice is safe only if your bookings team confirms that groups bring paper lists.” Reporting amber before she chooses would be wrong.

</details>

## Quiz

1. Work must finish by the end of day 30. It takes eight days after the data arrives. Today is day 20 and no arrival date is promised. What should the report say?
   - A. Green, because ten days remain and the work needs eight
   - B. Red, because a missing promise means the date is lost
   - C. Amber, because the data must arrive by the end of day 22

2. “If the trainer is ill on day 17, nobody at gate 2 will know the fallback.” Where does this belong in the log?
   - A. Risk, because the event may or may not happen
   - B. Issue, because the effect on gate 2 is serious
   - C. Assumption, because we believe the trainer will be well

3. The sponsor reverses a decision recorded two weeks ago. How should the log change?
   - A. Edit the old entry so that only the current choice appears
   - B. Add a new decision and mark the old one as replaced
   - C. Delete the old entry because it no longer guides the work

<details>
<summary>Answers and explanations</summary>

1. **C** — Counting back eight days from day 30 gives day 22. The date still holds if someone delivers the data by then.
2. **A** — The illness is a possible future event. It becomes an issue only if it happens.
3. **B** — Keeping both shows what the team knew each time.

</details>

## Interview

Take two minutes. A sponsor says, “Please keep this green. My director panics at amber.” Score one point each for restating the agreed meaning, naming the date at risk, making one specific request, and offering to brief the director together.

## Handoff

“The museum report is amber on day 10. Ines decides the port’s priority by noon on day 11. Bea owns gate 2 training. The delivery lead recalculates the status every Monday.”

## Sources

- [GitLab infrastructure project handbook](https://handbook.gitlab.com/handbook/engineering/infrastructure-platforms/project-management/) tells teams to name the decisions they need and who must make them, in the status update itself.
- [NASA technical risk management](https://www.nasa.gov/reference/6-4-technical-risk-management/) describes a risk as a scenario, its likelihood and its consequences.
- [Documenting architecture decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) by Michael Nygard keeps reversed decisions on record and marks them as superseded. The color rules here are local examples.

---

[← Engagement economics and statements of work](../FLD-07/README.md) · [Customer delivery](../../topics/FLD.md) · [Choose another topic →](../../README.md#learn-by-topic)
