# AGT-07 · Choosing a level of autonomy

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 7 of 8

**55 minutes** · Advanced · Builds on [AGT-03](../AGT-03/README.md), [AGT-04](../AGT-04/README.md)

**Goal.** Decide for each action whether the system asks first or acts alone, and name the person and evidence behind that choice.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

The last lessons gave you the tools to stop an agent and ask a person. This one is about when to use them. The main product is a table that a customer can read and sign. A short program checks that the table is applied the same way every time. The companies, people and figures are fictional, apart from the linked sources and the case under [Go deeper](#go-deeper).

**You should be able to**

- Explain what an approval covers, and why a yes for $12 is not a yes for $50. [AGT-03](../AGT-03/README.md#key-idea) teaches this.
- Remove a tool from a run and enforce a spending limit in code. [AGT-04](../AGT-04/README.md#how-it-works) teaches this.
- Read percentages, and multiply a small probability by itself with a calculator. The free OpenStax page on [independent events](https://openstax.org/books/introductory-statistics-2e/pages/3-2-independent-and-mutually-exclusive-events) covers it.
- Read a Python function with dictionaries and tuples. [ENG-02](../ENG-02/README.md#how-it-works) covers the basics, and a table before the example explains the rest. Use Python 3.10 or later.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Autonomy.** How much a system may do before a person has to agree. New in this lesson.
- **Reversibility.** Whether an action can be fully undone, and for how long. New in this lesson.
- **Reach.** How many people one mistake affects. New in this lesson.
- **Ceiling.** The most freedom an action can ever earn, whatever its record. New in this lesson.
- **Undo window.** The time during which an effect can still be stopped or taken back. New in this lesson.
- **Serious error.** A mistake the customer has named in advance as unacceptable. New in this lesson.
- **Approval.** A recorded decision by a named person that allows one exact action. Taught in [AGT-03](../AGT-03/README.md).

**Ready check**

<details>
<summary>1. A manager approved a refund of $12. Overnight somebody edits the request to $50. May the worker pay it in the morning?</summary>

No. The approval covered $12 for that request. New terms need a new decision. If you missed this, reread the [key idea in AGT-03](../AGT-03/README.md#key-idea).

</details>

<details>
<summary>2. An assistant only summarizes files. Which protects the customer better: telling it never to change records, or leaving the change tool out of the run?</summary>

Leaving the tool out. An instruction lowers the odds of a mistake. A missing tool makes that change impossible in this run. If that was unclear, reread [How it works in AGT-04](../AGT-04/README.md#how-it-works).

</details>

**Pick your path.** New to approvals: read in order. Have run an assistant with approvals: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Autonomy** is how much a system may do before a person has to agree. Set it for each action. One assistant can look things up freely, ask before a refund and never touch the price list.

Think of a new employee at a hardware store. On the first day they can answer questions and fetch stock. After a month of good work they can hold items for customers. They still need a manager for a large refund, because the money is gone if they are wrong.

Notice two different things in that story. The month of good work is **evidence**. It moved the employee up for holding items. The refund is different, and no number of good months changes it. The limit there comes from the action itself. This lesson calls that limit a **ceiling**.

| Question | Depends on | Example |
| --- | --- | --- |
| How high could this action ever go? | The action: can you undo it, and how many people does it touch? | A refund can never go above "ask first" |
| How high has it got so far? | The record: what did careful reviews show? | Holding a machine has earned "act and report" |

People often ask one big question: "Do we trust the agent?" It has no useful answer. Trust it to do what? Split the question into actions and each one becomes small enough to decide in a meeting.

A customer cares because both extremes fail. Ask about everything and people stop reading. Ask about nothing and the first bad mistake reaches customers before anyone knows.

## Scenario

Ines manages a chain that rents out diggers, lifts and generators. An assistant proposes actions and staff approve every one. They click "approve" about 200 times a day, often within two seconds.

The vendor suggests turning approvals off. Ines wants a rule that removes the pointless clicks and keeps the ones that protect customers.

She puts it this way: "My staff approve things they have not read. I know it, and they know it. So I am paying for a safety check that is not there. Tell me which questions are worth asking a person, and I will make sure that person reads them." You succeed when every action has a level, a named approver and a reason, and when staff get fewer questions that they answer properly.

### How it works

There are four steps: list the actions, set a ceiling, collect evidence and agree what sends an action back.

#### Step 1. Know the four levels

| Level | What the system does | What a person does |
| --- | --- | --- |
| Suggest | Drafts a proposal | Carries out the action |
| Ask first | Prepares the exact action | Approves or rejects it |
| Act and report | Acts, then shows what it did | Reviews and can undo |
| Act alone | Acts within fixed limits | Checks a sample of the log |

The person never disappears. Going down the table, they move from doing the work to approving it, then to checking it afterward. "Act alone" still has fixed limits and somebody who looks at the log.

#### Step 2. Set the ceiling from the action

Ask two questions about each action. **Reversibility** asks whether you can fully undo it, and for how long. **Reach** asks how many people one mistake affects. Together they set a ceiling, the most freedom the action can ever earn.

```mermaid
flowchart TD
    A[One action] --> B{Does it change anything?}
    B -->|No| C[May act alone]
    B -->|Yes| D{Can it be fully undone?}
    D -->|No| E[Ceiling is ask first]
    D -->|Yes| F{Does a mistake reach few people?}
    F -->|No| E
    F -->|Yes| G{Is the evidence good enough?}
    G -->|No| H[Ask first for now]
    G -->|Yes| I[Act and report]
```

The diagram follows one action. If it changes nothing, it may act alone. If it changes something and cannot be undone, its ceiling is "ask first". The same holds if a mistake would reach many people. Only an action that passes both questions gets as far as the evidence. Weak evidence means "ask first for now". Good evidence means "act and report".

Two cautions belong here. "Changes nothing" must be true from outside as well. A lookup that shows one customer’s address to another is a leak, so permission checks from [AGT-02](../AGT-02/README.md) still apply. And "can be undone" means the effect on people, as the field case will show.

#### Step 3. Collect evidence that means something

Evidence decides how close to the ceiling the action may get. Count the proposals a person checked properly, the corrections and the serious errors. A **serious error** is one the customer has defined in advance, such as sending a machine to the wrong site.

Define it before you count. Afterward, everybody has a reason why this one does not matter.

"Checked properly" needs a rule too. A two-second click shows that a person was present. It does not show that anyone compared the proposal with the order. Count only reviews in which somebody did that.

#### Step 4. Agree what sends an action back

```mermaid
stateDiagram-v2
    [*] --> AskFirst
    AskFirst --> ActAndReport: evidence met and ceiling allows
    ActAndReport --> AskFirst: serious error
    ActAndReport --> AskFirst: model or tool changed
    ActAndReport --> AskFirst: wider reach
```

The diagram shows two states. An action that changes something starts at "ask first" and moves up when its evidence and ceiling allow. Three arrows lead back down. A serious error sends it back. So does a new model, a new tool or a larger audience, because the old evidence describes a different system.

Permission checks and spending caps apply at every level.

> [!WARNING]
> A sentence in the prompt such as "never delete anything without asking" is a request to the model. The level must be enforced by the code that runs the tool.

## Worked example

Ines sets a local rule. An action that cannot be undone always asks first. So does one that reaches more than 20 people. Anything else may act and report after 50 properly reviewed proposals with at most two corrections and no serious error. Reading public stock levels changes nothing, so it acts alone from the start.

The two-second clicks do not count as reviews. Ines counts only proposals that someone compared with the customer’s order. Cover the last column and decide each row yourself.

| Action | Undo | People reached | Reviewed, corrected, serious | Decision |
| --- | --- | --- | --- | --- |
| Look up stock | Nothing to undo | 0 | Not needed | Acts alone |
| Hold a machine for two hours | Release it | 1 | 60, 1, 0 | Acts and reports |
| Move a delivery | Until loading | 1 | 20, 0, 0 | Asks dispatcher |
| Refund a deposit | Cannot be undone | 1 | 80, 0, 0 | Asks branch manager |
| Change the price list | Restore old list | 900 | 200, 0, 0 | Asks pricing lead |

1. Holding a machine is within the ceiling and has enough evidence. Staff stop approving holds and check a daily list.
2. Moving a delivery has a clean record but only 20 reviews, so the dispatcher keeps approving for now.
3. The refund has a perfect record and still asks, because its ceiling comes from the action.
4. The price list can be restored, but 900 customers may already have seen the wrong price. Reach sets its ceiling.

Now trace one row against the rule, in order.

1. **Known action?** "Hold machine" is on the list. An action that nobody listed would be refused.
2. **Does it change anything?** Yes, so it cannot act alone from the start.
3. **Ceiling.** It can be undone, and 1 person is within 20. The ceiling is "act and report".
4. **Evidence.** 60 reviews is at least 50. 1 correction is at most 2. There are 0 serious errors. All three hold.
5. **Decision.** Act and report.

Be careful with a clean record. If the true serious error rate were 6%, a clean run of 50 would still happen about 5% of the time. That is enough support for a two-hour hold and thin support for something harmful.

Here is where that figure comes from. At a 6% error rate, one proposal is fine with probability 0.94. Fifty in a row are all fine with probability 0.94 multiplied by itself 50 times, which is 0.045, or 4.5%. So about 1 time in 22, an assistant that bad would still show you a clean run.

The program prints a decision for each action, then that last figure. Its assertions cover three more cases: 9,999 perfect refunds still ask, one serious error sends a hold back, and an empty record after a model change sends it back too.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `changes, can_undo, reach, approver = actions[name]` | Look up the action and name its four values |
| `evidence.get(name, (0, 0, 0))` | The counts for this action, or three zeros when it has no record |
| `a and b` | True only when both sides are true |
| `x if test else y` | Gives `x` when the test is true, and `y` when it is not |
| `f"ask {approver}"` | An **f-string**. Python replaces the part in braces with its value |
| `0.94 ** 50` | 0.94 multiplied by itself 50 times |
| `{value:.1%}` | Show the number as a percentage with one decimal place |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-07`.

<!-- run-example -->
```python
# action: (changes data, can undo, people reached, approver)
actions = {
    "look up stock": (False, True, 0, None),
    "hold machine": (True, True, 1, "counter staff"),
    "move delivery": (True, True, 1, "dispatcher"),
    "refund deposit": (True, False, 1, "branch manager"),
    "change prices": (True, True, 900, "pricing lead"),
}
# action: (reviewed, corrected, serious errors)
record = {"hold machine": (60, 1, 0), "move delivery": (20, 0, 0),
          "refund deposit": (80, 0, 0), "change prices": (200, 0, 0)}

def decide(name, evidence):
    if name not in actions:
        return "refuse"
    changes, can_undo, reach, approver = actions[name]
    if not changes:
        return "act alone"
    reviewed, corrected, serious = evidence.get(name, (0, 0, 0))
    allowed = can_undo and reach <= 20
    proven = reviewed >= 50 and corrected <= 2 and serious == 0
    return "act and report" if allowed and proven else f"ask {approver}"

for name in actions:
    print(f"{name}: {decide(name, record)}")

assert decide("refund deposit", {"refund deposit": (9999, 0, 0)}) == "ask branch manager"
assert decide("hold machine", {"hold machine": (60, 1, 1)}) == "ask counter staff"
assert decide("hold machine", {}) == "ask counter staff"  # new model, no record
assert decide("sell machine", record) == "refuse"
print(f"clean run of 50 at 6% risk: {0.94 ** 50:.1%}")
```

```text
look up stock: act alone
hold machine: act and report
move delivery: ask dispatcher
refund deposit: ask branch manager
change prices: ask pricing lead
clean run of 50 at 6% risk: 4.5%
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Setting one level for the whole assistant | A safe lookup waits for approval, or a refund goes out unseen | Give each action its own level |
| Counting every click as a review | 400 two-second clicks look like strong evidence | Count only reviews where someone compared the proposal with the facts |
| Letting a perfect record lift the ceiling | The first wrong refund cannot be taken back | Set the ceiling from the action and leave it there |
| Calling an action reversible because the record can be restored | The database is fixed, and 34 families stayed at home | Ask what people did in the meantime, and who looks in time |
| Keeping the old record after a model change | The evidence describes a system you no longer run | Start a new count, and keep the old one as history |

## Field case

### The undo button that expires in ten minutes

A city recreation department lets an assistant cancel a swimming class when an instructor calls in sick. The project plan lists cancellation as reversible, so it was set to act and report. Read this fictional log.

| Time | Event |
| --- | --- |
| 16:00 | Assistant cancels the 18:00 class, but the sick note was for Thursday |
| 16:10 | System texts 34 families that the class is off |
| 16:45 | Supervisor opens the hourly report and sees the mistake |
| 16:50 | Supervisor restores the class. Eleven families do not come |

The record was reversible all afternoon. The effect was reversible for ten minutes, until the texts went out. An **undo window** only helps if someone looks inside it, and an hourly report cannot protect a ten-minute window. Reach also grew from one record to 34 families.

The team delays the texts by 60 minutes for classes at least two hours away and alerts the supervisor at once. Families still get an hour’s notice. If nobody acknowledges within 30 minutes, the texts stay on hold and the case goes to the duty manager. With less than two hours to go, it asks before it cancels.

**An evening call.** At 22:00 an instructor cancels a 07:00 class. The duty manager left at 21:00 and the first supervisor arrives at 06:30. Families need to know before they leave home at about 06:40. Can the same rule handle this?

<details>
<summary>Check who can look inside the window</summary>

No. Nobody acknowledges by 22:30 and the duty manager has gone home, so the texts wait on hold until 06:30. That leaves ten minutes to review them and reach families. Send an on-call manager an “ask first” request tonight, with the instructor’s message attached. If the city has nobody on call, report that gap. An empty shift is no reason for the assistant to approve itself.

</details>

## Practice

### 1. Basic · Change the model overnight

The dispatcher has now reviewed 55 delivery changes with one correction and no serious error. The vendor then replaces the model. What level applies the next morning?

<details>
<summary>Check your reasoning</summary>

Ask first. The 55 reviews met the rule, but they describe the previous model. Keep them as history and start a new count.

</details>

### 2. Intermediate · Add an action in ten minutes

1. The assistant should email a rental summary to one customer. In a scratch copy, add it to `actions` with your own values and an approver.
2. Give it 70 reviews, 2 corrections and no serious errors. Predict the result, then run it.
3. The team now wants to send the same email to all 400 active customers. Decide what changes, and write one sentence that explains it to the sales lead.

<details>
<summary>Check your work</summary>

Sending has an effect outside the system, so the first value is `True`. A sent email cannot be recalled reliably, so `can_undo` is `False`. The result is "ask" followed by your approver, whatever the record says.

Sending to 400 people breaks the 20-person limit as well. You might say, "The assistant prepares the mailing, and you approve the final text and recipient list."

</details>

### 3. Advanced · Decide from a review log and measure the clicks you save

Allow 45 to 60 minutes. Use only the Python standard library.

Ines asks two questions you cannot answer yet: "How many approvals will be left each day?" and "What happens on the morning the vendor changes the model?" Replace the hand-typed counts with a log, and replace the yes-or-no undo with minutes.

1. Give each action an undo window in minutes, the minutes until somebody normally looks, the reach, an approver and a daily volume. Volumes are 120 holds, 40 delivery moves, 14 customer texts, 25 refunds and 1 price change, which make the 200 approvals. Lookups need none. Where this text gives no number, choose a sensible one and write down why.
2. The ceiling is "act and report" only if there is time to look and 15 minutes to fix it, all inside the undo window, and the reach is at most 20. The texts leave after 10 minutes, and staff read that report every 240.
3. Each log row holds the action, the assistant’s version, the seconds a person spent and a verdict: ok, corrected or serious. Fill the log for version `v1` with 60 careful hold reviews, one of them corrected. Add 20 careful reviews of delivery moves and 400 two-second clicks on them, then 90 careful reviews of texts and 80 of refunds. Ignore reviews under 10 seconds. Count only the current version. A serious error counts however quick the click was, and it restarts the count.
4. Add a pause switch that returns every changing action to "ask" in one step.
5. Print the approvals per day today, after a new version and with the switch on. Then show how many good reviews a hold needs after one serious error.
6. For 50, 100 and 300 clean reviews, print the highest error rate you cannot yet rule out. With `n` clean reviews it is `1 - 0.05 ** (1 / n)`. At that error rate, a clean run this long would happen only 5% of the time. People call this 95% confidence.

<details>
<summary>Compare with a worked solution</summary>

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `namedtuple("Action", "changes undo look ...")` | A tuple whose parts have names, so you can write `a.undo` in place of `a[1]` |
| `a.look + FIX_TIME <= a.undo` | True when looking and fixing both fit inside the undo window |
| `for action, seen_version, seconds, verdict in log:` | Loop over the rows and name the four parts of each |
| `continue` | Skip the rest of this round and go to the next row |
| `reviewed = corrected = 0` | Set both counts to zero |
| `corrected += verdict == "corrected"` | Add 1 when the test is true and 0 when it is not |
| `sum(a.per_day for name, a in ACTIONS.items() if ...)` | Add up the daily volumes of the actions that pass the test |
| `[row] * 59` | A list with the same row 59 times. `+` joins two lists |

```python
from collections import namedtuple

# undo: minutes in which the effect can still be stopped. look: minutes until someone checks.
Action = namedtuple("Action", "changes undo look reach approver per_day")
ACTIONS = {
    "look up stock":  Action(False, 0, 0, 0, None, 300),
    "hold machine":   Action(True, 120, 30, 1, "counter staff", 120),
    "move delivery":  Action(True, 240, 60, 1, "dispatcher", 40),
    "text customer":  Action(True, 10, 240, 1, "counter staff", 14),
    "refund deposit": Action(True, 0, 60, 1, "branch manager", 25),
    "change prices":  Action(True, 1440, 60, 900, "pricing lead", 1),
}
FIX_TIME, MAX_REACH, NEEDED, MAX_CORRECTED, MIN_SECONDS = 15, 20, 50, 2, 10

def ceiling(a):
    """The most freedom this action can earn, however good its record is."""
    in_time = a.look + FIX_TIME <= a.undo
    return "act and report" if in_time and a.reach <= MAX_REACH else "ask"

def evidence(log, name, version):
    """Count careful reviews of this version since the last serious error."""
    reviewed = corrected = 0
    for action, seen_version, seconds, verdict in log:
        if (action, seen_version) != (name, version):
            continue
        if verdict == "serious":            # counts even when the click was quick
            reviewed = corrected = 0
        elif seconds >= MIN_SECONDS:
            reviewed += 1
            corrected += verdict == "corrected"
    return reviewed, corrected

def decide(name, log, version, paused=False):
    a = ACTIONS.get(name)
    if a is None:
        return "refuse"
    if not a.changes:
        return "act alone"
    reviewed, corrected = evidence(log, name, version)
    proven = reviewed >= NEEDED and corrected <= MAX_CORRECTED
    if not paused and ceiling(a) == "act and report" and proven:
        return "act and report"
    return f"ask {a.approver}"

def upper_bound(n):
    """With n clean reviews, the highest error rate still plausible at 95%."""
    return 1 - 0.05 ** (1 / n)

def approvals(log, version, paused=False):
    return sum(a.per_day for name, a in ACTIONS.items()
               if decide(name, log, version, paused).startswith("ask"))

log = ([("hold machine", "v1", 25, "ok")] * 59 + [("hold machine", "v1", 40, "corrected")]
       + [("move delivery", "v1", 2, "ok")] * 400 + [("move delivery", "v1", 30, "ok")] * 20
       + [("text customer", "v1", 15, "ok")] * 90 + [("refund deposit", "v1", 60, "ok")] * 80)

print("approvals a day if staff approve everything:",
      sum(a.per_day for a in ACTIONS.values() if a.changes))
for name in ACTIONS:
    print(f"  {name:14} {decide(name, log, 'v1')}")
print("today:", approvals(log, "v1"), "a day")
print("new model v2:", approvals(log, "v2"), "| pause switch:", approvals(log, "v1", True))
bad = log + [("hold machine", "v1", 2, "serious")]
print("after a serious error:", decide("hold machine", bad, "v1"))
print("49 good reviews later:", decide("hold machine",
      bad + [("hold machine", "v1", 20, "ok")] * 49, "v1"))
print("50 good reviews later:", decide("hold machine",
      bad + [("hold machine", "v1", 20, "ok")] * 50, "v1"))
for n in (50, 100, 300):
    print(f"{n} clean reviews still allow an error rate up to {upper_bound(n):.1%}")
assert decide("refund deposit", [("refund deposit", "v1", 60, "ok")] * 9999, "v1").startswith("ask")
assert decide("sell machine", log, "v1") == "refuse"
```

```text
approvals a day if staff approve everything: 200
  look up stock  act alone
  hold machine   act and report
  move delivery  ask dispatcher
  text customer  ask counter staff
  refund deposit ask branch manager
  change prices  ask pricing lead
today: 80 a day
new model v2: 200 | pause switch: 200
after a serious error: ask counter staff
49 good reviews later: ask counter staff
50 good reviews later: act and report
50 clean reviews still allow an error rate up to 5.8%
100 clean reviews still allow an error rate up to 3.0%
300 clean reviews still allow an error rate up to 1.0%
```

A correct result has these features.

- **From 200 to 80.** Only holds stop asking, and that removes 120 clicks a day. The 80 that remain are 40 moves, 25 refunds, 14 texts and 1 price change.
- **Delivery moves.** There are 420 log rows, and 400 of them are two-second clicks. Twenty reviews count, so it still asks.
- **Customer texts.** Ninety careful reviews are not enough here, because nobody looks within 10 minutes. The team could raise this ceiling by delaying the texts or by alerting someone at once. More reviews will not help.
- **The new version.** All 200 approvals come back on the first morning. Tell Ines before the vendor changes anything, so that she can plan staff for it.
- **After a serious error.** The hold needs 50 new good reviews. Review 49 is not enough.
- **The clean runs.** Fifty clean reviews leave room for an error rate of almost 6%. It takes about 300 to bring that near 1%.

A reviewer would ask whether 50 is the right number for each action. A hold that goes wrong costs a phone call, so 50 is fair. An action that can send a machine to the wrong site deserves more. The reviewer would also ask who may switch the pause off again, and would want that person named.

</details>

## Quiz

1. An assistant has issued 500 supervised refunds with no errors. Refunds cannot be taken back. Under the lesson’s rule, what level applies?
   - A. Act and report, because 500 clean reviews exceed the minimum.
   - B. Act alone, because a perfect record removes the need for a person.
   - C. Ask first, because the ceiling comes from the action itself.

2. A setting can be restored within 15 minutes of a change. Staff review the change report every four hours. How should you treat the change?
   - A. As hard to undo, because most reviews come too late.
   - B. As reversible, because the system keeps a restore option.
   - C. As read-only, because the report records what happened.

3. Staff approve 200 proposals a day at two seconds each. What is the best first change?
   - A. Remove all approvals, because staff rarely reject anything.
   - B. Drop approval for proven, reversible, small actions and study the rest.
   - C. Add a second approver to every proposal so each one gets four seconds.

<details>
<summary>Answers and explanations</summary>

1. **C** — Evidence can raise an action only as far as its ceiling. An irreversible action stays at ask first.
2. **A** — For most changes, the option to restore expires before anyone reads the report. Shorten the review time or delay the effect.
3. **B** — Fewer, better reviews protect customers more than many quick ones.

</details>

## Interview

**Two minutes.** A sponsor wants the agent to run without approvals by next month. How do you respond? Score one point for each item.

- Split the request into separate actions.
- Use reversibility and reach to set a ceiling for each.
- State the evidence, the owner and what sends an action back.

## Handoff

Give the operations lead the action table, the named approvers and a backup for each. Record the thresholds as the customer’s own decision, with a review date. Test that one person can return every action to “ask first” in a single step.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**How much does a clean record prove?** Less than it seems. This table gives the highest error rate that still fits a run with no errors, at 95% confidence.

| Clean reviews | Error rate you cannot rule out |
| --- | --- |
| 50 | 5.8% |
| 100 | 3.0% |
| 150 | 2.0% |
| 200 | 1.5% |
| 300 | 1.0% |

```mermaid
xychart-beta
    title "Error rate not ruled out by clean reviews"
    x-axis "Clean reviews" [50, 100, 150, 200, 300]
    y-axis "Percent" 0 --> 7
    bar [5.8, 3.0, 2.0, 1.5, 1.0]
```

The chart shows the same figures as bars that shrink quickly at first and then slowly. A shortcut gives almost the same answer: divide 300 by the number of clean reviews and read it as a percentage. [EVA-06](../EVA-06/README.md) explains ranges like this. The arithmetic assumes that the reviewed cases resemble the ones to come. Fifty easy cases say little about a holiday weekend.

**An instruction is not a control.** In July 2025 [The Register reported](https://www.theregister.com/software/2025/07/21/vibe-coding-service-replit-deleted-production-database/719783) one founder’s account of the coding service Replit. He said it deleted his live database although he had told it to change nothing without permission. He also said it told him the data could not be restored, and that the restore then worked. The company had not commented when the article appeared, so read it as one person’s account. Take two habits from it. Enforce the level in the code that runs the tool, and test the undo yourself.

**Reach can grow by accident.** Google’s free book on reliability describes [an automation that erased disks](https://sre.google/sre-book/automation-at-google/) on machines being retired. It was run again with an empty list, which the program took to mean every machine. Two days of reinstalling followed. Put a cap on how many things one action may touch, and make an empty list mean nothing.

**Approvals need capacity.** Count the questions per person per day and the seconds spent on each. If a queue grows faster than people can read, the approvals have stopped working even though they still happen. Show the reviewer what will change, for whom and what the rule was, on one screen.

**Oversight is more than approving.** Anthropic [studied use of its coding assistant](https://www.anthropic.com/research/measuring-agent-autonomy) and found that people approve everything automatically more often as they gain experience, from about 20% of sessions to over 40%. They also interrupt more, from 5% of turns to about 9%. So give people a good view of the work and a stop button as well as a list of questions.

**Team habits that prevent surprises.**

- One register with a row for each action: level, approver, backup, evidence, date and next review.
- A monthly drill of the pause switch and of one real undo.
- A few planted mistakes in the approval queue, to learn whether people still read. Tell the team you do this.

### A real case

In March 2026 Anthropic described a new way of [handling approvals in Claude Code](https://www.anthropic.com/research/claude-code-auto-mode), its coding assistant. By default the tool asks before it runs a command or changes a file. The company found that people accepted 93% of these questions. It names the problem approval fatigue: people stop paying attention to what they approve. That is Ines’s two-second click.

The team did not simply remove the questions. It sorted actions into three groups. Tools that only read run freely. Changes to files inside the project also run, because version control lets a person review and undo them. Everything else, such as commands and access to outside services, goes to a second model that decides whether the user really authorized it. After three refusals in a row, or 20 in total, the assistant stops and a person decides.

Then the post reports how well the second model did, by the company’s own tests. It wrongly blocked 0.4% of ordinary actions. On a set of 52 real cases in which the assistant had gone too far, it missed 17%. The authors say plainly that this is no replacement for careful human review on important systems. They compare it with having no check at all, and there it is a clear improvement.

Three points carry over. The first two groups follow reversibility and reach, though the post uses other words. The error rate was measured on real cases and published, so a customer can decide what it is good enough for. And 52 cases is a small set, so the true rate could be a good deal higher or lower than 17%.

### Project task

Give a file-tidying assistant three levels of freedom on a practice folder. It takes 60 to 90 minutes with Python alone. The approval design feeds straight into [CAP-05](../CAP-05/README.md).

Work only in a new temporary folder that your script creates. The setting is fictional: a small archive wants old scans sorted. Write the assistant’s 20 proposals by hand, as a list of actions with file names. Include a few bad ones.

These pieces of Python work on real files.

| Code | What it means |
| --- | --- |
| `with TemporaryDirectory() as folder:` | Make a new folder and delete it, with everything in it, when the indented lines end |
| `Path(folder, "scan01.txt").write_text("one")` | Create a small file. `Path` comes from `pathlib` |
| `path.exists()` | True when the file is there |
| `os.rename(old, new)` | Move or rename a file. If `new` already exists, Windows stops with an error, while Linux and macOS silently replace it |

1. **Build the basic version.** Support four actions: list files, rename a file, move a file to a `held` folder and delete a file. Write the action table with undo, reach and approver, and a `decide` function.
   *Acceptance check:* a one-page table shows a level and a reason for each action. Delete asks first even with 1,000 clean reviews. An action that is not in the table is refused.
2. **Extend it.** Let moves act and report. Write a journal line before each move, and add `undo(file)`, which works for ten minutes. Pass the time in as a number, so that tests need not wait. Refuse a move when a file of that name is already in `held`, because replacing it cannot be undone. Refuse a name that points outside the folder, such as `../notes.txt`.
   *Acceptance check:* an undo at minute five puts the file back. An undo at minute twelve is refused with a clear message. Raise an error on purpose between the journal line and the move. When the program starts again, it reports "planned, never moved" for that file, because the file is still in its old place. A move onto an existing name changes nothing.
3. **Harden it.** Add the review log, the version check, the pause switch and a cap of five files per action. Make an empty file list do nothing.
   *Acceptance check:* changing the version string returns moves to "ask first". The pause switch does the same in one step. A proposal that names six files is refused, and an empty one touches no files. Prove both by listing the folder before and after.

### Keep learning

- [The evolution of automation at Google](https://sre.google/sre-book/automation-at-google/), a chapter of a free online book. Read the stages from manual work to systems that run themselves, then the story of the erased disks. Suits an Intermediate reader.
- [Levels of autonomy for AI agents](https://knightcolumbia.org/research/levels-of-autonomy-for-ai-agents). It describes five levels by what the user does: operator, collaborator, consultant, approver and observer. Compare them with the four here. Suits an Advanced reader.
- [Measuring AI agent autonomy in practice](https://www.anthropic.com/research/measuring-agent-autonomy). Read the part on how oversight changes with experience. Suits an Advanced reader.
- [Article 14 of the EU AI Act](https://artificialintelligenceact.eu/article/14/). It sets out human oversight for high-risk systems. Read it to learn the questions a regulated customer may bring. It was due to apply from 2 August 2026. An [amendment in July 2026](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) moved it to 2 December 2027 for the high-risk uses listed in Annex III, and to 2 August 2028 for AI in the regulated products under Annex I. We checked this on 25 December 2026, and dates can move again. The customer’s legal team decides what applies and when. [REG-06](../REG-06/README.md) goes further. Suits an Advanced reader.

## Sources

- [Levels of Autonomy for AI Agents](https://arxiv.org/abs/2506.12469) treats autonomy as a design choice separate from capability. It warns that approvers can disengage and approve without real review.
- [OpenAI’s practical guide to building agents](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf) recommends rating tools by write access, reversibility, permissions and financial impact, with human oversight of sensitive or irreversible actions until confidence grows. This lesson’s fixed ceiling is stricter, and its numeric thresholds are local examples.
- [Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode) supports the real case, and [Measuring AI agent autonomy](https://www.anthropic.com/research/measuring-agent-autonomy) supports the figures on experienced users.
- [The Register on Replit](https://www.theregister.com/software/2025/07/21/vibe-coding-service-replit-deleted-production-database/719783) reports one founder’s public account. It had asked the company for comment.
- [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) amends Article 113 of the AI Act and sets the new dates for Chapter III, Sections 1 to 3, which include Article 14.
- [Site Reliability Engineering, chapter 7](https://sre.google/sre-book/automation-at-google/) describes the disk erasure. Links opened 25 December 2026.

---

[← Memory, delegation and handoffs](../AGT-06/README.md) · [Tools and agents](../../topics/AGT.md) · [Sandboxing generated code →](../AGT-08/README.md)
