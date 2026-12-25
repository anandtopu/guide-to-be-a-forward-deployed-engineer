# DSC-01 · Turn a vague request into a pilot

[Home](../../README.md) · [Catalog](../../CATALOG.md) · [Next exercise](../DAT-01/README.md)

**Beginner · 25 minutes · Paper or a text editor.** All numbers are fictional. By the end, you’ll be able to negotiate a small experiment with a customer and explain when to stop it.

## Scenario

> “Our busiest stores wait forever for help. We need an AI assistant by Friday.”

You’re on a call with the head of support. The first temptation is to choose a model. Instead, find one decision that could change by Friday. Start with a specific incident.

### 1. Interview the operator · 5 minutes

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

### 2. Locate the delay · 5 minutes

```mermaid
flowchart TD
    A["09:00 Ticket arrives"] -->|12 min waiting| B["09:12 Operator opens"]
    B -->|2 min triage| C["09:14 Owner assigned"]
    C -->|2 min| D["09:16 First response"]
```

Arrival to **first owner** took 14 minutes. Arrival to **first response** took 16. The longest delay happened before the operator began reading. Even perfect automation of the two minutes of triage alone would have left a 12-minute wait in this case.

Write down one fact and one hypothesis. “This ticket waited 12 minutes” is a fact about this example. “The team needs another operator” is a hypothesis. Check arrivals by hour and staffing before recommending it.

### 3. Set a baseline · 5 minutes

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

## Practice

**4. Write a five-line proposal · 7 minutes.** Name the user, the target, a small change, a safety condition and the owner of the next decision. Compare a simpler queue view with automated assignment. What can you honestly show by Friday?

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

## Interview

**5. Give a 90-second answer, then score it · 3 minutes.** “The sponsor still wants a chatbot. How do you respond?”

Give yourself one point for each observable behavior.

- You name the operator and ask about a real incident before proposing a solution.
- You distinguish wait, triage and response, and calculate the baseline including F.
- You compare two possible changes against the same target and this week’s access limits.
- You name the urgent-case stop condition, the decision owner and the next review.

Repeat until you can score four without reading. Finish with a customer-facing sentence such as “On Friday we can show whether a queue change helps staff reach urgent requests sooner, then decide together if a larger trial is justified.”

## Sources

- [U.S. Digital Services Playbook, Play 1](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md) recommends observing users and testing prototypes with them.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md) connects service measurements with user behavior and feedback.
- [Priyanka Vergadia’s field templates](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/README.md) distinguish the problem, stakeholder map, agreed scope and readout.
