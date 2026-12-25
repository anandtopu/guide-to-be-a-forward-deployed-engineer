# DAT-07 · Pipelines, backfills and change capture

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Prerequisites DAT-06, DAT-03**. Use Python 3.10+ and SQLite 3.24+. You should understand transactions and how source records can change.

## Scenario

After a weekend outage, yesterday's corrected shipment arrives alongside a cancellation. The team must rerun a historical batch afterward. A canceled shipment must never return to the packing list.

## How it works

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

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Batch two contains a late correction and a deletion. A missing destination represents deletion by explicit agreement in this fixture.

Run the example from the guide root with `python3 tools/example.py DAT-07`.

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

`excluded.rev` is the incoming revision. The update condition rejects revision 2 for A after revision 3 arrives. Commit each batch before recording its completion.

## Practice

In eight minutes replay a version 3 restoration of B followed by the old cancellation. Then try a different destination with the same revision as A.

<details>
<summary>Check your work</summary>

Append `[("B", 3, "Dock")]` and then `second`. B remains active at Dock. A conflicting revision 3 is silently ignored here. Quarantine equal revisions with different payloads if the source cannot guarantee immutable revisions.

</details>

## Interview

Take four minutes. Score one each for explaining stale deletes, comparing full state on replay and defining how long historical files can return before deletion markers expire.

## Handoff

“Only A is ready to ship. Data operations should verify the source revision guarantee and retention window before scheduling backfills.”

## Sources

- [Debezium PostgreSQL connector](https://github.com/debezium/debezium/blob/main/documentation/modules/ROOT/pages/connectors/postgresql.adoc) describes row changes and Kafka tombstone events. The retained SQL marker here is a local application choice.
- [SQLite UPSERT tests](https://github.com/sqlite/sqlite/blob/master/test/upsert1.test) demonstrate updating a row on a key conflict.
