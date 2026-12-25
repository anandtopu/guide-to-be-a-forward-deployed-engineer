# CAP-03 · Reliable remote-site telemetry

[Home](../../README.md) / [Portfolio projects](../../topics/CAP.md) / Lesson 3 of 3

**120 minutes** · Project · Python 3.10+ for the example · Builds on [SPC-05](../SPC-05/README.md), [FLD-04](../FLD-04/README.md)

**Goal.** Simulate a depot outage, calculate catch-up time and show dispatch when the readings can be trusted.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

**Freshness** measures the age of the newest reading. **Completeness** asks whether all expected readings arrived. At second 5, a depot has reported readings 1, 2, 4 and 5. The latest reading is current, but the gap at 3 may hide the highest temperature of the day. Your display needs both signals.

Record three details alongside each temperature measurement. The **site** identifies the source, the **sequence** shows the order within that source, and the **capture time** says when the measurement happened. Keep the arrival time at the receiver separately. A reading taken at 09:00 and uploaded at 09:12 is twelve minutes old when it arrives, even if the transfer took a fraction of a second.

The exercise makes sequence and capture second coincide. In the field, a device may reboot, skip a scheduled measurement or have a drifting clock. Keep both fields so you can investigate each failure.

## Scenario

A fleet operator monitors two depots. Each sends one temperature reading per second. At time zero, East loses connectivity for 30 minutes. West stays online. Dispatch must know when East is stale and when to trust it again.

Build a replayable simulation. Give another person a field runbook they can use to distinguish empty, delayed and recovered data. The goal is **no missing or duplicated readings** at the end and a visible stale status during the outage.

```mermaid
flowchart TD
    A[Timestamp each reading at its source] --> B[Append to local queue]
    B --> C{Link available?}
    C -->|No| D[Retain readings and flag staleness]
    C -->|Yes| E[Send oldest first and retry on lost receipt]
    E --> F[Store by site plus sequence]
    F --> G[Verify latest capture time and gaps]
```

## Worked example

1. **15 minutes.** Draw the link failure and choose a freshness threshold. Assume synchronized clocks and one reading at every integer second starting at 1. At 1,000 bytes per event, East needs at least 1,800,000 bytes during the outage, plus storage overhead and headroom. A twofold allowance gives 3.6 MB of payload space.
2. **40 minutes.** Hold East’s events through second 1,800. West remains current. From second 1,801 send up to four distinct East readings per second, oldest first. Inject one repeated receipt attempt as extra test traffic outside that capacity budget.
3. **25 minutes.** Store by site and sequence. Compare expected keys against received keys, including both depots at the same sequence. Measure age against capture time, not receipt time.
4. **20 minutes.** Challenge the system by delaying, dropping or duplicating a reading. Give your partner only the runbook below and note which recovery step they find unclear.

The example uses memory so every run starts clean. It deliberately omits crash persistence. For a deployment, test a disk-backed outbox and a restart before trusting the queue.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py CAP-03`.

<!-- run-example -->
```python
from collections import deque

pending, received = deque(), {}
latest = {"East": None, "West": None}
duplicates = 0

def deliver(site, seq, value):
    global duplicates
    key = site, seq
    if key in received:
        if received[key] != value:
            raise ValueError("conflicting duplicate")
        duplicates += 1
        return
    received[key] = value
    latest[site] = max(latest[site] or 0, seq)

def state(now):
    last = latest["East"]
    if last is None or now - last > 90:
        return "stale"
    if pending or any(("East", n) not in received for n in range(1, now + 1)):
        return "catching up"
    return "current"

for second in range(1, 2401):
    deliver("West", second, 8)
    pending.append((second, 6))
    if second > 1800:
        for _ in range(min(4, len(pending))):
            seq, temperature = pending.popleft()
            deliver("East", seq, temperature)
            if seq == 1:
                deliver("East", seq, temperature)
    if second in {1800, 1801, 2370, 2400}:
        print(second, len(pending), state(second))
    assert latest["West"] == second

