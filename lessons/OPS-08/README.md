# OPS-08 · Kubernetes rollout and scaling

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 8 of 10

**50 minutes** · Advanced · Field exercise · Python 3.10+ for the example · Builds on [OPS-04](../OPS-04/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Diagnose repeated restarts during startup and calculate how much healthy capacity a queue needs.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no cluster and no cloud account. Every program here runs on your own machine with Python. The Kubernetes settings and commands are for reading. They were checked against the official documentation and were not run on a cluster. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Explain why a release goes to a few copies first, and why a rollback leaves saved data alone. [OPS-04](../OPS-04/README.md#key-idea) teaches both.
- Tell a sign that a user is affected from a sign that one machine is busy. [OPS-06](../OPS-06/README.md#key-idea) teaches this.
- Say what a container and an image are. [OPS-02](../OPS-02/README.md#key-idea) teaches both.
- Read a short Python function with a loop, a tuple and an `assert`. [ENG-02](../ENG-02/README.md) covers all three.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Kubernetes.** A system that runs containers across a group of machines and keeps the number of copies you asked for. New in this lesson.
- **Pod.** The smallest thing Kubernetes runs. It holds one container, or a few that must live together. New in this lesson.
- **Probe (health check).** A question that Kubernetes puts to a container again and again. What happens after a failure depends on which kind of probe it is. New in this lesson.
- **Rolling update.** Replacing old copies of a program with new ones a few at a time, so that some copies are always serving. New in this lesson.
- **Autoscaler.** A program that changes the number of copies when a measurement, such as processor use, moves away from a target. New in this lesson.
- **Container.** A process started from an image, with its own private view of files and network ports. Taught in [OPS-02](../OPS-02/README.md).
- **Connection pool.** A fixed number of open lines to a service that requests take turns to use. Taught in [SYS-01](../SYS-01/README.md).
- **Backlog.** The work that has arrived and is not yet finished. Taught in [INT-04](../INT-04/README.md).

**Ready check**

<details>
<summary>1. A new version misbehaves, so you return the program to the previous version. What happens to the rows the new version already wrote?</summary>

They stay. A rollback changes which program runs. It does not touch saved data, so the older program must be able to read what the newer one wrote. If that surprised you, reread the [key idea in OPS-04](../OPS-04/README.md#key-idea).

</details>

<details>
<summary>2. A status page shows every machine running, and customers wait ten minutes for a job that normally takes one. Which fact should call someone?</summary>

The ten-minute wait. It describes what a user experiences. A running machine may be doing no useful work at all, and this lesson is about exactly that gap. If you chose the machines, reread the [key idea in OPS-06](../OPS-06/README.md#key-idea).

</details>

**Pick your path.** New to Kubernetes: read in order. Know what pods and probes are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Kubernetes runs containers in units called pods. A probe is a repeated health check. Its purpose determines what happens when the check fails. A replica is another copy of a workload, useful only once it can process work.

A kitchen oven takes twenty minutes to warm up. Resetting it for being cold at minute five means it will never be ready. Let it finish heating, keep orders away until then and separately watch for faults once it is running.

The oven gives you three separate questions. Has it finished heating? Is it broken? Can it take an order right now? A cook who asks only "is it hot?" and pulls the plug whenever the answer is no will never bake anything. The most common Kubernetes mistake in a new project is that cook.

The oven also explains scaling. If orders pile up, buying a second oven helps only after it is hot. Until then you own two ovens and bake in one.

A **Deployment** describes the version and desired number of copies of an application. Its controller works to make the actual pods match. A **Service** gives clients a stable destination and normally sends traffic to ready backends. An autoscaler can change the desired count faster than new pods become useful. Compare desired, running and ready counts separately when diagnosing a capacity shortage.

A customer cares because all three counts can look fine on a slide. "We run six copies" is a statement about the desired count. "Six copies are finishing jobs" is the statement they are paying for.

## Scenario

After a rollout, a search worker takes 75 seconds to warm its index. The containers in the new pods restart before doing useful work. Probe failures mean different things depending on the question being asked.

The customer is Wrenmoor Books, an online bookshop. When a publisher adds a title, a search worker picks up a job and makes the book findable. Zainab owns the release. Kofi runs the shop’s catalog, and he tells you, "The dashboard says the new version is running, but a book I added an hour ago still can’t be found."

The previous version warmed up in 20 seconds. The new one loads a larger index, and nobody told Kubernetes. You may change the rollout settings today. You may not change the program until next week. You succeed when the new workers finish warming, a new title can be found and Zainab can say how many ready workers the queue needs.

### How it works

#### 1. You state what you want, and a controller keeps making it true

With a plain server you give orders: start this, stop that. With Kubernetes you write down the result you want, such as "four copies of version 7". A **controller** is a program that compares that statement with reality, again and again, and acts on the difference. If a machine dies and takes a copy with it, the controller starts another. Nobody has to be awake.

That habit is helpful until the statement is wrong. A controller told to restart anything that is slow to start will do so all night, politely and forever.

| Word | Everyday picture | What it does |
| --- | --- | --- |
| Cluster | The whole bakery | The group of machines that Kubernetes manages |
| Node | One kitchen | One machine in that group |
| Pod | One oven station | Runs one copy of your program |
| Container | The oven | The process itself, started from an image |
| Deployment | The order "keep four stations on recipe 7" | Holds the version and the desired number of copies |
| Service | The front counter | One stable address that passes requests to ready pods |

A pod that fails is usually not repaired. Its container is restarted, or the whole pod is replaced by a fresh one. So anything a worker must not lose has to live outside it, in a queue or a database.

#### 2. Three probes ask three questions

On each node an agent called the **kubelet** runs the probes. Often a probe is a small web request to a path in your program. Any status from 200 to 399 passes. A higher status, or no reply in time, fails.

- **Startup** asks whether initialization has finished. It delays the other probes until it succeeds.
- **Liveness** asks whether a running container needs restarting. A slow downstream search service alone is a poor reason to restart every worker.
- **Readiness** controls whether the pod should receive normal service traffic. A failed check can remove traffic while the process keeps running.

| Probe | Question | After enough failures | Good check |
| --- | --- | --- | --- |
| Startup | Has it finished warming up? | Restart the container | "The index is loaded" |
| Liveness | Is it stuck beyond repair? | Restart the container | "The program can still answer at all" |
| Readiness | Can it take work now? | Send it no traffic, leave it running | "The index is loaded and the database answers" |

Two of the three end in a restart. A restart throws away the warm index and starts the 75 seconds again. Use it only when starting again is the cure.

Readiness has a limit that matters for Wrenmoor. It stops traffic that arrives through a Service. A worker that fetches its own jobs from a queue can keep fetching them while it is not ready. So the program itself must wait until its index is loaded before it takes the first job. Readiness still matters for such a worker, because step 4 uses it to pace the update.

```mermaid
flowchart TD
    A[Container starts] --> B{Startup complete?}
    B -->|Failures reach threshold| C[Restart container]
    C --> A
    B -->|Yes| D[Check liveness and readiness]
    D -->|Liveness keeps failing| C
    D -->|Ready| E[Route traffic to this pod]
    D -->|Not ready| F[Send no traffic and keep checking]
    F --> D
```

The diagram starts with a container starting. If startup checks fail until the limit is reached, the container restarts and the path begins again. Once startup completes, liveness and readiness are checked from then on. Repeated liveness failures lead back to a restart. A ready pod receives traffic. A pod that is not ready receives none, stays alive and is checked again.

#### 3. The startup allowance is a multiplication

A startup probe has two settings that matter here. `periodSeconds` is the time between checks. `failureThreshold` is how many failures in a row trigger the action, which for this probe is a restart. Multiply them to get the startup allowance, the time a container has to finish warming up.

`10 seconds between checks × 12 failures in a row = 120 seconds`

Treat the result as approximate. On a real cluster the first check can come sooner than ten seconds after the start, so leave a margin.

Settings live in a text file. This piece describes the three probes for the search worker. It is YAML, a format where indentation shows what belongs to what. In a complete file, these lines sit inside the description of one container. The three paths are ones that this program would have to provide.

```yaml
startupProbe:            # has it finished warming up?
  httpGet:
    path: /startup
    port: 8080
  periodSeconds: 10
  failureThreshold: 12   # allows 120 seconds
livenessProbe:           # is it stuck?
  httpGet:
    path: /live
    port: 8080
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 6    # stuck for about a minute
readinessProbe:          # can it take work now?
  httpGet:
    path: /ready
    port: 8080
  periodSeconds: 5
  failureThreshold: 2
```

Read the liveness lines as "restart after six failures in a row, ten seconds apart". Read the readiness lines as "stop sending traffic after two failures, five seconds apart". Readiness reacts fast because its action is cheap and reversible. Liveness reacts slowly because its action destroys work.

#### 4. A rolling update swaps copies within two limits

When you change the version, the Deployment replaces pods a few at a time. Two numbers bound the swap.

- **maxSurge** is how many extra pods may exist above the desired count.
- **maxUnavailable** is how many of the desired pods may be missing or not ready.

With four copies, a surge of 1 and unavailable set to 0, the update starts one new pod and waits. Only when that pod reports ready does an old one leave.

```mermaid
sequenceDiagram
    participant D as Deployment
    participant N as New pod
    participant S as Service
    participant O as Old pod
    D->>N: Start one extra copy
    N-->>D: Not ready while warming
    S->>O: Traffic still goes to old copies
    N-->>D: Ready
    S->>N: Traffic now includes the new copy
    D->>O: Finish your work and stop
    D->>D: Repeat for the next copy
```

The diagram shows the Deployment starting one extra copy. The new pod reports that it is not ready while it warms, and the Service keeps sending traffic to the old copies. When the new pod reports ready, the Service includes it. Then the Deployment tells one old pod to finish and stop, and the cycle repeats.

This is why the readiness probe matters so much. It is the signal that lets the update move on. A new pod that reports ready while it is still cold would let the update remove the working copies too early.

#### 5. Count three numbers, then size the queue

Here is what a team might see ten minutes into a bad rollout.

| Count | Value | What it tells you |
| --- | --- | --- |
| Desired | 4 | What someone asked for |
| Running | 5 | Processes exist. Some may be warming or restarting |
| Ready | 4 | Copies that can do work, all of them old here |

To size a queue, divide the waiting jobs by the number each ready worker should have waiting, and round up. For 170 waiting jobs and a target of 40 per worker, 170 ÷ 40 is 4.25. You cannot run a quarter of a worker, so you need five. Rounding up is written `ceil`, short for ceiling.

An **autoscaler** does the same kind of sum on a timer. The Horizontal Pod Autoscaler, or HPA, is the one built into Kubernetes. "Horizontal" means it adds copies instead of making each copy bigger. It multiplies the current count by the measured value over the target value, then rounds up. It sees only the measurement you give it. A worker that waits on a slow database uses little processor time, so an HPA that watches the processor sees calm while the queue grows.

## Worked example

1. Inspect these fictional observations. At 10, 20 and 30 seconds the application reports "loading index" and the pod records a failed health check. At 30 seconds the container restarts. The same pattern repeats. Those timings support a short startup allowance as the cause. An out-of-memory termination would call for a different investigation. This exercise needs no cluster.
2. Model a check every ten seconds, beginning ten seconds after launch. Compare a short liveness-only configuration to a longer startup allowance. The simulator assumes instant probes on a fixed clock. Here `ready` means warmup was observed. A real pod may still need a separate readiness check.

Start with the evidence. Before you read the third column, decide which cause each clue supports.

| Clue | Value | Points toward |
| --- | --- | --- |
| Last log line before each restart | `loading index` | The program was still starting |
| Time from start to restart | 30 seconds, every time | A timer. Crashes rarely keep such a regular beat |
| Memory used at the restart | 41% of its limit | Away from an out-of-memory kill |
| Same image on Zainab’s laptop | Ready after 75 seconds | The program works when left alone |

Three checks, ten seconds apart, make 30 seconds. The timer and the restart match. Predict what happens if you raise the limit to twelve failures. At which check does the worker first pass?

| Check at second | Index loaded? | With 3 failures allowed | With 12 failures allowed |
| --- | --- | --- | --- |
| 10 | No | Failure 1 | Failure 1 |
| 20 | No | Failure 2 | Failure 2 |
| 30 | No | Failure 3, restart | Failure 3 |
| 40 to 60 | No | Warming again from zero | Failures 4 to 6 |
| 70 | No, five seconds short | Warming again from zero | Failure 7 |
| 80 | Yes, since second 75 | Never gets here | Pass |

For a 75-second warmup, three failed checks trigger a restart at second 30. With a startup allowance of twelve failed checks, the worker can finish loading. The check at second 70 still fails, but the one at second 80 sees the completed index. The worker can now proceed to its separate readiness check.

Notice two things. The worker became useful at second 75 and Kubernetes noticed at second 80, so the check interval adds delay. And the allowance is 120 seconds for a 75-second warmup. That gap of 45 seconds is deliberate, because a cold disk or a busy node makes some starts slower.

The Python version tries checks 1, 2, 3 and so on. These are the pieces to know.

| Code | What it means |
| --- | --- |
| `for attempt in range(1, max_failures + 1):` | Repeat the indented lines for each number from 1 to `max_failures`. `range` stops just before its second value |
| `if attempt * 10 >= seconds:` | True when this check happens at or after the end of the warmup |
| `return "ready", attempt * 10` | Hand back two values together, a word and a time. The pair is a tuple, and it prints in parentheses |
| `assert warmup(30, 3) == ("ready", 30)` | Stop with an error unless the two sides are equal |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-08`.

<!-- run-example -->
```python
def warmup(seconds, max_failures):
    for attempt in range(1, max_failures + 1):
        if attempt * 10 >= seconds:
            return "ready", attempt * 10
    return "restart", max_failures * 10

assert warmup(30, 3) == ("ready", 30)
assert warmup(31, 3) == ("restart", 30)
print(warmup(75, 3), warmup(75, 12))
```

```text
('restart', 30) ('ready', 80)
```

</details>

The two `assert` lines mark the edge. A 30-second warmup just passes three checks. One second more and the worker never starts. A release that adds one second to a warmup can therefore take a service from fine to dead.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Using liveness to cover a slow start | A healthy worker restarts before it finishes loading, forever | Add a startup probe whose allowance is longer than your slowest measured start |
| Checking the database in the liveness probe | One slow database restarts every worker at once, and they all come back cold | Check the database in readiness. Let liveness ask only whether the program can answer |
| Setting neither a startup nor a readiness probe | A cold worker counts as ready the moment its process starts, so the update removes old copies too early | Report ready only when the worker can finish a real job |
| Adding copies while the new ones are restarting | The desired count rises and the ready count does not | Restore readiness first, then scale on ready workers |
| Counting running pods in a status report | The customer hears "five running" while no new job finishes | Report ready copies and one completed job |

## Field case

### More search pods can overload the database

A product search service runs six ready pods. Each requests one CPU core. Average use is 0.8 cores per pod, or 80% of the request. The Horizontal Pod Autoscaler targets 60%. With all metrics present and no limiting policies, estimate the recommendation using the ratio of measured to desired utilization.

```text
ceil(6 × 80 / 60) = 8 pods
```

The autoscaler rounds up. It has no direct evidence here about database connections. Each pod can open 15. The database reserves 120 connections for search. Eight pods can use all 120, leaving no room for overlap.

During an update, the deployment may run two extra pods while replacements become ready. Ten active pools could demand 150 connections. A slow database can then make the new pods fail readiness checks and prolong the rollout. Terminating pods can also retain connections temporarily.

**Plan a rehearsal.** Reserve 20 of the 120 connections for recovery operations. If ten pools can be active at once, propose a maximum per pool. What would you measure before choosing that setting?

<details>
<summary>Balance the two queues</summary>

At most `(120 − 20) / 10 = 10` per pool under this assumption. A smaller pool can move waiting into the application. Measure pool wait, active database connections, tail latency and drain time during a rollout. If more than ten pools overlap, revise the limit or reduce overlap before proceeding.

</details>

## Practice

### 1. Basic · Choose the check that keeps traffic away

A pod finishes startup but temporarily cannot serve requests. Its process is still healthy. Which check can keep traffic away while it recovers?

<details>
<summary>Check your reasoning</summary>

Readiness. A failed readiness check can remove the pod from normal service traffic while leaving the program running.

</details>

### 2. Intermediate · Draft a rollout plan for a slower build

Draft a rollout plan for a build that now needs 130 seconds to initialize.

1. In a scratch copy, add `print(warmup(130, 12))`. Predict the last allowed check time and run it. Try a second threshold that leaves extra time beyond the first successful check.
2. There are 300 pending jobs and a target of 50 per ready worker. Calculate the required count, assuming one worker per replica. Four replicas exist. List what you need to measure before adding more.
3. Decide whether to pause, restore an earlier revision or scale now. Include a check that would justify resuming rollout.

<details>
<summary>Check your work</summary>

At 120 seconds the revised check still restarts the container. Pause further expansion, check compatibility with any data migration and restore the previous good revision if safe. Confirm the previous workers process a new search. Choose a startup allowance longer than measured slow starts, then try it on one replica. The simple backlog target suggests six workers. Two more replicas that restart repeatedly cannot clear the queue. First restore readiness, then monitor backlog age and throughput.

For instance, `warmup(130, 15)` reports `('ready', 130)` with a 150-second allowance in this simplified model. Check queue age, successful jobs and actual ready count before adding more copies.

</details>

### 3. Advanced · Rehearse five rollouts and choose one

Allow 45 to 60 minutes. Use only the Python standard library.

A rollout setting is a trade between speed, capacity and load on whatever the pods share. This exercise combines the startup allowance with the connection limit from the field case and the growing backlog from [INT-04](../INT-04/README.md).

Wrenmoor has grown. It now wants six workers. Each ready worker finishes 10 jobs a minute, and 54 new jobs arrive a minute. Every pod that exists holds 12 database connections, whether it is warming, ready or shutting down. The database allows 100. A new pod warms for 75 seconds. An old pod needs 60 seconds to finish its work after it is told to stop.

Write `rollout.py`. It simulates one update in steps of ten seconds. Do these things in this order at each step.

1. Remove old pods one at a time while the ready pods left would still be at least `6 − unavailable`. Each removed pod goes on a leaving list for 60 seconds.
2. Start new pods while there are fewer than six of them and old plus new is below `6 + surge`.
3. Record the fewest ready pods and the most pods seen, counting old, new and leaving.
4. Stop with `done` when all six new pods are ready. Stop with `STALLED` when 600 seconds have passed with no new pod becoming ready.
5. Let ten seconds pass. Add arrivals to the backlog and subtract what the ready pods finished, never going below zero. Age each pod that is still warming. It is ready at the first check at or after 75 seconds. If it reaches the startup allowance first, it restarts from zero.

Run these five settings and print the time, restarts, fewest ready pods, largest backlog rounded up to a whole job, and most connections. Before you run them, predict which two settings never finish and which of those two hurts customers.

| Setting | surge | unavailable | Startup allowance |
| --- | --- | --- | --- |
| A | 1 | 0 | 30 seconds |
| B | 0 | 1 | 30 seconds |
| C | 2 | 1 | 120 seconds |
| D | 2 | 0 | 120 seconds |
| E | 1 | 0 | 120 seconds |

Hand in the table and two sentences for Zainab: which setting you choose, and what would have to change before a faster one is safe.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses no random numbers, so every run gives the same table. Each new pod is a small dictionary with its age and whether it is ready. These pieces may be new.

| Code | What it means |
| --- | --- |
| `old, new, leaving = DESIRED, [], []` | Give three names their values in one line |
| `restarts = backlog = ... = 0` | Set several names to the same value |
| `while True:` and `break` | Repeat until a `break` line ends the loop |
| `continue` | Skip the rest of this turn and go to the next item |
| `sum(pod["ready"] for pod in new)` | Count the ready pods. Python treats `True` as 1 and `False` as 0 |
| `[left - 10 for left in leaving if left > 10]` | A new list. Take ten seconds off each entry, and drop those with ten seconds or less to go |
| `ceil(worst_backlog)` | Round up to a whole number |
| `f"{secs:>4}"` | Text with the value filled in, pushed to the right in a space four characters wide. `:<7` pushes to the left |

```python
"""Rehearse a rolling update on paper. All numbers are invented."""
from math import ceil

DESIRED = 6             # copies the Deployment asks for
JOBS_PER_MINUTE = 10    # one ready worker's speed
ARRIVALS = 54           # new jobs a minute
POOL, DATABASE_LIMIT = 12, 100
WARMUP, DRAIN, DEADLINE = 75, 60, 600


def rollout(surge, unavailable, allowance):
    old, new, leaving = DESIRED, [], []
    restarts = backlog = worst_backlog = most_pods = now = quiet = 0
    fewest_ready = DESIRED
    while True:
        # 1. Remove old pods only while enough ready pods would remain.
        ready_new = sum(pod["ready"] for pod in new)
        while old and old + ready_new - 1 >= DESIRED - unavailable:
            old -= 1
            leaving.append(DRAIN)
        # 2. Start new pods, up to the surge limit.
        while len(new) < DESIRED and old + len(new) < DESIRED + surge:
            new.append({"age": 0, "ready": False})
        # 3. Record the extremes.
        ready = old + ready_new
        most_pods = max(most_pods, old + len(new) + len(leaving))
        fewest_ready = min(fewest_ready, ready)
        # 4. Decide whether the update is over.
        if ready_new == DESIRED:
            result = "done"
            break
        if quiet >= DEADLINE:
            result = "STALLED"
            break
        # 5. Let ten seconds pass, then check each warming pod once.
        now, quiet = now + 10, quiet + 10
        backlog = max(0, backlog + (ARRIVALS - ready * JOBS_PER_MINUTE) / 6)
        worst_backlog = max(worst_backlog, backlog)
        leaving = [left - 10 for left in leaving if left > 10]
        for pod in new:
            if pod["ready"]:
                continue
            pod["age"] += 10
            if pod["age"] >= WARMUP:
                pod["ready"], quiet = True, 0
            elif pod["age"] >= allowance:
                pod["age"], restarts = 0, restarts + 1
    return result, now, restarts, fewest_ready, ceil(worst_backlog), most_pods * POOL


print(f"{'surge':>5} {'unavail':>7} {'allow':>5}  {'result':<7} {'secs':>4} "
      f"{'restarts':>8} {'ready':>5} {'backlog':>7} {'conns':>5}")
for surge, unavailable, allowance in [(1, 0, 30), (0, 1, 30), (2, 1, 120),
                                      (2, 0, 120), (1, 0, 120)]:
    result, secs, restarts, ready, backlog, conns = rollout(surge, unavailable, allowance)
    flag = " over" if conns > DATABASE_LIMIT else ""
    print(f"{surge:>5} {unavailable:>7} {allowance:>5}  {result:<7} {secs:>4} "
          f"{restarts:>8} {ready:>5} {backlog:>7} {conns:>5}{flag}")
```

```text
surge unavail allow  result  secs restarts ready backlog conns
    1       0    30  STALLED  600       20     6       0    84
    0       1    30  STALLED  600       20     5      40    84
    2       1   120  done     160        0     5      11   132 over
    2       0   120  done     240        0     6       0   120 over
    1       0   120  done     480        0     6       0    96
```

A correct result has these features.

- **A and B fail in the same way and cost different amounts.** Both restart one pod twenty times. A keeps all six old workers, so customers notice nothing. B gave up a working copy before its replacement was ready. Five workers finish 50 jobs a minute while 54 arrive, and the backlog grows by 4 a minute to 40.
- **C is fastest and breaks the database limit.** It peaks at 11 pods: two old, six new and three still finishing. Eleven pools of 12 make 132 connections. The desired count was six the whole time.
- **D keeps capacity and still goes over.** Four old, four new and two leaving make ten pods and 120 connections.
- **E fits.** It takes eight minutes and peaks at eight pods, 96 connections of 100.

A sound note to Zainab reads: "Use one extra pod, none missing and a 120-second startup allowance. The update takes about eight minutes. Two extra pods would halve that, but only after we cut each pool to 10 connections, and even then nothing is left for an engineer to log in with."

A reviewer would ask two more things. The model restarts a failing pod at once, and real Kubernetes waits longer after each restart, so the real count would be lower. And 96 of 100 leaves four connections for everything else that uses the database. The field case kept 20 back. By that standard even E needs a smaller pool.

</details>

## Quiz

1. A rollout can have eight active connection pools including overlap. A database offers 100 connections and reserves 20 of them for recovery. What is the largest equal pool limit that fits?
   - A. 12
   - B. 8
   - C. 10

2. What makes a slow shared dependency a poor liveness signal?
   - A. It proves that initialization has finished
   - B. It always raises local CPU usage
   - C. Every healthy worker might restart against the same unavailable dependency

3. If 301 jobs wait and the target is at most 50 per ready worker, how many ready workers are needed?
   - A. Seven
   - B. Five
   - C. Six

<details>
<summary>Answers and explanations</summary>

1. **C** — The workload has 80 usable connections. Eight pools of ten fit. Measure wait time and check how many terminating pods retain connections.
2. **C** — Restarting all workers can remove available capacity without repairing the dependency.
3. **A** — Six can cover only 300 at that target. Round the required count up.

</details>

## Interview

In 90 seconds, distinguish three probes and propose a scaling signal. Give one point per correct probe consequence and one for explaining why queue age matters when CPU is low.

Then take one constraint: the database cannot accept more connections. Score one extra point if you say that adding copies can make things worse, and name the limit you would check first.

## Handoff

The release owner records image version, restart count, ready capacity and one completed search before lifting the pause.

For Wrenmoor, that is Zainab. Give Kofi the outcome in his words: a title added after the rollout can be found. Give Zainab the startup allowance, the slowest warmup you measured and the date you measured it. State the limit. The allowance fits today’s index, and a larger catalog will take longer to load. Ask her team to compare the warmup with the allowance at every release, and to raise the allowance before the two meet.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**What Kubernetes does by default.** These values come from its documentation, read on 25 December 2026. Check them against the version your customer runs.

| Setting | Default | Why it surprises people |
| --- | --- | --- |
| Probe `timeoutSeconds` | 1 second | A program that pauses briefly under load looks dead |
| Probe `failureThreshold` | 3 | With a check every 10 seconds, a restart comes after about half a minute |
| `maxSurge` and `maxUnavailable` | 25% each | Surge rounds up and unavailable rounds down. Six copies give 2 and 1, the same limits as setting C above |
| `progressDeadlineSeconds` | 600 | When it passes, Kubernetes reports the failure. It does not roll back for you |
| Restart delay | 10, 20, 40 seconds and so on, up to 5 minutes | This is the wait behind the status `CrashLoopBackOff` |

You may read elsewhere that both rolling-update limits default to one pod. The beginner tutorial linked below says so. The API reference and the Kubernetes source code both say 25%, and that is the value to rely on. Four copies give one and one under either rule, so a small test does not show the difference. Set both numbers yourself and nobody has to remember.

**Where to look first.** `kubectl` is the command-line tool for Kubernetes. All of these commands only read. They were checked against its reference and were not run for this lesson.

| Question | Command | Look for |
| --- | --- | --- |
| Is the update moving? | `kubectl rollout status deployment/NAME` | Which replicas it is waiting for. It keeps watching until the update ends, unless you add `--watch=false` |
| Which pods are ready? | `kubectl get pods` | The READY and RESTARTS columns |
| Why did it restart? | `kubectl describe pod NAME` | Last State, Reason, Exit Code and the events at the bottom |
| What did it say before it died? | `kubectl logs NAME --previous` | The last line of the earlier container |

Exit code 137 means that the process was killed by force. If the reason says `OOMKilled`, it ran out of memory. With another reason, read the events for a failed liveness probe.

**Pausing and undoing.** These commands change the cluster, so run them only where you are allowed to. `kubectl rollout pause deployment/NAME` stops an update from going further, and `kubectl rollout undo deployment/NAME` returns to the earlier revision. A paused Deployment must be resumed before it can be rolled back. Practice that order before you need it at night. If a delivery tool manages the cluster from files in Git, make the change in Git, because the tool may put your manual change back.

**Scaling on the right signal.** The built-in autoscaler can follow processor use, memory or a measurement from outside the cluster. If you give it several, it uses the one that asks for the most copies. It also ignores small differences, 10% by default. For work that waits in a queue, many teams add KEDA, a graduated project of the Cloud Native Computing Foundation that connects queues and other event sources to Kubernetes scaling. Set a maximum count from the limits of whatever the pods share, as the field case did.

**Where this lesson’s version breaks.** Real pods wait for a node with room, download an image and only then start. A node can be drained for maintenance during your rollout. Several versions may run at once for hours. The model also treats every job as equal, and one very large job can hold a worker for minutes.

### A real case

Basedash makes a data analysis product. On 26 May 2026 its founder, Max Musing, published [an account of healthy pods being killed](https://www.basedash.com/blog/what-was-killing-our-healthy-kubernetes-pods). One of its web pods had restarted 11 times in 24 hours. Users had noticed nothing, and the application logs showed only gaps.

The team first suspected memory. Usage was well under the limit, though, and Kubernetes gave the reason as `Error` where a memory kill would say `OOMKilled`. The exit code was 137, so something had killed the process by force. One pod with the same image had not restarted at all that day. The difference was that the others froze for several seconds at a time, for as long as 8.9 seconds. The events in `kubectl describe pod` had named the cause all along: a failed liveness probe.

The team had not set a probe timeout, so the default of one second applied. The health check ran on the same single thread as all other work. When that thread froze, even the simplest reply was late, and enough late replies in a row meant a restart. The team raised the timeout to 5 seconds and the threshold to 6. It kept readiness stricter, so a frozen pod loses traffic quickly and has time to recover. It tested the old and new settings side by side in a small local cluster before the release. Restarts fell from 9 to 11 a day for each web pod to nearly none. The same release also gave the program a smaller memory allowance, to make the freezes shorter, so the probe settings may not deserve all the credit.

Three things carry over. A restart loop can come from a check and not from the program. The events told the story that the logs could not. And the freezes were still there afterward, so the article lists fixing them as remaining work. A tolerant probe stops the damage. It does not make the program fast.

### Project task

Build a tiny version of the kubelet and use it to run a rolling update. Allow 90 to 120 minutes. Use only the Python standard library. You need two parts of the library that this guide has not taught: [http.server](https://docs.python.org/3/library/http.server.html), which answers web requests, and [subprocess](https://docs.python.org/3/library/subprocess.html), which starts and stops other programs. The scenario is Dunmarrow Tides, a fictional service that answers tide-table searches for harbor offices. The result prepares you for [CAP-04](../CAP-04/README.md), where a customer installs and rolls back your release.

Starting Python can take several seconds on a slow machine. In every check, wait until a condition is true, up to a limit of 60 seconds. Do not sleep for a fixed time and hope. When you check a path with `urllib.request`, a 503 reply arrives as an `HTTPError`, and a worker that is still starting refuses the connection. Catch both and count them as failures.

1. **Build one worker and its keeper.** Write `worker.py` with `http.server`. It reads `PORT`, `WARMUP` and `VERSION` from environment variables. It answers `/startup` with 503 until the warmup has passed and 200 afterward, `/live` with 200 and `/search` with 200 once warm. Write `keeper.py`, which starts the worker with `subprocess`, checks `/startup` every half second with a half-second timeout, and kills and restarts the worker after a set number of failures. Print one line for each event, with the time, the process ID and the reason.
   *Acceptance check:* with a 10-second warmup and 3 checks allowed, the keeper records at least three startup restarts and the worker never answers a search. With a 5-second warmup and 40 checks allowed, it records no restarts and `/search` returns 200.
2. **Separate liveness from readiness.** Add `/ready`, which returns 503 while a file named `db_down` exists. Add `/freeze`, which makes every later request wait 60 seconds. Once startup has passed, the keeper checks `/live` and `/ready`. Three liveness failures in a row cause a restart. A readiness failure only marks the worker as not ready.
   *Acceptance check:* create `db_down`. The worker becomes not ready, keeps the same process ID and has no restarts. Delete the file, and it is ready again without a restart. Call `/freeze`, and the keeper restarts it for liveness. Now point the liveness check at `/ready` by mistake and create `db_down` again. The keeper restarts a healthy worker, and you can explain why in one sentence.
3. **Harden it with a rolling update.** Run two version 1 workers. Have a client thread send a search every 20 milliseconds to ready workers only. Replace them with version 2 one at a time: start the new worker on a free port of its own, wait until it is ready, send `/drain` to one old worker so that `/ready` starts to fail, wait until the keeper sees that, give it one more second and then stop it. If the new worker is not ready within 60 seconds, stop it, keep version 1 and give up with exit code 1. Before the program exits, send one last search to each worker that is left. Then stop every worker you started, so that none keeps running in the background.
   *Acceptance check:* with 40 startup checks allowed and a 4-second warmup, the update finishes with exit code 0 and the client counts zero failed searches. With 2 startup checks allowed, the program gives up after 60 seconds with exit code 1, both version 1 workers answer the last search and the client again counts zero failures. If your keeper restarts a healthy worker for liveness, your computer was too busy to answer in half a second. That is the real case above in miniature. Raise the liveness timeout and say why.

### Keep learning

- [Learn Kubernetes Basics](https://kubernetes.io/docs/tutorials/kubernetes-basics/) in the Kubernetes documentation. Six short modules that deploy, scale and update one application on a local cluster. Do it before your first customer cluster. Suits a Basic reader.
- [Liveness, Readiness and Startup Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) in the same documentation. Read the sections on when to use each probe and the caution about cascading failures. Suits an Intermediate reader.
- [Debug Running Pods](https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/) in the same documentation. How to read pod events and earlier logs. Suits an Intermediate reader.
- [Kubernetes Liveness Probes are Dangerous](https://srcco.de/posts/kubernetes-liveness-probes-are-dangerous.html) by Henning Jacobs. A short, opinionated list of what to do and what to avoid. Suits an Intermediate reader.
- [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/), chapter 22 of Google’s Site Reliability Engineering, free online. Read "Slow Startup and Cold Caching" and the part on health checks that make a service unhealthy. Suits an Advanced reader.

## Sources

- [Kubernetes probe concepts](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md) distinguish failed readiness from restart conditions. The probe defaults in the table come from the [same page as it stood on 25 December 2026](https://github.com/kubernetes/website/blob/836084edb14f11a96598904f7cc12d3ba28206a1/content/en/docs/concepts/workloads/pods/probes.md).
- [Deployment guide](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md) covers rollout status and undo. It also says that a paused Deployment cannot be rolled back until it is resumed.
- [Deployment API reference](https://kubernetes.io/docs/reference/kubernetes-api/apps/deployment-v1/) gives the surge, unavailable and progress deadline defaults. The [Kubernetes source code](https://github.com/kubernetes/kubernetes/blob/master/pkg/apis/apps/v1/defaults.go) sets the same values. The [rolling update tutorial](https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/) says one pod instead.
- The kubectl reference for [rollout](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/) and [logs](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/) supports the command table.
- [Horizontal Pod Autoscaling](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale.md) explains metric-based scaling and stabilization.
- [Pod lifecycle](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/pod-lifecycle.md) describes the growing restart delay, `CrashLoopBackOff` and how a pod is asked to stop.
- [KEDA concepts](https://keda.sh/docs/latest/concepts/) and its [project page at the Cloud Native Computing Foundation](https://www.cncf.io/projects/keda/) support the queue-based scaling note.
- [What was killing our healthy Kubernetes pods](https://www.basedash.com/blog/what-was-killing-our-healthy-kubernetes-pods) is the first-party account used in the real case.

---

[← Recovery, backups and continuity](../OPS-07/README.md) · [Deployment and operations](../../topics/OPS.md) · [Canary releases and automated aborts →](../OPS-09/README.md)
