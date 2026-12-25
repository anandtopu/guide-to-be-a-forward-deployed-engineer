# OPS-07 · Recovery, backups and continuity

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **35 minutes** · Builds on [OPS-06](../OPS-06/README.md), [DAT-07](../DAT-07/README.md)

## Scenario

A dispatch store fails at 10:15. A **recovery point objective** (RPO) limits how much recent data may be lost, here two minutes. A **recovery time objective** (RTO) limits the time until usable service returns, here ten minutes. An old backup can meet both targets if a separate log contains the later writes.

```mermaid
flowchart TD
    A[Restore 10am snapshot in isolation] --> B[Apply later log entries]
    B --> C{Sequence and contents verified?}
    C -->|No| D[Hold traffic and find gap]
    C -->|Yes| E[Verify reads and writes before cutover]
```

1. Use one synthetic write per minute, numbered 0 through 15. The snapshot includes minute zero. The copied log ends at minute 14.
2. Restore a copy. Replay entries in order and refuse to jump a missing sequence. Compare keys and payloads with the independent manifest.
3. Count all eight simulated minutes from detection at failure to a successful service check. The timestamps below represent a rehearsal, not a benchmark.

Run the example from the guide root with `python3 tools/example.py OPS-07`.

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

## Practice

Remove the last two log entries and set the outage to eleven minutes. List affected writes, both target results and the next action. Run the changed example in a scratch file, updating the expected row count and the gap test fixture as necessary.

<details>
<summary>Check your work</summary>

The last restored minute is 12. There are 13 rows and three lost writes, 13–15. Both targets fail. Keep the restored store isolated, search for another log copy and notify dispatch of the manual fallback. Never use a recent final timestamp as proof of completeness if a middle write is missing.

</details>

## Interview

In two minutes, justify a restore drill to a sponsor. Award one point each for independent time and data checks, evidence of a complete sequence and an explicit cutover decision.

**Handoff.** Ask the recovery owner to attach the manifest comparison and measured duration to the next drill report.

## Sources

- [PostgreSQL backup guide](https://github.com/postgres/postgres/blob/master/doc/src/sgml/backup.sgml) explains base backups and continuous log archiving.
- [etcd recovery](https://github.com/etcd-io/website/blob/main/content/en/docs/v3.5/op-guide/recovery.md) shows snapshot and restore mechanics for a different store. Use the actual database’s supported recovery procedure.
