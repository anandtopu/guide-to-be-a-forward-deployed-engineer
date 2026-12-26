# ENG-07 · Concurrency and bounded work

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 7 of 8

**55 minutes** · Advanced · Builds on [ENG-05](../ENG-05/README.md)

**Goal.** Limit simultaneous requests, recover permits after a timeout and show which depot failed without hiding successful readings.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Use Python 3.10 or later. `asyncio` is part of its standard library, and you need no earlier experience with it. On Windows, type `py -3` wherever this lesson says `python3`. All eight depots are simulated on your computer. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Read a short Python program with functions, loops, lists and dictionaries. [ENG-02](../ENG-02/README.md) explains each piece in a table.
- State an expected result as an assertion, and explain what a stand-in for a real service can and cannot prove. [ENG-05](../ENG-05/README.md#key-idea) teaches both.
- Read Python’s `try`, `except` and `finally`. Chapter 8 of the [Python tutorial](https://docs.python.org/3/tutorial/errors.html) covers them.
- Divide a number of jobs by a number of workers and round up to whole rounds.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Concurrency.** Several pieces of work in progress during the same period. They overlap or take turns. They need not run at the very same instant. New in this lesson.
- **Timeout.** The longest you agree to wait for one answer. When it passes, you stop waiting and record that the answer is missing. New in this lesson.
- **Permit.** One of a fixed number of passes. A piece of work may start only while it holds one, and it returns the pass when it ends. New in this lesson.
- **Semaphore.** The object that hands out permits and makes latecomers wait until one is returned. New in this lesson.
- **Event loop.** The part of `asyncio` that runs one task until it pauses, then gives another ready task a turn. New in this lesson.
- **Task.** One piece of work the event loop runs, such as one poll of a depot.
- **Bounded queue.** A waiting line with a maximum length. When it is full, whoever wants to add work has to wait. New in this lesson.
- **Deadline.** A fixed moment by which a whole job must end, however many requests it contains. New in this lesson.

**Ready check**

<details>
<summary>1. A function has a return statement inside a try block, and a finally block after it. Does the finally block run when the return is reached?</summary>

Yes. Python runs `finally` on the way out of the `try` block, however the block ends. This lesson relies on that to give a permit back on every path. If it was new, read [Defining Clean-up Actions](https://docs.python.org/3/tutorial/errors.html#defining-clean-up-actions) in the Python tutorial.

</details>

<details>
<summary>2. Ten letters need a stamp. One clerk stamps a letter in one minute. How long do two clerks take? How long do three?</summary>

Two clerks take five minutes, because ten letters make five rounds of two. Three clerks take four minutes. Three rounds stamp nine letters, and the tenth needs a fourth round even though two clerks stand idle in it. You will use the same rounding up for requests and permits.

</details>

**Pick your path.** New to concurrency: read in order. Know what a semaphore and a timeout are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Five callers share two phone lines. Two can be speaking while the others wait. If one call stalls, a deadline frees the line for the next person. The total number of callers and the number of active conversations are different quantities.

**Concurrency** lets several tasks make progress during overlapping periods. A cap on active work protects a shared resource. It does not automatically limit how many people can join the waiting line.

Those two paragraphs hold four separate ideas. Take them one at a time.

**What “at the same time” means.** You put a load in the washing machine. While it runs, you fill the kettle. You are one person, and for a while two jobs are in progress. That works because both jobs are mostly waiting. A program that asks a remote depot for a reading is in the same position. Sending the request takes a few thousandths of a second. Waiting for the reply can take seconds. Reading the reply is quick again. During the wait the program has nothing to do for that request, so it can start another one. That overlap is concurrency. It needs no second processor. It only needs work that waits.

Here is what overlap buys. Take six requests that each wait three seconds for a reply. The numbers are fictional and ignore small overheads.

| Way of working | Requests in progress at once | Time until all six replies are in |
| --- | --- | --- |
| One after another | 1 | 18 seconds |
| Two at a time | 2 | 9 seconds |
| All six at once | 6 | 3 seconds |

**Why a limit is needed.** If overlapping is so cheap, why not start everything at once? Because the other end pays for it. Every request in progress occupies something: a connection on the depot gateway, memory on both sides, a share of a rate allowance someone set. A supermarket with three open checkouts serves three customers at a time, however many people walk in. If your program opens eight requests against a gateway built for three, the gateway refuses some or slows them all. With eight depots that is a nuisance. With eight thousand it is an outage you caused. So you choose a number, the most requests you allow in progress at once, and you make everything else wait its turn.

That gives two numbers to keep apart. **Active** work is in progress and holds a place. **Waiting** work is in line. A limit on the first says nothing about the second.

**What a timeout is.** One depot may never answer. A request with no rule about waiting will wait forever, and it keeps its place the whole time. You would not hold a phone to your ear for an hour. You would hang up after a minute and note that nobody answered. A **timeout** is that rule written into the program: the longest you agree to wait for one answer. When it passes, the program stops waiting, gives up its place and records that the answer is missing. Picture three silent depots and three places with no timeouts. Every place is taken, and nothing else ever runs.

**What the operator sees.** A missing reading must look missing. If a silent depot shows up as zero pallets, a dispatcher will send a truck to an empty dock. The program must return the readings it has, in the right positions, with the gap clearly marked.

A customer cares for three reasons. A dashboard that freezes because one depot is silent hides seven good readings. A dashboard that shows zero for a silent depot causes wrong decisions. And a gateway owner who sees a client ignore the agreed limit will block that client.

## Scenario

A logistics dashboard polls eight depots. The gateway supports three active requests. One depot never responds, yet operators must still see the seven fresh readings with the missing one clearly marked.

The operations lead puts it this way: “When depot 0 goes quiet, I still need the other seven on the screen. Depot 0 has to say unavailable. It must not say zero. And the gateway team allows three requests at a time, no more.”

You succeed when three things are true. No more than three requests are ever in progress. The stuck request gives its place back. The results come out in depot order with the gap marked. You must also be able to prove each of these with a check that would fail if it were false.

### How it works

The whole mechanism fits in one picture.

```mermaid
flowchart LR
    Jobs[Eight polls] --> Gate[Gate with three permits]
    Gate --> Poll[Request in progress]
    Poll --> Success[Reading arrives]
    Poll --> Timeout[Timeout passes]
    Success --> Release[Permit returned]
    Timeout --> Release
```

The diagram shows eight polls arriving at a gate that holds three permits. A poll that gets a permit becomes a request in progress. The request ends in one of two ways: a reading arrives or the timeout passes. Both ways lead to the same last box, where the permit is returned.

Five steps build that mechanism in Python.

#### Step 1. Let other work run while one request waits

Python’s `asyncio` runs many tasks in one thread by having them take turns. The part that manages the turns is the **event loop**. It runs one task until that task reaches a point where it must wait, then gives another ready task a turn. Four pieces of syntax make this work.

| You write | It means |
| --- | --- |
| `async def poll(i):` | This function can pause partway through and resume later |
| `await something` | Pause here until `something` is ready, and let other tasks run meanwhile |
| `asyncio.gather(a, b, c)` | Start all of these, wait for all of them and return their results in the order listed |
| `asyncio.run(main())` | Start the event loop, run `main` to the end and stop the loop |

With two lines, call A can wait for an answer while call B starts. This only works when the waiting operation yields control. `await asyncio.sleep(2)` pauses one task and lets the others run. `time.sleep(2)` stops the whole thread, so every task waits. A long calculation or a blocking call on the same loop delays everyone, even with permits to spare.

#### Step 2. Limit the work in progress with permits

A **semaphore** hands out a limited number of permits. Think of a swimming pool with three locker keys at the desk. You take a key to go in. If the hooks are empty, you wait until someone hands a key back.

```python
gate = asyncio.Semaphore(3)

async with gate:
    ...  # at most three tasks are inside this block at any moment
```

The three dots stand for the work you do while you hold a permit.

Entering `async with gate` takes a permit, and waits if none is free. Leaving the block returns the permit. Python returns it however the block ends: normally, by `return` or by an error. A task holds its permit while it awaits its response, and `await` lets other tasks run while this one waits.

#### Step 3. Stop waiting when the timeout passes

`asyncio.wait_for(fetch(i), timeout=5)` waits for `fetch(i)` for at most five seconds. If the reply comes in time, you get the reply. If not, `wait_for` cancels the waiting operation and raises a timeout error. The lesson’s code catches that error and returns the text `"timeout"` in place of a reading.

The example catches `asyncio.TimeoutError`. From Python 3.11 that name and the built-in `TimeoutError` are the same thing, so the spelling works on every version this lesson supports.

#### Step 4. Give the permit back on every path

A poll can end three ways: with a reading, with a timeout or with an unexpected error. All three must return the permit and lower the count of active requests. `finally` handles the count. Leaving `async with` handles the permit.

```mermaid
stateDiagram-v2
    [*] --> Waiting
    Waiting --> Active: permit taken
    Active --> Reading: reply arrives in time
    Active --> Missing: timeout passes
    Reading --> Released: permit returned
    Missing --> Released: permit returned
    Released --> [*]
```

The diagram shows the life of one poll. It starts waiting. When it takes a permit it becomes active. From active it moves to reading if the reply arrives in time, or to missing if the timeout passes. Both of those states lead to released, where the permit is returned.

A permit that is never returned is called a **leak**. Nothing crashes. The gate simply has one permit fewer from then on, and the dashboard gets slower for no visible reason. That is why the example ends by taking all three permits again. If one had leaked, that check would wait forever, so it has its own timeout.

#### Step 5. Keep the two kinds of waiting apart

A poll waits twice. First it waits in line for a permit. Then it waits for the depot’s reply. These are separate budgets, and the place where you start the timeout decides which one it measures.

| Where the timeout starts | What it measures | Effect on a busy day |
| --- | --- | --- |
| Inside the permit, around the request | Only the wait for the depot’s reply | A healthy depot is never marked missing because the line was long |
| Outside the permit, around the whole poll | Time in line plus the wait for the reply | Healthy depots at the back of the line are marked missing |

The lesson’s code starts the timeout inside the permit. A separate limit on the whole refresh comes later, in the field case and the Advanced exercise.

```mermaid
sequenceDiagram
    participant D as Dashboard
    participant G as Gate
    participant A as Depot 0
    participant B as Depot 1
    D->>G: Poll 0 asks for a permit
    G-->>D: Permit granted
    D->>A: Request a reading
    D->>G: Poll 1 asks for a permit
    G-->>D: Permit granted
    D->>B: Request a reading
    B-->>D: Reading 10
    D->>G: Poll 1 returns its permit
    Note over A: No reply
    Note over D: Timeout passes
    D->>G: Poll 0 returns its permit
```

The diagram follows two polls. Poll 0 gets a permit and sends a request to depot 0. Poll 1 gets a permit and sends a request to depot 1. Depot 1 replies with the reading 10, and poll 1 returns its permit. Depot 0 never replies. When the timeout passes, the dashboard stops waiting and poll 0 returns its permit too.

#### The new Python in this example

The tables above cover `async def`, `await`, `gather`, `run`, the semaphore and `wait_for`. These pieces are new as well.

| Code | What it means |
| --- | --- |
| `async def poll(i):` inside `main` | A function defined inside another one. It can read the names that belong to `main` |
| `active = peak = 0` | Give two names the same starting value |
| `nonlocal active, peak` | Let the inner function change the `active` and `peak` that belong to `main`. Without this line, assigning to them would make new names inside `poll` |
| `max(peak, active)` | The larger of the two numbers |
| `await asyncio.Event().wait()` | Wait for a signal. Nothing here ever sends it, so this stands for a depot that never answers |
| `await asyncio.sleep(0)` | Give other tasks a turn, then carry on |
| `gather(*(poll(i) for i in range(8)))` | Create eight polls, for `i` from 0 to 7. The star hands them to `gather` one by one |
| `await gate.acquire()` and `gate.release()` | Take a permit and return it by hand. Only the leak check at the end does this |

## Worked example

Before you read the steps, predict two things. What is the largest number of requests in progress at any moment? In which position of the result list does the word `timeout` appear?

Start polls for depots 0 through 7. At most three can hold permits at a time. Depot 0 never responds, so its request occupies one permit until its timeout passes. The other two permits let healthy calls finish and pass their slots to waiting requests.

1. **Three polls go through the gate.** `gather` starts the eight polls in order. Polls 0, 1 and 2 take the three permits. The counter `active` goes to 1, 2 and 3, and `peak` records 3. Polls 3 to 7 wait at the gate.
2. **Poll 0 starts its timeout.** It is inside the permit, so the 0.01 seconds begin now. Depot 0 is simulated by an event that never happens, so the reply never comes.
3. **Polls 1 and 2 finish.** Each healthy depot returns its number times ten, so they return 10 and 20. On the way out, `finally` lowers `active` and leaving `async with` returns the permit. Polls 3 and 4 take those two permits.
4. **The healthy polls flow through two permits.** Poll 0 holds the third permit until its timeout. Meanwhile the healthy polls pass through the remaining two.
5. **The timeout passes.** `wait_for` requests cancellation of the waiting operation. The timeout handler supplies the missing-reading marker, `"timeout"`. Even though that handler returns a result, Python runs `finally` to reduce the active count and exits `async with gate` to release the permit.
6. **The results come back in input order.** Python’s `gather` keeps results in input order, so the missing reading stays in depot 0’s position even if other calls finish first. The final list is `["timeout", 10, 20, 30, 40, 50, 60, 70]`.
7. **The leak check runs.** The code takes all three permits, each with a one-second limit, and returns them. It succeeds, so no permit was lost.

This table shows who holds a permit at each moment when all seven healthy depots answer before the timeout passes.

| Moment | Holding a permit | Waiting at the gate | Finished |
| --- | --- | --- | --- |
| Start | 0, 1, 2 | 3, 4, 5, 6, 7 | None |
| 1 and 2 reply | 0, 3, 4 | 5, 6, 7 | 1, 2 |
| 3 and 4 reply | 0, 5, 6 | 7 | 1 to 4 |
| 5 and 6 reply | 0, 7 | None | 1 to 6 |
| 7 replies | 0 | None | 1 to 7 |
| The timeout passes | None | None | 1 to 7, and 0 marked as a timeout |

The order of these rows can vary. The printed result does not. In 300 runs on each of three Python versions, the peak was always 3 and the list was always in depot order.

What varies is when the last row happens, because 0.01 seconds is very short. On the Windows computer used to check this lesson, the table matched every run with Python 3.14. With Python 3.11 and 3.12 the timeout always fired after only depots 1 and 2 had answered, because the clock those versions use on Windows moves in steps of about 0.016 seconds. Poll 0 then returns its permit early, and three healthy polls can run together. To see the order in the table for yourself, change `0.01` to `0.5` and print `i` just before `active -= 1`.

A real operation may take time to cancel, and a remote service may still be working after the caller gives up. The timeout frees your side. It does not stop the other side.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-07`.

<!-- run-example -->
```python
import asyncio

async def main():
    gate = asyncio.Semaphore(3)
    active = peak = 0

    async def fetch(i):
        if i == 0:
            await asyncio.Event().wait()
        await asyncio.sleep(0)
        return i * 10

    async def poll(i):
        nonlocal active, peak
        async with gate:
            active += 1
            peak = max(peak, active)
            try:
                if i == 0:
                    return await asyncio.wait_for(fetch(i), timeout=0.01)
                return await asyncio.wait_for(fetch(i), timeout=5)
            except asyncio.TimeoutError:
                return "timeout"
            finally:
                active -= 1

    results = await asyncio.gather(*(poll(i) for i in range(8)))
    assert results == ["timeout", 10, 20, 30, 40, 50, 60, 70]
    assert active == 0 and peak == 3
    for _ in range(3):
        await asyncio.wait_for(gate.acquire(), timeout=1)
    for _ in range(3):
        gate.release()
    print("peak", peak, "readings", results)

asyncio.run(main())
```

```text
peak 3 readings ['timeout', 10, 20, 30, 40, 50, 60, 70]
```

</details>

Acquiring all three permits again checks for a leak. The short timeout on the stuck depot keeps the demonstration fast. A production timeout needs measurements.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Sending a request with no timeout | One silent depot holds a permit forever, and enough of them stop the dashboard | Give every request a timeout chosen from measured reply times |
| Showing a missing reading as zero or as the last known value with no label | The operator acts on a number that is not a reading | Return a distinct marker and show the age of anything old |
| Starting the timeout before the poll has a permit | Healthy depots at the back of a long line are marked as timeouts | Start the request timeout inside the permit, and set a separate deadline for the whole refresh |
| Calling a blocking function such as `time.sleep` inside `async` code | Every task stalls, and timeouts fire late | Use the `await` form, or move blocking work to a thread |
| Returning the permit by hand on the success path only | A timeout or an error leaks a permit, and capacity shrinks quietly | Use `async with` and `finally`, then test by taking every permit back |

## Field case

### A refresh runs out of time while requests wait in line

Nine depots must be polled for a screen that refreshes every five seconds. Measurements in a rehearsal show each request takes exactly two seconds. The gateway allows three active requests. Ignore scheduling overhead for this estimate.

| Elapsed time | Depots being polled | Completed by the end |
| --- | --- | ---: |
| 0–2 seconds | 1 to 3 | 3 |
| 2–4 seconds | 4 to 6 | 6 |
| 4–6 seconds | 7 to 9 | 9 |

The last group waits four seconds for a permit. Each request can pass a three-second individual timeout while the dashboard still misses its deadline. At second four only one second remains. Tell dispatch which six readings are current and label any older values with their age. Agree on how to rotate the polling order so the same three depots do not always miss out.

For a continuous feed, give three workers a bounded queue. When it fills, an awaited insert pauses the producer. This keeps pending work visible and limited. Creating a new waiting task per depot can simply move the backlog into memory.

**Revised target.** All nine readings must arrive by second five. The provider offers four permits. Is that enough?

<details>
<summary>Size the cap from complete rounds</summary>

Only two full two-second rounds fit. Four permits finish eight calls. Five permits can finish nine in four seconds under these assumptions. Confirm provider approval and measure slower requests before promising a deadline.

</details>

## Practice

### 1. Basic · Count what can run beside a stuck request

With three permits, one request is stuck and seven others want to run. How many other requests can run before the stuck request times out?

<details>
<summary>Check your answer</summary>

At most two others run at the same instant. More than two may finish in total because each successful request returns its permit.

</details>

### 2. Intermediate · Reduce the gateway allowance

Allow 7 minutes. Work in the `demo.py` you saved from the worked example.

1. Change `asyncio.Semaphore(3)` to use two permits. Predict which readings should change.
2. Adjust the peak assertion and both `range(3)` loops that check permit recovery. Keep the expected results list intact.
3. Run the script. Then try a one-permit version and record the peak and number of successes. Restore capacity two.

<details>
<summary>Check your work</summary>

Expect peak 2 and seven successes. If verification times out, check for an attempt to acquire a third permit while still holding both. If the dashboard shows a zero, preserve the distinct timeout status. A single permit gives a peak of one with the same seven successful readings. This demonstrates a cap on overlap. It does not guarantee how quickly the full set returns.

</details>

### 3. Advanced · Three workers, a bounded line and one deadline for the whole refresh

Allow 60 minutes. Use only the Python standard library. The finished program runs in about two seconds.

The fleet has grown to twelve depots, and dispatch wants the screen refreshed on a fixed schedule. The worked example created one waiting task per depot. That keeps every waiting poll in memory, and nothing stops a slow refresh from running into the next one. Rebuild it with a fixed number of workers, a waiting line with a maximum length and one deadline for the whole refresh.

Start from these constants and this simulated depot. Times are in seconds.

```python
import asyncio

DEPOTS = 12          # depots 0 to 11
WORKERS = 3          # the gateway allows three requests at a time
QUEUE_SIZE = 4       # at most four depots wait in line
REPLY = 0.5          # a healthy depot answers in half a second
REQUEST_TIMEOUT = 0.75
DEADLINE = 1.6       # the whole refresh must end by now
STUCK = {2}          # depot 2 never answers


async def fetch(i):
    if i in STUCK:
        await asyncio.Event().wait()
    await asyncio.sleep(REPLY)
    return i * 10
```

Build these parts.

1. **A producer.** It puts depot numbers 0 to 11 into `asyncio.Queue(maxsize=QUEUE_SIZE)`. `await queue.put(i)` pauses the producer while the line is full. Record the longest line you see with `queue.qsize()`.
2. **Three workers.** Each one loops forever: take a number with `await queue.get()`, poll that depot with the request timeout, record a reading or `"timeout"`, then call `queue.task_done()`. Start each worker with `asyncio.create_task`.
3. **One deadline.** Wait for the producer to finish and for `queue.join()`, which returns when every queued depot has been handled. Allow `DEADLINE` seconds for all of it. When the deadline passes, cancel the producer and the workers with `task.cancel()`.
4. **An honest report.** Every depot ends with one of four results: a reading, `"timeout"`, `"cut off"` for a poll that was in progress at the deadline, or `"not polled"` for a depot that never left the line. Print the peak number of active polls and the longest line.

These pieces of Python help.

| Code | What it means |
| --- | --- |
| `asyncio.create_task(worker())` | Start `worker` now, running alongside everything else. You get back a task object that you can cancel later |
| `while True:` | Repeat until something stops the loop, here a cancellation |
| `task.cancel()` | Ask a task to stop. It raises an error at the task’s current `await`, so any `finally` block still runs |
| `await asyncio.gather(*tasks, return_exceptions=True)` | Wait until every task has ended, and return errors as results so that they do not stop your program |
| `{i: "not polled" for i in range(DEPOTS)}` | Build a dictionary with one entry per depot |
| `(producing, *workers)` | One group holding the producer task, followed by each worker task |
| `time.monotonic()` | A stopwatch reading in seconds. Take one before and one after, then subtract |
| `i in STUCK` | True when `i` is in the set `STUCK` |
| `isinstance(r, int)` | True when `r` is a whole number, which here means a reading |

Before you run it, predict on paper which depots have readings when 1.6 seconds have passed. Then run it and compare.

Hand in the program, its output, your prediction and one sentence saying which constant you would ask to change first if dispatch needs all twelve depots.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.11, 3.12 and 3.14. Put it below the constants and `fetch`. The last replies arrive 0.1 seconds before the deadline, so if your computer is very busy and an assertion fails, run it again.

```python
import time


async def refresh():
    queue = asyncio.Queue(maxsize=QUEUE_SIZE)
    results = {i: "not polled" for i in range(DEPOTS)}
    active = peak = longest_line = 0

    async def producer():
        nonlocal longest_line
        for i in range(DEPOTS):
            await queue.put(i)               # pauses here while the line is full
            longest_line = max(longest_line, queue.qsize())

    async def worker():
        nonlocal active, peak
        while True:
            i = await queue.get()
            results[i] = "cut off"           # replaced below if the poll finishes
            active += 1
            peak = max(peak, active)
            try:
                results[i] = await asyncio.wait_for(fetch(i), REQUEST_TIMEOUT)
            except asyncio.TimeoutError:
                results[i] = "timeout"
            finally:
                active -= 1
                queue.task_done()

    async def everything():
        await producing
        await queue.join()                   # every queued depot has been handled

    producing = asyncio.create_task(producer())
    workers = [asyncio.create_task(worker()) for _ in range(WORKERS)]
    started = time.monotonic()
    try:
        await asyncio.wait_for(everything(), DEADLINE)
        on_time = True
    except asyncio.TimeoutError:
        on_time = False
    for task in (producing, *workers):
        task.cancel()
    await asyncio.gather(producing, *workers, return_exceptions=True)
    elapsed = time.monotonic() - started
    assert active == 0, "a poll is still counted as active"
    return results, peak, longest_line, on_time, elapsed


results, peak, longest_line, on_time, elapsed = asyncio.run(refresh())
readings = [i for i, r in results.items() if isinstance(r, int)]
by_status = {status: [i for i, r in results.items() if r == status]
             for status in ("timeout", "cut off", "not polled")}
print("finished on time:", on_time, "| elapsed about", round(elapsed, 1), "s")
print("peak active", peak, "| longest line", longest_line)
print("readings from", readings)
for status, depots in by_status.items():
    print(status, depots)

assert peak == WORKERS and longest_line <= QUEUE_SIZE
assert readings == [0, 1, 3, 4, 5, 6, 7]
assert by_status == {"timeout": [2], "cut off": [8, 9, 10], "not polled": [11]}
assert not on_time and elapsed < DEADLINE + 0.3
```

```text
finished on time: False | elapsed about 1.6 s
peak active 3 | longest line 4
readings from [0, 1, 3, 4, 5, 6, 7]
timeout [2]
cut off [8, 9, 10]
not polled [11]
```

The prediction comes from a timeline. Each worker takes the next depot the moment it is free.

| Time in seconds | What happens | Depots in progress afterward |
| --- | --- | --- |
| 0.0 | Workers take 0, 1 and 2. The line fills with 3, 4, 5 and 6 | 0, 1, 2 |
| 0.5 | 0 and 1 reply | 2, 3, 4 |
| 0.75 | 2 times out | 3, 4, 5 |
| 1.0 | 3 and 4 reply | 5, 6, 7 |
| 1.25 | 5 replies | 6, 7, 8 |
| 1.5 | 6 and 7 reply | 8, 9, 10 |
| 1.6 | The deadline passes | None. 8, 9 and 10 are cut off, and 11 is still in line |

A correct result has these features.

- **Seven readings, in the right positions.** Depots 0, 1 and 3 to 7 have readings. Nothing is reported as zero.
- **Three different kinds of missing.** Depot 2 timed out, which points at the depot. Depots 8, 9 and 10 were cut off and depot 11 was never polled, which points at your own capacity. An operator needs that difference.
- **Bounded on both sides.** The peak is 3 and the line never exceeds 4. The producer waited whenever the line was full.
- **A clean stop.** `active` is 0 after cancellation, because `finally` ran for the three polls that were cut off. The program ends at about 1.6 seconds. It does not wait for the stuck depot.
- **A changed constant.** With `DEADLINE = 3.0` the refresh finishes on time in about 2.3 seconds with eleven readings and one timeout. If you try this, the last three assertions no longer describe the result, so adjust them.

For the sentence: with three workers the work cannot fit, because eleven replies of 0.5 seconds and one timeout of 0.75 seconds add up to 6.25 seconds of waiting, which is about 2.1 seconds across three workers. Four workers still leave depot 11 cut off. Five workers finish in about 1.5 seconds, so the first request goes to the gateway owner for two more permits. Until they agree, the honest report is the one above.

A reviewer would also ask which depots lose out. This program always polls in the same order, so depots 8 to 11 miss every refresh. Rotate the starting depot between refreshes.

</details>

## Quiz

1. A task waits two seconds for a permit, starts a timeout and spends one second fetching. What time does the timeout cover?
   - A. All three seconds
   - B. The second spent fetching
   - C. Only the two seconds in line

2. Why acquire all permits again at the end?
   - A. To confirm every permit was returned, including the timed-out one
   - B. To measure actual remote service latency
   - C. To retry every missing depot

3. Eight two-second requests start as permits become available. With three permits and no overhead, when does the last request finish?
   - A. After two seconds
   - B. After four seconds
   - C. After six seconds

<details>
<summary>Answers and explanations</summary>

1. **B** — The timeout begins inside the semaphore context, after a permit is available.
2. **A** — A leaked permit can leave a smaller effective capacity even if all tasks have finished.
3. **C** — Three calls finish at second two and another three at second four. The last pair needs a third round.

</details>

## Interview

Take four minutes. The fleet grows to a million depots. Score one each for distinguishing active work from queued tasks, suggesting a bounded queue with fixed workers and defining a dashboard-wide deadline.

## Handoff

“Seven test readings arrived. Dispatch must flag depot 0 as unavailable and verify freshness before routing trucks.”

Name the limits and the owners. Every depot in this test was simulated, and the 0.01 second timeout was chosen to keep the demonstration fast. The gateway team owns the permit count. Operations owns the production timeout, which should come from measured reply times.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

On a real project the same three controls appear everywhere: a cap on work in progress, a timeout on every wait and a bound on every line.

**Your client library already has opinions.** Check its defaults before you rely on them. The [HTTPX documentation](https://www.python-httpx.org/advanced/timeouts/) states that it raises a timeout after 5 seconds of network inactivity by default, and its [resource limits page](https://www.python-httpx.org/advanced/resource-limits/) gives a default of 100 connections in total. The older Requests library takes the other position. Its [documentation](https://requests.readthedocs.io/en/latest/user/advanced/) says that requests do not time out unless you set a value, and that code without one may hang for minutes or more.

**Choose a timeout from measurements.** A timeout that is too long holds permits. One that is too short marks healthy depots as missing. Amazon’s article [Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) describes the method its teams use for calls inside a region. Pick a rate of false timeouts you can accept, such as 0.1%. Then look up the reply time that 99.9% of real requests beat, and use that.

**A timeout usually triggers a retry, and retries add load.** The same article calls retries selfish, because a retry spends more of the server’s capacity to improve one client’s chances. It recommends waiting longer after each failed attempt and adding a random amount to each wait, so that many clients do not retry in step. Google’s SRE book chapter [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/) adds a cap on retries for a whole process and warns against retrying at several layers at once. [SYS-08](../SYS-08/README.md) covers retry storms.

**Pass one deadline down the chain.** The SRE chapter recommends that each inner call inherit the time left from the original request. A depot poll that starts with 0.3 seconds left should not be given a fresh 5 seconds.

**Bound the line as well as the workers.** The same chapter suggests keeping a queue short compared with the pool of workers and rejecting work early when it is full. The pause you built with `await queue.put` is one form of what [SYS-06](../SYS-06/README.md) teaches as backpressure.

**Capacity comes in steps.** The field case asked whether four permits were enough for nine requests of two seconds each. The chart shows the finish time for every permit count.

```mermaid
xychart-beta
    title "Nine requests of two seconds each"
    x-axis "Permits" [1, 2, 3, 4, 5, 6, 7, 8, 9]
    y-axis "Seconds until the last reply" 0 --> 20
    line [18, 10, 6, 6, 4, 4, 4, 4, 2]
```

The chart plots seconds until the last reply against the number of permits. It falls from 18 seconds with one permit to 10 with two and 6 with three. A fourth permit changes nothing. Five permits bring it to 4 seconds, where it stays until nine permits bring it to 2. Extra permits help only when they remove a whole round.

**Python has three ways to overlap work.**

| Tool | Suited to | How you cap it | Watch for |
| --- | --- | --- | --- |
| `asyncio` | Many network waits in one thread | A semaphore or a fixed set of workers | One blocking call stalls every task |
| Threads, with `ThreadPoolExecutor` | Libraries that block, such as file and database calls | `max_workers` | Shared data needs a lock |
| Processes, with `ProcessPoolExecutor` | Heavy calculation on several processors | The number of processes | Data is copied between processes |

The [asyncio task documentation](https://docs.python.org/3/library/asyncio-task.html) describes two tools added in Python 3.11 that newer code prefers. `asyncio.timeout()` puts a time limit around any block. `asyncio.TaskGroup` starts related tasks together and cancels the rest when one fails. The same page describes `asyncio.to_thread()`, which runs a blocking function in a thread so that it does not stall the loop. The page [Developing with asyncio](https://docs.python.org/3/library/asyncio-dev.html) describes a debug mode that logs any step that holds the loop for more than 100 milliseconds.

**Team habits.**

- Every network call has an explicit timeout, even when the library has a default.
- Every queue has a maximum length and a decision about what happens when it is full.
- The screen shows the age of each reading, so old data cannot pass as fresh.
- Tests include one dependency that never answers and one that answers slowly.

**Where this lesson’s version breaks.** A timeout frees the caller and leaves the other side working. If the request changes something, such as placing an order, you do not know whether it happened. Polling in a fixed order starves the same depots every time.

### A real case

On 20 September 2015 Amazon’s DynamoDB database service had a long disruption in its US-East region. Amazon’s own [summary of the event](https://aws.amazon.com/message/5467D2/) describes timeouts and retries that kept feeding each other. The year comes from the [list of post-event summaries](https://aws.amazon.com/premiumsupport/technology/pes/), which dates it.

DynamoDB’s storage servers regularly ask an internal metadata service which data they are responsible for. A server that does not get its answer within a set time retries and takes itself out of service. At 2:19 in the morning, Pacific time, a brief network problem made a number of storage servers ask at once. A recently adopted feature had made the answers much larger, so they took longer to produce than the allowed time. Servers timed out, removed themselves and retried. Healthy servers whose routine renewals now failed did the same. The retries kept the metadata service overloaded, and the error rate for customers settled at about 55%.

The service was so loaded that the operators could not add capacity to it at first. The step that broke the loop was a limit. At 5:06 they paused requests to the metadata service, which cut the retries and let them add capacity. By 7:10 error rates were low enough for most customers to work normally. The follow-up list includes more capacity, monitoring of the size of the answers, less frequent requests from storage servers, a longer allowed time and, later, splitting the metadata service into many smaller ones.

Take three things from this. A timeout chosen when answers were small became wrong when the answers grew, and Amazon says its monitoring of that size was not detailed enough. Retries that kept arriving helped turn a brief network problem into nearly five hours of errors. And recovery began when someone bounded the load, before any capacity was added.

### Project task

Poll a slow fleet without freezing. It takes 60 to 90 minutes and needs only Python. This task uses threads in place of `asyncio`, so that you meet the second tool in the table above. The work prepares you for [CAP-03](../CAP-03/README.md), where readings from remote sites must stay trustworthy when sites go quiet.

The fictional setting: ten weather stations report a temperature over HTTP. Two of them are very slow. Save this server as `station_server.py`, start it with `python3 station_server.py` in one terminal and leave it running. It listens only on your own computer.

```python
"""A pretend fleet of weather stations on this computer. Run it and leave it open."""
import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class Station(BaseHTTPRequestHandler):
    def do_GET(self):
        number = int(self.path.rsplit("/", 1)[-1])
        time.sleep(5 if number % 5 == 3 else 0.4)     # stations 3 and 8 are very slow
        body = json.dumps({"station": number, "temperature": 10 + number}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8765), Station).serve_forever()
```

You do not need to understand the server. Your client needs these pieces.

| Code | What it means |
| --- | --- |
| `with urlopen(url, timeout=1.0) as reply:` | Send the request and wait at most one second for data. Load it with `from urllib.request import urlopen` |
| `json.load(reply)["temperature"]` | Read the JSON answer and take one field |
| `pool = ThreadPoolExecutor(max_workers=3)` | Three threads that share out the work. Load it with `from concurrent.futures import ThreadPoolExecutor, wait` |
| `pool.map(poll, range(10))` | Run `poll` for 0 to 9 and give the results in that order |
| `future = pool.submit(poll, 4)` | Queue one call. `future.done()` says whether it has finished, and `future.result()` gives its answer |
| `lock = threading.Lock()` and `with lock:` | Only one thread at a time can run the indented lines, so two threads cannot change the counter together |
| `pool.shutdown(wait=True, cancel_futures=True)` | Drop the calls that have not started and wait for the ones in progress |

1. **Build the basic version.** In a second terminal, write a client that polls stations 0 to 9 one after another with `urllib.request.urlopen(url, timeout=1.0)`. The address of station 4 is `http://127.0.0.1:8765/station/4`. Catch `OSError`, which covers a timeout, and record the text `"timeout"` for that station. Print the ten results and the elapsed time.
   *Acceptance check:* the run takes between 5 and 6 seconds. Stations 3 and 8 show `timeout`, and no result is zero. With `timeout=None` the same run takes about 13 seconds and returns all ten temperatures.
2. **Extend it with a cap.** Poll through `concurrent.futures.ThreadPoolExecutor(max_workers=3)` and `pool.map`, which returns results in input order. Count the polls in progress with a counter protected by a `threading.Lock`, and record the peak.
   *Acceptance check:* the same ten results arrive in the same order in between 2 and 3 seconds. The peak is 3.
3. **Harden it.** Submit the polls with `pool.submit` and wait with `concurrent.futures.wait(futures, timeout=1.5)`. Report every poll that has not finished as `"stale"` and print the screen at once. Create the pool without a `with` block, because leaving that block waits for every poll. After printing, call `pool.shutdown(wait=True, cancel_futures=True)`, so that leftovers from one refresh cannot push the next one over the cap. Run three refreshes, and start each one three stations later than the one before. Write assertions for the peak, for the absence of zeros and for rotation.
   *Acceptance check:* each refresh prints about 1.5 seconds after it starts. The peak stays at 3 across all three. In the first refresh stations 8 and 9 are stale. In the second, station 9 has a reading and stations 1, 2 and 8 are stale. Watch the server’s terminal as well. A few seconds after a client gives up, the server usually prints an error about a closed connection, because it kept working on the slow answer and then had nobody to send it to. Your timeout did not stop the server’s work.

### Keep learning

- [Coroutines and Tasks](https://docs.python.org/3/library/asyncio-task.html) in the Python documentation. Read the opening section on coroutines, then Timeouts and Task Groups. Suits a Basic or Intermediate reader.
- [Developing with asyncio](https://docs.python.org/3/library/asyncio-dev.html) in the Python documentation. Read about debug mode and blocking code before you put `asyncio` near a real service. Suits an Intermediate reader.
- [concurrent.futures](https://docs.python.org/3/library/concurrent.futures.html) in the Python documentation. The thread pool examples are what the project task builds on. Suits an Intermediate reader.
- [Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) from the Amazon Builders' Library. A practitioner’s account of choosing timeouts and limiting retries. Suits an Intermediate reader.
- [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/) from Google’s Site Reliability Engineering book, free online. Read the sections on queue management, retries and deadlines. Suits an Advanced reader.

## Sources

- [Python’s asyncio queue guide](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-queue.rst#L26-L46) explains why awaiting a put on a full bounded queue pauses the producer.
- [Python synchronization primitives](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-sync.rst#L278-L333) explain permit counting and automatic release.
- [Python task documentation](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-task.rst) describes gathering results and cancellation on timeout.
- [Coroutines and Tasks, current documentation](https://docs.python.org/3/library/asyncio-task.html) records the Python 3.11 changes to timeouts and task groups.
- [Developing with asyncio](https://docs.python.org/3/library/asyncio-dev.html) documents debug mode and the 100 millisecond threshold.
- [Summary of the Amazon DynamoDB Service Disruption and Related Impacts in the US-East Region](https://aws.amazon.com/message/5467D2/) gives the sequence of timeouts and retries, the error rate, the times and the follow-up actions.
- [AWS post-event summaries](https://aws.amazon.com/premiumsupport/technology/pes/) dates that event to 20 September 2015.
- [HTTPX timeouts](https://www.python-httpx.org/advanced/timeouts/) and [HTTPX resource limits](https://www.python-httpx.org/advanced/resource-limits/) give the default timeout and connection limits.
- [Requests advanced usage](https://requests.readthedocs.io/en/latest/user/advanced/) states that requests have no timeout unless one is set.
- [Timeouts, retries, and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) supports the method for choosing a timeout and the cautions on retries.
- [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/) supports the guidance on queues, retry limits and passing deadlines down.

---

[← Debugging an unfamiliar codebase](../ENG-06/README.md) · [Software engineering](../../topics/ENG.md) · [Code review and coding assistants →](../ENG-08/README.md)
