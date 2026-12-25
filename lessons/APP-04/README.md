# APP-04 · Streaming and cancellation

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Python 3.10+** · Builds on [APP-02](../APP-02/README.md) and [ENG-07](../ENG-07/README.md).

## Scenario

An agent starts streaming a summary of a delayed shipment, stops it, then asks for a refund summary. A late chunk from the shipment request appears inside the new answer. The operator could send a customer the wrong information.

## Own the display

A stream delivers pieces over time. A cancellation request asks the producer or transport to stop. A callback already waiting to run may still touch the interface. Assign each run a fresh number. Let only the active run change visible text, errors or completion status.

```mermaid
flowchart TD
    A[Chunk or completion arrives] --> B{Is its run active?}
    B -->|No| C[Ignore event]
    B -->|Yes| D[Update visible answer]
    E[Stop clicked] --> F[Retire run and cancel transport]
```

Retire the number as soon as Stop is clicked. In a browser, connect an `AbortController` to the fetch request and call `abort()`. Allocate a fresh controller on retry. A cancelled fetch alone cannot confirm that a remote job stopped billing.

## Replay a late callback

Save as `stream.py` and run `python3 stream.py`. Instead of depending on network timing, deliver events in a deliberately bad order. The strings represent already decoded text.

Run the example from the guide root with `python3 tools/example.py APP-04`.

<!-- run-example -->
```python
active = 1
answer = ""

def deliver(run, chunk):
    global answer
    if run != active:
        return False
    answer += chunk
    return True

assert deliver(1, "Delivery ")
active = None
assert not deliver(1, "delayed")
active, answer = 2, ""
assert deliver(2, "Refund ")
assert not deliver(1, "cancelled")
assert deliver(2, "pending")
assert answer == "Refund pending"
print(answer)
```
```text
Refund pending
```

The interruption closes the first run’s right to write. The retry clears the partial text. Even the old callback arriving between two new chunks is ignored.

## Practice

Spend ten minutes extending the simulation. Add a completion handler and a `status` variable. Deliver completion for run 1 after run 2 starts. Then finish run 2. Predict status after each event.

<details>
<summary>Check the race</summary>

Keep `status` at `streaming` when the old completion arrives. Only matching completion may set `done` and retire the active number. Assert a later chunk for run 2 is ignored. If the spinner disappears early, check whether an unconditional cleanup handler changes state for every request.

</details>

## Interview

In two minutes, explain why Stop and retry need separate checks. Give one point each for transport cancellation, stale callback protection, cleanup behavior and an explicit server-side limit.

**Handoff.** Ask agents to discard incomplete text. Have engineering inspect server job duration after cancellation before promising lower costs.

## Sources

- [MDN readable streams](https://github.com/mdn/content/blob/main/files/en-us/web/api/streams_api/using_readable_streams/index.md) demonstrates incremental consumption and cancellation.
- [MDN AbortController](https://github.com/mdn/content/blob/main/files/en-us/web/api/abortcontroller/abort/index.md) explains what aborting a fetch can interrupt.
