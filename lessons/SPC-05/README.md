# SPC-05 · Edge deployments and disconnected sites

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 5 of 5

**40 minutes** · Advanced · Python 3.10+ for the example · Builds on [INT-06](../INT-06/README.md), [OPS-07](../OPS-07/README.md)

**Goal.** Estimate offline storage, replay readings safely and tell operators when the data is current again.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A disconnected device can save readings locally and upload them later. A receipt confirms that the receiver has stored a reading. The **capture time** tells you when the measurement happened. These two facts answer different operational questions.

A truck records its location at noon and uploads it at 12:20. The upload succeeded just now, but the position is twenty minutes old. A dispatcher needs the age of the measurement before treating that location as current.

Decide what the device promises before sizing its local storage. A dashboard showing only current position may replace old unsent locations with the newest one. A temperature audit needs every reading, including a brief excursion that later returns to normal. That second use case needs durable local writes, stable event identities across restarts and an explicit alert before storage runs out. Both use cases need a reliable capture clock.

## Scenario

A temperature logger records a reading every second. The network disappears for 30 minutes. The control room needs an honest freshness alarm during the outage and a complete ordered history afterward.

A local **outbox** holds events until the receiving store confirms a durable write. A lost confirmation can cause a repeat. Use a stable source and sequence as the receiving key. Save the next sequence number across restarts or add a device generation identifier that changes whenever the counter resets.

```mermaid
flowchart TD
    A[Capture reading] --> B[Commit local outbox]
    B --> C[Send oldest pending event]
    C --> D[Store by site and sequence]
    D -->|Acknowledged| E[Remove local copy]
    D -->|Reply lost| C
```

## Worked example

1. At one reading per second the backlog is 1,800 rows. At 1,000 bytes each this is 1.8 MB before indexes and logs. Reserve room for a longer outage and define what happens if disk fills.
2. Use two in-memory SQLite tables to model separate local and remote stores. Site A sends reading 0. The receiver commits it, but the receipt is lost. The sender retries the same site and sequence. The unique key prevents a second copy, so 1,801 attempts store 1,800 readings.
3. Check the alarm at second 1,800. Before replay, the last known capture was at second 0, well beyond the 90-second freshness limit. Readings 0 through 1,799 were captured at seconds 1 through 1,800. After instant replay, the newest reading is zero seconds old and the alarm clears.

Compare counts, order and the oldest pending reading. Replay takes no simulated time until the practice exercise. A real installation needs durable disks and independent failure tests.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SPC-05`.

<!-- run-example -->
```python
import sqlite3
from contextlib import closing

def stale(now, last_capture):
    return last_capture is None or now - last_capture > 90

assert not stale(90, 0) and stale(91, 0) and stale(0, None)
print("Alarm during gap", stale(1800, 0))

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE pending(seq INTEGER PRIMARY KEY)")
    db.execute("CREATE TABLE received(site TEXT, seq INT, UNIQUE(site,seq))")
    with db:
        db.executemany("INSERT INTO pending VALUES (?)", [(n,) for n in range(1800)])
    attempts = 0
    while (item := db.execute("SELECT MIN(seq) FROM pending").fetchone()[0]) is not None:
        attempts += 1
        with db:
            db.execute("INSERT INTO received VALUES ('A', ?) ON CONFLICT DO NOTHING", (item,))
        if attempts == 1:
            assert db.execute("SELECT MIN(seq) FROM pending").fetchone()[0] == 0
            continue
        with db:
            db.execute("DELETE FROM pending WHERE seq=?", (item,))
    rows = [r[0] for r in db.execute("SELECT seq FROM received ORDER BY rowid")]
    assert rows == list(range(1800))
    print(attempts, "attempts", len(rows), "stored")
    # Capture seconds 1..1800. This replay test ignores transmission time.
    print("Alarm after instant replay", stale(1800, rows[-1] + 1))
