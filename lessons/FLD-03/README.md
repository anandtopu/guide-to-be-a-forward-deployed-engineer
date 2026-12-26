# FLD-03 · Escalation and expectation management

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 3 of 8

**35 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [DSC-02](../DSC-02/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Deliver a one-minute outage update that tells the customer how to operate safely while the team investigates.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a field exercise in writing and speaking. You will write a short message for people affected by a fault, ask one named person for help and read your update aloud against a clock. You need a text editor and a timer. The Python example is optional.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say who can approve a particular action, as in [DSC-02](../DSC-02/README.md#worked-example).
- Explain why a problem that customers feel right now needs attention even when the monthly numbers look fine, as in [OPS-06](../OPS-06/README.md#key-idea).
- Read 24-hour times in UTC and add minutes across midnight. [UTC: The World’s Time Standard](https://www.timeanddate.com/time/aboututc.html) is a short primer.
- Turn a count into a percentage. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) covers it.
- Optional. Run one command in a terminal for the Python check. [ENG-01](../ENG-01/README.md) teaches that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Incident.** An unplanned fault that stops or weakens something customers depend on, and that someone is working to fix. Taught in [OPS-06](../OPS-06/README.md).
- **On-call.** It is this person’s turn to respond to urgent problems. Taught in [OPS-06](../OPS-06/README.md).
- **Escalation.** A request to a named person to take a specific action by a stated time, made when the current owner cannot fix or decide something alone. New in this lesson.
- **Status update.** A short message that tells affected people what is known, what to do in the meantime and when they will hear from you next. New in this lesson.
- **Workaround.** A temporary way to keep working that reduces one specific risk while the fault is still there. New in this lesson.
- **Cadence.** The agreed gap between one update and the next, such as every fifteen minutes. New in this lesson.
- **Acknowledge.** To reply that you have seen a request and taken it on. New in this lesson.
- **Stale data.** Information older than it should be. Here, a store’s stock count more than five minutes old.

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. It is 23:55 UTC. You promise to speak again in fifteen minutes. What time is that, and on which day?</summary>

00:10 UTC on the next day. Five minutes take you to midnight and the other ten carry over. If 24-hour times are unfamiliar, read the UTC primer linked above.

</details>

<details>
<summary>2. The sponsor has approved the budget for your pilot. Does that allow you to switch off the live stock feed for an hour?</summary>

No. Approval for money is one decision. Changing a live system is another, and it belongs to whoever is responsible for that system. If you were unsure, revisit [DSC-02](../DSC-02/README.md#key-idea).

</details>

**Pick your path.** New to incident communication: read in order. Have written outage updates before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Separate **what you observed**, **what you suspect** and **what happens next**. Customers can act on a verified symptom and a workaround even before you know its cause.

If order receipts are arriving late, say “Check the order history before submitting again.” Saying “The email provider is down” could send the team in the wrong direction when all you have observed is a delay.

You have heard this done well on a stopped train. “We are being held at a red signal. I do not know the reason yet. Please stay on the train. I will speak to you again in five minutes.” The driver has told you what is happening, admitted what is unknown, told you what to do and promised when you will hear more. Compare it with silence, or with “we will be moving shortly”, repeated for half an hour.

Every statement you make during a fault belongs in one of three boxes.

| Box | What goes in it | Example | How to say it |
| --- | --- | --- | --- |
| Observed | Something you or a system measured, with a time | Stock data is more than five minutes old at 18 stores at 14:00 | State it plainly, with the number and the time |
| Suspected | A possible cause or link that nobody has checked | A vendor’s maintenance window overlaps the fault | Call it a lead. Say that the cause is not confirmed |
| Next | What people should do, what the team is doing and when you will speak again | Confirm stock on the shelf. Next update at 14:15 | Give an instruction and a clock time |

A **workaround** is a temporary way to keep working while reducing a specific risk. Test it against the person’s next decision. A clerk who needs to promise stock can call the store, but a clerk handling hundreds of online orders cannot call for each one. For that queue, the safer temporary action might be to pause pickup promises. Ask the shift lead whether the alternative is practical and what evidence will let staff return to the usual process.

**Why a customer cares.** People fill silence with guesses. Store staff who hear nothing will keep promising stock they cannot see, and a sponsor who hears “soon” will repeat it to their own manager. A plain update gives staff a safe action and gives the sponsor something true to pass on. You cannot promise when the fault will end. You can always promise when you will next speak, and keep that promise.

> [!TIP]
> Promise the time of the next update. You control when you communicate. You do not control when the cause is found.

## Scenario

At 14:00 UTC, 18 of 60 stores have inventory data older than five minutes. Checkout is still available. A vendor maintenance window overlaps the outage. The sponsor wants a cause and a restoration time now.

An escalation asks a named person to take a specific action. An update tells affected people what to do while that action is underway. Both need a clock.

The customer is a retail chain with 60 stores. Each store sends its stock changes to a central system every few minutes. The website uses those numbers to promise that an item can be collected from a store. When a store’s numbers are stale, staff and the website can promise an item that has already been sold.

You are the engineer on site for a pilot, and the fault is in a system your team does not own. Five people or groups need something from you in the next few minutes.

| Who | What they need now | What they do not need |
| --- | --- | --- |
| Store staff at the 18 stores | A safe way to answer “can I collect it today?” | Queue names and vendor details |
| Shift lead for store operations | To know whether the workaround is practical on the floor | A guess about the cause |
| Sponsor, the head of retail operations | Something true to tell their own manager, and a time for more | A promise you cannot keep |
| Inventory on-call engineer | A precise symptom and one clear request | A long story |
| Incident lead | To know if nobody has picked the problem up | To be copied on everything |

The constraint is that you know very little. You have a count, a time and a coincidence. Success in the first fifteen minutes is that every affected store knows what to do, one named engineer has accepted the investigation, and everyone knows when they will hear from you again.

### How it works

There are two kinds of message, and each has a fixed set of parts.

**A status update has five parts.** It goes to the people affected.

| Part | Question it answers |
| --- | --- |
| Impact | Who is affected, how badly and since when? |
| Known facts | What still works? What have we verified? |
| Uncertainty | What do we not know yet? |
| Workaround | What should I do differently right now? |
| Next update | At what clock time will I hear from you again? |

**An escalation has four parts.** It goes to one person.

| Part | Question it answers |
| --- | --- |
| Named person | Who is being asked? |
| Observation | What exactly was seen, and when? |
| Request | What specific action do you want from them? |
| Deadline and next step | By when should they acknowledge, and who do you go to if they do not? |

The order of work matters as much as the wording.

```mermaid
flowchart TD
    A[Verify customer impact] --> B[Give operators a workaround]
    B --> C[Escalate to inventory on-call]
    C --> D[Set next update time]
    D --> E[Report progress even if unresolved]
```

The diagram runs from top to bottom. You verify the impact on customers first. Then you give operators a workaround, because they are making decisions while you read this. Then you escalate to the inventory on-call engineer. Then you set the time of the next update. At that time you report progress, even if nothing is resolved.

The people affected come before the investigation. An engineer’s instinct is to start with the cause. The stores cannot wait for that.

## Worked example

You will sort what you know, write the escalation and the first update, and set the clock.

### Step 1. Sort what you have

It is 14:00 UTC. Put every statement in a box before you write anything.

| Statement | Box | Evidence |
| --- | --- | --- |
| 18 of 60 stores have stock data older than five minutes | Observed | The freshness dashboard at 14:00 |
| Checkout is available at every store | Observed | Sales are still being recorded |
| A vendor maintenance window overlaps the fault | Observed, as timing only | The vendor’s notice |
| The vendor caused the fault | Suspected | Nothing yet. Two things happened at once |
| When stock data will be fresh again | Unknown | Nothing yet |

Work out the impact as a share: 18 ÷ 60 = 0.30, or **30%** of stores. The other 42 stores are unaffected.

The vendor’s window is an investigation lead. No causal link has been established, so it stays out of the message to stores.

### Step 2. Choose the workaround

Tell stores which decisions are unsafe. The unsafe decision is promising a customer that an item is ready to collect. Selling at the till is safe, because checkout works.

Test the workaround by asking the shift lead.

> **You** “If staff look at the shelf or the stockroom before they promise a pickup, can they keep serving?”
>
> **Shift lead** “For a customer in front of them, yes. It adds a minute.”
>
> **You** “What would tell them they can stop checking?”
>
> **Shift lead** “If I sell an item and see the count drop within five minutes, the store is back.”

You now have a workaround and the evidence that ends it.

Staff who take pickup orders for a store from somewhere else cannot see its shelf. For them, confirming stock locally means phoning the store. That is the wording you will meet in the field case and in the practice answers.

### Step 3. Escalate to one person

Ask inventory on-call to compare source timestamps with queue lag and acknowledge within five minutes. A **source timestamp** is the time a store sent a stock change. **Queue lag** is how far behind the central system is in receiving those changes. Comparing the two shows where the updates stop.

> “Ren, you are inventory on-call. At 14:00 UTC, 18 of 60 stores show stock older than five minutes. Checkout works. Please compare the time one affected store sent its last stock change with the time it arrived centrally, and tell me where it stops. Please acknowledge by 14:05 UTC. If I have not heard from you by then, I will go to the incident lead.”

| Part | Where it appears |
| --- | --- |
| Named person | Ren, inventory on-call |
| Observation | 18 of 60 stores stale at 14:00. Checkout works. |
| Request | Compare send time with arrival time for one affected store |
| Deadline and next step | Acknowledge by 14:05. Otherwise the incident lead is asked. |

Escalate to the incident lead if nobody acknowledges. Doing so is no criticism of Ren. A request that nobody has accepted has no owner, and the stores are waiting.

### Step 4. Write the first update

**A first update to stores** could read “At 14:00 UTC, inventory was stale at 18 of 60 stores (30%). Checkout is available. Confirm stock locally before promising pickup. We’re checking where updates stopped and will report again at 14:15 UTC.”

Check it against the five parts.

| Part | Words in the update |
| --- | --- |
| Impact | Inventory was stale at 18 of 60 stores (30%) at 14:00 UTC |
| Known facts | Checkout is available |
| Workaround | Confirm stock locally before promising pickup |
| Uncertainty | We’re checking where updates stopped |
| Next update | 14:15 UTC |

The update has 33 words. Read aloud, it takes under twenty seconds. It contains no cause, no vendor and no recovery time, because you have none of those.

Rewriting weak sentences is most of the skill. Compare these.

| Weak sentence | What is wrong with it | Stronger sentence |
| --- | --- | --- |
| “We’re looking into it.” | No impact, no instruction, no time | “18 of 60 stores show old stock counts. Check the shelf before promising pickup. Next update at 14:15 UTC.” |
| “Consumer lag on the inventory queue is elevated.” | True and useless to a cashier | “Stock counts at 18 stores are more than five minutes old.” |
| “Should be back shortly.” | A promise about something you do not control | “We do not have a recovery time yet. I will update you at 14:15 UTC.” |
| “Some stores may be affected.” | Staff cannot tell whether it means them | “These 18 stores are affected. The list is below.” |

### Step 5. Set the clock

Choose a fifteen-minute update cadence for this exercise. Write the next update as a clock time. “In fifteen minutes” goes stale as soon as someone reads it late. “14:15 UTC” does not.

Check the timestamp arithmetic, including midnight rollover. From 14:00, fifteen minutes later is 14:15 on the same day. From 23:55, fifteen minutes later is 00:10 on the next day. An update that says “next update at 00:10” without a date is clear enough at night. A log entry needs the date.

This commitment concerns communication only. At 14:15 you will speak, whatever you have learned.

```mermaid
sequenceDiagram
    participant Y as You
    participant S as Stores
    participant R as Inventory on-call
    participant L as Incident lead
    Y->>S: 14:00 update with workaround and next time
    Y->>R: 14:00 request with a five minute deadline
    R-->>Y: 14:03 acknowledged
    Y->>L: Escalates only if no reply by 14:05
    Y->>S: 14:15 update even if nothing changed
```

The diagram shows you, the stores, the inventory on-call engineer and the incident lead. At 14:00 you send stores the update with the workaround and the next time. At 14:00 you also send the on-call engineer a request with a five-minute deadline. In this run the engineer acknowledges at 14:03, so the message to the incident lead is never sent. It exists in the plan for the case where no reply comes by 14:05. At 14:15 you update the stores again, even if nothing has changed.

Keep a log as you go. It is the record a colleague will need if they take over from you.

| Time UTC | To | Message in brief | Promise made |
| --- | --- | --- | --- |
| 14:00 | Stores | 18 of 60 stale. Checkout works. Confirm stock locally. | Next update 14:15 |
| 14:00 | Ren | Compare send and arrival times for one store | Acknowledge by 14:05 |
| 14:03 | From Ren | “Acknowledged. Checking store 12.” | None |

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. It checks the two pieces of arithmetic in the update: the share of stores and the time of the next update. `timedelta(minutes=15)` adds fifteen minutes to a time and handles the change of day. From the repository root, run `python3 tools/example.py FLD-03`.

If you would like to read the code, [ENG-02](../ENG-02/README.md) explains functions and `assert`. These pieces are new.

| Code | What it means |
| --- | --- |
| `datetime(2026, 4, 3, 14, tzinfo=timezone.utc)` | 3 April 2026 at 14:00 on the UTC clock |
| `.strftime("%d %H:%M UTC")` | Write the time as text: day, hour and minute, then the letters UTC |
| `start.replace(hour=23, minute=55)` | The same day with a different clock time |
| `f"{18 / 60:.0%} affected"` | An **f-string**. Python replaces the part in braces with its value, and `:.0%` shows a whole percentage |

<!-- run-example -->
```python
from datetime import datetime, timedelta, timezone


def due(now):
    """Day and time of the next update, fifteen minutes after `now`."""
    return (now + timedelta(minutes=15)).strftime("%d %H:%M UTC")


start = datetime(2026, 4, 3, 14, tzinfo=timezone.utc)                # 3 April, 14:00 UTC
assert due(start) == "03 14:15 UTC"
assert due(start.replace(hour=23, minute=55)) == "04 00:10 UTC"      # crosses midnight
print(f"{18 / 60:.0%} affected, next update on day {due(start)}")
```

```text
30% affected, next update on day 03 14:15 UTC
```

</details>

The printed line confirms 30% and 14:15 on day 03. The second assertion is the midnight case: an update promised at 23:55 on day 03 falls due at 00:10 on day 04.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Naming a cause you have not confirmed | Stores blame the vendor, the team looks in one place, and you may have to take it back. | Call it a lead and say that the cause is not confirmed. |
| Promising a fix time | The time passes, and every later message is doubted. | Promise the time of the next update, and meet it. |
| Staying silent because nothing has changed | Staff assume they were forgotten and drop the workaround. | Send the update on time. “No change” is an update. |
| Giving a workaround nobody can follow | Staff ignore it, or the queue stops. | Ask the shift lead whether it is practical before you send it. |
| Asking “the channel” for help | Everyone assumes someone else has it. | Ask one named person for one action, with a deadline and a next step. |

## Field case

### The incident owner changes during the outage

The inventory incident crosses a shift boundary. At 14:12 UTC the engineer who has been talking to stores must leave. The next public update is due at 14:15. Two engineers are reading the incident channel. Neither has agreed to send it.

A handoff is complete when a specific person accepts responsibility. Leave a short record that someone joining late can act on.

| Item | Shift record at 14:12 UTC |
| --- | --- |
| Verified | 18 of 60 stores last reported stale stock. Checkout works. |
| Open question | Are new stock changes reaching the central queue? |
| Technical owner | Ren is comparing one store’s send time with its arrival time. |
| Customer action | Confirm physical stock by phone before promising pickup. |
| Communication | Pat owns the 14:15 update until another person accepts. |

> **Pat** “Kai, can you take store updates through 15:00? The next one is due in three minutes.”
>
> **Kai** “Accepted. I’ll send the current count at 14:15 and keep the phone check in place.”

Record the acceptance time. This takes a few seconds and prevents conflicting promises from two senders.

**Kai stays silent instead.** At 14:14 no new count is available. Draft Pat’s update.

<details>
<summary>Check the time and ownership</summary>

“At our last check, 18 of 60 stores showed delayed stock. We’re verifying the current count. Keep confirming pickup stock by phone. Next update by 14:30 UTC.” Pat sends it on time and escalates the coverage gap to the incident lead.

</details>

## Practice

### 1. Basic · Edit an unreliable update

Rewrite “The vendor broke stock sync. It’ll be fixed soon.” Use only the facts in the scenario and replace the promise with a specific next contact.

<details>
<summary>Check your answer</summary>

“At 14:00 UTC, 18 stores showed stock data more than five minutes old. We’re checking where updates stopped. We’ll report again by 14:15 UTC.”

</details>

### 2. Intermediate · Send two updates

1. Write five sentences covering impact, known facts, uncertainty, workaround and the next update.
2. Read them aloud. Cut jargon until the update fits one minute.
3. At 14:15 five stores are still affected. Give a second update that states what changed and what staff should keep doing.

<details>
<summary>Check your work</summary>

“Inventory is stale at 18 of our 60 stores. Checkout remains available and inventory on-call is tracing delivery delays. We have no confirmed cause or recovery time. Confirm stock by phone before promising pickup. I will update you at 14:15 UTC.”

At 14:15 give the new count and retain the workaround at affected stores. Commit to 14:30 UTC. A technical detail such as queue depth helps on-call but leaves cashiers without a decision.

</details>

### 3. Advanced · Take over a late-night incident

A different stock fault starts late in the evening. You take over store updates at 00:30 UTC on 4 April and read the log left by the previous sender. Its last row is the update you are about to send at 00:31. The chain still has 60 stores, and the agreed cadence is fifteen minutes.

| Update sent, UTC | Stores affected | Next update promised |
| --- | ---: | --- |
| 3 April 23:10 | 24 | 23:25 |
| 3 April 23:25 | 24 | 23:40 |
| 3 April 23:44 | 15 | 23:55 |
| 3 April 23:55 | 15 | 00:10 |
| 4 April 00:10 | 6 | 00:25 |
| 4 April 00:31 | 9 | 00:45 |

The handover note adds two facts. At 00:20 the dashboard showed 9 stores, up from 6. The previous sender asked Ren at 00:20 whether the three extra stores had the same fault, with an acknowledgment due by 00:25, and then waited for an answer before writing the update. No answer came. Checkout has worked throughout.

Work on paper or in Python. Hand in five things.

1. Which updates were late, and by how many minutes.
2. The share of stores affected at each update.
3. The update that should go to stores at 00:31, in five parts.
4. The escalation to the incident lead, in four parts.
5. One sentence on what the previous sender should have done at 00:25, and the condition you would require before telling stores that the fault is over.

<details>
<summary>Compare with a worked solution</summary>

**1. Two updates were late.** The 23:44 update was promised for 23:40, so it was 4 minutes late. The 00:31 update was promised for 00:25, so it was 6 minutes late. The 00:10 update crossed midnight and was on time.

**2. The shares are 40%, 40%, 25%, 25%, 10% and 15%.** 24 ÷ 60 = 0.40, 15 ÷ 60 = 0.25, 6 ÷ 60 = 0.10 and 9 ÷ 60 = 0.15.

**3. One possible update.** “At 00:30 UTC, 9 of 60 stores (15%) show stock counts more than five minutes old. That is up from 6 at 00:10, and this update is six minutes late. Checkout works at every store. We do not yet know why three more stores are affected. At the 9 stores listed below, keep checking the shelf before you promise a pickup. Next update at 00:45 UTC.”

The update says that the number went up. A message that reported only “9 stores” would hide the change that matters most to staff who thought the fault was ending.

**4. One possible escalation.** “Sam, you are incident lead. At 00:20 UTC the affected count rose from 6 stores to 9. Ren was asked at 00:20 whether the three extra stores share the earlier fault, with an acknowledgment due by 00:25, and has not replied. Please confirm who owns the investigation and acknowledge by 00:36 UTC. I am sending store updates every fifteen minutes and will include you in the next one at 00:45.”

**5. Send on time, then escalate.** At 00:25 the sender should have sent the update with the facts in hand, including the rise to 9, and escalated the missing acknowledgment in the same minute. Waiting for news made the update late and told stores nothing. Before telling stores the fault is over, require a new stock change at each affected store to arrive centrally within five minutes, and record who checked each store.

**How to check yourself.** A correct answer finds exactly two late updates, 4 and 6 minutes, and six percentages. If the 00:10 update gave you trouble, write the date beside each time. It was promised for 00:10 on 4 April and sent at 00:10 on 4 April, so it was on time. If your 00:31 update names a cause or a recovery time, look again at what the log contains. If your escalation has no deadline, the incident lead cannot tell whether you still need an answer.

This Python version checks the lateness and the shares. It was run as shown.

Reading it is optional. These pieces go beyond the worked example in [ENG-02](../ENG-02/README.md).

| Code | What it means |
| --- | --- |
| `for sent, affected, wait in LOG:` | Name the three values in each row. `sent` is itself a group of day, hour and minute |
| `at(*sent)` | The star hands over the day, hour and minute as three separate inputs |
| `(sent - due).total_seconds() // 60` | Subtract two times to get a length of time, turn it into seconds, then into whole minutes |
| `... if due and sent > due else 0` | Use the calculation when a promise exists and has passed. Otherwise use 0 |
| `f"{sent:%d %H:%M}"` | Inside an f-string, write a time as day, hour and minute |

```python
from datetime import datetime, timedelta, timezone

STORES = 60
LOG = [
    # sent (day, hour, minute), stores affected, minutes until the promised next update
    ((3, 23, 10), 24, 15),
    ((3, 23, 25), 24, 15),
    ((3, 23, 44), 15, 11),
    ((3, 23, 55), 15, 15),
    ((4, 0, 10), 6, 15),
    ((4, 0, 31), 9, 14),
]


def at(day, hour, minute):
    return datetime(2026, 4, day, hour, minute, tzinfo=timezone.utc)


due = None  # nothing was promised before the first update
for sent, affected, wait in LOG:
    sent = at(*sent)
    late = int((sent - due).total_seconds() // 60) if due and sent > due else 0
    status = f"LATE by {late} min" if late else "on time"
    due = sent + timedelta(minutes=wait)
    print(f"{sent:%d %H:%M} UTC  {affected}/{STORES} ({affected / STORES:.0%})  {status}  next due {due:%d %H:%M}")
```

```text
03 23:10 UTC  24/60 (40%)  on time  next due 03 23:25
03 23:25 UTC  24/60 (40%)  on time  next due 03 23:40
03 23:44 UTC  15/60 (25%)  LATE by 4 min  next due 03 23:55
03 23:55 UTC  15/60 (25%)  on time  next due 04 00:10
04 00:10 UTC  6/60 (10%)  on time  next due 04 00:25
04 00:31 UTC  9/60 (15%)  LATE by 6 min  next due 04 00:45
```

A reviewer would look for three things: the update admits the rise and the lateness, the escalation names one person and a deadline, and the closing condition is something a person can check at each store.

</details>

## Quiz

1. A supplier’s maintenance window overlaps a service incident. How should the incident lead describe that timing?
   - A. The supplier has confirmed a failure
   - B. Evidence the service has recovered
   - C. An investigation lead with cause unconfirmed

2. At 23:55 UTC you commit to an update in fifteen minutes. What have you promised?
   - A. A status update by 00:10 the next day
   - B. A diagnosis by 00:10
   - C. A full recovery at midnight

3. Five stores still have stale inventory. What should the update include?
   - A. The remaining impact and a workaround for those stores
   - B. An estimated recovery time extrapolated from the number of stores already restored
   - C. A return to normal procedures for all stores because checkout still works

<details>
<summary>Answers and explanations</summary>

1. **C** — Timing alone cannot identify the cause. Use independent observations to test it.
2. **A** — You control when you communicate. Resolution and diagnosis may take longer.
3. **A** — A partial recovery still affects decisions at the remaining locations.

</details>

## Interview

**Give a 60-second answer, then score it.** The sponsor calls and asks, “Was it the vendor?”

Give yourself one point for each observable behavior.

- You separate the evidence from the timing.
- You describe the investigation that is under way.
- You name the person who owns it.
- You commit to the time of the next update.

Repeat until you can score four without reading.

## Handoff

When the count reaches zero, the work is not finished. Send a closing note to the shift lead and the incident lead. A good handoff gives an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “At 15:05 UTC all 60 stores showed stock counts under five minutes old. We do not have a confirmed cause yet, and the vendor’s maintenance window is still only a lead. Before we close, each of the 18 affected stores needs one new stock change seen arriving centrally, and I have recorded who acknowledged each update. Ren owns the investigation and will report the cause, or the lack of one, by 10:00 UTC tomorrow. Stores can return to normal pickup promises once their own check passes.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | All 60 stores show fresh counts at 15:05 UTC. |
| Limitation | The cause is not confirmed. |
| Next action | One new stock change verified at each of the 18 stores before closing. |
| Owner | Ren reports on the cause by 10:00 UTC tomorrow. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson had one sender, one audience and one fault. A real incident keeps the same two messages and adds roles, levels and tools.

| | In this lesson | On a real project |
| --- | --- | --- |
| Sender | You | A named communications role, separate from the people fixing the fault |
| Audiences | Stores | Staff, sponsor, executives and sometimes the public, each with a different message |
| Approval | You write and send | A draft is checked by whoever leads the incident, then sent |
| Channel | A message to stores | A status page, a paging tool and an incident channel |

**Communication is a role.** Google’s Site Reliability Engineering book describes four jobs in an incident: command, operational work, communication and planning. The communication role gives periodic updates to the team and to stakeholders, so the people repairing the system are not interrupted. PagerDuty’s public incident guide calls the outward-facing version the customer liaison. That person drafts the message, has the incident commander approve it and then sends it, because the situation may have changed while the draft was being written. The guide tells the liaison to be clear about how customers are affected, because that is what they care about most, to prepare a default first message in advance, and never to guess.

**Severity decides the response.** PagerDuty’s guide defines five levels, from SEV-1 for a critical problem that needs public notice and executive attention down to SEV-5 for cosmetic bugs. Its rule for doubt is to treat the incident as the higher level and argue about it afterwards. Ask which levels your customer uses before the first incident.

**Handoffs are spoken and confirmed.** The same Google chapter says an outgoing incident commander should tell the next person in so many words that they are now in command, and should stay until that person has clearly accepted. The [field case](#field-case) is that rule applied to store updates.

**Estimates need care.** PagerDuty’s guide warns against telling customers that a fault will be fixed in ten minutes, because something else could happen, and customers get angry when you set an expectation you cannot keep. The real case below shows the opposite failure, where a company held back what it did know. Say what you know and how sure you are. Do not turn a hope into a time.

**Suspicions are wrong more often than you expect.** On 18 November 2025 the network company Cloudflare had a major outage. Its own report says the team first wrongly suspected a very large attack. The company’s status page, which runs on separate infrastructure, happened to fail at the same time, and that coincidence made the attack theory more convincing. The real cause was internal: a configuration file that had doubled in size.

A customer-facing incident moves through a small set of public states. PagerDuty’s guide gives a stock phrase for each.

```mermaid
stateDiagram-v2
    [*] --> Aware
    Aware --> Investigating: Impact verified
    Investigating --> Deploying: Fix chosen
    Deploying --> Investigating: Fix did not hold
    Deploying --> Resolved: Recovery verified
    Resolved --> [*]
```

The incident starts as Aware, when you know something is wrong. It becomes Investigating once the impact is verified. It moves to Deploying when a fix has been chosen and is going out. If the fix does not hold, it returns to Investigating. It becomes Resolved only when recovery has been verified. Each state has its own opening phrase, and the five parts of an update follow it.

The simple version in this lesson breaks in four places.

- **One message does not fit every audience.** Store staff need an instruction. An executive needs impact and a decision. Write the facts once and produce a version for each.
- **Your contact list may be inside the broken system.** Keep phone numbers and a way to reach affected customers somewhere the fault cannot touch.
- **Contracts and regulators have clocks of their own.** Some agreements and laws require notice within a fixed time. The customer’s legal or compliance team decides whether a clock has started and what must be sent. [REG-04](../REG-04/README.md) teaches how to build that timeline.
- **A fifteen-minute cadence is a choice.** A long, slow incident may move to hourly updates. Say so in an update when you change it.

> [!WARNING]
> Do not copy text from the engineers’ channel into a customer update. Internal messages contain guesses, names and details that were never checked. Rewrite from the observed facts every time.

### A real case

On 5 April 2022 a maintenance script at the software company Atlassian deleted 883 cloud sites belonging to 775 customers. The script had been given site identifiers where it should have had the identifiers of one app that was due for removal. Restoring every site took until 18 April, and some customers waited up to 14 days. Atlassian’s [post-incident review](https://www.atlassian.com/blog/how-we-build/post-incident-review-april-2022-outage) spends as much time on communication as on the technical fault. The deletion had also removed the affected customers’ site addresses and administrator contacts, so the company could not easily reach the people it most needed to reach, and those customers could not file support tickets in the usual way. Atlassian contacted customers directly first. Its first broad public statement came about 41 hours after the incident began, and the review says wider communication should have started much earlier. The company also held back restoration estimates in the early days. The review says it should have been open about what it knew and what it did not, because administrators could not plan without that. It adds that there was no communications playbook for an incident of that scale. Among the changes it promised were contact details stored outside the product, acknowledgment of incidents within hours through several channels, and a standard update covering what happened, who is affected, restoration progress and how to get help.

Take three things from it. A late or missing update did damage that was separate from the fault itself. Uncertainty is information, and saying “we do not know yet” would have let customers plan. And the template Atlassian promised afterwards has the same parts you practised: impact, known facts, what is uncertain, what to do and when to expect more.

### Project task

Run the communication for an incident of your own, with a clock. Allow 60 to 90 minutes. You need a text editor, a timer and, for step 3, Python.

A fictional company, Brightbox Lockers, runs parcel lockers at 80 sites. At 09:40 UTC, customers at 14 sites stop receiving the text message with their door code. Parcels are safe inside the lockers. A mobile network had planned work overnight. You may invent every other detail.

1. **Build the basic version.** Sort what you know into observed, suspected and unknown. Write the first update to site staff in five parts, and one escalation in four parts. Read the update aloud with a timer.
   **Check.** The update names no cause and gives a next update as a UTC clock time. It takes under one minute to read. A friend who hears it once can tell you what staff should do.
2. **Extend it.** Write the full log for a 90-minute incident: at least five updates, including one where nothing has changed, one partial recovery, one where the count goes up, and a handoff to another sender with the acceptance time recorded. For the partial recovery, write three versions from the same facts: for site staff, for the sponsor and for the on-call engineer.
   **Check.** Every update has all five parts and was sent by its promised time. The three versions agree on every number.
3. **Harden it.** Save your log as `updates.csv` with the time sent, the count affected and the time promised. Write a short script that reports the share affected and flags any late update. Add an incident that crosses midnight. Then write two templates with blanks for the facts: a first update for when the scope is still unknown, and a closing note.
   **Check.** The script flags a late update that you plant and reports the midnight update as on time. The closing template has a blank for how recovery was verified at each site.

Keep the log, the script and the templates. They are the communication half of the outage timeline in the third portfolio project, [CAP-03](../CAP-03/README.md).

### Keep learning

- [Customer Liaison](https://docs.pagerduty.com/ops-guides/incident-response-guide/customer-liaison) in PagerDuty’s incident response guide. One page on drafting, approving and sending customer messages during an incident, with phrases to adapt. Suits a Basic reader.
- [Severity Levels](https://docs.pagerduty.com/ops-guides/incident-response-guide/severity-levels) in the same guide. A worked table of five levels and what each one triggers. Read it before you ask a customer how they grade incidents. Suits an Intermediate reader.
- [Managing Incidents](https://sre.google/sre-book/managing-incidents/), chapter 14 of Google’s Site Reliability Engineering book, free to read online. It tells one incident twice, unmanaged and managed, and explains the roles and the handoff. Suits an Intermediate reader.
- [Incident Response](https://sre.google/workbook/incident-response/), chapter 9 of the Site Reliability Workbook, free to read online. It sets out coordination, communication and control as the three goals of a response, and argues for drills and prepared templates. Suits an Advanced reader.
- [Cloudflare outage on November 18, 2025](https://blog.cloudflare.com/18-november-2025-outage/). A detailed public report in which the first theory was wrong. Read the timeline and mark each statement as observed or suspected. Suits an Advanced reader.

## Sources

- [Vergadia’s customer skills](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/five-skills.md#L5-L12) adapts explanations to the listener and emphasizes follow-through.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) connects system performance and user behavior to service improvements.
- [PagerDuty, Customer Liaison](https://docs.pagerduty.com/ops-guides/incident-response-guide/customer-liaison) describes the draft, approval and send sequence, the advice to be clear about customer impact and the warning about resolution estimates.
- [PagerDuty, Severity Levels](https://docs.pagerduty.com/ops-guides/incident-response-guide/severity-levels) defines SEV-1 to SEV-5 and the rule for choosing between two levels.
- [Google, Site Reliability Engineering, chapter 14](https://sre.google/sre-book/managing-incidents/) describes the four roles and the explicit handoff of command.
- [Google, Site Reliability Workbook, chapter 9](https://sre.google/workbook/incident-response/) gives the three goals of a response and recommends prepared templates and drills.
- [Atlassian, Post-Incident Review on the Atlassian April 2022 outage](https://www.atlassian.com/blog/how-we-build/post-incident-review-april-2022-outage) reports the 883 sites, 775 customers, the dates, the lost contact details and the communication findings.
- [Cloudflare, outage on November 18, 2025](https://blog.cloudflare.com/18-november-2025-outage/) reports the first, mistaken theory of an attack and the internal cause.
- [Atlassian, Statuspage](https://www.atlassian.com/software/statuspage) is an example of a status page product for telling customers about disruptions.

All outside pages were opened on 25 December 2026.

---

[← Pilot rollout and adoption](../FLD-02/README.md) · [Customer delivery](../../topics/FLD.md) · [Runbooks and technical handoff →](../FLD-04/README.md)
