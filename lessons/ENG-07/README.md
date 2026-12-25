# ENG-07 · Concurrency and bounded work

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 7 of 8

**35 minutes** · Intermediate · Builds on [ENG-05](../ENG-05/README.md)

**Goal.** Limit simultaneous requests, recover permits after a timeout and show which depot failed without hiding successful readings.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ with `asyncio`. All eight endpoints are simulated locally.

## Key idea

Five callers share two phone lines. Two can be speaking while the others wait. If one call stalls, a deadline frees the line for the next person. The total number of callers and the number of active conversations are different quantities.

**Concurrency** lets several tasks make progress during overlapping periods. A cap on active work protects a shared resource. It does not automatically limit how many people can join the waiting line.

A network request spends much of its time waiting for a reply. Python’s **event loop** runs one task until it pauses, then gives another ready task a turn. With two lines, call A can wait for an answer while call B starts. This only works when the waiting operation yields control. A long calculation or a blocking call on the same loop delays everyone, even with permits to spare.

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

A **semaphore** hands out a limited number of permits. A task holds one while awaiting its response. In Python, `await` lets other tasks run while this one waits. When an attempt finishes or times out, leaving the context returns the permit. Keep the timeout inside the permit scope so waiting in line and servicing a request remain separate budgets.

## Worked example

Start polls for depots 0 through 7. At most three can hold permits at a time. Depot 0 never responds, so its request occupies one permit until the deadline. The other two permits let healthy calls finish and pass their slots to waiting requests.

The peak reaches three active requests. The final list is `["timeout", 10, 20, 30, 40, 50, 60, 70]`. Each healthy depot returns its number times ten. Python’s `gather` keeps results in input order, so the missing reading stays in depot 0’s position even if other calls finish first.

Trace what happens to a permit when depot 0 stalls. `wait_for` requests cancellation of the waiting operation when its time runs out. The timeout handler supplies the missing-reading marker. Even though that handler returns a result, Python runs `finally` to reduce the active count and exits `async with gate` to release the permit. A real operation may take time to cancel, and a remote service may still be working after the caller gives up.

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

## Sources

- [Python’s asyncio queue guide](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-queue.rst#L26-L46) explains why awaiting a put on a full bounded queue pauses the producer.
- [Python synchronization primitives](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-sync.rst#L278-L333) explain permit counting and automatic release.
- [Python task documentation](https://github.com/python/cpython/blob/3.12/Doc/library/asyncio-task.rst) describes gathering results and cancellation on timeout.

---

[← Debugging an unfamiliar codebase](../ENG-06/README.md) · [Software engineering](../../topics/ENG.md) · [Code review and coding assistants →](../ENG-08/README.md)
