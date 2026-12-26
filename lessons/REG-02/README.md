# REG-02 · Change windows, freezes and approvals

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 2 of 6

**50 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [OPS-04](../OPS-04/README.md), [FLD-03](../FLD-03/README.md)

**Goal.** Fit a release into a customer’s change calendar, write the record that gets it approved and decide whether an urgent fix is an emergency.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no experience of large companies. People, calendars and numbers here are fictional, apart from the real case, the official texts and the links under [Go deeper](#go-deeper).

> [!NOTE]
> This lesson is not legal advice. The customer decides its own change rules, and its legal or compliance team decides which outside rules apply.

**You should be able to**

- Explain why turning off a new version does not undo the data it already saved. [OPS-04](../OPS-04/README.md#key-idea) teaches this.
- Ask one named person for one action by a stated time. [FLD-03](../FLD-03/README.md#key-idea) teaches this.
- Add and subtract clock times and dates. You can do that on paper.
- For the optional code and the Advanced exercise, read a short Python function. [ENG-02](../ENG-02/README.md) covers it. This lesson explains any other Python before you need it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Change window.** An agreed time when the live system may be altered. Taught in [ENV-02](../ENV-02/README.md).
- **Freeze.** A period when ordinary changes to the live system stop. New in this lesson.
- **Change record.** A short document that says what will change, how it was tested, how to undo it and who decides. New in this lesson.
- **Change advisory board.** The group that reviews proposed changes and approves or rejects them. Many people say CAB. New in this lesson.
- **Backout.** The planned steps that return the live system to how it was before a change. New in this lesson.
- **Emergency change.** A change that skips the normal queue to stop serious harm, with a named approver and a later review. New in this lesson.
- **Rollback (release).** Returning a service to a behavior that is known to work. It does not undo data already saved. Taught in [OPS-04](../OPS-04/README.md).
- **Workaround.** A temporary way to keep working while the fault is still there. Taught in [FLD-03](../FLD-03/README.md).

**Ready check**

<details>
<summary>1. A new version saved 200 invoices in a new layout. You put the old version back. What might still be wrong?</summary>

The 200 invoices are still in the new layout, and the old version may not be able to read them. Rolling back the program does not undo saved data. If that surprised you, read [OPS-04](../OPS-04/README.md#key-idea).

</details>

<details>
<summary>2. "Can someone look at this soon?" What is missing from that request?</summary>

A named person, a specific action and a time. "Jun, please confirm the three totals by 04:30" has all three. If you missed one, read [FLD-03](../FLD-03/README.md#key-idea).

</details>

**Pick your path.** New to formal change control: read in order. Have sat through a change board: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **change window** is an agreed time when production, the live system, may be altered. A **freeze** is a period when ordinary changes stop. A **change advisory board** is the group that reviews proposed changes and approves or rejects them.

Think of repainting a busy restaurant. The owner allows work on Monday mornings, refuses it in the week before New Year and wants to see the plan first. A painter who is ready on Monday afternoon has lost a week.

A tested release still needs an approval, a window and people awake to undo it. Learn the calendar in your first week, because a small delay can cost much more than its own length.

| In the restaurant | At a customer |
| --- | --- |
| Monday morning, closed to guests | The change window |
| The week before New Year | The freeze |
| The owner looks at the plan | The board reads the change record |
| Dust sheets, and the old paint kept in the van | The backout plan |
| A burst pipe during dinner | The emergency change |

**Why have all this?** A company that runs payroll, flights or hospital beds has been hurt by changes before. The calendar protects its busiest days. The record lets people who were not in the room understand the risk. The approval shows that somebody other than the author agreed. That last idea is called **separation of duties**. One person should not be able to write, approve and install a change alone.

**Why a customer cares.** In a regulated company, an auditor may pick a change at random and ask who approved it, what was tested and what happened. If the record answers, the check takes minutes. If nobody can say, the customer has a finding to explain, even when the change itself went well.

## Scenario

An equipment leasing company runs your invoicing connector. You have a tested release that corrects how partial months are billed. The finance team wants it before the April invoices. The change manager, Tomas, explains the local rules.

- Change records close on Monday at 12:00. The board meets on Wednesday at 14:00.
- Approved changes go in on Saturday from 02:00 to 06:00.
- Finance freezes production from 25 March through 5 April 2027 to close the quarter.

A **change manager** runs this process. Tomas does not judge your code. He checks that the record is complete, puts it in front of the board and keeps the calendar.

Success has two parts. The April invoices are right, and the change record would still make sense to a stranger next year.

### How it works

#### Step 1. Learn the calendar

Four dates decide when a release can go in. Ask for each of them in your first week.

| Term | Question to ask | Tomas’s answer |
| --- | --- | --- |
| Cutoff | When must the record be complete? | Monday 12:00 |
| Board | When is it decided, and who must attend? | Wednesday 14:00 |
| Window | When may the change go in, in which time zone? | Saturday 02:00 to 06:00 |
| Freeze | Which dates are closed, and to which systems? | 25 March through 5 April, all production |

The dates run in a chain. The cutoff feeds the next board, the board feeds the next window and a freeze can remove a window. Missing the first link moves everything after it.

#### Step 2. Decide what kind of change it is

Many customers sort changes into three kinds. Names vary, so ask for the local version.

| Kind | Meaning | Who approves | Example |
| --- | --- | --- | --- |
| **Standard change** | Routine, with steps that were approved in advance | Approved once for the whole type | Renewing a certificate with a tested script |
| **Normal change** | Anything that is neither routine nor urgent | The board, before the window | Your release |
| **Emergency change** | Skips the queue to stop serious harm | One named person now, and the board reviews it afterwards | A fix for payments that are failing tonight |

#### Step 3. Follow the path

```mermaid
stateDiagram-v2
    [*] --> Submitted
    Submitted --> Approved: board on Wednesday
    Submitted --> Rejected: missing test or backout
    Rejected --> Submitted: record corrected
    Approved --> Deployed: Saturday window
    Submitted --> Deployed: emergency approver
    Deployed --> Verified: checks pass
    Deployed --> BackedOut: check fails
    Verified --> Closed
    BackedOut --> Closed
```

A record starts as submitted. The board approves it or rejects it. A rejected record is corrected and waits for another board. An approved change is deployed in the Saturday window. The emergency path replaces the board with one named approver. After deployment, the change is verified if the checks pass or backed out if one fails. Both endings are closed with a written result.

A backed-out change is a normal result. The plan worked, and the customer is safe.

#### Step 4. Work the backout time from the end

A window has to hold the change, the checks and the backout. Start from the closing time and count backwards. The last moment to begin the backout is the closing time minus the backout’s rehearsed length. Call it the **decision time**.

Write it on the record before the night. At 05:10 in the morning, tired people always believe the fix is five minutes away.

#### Step 5. Test an emergency before you call it one

```mermaid
flowchart TD
    A[Urgent fix] --> B{Serious harm before next window?}
    B -->|No| N[Normal change]
    B -->|Yes| C{Does a workaround hold?}
    C -->|Yes| N
    C -->|No| D{Smallest fix with tested backout?}
    D -->|No| E[Cut it down and rehearse]
    E --> D
    D -->|Yes| F[Ask the named approver]
    F --> G[Board reviews afterwards]
```

The diagram starts with an urgent fix. If no serious harm will happen before the next window, it is a normal change. If harm is likely but a workaround holds, it is still a normal change. If nothing holds, check that you have the smallest possible fix with a tested backout. If you do not, cut it down and rehearse. Then ask the named approver, and let the board review it afterwards.

"Urgent" describes how people feel. "Emergency" describes harm. Keep the two apart, because each false emergency makes the next real one harder to get approved.

## Worked example

### Trace two submission times

Compare two submission times for the same release. Before you read on, guess how much later the second one arrives.

1. **Monday 15 March at 11:00.** The record beats the noon cutoff. The board sees it on Wednesday 17 March. The next window is Saturday 20 March, before the freeze.
2. **Tuesday 16 March at 09:00.** The record misses the cutoff and waits for the 24 March board. The next Saturday is 27 March, inside the freeze. So is 3 April. The first open window is Saturday 10 April.
3. The second submission is 22 hours later than the first. The release arrives 21 days later, after the April invoices.

| Saturday | Open? | Early record, board 17 March | Late record, board 24 March |
| --- | --- | --- | --- |
| 20 March | Yes | **Goes in** | Not yet approved |
| 27 March | Frozen | | Blocked |
| 3 April | Frozen | | Blocked |
| 10 April | Yes | | **Goes in** |

### Read a record that got approved

Tomas needs a **change record**, a short document that lets someone who never met you decide. Here is the one that went to the board.

| Field | Entry |
| --- | --- |
| What changes | Invoicing connector 3.4 replaces 3.3. Partial months are billed by day. |
| Why now | April invoices use the new rule. |
| Who is affected | Finance, 6 people. No customer sees a change until April invoices. |
| Tests | 212 March invoices rerun on a copy. 9 changed, all approved by finance. |
| Verification | Preview bills for three known contracts without sending them. Expected totals are attached. |
| Backout | Reinstall 3.3 and repeat the previews. Rehearsed in 45 minutes. No data format change. |
| Decision time | Start the backout by 05:15 if any check fails. |
| People | Noor deploys. Piet in finance checks the totals. Tomas can stop the change. |

The window closes at 06:00 and the backout takes 45 minutes, so 05:15 is the last moment to begin it. A team that wants spare time sets an earlier one. If a check is still failing at the decision time, stop investigating and go back.

Notice what the record does. Each test has a number. The backout has a rehearsed length. Three different people hold three roles, so Noor cannot approve her own work.

### Follow the night and close the record

```mermaid
sequenceDiagram
    participant N as Noor deploys
    participant S as Invoicing connector
    participant P as Piet checks
    participant T as Tomas can stop
    N->>T: 02.00 Starting
    N->>S: Install version 3.4
    S-->>N: 02.25 Running
    N->>P: Three preview bills
    P-->>N: 02.50 All totals match
    N->>T: 02.55 Verified, no backout
    T-->>N: Record closed
```

Noor tells Tomas at 02:00 that she is starting. She installs version 3.4, which is running at 02:25. She sends Piet the three preview bills. He confirms at 02:50 that all totals match. She reports at 02:55 that the change is verified and no backout is needed. Tomas closes the record.

These lines are added to the record before anyone goes to bed.

| Field | Entry |
| --- | --- |
| Approved by | Change board, 17 March 2027. Tomas recorded the decision. |
| Actual times | Started 02:00, running 02:25, checked 02:50, closed 02:55 on 20 March 2027 |
| Result of each check | Contract A matches. Contract B matches. Contract C matches. Totals attached. |
| Differences from the plan | None |
| Result | Verified. Backout not used. |

That is the evidence an auditor will ask for. It takes five minutes to write at 03:00 and is very hard to rebuild in November.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `datetime(2027, 3, 25)` | A date with a clock time. Without a time it means midnight at the start of the day |
| `moment.replace(hour=hour, minute=0)` | The same day with a different clock time |
| `day.weekday()` | The day of the week as a number. Monday is 0 and Saturday is 5 |
| `while ...:` | Repeat the lines below for as long as the test is true. Here it moves forward until the weekday fits |
| `timedelta(days=1)` | A length of time that you can add to a date or subtract from it |
| `FREEZE[0] <= window < FREEZE[1]` | True when the window starts inside the freeze. The end of the freeze does not count as inside |
| `first_window(late)[1]` | The second value the function returns, which is the window. Counting starts at 0 |
| `f"{board:%d %b}"` | An **f-string**. Python replaces the part in braces with its value, here a day and a short month such as `17 Mar` |

<details>
<summary>View the Python example and expected output</summary>

The program follows the chain of cutoff, board and window, and skips any window inside the freeze. From the repository root, run `python3 tools/example.py REG-02`.

<!-- run-example -->
```python
from datetime import datetime, timedelta

FREEZE = (datetime(2027, 3, 25), datetime(2027, 4, 6))  # end is exclusive

def next_at(moment, weekday, hour):
    """First given weekday and hour at or after a moment. Monday is 0."""
    day = moment.replace(hour=hour, minute=0)
    while day.weekday() != weekday or day < moment:
        day += timedelta(days=1)
    return day

def first_window(submitted):
    cutoff = next_at(submitted, 0, 12)        # Monday noon
    board = next_at(cutoff, 2, 14)            # Wednesday 14:00
    window = next_at(board, 5, 2)             # Saturday 02:00
    while FREEZE[0] <= window < FREEZE[1]:
        window += timedelta(days=7)
    return board, window

early = datetime(2027, 3, 15, 11)
late = datetime(2027, 3, 16, 9)
for name, submitted in [("early", early), ("late", late)]:
    board, window = first_window(submitted)
    print(f"{name}: board {board:%d %b}, window {window:%a %d %b %H:%M}")

slip = first_window(late)[1] - first_window(early)[1]
closes = first_window(early)[1] + timedelta(hours=4)
print(f"22 hours later costs {slip.days} days")
print(f"start the backout by {closes - timedelta(minutes=45):%H:%M}")
assert late - early == timedelta(hours=22) and slip.days == 21
# The naive answer, the next Saturday after the board, is frozen.
naive = next_at(first_window(late)[0], 5, 2)
assert FREEZE[0] <= naive < FREEZE[1]
```

```text
early: board 17 Mar, window Sat 20 Mar 02:00
late: board 24 Mar, window Sat 10 Apr 02:00
22 hours later costs 21 days
start the backout by 05:15
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Asking for the window when the code is ready | The cutoff has passed and a freeze is next. | Ask for cutoffs and freezes in week one. Plan the release date backwards from them. |
| Writing "low risk" on the record | The board has your opinion and no facts. | Give the number of tests, the people affected and the backout time. |
| Planning a window with no room for the backout | At closing time the change is half undone. | Add up the change, the checks and the backout. If they do not fit, shorten one. |
| Calling a deadline an emergency | The approver says no, and doubts you next time. | Show the harm before the next window and why no workaround holds. |
| Leaving the result out of the record | Nobody can show later that the checks ran. | Write actual times and results before the window closes. |

## Field case

### Duplicate bag labels during the holiday freeze

An airport handles 12,000 bags a day and freezes changes from 15 December to 4 January. On 22 December your label service starts printing a duplicate label for about 1 bag in 400. A one-line fix passes its tests. The station manager wants it live tonight.

The airport’s written policy allows an emergency change only if all four statements are true.

| Test | Evidence on 22 December |
| --- | --- |
| Serious harm before the next normal window | 30 duplicates a day. Scanners stop every one before loading. |
| No workable alternative | Desk staff reprint in 40 seconds. That is 20 minutes a day in total. |
| Smallest possible change with a tested backout | One line, backout rehearsed |
| A named approver is available | Duty operations manager |

The first two statements are false. A working alternative costs 20 minutes a day. Submit a normal change for the first window after the freeze, and count duplicates daily so you notice if the rate changes.

**The facts change on 23 December.** A scanner in Terminal 2 fails. Nine duplicate bags are loaded onto the wrong flights before noon, and there are no spare staff to check by hand. The fix is on a branch that also contains a new shift report. What do you ask the duty manager to approve?

<details>
<summary>Decide what goes in tonight</summary>

Ask for an emergency change, because harm is happening now and the workaround has failed. Ask for the one-line fix alone. Build it from the version in production, rerun the tests and rehearse the backout again. The shift report adds risk that nobody has weighed.

Record who approved it and when, what was verified and the number of duplicates afterwards. Ask the board to review it at its first meeting.

</details>

## Practice

### 1. Basic · Move the decision time

A database upgrade uses the same window, 02:00 to 06:00. Its backout takes 90 minutes. Deployment takes two hours and checks take 45 minutes. How much spare time is there before the decision point?

<details>
<summary>Check your answer</summary>

The backout must begin by 04:30. Deployment and checks finish at 04:45, which is 15 minutes too late. The plan does not fit. Shorten a step, prepare part of the work earlier or ask for a longer window.

</details>

### 2. Intermediate · Repair a change record

Tomas rejects this record. "Upgrade search. Low risk. Tested. We can roll back if needed. Saturday."

1. Write the questions that a board member who does not know your product would ask.
2. Rewrite the record in at most eight lines. Use an invented search service for 40 warehouse staff.
3. Swap with a partner, or wait an hour and reread it. The record passes if the reader can name the check, the backout trigger and the person who decides.

<details>
<summary>Check your work</summary>

The board would ask what is replaced, who notices, what was tested, how you will know it worked, how long the backout takes and who can call it. One version reads "Search service 2.1 replaces 2.0 for 40 warehouse staff. Search is unavailable for up to 10 minutes. On a copy of production, 50 saved searches returned the agreed results. After release, Jun runs five of them. If any differs, or it is 05:20, Jun tells Mara to reinstall 2.0. That takes 25 minutes and was rehearsed on Thursday. No stored data changes. Mara deploys and Jun decides."

"Low risk" is a conclusion. Give the facts and let the board reach it.

</details>

### 3. Advanced · Plan a window on the night the clocks change

Allow 45 to 60 minutes. Write a small Python program.

Fernhurst Parcels is a fictional courier in Germany. Its change window is Sunday from 01:00 to 05:00, local time. Your release needs 70 minutes to deploy, 40 minutes to check and 75 minutes to back out. **UTC** is the world’s reference clock, and it never moves for summer. Germany is normally one hour ahead of it. On Sunday 28 March 2027 the clocks go forward at 01:00 UTC, so 02:00 local time becomes 03:00.

1. Work out how much real time the window holds on 21 March, on 28 March and on 18 April. Convert to UTC before you subtract.
2. For each date, print the real length, the spare minutes and the local decision time.
3. Fernhurst freezes from 1 to 12 April. Your record cannot reach a board before 24 March. Which date do you ask for, and what do you change in the plan?
4. Your colleague says "The decision time is 03:45 either way, so nothing changes." Explain what is wrong with that.

<details>
<summary>Compare with a worked solution</summary>

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `timezone(timedelta(hours=1))` | A clock that is always one hour ahead of UTC |
| `datetime(..., tzinfo=WINTER)` | A date and time that knows which clock it was read from |
| `.astimezone(UTC)` | The same moment, read from the UTC clock |
| `deploy=DEPLOY` | A default. A call that leaves this value out gets 70 |
| `(closes - opens).total_seconds() // 60` | The length in whole minutes. `//` divides and drops the remainder |
| `{day:02}` | Inside an f-string, write a number with two digits, such as `04` |
| `plan(3, 21)[:2]` | The first two of the values that `plan` returns |

```python
from datetime import datetime, timedelta, timezone

UTC = timezone.utc
CLOCKS_CHANGE = datetime(2027, 3, 28, 1, tzinfo=UTC)
WINTER, SUMMER = timezone(timedelta(hours=1)), timezone(timedelta(hours=2))

def to_utc(year, month, day, hour):
    """German wall-clock time to UTC, for spring 2027."""
    winter = datetime(year, month, day, hour, tzinfo=WINTER).astimezone(UTC)
    if winter < CLOCKS_CHANGE:
        return winter
    return datetime(year, month, day, hour, tzinfo=SUMMER).astimezone(UTC)

def to_local(moment):
    return moment.astimezone(WINTER if moment < CLOCKS_CHANGE else SUMMER)

DEPLOY, CHECK, BACKOUT = 70, 40, 75

def plan(month, day, deploy=DEPLOY):
    opens, closes = to_utc(2027, month, day, 1), to_utc(2027, month, day, 5)
    length = int((closes - opens).total_seconds() // 60)
    spare = length - deploy - CHECK - BACKOUT
    checked = to_local(opens + timedelta(minutes=deploy + CHECK))
    decide = to_local(closes - timedelta(minutes=BACKOUT))
    return length, spare, f"{checked:%H:%M}", f"{decide:%H:%M}"

for month, day in [(3, 21), (3, 28), (4, 18)]:
    length, spare, checked, decide = plan(month, day)
    print(f"{day:02}/{month:02}: {length} min, spare {spare}, "
          f"checks end {checked}, decide by {decide}")

assert plan(3, 21)[:2] == (240, 55)
assert plan(3, 28)[:2] == (180, -5)
assert plan(3, 28, deploy=40)[1] == 25
```

It prints this.

```text
21/03: 240 min, spare 55, checks end 02:50, decide by 03:45
28/03: 180 min, spare -5, checks end 03:50, decide by 03:45
18/04: 240 min, spare 55, checks end 02:50, decide by 03:45
```

**Which date.** A record that reaches the board on 24 March can use 28 March, or wait until 18 April because 4 and 11 April are frozen. On 28 March the window holds three real hours, and the plan needs 185 minutes. It misses by 5.

A good request offers two choices. Go in on 28 March with the program copied to the servers on Saturday, if that is allowed outside the window. If the copy saves 30 minutes, the spare time becomes 25. Or go in on 18 April with 55 minutes to spare. If nothing is harmed by waiting, 18 April is safer.

**What is wrong with the colleague’s sentence.** The decision time does read 03:45 on both nights. On a normal night the checks end at 02:50, an hour before it. On 28 March they end at 03:50, five minutes after it. The clock face hides the missing hour.

**Check yourself.** A subtraction of local times gives 240 minutes for every date. If your program says 240 for 28 March, convert to UTC first. A reviewer would also look for the time zone written next to every time in the change record. For real calendars, use Python’s [`zoneinfo`](https://docs.python.org/3/library/zoneinfo.html) in place of a hand-written rule. Windows has no time zone list of its own, so install the `tzdata` package there. Convert to UTC even then. If you subtract two times in the same named zone, Python compares the clock faces and gives 240 again.

</details>

## Quiz

1. Records close on Monday at noon for a Wednesday board. Windows are on Saturdays. A freeze covers the next two Saturdays after this week’s. You submit on Tuesday. When can the release go in?
   - A. The Saturday of this week, if the board agrees
   - B. The Saturday of next week, after the next board
   - C. The third Saturday after this week’s

2. A window closes at 06:00 and the rehearsed backout takes 50 minutes. At 05:10 one check is failing and the cause looks close. What should happen?
   - A. Begin the backout now
   - B. Investigate until 05:40, then decide
   - C. Leave the release in and repair it on Monday

3. During a freeze, a report loads in nine seconds where it used to take three. Staff can still finish their work. How should you handle a tested fix?
   - A. As an emergency change, because the fix is ready and tested
   - B. As a normal change in the first window after the freeze
   - C. As a standard change, because the fix was tested and is small

<details>
<summary>Answers and explanations</summary>

1. **C** — Tuesday misses this week’s cutoff, so the record goes to next week’s board. The next two Saturdays are frozen, which leaves the third.
2. **A** — At 05:10 the backout finishes exactly at 06:00. Any later start risks leaving production broken after the window closes.
3. **B** — Work continues, so there is no serious harm to stop. A passing test shows the fix is ready and says nothing about urgency.

</details>

## Interview

Take two minutes. Your sponsor says "Just push the fix, we’ll do the paperwork later." The customer is in a quarter-end freeze. Score one point for each item.

- Ask what harm occurs before the next window.
- Name the workaround and its cost.
- Offer the smallest change with a tested backout.
- Name the customer’s approver and the later review.

## Handoff

Give the change manager the record, the rehearsal result and the names of people on call during the window. Afterwards, add the verification result and actual times. Put the next cutoffs and freezes in your team’s calendar.

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 100 minutes.

### In the field

**Some customers have this written into law.** One example is [Delegated Regulation (EU) 2024/1774](https://eur-lex.europa.eu/eli/reg_del/2024/1774/oj/eng). It adds detail to DORA, the EU regulation on technology risk in finance, which has applied since 17 January 2025. Article 17 lists what a covered financial entity must include in its change procedures. It binds the financial entity, and it says nothing about companies outside the scope of DORA. Some smaller entities follow a simplified set of rules instead. Whether Tomas’s leasing company is covered is a question for its lawyers. The list has eight points, checked on 25 December 2026. Five of them map closely to the record you just saw.

| Article 17 asks for | Where it appears in this lesson |
| --- | --- |
| Independence between those who approve a change and those who request or implement it | Tomas’s board decides. Noor deploys. |
| The purpose, scope, timeline and expected outcomes, written down and communicated | What changes, why now, the window, the verification |
| Fall-back procedures and responsibilities, including who can abort | The backout, the decision time, who can stop the change |
| Procedures for emergency changes with adequate safeguards | The named approver and the smallest fix |
| Documenting, assessing and approving emergency changes after they are made | The board’s later review |

The other three are a check that security requirements are met, clear roles for planning, testing and quality, and a look at how the change affects existing security measures. The invoicing record says little about security. A customer covered by this rule may ask you to add it.

Outside finance, the same ideas appear in NIST SP 800-53, a US catalog of controls. US federal agencies must choose controls from it under a standard called [FIPS 200](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.200.pdf), and other organizations may choose to use it. It asks organizations in control CM-3 to review, approve, document and keep records of changes. The organization that adopts it chooses how long to keep them.

**Tools hold the record.** Large customers run changes through a ticket system, so your record becomes a form with required fields. Your delivery pipeline can enforce part of the process. GitHub Actions, for example, can [hold a deployment until a reviewer approves it](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/review-deployments), and it can be set to stop people approving a deployment they started. The customer’s board may still want its own approval. Ask which record counts.

**Freezes come in strengths.** GitLab publishes its own rules and calls a freeze a [production change lock](https://handbook.gitlab.com/handbook/engineering/infrastructure-platforms/change-management/). There are three types.

| Lock | What it stops | What still goes |
| --- | --- | --- |
| Advisory | Higher-risk infrastructure changes | Ordinary deployments |
| Soft | The above, plus some database steps | Ordinary deployments, with the on-call engineer involved |
| Hard | All deployments and all infrastructure changes | Fixes for a serious live incident, approved by the on-call engineer and the incident manager |

So when a customer says "we’re in a freeze", ask which systems, which kinds of change and who can approve an exception.

**Where the simple version breaks.**

- **Two calendars.** Your release may need a firewall change from another team with another board. The later window decides your date.
- **Small, frequent releases.** A weekly board suits a weekly release. For a team that ships daily, ask the customer whether tested, reversible changes of one type can become a standard change.
- **A backout that expires.** After a data migration, the old version may work for an hour and be useless by Monday. Write down until when the backout is possible. The real case turns on this.
- **Approval as a rubber stamp.** A board that reads 60 records in an hour is not checking any. Put the riskiest line first.

> [!TIP]
> Send the change manager a draft two days before the cutoff. They know what the board will ask, and most rejections are for a missing field.

### A real case

In April 2018 the UK bank TSB moved its customers onto a new banking platform over one weekend. The data arrived safely. The platform began failing at once, and branches, telephone, online and mobile banking were all disrupted. The bank did not return to normal running until 10 December 2018. It paid £32.7 million to customers in redress. In December 2022 two UK regulators, the Financial Conduct Authority and the Prudential Regulation Authority, [fined it a total of £48.65 million](https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings).

The Financial Conduct Authority’s [final notice](https://www.fca.org.uk/publication/final-notices/tsb-bank-plc-2022.pdf) reads like an expanded version of this lesson.

- **Time ran out for checks.** Testing phases ran late and then in parallel. Testing ended the day before the decision to go ahead.
- **A risk decision looked technical.** The scope of one type of test was reduced outside the proper forum, and the risk of skipping it was not reported. The notice says the test would probably have found a fault that later cut off internet and mobile banking.
- **Approval rested on intentions.** The supplier’s readiness letter was partly a statement of intention or expectation. It did not state as fact that the work was complete.
- **There was no way back.** After the main event, returning to the old platform was essentially impossible.

Your releases are far smaller. The questions are the same. Which checks have really finished? Who accepted the ones that were cut? Until what time can we go back?

### Project task

Build a small change desk for a fictional customer, Quillbridge Theatres, which sells tickets online. Allow 75 to 100 minutes. You need Python and its standard library. The work prepares you for [CAP-04](../CAP-04/README.md), where a customer upgrades to your release and must survive a failed upgrade.

1. **Build the basic version.** Write Quillbridge’s calendar as a JSON file: cutoff Thursday 17:00, board Friday 10:00, window Tuesday 03:00 to 05:00, freeze 10 to 31 December 2027. Write a function that takes a submission time and returns the board and the first open window. Work three cases out by hand first, including one that lands in the freeze.
   **Check.** The program agrees with your three hand-worked answers. A record submitted at exactly 17:00 on Thursday makes the cutoff, and one minute later misses it.
2. **Extend it with a record check.** Store change records as JSON files with the fields from the worked example. Write a check that lists every problem in a record: an empty field, the same person approving and deploying, or a plan that does not fit the window with its backout. Create one good record and three faulty ones.
   **Check.** The good record prints as ready. Each faulty record prints its own problem, and a record with two faults prints both.
3. **Harden it with a gate.** Write a function that decides whether a deployment may start now. It allows an approved record inside its window, or an emergency with a named approver and a reason. It refuses everything else. Append every decision to a log file, including refusals, with the time and the reason.
   **Check.** It allows 03:00 exactly and refuses 05:00 exactly. It refuses a start so late that the backout no longer fits. An emergency without an approver is refused and logged, and one with an approver and a reason is allowed. After these five calls the log has five lines.

### Keep learning

- [Atlassian on change management](https://www.atlassian.com/itsm/change-management). A plain introduction to standard, normal and emergency changes from a company that sells ticket software. Read the section on types. Suits a Basic reader.
- [GitLab’s change request template](https://gitlab.com/gitlab-com/gl-infra/production/-/blob/master/.gitlab/issue_templates/change_management.md). A real, public form with a technician, a reviewer, timed steps and a rollback section. Compare it with the record above. Suits an Intermediate reader.
- [NIST SP 800-128](https://csrc.nist.gov/pubs/sp/800/128/upd1/final). A guide to managing system configuration securely. Read section 3.3 on controlling changes, including unscheduled ones. Suits an Intermediate reader.
- [Release Engineering](https://sre.google/sre-book/release-engineering/), chapter 8 of Google’s Site Reliability Engineering book, free online. Read it to see how a company that releases often keeps control and records. Suits an Advanced reader.
- [TSB final notice](https://www.fca.org.uk/publication/final-notices/tsb-bank-plc-2022.pdf). Read section 2, the summary, for how a regulator reconstructs a change years later. Suits an Advanced reader.

## Sources

- [NIST SP 800-53 Revision 5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf) control CM-3 covers reviewing, approving, documenting and retaining records of changes, and mentions change advisory boards.
- [NIST SP 800-128](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-128.pdf) says unscheduled emergency changes are still managed and are reviewed by the board as soon as practical afterwards.
- [GitLab change management](https://handbook.gitlab.com/handbook/engineering/infrastructure-platforms/change-management/) shows a real change lock, including who may approve incident changes during a hard lock. The calendars and the four emergency tests in this lesson are fictional.
- [Delegated Regulation (EU) 2024/1774](https://eur-lex.europa.eu/eli/reg_del/2024/1774/oj/eng), Article 17(1), lists the change management elements in points (a) to (h). [Regulation (EU) 2022/2554](https://eur-lex.europa.eu/eli/reg/2022/2554/oj/eng), known as DORA, sets who is covered in Article 2, the simplified framework in Article 16 and the start date in Article 64.
- [FCA press release on TSB](https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings), 20 December 2022, gives both fines and the redress. The [final notice](https://www.fca.org.uk/publication/final-notices/tsb-bank-plc-2022.pdf) supports the testing findings in paragraphs 2.13 and 2.14, the supplier letter in 2.25, the date normal running returned in 2.7 and the missing way back in 4.50 and 4.51.
- [Directive 2000/84/EC](https://eur-lex.europa.eu/eli/dir/2000/84/oj/eng) starts summer time in EU member states at 01:00 GMT on the last Sunday in March, which is 28 March in 2027.
- [GitHub on reviewing deployments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/review-deployments) describes required approval and the setting that prevents self-approval.

---

[← From a requirement to a control and evidence](../REG-01/README.md) · [Regulated delivery](../../topics/REG.md) · [Security questionnaires and review meetings →](../REG-03/README.md)
