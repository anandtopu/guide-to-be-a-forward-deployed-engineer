# CAP-03 · Reliable remote-site telemetry

[Home](../../README.md) / [Portfolio projects](../../topics/CAP.md) / Lesson 3 of 5

**265 minutes** · Advanced · Project · Python 3.10+ for the example · Builds on [SPC-05](../SPC-05/README.md), [FLD-04](../FLD-04/README.md)

**Goal.** Simulate a depot outage, calculate catch-up time and show dispatch when the readings can be trusted.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a project in three milestones. Plan it over three or four sittings. You need Python 3.10 or later, which includes SQLite, and nothing else. Time is simulated, so half an hour of outage runs in a moment. Every company, person and temperature here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Save a reading before sending it, and remove it only after the center confirms it. [SPC-05](../SPC-05/README.md#how-it-works) teaches this.
- Write a runbook step with an action, an expected result and a next move. [FLD-04](../FLD-04/README.md#worked-example) teaches this.
- Read a Python function with a loop and a dictionary. [ENG-02](../ENG-02/README.md#how-it-works) explains both.

**What you need first**

| Milestone | Skill it uses | Lesson that teaches it |
| --- | --- | --- |
| 1. Small working version | Age against capture time, drain rate | [SPC-05](../SPC-05/README.md) |
| 2. Full brief | SQLite from Python: `with db:`, `?`, `fetchone` | [SPC-05](../SPC-05/README.md#worked-example) |
| | Uniqueness constraint and commit | [DAT-03](../DAT-03/README.md) |
| | Runbook, drill, finishing unaided | [FLD-04](../FLD-04/README.md) |
| 3. Hardened and defended | Boot number | [SPC-05](../SPC-05/README.md) |
| | Tests with `unittest` | [ENG-05](../ENG-05/README.md) |

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Late reading.** A reading that the depot has taken and the center has not received yet. It will arrive. New in this lesson.
- **Unrecorded time.** A stretch in which the recorder took no reading at all. No replay can fill it. New in this lesson.
- **Capture time.** The moment a measurement was taken. Taught in [SPC-05](../SPC-05/README.md).
- **Local outbox.** A table on the device that holds each reading until the center confirms it. Taught in [SPC-05](../SPC-05/README.md).
- **Boot number.** A number that goes up each time the device starts, so a restarted counter cannot repeat an old identity. Taught in [SPC-05](../SPC-05/README.md).
- **Runbook.** A written procedure for one task, with an expected result for each step. Taught in [FLD-04](../FLD-04/README.md).

**Ready check**

<details>
<summary>1. A reading taken at 09:00 is stored by the center at 09:12. It is now 09:13. How old is it?</summary>

Thirteen minutes. Age runs from the capture time. The arrival one minute ago says nothing about how warm the room is now. If you said one minute, reread the [key idea in SPC-05](../SPC-05/README.md#key-idea).

</details>

<details>
<summary>2. A runbook step says "Check that East has recovered." What is missing?</summary>

What to look at, the value to expect and what to do if you see something else. A stranger cannot follow it. If that was new, reread the [key idea in FLD-04](../FLD-04/README.md#key-idea).

</details>

**Pick your path.** New to projects: read in order. Comfortable with an outbox: skim to the [worked example](#worked-example), then build. Experienced: read the brief under Scenario and go straight to the milestones in [Practice](#practice).

## Key idea

**Freshness** measures the age of the newest reading. **Completeness** asks whether all expected readings arrived. At second 5, a depot has reported readings 1, 2, 4 and 5. The latest reading is current, but the gap at 3 may hide the highest temperature of the day. Your display needs both signals.

Record three details alongside each temperature measurement. The **site** identifies the source, the **sequence** shows the order within that source, and the **capture time** says when the measurement happened. Keep the arrival time at the receiver separately. A reading taken at 09:00 and uploaded at 09:12 is twelve minutes old when it arrives, even if the transfer took a fraction of a second.

Think of a neighbor who sends you a photo of your plants each day. Today’s photo shows how they look now. If Tuesday’s is missing, it may still be in the mail, or nobody may have taken it.

| What dispatch sees | What it means | What to do |
| --- | --- | --- |
| Newest reading is too old | Nobody knows the temperature now | Phone the depot and read the thermometer |
| Newest is recent, some are late | The present is known, the past is not settled | Wait, and call no figure final |
| Newest is recent, none late, a stretch was never recorded | Nothing more will arrive | Ask the site what happened then |
| Newest is recent and nothing is missing | Freshness and completeness both hold | Resume normal work |

In the worked example, sequence and capture second coincide. In the field, a device may reboot, skip a measurement or have a drifting clock. Keep both fields so you can investigate each failure.

A customer cares because the false all-clear is the expensive one. A stale screen costs a phone call. A green screen that hides twenty warm minutes costs a load of food, and somebody’s trust in every later green.

## Scenario

A fleet operator monitors two depots. Each sends one temperature reading per second. At time zero, East loses connectivity for 30 minutes. West stays online. Dispatch must know when East is stale and when to trust it again.

Thornwick Chilled Transport moves food between two cold depots. Yusra Halloran runs dispatch. She says: "Last time East dropped off, someone told me it was back, and I sent two trucks. An hour later we learned that a door had stood open. Do not tell me the link is up. Tell me when I can believe the number, and give my night shift a page they can follow without you."

| Part of the brief | What it means for you |
| --- | --- |
| Link | East and West can each send four readings per second when connected |
| Limit | A site is stale when its newest reading is more than 90 seconds old. Yusra chose the limit |
| Success | **No missing or duplicated readings** at the end, and a visible stale status during the outage |
| The question behind it | "What was the highest temperature?" must be marked as final or not final |
| Deliverables | A replayable simulation, a capacity calculation, an incident timeline and a runbook |
| Out of scope | Real sensors, changing the cooling, deciding whether food is safe |
| People | Yusra decides when automated monitoring resumes. Teodor Ilves keeps the East depot and can reach the recorder |

The customer’s food safety team decides what a warm spell means for the goods. Your job is to make sure they hear about it.

### How it works

#### One reading, from recorder to screen

```mermaid
flowchart TD
    A[Timestamp each reading at its source] --> B[Append to local queue]
    B --> C{Link available?}
    C -->|No| D[Retain readings and flag staleness]
    C -->|Yes| E[Send oldest first and retry on lost receipt]
    E --> F[Store by site plus sequence]
    F --> G[Verify latest capture time and gaps]
```

Each reading gets its capture time at the depot and joins the local queue. With no link it stays there and the center flags the site as stale. With a link the oldest reading goes first, and it is sent again if the receipt is lost. The center stores it under its site and sequence number, then checks the newest capture time and the gaps.

#### Three states for one site

```mermaid
stateDiagram-v2
    [*] --> Stale
    Stale --> Catching_up: newest within 90 seconds
    Catching_up --> Current: no reading is late
    Current --> Catching_up: a gap appears
    Current --> Stale: newest passes 90 seconds
    Catching_up --> Stale: newest passes 90 seconds
```

A site starts as Stale, because nothing is known yet. It moves to Catching up when its newest reading is at most 90 seconds old, and to Current only when no reading is late. A new gap moves it back to Catching up. Silence moves it back to Stale from either state. No arrow is labeled "link returned". A working link proves neither freshness nor completeness.

Current still allows 90 seconds of silence, so show the age beside the word.

#### Three milestones, one folder

| Milestone | You can show | Time |
| --- | --- | --- |
| 1. Basic | An outage of any length, with the second the queue empties | 45 minutes |
| 2. Intermediate | The full brief: two depots, lost replies, a trustworthy status and a runbook ready for another person | 150 minutes |
| 3. Advanced | It survives power loss at any point, refuses bad messages without stopping, and names the time nobody recorded | 3 to 4 hours |

Every milestone leaves something that runs. Work in your own folder outside this repository.

```text
telemetry/
  depot.py         the recorder: takes, keeps and sends readings
  center.py        the receiver: stores readings and answers "can I trust this?"
  simulate.py      moves the clock and breaks the link
  test_project.py  milestone 3
  README.md  RUNBOOK.md  MEMO.md  TEST-REPORT.md  DEMO.md
```

## Worked example

Trace East through the outage by hand first. Assume synchronized clocks and one reading at every integer second starting at 1.

**1. Size the storage.** At 1,000 bytes per event, East needs at least 1,800,000 bytes during the outage, plus storage overhead and headroom. A twofold allowance gives 3.6 MB of payload space.

**2. Predict the drain.** From second 1,801 East sends up to four distinct readings per second, oldest first, and takes one new one. The queue shrinks by three per second. 1,800 ÷ 3 = 600 seconds, so it empties at second 2,400.

**3. Follow four moments.** Cover the last column and decide each one yourself.

| Second | Sent so far | Still queued | Newest at the center | Its age | State |
| --- | --- | --- | --- | --- | --- |
| 1,800 | 0 | 1,800 | None | Unknown | Stale |
| 1,801 | 4 | 1,797 | 4 | 1,797 | Stale |
| 2,370 | 4 × 570 = 2,280 | 90 | 2,280 | 90 | Catching up |
| 2,400 | 4 × 600 = 2,400 | 0 | 2,400 | 0 | Current |

Second 1,801 is the one that fooled Thornwick. The link is up, readings pour in, and the newest is half an hour old. At 2,370 the age is exactly at the limit, so the site stops being stale, and 90 readings are still on their way.

**4. Count at the end.** Compare expected keys with received keys for both depots. They use the same sequence numbers, so the site must be part of the key. The program sends reading 1 twice, as extra test traffic outside the four per second. One repeat arrives and nothing is stored twice.

The example keeps everything in memory, so it would lose the queue in a crash. Milestone 3 tests an outbox on disk and a restart. It also cheats in one place. `state` looks at `pending`, which is East’s own queue. A real center cannot see inside a depot it has lost contact with. Milestone 2 takes that view away.

| New Python | What it means |
| --- | --- |
| `deque()`, `.append(x)`, `.popleft()` | A queue. Add at the right end, take from the left end |
| `received[key]` with `key = site, seq` | A dictionary whose key is a pair |
| `global duplicates` | The function changes the variable defined outside it |
| `latest[site] or 0` | The stored value, or 0 while it is `None` |
| `any(... for n in range(1, now + 1))` | True if the test holds for at least one number |
| `{(site, n) for site in ... for n in ...}` | A set of every pair, built by two loops |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Clearing the alarm when the link returns | At second 1,801 the screen turns green with data from second 4 | Clear it from the newest capture time |
| Using arrival time as the age | Every replayed reading looks brand new | Store both times and compute age from capture |
| Reporting one light for two questions | "Fresh" is read as "complete" and the warm spell stays hidden | Show the age and the number of late readings |
| Counting rows to prove recovery | A changed value or a missing key can hide behind the right total | Compare keys and values |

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

These three exercises are the project. Try each milestone before you open its worked excerpt.

### 1. Basic · Milestone 1, one depot and any outage

**Allow** 45 minutes.

**Plan on paper first.** Simulate a one-minute outage. One new reading arrives each second. After reconnection you can send four per second. Write the queue length at reconnection and ten seconds later. When will it empty?

**Build**

1. Create `simulate.py` with a function `run(down, up, end)`. East’s link fails at second `down` and returns at second `up`. Reuse the queue and the state rule from the worked example, for East alone.
2. Print the queue length and the state at the seconds you choose, then the second at which the queue first empties after the link returns.
3. Run the one-minute outage from second 101 to 161. Then run the worked example’s outage, from 1 to 1,801.
4. In a copy of the worked example, add `del received["East", 12]` at the end and print `state(2400)` again. Then call `deliver("East", 1, 99)`.

**Check.** The short outage matches your paper answer. The long one empties at second 2,400. Removing reading 12 changes the state although the newest reading has not moved. The changed value stops with an error.

<details>
<summary>Compare with a worked excerpt</summary>

There are 60 readings at reconnection. Each second four leave and one joins. After ten seconds 30 remain. It takes 20 seconds in total to drain at that rate.

`max(received, default=None)` returns the largest number, or `None` when there are none.

```python
from collections import deque

def run(down, up, end, rate=4, watch=()):
    """East's link fails at second `down` and returns at second `up`."""
    pending, received, first_empty = deque(), set(), None
    for second in range(1, end + 1):
        pending.append(second)
        if not down <= second < up:
            for _ in range(min(rate, len(pending))):
                received.add(pending.popleft())
        newest = max(received, default=None)
        if newest is None or second - newest > 90:
            state = "stale"
        else:
            state = "catching up" if pending else "current"
        if second >= up and not pending and first_empty is None:
            first_empty = second
        if second in watch:
            print(second, "queued", len(pending), state)
    print("first empty at", first_empty, "stored", len(received), "of", end)

run(down=101, up=161, end=200, watch=(100, 160, 170, 179, 180))
run(down=1, up=1801, end=2400, watch=(1800, 1801, 2370, 2400))
```

```text
100 queued 0 current
160 queued 60 catching up
170 queued 30 catching up
179 queued 3 catching up
180 queued 0 current
first empty at 180 stored 200 of 200
1800 queued 1800 stale
1801 queued 1797 stale
2370 queued 90 catching up
2400 queued 0 current
first empty at 2400 stored 2400 of 2400
```

- **The one-minute outage never shows "stale".** Its oldest moment is 60 seconds, inside the limit of 90. That is Yusra’s rule working as agreed. Tell her, so that she can decide whether 90 is right.
- **After `del received["East", 12]`,** `state(2400)` returns `catching up`. The newest timestamp stays unchanged.
- **`deliver("East", 1, 99)`** raises `ValueError: conflicting duplicate`. Preserve the original and request a reconciliation from East.
- **If your queue empties after 15 seconds,** you divided 60 by 4 and forgot the new readings.
- **If you are off by one,** note that 57 remain at second 161. Second 170 is the tenth second of sending.

</details>

### 2. Intermediate · Milestone 2, the full brief

**Allow** 150 minutes, including 20 for the drill with a second person.

**Build**

1. **Split the two sides.** `depot.py` keeps an outbox in SQLite. `center.py` stores readings under site and sequence. They share no variables. Only a message passes between them. A changed value under a known key still stops with an error, as in the worked example.
2. **Tell the center what to expect.** Add to each message the highest number the depot has given out so far. The center can now count late readings: highest number given out minus readings stored.
3. **Lose replies.** Count the messages of both depots together. The center stores every 40th one while its reply disappears. The depot must send that reading again, inside its budget of four sends per second.
4. **Write `status(site, now)`** in `center.py`, using only what the center has stored. Return the state, the age, the number of late readings and the highest temperature. A site is trusted only when the age is from 0 to 90. Anything else is stale, including a negative age from a clock that runs ahead.
5. **Hide a warm spell.** Run 2,460 seconds. East’s link is down through second 1,800, as before. In each second East takes a reading and sends, then West does the same. East reads 5 °C, except 11 °C from second 1,500 to 1,699. West reads 4 °C.
6. **Write the capacity note.** Measure the bytes per reading in a real SQLite file with an extra 1,000-byte column. State how long a 50 MB partition lasts.
7. **Write a four-row incident timeline and a runbook**, then run the drill. Give a peer only the runbook and your program’s output. If you are alone, wait an hour, use nothing but your page, and report the drill as "not run by another person". [Handoff](#handoff) has a filled-in runbook to compare with afterwards.

| Code you may need | What it means |
| --- | --- |
| `raise TimeoutError` and `except TimeoutError:` | How the link says "no reply", and how the sender notices |
| `SELECT MAX(taken), COUNT(*) FROM readings WHERE site=?` | The newest capture time and the number of rows for one site |
| `ORDER BY seq LIMIT 1` | Sort by number and keep the first row, which is the oldest |
| `(SELECT last FROM device)` inside a `SELECT` | A small query whose one value becomes an extra column |
| `link(site, now, *row)` | `*row` hands over the items of `row` one by one |
| `zeroblob(1000)`, `os.path.getsize(path)` | 1,000 empty bytes in SQL, and the size of a file in bytes |

> [!TIP]
> Keep both databases in memory with `:memory:` while you build. Milestone 3 uses real files, and thousands of small commits can be slow. Its long run took us 19 seconds on Windows and under one on Linux. Judge the output, never the speed.

**Check.** Both sites end with 2,460 readings and no repeats. The number of sends equals the readings stored plus the replies lost. At second 2,100 the highest temperature on the screen is 5 °C, and by second 2,400 it is 11 °C. The queue empties later than 2,400, and you can explain why. Your peer finishes the runbook unaided, or you have written down the first thing they had to ask. We had no second person, so this lesson has no drill result to compare with.

<details>
<summary>Compare with a worked excerpt</summary>

The two functions that carry the promise:

```python
# depot.py
def send(db, link, site, now, budget=4):
    """Use up to `budget` sends, oldest first. Remove a reading only after its reply."""
    for _ in range(budget):
        row = db.execute("""SELECT seq, taken, value, (SELECT last FROM device)
                            FROM outbox ORDER BY seq LIMIT 1""").fetchone()
        if row is None:
            return
        try:
            link(site, now, *row)
        except TimeoutError:
            continue                      # no reply, so the reading stays in the outbox
        with db:
            db.execute("DELETE FROM outbox WHERE seq = ?", (row[0],))

# center.py
def status(db, site, now):
    """Return (state, age, late, highest). Uses only what the center has stored."""
    newest, count, highest = db.execute(
        "SELECT MAX(taken), COUNT(*), MAX(value) FROM readings WHERE site=?", (site,)).fetchone()
    if newest is None:
        return "stale", None, None, None
    last = db.execute("SELECT last FROM progress WHERE site=?", (site,)).fetchone()[0]
    age, late = now - newest, last - count
    if not 0 <= age <= LIMIT:
        return "stale", age, late, highest
    return ("catching up" if late else "current"), age, late, highest
```

`device` holds one row with the last number given out. `capture` raises it and inserts the reading in one transaction. `link` calls the center’s `receive`, which commits, and then raises `TimeoutError` on every 40th call. `progress` holds the highest number each site has reported.

Each line shows the second, East’s real queue, then the center’s own status.

```text
1800 queued 1800 | East stale None None None | West current
1801 queued 1797 | East stale 1797 1797 5 | West current
2100 queued 937 | East stale 937 937 5 | West current
2370 queued 161 | East stale 161 161 11 | West current
2400 queued 75 | East catching up 75 75 11 | West current
2415 queued 32 | East catching up 31 31 11 | West current
2426 queued 0 | East current 0 0 11 | West current
2460 queued 0 | East current 0 0 11 | West current
[('East', 2460), ('West', 2460)] {'sends': 5046, 'lost': 126}
```

- **Second 2,100 is Yusra’s story.** The link has been up for five minutes and the highest reading so far is 5 °C. The 200 warm seconds are still in the queue.
- **At second 1,800 the number of late readings is unknown.** East has never spoken. Showing 0 there would be a guess.
- **The queue empties at 2,426.** Each lost reply uses up one of the four sends. A loss of one in 40 costs 26 seconds here.
- **Queued 32, late 31.** One reading is stored at the center and still in the outbox, because its reply was lost. Both counts are right.
- **The sum checks out.** 2 × 2,460 = 4,920 readings, plus 126 lost replies, is 5,046 sends.

**Capacity note.** Our file used 1,029 bytes per reading with a 1,000-byte column. 50,000,000 ÷ 1,029 is about 48,600 readings, or 13 and a half hours. Measure your own file. Tell dispatch the hours.

**Timeline**

| Second | Evidence | What dispatch knew | Action |
| --- | --- | --- | --- |
| 0 | East’s link fails. West stays current | East stale, no reading | Phone East, take manual readings |
| 1,801 | First replayed reading is 1,797 seconds old | East still stale | Keep the manual readings going |
| 2,187 | The first 11 °C reading arrives, 687 seconds after it was taken | A warm spell happened. The figure is not final | Tell the food safety contact |
| 2,426 | Newest is current and none is late | Highest was 11 °C, now final | Yusra resumes monitoring after the checks |

**Common mistakes**

- **A green signal at 2,400.** The newest reading was only 75 seconds old, and 75 readings were still late.
- **The center reads the depot’s file.** It works in the simulation and is impossible at a real site.
- **Checking every expected number in a loop.** For a long-lived site, keep the highest number and a count, as here.

</details>

### 3. Advanced · Milestone 3, hardened, tested and defended

**Allow** 3 to 4 hours, in two sittings.

Now the recorder loses power in the middle of the replay, and its counter starts again at 1. Some seconds were never recorded, and no amount of waiting will bring them.

**Build**

1. **Survive the restart.** Keep the outbox in a file. Raise a boot number at every start and use site, boot and sequence as the key. Send the last number of every boot with each message. Otherwise the center cannot see that the end of an old boot is missing.
2. **Stop the recorder on purpose** at four points: during a capture, before sending, after the center has stored a reading, and after the local copy is removed. Start with one long run of 2,520 seconds for East alone. The link returns after second 1,800. Power fails in second 2,000, just after the center stored the first reading sent in that second, and comes back at 2,060. Then test all four points at several seconds, the very first included.
3. **Lose messages both ways.** Every 40th message fails. The first failure is lost on the way to the center, the next loses only its reply, and so on in turn. The depot gets the same silence from both.
4. **Refuse bad messages and carry on.** A failed sensor sends "n/a", and a wrong clock sends tomorrow’s time. If that stops the center, the depot repeats the same message for ever and everything behind it waits. Save the message with a reason, then reply. The depot then deletes its copy, so your saved one is the only one left. Accept only:
   - the sites East and West
   - whole numbers above zero and below a billion, and no sequence above the last number its boot reports
   - capture times up to now, and temperatures from -60 to 60
5. **Count a refused reading as arrived, once.** Its number is no longer late. A repeat of it, or a conflict under a number you already hold, must not lower the late count again. That would hide a reading that really is late.
6. **Name the time without a reading.** Once nothing is late, any second with no usable reading was never taken or was refused. Report the ranges, starting from second 1.
7. **Write one line per site for dispatch.** It never shows a temperature without saying how far to trust it. It shows the age, and it keeps a known high reading in view while the site is stale.
8. **Tests and sabotage.** Break your own code one line at a time and confirm that a test fails. [IVW-06](../IVW-06/README.md) calls this a mutation test.
9. **Defend it.** Finish the documents under [Handoff](#handoff) and give the five-minute demo.

| Code you may need | What it means |
| --- | --- |
| `class PowerLoss(Exception):` | An error of our own, with a one-line note as its body |
| `INSERT INTO boots SELECT ...` | Add a row worked out by a query |
| `COALESCE(x, 0)` | `x`, or 0 if there is none |
| `ON CONFLICT DO UPDATE SET last = MAX(last, excluded.last)` | If the key exists, keep the larger of the old and the new value |
| `A UNION B` | The rows of both queries, with each different row once |
| `type(n) is int` | True for whole numbers only. It also refuses `True`, which Python otherwise counts as 1 |
| `zip(taken, taken[1:])` | Pair each capture time with the next one |

```mermaid
sequenceDiagram
    participant E as East recorder
    participant C as Center
    participant D as Dispatch
    E->>C: Boot 1 reading 778
    C->>C: Store and commit
    C--xE: Power lost before the reply
    C->>D: Stale
    E->>E: Start again as boot 2, counter at 1
    E->>C: Boot 1 reading 778 again
    C-->>E: Already stored
    E->>C: Rest of boot 1, then boot 2
    C->>D: Current, and 59 seconds never recorded
```

The diagram shows East sending reading 778 of boot 1. The center stores it, and East loses power before the reply arrives. Dispatch sees East as stale. East starts again as boot 2 with its counter at 1, repeats reading 778 under its old name and learns that it is already stored. The rest of boot 1 follows, then boot 2. Only then does dispatch see that East is current, together with the time that nobody recorded.

**Check.** After power loss at any point, every second is either stored exactly once with the right value or lies inside the range you report. In the long run the late count reaches zero at second 2,481. A counter that restarts at 1 creates new readings. A changed value under an old key is refused and the original stays. Unknown sites, blanks, text, `None` and future times each get a reason, and the next good message is stored. With number 3 of 4 missing, send a bad number 2 twice: the line still says 1 late. Every sabotage makes at least one test fail.

<details>
<summary>Compare with a worked excerpt</summary>

We ran this on real files with Python 3.12 on Windows and 3.14 on Linux, with the same output. On `PowerLoss` the caller closes the file without committing, which throws away unfinished work the way a stopped program does. `capture` raises it between the two statements to test that they are saved together.

```python
def start(path):
    """Open the recorder's file. Every start gets a new boot number."""
    db = sqlite3.connect(path)
    db.executescript(SETUP)
    with db:
        db.execute("INSERT INTO boots SELECT COALESCE(MAX(boot), 0) + 1, 0 FROM boots")
    return db

def capture(db, now, value, fail=None):
    with db:
        db.execute("UPDATE boots SET last = last + 1 WHERE boot = (SELECT MAX(boot) FROM boots)")
        if fail == "during capture":
            raise PowerLoss
        db.execute("""INSERT INTO outbox SELECT boot, last, ?, ? FROM boots
                      ORDER BY boot DESC LIMIT 1""", (now, value))
```

The center judges every message by what is allowed. `dict(boots).get(boot, 0)` is the last number that this boot reports, or 0.

```python
def fault(site, now, boot, seq, taken, value, boots):
    """Return why a message cannot be used, or an empty string."""
    if site not in SITES:
        return "unknown site"
    if not isinstance(boots, list) or not all(
            isinstance(pair, (list, tuple)) and len(pair) == 2 for pair in boots):
        return "bad counter"
    counters = [boot, seq] + [n for pair in boots for n in pair]
    if not all(type(n) is int and 0 <= n < 10**9 for n in counters) or not boot or not seq:
        return "bad counter"
    if seq > dict(boots).get(boot, 0):
        return "bad counter"
    if type(taken) is not int or not 0 < taken <= now:
        return "capture time missing or in the future"
    if type(value) not in (int, float) or not -60 <= value <= 60:
        return "not a temperature"
    return ""
```

Without the rules about `boots`, one message with an empty list or a huge last number makes every later status line fail with an error.

`receive` stores a good reading, or writes the message and its reason to a table named `refused`. Either way it commits and then replies.

`status` adds up the last numbers of all boots and subtracts what arrived. `UNION` counts each number once, whether it was stored, refused or both. A message with an unusable counter is saved without a boot number, so it is left out.

```python
    arrived = db.execute("""SELECT COUNT(*) FROM (
        SELECT boot, seq FROM readings WHERE site=? UNION
        SELECT boot, seq FROM refused WHERE site=? AND boot IS NOT NULL)""", (site, site)).fetchone()[0]
```

```python
def no_reading(db, site):
    """Seconds with no usable reading, as (first, last) ranges. Meaningful once nothing is late."""
    taken = [0] + [row[0] for row in db.execute(
        "SELECT taken FROM readings WHERE site=? ORDER BY taken", (site,))]
    return [(a + 1, b - 1) for a, b in zip(taken, taken[1:]) if b - a > 1]

def board(db, site, now):
    """One line for dispatch. It never shows a number without saying how far to trust it."""
    state, age, late, highest = status(db, site, now)
    refused = db.execute("SELECT COUNT(*) FROM refused WHERE site=?", (site,)).fetchone()[0]
    note = f" {refused} refused, ask the depot." if refused else ""
    if age is None:
        return f"{site}: STALE. No reading yet. Phone the depot." + note
    if state == "stale":
        return (f"{site}: STALE. Newest reading is {age} s old. Phone the depot."
                f" Highest so far {highest} C, not final." + note)
    if late:
        return (f"{site}: catching up, {late} readings late, newest {age} s old."
                f" Highest so far {highest} C, not final." + note)
    gaps = ", ".join(f"{a} to {b}" for a, b in no_reading(db, site))
    return (f"{site}: current, newest {age} s old. Highest {highest} C."
            + (f" No usable reading from {gaps}." if gaps else "") + note)
```

The long run prints this.

```text
1800 East: STALE. No reading yet. Phone the depot.
1801 East: STALE. Newest reading is 1797 s old. Phone the depot. Highest so far 5 C, not final.
2100 East: STALE. Newest reading is 1164 s old. Phone the depot. Highest so far 5 C, not final.
2245 East: STALE. Newest reading is 743 s old. Phone the depot. Highest so far 11 C, not final.
2449 East: STALE. Newest reading is 92 s old. Phone the depot. Highest so far 11 C, not final.
2450 East: catching up, 90 readings late, newest 90 s old. Highest so far 11 C, not final.
2481 East: current, newest 0 s old. Highest 11 C. No usable reading from 2001 to 2059.
```

The center holds 2,000 readings from boot 1 and 461 from boot 2. 2,461 + 59 = 2,520, so every second is accounted for. No sequence number is missing, so only the capture times reveal the 59 seconds. The stale line shows no late count, because the depot may have taken more since it last spoke.

The main test repeats that story in miniature: a 10-second outage, eight seconds by four points, 32 power losses. `run` returns the open databases, and `off=5` keeps the recorder off for five seconds.

```python
    def test_power_loss_at_every_point(self):
        for second in range(11, 19):
            for point in POINTS:
                with self.subTest(second=second, point=point), TemporaryDirectory() as folder:
                    db, recorder, _ = run(folder, 10, 34, second, point, off=5, lose_every=7)
                    rows = db.execute("SELECT taken, value FROM readings ORDER BY taken").fetchall()
                    board, left = center.board(db, "East", 34), depot.queued(recorder)
                    db.close(); recorder.close()
                    first = second if point == "during capture" else second + 1
                    self.assertEqual(rows, [(n, temperature(n)) for n in range(1, 35)
                                            if not first <= n < second + 5])
                    self.assertIn(f"No usable reading from {first} to {second + 4}", board)
                    self.assertEqual(left, 0)
```

**Common mistakes**

- **Losing only replies in the rehearsal.** A sabotage that deletes the local copy before sending then passes every test.
- **Raising an error for a conflict.** That was right in milestone 2. Here it would block the queue, so refuse and reply.
- **Reporting unrecorded time while readings are late.** You cannot yet tell "late" from "never taken".
- **Calling a caught exception a power test.** It shows that your logic is right at each point. We also ended the recorder’s process with `os._exit` at each point, with the same result. Whether a disk keeps its last write when the power goes is still not tested.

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

Use five minutes to present the outage. Score two points each for storage math, correct live-site behavior, duplicate protection, gap detection and a successful operator drill. Require eight points and no false recovery. If nobody else ran the drill, give it no points. Eight is still possible. Explain how you would test power loss during replay.

## Handoff

Ask the site operator to retain unsent readings until durable acknowledgments arrive. Dispatch owns the decision to resume automated monitoring after the gap and fresh reading checks pass.

Hand over the code and five short documents. These examples are shortened. Use your own numbers.

### README.md

```text
# Depot telemetry rehearsal

Shows when a depot's readings can be trusted after an outage. Thornwick
Chilled Transport is a fictional customer. All temperatures are simulated.

Needs   Python 3.10 or later. No packages, no network, no sensor.
Run     python3 simulate.py
Test    python3 -m unittest -v
Expect  East is stale until second 2449 and current at 2481.
        Seconds 2001 to 2059 are reported as having no usable reading.
Limits  One process, simulated clock. See TEST-REPORT.md for what was not tested.
```

### RUNBOOK.md

| RB-1 | Decide whether a depot’s temperature can be trusted |
| --- | --- |
| Use it when | A site shows STALE or "catching up" |
| Who may run it | Any dispatcher on shift |
| Never do this | Clear the depot’s queue. It may be the only copy |
| Owner | Yusra Halloran. Drill again after any change to the screen or the limit |

| Step | Do this | Expect | If you see something else |
| ---: | --- | --- | --- |
| 1 | Read the line for West | "current" | Both sites are affected. Stop and call the on-call engineer |
| 2 | Note East’s age and highest reading. Phone the depot and ask for the thermometer, the recorder’s clock, free disk space and queued count | A manual reading, repeated every 15 minutes. The clock agrees within 5 seconds | No answer in 5 minutes: call Teodor Ilves. Wrong clock or a nearly full disk: call the engineer |
| 3 | Once East reports again, write down the late count twice, one minute apart | It falls, by about 170 each minute | It stays or grows: give the engineer both counts and the arrival rate |
| 4 | Wait for "current". Ask the depot to read the thermometer once more and compare | No late readings, and the two agree within 1 degree | Keep the manual readings going |
| 5 | Read the highest temperature and any "No usable reading" range | Both written in the shift log | A gap: tell the food safety contact |
| 6 | Ask Yusra to resume automated monitoring | Her name and the time in the log | Stay on manual readings |

At any step, if the highest reading is above the food safety limit, tell the food safety contact at once. Do not wait for "current".

The 170 comes from the milestone 2 run. Late readings fell by 860 in the 299 seconds after 1,801, about 173 each minute.

### MEMO.md

> **To** Yusra Halloran. **Copy** Teodor Ilves. **Next review** 21 January.
>
> In the rehearsal, no recorded reading was lost or doubled across a 30-minute outage and a power cut during recovery. The screen stayed on "stale" for almost 11 minutes after the link returned, because the depot sends its oldest readings first. We can send the newest first. You would see the present sooner, and the history would take just as long. The recorder took nothing while its power was off, so 59 seconds are lost for good. Please decide on the sending order and on a small battery for the recorder before we connect a real depot.

[SPC-05](../SPC-05/README.md#practice) compares the two sending orders in its Advanced exercise.

### TEST-REPORT.md

| Claim | Evidence | Result |
| --- | --- | --- |
| Power loss at any point is accounted for | 32 stops, 8 seconds by 4 points, with messages lost both ways | Pass |
| A restarted counter creates new readings | Boot 1 number 1 and boot 2 number 1 are both kept | Pass |
| Age comes from the capture time | 90 seconds is current, 91 is stale | Pass |
| A bad message never blocks the queue | One "n/a" among 20 readings: 19 stored, 1 refused, queue empty | Pass |
| Only listed sites and sensible values are stored | 29 odd messages, among them blanks, `None` and a future time | Pass |
| A refused reading never hides a late one | A bad number 2 sent twice and a conflict, with number 3 missing: 1 late | Pass |

| Sabotage | Test that failed |
| --- | --- |
| Local copy removed before sending | Power loss at every point |
| Boot number not raised | Power loss at every point |
| Age taken from the arrival time | Age comes from capture time |
| Site name not checked | Bad messages get a reason |
| Late count ignores what the depot reports | Late counts what the depot says it took |
| Refused messages counted instead of numbers | A refused reading never hides a late one |
| Range before the first reading forgotten | Power loss in the first second |
| Gaps left off the screen | Power loss at every point, and two more |

**Not tested.** A real power cut, a real network, the identity of the sender. **Known limits.** A full disk and a wrong clock, both described under [In the field](#in-the-field). **Drill.** Who ran it, unaided or not, the minutes taken and the first question they asked. If nobody did, write "not run by another person".

### DEMO.md

| Minute | Show | Say |
| --- | --- | --- |
| 0 to 1 | Yusra’s quote | "She was told the link was back. She needed to know whether to believe the number." |
| 1 to 2 | Second 1,801 | "Link up, data flowing, half an hour old. Still stale." |
| 2 to 3 | Second 2,100, then 2,481 | "It says 5 degrees, not final. The truth was 11." |
| 3 to 4 | The line about 2001 to 2059 | "Late readings heal. These never will, so a person must ask." |
| 4 to 5 | The runbook and the drill result | What the person asked first. If there was no drill: "Nobody else has run this page yet." |

### Show it in a portfolio

Say in the first line that this is a rehearsal with a fictional customer and simulated readings.

| Do not write | Write |
| --- | --- |
| "Deployed IoT monitoring for a logistics company" | "Built an outage rehearsal for two simulated depots" |
| "Zero data loss" | "Accounted for every second across 32 simulated power losses, including seconds nobody recorded" |
| "Real-time dashboard" | "A status line that says stale, catching up or current, and why" |

Publish the code, the documents and one screenshot. If you started from this guide, say so and link it. Name one decision that was yours. [IVW-07](../IVW-07/README.md) shows how to talk about it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**Silence can look like good news.** Many alert tools ask "is any value bad?" A depot that sends nothing has no bad value. The documentation, read on 25 December 2026, says this.

| Tool | What it does or offers |
| --- | --- |
| [Grafana alerting](https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/stale-alert-instances/) | If one site’s series disappears while others still report, its alert goes to Normal and is marked resolved, after two missed evaluations by default |
| [Prometheus](https://prometheus.io/docs/prometheus/latest/querying/functions/) | `absent_over_time` returns a value when a named series has had no data for a period, so you can alert on silence |
| [Healthchecks.io](https://healthchecks.io/docs/) | Expects a regular ping and raises an alert when one does not arrive on time |

By the first row, East falls silent and its alert says "resolved". Write a separate rule for silence at every site.

**Real sites vary.** Hundreds of devices bring their own clocks, versions and credentials. Schedules change, so the center needs each device’s expected rate. Gaps are computed as data arrives and stored as records with an owner.

**Watch the count, and also its direction.** A backlog of 900 that shrinks is recovering. A backlog of 100 that grows is in trouble. Alert on both the size and the trend.

**Where this version breaks.** `late` trusts what the depot reports. If the recorder never returns, the center will never learn about its last readings. Any sender can claim to be East. Two more limits are worth trying yourself.

- **A full disk.** We filled a 256 KB disk on Linux. New readings failed with "database or disk is full". When another file took the last bytes, deleting a confirmed reading failed too, because SQLite writes a journal file first. The recorder sent the same reading again and again, and could not restart. Every saved reading was still there once space returned, and the lost seconds appeared as a range. Alarm on hours left, and keep a spare file you can delete.
- **A wrong clock.** A recorder that runs 60 seconds fast has every live reading refused, so its site goes stale. That is the safe direction. Its delayed readings are accepted, and look a minute younger than they are. The screen can say 90 seconds when the truth is 150. Send the recorder’s own time with each message and compare it with the center’s.

### A real case

On 14 August 2003 a blackout spread across the north-eastern United States and Ontario. A joint US and Canadian task force published [its final report](https://www.energy.gov/sites/default/files/oeprod/DocumentsandMedia/BlackoutFinal-Web.pdf) in April 2004. It named four groups of causes, among them trees that had grown into power lines. Another was that the Ohio utility FirstEnergy did not understand the worsening state of its own grid (page 18). These are printed page numbers. Add 8 for the PDF page.

Shortly after 14:14 the alarm software in the control room failed (page 52). The system had nothing to tell operators that the alarms themselves had stopped (page 53). For over an hour nobody in the room grasped that the computers were not working properly. They used outdated information to discount what other people told them (pages 51 and 52). At 14:32 a neighboring utility phoned about a line that had tripped and closed again. FirstEnergy had no alarm and no log entry for it (page 52).

The support technicians knew of computer problems. The main server failed at 14:41 and its backup at 14:54, and each failure paged them. They did not notify the control room. At 15:08 they finished restarting the main server. Diagnostics showed that the expected processes were running, so they believed the restart had worked. The alarm function was still frozen, and they did not confirm with the operators that it was working again (page 54). They first heard of the alarm problem at 15:42, from an operator. FirstEnergy told investigators that until then they had not known of it (page 56).

Take three habits from it. A quiet screen needs its own proof of life. The people who fix a system must tell the people who rely on it. And recovery is proven by the result the operator needs, here an alarm that sounds. That is why step 4 of your runbook compares the screen with a thermometer.

### Project task

Watch the watcher. Extend the same folder so that a frozen screen cannot pass for a calm night.

1. **Build the basic version.** Let the center produce a page once per second: a dictionary with the states of all sites and `made_at`, the second it was made. Write `show(page, now)`. If the page is more than 10 seconds old, it prints "BOARD STOPPED" and shows no state.
   *Acceptance check:* stop making pages at second 1,000, so the last one is from 999. At 1,009 the page still shows states. At 1,010 it says the board stopped 11 seconds ago.
2. **Extend it.** A fresh page does not prove that the alarm works. Add a pretend site named Probe to the center’s list of sites. It takes no readings from second 300 to 419 of every 600. Write a separate check of the page. At second 299 of each cycle Probe must be current, or an alarm stuck on stale would pass. From 395 to 419 it must be stale. This is the fixture from [FLD-04](../FLD-04/README.md), used on an alarm. At second 500, break the alarm by setting the limit to a billion seconds.
   *Acceptance check:* with nothing broken, 2,400 seconds raise no false report. With the broken limit, every page looks fresh, and your check reports "alarm not working" at second 995.
3. **Harden it.** Open one incident when either check fails, and record that both the technicians and dispatch were told. Keep the incident and the limit in a file, so that a restart changes neither. Write `close(name, now)`. It refuses until Probe has been current and then stale, as planned, on a fresh page since the last failure. It also refuses any name that is not on a list of dispatchers.
   *Acceptance check:* restart the process at second 1,100 and leave the limit broken. The incident stays open. Repair the limit at 1,300. Yusra’s name is refused at 1,101, 1,300 and 1,594. At 1,595 a blank, `None` and Teodor’s name are refused, and Yusra’s closes it. We ran this with typed-in names, which prove nothing about who typed them. Write two sentences for Yusra on why "we restarted it" does not close the incident.

### Keep learning

- [Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/), a chapter of Google’s free book. Read the parts on symptoms and causes. Suits a Basic or Intermediate reader.
- [Watchdog alert](https://runbooks.prometheus-operator.dev/runbooks/general/watchdog/) in the Prometheus Operator runbooks. An alert that always fires, so that its absence is the alarm. Suits an Intermediate reader.
- [Atomic commit in SQLite](https://www.sqlite.org/atomiccommit.html). What happens on disk between "save" and "saved", and what can go wrong. Suits an Advanced reader.

## Sources

- [RabbitMQ reliability guide](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/reliability.md) describes retries and duplicate deliveries.
- [Spartan Maritime public field exercise](https://github.com/spartan-maritime-hiring/forward-deployed-engineer-assessment/blob/df7d1618377f522917ad2df85b5c209c5a933cf3/README.md) illustrates offline recovery and acceptance evidence. The fictional depot exercise uses its own conditions.
- [Prometheus alerting rules](https://github.com/prometheus/prometheus/blob/main/docs/configuration/alerting_rules.md#defining-alerting-rules) describe the fields for an actionable operator alert.
- [Grafana on stale alert instances](https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/stale-alert-instances/) and [Prometheus query functions](https://prometheus.io/docs/prometheus/latest/querying/functions/) support the table on silent series.
- [U.S.-Canada Power System Outage Task Force, final report, April 2004](https://www.energy.gov/sites/default/files/oeprod/DocumentsandMedia/BlackoutFinal-Web.pdf), pages 18 and 51 to 56, is the source of every statement in the real case. Opened 25 December 2026.

---

[← Permission-aware knowledge assistant](../CAP-02/README.md) · [Portfolio projects](../../topics/CAP.md) · [Customer-hosted release bundle →](../CAP-04/README.md)