expected = {(site, n) for site in latest for n in range(1, 2401)}
assert set(received) == expected and duplicates == 1 and not pending
assert state(2400) == "current"
print(len(received), "stored", duplicates, "duplicate")
```

```text
1800 1800 stale
1801 1797 stale
2370 90 catching up
2400 0 current
4800 stored 1 duplicate
```

</details>

## Field case

### Recover after the device loses power during replay

The in-memory demo tests a link failure. A depot manager asks whether unplugging the recorder halfway through recovery is equally safe. Draw a second drill for a recorder with persistent storage. A **durable write** here means the next process can still read the record after a crash.

Take three readings from East, numbered 71, 72 and 73. The receiver has already confirmed everything through 70. Use this restart checklist as a project artifact.

| Stop the recorder at this point | What should survive | First action after restart |
| --- | --- | --- |
| Before sending 71 | Local entries 71–73 | Send 71 |
| After remote storage of 71 but before its receipt | Local 71–73 and remote 71 | Retry 71 with the same value |
| After receipt and local removal of 71 | Local 72–73 and remote 71 | Send 72 |

Run each row as a separate trial. In the middle trial, an extra transmission costs bandwidth but preserves the reading even when the sender cannot know whether the first write succeeded. Verify exactly three new remote keys and compare all three values. A row count cannot detect a changed measurement.

**The device also resets its sequence counter to 1.** A previous East reading already uses 1. How will the receiver recognize a new reading without accepting old retries as new?

<details>
<summary>Extend the identity rule</summary>

Persist the next sequence across restarts or issue a unique device generation when the counter resets. Store that generation with every captured reading. Replay old pending entries under their original generation. Check continuity within each generation and record the reset time for dispatch.

</details>

## Practice

### 1. Size a shorter recovery

Simulate a one-minute outage on paper. One new reading arrives each second. After reconnection you can send four per second. Write the queue length at reconnection and ten seconds later. When will it empty?

<details>
<summary>Check your answer</summary>

There are 60 readings at reconnection. Each second four leave and one joins. After ten seconds 30 remain. It takes 20 seconds in total to drain at that rate.

</details>

### 2. Run the incident with a second person

**Final 20 minutes.** Deliver the simulation, a four-row incident timeline, capacity calculation and a runbook. Try this runbook with a peer.

1. Confirm that West is current and check East’s last capture, disk and queued count. If stale, notify dispatch and request a manual reading. Avoid clearing the queue.
2. After reconnect, inspect two successive counts. If the backlog fails to shrink, escalate with arrival and delivery rates.
3. Before announcing recovery, compare distinct IDs with the expected sequence, verify the newest capture and confirm one new reading with the site.

After the original checks, remove East’s reading 12 from the store. Recheck the last status. Then send a different value for East 1 and record the error.

<details>
<summary>Check your work</summary>

The net drain is three readings per second, so 1,800 queued readings take 600 seconds to clear. At second 2,370 the newest reading is only 90 seconds old, yet 90 records are pending. A green freshness signal alone would be premature.

Try `del received["East", 12]` and `assert state(2400) == "catching up"`. The newest timestamp stays unchanged. Calling `deliver("East", 1, 99)` raises a conflict. Preserve the original and request a reconciliation from East. The list of all expected keys is a small-lab check. For long-lived sites, track contiguous sequence progress and gaps by device generation.

</details>

## Quiz

1. A sensor sends one reading per second. How many readings accumulate during a 30-minute outage?
   - A. 30
   - B. 3,600
   - C. 1,800

2. A site has 1,800 queued readings. Every second it records one new reading and sends four. When will the entire queue first be empty?
   - A. 600 seconds
   - B. 450 seconds
   - C. 1,800 seconds

3. A current reading arrives but a sequence number is missing. What should dispatch see?
   - A. An all-clear once the latest capture passes the age check
   - B. A confirmed sensor outage because a reading is missing
   - C. An incomplete history until the gap is reconciled

<details>
<summary>Answers and explanations</summary>

1. **C** — Thirty minutes contain 1,800 seconds. Each produces one reading.
2. **A** — The total queue shrinks by three readings each second. After 450 seconds the original readings have gone, but 450 newer ones remain. The queue empties after 600 seconds.
3. **C** — The latest capture establishes freshness. A gap still makes the history incomplete.

</details>

## Interview

Use five minutes to present the outage. Score two points each for storage math, correct live-site behavior, duplicate protection, gap detection and a successful operator drill. Require eight points and no false recovery. Explain how you would test power loss during replay.

**Handoff.** Ask the site operator to retain unsent readings until durable acknowledgments arrive. Dispatch owns the decision to resume automated monitoring after the gap and fresh reading checks pass.

## Sources

- [RabbitMQ reliability guide](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/reliability.md#L87-L121) describes retries and duplicate deliveries.
- [Spartan Maritime public field exercise](https://github.com/spartan-maritime-hiring/forward-deployed-engineer-assessment/blob/df7d1618377f522917ad2df85b5c209c5a933cf3/README.md) illustrates offline recovery and acceptance evidence. The fictional depot exercise uses its own conditions.
- [Prometheus alerting rules](https://github.com/prometheus/prometheus/blob/main/docs/configuration/alerting_rules.md#defining-alerting-rules) describe the fields for an actionable operator alert.

---

[← Permission-aware knowledge assistant](../CAP-02/README.md) · [Portfolio projects](../../topics/CAP.md) · [Choose another topic →](../../README.md#learn-by-topic)
