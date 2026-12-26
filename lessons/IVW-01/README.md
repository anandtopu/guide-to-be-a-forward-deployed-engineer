# IVW-01 · Customer discovery and decomposition

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 1 of 9

**50 minutes** · Basic · Paper, a timer and optional Python 3.10+ · Builds on [DSC-03](../DSC-03/README.md)

**Goal.** Turn a vague request into a measurable experiment and explain what a smaller effect would mean.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill. Candidates for forward deployed roles report a round called **decomposition**, which has no code in it. You get a vague request, and the questions you ask matter as much as your answer. Here the interviewer plays the customer. You learn the idea, run a 15-minute drill against a timer, then score yourself.

Every person, company and number here is fictional, apart from the public pages linked under [Go deeper](#go-deeper) and [Sources](#sources).

**Timed attempt.** Keep every answer closed until your timer stops. The drill runs from the [worked example](#worked-example) through exercise 2 in [Practice](#practice) to the [interview](#interview). Take the [quiz](#quiz) afterward. Use paper during the drill.

**You should be able to**

- Split a piece of work into waiting time and hands-on time. [DSC-03](../DSC-03/README.md#worked-example) teaches this with two traced requests.
- Add, subtract and multiply whole numbers on paper, and turn a count into a percentage. Thirty out of 120 is 25%. If that feels rusty, read [Introduction to Percents](https://www.mathsisfun.com/percentage.html) first.
- Talk for two minutes without notes, to a partner or a phone recorder.
- Optional. Run one command in a terminal to check the Python example. [ENG-01](../ENG-01/README.md) teaches that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Backlog.** Work that someone has asked for and nobody has finished yet.
- **Stock.** A count of something at one moment, such as 200 open repairs at closing time. New in this lesson.
- **Net change.** What is left when you subtract what leaves from what arrives over the same period. New in this lesson.
- **Break-even point.** The value at which two amounts are equal, so nothing grows and nothing shrinks. Taught in [DSC-04](../DSC-04/README.md).
- **Duplicate.** A second record for a request that already has one.
- **Decompose.** To split one big question into smaller ones that you can each answer with a fact or a number. Taught in [DSC-03](../DSC-03/README.md).
- **Pilot.** A small trial with a fixed end date, run so that someone can decide what to do next. Taught in [DSC-01](../DSC-01/README.md).
- **Stop rule.** A condition, agreed before a trial starts, that ends it early. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. A clerk sends a form at minute 4. A supervisor opens it at minute 12 and signs it at minute 13. How much of that step was waiting?</summary>

Eight minutes. The form waited from minute 4 to minute 12, and the supervisor worked on it for one minute. If you were unsure which part was waiting, reread the key idea in [DSC-03](../DSC-03/README.md#key-idea).

</details>

<details>
<summary>2. Thirty of 120 open requests have waited more than two days. What percentage is that?</summary>

25%. Divide 30 by 120 to get 0.25, then multiply by 100. If you missed it, read [Introduction to Percents](https://www.mathsisfun.com/percentage.html).

</details>

**Pick your path.** New to this kind of interview: read in order. Have done a decomposition round: start the timer at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Picture a waiting room with 20 people. Six arrive and four leave. At closing time there are 22 people, even if the receptionist works faster. To shrink a queue you must remove more work than arrives. To explain who is suffering, you also need to ask how long each person has waited.

Open a discovery interview by separating the **amount waiting** from the **rate of change**. The first is measured in requests at a particular moment. The second is measured in requests per day. With 80 requests waiting and a daily decrease of five, clearing the queue would take 16 working days if the rates held. If arrivals match completions each day, the queue never clears at that rate. Ask whether the customer wants a smaller queue, a shorter wait for urgent work or both before optimizing a rate.

Those paragraphs hold three ideas. Take them one at a time.

**A stock is a count at one moment.** The 20 people in the room, or the 80 requests waiting, are a **stock**. You can photograph a stock. A customer’s **backlog** is a stock of unfinished work.

**A rate is a count per period.** You cannot photograph a rate. You have to watch for a day and count. The **net change** is arrivals minus departures over the same period. In the waiting room it is 6 − 4 = 2 more people.

**A stock only moves when the two rates differ.** The point where arrivals equal completions, and the stock stays flat, is the **break-even point**.

```mermaid
xychart-beta
    title "Requests waiting over 16 working days"
    x-axis "Working day" [0, 4, 8, 12, 16]
    y-axis "Requests waiting" 0 --> 90
    line "Five more finished than arrive" [80, 60, 40, 20, 0]
    line "As many finished as arrive" [80, 80, 80, 80, 80]
```

The chart has two lines that both start at 80 requests on day 0. The falling line shows five more completions than arrivals each day. It loses 20 every four days and reaches zero on day 16. The flat line shows arrivals equal to completions, so it stays at 80.

The count cannot tell you who has waited longest. Two help desks each have six open requests. At the first desk the requests have waited 0, 0, 1, 1, 1 and 2 days. At the second they have waited 0, 0, 0, 1, 6 and 9 days. The stock is the same. Only the second desk has customers who have waited most of a week or longer.

**Why a customer cares.** A director who says “fix our backlog” usually wants fewer angry customers. A change that makes the count smaller can leave the longest waits untouched. If you measure the wrong one, you can hit your number and still lose the customer.

**Why an interviewer cares.** A public community rubric for this round lists “clarify before you solve” as its first signal, and it marks a solution proposed in the first two minutes as weak. This drill scores what you ask, which numbers you ask for and whether you change your mind when a fact changes.

> [!TIP]
> When a customer gives you one number, ask what kind it is. “We have 200 open” is a stock. It says nothing about direction until you also know how many arrive and how many finish.

## Scenario

“Fix our backlog.” A repair director has asked for an AI assistant. Your task is to recommend a reversible change. Start a 15-minute timer and hide the worked answer. A partner can reveal each fact only when you ask.

The director runs field repairs for a company that services home appliances. Customers book a repair online or by phone. The request waits until a technician is free. The director has heard complaints all month and wants them to stop.

A **reversible** change is one you can switch off the same day, such as a prompt on a form. A new hire or a new system is hard to undo. Starting with something the customer can take back keeps the cost of being wrong small.

Four people have a stake in your answer. In the drill your partner plays the director and can answer for the others.

| Person | What they want | What they can tell you |
| --- | --- | --- |
| Repair director | Fewer complaints, and something to show their own manager | What “fixed” would mean, and what they will not allow |
| Site lead | A queue the team can keep up with | How many requests arrive and close each day |
| Intake staff | Fewer repeated requests to sort out | How often a customer submits the same repair twice |
| Customer | A working appliance | How long they have already waited |

The drill has three timed parts. They sit in three sections of this page, so follow this map.

| Minutes | Where | What you do |
| --- | --- | --- |
| 0–10 | [Worked example](#worked-example) | Clarify the goal, ask for numbers, compare two changes |
| 10–13 | [Practice](#practice), exercise 2 | Revise when two facts change |
| 13–15 | [Interview](#interview) | Deliver a recommendation and answer a push for a guarantee |
| After the timer | The same three sections, then the [quiz](#quiz) | Open the answers, score yourself, take the quiz |

### How it works

A backlog is a stock of unresolved work. Its daily change equals incoming items minus completed items, assuming a consistent definition and no other transfers. Delivery speed and record count can tell different stories.

Here is the rule as a sum you can do on paper.

> open tomorrow = open today + arrivals − completions

Try it on a small case that is not the drill. A bike workshop has 60 open jobs. Each day 25 new jobs arrive and the mechanics finish 20.

| Day | Open at the start | Arrive | Finished | Open at the end |
| --- | ---: | ---: | ---: | ---: |
| 1 | 60 | 25 | 20 | 65 |
| 2 | 65 | 25 | 20 | 70 |
| 3 | 70 | 25 | 20 | 75 |

The stock rises by 25 − 20 = 5 jobs a day. Nobody in the workshop has slowed down. More work is arriving than leaving.

There are only two ways to change that. You can lower what comes in or raise what goes out.

| Lever | Example in the bike workshop | New net change | What happens to 60 open jobs |
| --- | --- | ---: | --- |
| Lower arrivals by 5 | Stop five repeat bookings a day | 20 − 20 = 0 | Flat at 60. This is the break-even point |
| Raise completions by 8 | A second mechanic on the easy jobs | 25 − 28 = −3 | Three fewer a day. Empty after 60 ÷ 3 = 20 days |

Two cautions come with every forecast like this. The rates must hold, and real days differ. The count must also mean the same thing on every day. If the workshop starts counting cancelled jobs as closed, the stock falls and no bike has been repaired.

Now look at where the work can pile up. A repair request passes through stages, and each stage can be the cause.

```mermaid
flowchart LR
    A[New requests] --> B[Validate at intake]
    B --> C[Waiting for technician]
    C --> D[Completed repair]
    B --> E[Duplicate review]
```

Follow the arrows from New requests. They reach intake, where someone validates them. A valid request waits for a technician and then becomes a completed repair. A request that looks like a repeat goes to duplicate review instead. A second submission can inflate demand. A shortage of technicians can slow completion. Ask which stage contributes to the delay before choosing a remedy.

You can now **decompose** “fix our backlog” into smaller questions. Each one has a number for an answer.

| Smaller question | The number that answers it | Who has it |
| --- | --- | --- |
| How much is waiting? | Open records right now | Site lead |
| Is it growing or shrinking? | Arrivals a day and completions a day | Site lead |
| Is all of the demand real? | Duplicates a day, from a checked sample | Intake staff |
| Who is hurt? | How many customers have waited over two days | Often nobody, until you ask |
| What can change this month? | Hiring, overtime, a form, a rule | Director |

In the interview you walk through them in a fixed order, with one loop.

```mermaid
flowchart TD
    A[Vague request] --> B[Clarify the goal]
    B --> C[Ask for the stock and both rates]
    C --> D[Split the causes]
    D --> E[Compare two changes with numbers]
    E --> F[Recommend a reversible pilot]
    F --> G{New fact arrives}
    G -->|Yes| C
    G -->|No| H[Name the measure and the stop rule]
```

The diagram runs from the vague request down to a reversible pilot. When the interviewer adds a new fact, you go back to the numbers and redo the comparison. When none arrives, you finish by naming the measure you will watch and the rule that stops the trial.

> [!NOTE]
> Say your assumptions as you go. “I am assuming seven working days and that both rates hold” takes four seconds and lets the interviewer correct you early.

## Worked example

This is the drill. Start your 15-minute timer now. Work on paper and say your reasoning aloud. The facts sit on two closed cards so that you have to ask before you know. A partner plays the director, reads the cards and answers only what you ask. If you are alone, write your questions first, then open the card.

1. **Minutes 0–3.** Find out what the director means by “fix”. Write or ask at least three questions, then open card 1.
2. **Minutes 3–7.** Ask for the numbers a forecast needs. Write or ask them, then open card 2. If a row answers a question you did not ask, mark it. You will need the marks when you score.
3. **Minutes 7–10.** Forecast the next seven working days three ways: nothing changes, every suspected duplicate is prevented, or the team completes 20 more repairs a day. Assume constant rates. Say whether either change clears the queue and what each one costs.

<details>
<summary>Card 1 · Open after you have written your questions about the goal</summary>

| If the candidate asks | The director answers |
| --- | --- |
| Who is waiting, and what would “fixed” look like? | “Customers waiting over two days. I want fewer of them.” |
| Which records count as open? | “Every request we have not closed. There are 200 today.” |

</details>

<details>
<summary>Card 2 · Open after you have written the numbers you need</summary>

| If the candidate asks | The director answers |
| --- | --- |
| How many arrive and how many close? | “110 a day arrive. We close 100.” |
| Are all the arrivals new repairs? | “Staff suspect 15 a day are duplicates. Nobody has checked.” |
| How old are the open records? | “We don’t have an age breakdown.” |

</details>

Write your forecasts on paper. Then go straight to exercise 2 in [Practice](#practice) for minutes 10–13 and to the [interview](#interview) for minutes 13–15.

**Stop reading here until your timer has stopped.** Everything below in this section is for review.

<details>
<summary>After the timer · A sample answer for minutes 0–10, with commentary</summary>

This is one good answer. Yours will use different words. Compare the moves and the numbers.

| Minute | What the candidate says | The move |
| --- | --- | --- |
| 0 | “Before I suggest anything, may I ask three things? Who is waiting, and for what? Which records count as open? And what would you see that would make you say the backlog is fixed?” | The request named a tool. The candidate asks about the outcome |
| 1 | “So fixed means fewer customers waiting more than two days. The 200 is a count of records. Do we know how many of those 200 have waited over two days?” | Separates the goal from the number on the table |
| 2 | “If nobody has the ages, I can forecast the count of open records today. I cannot yet forecast the number you care about.” | Names missing data early |
| 3 | “How many requests arrive each day, and how many do you close?” | Asks for both rates |
| 4 | “110 in and 100 out. So the queue grows by 10 a day. If nothing changes for seven working days, that is 200 + 70 = 270.” | Arithmetic aloud, so it can be corrected |
| 5 | “Are all 110 real new repairs? You suspect 15 are duplicates. A suspicion is a place to look. I will use 15 for now and ask for a checked sample.” | Labels a guess as a guess |
| 7 | “I see two levers. One lowers what comes in. One raises what goes out.” | Splits the problem |
| 8 | “Prevent 15 duplicates. 110 − 15 = 95 arrive and 100 close, so 5 fewer each day. After seven days, 200 − 35 = 165. At that pace the queue is empty after 200 ÷ 5 = 40 working days.” | A forecast with units and a time to empty |
| 9 | “Add 20 completions. 110 arrive and 120 close, so 10 fewer each day. After seven days, 200 − 70 = 130. Empty after 20 working days.” | Measures the second option the same way |
| 10 | “Neither clears the queue in a week. Both turn growth into decline. Extra completions work twice as fast and need people or overtime. Prevention is cheap and I can switch it off in a day, but it depends on the 15 being real. And neither forecast says what happens to the two-day customers. That depends on which repairs are done first.” | Compares speed, cost, reversibility and risk, then returns to the goal |

**The three numbers to check.** With no change, 270 open after seven days. With 15 duplicates prevented, 165. With 20 extra completions, 130.

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

> “An AI assistant is a good fit here. I would put a chatbot on the booking page. It can answer common questions and file the repair, which takes load off your staff. You have 200 open records. If the assistant handles about 30% of requests, the backlog should drop by around 60 in the first week. We can add a dashboard so you see the queue in real time. I am confident we can have this under control within a month.”

It sounds fluent. Here is what is wrong with it.

| What happened | What it costs |
| --- | --- |
| The candidate accepted the tool named in the request | The director’s goal, customers waiting over two days, is never mentioned |
| Only the stock was used | The candidate never learns that the queue grows by 10 a day |
| “About 30%” appeared from nowhere | A guess reaches the customer as a finding |
| “Drop by around 60” was not calculated | The number does not follow from the guess. If 30% of 110 arrivals really stopped, 77 would arrive and 100 would close. That is 23 fewer a day and 200 − 161 = 39 open after a week |
| One idea was offered | Nobody can see how the candidate weighs cost against effect |
| “I am confident” closed the answer | A promise with no measure, no stop rule and nothing to check it against |

A chatbot might help. The answer is weak because nothing in it could be checked by the director next week.

</details>

<details>
<summary>After the timer · Compare with the reference solution and expected output</summary>

You do not need this code to finish the lesson. The program repeats the three forecasts and adds the time to empty the queue. From the repository root, run `python3 tools/example.py IVW-01`.

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, loops, lists, `None` and `assert`. These pieces are new.

| Code | What it means |
| --- | --- |
| `def forecast(prevented=0, extra=0, days=DAYS):` | The value after `=` is used when you leave that input out, so `forecast()` means no change |
| `for _ in range(days):` | Repeat once per day. The name `_` says the day number is not used |
| `max(0, x)` | The larger of the two, so the count never goes below zero |
| `a // b` | Divide and round down. With the minus signs, `-(-a // b)` rounds up |
| `x if clear else y` | Use `x` when `clear` holds a number, and `y` when it is `None` |
| `f"{label}: ..."` | Text with values filled in where the braces are |

<!-- run-example -->
```python
OPEN, ARRIVE, CLOSE, DAYS = 200, 110, 100, 7


def forecast(prevented=0, extra=0, days=DAYS):
    """Open records after `days` if every rate holds. A queue cannot go below zero."""
    open_count = OPEN
    for _ in range(days):
        open_count = max(0, open_count + ARRIVE - prevented - CLOSE - extra)
    return open_count


def days_to_clear(prevented=0, extra=0):
    """Whole days until the queue is empty, or None if it does not shrink."""
    daily_change = ARRIVE - prevented - CLOSE - extra
    if daily_change >= 0:
        return None
    return -(-OPEN // -daily_change)  # divide, then round up


plans = [("no change", 0, 0), ("prevent 15 duplicates", 15, 0), ("add 20 completions", 0, 20)]
for label, prevented, extra in plans:
    clear = days_to_clear(prevented, extra)
    ending = f"empty after {clear} days" if clear else "never empties"
    print(f"{label}: {forecast(prevented, extra)} open after 7 days, {ending}")

assert forecast(0, 0) == 270       # ten more every day
assert forecast(10, 0) == 200      # break-even: arrivals equal completions
assert forecast(0, 200) == 0       # the floor: a queue cannot be negative
assert days_to_clear(11, 0) == 200 # one fewer each day takes 200 days
```

```text
no change: 270 open after 7 days, never empties
prevent 15 duplicates: 165 open after 7 days, empty after 40 days
add 20 completions: 130 open after 7 days, empty after 20 days
```

</details>

### Common mistakes

Read this table after your attempt.

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Forecasting from the stock alone | “200 open” has no direction. You cannot say whether next week is better or worse. | Ask for arrivals and completions over the same period, then subtract. |
| Treating a suspicion as a measurement | “15 duplicates” becomes the base of your plan, and an audit later cuts it. | Say “staff suspect 15”. Ask for a checked sample and say what changes if it is lower. |
| Reporting the count when the goal is the wait | The count falls and the oldest customers are still waiting. | Ask for ages. Put customers waiting over two days on the same page as the count. |

## Field case

### The queue shrank. Why did complaints rise?

The interviewer interrupts your forecast. “Our dashboard dropped from 200 open repairs to 190 yesterday. The director still got more complaints. How can that happen?”

Ask whether the complaints concern customers with long waits and whether each record represents a different repair. For this follow-up, assume one repair per customer, no reopened records and a strict threshold of more than 48 hours. The interviewer hands you yesterday’s movements.

| Movement | All open repairs | Open longer than 48 hours |
| --- | ---: | ---: |
| Start of day | 200 | 35 |
| New arrivals | +90 | 0 |
| Existing repairs cross the threshold | 0 | +18 |
| Repairs completed | −100 | −8 |

The older group ends at 35 + 18 − 8 = 45. Crossing the age threshold moves a record between groups without creating a repair. Older cases rose from 35/200 to 45/190, roughly 18% to 24%. That supports investigating long waits. It cannot tell you which customers complained.

> **Candidate** “I’d review a sample of the 45 with dispatch. If missing parts explain the delay, a faster intake form won’t get those repairs finished.”

**New fact.** Ten of the 45 are awaiting customers. The director wants them removed from the report. Write the two figures you would show.

<details>
<summary>Preserve the original measure</summary>

Show 45 customers still waiting, with 10 awaiting customer action and 35 in other states. Assign follow-up separately. Recalculate yesterday’s baseline using the same rule before comparing a new measure of delays the team controls.

</details>

## Practice

### 1. Basic · Estimate a break-even point

There are 110 arrivals and 100 completions per day. How many arrivals would you have to prevent daily to keep the queue flat? To reduce it by one per day?

<details>
<summary>Check your answer</summary>

Prevent ten for a flat queue, eleven for a drop of one. This assumes the same completion rate and no transfers.

The step that matters is the subtraction, 110 − 100 = 10 a day. Preventing exactly 10 is the break-even point. Each arrival you prevent beyond 10 removes one record a day.

</details>

### 2. Intermediate · Revise the proposal when the evidence changes

**Minutes 10–13.** Hiring and overtime are frozen. An audit confirms only eight duplicates per day. Revise the estimate. Draft a one-site pilot with one adoption measure, one outcome and a stop rule.

An **adoption measure** counts how often people use the change. An **outcome** is the result the customer cares about. A change that nobody uses cannot move the outcome, so you watch both.

<details>
<summary>Check your work</summary>

Eight prevented daily leaves 214 open records. Intake alone cannot shrink the backlog. Test a confirmation prompt that lets the customer resume an existing request. Track prompt use and unique customers waiting over two days. Disable it immediately if a genuine new request disappears. Investigate time spent awaiting technician assignment.

If your estimate is below 200, compare prevention with the original daily increase of ten.

**A sample answer for these three minutes.**

> “Two of my numbers are out of date. Overtime is frozen, so I drop the extra completions. The audit found 8 duplicates, so I redo the first forecast. 102 arrive and 100 close. The queue still grows by 2 a day and reaches 214 in a week.
>
> I would run it as a pilot at one site anyway, because it is cheap and I can switch it off. When a customer starts a request that matches an open one, the form asks whether they want to continue the existing request. I would watch two numbers every day: how often the prompt is used, and how many customers have waited over two days. I stop it the same day if a genuine new request is lost because the customer was sent to an old one.
>
> The bigger question is why repairs wait for a technician. I would ask for the ages next.”

**A common mistake.** Reporting 214 as a failure and dropping the idea. A week that ends at 214 beats one that ends at 270.

</details>

### 3. Advanced · Forecast who waits, with ages and a service order

The director’s goal is customers waiting over two days. The forecasts so far only counted records. Allow 45 to 60 minutes. This exercise adds two things a real site has: the age of each open repair, and the order in which technicians pick work. Use Python, a spreadsheet or careful paper.

On Monday morning the site has 200 open repairs.

| Days waited so far | Open repairs | Note |
| ---: | ---: | --- |
| 1 | 90 | |
| 2 | 75 | |
| 3 | 20 | |
| 4 | 5 | |
| More than 4 | 10 | Awaiting the customer. Nobody can finish these this week |

Each working day runs in the same order.

1. New repairs arrive with zero days waited.
2. Technicians complete 100 repairs. They cannot touch the 10 that await the customer.
3. At closing time you count the open repairs, and the **late** ones. Ages are whole days, so “over two days” means 3 or more. The 10 awaiting the customer are open and late all week.
4. Overnight, every open repair gets one day older.

Today’s habit is that technicians give 20 of the 100 completions to the oldest repairs and 80 to the newest. New requests come with a phone call, so they get attention.

Forecast Monday to Friday for four plans, and hand in the Friday closing numbers for each.

| Plan | Arrivals a day | Completions for the oldest | Completions for the newest |
| --- | ---: | ---: | ---: |
| A. Today | 110 | 20 | 80 |
| B. Prompt only | 102 | 20 | 80 |
| C. Oldest-first share | 110 | 60 | 40 |
| D. Both | 102 | 60 | 40 |

If the oldest repairs run out before their share is used, the spare completions go to the newest.

Then write two sentences for the director. Say which change does more for the goal, and which number belongs on the pilot card.

<details>
<summary>Compare with a worked solution</summary>

**Friday closing numbers.**

| Plan | Open | Late |
| --- | ---: | ---: |
| A. Today | 250 | 160 |
| B. Prompt only | 210 | 144 |
| C. Oldest-first share | 250 | 40 |
| D. Both | 210 | 24 |

**How to check yourself.** Plans A and C must end with the same open count, because the order of work cannot change how many repairs are finished. If your open counts differ between A and C, you completed more or fewer than 100 somewhere.

**Monday, plan A, by hand.** 110 arrive. The 20 oldest-first completions take the 5 repairs that have waited 4 days and 15 of the 20 that have waited 3 days. The 80 newest-first completions take 80 of today’s 110. At closing the site has 30 from today, 90 at one day, 75 at two days and 5 at three days. That is 200, plus the 10 awaiting the customer, so 210 open. Late repairs are the 5 at three days plus the 10 awaiting the customer, so 15.

**Tuesday, plan A.** Overnight the 75 become three days old. The 20 oldest-first completions take the 5 left over from Monday and 15 of the 75, so 60 are still open at closing. Late is 60 + 10 = 70. This is where the complaints come from.

**What to tell the director.** “The prompt lowers the open count by 40 by Friday and the late count by 16. Giving 60 of each day’s 100 completions to the oldest repairs leaves the open count where it is and lowers the late count by 120. Your goal is the late count, so the service order is the bigger lever, and customers waiting over two days is the number for the pilot card.”

**What a reviewer looks for.** You kept the 10 blocked repairs in both counts, and you said which assumption carries the result: that technicians can in fact finish the oldest repairs. If old repairs are old because a part is missing, plan C will not deliver, and the field case told you to check that with dispatch first.

This Python version prints the whole week. It was run as shown. It uses a dictionary from age in days to number of repairs. Four pieces are new: `sorted(ages, reverse=True)` lists the ages from largest to smallest, `ages.items()` gives pairs of age and count, `{age + 1: n for age, n in ...}` builds a new dictionary from such pairs, and `simulate(*plan)` hands over the two numbers in `plan` as two separate inputs.

```python
START = {1: 90, 2: 75, 3: 20, 4: 5}   # days waited -> workable open repairs on Monday morning
BLOCKED = 10                           # awaiting the customer, open and late all week
DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"]
LATE_AGE = 3                           # open at closing after 3 or more days


def take(ages, capacity, oldest_first):
    """Finish up to `capacity` repairs from one end of the queue. Return unused capacity."""
    for age in sorted(ages, reverse=oldest_first):
        done = min(capacity, ages[age])
        ages[age] -= done
        capacity -= done
    return capacity


def simulate(arrivals, oldest_share, completions=100):
    ages = dict(START)
    rows = []
    for day in DAYS:
        ages[0] = arrivals                                   # today's new repairs
        spare = take(ages, oldest_share, oldest_first=True)
        take(ages, completions - oldest_share + spare, oldest_first=False)
        open_count = sum(ages.values()) + BLOCKED
        late = sum(n for age, n in ages.items() if age >= LATE_AGE) + BLOCKED
        rows.append((day, open_count, late))
        ages = {age + 1: n for age, n in ages.items() if n}  # one day older overnight
    return rows


plans = {"A. Today": (110, 20), "B. Prompt only": (102, 20),
         "C. Oldest-first share": (110, 60), "D. Both": (102, 60)}
for name, plan in plans.items():
    week = "  ".join(f"{day} {open_count}/{late}" for day, open_count, late in simulate(*plan))
    print(f"{name:22} {week}")
```

```text
A. Today               Mon 210/15  Tue 220/70  Wed 230/140  Thu 240/150  Fri 250/160
B. Prompt only         Mon 202/15  Tue 204/70  Wed 206/140  Thu 208/142  Fri 210/144
C. Oldest-first share  Mon 210/10  Tue 220/10  Wed 230/20  Thu 240/30  Fri 250/40
D. Both                Mon 202/10  Tue 204/10  Wed 206/20  Thu 208/22  Fri 210/24
```

Each pair is open and late at closing time. Even in plan C the late count creeps up from Wednesday, because the queue as a whole is still growing by 10 a day. A better order buys time. The site still needs arrivals and completions to balance.

</details>

## Quiz

1. With 200 open items, 110 arrivals and 100 closures each day, how many are open after seven days?
   - A. 270
   - B. 210
   - C. 130

2. Eight duplicate arrivals are prevented daily. What happens if 100 items still close each day?
   - A. Two more items remain per day
   - B. Eight fewer items remain per day
   - C. The backlog stays flat

3. The director wants fewer customers waiting over two days. Which daily measure tests that goal directly?
   - A. Number of open repairs at closing time
   - B. Average wait among repairs completed that day
   - C. Count of customers waiting over two days

<details>
<summary>Answers and explanations</summary>

1. **A** — Ten items accumulate every day. Add 70 to the original 200.
2. **A** — 102 items still enter and only 100 leave.
3. **C** — A queue can shrink while its oldest customers keep waiting.

</details>

## Interview

**Minutes 13–15.** Deliver your recommendation. The director asks for a guaranteed reduction. Score one point for each item.

- Name the missing age data.
- Compare both numerical forecasts.
- Revise the plan after the audit.
- State a measurable safety stop.

Speak for no more than two minutes, then stop the timer. Record yourself if you have no partner. Open the answers below only after you have finished.

<details>
<summary>After the timer · A sample closing</summary>

> “I can’t guarantee a reduction, and I would rather show you why than promise one. Here is what we know. The queue grows by about 10 records a day. My first forecasts were 165 open after a week if we prevented 15 duplicates and 130 if we added 20 completions. Overtime is frozen, so the second is off the table. The audit found 8 duplicates, so the first becomes 214. That slows the growth and does not reverse it.
>
> Here is what we don’t know. Your goal is fewer customers waiting over two days, and nobody has the ages of the 200 open records. Until we have them I can’t tell you whether that number is 20 or 120.
>
> So I recommend a two-week pilot at one site. A prompt on the booking form lets a customer continue an existing request. Each day the site lead records how often the prompt is used and how many customers have waited over two days. We switch the prompt off the same day if a genuine new request is lost. In the same two weeks we pull the ages and look at where repairs wait for a technician. In two weeks you will have a number and a decision to make.”

The first paragraph compares both forecasts and revises one. The second names the missing ages. The third gives a stop that someone at the site could see happen and act on.

The push for a guarantee gets a plain no, followed at once by something the director can use: a number, a date and a decision.

</details>

<details>
<summary>After the timer · A weak closing, and what is missing</summary>

> “Yes, we can commit to a reduction. Removing duplicates will bring the backlog down, and the AI assistant will speed everything else up. I’d expect to see results in the first week.”

| What happened | What is missing |
| --- | --- |
| The candidate agreed to a guarantee | The audit number. With 8 duplicates prevented the queue still grows by 2 a day, so the promise is already false. |
| “Speed everything else up” | A mechanism. Hiring and overtime are frozen, and nothing here would finish more repairs. |
| “Results in the first week” | A measure, an owner and a stop rule. Nobody could tell on day 7 whether this happened. |

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

Listen to your recording, or ask your partner, and give yourself 0, 1 or 2 for each row. If you worked alone, score the first two rows from the questions you wrote before you opened each card.

| Behaviour | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Clarify the goal | Proposed a solution before asking anything | Asked one or two questions, then solved | Stated the goal as customers waiting over two days before proposing anything |
| Ask for the right numbers | Used only the 200 | Asked for one or both rates, and missed the duplicates or the ages | Asked for the stock, both rates, whether arrivals are real and the ages |
| Do the arithmetic aloud | No numbers, or a wrong one left uncorrected | Right numbers, assumptions unstated | 270, 165 and 130 said aloud with “seven days” and “rates hold” |
| Compare two changes | One idea only | Two ideas, one without a number or a cost | Both measured the same way, with cost and reversibility |
| Revise when facts change | Kept the old plan | Changed the plan, kept an old number | Dropped the frozen option, reworked to 214 and said what it means |
| Close without a promise | Guaranteed a reduction | Refused the guarantee and offered nothing | Refused, then gave a pilot, two measures, a stop rule and a review date |

**Read your total out of 12.**

- **10 to 12.** You are ready for a different prompt. Try one from the question bank under [Keep learning](#keep-learning).
- **7 to 9.** Repeat this drill tomorrow with one number changed, such as 120 arrivals or 12 audited duplicates. Afterward, work out the new target numbers on paper before you score.
- **6 or fewer.** Reread [How it works](#how-it-works), do the bike workshop table on paper and run the drill again.

Write down your lowest row. It is your target for the next attempt.

</details>

## Handoff

A good handoff gives the customer four things: an outcome, a limitation, a next action and an owner. After the interview, write the note you would send the director. Then compare.

> “In two weeks you will know whether a resume-your-request prompt reduces repeat submissions at one site, and how many customers there wait more than two days. I cannot promise a smaller backlog from record counts alone. The audit found 8 duplicates a day and the queue grows by 10. The site lead will review every exception daily and compare waiting times with a similar site that keeps the old form. You decide at the two-week review whether to extend the trial.”

The comparison site matters. If the whole company has a quiet fortnight, both sites improve, and the prompt should get no credit for that.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The drill used one stock and two steady rates. A real engagement keeps the same sum and adds detail.

| | In this lesson | On a real project |
| --- | --- | --- |
| Rates | 110 in and 100 out, every day | Different every day. Mondays are heavy and holidays are empty |
| Record states | Open or closed | Several, such as new, scheduled, awaiting parts, awaiting customer, reopened |
| Ages | Whole days, counted by hand | A timestamp on every state change, read from an export |
| Duplicates | One suspected number | A matching rule that someone must write, test and defend |
| Forecast | Seven days on paper | A range, with the assumption that moves it most |

**Teams already have names for these numbers.** The Kanban Guide is a free description of a way to manage flowing work. It names four measures that every team using it tracks. Work in progress is the number of items started and not finished, which is close to your stock. Throughput is the number finished per unit of time, which is the completion rate. Work item age is the time since an open item started. Cycle time is the time from start to finish. If a customer’s team uses these words, use theirs.

**The tool often draws the picture for you.** Jira Cloud, a commercial work tracker, has a report called a cumulative flow diagram. It stacks one coloured band for each state over time. Atlassian’s documentation says that a band widening vertically over time generally marks a bottleneck. Ask whether the customer’s tracker has this report before you build one.

**Average wait and stock are linked.** In a steady system, the average number of items waiting equals the completion rate multiplied by the average time an item spends in the system. This is Little’s law, and [SYS-01](../SYS-01/README.md) uses it for capacity. At 100 completions a day and a steady 200 open, the average repair would spend 2 days in the system. The drill’s queue is growing, so the law gives only a rough guide there, and an average hides the oldest repairs.

A real repair record moves through more states than the drill allowed.

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Merged: Duplicate found
    New --> Scheduled: Validated
    Scheduled --> AwaitingParts: Part missing
    Scheduled --> AwaitingCustomer: Customer not reached
    AwaitingParts --> Scheduled: Part arrives
    AwaitingCustomer --> Scheduled: Customer replies
    Scheduled --> Completed: Repair done
    Completed --> Scheduled: Reopened
    Merged --> [*]
    Completed --> [*]
```

A record starts as New. Intake either merges it into an existing request or validates it, which makes it Scheduled. A scheduled repair can stall while it awaits a part or the customer, and then returns to Scheduled. A finished repair is Completed, and it can be reopened. Merging and reopening change the count with no new repair finished.

The simple version breaks in three places.

- **Closing is not always finishing.** Merging duplicates, cancelling stale requests and bulk closing all lower the stock. Ask how many of yesterday’s closures were completed repairs.
- **Reopened work arrives twice.** A reopened repair adds to arrivals and belongs to a customer who has already waited once.
- **The order of work is a decision.** Someone chooses which repair is next. The Advanced exercise showed that this choice can move the late count far more than the stock.

> [!WARNING]
> Before you report a falling backlog, ask what changed in how records are counted. A new status, a cleanup script or a changed filter can move the number overnight.

### A real case

This guide does not claim to know what any company asks. What some employers publish is advice to candidates. Capital One, a US bank, posts a page titled [4 tips to ace your Capital One case interview](https://www.capitalonecareers.com/4-tips-to-ace-your-capital-one-case-interview-101-students). This is a snapshot of that page as opened on 25 December 2026. The page shows no publication date.

It describes a case interview as a hypothetical scenario and objective similar to the work in the role, and as an open conversation in which candidates should take notes and ask questions. Not every position has one. Its first tip is that there is more than one right answer, and that yours should be a recommendation about what the business owner should do and why. Its second is to share your reasoning and be ready to defend the answer with data. Its third is to practise explaining an approach in non-technical terms. Its fourth is to leave your résumé for other interviews.

Set that beside this drill. The sample closing ends in a recommendation with a reason, in words a repair director would use. The weak answer has no visible reasoning and no data behind it.

A second snapshot is OpenAI’s public [interview guide](https://openai.com/interview-guide/), opened on the same day. It covers the company’s hiring in general and does not mention this kind of round. It says its interviews are designed to show how you approach problems, make decisions and communicate your reasoning, and that expectations for AI and other tools vary by interview. Formats change, so ask your recruiter what your own round will involve.

### Project task

Practise the whole lesson on a scenario of your own. Allow 60 to 90 minutes. You need Python or a spreadsheet, and a phone to record yourself.

The operations manager of a fictional housing association, Tarnwick Homes, tells you, “Our repairs backlog is out of control. Get us an AI triage bot.” Tenants report repairs by phone and web form. The association promises a visit within five working days. You may invent every other detail.

1. **Build the basic version.** Create `repairs.csv` with 14 working days. Give each day a date, the number of new requests and the number of completed repairs. Use arrivals between 35 and 50 and completions between 30 and 45, and start with 180 open. Write a script or formulas that print the open count at the end of each day and the net change.
   **Check.** The final open count equals 180 plus all arrivals minus all completions. Three days that you work by hand match the script. You can say in one sentence whether the queue is growing.
2. **Extend it.** Give the 180 starting repairs an age in working days, and track ages as in the Advanced exercise. Count the repairs open for more than five working days at each closing. Run the 14 days twice: once with the team working newest first, once with half of each day’s completions reserved for the oldest. Add a setting for duplicates prevented per day.
   **Check.** The open count is identical in both runs on every day. The late count differs by the last day. With no duplicates prevented, the final open count matches step 1.
3. **Harden it.** Add a state for repairs that await a part or the tenant and cannot be completed. Make the script refuse a negative count, a missing day or more completions than workable repairs, with a message that names the row. Write a half-page recommendation with a one-site pilot, an adoption measure, an outcome, a stop rule and a paragraph titled “What this cannot show”. Record yourself giving it in two minutes. Score the recording on three rows of the self-scoring guide, using your own numbers: arithmetic aloud, compare two changes, and close without a promise.
   **Check.** Each bad input stops the script with a clear message. A friend who reads only your half page can repeat the result, its limit and the date of the next decision. Your recording scores at least 5 of 6.

Keep the script and the recording. The half page is a small version of the customer memo you defend with row counts in the first portfolio project, [CAP-01](../CAP-01/README.md). The recording is practice for the [mock interview](../../PLAN.md#mock-interview).

### Keep learning

- [4 tips to ace your Capital One case interview](https://www.capitalonecareers.com/4-tips-to-ace-your-capital-one-case-interview-101-students). Read it for what a recommendation contains. Suits a Basic reader.
- [Sample interview questions for the decomposition round](https://github.com/pingananth/fde-decomp-interview-guide/blob/main/questions/decomposition-round.md) in a community guide. Six prompts with focus areas, collected from candidates and hiring managers. It is not official guidance from any employer. Use one a day once you score 10 here. Suits a Basic or Intermediate reader.
- [The Kanban Guide](https://kanbanguides.org/english/), May 2025 edition. Free. Read the section on flow metrics. Suits an Intermediate reader.
- [View and understand the cumulative flow diagram](https://support.atlassian.com/jira-software-cloud/docs/view-and-understand-the-cumulative-flow-diagram/) in the Jira Cloud documentation. One page on reading a real tool’s picture of a queue. Suits an Intermediate reader.
- [Little’s law](https://en.wikipedia.org/wiki/Little%27s_law) on Wikipedia. Read it after [SYS-01](../SYS-01/README.md). Suits an Advanced reader.

## Sources

- [U.S. Digital Services Playbook, Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) asks how response times vary and what fraction of work reaches completion.
- [Community decomposition rubric](https://github.com/pingananth/fde-decomp-interview-guide/blob/main/README.md#framework) emphasizes clarifying before solving and comparing options. Its first signal marks a solution proposed in the first two minutes as weak. It states that it is not official guidance from any employer.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md#a-four-week-plan) list a decomposition round with no code among the rounds candidates report, say to watch the questions you ask before you have an answer, and suggest timed practice with ambiguous customer requests. This drill is original.
- [Capital One, 4 tips to ace your Capital One case interview](https://www.capitalonecareers.com/4-tips-to-ace-your-capital-one-case-interview-101-students) gives the tips summarized under A real case. Opened 25 December 2026. The page shows no publication date.
- [OpenAI, Interview guide](https://openai.com/interview-guide/) says interviews show how candidates approach problems, make decisions and communicate reasoning, and that tool expectations vary by interview. Opened 25 December 2026.
- [The Kanban Guide](https://kanbanguides.org/english/), May 2025, defines work in progress, throughput, work item age and cycle time.
- [Atlassian, View and understand the cumulative flow diagram](https://support.atlassian.com/jira-software-cloud/docs/view-and-understand-the-cumulative-flow-diagram/) says a band that widens vertically over time generally marks a bottleneck. Opened 25 December 2026.
- [Wikipedia, Little’s law](https://en.wikipedia.org/wiki/Little%27s_law) states the relation between average items in a system, arrival rate and average time in the system.

---

[Interview practice](../../topics/IVW.md) · [Practical coding and SQL →](../IVW-02/README.md)
