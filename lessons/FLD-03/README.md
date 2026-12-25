# FLD-03 · Escalation and expectation management

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 3 of 8

**20 minutes** · Field exercise · Python 3.10+ for the example · Builds on [DSC-02](../DSC-02/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Deliver a one-minute outage update that tells the customer how to operate safely while the team investigates.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Separate **what you observed**, **what you suspect** and **what happens next**. Customers can act on a verified symptom and a workaround even before you know its cause.

If order receipts are arriving late, say “Check the order history before submitting again.” Saying “The email provider is down” could send the team in the wrong direction when all you have observed is a delay.

A workaround is a temporary way to keep working while reducing a specific risk. Test it against the person’s next decision. A clerk who needs to promise stock can call the store, but a clerk handling hundreds of online orders cannot call for each one. For that queue, the safer temporary action might be to pause pickup promises. Ask the shift lead whether the alternative is practical and what evidence will let staff return to the usual process.

## Scenario

At 14:00 UTC, 18 of 60 stores have inventory data older than five minutes. Checkout is still available. A vendor maintenance window overlaps the outage. The sponsor wants a cause and a restoration time now.

An escalation asks a named person to take a specific action. An update tells affected people what to do while that action is underway. Both need a clock.

## Worked example

```mermaid
flowchart TD
    A[Verify customer impact] --> B[Give operators a workaround]
    B --> C[Escalate to inventory on-call]
    C --> D[Set next update time]
    D --> E[Report progress even if unresolved]
```

1. Tell stores which decisions are unsafe. The route to the vendor is an investigation lead. No causal link has been established.
2. Ask inventory on-call to compare source timestamps with queue lag and acknowledge within five minutes. Escalate to the incident lead if nobody acknowledges.
3. Choose a fifteen-minute update cadence for this exercise. Check the timestamp arithmetic, including midnight rollover. This commitment concerns communication only.

**A first update to stores** could read “At 14:00 UTC, inventory was stale at 18 of 60 stores (30%). Checkout is available. Confirm stock locally before promising pickup. We’re checking where updates stopped and will report again at 14:15 UTC.”

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py FLD-03`.

<!-- run-example -->
```python
from datetime import datetime, timedelta, timezone

def due(now):
    return (now + timedelta(minutes=15)).strftime("%d %H:%M UTC")

start = datetime(2026, 4, 3, 14, tzinfo=timezone.utc)
assert due(start) == "03 14:15 UTC"
assert due(start.replace(hour=23, minute=55)) == "04 00:10 UTC"
print(f"{18 / 60:.0%} affected, next update on day {due(start)}")
```

```text
30% affected, next update on day 03 14:15 UTC
```

</details>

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

### 1. Edit an unreliable update

Rewrite “The vendor broke stock sync. It’ll be fixed soon.” Use only the facts in the scenario and replace the promise with a specific next contact.

<details>
<summary>Check your answer</summary>

“At 14:00 UTC, 18 stores showed stock data more than five minutes old. We’re checking where updates stopped. We’ll report again by 14:15 UTC.”

</details>

### 2. Send two updates

1. Write five sentences covering impact, known facts, uncertainty, workaround and the next update.
2. Read them aloud. Cut jargon until the update fits one minute.
3. At 14:15 five stores are still affected. Give a second update that states what changed and what staff should keep doing.

<details>
<summary>Check your work</summary>

“Inventory is stale at 18 of our 60 stores. Checkout remains available and inventory on-call is tracing delivery delays. We have no confirmed cause or recovery time. Confirm stock by phone before promising pickup. I will update you at 14:15 UTC.”

At 14:15 give the new count and retain the workaround at affected stores. Commit to 14:30 UTC. A technical detail such as queue depth helps on-call but leaves cashiers without a decision.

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

In 60 seconds respond to “Was it the vendor?” Award one point each for separating evidence from timing, describing an investigation, naming an owner and committing to the next update.

**Handoff.** Record acknowledgments and verify a new inventory change at each affected site before closing.

## Sources

- [Vergadia’s customer skills](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/five-skills.md#L5-L12) adapts explanations to the listener and emphasizes follow-through.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) connects system performance and user behavior to service improvements.

---

[← Pilot rollout and adoption](../FLD-02/README.md) · [Customer delivery](../../topics/FLD.md) · [Runbooks and technical handoff →](../FLD-04/README.md)
