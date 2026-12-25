# DAT-09 · Live schema changes and cutover

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 9 of 9

**30 minutes** · Intermediate · Python 3.10+ with SQLite 3.35+ · Builds on [DAT-07](../DAT-07/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Rename a live column while two application versions keep working, and name the last safe point to go back.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A road crew replacing a bridge builds the new one beside the old one. Traffic uses both for a while. The crew removes the old bridge only when nobody drives on it.

You can change a live database the same way. **Expand** means adding the new structure while the old one still works. **Contract** means removing the old structure once nothing uses it. Between the two you copy existing data, compare both sides and move the readers. Most of these small steps can be undone.

## Scenario

A dental lab tracks crowns and bridges in a table called `cases`. The column `due` has caused arguments, because some staff read it as the day the case leaves the lab and others as the day the patient needs it. The team wants to call it `due_date` and document its meaning.

The lab runs its application on several servers and updates them one at a time. For about an hour, version 1 and version 2 run side by side. Version 1 asks for `due`. Version 2 asks for `due_date`. The lab cannot stop taking cases.

A direct rename takes one statement. The moment it finishes, every version 1 server fails with `no such column: due`.

### How it works

```mermaid
stateDiagram-v2
    [*] --> Original
    Original --> Expanded: Add column and copying
    Expanded --> Backfilled: Copy old rows
    Backfilled --> Switched: Compare then move readers
    Switched --> Backfilled: Go back safely
    Switched --> Contracted: Stop copying and drop old
    Contracted --> [*]
```

The database can stay in any of these states for days. The team can move back from Switched because both columns still receive every change. There is no such arrow from Contracted.

**Copying** needs a mechanism. This lesson uses a **trigger**, a rule the database runs whenever a row changes. A write to either column updates the other. Some teams make the application write both columns instead. That works only if every running version does it.

```mermaid
sequenceDiagram
    participant A as Version 1
    participant D as Database
    participant B as Version 2
    A->>D: Set due to March 10
    D->>D: Copy to due_date
    B->>D: Read due_date
    D-->>B: March 10
```

Version 2 sees the write, and version 1 needs no change.

## Worked example

The table starts with case 1 due on `03-02` and case 2 due on `03-05`.

| Step | Case 1 `due` | Case 1 `due_date` | What works |
| --- | --- | --- | --- |
| Expand | 03-02 | empty | Version 1. New writes from either version. |
| Backfill | 03-02 | 03-02 | Both versions, for every row. |
| Stop copying | 03-02 | 03-20 after an edit | Version 2 only. |
| Drop `due` | gone | 03-20 | Version 2 only. |

1. **Expand.** Add an empty `due_date` column and three triggers. New writes now reach both columns. Cases 1 and 2 were saved earlier, so version 2 finds no date for them. Two rows differ.
2. **Backfill.** Copy `due` into `due_date` wherever it is still empty. The triggers are already running, so an edit made during the copy is not lost.
3. **Compare.** Count rows where the columns differ. The answer must be zero before version 2 takes over the reads.
4. **Switch.** Deploy version 2 on every server. Wait until no version 1 process remains.
5. **Contract.** Turn off the copying. Version 2 then moves case 1 to `03-20`, and `due` still says `03-02`. A return to version 1 now would show staff the wrong date without any error.

**The last safe point to go back is just before copying stops.** Dropping the column looks more dangerous, but by then the data has already diverged.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DAT-09`. An older SQLite stops it with a clear message.

<!-- run-example -->
```python
import sqlite3

if sqlite3.sqlite_version_info < (3, 35):      # DROP COLUMN needs 3.35
    raise SystemExit(f"needs SQLite 3.35+, found {sqlite3.sqlite_version}")
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE cases(id INTEGER PRIMARY KEY, due TEXT)")

def save(column, case, day):       # version 1 uses due, version 2 due_date
    if not db.execute(f"UPDATE cases SET {column}=? WHERE id=?", (day, case)).rowcount:
        db.execute(f"INSERT INTO cases(id, {column}) VALUES (?, ?)", (case, day))

def read(column, case):
    return db.execute(f"SELECT {column} FROM cases WHERE id=?", (case,)).fetchone()[0]

def both_work(case):               # each version sees the other's writes
    for writer, reader in [("due", "due_date"), ("due_date", "due")]:
        for day in ("03-10", "03-12"):         # an insert, then an update
            save(writer, case, day)
            assert read(reader, case) == day
        case += 1

def differ():
    return db.execute("SELECT count(*) FROM cases WHERE due IS NOT due_date").fetchone()[0]

save("due", 1, "03-02")
save("due", 2, "03-05")
db.executescript("""
ALTER TABLE cases ADD COLUMN due_date TEXT;
CREATE TRIGGER copy_insert AFTER INSERT ON cases BEGIN
  UPDATE cases SET due = coalesce(NEW.due, NEW.due_date),
    due_date = coalesce(NEW.due_date, NEW.due) WHERE id = NEW.id; END;
CREATE TRIGGER copy_old AFTER UPDATE OF due ON cases WHEN NEW.due IS NOT NEW.due_date
  BEGIN UPDATE cases SET due_date = NEW.due WHERE id = NEW.id; END;
CREATE TRIGGER copy_new AFTER UPDATE OF due_date ON cases WHEN NEW.due IS NOT NEW.due_date
  BEGIN UPDATE cases SET due = NEW.due_date WHERE id = NEW.id; END;
""")
both_work(3)
assert read("due_date", 1) is None             # version 2 must wait
print("expanded, rows that differ:", differ())
db.execute("UPDATE cases SET due_date = due WHERE due_date IS NULL")
both_work(5)
print("backfilled, rows that differ:", differ())
assert differ() == 0                           # last safe point to go back
for name in ("copy_insert", "copy_old", "copy_new"):
    db.execute(f"DROP TRIGGER {name}")
save("due_date", 1, "03-20")
print("copying off:", read("due", 1), "is stale,", read("due_date", 1), "is current")
db.execute("ALTER TABLE cases DROP COLUMN due")
try:
    read("due", 1)
except sqlite3.OperationalError as error:
    print("version 1 fails:", error)
else:
    raise AssertionError("old column still present")
```

```text
expanded, rows that differ: 2
backfilled, rows that differ: 0
copying off: 03-02 is stale, 03-20 is current
version 1 fails: no such column: due
```

</details>

On a large table, backfill in small batches and record the last ID copied. Check which locks each statement takes on your database. In PostgreSQL, `ALTER TABLE` blocks all other access to the table unless its documentation says otherwise for that form. Even a quick change can wait behind a long query and hold up everyone after it. Rehearse on a copy of production size.

## Field case

### Every booking is present and 54 cancellations are missing

A ferry company moves its bookings to a new database. A change feed copies each edit across, and every edit has a position number. This move from one system to another is a **cutover**. The figures are fictional.

| Time | Old database | New database | Bookings in each |
| --- | --- | --- | ---: |
| 22:00 | Writes stopped at position 5,120 | Applied through 5,066 | 18,400 |
| 22:06 | 5,120 | Applied through 5,120 | 18,400 |
| 22:10 | Read only | Open for sales | 18,400 |

At 22:00 the counts already match, and someone suggests opening early. The 54 missing edits are all cancellations. A cancellation changes a status and leaves the number of rows alone. Opening at 22:00 would put 54 cancelled passengers back on the boarding list.

Wait until the position matches, then compare each booking's status. Zero differences at 22:06 is the evidence for opening.

**A fault at 22:25.** The new database has sold 30 bookings. Now the ticket printer cannot read from it. The vendor expects a fix by midnight, and boarding starts at 05:30. Nothing copies changes back to the old database. Should the team switch back?

<details>
<summary>Weigh the 30 new bookings</summary>

Stay on the new database. Sales work, and the tickets can be printed after midnight with hours to spare. The old database knows nothing about the 30 bookings, so switching back would drop them unless the team pauses sales, copies them over and compares again. The free way back closed with the first new sale after 22:10.

Agree on a limit now. If the printer still fails at 02:00, print a boarding list from the new database. Next time, set up copying in the reverse direction before opening.

</details>

## Practice

### 1. Quick check

The compare step reports zero differences. Version 2 is on every server except one that nobody noticed, which still runs version 1. The team turns off copying. What happens to a case edited on that server?

<details>
<summary>Check your reasoning</summary>

Version 1 writes to `due` and succeeds. Nothing copies the change to `due_date`, so everyone using version 2 sees the old date. No error alerts anyone. Before you turn off copying, look for queries that still use `due`, including scheduled reports and scripts.

</details>

### 2. Break the expand step in eight minutes

1. In a scratch copy, change the first table definition to `due TEXT NOT NULL`, meaning the column refuses an empty value. Predict which version fails first, then run it.
2. Restore the original. Delete the two lines that create `copy_new` and run it again. Find which promise is now broken.
3. Write one sentence for the release plan about each failure.

<details>
<summary>Check your work</summary>

The first change fails with `NOT NULL constraint failed: cases.due`. Version 2 inserts a case without mentioning `due`, and the database rejects it before the trigger can fill the value. Relax the old rule as part of the expand step.

The second change stops at the assertion inside `both_work`. A version 2 edit no longer reaches `due`, so version 1 reads the earlier date. One-way copying supports moving forward and gives no safe way back.

</details>

## Quiz

1. Copying is running in both directions and the backfill has finished. Which check best supports moving readers to the new column?
   - A. The table has the same number of rows as before
   - B. No row has different values in the two columns
   - C. The backfill finished without reporting an error

2. A team wants to go back to version 1 after switching to version 2. When does that first risk showing outdated values?
   - A. When version 2 begins to read the new column
   - B. When the old column is dropped from the table
   - C. When changes stop being copied to the old column

3. Why should copying start before the backfill?
   - A. Edits made during the backfill still reach the new column
   - B. The backfill runs faster when the triggers are already in place
   - C. The old column can be dropped as soon as the backfill ends

<details>
<summary>Answers and explanations</summary>

1. **B** — Comparing values finds rows that are empty or outdated. Row counts stay equal even when every new value is missing.
2. **C** — From then on version 2 writes are absent from the old column. Dropping it later causes a visible error, after the values have already diverged.
3. **A** — Without copying, a row edited after it was backfilled would keep the earlier value in the new column.

</details>

## Interview

In three minutes, plan a column rename for a customer that cannot accept downtime. Then add that a nightly report, owned by another team, reads the old name. Score one point each for keeping both versions working, comparing values before the switch, naming the last safe point to go back, and getting the report's owner to agree before contracting.

**Handoff.** Give the lab manager the switch time and what staff will notice, which should be nothing. The release owner records the comparison result and who approved turning off copying. The database owner drops the old column on a later date, after a full week that includes every scheduled report.

## Sources

- [Parallel change](https://martinfowler.com/bliki/ParallelChange.html) by Danilo Sato describes the expand, migrate and contract phases, and warns that skipping the final phase leaves you worse off.
- [SQLite ALTER TABLE](https://www.sqlite.org/lang_altertable.html) documents renaming, adding and dropping columns, and why a drop fails while other parts of the schema still mention the column. The [3.35.0 release notes](https://www.sqlite.org/releaselog/3_35_0.html) show when dropping was added.
- [PostgreSQL ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) states that an ACCESS EXCLUSIVE lock is taken unless a form says otherwise. The triggers and dates here are a local example.

---

[← Warehouses, lineage and operational analytics](../DAT-08/README.md) · [Data and SQL](../../topics/DAT.md) · [Choose another topic →](../../README.md#learn-by-topic)
