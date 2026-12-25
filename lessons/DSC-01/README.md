# DSC-01 · Turn a vague request into a pilot

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 1 of 5

**25 minutes** · Beginner · Paper or a text editor

**Goal.** Turn a broad request into a small experiment with a measurable result and a clear stop rule.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

All numbers are fictional.

## Key idea

A **pilot** is a limited trial that helps someone decide what to do next. A **baseline** is the number you measure before trying the change.

Imagine five of ten customers currently reach a human within a minute. Moving to seven of ten on the same mix of calls would give the team a useful comparison. “We installed a chatbot” tells you what changed, but says nothing about how long customers waited.

A useful first draft fits on a card.

| Question | Example agreement |
| --- | --- |
| Whose decision changes? | The shift lead decides whether to test a new call queue. |
| What would count as progress? | More callers reach a person within a minute under similar staffing. |
| What could make the trial unsafe? | Emergency calls wait longer. |

Ask the customer which result would make them abandon the idea. If every possible result leads to buying the same tool, the team still needs to identify a decision the trial can inform.

## Scenario

> “Our busiest stores wait forever for help. We need an AI assistant by Friday.”

You’re on a call with the head of support. The first temptation is to choose a model. Instead, find one decision that could change by Friday. Start with a specific incident.

### Interview the operator · 5 minutes

Say your first three questions aloud. Then open the answers below. Ask someone else to play the operator if you can.

<details>
<summary>Operator’s answers</summary>

| Ask | What you learn |
| --- | --- |
| Walk me through the last affected ticket. | At 09:00 a store reported a payment outage. An operator opened it at 09:12, assigned it at 09:14 and the on-call engineer responded at 09:16. |
| What did the operator do in those two minutes? | They read the subject, looked up the account and picked a team. Before that the ticket waited in a shared inbox. |
| What happens when the system is wrong? | A missed payment outage can stop sales. Duplicate imports can page two engineers. The on-call lead must approve routing changes. |
| What can we change this week? | We can analyze a synthetic export and propose a queue view. We cannot send pages, move tickets or use a live model on customer data. |

</details>

## Worked example

### Locate the delay · 5 minutes

```mermaid
flowchart TD
    A["09:00 Ticket arrives"] -->|12 min waiting| B["09:12 Operator opens"]
    B -->|2 min triage| C["09:14 Owner assigned"]
    C -->|2 min| D["09:16 First response"]
```

Arrival to **first owner** took 14 minutes. Arrival to **first response** took 16. The longest delay happened before the operator began reading. Even perfect automation of the two minutes of triage alone would have left a 12-minute wait in this case.

Write down one fact and one hypothesis. “This ticket waited 12 minutes” is a fact about this example. “The team needs another operator” is a hypothesis. Check arrivals by hour and staffing before recommending it.

### Set a baseline · 5 minutes

The support lead wants a first owner within **10 minutes, inclusive**. This sample contains six unique cases. All have been observed for at least 10 minutes.

| Ticket | Minutes until first owner | Urgent |
| --- | ---: | --- |
| A | 14 | Yes |
| B | 6 | No |
| C | 10 | No |
| D | 18 | No |
| E | 8 | Yes |
| F | Still unassigned after 20 minutes | No |

Count B, C and E. The baseline is **3 of 6, or 50%**. F stays in the denominator. Excluding it would reward the system for failing to assign work. Repeated deliveries of A should count once.

Optional Python check from a Bash terminal, with `None` meaning no owner yet.

```sh
python3 - <<'PY'
minutes = [14, 6, 10, 18, 8, None]
within_target = sum(m is not None and m <= 10 for m in minutes)
print(f"{within_target}/{len(minutes)} within target")
PY
```

Expected output is `3/6 within target`. Change 10 to 11 in the **list**. The answer should fall to `2/6`.

## Field case

### The dashboard says eight minutes. The store says twenty.

At a fictional grocery chain, the support lead asks for a faster inbox. Ask a cashier to show you the last payment failure before proposing a change.

> **Cashier** “I called when the till froze. The agent opened a ticket after we tried restarting it.”
>
> **Support lead** “Our clock starts when the ticket exists.”

Put both accounts on one timeline. Use elapsed minutes so the whole team can follow the arithmetic.

| Event | Minute | Evidence |
| --- | --- | --- |
| Call connects | 0 | Phone log |
| Agent begins troubleshooting | 3 | Agent notes |
| Ticket created | 12 | Queue record |
| First owner assigned | 20 | Assignment history |

