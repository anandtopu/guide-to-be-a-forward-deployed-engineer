# FLD-02 · Pilot rollout and adoption

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 2 of 8

**45 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [DSC-05](../DSC-05/README.md), [FLD-01](../FLD-01/README.md), [EVA-01](../EVA-01/README.md)

**Goal.** Measure who actually uses a feature and whether it improves work compared with a similar group.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a field exercise with arithmetic. You will plan a one-week trial, count who used a new screen and work out how much of an improvement belongs to the screen. You need paper or a spreadsheet. The Python example is optional.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Read a written trial agreement and say what would count as success, as in [DSC-05](../DSC-05/README.md#worked-example).
- Run a task with a participant and record whether they finished unaided, as in [FLD-01](../FLD-01/README.md#worked-example).
- Compare two options on the same cases and read the results from a table, as in [EVA-01](../EVA-01/README.md#worked-example).
- Turn a count into a percentage and find a mean. If either feels rusty, read [Introduction to Percents](https://www.mathsisfun.com/percentage.html) and [How to Find the Mean](https://www.mathsisfun.com/mean.html) first.
- Optional. Run one command in a terminal for the Python check. [ENG-01](../ENG-01/README.md) teaches that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Roster.** The list of people eligible for the trial, fixed before it starts. New in this lesson.
- **Offered group.** The people who are given the new feature. Some of them will not use it, and they still belong to this group. New in this lesson.
- **Holdout.** The people who keep working the existing way during the trial, so that you have something to compare with. New in this lesson.
- **Random draw.** Choosing people by chance, such as names from a hat, so that nobody’s judgment decides who gets the feature. New in this lesson.
- **Adoption (of a feature).** The fraction of the offered group who did a real, useful action with the feature in a stated period. New in this lesson.
- **Retention (users).** The fraction of one period’s users who used the feature again in a later period. New in this lesson.
- **Baseline.** The number you measure before you change anything. Taught in [DSC-01](../DSC-01/README.md).
- **Denominator.** The bottom number of a fraction. Here it is the count of all the people you are judging. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. Ten people were given a tool. Six of them used it. What percentage is that?</summary>

60%. Divide 6 by 10 to get 0.6, then multiply by 100. If you missed it, read the percentage primer linked above.

</details>

<details>
<summary>2. In EVA-01 both routers were scored on the same twelve tickets. Why not give each router its own tickets?</summary>

With different tickets, a difference in scores could come from the tickets. The same cases leave the router as the only thing that changed. This lesson meets the same problem with people. If the idea is new, work through [EVA-01](../EVA-01/README.md#worked-example).

</details>

**Pick your path.** New to trials with a comparison group: read in order. Have run a pilot before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

The people who try a new tool first may already be faster than their teammates. Comparing those two groups can exaggerate the tool’s contribution. A **holdout** continues using the existing process during the experiment.

Suppose everyone gets a faster laptop during the trial. Both groups might finish reviews sooner. Subtracting the holdout’s improvement gives a better estimate of the change associated with the new tool.

Here is the same idea in a garden. You try a new plant food on half of your tomato plants. A sunny week follows and every plant grows. If you measure only the fed plants, you will credit the food with what the sun did. The unfed plants show you what the sun did alone. The difference between the two halves is the part you can fairly give to the food. And if you had fed only the plants that already looked strongest, you could not trust the comparison at all.

Ask two questions before counting results.

- **Who got the offer?** If operations chooses its fastest reviewers, the groups differ from the outset. A **random draw** gives each eligible person a known chance of joining the trial.
- **Who actually used it?** Pick an action that shows the feature did useful work, such as completing a review. Measure usage separately. Keeping everyone who received the offer in the outcome comparison captures the cost of poor uptake.

That last sentence deserves a second look. Suppose ten people are offered a tool and only two use it. Those two might be much faster. The customer, however, pays for and supports the tool for all ten. The honest result for the customer is the change across all ten, including the eight who ignored it.

A trial produces four numbers. Each one answers a different question, and each has its own denominator.

| Number | Question it answers | Top of the fraction | Bottom of the fraction |
| --- | --- | --- | --- |
| Adoption | Did the people we offered it to use it for real work? | People offered who completed a real task with it this period | Everyone offered |
| Retention | Did the people who used it come back? | Earlier users who used it again in a later period | The earlier users |
| Reach | How many have tried it at all so far? | People offered who have used it in any period | Everyone offered |
| Relative gain | How much of the improvement belongs to the feature? | The offered group’s change minus the holdout’s change | Not a fraction. It is a difference of two changes |

Check whether the groups share work. If trial users pass difficult cases to the holdout, their times can improve at their teammates’ expense.

**Why a customer cares.** A sponsor has to decide whether to pay for a rollout to everyone. “People logged in” and “it felt faster” cannot support that decision. A number with a comparison behind it can, and it also protects the sponsor from buying an improvement that the new laptops delivered.

> [!NOTE]
> A holdout is temporary and it is fair to say so. The people in it are not being denied anything permanently. They work as they did last week, for a fixed period, so that everyone learns whether the change is worth having.

## Scenario

A new queue view is available to 20 eligible reviewers. Ten are randomly offered it. The other ten keep the old view as a **holdout**, a comparison group observed during the same week. The sponsor wants to know whether reviewers use it and whether work finishes faster. A login alone answers neither question.

The customer is a company whose reviewers check insurance claims. Each claim arrives as a case in a queue. A **queue view** is the screen that lists waiting cases. The new view sorts and groups them differently, and the product team believes it will shorten the time a reviewer spends on each case.

The sponsor has a different plan for the trial, and your first job is a short conversation.

> **Sponsor** “Give it to Mina’s team. They are our best reviewers. We will see the difference in a week.”
>
> **You** “If the best team gets it, we will not know whether the view or the team made the difference. Can we draw ten names from the whole roster? Mina’s people have the same chance as everyone else.”
>
> **Sponsor** “And the other ten?”
>
> **You** “They carry on as they do now, for one week. They are our comparison. If the view helps, everyone gets it afterwards.”

Four people have a stake in the trial.

| Person | What they want | What you need from them |
| --- | --- | --- |
| Operations sponsor | A yes or no on rolling out to all reviewers | Agreement on the roster, the draw and the decision date |
| Shift lead | A quiet week with no lost cases | The roster, and a daily look at the stop rule |
| Reviewers | To do their cases without being slowed down | An honest try, and the freedom to switch back |
| You | A result you can defend | Event records and handling times for both groups |

The constraints are one week, no change to staffing, and a switch back to the old view for anyone who wants it. Success for the week is a short report with adoption, the change in handling time for both groups, and a recommendation.

### How it works

A measured rollout has six steps. The first three happen before anyone sees the feature.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Fix the roster | A dated list of 20 eligible reviewers |
| 2 | Draw at random | Ten offered, ten held out |
| 3 | Launch with training and a way back | An invitation, one sample case and a Classic switch |
| 4 | Count adoption | Unique offered people who completed real work in the new view |
| 5 | Compare changes for everyone in each group | Two before-and-after changes and their difference |
| 6 | Report with denominators and limits | A table the sponsor can check |

**Step 1 fixes the roster because a moving denominator hides failure.** If people can be added or dropped during the week, someone will be tempted to drop the ones who never used it.

**Step 2 uses chance because chance has no favourites.** Write the 20 names on slips and draw ten in front of the shift lead, or use a short script with a recorded **seed**, the starting number that makes a random draw come out the same way each time, so that anyone can repeat it.

**Step 3 gives people a way back.** A reviewer who feels trapped in a new screen will resent it. A reviewer who can switch back will tell you why they did, which is the most useful feedback you can get.

**Steps 4 to 6 count, compare and report.** You count people, so one keen reviewer who completes fifty cases is one adopter. You compare all the work each group did, in either view. You put every number next to its denominator. The worked example does each with real values.

```mermaid
flowchart TD
    A[20 eligible reviewers] --> B[10 offered view]
    A --> C[10 continue usual work]
    B --> D[Count unique completed tasks by user]
    D --> E[Compare weekly outcomes]
    C --> E
```

The diagram starts with 20 eligible reviewers and splits them in two. Ten are offered the new view and ten continue their usual work. For the offered ten, you count unique reviewers who completed tasks. Both groups then feed the same comparison of weekly outcomes.

## Worked example

You will plan week one, count adoption from a list of events and work out the relative gain.

### Step 1. Write the rollout plan

Put the plan on one page, so the sponsor and the shift lead agree to the same thing. It fixes the roster before launch, and it keeps people who decline in the offered group for the outcome comparison.

| Part | Week-one plan, filled in |
| --- | --- |
| Who is eligible | The 20 reviewers on the day-shift roster dated the Friday before. Nobody is added during the trial. |
| Who is offered the view | Ten names drawn at random from the roster in front of the shift lead. The other ten are the holdout. |
| Dates | Monday to Friday of week one. The baseline is the week before. |
| Training | One sample review in the new view on Monday morning. Ten minutes. |
| Way back | A Classic switch at the top of the screen. No approval is needed to use it. |
| What counts as use | Completing at least one real review in the new view during the week. Logins and practice cases do not count. |
| Outcome | Mean minutes per case over all real cases each group completed, in either view. |
| Stop rule | A case goes missing from any queue. The shift lead switches everyone to Classic and tells you. |
| Who decides | The operations sponsor, on the Monday after. |
| What we report | Adoption, minutes per case for both groups, errors and opt-outs, each with its denominator. |

To keep the arithmetic readable, call the offered reviewers R0 to R9 and the holdout R10 to R19.

```mermaid
sequenceDiagram
    participant Y as You
    participant O as Offered ten
    participant H as Holdout ten
    participant S as Sponsor
    Y->>O: Invitation with a way back to Classic
    Y->>H: Notice that Classic stays for one week
    O-->>Y: Reviews completed in either view
    H-->>Y: Reviews completed in Classic
    Y->>S: Adoption and both changes with denominators
```

The diagram shows you, the offered ten, the holdout ten and the sponsor. You send the offered group an invitation that explains the way back to Classic. You tell the holdout that Classic stays for one week. Both groups do their reviews, and the records of that work come back to you. You then give the sponsor adoption and both groups’ changes, each with its denominator.

### Step 2. Count adoption

Define adoption as the fraction offered who complete at least one review in the new view this week. Count unique reviewers. Verify that all events belong to the roster and the week.

At the end of week one the system exports every review completed in the new view.

| Event | Reviewer | Day | Case | View |
| ---: | --- | --- | --- | --- |
| 1 | R0 | Monday | Real | New |
| 2 | R1 | Monday | Real | New |
| 3 | R1 | Tuesday | Real | New |
| 4 | R2 | Tuesday | Real | New |
| 5 | R3 | Wednesday | Real | New |
| 6 | 23 | Wednesday | Real | New |
| 7 | R4 | Thursday | Real | New |
| 8 | R5 | Friday | Real | New |

Before you read on, predict the adoption percentage.

Work through it in three passes.

1. **Check every row against the roster.** Event 6 has reviewer 23. The roster runs from R0 to R19, so 23 is not on it. It might be a test account or someone outside the trial. Set the row aside and flag it for investigation. It counts toward nothing until someone explains it.
2. **List the reviewers.** Seven completions remain, from reviewers 0, 1, 1, 2, 3, 4 and 5.
3. **Count each person once.** Reviewer 1 appears twice. That is six different people.

Six of the ten people offered the view completed real work in it. Adoption is 6 ÷ 10 = **60%**.

The other four are R6 to R9. Two of them tried the view on Monday and switched back before finishing a case. Two never opened it. All four stay in the denominator.

Three tempting wrong answers are worth naming, because each has a cause.

| Wrong answer | How you get it | What went wrong |
| --- | --- | --- |
| 70% | 7 completions ÷ 10 | You counted actions, and reviewer 1 was counted twice |
| 100% | 6 users ÷ 6 users | You dropped everyone who did not use it |
| 30% | 6 users ÷ 20 on the roster | You included the holdout, who were never offered it |

### Step 3. Compare the changes

Compare changes in mean minutes per case, calculated over **all** work in each group. Use the same mix of cases if possible. These times are illustrative.

| Group | Week before | Week one | Change |
| --- | ---: | ---: | --- |
| Offered, all ten reviewers | 9 minutes | 6 minutes | 3 minutes faster |
| Holdout, all ten reviewers | 8 minutes | 7 minutes | 1 minute faster |

The offered group saved three minutes and the holdout saved one. Something other than the view made the holdout faster. Perhaps the week had easier cases, or a slow system was fixed. Whatever it was, it reached both groups. Subtract it.

Relative gain = 3 − 1 = **2 minutes per case**.

```mermaid
xychart-beta
    title "Mean minutes per case"
    x-axis ["Week before", "Week one"]
    y-axis "Minutes" 0 --> 10
    line "Offered group" [9, 6]
    line "Holdout" [8, 7]
```

The chart has two lines across two points in time. The offered group’s line falls from 9 minutes to 6. The holdout’s line falls from 8 minutes to 7. Both slope down, and the offered line is steeper. The relative gain is the extra steepness: 3 minutes of fall against 1.

Notice two things about the table.

The groups did not start level. The offered group averaged 9 minutes in the week before and the holdout 8. A random draw with ten people per group often leaves a gap like that. This is the reason you compare changes. If you compared week-one levels alone, 6 against 7, you would report a gain of 1 minute and miss half of it.

The offered row includes R6 to R9, who worked in Classic all week. If the view is good and four people ignored it, the 3-minute change already reflects that. A rollout to everyone will meet the same reluctance.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. It repeats both calculations. `offered` is the set of reviewer numbers 0 to 9. `intersection` keeps only the completions that belong to that set and counts each person once, which is how the unknown reviewer 23 drops out. From the repository root, run `python3 tools/example.py FLD-02`.

If you would like to read the code, [ENG-02](../ENG-02/README.md) explains functions, lists and `assert`. These pieces are new.

| Code | What it means |
| --- | --- |
| `set(range(10))` | `range(10)` gives the numbers 0 to 9. A **set** holds each value once |
| `before, after = (9, 8), (6, 7)` | Name two pairs in one line. `before[0]` is the first number of the first pair |
| `f"{...:.0%} adopted"` | An **f-string**. Python replaces the part in braces with its value, and `:.0%` shows a whole percentage |

<!-- run-example -->
```python
offered = set(range(10))  # reviewers 0 to 9 were offered the view


def adoption(completed):
    """Share of the offered group with at least one completion."""
    return len(offered.intersection(completed)) / len(offered)


assert adoption([]) == 0             # nobody used it
assert adoption([1, 1, 23]) == 0.1   # one real person, counted once; 23 is unknown
before, after = (9, 8), (6, 7)       # mean minutes: (offered, holdout)
saving = (before[0] - after[0]) - (before[1] - after[1])
print(f"{adoption([0,1,1,2,3,4,5]):.0%} adopted, {saving} min relative gain")
```

```text
60% adopted, 2 min relative gain
```

</details>

### Step 4. Say what the week allows

Sort what you know before you speak to the sponsor.

| Kind of statement | What you can say |
| --- | --- |
| Fact | 6 of the 10 reviewers offered the view completed at least one real review in it. Two tried it and switched back. Two never opened it. |
| Estimate | The offered group’s handling time fell by 3 minutes per case and the holdout’s by 1, so about 2 minutes per case is associated with the view. |
| Open question | One event came from an ID that is not on the roster. |
| What it cannot show | Ten people a side for one week is a small sample. A few long cases can move a mean. Week one may include the pull of something new. |

The sentences you put in a report follow the same discipline.

| Weak sentence | What is missing | Stronger sentence |
| --- | --- | --- |
| “Usage is strong, with 7 completions.” | Who, and out of how many | “6 of 10 offered reviewers completed a real review in the new view.” |
| “The view saved 3 minutes a case.” | The comparison | “Offered reviewers were 3 minutes faster and the holdout 1 minute faster, a relative gain of 2.” |
| “Reviewers like it.” | The ones who left | “4 of 10 did not adopt it. Two switched back on Monday, and I am asking them why.” |

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Counting logins or completions as people, or dropping people who declined | Seven completions read as 70%, or 6 of 6 reads as 100%, while four reviewers avoid the view. | Count distinct roster members who completed a real task, out of everyone who was offered the feature. |
| Letting a manager pick the trial group | The fastest team gets the view and looks fast, as it did before. | Fix the roster, then draw at random. |
| Reporting the offered group’s change alone | You claim 3 minutes when 1 would have happened anyway. | Subtract the holdout’s change over the same period. |
| Comparing only the adopters with the holdout | The six who chose the view may be the keenest or fastest. The gain is partly their own. | Compare everyone offered with everyone held out. Report adopters separately, as a description. |

## Field case

### Did anyone come back after training?

The supervisor says, “We had six users again this week.” You ask for the list of reviewers who completed a real task, with practice tickets removed. Ten reviewers received the offer on Monday and remained eligible both weeks.

| Observation window | Reviewers completing at least one real task |
| --- | --- |
| Week one | A, B, C, D, E, F |
| Week two | A, B, C, G, H, I |

Both weeks show 6/10 adoption. Only A, B and C came back. **Retention** asks what fraction of the first group used the feature again in a specified later window. Here it is 3/6, or 50%. Nine different reviewers tried the tool over two weeks, so cumulative reach is 9/10. Write all three measures beside their denominators.

Before adding another training session, ask D, E and F which cases they handled. A reviewer cannot choose a feature for work they never receive. Compare their assignments with those of returning users. Avoid singling them out in the sponsor’s report.

**The roster changes.** D and E were on leave for the entire second week. Report the original retention and a separate measure for people with a chance to return.

<details>
<summary>Compare the two denominators</summary>

Keep 3/6 for the original group. Of the four first-week users present in week two, three returned, giving 3/4. Check that all four had eligible work before calling this an opportunity to return. State the exclusion and ask F about the remaining obstacle.

</details>

## Practice

### 1. Basic · Count distinct reviewers

Eight people get access. Priya finishes four reviews, Alex finishes two and nobody else uses the feature. What are the number of tasks and the adoption percentage?

<details>
<summary>Check your answer</summary>

Six tasks, two distinct users and 2 ÷ 8 = 25% adoption. Repeated actions provide evidence of intensity of use, not more people reached.

</details>

### 2. Intermediate · Report week two

Two people opt out before using the view. The other eight complete a task. Both groups now average six minutes.

1. Draft a two-line invitation that explains how to try the view and turn it off.
2. Calculate week-two adoption and compare handling times with the original baseline.
3. Recommend one follow-up before expanding the trial.

<details>
<summary>Check your work</summary>

“Try one sample review. Select Classic at any time to return. Tell the shift lead if a ticket goes missing.” Adoption is 8/10, not 8/8. The offered group improved three minutes and the holdout two. Relative gain fell to one minute despite higher adoption. Investigate the mix of cases, work passed between the two groups and missing events before claiming that the view caused the gain.

</details>

### 3. Advanced · Audit a messy two-week export

A second customer runs the same trial for two weeks. Reviewers 1 to 10 were offered the new view. Reviewers 11 to 20 are the holdout. The export below has one row for each completed review. A practice case is a training exercise, not real work.

| Row | Reviewer | Week | Case | View |
| ---: | ---: | ---: | --- | --- |
| 1 | 1 | 1 | Real | New |
| 2 | 1 | 1 | Real | New |
| 3 | 2 | 1 | Real | New |
| 4 | 3 | 1 | Practice | New |
| 5 | 4 | 1 | Real | New |
| 6 | 5 | 1 | Real | New |
| 7 | 6 | 1 | Real | Classic |
| 8 | 23 | 1 | Real | New |
| 9 | 12 | 1 | Real | New |
| 10 | 1 | 2 | Real | New |
| 11 | 2 | 2 | Real | New |
| 12 | 3 | 2 | Real | New |
| 13 | 7 | 2 | Real | New |
| 14 | 8 | 2 | Real | New |
| 15 | 4 | 2 | Practice | New |
| 16 | 12 | 2 | Real | New |
| 17 | 5 | 2 | Real | Classic |

Handling times come from a separate report that covers all real work in each group, in either view.

| Group | Week before | Week two |
| --- | --- | --- |
| Offered, all ten | 10.0 minutes per case | 120 cases in 960 minutes |
| Holdout, all ten | 9.0 minutes per case | 110 cases in 935 minutes |

Work on paper, in a spreadsheet or in Python. Hand in five things.

1. Adoption for week one and for week two, each as a fraction and a percentage.
2. Retention from week one to week two, and reach over both weeks.
3. Every row you set aside, with the reason.
4. The relative gain in minutes per case for week two.
5. Two sentences for the sponsor about reviewer 12, and one sentence answering this claim: “The people using the new view average 6.5 minutes and the holdout averages 8.5, so the view saves two minutes.”

<details>
<summary>Compare with a worked solution</summary>

**1. Adoption is 4 of 10 (40%) in week one and 5 of 10 (50%) in week two.** In week one, reviewers 1, 2, 4 and 5 completed real cases in the new view. Reviewer 3 did only a practice case and reviewer 6 worked in Classic, so neither counts. In week two the adopters are 1, 2, 3, 7 and 8.

**2. Retention is 2 of 4 (50%). Reach is 7 of 10 (70%).** Of the four week-one adopters, only 1 and 2 used the view again. Reviewer 4 did a practice case in week two and reviewer 5 went back to Classic. Seven different offered reviewers have used the view for real work at least once: 1, 2, 3, 4, 5, 7 and 8.

**3. Three rows are flagged.** Row 8 has reviewer 23, who is not on the roster. Rows 9 and 16 show reviewer 12, a member of the holdout, working in the new view. Rows 4 and 15 are practice cases and rows 7 and 17 are Classic work. Those four are valid records. They do not count toward adoption.

**4. The relative gain is 1.5 minutes per case.** The offered group’s week-two mean is 960 ÷ 120 = 8.0 minutes, a change of 10.0 − 8.0 = 2.0. The holdout’s mean is 935 ÷ 110 = 8.5 minutes, a change of 9.0 − 8.5 = 0.5. The difference is 2.0 − 0.5 = 1.5.

**5. One possible answer.** “Reviewer 12 is in the holdout and used the new view in both weeks, so the holdout is no longer purely Classic. I have kept reviewer 12 in the holdout for the comparison, because moving people after the draw would break it, and if the view helps, this makes our estimate a little too small.” On the claim: “The adopters chose themselves, so their 6.5 minutes may reflect who they are as much as what the view does. The fair comparison is all ten offered against all ten held out, which gives 1.5 minutes.”

**How to check yourself.** A correct answer has 40%, 50%, 2 of 4, 7 of 10 and 1.5. If week one came out above 40%, look for the practice case, the Classic row, reviewer 23 and reviewer 12. None of them counts toward adoption. If retention came out as 2 of 5, you divided by week two’s adopters. If the gain came out as 2.0, you forgot to subtract the holdout’s change.

This Python version prints the same numbers. It was run as shown.

Reading it is optional. These pieces go beyond the worked example in [ENG-02](../ENG-02/README.md).

| Code | What it means |
| --- | --- |
| `set(range(1, 11))` | A set of the numbers 1 to 10. The end of a range is left out |
| `{1: set(), 2: set()}` | A dictionary with an empty set for each week. `adopters[week].add(who)` adds a person, and adding the same person twice changes nothing |
| `int(row["reviewer"])` | Turn the text from the file into a number |
| `OFFERED \| HOLDOUT` | Everyone who is in at least one of the two sets |
| `adopters[1] & adopters[2]` | Only the people who are in both sets |
| `elif` | Short for "else, if". It is tested only when the conditions above it were false |

```python
import csv, io

OFFERED = set(range(1, 11))    # reviewers 1 to 10 were offered the new view
HOLDOUT = set(range(11, 21))   # reviewers 11 to 20 keep the classic view

EVENTS = """reviewer,week,kind,view
1,1,real,new
1,1,real,new
2,1,real,new
3,1,practice,new
4,1,real,new
5,1,real,new
6,1,real,classic
23,1,real,new
12,1,real,new
1,2,real,new
2,2,real,new
3,2,real,new
7,2,real,new
8,2,real,new
4,2,practice,new
12,2,real,new
5,2,real,classic
"""

adopters = {1: set(), 2: set()}
flags = []
for line, row in enumerate(csv.DictReader(io.StringIO(EVENTS)), start=1):
    who, week = int(row["reviewer"]), int(row["week"])
    if who not in OFFERED | HOLDOUT:
        flags.append(f"row {line}: reviewer {who} is not on the roster")
    elif who in HOLDOUT and row["view"] == "new":
        flags.append(f"row {line}: holdout reviewer {who} used the new view")
    elif who in OFFERED and row["kind"] == "real" and row["view"] == "new":
        adopters[week].add(who)   # the only rows that count as adoption

offered = len(OFFERED)
for week in (1, 2):
    print(f"week {week} adoption: {len(adopters[week])}/{offered} ({len(adopters[week]) / offered:.0%})")
returned = adopters[1] & adopters[2]
print(f"retention: {len(returned)}/{len(adopters[1])} ({len(returned) / len(adopters[1]):.0%})")
reach = adopters[1] | adopters[2]
print(f"reach over two weeks: {len(reach)}/{offered} ({len(reach) / offered:.0%})")
for flag in flags:
    print("flag:", flag)

# mean minutes per case = total minutes / cases, over ALL real work in each group
before = {"offered": 10.0, "holdout": 9.0}
week2 = {"offered": 960 / 120, "holdout": 935 / 110}
gain = (before["offered"] - week2["offered"]) - (before["holdout"] - week2["holdout"])
print(f"week 2 means: offered {week2['offered']}, holdout {week2['holdout']}")
print(f"relative gain: {gain} minutes per case")
```

```text
week 1 adoption: 4/10 (40%)
week 2 adoption: 5/10 (50%)
retention: 2/4 (50%)
reach over two weeks: 7/10 (70%)
flag: row 8: reviewer 23 is not on the roster
flag: row 9: holdout reviewer 12 used the new view
flag: row 16: holdout reviewer 12 used the new view
week 2 means: offered 8.0, holdout 8.5
relative gain: 1.5 minutes per case
```

A reviewer would look for three things: every fraction has its denominator, the flagged rows are listed with reasons, and nobody was moved between groups after the draw.

</details>

## Quiz

1. Ten reviewers were offered a feature. Two decline, six use it and two never start. What is adoption among those offered?
   - A. 80%
   - B. 75%
   - C. 60%

2. The offered group saves four minutes and the holdout saves three. What is the relative improvement?
   - A. One minute
   - B. Seven minutes
   - C. Three minutes

3. Six of ten reviewers used the queue last week. This week six used it, but only three also used it last week. What fraction of last week’s users returned?
   - A. 3/6
   - B. 3/10
   - C. 6/10

<details>
<summary>Answers and explanations</summary>

1. **C** — The original ten are the denominator. Six of them used it.
2. **A** — Subtract the comparison group’s change from the offered group’s improvement.
3. **A** — Three of the six original users returned. Counting all ten offered would answer a different question.

</details>

## Interview

**Give a two-minute answer, then score it.** “Six reviewers used the new view and their times improved. Why not roll it out to everyone on Monday?”

Give yourself one point for each observable behavior.

- You fix the denominator: everyone who was offered the view, including those who declined.
- You describe the way back to the old view and how people opt out.
- You subtract the holdout’s change before naming a gain.
- You give one specific reason to delay expansion and say what would remove it.

Repeat until you can score four without reading.

## Handoff

At the end of week one, hand the measurement to the shift lead. A good handoff gives an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “In week one, 6 of the 10 reviewers offered the new view completed real reviews in it. Their group was 3 minutes per case faster than the week before and the holdout was 1 minute faster, so about 2 minutes is associated with the view. Ten reviewers a side for one week is a small sample, and one event came from an ID that is not on the roster. Please publish adoption, handling time, errors and opt-outs together every Friday, each with its denominator. If a case goes missing from any queue, pause the trial and switch everyone to Classic. The sponsor decides on expansion after week two.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | 6 of 10 adopted, and about 2 minutes per case is associated with the view. |
| Limitation | A small sample over one week, and one unexplained event. |
| Next action | Publish the four weekly measures together. Pause on a missing case. |
| Owner | The shift lead publishes and pauses. The sponsor decides after week two. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used twenty reviewers, one week and a hand count. A real rollout keeps the same four numbers and changes how people are assigned and how events are collected.

| | In this lesson | On a real project |
| --- | --- | --- |
| Assignment | Names from a hat | A feature flag service assigns people and remembers the choice |
| Events | A list of eight rows | An analytics tool or a database table with thousands of rows |
| Groups | Ten and ten for one week | Waves over several weeks, with a shrinking holdout |
| Usage event | Agreed in a sentence | Written into the plan and tested before launch |

**Feature flags decide who sees what.** A **feature flag** is a switch in the software that turns a feature on for some users and off for others without a new release. Pete Hodgson’s reference article sorts flags by purpose. Two matter here: experiment toggles, which place users in groups so their behavior can be compared, and ops toggles, which let operators switch a feature off quickly. Unleash is an open-source feature management platform whose own description lists gradual rollouts and kill switches. [OPS-04](../OPS-04/README.md) teaches the release side of flags.

**Analytics tools count adoption and retention for you, if you define the event.** PostHog’s retention report groups users into cohorts by the period in which they did a chosen start event, then shows what share did a return event in each later period. The tool does the counting. You still choose the event, and “opened the page” is as weak there as a login was in this lesson.

**When a holdout cannot last, stagger the rollout.** Customers rarely accept a group that never gets the feature. A common answer is to give it to teams in waves and compare teams that have it with teams still waiting. The study [Generative AI at Work](https://arxiv.org/abs/2304.11771) followed the staggered introduction of an AI assistant to 5,172 customer support agents. It reported 15% more issues resolved per hour on average, with the clearest gains among less experienced and lower-skilled workers.

```mermaid
stateDiagram-v2
    [*] --> Planned
    Planned --> Pilot: Roster fixed and draw recorded
    Pilot --> Paused: Stop rule hit
    Pilot --> Wave: Review passed
    Wave --> Paused: Stop rule hit
    Wave --> Everyone: Last wave reviewed
    Paused --> Pilot: Cause fixed and sponsor agrees
    Everyone --> [*]
```

A rollout starts as Planned. It becomes a Pilot once the roster is fixed and the draw is recorded. From the Pilot it moves to a wider Wave when the review passes, or to Paused when the stop rule is hit. A Wave can also be paused. When the last wave has been reviewed, the feature is with Everyone. A paused rollout returns to the Pilot only after the cause is fixed and the sponsor agrees.

**The method has names.** Subtracting one group’s change from another’s is called difference-in-differences. Scott Cunningham’s free textbook sums it up as four averages and three subtractions. It rests on an assumption called parallel trends: without the feature, both groups would have changed by the same amount. The book is plain that this cannot be tested directly, because nobody can observe what the offered group would have done without the offer. Keeping everyone in the group they were assigned to, whatever they went on to do, is called intention-to-treat analysis in clinical trials. Both terms are worth knowing when a customer’s analyst joins the call.

The simple version in this lesson breaks in four places.

- **Ten people is very few.** One reviewer on leave, or one unusually long case, can move a group’s mean by more than the gain you are measuring. Treat a first week as a direction.
- **Novelty wears off.** People try a new screen because it is new. The [field case](#field-case) showed adoption holding at 6 of 10 while half of the first users left. Measure retention before you call it a habit.
- **Groups leak.** A holdout reviewer borrows a colleague’s screen, or offered reviewers pass hard cases to the holdout. Both blur the comparison. Ask the shift lead how work moves between people.
- **The usage event can be gamed.** If adoption is “completed one case in the new view”, a manager under pressure can ask everyone to do exactly one. Pair adoption with retention and with the outcome.

[EVA-05](../EVA-05/README.md) takes the design further for model changes, including how to choose the unit you randomize.

### A real case

You may have met this study in [DSC-04](../DSC-04/README.md#go-deeper), which uses it to question forecasts. Here, watch the comparison group.

In 2025 the research group METR wanted to know whether AI coding tools made experienced open-source developers faster. It recruited 16 developers who had worked for years on large repositories, and collected 246 real issues from the repositories they work on. Each issue was randomly assigned to allow AI tools or to forbid them, so the same people did both kinds of work. Before starting, the developers forecast that AI would make them 24% faster. Afterwards they believed it had made them 20% faster. The measured times showed that issues took 19% longer when AI was allowed. METR [published the result in July 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) and called it a snapshot of one setting. It did not claim the same for other developers or other tasks.

The follow-up is as instructive as the result. In [February 2026](https://metr.org/blog/2026-02-24-uplift-update/) METR reported a larger study with 57 developers and more than 800 tasks. The raw numbers now pointed toward a speed-up, and METR still called the data an unreliable signal. The comparison had started to break down. More developers declined to take part because they did not want to work without AI. Between 30% and 50% of the developers surveyed held back tasks that they did not want to do without it. Some were less likely to finish tasks in the no-AI condition. METR said it was changing the design of the experiment.

Take three things from it. What people believe a tool saved them and what the clock recorded can point in opposite directions, so measure the outcome as well as asking. A holdout is useful only while people stay in it and do comparable work. And when your own comparison breaks down, report it as plainly as METR did and change the design.

### Project task

Run a measured rollout on paper and in a small script. Allow 60 to 90 minutes. You need a text editor and either a spreadsheet or Python.

A fictional print shop, Quarry Lane Print, has 16 press operators. A new job-ticket screen is meant to shorten the setup time for each print job. The owner wants to give it to “the keen ones” first. You may invent every other detail.

1. **Build the basic version.** Create `roster.csv` with 16 invented operators. Draw eight at random, either from slips of paper or with a script that uses a fixed seed. Write a one-page rollout plan with the same ten parts as the one in this lesson. Then create `events.csv` with at least 20 invented completions for week one and count adoption by hand.
   **Check.** Repeating the draw with the same seed gives the same eight names. A friend with the two files and your one-sentence definition of use reaches the same adoption fraction.
2. **Extend it.** Add week two to the events. Invent setup times for the week before and for week two, for both groups. Work out retention, reach and the relative gain. Write a five-line report for the owner.
   **Check.** Every figure in the report sits next to its denominator. Operators who never used the screen are still in the offered group. The report ends with a paragraph titled “What this cannot show”.
3. **Harden it.** Add trouble to the events: two practice jobs, one operator ID that is not on the roster, one holdout operator using the new screen, and one event that reports a lost job ticket. Write a short script that prints the four numbers, lists every flagged row with a reason and prints PAUSE if the stop rule has fired.
   **Check.** Adding or removing the bad rows does not change adoption. Running the script twice gives the same output. The planted lost ticket produces PAUSE.

Keep the plan, the script and the report. They prepare you for the customer memo in the first portfolio project, [CAP-01](../CAP-01/README.md), where you recommend a launch decision from counted results.

### Keep learning

- [Test, Learn, Adapt](https://www.gov.uk/government/publications/test-learn-adapt-developing-public-policy-with-randomised-controlled-trials) from the UK Cabinet Office and the Behavioural Insights Team. A free 35-page paper that argues for randomised trials in public policy and sets out nine steps for running one. Suits a Basic or Intermediate reader.
- [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html) by Pete Hodgson. Read the section on toggle categories to see how a flag used for an experiment differs from one used as an off switch. Suits an Intermediate reader.
- [Retention](https://posthog.com/docs/product-analytics/retention) in the PostHog documentation. It shows how a product analytics tool defines cohorts, start events and return events. Read it before you ask a customer’s analyst for a retention table. Suits an Intermediate reader.
- [Difference-in-Differences Fundamentals](https://mixtape.scunning.com/09-difference_in_differences), chapter 9 of Causal Inference: The Remix by Scott Cunningham, free to read online. It works through the calculation you did in step 3 and the assumption behind it. Suits an Advanced reader.
- [GrowthBook](https://github.com/growthbook/growthbook) on GitHub. An open-core feature flag and experiment tool. Run it locally to see assignment and an experiment report in one place. Suits an Advanced reader.

## Sources

- [Play 4](https://github.com/usds/playbook/blob/gh-pages/_plays/04.md) recommends small releases and frequent usability tests.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) connects system performance and user behavior to service improvements.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/one-page-scope.md#L5-L13) prompts agreement on the baseline, target, timeframe and owner.
- [METR, Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 10 July 2025, reports the 16 developers, 246 issues, the forecasts and the measured 19%.
- [METR, update of 24 February 2026](https://metr.org/blog/2026-02-24-uplift-update/) reports the larger study, the developers who declined or held back tasks, and the planned change of design.
- [Brynjolfsson, Li and Raymond, Generative AI at Work](https://arxiv.org/abs/2304.11771), version 2, revised 6 November 2024. Its abstract reports the staggered introduction to 5,172 agents, the average gain of 15% in issues resolved per hour and the larger gains for less experienced workers. The earlier working paper cited in [DSC-04](../DSC-04/README.md#sources) reported 5,179 agents and 14%.
- [Pete Hodgson, Feature Toggles](https://martinfowler.com/articles/feature-toggles.html), 9 October 2017, defines experiment and ops toggles.
- [Unleash](https://github.com/Unleash/unleash) and [GrowthBook](https://github.com/growthbook/growthbook) describe themselves in their repositories as open-source feature management and as open-source feature flags and experimentation.
- [PostHog, Retention](https://posthog.com/docs/product-analytics/retention) defines cohorts, start events and return events.
- [Scott Cunningham, Difference-in-Differences Fundamentals](https://mixtape.scunning.com/09-difference_in_differences) describes the calculation and the parallel trends assumption.
- [Wikipedia, Intention-to-treat analysis](https://en.wikipedia.org/wiki/Intention-to-treat_analysis) gives the definition used here: analysis by the group assigned, whatever treatment was received.
- [Cabinet Office and Behavioural Insights Team, Test, Learn, Adapt](https://www.gov.uk/government/publications/test-learn-adapt-developing-public-policy-with-randomised-controlled-trials), 14 June 2012, argues for a randomly assigned control group.

All outside pages were opened on 25 December 2026.

---

[← Prototypes and user testing](../FLD-01/README.md) · [Customer delivery](../../topics/FLD.md) · [Escalation and expectation management →](../FLD-03/README.md)
