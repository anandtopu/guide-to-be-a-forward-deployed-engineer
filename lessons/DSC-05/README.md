# DSC-05 · Scope, constraints and acceptance

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 5 of 5

**45 minutes** · Intermediate · Paper or optional Python 3.10+ · Builds on [DSC-02](../DSC-02/README.md), [DSC-04](../DSC-04/README.md)

**Goal.** Write an agreement that distinguishes a successful rehearsal from permission to go live.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need paper or a text editor. This lesson closes the topic. It takes the people from [DSC-02](../DSC-02/README.md) and the habit of naming your assumptions from [DSC-04](../DSC-04/README.md), and puts them on one page that everyone signs up to. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say who can approve money, data and a change to a live system, and why the sponsor’s yes covers only the first. [DSC-02](../DSC-02/README.md#key-idea) teaches this.
- Keep a customer’s waiting time and the staff’s active work as two separate results, as in the [DSC-04 scenario](../DSC-04/README.md#scenario).
- Count a baseline as a fraction with a counting rule, such as 12 of 20 within ten minutes. The [DSC-01 worked example](../DSC-01/README.md#worked-example) teaches that.
- Optional. Run one command in a terminal if you want to try the Python check. [ENG-01](../ENG-01/README.md) teaches that. You can skip the code and lose nothing.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Scope agreement.** A short written statement of what you will test, how you will judge it and who can authorize the next step. New in this lesson.
- **Entry condition.** Something that must be true before a result counts as evidence at all. New in this lesson.
- **Acceptance condition.** A test, agreed in advance, that a valid result must pass before it supports moving forward. New in this lesson.
- **Dependency.** Something you need from another person before a step can happen, with a date. New in this lesson.
- **Exclusion.** Something the agreement says this work will not do or claim. New in this lesson.
- **Rehearsal.** A practice run on safe data that changes nothing in the live system. New in this lesson.
- **Go-live.** The moment a change starts to affect real customers or real work. New in this lesson.
- **Decision right.** The authority to say yes or no to one particular action. Taught in [DSC-02](../DSC-02/README.md).

**Ready check**

Answer both before you open them.

<details>
<summary>1. Kim, the sponsor, funds the pilot. Does that allow the team to read live tickets or to switch on automatic pages?</summary>

No. Kim’s yes covers the budget. Lee, the data owner, decides about live tickets. Noor, the on-call lead, decides about live alerts. If that was not clear, reread the [key idea in DSC-02](../DSC-02/README.md#key-idea).

</details>

<details>
<summary>2. A new queue view cuts a store’s wait by 12 minutes. The operator still spends 6 minutes on the ticket. How many staff minutes does the view release?</summary>

None. The store’s wait and the operator’s active work run on different clocks. The view improves the first and leaves the second unchanged. If you answered 12, reread the [DSC-04 scenario](../DSC-04/README.md#scenario).

</details>

**Pick your path.** New to written agreements: read in order. Have written acceptance criteria before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **scope agreement** says exactly what you will test, how you will judge it and who can authorize the next step. A good agreement helps when a deadline slips.

For example, a manager can approve a mock-up after three staff members try it. Turning it on for paying customers may still require a privacy review. Writing down both decisions protects the team from making a promise it cannot keep.

Here is the idea in everyday life. You are learning to drive, and your instructor sets up a mock test. Two things must be true before it starts. You are using the car you will drive on the day, and the route includes a roundabout. If either is missing, the mock tells you little, so you rearrange it. During the drive, the instructor marks you against rules you both knew beforehand: no dangerous fault, and only a few small ones. Suppose you pass. Your instructor says you are ready to book the real test. The licence comes from the examiner, on another day, after another drive.

That story has every part of this lesson. Write two kinds of conditions. **Entry conditions** tell you whether a result would count as evidence. For example, both operators must have practiced with each screen before the comparison. **Acceptance conditions** tell you whether a valid result supports moving forward. For example, both operators must finish without sending a duplicate. A missing training session calls for rescheduling the comparison. A duplicate during a valid run calls for investigating the design. Record different next actions for those outcomes.

| | Entry condition | Acceptance condition |
| --- | --- | --- |
| The question it answers | Does this run count as evidence? | Does the evidence support the next step? |
| In the mock driving test | The right car, and a route with a roundabout | No dangerous fault, and only a few small ones |
| In a software rehearsal | The approved sample arrived, with the agreed mix of cases | Enough cases on time, every urgent case on time, no duplicate |
| If it fails | Repair the run and repeat it. There is no verdict yet. | The verdict is hold. Investigate the design. |

Two kinds of condition give three possible verdicts. Decide all three before the run.

| Verdict | When you reach it | What happens next |
| --- | --- | --- |
| Insufficient evidence | An entry condition failed, or a measurement is missing | Repair the run and repeat it. Say nothing yet about the change. |
| Hold | The run was valid and an acceptance condition failed | Find the cause, fix it and rerun with the same conditions. |
| Request the next step | The run was valid and every acceptance condition passed | Ask the person who owns the next step. |

Notice the last row. A pass produces a request. The mock test did not issue a licence, and a **rehearsal** does not switch anything on. **Go-live** has its own owner and its own decision.

**Why a customer cares.** Deadlines slip and results come back mixed. When that happens, a team with no written agreement argues about what was promised. A team with one page reads the page. The sponsor is protected from the charge of moving the target. The operator is protected from a change that nobody tested. You are protected from a promise you could never keep.

> [!TIP]
> Write every threshold before you see a result. A number chosen afterwards will always sit just below whatever you scored.

## Scenario

> “I want this live on Friday. What do you need from me?”

Kim, the head of support, wants a Friday launch. Your team can rehearse a change before then. Agree on a trial with Jo, the operator, Kim, the sponsor, Lee, the data owner, and Noor, the lead responsible for live alerts.

The change is the one from earlier lessons. Today the queue shows tickets in the order the system chooses. The proposal is an age-sorted view that puts the longest-waiting tickets at the top, with urgent ones marked.

| Person | What they supply or decide | What they need from the page |
| --- | --- | --- |
| Jo, operator | Runs the rehearsal and keeps confirming each page | To know the old view stays available |
| Kim, sponsor | Funds the work and reviews the result | To know what Friday can and cannot deliver |
| Lee, data owner | Supplies an approved sample | To know which cases, how many and for how long |
| Noor, on-call lead | Decides whether anything touches live alerts | To know that a rehearsal pass does not commit her |

There is a gap between what Kim asked for and what the week can deliver. By Friday the team can run a rehearsal, and Kim can decide whether to ask Noor for a supervised trial. Nothing can be live by Friday, because Noor owns that decision and has seen no evidence yet. Success is a page that all four accept, written before the rehearsal runs.

One more limit comes from DSC-04. The sorted view aims at the store’s wait. It does not shorten the minutes Jo spends on each ticket. So the page must not promise staff hours.

### How it works

| Step | What you write | Why |
| --- | --- | --- |
| 1 | The change, and what it is compared with | So everyone tests the same thing |
| 2 | Each dependency: what, from whom, by when | So a late delivery is visible on the day it is late |
| 3 | The entry conditions | So a run on the wrong sample is not mistaken for a result |
| 4 | The acceptance conditions, with numbers | So the judgment is made before the outcome is known |
| 5 | Who decides, and what a pass permits | So a rehearsal pass cannot become a launch |
| 6 | The exclusions | So a pass is not quoted as proof of something else |
| 7 | What happens if a dependency is late | So Friday still produces a decision |

**Steps 1 and 2 describe the work.** A comparison needs two things to compare and identical conditions for both. A dependency without a date is a hope.

**Steps 3 and 4 are the heart of the page.** Acceptance conditions usually come in two kinds. A headline target says how much better the change must be. A safety condition says what must not get worse, whatever the headline says. All of them must pass. They are joined by “and”, never averaged.

**Step 5 names two people.** One reviews the result. The other owns the next step. They are often different, and the page says so.

**Steps 6 and 7 keep the page honest under pressure.** Exclusions stop a good result from growing into claims nobody tested. A fallback keeps the acceptance conditions fixed when the calendar moves.

```mermaid
flowchart TD
    A{Approved sample ready?} -->|No| B[Rehearse with invented cases]
    A -->|Yes| C[Run paired comparison]
    C --> D{All tests pass?}
    D -->|Yes| E[Request supervised trial]
    D -->|No| F[Keep current view]
```

Start with the question “Approved sample ready?” If it is not, the team can still rehearse with invented cases. A demonstration with invented inputs can test a screen, but cannot satisfy the agreed comparison. If the sample is ready, run the paired comparison, which means the same cases through both views. If every test passes, request a supervised trial, a later step on real work with someone watching. If any test fails, keep the current view.

## Worked example

Use this fictional one-page example. Read it aloud and underline every promise that depends on another person.

| Question | Agreement |
| --- | --- |
| What changes? | Jo tests an age-sorted view against the current view with identical staffing and arrivals. |
| What is needed? | Lee supplies 20 approved, de-identified cases including four urgent cases by Tuesday. |
| What counts? | Today 12 of 20 reach an owner within ten minutes. Require at least 16 of 20, all four urgent cases on time and zero duplicate assignments. |
| Who decides? | Kim reviews the results Friday. Passing permits a request to Noor for a supervised trial. |
| What remains excluded? | Live writes, automatic pages, staffing reductions and claims about other stores. |

**De-identified** means that details which point to a person or a store have been removed. A **supervised trial** is a later step in which the change runs on real work while someone watches and can stop it.

### Step 1. Find the dependencies

You should have underlined three promises. Lee supplies the sample by Tuesday. Kim reviews on Friday. Noor answers the request for a supervised trial. Only Jo’s part is in your team’s hands. If Lee’s sample is late, nothing else on the page can happen on time.

```mermaid
sequenceDiagram
    participant L as Lee data owner
    participant Y as You
    participant J as Jo operator
    participant K as Kim sponsor
    participant N as Noor on-call lead
    L->>Y: Tuesday 20 approved cases
    Y->>J: Run both views on the same cases
    J-->>Y: Timings and any duplicates
    Y->>K: Friday results against the agreed tests
    K->>N: Request for a supervised trial
    N-->>K: Decision on the live step
```

The diagram shows the week as messages between five parties. On Tuesday Lee sends you 20 approved cases. You ask Jo to run both views on the same cases, and Jo returns the timings and any duplicates. On Friday you give Kim the results set against the agreed tests. If they pass, Kim sends Noor a request for a supervised trial. Noor answers with a decision on the live step. The last two arrows are outside your team’s control, which is why the page promises a request and nothing more.

### Step 2. Sort the conditions

Take the “What is needed?” and “What counts?” rows apart. Decide for each condition whether it is about the run or about the result.

| Condition | Kind | Number |
| --- | --- | --- |
| The sample is the one Lee approved | Entry | Yes or no |
| The sample has 20 cases | Entry | 20 |
| Four of the cases are urgent | Entry | 4 |
| Both views get the same cases and the same staffing | Entry | Yes or no |
| Enough cases reach an owner within ten minutes | Acceptance, headline | At least 16 of 20, which is 80%. Today it is 12 of 20, or 60% |
| Every urgent case is on time | Acceptance, safety | 4 of 4 |
| No ticket is assigned twice | Acceptance, safety | 0 duplicates |

### Step 3. Judge some results

Check entry conditions first, then acceptance. Before you read the last two columns, give a verdict for each row.

| Run | Approved sample | Cases | On time | Urgent on time | Duplicates | Verdict | Deciding condition |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| A | Yes | 20 | 16 | 4 | 0 | Request trial | Every condition holds |
| B | No | 20 | 20 | 4 | 0 | Insufficient evidence | The sample was not approved |
| C | Yes | 18 | 16 | 4 | 0 | Insufficient evidence | Two agreed cases are missing |
| D | Yes | 20 | 17 | 3 | 0 | Hold | One urgent case was late |

Run B has the best score in the table, 20 of 20, and tells you nothing. The sample was not the agreed one, so nobody can compare it with the baseline of 12. This is why entry conditions come first.

**Try a decision.** Seventeen cases were on time, including three urgent ones. There were no duplicates. That is run D. The headline passes, since 17 is more than 16. The team must still hold the trial because one urgent case was late. A safety condition is not traded against the headline.

Run A passes everything. Read the page again to see what that pass buys. Kim may send Noor a request. The live queue is unchanged.

The optional code assumes the approved sample includes exactly four urgent cases.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. It checks the entry conditions first and the acceptance conditions second, as you did by hand. The printed line is the verdict for run D. From the repository root, run `python3 tools/example.py DSC-05`.

If you would like to read the code, these are its pieces.

| Code | What it means |
| --- | --- |
| `def verdict(approved, total, ...):` | Name a block of steps so it can be run again. You hand in five facts about a run |
| `# Entry conditions ...` | A note for people. Python ignores it |
| `if a or b or c:` | Run the indented line when at least one is true. `not` turns true into false |
| `total != 20` | True when the total is anything other than 20 |
| `0 <= urgent_timely <= timely <= total` | True when the counts are in a possible order |
| `or duplicates` | A count of 0 is treated as false, and any other number as true |
| `return "hold"` | Hand back the verdict and stop there, so later checks do not run |
| `assert a == b` | Stop with an error unless the two are equal |
| `print(...)` | Show the result on the screen |

<!-- run-example -->
```python
def verdict(approved, total, timely, urgent_timely, duplicates):
    # Entry conditions: is this the agreed sample, and do the counts make sense?
    if not approved or total != 20 or not 0 <= urgent_timely <= timely <= total:
        return "insufficient evidence"
    # Acceptance conditions: every one must pass.
    if urgent_timely != 4 or timely < 16 or duplicates:
        return "hold"
    return "request trial"


assert verdict(True, 20, 16, 4, 0) == "request trial"            # run A
assert verdict(False, 20, 20, 4, 0) == "insufficient evidence"   # run B
assert verdict(True, 18, 16, 4, 0) == "insufficient evidence"    # run C
assert verdict(True, 20, 19, 4, 1) == "hold"                     # one duplicate assignment
print(verdict(True, 20, 17, 3, 0))
```

```text
hold
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Choosing the threshold after the run | Fifteen of 20 arrive on time and the target quietly becomes 15. | Write the numbers first. Changing them needs a new agreement before a new run. |
| A headline target with no safety condition | Seventeen of 20 passes while an urgent store waited too long. | Add the conditions that must hold whatever the headline says. |
| Treating missing evidence as a pass or a fail | A lost log turns into “everything we measured passed”. | Use the third verdict. Repeat the run with working measurement. |
| Letting a rehearsal pass become a launch | Kim starts a live trial, and Noor hears about it afterwards. | Write what a pass permits: a request to the owner of the next step. |
| Leaving out exclusions | A passed rehearsal is quoted as proof that staffing can be cut. | List what the work will not do and will not claim. |

## Field case

### Agree on what happens when the clock runs out

A repair company will rehearse automatic reminders with 30 invented claims. The sponsor proposes “90% on time” and the technician asks, “If my phone is offline, does sending still count?”

Write the acceptance test before running the rehearsal. The customer wants technicians to see urgent work, so use receipt at the device. A server log can show the attempt even when the phone never gets it.

| Agreement item | Testable wording |
| --- | --- |
| Start and finish | From claim creation to first device receipt, at most five minutes |
| Eligible cases | All 30 claims, each observed for at least five minutes |
| Safety | All six urgent claims must arrive on time. No duplicate alerts. |
| Next step | The shift lead may request one staffed trial after a pass. |

In the rehearsal, 29 sends start promptly. Only 27 devices confirm receipt within five minutes. Two urgent receipts arrive late. The overall result is exactly 27 ÷ 30 = 90%. Hold the request because the urgent condition failed. Investigate offline devices and rehearse a phone fallback before repeating.

**Now the technician loses the receipt log** for three devices, including one urgent claim. The other 27 arrived on time. Can the team call this a pass or a proven delivery failure?

<details>
<summary>Separate missing evidence from a late receipt</summary>

Neither conclusion is justified. The urgent claim lacks proof of timely delivery. Keep the rollout on hold, recover independent receipt evidence if available or repeat the trial with working measurement. Do not shrink the agreed set to 27.

</details>

## Practice

### 1. Basic · Apply every condition

The team has 20 approved cases. Sixteen reach an owner in time, including all four urgent cases. There is one duplicate assignment. What should Kim decide? Name the check that decides it.

<details>
<summary>Check your answer</summary>

Hold the trial. Both timing tests pass, but one duplicate violates the requirement of zero. Fix the duplication and rerun the same comparison.

</details>

### 2. Intermediate · Renegotiate a missed deadline

Lee’s export will arrive a week late. Rewrite Friday’s agreement in three lines.

1. Name what Jo can still demonstrate without the export.
2. State which decision Kim can make on Friday and which must wait.
3. Set a new checkpoint and preserve the original acceptance tests.

<details>
<summary>Example revision</summary>

Jo rehearses six invented cases and records usability issues. Friday, Kim can approve screen revisions. Move the comparison to the Friday after delivery and keep its original thresholds. Changing the denominator while retaining the same success claim would invalidate the comparison.

</details>

### 3. Advanced · Scope the next change and judge six runs

The sorted view passed its rehearsal. Kim writes to you about the next idea. Everything here is fictional.

> “Next I want the keyword rule that marks payment outages as urgent by itself. Jo still confirms every page. Lee can give us 40 de-identified tickets by Tuesday the 14th, 10 of them real payment outages. I need a go or no-go on Friday the 17th. Noor says she will not look at anything that misses an outage. Jo says a few false urgent flags are fine, but more than five in that sample would bury her.”

Do three things. Work on paper. A Python version is in the answer if you want it.

1. Write the one-page scope. Give the change, the dependency, the entry conditions, the acceptance conditions with numbers, who decides and what a pass permits, the exclusions, and what happens if the sample is late.
2. Give a verdict and the deciding condition for each of the six runs below.
3. Count how many of the 40 tickets each run labeled correctly. Then answer Kim, who asks, “R2 got 39 of 40 right and R1 only 36. Why does R1 pass and R2 not?”

| Run | Sample | Cases | Outages in the sample | Outages flagged urgent | False urgent flags | Pages sent without Jo’s confirmation |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| R1 | Approved by Lee | 40 | 10 | 10 | 4 | 0 |
| R2 | Approved by Lee | 40 | 10 | 9 | 0 | 0 |
| R3 | Approved by Lee | 40 | 6 | 6 | 2 | 0 |
| R4 | Approved by Lee | 40 | 10 | 10 | 6 | 0 |
| R5 | Approved by Lee | 40 | 10 | 10 | 3 | The confirmation log is missing |
| R6 | Not approved. The export was late, so Jo used 40 tickets from the live queue | 40 | 10 | 10 | 1 | 0 |

A false urgent flag is a ticket that is not an outage and was marked urgent anyway.

<details>
<summary>Compare with a worked solution</summary>

**1. One possible scope.**

| Question | Agreement |
| --- | --- |
| What changes? | A keyword rule marks tickets as urgent on a fixed sample. Jo confirms every page, as today. |
| What is needed? | Lee supplies 40 approved, de-identified tickets, exactly 10 of them payment outages, by Tuesday the 14th. |
| What makes a run valid? | The sample is the one Lee approved. It has 40 tickets and 10 outages. The confirmation log is complete. |
| What counts? | All 10 outages are flagged urgent. At most 5 of the other 30 tickets are flagged. No page is sent without Jo’s confirmation. |
| Who decides? | Kim reviews on Friday the 17th. A pass permits a request to Noor for a supervised trial. |
| What remains excluded? | Automatic paging, live tickets, staffing changes, and claims about ticket types that are not in the sample. |
| If the sample is late? | Jo tries the rule on invented tickets to find usability problems. The judged run moves to the Friday after delivery with the same tests. |

Your wording will differ. Check three things. Noor’s rule and Jo’s rule both appear as numbers. The pass line names Noor. The fallback moves the date and leaves the tests alone.

**2. One run passes, two hold and three give insufficient evidence.**

| Run | Labeled correctly | Verdict | Deciding condition |
| --- | ---: | --- | --- |
| R1 | 10 + 26 = 36 of 40 | Request trial | Every condition holds. Four false flags are inside Jo’s limit of five. |
| R2 | 9 + 30 = 39 of 40 | Hold | One outage was missed. |
| R3 | 6 + 32 = 38 of 40 | Insufficient evidence | The sample has 6 outages where 10 were agreed. |
| R4 | 10 + 24 = 34 of 40 | Hold | Six false flags exceed five. |
| R5 | 10 + 27 = 37 of 40 | Insufficient evidence | Nobody can show that zero pages went out unconfirmed. |
| R6 | 10 + 29 = 39 of 40 | Insufficient evidence | The sample was not approved. |

A ticket is labeled correctly when an outage is flagged or a non-outage is left alone. For R1 that is 10 outages flagged plus 30 − 4 = 26 others left alone.

R6 is more than a failed entry condition. Jo ran a new rule over live tickets without Lee’s yes. Tell Lee and Kim the same day, set the result aside and let Lee decide what happens to the output. That is a decision-rights question from [DSC-02](../DSC-02/README.md).

**3. One possible answer to Kim.** “The page never asked for the most correct labels. It asked for no missed outage and at most five false flags. R2’s single error was a missed outage, which is the one error Noor ruled out. R1’s four errors were all false flags, inside the limit Jo set.” Different errors cost different amounts, and the acceptance conditions say which ones matter. [EVA-01](../EVA-01/README.md) builds on this idea.

**How to check yourself.** A correct answer has one request, two holds and three verdicts of insufficient evidence. If you held R3, you judged a sample that cannot test the outage condition. If you passed R5, you treated a missing log as zero. If you passed R2 because of its score, you averaged a safety condition away. If you passed R6, check who approved the sample.

A reviewer would look for three things. Entry conditions are checked before acceptance conditions. Every verdict names one deciding condition. The scope’s thresholds were written before the six runs were read.

This optional Python version prints the same verdicts. It was run as shown.

Reading it is optional. The guide teaches Python from the start in [ENG-02](../ENG-02/README.md). These pieces go beyond that lesson’s worked example.

| Code | What it means |
| --- | --- |
| `unconfirmed is None` | True when there is no value at all, which is different from a count of 0 |
| `for name, result in RESULTS.items():` | Go through the runs, taking each name with its row of facts |
| `approved, total, ..., _ = result` | Name the values in the row. The underscore marks one this step does not use |
| `verdict(*result)` | Hand over the six values in the row as separate inputs |
| `f"{name}: {correct}/{total}"` | Text with values filled in where the braces are |

```python
def verdict(approved, total, outages, flagged, false_flags, unconfirmed):
    """Judge one rehearsal of the keyword rule. unconfirmed is None when the confirmation log is missing."""
    # Entry conditions: is this the agreed sample, and can every acceptance test be measured?
    if not approved:
        return "insufficient evidence: sample not approved"
    if total != 40 or outages != 10:
        return "insufficient evidence: wrong sample"
    if unconfirmed is None:
        return "insufficient evidence: confirmation log missing"
    if not (0 <= flagged <= outages and 0 <= false_flags <= total - outages):
        return "insufficient evidence: counts do not add up"
    # Acceptance conditions: every one must pass.
    if flagged < outages:
        return "hold: missed outage"
    if false_flags > 5:
        return "hold: too many false flags"
    if unconfirmed:
        return "hold: page sent without confirmation"
    return "request trial"


RESULTS = {
    "R1": (True, 40, 10, 10, 4, 0),
    "R2": (True, 40, 10, 9, 0, 0),
    "R3": (True, 40, 6, 6, 2, 0),
    "R4": (True, 40, 10, 10, 6, 0),
    "R5": (True, 40, 10, 10, 3, None),
    "R6": (False, 40, 10, 10, 1, 0),
}
for name, result in RESULTS.items():
    approved, total, outages, flagged, false_flags, _ = result
    correct = flagged + (total - outages - false_flags)
    print(f"{name}: {correct}/{total} tickets labeled correctly, {verdict(*result)}")
```

```text
R1: 36/40 tickets labeled correctly, request trial
R2: 39/40 tickets labeled correctly, hold: missed outage
R3: 38/40 tickets labeled correctly, insufficient evidence: wrong sample
R4: 34/40 tickets labeled correctly, hold: too many false flags
R5: 37/40 tickets labeled correctly, insufficient evidence: confirmation log missing
R6: 39/40 tickets labeled correctly, insufficient evidence: sample not approved
```

</details>

## Quiz

1. The agreed 20 cases arrive but only two are urgent. Can this sample prove the four-urgent-case requirement?
   - A. Yes, if every case is timely
   - B. No, the agreed urgent sample is missing
   - C. Yes, if both urgent cases pass

2. The rehearsal passes every check. Only Noor can authorize a live trial. What can Kim do next?
   - A. Permit automatic paging at the rehearsal site only
   - B. Ask Noor to authorize a supervised trial
   - C. Start a one-shift live trial with an operator watching

3. A comparison fails its safety check. What makes a retest fair?
   - A. Fix the cause and rerun with the same acceptance rules
   - B. Drop the failed cases
   - C. Lower the threshold after reviewing the results

<details>
<summary>Answers and explanations</summary>

1. **B** — A different case mix answers a different question. Obtain the agreed cases or agree to a new test before using its results.
2. **B** — The test gives Kim evidence for a request. Noor still owns the live routing decision.
3. **A** — Keeping the agreed criteria lets both sides interpret the new result against the same standard.

</details>

## Interview

**Give a two-minute answer, then score it · 4 minutes.** “Lee’s sample is a week late and Kim expected a launch on Friday. Explain the delay.”

Give yourself one point for each observable behavior.

- You name the dependency: the approved sample that Lee supplies.
- You describe the revised artifact: what Jo can show on Friday, and the new date for the comparison.
- You keep the safety criterion unchanged, with all four urgent cases on time and no duplicates.
- You name the decision owner for each step: Kim for the review and Noor for anything live.

Repeat until you can score four without reading.

## Handoff

When the date moves, send one short note. A good handoff gives the customer an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “Friday’s session will show the sorted view on six invented tickets, so Kim can approve screen changes. It cannot judge the view against the baseline, because the approved sample is not here yet. Lee, please confirm the revised date for the 20 cases. The comparison runs the Friday after they arrive, with the same tests. Jo keeps the existing queue active throughout.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | Friday shows the view on invented tickets, and Kim can approve screen changes. |
| Limitation | No judgment against the baseline until the approved sample arrives. |
| Next action | Lee confirms the revised date. The comparison follows with the same tests. |
| Owner | Lee owns the date. Jo keeps the existing queue active. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

A real project keeps the same three verdicts and adds stages, signatures and automation.

| | In this lesson | On a real project |
| --- | --- | --- |
| Document | One page | One page first, then a statement of work that both companies sign. [FLD-07](../FLD-07/README.md) teaches that |
| Sample | 20 cases chosen by hand | A size chosen so that a pass is unlikely to be luck. [EVA-06](../EVA-06/README.md) teaches how |
| Stages | Rehearsal, then a request | Rehearsal, supervised trial, a small share of real work, then everyone |
| Checking | By hand on Friday | Automated checks that run on every change. [EVA-07](../EVA-07/README.md) turns acceptance conditions into a release gate |
| Changes | A three-line revision | A dated change note with its own approver |

**Start from one page.** Priyanka Vergadia’s public template has nine lines: the outcome in the customer’s words, a metric they already track, a baseline measured by them, a target and date, the first slice, the owner of the number, who has to say yes, what is out of scope, and the biggest risk. It ends with five tests. One says the baseline must be theirs.

**Borrow precise wording from software teams.** The Scrum Guide calls its acceptance bar the Definition of Done, a formal description of the state of the work when it meets the quality measures required. Work that misses it cannot be released or even presented at the review. Many teams also write each acceptance condition as an example with three parts, in a plain-text format called Gherkin that the Cucumber testing tool can read.

```gherkin
Scenario: A ticket is delivered twice
  Given the approved sample of 20 cases
  When ticket A is delivered a second time
  Then ticket A has exactly one owner
```

Given sets the starting state, When names the event and Then states what must be true afterwards.

**Expect go-live to come in stages.** The GOV.UK Service Manual describes two stages of beta. A private beta invites a limited number of people. A team then takes an assessment before it may open a public beta to everyone. [OPS-09](../OPS-09/README.md) and [FLD-02](../FLD-02/README.md) teach stages like these.

**When the date is fixed, cut the scope.** Ryan Singer’s Shape Up calls this fixed time, variable scope. A late sample changes what Friday covers. The thresholds stay.

An agreement moves through a few states.

```mermaid
stateDiagram-v2
    [*] --> Agreed
    Agreed --> Waiting: Sample late or wrong
    Waiting --> Agreed: Sample supplied and dates revised
    Agreed --> Rehearsed: Entry conditions met
    Rehearsed --> Hold: An acceptance test fails
    Hold --> Agreed: Cause fixed and tests unchanged
    Rehearsed --> Requested: Every acceptance test passes
    Requested --> Trial: Owner of the live step says yes
    Requested --> Hold: Owner of the live step says no
    Trial --> [*]
```

The agreement starts as Agreed. A late or wrong sample moves it to Waiting until the sample is supplied and the dates are revised. Once the entry conditions are met, the run is Rehearsed. A failed acceptance test leads to Hold, and the way out goes back through Agreed with the cause fixed and the tests unchanged. A full pass leads to Requested. The owner of the live step then says yes, which starts the Trial, or no, which is another Hold. No arrow leads from Rehearsed straight to Trial.

The simple version in this lesson breaks in four places.

- **A threshold on a small sample is fragile.** Sixteen of 20 and fifteen of 20 differ by one ticket. Agree the sample size together with the threshold.
- **Scope grows one small request at a time.** Write each addition as a change with a date, a cost and an approver, or put it under exclusions.
- **A test can be met in the wrong way.** If the only condition is speed, a team can pass by assigning every ticket to a placeholder. Pair each headline with a safety condition.
- **A page is not a contract.** If your thresholds go into a signed statement of work, the customer’s legal team and your own decide the wording. You supply facts that can be tested.

> [!WARNING]
> Never lower a threshold after seeing the result. Record the result against the original page, then write a new page for the next run.

### A real case

Services run by the UK government are assessed against a published Service Standard with 14 points before they move from one phase of development to the next. In February 2020 a panel assessed the Ministry of Defence’s work on a service that would let veterans apply online for compensation in place of a paper process. The service was at alpha, the phase for trying out prototypes. Its [published report](https://www.gov.uk/service-standard-reports/apply-for-the-armed-forces-compensation-and-war-pension-scheme) shows that the service met 13 of the 14 points, and the overall result was Not met. The point it missed was the sixth, about having a multidisciplinary team. The panel wrote that the service owner was not empowered to change the whole service, because the offline form and the back end belonged to a different team. It also found that most of the team would leave before the next phase, with no plan to keep what they knew. The team worked on both points. A [reassessment](https://www.gov.uk/service-standard-reports/apply-for-the-armed-forces-compensation-and-war-pension-schemes-service) on 16 July 2020 looked at point 6 again and recorded the result as Met. It notes that the service owner now had oversight and control of the end-to-end service and that a handover plan was in place. Passing let the service continue to its next phase, which has an assessment of its own. The Service Manual now describes results as green, amber or red. Red means the service stays in its current phase until the points that fell short have been reassessed.

Take three things from it. The conditions were joined by “and”: thirteen passes did not outweigh one miss, just as 17 of 20 did not outweigh a late urgent case. The retest kept the same standard and followed a fix, which is quiz question 3. And the one failed point was a decision-rights problem, the subject of [DSC-02](../DSC-02/README.md).

### Project task

Allow 60 to 90 minutes. You need a text editor, and a spreadsheet or Python for the second step.

The manager of a fictional swimming pool, Thistledown Community Pool, tells you, “When a swimmer cancels a lesson, the place sits empty. I want the booking system to offer it to the next person on the waiting list by text, live before the summer holidays.” Assume a front-desk worker, a membership secretary who holds the phone numbers, a safeguarding lead who approves any message about swimmers under 16, and an outside company that runs the booking system. Invent every other detail.

1. **Build the basic version.** Write a one-page scope for a rehearsal on 24 invented bookings. Include the change, the dependencies with dates, two entry conditions, three acceptance conditions of which two are safety conditions, who decides and what a pass permits, and three exclusions.
   **Check.** A friend who reads only the page can name the three possible verdicts and what each leads to. Every acceptance condition has a number and a counting rule. The pass line names a person other than you.
2. **Extend it.** Turn the page into a decision table or a `verdict()` function. Write at least six test cases before you write the logic, including a missing sample, a failed safety condition with a met headline, and lost evidence. Then invent the results of one rehearsal in a small file and produce its verdict with the deciding condition.
   **Check.** Every test case gives the verdict you wrote down first. Changing one number at a threshold flips exactly the verdict you expect. The output names the condition that decided.
3. **Harden it.** The sample arrives a week late with the wrong mix of cases, and the manager asks mid-week to “also email the parents”. Write a dated change note that says what moved and what did not. Handle the new request as a separate line with its own approver, or as an exclusion. Finish with a five-sentence handoff.
   **Check.** The thresholds are identical in both versions of the page. The new request has a named approver or sits under exclusions. Nothing on the page depends on a spoken yes.

Keep the page and the function. The first portfolio project, [CAP-01](../CAP-01/README.md), ends with a customer memo that says what was tested and what stays unchanged.

### Keep learning

- [One-page scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md) from Priyanka Vergadia’s FDE cookbook. Copy the nine lines for your project task and run the five tests on the result. Suits a Basic reader.
- [How the beta phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works) in the GOV.UK Service Manual. Read “The stages of beta” for a public example of going live in steps. Suits a Basic reader.
- [What happens at a service assessment](https://www.gov.uk/service-manual/service-assessments/how-service-assessments-work) in the GOV.UK Service Manual. Read “Get your result” for a three-way verdict used across a whole government. Suits an Intermediate reader.
- [Set Boundaries](https://basecamp.com/shapeup/1.2-chapter-03), chapter 3 of Shape Up by Ryan Singer, free to read online. Read “Fixed time, variable scope” before your next conversation about a deadline. Suits an Intermediate reader.
- [The Scrum Guide](https://scrumguides.org/scrum-guide.html), 2020 edition. Read the short section on the Definition of Done to see how a team states what finished means. Suits an Intermediate reader.
- [Gherkin reference](https://cucumber.io/docs/gherkin/reference/) from the Cucumber documentation. Read the keywords Given, When and Then, and rewrite your three acceptance conditions as scenarios. Suits an Advanced reader.

## Sources

- [Vergadia’s scope template](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/one-page-scope.md#L5-L13) includes exclusions and ownership of a measured target.
- [Digital Services Playbook, Play 4](https://github.com/usds/playbook/blob/gh-pages/_plays/04.md#key-questions) supports small working increments with early feedback.
- [Government Digital Service, Apply for the Armed Forces Compensation and War Pension Scheme, alpha assessment](https://www.gov.uk/service-standard-reports/apply-for-the-armed-forces-compensation-and-war-pension-scheme), assessed 20 February 2020 and published 17 April 2020, records 13 points met, point 6 not met and the reasons.
- [Government Digital Service, alpha reassessment of the same service](https://www.gov.uk/service-standard-reports/apply-for-the-armed-forces-compensation-and-war-pension-schemes-service), assessed 16 July 2020 and published 4 August 2020, records point 6 as met.
- [GOV.UK Service Manual, Service Standard](https://www.gov.uk/service-manual/service-standard) lists the 14 points.
- [GOV.UK Service Manual, What happens at a service assessment](https://www.gov.uk/service-manual/service-assessments/how-service-assessments-work) defines the green, amber and red results. Page last updated 7 September 2026.
- [GOV.UK Service Manual, How the alpha phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works) and [How the beta phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works) describe alpha as the phase for trying out solutions and beta as private then public.
- [The Scrum Guide](https://scrumguides.org/scrum-guide.html), November 2020, defines the Definition of Done.
- [Cucumber documentation, Gherkin reference](https://cucumber.io/docs/gherkin/reference/) defines the Given, When and Then keywords. Opened 25 December 2026.
- [Ryan Singer, Shape Up, chapter 3](https://basecamp.com/shapeup/1.2-chapter-03) explains fixed time and variable scope.

---

[← Value, feasibility and uncertainty](../DSC-04/README.md) · [Discovery and scope](../../topics/DSC.md) · [Choose another topic →](../../README.md#learn-by-topic)
