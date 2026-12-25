# DAT-07 · Pipelines, backfills and change capture

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 7 of 9

**35 minutes** · Intermediate · Builds on [DAT-06](../DAT-06/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Replay historical shipments without undoing later corrections or bringing canceled shipments back.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and SQLite 3.24+. You should understand transactions and how source records can change.

## Key idea

A school posts three versions of a bus route. A parent downloads version 3 today, then finds an older email with version 2 tomorrow. The later arrival is still an older instruction.

A **revision** is the source’s ordering of changes for one record. Even a cancellation needs a revision. Saving that marker gives the next import enough information to recognize an outdated instruction.

Ask whether the feed sends the **complete state** or only a change to apply. Suppose revision 2 moves a bus stop and revision 3 changes the pickup time. If revision 3 contains the whole timetable, it already includes the new stop. If it only says “change pickup to 08:15”, applying it while skipping revision 2 leaves the old stop in place. In that case, recover the missing change or fetch the complete route.

## Scenario

After a weekend outage, yesterday's corrected shipment arrives alongside a cancellation. The team must rerun a historical batch afterward. A canceled shipment must never return to the packing list.

### How it works

```mermaid
flowchart LR
    Changes --> Compare{Newer revision?}
    History --> Compare
    Compare -->|Yes| Save[Save state or deletion marker]
    Compare -->|No| Ignore
    Save --> Visible[Show active rows]
```

A **backfill** reloads historical data. A **change feed** records individual inserts, updates and deletes. Give each shipment a source revision that increases whenever the shipment changes. Compare revisions per shipment instead of relying on arrival order. Keep the revision of a deleted row so stale history cannot recreate it.

## Worked example

The first file puts shipment A at North and B at East, both at revision 1. Process the second file in arrival order.

| Change received | Decision |
| --- | --- |
| A, revision 3, West | Replace North because revision 3 is newer. |
| B, revision 2, `None` | Retain the deletion marker and hide B from the packing list. |
| A, revision 2, South | Ignore this late update because A is already at revision 3. |

Replay both files. The only active shipment remains A at West. B’s revision 2 still protects against the original East row. Here `None` explicitly means canceled. Merely omitting a shipment from a file makes no claim about its status.

Each row here describes the full current destination or a cancellation. For each ID the stored revision can only increase. For A, replaying revisions 1, 3 and 2 when revision 3 is already stored gives three comparisons, `1 > 3`, `3 > 3` and `2 > 3`. All are false. Equal revisions should carry identical facts. The example ignores equal revisions, so a real connector should separately flag any disagreement at the same revision.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-07`.

<!-- run-example -->
```python
import sqlite3

first = [("A", 1, "North"), ("B", 1, "East")]
second = [("A", 3, "West"), ("B", 2, None), ("A", 2, "South")]

def replay(batches):
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE shipments(id TEXT PRIMARY KEY, rev INTEGER, dest TEXT)")
    for batch in batches:
        with db:
            db.executemany("""
                INSERT INTO shipments VALUES (?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET rev=excluded.rev, dest=excluded.dest
                WHERE excluded.rev > shipments.rev
            """, batch)
    rows = db.execute("SELECT * FROM shipments ORDER BY id").fetchall()
    db.close()
    return rows

clean = replay([first, second])
retried = replay([first, second, second, first])
assert retried == clean == [("A", 3, "West"), ("B", 2, None)]
active = [row for row in retried if row[2] is not None]
assert active == [("A", 3, "West")]
print("Ship", active)
print("Retained deletion", retried[1][:2])
```

```text
Ship [('A', 3, 'West')]
Retained deletion ('B', 2)
```

</details>

The SQL **upsert** inserts an unknown shipment and conditionally updates an existing one. `excluded.rev` is the incoming revision. The update condition rejects revision 2 for A after revision 3 arrives. Commit each batch before recording its completion.

## Field case

### Restart an import without skipping a cancellation

A vendor supplies a consistent snapshot at change position 800, followed by a single ordered feed. Each shipment also carries its own revision. The position tells the reader where to resume in the feed. The revision tells the writer which value should win for one shipment.

| Feed position | Shipment | Revision | Value |
| --- | --- | ---: | --- |
| Snapshot at 800 | X | 12 | East |
| 801 | X | 13 | West |
| 802 | Y | 2 | Canceled |
| 803 | X | 14 | South |

A **checkpoint** records the last position fully applied. Start with the snapshot and read from 801. Suppose the changes through 802 commit but the process stops before advancing its checkpoint from 800. Replaying 801 and 802 is safe here because equal revisions leave the stored values untouched. Continue to 803 and verify X at South and the retained cancellation for Y.

Reversing the writes is dangerous. If position 802 is saved before the data commits, a crash can skip Y entirely. Store changes and checkpoint in one transaction when possible. Otherwise make replay safe and advance only after durable writes.

**Outage.** The saved position is 800 but the vendor now retains entries only from 803. Can the reader jump ahead?

<details>
<summary>Recover the missing history</summary>

Entry 803 describes X alone. It reveals nothing about Y. Request a fresh consistent snapshot with its corresponding feed position, reconcile missing records under the vendor’s deletion rules, then resume from that boundary.

</details>

## Practice

### 1. Quick check

After the cancellation of B at revision 2, the original revision 1 arrives again. What would happen if the importer had completely removed B’s row?

<details>
<summary>Check your answer</summary>

With no retained revision to compare against, the old row could look new and reappear as active. Keeping the cancellation protects against that replay.

</details>

### 2. Restore a shipment deliberately · 8 minutes

1. Leave the original assertions in place. At the end of `demo.py` define `restore = [("B", 3, "Dock")]` and call `print(replay([first, second, restore, second]))`.
2. Record B’s destination and revision. Compare the second batch’s cancellation with B’s restoration.
3. Append a final batch `[("A", 3, "North")]` to that replay call. Run the script again and explain why A’s stored value did or did not change.

<details>
<summary>Check your work</summary>

Append `[("B", 3, "Dock")]` and then `second`. B remains active at Dock. A conflicting revision 3 is silently ignored here. Quarantine equal revisions with different payloads if the source cannot guarantee immutable revisions. The final rows should be `[("A", 3, "West"), ("B", 3, "Dock")]`. Report different content at the same revision to the source owner.

</details>

## Quiz

1. A batch contains feed positions 51–60. Position 57 failed and every other write succeeded. What is the latest safe checkpoint for a reader that resumes after it?
   - A. 56
   - B. 57
   - C. 60

2. What does comparing complete stored rows after replay reveal that comparing counts could miss?
   - A. The time needed to open the next connection
   - B. The number of workers used by the vendor
   - C. A stale destination replacing a corrected one

3. When could it be safe to discard deletion markers under this design?
   - A. Once the active report contains no canceled shipments and its totals match the source
   - B. Once older revisions can no longer return through any supported replay path
   - C. Once the next batch commits without changing any canceled shipment

<details>
<summary>Answers and explanations</summary>

1. **A** — Only changes through 56 are confirmed as a continuous sequence. Resume at 57 and tolerate replay of later successes.
2. **C** — One row can replace another while leaving the total unchanged.
3. **B** — An old backup or backfill can revive a deleted shipment while stale records can still arrive.

</details>

## Interview

Take four minutes. Score one each for explaining stale deletes, comparing full state on replay and defining how long historical files can return before deletion markers expire.

## Handoff

“Only A is ready to ship. Data operations should verify the source revision guarantee and retention window before scheduling backfills.”

## Sources

- [Debezium PostgreSQL connector](https://github.com/debezium/debezium/blob/main/documentation/modules/ROOT/pages/connectors/postgresql.adoc#L87-L100) describes how a snapshot connects to a change stream and why earlier history can disappear. The retained SQL marker here is a local application choice.
- [SQLite UPSERT tests](https://github.com/sqlite/sqlite/blob/master/test/upsert1.test) demonstrate updating a row on a key conflict.

---

[← Data quality and schema evolution](../DAT-06/README.md) · [Data and SQL](../../topics/DAT.md) · [Warehouses, lineage and operational analytics →](../DAT-08/README.md)
