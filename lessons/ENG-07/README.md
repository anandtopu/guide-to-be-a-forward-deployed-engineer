# ENG-07 · Concurrency and bounded work

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 7 of 8

**35 minutes** · Intermediate · Builds on [ENG-05](../ENG-05/README.md)

**Goal.** Limit simultaneous requests, recover permits after a timeout and show which depot failed without hiding successful readings.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ with `asyncio`. All eight endpoints are simulated locally.

## Key idea

Five callers share two phone lines. Two can be speaking while the others wait. If one call stalls, a deadline frees the line for the next person. The total number of callers and the number of active conversations are different quantities.

**Concurrency** lets several tasks make progress during overlapping periods. A cap on active work protects a shared resource. It does not automatically limit how many people can join the waiting line.

## Scenario

A logistics dashboard polls eight depots. The gateway supports three active requests. One depot never responds, yet operators must still see the seven fresh readings with the missing one clearly marked.

### How it works

```mermaid
flowchart LR
    Jobs[Eight jobs] --> Gate[Three permits]
    Gate --> Poll
    Poll --> Success
    Poll --> Timeout
    Success --> Release
    Timeout --> Release
```

A **semaphore** hands out a limited number of permits. A task holds one while awaiting its response. In Python, `await` lets other tasks run while this one waits. A timeout ends that attempt and leaving the context returns the permit. Keep the timeout inside the permit scope so waiting in line and servicing a request remain separate budgets.

## Worked example

Start polls for depots 0 through 7. At most three can hold permits at a time. Depot 0 never responds, so its request occupies one permit until the deadline. The other two permits let healthy calls finish and pass their slots to waiting requests.

The peak reaches three active requests. The final list is `["timeout", 10, 20, 30, 40, 50, 60, 70]`. Each healthy depot returns its number times ten. Python’s `gather` keeps results in input order, so the missing reading stays in depot 0’s position even if other calls finish first.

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

Acquiring all three permits again checks for a leak. The short deadline on the stuck endpoint keeps the demonstration fast. A production deadline needs measurements.

## Practice

### 1. Quick check

With three permits, one request is stuck and seven others want to run. How many other requests can run before the stuck request times out?

<details>
<summary>Check your answer</summary>

At most two others run at the same instant. More than two may finish in total because each successful request returns its permit.

</details>

### 2. Reduce the gateway allowance · 7 minutes

1. Change `asyncio.Semaphore(3)` to use two permits. Predict which readings should change.
2. Adjust the peak assertion and both `range(3)` loops that check permit recovery. Keep the expected results list intact.
3. Run the script. Then try a one-permit version and record the peak and number of successes. Restore capacity two.

<details>
<summary>Check your work</summary>

Expect peak 2 and seven successes. If verification times out, check for an attempt to acquire a third permit while still holding both. If the dashboard shows a zero, preserve the distinct timeout status. A single permit gives a peak of one with the same seven successful readings. This demonstrates a cap on overlap. It does not guarantee how quickly the full set returns.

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

3. A million jobs are created while the cap remains three. Which resource could still run out?
   - A. Permits because a semaphore permits more than its limit
   - B. Memory for waiting tasks
   - C. Storage for the three active connection IDs alone

<details>
<summary>Answers and explanations</summary>

1. **B** — The timeout begins inside the semaphore context, after a permit is available.
2. **A** — A leaked permit can leave a smaller effective capacity even if all tasks have finished.
3. **B** — The cap limits active work. A bounded input queue and a fixed worker pool also limit waiting tasks.

</details>

## Interview

Take four minutes. The fleet grows to a million depots. Score one each for distinguishing active work from queued tasks, suggesting a bounded queue with fixed workers and defining a dashboard-wide deadline.

## Handoff

“Seven test readings arrived. Dispatch must flag depot 0 as unavailable and verify freshness before routing trucks.”

## Sources

- [Python synchronization primitives](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-sync.rst) explain permit counting and automatic release.
- [Python task documentation](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-task.rst) describes gathering results and cancellation on timeout.

---

[← Debugging an unfamiliar codebase](../ENG-06/README.md) · [Software engineering](../../topics/ENG.md) · [Code review and coding assistants →](../ENG-08/README.md)
