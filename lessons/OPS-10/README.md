# OPS-10 · Cloud cost and unit economics

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 10 of 10

**30 minutes** · Intermediate · Calculator or Python 3.10+ · Builds on [OPS-03](../OPS-03/README.md), [SYS-01](../SYS-01/README.md)

**Goal.** Turn a cloud bill into a cost per completed task, then choose one saving and state what it does to reliability.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A cloud bill lists what you rented. **Unit cost** divides the full bill by the number of finished results the customer values, so you can compare months and designs.

A taxi costs its owner $200 a day in lease and fuel and makes 25 paid trips, so each trip costs $8. Parking the car overnight still costs the lease.

**Idle capacity** is the part you pay for while it does no work. Some idle time is waste. Some is a spare that keeps a promise when a machine fails. Know which one you are cutting.

## Scenario

A county archive scans old land records. A cloud service reads each page and creates a searchable entry. On 20 working nights a month, 3,000 scans arrive at 18:00 and must be ready by 08:00, a window of 14 hours. The archive's manager, Odile, has been told to cut the bill and asks, "Can we just halve the machines?"

Every price here is fictional. Twelve workers run all month, 720 hours each, at $0.50 an hour. The archive stores 20,000 GB at $0.03 per GB and transfers 8,000 GB out at $0.10 per GB. A worker spends three minutes on each scan.

Of the 60,000 scans processed in a month, archivists accept 52,000 as finished entries. The other 8,000 are unreadable or need a new scan.

```mermaid
flowchart LR
    A[Monthly bill] --> B[Busy compute]
    A --> C[Idle compute]
    A --> D[Storage]
    A --> E[Transfer]
    B --> F[Add all four]
    C --> F
    D --> F
    E --> F
    F --> G[Divide by accepted entries]
```

Split the bill into four parts to see which one is worth changing. Then add them back and divide by accepted entries. Leaving out idle time would flatter the service.

## Worked example

1. **Compute.** 12 workers × 720 hours × $0.50 is $4,320. The scans need 60,000 × 3 minutes, which is 3,000 busy hours or $1,500. The other 5,640 hours are idle and cost $2,820.
2. **Storage and transfer.** 20,000 × $0.03 is $600. 8,000 × $0.10 is $800.
3. **Unit cost.** The bill is $5,720. Divide by 52,000 accepted entries to get $0.11 each.

| Part | Monthly cost | Share |
| --- | --- | --- |
| Idle compute | $2,820 | 49% |
| Busy compute | $1,500 | 26% |
| Transfer | $800 | 14% |
| Storage | $600 | 10% |

Idle compute is the largest part, so start there. Shares are rounded and add to 99%.

**Halving the machines** fails at once. A night's work is 3,000 × 3 minutes, or 150 worker-hours. Six workers need 25 hours and the window is 14.

**Running workers only at night** looks better. Twelve workers for 14 hours on 20 nights cost $1,680. They take half an hour to start, then 12.5 hours to finish, so the entries are ready after 13 hours.

Now remove one worker, because machines fail. Eleven workers need 13.6 hours. The always-on fleet still makes it. The nightly fleet adds its half-hour start and finishes after 14.1 hours, just late. The cheaper plan can no longer lose a machine.

**Add one spare.** Thirteen nightly workers cost $1,820, which is $140 a month more than twelve. If one fails, the other twelve finish in 13 hours. The bill falls from $5,720 to $3,220, and each accepted entry costs about $0.062 instead of $0.11.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-10`.

<!-- run-example -->
```python
NIGHTS, SCANS, ACCEPTED, WINDOW = 20, 3000, 52_000, 14
STORAGE_AND_TRANSFER = 20_000 * 0.03 + 8_000 * 0.10

def monthly_bill(worker_hours):
    return worker_hours * 0.50 + STORAGE_AND_TRANSFER

def ready_after(workers, start_delay):
    """Hours from arrival until the whole night's scans are done."""
    if workers < 1:
        raise ValueError("no workers left")
    return start_delay + SCANS * 3 / 60 / workers

busy = NIGHTS * SCANS * 3 / 60
idle = 12 * 720 - busy
print(f"busy ${busy * 0.50:,.0f}, idle ${idle * 0.50:,.0f}")

plans = [("always on, 12", 12, 12 * 720, 0),
         ("nightly, 12", 12, 12 * WINDOW * NIGHTS, 0.5),
         ("nightly, 13", 13, 13 * WINDOW * NIGHTS, 0.5)]
for name, workers, hours, delay in plans:
    total = monthly_bill(hours)
    late = ready_after(workers - 1, delay)
    verdict = "on time" if late <= WINDOW else "late"
    print(f"{name}: ${total:,.0f}, ${total / ACCEPTED:.3f} each, "
          f"one lost {late:.1f} h {verdict}")

