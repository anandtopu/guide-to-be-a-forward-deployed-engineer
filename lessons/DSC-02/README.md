# DSC-02 · Stakeholders and decision rights

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 2 of 5

**40 minutes** · Basic · Paper or optional Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Leave a meeting knowing who can approve each step, what you can do today and what must wait.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no code for this lesson. It continues the support team story from [DSC-01](../DSC-01/README.md) and gives the people names. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a pilot, a baseline and a stop rule are. [DSC-01](../DSC-01/README.md#key-idea) teaches all three.
- Read a ticket timeline and point to the longest wait, as in the [DSC-01 worked example](../DSC-01/README.md#worked-example).
- Read a table and write three plain sentences on paper or in a text editor.
- Optional. Run one command in a terminal if you want to try the Python check. [ENG-01](../ENG-01/README.md) teaches that. The check uses a Python set, which the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html#sets) explains in one short section. You can skip the code and lose nothing.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Stakeholder.** Anyone who does the work, depends on it, pays for it or controls a risk it creates. New in this lesson.
- **Decision right.** The authority to say yes or no to one particular action. New in this lesson.
- **Sponsor.** The person who asked for the work and pays for it. New in this lesson.
- **Data owner.** The person who decides who may see or copy a set of records, and under what limits. New in this lesson.
- **Delegate.** Someone an approver has named to decide in their place, usually for a set period and a set kind of question. New in this lesson.
- **Decision log.** A short written record of each permission: who gave it, for what, with which limits, and what is still open. New in this lesson.
- **Operator.** The person who does the daily work you are trying to improve. Taught in [DSC-01](../DSC-01/README.md).
- **Page (alert).** An urgent alert that calls an engineer, day or night. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. In DSC-01 the operator told you what you could change this week. What were you allowed to do, and what was off limits?</summary>

You could analyze a synthetic export, which is a file of invented tickets, and propose a queue view. You could not send pages, move tickets or use a live model on customer data. If that felt unfamiliar, reread step 1 of the [DSC-01 worked example](../DSC-01/README.md#worked-example).

</details>

<details>
<summary>2. What is a stop rule, and when do you agree it?</summary>

A stop rule is a condition that ends a trial early and puts things back the way they were. You agree it before the trial starts, while everyone is calm. If you missed it, reread the [key idea in DSC-01](../DSC-01/README.md#key-idea).

</details>

**Pick your path.** New to customer work: read in order. Have mapped stakeholders before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **stakeholder** is someone who does the work, depends on it, pays for it or controls a risk. A **decision right** is the authority to approve one particular action.

Imagine your manager says, “The budget is approved. Show us a demo on Friday.” Does that include permission to copy customer records into the demo? You have a decision about money. You still need a decision about data.

Here is the same idea in everyday life. A school plans a trip to a museum. The head teacher approves the cost of the bus. That yes puts no child on the bus. Each parent must sign a consent form for their own child. The trip leader sets the safety rules, such as how many adults must travel. On the morning itself, the driver decides whether the bus is safe to leave. Four people each hold a different yes, and none of them can give another person’s.

Customer work has the same shape. Most requests need four kinds of yes, and each kind usually sits with a different person.

| Kind of yes | The question it answers | Who usually holds it | In the school trip |
| --- | --- | --- | --- |
| Money | May we spend time and budget on this? | The **sponsor**, who asked for the work and pays for it | The head teacher |
| Data | May we see or copy these records, and where, and until when? | The **data owner** | Each parent, for their own child |
| Live change | May we change how the running system behaves? | The person who answers for it when it goes wrong | The trip leader who sets the safety rules |
| Each action | Is this one case right to act on, now? | The **operator** who handles the case | The driver, on the morning |

A **live** system is the real one that customers and staff are using right now. A copy made for practice is not live, so a mistake there harms nobody.

**A useful question for your next meeting** is “Who can say yes to this step, and what will they need to see?” Ask it separately for funding, data access and changing a live system.

The word “approved” on its own hides most of what you need to know. Try replacing it with a full sentence that has five parts.

| Part | Question | Example |
| --- | --- | --- |
| Approver | Who is saying yes? | The data owner |
| Person | Who may act? | The trainer |
| Action | What may they do? | Use records in a rehearsal |
| Resource | Which records or which system? | Fictional records |
| Limit | Where, when or how much? | Tuesday’s rehearsal |

Put together, the sentence reads “The data owner permits the trainer to use fictional records for Tuesday’s rehearsal.” You can now test any proposed change against it. Adding another trainer changes the person. Using yesterday’s export, a file of real records copied out of the system, changes the resource. Running on Wednesday changes the limit. Bring just the changed condition back to the approver. The rest of the rehearsal can usually continue within the original agreement.

**Why a customer cares.** A yes from the wrong person does not hold. If you copy real tickets because the sponsor said “approved”, the data owner finds out from a slide, and the pilot loses the trust it needs. Knowing who decides also keeps work moving. When one approver is away, you can still do everything the other approvals allow.

> [!TIP]
> Treat “it’s approved” as the start of a question. Ask “approved by whom, for what, until when?” The answer takes ten seconds and saves a week.

## Scenario

> “Our last payment outage sat in the queue for twelve minutes. We have funding now. Can the software alert an engineer automatically?”

You are the engineer building the pilot for the company from DSC-01, which sells payment tills to shops. The speaker is Kim, the head of support. Your task is to find a faster way to handle tickets while preserving the required human check.

Here is how alerts work today. The support team calls an urgent alert a **page**. An operator must confirm each page before it goes out. The **on-call lead** is responsible for the team of engineers that responds. A false page wakes someone up. A missed page leaves a store unable to take payments.

Kim’s request sounds like one decision. It contains several, and Kim holds only one of them. The constraint is the same as before: there is a demo on Friday. Success this week is a short list that everyone agrees on. It says what can start now, what is on hold, and who follows up on each held item.

### How it works

You get from a request to that list in five steps.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | List the people the change touches | A stakeholder table with each person’s concern |
| 2 | Split the request into separate actions | One row for each thing that would have to happen |
| 3 | Name the kind of yes and the one person who holds it | A decider beside every action |
| 4 | Write each yes you already have as a full sentence | Approvals with a person, action, resource and limit |
| 5 | Sort the actions | Three columns: can start now, on hold, who follows up |

**Step 1 finds the people.** Ask who does the work, who depends on it, who pays and who could be harmed if it goes wrong. People who can block a change are often absent from the first meeting.

**Step 2 splits the request.** “Alert an engineer automatically” needs someone to read tickets, someone to decide which tickets are urgent, and someone to send a page with no human check. Each is a separate action with its own risk.

**Step 3 puts one name beside each action.** If two people both believe they decide, or nobody does, you have found a problem worth raising before any work starts. Ask the sponsor to help settle it.

**Step 4 turns each yes into a sentence** with the five parts from the key idea. A yes that you cannot write as a sentence is a yes you do not have yet.

**Step 5 sorts the work.** For every action you ask the three questions in the diagram.

```mermaid
flowchart TD
    A[One action from the request] --> B{Is one decider named}
    B -->|No| C[Ask the sponsor who decides]
    B -->|Yes| D{Do you have their yes in writing}
    D -->|No| E[On hold and ask that person]
    D -->|Yes| F{Does the action fit every limit}
    F -->|Yes| G[Can start now]
    F -->|No| H[On hold and take back the changed condition]
```

Start at the top with one action. If no single decider is named, ask the sponsor who decides. If a decider is named and you do not have their yes in writing, the action is on hold and you ask that person. If you have their yes, check the action against every limit in it. An action that fits can start now. An action that breaks a limit is on hold, and you take only the changed condition back to the approver.

## Worked example

You will apply the five steps to Kim’s request. Keep a pen handy. Each step asks you to predict before you read on.

### Step 1. Find the people behind the request

These four people work on the same pilot. Before you read the table, guess which of them could approve automatic paging.

| Person | Concern | Decision |
| --- | --- | --- |
| Jo, operator | Two tickets can look identical | Confirms each page after checking the account |
| Kim, sponsor | Stores lose sales while waiting | Funds the rehearsal and owns the target |
| Lee, data owner | Exports can include sensitive text | Permits only a synthetic replay this week |
| Noor, on-call lead | A false page wakes an engineer | Approves live routing rules and requires human review |

Two phrases in the table may be new. **Routing** means deciding where a ticket or an alert goes, so a live routing rule is a rule the real system follows when it sends work to a team. A **synthetic replay** runs invented tickets through the queue as if they were arriving, so nobody’s real data is used.

Notice how the decision changes with the question. Kim asked for automatic paging, and Kim cannot approve it. Noor can, and Noor requires a human review of every page.

### Step 2. Split the request into actions

Kim’s one sentence hides five actions. Cover the last three columns. For each action, name the kind of yes and the person who holds it, then check.

| Action hidden in the request | Kind of yes | Who holds it | Do you have it? |
| --- | --- | --- | --- |
| Spend this week building and rehearsing | Money | Kim | Yes |
| Read real tickets to see which are urgent | Data | Lee | No. Lee permits synthetic tickets only this week |
| Change the rule that marks a ticket urgent | Live change | Noor | No |
| Send a page with no human check | Live change | Noor | No. Noor requires human review |
| Confirm one page for one ticket | Each action | Jo | Yes, one ticket at a time, as today |

Two of the five rows have their yes. The other three wait on Lee and Noor. That is normal at this stage.

### Step 3. Turn the request into a safe trial

Kim’s goal is a shorter wait for stores. Automatic paging is one way to get there. Ask the operator where the time goes before you accept it as the only way.

**You ask Jo** “Where do those twelve minutes go?”

**Jo** “The ticket is buried in the inbox. I can confirm an alert quickly once I see it.”

**You** “Let’s put the oldest waiting tickets at the top and time a rehearsal. You’ll still confirm each alert.”

A **rehearsal** is a practice run on invented tickets. Nothing in the live system changes.

Check that against the numbers from DSC-01. The traced ticket took 14 minutes to reach a first owner. It spent 12 of them unseen in the inbox and 2 in the operator’s hands, which is when Jo confirms the page. Removing the confirmation could save part of those 2 minutes at most. A sorted queue aims at the 12.

The sorted queue also needs no approval that you lack. It reads no real tickets, changes no live rule and keeps Jo’s check.

```mermaid
sequenceDiagram
    participant K as Kim sponsor
    participant Y as You
    participant L as Lee data owner
    participant J as Jo operator
    participant N as Noor on-call lead
    K->>Y: Funds the trial
    Y->>L: May we use tickets this week
    L-->>Y: Synthetic cases only
    Y->>J: Rehearse the sorted queue
    J-->>Y: Timings and confirmed pages
    Y->>N: Rehearsal evidence
    N-->>K: Separate decision on a live trial
```

The diagram shows five parties: Kim, you, Lee, Jo and Noor. Kim funds the trial. You ask Lee whether tickets may be used this week, and Lee answers that only synthetic cases may. You ask Jo to rehearse the sorted queue, and Jo returns the timings and the pages she confirmed. You pass that evidence to Noor. Noor then gives Kim a separate decision about a live trial. Money, data, the rehearsal and the live decision each travel on their own arrow.

### Step 4. Write each approval as a sentence

Fill in the five parts for every yes you have. Leave a gap where a part is missing, because a gap is a question to ask.

| Approver | Permits whom | To do what | With which resource | Within which limit |
| --- | --- | --- | --- | --- |
| Kim | The pilot team | Build and rehearse a queue change | The pilot budget | This week, ending with Friday’s review |
| Lee | Jo and you | Replay tickets in a rehearsal | Synthetic cases only | This week |
| Jo | Herself | Confirm a page | One ticket at a time | After checking the account |
| Noor | Nobody yet | Change live routing | Nothing yet | She wants rehearsal evidence first, and human review stays |

The last row is a refusal with a reason. Write refusals down too. They tell you what evidence the approver wants to see.

### Step 5. Record the decision

| Can start now | Still on hold | Who follows up |
| --- | --- | --- |
| Jo times a sorted queue using fictional tickets. | Reading real tickets or changing live alerts. | Lee reviews the data request. Noor reviews the trial results. |

The sorted queue targets the long wait before anyone opens a ticket. Removing the confirmation step would change a safety rule and might save very little time.

**Optional code check.** You can do this check on paper. Sending a live alert needs three approvals: live data, routing and operator confirmation. Suppose funding and routing are approved. Cross off each needed approval that has been granted. Funding is not on the needed list, so it crosses off nothing. Routing is crossed off. Predict which two remain, then open the code.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. A Python **set** is a collection with no repeats. Subtracting one set from another leaves the items that are only in the first. From the repository root, run `python3 tools/example.py DSC-02`.

If you would like to read the code, these are its pieces.

| Code | What it means |
| --- | --- |
| `required = {...}` | Give the set of three approvals a name. Python ignores anything after `#` |
| `def missing(grants):` | Name a block of steps so it can be run again. `grants` is the set you hand in |
| `"""Return ..."""` | A note for people. It changes nothing |
| `return sorted(required - grants)` | Hand back what is left after the subtraction, as a list in alphabetical order |
| `assert a == b` | Stop with an error unless the two are equal. `[]` is an empty list |
| `print(...)` | Show the result on the screen |

<!-- run-example -->
```python
# The three approvals a live alert needs. Funding is not one of them.
required = {"live data", "routing", "operator confirmation"}


def missing(grants):
    """Return the needed approvals that have not been granted, in alphabetical order."""
    return sorted(required - grants)


assert missing(required) == []                                             # every yes in hand
assert missing({"routing", "live data"}) == ["operator confirmation"]      # Jo still confirms
assert missing({"funding"}) == sorted(required)                            # money alone grants nothing
print(missing({"funding", "routing"}))
```

```text
['live data', 'operator confirmation']
```

</details>

The printed line lists what is still missing after funding and routing: live data and operator confirmation. The third check in the code makes the lesson’s main point. Funding alone leaves all three approvals missing.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Treating a funded project as an approved one | Real tickets appear in Friday’s demo, and Lee learns about it from a slide. | Ask for each kind of yes separately: money, data and live change. |
| Asking the most senior person for every yes | Kim says yes to data she does not own. The approval collapses when Lee hears of it. | Ask “who decides this?” first. Then ask that person. |
| Stretching an approval to a new person, place or date | A second operator joins, or the files leave the room, and the work is no longer covered. | Take only the changed condition back to the approver. |
| Removing a human check because the design was approved | A one-time design approval cannot check tonight’s ticket. A false page wakes an engineer. | Keep the check on each case until its owner removes it in writing. |
| Treating an absent approver as a full stop | The pilot idles for a week. | Find the named delegate, and do the work that today’s approvals allow. |

## Field case

### When an approval has an expiry date

Lee sends a signed note for the fictional support pilot.

> “Jo may review 20 redacted tickets in the training room on Tuesday. Keep the files there. Delete the working copy before leaving.”

**Redaction** removes sensitive details from a copy. Kim asks you to send the team a screenshot for Friday’s meeting. It would save another trip to the training room. Jo can hide the customer names, but the image still includes ticket subjects and store numbers.

Write a **decision log**, a short record of the permission, its limits and the next unresolved question. Read the note as a set of conditions that must all hold together.

| Proposed use | Decision | Reason |
| --- | --- | --- |
| Jo reviews the redacted set on Tuesday in the room | Proceed | Matches the named user, place and date |
| Engineer downloads the same rows | Hold | Another person and location |
| Kim shares the screenshot on Friday | Hold | The screenshot carries ticket data beyond the approved session |

You can still show the layout using invented values. Ask Lee separately whether a summary with no ticket details can leave the room. Record the answer and the deletion check alongside the decision.

**A delegate replies** “A count is fine.” The slide lists one outage in a named two-person store. What would you send?

<details>
<summary>Check the proposed slide</summary>

Keep the slide back. A tiny group can make a person identifiable from context. Confirm the delegate’s authority and ask whether a combined count across stores is allowed. Use invented counts with a clear label until the scope is settled.

</details>

## Practice

### 1. Basic · Match a request to its owner

You can ask one person each question. Who would you ask for permission to read real tickets? Who decides whether to change the routing rule? Who presses the final confirmation button?

Try answering with people’s names before looking back at the table.

<details>
<summary>Check your answer</summary>

Lee decides on data access. Noor decides on the routing rule. Jo confirms an individual alert. Kim can fund and prioritize the work but cannot grant those three permissions.

</details>

### 2. Intermediate · Write the message you would send today

Noor approves the routing design. Lee is unavailable. Kim wants a progress update in five minutes.

1. Write one sentence naming what Jo can test now.
2. Write one sentence naming the blocked action and why it matters.
3. Ask the right person for a decision. Include a fallback if they are away.

Use this sentence starter if you get stuck. “We can show [demo] by Friday. Before we [action], we need [decision] from [owner].”

<details>
<summary>Check the decision</summary>

“Jo can rehearse the sorted queue with fictional tickets by Friday. We’ll keep real records out of the demo until data access is approved. Kim, can you help us find Lee’s authorized delegate so we can schedule a supervised test?”

Check that your message gives a next step, keeps human confirmation and names the missing approval.

</details>

### 3. Advanced · Audit next week’s plan against the decision log

The rehearsal went well, and the team has a plan for the week of Monday 16 March. Before anyone starts, you check each planned action against the decision log. Everything here is fictional. Work on paper. A Python version is in the answer if you want it.

The decision log on Friday 13 March:

| Entry | Approver | Permits | Action and resource | Limits | Valid until |
| --- | --- | --- | --- | --- | --- |
| D1 | Kim, sponsor | The pilot team | Spend hours from the pilot budget | 40 hours in total. 28 are used | Friday 27 March |
| D2 | Lee, data owner | Jo | Review 20 redacted tickets | Training room only. Delete the working copy | Tuesday 10 March |
| D3 | Noor, on-call lead | Jo | Use the sorted view, oldest tickets first, on the live queue | Day shift only. Jo confirms every page | Friday 20 March |
| D4 | Ravi, Lee’s delegate | The pilot team | Share counts combined across all stores | No store named. No count under 10 | Friday 20 March |
| D5 | Noor, on-call lead | Nobody | Automatic paging | Refused until a supervised trial has been reviewed | No end date |

Lee is on leave from 9 to 20 March. Lee’s note of delegation says Ravi may decide “requests to share summaries” and nothing else.

The plan:

| Action | Day | What is proposed |
| --- | --- | --- |
| A | Wednesday 18 March | Jo uses the sorted view on the day shift and confirms each page. |
| B | Wednesday 18 March | Sam, a second operator, uses the sorted view on the night shift. |
| C | Monday 16 March | You export 200 real tickets to your laptop to count a better baseline. |
| D | Thursday 19 March | Kim shows a slide: “63 urgent tickets across all stores, 41 owned within ten minutes.” |
| E | Thursday 19 March | Kim adds a second slide: “Store 114 had 3 outages.” |
| F | Friday 20 March | Automatic paging is switched on for payment outages only, as a one-day trial. |
| G | Tuesday 17 March | The team spends 12 more hours building a timing sheet. |

Hand in three things.

1. For each action, write Proceed or Hold and the log entry that decides it.
2. For each Hold, name the one person to ask and what changed or is missing.
3. Write a message of at most four sentences to Kim. Say what starts, what waits and what you need from her.

<details>
<summary>Compare with a worked solution</summary>

**Three actions proceed and four are on hold.**

| Action | Decision | Entry | Reason | Who to ask |
| --- | --- | --- | --- | --- |
| A | Proceed | D3 | Jo, the sorted view, the day shift, before 20 March, and she confirms each page. Every limit holds. | Nobody |
| B | Hold | D3 | The person and the shift both changed. D3 names Jo on the day shift. | Noor |
| C | Hold | None | No entry covers real tickets, you or a laptop. D2 covered Jo, 20 redacted tickets and one room, and it ended on 10 March. | Lee, after 20 March. Ravi’s delegation covers summaries only, so Ravi cannot grant this. |
| D | Proceed | D4 | The counts are combined, no store is named, and 63 and 41 are both at least 10. | Nobody |
| E | Hold | D4 | The slide names a store, and the count of 3 is under 10. Either one breaks the limit. | Ravi, who can decide about summaries. Expect a no. |
| F | Hold | D5 | Noor refused automatic paging until a supervised trial has been reviewed. Funding does not change that, and “one day only” is still automatic paging. | Noor, after the supervised trial |
| G | Proceed | D1 | 28 + 12 = 40 hours, which is exactly the limit, and 17 March is before 27 March. One hour more would need Kim’s yes. | Nobody |

**One possible message to Kim.** “Next week Jo runs the sorted view on Wednesday’s day shift, we finish the timing sheet, and your combined-count slide is cleared. Three things wait for a decision: a second operator on nights needs Noor, real tickets need Lee when she is back on the 23rd, and the store-level slide needs Ravi and is likely to be refused. Automatic paging stays off until Noor has reviewed a supervised trial. Can you ask Noor today whether Sam may join on nights?”

**How to check yourself.** A correct answer has A, D and G as Proceed and B, C, E and F as Hold. If you let B proceed, you stretched D3 to a new person. If you let C proceed, you read D2 as still alive or read Ravi’s delegation as wider than it is. If you put G on hold, recheck the sum: the limit is 40 and exactly 40 is inside it. If you let F proceed because it is small, note that D5 has no size limit to fit inside.

A reviewer would look for three things. Every decision cites a log entry. Every hold names one person. Nothing in the message to Kim promises an action that is on hold.

This optional Python version encodes the log and prints the same seven decisions. It was run as shown. The year is there only so that the dates compare correctly.

Reading it is optional. The guide teaches Python from the start in [ENG-02](../ENG-02/README.md). These pieces go beyond that lesson’s worked example.

| Code | What it means |
| --- | --- |
| `LOG = {"D1": {...}, ...}` | Named entries, each holding named fields. `grant["until"]` looks up one field |
| `date(2026, 3, 27)` | 27 March 2026. A later date counts as larger, so `day > grant["until"]` means the approval has expired |
| `for key, grant in LOG.items():` | Go through the log, taking each entry’s name with its contents |
| `!=` and `continue` | `!=` is true when two values differ. `continue` skips to the next entry |
| `f"hold: {key} has expired"` | Text with a value filled in where the braces are |
| `for name, *action in PLAN:` | Take the first value of each row as `name` and collect the rest in `action` |
| `check(*action)` | Hand over those values as separate inputs |

```python
from datetime import date

# One row per written approval: who may act, on what, within which limit, until which day.
LOG = {
    "D1": {"who": {"team"}, "action": "spend hours", "resource": "pilot budget", "limit": 40, "until": date(2026, 3, 27)},
    "D2": {"who": {"Jo"}, "action": "review", "resource": "redacted tickets", "limit": "training room", "until": date(2026, 3, 10)},
    "D3": {"who": {"Jo"}, "action": "use sorted view", "resource": "live queue", "limit": "day shift", "until": date(2026, 3, 20)},
    "D4": {"who": {"team"}, "action": "share", "resource": "combined counts", "limit": 10, "until": date(2026, 3, 20)},
}
REFUSED = {"automatic paging": "D5"}


def check(day, who, action, resource, detail):
    """Return 'proceed' with the entry that covers the action, or 'hold' with the first reason."""
    if action in REFUSED:
        return f"hold: refused in {REFUSED[action]}"
    for key, grant in LOG.items():
        if grant["action"] != action or grant["resource"] != resource:
            continue
        if who not in grant["who"]:
            return f"hold: {key} names a different person"
        if day > grant["until"]:
            return f"hold: {key} has expired"
        if action == "spend hours" and detail > grant["limit"]:
            return f"hold: {key} allows {grant['limit']} hours"
        if action == "use sorted view" and detail != grant["limit"]:
            return f"hold: {key} covers the {grant['limit']} only"
        if action == "share" and detail < grant["limit"]:
            return f"hold: {key} needs every count to be at least {grant['limit']}"
        return f"proceed under {key}"
    return "hold: no entry covers this"


PLAN = [
    ("A", date(2026, 3, 18), "Jo", "use sorted view", "live queue", "day shift"),
    ("B", date(2026, 3, 18), "Sam", "use sorted view", "live queue", "night shift"),
    ("C", date(2026, 3, 16), "team", "export", "real tickets", 200),
    ("D", date(2026, 3, 19), "team", "share", "combined counts", 41),
    ("E", date(2026, 3, 19), "team", "share", "combined counts", 3),
    ("F", date(2026, 3, 20), "team", "automatic paging", "live routing", None),
    ("G", date(2026, 3, 17), "team", "spend hours", "pilot budget", 28 + 12),
]
for name, *action in PLAN:
    print(name, check(*action))
```

```text
A proceed under D3
B hold: D3 names a different person
C hold: no entry covers this
D proceed under D4
E hold: D4 needs every count to be at least 10
F hold: refused in D5
G proceed under D1
```

The script checks the smaller count on each slide. It cannot see that slide E also names a store. A person reading the slide still has to make that call.

</details>

## Quiz

1. A sponsor funds the trial. Which action is already covered by that decision?
   - A. Read live customer records
   - B. Spend the approved budget on the agreed trial
   - C. Remove the human confirmation step

2. Lee approves live data and Noor approves routing. A new urgent ticket arrives. What is still required?
   - A. Jo, the operator, confirms the alert for that ticket
   - B. Kim, the sponsor, approves the same budget again
   - C. Lee approves the routing logic

3. Your data owner is on leave. Which plan keeps the project moving within its permissions?
   - A. Ask the project sponsor to approve live data as part of the existing budget
   - B. Limit the live export to five records while waiting for permission
   - C. Rehearse with approved fictional cases and locate the delegated approver

<details>
<summary>Answers and explanations</summary>

1. **B** — The sponsor controls the budget. Access and alerting rules have separate owners.
2. **A** — The operator checks each alert. A one-time design approval cannot replace that check.
3. **C** — The rehearsal can proceed without real data. A named delegate can resolve the remaining decision.

</details>

## Interview

**Give a 90-second answer, then score it · 3 minutes.** “Why can’t we go live today?”

Give yourself one point for each observable behavior.

- You name the blocked decision in plain words, such as reading real tickets or sending pages with no check.
- You identify the one person who owns that decision.
- You preserve the human review of each page.
- You propose useful work that today’s approvals allow.

Repeat until you can score four without reading.

## Handoff

After the meeting, send one short note to the three people who act next. A good handoff gives the customer an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “Jo, rehearse sorting on fictional tickets. Record urgent waits for Noor. Kim will request Lee’s access decision before we schedule a live test. Until Lee and Noor have both said yes, nothing reads real tickets and every page still needs Jo’s confirmation.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | Jo rehearses the sorted queue and records how long urgent tickets wait. |
| Limitation | Fictional tickets only. No real tickets and no unconfirmed pages. |
| Next action | Kim requests Lee’s access decision. Noor receives the urgent waits. |
| Owner | Lee decides on data. Noor decides on a live test. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

A real project has the same four kinds of yes, spread across more people.

| | In this lesson | On a real project |
| --- | --- | --- |
| People | Four, all named in one table | A dozen or more, including security, legal, purchasing and IT operations |
| Approvals | A sentence in a note | Tickets, signed forms and meeting minutes in several systems |
| Timing | Ask today, hear today | Some approvals come from a board that meets weekly or monthly |
| Change | The same four people all week | People change roles, go on leave and hand over to delegates |
| Record | A three-column table | A decision log that the whole team can read |

**Start with a stakeholder map.** Priyanka Vergadia’s public template has one row per person and six columns: the person, their role, what they win, what they fear, their stance today, and who talks to them and when. Role means what the person does to the project: decides, pays, does the work or can block. Her note says projects usually die on “does the work” and “can block”, so fill those rows even if you have never met the people.

**Teams use a few standard formats for decision rights.** All of them name one person who decides.

| Format | What it records | Where it puts the single decider |
| --- | --- | --- |
| RACI chart | For each task: who is Responsible, Accountable, Consulted and Informed | Atlassian’s guide says to check for exactly one accountable person per task |
| DACI | For one decision: a Driver, an Approver, Contributors and the Informed | Atlassian’s play defines the Approver as the one person who makes the decision |
| DRI | One directly responsible individual for a project or decision | GitLab’s handbook gives the DRI the final decision and asks them to consult others |

Customers use their own names for these roles. The U.S. Digital Services Playbook asks for a single product owner. The GOV.UK Service Manual says a service owner must have the decision-making authority to deliver on all aspects of a project. The U.S. standards body NIST calls the data owner an information owner. Learn the customer’s word and use it.

**Habits that hold up.** Write each approval into the log on the day you get it. Record refusals and their reasons. When an approver names a delegate, ask what the delegate may decide and until when. Check the log again whenever a person, a place, a date or a data set changes.

An approval can lapse without anyone noticing.

```mermaid
stateDiagram-v2
    [*] --> Requested
    Requested --> Granted: Yes in writing
    Requested --> Refused: No with a reason
    Granted --> InUse: Work starts
    InUse --> Requested: A condition changes
    InUse --> Expired: End date passes
    InUse --> Revoked: Withdrawn
    Refused --> Requested: New evidence
    Expired --> [*]
    Revoked --> [*]
```

An approval starts as Requested. The approver grants it in writing or refuses it with a reason. A granted approval is in use once work starts inside its limits. From there, a changed person, place, date or resource sends you back to request again. The end date can pass, which leaves it Expired, or the approver can withdraw it, which leaves it Revoked. A refusal can be requested again when you have new evidence.

The simple version in this lesson breaks in five places.

- **The chart and the real authority differ.** Ask “who would have to be comfortable with this?” as well as “who signs?”
- **Two people believe they own the same decision.** Ask the sponsor to name the decider, and write the answer down.
- **Some approvals have a calendar.** A change board is a group that reviews proposed changes to live systems. One that meets on Thursdays decides on Thursdays. [ENV-02](../ENV-02/README.md) teaches you to order access requests by how long each takes to grant, and [REG-02](../REG-02/README.md) covers change windows.
- **A data owner’s yes has outer limits.** Law, contracts and policy can restrict what a data owner may permit. The customer’s legal or compliance team decides those questions. [SEC-01](../SEC-01/README.md) teaches how to classify the data you are asking about.
- **Software starts taking actions.** When a system can act for a person, each kind of action needs its own approver. [AGT-07](../AGT-07/README.md) teaches you to set that level of autonomy.

> [!WARNING]
> A spoken yes in a corridor is not in the log. Send a two-line message that repeats what you heard and ask for a reply. Until the reply comes, the action stays on hold.

### A real case

On 1 October 2013 the U.S. government opened HealthCare.gov, a website where people could buy health insurance under a new law. Outages began within two hours, and only six people managed to submit an application and select a plan that day. The inspector general of the Department of Health and Human Services published a [case study](https://oig.hhs.gov/reports/all/2016/healthcaregov-case-study-of-cms-management-of-the-federal-marketplace) of the project’s management in February 2016. It names the absence of clear leadership as the most critical problem, one that delayed decisions and left tasks unclear. The agency running the project, the Centers for Medicare & Medicaid Services (CMS), had no single official below its Administrator who was responsible for the insurance marketplace in the early years. When investigators asked who led the project, several staff named posts that were unfilled, and staff named four different divisions as the lead. In December 2011 a technical official complained that there was no single leader to make decisions and sign off the business requirements. CMS received 18 documented warnings between July 2011 and July 2013. After the launch, CMS put its staff and contractors into one team and hired a company as systems integrator to coordinate the technical work. The share of time the site was working rose from 42 percent in early November 2013 to over 90 percent by the end of that month. The first of the report’s ten lessons is to assign clear project leadership.

Take two things from it. The question that official raised in 2011, who can sign this off, is the one this lesson teaches you to ask in the first meeting. And a warning helps only when it reaches someone with the authority to act on it, so find out who that is before you need them. The same launch also left insurers with missing enrollment files, which [INT-08](../INT-08/README.md#go-deeper) covers.

### Project task

Allow 60 to 90 minutes. You need a text editor, and a spreadsheet or Python for the last step.

The head of customer services at a fictional library service, Fernhill Libraries, tells you, “The grant money has arrived. Can the system text members automatically when a reserved book is ready?” You may invent every detail.

1. **Build the basic version.** Draw a stakeholder map with at least five people. Include someone who does the work at a branch, the keeper of members’ phone numbers, the person who runs the library’s computer system and someone who speaks for members under 16. Give each a concern. Then split the request into at least five actions, with the kind of yes and one decider beside each.
   **Check.** Every action has exactly one named decider. At least one row is a person who does the work and at least one is a person who can block it. A friend who reads only your tables can say whom to ask about three different actions.
2. **Extend it.** Write a decision log with six entries as full sentences: approver, person, action, resource, limit and end date. Make at least one entry a refusal. Then write a plan of eight actions for next week and sort it into can start now, on hold and who follows up. Finish with a message to the sponsor of at most four sentences.
   **Check.** Every hold names one person and one changed condition. At least one useful action can start today. The message promises nothing that is on hold.
3. **Harden it.** Add trouble. One approver goes on leave and names a delegate whose authority covers only part of what you need. One approval expires mid-week. Two people claim the same decision. The sponsor says, “Just do it, I’ll take responsibility.” Put the log into a spreadsheet or a small file, and write a formula or short script that lists the entries expired on a date you choose.
   **Check.** For each of the four troubles, your log shows the decision, the reason and the next question. Running the check for a date one week later flags the expired entry. No action in your plan depends on a spoken yes.

Keep the log format. In the last portfolio project, [CAP-05](../CAP-05/README.md), an agent may take one action only after a named approver says yes.

### Keep learning

- [Stakeholder map template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/stakeholder-map.md) from Priyanka Vergadia’s FDE cookbook. Copy the six columns for your project task and read the two notes under the table. Suits a Basic reader.
- [Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md) of the U.S. Digital Services Playbook. A five-item checklist and three key questions about one accountable owner. Suits a Basic reader.
- [DACI: a decision-making framework](https://www.atlassian.com/team-playbook/plays/daci) in the Atlassian Team Playbook. A step-by-step session for one decision that has many voices and no owner. Suits a Basic or Intermediate reader.
- [Directly Responsible Individuals](https://handbook.gitlab.com/handbook/people-group/directly-responsible-individuals/) in the GitLab Handbook. Shows how one company writes down that a single person decides and still consults others. Suits an Intermediate reader.
- [HealthCare.gov: Case Study of CMS Management of the Federal Marketplace](https://oig.hhs.gov/reports/all/2016/healthcaregov-case-study-of-cms-management-of-the-federal-marketplace). Read the summary and the ten lessons, then the chapter on preparation and development for how unclear authority looked from the inside. Suits an Advanced reader.

## Sources

- [Vergadia’s stakeholder map](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/stakeholder-map.md#L3-L12) prompts questions about incentives and who can block progress. Its six columns and two notes are quoted under Go deeper.
- [U.S. Digital Services Playbook, Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md#key-questions) explains the authority needed by an accountable product owner.
- [HHS Office of Inspector General, HealthCare.gov: Case Study of CMS Management of the Federal Marketplace](https://oig.hhs.gov/reports/all/2016/healthcaregov-case-study-of-cms-management-of-the-federal-marketplace), report OEI-06-14-00350, February 2016, gives the launch-day figures, the leadership findings, the 18 warnings, the recovery figures and the ten lessons.
- [Atlassian Team Playbook, DACI](https://www.atlassian.com/team-playbook/plays/daci) defines the Driver, the single Approver, Contributors and the Informed. Opened 25 December 2026.
- [Atlassian, Understanding and using RACI charts](https://www.atlassian.com/work-management/project-management/raci-chart) defines the four RACI roles and advises exactly one accountable person per task. Opened 25 December 2026.
- [GitLab Handbook, Directly Responsible Individuals](https://handbook.gitlab.com/handbook/people-group/directly-responsible-individuals/) says the DRI has final decision-making power and should consult relevant stakeholders. Opened 25 December 2026.
- [GOV.UK Service Manual, What each role does in a service team](https://www.gov.uk/service-manual/the-team/what-each-role-does-in-service-team) states the service owner’s decision-making authority. Page last updated 6 November 2023.
- [NIST Computer Security Resource Center glossary, information owner](https://csrc.nist.gov/glossary/term/information_owner) gives the definition paraphrased under Go deeper.
- [The Python Tutorial, Sets](https://docs.python.org/3/tutorial/datastructures.html#sets) covers the set subtraction used in the optional example.

---

[← Turn a vague request into a pilot](../DSC-01/README.md) · [Discovery and scope](../../topics/DSC.md) · [Workflow observation and decomposition →](../DSC-03/README.md)
