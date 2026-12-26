# DSC-01 · Turn a vague request into a pilot

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 1 of 5

**45 minutes** · Basic · Paper or a text editor · No prerequisites

**Goal.** Turn a broad request into a small experiment with a measurable result and a clear stop rule.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first lesson in the guide. You need no customer experience and no code. A **forward deployed engineer** works alongside a customer’s own staff to get software working in the place where the customer uses it. That work starts with a conversation, and this lesson teaches you how to run it.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Subtract one clock time from another to get minutes. From 09:00 to 09:14 is 14 minutes.
- Turn a count into a percentage. Three out of six is 50%. If that feels rusty, read [Introduction to Percents](https://www.mathsisfun.com/percentage.html) first.
- Write five plain sentences on paper or in a text editor.
- Optional. Run one command in a terminal if you want to try the Python check. [ENG-01](../ENG-01/README.md) teaches that. You can skip the code and lose nothing.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Pilot.** A small trial of a change, with a fixed end date, run so that someone can decide what to do next. New in this lesson.
- **Baseline.** The number you measure before you change anything. Later results are compared with it. New in this lesson.
- **Target.** The result you and the customer agree to aim for, written as a number with a rule for counting it. New in this lesson.
- **Stop rule.** A condition, agreed before the trial starts, that ends the trial early and puts things back the way they were. New in this lesson.
- **Ticket.** A written record of one request for help. A support team works through tickets one at a time.
- **Queue.** The list of tickets that are waiting for someone to pick them up.
- **Operator.** The person who does the daily work you are trying to improve. In this lesson, the operator reads each new ticket and chooses a team to handle it. New in this lesson.
- **Sponsor.** The person who asked for the work and pays for it. Taught in [DSC-02](../DSC-02/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. A ticket arrives at 09:00. Someone picks it up at 09:14. How long did it wait?</summary>

14 minutes. Subtract the earlier time from the later one. If that took more than a moment, practise with two times from your own day, such as when you left home and when you arrived.

</details>

<details>
<summary>2. Three of six tickets were picked up on time. What percentage is that?</summary>

50%. Divide 3 by 6 to get 0.5, then multiply by 100. If you missed it, read [Introduction to Percents](https://www.mathsisfun.com/percentage.html) and come back.

</details>

**Pick your path.** New to customer work: read in order. Have scoped a trial before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A customer rarely brings you a clear problem. They bring a wish, such as “we need an AI assistant.” Your first job is to turn that wish into a **pilot**: a small trial with a fixed end date that helps someone decide what to do next.

A pilot rests on three things that you agree before you start. The **baseline** is the number you measure before you change anything. The **target** is the number you hope to reach. The **stop rule** is the condition that ends the trial early if something goes wrong.

Here is the idea in everyday life. A café owner tells a friend, “We need a second coffee machine.” The friend asks what happened this morning. It turns out one person was taking payment and making every drink. A second machine would cost a lot and leave that person just as busy. A cheaper test is to put a second person on the till for one week and count how many customers wait more than five minutes. If the count does not fall, the owner has learned something for the price of a few shifts.

The request named a tool. The friend looked for the wait, proposed the cheapest change and chose a number to watch. You will do the same with a customer.

Now put numbers on it. Imagine five of ten callers to a help line reach a human within a minute. That is the baseline. If a change moves it to seven of ten on the same mix of calls, the team has a useful comparison. “We installed a chatbot” tells you what changed. It says nothing about how long callers waited.

| | A wish | A pilot |
| --- | --- | --- |
| What it names | A tool, such as “an AI assistant” | A result, such as more callers reaching a person within a minute |
| How you judge it | Was it installed? | Did the number move from the baseline to the target? |
| How long it runs | Until people lose interest | Until a date agreed at the start |
| If it goes badly | Nobody has decided | The stop rule ends it and the old way returns |

A useful first draft fits on a card with five lines. Here is one for the help line.

| Line | Question | Example agreement |
| --- | --- | --- |
| 1. User | Whose wait or work are we trying to improve? | Callers to the help line, and the shift lead who staffs it. |
| 2. Target | What number would count as progress? | Seven of ten callers reach a person within a minute, up from five of ten, under similar staffing. |
| 3. Change | What is the smallest change we can try? | A new order for the call queue, for one week. |
| 4. Safety | What would make the trial unsafe? | Emergency calls wait longer than they do today. If that happens, we stop. |
| 5. Decision | Whose decision changes, and when? | The shift lead decides at the end of the week whether to keep testing the new queue. |

**Why a customer cares.** A pilot costs days. A full project costs months. It gives the sponsor a number to show their own manager. It also protects the people doing the work, because the stop rule is agreed while everyone is calm.

One question tells you whether you have a real pilot. Ask the customer which result would make them abandon the idea. If every possible result leads to buying the same tool, the trial cannot change anything. Keep looking for a decision that the trial can inform.

> [!TIP]
> Listen for a tool name in the first sentence of a request. “We need a chatbot”, “we need a dashboard” and “we need an app” are all answers. Your work starts by finding the question.

## Scenario

> “Our busiest stores wait forever for help. We need an AI assistant by Friday.”

You’re on a call with the head of support at a company that sells payment tills to shops. The first temptation is to start choosing AI software. Instead, find one decision that could change by Friday. Start with a specific incident.

Here is how support works at this company. When a till stops taking payments, the store sends a **ticket**. The ticket lands in a shared inbox. An **operator** opens it, reads it and assigns it to a team. That assignment gives the ticket its **first owner**, the first named team or person responsible for it. If the problem is urgent, the **on-call engineer** responds. On-call means it is that engineer’s turn to handle urgent problems.

Four people have a stake in what you do next.

| Person | What they want | What they can tell you |
| --- | --- | --- |
| Head of support, the sponsor | Stores stop complaining, and something to show by Friday | What would count as success, and what is off limits |
| Operator | Fewer tickets that sit unseen | What happens to a ticket, minute by minute |
| On-call engineer | No false alarms and no missed outages | What goes wrong when a ticket reaches the wrong team |
| Store manager | To take payments again | How long the wait felt, and when it started |

The constraint is time. Friday is a few days away. Success for this week is modest. On Friday the head of support should be able to say yes or no to a larger trial, with a number behind the answer.

### How it works

You get from the wish to a pilot in five small steps. Each step leaves you with something you can show the customer.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Ask for one real, recent case | A story with clock times in it |
| 2 | Draw the timeline | The longest wait |
| 3 | Count a baseline | A fraction, and the rule you used to count it |
| 4 | Pick the smallest change | One change aimed at the longest wait that you can undo quickly |
| 5 | Agree the target, the stop rule and who decides | A five-line card |

**Step 1 asks for one case because summaries hide the wait.** Ask “how long do tickets take?” and you get a guess. Ask “walk me through the last one” and you get times that you can check against a record.

**Step 2 turns the story into arithmetic.** You write each time on a line and subtract. The biggest gap is where you look first.

**Step 3 gives you a number to beat.** Without a baseline, nobody can tell on Friday whether anything improved. The rule matters as much as the number. It says when the clock starts, when it stops and which cases you count.

**Step 4 keeps the trial cheap and safe.** A **reversible** change is one you can undo in minutes, such as a different sort order on a screen. If a small change fails, you have learned about the problem. If a large tool fails, you cannot tell whether the problem or the tool was at fault.

**Step 5 writes down the agreement.** The card names the target, the stop rule and the person who decides what happens after the trial.

```mermaid
flowchart TD
    A[Vague request] --> B[Ask for one real case]
    B --> C[Draw the timeline]
    C --> D[Count a baseline]
    D --> E[Pick the smallest change]
    E --> F[Agree target and stop rule]
    F --> T{Trial runs}
    T -->|Stop rule hit| J[Stop and restore the old way]
    T -->|End date reached| G{Review day}
    G -->|Target met and safe| H[Ask for a larger trial]
    G -->|Target missed| I[Revise or end]
```

The diagram reads from top to bottom. A vague request leads to one real case, then a timeline, then a baseline, then the smallest change, then an agreed target and stop rule. Then the trial runs. If the stop rule is hit at any point, you stop and restore the old way of working. If the trial reaches its end date, review day has two outcomes. If the target is met and nothing unsafe turned up, you ask for a larger trial. If the target is missed, you revise the plan or end it.

Notice that all three outcomes are useful. A pilot that ends with “this did not help” has saved the customer from paying for the full version.

## Worked example

You will follow one ticket through steps 1 to 3 of the table above and then read what the evidence allows. You will do steps 4 and 5 yourself in [Practice](#practice).

### Step 1. Interview the operator · 5 minutes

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

Some terms in those answers may be new. A **page** is an urgent alert that calls an engineer, day or night. The **on-call lead** manages the engineers who answer pages. A **duplicate import** is one ticket loaded into the system twice. **Routing** is the set of rules that sends each ticket to a team. A **synthetic export** is a file of invented tickets shaped like the real ones, so nobody’s real data leaves the system. A **queue view** is the screen that lists waiting tickets. **Live** means the real system that stores and staff are using now.

Compare your questions with these. Good discovery questions ask about a specific past event. Weak ones ask for an opinion or a guess.

| Weak question | Why it tells you little | Stronger question |
| --- | --- | --- |
| Do you want faster responses? | Everyone says yes. | Walk me through the last ticket that waited too long. |
| How long do tickets usually wait? | You get an estimate from memory. | What time did it arrive, and what time did someone open it? |
| Would an AI assistant help? | You get a hope about the future. | What did you do between opening it and assigning it? |

The last two rows of the operator’s answers set your limits for the week. You may read invented data and propose a screen. You may not touch live tickets. Any pilot you propose has to fit inside those limits.

### Step 2. Locate the delay · 5 minutes

Put the four clock times in order and note who acted at each one.

```mermaid
sequenceDiagram
    participant S as Store
    participant I as Shared inbox
    participant O as Operator
    participant E as On-call engineer
    S->>I: 09:00 Ticket arrives
    Note over I: Waits 12 minutes
    O->>I: 09:12 Opens the ticket
    Note over O: Triage takes 2 minutes
    O->>E: 09:14 Assigns first owner
    E-->>S: 09:16 First response
```

The diagram shows four parties from left to right: the store, the shared inbox, the operator and the on-call engineer. At 09:00 the store’s ticket arrives in the inbox and waits there for 12 minutes. At 09:12 the operator opens it and spends 2 minutes on **triage**, which means reading a request and deciding where it should go. At 09:14 the operator assigns the on-call engineer as first owner. At 09:16 the engineer sends the store a first response.

Now subtract.

| Interval | From | To | Minutes | What is happening |
| --- | --- | --- | ---: | --- |
| Inbox wait | 09:00 | 09:12 | 12 | Nobody has seen the ticket |
| Triage | 09:12 | 09:14 | 2 | The operator reads, looks up the account and picks a team |
| Response | 09:14 | 09:16 | 2 | The engineer reads the ticket and replies |

Arrival to **first owner** took 12 + 2 = 14 minutes. Arrival to **first response** took 14 + 2 = 16 minutes. The longest delay happened before the operator began reading. Even perfect automation of the two minutes of triage would have left a 12-minute wait in this case.

Write down one fact and one hypothesis. A **hypothesis** is a possible explanation that you have not checked yet. “This ticket waited 12 minutes” is a fact about this example. “The team needs another operator” is a hypothesis. Check arrivals by hour and staffing before recommending it.

### Step 3. Set a baseline · 5 minutes

One ticket is a story. To get a baseline you need a rule and a handful of cases. The head of support wants a first owner within **10 minutes, inclusive**. Inclusive means that exactly 10 minutes still counts. Spell the rule out in three parts.

- **The clock starts** when the ticket arrives.
- **The clock stops** when a first owner is assigned.
- **The limit** is 10 minutes, and exactly 10 passes.

This sample contains six unique cases. All have been observed for at least 10 minutes. Before you read on, predict how many met the target.

| Ticket | Minutes until first owner | Urgent |
| --- | ---: | --- |
| A | 14 | Yes |
| B | 6 | No |
| C | 10 | No |
| D | 18 | No |
| E | 8 | Yes |
| F | Still unassigned after 20 minutes | No |

Count B, C and E. The baseline is **3 of 6, or 50%**.

```mermaid
xychart-beta
    title "Minutes until first owner"
    x-axis [A, B, C, D, E, F]
    y-axis "Minutes" 0 --> 20
    bar "Each ticket" [14, 6, 10, 18, 8, 20]
    line "10-minute target" [10, 10, 10, 10, 10, 10]
```

The chart has one bar for each ticket and a flat line at the 10-minute target. The bars for B at 6, E at 8 and C at 10 reach no higher than the line, so they pass. The bars for A at 14 and D at 18 rise above it. The bar for F is drawn at 20 because that is how long it had waited when the sample was taken. F has no owner yet, so its real bar is still growing.

Two details decide whether this number is honest.

F stays in the **denominator**. The denominator is the bottom number of a fraction, here the count of all tickets you are judging. Excluding F would reward the system for failing to assign work. Repeated deliveries of A should count once. If the store’s system sends the same ticket twice, it is still one store with one problem.

> [!NOTE]
> “Observed for at least 10 minutes” matters. A ticket that arrived two minutes ago has not had its chance yet. Leave it out of today’s count and report it separately. A ticket that has waited longer than the limit with no owner has had its chance, so it counts as a miss.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. It repeats the count above, then shows how two counting mistakes and one changed input move the answer. In the list, `None` means the ticket has no owner yet. From the repository root, run `python3 tools/example.py DSC-01`.

If you would like to read the code, these are its pieces.

| Code | What it means |
| --- | --- |
| `TARGET = 10` | Give the number 10 a name. Python ignores anything after `#` |
| `def baseline(minutes, target=TARGET):` | Name a block of steps so it can be run again. `minutes` is what you hand in. `target` is 10 unless you say otherwise |
| `"""Return ..."""` | A note for people. It changes nothing |
| `m is not None and m <= target` | True when the ticket has an owner and the wait is within the target |
| `sum(... for m in minutes)` | Run that test on every wait and count how many are true |
| `return met, len(minutes)` | Hand back two values: the count, and how many waits there are |
| `f"{met}/{total} ({met / total:.0%})"` | Text with values filled in where the braces are. `:.0%` shows a whole percentage |
| `{"A": 14, ...}` | A group of named values. `sample.values()` gives the values without the names, and `list(...)` puts them in a list |
| `assert a == b` | Stop with an error unless the two are equal |
| `[m for m in waits if m is not None]` | A new list without the unassigned ticket |
| `waits + [14]` | A new list with 14 added at the end |
| `print(...)` | Show the result on the screen |

<!-- run-example -->
```python
TARGET = 10  # minutes, and exactly 10 still counts


def baseline(minutes, target=TARGET):
    """Return (cases that met the target, all cases). None means no owner yet."""
    met = sum(m is not None and m <= target for m in minutes)
    return met, len(minutes)


def show(minutes):
    met, total = baseline(minutes)
    return f"{met}/{total} ({met / total:.0%})"


sample = {"A": 14, "B": 6, "C": 10, "D": 18, "E": 8, "F": None}
waits = list(sample.values())

assert baseline(waits) == (3, 6)   # B, C and E meet the target
assert baseline([10]) == (1, 1)    # exactly 10 minutes counts
assert baseline([11]) == (0, 1)    # one minute over does not
assert baseline([None]) == (0, 1)  # an unassigned ticket is a miss, never a skip

print(show(waits), "within target")
print(show([m for m in waits if m is not None]), "if you drop unassigned ticket F")
print(show(waits + [14]), "if ticket A is counted twice")
print(show([14, 6, 11, 18, 8, None]), "if ticket C had taken 11 minutes")
```

```text
3/6 (50%) within target
3/5 (60%) if you drop unassigned ticket F
3/7 (43%) if ticket A is counted twice
2/6 (33%) if ticket C had taken 11 minutes
```

</details>

The first line of output is the baseline. The second shows the flattering mistake: drop F and the team appears to reach 60%. The third shows the unfair one: count A twice and the team appears to reach only 43%. The fourth shows that the limit is sharp. One extra minute on ticket C moves it from pass to miss.

### Say what the evidence allows

You now have enough to speak to the head of support without overclaiming. Sort what you know into four lines.

| Kind of statement | What you can say |
| --- | --- |
| Fact | In the one case we traced, 12 of the 14 minutes before a first owner were spent in the shared inbox. |
| Baseline | In a sample of six tickets, 3 reached a first owner within 10 minutes. |
| What it points to | A change that helps operators notice waiting tickets aims at the larger wait. Faster triage aims at the smaller one. |
| What it cannot show | Six tickets are a small sample, and one traced case is one case. A larger sample could look different. |

That last line is part of the job. A customer trusts the first three lines more when you offer the fourth yourself.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Starting with the tool the customer named | You build a chatbot and the 12-minute inbox wait is still there. | Trace one real case first. Aim the change at the longest wait. |
| Dropping cases that never finished | 3 of 5 looks like 60%, and the worst ticket vanishes from the report. | Keep every case that has had time to meet the target in the denominator. |
| Counting a repeated delivery twice | Ticket A becomes two misses and the baseline reads 3 of 7, or 43%. | Count each incident once. Ask for an account and an event ID to tell copies apart. |
| Reporting a hypothesis as a fact | “They need another operator” reaches the sponsor as a finding nobody checked. | Label each statement as a fact or a hypothesis. Say what would check it. |
| Agreeing the stop rule after trouble starts | People argue about stopping while a store is waiting. | Write the stop rule on the card before the trial begins. |

## Field case

### The dashboard says eight minutes. The store says twenty.

At a fictional grocery chain, the support lead asks for a faster inbox. Their evidence is a **dashboard**, a screen of summary numbers drawn from the ticket system. Ask a cashier to show you the last payment failure before proposing a change.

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

### 1. Basic · Check the denominator

A second team receives four tickets. Three reach an owner in 4, 9 and 11 minutes. The fourth is still unassigned after 15 minutes. What fraction met the ten-minute target? Write the fraction and the reason for your denominator.

<details>
<summary>Check your answer</summary>

Two of four, or 50%. The tickets at 4 and 9 minutes pass. The ticket at 11 minutes is one minute over. All four tickets have had a chance to meet the target, so all four are in the denominator. Dropping the unassigned one would inflate performance to two of three.

</details>

### 2. Intermediate · Design Friday’s rehearsal

**Write a five-line proposal · 7 minutes.** Name the user, the target, a small change, a safety condition and the owner of the next decision. Use the six-ticket sample and the limits from the operator’s answers. Compare a simpler queue view with automated assignment. What can you honestly show by Friday?

<details>
<summary>One defensible proposal</summary>

1. Support operators need to see aging tickets before stores have waited ten minutes.
2. In the six-case sample, three reached an owner in time. Aim for at least five of six in a timed rehearsal with the same arrivals and staffing.
3. By Friday, replay the synthetic cases with an age-sorted queue and an urgent marker. Keep manual assignment. Compare against the current view using the same timing rules.
4. Stop if either urgent case loses its urgent marker, waits longer than before, or a duplicate generates a second assignment. Keep the original queue available throughout.
5. The head of support reviews the timings and exceptions on Friday. If the rehearsal passes, request a larger supervised trial. Six rehearsed cases cannot show what will happen in live work.

A queue change targets the observed wait and can be reversed immediately. Automatic assignment may reduce triage time, but it introduces a new risk of choosing the wrong owner and lacks approval this week.

Your wording will differ. Check your proposal against three tests. Does line 2 contain a number and a counting rule? Could line 4 be seen happening by someone watching the rehearsal? Does line 5 name a person and a day?

</details>

**New constraint.** The export contains two copies of A. Their subjects match. How would you decide if these were one incident? Ask for an account and a stable delivery or event ID. A shared subject alone cannot tell you. [Try the importer](../INT-03/README.md) to see why.

### 3. Advanced · Count a baseline from a messy export

Allow 20 to 30 minutes. Real exports are untidy. This one was taken at **10:00** and has twelve rows. The target is the same: a first owner within 10 minutes of arrival, inclusive. A blank first owner means nobody had been assigned when the export was taken.

| Row | Account | Event | Arrived | First owner | Urgent |
| ---: | --- | --- | --- | --- | --- |
| 1 | S-104 | e-01 | 08:02 | 08:09 | No |
| 2 | S-221 | e-02 | 08:10 | 08:31 | Yes |
| 3 | S-104 | e-03 | 08:15 | 08:25 | No |
| 4 | S-330 | e-04 | 08:20 | 08:24 | No |
| 5 | S-221 | e-02 | 08:10 | 08:31 | Yes |
| 6 | S-415 | e-04 | 08:41 | 08:52 | No |
| 7 | S-104 | e-06 | 08:50 | 08:55 | Yes |
| 8 | S-330 | e-07 | 09:05 | | No |
| 9 | S-512 | e-08 | 09:12 | 09:20 | Yes |
| 10 | S-415 | e-04 | 08:41 | 08:52 | No |
| 11 | S-512 | e-09 | 09:30 | 09:48 | Yes |
| 12 | S-221 | e-10 | 09:54 | | No |

Event IDs are unique within one account only. Two accounts can both have an event called e-04.

Work on paper, in a spreadsheet or in Python. Hand in four things.

1. The number of unique incidents, and the rule you used to spot copies.
2. The baseline as a fraction and a percentage, with any row you left out and why.
3. The same fraction for urgent tickets alone.
4. One sentence answering the sponsor, who says, “Assigned tickets average about ten minutes, so we are basically on target.”

<details>
<summary>Compare with a worked solution</summary>

**1. Ten unique incidents.** An incident is one account plus one event. Row 5 repeats row 2, and row 10 repeats row 6. Rows 4 and 6 share the event name e-04 but belong to different accounts, so they are two incidents. Rows 1, 3 and 7 share an account but have different events, so they are three.

**2. The baseline is 5 of 9, or 56%.** Row 12 arrived at 09:54 and the export was taken at 10:00. It has been watched for only 6 minutes, so it has not had its chance. Leave it out and report it as “1 ticket too early to judge”. Row 8 has waited 55 minutes with no owner. It has had its chance, so it counts as a miss.

| Row | Wait in minutes | Met the target |
| ---: | ---: | --- |
| 1 | 7 | Yes |
| 2 | 21 | No |
| 3 | 10 | Yes |
| 4 | 4 | Yes |
| 6 | 11 | No |
| 7 | 5 | Yes |
| 8 | No owner after 55 | No |
| 9 | 8 | Yes |
| 11 | 18 | No |

**3. Urgent tickets: 2 of 4, or 50%.** Rows 7 and 9 pass. Rows 2 and 11 miss. Urgent tickets do slightly worse than the whole sample, which is the opposite of what the customer needs.

**4. The average hides the tickets that matter.** The eight assigned tickets waited 7 + 21 + 10 + 4 + 11 + 5 + 8 + 18 = 84 minutes in total, an average of 10.5. That sounds close to ten. Yet four of nine tickets missed, half of the urgent ones missed, and one store has waited 55 minutes and is not in the average at all. One answer is “The average leaves out the ticket still waiting and blurs the late ones. Five of nine met the target, and two of four urgent ones did.”

**How to check yourself.** A correct answer has all four numbers: 10 incidents, 5 of 9, 2 of 4 and 10.5. If you got 5 of 10, you counted row 12 as a miss before it had its chance. If you got 5 of 8, you dropped row 8, which has had its chance. If you got 5 of 12, you counted the copies and row 12. If you got 9 unique incidents, you merged rows 4 and 6.

This Python version prints the same numbers. It was run as shown.

Reading it is optional. The guide teaches Python from the start in [ENG-02](../ENG-02/README.md). These pieces go beyond that lesson’s worked example.

| Code | What it means |
| --- | --- |
| `clock.split(":")` and `int(hours) * 60` | Cut `08:02` at the colon, then turn the text into numbers and count minutes since midnight |
| `seen = set()` and `key not in seen` | A **set** holds each value once. Here it remembers which incidents have already been counted |
| `elif` and `continue` | `elif` means "else, if". `continue` skips to the next row |
| `[r for r, w in judged if ...]` | Take each pair of row and wait, and keep the rows that pass the test |
| `', '.join(too_early)` | Join the row numbers into one text with commas between them |

```python
import csv, io

EXPORT_TIME = "10:00"
TARGET = 10

ROWS = """row,account,event,arrived,first_owner,urgent
1,S-104,e-01,08:02,08:09,no
2,S-221,e-02,08:10,08:31,yes
3,S-104,e-03,08:15,08:25,no
4,S-330,e-04,08:20,08:24,no
5,S-221,e-02,08:10,08:31,yes
6,S-415,e-04,08:41,08:52,no
7,S-104,e-06,08:50,08:55,yes
8,S-330,e-07,09:05,,no
9,S-512,e-08,09:12,09:20,yes
10,S-415,e-04,08:41,08:52,no
11,S-512,e-09,09:30,09:48,yes
12,S-221,e-10,09:54,,no
"""


def minutes(clock):
    hours, mins = clock.split(":")
    return int(hours) * 60 + int(mins)


seen, unique = set(), []
for row in csv.DictReader(io.StringIO(ROWS)):
    key = (row["account"], row["event"])  # one incident is one account plus one event
    if key not in seen:
        seen.add(key)
        unique.append(row)

judged, too_early = [], []
for row in unique:
    arrived = minutes(row["arrived"])
    if row["first_owner"]:
        wait = minutes(row["first_owner"]) - arrived
    elif minutes(EXPORT_TIME) - arrived > TARGET:
        wait = None  # had its chance and missed
    else:
        too_early.append(row["row"])  # still inside its 10 minutes
        continue
    judged.append((row, wait))

met = [r for r, w in judged if w is not None and w <= TARGET]
urgent = [(r, w) for r, w in judged if r["urgent"] == "yes"]
urgent_met = [r for r, w in urgent if w is not None and w <= TARGET]
done = [w for r, w in judged if w is not None]

print(f"unique incidents: {len(unique)} of 12 rows")
print(f"too early to judge: rows {', '.join(too_early)}")
print(f"baseline: {len(met)}/{len(judged)} ({len(met) / len(judged):.0%})")
print(f"urgent: {len(urgent_met)}/{len(urgent)} ({len(urgent_met) / len(urgent):.0%})")
print(f"average wait of assigned tickets: {sum(done) / len(done)} minutes")
```

```text
unique incidents: 10 of 12 rows
too early to judge: rows 12
baseline: 5/9 (56%)
urgent: 2/4 (50%)
average wait of assigned tickets: 10.5 minutes
```

A reviewer would look for three things: the rule for copies is written down, every left-out row has a stated reason, and the urgent tickets are reported on their own line.

</details>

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

Repeat until you can score four without reading.

## Handoff

After the call, send the head of support a short note. A good handoff gives the customer four things: an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “On Friday we can show whether a queue change helps staff reach urgent requests sooner, then decide together if a larger trial is justified. We will replay six invented tickets, so the result cannot tell us what will happen in live work. Nothing this week sends pages, moves tickets or uses customer data. I will send the timing sheet on Thursday. You decide on Friday whether to request a supervised trial.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | Friday shows whether a queue change helps staff reach urgent requests sooner. |
| Limitation | Six invented tickets cannot predict live work. No live systems are touched. |
| Next action | The timing sheet arrives on Thursday. |
| Owner | The head of support decides on Friday. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used six tickets and a rule you wrote yourself. A real project keeps the same five steps and changes the scale.

| | In this lesson | On a real project |
| --- | --- | --- |
| Sample | Six tickets in a table | Weeks of tickets from an export, often thousands of rows |
| Clock | You wrote the rule | The ticket tool already has one. Read it before you trust the dashboard |
| Summary | One fraction | The fraction, the middle value and the slowest cases |
| Comparison | The same six cases replayed | Different weeks, so you match days, hours and staffing |
| Agreement | A five-line card | A one-page scope that names who approves each step |

**Read the tool’s clock.** Support tools ship with their own timing rules. Zendesk, a commercial ticket system, defines first reply time as the time between ticket creation and the first public agent comment, and it stores the result in both calendar hours and business hours. It starts where the support lead’s clock in the field case starts, when the ticket exists. Any wait before that is invisible to it. Before you quote a dashboard number, find the page in the tool’s documentation that says when its clock starts and stops.

**Do not rely on an average alone.** In the worked sample, the five assigned tickets waited 14 + 6 + 10 + 18 + 8 = 56 minutes, an average of 11.2. That sounds close to the target of 10, yet half the tickets missed and one was still waiting. Teams that run large services report percentiles for this reason. The **median**, or 50th percentile, is the middle value when you sort the waits. The 95th percentile is the value that 95 of every 100 cases stay at or under, so it describes the slow end. Google’s Site Reliability Engineering book says its teams generally prefer percentiles to the mean, and the U.S. Digital Services Playbook asks teams to measure the median and the 95th percentile.

**Expect discovery to take longer than a call.** The UK government’s Service Manual says a discovery phase typically lasts around four to eight weeks, and that stopping at the end of it is not a failure if the research points that way. A commercial team often has less time. The habit is the same.

**Write the agreement down.** On a real project the five-line card grows into a one-page scope. Priyanka Vergadia’s public template asks for the outcome in the customer’s words, a metric they already track, a baseline measured by them, a target and date, the first slice of work, the owner of the number, who has to say yes, what is out of scope and the biggest risk. [DSC-05](../DSC-05/README.md) teaches you to write one.

A pilot on a real project moves through a small number of states.

```mermaid
stateDiagram-v2
    [*] --> Proposed
    Proposed --> Agreed: Card signed off
    Agreed --> Running: Baseline counted
    Running --> Stopped: Stop rule hit
    Running --> Reviewed: End date reached
    Reviewed --> Expanded: Target met
    Reviewed --> Revised: Target missed
    Revised --> Agreed: New card signed off
    Stopped --> [*]
    Expanded --> [*]
```

The pilot starts as Proposed. It becomes Agreed when the sponsor signs off the card, and Running once the baseline is counted. From Running it can go to Stopped if the stop rule is hit, or to Reviewed when the end date arrives. A reviewed pilot is Expanded if the target was met or Revised if it was missed. A revised pilot needs a new card before it runs again.

The simple version in this lesson breaks in four places.

- **A quiet week looks like success.** If you compare last week with this week, fewer tickets may explain the whole improvement. [FLD-02](../FLD-02/README.md) teaches you to compare with a similar group over the same period.
- **People work differently when watched.** A rehearsal shows what is possible. It does not show what happens on a busy Monday.
- **A single target can be gamed.** If the only number is “first owner within 10 minutes”, someone can assign every ticket to a placeholder and pass. Pair the target with a safety condition, and check what happens next, such as the first response.
- **A stop rule needs someone with the authority to use it.** [DSC-02](../DSC-02/README.md) teaches you to find that person.

> [!WARNING]
> Never agree a stop rule that depends on data you cannot see during the trial. If the rule is “stop when an urgent ticket waits longer than before”, someone must be watching urgent tickets while the trial runs.

### A real case

The UK’s Government Digital Service (GDS) runs the GOV.UK website and wanted to learn whether generative AI could help people use it. That is a wide wish. The team narrowed it to one experiment, a chatbot called GOV.UK Chat that answered questions using only pages already published on the site. They ran it in phases of about two weeks and evaluated the data after each phase before choosing the next step. Three phases stayed inside government, the fourth had about a dozen users, and only then were 1,000 people invited to a private pilot. In a follow-up survey with 157 responses, nearly 70% found the answers useful and just under 65% were satisfied. Expert reviewers also checked a sample of answers, and the team reported that accuracy fell short of what a government site requires, with a few answers presenting wrong information as fact. GDS published both results in [January 2024](https://insidegovuk.blog.gov.uk/2024/01/18/the-findings-of-our-first-generative-ai-experiment-gov-uk-chat/), kept the chatbot as an experiment and went on testing. In [March 2026](https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/) it reported two public pilots with more than 10,000 users, accuracy scores up from 76% at the earliest benchmark to 90%, and a plan to release the assistant to users of the GOV.UK app first.

Take three things from it. Each phase was small and ended in a decision. Usefulness and accuracy were measured separately, so a pleasing satisfaction score could not hide the accuracy problem. That is the logic of quiz question 3. And the team reported the shortfall in the same post as the good news.

### Project task

Practise the whole lesson on a scenario of your own. Allow 60 to 90 minutes. You need a text editor, and either a spreadsheet or Python.

The owner of a fictional shop, Larkfield Tool Hire, tells you, “Customers give up waiting for quotes on big orders. We need an app.” You may invent every detail.

1. **Build the basic version.** Write one quote request as a timeline with at least four clock times, from the customer’s first message to the quote being sent. Then create `quotes.csv`, a plain text table that any spreadsheet can save, with 20 invented requests. Give each an ID, the time received, the time the quote was sent, and whether the order was large. Leave the sent time blank for three requests that are still waiting. Note the time you took the snapshot, and make each of the three older than your target by then. Write your counting rule in one sentence and count the baseline by hand.
   **Check.** Give a friend the file, the snapshot time and your one-sentence rule, and nothing else. They reach the same fraction as you, and the blank rows are in the denominator.
2. **Extend it.** Write a five-line pilot card. Compare two changes the shop could try next week: one change to how people work that needs no new software, and one tool. Choose one and give the reason from your timeline.
   **Check.** A reader can answer three questions from the card alone. What number must be reached, by which date? What event stops the trial early? Who decides what happens next?
3. **Harden it.** Add trouble to the file: two repeated rows, one request received too recently to judge, and enough late large orders that large orders do worse than the rest. Recount with a short script or spreadsheet formulas. Finish with a paragraph titled “What this cannot show”.
   **Check.** Adding or removing the repeated rows does not change your baseline. The too-recent request is reported on its own line. Large orders have their own fraction. Running the count a second time gives the same answer.

Keep the card and the count. They are a small version of the customer memo you will write in the first portfolio project, [CAP-01](../CAP-01/README.md), where you defend a pilot decision with row counts.

### Keep learning

- [How the discovery phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works) in the GOV.UK Service Manual. Read “Define the problem” and “How you know discovery is finished”. It is the clearest official account of what to learn before you build. Suits a Basic reader.
- [Stakeholder and user interviews](https://guides.18f.org/methods/discover/stakeholder-and-user-interviews/) from the 18F Methods. A one-page method for the interview you practised in step 1. The site was archived in January 2025 and is no longer updated, but the method has not dated. Suits a Basic reader.
- [One-page scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md) from Priyanka Vergadia’s FDE cookbook. Copy it and fill it in for your project task. Suits a Basic or Intermediate reader.
- [Service Level Objectives](https://sre.google/sre-book/service-level-objectives/), chapter 4 of Google’s Site Reliability Engineering book, free to read online. Read “Indicators in Practice” for how to choose a number that reflects what users care about, and why percentiles beat averages. Suits an Intermediate reader.
- [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml) by Martin Zinkevich. Rule 1 says not to be afraid to launch a product without machine learning, and Rule 2 says to design and implement metrics first. Read both when a customer asks for a model before they have a baseline. Suits an Advanced reader.

## Sources

- [U.S. Digital Services Playbook, Play 1](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md#key-questions) recommends observing users and testing prototypes with them.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) connects service measurements with user behavior and feedback, and asks for the median and 95th percentile.
- [Priyanka Vergadia’s field templates](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/README.md) distinguish the problem, stakeholder map, agreed scope and readout. The [one-page scope](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md) lists the fields quoted under Go deeper.
- [GOV.UK Service Manual, How the discovery phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works) gives the typical four to eight weeks and says that stopping after discovery is not a failure. Page last updated 21 June 2021.
- [Government Digital Service, The findings of our first generative AI experiment: GOV.UK Chat](https://insidegovuk.blog.gov.uk/2024/01/18/the-findings-of-our-first-generative-ai-experiment-gov-uk-chat/), 18 January 2024, reports the phases, the 1,000 invited users, the survey of 157 and the accuracy finding.
- [Government Digital Service, 5 things we learned testing GOV.UK Chat](https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government/), 16 March 2026, reports the two public pilots and the rise in accuracy from 76% to 90%.
- [Zendesk, Understanding ticket reply time](https://support.zendesk.com/hc/en-us/articles/4408821871642-Understanding-ticket-reply-time) defines first reply time from ticket creation to the first public agent comment, in calendar and business hours. Opened 25 December 2026.
- [Google, Site Reliability Engineering, chapter 4](https://sre.google/sre-book/service-level-objectives/) explains why its teams prefer percentiles to the mean.

---

[Discovery and scope](../../topics/DSC.md) · [Stakeholders and decision rights →](../DSC-02/README.md)

**Two-hour path** · [Continue to Relational models and business objects →](../DAT-01/README.md)
