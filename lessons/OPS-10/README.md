# OPS-10 · Cloud cost and unit economics

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 10 of 10

**45 minutes** · Intermediate · Calculator or Python 3.10+ · Builds on [OPS-03](../OPS-03/README.md), [SYS-01](../SYS-01/README.md)

**Goal.** Turn a cloud bill into a cost per completed task, then choose one saving and state what it does to reliability.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

A calculator is enough. You need no cloud account, and nothing here costs money. Every person, company, volume and price is invented, apart from the public case and the links under [Go deeper](#go-deeper). Never quote a price from this lesson to a customer.

**You should be able to**

- Say what "cloud" means and that you rent machines, storage and networks from a provider. [OPS-03](../OPS-03/README.md#key-idea) teaches this.
- Put a unit beside every number, and turn a total into a rate. [SYS-01](../SYS-01/README.md#how-it-works) teaches both.
- Work out a percentage of a total. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) is a short primer.
- Optional. Read a short Python function, from [ENG-02](../ENG-02/README.md).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Unit cost.** The full bill divided by the number of finished results the customer values. New in this lesson.
- **Worker-hour.** One worker rented for one hour, whether or not it does anything. Twelve workers for two hours are 24 worker-hours. New in this lesson.
- **Idle capacity.** The part of what you rent that is doing no work. New in this lesson.
- **Variable cost.** The part of a bill that grows with each extra result. New in this lesson.
- **Fixed cost.** The part of a bill that stays the same in a slow month and a busy one. New in this lesson.
- **Transfer.** Data that leaves the provider’s network, often charged by the gigabyte. New in this lesson.
- **Cloud.** Computers, storage and networks that you rent from a provider and control through its website or its programming interface. Taught in [OPS-03](../OPS-03/README.md).
- **Worker.** A program that runs in the background, picks up waiting jobs one at a time and does them. Taught in [SYS-02](../SYS-02/README.md).

**Ready check**

<details>
<summary>1. A job takes 3 minutes, and 600 jobs are waiting. How many worker-hours of work is that? How long do 10 workers need?</summary>

600 × 3 = 1,800 minutes, and 1,800 ÷ 60 = 30 worker-hours. Ten workers share it, so they need 3 hours. If the units were hard to follow, reread [step 1 in SYS-01](../SYS-01/README.md#how-it-works).

</details>

<details>
<summary>2. You rent a machine from a cloud provider and leave it running all weekend with no work. Does it appear on the bill?</summary>

Usually yes. You rent the machine by time, and the provider cannot tell whether your program is busy. If renting machines is new to you, reread the [key idea in OPS-03](../OPS-03/README.md#key-idea).

</details>

**Pick your path.** New to cloud bills: read in order. Can already split a bill into parts: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A cloud bill lists what you rented. **Unit cost** divides the full bill by the number of finished results the customer values, so you can compare months and designs.

A taxi costs its owner $200 a day in lease and fuel and makes 25 paid trips, so each trip costs $8. Parking the car overnight still costs the lease.

**Idle capacity** is the part you pay for while it does no work. Some idle time is waste. Some is a spare that keeps a promise when a machine fails. Know which one you are cutting.

Stay with the taxi for a moment. The owner could sell the spare tire and save a little. Every normal day would look the same. The first flat tire would cost a day of trips. A cost review that sees only "unused tire" will sell it every time, so somebody has to write down what the tire is for.

This is why a bill alone cannot tell you what to do. You need three numbers side by side.

| Number | Question it answers |
| --- | --- |
| The full bill | What did we spend? |
| Unit cost | What did each useful result cost? |
| The finish time when one machine fails | What promise does this money protect? |

A customer cares because they have to defend the spending to somebody. "The bill is $5,720" starts an argument. "Each finished record costs 11 cents, and about 5 of those are avoidable" starts a decision.

## Scenario

A county archive scans old land records. A cloud service reads each page and creates a searchable entry. On 20 working nights a month, 3,000 scans arrive at 18:00 and must be ready by 08:00, a window of 14 hours. The archive’s manager, Odile, has been told to cut the bill and asks, "Can we just halve the machines?"

Every price here is fictional. Twelve workers run all month, 720 hours each, at $0.50 an hour. The archive stores 20,000 GB at $0.03 per GB and transfers 8,000 GB out at $0.10 per GB. A worker spends three minutes on each scan.

Of the 60,000 scans processed in a month, archivists accept 52,000 as finished entries. The other 8,000 are unreadable or need a new scan.

The customer is the Orrinfell County Archive. Odile reports to a finance committee that sees one total each month. Visitors arrive at 08:00 and search last night’s entries, so a late night is noticed at the front desk. You succeed when Odile can take one change to the committee with its saving, its effect on a bad night and the test that proves it.

### How it works

#### 1. Every line on the bill is a quantity times a price

Bills run to thousands of lines, and almost all of them have the same shape: how much you used, times the price of one. Sort the lines by what makes them grow.

| Part | Charged by | Grows with | Archive example |
| --- | --- | --- | --- |
| Compute | Hours a machine is rented | How many machines you keep, and for how long | 8,640 worker-hours |
| Storage | Gigabytes kept for a month | Everything you never delete | 20,000 GB |
| Transfer | Gigabytes sent out | How much people download | 8,000 GB |

Compute surprises people. It grows with rented time and not with work done. A machine that waits all day costs the same as one that works all day.

#### 2. Split compute into busy and idle

Work out how many worker-hours the job needs, and subtract that from the hours you pay for.

`busy worker-hours = jobs × minutes per job ÷ 60`

`idle worker-hours = rented worker-hours − busy worker-hours`

#### 3. Choose the number to divide by

The number under the line is the **denominator**. It decides what the unit cost means. Ask the customer which result they would pay for. The archive can use an accepted entry. It cannot use a page that nobody can read. Dividing by every page scanned makes the service look cheaper than it is, and a design that produces more rubbish would look better still.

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

The diagram shows the monthly bill splitting into busy compute, idle compute, storage and transfer. All four are added back together, and the total is divided by accepted entries.

Split the bill into four parts to see which one is worth changing. Then add them back and divide by accepted entries. Leaving out idle time would flatter the service.

#### 4. Test each saving against a bad night

A saving that works on a normal night has passed half the test. Take one machine away and calculate the finish time again.

`finish time = start-up time + worker-hours of work ÷ workers left`

```mermaid
flowchart TD
    A[Largest part of the bill] --> B{Does it protect a promise?}
    B -->|No| C[Waste, so remove it]
    B -->|Yes| D[Recalculate with one machine lost]
    D --> E{Deadline still met?}
    E -->|Yes| F[Propose the saving and test it]
    E -->|No| G[Keep the spare or ask the customer to change the promise]
```

The diagram starts from the largest part of the bill and asks whether it protects a promise. If it does not, it is waste and you remove it. If it does, recalculate with one machine lost. When the deadline is still met, propose the saving and test it. When it is not, keep the spare, or ask the customer whether the promise can change.

The last box matters. You may not trade away a customer’s promise on their behalf. You can show them what it costs.

## Worked example

Before you read on, guess which of the four parts is the largest for the archive.

1. **Compute.** 12 workers × 720 hours × $0.50 is $4,320. The scans need 60,000 × 3 minutes, which is 3,000 busy hours or $1,500. The other 5,640 hours are idle and cost $2,820.
2. **Storage and transfer.** 20,000 × $0.03 is $600. 8,000 × $0.10 is $800.
3. **Unit cost.** The bill is $5,720. Divide by 52,000 accepted entries to get $0.11 each.

| Part | Monthly cost | Share |
| --- | --- | --- |
| Idle compute | $2,820 | 49% |
| Busy compute | $1,500 | 26% |
| Transfer | $800 | 14% |
| Storage | $600 | 10% |

```mermaid
xychart-beta
    title "Monthly bill by part, in dollars"
    x-axis ["Idle compute", "Busy compute", "Transfer", "Storage"]
    y-axis "Dollars" 0 --> 3000
    bar [2820, 1500, 800, 600]
```

The chart shows the same four parts as bars. Idle compute, at $2,820, is almost twice as tall as busy compute and more than the other two parts together.

Idle compute is the largest part, so start there. Shares are rounded and add to 99%.

**Halving the machines** fails at once. A night’s work is 3,000 × 3 minutes, or 150 worker-hours. Six workers need 25 hours and the window is 14.

**Running workers only at night** looks better. Twelve workers for 14 hours on 20 nights cost $1,680. They take half an hour to start, then 12.5 hours to finish, so the entries are ready after 13 hours.

Now remove one worker, because machines fail. Eleven workers need 13.6 hours. The always-on fleet still makes it. The nightly fleet adds its half-hour start and finishes after 14.1 hours, just late. The cheaper plan can no longer lose a machine.

**Add one spare.** Thirteen nightly workers cost $1,820, which is $140 a month more than twelve. If one fails, the other twelve finish in 13 hours. The bill falls from $5,720 to $3,220, and each accepted entry costs about $0.062 instead of $0.11.

| Plan | Monthly bill | Per accepted entry | Normal night | One worker lost |
| --- | --- | --- | --- | --- |
| Always on, 12 | $5,720 | $0.110 | 12.5 h | 13.6 h, on time |
| Always on, 6 | $3,560 | $0.068 | 25.0 h, late | 30.0 h, late |
| Nightly, 12 | $3,080 | $0.059 | 13.0 h | 14.1 h, late |
| Nightly, 13 | $3,220 | $0.062 | 12.0 h | 13.0 h, on time |

Read the last two rows together. They differ by about a quarter of a cent for each entry. That quarter of a cent is the price of losing a machine without anyone at the front desk noticing. Now Odile can decide whether it is worth paying, because she can see it.

The Python version keeps each plan as a group of four values in a list and loops over the list.

| Code | What it means |
| --- | --- |
| `52_000` | The number 52000. The underscore only helps you read it |
| `for name, workers, hours, delay in plans:` | Take each plan in turn and give its four values names |
| `f"${total:,.0f}"` | Text with the value filled in, with thousands separators and no decimals |
| `{total / ACCEPTED:.3f}` | The result of the division with three decimals. `.1f` shows one |
| `"on time" if late <= WINDOW else "late"` | The first word when the test is true, and the second when it is false |
| `raise ValueError("no workers left")` | Stop and report a problem. It prevents a division by zero |
| `assert ready_after(6, 0) == 25` | Stop with an error unless this is true |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Dividing by work attempted | Failed and rejected results make the service look cheaper than it is | Divide by results the customer accepts, and say so beside the number |
| Leaving idle time out of the unit cost | The largest part of the bill disappears from the discussion | Divide the full bill, then show busy and idle as separate lines |
| Checking a saving only on a normal night | The spare is cut, and the first failure misses the deadline | Recalculate the finish time with one machine lost |
| Reading a lower bill as an improvement | Volume fell, and each result may cost more than before | Put the bill and the unit cost side by side for every month |
| Leaving the spare unexplained | The next review sees an unused machine and deletes it | Record what the spare protects, and the volume at which it stops being enough |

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

### 1. Basic · Find the supplier’s denominator

A supplier says the archive’s original service costs "about 9.5 cents a page". You calculated 11 cents. Both used the $5,720 bill. What did the supplier divide by?

<details>
<summary>Check your answer</summary>

All 60,000 scans, including the 8,000 that archivists rejected. $5,720 ÷ 60,000 is about $0.095. Odile cannot use a rejected scan, so accepted entries are the better denominator.

</details>

### 2. Intermediate · Compare two more savings

Start from the plan with thirteen nightly workers, $3,220 a month and 52,000 accepted entries. Spend ten minutes.

1. Better page alignment would halve the rejected scans from 8,000 to 4,000 with no change to the bill. Calculate the new cost per accepted entry.
2. Moving 15,000 GB of old images to a slower storage class would cost $0.01 per GB instead of $0.03. Retrieval takes 12 hours. The archive promises visitors an original image within one hour. Calculate the saving and its effect on that promise.
3. Recommend one change in two sentences. Include the unit cost, the effect on reliability and the test you would run first.

<details>
<summary>Check your work</summary>

Alignment gives 56,000 accepted entries, so $3,220 ÷ 56,000 is about $0.058. The night window is unchanged because the same scans are processed.

The storage move saves 15,000 × $0.02, or $300 a month. The bill becomes $2,920 and the unit cost about $0.056 with the original 52,000 entries. Check the price list for retrieval fees and minimum storage periods, which this sum leaves out. The move also breaks the one-hour promise for any image in the slow class.

A sound recommendation reads "Fix alignment first. It lowers each entry to about 5.8 cents and keeps both promises, and we will test it on one night’s scans." The storage move saves slightly more per entry. Reconsider it if Odile agrees to a longer wait or the logs show images nobody requests.

</details>

### 3. Advanced · Price a fleet that the provider can take back

Allow 45 to 60 minutes. Use a calculator first, then the Python standard library.

Large cloud providers sell unused machines at a steep discount, on the condition that they can take them back at short notice. Amazon and Google call them spot machines. Here, call them **borrowed** workers, and call the normal ones **steady**. A colleague tells Odile, "Make all thirteen borrowed and compute falls from $1,820 to $728." You need to answer with numbers. This combines the spare from this lesson with the capacity estimate from [SYS-01](../SYS-01/README.md).

Use these invented terms. A steady worker costs $0.50 an hour and a borrowed one $0.20. Both are rented for the 14-hour window on 20 nights, and both need half an hour to start, which leaves 13.5 working hours. The provider takes all borrowed workers back at the same moment.

A fleet is acceptable only if it finishes on time in both of these bad nights.

- **One steady worker is lost** at the start, and the borrowed workers stay all night. A fleet with no steady worker fails this test, because nothing in it is guaranteed to stay.
- **All borrowed workers are taken back** after a given number of working hours, and every steady worker stays.

1. Check the all-borrowed plan by hand for a night when the workers are taken back after 3 working hours.
2. Write `mix.py`. Try every combination of 0 to 40 steady and 0 to 40 borrowed workers. Print the cheapest acceptable fleet for 3,000, 3,300 and 4,000 scans a night. Do it once for workers taken back after 3 hours and once for workers that never arrive, which is 0 hours.
3. Write Odile three sentences: the fleet you recommend, what it saves against thirteen steady workers and the bad night it does not cover.

<details>
<summary>Compare with a worked solution</summary>

By hand, 13 borrowed workers × 3 hours is 39 worker-hours of the 150 needed. The archive would open with about a quarter of the night’s entries.

This solution was run with Python 3.12. It uses no random numbers. These pieces may be new.

| Code | What it means |
| --- | --- |
| `min(borrowed_hours, full)` | The smaller of the two values, so nobody works longer than the night |
| `return lose_one, lose_borrowed` | Two answers together, each true or false |
| `all(survives(...))` | True only when every answer is true |
| `[(...) for s in range(0, 41) for b in range(0, 41) if ...]` | A list with one entry for each pair of `s` and `b` that passes the test |
| `min(fits)` | The cheapest fleet. Python compares tuples by their first value, and the cost comes first |

```python
"""Find the cheapest nightly fleet that keeps its deadline. All prices are invented."""
MINUTES_PER_SCAN, WINDOW, START_DELAY, NIGHTS = 3, 14, 0.5, 20
STEADY_PRICE, BORROWED_PRICE = 0.50, 0.20       # dollars an hour


def work_done(steady, borrowed, borrowed_hours):
    """Worker-hours finished by the deadline."""
    full = WINDOW - START_DELAY
    return steady * full + borrowed * min(borrowed_hours, full)


def survives(steady, borrowed, scans, taken_back_after):
    need = scans * MINUTES_PER_SCAN / 60
    full = WINDOW - START_DELAY
    lose_one = steady >= 1 and work_done(steady - 1, borrowed, full) >= need
    lose_borrowed = work_done(steady, borrowed, taken_back_after) >= need
    return lose_one, lose_borrowed


def monthly(steady, borrowed):
    return (steady * STEADY_PRICE + borrowed * BORROWED_PRICE) * WINDOW * NIGHTS


def cheapest(scans, taken_back_after):
    fits = [(monthly(s, b), s, b) for s in range(0, 41) for b in range(0, 41)
            if all(survives(s, b, scans, taken_back_after))]
    return min(fits)


print("thirteen borrowed:", survives(0, 13, 3000, 3), f"${monthly(0, 13):,.0f}")
print("thirteen steady:  ", survives(13, 0, 3000, 3), f"${monthly(13, 0):,.0f}")
for scans in (3000, 3300, 4000):
    for hours in (3, 0):
        cost, steady, borrowed = cheapest(scans, hours)
        print(f"{scans} scans, taken back after {hours} h: "
              f"{steady} steady + {borrowed} borrowed, ${cost:,.0f}")
```

```text
thirteen borrowed: (False, False) $728
thirteen steady:   (True, True) $1,820
3000 scans, taken back after 3 h: 11 steady + 2 borrowed, $1,652
3000 scans, taken back after 0 h: 12 steady + 1 borrowed, $1,736
3300 scans, taken back after 3 h: 12 steady + 2 borrowed, $1,792
3300 scans, taken back after 0 h: 13 steady + 1 borrowed, $1,876
4000 scans, taken back after 3 h: 15 steady + 1 borrowed, $2,156
4000 scans, taken back after 0 h: 15 steady + 1 borrowed, $2,156
```

A correct result has these features.

- **The headline saving of $1,092 is not available.** The all-borrowed fleet fails, because one event can take every worker at once.
- **The real saving is small.** Twelve steady and one borrowed save $84 a month. Eleven and two save $168, and only if you trust the three hours.
- **Borrowed workers can fill the spare’s place.** The steady ones must almost finish the night alone. The borrowed one covers the night when a steady one fails.

A sound note reads: "Use twelve steady workers and one borrowed. It saves $84 a month against thirteen steady ones and still opens on time if one worker fails or if the borrowed one never arrives. It does not cover a night when both happen, so tell us if that risk is too high for you."

A reviewer would check the case the rules leave out. With 12 steady and 1 borrowed, losing both leaves 11 workers, 148.5 worker-hours of the 150 needed, about 30 scans short. They would also ask whether $84 a month pays for the extra work of running two kinds of machine. For this archive the honest answer may be no. The same method on a bill a hundred times larger gives a different one.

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

Show where 3,240 comes from, so that someone can repeat it. Twelve workers have 13.5 working hours each and finish 20 scans an hour: 12 × 13.5 × 20 = 3,240. Odile owns the promise to visitors and the decision to change it. You own the estimate and the replay that tested it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Where the numbers come from.** The table was checked on 25 December 2026.

| Need | What teams use | What it does |
| --- | --- | --- |
| Know who spent it | Tags on each resource, called cost allocation tags on Amazon’s cloud | Groups the bill by product, team or environment. On Amazon’s cloud you must activate a tag before it appears in cost reports |
| Read bills from several vendors | FOCUS, an open specification from the FinOps Foundation | Gives billing data the same column names whichever vendor sent it |
| Split a shared Kubernetes cluster | OpenCost, an incubating project of the Cloud Native Computing Foundation | Divides the cost of the machines among the programs on them, and shows idle cost separately |
| See the cost before the change | Infracost | Estimates what an infrastructure code change would cost, for example in a code review |

The practice of managing this is often called **FinOps**, short for finance and operations. The word matters less than the habit: engineers see what their choices cost while they can still change them.

**Three kinds of saving, in the order to try them.**

1. **Stop paying for what nobody uses.** Forgotten test environments, old copies, detailed logs that nobody reads. No customer notices, so start here.
2. **Rent less of what you do use.** Smaller machines, fewer copies, hours that match the work. Each of these spends some of your spare, so test the bad night.
3. **Pay a lower price for the same thing.** Commit to a level of use for one or three years, or accept machines that can be taken back. Do this last. A long commitment to a fleet you were about to shrink locks in the waste.

**What the simple version hides.** Real price lists have hundreds of rates, free allowances, volume tiers and minimum charges. The archive’s nightly workers are paid for all 14 hours although they finish after about 12, so stopping them when the queue is empty would save more. One machine shared by five products needs an agreed rule for splitting its cost. Moving data between two zones of one provider can cost money too. And the bill arrives late, so watch daily usage and do not wait for the invoice.

**Bring the unit cost to the product, not only to finance.** If a report costs $0.40 and the customer pays $0.35, no amount of tuning at the edges fixes the business. That conversation belongs to the account team, and your number starts it.

### A real case

Duolingo makes a language learning app. On 30 October 2024 Julie Wang and Virginia Cheng described on the company’s blog [how the company cut its cloud spending by 20%](https://blog.duolingo.com/reducing-cloud-spending/), measured as a yearly rate, in a few months. The post keeps the dollar total private.

The first step was seeing the spending. The team used a tool that broke the bill into items it could query. It found one service whose test environment cost more than the real one, because somebody had scaled it up for a test and forgotten it. Next came things nobody needed: old cache clusters, entire databases, a whole unused service, full version histories of stored files and very detailed logs.

Most services also had more machines than they used. The team lowered the minimum number of copies and made automatic scaling less eager. In one service, this alone saved hundreds of thousands of dollars a year. Another service asked for a rarely changing piece of data all the time. Keeping the answer for an hour instead of a minute cut that traffic by more than 60%.

Three things match this lesson. The post starts with visibility, then takes waste, size and price in that order. Most services were paying for idle capacity. And several savings trade something away. An answer kept for an hour can be an hour old, and a service that runs at 90% or 95% of its memory has little room for a bad day. The authors tested those levels on their own services. Test yours before you copy the number. The post does not give a cost per lesson or per learner, so it cannot show whether the unit cost fell by the same share.

### Project task

Build a small cost reviewer that reads a bill, finds a forgotten test environment and refuses a saving that breaks a deadline. Allow 60 to 90 minutes. Use only the Python standard library.

The fictional customer is Limewharf Subtitles, which adds captions to videos. It processes 1,000 videos a day and rests on days 7, 14, 21 and 28 of a 30-day month. Customers accept 900 of each day’s 1,000 videos. Each video takes a worker 6 minutes. The day’s videos arrive at midnight and must be ready in 12 hours. Workers cost $0.50 an hour and need half an hour to start.

Write a generator for `bill.csv` with the columns `day`, `kind`, `tag`, `quantity`, `unit_price` and `cost`. Use these lines.

| Kind | Tag | Quantity a day | Unit price | On which days |
| --- | --- | --- | --- | --- |
| compute | subtitles | 240 worker-hours | $0.50 | Every day |
| storage | subtitles | 400 units | $0.03 | Every day |
| transfer | subtitles | 200 GB | $0.10 | The 26 working days |
| compute | none | 10 worker-hours | $0.50 | Every day |
| compute | test-copy | 96 worker-hours | $0.50 | From day 18 to day 30 |

1. **Split the bill.** Read the file with Python’s [csv](https://docs.python.org/3/library/csv.html) module. Print the total, the cost by kind, the cost by tag with untagged lines on their own row, the busy and idle cost of the `subtitles` workers and the unit cost.
   *Acceptance check:* the total is $5,254, made of $4,374 compute, $360 storage and $520 transfer. The untagged row shows $150. The `subtitles` workers cost $1,300 busy and $2,300 idle. With 23,400 accepted videos, the unit cost is about $0.225.
2. **Catch the change.** Calculate the unit cost for each working day. Start on day 9, the first with seven working days before it. Flag a day when it is more than 20% above the median of those seven, which is the middle value when you sort them, and name the tag whose cost rose most. Handle the rest days without dividing by zero.
   *Acceptance check:* no day before 18 is flagged. Day 18 is flagged, with a rise of about 31% from $0.174 to $0.228, and the program names `test-copy`. The flags stop after day 22, because by then the higher cost has become normal. Write one sentence on what that means for an alert that nobody answers.
3. **Harden it into a recommendation.** Compare plans for the `subtitles` workers: always on with 10, and working days only for 12 hours with 9 and with 10. Assume that the test copy is switched off. For each plan, print the monthly bill, the unit cost and the finish time with one worker lost. Refuse any plan that then misses 12 hours. Work out how many workers a normal day needs, and say in a sentence what any worker above that number is for. Print the date of the prices beside the result. These prices are invented, so use the date on which you wrote them down.
   *Acceptance check:* always on costs $4,630, or $0.198 a video. Nine daily workers cost $2,434 and are refused, because with one lost they finish after 13.0 hours. Ten cost $2,590, or about $0.111 a video, and finish after 11.6 hours with one lost. Nine workers finish a normal day in 11.6 hours and eight need 13.0, so the output says in words that the tenth worker is a spare and names the promise it protects.

If you have cost data from a project of your own, run step 1 on it and keep the result private. Do not create cloud resources for this task.

### Keep learning

- [FinOps Framework](https://www.finops.org/framework/) from the FinOps Foundation. A one-page map of the people, phases and skills involved in managing technology cost. Suits a Basic reader.
- [Unit Economics](https://www.finops.org/framework/capabilities/unit-economics/) in the same framework. Read the difference between resource measures and business measures, and pick one of each for a service you know. Suits an Intermediate reader.
- [Cost optimization](https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-optimization.html) in the AWS Well-Architected Framework. A provider’s own guidance, with design principles and best practices grouped by area. Suits an Intermediate reader.
- [Static stability using Availability Zones](https://builder.aws.com/content/3K9SiqiJ369TGkkGzqPM95BuYWI/static-stability-using-availability-zones) from the Amazon Builders' Library. Why some Amazon services deliberately pay for 50% more machines than a normal day needs. Read it before you cut a spare. Suits an Advanced reader.
- [What is FOCUS?](https://focus.finops.org/what-is-focus/) on the specification’s own site. Read it when a customer has bills from more than one vendor. Suits an Advanced reader.

## Sources

- [FinOps Foundation on unit economics](https://www.finops.org/framework/capabilities/unit-economics/) separates resource measures such as cost per GB from business measures such as cost per transaction or case resolved, and describes marginal cost.
- [OpenCost specification](https://github.com/opencost/opencost/blob/develop/spec/opencost-specv01.md#idle-costs) treats idle cost in a Kubernetes cluster as the gap between the cost of the assets and the cost of the resources allocated or used. All prices and volumes in this lesson are invented.
- [Spot Instance interruptions](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-interruptions.html) and [interruption notices](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html) in the Amazon EC2 guide, and [Spot VMs](https://docs.cloud.google.com/compute/docs/instances/spot) in the Google Cloud documentation, describe discounted machines that the provider can take back. The AWS guide to [Savings Plans](https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html) describes lower prices in return for a commitment.
- [AWS cost allocation tags](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html), [FOCUS](https://focus.finops.org/what-is-focus/), the [OpenCost project page](https://www.cncf.io/projects/opencost/) and the [Infracost README](https://github.com/infracost/infracost/blob/master/README.md) support the tool table.
- [How we reduced our cloud spending by 20%](https://blog.duolingo.com/reducing-cloud-spending/) on the Duolingo blog is the first-party account used in the real case.

---

[← Canary releases and automated aborts](../OPS-09/README.md) · [Deployment and operations](../../topics/OPS.md) · [Choose another topic →](../../README.md#learn-by-topic)
