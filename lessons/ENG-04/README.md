# ENG-04 · Graphs, intervals and state

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 4 of 8

**45 minutes** · Intermediate · Builds on [ENG-03](../ENG-03/README.md)

**Goal.** Schedule work that can finish, identify a circular dependency and explain which other tasks must wait.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson uses dictionaries and sets with Python 3.10 or later. The import scheduler runs entirely in memory, so nothing touches a network or a database. All jobs, sites and times here are fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Read a dictionary whose values are lists, and explain what a sort key does. [How it works in ENG-03](../ENG-03/README.md#how-it-works) teaches both.
- Read a `try` and `except` block. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains it.
- Add minutes to a clock time. Four minutes after 09:00 is 09:04.
- Run a Python file from a terminal. On Windows, type `py -3` in place of `python3`.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Dictionary.** A Python value that stores named items. You look up an item by its name, called a key. Taught in [ENG-02](../ENG-02/README.md).
- **Set.** A collection that holds each value once and keeps no order. It answers “is this value in here?” quickly. New in this lesson.
- **Graph.** A picture of things and the links between them. The things are drawn as points, called nodes, and the links as lines. New in this lesson.
- **Edge (graph).** One link in a graph. In this lesson every edge is an arrow from a job to a job that has to wait for it. New in this lesson.
- **Cycle.** A path of arrows that leads back to the job where it started. New in this lesson.
- **Topological order.** A way of listing the jobs so that every job comes after everything it waits for. New in this lesson.
- **State (job).** What is true about a job right now, such as waiting, running or finished. New in this lesson.
- **Half-open interval.** A stretch of time that includes its start and stops just before its end, so one booking can end at 09:04 and the next can begin at 09:04. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A dictionary named jobs holds {"report": ["stock"], "stock": []}. What is jobs["report"], and how many items are in jobs["stock"]?</summary>

`jobs["report"]` is the list `["stock"]`, which holds one string. `jobs["stock"]` is an empty list, so it holds no items. If the square brackets were unfamiliar, reread step 1 of [How it works in ENG-03](../ENG-03/README.md#how-it-works).

</details>

<details>
<summary>2. One job runs from 09:00 for four minutes. A second job starts the moment the first ends and runs for three minutes. When does the second job end?</summary>

09:07. The first job ends at 09:04. Three minutes after that is 09:07. This lesson books a shared machine in exactly this way, with one job starting at the minute the previous one ends.

</details>

**Pick your path.** New to graphs: read in order. Know what a topological order is: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A baker can weigh flour while the oven heats. Mixing waits for the flour. Baking waits for both the mixed batter and a hot oven. The order of these tasks comes from prerequisites.

A **graph** represents each job as a point and each requirement as an arrow. A job moves from waiting to ready when all its prerequisites finish. Even if tasks can overlap in time, they may still compete for the same oven.

To decide what can start, give each job a count of unfinished prerequisites. Baking starts with two. When mixing finishes, the count falls to one. Only when the oven also finishes heating does it reach zero. This method works regardless of which finishes first.

| Task | Waits for | Unfinished prerequisites at the start |
| --- | --- | --- |
| Weigh flour | Nothing | 0 |
| Heat oven | Nothing | 0 |
| Mix batter | Weigh flour | 1 |
| Bake | Mix batter and heat oven | 2 |

Keep **ready**, **running** and **finished** separate. If the mixer fails, the job has stopped running, yet the batter still needs work. Releasing the baking job at that point would treat a failure as success.

A customer cares because a broken order fails quietly. A job that waits forever prints no error. A job that runs before its inputs are ready produces wrong numbers that look normal. And when one branch breaks, the people who depend on an unrelated branch want to know whether their report will still arrive.

## Scenario

An operator adds a rule requiring tickets before assignments. A second rule requires assignments before tickets. Both jobs now wait forever, and the warehouse still needs its independent stock report.

The operator says: “The night import has been sitting there for an hour. Nothing has failed, it is just not moving. Tell me what is stuck, why, and whether the stock report can still go out.” You succeed when you can name the jobs in the loop, list the jobs that can still run, and show the order after one rule is removed.

The import has five jobs.

| Job | Must wait for |
| --- | --- |
| accounts | Nothing |
| tickets | accounts and assignments |
| assignments | tickets |
| stock | Nothing |
| report | stock |

### How it works

```mermaid
flowchart LR
    Accounts --> Tickets
    Tickets --> Assignments
    Assignments --> Tickets
    Stock --> Report
```

The diagram shows the five jobs as a graph. An arrow runs from accounts to tickets, from tickets to assignments and from assignments back to tickets. A separate arrow runs from stock to report. A directed edge points from a prerequisite to a dependent job. Tickets and assignments form a **cycle**, a path back to the starting job. Stock and report have no path into that loop.

#### Step 1. Write the graph down

Store prerequisites with each job so the scheduler can ask what is ready now. A dictionary does this. Each key is a job, and its value is the list of jobs it waits for.

```python
jobs = {"accounts": [], "tickets": ["accounts", "assignments"],
        "assignments": ["tickets"], "stock": [], "report": ["stock"]}
```

Be careful with direction. The entry `"report": ["stock"]` says that report waits for stock. The arrow in the drawing goes the other way, from stock to report, because arrows follow the order in which work happens.

#### Step 2. Count unfinished prerequisites and release what reaches zero

Give every job a count of prerequisites that have not finished. Any job with a count of zero may run. When a job finishes, subtract one from the count of each job that was waiting for it. Jobs that reach zero together form a **wave**: they could all run at the same time.

| Job | Count at the start | After wave 1 finishes | After wave 2 finishes |
| --- | --- | --- | --- |
| accounts | 0, so it runs in wave 1 | Finished | Finished |
| stock | 0, so it runs in wave 1 | Finished | Finished |
| report | 1 | 0, so it runs in wave 2 | Finished |
| tickets | 2 | 1 | 1 |
| assignments | 1 | 1 | 1 |

After wave 2, nothing is at zero and two jobs are unfinished. Tickets is waiting for assignments. Assignments is waiting for tickets. Neither count can ever fall.

#### Step 3. Recognize a cycle and what it blocks

That stuck pair is a cycle. Follow the arrows from tickets and you return to tickets. A job on a cycle can never reach zero, so no amount of waiting helps. Someone has to remove an arrow.

A list of all jobs in which every job appears after its prerequisites is a **topological order**. One exists exactly when the graph has no cycle. With the cycle, no such list can include tickets and assignments.

Two kinds of job are stuck, and they need different words. Tickets and assignments are **on** the cycle. A job that waits for tickets, such as a billing job, would be **blocked by** the cycle without being part of it. Removing an arrow inside the loop frees both kinds. Staring at the blocked job’s own rules frees neither.

#### Step 4. Track the state of every job

A scheduler keeps a **state** for each job and moves it along a fixed path.

```mermaid
stateDiagram-v2
    [*] --> Waiting
    Waiting --> Ready: All prerequisites finished
    Ready --> Running: A worker starts it
    Running --> Finished: Success is confirmed
    Running --> Failed: An error occurs
    Waiting --> Blocked: A prerequisite failed or is on a cycle
    Finished --> [*]
    Failed --> [*]
    Blocked --> [*]
```

A job starts as Waiting. It becomes Ready when all its prerequisites have finished, and Running when a worker starts it. From Running it goes to Finished once success is confirmed, or to Failed when an error occurs. A waiting job becomes Blocked when one of its prerequisites failed or sits on a cycle.

The arrows that are missing matter as much as the ones drawn. Nothing leads from Running or Failed to “release the next job”. Only Finished does that. A job that has been started, or that stopped with an error, has not done its work.

#### Step 5. Book shared resources with half-open intervals

A dependency graph says what may run. Whether two ready jobs can run at the same moment is a separate question. They may need the same scanner, the same database connection or the same person.

Record each use of a shared resource as a **half-open interval**. The booking includes its start and releases the resource at its end. A four-minute booking from 09:00 covers 09:00, 09:01, 09:02 and 09:03, and the resource is free at 09:04.

Two bookings overlap when each one starts before the other ends.

| First booking | Second booking | Do they overlap? |
| --- | --- | --- |
| 09:00 to 09:04 | 09:04 to 09:07 | No. The second starts at the minute the first releases the device |
| 09:00 to 09:04 | 09:03 to 09:07 | Yes. 09:03 is before 09:04, and 09:00 is before 09:07 |
| 09:00 to 09:04 | 09:10 to 09:12 | No. The second starts after the first has ended |

The convention has two conveniences. The length of a booking is its end minus its start. And back-to-back bookings share a boundary time without colliding.

#### The new Python in this example

| Code | What it means |
| --- | --- |
| `from graphlib import CycleError, TopologicalSorter` | Load Python’s built-in tool for ordering a graph, and the error it raises when it finds a cycle |
| `TopologicalSorter(deps)` | Hand it the dictionary of jobs and their prerequisites |
| `sorter.prepare()` | Check the graph. It raises `CycleError` if there is a cycle. After this call you may ask for ready jobs |
| `error.args[1]` | The jobs on the cycle, as a list that starts and ends with the same job |
| `while sorter.is_active():` | Repeat for as long as some job can still make progress |
| `sorter.get_ready()` | The jobs whose prerequisites are all marked done and that have not been handed out before |
| `sorted(...)` | Put the ready jobs in alphabetical order so the output is the same on every run |
| `sorter.done(*ready)` | Mark each of those jobs as finished. The `*` passes the list’s items one by one |
| `set(cycle)` | Turn the list into a set, which drops the repeated first job and ignores order |
| `jobs["tickets"] = ["accounts"]` | Replace the prerequisites of tickets, removing the wait for assignments |

## Worked example

Accounts and stock can start immediately. The report requires stock. Tickets require accounts and assignments, while assignments require tickets.

| Wave | With the cycle | After removing the requirement for assignments before tickets |
| --- | --- | --- |
| 1 | Accounts and stock | Accounts and stock |
| 2 | Report | Report and tickets |
| 3 | Blocked on tickets and assignments | Assignments |

Each wave contains jobs ready together. Here they all finish successfully. The original cycle blocks two imports but leaves the stock report available. The repaired order lets a ticket exist before its first assignment.

The left column is the count table from step 2. Now trace the right column. The repair changes one entry: tickets waits only for accounts.

| Job | Count at the start | After wave 1 finishes | After wave 2 finishes |
| --- | --- | --- | --- |
| accounts | 0, so it runs in wave 1 | Finished | Finished |
| stock | 0, so it runs in wave 1 | Finished | Finished |
| report | 1 | 0, so it runs in wave 2 | Finished |
| tickets | 1 | 0, so it runs in wave 2 | Finished |
| assignments | 1 | 1 | 0, so it runs in wave 3 |

Every count reaches zero, so every job runs. One topological order is accounts, stock, report, tickets, assignments.

Read the entry `"report": ["stock"]` from right to left when drawing its arrow. Stock must finish before report can begin. Python’s `get_ready()` hands out jobs whose prerequisites are satisfied. Taking a job off that list says work may start. Calling `done()` tells the scheduler it can now release dependent jobs. The simulation combines those steps because each ready job always succeeds.

```mermaid
sequenceDiagram
    participant P as plan function
    participant S as TopologicalSorter
    P->>S: prepare
    S-->>P: CycleError naming tickets and assignments
    P->>S: get_ready
    S-->>P: accounts and stock
    P->>S: done for accounts and stock
    P->>S: get_ready
    S-->>P: report
    P->>S: done for report
    P->>S: is_active
    S-->>P: False
```

The diagram shows the first run of `plan`, with the cycle in place. `plan` calls `prepare`, and the sorter answers with a `CycleError` that names tickets and assignments. `plan` keeps going. It asks for ready jobs and receives accounts and stock, marks them done, asks again and receives report, and marks it done. When it asks whether anything is still active, the answer is False, because the two remaining jobs can never become ready.

The program prints three lines. The first lists the waves that ran despite the cycle. The second names the jobs on the cycle. The third lists the waves after the repair.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there. On Windows, run `py -3 demo.py`.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-04`. On Windows, run `py -3 tools/example.py ENG-04`.

<!-- run-example -->
```python
from graphlib import CycleError, TopologicalSorter

def plan(deps):
    sorter = TopologicalSorter(deps)
    cycle = []
    try:
        sorter.prepare()
    except CycleError as error:
        cycle = error.args[1]
    waves = []
    while sorter.is_active():
        ready = sorted(sorter.get_ready())
        waves.append(ready)
        sorter.done(*ready)
    return waves, cycle

jobs = {"accounts": [], "tickets": ["accounts", "assignments"],
        "assignments": ["tickets"], "stock": [], "report": ["stock"]}
waves, cycle = plan(jobs)
assert waves == [["accounts", "stock"], ["report"]]
assert cycle[0] == cycle[-1] and set(cycle) == {"tickets", "assignments"}
print("Ready waves", waves)
print("Circular dependency involving", sorted(set(cycle)))

jobs["tickets"] = ["accounts"]
fixed, cycle = plan(jobs)
assert fixed == [["accounts", "stock"], ["report", "tickets"], ["assignments"]]
assert not cycle
print("Repaired", fixed)
```

```text
Ready waves [['accounts', 'stock'], ['report']]
Circular dependency involving ['assignments', 'tickets']
Repaired [['accounts', 'stock'], ['report', 'tickets'], ['assignments']]
```

</details>

`prepare` identifies the cycle. Catch that specific error so `get_ready` can still return independent jobs. A valid order with each prerequisite first is a **topological order**. Only mark a real import done after its success is confirmed.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Writing the dictionary the wrong way round, with each job listing the jobs that wait for it | The scheduler runs report before stock, and the report is built from yesterday’s data | Say each entry aloud as “this job waits for these”, and test with one pair you are sure of |
| Marking a job done when it starts | Dependent jobs are released while their input is still being written | Call `done()` only after the job’s success has been checked |
| Treating a failed prerequisite as finished | The next job runs on missing or partial data and reports success | Give failure its own state and hold everything behind it |
| Reporting every stuck job as part of the loop | The operator hunts for a fault in billing rules that are fine | Name the jobs on the cycle and, separately, the jobs blocked behind it |
| Booking with closed intervals, where 09:00 to 09:04 includes 09:04 | A job starting at 09:04 is reported as a clash, or two jobs are allowed to share minute 09:04 | Use half-open intervals and the test “each starts before the other ends” |

## Field case

### Two imports share a scanner during a maintenance window

An installation starts at 09:00. One scanner reads the parts list in four minutes and the badge list in three. A six-minute parts check can run on a separate computer once the parts scan finishes. The handover requires the check and both scans to finish by 09:11.

Draw the scanner bookings as **half-open intervals**. A booking includes its start and releases the device at its end. A four-minute booking from 09:00 ends at 09:04, so another job can start at 09:04 without overlap.

| First scan | Scanner bookings | Parts check | Handover |
| --- | --- | --- | --- |
| Badges | 09:00–09:03, 09:03–09:07 | 09:07–09:13 | Late |
| Parts | 09:00–09:04, 09:04–09:07 | 09:04–09:10 | On time |

Both orders satisfy the dependency graph. Choose parts first because it releases six minutes of work that can overlap the second scan. An implementation that waits for the entire first wave before starting checks would throw away that overlap. Record completion after each verified scan and ask which jobs are ready again.

**Delay.** The parts scan actually finishes at 09:06. Would adding a second scanner at 09:04 rescue the deadline?

<details>
<summary>Find the earliest possible handover</summary>

The second scanner can finish badges by 09:07. The check still needs the completed parts scan and runs until 09:12. Raise the one-minute miss as soon as the delay is known. Marking parts done early risks checking incomplete data.

</details>

## Practice

### 1. Basic · Run the healthy branch

The tickets job is blocked. Should stock and report both run immediately? Name the first step available to the stock team.

<details>
<summary>Check your answer</summary>

Stock can run immediately. Report still needs stock to finish. Independence from a broken branch does not remove the dependencies within the healthy branch.

</details>

### 2. Intermediate · Add a job downstream of a cycle

Allow 8 minutes.

1. Insert `jobs["billing"] = ["tickets"]` immediately before `waves, cycle = plan(jobs)`. Draw the extra arrow on paper.
2. List jobs that cannot run and circle only the ones on the loop. Print `cycle` before the repair to check the route.
3. Predict the new final wave after repair. Update the `fixed` assertion and run the script. Keep the two independent jobs in the first wave.

<details>
<summary>Check your work</summary>

Billing waits behind the cycle without belonging to it. After repair it runs beside assignments in the third wave. If billing appears sooner, inspect the direction of its edge. Print `cycle` before repair to trace the loop in order. The final wave should be `["assignments", "billing"]`. If both jobs require the same exclusive resource for overlapping time intervals, run one after the other even though both are ready.

</details>

### 3. Advanced · Schedule a night run with shared resources and a failure

Allow 60 minutes. Use only the Python standard library. This exercise also uses the heap from [ENG-03](../ENG-03/README.md).

A museum loads the day’s ticket sales every night. Seven jobs take part. Some need a resource that only one job can hold at a time. The run must finish within 21 minutes of starting.

| Job | Minutes | Waits for | Exclusive resource |
| --- | --- | --- | --- |
| export | 5 | Nothing | db |
| audit | 2 | Nothing | db |
| clean | 4 | export | None |
| geocode | 6 | clean | api |
| dedupe | 3 | clean | None |
| load | 4 | geocode and dedupe | db |
| email | 1 | load and audit | None |

Write a simulator that counts time in whole minutes from 0.

1. **Refuse a cycle.** Before any job starts, check the prerequisites. If there is a cycle, stop and print the jobs on it.
2. **Start what can start.** A job may start when all its prerequisites have finished and its resource is free. Record each run as a half-open booking with a start and an end.
3. **Compare two rules** for choosing among ready jobs: alphabetical order, and longest chain first. A job’s chain is its own minutes plus the longest chain of the jobs that wait for it. Print both timetables and the minute the last job ends.
4. **Inject a failure.** Run again with `geocode` failing at the end of its six minutes. Print the final state of every job. A job behind a failed job never starts and is marked `upstream_failed`. Unrelated jobs finish.
5. **Check the bookings.** Assert that no two bookings of the same resource overlap, using the half-open test.
6. **Test the refusal.** Make `export` wait for `email` and confirm that the program stops before starting anything.

Hand in the program, its output and two sentences: which rule meets the 21-minute limit and why, and what the morning staff should be told after the failure.

These pieces of Python help.

| Code | What it means |
| --- | --- |
| `heappush(running, (end, name))` | Add a tuple to a list that is kept as a heap. Load both functions with `from heapq import heappop, heappush` |
| `heappop(running)` | Remove and return the smallest tuple, which is the job that ends first. `running[0]` looks at it without removing it |
| `sorted(ready, key=lambda n: (-tail[n], n))` | Sort with a key function written on one line, without a name. Here the longest chain comes first, then the name |
| `busy.add(x)` and `busy.discard(x)` | Put a value into a set, or take it out if it is there |
| `max(values, default=0)` | The largest value, or 0 when there are none |

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and 3.14. The functions `tail` and `skip` call themselves to follow a chain of jobs to its end.

```python
from graphlib import CycleError, TopologicalSorter
from heapq import heappop, heappush

# job: (minutes, prerequisites, exclusive resource or None)
JOBS = {
    "export":  (5, [], "db"),
    "audit":   (2, [], "db"),
    "clean":   (4, ["export"], None),
    "geocode": (6, ["clean"], "api"),
    "dedupe":  (3, ["clean"], None),
    "load":    (4, ["geocode", "dedupe"], "db"),
    "email":   (1, ["load", "audit"], None),
}


def check(jobs):
    """Stop before any job starts if the prerequisites contain a cycle."""
    try:
        TopologicalSorter({name: needs for name, (_, needs, _) in jobs.items()}).prepare()
    except CycleError as error:
        raise SystemExit(f"cycle: {' -> '.join(error.args[1])}")


def tails(jobs):
    """Minutes from the start of each job to the end of the longest chain behind it."""
    after = {name: [] for name in jobs}
    for name, (_, needs, _) in jobs.items():
        for need in needs:
            after[need].append(name)
    memo = {}

    def tail(name):
        if name not in memo:
            memo[name] = jobs[name][0] + max((tail(n) for n in after[name]), default=0)
        return memo[name]

    return {name: tail(name) for name in jobs}, after


def simulate(jobs, longest_first, fails=()):
    check(jobs)
    tail, after = tails(jobs)
    waiting = {name: len(needs) for name, (_, needs, _) in jobs.items()}
    state = dict.fromkeys(jobs, "waiting")
    ready = sorted(name for name, count in waiting.items() if count == 0)
    busy, running, booked, clock = set(), [], [], 0

    def skip(name):                      # a failed prerequisite blocks everything behind it
        for nxt in after[name]:
            if state[nxt] == "waiting":
                state[nxt] = "upstream_failed"
                skip(nxt)

    while ready or running:
        order = sorted(ready, key=lambda n: (-tail[n], n)) if longest_first else sorted(ready)
        for name in order:
            minutes, _, resource = jobs[name]
            if resource in busy:
                continue                 # ready, but the resource is taken
            if resource:
                busy.add(resource)
            ready.remove(name)
            state[name] = "running"
            heappush(running, (clock + minutes, name))
            booked.append((name, clock, clock + minutes))   # half-open: [start, end)
        clock = running[0][0]            # jump to the next minute at which a job ends
        while running and running[0][0] == clock:   # settle every job that ends then
            _, name = heappop(running)
            busy.discard(jobs[name][2])
            if name in fails:
                state[name] = "failed"
                skip(name)
                continue
            state[name] = "finished"
            for nxt in after[name]:
                waiting[nxt] -= 1
                if waiting[nxt] == 0 and state[nxt] == "waiting":
                    ready.append(nxt)
    return booked, state, clock


def show(title, result):
    booked, state, clock = result
    print(title)
    print("  " + ", ".join(f"{name} {start}-{end}" for name, start, end in booked))
    print("  last job ends at minute", clock)
    return state


show("alphabetical", simulate(JOBS, longest_first=False))
show("longest chain first", simulate(JOBS, longest_first=True))
state = show("geocode fails", simulate(JOBS, longest_first=True, fails={"geocode"}))
print(" ", state)

# No two bookings of the same resource may overlap.
booked, _, _ = simulate(JOBS, longest_first=True)
for a, a_start, a_end in booked:
    for b, b_start, b_end in booked:
        if a < b and JOBS[a][2] and JOBS[a][2] == JOBS[b][2]:
            assert not (a_start < b_end and b_start < a_end), (a, b)

broken = dict(JOBS, export=(5, ["email"], "db"))
try:
    simulate(broken, longest_first=True)
except SystemExit as stop:
    print(stop)
```

```text
alphabetical
  audit 0-2, export 2-7, clean 7-11, dedupe 11-14, geocode 11-17, load 17-21, email 21-22
  last job ends at minute 22
longest chain first
  export 0-5, clean 5-9, audit 5-7, geocode 9-15, dedupe 9-12, load 15-19, email 19-20
  last job ends at minute 20
geocode fails
  export 0-5, clean 5-9, audit 5-7, geocode 9-15, dedupe 9-12
  last job ends at minute 15
  {'export': 'finished', 'audit': 'finished', 'clean': 'finished', 'geocode': 'failed', 'dedupe': 'finished', 'load': 'upstream_failed', 'email': 'upstream_failed'}
cycle: export -> clean -> geocode -> load -> email -> export
```

A correct result has these features.

- **Alphabetical order misses the limit.** Audit takes the database first, so export starts at minute 2 and everything behind it slides. The run ends at minute 22.
- **Longest chain first meets it.** The chains are export 20, clean 15, geocode 11, dedupe 8, load 5, audit 3 and email 1. Export’s chain is 5 + 4 + 6 + 4 + 1 = 20 minutes, the longest, so it gets the database at minute 0. Audit runs from 5 to 7 while clean is working, and the run ends at minute 20. No order can beat 20, because that chain alone takes 20 minutes.
- **Bookings touch without overlapping.** Export holds `db` for 0 to 5 and audit takes it for 5 to 7. Geocode ends at 15 and load starts at 15. The assertions pass because each pair fails the test “each starts before the other ends”.
- **The failure stops two jobs and no more.** Geocode is `failed`. Load and email are `upstream_failed` and never start. Dedupe and audit finish, because nothing they wait for failed.
- **The cycle is refused before minute 0.** The message lists a path that starts and ends with the same job. Your path may begin at a different job.

For the hand-in, the morning staff need three facts: today’s sales are exported, cleaned and deduplicated; they are not loaded, and no email went out; and the geocode job needs attention before load is retried. A reviewer would also ask how you decided that geocode had failed, and whether rerunning it is safe. [INT-03](../INT-03/README.md) covers safe retries.

</details>

## Quiz

1. What does `"report": ["stock"]` mean in this model?
   - A. Report and stock must start together
   - B. Report waits for stock
   - C. Stock waits for report

2. A job depends on a cycle, but no member of the cycle depends on that job. How should it appear?
   - A. As another member of the loop
   - B. As finished because it is outside the loop
   - C. As blocked by the loop

3. One scanner takes four minutes on parts and three on badges. A separate six-minute check follows parts. What is the earliest finish if either scan can start first?
   - A. Seven minutes
   - B. Ten minutes
   - C. Thirteen minutes

<details>
<summary>Answers and explanations</summary>

1. **B** — The dictionary lists prerequisites on the right of each job name.
2. **C** — A downstream job can be unable to start even though no path leads back to it.
3. **B** — Scan parts first and run the check alongside the badge scan. The parts and check dependency alone requires ten minutes.

</details>

## Interview

In four minutes explain what changes if stock fails. Award one point each for holding report, allowing independent accounts to finish and distinguishing a failed dependency from a circular one.

## Handoff

“The stock report can proceed. The integration owner should verify that tickets can be created without initial assignments before removing that prerequisite.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson scheduled five jobs in memory, and every job succeeded at once. Real schedulers use the same graph and spend most of their effort on what the lesson left out.

| | In this lesson | On a real project |
| --- | --- | --- |
| Where the graph is written | A Python dictionary | A pipeline file that a tool reads and checks |
| How long a job takes | No time at all | Minutes to hours, with timeouts |
| Failure | Never happens | Expected. Jobs are retried, and jobs behind a failure are held |
| State | Variables in one program | Stored in a database so a restart can resume |
| Shared resources | One scanner | Connection limits, rate limits and people’s working hours |

**The same ideas under other names.** Each row below was checked against the tool’s documentation on 25 December 2026.

| Tool | What it calls a job and a prerequisite | A detail worth knowing |
| --- | --- | --- |
| [Apache Airflow](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html), a pipeline scheduler, version 3.4.1 | A task and its upstream tasks. A pipeline is called a Dag, from “directed acyclic graph” | When an upstream task fails, the task is given the state `upstream_failed` |
| [GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), which runs build and test jobs | A job and the jobs listed under `needs`. Jobs run in parallel unless `needs` says otherwise | When a job fails, the jobs that need it are skipped, unless a condition tells them to continue |
| [Terraform](https://developer.hashicorp.com/terraform/internals/graph), which creates cloud infrastructure | A resource and its dependencies, held in a dependency graph | It walks the graph in parallel and visits a node as soon as all its dependencies have been visited |
| [GNU make](https://www.gnu.org/software/make/manual/html_node/Rule-Introduction.html), a build tool | A target and its prerequisites | A rule names the target first and its prerequisites after a colon |

Airflow’s [task documentation](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html) lists more than ten states for one run of a task, including `scheduled`, `queued`, `running`, `success`, `failed`, `skipped`, `upstream_failed` and `up_for_retry`. The six states in this lesson are the same idea with fewer words.

**Intervals in a database.** PostgreSQL has range types for exactly the bookings in this lesson. Its [documentation](https://www.postgresql.org/docs/current/rangetypes.html) writes an inclusive bound with a square bracket and an exclusive bound with a round one, and the constructor assumes the half-open form `[)` unless told otherwise. The operator `&&` tests whether two ranges overlap, and an exclusion constraint built on it makes the database refuse a double booking.

**Team habits that prevent surprises.**

- Check for cycles when a pipeline is changed, before anything runs. A cycle found at 02:00 is an outage.
- Mark a job finished only on evidence: a row count, a checksum or a file that exists.
- Make every job safe to run twice, because a retry after a timeout will run it twice. [INT-03](../INT-03/README.md) shows how.
- Store times with their offsets and store intervals half-open. [ENG-06](../ENG-06/README.md) follows a bug caused by a calendar-day boundary.
- Write the restart order down while everything is working.

**Where this lesson’s version breaks.**

- **Resources with room for several jobs.** A database may allow three connections at once. [ENG-07](../ENG-07/README.md) teaches bounded concurrency.
- **Many resources and many jobs.** Trying every order is impractical beyond a handful of jobs. Teams use a simple priority rule, such as longest chain first, and measure the result.
- **Graphs that change while running.** Some pipelines discover their jobs as they go. The cycle check must then run each time a job is added.
- **Failure that is not final.** A job may be retried three times before it counts as failed. The states then need an extra entry between Running and Failed.

### A real case

From 28 to 31 October 2021 the game platform Roblox was unavailable for 73 hours. Its engineers published [a detailed account](https://about.roblox.com/newsroom/2022/01/roblox-return-to-service-10-28-10-31-2021) in January 2022. The root cause was two separate performance problems inside Consul, the tool Roblox services use to find one another. One Consul cluster supported many workloads, so when it slowed down, services across the company could not locate the services they depended on.

The part that matters for this lesson is why diagnosis took so long. The account says that critical monitoring systems, which would have shown what was wrong, themselves relied on the affected systems, including Consul. It names this plainly as a circular dependency between the telemetry systems and Consul. When Consul was unhealthy, the data needed to understand Consul was missing, and the team had to work from debug logs and operating-system measurements.

Recovery was an ordering problem too. Consul had to be stable before the caching systems could be rebuilt, and the caches had to be healthy before players were let back in. The team then let players back in a percentage at a time, checking database load and cache performance after each increase.

Roblox lists the removal of that circular dependency among its fixes. In its words, the telemetry systems no longer depend on the systems they are configured to monitor.

Take three things from it. Draw the dependency graph of a system with the repair tools included, because a monitor that waits for the thing it monitors is a cycle. A cycle can be harmless for years and appear only during a failure, when you most need the missing piece. And a restart order is a topological order, which is far easier to write down before an outage than during one.

### Project task

Plan and simulate the nightly run of a small system you invent. Allow 60 to 90 minutes. You need Python and a text editor. The work prepares you for [CAP-03](../CAP-03/README.md), where you replay a backlog and hand over an outage timeline with recovery checks.

1. **Build the basic version.** Choose a fictional setting, such as a clinic, a bakery chain or a bike-hire scheme. Write eight to ten nightly jobs as a dictionary of prerequisites. Print the waves. Then plant a cycle and print two lists: the jobs on the cycle and the jobs blocked behind it.
   *Acceptance check:* every job appears in exactly one wave when there is no cycle. With the cycle planted, the first list starts and ends with the same job, and no job appears in both lists. A job that does not depend on the cycle still runs.
2. **Extend it with time.** Give each job a length in minutes and give at least three jobs the same exclusive resource. Print a timetable of half-open bookings. Compare alphabetical order with longest chain first, and set yourself a deadline that only one of them meets.
   *Acceptance check:* an assertion proves that no two bookings of one resource overlap. The length of the longest chain is printed, and neither timetable ends before it.
3. **Harden it.** Let any job fail. Print the final state of every job, with `upstream_failed` for jobs behind the failure. Save the states to a JSON file. Add a resume mode that reads the file and runs only the failed job and the jobs behind it. Commit the program with a `SETUP.md`.
   *Acceptance check:* after a failure and a resume, every job is finished and no finished job ran twice. Deleting the state file makes the program start from the beginning. A fresh clone runs both modes with the commands in `SETUP.md`.

### Keep learning

- [graphlib](https://docs.python.org/3/library/graphlib.html) in the Python documentation. The whole page is short. Read the example that runs ready jobs in parallel with `get_ready` and `done`. Suits a Basic or Intermediate reader.
- [Why numbering should start at zero](https://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD831.html) by Edsger Dijkstra, note EWD831. A short note arguing for ranges that include the lower bound and exclude the upper. It is the reasoning behind half-open intervals. Suits a Basic reader.
- [Topological Sorting](https://runestone.academy/ns/books/published/pythonds3/index.html), section 7.17 of Problem Solving with Algorithms and Data Structures using Python. A free online textbook’s treatment of the ordering problem in this lesson. Suits a Basic or Intermediate reader.
- [Dags](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html) and [Tasks](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html) in the Apache Airflow documentation. Read how dependencies are declared and how task states move. Suits an Intermediate reader who will meet a real scheduler.
- [topological_generations](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.topological_generations.html) in NetworkX, a Python graph library. It returns the waves from this lesson under the name generations. Install it and compare with your own code. Suits an Intermediate reader.
- [Algorithms](https://jeffe.cs.illinois.edu/teaching/algorithms/) by Jeff Erickson, free online. The chapter on depth-first search, 32 pages, covers topological ordering in depth. Suits an Advanced reader.

## Sources

- [Python graphlib](https://github.com/python/cpython/blob/3.12/Doc/library/graphlib.rst#L100-L155) documents how ready jobs can still be read after cycle detection.
- [CPython scheduler source](https://github.com/python/cpython/blob/3.12/Lib/graphlib.py) shows when completed nodes release successors.
- [graphlib documentation](https://docs.python.org/3/library/graphlib.html) describes the cycle list held in the error’s second argument.
- [Airflow Dags](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html) and [Airflow Tasks](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html) give the origin of the name Dag and the task states.
- [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) documents `jobs.<job_id>.needs` and skipping after a failure.
- [Terraform dependency graph](https://developer.hashicorp.com/terraform/internals/graph) describes the parallel walk.
- [PostgreSQL range types](https://www.postgresql.org/docs/current/rangetypes.html) documents bound notation, the `&&` operator and exclusion constraints.
- [Roblox Return to Service 10/28-10/31 2021](https://about.roblox.com/newsroom/2022/01/roblox-return-to-service-10-28-10-31-2021) is the account used in the real case.

---

[← Collections, algorithms and complexity](../ENG-03/README.md) · [Software engineering](../../topics/ENG.md) · [Unit, integration and contract tests →](../ENG-05/README.md)
