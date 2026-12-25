# REG-02 · Change windows, freezes and approvals

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 2 of 6

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [OPS-04](../OPS-04/README.md), [FLD-03](../FLD-03/README.md)

**Goal.** Fit a release into a customer’s change calendar, write the record that gets it approved and decide whether an urgent fix is an emergency.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **change window** is an agreed time when production may be altered. A **freeze** is a period when ordinary changes stop. A **change advisory board** is the group that reviews proposed changes and approves or rejects them.

Think of repainting a busy restaurant. The owner allows work on Monday mornings, refuses it in the week before New Year and wants to see the plan first. A painter who is ready on Monday afternoon has lost a week.

A tested release still needs an approval, a window and people awake to undo it. Learn the calendar in your first week, because a small delay can cost much more than its own length.

## Scenario

An equipment leasing company runs your invoicing connector. You have a tested release that corrects how partial months are billed. The finance team wants it before the April invoices. The change manager, Tomas, explains the local rules.

- Change records close on Monday at 12:00. The board meets on Wednesday at 14:00.
- Approved changes go in on Saturday from 02:00 to 06:00.
- Finance freezes production from 25 March through 5 April 2027 to close the quarter.

### How it works

Many customers sort changes into three kinds. Names vary, so ask for the local version.

- A **standard change** is routine and approved in advance, such as renewing a certificate with a tested script.
- A **normal change** goes to the board and waits for a window. Your release is one of these.
- An **emergency change** skips the queue to stop serious harm. A named person approves it and the board reviews it afterwards.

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

A rejected record waits for another board. The emergency path replaces the board with one named approver. Every deployment ends in a verified or backed-out result that someone writes down.

## Worked example

Compare two submission times for the same release.

1. **Monday 15 March at 11:00.** The record beats the noon cutoff. The board sees it on Wednesday 17 March. The next window is Saturday 20 March, before the freeze.
2. **Tuesday 16 March at 09:00.** The record misses the cutoff and waits for the 24 March board. The next Saturday is 27 March, inside the freeze. So is 3 April. The first open window is Saturday 10 April.
3. The second submission is 22 hours later than the first. The release arrives 21 days later, after the April invoices.

Tomas needs a **change record**, a short document that lets someone who never met you decide. Here is the one that went to the board.

| Field | Entry |
| --- | --- |
| What changes | Invoicing connector 3.4 replaces 3.3. Partial months are billed by day. |
| Who is affected | Finance, 6 people. No customer sees a change until April invoices. |
| Tests | 212 March invoices rerun on a copy. 9 changed, all approved by finance. |
| Verification | Preview bills for three known contracts without sending them. Expected totals are attached. |
| Backout | Reinstall 3.3 and repeat the previews. Rehearsed in 45 minutes. No data format change. |
| Decision time | Start the backout by 05:15 if any check fails. |
| People | Deployer, finance checker and the person who can stop the change |

The window closes at 06:00 and the backout takes 45 minutes, so 05:15 is the last moment to begin it. A team that wants spare time sets an earlier one. If a check is still failing at the decision time, stop investigating and go back.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py REG-02`.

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

### 1. Move the decision time

A database upgrade uses the same window, 02:00 to 06:00. Its backout takes 90 minutes. Deployment takes two hours and checks take 45 minutes. How much spare time is there before the decision point?

<details>
<summary>Check your answer</summary>

The backout must begin by 04:30. Deployment and checks finish at 04:45, which is 15 minutes too late. The plan does not fit. Shorten a step, prepare part of the work earlier or ask for a longer window.

</details>

### 2. Repair a change record

Tomas rejects this record. “Upgrade search. Low risk. Tested. We can roll back if needed. Saturday.”

1. Write the questions that a board member who does not know your product would ask.
2. Rewrite the record in at most eight lines. Use an invented search service for 40 warehouse staff.
3. Swap with a partner, or wait an hour and reread it. The record passes if the reader can name the check, the backout trigger and the person who decides.

<details>
<summary>Check your work</summary>

The board would ask what is replaced, who notices, what was tested, how you will know it worked, how long the backout takes and who can call it. One version reads “Search service 2.1 replaces 2.0 for 40 warehouse staff. Search is unavailable for up to 10 minutes. On a copy of production, 50 saved searches returned the agreed results. After release, Jun runs five of them. If any differs, or it is 05:20, Jun tells Mara to reinstall 2.0. That takes 25 minutes and was rehearsed on Thursday. No stored data changes. Mara deploys and Jun decides.”

“Low risk” is a conclusion. Give the facts and let the board reach it.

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

Take two minutes. Your sponsor says “Just push the fix, we’ll do the paperwork later.” The customer is in a quarter-end freeze. Score one point for each item.

- Ask what harm occurs before the next window.
- Name the workaround and its cost.
- Offer the smallest change with a tested backout.
- Name the customer’s approver and the later review.

## Handoff

Give the change manager the record, the rehearsal result and the names of people on call during the window. Afterwards, add the verification result and actual times. Put the next cutoffs and freezes in your team’s calendar.

## Sources

- [NIST SP 800-53 Revision 5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf) control CM-3 covers reviewing, approving, documenting and retaining records of changes, and mentions change advisory boards.
- [NIST SP 800-128](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-128.pdf) says unscheduled emergency changes are still managed and are reviewed by the board as soon as practical afterwards.
- [GitLab change management](https://handbook.gitlab.com/handbook/engineering/infrastructure-platforms/change-management/) shows a real change lock, including who may approve incident changes during a hard lock. The calendars and the four emergency tests in this lesson are fictional.

---

[← From a requirement to a control and evidence](../REG-01/README.md) · [Regulated delivery](../../topics/REG.md) · [Security questionnaires and review meetings →](../REG-03/README.md)
