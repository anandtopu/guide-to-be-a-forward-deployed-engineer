# SPC-03 · Voice and real-time interaction

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **35 minutes** · Builds on [APP-04](../APP-04/README.md), [AIM-05](../AIM-05/README.md)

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

1. Budget from end of speech to first audio. Assume sequential stages and include network delay. Real systems can overlap stages.
2. Store fragments with their **end time** in milliseconds. On interruption the player reports its cursor. Stop output, discard buffered audio and ignore later packets from the old turn.
3. Keep only completed fragments in this conservative simulation. A real audio protocol may truncate within a fragment. Never use text length to infer played duration.

Run the example from the guide root with `python3 tools/example.py SPC-03`.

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

## Practice

A tool call adds 220 ms on the critical path. The target is 800 ms. Calculate the miss. Then interrupt at 1,205 ms. Write the next line the bot should say if the caller asks “What time?”

<details>
<summary>Check your work</summary>

920 ms misses by 120 ms. At 1,205 ms the complete fragments end at “one”. The caller lacks a complete range. Repeat “The available window is one to three. Does that work?” after verifying current availability. A fast acknowledgment can help perceived delay, but measure time to useful content separately. If old audio resumes, check the turn identifier at playback.

</details>

## Interview

Use 90 seconds. Give one point each for cancellation, clearing queued audio, truncating history and asking again before booking.

**Handoff.** Have voice operations review interrupted-call traces with turn IDs and played milliseconds, without retaining raw customer audio by default.

## Sources

- [OpenAI realtime event types](https://github.com/openai/openai-node/blob/master/src/resources/realtime/realtime.ts) describe item truncation and the audio end time.
- [Realtime reference client](https://github.com/openai/openai-realtime-api-beta/blob/main/README.md) illustrates interruption with a played sample count. Its beta method names are historical.
