# SPC-05 · Edge deployments and disconnected sites

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 5 of 5

**60 minutes** · Advanced · Python 3.10+ for the example · Builds on [INT-06](../INT-06/README.md), [OPS-07](../OPS-07/README.md)

**Goal.** Estimate offline storage, replay readings safely and tell operators when the data is current again.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no sensor and no remote site. Python and the SQLite database that comes with it stand in for both ends of the link. Every company and number is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Recognize a repeated delivery by its key, and tell a repeat from a conflict. [INT-06](../INT-06/README.md#worked-example) teaches this.
- Check a numbered sequence for gaps, and say what a restored or late copy cannot show. [OPS-07](../OPS-07/README.md#how-it-works) teaches this.
- Read a short Python function that uses SQLite. [INT-03](../INT-03/README.md#worked-example) explains `with db:`, `ON CONFLICT` and the `?` slots, and [DAT-02](../DAT-02/README.md) teaches `GROUP BY` and `COUNT(*)`.
- Work out how fast a queue shrinks while new work still arrives. The [key idea in SYS-06](../SYS-06/README.md#key-idea) covers it.
- Convert units, such as readings × bytes = megabytes. The [unit conversion page at Math is Fun](https://www.mathsisfun.com/measure/unit-conversion-method.html) helps if you are rusty.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Edge (location).** The place where data is made or used, away from the central servers, such as a shop, a ship or a pumping station. New in this lesson.
- **Capture time.** The moment a measurement was taken. It differs from the moment it arrived. New in this lesson.
- **Local outbox.** A table on the device that holds each reading until the center confirms it has been stored. New in this lesson.
- **Boot number.** A number that goes up by one each time the device starts, so that a restarted counter cannot repeat an old identity. New in this lesson.
- **Acknowledgement.** A reply that says "I have taken responsibility for this message". Taught in [INT-04](../INT-04/README.md).
- **Backlog.** The work that has arrived and is not yet finished. Taught in [INT-04](../INT-04/README.md).
- **Durable.** Stored so that it survives a crash or a restart. Taught in [SYS-02](../SYS-02/README.md).

**Ready check**

<details>
<summary>1. Batch <code>night-7</code> was loaded yesterday. Today the same file arrives again. What should the importer do, and what if the contents differ?</summary>

The same contents under the same name are a repeat: change nothing and say so. Different contents under the same name are a conflict: stop and ask a person. This lesson uses the same rule for single readings. If that was unfamiliar, reread the [worked example in INT-06](../INT-06/README.md#worked-example).

</details>

<details>
<summary>2. A restored log holds entries 1, 2, 3, 5 and 6, and entry 6 was written a minute ago. Is the log up to date?</summary>

It is recent and it is incomplete. The newest entry says nothing about number 4. Freshness and completeness are two questions. If you said yes, reread [How it works in OPS-07](../OPS-07/README.md#how-it-works).

</details>

**Pick your path.** New to remote sites: read in order. Know how an outbox and a unique key work together: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Think of someone on a long walk who writes postcards. There is no mailbox in the hills, so she writes one each evening and keeps them in her bag. In the next town she mails them all. You receive ten cards on one day. The newest was written yesterday and the oldest ten days ago. The date on each card tells you when it was true. The day it reached you does not.

A disconnected device works the same way. It can save readings locally and upload them later. An acknowledgement confirms that the receiver has stored a reading. The **capture time** tells you when the measurement happened. These two facts answer different questions. Suppose a truck records its location at noon and uploads it at 12:20. The upload succeeded just now, but the position is twenty minutes old. A dispatcher needs the age of the measurement before treating that location as current.

Decide what the device promises before you size its storage. The promise depends on what people do with the data.

| What people do with it | What the device must keep | What may be thrown away |
| --- | --- | --- |
| Look at a map of current positions | The newest position | Older unsent positions |
| Prove that food stayed cold | Every reading | Nothing, until the center has it |

A temperature that rose for five minutes and then returned to normal is exactly what the second user needs to see. The latest reading would hide it. That promise needs four things: readings saved on disk before they are sent, an identity that stays the same across restarts, a warning before storage runs out, and a reliable clock.

A customer cares because the worst failure here is quiet. A screen that shows 3 °C from two hours ago looks just like a screen that shows 3 °C now. People act on it, and nobody finds out until the fish has spoiled.

## Scenario

Ullsmoor Smokehouse keeps fish in a cold room on a remote harbor. A temperature logger there records a reading every second. The control room is in a town 80 km away. One afternoon the network disappears for 30 minutes.

The duty manager says: "During the last outage the screen stayed green. We thought all was well. I need an honest alarm while we are blind, and afterward I need the full history, in order, for the food inspector." You succeed when the screen admits it is out of date as soon as its newest reading is more than 90 seconds old, no reading is missing or doubled at the end, and the manager can tell when it is safe to trust the screen again.

A place like this is called the **edge**: where the data is made, away from the central servers. Nobody there can fix a computer.

### How it works

#### Step 1. Save first, send second

If the logger sends a reading and forgets it, an outage loses it. So it writes each reading to a table on its own disk, and commits it, before it tries to send anything. To commit is to make a change permanent in the database. That table is the **local outbox**. A reading leaves it only when the center confirms that it has stored a durable copy.

```mermaid
flowchart TD
    A[Capture reading] --> B[Commit local outbox]
    B --> C[Send oldest pending event]
    C --> D[Store by site and sequence]
    D -->|Acknowledged| E[Remove local copy]
    D -->|Reply lost| C
```

The diagram shows one reading. It is captured and committed to the local outbox. The logger sends the oldest pending reading, and the center stores it under its site and sequence number. If the acknowledgement arrives, the local copy is removed. If the reply is lost, the same reading is sent again.

[SYS-02](../SYS-02/README.md) teaches the same pattern under the name transactional outbox. Here the two sides are a small device and a distant server, and the gap between them can last for days.

#### Step 2. Give every reading a name that never repeats

A lost reply leaves the logger unsure. Did the reading arrive? It cannot know, so it must send again, and the center must recognize the repeat. A site name and a sequence number do that: `A, 57`. The center refuses to store the same pair twice.

The sequence number has a trap. Suppose the counter lives in memory. The logger restarts after a power cut and counts from 1 again. The center already holds `A, 1` from this morning. It treats the new reading as a repeat, throws it away and replies "stored". No error appears anywhere.

There are two repairs. Save the next number on disk with each reading. Or add a **boot number**, saved on disk and raised by one at every start, so that the new reading is `A, boot 2, 1`. Some teams call this a device generation.

#### Step 3. Work out how much storage you need

Multiply the rate, the size and the longest outage you plan for. At one reading per second and 1,000 bytes each:

| Outage | Readings | Raw size |
| --- | --- | --- |
| 30 minutes | 1 × 1,800 = 1,800 | 1.8 MB |
| 1 day | 1 × 86,400 = 86,400 | 86.4 MB |
| A long weekend, 60 hours | 1 × 216,000 = 216,000 | 216 MB |

Then add room. A database also stores an index, which is its lookup list, and a log of recent changes, so measure the real bytes per reading on the real device. Convert free space into time, because time is what an operator can act on. Suppose 500 MB is free and each reading really takes 1,250 bytes. 500,000,000 ÷ 1,250 = 400,000 seconds, which is about 4 days and 15 hours.

Decide in advance what happens when the disk is full. There are only three answers: refuse new readings, delete the oldest, or keep a summary. For a record that an inspector will read, refuse loudly and warn long before.

#### Step 4. Expect to catch up slowly

When the link returns, new readings keep coming. Only the spare capacity shrinks the **backlog**. Take a different logger that makes 3 readings per second. After a 10-minute outage it holds 3 × 600 = 1,800. The link can send 8 per second. Three of those keep up with new readings, so 5 per second come off the backlog. 1,800 ÷ 5 = 360 seconds, or 6 minutes.

```mermaid
xychart-beta
    title "Fictional backlog during and after a 10 minute outage"
    x-axis "Minutes since the link failed" [0, 2, 4, 6, 8, 10, 12, 14, 16]
    y-axis "Readings waiting" 0 --> 2000
    line [0, 360, 720, 1080, 1440, 1800, 1200, 600, 0]
```

The chart rises by 360 every two minutes to 1,800 at minute 10. Then the link returns and it falls by 600 every two minutes, reaching zero at minute 16.

If the link is no faster than the logger, the backlog never shrinks. Find that out on paper, before the visit.

#### Step 5. Tell people two things: how old, and how complete

The center can compute both from what it has stored.

- **Age** is the time now minus the newest capture time. Compare it with a limit you agreed, here 90 seconds.
- **Gaps** are sequence numbers missing between those that arrived.

| Newest reading | Gaps | What the screen should say |
| --- | --- | --- |
| Older than 90 seconds, or none at all | Unknown | "Stale. Last reading 14:02. Call the site." |
| Within 90 seconds | Some | "Current reading 3 °C. History is still arriving." |
| Within 90 seconds | None | "Current" |

The word "unknown" in the first row matters. During an outage the center cannot see a gap, because it has no later number to compare with. Zero known gaps is no comfort while the screen is stale.

> [!WARNING]
> A quiet alarm needs its own check. The logger cannot report that it is cut off. The center has to notice the silence and raise the alarm itself.

#### Step 6. Know which clock you trust

Capture time comes from the device’s clock. A small device may start with the wrong date after a power cut, until it reaches a time server. Keep the sequence number, which gives the order even when the clock is wrong. Store the arrival time as well. A reading that claims to be from tomorrow, or from 1970, then stands out.

## Worked example

Site A is the smokehouse. The logger makes one reading each second for 30 minutes with no network. Then the link returns. The very first acknowledgement gets lost.

Before you read on, predict two numbers: how many send attempts there will be, and how many readings the center will hold.

1. **Size the backlog.** At one reading per second the backlog is 1,800 rows. At 1,000 bytes each this is 1.8 MB before indexes and logs. Reserve room for a longer outage and define what happens if the disk fills.
2. **Replay it.** Two SQLite tables in memory stand for the separate local and remote stores. Follow the attempts.

| Attempt | Sends | What the center does | Reply | Left in the outbox |
| --- | --- | --- | --- | --- |
| 1 | A, 0 | Stores it. 1 row | Lost | 1,800 |
| 2 | A, 0 | Sees the same key. Still 1 row | Arrives | 1,799 |
| 3 | A, 1 | Stores it. 2 rows | Arrives | 1,798 |
| ... | | | | |
| 1,801 | A, 1799 | Stores it. 1,800 rows | Arrives | 0 |

The unique key prevents a second copy, so 1,801 attempts store 1,800 readings.

3. **Check the alarm.** Readings 0 through 1,799 were captured at seconds 1 through 1,800. The last capture the center knew before the outage was at second 0.

| Moment | Newest capture known | Age | Alarm |
| --- | --- | --- | --- |
| Second 90 | 0 | 90 | Off, exactly at the limit |
| Second 91 | 0 | 91 | On |
| Second 1,800, before replay | 0 | 1,800 | On |
| Second 1,800, after instant replay | 1,800 | 0 | Off |

```mermaid
sequenceDiagram
    participant L as Logger
    participant C as Center
    participant O as Control room
    C->>O: Stale from second 91
    L->>C: Reading 0
    C--xL: Acknowledgement lost
    L->>C: Reading 0 again
    C-->>L: Already stored
    L->>C: Readings 1 to 1799
    C-->>L: Stored
    C->>O: Current, no gaps
```

The diagram shows the center telling the control room at second 91 that its data is stale. When the link returns, the logger sends reading 0 and the acknowledgement is lost. It sends reading 0 again and learns that the reading is already stored. The other 1,799 follow. Only then does the center report that the data is current with no gaps.

Compare counts, order and the oldest pending reading. Replay takes no simulated time until the practice exercise. A real installation needs durable disks and independent failure tests.

This is the Python and SQL you may not have met.

| Code | What it means |
| --- | --- |
| `with closing(sqlite3.connect(":memory:")) as db:` | Open a database in memory and close it at the end, even after an error |
| `db.executemany("... (?)", [(n,) for n in range(1800)])` | Run the insert once for each of the 1,800 values. `(n,)` is a group of one |
| `db.execute("SELECT MIN(seq) ...").fetchone()[0]` | The smallest number in the table, or `None` when the table is empty |
| `while (item := ...) is not None:` | Fetch a value, name it `item` and repeat until there is none |
| `ON CONFLICT DO NOTHING` | If the key exists already, leave the stored row alone and raise no error |
| `with db:` | One transaction. Save everything in the block, or nothing if an error occurs |
| `continue` | Skip the rest of this pass and start the next one. Here it leaves the row in the outbox, because the reply was lost |
| `ORDER BY rowid` | The order in which SQLite stored the rows |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Using the arrival time as the age of a reading | A replayed reading from two hours ago makes the screen look current | Compute age from the capture time |
| Removing the local copy after sending | A lost message is gone for good | Remove it after the center confirms a stored copy |
| Restarting the counter at 1 | New readings are discarded as repeats, and nobody is told | Save the counter on disk or add a boot number |
| Sizing the disk from the size of the readings alone | It fills sooner than the plan said | Measure real bytes per reading and warn in hours left |
| Clearing the alarm when the link returns | The backlog is still hiding the last half hour | Clear it from the newest capture time, and report gaps separately |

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

### 1. Basic · Explain the extra attempt

Why does the example show one more send attempt than stored readings?

<details>
<summary>Check your reasoning</summary>

The first acknowledgement was lost after the receiver stored the reading. A second send reused the same site and sequence number, so the uniqueness rule prevented a second row.

</details>

### 2. Intermediate · Estimate catch-up time

Allow ten minutes.

1. Keep recording one reading per second after reconnection. With room to send four per second, calculate how fast the total queue shrinks and how long until a backlog of 1,800 clears. Ignore retries.
2. Repeat for a link that can send only one reading per second. Use `stale` with capture times 90 and 91 seconds old to test the alarm boundary.
3. Write two lines for the control room. State when to display a stale-data warning and how an operator verifies recovery, including any missing sequence numbers.

<details>
<summary>Check your work</summary>

The net drain is three per second, so recovery takes 600 seconds ignoring overhead. At one per second the backlog never shrinks.

At exactly 90 seconds the example still reports fresh, and at 91 it reports stale. Missing capture time also triggers the alarm. Use the capture time of the latest stored reading, even during a busy replay.

Two lines that work:

- "Site A is stale. Its newest reading is from 14:02. Older readings are being replayed. Do not treat the number on screen as the temperature now."
- "Site A has recovered when its newest reading is within 90 seconds and no sequence number is missing. Until both are true, the history is incomplete."

A recent reading with gaps is safe to use as the temperature now, and unsafe to use as the full record. Track missing telemetry separately from a healthy temperature.

</details>

### 3. Advanced · Choose what to send first, and survive a restart

Allow 60 minutes. Use only the Python standard library.

Skerrivane runs a remote weather station. It takes one reading per second. The link is down for the first 20 minutes, then carries 3 readings per second. The harbor wants to know the wind now. The insurer wants the whole history. The station’s engineer mentions that the device restarted during the outage.

**Part A. The order.** Simulate 2,400 seconds with an outbox and a center table, both in SQLite. Compare two ways to use the 3 sends per second:

- **Oldest first.** Send the three oldest readings.
- **Live first.** Send the newest reading, then the two oldest.

For each, print how long after reconnection the center’s newest reading is within 90 seconds, and how long until the outbox first empties. Predict both before you run it.

**Part B. The status.** Write `status(db, now)`, which uses only the center’s table. It returns `stale`, `catching up` or `current`, with the number of known gaps. Print it at seconds 1,200, 1,201, 1,700 and 1,800 for both orders.

**Part C. The restart.** At second 700 the station restarts and its counter goes back to 1. Run the live-first order twice, once without a boot number in the key and once with it. Print how many readings were taken, stored and lost.

Hand in the program, its output and three sentences for the harbor master: which order you would ship and why, what the screen shows during catch-up, and what the restart would have cost.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. These lines may look new.

| Code | What it means |
| --- | --- |
| `def run(live_first, restart_at=None, ...)` | Values after `=` are defaults. A call that leaves them out gets those |
| `SELECT ... FROM (SELECT ... GROUP BY boot)` | A query inside a query. The inner one makes a small table with one row for each boot, and the outer one adds it up |
| `ORDER BY id DESC LIMIT 1` | Sort from the highest number down and keep one row, the newest |
| `(now, *status(db, now))` | One group holding `now` and then both results of `status` |
| `stored, *_ = run(...)` | Keep the first result and ignore the rest |
| `for row, *reading in batch` | The first value goes to `row`. The others go to a list named `reading` |
| `boot += count_boots` | In a sum, `True` counts as 1 and `False` as 0 |
| `MAX(seq) AS top, COUNT(*) AS n` | The highest number and how many arrived, named `top` and `n`. The difference is what is missing |
| `TOTAL(...)` | SQLite’s sum. It gives 0 for an empty table, where `SUM` gives nothing |

```python
import sqlite3
from contextlib import closing

OUTAGE, SEND, LIMIT, END = 1_200, 3, 90, 2_400

def status(db, now):
    """What the control room sees. It uses only what the center has stored."""
    newest = db.execute("SELECT MAX(taken) FROM center").fetchone()[0]
    missing = db.execute("""SELECT TOTAL(top - n) FROM
        (SELECT MAX(seq) AS top, COUNT(*) AS n FROM center GROUP BY boot)""").fetchone()[0]
    if newest is None or now - newest > LIMIT:
        return "stale", int(missing)
    return ("catching up" if missing else "current"), int(missing)

def run(live_first, restart_at=None, count_boots=True, watch=()):
    seen, first_fresh, first_empty = [], None, None
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE outbox(id INTEGER PRIMARY KEY, boot INT, seq INT, taken INT)")
        db.execute("CREATE TABLE center(boot INT, seq INT, taken INT, UNIQUE(boot, seq))")
        boot, seq = 1, 0
        for now in range(1, END + 1):
            if now == restart_at:
                seq = 0                                   # the counter was only in memory
                boot += count_boots
            seq += 1
            db.execute("INSERT INTO outbox(boot, seq, taken) VALUES (?,?,?)", (boot, seq, now))
            if now > OUTAGE:
                oldest = "SELECT id, boot, seq, taken FROM outbox ORDER BY id LIMIT ?"
                newest = "SELECT id, boot, seq, taken FROM outbox ORDER BY id DESC LIMIT 1"
                batch = db.execute(newest).fetchall() if live_first else []
                batch += db.execute(oldest, (SEND - len(batch),)).fetchall()
                for row, *reading in batch:
                    db.execute("INSERT INTO center VALUES (?,?,?) ON CONFLICT DO NOTHING", reading)
                    db.execute("DELETE FROM outbox WHERE id = ?", (row,))   # acknowledged
                if first_fresh is None and status(db, now)[0] != "stale":
                    first_fresh = now - OUTAGE
                if first_empty is None and not db.execute("SELECT 1 FROM outbox").fetchone():
                    first_empty = now - OUTAGE
            if now in watch:
                seen.append((now, *status(db, now)))
        stored = db.execute("SELECT COUNT(*) FROM center").fetchone()[0]
    return stored, first_fresh, first_empty, seen

for name, live_first in (("oldest first", False), ("live first", True)):
    stored, fresh, empty, seen = run(live_first, watch=(1_200, 1_201, 1_700, 1_800))
    print(f"{name}: stored {stored}, screen fresh after {fresh} s, queue empty after {empty} s")
    for line in seen:
        print("   ", *line)
for count_boots in (False, True):
    stored, *_ = run(True, restart_at=700, count_boots=count_boots)
    print(f"restart at 700, boot number {count_boots}: taken {END}, stored {stored}, lost {END - stored}")
```

```text
oldest first: stored 2400, screen fresh after 555 s, queue empty after 600 s
    1200 stale 0
    1201 stale 0
    1700 stale 0
    1800 current 0
live first: stored 2400, screen fresh after 1 s, queue empty after 600 s
    1200 stale 0
    1201 catching up 1198
    1700 catching up 200
    1800 current 0
restart at 700, boot number False: taken 2400, stored 1701, lost 699
restart at 700, boot number True: taken 2400, stored 2400, lost 0
```

- **Both orders finish at 600 seconds.** The backlog is 1,200 and shrinks by 3 − 1 = 2 per second. The order of sending cannot change that.
- **Oldest first keeps the screen stale for 555 seconds.** The newest stored reading is as old as the backlog is long. After 555 seconds, 1,200 − 2 × 555 = 90 readings wait, so the age is 90.
- **Live first is fresh after one second.** It also shows 1,198 gaps, because numbers 1, 2 and 1,201 have arrived. The screen must say so. Without the gap count, "fresh" would hide twenty minutes of wind.
- **Zero gaps while stale.** At second 1,200 the center knows of no gap, because nothing later has arrived. That zero is ignorance.
- **The restart loses 699 readings.** The station took 699 readings before the restart, using numbers 1 to 699. The new ones reuse those numbers. For each clash the center keeps whichever came first and still says "stored". Both ends report success.

A reviewer would ask what the center does when the same key arrives with a different capture time. It should raise a conflict, as INT-06 did, and that alone would have exposed the restart. They would also ask about the end of a finished boot. If its last readings have not arrived, the center cannot see that gap. Have the device send the final number of the previous boot after each start.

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

## Handoff

Tell the duty manager what the screen now promises. It says "stale" once the newest reading is more than 90 seconds old, whatever the reason. After an outage it says "current" only when the newest reading is recent and no number is missing. In the simulation, a 30-minute outage lost nothing and doubled nothing. The real disk and the device’s clock are still untested. Nobody has cut the power to see what survives.

The field operator records last sequence and disk use before restart and verifies fresh readings after catch-up. The duty manager owns the 90-second limit and the phone call to the site when the alarm sounds.

## Go deeper

Optional. About 15 minutes to read. The project task adds about two hours.

### In the field

**Read what your tool does when the queue is old or full.** Products provide an outbox, and each has its own limits. These come from their documentation, read in December 2026.

| Product | What to look for |
| --- | --- |
| [Azure IoT Edge](https://learn.microsoft.com/en-us/azure/iot-edge/offline-capabilities) | A waiting message expires after two hours unless you raise the time to live. A cleanup task removes expired messages |
| [AWS IoT Greengrass stream manager](https://github.com/aws-greengrass/aws-greengrass-stream-manager-sdk-python/blob/main/stream_manager/data/__init__.py) | 256 MB per stream by default. You must choose: reject new data or overwrite the oldest |
| [Eclipse Mosquitto](https://mosquitto.org/man/mosquitto-conf-5.html), a message broker | It queues up to 1,000 messages for each client that needs them confirmed, unless you change the limit |

A long weekend breaks the first default. A default is somebody else’s guess about your outage. Set each value yourself, then test it with the longest outage you promised to survive.

**A green portal can be wrong.** The Azure page adds that a device’s status in the portal can stay "200 OK" while the device has no internet connection, because it cannot report the change. That is the duty manager’s complaint.

**"Saved" has levels.** SQLite’s [documentation](https://www.sqlite.org/pragma.html#pragma_synchronous) says a committed transaction survives a crash of the program in every mode. Surviving a power cut depends on the `synchronous` and journal settings. SQLite can write each change to a separate file first, called a write-ahead log. In that mode `NORMAL` may lose the last commits in a power cut, and `FULL` forces every commit to the disk. Safer settings write to the disk more often, and some USB flash sticks say they have saved data when they have not. This lesson’s programs were never tested with a real power cut. Test your own device by pulling its plug.

**Clocks can be missing altogether.** The [Bundle Protocol](https://www.rfc-editor.org/rfc/rfc9171.html), a standard for networks with long gaps such as space links, identifies data by its source, its creation time and a counter. For a node without an accurate clock it recommends a creation time of zero and a counter that is never reset.

**Team habits.**

- Watch free space, memory and backlog for every site, with an alarm on the trend.
- Give each device its own credential, so that one stolen box can be cut off alone. Encrypt its disk.
- Send updates to one site first. Make sure a device can return to the previous version with no network.
- Write the instructions for the person who is really there: which light, which cable, whom to call.
- Rehearse with a device that has run for weeks. A clean one hides slow problems.

**Where this lesson’s version breaks.** One sender and one table are easy. Real sites send photos beside readings, share the link with other systems and pay for data. Settings also have to travel the other way, and may meet a device that was changed by hand.

### A real case

NASA’s rover Spirit landed on Mars in January 2004. On 21 January, its 18th Martian day, contact became patchy and normal work stopped. Two of the engineers, Glenn Reeves and Tracy Neilson, wrote [an account of what went wrong](https://www.cs.princeton.edu/courses/archive/spr08/cos333/mars.rover.pdf).

Spirit saved its data as files in flash storage, the kind of memory used in a memory card. That worked much like an outbox, and the rover sent the files when it could. The software kept a list of those files in the computer’s working memory. Deleting a file freed its space in flash, and its entry stayed in the list. A new file could reuse an old entry, but the list never shrank. One day it needed more memory than was left. A task froze, and a safety check restarted the computer. On starting, the computer rebuilt the list from flash, ran out of memory and restarted again.

Three Martian days later the team got a command through that told the rover to start without using its flash storage. The idea for that mode came from an earlier mission, Mars Pathfinder. The authors write that without it the mission may well have been lost. The team could now investigate and clean up, and Spirit was back to normal on its 32nd Martian day.

The authors say the developers had believed total capacity was the only limit on the storage. The tests on Earth had used fewer files than the rover did. The shrinking memory was visible in data from one test, and nobody had analyzed it. Afterward the team watched free memory and agreed to stop activities below a set limit. They also deleted received data within 24 hours, down from 48.

Three habits follow for any remote site. Measure every resource that grows, and look at the trend. Test for as long as the device will really run, or say plainly that you could not. The authors judged that a long enough test would not have fitted their schedule. And build a way to start with the clever part switched off, because nobody can walk over and press the button.

### Project task

Build a small outbox that survives lost replies, a crash and a full disk on your own computer. It takes about two hours. Eskmere Fish Farm measures the oxygen in its ponds. It prepares you for [CAP-03](../CAP-03/README.md), which shows two depots to a dispatcher. Here you work one level lower, with two separate programs, real files and a program that really crashes.

Write `center.py` and `depot.py` in an empty folder. Do not name a file `site.py`, because Python has a module of that name. `center.py` uses [`http.server`](https://docs.python.org/3/library/http.server.html) on `127.0.0.1`, port 8765, and stores readings in `center.db` under the key boot and sequence number. It replies 200 only after its commit, and 409 if the key exists with different contents. `depot.py` keeps its outbox in `depot.db`. One turn of its loop stands for one second, so nothing has to wait. Run `center.py` in a second terminal. Before each step, stop it with Ctrl+C, delete both `.db` files and start it again. Windows refuses to delete a file that a program has open.

[INT-01](../INT-01/README.md) explains requests, replies and status codes. This is the Python you will need.

| Code | What it means |
| --- | --- |
| `class Handler(BaseHTTPRequestHandler):` with `def do_POST(self):` | Your center. The server calls `do_POST` once for each request |
| `self.rfile.read(int(self.headers["Content-Length"]))` | The bytes of the request. `json.loads` turns them into a dictionary |
| `self.send_response(200)` then `self.end_headers()` | Send the reply |
| `HTTPServer(("127.0.0.1", 8765), Handler).serve_forever()` | Start the center and keep it running |
| `Request(url, data=json.dumps(r).encode(), method="POST")` | Prepare a request that carries the reading `r`. `urlopen(request, timeout=5)` sends it. Both come from `urllib.request` |
| `except urllib.error.HTTPError as reply:` | The center answered with an error status such as 409, held in `reply.code` |
| `except OSError:` | No usable reply came back. Python counts `HTTPError` as a kind of `OSError`, so write the `HTTPError` lines first |
| `parser.add_argument("--link-from", type=int, default=0)` | An option typed after the file name, read with the `argparse` module. The value arrives as `args.link_from` |
| `os._exit(1)` | Stop the program at once, with no tidying up |

1. **Build the basic version.** Each turn, save one reading in its own transaction, with `zeroblob(1000)` in an extra column. That is 1,000 empty bytes, which gives the row a realistic size. Once the turn number is above `--link-from`, send up to four of the oldest readings. Delete each one after a 200. Add `center.py report`, which prints the count for each boot, missing sequence numbers and missing capture seconds as ranges, and the newest capture.
   *Acceptance check:* run 400 turns with the link from 300. The outbox holds 300 when the link opens and first empties at turn 400, because 300 ÷ (4 − 1) = 100. The report shows 400 stored and nothing missing.
2. **Break it.** Plant three failures.
   - *Lost replies.* Make the center count its requests. On every seventh one, commit and then `return` before `send_response`. The depot sees an `OSError`. Keep the row and send it again later.
   - *A crash.* Keep a boot number in `depot.db` and raise it at each start. Add `--crash-at`, which calls `os._exit(1)` after the `INSERT` and before the `COMMIT`. Run 300 turns with `--link-from 300 --crash-at 200`. Then run 300 more with `--start 201 --link-from 300`.
   - *A lost identity.* Now delete only `depot.db`, as if someone had replaced the box, and leave the center running. Run 20 turns with `--start 501 --link-from 500`. The boot number is 1 again, so new readings reuse old keys. The center answers 409. Mark those rows as a conflict, print a warning, keep them and go on.

   *Acceptance check after the crash:* the report shows 199 readings from boot 1 and 300 from boot 2. No sequence number is missing. The capture times show that second 200 is missing. Explain why only the clock reveals it. The number of attempts equals the rows deleted from the outbox plus the replies lost. Two trial programs needed 582 and 581 attempts for 499 readings. In the second, the very last reply was lost, so one row was still waiting although the center already had it.
   *Acceptance check after the lost identity:* the report has not changed. The depot holds 20 rows marked as a conflict, and the center has overwritten nothing. Now delete `depot.db`, remove your `HTTPError` lines and repeat that run. The four oldest rows are sent again and again, nothing behind them moves, and nobody is told. Write down how a replaced box should get a safe boot number.
3. **Harden it.** Give the disk a limit. Run `PRAGMA max_page_count = 150` each time you open `depot.db`, since the setting is not stored in the file. A `PRAGMA` is an SQLite command that reads or changes a setting. A page here is a block of 4,096 bytes. When the file is full, SQLite raises `OperationalError: database or disk is full`. Refuse the reading, let it use up its sequence number, and carry on. Print a warning when the used pages, `page_count` minus `freelist_count`, pass 75%. Run 900 turns with the link from 600 and no lost replies.
   *Acceptance check:* the warning comes at least 100 turns before the first refusal. No unsent reading is deleted. Recording starts again by itself within a few turns of the link returning. The report’s missing numbers are exactly the readings that were refused, and stored plus refused makes 900. The turn at which the file fills depends on your columns. Four trial programs first refused at turns 433, 442, 585 and 593. The first two fitted three readings on a page and the others fitted four. A few bytes per reading made the difference, which is why Step 3 of the lesson says to measure.
   *Then write two lines for the farm manager at turn 599:* one for the control room screen and one for the display on the box itself. Decide which program can know each fact. Here is a pair to compare with. Control room: "No reading has arrived yet. The oxygen level is unknown. Measure it by hand." Box: "Storage is full. No reading saved since turn 584." The center cannot know that the disk is full until the link returns, so the box needs a light or a screen of its own.

`os._exit` stops a program while the computer keeps running. It does not imitate a power cut, where data that the program believed was saved can disappear. That test needs a spare device and a plug to pull. Until someone has done it, list it as untested in your handoff.

### Keep learning

- [Delay and disruption tolerant networking](https://www.nasa.gov/communicating-with-missions/delay-disruption-tolerant-networking/) from NASA. A short, clear page on storing data until the next link appears. Suits a Basic reader.
- [MQTT Essentials, part 6](https://www.hivemq.com/blog/mqtt-essentials-part-6-mqtt-quality-of-service-levels/) from HiveMQ. Explains three levels of delivery promise in a protocol used by many devices, and why "at least once" brings duplicates. Suits an Intermediate reader.
- [Offline capabilities of IoT Edge](https://learn.microsoft.com/en-us/azure/iot-edge/offline-capabilities) from Microsoft. Read what continues without a link and what waits. Suits an Intermediate reader.
- [How To Corrupt An SQLite Database File](https://www.sqlite.org/howtocorrupt.html). Read the parts on sync and flash memory before you trust a cheap storage card. Suits an Advanced reader.
- [The Mars Rover Spirit FLASH Anomaly](https://www.cs.princeton.edu/courses/archive/spr08/cos333/mars.rover.pdf). Read section 5, where each contributing factor ends in a lesson. Suits an Advanced reader.

## Sources

- [RabbitMQ reliability guide](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/reliability.md) explains redelivery and idempotent consumption.
- [Acknowledgments and confirms](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/confirms.md) distinguishes producer and consumer confirmations. The example uses an application-level acknowledgement.
- [Azure IoT Edge environment settings](https://github.com/Azure/iotedge/blob/main/doc/EnvironmentVariables.md) shows how message expiry and storage cleanup can affect a disconnected deployment. The [offline page](https://learn.microsoft.com/en-us/azure/iot-edge/offline-capabilities) gives the two-hour default and the note about the portal.
- [Greengrass stream manager definitions](https://github.com/aws-greengrass/aws-greengrass-stream-manager-sdk-python/blob/main/stream_manager/data/__init__.py) document the size limit and the two choices for a full stream.
- [Mosquitto configuration](https://mosquitto.org/man/mosquitto-conf-5.html) documents `max_queued_messages`.
- [SQLite PRAGMA reference](https://www.sqlite.org/pragma.html) supports the statements on `synchronous` and `max_page_count`.
- [RFC 9171, Bundle Protocol Version 7](https://www.rfc-editor.org/rfc/rfc9171.html) supports the paragraph on nodes without clocks.
- Reeves and Neilson, [The Mars Rover Spirit FLASH Anomaly](https://www.cs.princeton.edu/courses/archive/spr08/cos333/mars.rover.pdf), IEEE Aerospace Conference, 2005, is the real case. Opened 25 December 2026.

---

[← Multimodal document processing](../SPC-04/README.md) · [Specialist systems](../../topics/SPC.md) · [Choose another topic →](../../README.md#learn-by-topic)
