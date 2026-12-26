# FLD-08 · Status reports, risks and decisions

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 8 of 8

**40 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [FLD-03](../FLD-03/README.md), [DSC-05](../DSC-05/README.md)

**Goal.** Turn a noisy week into a one-page report that asks a named person for one decision by a date.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a field exercise in sorting and writing. You will turn a page of mixed notes into a report that a busy person can act on in two minutes. You need paper or a text editor. The Python example is optional.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Ask one named person for one action by a stated time, as in [FLD-03](../FLD-03/README.md#worked-example).
- Name something you need from another person before a step can happen, with a date, as in [DSC-05](../DSC-05/README.md#worked-example).
- Add and subtract whole numbers below zero, such as 15 − 18 = −3. [Adding and Subtracting Positive and Negative Numbers](https://www.mathsisfun.com/positive-negative-integers.html) is a short primer.
- Optional, for the code. Run one command in a terminal, as in [ENG-01](../ENG-01/README.md), and read a short Python function. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains the pieces. The three exercises need no code.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Status report.** A regular one-page message that says whether a finish date still holds and what decision is needed to keep it. New in this lesson.
- **Project log.** A list of risks, issues, assumptions and decisions, each with an owner and a date. New in this lesson.
- **Risk.** Something that might happen and would cause harm if it did. New in this lesson.
- **Issue.** A problem that is happening now. New in this lesson.
- **Slack.** The working days left until a date minus the working days of work still to do. New in this lesson.
- **Superseded.** Replaced by a later decision, and kept on record. New in this lesson.
- **Assumption.** A number or condition you are using without having measured it. Taught in [DSC-04](../DSC-04/README.md).
- **Sponsor.** The person who asked for the work and pays for it. Taught in [DSC-02](../DSC-02/README.md).

**Ready check**

Answer all three in your head before you open them.

<details>
<summary>1. You post in a shared channel, "Could someone look at the network port when they have a moment?" What is missing?</summary>

A named person, a deadline and what you will do if nobody answers. Nobody has accepted the request, so nobody owns it. If that was not clear, revisit [FLD-03](../FLD-03/README.md#worked-example).

</details>

<details>
<summary>2. An agreement says that the customer provides test data by Tuesday. Is that a promise by your team or something your team depends on?</summary>

Something you depend on, so it needs a name and a date. [DSC-05](../DSC-05/README.md#worked-example) teaches this.

</details>

<details>
<summary>3. A test takes three working days and must finish by the end of day 12. What is the last day on which it can start?</summary>

Day 10. The test fills days 10, 11 and 12. Whatever it waits for must arrive by the end of day 9, because 12 − 3 = 9.

</details>

**Pick your path.** New to project reporting: read in order. Have written weekly reports before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A weekly report helps the right person act while there is still time. Agree on what each color means before you use it. Two people can read the same color in different ways.

A friend driving you to the airport says, “We make the flight if we leave at the next exit.” That tells you what to do and when. “Traffic is worrying” does not. Your report should sound like the first sentence.

These are the meanings used in this lesson. All three describe the date. None of them describes how hard the team is working.

| Color | What it means | What the reader should do |
| --- | --- | --- |
| **Green** | The date holds and you need nothing | Read on, or stop here |
| **Amber** | The date holds only if a named person does something by a named day | Act, or ask that person to act |
| **Red** | The date will be missed under the current plan | Choose a new date or a smaller plan |

Amber is the useful one. It is the only color that says there is still time. An amber report without a name and a day is a worry, and nobody can act on a worry.

Behind the report sits a short **project log**. It holds four kinds of entry.

| Kind | Meaning | A test you can apply | What it needs |
| --- | --- | --- | --- |
| **Risk** | It might happen | You can put "if" in front of it | Someone to watch it, and a plan if it happens |
| **Issue** | It is happening now | You can go and look at it today | Someone to fix it, by a day |
| **Assumption** | You treat it as true without having checked | Ask "who told us?" and hear silence | Someone to check it, by a day |
| **Decision** | A choice someone made, with the reason | A named person chose it | The date, the reason and what it replaced |

The log keeps everything. The report takes from it only what the reader must know this week.

**Why a customer cares.** Your sponsor has other projects and other meetings. They can move people, money and dates, but only if they hear in time. A report that says "good progress" gives them nothing to do. A report that hides bad news takes away the days when they could have helped.

> [!TIP]
> Always write the word beside the color. Some readers cannot tell red from green, and many reports are printed in black and white.

## Scenario

A science museum is replacing paper tickets with scanners at two gates. The work must finish by the end of working day 20. Today is day 10. Ines sponsors the project, Tomas runs the network and Bea leads the front desk.

You are the engineer on site, and the first report is due today. Ines has two minutes to read it. She needs to know whether the scanners will open on time, and what she can do about it.

Your notes from the week look like this.

1. All 12 scanners arrived.
2. The network port for the gates is still closed. The request has no date.
3. A curator loves the new screens.
4. Only one volunteer will know gate 2’s fallback. Her training is on day 17.
5. Someone said, “School groups will just use paper lists.”
6. Ines agreed on day 9 to open the main gate first and add gate 2 a week later.
7. The team fixed 14 defects.

Some terms first. A **network port** is a numbered opening through which a device may talk to a server. While it is closed, the scanners cannot check a ticket. Tomas’s team opens it. A **fallback** is the earlier way of working that staff return to when something fails, and [FLD-04](../FLD-04/README.md) teaches it. Here it is a printed ticket list.

Before the first report, you and Ines agreed on the colors.

> **You** "When I write amber, I mean we still make the date, and someone must do one thing by a certain day. Is that how you read it?"
>
> **Ines** "I read amber as 'things are a bit messy'."
>
> **You** "Then we would have confused each other. If things are messy and the date is safe, I will write green."
>
> **Ines** "And if you write red?"
>
> **You** "The date is gone unless we change the plan. I will always bring you the choices."

Success is that Ines can finish the report, know the one thing she must do and do it the same day.

### How it works

Six steps turn a week of notes into a report.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Find the item that controls the date and count back from the finish | The latest day it can happen |
| 2 | Choose the color from the agreed meanings | One word you can defend |
| 3 | Sort every note into risk, issue, assumption, decision or activity | A short log |
| 4 | Give each entry an owner and a day | Someone to ask |
| 5 | Write four lines: the color, the decision needed, what changed, what you are watching | The report |
| 6 | Check it with the people you named, then send it | No surprises for anyone |

**Step 1 comes first because the date decides everything else.** Ask, "If this slipped by a day, would the finish slip by a day?" The item that gets a yes is the one to report.

**Step 2 has only two questions.**

```mermaid
flowchart TD
    A[Count back from the finish date] --> B{Can the current plan still meet it}
    B -->|No| C[Red with choices]
    B -->|Yes| D{Must someone act for that to hold}
    D -->|Yes| E[Amber with a name and a day]
    D -->|No| F[Green]
```

After counting back, ask whether the current plan can still meet the date. If no, the report is red and brings choices. If yes, ask whether someone must act for that to hold. If yes, the report is amber and gives a name and a day. If no, it is green.

**Step 3 separates activity from status.** Activity is what the team did. It seldom tells the reader whether the date is safe, so keep it out of the report.

## Worked example

You will take the seven notes through the six steps.

### Step 1. Find the item that controls the date

Testing takes six working days once the port opens. The work must finish by the end of day 20. Count back: 20 − 6 = 14. If the port opens by the end of day 14, testing fills days 15 to 20.

| Port opens by the end of | Testing fills | Result |
| --- | --- | --- |
| Day 13 | Days 14 to 19 | One day to spare |
| Day 14 | Days 15 to 20 | Just in time |
| Day 15 | Days 16 to 21 | One day late |

Nothing else on the list moves the finish date by a day for each day it slips. The port controls the date, and **day 14** is the number to remember.

### Step 2. Choose the color

It is day 10 and Tomas has promised no date. Can the current plan still meet day 20? Yes, there are four days left in which the port could open. Must someone act for that to hold? Yes, Tomas. The finish still holds if he acts in time, so the project is **amber**.

You ask Tomas before you write his name.

> **You** "Can the gate port open by the end of day 14?"
>
> **Tomas** "Possibly. It is behind two jobs for the finance system. I do not choose the order."
>
> **You** "Who does?"
>
> **Tomas** "If Ines says the gates come first, I can move it."

That short talk changes the report. Tomas does the work, and Ines holds the decision. The request must go to her.

### Step 3. Sort the notes

| Note | Kind | Why |
| --- | --- | --- |
| 1. Scanners arrived | Activity | It is done, and it does not move the date |
| 2. The port is closed | Issue | It is happening now |
| 3. A curator loves the screens | Activity | Pleasant, and nobody needs to act |
| 4. One volunteer knows the fallback | Risk | *If* she misses training, gate 2 has nobody |
| 5. School groups will use paper lists | Assumption | Nobody has asked the bookings team |
| 6. Main gate first | Decision | Ines chose it on day 9 |
| 7. 14 defects fixed | Activity | It counts work, not days left |

Item 5 is an assumption until someone asks the bookings team. Items 1, 3 and 7 are activity and can stay out.

### Step 4. Give every entry an owner and a day

| Kind | Entry | Owner | Due |
| --- | --- | --- | --- |
| Issue | The gate network port is closed, so testing cannot start | Tomas | Day 14 |
| Risk | If the volunteer misses training, nobody at gate 2 knows the fallback | Bea | Day 17 |
| Assumption | School groups will use paper lists | Ines | Day 12 |
| Decision | Open the main gate first, since it carries most visitors | Ines | Made on day 9 |

An owner is one person. "The network team" cannot answer a phone call. If you do not know the owner, finding one is your next task.

A decision deserves a few more words than the table allows, because someone will ask about it in two months. Here is the full entry.

> **Decision 1, day 9.** Open the main gate first and add gate 2 a week later.
> **Decided by.** Ines.
> **Reason.** The main gate carries most visitors, and only one volunteer will know gate 2’s fallback.
> **Also considered.** Opening both gates together. Rejected because a fault would stop every entrance at once.
> **What follows.** Visitors at gate 2 use paper tickets for one more week.
> **Replaces.** Nothing.

If Ines changes her mind, write decision 2 and mark this one **superseded** by it. Keep both. The old entry explains why the signs at gate 2 were printed.

### Step 5. Write the report

> **Amber.** Scanners open on time only if Tomas opens the gate network port by the end of day 14.
>
> **Decision needed.** Ines, please decide by noon on day 11 whether this port goes ahead of Tomas’s other work, and get his date.
>
> **Changed this week.** You decided to open the main gate first.
>
> **Watching.** Bea will train gate 2’s volunteer on day 17. You will confirm how school groups arrive by day 12.

The report takes under a minute to read. Compare it with the version most people write first.

| Before | What goes wrong | After |
| --- | --- | --- |
| "Good progress this week! All 12 scanners arrived and 14 defects were fixed." | The reader feels fine and stops reading | "Amber. Scanners open on time only if Tomas opens the port by the end of day 14." |
| "We are waiting on the network team." | It blames a group and asks for nothing | "Ines, please decide by noon on day 11 whether this port goes ahead of Tomas’s other work." |
| "School groups are not affected." | An assumption is written as a fact | "You will confirm how school groups arrive by day 12." |

### Step 6. Check it, then send it

Nobody should meet their own name in a report for the first time.

```mermaid
sequenceDiagram
    participant Y as You
    participant T as Tomas
    participant I as Ines
    Y->>T: Here is the line that names you
    T-->>Y: Correct and I need her decision
    Y->>I: Amber report with one request
    I->>T: Which job goes first
    I-->>Y: Decision before noon on day 11
    Y->>Y: Record it in the log
```

You show Tomas the line that names him, and he confirms it. You send Ines the amber report with one request. She settles with Tomas which job goes first, then tells you her decision before noon on day 11. You record it in the log. If noon passes in silence, call her.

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

A true assumption is closed, and so is a risk that can no longer happen. A false assumption becomes an issue, and so does a risk that happens. An owner fixes an issue, or someone must choose. Decisions stay on record. A problem you meet for the first time, like the closed port, goes straight into the log as an issue.

Suppose you report green because the scanners arrived. On day 15 the port is still closed and the project jumps to red. Ines has lost the days when she could have helped.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. `status` counts back from the finish date and returns a color with a reason. `check` refuses a log entry that has no owner or no date. Two pieces may be new. `promised or today` means the promised day, or today when there is no promise. The star in `print(*...)` prints the items of a list one after another. From the repository root, run `python3 tools/example.py FLD-08`.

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

The second and third lines use the same project on the same day. A missing promise is amber, because day 14 can still be met. A promise of day 16 is red, because the plan now misses the date by two days.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Opening with activity | The reader thinks all is well and stops before the request. | Put the color and the condition in the first sentence. |
| Writing amber with no name or day | Everyone worries and nobody acts. | Finish the sentence "The date holds only if ..." |
| Asking the person who does the work when someone else sets the order | They agree with you, and nothing moves. | Ask "Who decides?" and send the request there. |
| Writing an assumption as a fact | It turns out false in the last week. | Log it with an owner and a day to check it. |
| Editing an old decision in place | Nobody can explain why earlier work was done that way. | Add a new entry and mark the old one superseded. |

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

### 1. Basic · Sort four notes

Label each note as a risk, an assumption, an issue or a decision. “The printer at gate 2 is broken.” “We expect the old tickets to scan.” “If it rains on opening day, queues will form indoors.” “Bea chose printed maps over a phone app.”

<details>
<summary>Check your answer</summary>

They are an issue, an assumption, a risk and a decision, in that order. “We expect” suggests that nobody has checked.

If you called the second one a risk, try the test from the table. Ask "who told us?" Somebody can scan one old ticket today and settle it.

</details>

### 2. Intermediate · Rewrite the report on day 13

Tomas now promises the port for the end of day 16. The team says the school group screen accounts for two of the six testing days. Leaving it out of the first release is possible.

1. Work out the status with the screen, then without it.
2. Find the log entry that affects that choice.
3. Rewrite the report in 120 words or fewer, with one request to one person. Ask a peer to say who must do what by when. If you are working alone, cover everything except the first two sentences and check that they still answer that question.

<details>
<summary>Check your work</summary>

With six days of testing the project is red and finishes on day 22, two days late. With four days the latest port date moves to day 16, so it would be amber and depend on Tomas keeping his promise. The school group assumption now matters, and its check was due on day 12.

“Red. The port opens at the end of day 16 and testing needs six days, so we finish two days late. Ines, please decide by noon on day 14. Either open two days later, or leave the school group screen out and open on time. The second choice is safe only if your bookings team confirms that groups bring paper lists.” Reporting amber before she chooses would be wrong.

The current plan still includes the screen, and the current plan misses the date. Once Ines leaves the screen out, the plan has changed and the next report is amber.

</details>

### 3. Advanced · Audit a project you inherit

Allow 45 to 60 minutes. Paper or a spreadsheet is enough. The solution also has a Python version.

You take over a fictional project at Selwick Gardens, a public garden that is moving its bookings online. It is the end of day 20. The new booking desk must be ready by the end of day 40. Greta is the sponsor. The local color rule is the one in the [field case](#field-case).

| End of day | Reported | Work left, days |
| ---: | --- | ---: |
| 5 | Green | 26 |
| 10 | Green | 24 |
| 15 | Green | 22 |
| 20 | Green | 20 |

The team completes five days of planned work in every five-day week. New requests arrive every week, and nobody has refused one. One planned feature, a screen for donors, needs four days and has not been started.

| ID | Kind | Topic | Owner | Due or made | State |
| --- | --- | --- | --- | ---: | --- |
| R1 | Risk | Kiosks may arrive late | Oskar | 12 | Open |
| I1 | Issue | Tablet login fails | | 18 | Open |
| A1 | Assumption | Old records can be exported | Theo | 10 | Open |
| A2 | Assumption | Volunteers can work Saturdays | Oskar | 15 | Closed |
| D1 | Decision | Keep the phone line | Greta | 4 | Live |
| D2 | Decision | Close the phone line | Greta | 16 | Live |
| R2 | Risk | Heating strike | Theo | 25 | Open |

Hand in five things.

1. Slack and the color under the local rule for each report.
2. The number of days of new work that arrive each week, and the finish day if nothing changes.
3. Every fault you can find in the log.
4. A report to Greta of at most 120 words, with a color, two choices and one request.
5. Two or three sentences that tell Greta plainly what the earlier reports missed.

<details>
<summary>Compare with a worked solution</summary>

**1. Slack falls by three days every week.**

| End of day | Work left | Time left | Slack | Local rule | Reported |
| ---: | ---: | ---: | ---: | --- | --- |
| 5 | 26 | 35 | 9 | Green | Green |
| 10 | 24 | 30 | 6 | Green | Green |
| 15 | 22 | 25 | 3 | Green | Green |
| 20 | 20 | 20 | 0 | Amber | Green |

```mermaid
xychart-beta
    title "Slack at the end of each week"
    x-axis "Working day" [5, 10, 15, 20]
    y-axis "Days of slack" 0 --> 10
    line [9, 6, 3, 0]
```

The chart shows slack of 9, 6, 3 and 0 days, a straight line down to zero.

**2. Three days of new work a week, and day 70.** The team finishes 5 days of work each week, yet the work left falls by only 2. So 5 − 2 = 3 days of new work arrive. The work left falls by 2 days in 5, or 0.4 a day. 20 ÷ 0.4 = 50 more working days, so the finish is day 20 + 50 = **day 70**. That is 30 days late.

**3. Five faults.** I1 has no owner. I1 is 2 days overdue. R1 is 8 days overdue. A1 is 10 days overdue, so the export is still unchecked. D1 and D2 contradict each other and both are live, so D1 must be marked superseded by D2. A2 and R2 are in order.

**4. One possible report.**

> "**Red.** For every five days of work we finish, three days of new requests arrive. If that continues, the booking desk is ready around day 70, thirty days late. **Decision needed.** Greta, please choose by noon on day 21. **One.** Stop new requests now and leave out the donor screen. That leaves 16 days of work and 20 days to do it. **Two.** Keep everything and move the opening. I will bring you a date. I recommend the first. **Watching.** Tablet login still fails, and I will name an owner by the end of day 21. Theo will try one export of the old records on day 21."

The local rule says amber at zero slack. The trend says the date is lost under the current plan, because the current plan accepts every request. Report the worse color and show the reason. If Greta picks the first choice, slack becomes 20 − 16 = 4 days and the next report is green.

**5. One possible correction.** "Our reports said green every week. By our own rule the last one should have been amber. The earlier ones followed the rule and still missed the point, because slack was falling by three days a week. From now on each report shows this week’s slack beside last week’s."

**How to check yourself.** If your finish is day 40, you ignored the new requests. If you found four faults, look at the two decisions about the phone line. If your correction names a person to blame, take the name out. Greta needs to know what will be different.

You can check your answers against this Python version, which was run as shown. `color` applies the local rule. `audit` walks through the log once and collects a sentence for each fault. `live` remembers which decision is in force on each topic. `weeks[-1]` is the last item of the list, `{day:2}` prints a number two characters wide, and `:.0f` prints a number with no decimals.

```python
DEADLINE, TODAY = 40, 20        # working days

weeks = [(5, "green", 26), (10, "green", 24), (15, "green", 22), (20, "green", 20)]

log = [  # id, kind, topic, owner, due or made, state
    ("R1", "risk", "kiosk delivery", "Oskar", 12, "open"),
    ("I1", "issue", "tablet login", "", 18, "open"),
    ("A1", "assumption", "old records export", "Theo", 10, "open"),
    ("A2", "assumption", "Saturday volunteers", "Oskar", 15, "closed"),
    ("D1", "decision", "phone line", "Greta", 4, "live"),
    ("D2", "decision", "phone line", "Greta", 16, "live"),
    ("R2", "risk", "heating strike", "Theo", 25, "open"),
]


def color(slack):
    return "red" if slack < 0 else "amber" if slack < 3 else "green"


def audit(entries, today):
    problems, live = [], {}
    for key, kind, topic, owner, due, state in entries:
        if not owner:
            problems.append(f"{key} has no owner")
        if kind == "decision" and state == "live":
            if topic in live:
                problems.append(f"{live[topic]} and {key} are both live on {topic}")
            live[topic] = key
        elif state == "open" and due < today:
            problems.append(f"{key} is {today - due} days overdue")
    return problems


for day, reported, left in weeks:
    slack = DEADLINE - day - left
    print(f"day {day:2}  reported {reported}  slack {slack}  rule says {color(slack)}")

(first_day, _, first), (last_day, _, last) = weeks[0], weeks[-1]
pace = (first - last) / (last_day - first_day)      # net days of work removed per working day
print(f"net pace {pace}, finish at this pace: day {TODAY + last / pace:.0f}")
print(f"slack with no new work and no donor screen: {DEADLINE - TODAY - (last - 4)}")
print("\n".join(audit(log, TODAY)))
assert len(audit(log, TODAY)) == 5
```

```text
day  5  reported green  slack 9  rule says green
day 10  reported green  slack 6  rule says green
day 15  reported green  slack 3  rule says green
day 20  reported green  slack 0  rule says amber
net pace 0.4, finish at this pace: day 70
slack with no new work and no donor screen: 4
R1 is 8 days overdue
I1 has no owner
I1 is 2 days overdue
A1 is 10 days overdue
D1 and D2 are both live on phone line
```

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

To practice, answer aloud with a timer running, then score yourself.

- **The agreed meaning.** You say what amber means before you defend it.
- **The date at risk.** You give the day by which something must happen.
- **One request.** You ask for a single action, and you name who takes it.
- **The director.** You offer to explain the color together, so the sponsor is not alone with it.

Repeat until you can score four without notes. Keep the color.

## Handoff

A good handoff gives an outcome, a limitation, a next action and an owner. Write yours for the museum, then compare. Find all four in this one.

> “The museum report is amber on day 10. Ines decides the port’s priority by noon on day 11. Bea owns gate 2 training. The delivery lead recalculates the status every Monday.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

A real engagement has several sponsors, a longer log and tools that hold both the colors and the entries.

| | In this lesson | On a real project |
| --- | --- | --- |
| Color | You choose it from two questions | Each organization has its own definitions, sometimes with five colors |
| Log | A table on a page | A shared board that customer staff can edit |
| Decisions | A few lines in the log | A numbered file for each important technical decision |
| Trend | Last week’s slack beside this week’s | A chart of work left, drawn from the ticket system |

**Ask how your customer defines the colors.** The UK government rates its largest projects green, amber or red. An older official guide for the people who review them defines five steps from green to red. It says the rating is a judgment and cannot be added up from separate scores. It also tells reviewers to rate the project as they found it, before any of their advice has been followed, and to choose red when only unplanned heroic effort could save it. You did the same on day 13.

**Red is information.** The UK’s annual report for 2025-26 covers 189 major projects at the end of March 2026. It rated 29 green, 109 amber and 34 red, and 17 were exempt. The report says that a red rating does not mean a project will fail. If your customer has never seen a red report, ask why.

**The log has a common name.** GitLab’s professional services team calls it RAID, for risks, actions, issues and decisions. Other teams use the A for assumptions, as this lesson does. GitLab keeps it on a board that customers can update, and reports status to the customer every week. GitHub Projects has a simpler tool. You post a status such as "On track" or "At risk", with dates and a message, and the project keeps the history.

**Important technical decisions get their own files.** Michael Nygard proposed short architecture decision records in 2011, kept beside the code. A record holds the context, the decision, its status and the consequences. Amazon Web Services gives the same advice to its customers: leave an accepted record as it is, and let a new one supersede it. MADR is a free template for these files.

The simple version in this lesson breaks in three places.

- **More than one thing can control the date.** When the port opens, something else becomes the slowest item. Repeat step 1 every week.
- **Slack is only as good as the estimate of work left.** The third exercise shows a project that followed its own rule and was still lost. Report the trend too.
- **Colors are negotiated.** Someone will ask you to soften one. Agree on the meanings in the first week, in writing, when nobody has anything to lose.

> [!WARNING]
> A report travels further than you expect. Leave out personal details, such as why a volunteer may miss training. Write "gate 2 has one trained person", and tell the owner the rest in person.

### A real case

The BBC, the UK’s public broadcaster, ran a technology program called the Digital Media Initiative. It was meant to let staff make and store programs as digital files on their desktops. In May 2013 the BBC cancelled it, after concluding that most of the £125.9 million spent had been wasted. The UK’s National Audit Office published a [memorandum on what happened](https://www.nao.org.uk/wp-content/uploads/2015/01/BBC-Digital-Media-Initiative.pdf), and one of its tables is about status colors. Every quarter a central project office gave the program a rating. The rating for spring 2011 rose from amber to amber-red in July, and the executive board and the BBC Trust, which oversaw the BBC, did not see it until September. The minutes record no discussion of the new rating, although the Trust’s finance committee did ask about missed milestones. In February 2012 the project office raised the rating to red and reported it to one internal finance committee. The executive board heard in June, and the Trust heard in July. The auditors also found that the reports sent to the Trust’s committee defined red and never defined amber-red. They concluded that the reporting arrangements were not fit for purpose. In December 2013 the BBC announced a new approach meant to speed up reports and find problems earlier.

Take three things from it. The color was right months before the people with the power to act saw it, so ask how long your report takes to reach the person who decides. A color without an agreed meaning invites the reader to supply a kinder one. And a rating that changes should arrive with a question, because a color alone can pass through a meeting without anyone speaking.

### Project task

Run the reporting for a small project of your own. Allow 60 to 90 minutes. You need a text editor and Python. A spreadsheet works for the first two steps.

A fictional company, Ostrel Bakeries, is giving tablets to its shop managers for ordering flour. The shops must be ready by the end of working day 15. Training takes four working days and cannot start until the tablets arrive. Today is day 6, and the supplier has promised no date. Invent every other detail.

1. **Build the basic version.** Write ten notes from a noisy week: two issues, two risks, two assumptions, one decision and three pieces of activity. Sort them into a log with an owner and a day for each. Then write a four-line report.
   **Check.** Your report is amber and gives day 11 as the latest arrival, because 15 − 4 = 11. It asks one person for one decision. A friend who reads it once can tell you who must do what by when.
2. **Extend it.** Write a function that returns the color and the reason from today, the days of training and a promised or actual arrival. Then write the next two reports. On day 7 the supplier promises the end of day 13. On day 8 the sponsor agrees to drop one training module, which saves a day, and the supplier improves its promise to the end of day 12.
   **Check.** A promise of day 13 gives red, two days late, and that report offers two choices. With three days of training the latest arrival moves to day 12, so the second report is amber. Tablets that arrive on day 9 give green with either length of training.
3. **Harden it.** Save the log as `log.csv`, with a heading row. In Python, `csv.DictReader` reads each line as a dictionary, as in the [ENG-02 example](../ENG-02/README.md#worked-example), and `raise SystemExit("message")` stops a script with a message. Every value read from the file is text, so turn a day into a number with `int(...)` before you compare it. Make a script refuse an entry with no owner or no day, list what is overdue and flag two live decisions on the same topic. Record a decision that reverses an earlier one and mark the old one superseded. Print slack for this week and last week at the top of the report.
   **Check.** An entry with an empty owner stops the script with a clear message. Two live decisions on one topic are flagged, and the flag disappears when you mark the old one superseded. No entry has been deleted.

Keep the log, the three reports and the script. A weekly report in this form suits any of the portfolio projects, starting with [CAP-01](../CAP-01/README.md).

### Keep learning

- [Measuring and reporting progress](https://www.gov.uk/service-manual/agile-delivery/measuring-reporting-progress) in the GOV.UK Service Manual. One page on reporting that helps people decide and adds no extra work for the team. Suits a Basic reader.
- [Sharing project updates](https://docs.github.com/en/issues/planning-and-tracking-with-projects/sharing-project-updates) in the GitHub documentation. Try it on a free project board and post the museum report as a status update. Suits a Basic reader.
- [Documenting architecture decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) by Michael Nygard. The short post that started the practice, written in the format it recommends. Suits an Intermediate reader.
- [Professional Services Delivery Methodology](https://handbook.gitlab.com/handbook/customer-experience/professional-services-engineering/professional-services-delivery-methodology/) in the GitLab handbook. Read the sections on status reporting and the RAID board to see how a team that works with customers does both. Suits an Intermediate reader.
- [Memorandum on the BBC’s Digital Media Initiative](https://www.nao.org.uk/briefings/memorandum-on-the-bbcs-digital-media-initiative/) from the National Audit Office. Read part two of the full document, and note each date on which somebody learned something. Suits an Advanced reader.

## Sources

- [GitLab infrastructure project handbook](https://handbook.gitlab.com/handbook/engineering/infrastructure-platforms/project-management/) tells teams to name the decisions they need and who must make them, in the status update itself.
- [NASA technical risk management](https://www.nasa.gov/reference/6-4-technical-risk-management/) describes a risk as a scenario, its likelihood and its consequences.
- [Documenting architecture decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) by Michael Nygard keeps reversed decisions on record and marks them as superseded. The color rules here are local examples.
- [National Audit Office, Digital Media Initiative](https://www.nao.org.uk/wp-content/uploads/2015/01/BBC-Digital-Media-Initiative.pdf) reports the cost, the quarterly ratings in figure 7 and the dates on which each body received them.
- [Infrastructure and Projects Authority, Delivery confidence guide for review teams](https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/638436/delivery_confidence_guide_for_review_teams.pdf) defines the five ratings and says how to choose one.
- [NISTA Major Projects Annual Report 2025-26](https://www.gov.uk/government/publications/nista-major-projects-annual-report-2025-26/nista-major-projects-annual-report-2025-26) gives the number of projects at each rating and the meaning of red.
- [GitLab, Professional Services Delivery Methodology](https://handbook.gitlab.com/handbook/customer-experience/professional-services-engineering/professional-services-delivery-methodology/) describes weekly status reports and the RAID board.
- [GitHub, Sharing project updates](https://docs.github.com/en/issues/planning-and-tracking-with-projects/sharing-project-updates) documents project status updates and their history.
- [AWS, ADR process](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html) says that accepted records are immutable and are superseded by new ones.
- [MADR](https://adr.github.io/madr/) gives the template.

All outside pages were opened on 25 December 2026.

---

[← Engagement economics and statements of work](../FLD-07/README.md) · [Customer delivery](../../topics/FLD.md) · [Choose another topic →](../../README.md#learn-by-topic)
