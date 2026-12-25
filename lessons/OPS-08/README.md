# OPS-08 · Kubernetes rollout and scaling

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **35 minutes** · Builds on [OPS-04](../OPS-04/README.md), [OPS-06](../OPS-06/README.md)

## Scenario

After a rollout, a search worker takes 75 seconds to warm its index. The new pods restart before doing useful work. Kubernetes groups containers into pods. Probe failures mean different things depending on the question being asked.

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

1. Look at the previous container logs and pod events. Repeated probe failures at the same warm-up point support this diagnosis. An out-of-memory termination calls for a different investigation.
2. Model a check every ten seconds, beginning ten seconds after launch. Compare a short liveness-only configuration to a longer startup allowance. The simulator assumes instant probes on a fixed clock.

Run the example from the guide root with `python3 tools/example.py OPS-08`.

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

## Practice

Draft a rollout plan. The next build needs 130 seconds. Try that input. There are 300 pending jobs, with a target of 50 per ready worker. Four replicas currently exist. Estimate the desired count and explain whether to scale now.

<details>
<summary>Check your work</summary>

At 120 seconds the revised check still restarts the container. Pause further expansion, check compatibility with any data migration and restore the previous good revision if safe. Confirm the previous workers process a new search. Fix startup using measured slow starts and margin, then canary one replica. The simple backlog target suggests six workers. Two more crash-looping replicas cannot clear the queue. First restore readiness, then monitor backlog age and throughput.

</details>

## Interview

In 90 seconds, distinguish three probes and propose a scaling signal. Give one point per correct probe consequence and one for explaining why queue age matters when CPU is low.

**Handoff.** The release owner records image version, restart count, ready capacity and one completed search before lifting the pause.

## Sources

- [Kubernetes probe concepts](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md) distinguish failed readiness from restart conditions.
- [Deployment guide](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md) covers rollout status and undo.
- [Horizontal Pod Autoscaling](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale.md) explains metric-based scaling and stabilization.
