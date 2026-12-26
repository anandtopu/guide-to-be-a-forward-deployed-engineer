# OPS-07 · Recovery, backups and continuity

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 7 of 10

**55 minutes** · Advanced · Field exercise · Python 3.10+ for the example · Builds on [OPS-06](../OPS-06/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Restore a backup and a sequence of later changes, then test the data-loss and service-restoration targets separately.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Everything runs on your own machine with Python, and nothing touches a real database server. Every person, company, route and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Set a target with the people who depend on a service, and measure from what they can do. [OPS-06](../OPS-06/README.md#key-idea) teaches this.
- Replay an ordered list of changes onto a stored copy without applying an old one over a new one. [DAT-07](../DAT-07/README.md#worked-example) teaches this.
- Read a short Python function that uses a dictionary and a loop. [ENG-02](../ENG-02/README.md) covers them. This lesson explains any other Python before you need it.
- For the Advanced exercise, open a SQLite database from Python. The first section of the [sqlite3 tutorial](https://docs.python.org/3/library/sqlite3.html#tutorial) is enough.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Backup.** A separate copy of data as it was at one moment, kept so that you can go back to it. New in this lesson.
- **Restore.** To build a working system again from a backup. New in this lesson.
- **Change log.** An ordered, numbered record of every change made after the backup. New in this lesson.
- **Recovery point objective (RPO).** The most recent work a customer accepts losing, written as a length of time. New in this lesson.
- **Recovery time objective (RTO).** The longest time a customer accepts being without a usable service. New in this lesson.
- **Cutover.** The moment when users move from the old system to the new one. Here the new one is the restored store. Taught in [DAT-09](../DAT-09/README.md).
- **Manifest.** A separate record of what a delivery should contain. Here it lists the entries a restored store should hold. Taught in [INT-06](../INT-06/README.md).
- **Replica.** A second copy of the same records, kept up to date on another server. Taught in [SYS-05](../SYS-05/README.md).

**Ready check**

<details>
<summary>1. A location alert has cleared, because the last three checks were fresh. What else would you check before you tell the dispatcher the incident is over?</summary>

That a new position shows on the dispatcher’s own screen, that delayed work has caught up and that dispatch agrees. A technical signal is part of the evidence. Recovery is what the user can do. If you would have closed on the alert alone, reread [How it works in OPS-06](../OPS-06/README.md#how-it-works).

</details>

<details>
<summary>2. You hold a copy of a table from noon and every change made since, in order. Change 6 is missing and change 7 is present. Can you apply 7 and move on?</summary>

Not safely. Change 7 may depend on change 6, and nothing in 7 tells you what 6 did. Stop and find it. If you would have continued, reread the [worked example in DAT-07](../DAT-07/README.md#worked-example), where the order of changes decides the result.

</details>

**Pick your path.** New to recovery: read in order. Know what RPO and RTO mean: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A snapshot records a point in time. A change log records later updates. To rebuild a trustworthy state, start from the snapshot and apply the later changes in order. An independent list of expected entries, called a manifest here, lets you check for gaps and incorrect values.

Suppose a ticket office saves a copy of its seating chart at noon. Seats 5 and 6 sell at 12:01 and 12:02. If the log contains only the second sale, the latest timestamp looks current, yet seat 5 could be sold twice.

A **snapshot** is a copy of everything at one single moment, the consistent snapshot of [DAT-07](../DAT-07/README.md). A **backup** is a snapshot that you keep somewhere safe. A **replica** is different. It copies each change as it happens, so it can keep service running through a machine failure. It also copies an accidental deletion, usually before anyone notices.

Each kind of copy answers a different disaster.

| What goes wrong | Replica | Backup from last night | Backup plus change log |
| --- | --- | --- | --- |
| The machine dies | Takes over quickly | Brings back last night | Brings back almost everything |
| Someone deletes every row at 10:09 | Deletes them too | Brings back last night | Can stop just before 10:09 |
| The whole site or cloud account is lost | Lost, if it was in the same place | Safe, if it was kept elsewhere | Safe, if both were kept elsewhere |

A backup job marked successful proves that something was written. It does not prove that you can use it. A timed restore into an isolated environment tests whether the team can get usable data back. A customer never asks for a backup. They ask, "How much did we lose, and when can we work again?"

## Scenario

A dispatch store fails at 10:15. A **recovery point objective** (RPO) limits how much recent data may be lost, here two minutes. A **recovery time objective** (RTO) limits the time until usable service returns, here ten minutes. An old backup can meet both targets if a separate log contains enough later writes and the restore finishes in time. Keep the replacement store isolated from live traffic until verification passes.

The store belongs to Oakhanger Dairy Transport. It holds which truck takes which route, and milk does not wait. Bettina runs dispatch. She set the two targets with her director: "I can re-enter two minutes of routes from memory. After ten minutes without the system, tankers start to queue at the farm gates." Callum leads the recovery. You succeed when Callum can state two numbers, data lost and time out of service, with evidence for each, and when nobody sends traffic to the restored store before it has been checked.

### How it works

#### 1. Two targets look in opposite directions from the failure

Stand at the moment of failure. The RPO looks back: how far is the last change you can recover? The RTO looks forward: how long until people can work?

```mermaid
flowchart TD
    A[Minute 0 snapshot] --> B[Minute 14 last copied change]
    B -->|1 minute of data lost| C[Minute 15 failure]
    C -->|8 minutes out of service| D[Minute 23 service returns]
```

The diagram shows a snapshot at minute 0 and the last copied change at minute 14. The failure comes at minute 15, so one minute of data is lost. Service returns at minute 23, so the outage lasts eight minutes. The two gaps lie on opposite sides of the failure, and improving one does nothing for the other.

The age of the snapshot does not decide the data loss when a complete log exists. The last usable change does.

| How changes are saved | The most you can lose |
| --- | --- |
| A backup every night | Up to 24 hours |
| A backup every hour | Up to 60 minutes |
| A backup every night, plus a log copied off the machine every minute | About one minute |

The log must live somewhere else. A log on the failed disk is lost with the disk.

#### 2. Restore somewhere isolated

Callum restores into a new, empty place that no user and no background program can reach. This protects three things. The damaged original stays available as evidence. Users cannot write new routes into a store that may be thrown away. Background jobs in the restored copy cannot wake up and act on old data.

#### 3. Replay the log in order, and stop at a gap

Every change has a sequence number, which goes up by one. After the snapshot, apply number 1, then 2, then 3. If the next number is not the one you expect, stop.

The ticket office shows why. Its log should hold sale 1, seat 5, and sale 2, seat 6. If sale 1 is missing and you apply sale 2 anyway, the chart shows seat 6 sold and seat 5 free. Every entry on the chart is true, and the chart is wrong.

#### 4. Verify with something independent

Data can load without an error and still be incomplete. Ask four questions, and answer each with evidence that did not come from the restored store itself.

| Question | Evidence |
| --- | --- |
| Is everything there? | The count and the keys match the manifest |
| Is it in order? | The sequence has no gap from the snapshot to the last entry |
| Is it correct? | The content of each entry matches, and not only its number |
| Can people use it? | A person or a script reads one route and saves another |

The manifest must be kept apart from the backup. A list made by counting the restored rows will always agree with them.

```mermaid
flowchart TD
    A[Restore 10am snapshot in isolation] --> B[Apply later log entries]
    B --> C{Sequence and contents verified?}
    C -->|No| D[Hold traffic and find gap]
    C -->|Yes| E[Verify reads and writes before cutover]
```

The diagram starts with the 10 a.m. snapshot restored in isolation. The later log entries are applied. If the sequence or the contents fail the check, traffic stays away while the team finds the gap. If they pass, the team tests reads and writes, and only then moves users across.

#### 5. Decide the cutover, and keep the work going until then

The **cutover** sends users to the restored store. It is a decision with an owner, because going back is hard once people have saved new work there. Write down who decides and what they need to see. [DAT-09](../DAT-09/README.md) plans a cutover between two systems that both work. Here the old one is gone.

**Continuity** means the essential work goes on while the system is away. For Bettina that is a printed route sheet, a phone list and a paper form with the time on it. Someone must enter those forms afterward. If nobody owns that step, the restored system is missing eight minutes of real decisions, and it looks complete.

> [!WARNING]
> A restored store has forgotten what the outside world did after the last entry. Payments, emails and orders that already left cannot be rolled back. Check them before you let any background job run. The field case shows how.

## Worked example

1. Use one invented write per minute, numbered 0 through 15. The snapshot includes minute zero. The copied log ends at minute 14.
2. Restore a copy. Replay entries in order and refuse to jump a missing sequence. Compare the entry numbers and the contents with the independent manifest.
3. Count all eight simulated minutes, from the failure to a successful service check. The times come from an invented rehearsal and say nothing about how fast a real store would load.

Before you read on, predict how many rows the restored store will hold, and which write is lost.

| Stage | Input | Result |
| --- | --- | --- |
| Restore the snapshot | Entry 0 | 1 row, `route-0` |
| Replay the log | Entries 1 to 14, each exactly one higher than the last | 15 rows, `route-0` to `route-14` |
| Compare with the manifest | Entries 0 to 14 of the expected list | All 15 match |
| Find the loss | The manifest also lists 15 | `route-15` is missing |

The snapshot supplies `route-0` and the log supplies `route-1` through `route-14`. All 15 rows match the manifest. Only `route-15` is missing, a one-minute gap within the two-minute loss limit. Service returns at 10:23, eight minutes after the 10:15 failure. That also meets the ten-minute recovery limit.

Now look at where the eight minutes went. These are the rehearsal’s fictional figures.

| Step | Minutes | Clock at the end |
| --- | --- | --- |
| Decide to restore | 1 | 10:16 |
| Load the snapshot into an isolated store | 3 | 10:19 |
| Replay the log | 1 | 10:20 |
| Compare with the manifest | 2 | 10:22 |
| Read and write one route, then cut over | 1 | 10:23 |

The database work took four of the eight minutes. Deciding and checking took the rest, and they are the steps that a plan on paper tends to leave out.

These are the pieces of Python that may be new to you.

| Code | What it means |
| --- | --- |
| `{i: f"route-{i}" for i in range(16)}` | Build a dictionary with the keys 0 to 15. Key 3 holds `route-3` |
| `snapshot.copy()` | A separate copy, so that the restore never changes the snapshot |
| `for seq, value in log` | Take the log entries one at a time and name the two parts |
| `seq != len(rows)` | True when this is not the entry that should come next. With entry 0 loaded there is 1 row, so entry 1 is next |
| `log[1:]` | The log without its first entry |
| `max(rows)` | The largest key, which is the last minute restored |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-07`.

<!-- run-example -->
```python
manifest = {i: f"route-{i}" for i in range(16)}
snapshot = {0: "route-0"}

def restore(log):
    rows = snapshot.copy()
    for seq, value in log:
        if seq != len(rows) or manifest.get(seq) != value:
            return None
        rows[seq] = value
    return rows

log = [(i, f"route-{i}") for i in range(1, 15)]
rows = restore(log)
assert rows == {i: manifest[i] for i in range(15)}
assert restore(log[1:]) is None and restore([(1, "wrong")]) is None
loss, outage = 15 - max(rows), 8
print(len(rows), "rows", "lost minutes", loss, "meets targets", loss <= 2 and outage <= 10)
```

```text
15 rows lost minutes 1 meets targets True
```

</details>

The two `None` checks matter as much as the success. One removes the first log entry. The other changes a value. A restore that never refuses bad input has not been tested.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Calling a replica a backup | A mistaken deletion reaches every copy | Keep older states that live changes cannot reach |
| Trusting the newest timestamp | A gap in the middle stays hidden | Check the sequence from the snapshot to the end |
| Verifying the restore against itself | Missing rows are invisible, because the list is missing them too | Compare with a manifest kept elsewhere |
| Stopping the clock when the database loads | The report says "recovered" while users still cannot work safely | Stop it when a user can do the task and outside effects are reconciled |
| Never timing a full restore | The first honest measurement happens during a disaster | Rehearse on a schedule and record both numbers |

## Field case

### A restored database can charge customers twice

At 14:10 a booking service is taken offline after storage corruption. The team restores a clean snapshot and replays its log through 14:08. A payment provider stayed online. Three bookings are still marked pending in the restored database. The recovery checklist proposes resending them all.

**Recovery crosses system boundaries.** Rolling back a local database cannot roll back work the provider already completed. Before enabling the payment worker, reconcile by the original payment reference.

| Reference | Provider report | Next action |
| --- | --- | --- |
| B71 | Settled at 14:09 for the expected amount | Link the receipt and repair local status |
| B72 | Explicitly declined | Record the decline and follow the normal customer flow |
| B73 | Lookup unavailable | Hold for investigation with the original reference |

Keep the restored worker isolated while checking the full affected interval, including transactions missing entirely from the snapshot. Compare amount, currency and account alongside the reference. Record the exception owner before opening any part of the service.

**Time the rehearsal.** The store is available at 14:17. The agreed return to usable service requires reconciliation, completed at 14:24. The recovery time objective is ten minutes from 14:10. Did the team meet it?

<details>
<summary>Measure the service the customer recovered</summary>

Recovery took 14 minutes and exceeded the objective by four. The database came back in seven. Pre-stage a restricted provider report or rehearse parallel checks to reduce the second interval. A fast restore alone leaves payment correctness unresolved.

</details>

## Practice

### 1. Basic · Judge two targets separately

The store was usable again nine minutes after failure but lost the last four minutes of writes. Which target did it meet?

<details>
<summary>Check your reasoning</summary>

The nine-minute recovery meets the ten-minute RTO. The four-minute data gap exceeds the two-minute RPO. Passing either check tells you little about the other.

</details>

### 2. Intermediate · Test a shorter log and a slower recovery

Test a shorter log and slower recovery in a scratch copy of the example. Allow fifteen minutes.

1. Save the Python block as `restore.py` in a scratch directory. Keep the full manifest as the independent reference. Remove the last two entries from `log` before `rows = restore(log)`. Predict the last restored sequence and list the affected writes.
2. Adjust only the assertion for the expected restored rows. Keep the tests for a missing first log entry and an incorrect payload. Change the simulated outage from eight to eleven minutes.
3. Run `python3 restore.py` there. Record both target results, then draft a decision about when to send traffic to the restored store.

<details>
<summary>Check your work</summary>

The last restored minute is 12. There are 13 rows and three lost writes, 13–15. Both targets fail. Keep the restored store isolated, search for another log copy and notify dispatch of the manual fallback. Never use a recent final timestamp as proof of completeness if a middle write is missing.

One edit is `log = log[:-2]` just before the restore. Use `range(13)` in the expected-rows assertion only. The final line becomes `13 rows lost minutes 3 meets targets False`. To repair the store, find the missing entries. Changing the manifest would only hide the gap.

</details>

### 3. Advanced · Restore a real database file after a gap, an altered entry and a bad deletion

Allow 45 to 60 minutes. Use only the Python standard library.

The worked example kept everything in a dictionary, and its log was a faithful record of good changes. This drill uses real SQLite files. It adds an entry whose content was altered and a deletion that nobody wanted. It builds on the ordered replay from [DAT-07](../DAT-07/README.md).

Save this starting code as `drill.py`. It writes a live store, takes a snapshot at minute 0 with SQLite’s own backup function and returns a log for minutes 1 to 14. Each log entry carries a short **checksum**, a value computed from the entry’s content, like the digest in [OPS-02](../OPS-02/README.md). It also covers the checksum before it, so the entries form a chain.

These pieces of Python appear in the starting code or help with your own.

| Code | What it means |
| --- | --- |
| `hashlib.sha256(text.encode()).hexdigest()[:12]` | Turn the text into bytes, compute its SHA-256 digest and keep the first 12 characters |
| `sqlite3.connect(path)` and `db.execute(sql, values)` | Open a database file, creating it if needed, and run one command. Each `?` in the command takes one value |
| `source.backup(target)` | Copy a whole open database into another one |
| `(*entry, before)` | A new tuple with all the items of `entry`, followed by `before` |
| `del log[5]` | Remove the item at position 5. Positions start at 0, so this is entry 6 |
| `with tempfile.TemporaryDirectory() as folder:` | Make an empty folder and delete it when the block ends. Close every database first, or Windows refuses to delete it |
| `dict(db.execute("SELECT id, route FROM loads"))` | Turn rows with two columns into a dictionary |

```python
"""Rehearse a restore from a snapshot and a change log. All data is fictional."""
import hashlib
import os
import sqlite3
import sys
import tempfile

RPO, FAILED_AT = 2, 15                       # minutes; the store fails at minute 15


def seal(seq, op, key, value, before):
    """A checksum that also covers the previous one, so a missing entry shows."""
    return hashlib.sha256(f"{before}|{seq}|{op}|{key}|{value}".encode()).hexdigest()[:12]


def build(folder, scenario):
    """Write a live store, a snapshot at minute 0 and a change log for minutes 1 to 14."""
    live = sqlite3.connect(os.path.join(folder, "live.db"))
    live.execute("CREATE TABLE loads (id INTEGER PRIMARY KEY, route TEXT)")
    live.execute("INSERT INTO loads VALUES (0, 'route-0')")
    live.commit()
    snap = sqlite3.connect(os.path.join(folder, "snapshot.db"))
    live.backup(snap)
    snap.close()
    log, before = [], "start"
    for seq in range(1, 15):
        entry = [seq, "put", seq, f"route-{seq}"]
        if scenario == "bad-delete" and seq == 9:
            entry = [9, "delete-all", None, None]
        before = seal(*entry, before)
        log.append((*entry, before))
    live.close()
    if scenario == "gap":
        del log[5]                           # entry 6 was never copied
    if scenario == "altered":
        seq, op, key, _, mark = log[11]
        log[11] = (seq, op, key, "route-X", mark)
    return log
```

Add two functions and a command line, so that `python3 drill.py SCENARIO [entries to skip]` does the following.

1. **Restore.** Copy the snapshot into a new file, then replay the log. Stop at the first entry that is out of sequence or fails its checksum, and say which one.
2. **Verify.** Run SQLite’s own file check, `PRAGMA integrity_check`. Then compare the restored rows with the routes you expect up to the last good entry. List missing and wrong rows.
3. **Decide.** Print the minutes lost. Exit with code 0 only when the log is sound, the rows match and the loss is within the RPO of two minutes. Otherwise print `HOLD` and exit with code 2.
4. **Skip.** Accept entry numbers that a person has decided to leave out.

Run it five ways: `clean`, `gap`, `altered`, `bad-delete` and `bad-delete 9`. In the bad-delete scenario, someone ran a command at minute 9 that removed every load. The log recorded it faithfully. Before each run, predict the exit code and the number of rows.

<details>
<summary>Compare with a worked solution</summary>

This is the rest of `drill.py`. It was run with Python 3.12 and its built-in SQLite. In the code, `expected.keys() - rows.keys()` gives the keys that were expected and are absent, and `problem or "complete"` gives the problem, or the word when there is none.

```python
def restore(folder, log, skip=()):
    """Replay onto a copy. Return the store, the last good minute and a problem."""
    target = sqlite3.connect(os.path.join(folder, "restored.db"))
    source = sqlite3.connect(os.path.join(folder, "snapshot.db"))
    source.backup(target)
    source.close()
    last, before, problem = 0, "start", None
    for seq, op, key, value, mark in log:
        if seq != last + 1:
            problem = f"entry {last + 1} is missing"
            break
        if seal(seq, op, key, value, before) != mark:
            problem = f"entry {seq} does not match its checksum"
            break
        if seq not in skip:
            if op == "put":
                target.execute("INSERT OR REPLACE INTO loads VALUES (?, ?)", (key, value))
            else:
                target.execute("DELETE FROM loads")
        last, before = seq, mark
    target.commit()
    return target, last, problem


def drill(scenario, skip=()):
    with tempfile.TemporaryDirectory() as folder:
        log = build(folder, scenario)
        store, last, problem = restore(folder, log, skip)
        healthy = store.execute("PRAGMA integrity_check").fetchone()[0]
        rows = dict(store.execute("SELECT id, route FROM loads"))
        store.close()
    expected = {i: f"route-{i}" for i in range(last + 1)}
    if scenario == "bad-delete":
        del expected[9]                      # minute 9 was the delete, so no load 9 exists
    missing = sorted(expected.keys() - rows.keys())
    wrong = sorted(k for k in rows if rows[k] != expected.get(k))
    loss = FAILED_AT - last
    print(f"file check: {healthy}. log: {problem or 'complete'}")
    print(f"rows {len(rows)}, missing {missing or 'none'}, wrong {wrong or 'none'}, lost minutes {loss}")
    if problem or missing or wrong or loss > RPO:
        print("HOLD. Keep traffic away from the restored store.")
        return 2
    print("READY for the read and write check, then the cutover decision.")
    return 0


if __name__ == "__main__":
    sys.exit(drill(sys.argv[1], skip={int(x) for x in sys.argv[2:]}))
```

```text
$ python3 drill.py clean
file check: ok. log: complete
rows 15, missing none, wrong none, lost minutes 1
READY for the read and write check, then the cutover decision.
exit code 0

$ python3 drill.py gap
file check: ok. log: entry 6 is missing
rows 6, missing none, wrong none, lost minutes 10
HOLD. Keep traffic away from the restored store.
exit code 2

$ python3 drill.py altered
file check: ok. log: entry 12 does not match its checksum
rows 12, missing none, wrong none, lost minutes 4
HOLD. Keep traffic away from the restored store.
exit code 2

$ python3 drill.py bad-delete
file check: ok. log: complete
rows 5, missing [0, 1, 2, 3, 4, 5, 6, 7, 8], wrong none, lost minutes 1
HOLD. Keep traffic away from the restored store.
exit code 2

$ python3 drill.py bad-delete 9
file check: ok. log: complete
rows 14, missing none, wrong none, lost minutes 1
READY for the read and write check, then the cutover decision.
exit code 0
```

A correct result has these features.

- **SQLite’s file check says "ok" every time.** It looks at the structure of the file. It cannot know that a route is missing or that someone deleted the wrong thing. That is why you need an independent expectation.
- **A gap costs everything after it.** Entry 6 is missing, so the last good minute is 5 and ten minutes are lost. Entries 7 to 14 are present and cannot be trusted. Find another copy of entry 6 before you accept that loss.
- **The altered entry has the right number and the wrong content.** A sequence check alone would pass it. The chain catches accidents. Someone who can rewrite the whole log could also recompute every checksum, so keep a copy that they cannot change.
- **A complete log rebuilds the mistake.** The bad-delete replay loses only one minute, matches every checksum and leaves 5 rows. The log did its job. The deletion was a real change, and nobody wanted it.
- **Skipping entry 9 recovers 14 loads.** Stopping before entry 9 would be simpler, and it would lose minutes 9 to 15, which is 7 minutes and breaks the RPO. Skipping is safe here because every later entry adds a separate load. If a later entry had depended on the deletion, the result could be wrong. A person who knows the data must approve it and sign the record.

A reviewer would ask for a timer around the whole drill, including the decision to skip. That decision is often the slowest step.

</details>

## Quiz

1. A database restored to 09:30 shows a payment pending. The provider reports it settled at 09:31. What should the team do before resuming payments?
   - A. Resend every pending payment
   - B. Reconcile reference, account and amount against the provider receipt
   - C. Discard the provider report because it is newer than the backup

2. A log skips sequence 6 and resumes at 7. What does this exercise require?
   - A. Accept 7 and report its timestamp
   - B. Stop and investigate the missing sequence
   - C. Invent a replacement for 6

3. The database finished loading after six minutes but users could only submit jobs after twelve. Which duration matters for this RTO?
   - A. Twelve minutes
   - B. Six minutes
   - C. The age of the base backup

<details>
<summary>Answers and explanations</summary>

1. **B** — External effects can survive a local restore. Verify the matching receipt and repair local state before enabling retries.
2. **B** — Later entries cannot establish the state left by a missing write.
3. **A** — The recovery target measures time until usable service returns.

</details>

## Interview

**Two minutes.** A sponsor says, "We pay for backups every month. Why should I also pay for two days of restore drills?" Justify the drill. Score one point for each item.

- Independent time and data checks: you measure data lost and time out of service as two separate numbers.
- Evidence of a complete sequence: you compare with a manifest and stop at any gap.
- An explicit cutover decision: you name who decides and what they must see first.

## Handoff

Ask the recovery owner to attach the manifest comparison and measured duration to the next drill report.

Tell Bettina, "In the rehearsal we lost one minute of routes and were back in eight. Your limits are two and ten." State the limit: this was a rehearsal with 15 routes, and a full store will take longer to load. Callum owns the next drill, with a copy of realistic size. Bettina owns the paper route sheet and the decision to cut over. You own the record of both numbers.

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 105 minutes.

### In the field

**Tools do the copying. You do the proving.** Each entry was checked on 25 December 2026.

| Job | A common tool | What to know |
| --- | --- | --- |
| Restore PostgreSQL to a chosen moment | Its built-in continuous archiving | Combines a base backup with its write-ahead log, which is the database’s own change log. The log must be unbroken back to the start of the backup |
| Manage those backups at scale | pgBackRest or Barman | Open-source tools that take, store and restore PostgreSQL backups |
| Restore a managed cloud database | Amazon RDS point-in-time recovery | Creates a new database beside the old one. RDS uploads logs every five minutes, which limits how recent a restore can be |
| Rehearse restores on a schedule | AWS Backup restore testing | Starts test restores to a plan and records how long they took |
| Copy a SQLite database continuously | Litestream | Runs beside the application and streams changes to other storage |
| Back up a Kubernetes cluster | Velero | Saves cluster resources and stored volumes |

**A clean tool report is only a start.** PostgreSQL ships `pg_verifybackup`, which compares a backup with a manifest. Its own documentation says you should still do test restores and check that the data is right.

**Faster recovery costs more every day.** Amazon’s guide to disaster recovery describes four approaches, from cheap and slow to costly and fast.

| Approach | What waits in the second location |
| --- | --- |
| Backup and restore | Copies of the data. You build everything else when disaster strikes |
| Pilot light | Live data, with most servers switched off |
| Warm standby | A small working copy of the whole system |
| Active in several places | Full copies that already serve users |

Let the customer’s cost of an hour down choose the row. The guide also warns that copying data continuously does not protect against corruption or deletion unless you keep older versions.

**Keep one copy out of reach.** The UK’s National Cyber Security Centre recommends the **3-2-1 rule**: at least three copies, on two devices, with one in another location. It adds that at least one backup should be offline at any time, so that an attacker in your network cannot reach all of them. Some cloud services can lock backups so that nobody can delete them before a set date. Test the settings first. In its strict mode a lock cannot be undone once a grace period has passed, and you pay for the storage until it ends.

**Two things teams forget.** Restoring data is useless without the program, its settings, its network rules and the key that decrypts the backup. Store those too, and keep the key away from the system it protects. A restore can also bring back personal data that a customer had asked you to delete. Apply the recorded deletions again before anyone uses the store. [SEC-05](../SEC-05/README.md) covers that duty.

**Where this lesson’s version breaks.** One table and one log are easy to line up. Real systems hold data in several stores, backed up at different moments, and the restored pieces disagree with each other. Loading several terabytes can take hours, so a ten-minute target may rule out a restore completely and demand a standby. The number of rows is also a weak manifest for a busy table. Teams compare totals that matter to the business, such as open orders and money owed.

### A real case

UniSuper is an Australian fund that looks after the retirement savings of 620,000 members. In May 2024 one of the systems it ran on Google Cloud was deleted by mistake. [The Guardian reported](https://www.theguardian.com/australia-news/article/2024/may/09/unisuper-google-cloud-issue-account-access) that members went a week without access to their accounts. Google published [an account of the incident](https://cloud.google.com/blog/products/infrastructure/details-of-google-cloud-gcve-incident) on 24 May.

UniSuper ran virtual machines in several "private clouds", which are groups of servers that Google sets aside for one customer. In early 2023 Google staff created one of them with an internal tool and left one input blank. The system filled the blank with a default that nobody knew about: a fixed term of one year, followed by automatic deletion. A year later the private cloud was deleted. The customer received no warning, because the warnings were tied to deletions that customers ask for.

That private cloud was spread across two zones, which are separate locations in one region. The second zone could not help, because the deletion applied to the whole private cloud. This is the replica column of the first table in this lesson.

Backups survived. Copies stored in a different Google service in the same region were untouched, and Google says that they and third-party backup software were instrumental in the restoration. Even so, teams from both companies worked around the clock for several days. They had to rebuild the private cloud and restore the network and security settings, the applications and the data.

Take three questions to your own customer. Which single mistake or command could remove every copy at once? Which copy is outside its reach? And does your recovery time include the network, the security rules and the applications, or only the data?

### Project task

Build a backup and a restore drill for a small service of your own. Allow 75 to 105 minutes, with Python and its built-in SQLite. Use invented data in a scratch folder. The result prepares you for [CAP-04](../CAP-04/README.md), where a customer’s data has to survive a failed upgrade.

1. **Build a backup you can check.** Create a table of about 200 invented records. Write `backup.py`, which copies the database with [`Connection.backup`](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.backup) and writes a manifest file beside it: the number of rows, a SHA-256 digest of the backup file and a digest computed over every row in order. [OPS-02](../OPS-02/README.md) explains digests. Write `restore.py`, which refuses a backup that does not match its manifest and restores into a new folder.
   *Acceptance check:* the row digest of the restored database equals the one from the live database. When you change one byte in a copy of the backup, the restore refuses it.
2. **Extend it with a change log.** Save every change to a numbered table in the same transaction as the change itself, and export that log to a file. Add two numbers to the manifest: the last change that the backup already contains, read from the backup itself, and the last change in the exported log. A restore starts after the first number and must reach the second. Let `restore.py` take an earlier sequence number to stop at. Add 30 records after the backup, note the row digest, then delete every record with one command that is logged as one change.
   *Acceptance check:* a restore to the entry before the deletion gives 230 rows and the digest you noted. A restore of the full log gives 0 rows. Remove a line from the middle of the exported log, and the restore stops and names the missing number. Put it back and remove the last line instead. The remaining lines have no gap, so only the number in the manifest can reveal the loss. Without it, this restore would give 230 rows and report success.
3. **Harden it into a drill.** Start again with a new store of 200 records, take a backup, add 30 records and export the log. Copy the backup, manifest and log to a second folder that stands in for another location. Then add five more records that are never copied, and write down the last change number the live store gave out. Write `drill.py`, which takes the second folder and that number. It restores using only the second folder, reads one record and saves another, and times every step. It appends a record with the date, whether it succeeded, the changes lost and the seconds taken. A drill that fails is recorded as failed. Add `drill.py --check`, which exits with a nonzero code when the newest successful drill is more than seven days old.
   *Acceptance check:* close the live store, rename the main folder and run the drill. It still succeeds, with 230 records restored and five changes lost. `--check` passes. Now change the date of every successful record to eight days ago, and `--check` fails. If you change only the newest of several, an earlier drill from today still counts. Run a drill on a damaged copy, and `--check` still fails, because a failed drill proves nothing. A partner can state your data loss and recovery time from the record alone.

### Keep learning

- [Data integrity](https://sre.google/sre-book/data-integrity/), chapter 26 of Google’s Site Reliability Engineering book, free online. Why people want restores and not backups, and why a replica is no substitute. Suits an Intermediate reader.
- [Offline backups in an online world](https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world) from the UK’s National Cyber Security Centre. Four short rules for backups that survive an attack. Suits a Basic reader.
- [Backup and restore](https://www.postgresql.org/docs/current/backup.html) in the PostgreSQL manual. Three ways to back up one database, with the strengths and weaknesses of each. Read the part on point-in-time recovery. Suits an Advanced reader.
- [Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) from Amazon Web Services. The four approaches compared with diagrams. Suits an Advanced reader.
- [Contingency Planning Guide, SP 800-34](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final) from the US National Institute of Standards and Technology. How to write a recovery plan with a business impact analysis. Suits an Advanced reader who works with public bodies.
- [Litestream](https://litestream.io/). An open-source tool to try on the project’s SQLite file. Suits an Intermediate reader.

## Sources

- [PostgreSQL backup guide](https://github.com/postgres/postgres/blob/master/doc/src/sgml/backup.sgml) explains base backups and continuous log archiving.
- [etcd recovery](https://github.com/etcd-io/website/blob/main/content/en/docs/v3.5/op-guide/recovery.md) shows snapshot and restore mechanics for a different store. Use the actual database’s supported recovery procedure.
- [Continuous archiving and point-in-time recovery](https://www.postgresql.org/docs/current/continuous-archiving.html) requires an unbroken log, and [pg_verifybackup](https://www.postgresql.org/docs/current/app-pgverifybackup.html) advises test restores.
- [Data integrity](https://sre.google/sre-book/data-integrity/) explains why replication is not recoverability.
- [SQLite integrity_check](https://www.sqlite.org/pragma.html#pragma_integrity_check) documents the file check used in the Advanced exercise.
- [Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html), [RDS point-in-time recovery](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html), [AWS Backup restore testing](https://docs.aws.amazon.com/aws-backup/latest/devguide/restore-testing.html) and [Vault Lock](https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html) support the statements about Amazon’s services.
- The [pgBackRest](https://pgbackrest.org/), [Barman](https://pgbarman.org/), [Litestream](https://litestream.io/) and [Velero](https://velero.io/docs/main/) sites support the tool descriptions.
- [Offline backups in an online world](https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world) gives the offline and 3-2-1 rules.
- [Google Cloud’s account of the UniSuper incident](https://cloud.google.com/blog/products/infrastructure/details-of-google-cloud-gcve-incident) is the public record used in the real case. [The Guardian’s report](https://www.theguardian.com/australia-news/article/2024/may/09/unisuper-google-cloud-issue-account-access) gives the number of members and the length of the outage.

---

[← Reliability targets and incident response](../OPS-06/README.md) · [Deployment and operations](../../topics/OPS.md) · [Kubernetes rollout and scaling →](../OPS-08/README.md)
