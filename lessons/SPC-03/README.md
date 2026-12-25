# SPC-03 · Voice and real-time interaction

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 3 of 5

**35 minutes** · Advanced · Python 3.10+ for the example · Builds on [APP-04](../APP-04/README.md), [AIM-05](../AIM-05/README.md)

**Goal.** Budget time to first audio and recover safely when a caller interrupts a reply.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A voice system can finish preparing a sentence before a caller hears it. A **playback cursor** records how much audio has actually played. On interruption, use the cursor to decide which part of the reply belongs in the conversation history.

An assistant begins “Your code is seven four two”. The caller interrupts just after “seven”. Saving all three digits as spoken could cause the assistant to skip essential information. Stop the old audio and repeat the code when appropriate.

## Scenario

A caller interrupts a delivery bot halfway through “Delivery Friday, between one and three.” The bot must stop speaking and avoid treating the unplayed time window as confirmed.

Separate **generated**, **sent** and **played** audio. Only the player knows how much audio reached the output device. Playback is still an estimate of what a person heard.

```mermaid
flowchart TD
    A[Caller finishes] --> B[Recognize speech]
    B --> C[Decide and synthesize]
    C --> D[Play buffered audio]
    D -->|Caller interrupts| E[Stop playback and cancel generation]
    E --> F[Trim history to playback cursor]
```

## Worked example

1. Start the clock when the caller finishes speaking. Recognition turns audio into words in 180 ms, reasoning selects an answer in 270 ms and synthesis produces speech in 150 ms. Add 100 ms for the network. These sequential stages take **700 ms to first audio**. Real systems can overlap stages.
2. Start a new clock when playback begins. Each fragment has an **end time**. “Delivery” ends at 300 ms, “Friday” at 650 ms and “between” at 980 ms.
3. The caller interrupts at 850 ms of playback. Stop output, discard buffered audio and ignore later packets from the old turn. Keep “Delivery Friday” because only those two words finished playing.

This simulation keeps only completed fragments. A real audio protocol may truncate within a fragment. Never use text length to infer played duration.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SPC-03`.

<!-- run-example -->
```python
fragments = [(300, "Delivery"), (650, "Friday"), (980, "between"),
             (1200, "one"), (1340, "and"), (1580, "three")]

def heard(ms):
    if not 0 <= ms <= fragments[-1][0]:
        raise ValueError("invalid cursor")
    return " ".join(word for end, word in fragments if end <= ms)

assert heard(0) == "" and heard(649) == "Delivery"
assert heard(650) == "Delivery Friday"
recognition, reasoning, synthesis, network = 180, 270, 150, 100
latency = recognition + reasoning + synthesis + network
print("First audio", latency, "ms")
print("Retain", heard(850))
```

```text
First audio 700 ms
Retain Delivery Friday
```

</details>

## Practice

### 1. Quick check

At a playback cursor of 649 ms, which complete words can the assistant keep?

<details>
<summary>Check your reasoning</summary>

Only “Delivery”. The “Friday” fragment ends at 650 ms, one millisecond beyond the cursor.

</details>

### 2. Handle an interrupted reply in five minutes

1. Add a 220 ms tool call that must finish before speech can start. Compare the new first-audio delay with an 800 ms target.
2. In a copy, evaluate `heard(1205)`. Mark the last complete word and the part of the time range that was still queued.
3. Write the next line if the caller asks “What time?” Explain what must happen to buffered speech from the interrupted turn.

<details>
<summary>Check your work</summary>

920 ms misses by 120 ms. At 1,205 ms the complete fragments end at “one”. The caller lacks a complete range. Repeat “The available window is one to three. Does that work?” after verifying current availability. A fast acknowledgment can help perceived delay, but measure time to useful content separately. If old audio resumes, check the turn identifier at playback.
Clear the old playback queue and discard any delayed packets belonging to that turn. Acknowledging a question is a separate event from confirming a booking.

</details>

## Quiz

1. A voice server has transmitted an entire sentence. Which signal should determine how much history to retain?
   - A. The total text length
   - B. The number of audio packets generated
   - C. The playback position reported by the client

2. Why might a late packet need to be discarded after an interruption?
   - A. Every old turn must be erased from all records.
   - B. The speech recognizer cannot process new words.
   - C. It belongs to a reply the user has already stopped.

3. Recognition and a lookup run in parallel and both must finish before synthesis. How do you budget their joint delay if they start together?
   - A. Add both full durations.
   - B. Use the longer duration.
   - C. Use only the recognition duration.

<details>
<summary>Answers and explanations</summary>

1. **C** — Audio can wait in a buffer after transmission. Playback estimates how far the output device got.
2. **C** — A turn identifier lets the player avoid restarting canceled audio.
3. **B** — The next stage waits for the last prerequisite. Overlapping work contributes only the longer shared interval.

</details>

## Interview

Use 90 seconds. Give one point each for cancellation, clearing queued audio, truncating history and asking again before booking.

**Handoff.** Have voice operations review interrupted-call traces with turn IDs and played milliseconds, without retaining raw customer audio by default.

## Sources

- [OpenAI realtime event types](https://github.com/openai/openai-node/blob/master/src/resources/realtime/realtime.ts) describe item truncation and the audio end time.
- [Realtime reference client](https://github.com/openai/openai-realtime-api-beta/blob/main/README.md) illustrates interruption with a played sample count. Its beta method names are historical.

---

[← Model adaptation and fine-tuning](../SPC-02/README.md) · [Specialist systems](../../topics/SPC.md) · [Multimodal document processing →](../SPC-04/README.md)
