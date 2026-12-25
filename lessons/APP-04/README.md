# APP-04 · Streaming and cancellation

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 4 of 4

**30 minutes** · Intermediate · Python 3.10+ · Builds on [APP-02](../APP-02/README.md), [ENG-07](../ENG-07/README.md)

**Goal.** Prevent late text and completion events from a cancelled request from changing the next answer.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Streaming lets a user see the first pieces of a response while the rest is still being produced. A callback is code that runs when a piece, error or completion signal arrives.

Suppose you switch live captions from a French channel to a Spanish one. A French caption already queued for display can still arrive. Labeling each caption with its channel lets the viewer ignore the old caption even if switching takes time.

Think of a stream as three separate lifetimes. A server produces work, a connection carries bytes and a view displays updates. Closing a view can prevent more text appearing while the server keeps generating. Even a single message can cross several network chunks. For structured data, keep a buffer until a complete message arrives, validate it, and apply it only if the view still owns the request.

## Scenario

An agent starts streaming a summary of a delayed shipment, stops it, then asks for a refund summary. A late chunk from the shipment request appears inside the new answer. The operator could send a customer the wrong information.

### Own the display

A stream delivers pieces over time. A cancellation request asks the producer or transport to stop. A callback already waiting to run may still touch the interface. Assign each run a fresh number. Let only the active run change visible text, errors or completion status.

```mermaid
flowchart TD
    A[Chunk or completion arrives] --> B{Is its run active?}
    B -->|No| C[Ignore event]
    B -->|Yes| D[Update visible answer]
    E[Stop clicked] --> F[Retire run and cancel transport]
```

Retire the number as soon as Stop is clicked. In a browser, pass an `AbortController` object’s signal to the fetch request. Calling `abort()` on the controller asks the browser to stop the transfer. Allocate a fresh controller on retry. A cancelled fetch alone cannot confirm that a remote job stopped billing.

## Worked example

1. Run 1 displays “Delivery”. The operator clicks Stop. The next piece, “delayed”, arrives after the stop and the screen ignores it.
2. Run 2 clears the partial answer and displays “Refund”. A late piece from run 1 says “cancelled”. Its number differs from the active number, so the display still says “Refund”.
3. Run 2 sends “pending”. The operator now sees **Refund pending**. Without the number check, the word “cancelled” would have appeared inside the refund message.

Save as `stream.py` and run `python3 stream.py`. The simulation delivers already decoded text in this exact order so you can reproduce the timing problem offline.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py APP-04`.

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

</details>

## Field case

### A train status board reconnects halfway through an update

A station streams updates for train R7. The app shows “Platform 4” when the connection drops. On reconnect the service replays its recent events. Repeating an announcement can send passengers to the wrong platform. Losing an event can be worse.

For this feed the server guarantees **consecutive sequence numbers per train**. A sequence number orders changes. The app records the last number it has actually applied. It starts at 30.

| Incoming event | Decision | Display |
| --- | --- | --- |
| R7, 31, Platform 4 | Apply and remember 31 | Platform 4 |
| R7, 31, Platform 4 | Already applied, skip | Platform 4 |
| R7, 33, Boarding | Missing 32, suspend updates | Checking platform |
| Authoritative snapshot at 33 | Replace the whole view and resume after 33 | Platform 6, boarding |

Event 32 changed the platform. Applying 33 immediately would have attached “Boarding” to platform 4. An event ID can support resuming a stream, but the server must define replay and how long it retains history.

**Change the contract.** IDs now increase across the entire railway. R7 jumps from 31 to 33. Does that prove data loss?

<details>
<summary>Choose a safe recovery signal</summary>

No. Event 32 might belong to another train. Use a per-train sequence or an explicit server signal that the resume point expired. If continuity cannot be verified, refresh the snapshot and keep the uncertainty visible until it arrives.

</details>

## Practice

### 1. Quick check

The first request reports an error after the second has started. Should the new answer turn red?

<details>
<summary>Check your reasoning</summary>

No. The error belongs to a retired run. Check the run number before displaying errors as well as before appending text.

</details>

### 2. Hands-on task

Extend `stream.py` to handle completion. Allow ten minutes.

1. After the existing example, set `status` to `"streaming"`. Write `finish(run)` to update the global `status` and `active` variables only for the current run.
2. Call `finish(1)` while run 2 is active. Record the status and the displayed text.
3. Call `finish(2)` and try `deliver(2, " late")`. Add assertions for the status after each completion and the final text. Rerun the file.

<details>
<summary>Check the race</summary>

Keep `status` at `streaming` when the old completion arrives. Only matching completion may set `done` and retire the active number. Assert a later chunk for run 2 is ignored. If the spinner disappears early, check whether an unconditional cleanup handler changes state for every request.

One final check is `assert (active, status, answer) == (None, "done", "Refund pending")`. Inside `finish`, declare `global active, status` before assigning either variable.

</details>

## Quiz

1. Why check the run number after requesting cancellation?
   - A. Cancellation always deletes previous output
   - B. The second response must reuse the first request
   - C. The browser may already have queued a callback

2. A per-order stream guarantees consecutive updates. After event 20 a reconnect delivers 20 and then 22. What should the client do?
   - A. Apply both because reconnects start a new sequence
   - B. Skip 20 and recover the missing state before applying 22
   - C. Show 22 immediately because its number is largest

3. What evidence shows whether cancelling the browser request saves server costs?
   - A. The server recorded the job stopping and its actual usage
   - B. The next answer displayed correctly with no late text
   - C. The spinner stopped as soon as Stop was clicked

<details>
<summary>Answers and explanations</summary>

1. **C** — Stopping the transport cannot guarantee every pending handler has disappeared.
2. **B** — Event 20 was already applied. Event 21 could change how to interpret 22. Recover the gap or load a current snapshot.
3. **A** — Local display behavior cannot measure remote work or its billing.

</details>

## Interview

In two minutes, explain why Stop and retry need separate checks. Give one point each for transport cancellation, stale callback protection, cleanup behavior and an explicit server-side limit.

**Handoff.** Ask agents to discard incomplete text. Have engineering inspect server job duration after cancellation before promising lower costs.

## Sources

- [MDN readable streams](https://github.com/mdn/content/blob/main/files/en-us/web/api/streams_api/using_readable_streams/index.md) demonstrates incremental consumption and cancellation.
- [MDN AbortController](https://github.com/mdn/content/blob/main/files/en-us/web/api/abortcontroller/abort/index.md) explains what aborting a fetch can interrupt.
- [MDN on server-sent event fields](https://github.com/mdn/content/blob/main/files/en-us/web/api/server-sent_events/using_server-sent_events/index.md#fields) explains event IDs and reconnect delays. The railway defines its own ordering contract.

---

[← Concurrent edits and optimistic UI](../APP-03/README.md) · [Customer applications](../../topics/APP.md) · [Choose another topic →](../../README.md#learn-by-topic)
