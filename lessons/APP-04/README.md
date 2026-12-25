# APP-04 · Streaming and cancellation

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 4 of 4

**30 minutes** · Intermediate · Python 3.10+ · Builds on [APP-02](../APP-02/README.md), [ENG-07](../ENG-07/README.md)

**Goal.** Prevent late text and completion events from a cancelled request from changing the next answer.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Streaming lets a user see the first pieces of a response while the rest is still being produced. A callback is code that runs when a piece, error or completion signal arrives.

Suppose you switch live captions from a French channel to a Spanish one. A French caption already queued for display can still arrive. Labeling each caption with its channel lets the viewer ignore the old caption even if switching takes time.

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
   - B. The browser may already have queued a callback
   - C. The second response must reuse the first request

2. Which events need the run check?
   - A. Only the last text chunk
   - B. Only chunks containing customer information
   - C. Text, errors and completion events

3. What evidence shows whether cancelling the browser request saves server costs?
   - A. The next answer displayed correctly
   - B. The server recorded the job stopping and its actual usage
   - C. The spinner stopped immediately

<details>
<summary>Answers and explanations</summary>

1. **B** — Stopping the transport cannot guarantee every pending handler has disappeared.
2. **C** — Any event that changes visible state can accidentally affect the next run.
3. **B** — Local display behavior cannot measure remote work or its billing.

</details>

## Interview

In two minutes, explain why Stop and retry need separate checks. Give one point each for transport cancellation, stale callback protection, cleanup behavior and an explicit server-side limit.

**Handoff.** Ask agents to discard incomplete text. Have engineering inspect server job duration after cancellation before promising lower costs.

## Sources

- [MDN readable streams](https://github.com/mdn/content/blob/main/files/en-us/web/api/streams_api/using_readable_streams/index.md) demonstrates incremental consumption and cancellation.
- [MDN AbortController](https://github.com/mdn/content/blob/main/files/en-us/web/api/abortcontroller/abort/index.md) explains what aborting a fetch can interrupt.

---

[← Concurrent edits and optimistic UI](../APP-03/README.md) · [Customer applications](../../topics/APP.md) · [Choose another topic →](../../README.md#learn-by-topic)
