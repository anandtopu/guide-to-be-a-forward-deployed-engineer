# OPS-08 · Kubernetes rollout and scaling

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 8 of 10

**35 minutes** · Field exercise · Python 3.10+ for the example · Builds on [OPS-04](../OPS-04/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Diagnose repeated restarts during startup and calculate how much healthy capacity a queue needs.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Kubernetes runs containers in units called pods. A probe is a repeated health check. Its purpose determines what happens when the check fails. A replica is another copy of a workload, useful only once it can process work.

A kitchen oven takes twenty minutes to warm up. Resetting it for being cold at minute five means it will never be ready. Let it finish heating, keep orders away until then and separately watch for faults once it is running.

A **Deployment** describes the version and desired number of copies of an application. Its controller works to make the actual pods match. A **Service** gives clients a stable destination and normally sends traffic to ready backends. An autoscaler can change the desired count faster than new pods become useful. Compare desired, running and ready counts separately when diagnosing a capacity shortage.

## Scenario

After a rollout, a search worker takes 75 seconds to warm its index. The containers in the new pods restart before doing useful work. Probe failures mean different things depending on the question being asked.

- **Startup** asks whether initialization has finished. It delays the other probes until it succeeds.
- **Liveness** asks whether a running container needs restarting. A slow downstream search service alone is a poor reason to restart every worker.
- **Readiness** controls whether the pod should receive normal service traffic. A failed check can remove traffic while the process keeps running.

```mermaid
flowchart TD
    A[Container starts] --> B{Startup complete?}
    B -->|Failures reach threshold| C[Restart container]
    B -->|Yes| D[Check liveness and readiness]
    D --> E[Route only to ready instances]
```

## Worked example

1. Inspect these fictional observations. At 10, 20 and 30 seconds the application reports “loading index” and the pod records a failed health check. At 30 seconds the container restarts. The same pattern repeats. Those timings support a short startup allowance as the cause. An out-of-memory termination would call for a different investigation. This exercise needs no cluster.
2. Model a check every ten seconds, beginning ten seconds after launch. Compare a short liveness-only configuration to a longer startup allowance. The simulator assumes instant probes on a fixed clock. Here `ready` means warmup was observed. A real pod may still need a separate readiness check.

For a 75-second warmup, three failed checks trigger a restart at second 30. With a startup allowance of twelve failed checks, the worker can finish loading. The check at second 70 still fails, but the one at second 80 sees the completed index. The worker can now proceed to its separate readiness check.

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

### 1. Quick check

A pod finishes startup but temporarily cannot serve requests. Its process is still healthy. Which check can keep traffic away while it recovers?

<details>
<summary>Check your reasoning</summary>

Readiness. A failed readiness check can remove the pod from normal service traffic while leaving the program running.

</details>

### 2. Hands-on task

Draft a rollout plan for a build that now needs 130 seconds to initialize.

1. In a scratch copy, add `print(warmup(130, 12))`. Predict the last allowed check time and run it. Try a second threshold that leaves extra time beyond the first successful check.
2. There are 300 pending jobs and a target of 50 per ready worker. Calculate the required count, assuming one worker per replica. Four replicas exist. List what you need to measure before adding more.
3. Decide whether to pause, restore an earlier revision or scale now. Include a check that would justify resuming rollout.

<details>
<summary>Check your work</summary>

At 120 seconds the revised check still restarts the container. Pause further expansion, check compatibility with any data migration and restore the previous good revision if safe. Confirm the previous workers process a new search. Choose a startup allowance longer than measured slow starts, then try it on one replica. The simple backlog target suggests six workers. Two more replicas that restart repeatedly cannot clear the queue. First restore readiness, then monitor backlog age and throughput.

For instance, `warmup(130, 15)` reports `('ready', 130)` with a 150-second allowance in this simplified model. Check queue age, successful jobs and actual ready count before adding more copies.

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

**Handoff.** The release owner records image version, restart count, ready capacity and one completed search before lifting the pause.

## Sources

- [Kubernetes probe concepts](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md) distinguish failed readiness from restart conditions.
- [Deployment guide](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md) covers rollout status and undo.
- [Horizontal Pod Autoscaling](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale.md) explains metric-based scaling and stabilization.

---

[← Recovery, backups and continuity](../OPS-07/README.md) · [Deployment and operations](../../topics/OPS.md) · [Canary releases and automated aborts →](../OPS-09/README.md)