```

```text
Alarm during gap True
1801 attempts 1800 stored
Alarm after instant replay False
```

</details>

## Field case

### A tunnel reconnects before the upload queue empties

A rail inspection van sends four vibration summaries per second. Each stored event takes 2,000 bytes before database overhead. The route includes a 45-minute tunnel, ten minutes of coverage, then another 15-minute tunnel. In coverage the receiver confirms ten unique events per second. Sensors continue sampling during upload.

| Interval | Change in queued events | Pending at end |
| --- | --- | --- |
| First tunnel | 4 × 2,700 = 10,800 added | 10,800 |
| In coverage | (10 − 4) × 600 = 3,600 cleared | 7,200 |
| Second tunnel | 4 × 900 = 3,600 added | 10,800 |

In ten minutes the receiver confirms 6,000 events while 2,400 new ones arrive. The total queue length falls by only a third. Peak raw storage is 21.6 MB in decimal units. Budget extra space for indexes, logs and unexpected delays. At six net events per second the final queue needs 30 uninterrupted minutes to drain.

**Review the installer’s proposal.** A 24 MB partition is available. On disk, each event actually uses 2,400 bytes including overhead. Does it fit? What warning should the operator receive?

<details>
<summary>Convert free space into remaining recording time</summary>

The partition holds 10,000 events, short by 800. Starting empty with no connection, it fills after 2,500 seconds, or 41 minutes 40 seconds. Warn well before that point using remaining bytes and current recording rate. Increase capacity before the trip. If preservation is mandatory, never silently discard unacknowledged history.

</details>

## Practice

### 1. Quick check

Why does the example show one more send attempt than stored readings?

<details>
<summary>Check your reasoning</summary>

The first receipt was lost after the receiver stored the reading. A second send reused the same site and sequence number, so the uniqueness rule prevented a second row.

</details>

### 2. Estimate catch-up time in five minutes

1. Keep recording one reading per second after reconnection. With room to send four per second, calculate how fast the total queue shrinks and how long until a backlog of 1,800 clears. Ignore retries.
2. Repeat for a link that can send only one reading per second. Use `stale` with capture times 90 and 91 seconds old to test the alarm boundary.
3. Write two lines for the control room. State when to display a stale-data warning and how an operator verifies recovery, including any missing sequence numbers.

<details>
<summary>Check your work</summary>

The net drain is three per second, so recovery takes 600 seconds ignoring overhead. At one per second the backlog never shrinks. “Site A is replaying old readings. Treat live readings as stale until the newest timestamp is within 90 seconds and the sequence gap has closed.” Track missing telemetry separately from a healthy temperature.
At exactly 90 seconds the example still reports fresh, and at 91 it reports stale. Missing capture time also triggers the alarm. Use the capture time of the latest stored reading, even during a busy replay.

</details>

## Quiz

1. The sender loses an acknowledgment. What should it do next?
   - A. Retry the original site and sequence key.
   - B. Delete the row because a send was attempted.
   - C. Assign a new sequence number before retrying.

2. Two readings arrive each second and the link delivers five each second. How fast can the backlog shrink?
   - A. Seven readings per second
   - B. Five readings per second
   - C. Three readings per second

3. A sensor records four events per second during a 15-minute outage. On reconnect it sends ten per second while recording continues. How long after reconnecting until the entire queue, including new arrivals, first empties?
   - A. 10 minutes
   - B. 6 minutes
   - C. 15 minutes

<details>
<summary>Answers and explanations</summary>

1. **A** — Reusing the same identity lets the receiver recognize a reading it may already have stored.
2. **C** — Two of the five available deliveries keep up with new readings, leaving three for older records.
3. **A** — The outage creates 4 × 900 = 3,600 events. The net drain is 10 − 4 = 6 per second. Clearing the backlog takes 600 seconds.

</details>

## Interview

In 90 seconds explain when to delete a local row. Score for a durable acknowledgment, a replay-safe key, a disk limit and a customer-visible recovery condition.

**Handoff.** The field operator records last sequence and disk use before restart and verifies fresh readings after catch-up.

## Sources

- [RabbitMQ reliability guide](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/reliability.md) explains redelivery and idempotent consumption.
- [Acknowledgments and confirms](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/confirms.md) distinguishes producer and consumer confirmations. The example uses an application-level receipt.
- [Azure IoT Edge environment settings](https://github.com/Azure/iotedge/blob/main/doc/EnvironmentVariables.md) shows how message expiry and storage cleanup can affect a disconnected deployment.

---

[← Multimodal document processing](../SPC-04/README.md) · [Specialist systems](../../topics/SPC.md) · [Choose another topic →](../../README.md#learn-by-topic)
