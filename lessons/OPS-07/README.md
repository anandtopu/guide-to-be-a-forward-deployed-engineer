# OPS-07 · Recovery, backups and continuity

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 7 of 10

**35 minutes** · Field exercise · Python 3.10+ for the example · Builds on [OPS-06](../OPS-06/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Restore a backup and a sequence of later changes, then test the data-loss and service-restoration targets separately.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A snapshot records a point in time. A change log records later updates. To rebuild a trustworthy state, start from the snapshot and apply the later changes in order. An independent list of expected entries, called a manifest here, lets you check for gaps and incorrect values.

Suppose a ticket office saves a copy of its seating chart at noon. Seats 5 and 6 sell at 12:01 and 12:02. If the log contains only the second sale, the latest timestamp looks current, yet seat 5 could be sold twice.

A replica can keep service running through a machine failure, but it may quickly copy an accidental deletion. A retained backup gives you an older state. To recover to a later point, keep the ordered changes needed to move forward from that state. A backup job marked successful proves that something was written. A timed restore into an isolated environment tests whether the team can get usable data back.

## Scenario

A dispatch store fails at 10:15. A **recovery point objective** (RPO) limits how much recent data may be lost, here two minutes. A **recovery time objective** (RTO) limits the time until usable service returns, here ten minutes. An old backup can meet both targets if a separate log contains enough later writes and the restore finishes in time. Keep the replacement store isolated from live traffic until verification passes.

```mermaid
flowchart TD
    A[Restore 10am snapshot in isolation] --> B[Apply later log entries]
    B --> C{Sequence and contents verified?}
    C -->|No| D[Hold traffic and find gap]
    C -->|Yes| E[Verify reads and writes before cutover]
```

## Worked example

1. Use one synthetic write per minute, numbered 0 through 15. The snapshot includes minute zero. The copied log ends at minute 14.
2. Restore a copy. Replay entries in order and refuse to jump a missing sequence. Compare keys and payloads with the independent manifest.
3. Count all eight simulated minutes from detection at failure to a successful service check. The timestamps below represent a rehearsal, not a benchmark.

The snapshot supplies `route-0` and the log supplies `route-1` through `route-14`. All 15 rows match the manifest. Only `route-15` is missing, a one-minute gap within the two-minute loss limit. Service returns at 10:23, eight minutes after the 10:15 failure. That also meets the ten-minute recovery limit.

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

### 1. Quick check

The store was usable again nine minutes after failure but lost the last four minutes of writes. Which target did it meet?

<details>
<summary>Check your reasoning</summary>

The nine-minute recovery meets the ten-minute RTO. The four-minute data gap exceeds the two-minute RPO. Passing either check tells you little about the other.

</details>

### 2. Hands-on task

Test a shorter log and slower recovery in a scratch copy of the example.

1. Save the Python block as `restore.py` in a scratch directory. Keep the full manifest as the independent reference. Remove the last two entries from `log` before `rows = restore(log)`. Predict the last restored sequence and list the affected writes.
2. Adjust only the assertion for the expected restored rows. Keep the tests for a missing first log entry and an incorrect payload. Change the simulated outage from eight to eleven minutes.
3. Run `python3 restore.py` there. Record both target results, then draft a decision about when to send traffic to the restored store.

<details>
<summary>Check your work</summary>

The last restored minute is 12. There are 13 rows and three lost writes, 13–15. Both targets fail. Keep the restored store isolated, search for another log copy and notify dispatch of the manual fallback. Never use a recent final timestamp as proof of completeness if a middle write is missing.

One edit is `log = log[:-2]` just before the restore. Use `range(13)` in the expected-rows assertion only. The final line becomes `13 rows lost minutes 3 meets targets False`. To repair the store, find the missing entries. Changing the manifest would only hide the gap.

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

In two minutes, justify a restore drill to a sponsor. Award one point each for independent time and data checks, evidence of a complete sequence and an explicit cutover decision.

**Handoff.** Ask the recovery owner to attach the manifest comparison and measured duration to the next drill report.

## Sources

- [PostgreSQL backup guide](https://github.com/postgres/postgres/blob/master/doc/src/sgml/backup.sgml) explains base backups and continuous log archiving.
- [etcd recovery](https://github.com/etcd-io/website/blob/main/content/en/docs/v3.5/op-guide/recovery.md) shows snapshot and restore mechanics for a different store. Use the actual database’s supported recovery procedure.

---

[← Reliability targets and incident response](../OPS-06/README.md) · [Deployment and operations](../../topics/OPS.md) · [Kubernetes rollout and scaling →](../OPS-08/README.md)
