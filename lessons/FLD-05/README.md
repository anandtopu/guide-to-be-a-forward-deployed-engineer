# FLD-05 · Product feedback and reusable patterns

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 5 of 8

**40 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [FLD-02](../FLD-02/README.md)

**Goal.** Separate a shared product feature from customer settings and justify the engineering effort.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a field exercise in listening and writing, with a little arithmetic. You will turn three customers’ requests into one sentence each, decide what belongs in the shared product and write a proposal that a product team can estimate. You need paper or a text editor. The Python example is optional.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Read a pilot result that reports who used a feature and what changed, as in [FLD-02](../FLD-02/README.md#worked-example).
- Add up a cost that has a one-time part and a monthly part. [Introduction to Algebra](https://www.mathsisfun.com/algebra/introduction.html) is a short primer if “find the month when two totals are equal” feels unfamiliar.
- Optional, for the code. Run one command in a terminal, as in [ENG-01](../ENG-01/README.md), and read a short Python function. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains the pieces. You can skip the code and still do the Basic and Intermediate exercises.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Feature request.** What a customer asks the product to do, in their own words. It usually describes a solution, and the need behind it takes a question or two to find. New in this lesson.
- **Rule sentence.** One sentence that states a feature as a trigger, a condition and an action. New in this lesson.
- **Setting.** A value that one customer can change without changing what the feature does, such as a number of minutes. Engineers also call it configuration. New in this lesson.
- **Elapsed time.** Minutes counted on the clock without stopping, through nights and weekends. New in this lesson.
- **Staffed time.** Minutes counted only while a site is open and people are working. Many products call it business hours. New in this lesson.
- **Engineer-day.** One engineer working for one day. Teams use it to estimate and compare effort. New in this lesson.
- **Adoption (of a feature).** The fraction of the offered group who did a real, useful action with the feature in a stated period. Taught in [FLD-02](../FLD-02/README.md).
- **Redact.** To remove names and details that identify a customer before you share a document. Taught in [ENV-04](../ENV-04/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. Ten dispatchers were offered a new reminder. Four of them acted on it during the week. What is the adoption, and why would a product team ask for it?</summary>

40%. Four of the ten people offered the feature used it for real work. A feature that most people ignore will not repay the days spent building it. If the idea is new, work through [FLD-02](../FLD-02/README.md#worked-example).

</details>

<details>
<summary>2. A change costs 10 engineer-days to build and 1 engineer-day a month to look after. What has it cost after six months?</summary>

16 engineer-days. The build is 10, and six months of upkeep add 6. If you multiplied 10 by 6, read the algebra primer linked above.

</details>

**Pick your path.** New to product feedback: read in order. Have written a feature proposal before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A reusable feature should keep its meaning across customers. Settings can vary when everyone agrees on the underlying action.

A reminder after ten or twenty minutes can share one timer. A reminder after ten **business** minutes needs a work calendar. The difference changes how you count time. Ask about weekends before agreeing to a common implementation.

Think of a heating thermostat. Every home sets its own temperature, and one home wants 18 degrees while another wants 21. The device does the same thing in both: when the room is colder than the chosen number, it turns the heating on. The number is a **setting**. Now a third home asks the thermostat to open a window when the room is too warm. That is a different action. It needs a motor, it can let rain in, and somebody has to decide who is allowed to switch it on. It is a separate feature, even though the request arrived in the same conversation.

Translate a feature request into one sentence with three parts. “When a repair reaches its deadline, if it still has no owner, show the dispatcher a reminder.” The deadline is the trigger. Missing ownership is the condition. Displaying the reminder is the action. Ask a second customer to edit the sentence. Changing a number often fits a setting. Replacing the action with “assign a technician” changes who can affect someone else’s work and what a mistaken decision could cost.

This lesson calls that sentence a **rule sentence**. Its three parts answer three questions.

| Part | Question it answers | Example |
| --- | --- | --- |
| Trigger | What starts it? | A repair reaches its deadline |
| Condition | What must also be true? | It still has no owner |
| Action | What does the product do? | Show the dispatcher a reminder |

When two customers’ sentences differ, the part that differs tells you what kind of work you are looking at.

| What differs between two customers | What it usually is | What it costs you |
| --- | --- | --- |
| Only a number, such as 15 or 30 minutes | A setting on one shared rule | Almost nothing. One rule, one stored value per customer |
| The way something is counted, such as elapsed or staffed minutes | A change to the rule itself | A design, new tests and someone to own the calendar |
| The action, such as showing a reminder or reassigning work | A separate feature | Its own permissions, its own record of who did what, its own review |

**Why a customer cares.** A customer who gets a shared feature also gets every later fix to it without asking. A one-off version is a copy that someone must remember to keep working, and your product team pays for it every month. You hear three customers describe the same problem in three ways, so you are the person who can notice that it is one problem.

## Scenario

One depot wants to flag unassigned repairs after 15 minutes. A second wants a 30-minute reminder. A third wants automatic reassignment. Which requests belong in one product change?

Separate the repeated **behavior** from customer **configuration**. Flagging overdue work is shared. Each depot controls its own time limit. Changing ownership is a separate action with different permissions.

Your company sells dispatch software to bus companies. A **depot** is the garage where buses are parked and repaired. When a driver reports a fault, a repair appears in a queue on the dispatcher’s screen. The **dispatcher** gives each repair to a technician, who then owns it. An **unassigned repair** is one that nobody owns yet. Each depot is a separate customer **account** in the product. Other lessons, starting with [SEC-03](../SEC-03/README.md), call it a tenant.

You have spent a month on site at three depots. Each one has asked you for something, in its own words.

| Depot | Who asked | What they said |
| --- | --- | --- |
| 1 | Halima, dispatcher | “Repairs sit there and I do not notice. Flag anything that has had no technician for fifteen minutes.” |
| 2 | Jonas, shift supervisor | “Give me a nudge at half an hour if nobody has taken a job.” |
| 3 | Odette, depot manager | “After fifteen minutes just give the job to whoever is free. I should not have to do it by hand.” |

Wren, the product manager, has room for one change this quarter. She has asked you one question: “Is this one feature or three?” Success is a proposal that Wren’s engineers can estimate without phoning you, and an honest answer to each depot about what they will get.

One short conversation with Odette changes how you see her request.

> **You** “When a repair has waited fifteen minutes, what do you do today?”
>
> **Odette** “I look at who is free and give it to them.”
>
> **You** “Who else at the depot is allowed to change who owns a repair?”
>
> **Odette** “Me and the shift supervisor. Nobody else. A technician once took a brake job he was not certified for.”
>
> **You** “So if the software chose, it would need to know who is certified?”
>
> **Odette** “Yes. It would have to.”

Odette’s request sounded like one more time limit. It is a decision that only two people may make today, with a safety rule behind it.

### How it works

Turning field requests into a product proposal takes seven steps.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Write down each request in the customer’s words, with how often the problem happens | A dated note per customer |
| 2 | Rewrite each request as a rule sentence | Three sentences with the same three parts |
| 3 | Compare the sentences part by part | A table that shows exactly what differs |
| 4 | Ask each customer about the edges | Agreed answers for the awkward cases |
| 5 | Sort every difference into setting, rule change or separate action | A boundary for the shared feature |
| 6 | Cost the shared path and the separate path | Two totals in engineer-days |
| 7 | Write the proposal with customer names removed | One page the product team can act on |

**Step 4 is the one people skip.** A rule that sounds simple has edges, such as the exact deadline, a repair taken one minute early, or a night when nobody works. If two customers answer these differently, they want different rules, however similar their first sentences were.

**Step 5 follows a fixed order of questions.** Ask about the action first, then about the way of counting.

```mermaid
flowchart TD
    A[Two requests as rule sentences] --> B{Same action}
    B -->|No| C[Separate feature with its own permission]
    B -->|Yes| D{Same way of counting}
    D -->|No| E[Rule change that needs a design]
    D -->|Yes| F[One shared rule with a setting]
```

The diagram compares two rule sentences. Different actions mean a separate feature with its own permission. The same action with a different way of counting means a rule change that needs a design. When both match, you have one shared rule with a setting.

**Step 6 compares two running totals.** Building one shared feature usually costs more at the start, because it must handle every customer’s setting and be tested for each. Building a separate version for each customer is cheaper at the start, and each copy then needs its own upkeep every month. Write each path as a one-time cost plus a monthly cost.

Suppose three customers want the same alert. A shared version costs 10 engineer-days to build and 1 a month to maintain. Three separate versions cost 2 days each to build, which is 6, and 1 day each a month to maintain, which is 3.

| Months after release | Shared, engineer-days | Separate, engineer-days |
| ---: | ---: | ---: |
| 0 | 10 | 6 |
| 1 | 11 | 9 |
| 2 | 12 | 12 |
| 3 | 13 | 15 |
| 4 | 14 | 18 |

```mermaid
xychart-beta
    title "Total effort for three customers"
    x-axis "Months after release" [0, 1, 2, 3, 4]
    y-axis "Engineer-days" 0 --> 20
    line "Shared" [10, 11, 12, 13, 14]
    line "Separate" [6, 9, 12, 15, 18]
```

The chart plots the table. The shared line starts at 10 days and climbs by 1 a month. The separate line starts at 6 and climbs by 3. They meet at month 2, at 12 days each, and the gap grows after that. The month where the lines meet tells you how long the feature must stay in use before sharing pays off.

## Worked example

You will take the three requests from rule sentences to a boundary for the shared feature. The second exercise under [Practice](#practice) does the costing.

### Step 1. Write three rule sentences

Keep the customer’s meaning and use the same three parts each time.

- **Depot 1.** When a repair has waited 15 minutes, if it still has no owner, show the dispatcher a reminder.
- **Depot 2.** The same sentence, with 30 minutes.
- **Depot 3.** When a repair has waited 15 minutes, if it still has no owner, give it to the next free technician.

### Step 2. Compare part by part

| Part | Depot 1 | Depot 2 | Depot 3 |
| --- | --- | --- | --- |
| Trigger | Waited 15 minutes | Waited 30 minutes | Waited 15 minutes |
| Condition | No owner | No owner | No owner |
| Action | Show a reminder | Show a reminder | Change the owner |

Depots 1 and 2 differ in one number. Depot 3 asks for a different action.

### Step 3. Ask each operator about exceptions

Halima answers for depot 1.

> **You** “A repair arrives at 10:00. At exactly 10:15 it has no owner. Flagged or not?”
>
> **Halima** “Flagged. Fifteen means fifteen.”
>
> **You** “A technician takes it at 10:14. Do you still want a reminder at 10:15?”
>
> **Halima** “No. It has an owner. Leave me alone.”
>
> **You** “Does the count stop at night or at the weekend?”
>
> **Halima** “We never close. Buses run all night.”

Jonas gives the same three answers for depot 2, with his own number. His depot never closes either.

Here both depots use elapsed minutes, include the exact deadline and suppress reminders after assignment. You now have evidence that they want one rule.

### Step 4. Define the shared input and output

A shared rule needs fixed inputs and a fixed set of answers.

- **Going in.** The account, the minutes waited and whether the repair has an owner.
- **Coming out.** `flag` shows the reminder. `skip` does nothing. `check settings` stops, because a person must look at this account’s settings.

The caller already checked access and supplied a trusted account identifier. **Trusted** means the product worked out the depot from the signed-in user. Nobody typed it into a box. If the account could be typed, one depot could read another’s limit.

Unknown settings stop processing for review. A global default could silently apply one customer’s policy to another. Picture a new depot whose limit was never entered. With a default of 15, its dispatchers would get reminders nobody agreed to. With `check settings`, somebody notices on the first day.

### Step 5. Test the same age for both depots

Give both depots a repair that has waited 20 minutes with no owner. Predict each result before you read on.

At 20 minutes, an unassigned repair is five minutes overdue for depot 1. Depot 2 still has ten minutes left. The same rule can return “flag” and “skip” using the two configured limits.

```mermaid
sequenceDiagram
    participant Q as Queue screen
    participant R as Reminder rule
    participant S as Account settings
    Q->>R: Depot 1 repair unassigned for 20 minutes
    R->>S: Limit for depot 1
    S-->>R: 15 minutes
    R-->>Q: flag
    Q->>R: Depot 2 repair unassigned for 20 minutes
    R->>S: Limit for depot 2
    S-->>R: 30 minutes
    R-->>Q: skip
```

The queue screen asks the rule about each repair. The rule looks up that depot’s limit and compares. It gets 15 minutes for depot 1 and answers flag, then 30 minutes for depot 2 and answers skip. One rule ran twice, and only the stored number changed.

Trace the edges too. Each row is one call to the rule.

| Account | Minutes | Assigned | Limit found | Check | Result |
| --- | ---: | --- | ---: | --- | --- |
| depot-1 | 20 | No | 15 | 20 is at least 15 | `flag` |
| depot-2 | 20 | No | 30 | 20 is less than 30 | `skip` |
| depot-1 | 15 | No | 15 | 15 is at least 15 | `flag` |
| depot-2 | 30 | Yes | 30 | It has an owner | `skip` |
| unknown | 45 | No | None | No limit on file | `check settings` |
| depot-1 | −3 | No | 15 | A wait cannot be negative | `check settings` |

The last row can happen when two computers disagree about the time. The rule refuses to guess.

### Step 6. Set the third request aside, with a reason

Reassigning a repair would change the owner and needs a separate permission. Put the two actions side by side.

| Question | Show a reminder | Reassign the repair |
| --- | --- | --- |
| Does it change a record? | No. It displays information | Yes. It changes who owns the repair |
| Who may do it by hand today? | Anyone who can see the queue | Two named roles |
| What does a mistake cost? | An unneeded reminder | The wrong technician on a safety job |
| What must the product know? | The limit | Who is free and who is certified |
| What record is needed afterwards? | None | Who or what changed the owner, and when |

Tell Odette plainly what she will get.

> “The reminder will reach your depot with your own limit. Automatic reassignment is a separate piece of work. It changes who is responsible for a repair, so it needs your certification rules and a record of every change. I have written it up for the product team as its own request, with your brake job example.”

How you report this to the product team matters too. Compare two messages about the same request.

| Before | After |
| --- | --- |
| “Depot 3 really want auto-assign. They are a big account. Can we squeeze it in with the reminder?” | “One of three depots asked for automatic reassignment after 15 minutes without an owner. A wrong choice can put an uncertified technician on a safety repair, so it needs a permission, a certification check and a change record. I propose it as a separate request. The reminder does not depend on it.” |

The first message asks for a favor. The second gives the evidence, the risk and the boundary.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. It is the shared rule from steps 4 and 5. `limits` is a dictionary that holds one number per account, and `account not in limits` is true when no limit is on file. The line `return "flag" if ... else "skip"` returns the first word when the condition is true and the second when it is false. The last line runs the rule once for each account and prints the list of answers. From the repository root, run `python3 tools/example.py FLD-05`.

<!-- run-example -->
```python
limits = {"depot-1": 15, "depot-2": 30}

def reminder(account, minutes, assigned):
    if account not in limits or minutes < 0:
        return "check settings"
    return "flag" if not assigned and minutes >= limits[account] else "skip"

assert reminder("depot-1", 15, False) == "flag"
assert reminder("depot-2", 30, True) == "skip"
assert reminder("unknown", 45, False) == "check settings"
print([reminder(key, 20, False) for key in limits])
```

```text
['flag', 'skip']
```

</details>

The printed line is the 20-minute test. The three assertions are rows three, four and five of the trace table.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Treating the same number as the same request | One customer’s reminders arrive at the wrong time, as in the field case. | Give both customers one sample case and ask for the result each expects. |
| Giving unknown accounts a default limit | One customer’s policy is applied to another without anyone deciding it. | Return `check settings` and make a person enter the value. |
| Folding a new action into the shared change | The simple reminder ships late, and a fault in reassignment changes who is accountable. | Propose the action separately, with its own permission and change record. |
| Forwarding the customer’s message as the proposal | The product team sees one loud customer and cannot see the pattern. Names leak. | Send the rule sentence, the count of customers, the evidence and the cost, with names removed. |
| Counting only the days to build | Separate copies look cheap, and the monthly upkeep arrives later. | Add the monthly cost for as many months as the feature will live. |

## Field case

### A customer asks for “the same reminder” overnight

Two depots agree that an unassigned repair deserves a reminder after 15 minutes. Before adding a single setting, give both supervisors the same sample ticket. It arrives at 16:55 on Friday. The first depot stays open continuously. The second closes at 17:00 and reopens Monday at 09:00.

| Supervisor | Expected reminder | Reason |
| --- | --- | --- |
| Always open | Friday 17:10 | Fifteen elapsed minutes |
| Weekdays only | Monday 09:10 | Five staffed minutes on Friday and ten on Monday |

Both supervisors chose 15. A setting that stores only the number cannot represent both promises. Delaying every Friday reminder until Monday would also break the first depot’s workflow.

**Product note.** “Share the check for an unassigned ticket and the reminder display. Keep elapsed time as the first supported clock. Before offering staffed time, identify the owner of the local calendar, its time zone and how holiday changes reach the service.”

Turn the table into two tests with fixed arrival and expected times. If the team cannot maintain a calendar, offer the second depot a manual opening checklist and state the limitation.

**Monday becomes a holiday.** Tuesday opens at 09:00. A supervisor claims the ticket at 09:05 Tuesday. What should appear?

<details>
<summary>Check the clock and ownership together</summary>

Ten staffed minutes have elapsed by assignment. The Tuesday reminder would have been due at 09:10. Check ownership again at that time and suppress it. The always-open depot’s Friday result stays unchanged.

</details>

## Practice

### 1. Basic · Sort three requests

A new account asks for a five-minute reminder, a pause on holidays and a button that assigns work to a supervisor. Label each as an existing setting, a rule change or a new action.

<details>
<summary>Check your answer</summary>

Five minutes fits the existing setting. Holiday pauses require a calendar rule. Assignment changes ownership, so it needs its own action and permissions.

</details>

### 2. Intermediate · Write a product proposal

Two pilots each report eight manual checks per shift. Both supervisors count elapsed minutes. A shared feature costs six engineer-days plus half a day per month. Separate versions cost two days each plus half a day each per month.

1. Compare total engineering effort after six months.
2. Write a short proposal with the common rule, account-specific setting and one success measure. Remove customer names.
3. State what you will do about automatic reassignment and why.

<details>
<summary>Check your work</summary>

Shared effort is 6 + 3 = 9 days. Separate changes cost 4 + 6 = 10 days. They tie at four months. Propose a reminder with per-account limits and a disable switch. Measure manual checks and missed deadlines. Baseline checks are opportunities, not guaranteed savings. Exclude automatic reassignment pending an authorization and audit design. If the second site had meant business minutes, you would revisit the common clock before estimating.

A proposal that passes might read like this.

> “Two sites each make about eight manual checks a shift for repairs that nobody has taken. Proposed rule: when a repair has waited as long as the account’s limit and still has no owner, show the dispatcher a reminder. Each account sets its own limit and can switch the reminder off. Both sites count elapsed minutes. Effort: six engineer-days to build and half a day a month to maintain, against four days and one day a month for two separate versions. The totals are equal at four months. Success measure: manual checks per shift and repairs that pass their limit unassigned, compared with the four weeks before release. Not included: automatic reassignment, which needs a permission and a change record of its own.”

A common mistake is to promise that eight checks a shift will disappear. The reminder removes the need to look. It does not prove that anyone stopped looking. If your totals did not tie at four months, recount the separate path: two sites make the one-time cost 4 days and the monthly cost 1 day.

</details>

### 3. Advanced · Add a second clock without changing the first

Allow 45 to 60 minutes. You need Python 3.10 or later.

The product team has agreed to support staffed time for the weekday depot in the [field case](#field-case). The always-open depot must see no change at all. Write a function that returns the moment a reminder falls due, for either clock, and a second function that decides what the queue shows.

These pieces of Python are not in the ENG-02 table.

| Code | What it means |
| --- | --- |
| `datetime(2026, 3, 6, 16, 55)` | The moment 16:55 on 6 March 2026 |
| `arrival + timedelta(minutes=15)` | The moment 15 minutes later. A `timedelta` is a length of time, and taking one moment from another gives one |
| `datetime.combine(day, time(9))` | 09:00 on the given day. `arrival.date()` gives the day of a moment |
| `arrival.weekday()` | The day of the week as a number. Monday is 0 and Sunday is 6 |
| `max(a, b)` | The later of two moments |
| `{day: 8 for day in range(5)}` | A dictionary with the keys 0 to 4, each holding 8 |
| `dict(old, limit=20)` | A copy of the dictionary `old` with one value changed |

Use these facts.

- Depot 1 uses the elapsed clock with a limit of 15 minutes.
- The weekday depot from the field case is a new customer. Call it depot 6. It uses the staffed clock with a limit of 15 minutes. It is open Monday to Friday, 09:00 to 17:00, and may have holidays.
- A repair arrives on Friday 6 March 2026 at 16:55.
- A settings entry with an unknown clock, a staffed clock with no opening hours, or a limit that is not a positive whole number must return `check settings`. It must never fall back to a default.
- Work in the depot’s local time. Leave time zones for [Go deeper](#go-deeper).

Hand in four things.

1. `due_at(arrival, settings)`, which returns a date and time, or nothing when the settings cannot be trusted.
2. `reminder(arrival, settings, assigned_at, now)`, which returns one of four answers. `check settings` means the settings cannot be trusted. `skip` means someone has taken the repair. `wait` means nobody has, and the reminder is not due yet. `flag` means nobody has, and it is due. `assigned_at` is `None` while the repair has no owner.
3. Tests that pin down what depot 1 sees today, including a repair claimed before the limit and one claimed after it. Then tests for the weekend, a holiday on Monday 9 March, an arrival on a Saturday and each kind of broken setting.
4. One question for the depot 6 supervisor that your tests could not answer.

<details>
<summary>Compare with a worked solution</summary>

**How to check yourself.** A correct solution gives Friday 17:10 for depot 1 and Monday 09:10 for depot 6. With Monday as a holiday it gives Tuesday 09:10. A repair that arrives on Saturday at 12:00 falls due on Monday at 09:15, because no staffed minute passes until opening time. With the holiday, a repair claimed on Tuesday at 09:05 shows `skip` at 09:10. A repair claimed after its reminder appeared also shows `skip` from then on. All three broken settings return `check settings`.

This version was run as shown.

```python
from datetime import datetime, time, timedelta

WEEKDAYS = {day: (time(9), time(17)) for day in range(5)}   # Monday is 0, Friday is 4

SETTINGS = {
    "depot-1": {"clock": "elapsed", "limit": 15},
    "depot-6": {"clock": "staffed", "limit": 15, "hours": WEEKDAYS, "holidays": set()},
    "depot-4": {"clock": "business", "limit": 15},             # a clock nobody has defined
    "depot-5": {"clock": "staffed", "limit": 15},              # staffed, but no calendar
}


def due_at(arrival, settings):
    """When the reminder falls due. None means the settings cannot be trusted."""
    clock, limit = settings.get("clock"), settings.get("limit")
    if not isinstance(limit, int) or limit <= 0:
        return None
    if clock == "elapsed":
        return arrival + timedelta(minutes=limit)
    if clock != "staffed" or not settings.get("hours"):
        return None
    left, now = timedelta(minutes=limit), arrival
    for _ in range(366):                      # give up after a year of closed days
        window = settings["hours"].get(now.weekday())
        if window and now.date() not in settings.get("holidays", ()):
            start = max(now, datetime.combine(now.date(), window[0]))
            end = datetime.combine(now.date(), window[1])
            if start < end:
                if end - start >= left:
                    return start + left
                left -= end - start
        now = datetime.combine(now.date() + timedelta(days=1), time(0))
    return None


def reminder(arrival, settings, assigned_at, now):
    """What the queue shows at `now`: wait, flag, skip or check settings."""
    due = due_at(arrival, settings)
    if due is None:
        return "check settings"
    if assigned_at is not None and assigned_at <= now:
        return "skip"                         # an owner always silences the reminder
    return "flag" if now >= due else "wait"


def show(moment):
    return moment.strftime("%a %d %H:%M") if moment else "check settings"


friday = datetime(2026, 3, 6, 16, 55)
assert friday.strftime("%A") == "Friday"
monday, tuesday = datetime(2026, 3, 9).date(), datetime(2026, 3, 10)

# 1. Depot 1 must see what it sees today.
assert due_at(friday, SETTINGS["depot-1"]) == datetime(2026, 3, 6, 17, 10)
assert reminder(friday, SETTINGS["depot-1"], None, friday + timedelta(minutes=14)) == "wait"
assert reminder(friday, SETTINGS["depot-1"], None, friday + timedelta(minutes=15)) == "flag"
assert reminder(friday, SETTINGS["depot-1"], friday + timedelta(minutes=3), friday + timedelta(minutes=15)) == "skip"
assert reminder(friday, SETTINGS["depot-1"], friday + timedelta(minutes=20), friday + timedelta(minutes=25)) == "skip"

# 2. The staffed clock stops at closing time and starts again at opening time.
assert due_at(friday, SETTINGS["depot-6"]) == datetime(2026, 3, 9, 9, 10)
assert due_at(datetime(2026, 3, 7, 12, 0), SETTINGS["depot-6"]) == datetime(2026, 3, 9, 9, 15)

# 3. A holiday is a closed day.
holiday = dict(SETTINGS["depot-6"], holidays={monday})
assert due_at(friday, holiday) == datetime(2026, 3, 10, 9, 10)
assert reminder(friday, holiday, tuesday.replace(hour=9, minute=5), tuesday.replace(hour=9, minute=10)) == "skip"
assert reminder(friday, holiday, None, tuesday.replace(hour=9, minute=10)) == "flag"

# 4. Unknown or incomplete settings stop for review. They never fall back to a default.
assert reminder(friday, SETTINGS["depot-4"], None, tuesday) == "check settings"
assert reminder(friday, SETTINGS["depot-5"], None, tuesday) == "check settings"
assert reminder(friday, {"clock": "elapsed", "limit": 0}, None, tuesday) == "check settings"

for name, settings in [("depot-1 elapsed", SETTINGS["depot-1"]), ("depot-6 staffed", SETTINGS["depot-6"]),
                       ("depot-6 holiday", holiday), ("depot-4 business", SETTINGS["depot-4"])]:
    print(f"{name:17} arrives {show(friday)}  due {show(due_at(friday, settings))}")
print("closing time edge", show(due_at(datetime(2026, 3, 6, 16, 45), SETTINGS["depot-6"])))
```

```text
depot-1 elapsed   arrives Fri 06 16:55  due Fri 06 17:10
depot-6 staffed   arrives Fri 06 16:55  due Mon 09 09:10
depot-6 holiday   arrives Fri 06 16:55  due Tue 10 09:10
depot-4 business  arrives Fri 06 16:55  due check settings
closing time edge Fri 06 17:00
```

**The question for the supervisor is in the last line.** A repair that arrives on Friday at 16:45 falls due at exactly 17:00, the moment the depot closes. This code shows the reminder then, to an empty room. The supervisor may prefer Monday at 09:00. The code cannot decide that.

**What a reviewer would look for.** The first block of tests protects depot 1. The clock is a named choice, so nobody has to guess it from the presence of a calendar. A broken setting stops instead of borrowing another depot’s behavior. Ownership is checked at the moment the screen is drawn. If you checked it only up to the due time, a repair claimed at 17:15 would stay flagged, and Halima asked to be left alone once a repair has an owner. If your Monday answer was 09:15, you restarted the count at opening time and lost the five minutes already served on Friday.

</details>

## Quiz

1. A new customer wants a reminder after 45 minutes of elapsed time. What can the shared design reuse?
   - A. The existing rule with a new account limit
   - B. A common 45-minute default applied retroactively to all existing accounts
   - C. A separate timer implementation for each new limit

2. Shared work costs six days up front plus half a day monthly. Separate work costs four days up front plus one day monthly. When do costs tie?
   - A. Six months
   - B. Four months
   - C. Two months

3. Why should automatic reassignment be reviewed separately from reminders?
   - A. It needs fewer clicks
   - B. It changes ownership and needs explicit permissions
   - C. It runs on a different timer

<details>
<summary>Answers and explanations</summary>

1. **A** — The meaning of the rule stays the same. Only the account’s time limit changes.
2. **B** — After four months each option has cost eight engineer-days.
3. **B** — A reminder displays information. Reassigning work changes a record and can affect who is accountable.

</details>

## Interview

Use two minutes to sell or decline the change. Award one point each for customer evidence, the reusable boundary, maintenance math and a reason to keep an exception separate.

To practice, imagine Wren asks, “Why should my team build your depot reminder this quarter?” Answer aloud with a timer running, then score yourself.

- **Customer evidence.** You say how many customers asked and how often the problem happens.
- **The reusable boundary.** You state the rule sentence and name the one setting.
- **Maintenance math.** You give both totals and the month where they meet.
- **A separate exception.** You name the request you left out and why.

Repeat until you can score four without notes.

## Handoff

Send product the redacted request, adoption assumptions, estimated effort and an owner for reviewing the first month of support cases.

A good handoff gives an outcome, a limitation, a next action and an owner. Write yours, then compare. Find all four in this one.

> “Two sites asked for a reminder on repairs that nobody has taken, and both count elapsed minutes. The proposal is attached with names removed: one shared rule, a limit per account, six engineer-days to build. We assume at least half of the dispatchers at each site will act on the reminder in the first month, and we have not tested that. Staffed time and automatic reassignment are left out and written up separately. Wren decides by Friday whether it enters this quarter. I will read the first month of support cases with the support lead and report what they show.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson had three customers, one rule and one setting. A real product can have hundreds of customers, and the same judgment runs through a request tracker and a release process.

**Count distinct customers.** One account that asks ten times is one customer. Product teams often score requests so that the loudest voice does not win. Intercom’s RICE method multiplies reach, impact and confidence, then divides by effort. Reach is the number of people or events affected in a period. Your field notes supply that number.

**Every setting has a price.** GitLab publishes its product principles, and one of them is “convention over configuration”. The handbook says every configuration option multiplies the product’s complexity, and that a request for one can point to a fragile workflow. Before you propose a setting, ask whether one well-chosen behavior would serve every customer.

**Settings reach customers through configuration or flags.** The Twelve-Factor App guide keeps configuration, which varies between deployments, apart from code, which does not. A **feature flag** is a switch that turns a feature on or off for some users or sites without installing new software, and [OPS-04](../OPS-04/README.md) teaches it. Pete Hodgson’s article on feature toggles warns about the carrying cost of every toggle left in the code. OpenFeature is an open specification for a flag interface that does not tie you to one vendor.

**Mature products make the clock a visible choice.** Zendesk’s documentation for response-time targets lets an administrator choose calendar hours or business hours for each priority. Zammad, an open-source helpdesk, has a calendar with a time zone, opening hours for each weekday and a holiday feed, and its documentation says you can create separate calendars for different customers.

A request moves through a small set of states on its way into a product.

```mermaid
stateDiagram-v2
    [*] --> Logged
    Logged --> Clarified: rule sentence written
    Clarified --> Grouped: matched with other customers
    Grouped --> Proposed: evidence and cost added
    Proposed --> Accepted: product owner agrees
    Proposed --> Declined: reason recorded
    Proposed --> Parked: waiting for more evidence
    Parked --> Proposed: another customer asks
    Accepted --> Shipped
    Shipped --> Reviewed: first month of support cases read
    Reviewed --> [*]
```

A request is Logged, Clarified with a rule sentence, Grouped with other customers’ requests and Proposed with evidence and cost. The product owner accepts it, declines it with a recorded reason or parks it. A parked request returns to Proposed when another customer asks. An accepted request is Shipped, then Reviewed after its first month of support cases.

The simple version in this lesson breaks in three places.

- **Customers come to rely on accidents.** Hyrum’s Law observes that with enough users, every observable behavior of a system will be depended on by somebody. If reminders happen to appear in arrival order, someone will build a routine on that.
- **Local time is harder than it looks.** A real calendar needs a time zone, and clocks change twice a year in many places. Python’s `zoneinfo` module handles zones. Its documentation notes that Windows has no built-in zone database, so you install the `tzdata` package there.
- **A setting needs an owner and a history.** The product should record who changed a limit, when, and from what value. Otherwise “the reminders stopped” has no explanation.

> [!WARNING]
> Redact names and any detail that identifies a site before a request leaves the account team. Your customer’s legal or compliance team decides what may be shared about their operations.

### A real case

Basecamp is a project management product. Soon after a launch, customers began asking the company to “add a calendar”. The team knew from experience that a full calendar could take six months or more to build, and that only about 10% of customers had used the calendars in earlier versions. They were willing to spend one six-week cycle on the problem. Ryan Singer’s book [Shape Up](https://basecamp.com/shapeup/1.2-chapter-03) describes what they did next.

They called a customer who had asked for the feature. They asked her when she had wanted a calendar, and left out the usual question of why. She described an office with a wall calendar where colleagues marked which meeting rooms were booked. One day she was working from home when a client phoned to arrange a meeting. She drove to the office to look at the wall, sat in traffic, and found no free slot that suited the client. The team concluded that the need was to see free spaces, and that a full calendar was more than this need called for. They built a two-month grid with a dot on each day that had an event and a list of events beneath it, which they called the Dot Grid. It had no dragging of events, no bars across several days and no color coding.

Take two things from it. The request named a solution, and one question about a specific moment found the need underneath it. And the usage figure from earlier versions set how much effort the team was willing to spend.

### Project task

Run a small product feedback cycle of your own. Allow 60 to 90 minutes. You need a text editor and Python.

A fictional company, Quillmere Pools, sells software to public swimming pools. Staff must record a water quality reading at set intervals. Three pools have asked for something.

- Pool A: “Tell the duty manager if no reading has been logged for two hours.”
- Pool B: “Tell the duty manager if no reading has been logged for three hours.”
- Pool C: “If no reading has been logged for two hours, close online booking.”

Pool A never closes. Pool B is open 06:00 to 22:00 and takes no readings when closed. Invent every other detail.

1. **Build the basic version.** Write a rule sentence for each pool and a comparison table with one row for each part. Write three edge questions and invent each pool’s answers. Sort every difference into setting, rule change or separate action.
   **Check.** Every sentence has a trigger, a condition and an action. A friend who reads only your table and the answers can say which difference is a number, which is a way of counting and which is an action.
2. **Extend it.** Write the shared rule as a Python function with a per-account limit. It must return `check settings` for an unknown account. Cost a shared build against separate builds over twelve months with numbers you choose, and find the month where the totals meet. Write a proposal of at most 150 words with names removed.
   **Check.** Your tests cover a reading that is exactly at the limit, one that is under it and an unknown account. The proposal states the rule sentence, the setting, both totals, one success measure and what is left out.
3. **Harden it.** Add a staffed clock for pool B without changing any result for pool A. Keep a list of settings changes with who made each change, when, the old value and the new one. The Python table in the [Advanced exercise](#practice) has the date tools you need. Write the note to pool C that explains what they will get now, what is proposed separately and what evidence would move it forward.
   **Check.** The results you tested for pool A in step 2 have not changed. If the last reading at pool B was at 21:00, the alert is due at 08:00 the next morning, after one hour before closing and two after opening. An unknown clock returns `check settings`. The note to pool C contains no promise of a date.

Keep the table, the script and the proposal.

### Keep learning

- [Set Boundaries](https://basecamp.com/shapeup/1.2-chapter-03), chapter 3 of Shape Up, free to read online. It covers narrowing a request to the problem behind it and setting a time budget before designing. Suits a Basic reader.
- [RICE: Simple prioritization for product managers](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/) from Intercom. Read it to see how a product team scores the proposals you send, and which numbers they will ask you for. Suits a Basic reader.
- [Product Principles](https://handbook.gitlab.com/handbook/product/product-principles/) in the GitLab handbook. Read the section on convention over configuration for the case against adding a setting. Suits an Intermediate reader.
- [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html) by Pete Hodgson. A long article on the kinds of toggle, where to put the decision in code and how to keep the number of toggles down. Suits an Advanced reader.
- [OpenFeature](https://openfeature.dev/). The project site for the open flag specification, with tutorials you can run locally. Try it after the project task if you want per-account settings without writing your own lookup. Suits an Advanced reader.

## Sources

- [Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md#key-questions) explains who prioritizes product work and accepts outcomes.
- [Problem statement](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/problem-statement.md?plain=1#L5-L14) ties the affected user to a measurable consequence.
- [Shape Up, chapter 2](https://basecamp.com/shapeup/1.1-chapter-02) reports the calendar requests, the six-month estimate, the 10% usage figure and the Dot Grid. [Chapter 3](https://basecamp.com/shapeup/1.2-chapter-03) reports the customer call and the narrowed need.
- [The Twelve-Factor App, Config](https://12factor.net/config) separates configuration from code.
- The Intercom, GitLab, Hodgson and OpenFeature pages under Keep learning support the statements about them under In the field.
- [Zendesk, Defining SLA policies](https://support.zendesk.com/hc/en-us/articles/4408829459866-Defining-SLA-policies) documents the choice between calendar hours and business hours.
- [Zammad, Calendars](https://admin-docs.zammad.org/en/latest/manage/calendars.html) documents per-customer calendars, time zones and holiday feeds. Its [repository](https://github.com/zammad/zammad) shows the open-source license.
- [Hyrum’s Law](https://www.hyrumslaw.com/) states the observation about depended-on behavior.
- [Python documentation, zoneinfo](https://docs.python.org/3/library/zoneinfo.html) explains the time zone data source and the `tzdata` package.

All outside pages were opened on 25 December 2026.

---

[← Runbooks and technical handoff](../FLD-04/README.md) · [Customer delivery](../../topics/FLD.md) · [Executive readout and expansion →](../FLD-06/README.md)
