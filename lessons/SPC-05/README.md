# SPC-05 · Edge deployments and disconnected sites

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **40 minutes** · Builds on [INT-06](../INT-06/README.md), [OPS-07](../OPS-07/README.md)

## Scenario

A temperature logger records a reading every second. The network disappears for 30 minutes. The control room needs an honest freshness alarm during the outage and a complete ordered history afterward.

A local **outbox** holds events until the receiving store confirms a durable write. A lost confirmation can cause a repeat. Use a stable source and sequence as the receiving key. Persist sequence state across restarts or include a device generation.

```mermaid
flowchart TD
    A[Capture reading] --> B[Commit local outbox]
    B --> C[Send oldest pending event]
    C --> D[Store by site and sequence]
    D -->|Acknowledged| E[Remove local copy]
    D -->|Reply lost| C
```

1. At one reading per second the backlog is 1,800 rows. At 1,000 bytes each this is 1.8 MB before indexes and logs. Reserve room for a longer outage and define what happens if disk fills.
2. Use two in-memory SQLite tables to model separate local and remote stores. The first response is lost after the remote commit. The retry reuses the original ID.
3. Compare counts, order and the oldest pending reading. A real installation needs durable disks and independent failure tests.

Run the example from the guide root with `python3 tools/example.py SPC-05`.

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

## Practice

New readings continue at one per second. The link drains four per second. Estimate catch-up time and write a two-line status update. Define an alarm if the newest received event is over 90 seconds old. What if the link handles just one per second?

<details>
<summary>Check your work</summary>

The net drain is three per second, so recovery takes 600 seconds ignoring overhead. At one per second the backlog never shrinks. “Site A is replaying old readings. Treat live readings as stale until the newest timestamp is within 90 seconds and the sequence gap has closed.” Track missing telemetry separately from a healthy temperature.

</details>

## Interview

In 90 seconds explain when to delete a local row. Score for a durable acknowledgment, a replay-safe key, a disk limit and a customer-visible recovery condition.

**Handoff.** The field operator records last sequence and disk use before restart and verifies fresh readings after catch-up.

## Sources

- [RabbitMQ reliability guide](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/reliability.md) explains redelivery and idempotent consumption.
- [Acknowledgments and confirms](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/confirms.md) distinguishes producer and consumer confirmations. The example uses an application-level receipt.
