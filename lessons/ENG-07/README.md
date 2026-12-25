# ENG-07 · Concurrency and bounded work

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Prerequisites ENG-05**. Use Python 3.10+ with `asyncio`. All eight endpoints are simulated locally.

## Scenario

A logistics dashboard polls eight depots. The gateway supports three active requests. One depot never responds, yet operators must still see the seven fresh readings with the missing one clearly marked.

## How it works

```mermaid
flowchart LR
    Jobs[Eight jobs] --> Gate[Three permits]
    Gate --> Poll
    Poll --> Success
    Poll --> Timeout
    Success --> Release
    Timeout --> Release
```

A **semaphore** hands out a limited number of permits. A task holds one while awaiting its response. A timeout ends that attempt and leaving the context returns the permit. Keep the timeout inside the permit scope so waiting in line and servicing a request remain separate budgets.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Watch depot 0. It waits forever on an unset event unless the deadline cancels it. The other seven yield once to let the scheduler run their peers.

Run the example from the guide root with `python3 tools/example.py ENG-07`.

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

Acquiring all three permits again checks for a leak. The short deadline on the stuck endpoint keeps the demonstration fast. A production deadline needs measurements.

## Practice

In seven minutes reduce capacity to two. Update the peak assertion and both permit checks. Keep the list of expected readings unchanged.

<details>
<summary>Check your work</summary>

Expect peak 2 and seven successes. If verification times out, check for an attempt to acquire a third permit while still holding both. If the dashboard shows a zero, preserve the distinct timeout status.

</details>

## Interview

Take four minutes. The fleet grows to a million depots. Score one each for distinguishing active work from queued tasks, suggesting a bounded queue with fixed workers and defining a dashboard-wide deadline.

## Handoff

“Seven test readings arrived. Dispatch must flag depot 0 as unavailable and verify freshness before routing trucks.”

## Sources

- [Python synchronization primitives](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-sync.rst) explain permit counting and automatic release.
- [Python task documentation](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-task.rst) describes gathering results and cancellation on timeout.