Both speakers are right. The dashboard measures 20 − 12 = 8 minutes. The store spent another 12 minutes getting into that queue. Even instant assignment after ticket creation leaves the store waiting longer than ten minutes.

**Pilot note.** “At one store, rehearse creating a short incident record when the call connects. Keep troubleshooting in parallel. Record total wait and how often an early record needs correction.” Early entry could help dispatch but creates work for calls that resolve during troubleshooting.

**The phone log is unavailable.** Can Friday’s demo establish the store’s full wait? Write one claim you can defend.

<details>
<summary>Compare a claim with its evidence</summary>

“The queue assigned this ticket in eight minutes. We cannot time the earlier call from the export.” Have an observer record the call start during the next approved rehearsal. Keep the two clocks separate in the report.

</details>

## Practice

### 1. Check the denominator

A second team receives four tickets. Three reach an owner in 4, 9 and 11 minutes. The fourth is still unassigned after 15 minutes. What fraction met the ten-minute target? Write the fraction and the reason for your denominator.

<details>
<summary>Check your answer</summary>

Two of four, or 50%. All four tickets have had a chance to meet the target. Dropping the unassigned one would inflate performance.

</details>

### 2. Design Friday’s rehearsal

**Write a five-line proposal · 7 minutes.** Name the user, the target, a small change, a safety condition and the owner of the next decision. Compare a simpler queue view with automated assignment. What can you honestly show by Friday?

<details>
<summary>One defensible proposal</summary>

1. Support operators need to see aging tickets before stores have waited ten minutes.
2. In the six-case sample, three reached an owner in time. Aim for at least five of six in a timed rehearsal with the same arrivals and staffing.
3. By Friday, replay the synthetic cases with an age-sorted queue and an urgent marker. Keep manual assignment. Compare against the current view using the same timing rules.
4. Stop if either urgent case loses its urgent marker, waits longer than before, or a duplicate generates a second assignment. Keep the original queue available throughout.
5. The support lead reviews the timings and exceptions on Friday. If the rehearsal passes, request a larger supervised trial. Six rehearsed cases cannot establish production impact.

A queue change targets the observed wait and can be reversed immediately. Automatic assignment may reduce triage time, but it introduces a new risk of choosing the wrong owner and lacks approval this week.

</details>

**New constraint.** The export contains two copies of A. Their subjects match. How would you decide if these were one incident? Ask for an account and a stable delivery or event ID. A shared subject alone cannot tell you. [Try the importer](../INT-03/README.md) to see why.

## Quiz

1. Which question best reveals where a store is waiting?
   - A. What is the average resolution time across all stores?
   - B. How many operators worked yesterday’s shift?
   - C. Can you walk me through the last outage from report to first response?

2. A ticket arrives at 14:00, gets an owner at 14:10 and a reply at 14:17. Did it meet the ten-minute first-owner target?
   - A. Yes, exactly at the limit
   - B. No, the reply was late
   - C. We need the resolution time first

3. The pilot requires all urgent markers to remain visible. Five of six cases meet the time target, but one urgent marker disappears. What does the pilot agreement allow?
   - A. Expand to all stores, since five of six met the time target
   - B. Stop, investigate the missed marker and keep the original queue
   - C. Exclude that ticket, recount and continue with the new queue

<details>
<summary>Answers and explanations</summary>

1. **C** — A timeline locates the wait. A daily average or staffing count can help explain it once you know where it occurs.
2. **A** — The agreed clock stops at assignment and includes the tenth minute.
3. **B** — The safety condition applies even if the headline time target is met.

</details>

## Interview

**Give a 90-second answer, then score it · 3 minutes.** “The sponsor still wants a chatbot. How do you respond?”

Give yourself one point for each observable behavior.

- You name the operator and ask about a real incident before proposing a solution.
- You distinguish wait, triage and response, and calculate the baseline including F.
- You compare two possible changes against the same target and this week’s access limits.
- You name the urgent-case stop condition, the decision owner and the next review.

Repeat until you can score four without reading. Finish with a customer-facing sentence such as “On Friday we can show whether a queue change helps staff reach urgent requests sooner, then decide together if a larger trial is justified.”

## Sources

- [U.S. Digital Services Playbook, Play 1](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md#key-questions) recommends observing users and testing prototypes with them.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) connects service measurements with user behavior and feedback.
- [Priyanka Vergadia’s field templates](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/README.md) distinguish the problem, stakeholder map, agreed scope and readout.

---

[Discovery and scope](../../topics/DSC.md) · [Stakeholders and decision rights →](../DSC-02/README.md)

**Two-hour path** · [Continue to Relational models and business objects →](../DAT-01/README.md)
