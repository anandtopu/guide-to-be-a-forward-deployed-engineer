# SYS-06 · Backpressure and graceful degradation

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 6 of 8

**45 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-02](../SYS-02/README.md), [INT-04](../INT-04/README.md)

**Goal.** Predict how long a queue takes to clear and protect urgent work when arrivals exceed capacity.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a service has promised when it accepts a job now and finishes it later, and why the job must be saved first. [SYS-02](../SYS-02/README.md#key-idea) teaches this.
- Describe a queue and a worker, and work out how much work piles up when jobs arrive faster than one worker finishes them. [INT-04](../INT-04/README.md#key-idea) teaches this.
- Turn a rate into a total, such as 50 jobs a second for a minute. [SYS-01](../SYS-01/README.md#worked-example) gives the practice.
- Read a short Python function that contains a loop. [ENG-02](../ENG-02/README.md) covers the Python you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Backlog.** The work that has arrived and is not yet finished. Taught in [INT-04](../INT-04/README.md).
- **Worker.** A program that runs in the background, picks up waiting jobs one at a time and does them. Taught in [SYS-02](../SYS-02/README.md).
- **Arrival rate and service rate.** The arrival rate is how many jobs come in each second. The service rate is how many the workers finish each second. New in this lesson.
- **Drain time.** How long it takes until nothing is waiting, counted from now. New in this lesson.
- **Backpressure.** A signal from a busy service that tells the senders of work to slow down. New in this lesson.
- **Load shedding.** Refusing or postponing some new work on purpose, so that the rest still finishes on time. New in this lesson.
- **Graceful degradation.** Doing less in a planned order when overloaded, so that the most important work keeps running. New in this lesson.
- **Starvation.** Low-priority work that waits without limit because more important work always goes first. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. Twelve messages arrive each minute and a worker completes eight. How many are waiting after five minutes?</summary>

20. Each minute four more messages arrive than are finished, and 4 × 5 = 20. This arithmetic is from the [key idea in INT-04](../INT-04/README.md#key-idea), and this lesson grows out of it. If you multiplied 12 by 5, go back there first.

</details>

<details>
<summary>2. A service replies “accepted” to a job and restarts a second later. What must it have done before replying, if the job is to survive?</summary>

It must have saved the job somewhere durable, such as a database or a message broker, before it sent the reply. A job held only in memory is lost in the restart, and the sender holds a receipt for work nobody remembers. [SYS-02](../SYS-02/README.md#how-it-works) walks through this. This lesson refuses new work and never drops accepted work.

</details>

**Pick your path.** New to this subject: read in order. Know how a backlog grows and drains: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A queue stores work that has arrived but has yet to finish. The amount waiting is the backlog. Every new arrival uses some of the capacity you hoped to spend clearing it.

A kitchen can finish six lunches per minute. With ten lunches already waiting and four new orders each minute, only two slots remain for old orders. It takes five minutes to clear the backlog even though the kitchen is working at full speed.

Two clocks matter. **Queue wait** is the delay for one item before processing starts. **Drain time** is how long until the whole backlog disappears. In the kitchen above, with newcomers joining at the back, all ten original lunches can finish in under two minutes at a steady six per minute. Five minutes is the time until no backlog remains, including new arrivals. Decide which clock the customer’s deadline refers to.

Three numbers describe any queue.

| Number | What it means | In the kitchen |
| --- | --- | --- |
| Arrival rate | New work coming in per unit of time | 4 orders a minute |
| Service rate | Work the workers finish per unit of time | 6 lunches a minute |
| Backlog | Work that has arrived and is not finished | 10 lunches |

Two short rules connect them.

`change in backlog each minute = arrival rate − service rate`

`drain time = backlog ÷ (service rate − arrival rate)`

For the kitchen, the backlog changes by 4 − 6 = −2 each minute, and the drain time is 10 ÷ (6 − 4) = 5 minutes. The second rule only works while the service rate is the larger number.

| Arrivals compared with service | What the backlog does | What you can promise |
| --- | --- | --- |
| Lower | Shrinks until it is empty | A drain time |
| Equal | Stays exactly where it is | Nothing improves, however long you wait |
| Higher | Grows without limit | Nothing, until something changes |

The last row is the one this lesson is for. When arrivals stay above the service rate, no queue is long enough. Three honest choices remain. You can add capacity. You can ask the senders to slow down, which is backpressure. You can refuse or postpone the least important work, which is load shedding. Doing the second and third on purpose and in a planned order, so that the important work keeps flowing, is graceful degradation.

A customer cares because the alternative is ungraceful. A system with no plan slows everything equally, and the parcel that must catch a truck waits behind a report nobody will read until Monday.

## Scenario

A warehouse queues shipping labels and optional inventory summaries. During each shift change, workers fall behind. Adding retries immediately makes the delay worse. Determine when the queue will recover and decide which requests to slow first.

**Backpressure** means signaling producers to send less work when consumers cannot keep up. **Load shedding** means intentionally refusing or deferring some new work to protect the rest. Preserve work the system has already accepted.

The shift supervisor puts it this way: “At every shift change the label printers go quiet for a couple of minutes and parcels stack up at the dock. Someone set the handhelds to resend when they get no answer, and it got worse. I need to know when it clears, and I need the labels to come first.” You succeed when you can state the recovery time in seconds, show that labels keep their deadline during the rush, and name how you would notice a summary that never gets done.

The two kinds of work are not equally urgent, which is what makes a plan possible.

| Work | Who sends it | What happens if it is late |
| --- | --- | --- |
| Shipping label | Packing stations | A parcel misses its truck |
| Inventory summary | A reporting tool | A report arrives later in the day |

### How it works

The eight steps below start with counting and end with what to measure.

#### Step 1. Account for every job

Draw what can happen to a job when it arrives. There should be no path where a job quietly disappears.

```mermaid
flowchart TD
    A[Arrivals] --> B{Room for this priority?}
    B -->|Yes| C[Durable queue]
    B -->|No| D[Ask producer to retry later]
    C --> E[Workers complete 40 per second]
```

The diagram starts with arriving jobs and one question: is there room for a job of this priority? If yes, the job is saved in a durable queue and the workers, who complete 40 jobs per second, will reach it. If no, the producer is asked to retry later. Every job ends up finished, waiting in the queue, or back with its sender, who knows it was not accepted.

A **producer** is whatever sends the work: a packing station, a reporting tool, another service.

#### Step 2. Watch the backlog grow

At the shift change, 50 jobs arrive each second and the workers finish 40. The backlog grows by 50 − 40 = 10 jobs every second. After 60 seconds it holds 600 jobs.

Nothing has failed. Every worker is busy and every job is being done correctly. The system is simply behind, and getting further behind each second.

#### Step 3. Draining needs spare capacity

When the rush ends, arrivals fall to 30 per second. The workers still finish 40. Thirty of those 40 completions only make up for the 30 jobs that arrive in the same second. The other 10 reduce the backlog.

`600 jobs ÷ (40 − 30) per second = 60 seconds`

```mermaid
xychart-beta
    title "Jobs waiting during and after the rush"
    x-axis "Seconds since the rush began" [0, 20, 40, 60, 80, 100, 120]
    y-axis "Jobs waiting" 0 --> 700
    line [0, 200, 400, 600, 400, 200, 0]
```

The chart rises in a straight line from 0 to 600 jobs over the first 60 seconds, then falls in a straight line back to 0 at second 120. The same numbers are in this table.

| Seconds since the rush began | 0 | 20 | 40 | 60 | 80 | 100 | 120 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Jobs waiting | 0 | 200 | 400 | 600 | 400 | 200 | 0 |

A one-minute rush cost two minutes. If arrivals had only fallen to 40, the line would have stayed flat at 600 for the rest of the day.

#### Step 4. See why retries make it worse

A retry is a second arrival for the same job. Suppose 10 jobs each second get no timely answer and their senders send them again one second later. The workers now face 50 new jobs and 10 repeats, so 60 arrivals against 40 completions. The backlog grows twice as fast as before, by 20 each second.

That is what the handhelds did. The work to be done did not change. The number of requests asking for it went up.

#### Step 5. Put a limit on the queue

A queue with no limit accepts everything, so it never says no. It turns overload into waiting time, and the waiting time grows without anyone being told.

Choose the limit from the deadline. If a label is useless after waiting more than 5 seconds, a queue should never hold more than 5 seconds of work.

`5 seconds × 40 jobs per second = 200 jobs`

A job that arrives when 200 are already waiting cannot be served in time. Accepting it would be a promise the system cannot keep.

> [!NOTE]
> A limit on its own does not reduce the work. It decides where the excess waits: inside your queue, where you can see it, or with the senders, where you cannot. The Advanced exercise measures this.

#### Step 6. Tell the producer to slow down

When there is no room, say so in a way the producer can act on. That signal is backpressure. It takes different forms depending on how the producer is connected.

| Connection | The signal | What the producer does |
| --- | --- | --- |
| Same program | The call that adds to a full queue waits until there is room | It is slowed to the workers' pace without any extra code |
| HTTP request | Status 429 with a `Retry-After` time, as in [INT-02](../INT-02/README.md#key-idea) | It waits that long and sends the same job again |
| Message broker | The broker reads more slowly from a connection that publishes too fast | It is slowed, and sees what looks like a slow network |

```mermaid
sequenceDiagram
    participant P as Packing station
    participant T as Summary tool
    participant A as Label service
    participant Q as Queue
    P->>A: Submit label
    A->>Q: Save label
    A-->>P: Accepted
    T->>A: Submit summary
    A-->>T: 429 retry after 30 seconds
    T->>A: Submit summary again later
    A->>Q: Save summary
    A-->>T: Accepted
```

The diagram shows two producers during the rush. The packing station submits a label, the service saves it in the queue and replies that it is accepted. The summary tool submits a summary and is told to retry after 30 seconds. It waits, submits again, and this time the summary is saved and accepted. The label was never refused.

Backpressure only works if the producer obeys it. A producer that retries at once has ignored the signal, and step 4 applies.

#### Step 7. Choose what to shed, and never drop accepted work

Shedding has an order. Decide it with the customer before the rush, because nobody decides well in the middle of one.

| Order | Work | Action when there is no room |
| --- | --- | --- |
| Last to be touched | Shipping labels | Always accepted. Capacity is reserved for them |
| First to be slowed | Inventory summaries | Refused at the door with a time to come back |

Refuse at the door, before you reply “accepted”. Once a job is accepted, the sender holds a receipt and has stopped tracking it. SYS-02 called that receipt a promise. Dropping an accepted job to make room breaks the promise without telling anyone.

#### Step 8. Measure age, and look for starvation

Queue length tells you how much is waiting. It does not tell you how long the unluckiest job has waited. Two measurements catch what length hides.

- **Age of the oldest job**, for each kind of work. If labels always go first, a summary can sit for hours behind a queue that looks short. That is starvation, and age is how you see it.
- **Number of deferred jobs** that senders are still holding. A refused summary is no longer in your queue. An empty queue can sit in front of a growing pile of work at the senders.

To prevent starvation, give the lower priority a small guaranteed share. The field case does this with numbers.

## Worked example

Before you read the trace, predict one thing. The rush lasts 60 seconds. Roughly how long after it ends is the queue empty: 15 seconds, 60 seconds or 600 seconds?

First measure the queue without limits. Start empty. Assume constant rates, interchangeable jobs and no failures. Every second, add arrivals and subtract completed jobs. Never let the result drop below zero.

1. For 60 seconds, 50 jobs arrive each second and 40 leave. Ten accumulate each second, leaving 600 waiting.
2. Arrivals fall to 30 per second. Only ten worker slots per second are available to clear the backlog.
3. Divide 600 by ten. Recovery takes another 60 seconds. Dividing by 40 incorrectly assumes all producers stopped.

Here are the same three steps second by second.

| Second | Arrive | Finish | Waiting at the end of the second |
| ---: | ---: | ---: | ---: |
| 1 | 50 | 40 | 10 |
| 2 | 50 | 40 | 20 |
| 10 | 50 | 40 | 100 |
| 60 | 50 | 40 | 600 |
| 61 | 30 | 40 | 590 |
| 90 | 30 | 40 | 300 |
| 119 | 30 | 40 | 10 |
| 120 | 30 | 40 | 0 |

Read down the last column. It climbs by 10 for 60 rows, reaches 600, then falls by 10 for 60 rows. Second 119 is 59 seconds after the peak and still has 10 jobs waiting. Second 120 is the first with none.

Now use the other clock. A label that arrives at second 60 finds 600 jobs ahead of it. The workers clear 40 each second, so it waits 600 ÷ 40 = 15 seconds before anyone starts on it. If a label is useless after 5 seconds, that label is late, and so is every label that arrives while more than 200 jobs are waiting. The queue recovers on schedule and the parcels still miss their trucks.

Save as `backlog.py` and run `python3 backlog.py`. The simulation advances by whole seconds. `run` takes a starting backlog, an arrival rate and a number of seconds. Inside the loop it adds the arrivals, subtracts the 40 completions and uses `max(0, ...)` to stop the result going below zero. `for _ in range(seconds)` repeats the line once per second. The underscore is a name for a value the program does not need.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-06`.

<!-- run-example -->
```python
def run(waiting, arrivals, seconds):
    for _ in range(seconds):
        waiting = max(0, waiting + arrivals - 40)
    return waiting

peak = run(0, 50, 60)
assert peak == 600
assert run(peak, 40, 60) == 600
assert run(0, 10, 60) == 0
print("peak", peak)
print("left after 59s", run(peak, 30, 59))
print("left after 60s", run(peak, 30, 60))
```
```text
peak 600
left after 59s 10
left after 60s 0
```

</details>

The two middle assertions are the other rows of the table in the key idea. With arrivals equal to the service rate, 600 stays at 600. With arrivals of 10 and an empty start, nothing ever waits.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Dividing the backlog by the full service rate | You promise recovery in 15 seconds and it takes 60 | Divide by the service rate minus the arrival rate |
| Letting the queue grow without a limit | Jobs are finished long after anyone can use them | Set the limit from the deadline: acceptable wait × service rate |
| Retrying at once when refused or slow | Each repeat is another arrival, and the backlog grows faster | Wait the time you were given, and spread retries out |
| Dropping accepted jobs to make room | A sender holds a receipt for work that no longer exists | Refuse new work at the door and keep what you accepted |
| Watching queue length only | Deferred work piles up at the senders, or one kind of job starves, and the chart looks fine | Chart the age of the oldest job per kind and the count of deferred jobs |

## Field case

### A queue can drain and still miss a deadline

A parcel hub has 600 routine address checks waiting when 30 express labels arrive together. The carrier closes its manifest in **20 seconds**. Workers complete 15 jobs per second in total. All jobs take equal effort and workers are ready. Nothing else arrives during this test.

A single first-in, first-out queue seems fair. It takes 40 seconds to get through the routine checks and another 2 seconds to finish the labels. A graph showing a falling backlog would look healthy while every express parcel misses the truck.

Reserve capacity for express work. Two completions per second clear 30 labels in 15 seconds. The remaining 13 per second complete 195 routine checks in that time. Let routine jobs use spare express capacity once those labels clear. This gives routine traffic a guaranteed share even when express traffic is sustained.

**Run a tougher shift.** At the start of the next test, 90 express labels have the same deadline. The warehouse requires at least 10 routine completions per second. How would you divide capacity? What if there are 110 labels?

<details>
<summary>Check the two promises together</summary>

Allocate five per second to express and ten to routine. The 90 labels finish in 18 seconds. At most 100 can finish in 20 seconds with this allocation. For 110, negotiate more capacity or a changed promise before accepting all the work. Retries add demand. Variable job times also require safety margin.

</details>

## Practice

### 1. Basic · A backlog that stands still

If a queue starts with 600 jobs and both arrivals and completions hold steady at 40 per second, how many jobs remain after one minute?

<details>
<summary>Check your reasoning</summary>

There are still 600 waiting. Workers are finishing jobs, but each finished job is replaced by an arrival. Clearing the backlog requires some spare capacity.

</details>

### 2. Intermediate · Set an admission limit

Spend seven minutes setting limits on incoming jobs. Use the one-minute burst from the example.

1. Of the 50 jobs arriving each second, 35 are labels. Reserve space for every label and calculate how many summaries can enter without growing the queue.
2. Compute total deferred summaries over the burst. In `backlog.py`, use `run(0, accepted_per_second, 60)` to verify the limit you chose.
3. Once fresh arrivals fall to 30 per second, choose a retry rate that clears deferred work without rebuilding the queue. Explain how you would notice summaries waiting indefinitely.

<details>
<summary>Check the policy</summary>

Reserve 35 slots per second for labels. Accept five summaries and defer ten each second, or 600 total. Ask rate-limited clients to delay and stagger retries. Count deferred requests separately. An empty queue can hide an expanding backlog at clients.

For example, retry five deferred summaries per second alongside 30 new arrivals. The combined rate of 35 leaves five spare slots and clears 600 deferred summaries in 120 seconds. Track how long the oldest deferred summary has waited.

</details>

### 3. Advanced · Compare three admission policies under the same rush

Allow 45 to 60 minutes. Use only the Python standard library and a clock that moves in whole seconds.

The warehouse wants proof before it changes anything. Workers finish 40 jobs per second. For 60 seconds, 35 labels and 15 summaries arrive each second. After that, 20 labels and 10 summaries arrive each second until second 240, and then nothing. A label is late if it waits more than 5 seconds before a worker starts it. The wait is counted from the first time its sender asked.

Simulate 400 seconds, numbered from 0, under three policies and print one row for each. In each second, refused jobs that are due ask first, then the new labels, then the new summaries. After that the workers take up to 40 jobs. A job served in the second it arrived has waited 0 seconds.

1. **One line.** Every job joins a single queue with no limit and is served oldest first.
2. **Bounded.** The single queue holds at most 200 jobs. A job that finds it full is refused, and its sender asks again one second later, every second, until it is admitted.
3. **Reserve.** Labels are always admitted and go first. Summaries have their own queue of at most 50 jobs and a guaranteed 5 completions each second, plus any completions the labels leave unused. A refused summary is told to come back after 20 to 60 seconds. Pick that wait at random with `random.Random(1)`, so that your run can be repeated.

For each policy report the worst label wait, the number of late labels, the worst summary wait, the largest number of requests in any one second, the number of refusals, and the first second after the rush in which nothing is left waiting anywhere, including with the senders. Add an assertion that every job created is eventually finished.

These pieces of Python help.

| Code | What it means |
| --- | --- |
| `deque()` | A list that is quick to take from at the front. Load it with `from collections import deque`. `append` adds at the back and `popleft` removes from the front |
| `[("label", now)] * 35` | A list with the same pair repeated 35 times |
| `retry.setdefault(t, []).append(job)` | Find the list stored under `t`, or store an empty one first, then add the job to it |
| `retry.pop(now, [])` | Remove and return the list stored under `now`, or an empty list when there is none |
| `rng = Random(1)` and `rng.randrange(41)` | A random number source that gives the same sequence on every run, and a whole number from 0 to 40 |
| `while slots and line:` | Repeat while slots remain and the line is not empty. Zero and an empty line count as false |

Hand in the program, its output and three sentences: what the bounded queue changed and what it did not, what the reserve policy costs and who pays, and which two numbers you would put on the supervisor’s screen.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

```python
from collections import deque
from random import Random

CAPACITY, LATE = 40, 5            # jobs finished per second; a label must start within 5 s
QUEUE_LIMIT = CAPACITY * LATE     # 200 jobs is five seconds of work
SUMMARY_SHARE, SUMMARY_LIMIT = 5, 50


def arrivals(second):
    """Labels and summaries that arrive in this second."""
    if second < 60:
        return 35, 15             # the shift-change rush
    return (20, 10) if second < 240 else (0, 0)


def run(policy):
    rng = Random(1)
    labels, summaries = deque(), deque()      # one line is used when policy is not "reserve"
    retry = {}                                # second -> jobs that will ask again
    made = done = attempts_peak = refused = 0
    worst = {"label": 0, "summary": 0}
    late_labels = cleared = 0
    for now in range(400):
        n_labels, n_summaries = arrivals(now)
        offered = retry.pop(now, [])          # older jobs ask first
        offered += [("label", now)] * n_labels + [("summary", now)] * n_summaries
        made += n_labels + n_summaries
        attempts_peak = max(attempts_peak, len(offered))
        for job in offered:
            kind = job[0]
            if policy == "one line":
                labels.append(job)
            elif policy == "bounded":
                if len(labels) < QUEUE_LIMIT:
                    labels.append(job)
                else:                         # refused clients ask again next second
                    refused += 1
                    retry.setdefault(now + 1, []).append(job)
            elif kind == "label":
                labels.append(job)            # labels are always admitted
            elif len(summaries) < SUMMARY_LIMIT:
                summaries.append(job)
            else:                             # backpressure: come back later, spread out
                refused += 1
                retry.setdefault(now + 20 + rng.randrange(41), []).append(job)
        slots = CAPACITY
        if policy == "reserve":               # summaries keep a guaranteed share
            for _ in range(min(SUMMARY_SHARE, len(summaries))):
                kind, first = summaries.popleft()
                worst[kind] = max(worst[kind], now - first)
                slots, done = slots - 1, done + 1
        for line in (labels, summaries):      # labels first, then spare slots for summaries
            while slots and line:
                kind, first = line.popleft()
                wait = now - first
                worst[kind] = max(worst[kind], wait)
                late_labels += kind == "label" and wait > LATE
                slots, done = slots - 1, done + 1
        if not cleared and now >= 60 and not labels and not summaries and not retry:
            cleared = now
    assert done == made                       # accepted or deferred, nothing was lost
    return worst, late_labels, attempts_peak, refused, cleared


print("policy   | worst label wait | late labels | worst summary wait | peak asks/s | refusals | clear at")
for policy in ("one line", "bounded", "reserve"):
    worst, late, peak, refused, cleared = run(policy)
    print(f"{policy:8} | {worst['label']:16} | {late:11} | {worst['summary']:18} | "
          f"{peak:11} | {refused:8} | {cleared}")
```

```text
policy   | worst label wait | late labels | worst summary wait | peak asks/s | refusals | clear at
one line |               15 |        2055 |                 15 |          50 |        0 | 119
bounded  |               15 |        2055 |                 15 |         480 |    19360 | 119
reserve  |                0 |           0 |                 95 |          63 |      801 | 147
```

A correct result has these features.

- **One line.** The worst label waits 15 seconds, which is the 600 ÷ 40 from the worked example, and 2,055 labels are late. Seconds are numbered from 0, so “clear at 119” is the 120th second, the same recovery time as before.
- **Bounded.** The queue never holds more than 200 jobs, yet the label figures are identical: 15 seconds and 2,055 late. The excess waited with the senders, where no chart of yours shows it. This match depends on the order of asking. When the solution was changed so that jobs asked in random order, the worst label waited 55 seconds and 1,547 were late. When new jobs asked first, labels took every free place and the summaries waited up to 91 seconds instead. A plain limit leaves that outcome to chance. Because each refused sender asks again every second, the busiest second carries 480 requests where the plain queue saw 50, and there are 19,360 refusals. If your peak is still 50, your refused jobs are not asking again.
- **Reserve.** No label waits and none is late. Summaries pay: the worst one waits 95 seconds, there are 801 refusals, and everything is clear at second 147. The busiest second carries 63 requests, because the come-back times are spread over 40 seconds. If you draw the random waits in another order, expect slightly different figures. Other starting seeds gave 95 to 105 seconds, 801 to 825 refusals and an all-clear between seconds 147 and 159. If your summaries never finish, check that they keep their 5 completions when labels are busy.
- **Nothing lost.** The assertion passes under all three policies. Work was delayed or deferred and never dropped.

For the three sentences, a reviewer looks for these points. A limit by itself protected the service’s memory and gave the labels no protection anyone could rely on, and with impatient senders it multiplied the traffic. The reserve policy costs summaries up to a minute and a half, and the reporting team should agree to that in advance. The two numbers for the screen are the age of the oldest label and the count of deferred summaries.

A reviewer would also ask what the model leaves out. Refusing a request is not free in a real service, and 480 refusals a second would use some of the 40 completions. Real jobs also differ in size.

</details>

## Quiz

1. A worker group finishes 25 jobs per second. New jobs arrive at 15 per second. How long until a backlog of 300 disappears at these steady rates?
   - A. 12 seconds
   - B. 20 seconds
   - C. 30 seconds

2. A rate-limited client retries immediately on every refusal. What is the likely effect?
   - A. More worker capacity per second
   - B. Lower peak arrival rate
   - C. Higher attempted load during the busy period

3. Which observation helps detect deferred summaries being neglected?
   - A. The age of the oldest deferred summary
   - B. The number of label workers
   - C. The number of active API servers

<details>
<summary>Answers and explanations</summary>

1. **C** — Only 25 − 15 = 10 completions per second reduce the total backlog. Dividing 300 by 25 ignores the new arrivals.
2. **C** — Immediate retries add requests while the original bottleneck remains.
3. **A** — Age reveals prolonged delay even when the server queue looks empty.

</details>

## Interview

In two minutes, earn one point each for correct growth, recovery time, protected work and a way to detect starvation.

A good prompt to practise with is “Our queue backs up every Monday morning. Should we just make it bigger?” Repeat until you can score four without notes.

## Handoff

Show supervisors the oldest label age and deferred summary count. Agree when to resume summaries.

A good handoff gives an outcome, a limitation, a next action and an owner. Here is one for the shift supervisor.

> “During the shift change the service receives 50 jobs a second and finishes 40, so after one minute 600 jobs are waiting, and it takes another minute to clear them. Labels now have reserved capacity and are always accepted. Summaries are asked to come back later during the rush, so some reports will arrive late, by up to a minute and a half in our simulation. Your screen shows the age of the oldest label and the number of summaries still deferred. These figures assume every job takes the same time, which we have not measured. I will run the test with real jobs this week, and you decide with the reporting team when summaries may resume.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The signal already exists in the tools you use.** You rarely invent backpressure. You switch it on, or stop ignoring it. These were checked on 25 December 2026.

| Where | The built-in signal | Detail worth knowing |
| --- | --- | --- |
| One Python program | `queue.Queue(maxsize)` | The documentation says insertion blocks once the size is reached, until items are consumed. A size of zero or less means no limit |
| HTTP | Status 429 or 503 with `Retry-After` | RFC 6585 defines 429 for too many requests in a given time. RFC 9110 defines `Retry-After` as a date or a number of seconds |
| RabbitMQ 4.4 | Flow control on publishing connections | The broker slows connections that publish too quickly for queues to keep up, with no configuration |
| Kubernetes API server | API Priority and Fairness, stable since v1.29 | Requests are sorted into priority levels with separate limits, so a flooding client cannot block the cluster’s own controllers |

**Read the default before you trust a limit.** RabbitMQ lets you cap a queue’s length. Its documentation says that by default, when the cap is reached, messages are dropped or dead-lettered from the front of the queue, which means the oldest ones. Setting `overflow` to `reject-publish` discards the newest published messages instead and, when publisher confirms are on, tells the publisher. Only the second matches step 7. A team that sets a cap without reading this drops accepted work without knowing it.

**Age is a standard metric.** Amazon SQS publishes `ApproximateAgeOfOldestMessage`, described as the age of the oldest unprocessed message in the queue. Look for the equivalent in your own queueing product and alert on it.

**Limits on work in progress often beat limits on rate.** A rate limit of 40 per second is right only while every job takes the same time. A limit on how many jobs are in progress at once adapts when jobs get slower. Netflix publishes an open-source Java library, concurrency-limits, that adjusts such a limit automatically using ideas from TCP congestion control. Its latest release when checked was 0.5.4.

**Degrading can mean more than refusing.**

| Way to degrade | Example | What the user sees |
| --- | --- | --- |
| Defer | Summaries wait until the rush is over | The report arrives later |
| Serve an older answer | Show the stock count cached a minute ago, as in [SYS-04](../SYS-04/README.md) | A figure with its age shown beside it |
| Do a cheaper version | Print the label without the optional barcode check | Fewer extras |
| Refuse clearly | “Reports are paused until 14:10” | An honest message with a time |

**Team habits that prevent surprises.**

- Write the shedding order down with the customer, and name who agreed it.
- Load test past the breaking point. Amazon’s article on load shedding describes the result to aim for: useful completions level off as load rises, instead of collapsing.
- Chart refusals and oldest age per kind of work, not only queue length.
- Make every producer honour `Retry-After`, and review any client that retries on a fixed short timer.

**Where this lesson’s version breaks.** Real jobs differ in size, so a queue of 200 can be one second of work or one hour. Real pipelines have several stages, and relieving one moves the backlog to the next. Extra capacity started automatically can take minutes to arrive, which is longer than most rushes. And senders that keep retrying can hold a system down after the rush is over. [SYS-08](../SYS-08/README.md) is about that last case.

### A real case

In March 2017 the payments company Stripe published [Scaling your API with rate limiters](https://stripe.com/blog/rate-limiters), written by Paul Tarjan. It describes four mechanisms that Stripe ran in production in front of its API.

The first two protect against individual senders. A request rate limiter caps each user at a number of requests per second, and the post says it had rejected millions of requests that month. A concurrent requests limiter caps how many requests a user may have in progress at once. The post explains why: users waiting on a slow endpoint retry, and the retries add demand to a resource that is already overloaded.

The other two are load shedders, and they match this lesson closely. The fleet usage load shedder reserves a fraction of capacity for critical requests. In the post’s example, with 20% reserved, a non-critical request beyond the other 80% is rejected with status 503. That is the reserved share from the field case. The worker utilization load shedder sorts traffic into four categories: critical methods, POSTs, GETs and test mode traffic. When workers back up it sheds the least critical first, starting with test mode traffic, and escalates only if that is not enough.

Two operating details are worth copying. Shed and restore traffic slowly, because the post warns that switching quickly makes a system swing between fine and overloaded. And hook the limiters in so that a fault in a limiter lets requests through instead of blocking them, with a switch to turn the limiters off.

Take three things from it. A real payments API decided its shedding order in advance and wrote it into code. The order follows business harm, with test traffic shed first and critical methods, such as creating a charge, last. And the post says the last shedder rejected only about 100 requests that month, yet had helped the company recover faster in earlier incidents. A control like this earns its place on the few days it is needed.

### Project task

Build a small job service with real threads, overload it and then make it degrade in order. Allow 60 to 90 minutes. You need Python and nothing else.

A fictional exam board, Tarn Valley Exams, scans answer sheets. Re-mark requests are urgent, because a student’s appeal has a deadline. Archive scans can wait. The operations manager tells you, “On results day the scanner queue grows all morning. Re-marks must never wait more than two seconds, and I never want to lose an archive scan that we said we had.”

1. **Build the basic version.** Use `queue.Queue` and two worker threads that each sleep 25 ms per job, which is about 80 jobs a second together. A producer sends 120 jobs a second for 3 seconds, then 40 a second for 8 seconds. Work out from the clock how many jobs should have been sent so far, and send the ones that are due. A fixed pause between jobs drifts. Sample the queue size every quarter of a second. Before you run it, write down the peak and the drain time you expect.
   **Check.** Your prediction is a peak of (120 − 80) × 3 = 120 jobs and an empty queue about 3 seconds after the rush, near second 6. The measured peak is within 20% of 120, the queue is nearly empty within a second of second 6, and all 680 jobs finish.
2. **Extend it.** Give re-marks their own queue with no limit and archive scans a queue made with `maxsize=40`. Add archive scans with `put_nowait`. When it raises `queue.Full`, count a refusal and offer the scan again after a random wait between 0.5 and 1.5 seconds. Workers take re-marks first and give every eighth turn to archive scans. Send 60 of each per second for 3 seconds, then 30 re-marks and 10 scans per second for 10 seconds.
   **Check.** The longest re-mark wait is under half a second. Refusals are counted and printed. Every archive scan finishes in the end.
3. **Harden it.** Append each job’s ID to an `accepted.log` file before it enters a queue, and to a `done.log` file when it finishes. For an archive scan, check `full()` first and log nothing if it is refused. That check is safe while a single producer adds the jobs, because the workers can only make room. On start, let the workers run and queue again every ID that is accepted and not done. Give each job a deadline and print the age of the oldest waiting job of each kind once a second. Stop the program in the middle of a rush and start it again.
   **Check.** Once the restarted program has caught up, the set of accepted IDs minus the set of done IDs is empty. A job stopped between finishing and being logged runs twice, so explain in your notes why that is safe here. A test fails if the oldest archive scan is older than a limit you chose and wrote down. Your notes contain one sentence of the form “at N arrivals a second, re-marks wait at most M seconds and archive scans at most P”.

Keep the measurements. Predicting a backlog and its catch-up time, then checking the prediction, is what you do in the portfolio project [CAP-03](../CAP-03/README.md).

### Keep learning

- [Queues Don’t Fix Overload](https://ferd.ca/queues-don-t-fix-overload.html) by Fred Hebert. A short essay with drawings of a sink that fills faster than it drains. It makes the case for limits and backpressure in plain words. Suits a Basic reader.
- [queue, a synchronized queue class](https://docs.python.org/3/library/queue.html) in the Python documentation. Read `maxsize`, `put_nowait` and the `Full` exception, then use them in the project task. Suits a Basic reader.
- [Using load shedding to avoid overload](https://builder.aws.com/content/3Eun1EEyX6p2e3VYNyRLSJzLuMV/using-load-shedding-to-avoid-overload) by David Yanacek in the Amazon Builders' Library. Read it for the difference between all completions and useful ones, and for how to test past the breaking point. Suits an Intermediate reader.
- [Flow control](https://www.rabbitmq.com/docs/flow-control) and [queue length limits](https://www.rabbitmq.com/docs/maxlength) in the RabbitMQ documentation. Two short pages on what a real broker does when publishers outrun consumers. Suits an Intermediate reader.
- [Handling Overload](https://sre.google/sre-book/handling-overload/) in Google’s Site Reliability Engineering book, free online. Read it for per-customer limits and for what clients should do when refused. Suits an Advanced reader.
- [API Priority and Fairness](https://kubernetes.io/docs/concepts/cluster-administration/flow-control/) in the Kubernetes documentation. A full production design with priority levels, queues and borrowing of unused capacity. Suits an Advanced reader.

## Sources

- [RabbitMQ flow control](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/flow-control.md) explains slowing publishers when queues fall behind.
- [MDN on HTTP 429](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/status/429/index.md) illustrates signaling a retry delay to rate-limited clients.
- [Kubernetes priority levels and queuing](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/cluster-administration/flow-control.md#priority-levels) illustrates workload isolation and lending spare capacity. The parcel rates are teaching assumptions.
- [Stripe, Scaling your API with rate limiters](https://stripe.com/blog/rate-limiters), 30 March 2017, describes the four limiters, the 20% reservation, the four traffic categories and the monthly rejection counts.
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html), April 2012, defines status 429. [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), June 2022, defines `Retry-After`.
- [Python queue documentation](https://docs.python.org/3/library/queue.html) states the blocking behaviour of `maxsize`.
- [RabbitMQ queue length limit](https://www.rabbitmq.com/docs/maxlength) documents the default of dropping from the front and the `reject-publish` setting. The [RabbitMQ releases page](https://github.com/rabbitmq/rabbitmq-server/releases/latest) gave version 4.4.2, opened 25 December 2026.
- [Amazon SQS CloudWatch metrics](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-available-cloudwatch-metrics.html) defines `ApproximateAgeOfOldestMessage`.
- [Amazon Builders' Library, Using load shedding to avoid overload](https://builder.aws.com/content/3Eun1EEyX6p2e3VYNyRLSJzLuMV/using-load-shedding-to-avoid-overload) supports testing past the breaking point and the levelling-off of useful completions.
- [Netflix concurrency-limits README](https://github.com/Netflix/concurrency-limits/blob/v0.5.4/README.md) describes the library and its use of TCP congestion control ideas.

---

[← Replication, partitioning and availability](../SYS-05/README.md) · [Systems design](../../topics/SYS.md) · [Tenancy models and noisy neighbors →](../SYS-07/README.md)