assert ready_after(6, 0) == 25            # halving the fleet misses the window
assert ready_after(11, 0.5) > WINDOW      # twelve nightly cannot lose a worker
assert ready_after(12, 0.5) <= WINDOW     # thirteen can
```
```text
busy $1,500, idle $2,820
always on, 12: $5,720, $0.110 each, one lost 13.6 h on time
nightly, 12: $3,080, $0.059 each, one lost 14.1 h late
nightly, 13: $3,220, $0.062 each, one lost 13.0 h on time
```

</details>

Test the failure before switching. Replay one full night of scans on a copy and stop one of the thirteen workers at the start. Time the finish and check that no scan was skipped.

## Field case

### The bill fell and every report got more expensive

A company inspects wind turbines with drones and turns the footage into reports. Finance sends two fictional months to the engineering lead, Bao, and asks what engineering broke.

| Month | Bill | Finished reports | Cost per report |
| --- | --- | --- | --- |
| September | $9,000 | 30,000 | $0.30 |
| October | $7,200 | 18,000 | $0.40 |

Bao checks which costs move with volume. The bill dropped by $1,800 when reports dropped by 12,000, which suggests $0.15 of **variable cost** per report. The remaining $4,500 is **fixed cost**, the always-on database and network that cost the same in a slow month.

Test that against both rows. 30,000 × $0.15 + $4,500 is $9,000. 18,000 × $0.15 + $4,500 is $7,200. Any two months can be fitted this way, so he also confirms the $4,500 on the invoice. The flight log supplies the reason. Storms grounded the drones, so the same fixed cost was spread over fewer reports. Engineering broke nothing.

The next request comes from sales. A new customer offers $0.20 a report for 10,000 extra reports a month. That is below the $0.40 average. With spare capacity, though, each extra report adds only $0.15 of cost and leaves $0.05, or $500 a month.

**A new requirement.** The customer now wants a standby copy in a second region. It adds $800 a month in fixed cost. What do you tell the account team?

<details>
<summary>Recalculate before discussing price</summary>

The $500 becomes a $300 monthly loss. To break even the price must cover $0.15 plus $800 ÷ 10,000, which is $0.23 a report. If only 5,000 reports arrive, break-even rises to $0.31. Give the account team both numbers and the option of a slower recovery promise without the standby. They own the price. You own the cost estimate.

</details>

## Practice

### 1. Quick check

A supplier says the archive's original service costs "about 9.5 cents a page". You calculated 11 cents. Both used the $5,720 bill. What did the supplier divide by?

<details>
<summary>Check your answer</summary>

All 60,000 scans, including the 8,000 that archivists rejected. $5,720 ÷ 60,000 is about $0.095. Odile cannot use a rejected scan, so accepted entries are the better denominator.

</details>

### 2. Compare two more savings

Start from the plan with thirteen nightly workers, $3,220 a month and 52,000 accepted entries. Spend ten minutes.

1. Better page alignment would halve the rejected scans from 8,000 to 4,000 with no change to the bill. Calculate the new cost per accepted entry.
2. Moving 15,000 GB of old images to a slower storage class would cost $0.01 per GB instead of $0.03. Retrieval takes 12 hours. The archive promises visitors an original image within one hour. Calculate the saving and its effect on that promise.
3. Recommend one change in two sentences. Include the unit cost, the effect on reliability and the test you would run first.

<details>
<summary>Check your work</summary>

Alignment gives 56,000 accepted entries, so $3,220 ÷ 56,000 is about $0.058. The night window is unchanged because the same scans are processed.

The storage move saves 15,000 × $0.02, or $300 a month. The bill becomes $2,920 and the unit cost about $0.056 with the original 52,000 entries. Check the price list for retrieval fees and minimum storage periods, which this sum leaves out. The move also breaks the one-hour promise for any image in the slow class.

A sound recommendation reads "Fix alignment first. It lowers each entry to about 5.8 cents and keeps both promises, and we will test it on one night's scans." The storage move saves slightly more per entry. Reconsider it if Odile agrees to a longer wait or the logs show images nobody requests.

</details>

## Quiz

1. A service costs $600 a month in total. It attempts 2,000 tasks and completes 1,500 of them. What is the cost per completed task?
   - A. $0.30
   - B. $0.17
   - C. $0.40

2. A team pays for 1,000 worker-hours at a fictional $0.50 an hour. The workers are busy for 400 of those hours. How much of the bill is idle capacity?
   - A. $300
   - B. $200
   - C. $500

3. Removing a spare worker saves $140 a month. Work must finish in 14 hours. With the spare, losing one worker means finishing in 13 hours. Without it, 14.1 hours. How should you describe the saving?
   - A. Free, because the work finishes on time on a normal night
   - B. A trade, because one failed worker would now cause a missed deadline
   - C. Impossible, because the work already misses its deadline every night

<details>
<summary>Answers and explanations</summary>

1. **C** — $600 ÷ 1,500 is $0.40. Dividing by 2,000 attempts gives $0.30 and hides the unfinished work.
2. **A** — 600 idle hours × $0.50 is $300. The 400 busy hours cost $200, and the whole bill is $500.
3. **B** — Normal nights look the same, so the lost protection stays invisible until a worker fails. The customer should make that choice knowingly.

</details>

## Interview

**Two minutes.** A customer wants 40% off the cloud bill by next month. What do you do first? Halfway through, they add that no deadline may slip. Score one point for each item.

- Split the bill and name the largest part.
- Define a completed task with the customer.
- Compare one change by unit cost and by what happens when a machine fails.
- Name a test and a way to reverse the change.

## Handoff

Give the budget owner the unit cost, its denominator and the date of the prices used. Record that the thirteenth worker is a deliberate spare, so the next cost review does not delete it. That spare covers up to 3,240 scans a night, only 8% above today, so recalculate before volume grows by 5%.

## Sources

- [FinOps Foundation on unit economics](https://www.finops.org/framework/capabilities/unit-economics/) separates resource measures such as cost per GB from business measures such as cost per transaction or case resolved, and describes marginal cost.
- [OpenCost specification](https://github.com/opencost/opencost/blob/develop/spec/opencost-specv01.md#idle-costs) treats idle cost in a Kubernetes cluster as the gap between the cost of the assets and the cost of the resources allocated or used. All prices and volumes in this lesson are invented.

---

[← Canary releases and automated aborts](../OPS-09/README.md) · [Deployment and operations](../../topics/OPS.md) · [Choose another topic →](../../README.md#learn-by-topic)
