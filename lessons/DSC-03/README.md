# DSC-03 · Workflow observation and decomposition

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 3 of 5

**40 minutes** · Basic · Paper or optional Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Separate waiting time from hands-on work and pick the first delay to investigate.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need a pen, paper and the arithmetic of a clock. This lesson returns to the support team from [DSC-01](../DSC-01/README.md) and watches two tickets more closely. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Put clock times in order and subtract them to find the longest gap, as in step 2 of the [DSC-01 worked example](../DSC-01/README.md#worked-example).
- Tell a fact about one case from a guess about all cases. [DSC-01](../DSC-01/README.md#worked-example) calls the guess a hypothesis.
- Add a short column of whole numbers and check the total.
- Optional. Run one command in a terminal if you want to try the Python check. [ENG-01](../ENG-01/README.md) teaches that. You can skip the code and lose nothing.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Workflow.** The route a request takes through people and systems, from the moment it arrives to the moment it is finished. New in this lesson.
- **Interval.** A stretch of time with one clear start and one clear end. New in this lesson.
- **Wait time.** The minutes when an item sits and nobody is acting on it. New in this lesson.
- **Work time.** The minutes when a person or a system is actively doing something to the item. Some teams call it hands-on time. New in this lesson.
- **Handoff.** The moment when responsibility for an item moves from one person or system to another. New in this lesson.
- **Exception.** A case that leaves the usual route, for example because a supervisor must approve it. New in this lesson.
- **Trace (one case).** The record of one case, with the time of each step. New in this lesson.
- **Hypothesis.** A possible explanation that you have not checked yet. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. A ticket arrives at 09:00. An operator opens it at 09:12 and assigns it at 09:14. How long did it sit unseen, and how long was it in the operator’s hands?</summary>

It sat unseen for 12 minutes and was in the operator’s hands for 2. Subtract each earlier time from the next one. If that took more than a moment, redo step 2 of the [DSC-01 worked example](../DSC-01/README.md#worked-example).

</details>

<details>
<summary>2. You traced one ticket that waited 12 minutes. Is “the team needs another operator” a fact or a hypothesis?</summary>

A hypothesis. The fact is that this one ticket waited 12 minutes. The staffing claim is a possible explanation that nobody has checked. If you were unsure, reread the end of step 2 in the [DSC-01 worked example](../DSC-01/README.md#worked-example).

</details>

**Pick your path.** New to studying how work gets done: read in order. Have timed a process before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Imagine a parcel spends 45 minutes on a shelf, then takes 60 seconds to scan. A scanner that works twice as fast saves 30 seconds. Picking up the parcel ten minutes earlier saves ten minutes.

Use the same idea when you study software. Write down **when** each step starts and ends. Mark who is actively working and when the item is waiting. A long wait gives you a question to ask the team. It may be there for a good reason, so ask before you propose removing it.

Two words carry the whole lesson. **Wait time** is the time when the item sits and nobody is acting on it. **Work time** is the time when someone is actively doing something to it. Every minute of an item’s journey is one or the other, so the two always add up to the total.

| | Shelf | Scan | Total |
| --- | ---: | ---: | ---: |
| Today | 45 minutes of waiting | 1 minute of work | 46 minutes |
| With a scanner twice as fast | 45 | 0.5 | 45.5 |
| With a pickup ten minutes earlier | 35 | 1 | 36 |

The faster scanner halves the work and improves the total by about 1%. The earlier pickup leaves the work untouched and improves the total by about 22%. People who do the work notice the scanning, because that is the part they do. The shelf time happens while nobody is looking, so it rarely gets mentioned. That is why you watch the work as well as asking about it.

To split a journey this way, cut it into **intervals**. Ask the same three questions of each one.

| Question | Why you ask it |
| --- | --- |
| What starts it and what ends it? | An interval needs one clear start and one clear end, or you cannot time it. |
| Who has the item? | A wait belongs to someone. That person can tell you why it happens. |
| Is anyone acting on it? | This decides whether you label the interval wait or work. |

A **handoff** occurs when responsibility moves from one person or system to another. Record both sides. If a clerk sends a form at minute 4, the supervisor opens it at 12 and signs at 13, the nine-minute approval step contains eight minutes of waiting and one minute of review. A faster signature can save at most one minute. Ask what alerted the supervisor and when they were available before recommending another notification.

**Why a customer cares.** Customers usually ask you to speed up the part they can see. If that part is a small share of the total, they pay for a tool and the delay stays. A timeline with waits and work marked on it shows where a change could help, and it takes an hour to make.

> [!NOTE]
> A wait can be doing a job. A supervisor’s approval is a safety check, and the time before it is the cost of that check. Your first aim is to shorten the wait. Removing the review is a different decision, and it belongs to whoever owns that rule.

## Scenario

> “My operators spend all day reading tickets. Find me something that reads them faster.”

You are back with the support team from [DSC-01](../DSC-01/README.md). The support lead wants a faster way to read tickets. Before you look for one, you ask to sit beside an operator for an hour and watch two tickets: an ordinary request and one that needs a supervisor.

A **workflow** is the route a request takes through people and systems. Here the route starts when a store’s ticket lands in the shared inbox. An operator opens it, reads it and assigns it to a team. A few tickets are **exceptions**. For example, a store asks for a replacement till. That costs money, so a supervisor must approve it before the operator can assign it.

To **decompose** a workflow is to cut it into intervals with one clear start and end each. Three people can help you.

| Person | What they can tell you |
| --- | --- |
| Operator | What they do with a ticket, in order, and what they wait for |
| Supervisor | How an approval request reaches them and when they look |
| Support lead | Which result matters and what may not change |

The constraint is that you may watch and take notes this week. You may not change how tickets are handled. Success is one sentence that names the first delay to investigate, with the minutes behind it and a label that says whether it is a fact or a hypothesis.

### How it works

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Choose an ordinary case and an exception | Two cases to watch |
| 2 | Write down each event and its time | A trace for each case |
| 3 | Cut each trace into intervals | A start, an end and a holder for each interval |
| 4 | Label each interval wait or work, then add up | Two totals that sum to the whole journey |
| 5 | Find the longest wait and write a question about it | The first delay to investigate |

**Step 1 picks two kinds of case on purpose.** The ordinary case shows the usual route. The exception shows the detours, and long waits often hide there.

**Step 2 records events.** An event is a moment when something starts or stops: the ticket arrives, the operator opens it, the approval comes back. Write the time beside each one. Times in minutes since arrival are easiest to add.

**Step 3 cuts between events.** Each interval runs from one event to the next. Give it a holder, the person or place that has the ticket during that time.

**Step 4 labels and adds.** If the holder is acting on the ticket, the interval is work. If the ticket is sitting, the interval is a wait. Add the waits, add the work, and check that the two totals sum to the finish time. If they do not, you have missed an interval or counted one twice.

**Step 5 turns the largest wait into a question.** “Why does approval take eleven minutes?” is a question the supervisor can answer. “Remove approval” is a proposal you have no evidence for yet.

```mermaid
flowchart TD
    A[Arrival] --> B[Inbox wait]
    B --> C[Read]
    C -->|Ordinary| D[Assign]
    C -->|Exception| E[Wait for approval]
    E --> D
```

Every ticket arrives, waits in the inbox and is read. After reading, the route splits. An ordinary request goes straight to assignment, so its approval interval has length zero. An exception waits for approval first and is assigned afterwards.

## Worked example

Here are two fictional traces from your hour beside the operator. Times are minutes since arrival. The operator stops working on the exception while waiting for a supervisor.

| Case | Open | Finish reading | Approval arrives | Finish assignment |
| --- | ---: | ---: | ---: | ---: |
| Ordinary | 3 | 5 | 5 | 6 |
| Exception | 4 | 6 | 17 | 18 |

Read the first row as a story. The ordinary ticket arrived at minute 0. The operator opened it at minute 3 and finished reading at minute 5. It needed no approval, so the approval column repeats the 5. Assignment finished at minute 6.

Before you read on, make one prediction. The exception takes three times as long as the ordinary case. Does it contain three times as much hands-on work?

### Step 1. Cut the ordinary case into intervals

Draw a line from 0 to 6. Mark each event on it. Then fill in one row for each gap.

| Interval | From | To | Minutes | Holder | Wait or work |
| --- | ---: | ---: | ---: | --- | --- |
| Inbox wait | 0 | 3 | 3 | Shared inbox | Wait |
| Read | 3 | 5 | 2 | Operator | Work |
| Approval | 5 | 5 | 0 | Nobody, none needed | Wait |
| Assign | 5 | 6 | 1 | Operator | Work |

Waiting is 3 + 0 = 3 minutes. Work is 2 + 1 = 3 minutes. Check: 3 + 3 = 6, the finish time.

### Step 2. Cut the exception into intervals

```mermaid
sequenceDiagram
    participant S as Store
    participant I as Shared inbox
    participant O as Operator
    participant V as Supervisor
    S->>I: Minute 0 ticket arrives
    Note over I: Waits 4 minutes
    O->>I: Minute 4 opens the ticket
    Note over O: Reads for 2 minutes
    O->>V: Minute 6 asks for approval
    Note over V: Request waits 11 minutes
    V-->>O: Minute 17 approval arrives
    Note over O: Assigns in 1 minute
    O-->>S: Minute 18 ticket has an owner
```

The diagram shows four parties: the store, the shared inbox, the operator and the supervisor. The ticket arrives at minute 0 and waits 4 minutes in the inbox. The operator opens it at minute 4 and reads for 2 minutes. At minute 6 the operator asks the supervisor for approval, and the request waits 11 minutes. The approval arrives at minute 17. The operator assigns the ticket in 1 minute, so it has an owner at minute 18. Two handoffs appear: operator to supervisor at minute 6, and supervisor back to operator at minute 17.

| Interval | From | To | Minutes | Holder | Wait or work |
| --- | ---: | ---: | ---: | --- | --- |
| Inbox wait | 0 | 4 | 4 | Shared inbox | Wait |
| Read | 4 | 6 | 2 | Operator | Work |
| Approval wait | 6 | 17 | 11 | Supervisor’s queue | Wait |
| Assign | 17 | 18 | 1 | Operator | Work |

Waiting is 4 + 11 = 15 minutes. Work is 2 + 1 = 3 minutes. Check: 15 + 3 = 18.

### Step 3. Compare the two cases

| | Ordinary | Exception |
| --- | ---: | ---: |
| Total minutes | 6 | 18 |
| Work minutes | 3 | 3 |
| Wait minutes | 3 | 15 |
| Share of the journey that is work | 50% | 17% |

Your prediction can now be checked. Both cases have two minutes of reading and one of assignment. The extra twelve minutes in the exception are all waiting.

```mermaid
xychart-beta
    title "Exception ticket by interval"
    x-axis ["Inbox wait", "Read", "Approval wait", "Assign"]
    y-axis "Minutes" 0 --> 12
    bar [4, 2, 11, 1]
```

The chart has one bar for each interval of the exception. The inbox wait is 4 minutes, reading is 2, the approval wait is 11 and assignment is 1. The approval wait is the tallest bar by a wide margin. Reading, which the support lead asked you to speed up, is the second shortest.

### Step 4. Test the request against the timeline

The support lead asked for faster reading. Suppose a tool halves reading time, from 2 minutes to 1.

| Case | Total today | Total with reading halved | Minutes saved |
| --- | ---: | ---: | ---: |
| Ordinary | 6 | 5 | 1 |
| Exception | 18 | 17 | 1 |

The tool saves one minute in each case. For the exception that is one minute in eighteen. The approval wait alone is eleven times larger.

### Step 5. Check the clocks before you trust them

Suppose a third trace says the ticket was opened at 4, reading finished at 6, approval arrived at **2** and assignment finished at 18. An approval cannot arrive before the operator has read the ticket and asked for it. Something is wrong with the record. One clock may be in a different time zone, or “approval arrived” may mean something different in that system. Do not subtract and do not replace the impossible number with zero. Set the trace aside and find out what happened.

The optional code does the same two jobs. It returns waiting minutes and working minutes as a pair, and its guard rejects clocks that run backward.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. From the repository root, run `python3 tools/example.py DSC-03`.

If you would like to read the code, these are its pieces.

| Code | What it means |
| --- | --- |
| `def split(opened, read, approved, done):` | Name a block of steps so it can be run again. You hand in four times |
| `"""Return ..."""` and `# ...` | Notes for people. They change nothing |
| `if not 0 <= opened <= read <= ...:` | Run the indented line when the times are out of order |
| `return done - work, work` | Hand back two values: the waiting minutes and the working minutes |
| `assert a == b` | Stop with an error unless the two are equal |
| `print(...)` | Show the result on the screen |

<!-- run-example -->
```python
def split(opened, read, approved, done):
    """Return (waiting minutes, working minutes). Times are minutes since arrival."""
    if not 0 <= opened <= read <= approved <= done:
        return "check timestamps"  # a clock ran backward, so do no arithmetic
    work = (read - opened) + (done - approved)  # reading plus assignment
    return done - work, work                    # everything else is waiting


assert split(3, 5, 5, 6) == (3, 3)                    # the ordinary case
assert split(4, 6, 2, 18) == "check timestamps"       # approval logged before reading ended
print("wait, work:", split(4, 6, 17, 18))
```

```text
wait, work: (15, 3)
```

</details>

The printed line is the exception: 15 minutes of waiting and 3 of work. The first check is the ordinary case, with 3 of each. The second check is the impossible trace from step 5.

### Step 6. Say what the evidence allows

| Kind of statement | What you can say |
| --- | --- |
| Fact | In the exception we traced, 11 of the 18 minutes were spent waiting for approval. |
| Fact | Both traced cases contained 3 minutes of hands-on work. |
| What it points to | Approval waits are worth timing across more exceptions. Faster reading aims at the smaller part. |
| What it cannot show | Two traces do not tell you how common exceptions are, whether 11 minutes is typical, or why the supervisor took that long. |

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Speeding up the work you can see | Reading gets twice as fast and the exception still takes 17 of its 18 minutes. | Cut the journey into intervals first. Aim at the longest one. |
| Timing only the ordinary case | Six minutes looks acceptable, and the 11-minute approval wait never appears. | Trace at least one exception. |
| Treating every wait as waste | The review is removed along with the wait, and nobody checks the costly requests. | Ask why the wait exists and what ends it. Shorten the wait and keep the check. |
| Subtracting impossible times | A negative interval is replaced with zero and reported as a saving. | Check time zones, clocks and what each event means before any arithmetic. |
| Turning two traces into a rule | “Approval takes eleven minutes” appears in a report as if it were always true. | Label it a hypothesis and ask for more observations. |

## Field case

### Two people work while one customer waits

You shadow a failed pickup at a parcel counter. A floor worker looks for a parcel while a supervisor checks its release code. Each person reports several minutes of work. The customer says the whole visit lasted just twelve minutes.

Draw these intervals from the observation sheet. Minute zero is arrival. An activity ending at minute 9 leaves minute 9 free for the next one.

| Activity | Start | End | Person |
| --- | ---: | ---: | --- |
| Wait for counter | 0 | 2 | Customer |
| Find parcel | 2 | 9 | Floor worker |
| Check code | 3 | 8 | Supervisor |
| Release parcel | 9 | 12 | Floor worker |

Release needs both checks. The later finish, minute 9, controls when it can begin. Staff spend 7 + 5 + 3 = 15 minutes of labor during twelve minutes of customer time. Adding both work intervals to the initial wait would count five overlapping minutes twice.

A faster code lookup cuts the supervisor’s work to two minutes. Release still starts at minute 9. That change frees the supervisor to help another customer, but this customer still leaves at minute 12.

**Try a staffing change.** The supervisor can now start only at minute 7. Keep the original five-minute check. Test the faster lookup again.

<details>
<summary>Redraw the finish times</summary>

The original check ends at 12 and release ends at 15. The faster check ends at 9, alongside the parcel search, so release ends at 12. The same improvement now saves the customer three minutes.

</details>

## Practice

### 1. Basic · Draw a second timeline

A ticket arrives at 0, opens at 2, finishes reading at 5, receives approval at 9 and gets an owner at 11. Draw a line for each interval and label it wait or work. Check the total.

<details>
<summary>Check your answer</summary>

Waiting takes 2 + 4 = 6 minutes. Work takes 3 + 2 = 5 minutes. The sum is 11. The longest individual interval is approval wait, from minute 5 through minute 9.

</details>

### 2. Intermediate · Test a faster approval path

A backup reviewer says they can cut the exception’s approval wait to three minutes. Keep the other intervals fixed.

1. Start with the exception in the table. Keep the time reading ends.
2. Add the new approval wait and the original assignment time.
3. Draw the new timeline. Does it reach an owner within ten minutes? State one assumption you need to verify.

<details>
<summary>Check your timeline</summary>

Approval arrives at minute nine. Assignment takes one more minute. Total time is ten, including seven waiting. It meets the inclusive target. If your answer is eighteen, move the downstream assignment with the approval. Verify whether a backup really has capacity before forecasting this saving.

</details>

### 3. Advanced · Decompose a messy event log

The ticket system can export an event log. This one was taken at **11:00** and covers five tickets. It is fictional. Real logs look like this: some tickets loop back, some are unfinished and some have a time that cannot be right.

| Ticket | Time | Event |
| --- | --- | --- |
| T1 | 09:00 | arrived |
| T1 | 09:05 | opened |
| T1 | 09:08 | assigned |
| T2 | 09:02 | arrived |
| T2 | 09:10 | opened |
| T2 | 09:13 | approval_requested |
| T2 | 09:31 | approval_given |
| T2 | 09:33 | assigned |
| T3 | 09:20 | arrived |
| T3 | 09:24 | opened |
| T3 | 09:26 | approval_requested |
| T3 | 09:15 | approval_given |
| T3 | 09:41 | assigned |
| T4 | 09:30 | arrived |
| T4 | 09:33 | opened |
| T4 | 09:35 | approval_requested |
| T4 | 09:47 | returned |
| T4 | 09:50 | rework_started |
| T4 | 09:52 | approval_requested |
| T4 | 10:02 | approval_given |
| T4 | 10:03 | assigned |
| T5 | 10:50 | arrived |

An interval runs from one event to the next event for the same ticket. The event that starts an interval tells you its kind.

| Event that starts the interval | Kind of interval | Wait or work |
| --- | --- | --- |
| arrived | Inbox wait | Wait |
| opened | Handling, which is reading and any note the operator writes | Work |
| approval_requested | Approval wait | Wait |
| returned, meaning the supervisor sent it back with a question | Waiting for the operator | Wait |
| rework_started | Rework | Work |
| approval_given | Assigning | Work |

Work on paper, in a spreadsheet or in Python. Hand in five things.

1. For each ticket you can judge: wait minutes, work minutes and the total.
2. The tickets you left out, and why.
3. Across the tickets you kept: total wait, total work and the share of time spent waiting.
4. Minutes for each kind of interval, largest first.
5. One sentence to the support lead, who still wants faster reading, and one thing this log cannot show.

<details>
<summary>Compare with a worked solution</summary>

**1 and 2. Three tickets can be judged.**

| Ticket | Intervals in order | Wait | Work | Total |
| --- | --- | ---: | ---: | ---: |
| T1 | Inbox wait 5, handling 3 | 5 | 3 | 8 |
| T2 | Inbox wait 8, handling 3, approval wait 18, assigning 2 | 26 | 5 | 31 |
| T4 | Inbox wait 3, handling 2, approval wait 12, waiting for the operator 3, rework 2, approval wait 10, assigning 1 | 28 | 5 | 33 |

T3 is left out. Its approval is logged at 09:15, before the request at 09:26 and before the ticket even arrived at 09:20. Report it as “1 ticket with times that need checking”. T5 is left out of the totals because it is unfinished. It arrived at 10:50 and nobody had opened it by 11:00. Report it on its own line as “1 ticket still waiting after 10 minutes”.

**3. Waiting is 82% of the time.** Wait is 5 + 26 + 28 = 59 minutes. Work is 3 + 5 + 5 = 13 minutes. The total is 72 minutes, and 59 ÷ 72 is 82%.

**4. Approval wait is the largest kind.**

| Kind of interval | Minutes | Share of the 72 |
| --- | ---: | ---: |
| Approval wait | 18 + 12 + 10 = 40 | 56% |
| Inbox wait | 5 + 8 + 3 = 16 | 22% |
| Handling | 3 + 3 + 2 = 8 | 11% |
| Assigning | 2 + 1 = 3 | 4% |
| Waiting for the operator | 3 | 4% |
| Rework | 2 | 3% |

The three waits sum to 40 + 16 + 3 = 59. The three kinds of work sum to 8 + 3 + 2 = 13.

**5. One possible sentence.** “Handling is 8 of the 72 minutes we could measure, so halving it saves 4, while waiting for approval is 40 of the 72 and is where I would look first.” What the log cannot show: it has one time for “approval given”, so you cannot split the supervisor’s queue from the supervisor’s own review. It also cannot say why T4 was sent back, how common exceptions are in a normal week, or what the operator was doing between opening a ticket and the next event.

**How to check yourself.** A correct answer has three judged tickets, 59 minutes of waiting, 13 of work, 72 in total and 82%. If your total wait is 69, you added T5’s ten minutes before it had finished. If you judged four tickets, you kept T3 and subtracted across a clock that ran backward. If approval wait is 30, you missed that T4 asked for approval twice. If wait plus work does not equal the total for a ticket, you skipped an interval.

A reviewer would look for three things. Every left-out ticket has a reason and its own line in the report. Wait plus work equals the total for each ticket. The sentence to the support lead uses minutes from the log and makes no claim about why the supervisor is slow.

This optional Python version prints the same numbers. It was run as shown.

Reading it is optional. The guide teaches Python from the start in [ENG-02](../ENG-02/README.md). These pieces go beyond that lesson’s worked example.

| Code | What it means |
| --- | --- |
| `clock.split(":")` and `int(hours) * 60` | Cut `09:05` at the colon, then turn the text into numbers and count minutes since midnight |
| `tickets.setdefault(row["ticket"], []).append(...)` | Find the ticket’s list, creating an empty one the first time, then add the event to it |
| `for name, events in tickets.items():` | Go through the tickets, taking each name with its list of events |
| `[t for t, _ in events]` | The time from each pair of time and event. The underscore marks a value the program does not use |
| `times != sorted(times)` | True when the times are not in order |
| `continue` | Skip the rest of the steps for this ticket and go to the next one |
| `events[-1][1]` | The last pair in the list, and the second value inside it |
| `zip(events, events[1:])` | Pair each event with the one that follows it. `events[1:]` is the list without its first item |
| `ticket[label] += end - start` | Add to the value already stored |
| `by_kind.get(kind, 0)` | The minutes stored so far, or 0 when there are none yet |
| `sorted(..., key=lambda item: -item[1])` | `lambda` writes a small function in place. This one sorts by the minutes, and the minus sign puts the largest first |
| `f"... {mins / whole:.0%}"` | Text with a value filled in where the braces are. `:.0%` shows a whole percentage |

```python
import csv, io

LOG = """ticket,time,event
T1,09:00,arrived
T1,09:05,opened
T1,09:08,assigned
T2,09:02,arrived
T2,09:10,opened
T2,09:13,approval_requested
T2,09:31,approval_given
T2,09:33,assigned
T3,09:20,arrived
T3,09:24,opened
T3,09:26,approval_requested
T3,09:15,approval_given
T3,09:41,assigned
T4,09:30,arrived
T4,09:33,opened
T4,09:35,approval_requested
T4,09:47,returned
T4,09:50,rework_started
T4,09:52,approval_requested
T4,10:02,approval_given
T4,10:03,assigned
T5,10:50,arrived
"""

# The event that starts an interval tells you what kind of interval it is.
STARTS = {
    "arrived": ("inbox wait", "wait"),
    "opened": ("handling", "work"),
    "approval_requested": ("approval wait", "wait"),
    "returned": ("waiting for operator", "wait"),
    "rework_started": ("rework", "work"),
    "approval_given": ("assigning", "work"),
}


def minutes(clock):
    hours, mins = clock.split(":")
    return int(hours) * 60 + int(mins)


tickets = {}
for row in csv.DictReader(io.StringIO(LOG)):
    tickets.setdefault(row["ticket"], []).append((minutes(row["time"]), row["event"]))

by_kind, totals = {}, {"wait": 0, "work": 0}
for name, events in tickets.items():
    times = [t for t, _ in events]
    if times != sorted(times):
        print(f"{name}: check timestamps, left out")
        continue
    if events[-1][1] != "assigned":
        print(f"{name}: unfinished, reported separately")
        continue
    ticket = {"wait": 0, "work": 0}
    for (start, event), (end, _) in zip(events, events[1:]):
        kind, label = STARTS[event]
        ticket[label] += end - start
        by_kind[kind] = by_kind.get(kind, 0) + end - start
    assert ticket["wait"] + ticket["work"] == times[-1] - times[0]
    print(f"{name}: wait {ticket['wait']}, work {ticket['work']}, total {times[-1] - times[0]}")
    for label in totals:
        totals[label] += ticket[label]

whole = totals["wait"] + totals["work"]
print(f"all valid tickets: wait {totals['wait']}, work {totals['work']}, total {whole}")
print(f"waiting share: {totals['wait'] / whole:.0%}")
for kind, mins in sorted(by_kind.items(), key=lambda item: -item[1]):
    print(f"{kind}: {mins} minutes ({mins / whole:.0%})")
```

```text
T1: wait 5, work 3, total 8
T2: wait 26, work 5, total 31
T3: check timestamps, left out
T4: wait 28, work 5, total 33
T5: unfinished, reported separately
all valid tickets: wait 59, work 13, total 72
waiting share: 82%
approval wait: 40 minutes (56%)
inbox wait: 16 minutes (22%)
handling: 8 minutes (11%)
assigning: 3 minutes (4%)
waiting for operator: 3 minutes (4%)
rework: 2 minutes (3%)
```

</details>

## Quiz

1. A ticket sits untouched for 12 minutes and needs three minutes of typing. Typing gets twice as fast. How much total time is saved?
   - A. One and a half minutes
   - B. Seven and a half minutes
   - C. Six minutes

2. Approval is logged at minute 7, before the request at minute 9. What should you do first?
   - A. Replace the negative interval with zero
   - B. Count a two-minute improvement
   - C. Check time zones, clocks and event definitions

3. The ordinary case takes six minutes and the exception takes eighteen. What can you conclude from those two cases?
   - A. Approval delay is worth measuring across more exceptions
   - B. The typical approval wait across all tickets is eleven minutes
   - C. Adding a reviewer will save eleven minutes per exception

<details>
<summary>Answers and explanations</summary>

1. **A** — Only the three active minutes change. Half of three is 1.5.
2. **C** — Impossible ordering can signal a logging issue. Repair the measurement before estimating savings.
3. **A** — The traces point to a hypothesis. They do not show how common it is.

</details>

## Interview

**Give a two-minute answer, then score it · 4 minutes.** “You watched two tickets. Where should we experiment first?”

Give yourself one point for each observable behavior.

- You separate waits from work and give the minutes of each.
- You quantify the longest delay, the 11-minute approval wait in an 18-minute journey.
- You keep the supervisor’s review intact and aim at the wait before it.
- You ask for more observations before saying how common the delay is.

Repeat until you can score four without reading.

## Handoff

After the hour of observation, send the support lead a short note. A good handoff gives the customer an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “In the two tickets we watched, hands-on work was three minutes each, and the exception spent eleven of its eighteen minutes waiting for approval. Two tickets cannot tell us how often that happens. Please ask the shift lead to log approval times across busy and quiet shifts for one week. Keep the review rule unchanged until the team tests coverage.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | Work was three minutes in both cases. The exception waited eleven minutes for approval. |
| Limitation | Two tickets cannot show how often the wait happens. |
| Next action | Log approval times across busy and quiet shifts for one week. |
| Owner | The shift lead logs the times. The review rule stays as it is. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

A real project makes the same cut into waits and work on far more cases, and most of the times come from systems.

| | In this lesson | On a real project |
| --- | --- | --- |
| Cases | Two traces | A dozen cases watched in person and thousands read from logs |
| Times | You wrote them down | Event logs from several systems, each with its own clock and its own meaning for each event |
| Route | One route with one detour | Many variants, including loops where work is sent back |
| People | One operator and one supervisor | Several shifts and teams, with different habits |

**Watch first.** The 18F Methods call this contextual inquiry: observe people at work, with their permission, then ask questions. Their guide tells you to get permission from both the supervisor and the participant, to act like a student learning the job, and to explain at the end what you learned so the participant can correct you. 18F’s guides were archived in January 2025. The method has not dated.

**Then draw the map.** Software teams call the result a value stream map. The guide from DORA, a research program run by Google Cloud, has three steps: map the steps, capture the wait times and handoffs between them, and decide how you will measure the flow. It adds that you generally need only low precision. If one step takes minutes and another takes days, you do not need a stopwatch.

**Use logs for scale.** When a system records an event for every step, you can rebuild thousands of traces. This is called process mining. PM4Py is an open-source Python library for it, maintained by Process Intelligence Solutions. It is published under the AGPL-3.0 licence, which places conditions on software that includes it. The customer’s legal team decides whether those conditions are acceptable, so ask before you build it into anything.

**Agree on words for time.** The Kanban Guide defines cycle time as the elapsed time between when a work item started and when it finished, and work item age as the elapsed time since an unfinished item started. Ticket T5 in the Advanced exercise has an age and no cycle time yet. Ask what starts and stops the customer’s clock.

A ticket in a real flow can move backward as well as forward.

```mermaid
stateDiagram-v2
    [*] --> InInbox
    InInbox --> BeingHandled: Operator opens it
    BeingHandled --> Owned: Ordinary ticket is assigned
    BeingHandled --> AwaitingApproval: Exception needs a supervisor
    AwaitingApproval --> Returned: Supervisor asks a question
    Returned --> BeingReworked: Operator picks it up again
    BeingReworked --> AwaitingApproval: Operator asks again
    AwaitingApproval --> BeingAssigned: Supervisor approves
    BeingAssigned --> Owned: Operator assigns it
    Owned --> [*]
```

A ticket starts in the inbox. When an operator opens it, it is being handled. An ordinary ticket goes straight to Owned. An exception goes to AwaitingApproval, where the supervisor either approves it, which leads to BeingAssigned and then Owned, or sends it back. A returned ticket is reworked and goes back to AwaitingApproval. InInbox, AwaitingApproval and Returned are waits. The other three are work. The loop is why ticket T4 waited for approval twice.

The simple version in this lesson breaks in five places.

- **Work happens in parallel.** The field case had two people busy at once. Elapsed time follows the later finish, and labor adds up separately. [ENG-04](../ENG-04/README.md) teaches how to reason about tasks that overlap and depend on each other.
- **A wait is often a queue.** The supervisor may be slow on your ticket because ten others arrived first. Speeding up one step can move the queue to the next one. [SYS-06](../SYS-06/README.md) covers what happens when work arrives faster than it leaves.
- **A log records events and misses attention.** “Opened” says a screen was displayed. It does not say the operator was reading. Watch a few cases to learn what the events mean.
- **Clocks disagree.** Two systems can stamp the same moment a minute or an hour apart. [OPS-05](../OPS-05/README.md) shows how to follow one item across systems with a shared ID.
- **People change what they do when watched.** Say plainly that you are studying the route a ticket takes. Watch more than one shift.

> [!WARNING]
> Never publish timings that rank named people. You were given permission to study a workflow. Report intervals by step and by shift, and let the team lead decide what to do with anything finer.

### A real case

Emergency departments in England work to a national four-hour target for a patient’s visit. In 2014 a research team followed 108 patients through four hospitals in South West England, from arrival to departure. Researchers stayed with each patient and recorded, minute by minute, whether care was happening or the patient was waiting. They observed 25,432 minutes of patient time, containing 4,098 separate episodes of care or waiting, and published the results in [BMC Health Services Research in 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5482933/). The median journey was 223 minutes, just inside the target. Activity made up between 39% and 52% of the time at each site, 45% on average, so more than half of the observed time was waiting. Total journey times were similar at all four hospitals, and the waiting sat in different places. At one hospital, 60% of the waiting with a known reason was for tests and results. At two sites, more than half of the average journey came after the decision to admit or discharge, largely waiting for a bed or to leave. For a large part of the waiting, between 42% and 76% depending on the hospital, the patients did not know why they were waiting. The authors also note that waiting is not always waste in a hospital, because some of it is needed to assess a patient properly.

Take two things from it. Sites with similar totals needed different fixes, and only the cut into waits and activity showed that. And the team got its numbers by sitting beside people with a clock, the method you used on two tickets.

### Project task

Allow 60 to 90 minutes. You need a text editor, and a spreadsheet or Python.

The owner of a fictional shop, Copperwheel Cycle Repair, tells you, “Repairs take days. My mechanics are too slow. I want a faster way to diagnose bikes.” You may invent every detail.

1. **Build the basic version.** Write two traces with at least six timed events each. One is an ordinary repair, such as a puncture. The other is an exception where a part must be ordered and the customer must approve the cost. Cut each into intervals with a start, an end, a holder and a label of wait or work. Add up both labels.
   **Check.** For each trace, wait plus work equals the total. Every interval has one start, one end and one holder. A friend can redraw both timelines from your tables alone.
2. **Extend it.** Create `events.csv` with eight repairs, at least three of them exceptions, in the three-column format from the Advanced exercise. Total the minutes for each kind of interval with a spreadsheet or a short script. Write one sentence that names the first delay to investigate, one hypothesis about its cause and one observation that would check the hypothesis.
   **Check.** The totals by kind add up to the overall total. The delay you name is the largest wait. Your recommendation is labeled as a hypothesis.
3. **Harden it.** Add trouble to the file: one repair where the mechanic works on the bike while the customer’s approval is still pending, one event with a time that runs backward, and one repair that is unfinished. The overlap needs its own pair of events, such as `work_started` and `work_ended`, because two things are now happening at once. Make your count set aside the repair with the impossible time and print a message, report the unfinished repair on its own line and avoid counting the overlapping minutes twice in the customer’s elapsed time. Finish with a paragraph titled “What this cannot show”.
   **Check.** Deleting every row of the set-aside repair from the file does not change your totals. The elapsed time for the overlapping repair equals its last end minus its first start. Labor minutes are reported separately from elapsed minutes. Running the count a second time gives the same answer.

Keep the file and the script. The third portfolio project, [CAP-03](../CAP-03/README.md), asks for an outage timeline built from recorded events, and [IVW-01](../IVW-01/README.md) asks you to decompose a backlog aloud in fifteen minutes.

### Keep learning

- [Contextual inquiry](https://guides.18f.org/methods/discover/contextual-inquiry/) from the 18F Methods. One page on how to watch someone work and what to ask. The site was archived in January 2025 and is no longer updated. Suits a Basic reader.
- [Contextual Inquiry](https://www.nngroup.com/articles/contextual-inquiry/) from Nielsen Norman Group. A longer explanation built on the idea of an apprentice learning from a master. Read it before your first day of shadowing. Suits a Basic or Intermediate reader.
- [Value stream mapping for software delivery](https://dora.dev/guides/value-stream-management/) from DORA. Read “How to engage in value stream mapping” for a three-step method and the advice about low precision. Suits an Intermediate reader.
- [The Kanban Guide](https://kanbanguides.org/the-kanban-guide/2025.5/), May 2025 edition. Read the section on flow metrics for precise definitions of cycle time, work item age and throughput. Suits an Intermediate reader.
- [Not all waits are equal](https://pmc.ncbi.nlm.nih.gov/articles/PMC5482933/), the study in A real case. Read the methods and the figures that split each journey into activity and waiting. Suits an Intermediate reader.
- [PM4Py](https://github.com/process-intelligence-solutions/pm4py), an open-source process mining library for Python. Try it when you have an event log with thousands of rows, and read its licence first. Suits an Advanced reader.

## Sources

- [Digital Services Playbook, Play 2](https://github.com/usds/playbook/blob/gh-pages/_plays/02.md#checklist) covers offline steps and measurements across a service.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) connects observed performance to user feedback when deciding what to improve.
- [Swancutt and others, Not all waits are equal: an exploratory investigation of emergency care patient pathways](https://pmc.ncbi.nlm.nih.gov/articles/PMC5482933/), BMC Health Services Research 17:436, 2017, reports the 108 patients, the 25,432 observed minutes, the 223-minute median and the shares of activity and waiting.
- [18F Methods, Contextual inquiry](https://guides.18f.org/methods/discover/contextual-inquiry/) describes observing with permission and checking what you learned with the participant. Archived 20 January 2025.
- [DORA, Value stream mapping for software delivery](https://dora.dev/guides/value-stream-management/) gives the mapping steps and the advice on low precision. Page last updated 13 November 2024.
- [The Kanban Guide](https://kanbanguides.org/the-kanban-guide/2025.5/), May 2025, defines cycle time and work item age.
- [PM4Py on GitHub](https://github.com/process-intelligence-solutions/pm4py) states the maintainer and the AGPL-3.0 licence. Opened 25 December 2026.

---

[← Stakeholders and decision rights](../DSC-02/README.md) · [Discovery and scope](../../topics/DSC.md) · [Value, feasibility and uncertainty →](../DSC-04/README.md)
