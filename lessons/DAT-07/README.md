# DAT-07 · Pipelines, backfills and change capture

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 7 of 9

**55 minutes** · Advanced · Builds on [DAT-06](../DAT-06/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Replay historical shipments without undoing later corrections or bringing canceled shipments back.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every step is shown with the change that arrives and the row that is stored, so you can follow on paper. To run the code you need Python 3.10 or later with SQLite 3.24 or later. Names, companies and numbers are fictional, apart from the public case and links under [Go deeper](#go-deeper).

**You should be able to**

- Explain what commit and rollback do, and read `with db:` around several writes. See [How it works in DAT-03](../DAT-03/README.md#how-it-works).
- Account for every row of an incoming file and hold the ones you cannot trust. See the [worked example in DAT-06](../DAT-06/README.md#worked-example).
- Read a short Python function, a loop and a list of tuples. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains them.
- Explain why the position of a row in a file does not prove that it is newer. See [How it works in DAT-06](../DAT-06/README.md#how-it-works).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Revision.** A number the source raises by one or more each time it changes a record, so you can tell which version is newer. New in this lesson.
- **Change feed.** An ordered list of the inserts, updates and deletes made in another system. New in this lesson.
- **Backfill.** Loading historical data again, or for the first time, after the live flow has started. New in this lesson.
- **Upsert.** One SQL statement that inserts a row, or updates it when its key already exists. New in this lesson.
- **Deletion marker.** A stored row that says "this record was deleted at revision 2". Many tools call it a tombstone. New in this lesson.
- **Checkpoint.** A saved note of how far through a feed you have safely got. New in this lesson.
- **Consistent snapshot.** A copy of every record as it stood at one single moment. New in this lesson.
- **Transaction.** A group of changes that the database keeps together or not at all. Taught in [DAT-03](../DAT-03/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A program opens a transaction, saves two rows and crashes before the commit. How many of the two rows are in the database when it starts again?</summary>

None. The commit is the step that makes changes permanent. Without it, the database discards both. If you expected one or two rows, reread [How it works in DAT-03](../DAT-03/README.md#how-it-works). This lesson uses the rule to save data and progress together.

</details>

<details>
<summary>2. A file holds shipment C twice, with 500 grams on line 3 and 700 grams on line 4. Why did DAT-06 hold both rows?</summary>

The later line is not proof of a later measurement, and the file gave no other way to choose. If you would keep line 4, reread the [worked example in DAT-06](../DAT-06/README.md#worked-example). This lesson adds the missing fact, a number from the source that says which version is newer.

</details>

**Pick your path.** New to repeated imports: read in order. Already write upserts: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A school posts three versions of a bus route. A parent downloads version 3 today, then finds an older email with version 2 tomorrow. The email arrived later, and it is still the older instruction.

Data moves between systems in the same way. Files are late, networks send things twice and someone reruns last month’s import. If your program believes whatever arrived last, an old file can overwrite a correction. A **revision** is the version number on the bus route: a number that the source raises each time it changes a record. Save it beside the record, compare it with every new arrival and keep the higher one.

Two jobs bring old and new data together.

| | Change feed | Backfill |
| --- | --- | --- |
| What it carries | Each insert, update and delete, soon after it happens | Records from the past |
| Why you run it | To keep a copy up to date | To fill a gap, fix a bug or add a new field for old records |
| What can go wrong | A change arrives late, twice or not at all | Old values overwrite newer ones |

Following another system’s changes is often called **change data capture**. A program that moves data through a series of steps like these is a **pipeline**.

A cancellation needs a revision too. Suppose version 3 of the bus route says "route withdrawn". If the parent throws every copy away, the old email looks like a valid timetable again. Keeping a note that says "withdrawn at version 3" protects them. In a database that note is a **deletion marker**.

A customer cares because the failures are visible and embarrassing. A parcel goes to an address that was corrected last week. A canceled order is packed and shipped. Each one passed every row check, because the old data was perfectly valid on the day it was written.

## Scenario

A courier’s shipment feed was down all weekend. On Monday the missed changes arrive together, in no reliable order. Among them are a corrected destination and a cancellation. Later the same day the team must also rerun a historical batch, because a bug left some old shipments out.

The warehouse lead says, "I print the packing list at four. A canceled shipment must never come back onto it, whatever you rerun." You succeed when the packing list shows the latest destination of every active shipment, canceled shipments stay off it and running any file a second time changes nothing.

### How it works

```mermaid
flowchart LR
    Changes --> Compare{Newer revision?}
    History --> Compare
    Compare -->|Yes| Save[Save state or deletion marker]
    Compare -->|No| Ignore
    Save --> Visible[Show active rows]
```

The diagram shows live changes and old history meeting at the same question: is this revision newer than the one we stored? If yes, the new state or a deletion marker is saved. If no, the change is ignored. The packing list shows only the active rows. The seven steps below build this.

Five changes arrive for two shipments. Each one gives the shipment’s full destination, or says that it was canceled.

| Arrival | Shipment | Revision | Destination |
| ---: | --- | ---: | --- |
| 1 | M | 1 | North |
| 2 | N | 1 | East |
| 3 | M | 3 | West |
| 4 | N | 2 | canceled |
| 5 | M | 2 | South |

#### Step 1. See what "the last arrival wins" does

Store each change over the one before. After arrival 5, shipment M is going to South. The source changed South to West at revision 3, so the parcel goes to the wrong place. The rule used the order of arrival, which only tells you about the network.

#### Step 2. Compare revisions

Keep the revision with the row. Accept a change only when its revision is higher than the stored one. Compare within one shipment. Revision 3 of M says nothing about N.

| Arrival | Incoming | Stored revision before | Newer? | Row after |
| ---: | --- | --- | --- | --- |
| 1 | M, 1, North | none | Yes | M, 1, North |
| 2 | N, 1, East | none | Yes | N, 1, East |
| 3 | M, 3, West | 1 | Yes, 3 > 1 | M, 3, West |
| 4 | N, 2, canceled | 1 | Yes, 2 > 1 | N, 2, canceled |
| 5 | M, 2, South | 3 | No, 2 < 3 | M, 3, West |

M now ends at West. Shuffle the five arrivals and work the table again. The final rows are always the same, because the highest revision wins wherever it appears.

#### Step 3. Let one statement do the comparison

You could read the stored revision, compare it in Python and then write. Between the read and the write, another connection might save something newer. An **upsert** makes the comparison and the write in one statement.

```sql
INSERT INTO shipments VALUES (?, ?, ?)
ON CONFLICT(id) DO UPDATE SET rev = excluded.rev, dest = excluded.dest
WHERE excluded.rev > shipments.rev;
```

Read it in three parts.

- `INSERT INTO shipments VALUES (?, ?, ?)` tries to add the row. If the ID is new, that is all that happens.
- `ON CONFLICT(id) DO UPDATE SET ...` says what to do when a row with this ID exists. `id` must be a primary key or unique, or the database cannot notice the clash.
- `WHERE excluded.rev > shipments.rev` allows the update only for a newer revision. `excluded` is SQL’s name for the row you tried to insert. `shipments` is the row already stored.

#### Step 4. Store a cancellation as a row

A canceled shipment keeps its row with an empty destination. The table after arrival 5 looks like this.

| id | rev | dest |
| --- | ---: | --- |
| M | 3 | West |
| N | 2 | NULL |

The packing list asks only for active rows.

```sql
SELECT id, dest FROM shipments WHERE dest IS NOT NULL;
```

| id | dest |
| --- | --- |
| M | West |

The row for N looks like clutter. The first practice exercise asks what happens without it.

A cancellation must be stated. If a file simply leaves N out, that says nothing about N. The file may cover one region or one day.

#### Step 5. Replay without fear

To **replay** is to process changes you may have processed before. Run all five arrivals again. M meets revisions 1, 3 and 2 against a stored 3. N meets 1 and 2 against a stored 2. None is higher, so nothing changes. An operation you can safely repeat is called **idempotent**, a word that [INT-03](../INT-03/README.md) explains in full. When an import stops halfway and nobody knows how far it got, you can run it again.

Equal revisions deserve one more thought. They should carry identical facts. If revision 3 arrives once as West and once as Dock, the source has broken its promise, and no rule of yours can say which is true. Report it.

#### Step 6. Save your place together with the data

A long feed is read in pieces. A **checkpoint** records the last position you have fully applied, so that a restart knows where to continue. Save the data and the checkpoint in one transaction. Then a crash leaves either both or neither. The field case shows what goes wrong when the checkpoint is saved first.

#### Step 7. Ask what a change contains

Everything above assumes that each change carries the **complete state** of the record. Some feeds send only what changed.

| Revision | Feed with complete state | Feed with changes only |
| ---: | --- | --- |
| 1 | Stop at School Lane, pickup 08:00 | Stop at School Lane, pickup 08:00 |
| 2 | Stop at Mill Road, pickup 08:00 | Stop at Mill Road |
| 3 | Stop at Mill Road, pickup 08:15 | Pickup 08:15 |

Suppose revision 2 is lost. With complete state, revision 3 still gives you the right stop and the right time. With changes only, you would keep School Lane and the new time, a timetable that never existed. For that kind of feed you must apply every revision in order. When one is missing, stop and fetch it, or fetch the complete record.

## Worked example

The courier sends two files. In the tables, `None` is Python’s word for a missing value. Here it means that the shipment was canceled.

| File | Shipment | Revision | Destination |
| --- | --- | ---: | --- |
| First | A | 1 | North |
| First | B | 1 | East |
| Second | A | 3 | West |
| Second | B | 2 | `None` |
| Second | A | 2 | South |

Before you read on, predict the packing list after both files. Then predict it after both files are sent again in the wrong order.

1. **First file.** The table is empty, so both rows are inserted: A at North and B at East, both at revision 1.
2. **A, revision 3, West.** 3 > 1, so replace North.
3. **B, revision 2, `None`.** 2 > 1, so store the deletion marker and hide B from the packing list.
4. **A, revision 2, South.** 2 > 3 is false, so ignore this late update.
5. **The result.** A is at revision 3, going West. B is at revision 2, canceled. The packing list holds only A.
6. **Replay the second file, then the first.** For A the comparisons are `3 > 3`, `2 > 3` and `1 > 3`. For B they are `2 > 2` and `1 > 2`. All five are false, so nothing changes. B’s marker still protects against its original East row.

```mermaid
sequenceDiagram
    participant F as File
    participant T as Shipments table
    participant P as Packing list
    F->>T: A revision 3 West
    T-->>F: Saved over revision 1
    F->>T: B revision 2 canceled
    T-->>F: Marker saved
    F->>T: A revision 2 South
    T-->>F: Ignored because 3 is stored
    P->>T: Which shipments are active
    T-->>P: A to West
```

The diagram follows the second file. The table saves revision 3 for A, then the marker for B, and ignores the late revision 2 for A. When the packing list asks for active shipments, it hears only about A.

The stored revision of a shipment can only go up. That one property is why the order of arrival stops mattering.

The program below runs the two files once, then runs them with both repeated in the wrong order, and checks that every stored row is the same. Comparing complete rows matters. Two tables can hold the same number of rows and disagree about where a parcel is going.

Four pieces of the code carry the idea.

| Code | What it means |
| --- | --- |
| `("B", 2, None)` | One change: the shipment, its revision and its destination. Python’s `None` is stored as `NULL` |
| `replay([first, second, second, first])` | Build an empty database and load four files, in this order |
| `with db:` | Commit the whole file if the block finishes. Roll it all back if anything fails |
| `db.executemany(sql, batch)` | Run the upsert once for each change in the file. The three `?` gaps take the three values |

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

Each file is committed as one batch by `with db:`. If the program stopped in the middle of the second file, the whole file would roll back and you could send it again. Commit each batch before you record its completion.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Ordering by the time a change arrived | A late message overwrites a newer one | Order by a revision that the source assigns |
| Deleting the row when a record is canceled | Nothing is left to compare an old file against | Keep the ID and revision as a deletion marker |
| Treating a record that is missing from a file as deleted | A partial file wipes out valid records | Delete only on an explicit statement, or after comparing with a complete snapshot |
| Saving the checkpoint before the data | A crash skips changes, and nobody notices | Save both in one transaction, or save the data first and make replay safe |
| Skipping a revision in a feed that sends only changes | The stored record mixes old and new values | Stop at the gap and fetch the missing change or the full record |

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

Reversing the writes is dangerous. If position 802 is saved before the data commits, a crash can skip Y entirely. Store changes and checkpoint in one transaction when possible. Otherwise make replay safe and advance the checkpoint only after the data has been committed.

**Outage.** The saved position is 800 but the vendor now retains entries only from 803. Can the reader jump ahead?

<details>
<summary>Recover the missing history</summary>

Entry 803 describes X alone. It reveals nothing about Y. Request a fresh consistent snapshot with its corresponding feed position, reconcile missing records under the vendor’s deletion rules, then resume from that boundary.

</details>

## Practice

### 1. Basic · Remove the marker and replay

After the cancellation of B at revision 2, the original revision 1 arrives again. What would happen if the importer had completely removed B’s row?

<details>
<summary>Check your answer</summary>

With no retained revision to compare against, the old row could look new and reappear as active. Keeping the cancellation protects against that replay.

</details>

### 2. Intermediate · Restore a shipment deliberately

Allow 8 minutes. Work in the `demo.py` you saved from the worked example.

1. Leave the original assertions in place. At the end of `demo.py` define `restore = [("B", 3, "Dock")]` and call `print(replay([first, second, restore, second]))`.
2. Record B’s destination and revision. Compare the second batch’s cancellation with B’s restoration.
3. Append a final batch `[("A", 3, "North")]` to that replay call. Run the script again and explain why A’s stored value did or did not change.

<details>
<summary>Check your work</summary>

B is active at Dock with revision 3. The second file’s cancellation is revision 2, so it is older and is ignored. In step 3, A stays at West: `3 > 3` is false, so the conflicting revision 3 is dropped without a word. Hold equal revisions with different values for review if the source cannot promise that a revision never changes. The final rows should be `[("A", 3, "West"), ("B", 3, "Dock")]`. Report different content at the same revision to the source owner.

</details>

### 3. Advanced · Survive a crash at every step

Allow 60 to 75 minutes. Use Python and its built-in SQLite. This task builds the reader from the field case and combines it with transactions from [DAT-03](../DAT-03/README.md#how-it-works).

The courier’s vendor gives you a consistent snapshot taken at feed position 800, and the feed that follows it. The operations manager has three rules. A crash at any moment must not lose or invent a change. If the feed no longer holds the position you need, the reader must refuse to continue. And two different facts with the same revision must be reported to the vendor.

Start from this data.

```python
import sqlite3

SNAPSHOT_AT, SNAPSHOT = 800, [("X", 12, "East"), ("Y", 1, "North")]
FEED = [  # position, shipment, revision, destination or None for canceled
    (801, "X", 13, "West"), (802, "Y", 2, None), (803, "X", 14, "South"),
    (804, "Z", 1, "Dock"), (805, "X", 14, "North"), (806, "Z", 2, "Pier"),
]
ARCHIVE = [("X", 11, "Yard"), ("Y", 1, "North"), ("W", 3, "Quay"), ("Z", 2, "Pier")]


class Crash(Exception):
    pass


def new_database():
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.executescript("""
    CREATE TABLE shipments(id TEXT PRIMARY KEY, rev INTEGER NOT NULL, dest TEXT);
    CREATE TABLE conflicts(id TEXT, rev INTEGER, kept TEXT, refused TEXT,
                           UNIQUE(id, rev, refused));
    CREATE TABLE progress(only INTEGER PRIMARY KEY CHECK (only = 1),
                          position INTEGER NOT NULL);
    """)
    return db
```

The `progress` table can hold only one row, because its `CHECK` rule allows only the key 1. These pieces of code help.

| Code | What it means |
| --- | --- |
| `isolation_level=None` | Python leaves transactions to you, so write `BEGIN`, `COMMIT` and `ROLLBACK` yourself |
| `class Crash(Exception): pass` | Define a new kind of error called `Crash`. You raise it on purpose to stand in for a power cut |
| `for position, *change in batch` | Put the first value in `position` and the rest in a list called `change` |
| `store(db, *change)` | Hand over the items of `change` as separate values |
| `feed[start:start + 2]` | A slice: two entries of the feed, beginning at `start` |
| `except BaseException:` then `raise` | Do something on any failure, such as a rollback, and then let the error continue |
| `INSERT OR IGNORE` | SQLite’s way to skip a row that would break a `UNIQUE` rule |
| `nonlocal writes` | Let a function inside another function change the outer one’s counter |

Do these things.

1. Load the snapshot and its position in one transaction. Then read the feed from the checkpoint, two entries at a time. Each pair and its new checkpoint must commit together.
2. Record a conflict when an equal revision carries a different destination. Keep the stored value.
3. Raise an error when the first entry in the feed comes after the next position you need.
4. Count each stored feed entry and each checkpoint update as one write. Raise `Crash` after the first write, then after the second and so on, each time with a new database. Restart after each crash and compare all three tables with a run that never crashed.
5. Backfill from `ARCHIVE`. It is an old file, and shipment W is not in the snapshot. Decide what to do with W before you write the code.

Hand in the program, its output and one sentence for the vendor about the conflict.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and SQLite 3.49. Put it below the starting code.

```python
def store(db, key, rev, dest):
    """Apply one full-state change. Return what happened to it."""
    row = db.execute("SELECT rev, dest FROM shipments WHERE id = ?", (key,)).fetchone()
    if row is None or rev > row[0]:
        db.execute("""INSERT INTO shipments VALUES (?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET rev = excluded.rev, dest = excluded.dest
            WHERE excluded.rev > shipments.rev""", (key, rev, dest))
        return "applied"
    if rev < row[0]:
        return "older"
    if dest == row[1]:
        return "repeat"
    db.execute("INSERT OR IGNORE INTO conflicts VALUES (?, ?, ?, ?)", (key, rev, row[1], dest))
    return "conflict"


def bootstrap(db):
    db.execute("BEGIN")
    for change in SNAPSHOT:
        store(db, *change)
    db.execute("INSERT INTO progress VALUES (1, ?)", (SNAPSHOT_AT,))
    db.execute("COMMIT")


def follow(db, feed, size=2, crash_at=None):
    """Read from the checkpoint. Save data and checkpoint in one transaction."""
    writes = 0

    def step():
        nonlocal writes
        writes += 1
        if writes == crash_at:
            raise Crash
    done = db.execute("SELECT position FROM progress").fetchone()[0]
    if feed and feed[0][0] > done + 1:
        raise LookupError(f"feed starts at {feed[0][0]}, need {done + 1}: take a new snapshot")
    todo = [entry for entry in feed if entry[0] > done]
    for start in range(0, len(todo), size):
        batch = todo[start:start + size]
        db.execute("BEGIN")
        try:
            for position, *change in batch:
                store(db, *change)
                step()
            db.execute("UPDATE progress SET position = ?", (batch[-1][0],))
            step()
            db.execute("COMMIT")
        except BaseException:
            db.execute("ROLLBACK")
            raise
    return writes


def state(db):
    return [db.execute(f"SELECT * FROM {t} ORDER BY 1, 2").fetchall()
            for t in ("shipments", "conflicts", "progress")]


clean = new_database()
bootstrap(clean)
total = follow(clean, FEED)
for rows in state(clean):
    print(rows)

for crash_at in range(1, total + 1):
    db = new_database()
    bootstrap(db)
    try:
        follow(db, FEED, crash_at=crash_at)
        raise AssertionError("the crash did not happen")
    except Crash:
        follow(db, FEED)
    assert state(db) == state(clean), crash_at
print(total, "crash points, same result every time")

late = new_database()
bootstrap(late)
try:
    follow(late, FEED[2:])
except LookupError as error:
    print("refused:", error)


def backfill(db, change):
    """Load history, and never create a shipment the snapshot did not know."""
    known = db.execute("SELECT 1 FROM shipments WHERE id = ?", (change[0],)).fetchone()
    return store(db, *change) if known else "ask the source"


print("backfill:", [(change[0], backfill(clean, change)) for change in ARCHIVE])
print("active:", clean.execute(
    "SELECT id, dest FROM shipments WHERE dest IS NOT NULL ORDER BY id").fetchall())
```

```text
[('X', 14, 'South'), ('Y', 2, None), ('Z', 2, 'Pier')]
[('X', 14, 'South', 'North')]
[(1, 806)]
9 crash points, same result every time
refused: feed starts at 803, need 801: take a new snapshot
backfill: [('X', 'older'), ('Y', 'older'), ('W', 'ask the source'), ('Z', 'repeat')]
active: [('X', 'South'), ('Z', 'Pier')]
```

A correct result has these features.

- **Nine crash points.** There are six feed entries and three checkpoint updates. A crash rolls back the current pair and its checkpoint, so the restart begins at the right entry. Try saving the checkpoint in its own transaction before the data. All nine runs then end with a wrong table. A crash in the first pair, for example, leaves Y going North when it was canceled.
- **The conflict is recorded once.** Entry 805 says that revision 14 of X is North. Entry 803 said South. South stays, and the disagreement is stored for a person. The `UNIQUE` rule stops a replay from recording it again.
- **The gap is refused.** With entries 801 and 802 gone, the reader would never learn that Y was canceled.
- **W is not made active.** The snapshot was complete at position 800 and did not contain W, so W was not a live shipment by then. Its deletion marker, if there ever was one, is older than your copy. The normal rule would see no stored revision and put W back on the packing list. Only the source can say what happened to it.
- **Y stays canceled.** Its archive row is revision 1 and the marker holds revision 2.

`store` reads the stored revision to name the outcome, and the upsert still repeats the comparison. This version has one writer. With several, the `WHERE` in the upsert is what protects you.

For the vendor: "Feed entries 803 and 805 give shipment X two destinations, South and North, both at revision 14. We kept South. Which is right, and can a revision be reused?"

A reviewer would ask how long the vendor keeps feed entries. That number tells you how long your reader may be down before it needs a new snapshot.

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

Both checks in that handoff are questions about the source. The first is whether every change raises the revision, including a cancellation. The second is how far back a file or feed can reach, because that decides how long deletion markers must stay. The warehouse lead owns the packing list and needs only one line: which shipments are active, and as of what time.

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 120 minutes.

### In the field

**Find out what orders the changes.** A good source revision is a gift. Often you will be offered something weaker.

| What the source offers | How far you can trust it |
| --- | --- |
| A revision per record | Best. Ask whether deletes raise it and whether it can be reused |
| A position in the database’s own change log | Reliable order for one database. It says nothing about order across two databases |
| An `updated_at` time | Two changes can share a time, clocks can disagree and some updates forget to set it |
| The time a file arrived | Tells you about the delivery only |

**Reading a log beats asking repeatedly.** The simplest way to capture changes is a scheduled query for rows whose `updated_at` is recent. Shopify’s engineers [described its limits](https://shopify.engineering/capturing-every-change-shopify-sharded-monolith) when they replaced such a system. A row that is really deleted leaves nothing for the query to find, so every hard delete was missed. A row changed twice between two runs shows only its last value. Databases already write each change to an internal log for their own recovery. Tools such as [Debezium](https://debezium.io/documentation/reference/stable/connectors/postgresql.html), an open-source project, read that log and turn it into a change feed. Debezium starts with a consistent snapshot and then continues from the matching position in the log, as in the field case.

**Schedulers and warehouse tools have words for this.** [Apache Airflow](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html), which runs pipelines on a schedule, has a `backfill` feature that creates runs for past dates. It includes a dry run that lists the dates first. [dbt](https://docs.getdbt.com/docs/build/incremental-models), which builds tables from SQL, calls a table that processes only new rows an incremental model. Its `unique_key` setting updates matching rows in place of adding copies. Read what your tool does when an **older** row arrives with an existing key. Replacing by key alone is "the last arrival wins".

**Plan a backfill like a release.** Teams agree on the range, run one day first and compare it with the source. They run it slowly enough to leave room for live traffic, and they write down which reports will change. [DAT-08](../DAT-08/README.md) shows how to find and recompute the totals built on the corrected rows.

**Where this lesson’s version breaks.** Deletion markers grow forever unless someone removes them. Removing them is safe only when no older copy can return by any route, including backups, archives and a colleague’s laptop. If a law or contract requires personal data to be erased, a marker should hold an ID and a revision and nothing else. The customer’s legal or compliance team decides what may be kept.

### A real case

In 2017 Discord, a chat service, published [how it stored billions of messages](https://discord.com/blog/how-discord-stores-billions-of-messages) in a database called Cassandra. Two of its problems are this lesson at a very large scale.

The first was a race between an edit and a delete. In Cassandra every write is an upsert, and a write may contain only some of the columns. Conflicts are settled column by column, and the last write wins. When one person edited a message while another deleted it, the edit could land after the delete. The result was a row that held the message’s key and its new text, and nothing else. These broken rows showed up as soon as the team began writing live messages to the old and the new database side by side. Errors reported messages with no author.

The team saw two ways out. They could write the whole message back on every edit, but that might bring deleted messages back to life. They chose the other: when a message had no author, which every real message must have, they treated it as damaged and deleted it.

The second problem was the markers themselves. Cassandra stores a delete as a tombstone and keeps it for ten days by default. About six months in, the database began to freeze. The cause was one channel where millions of messages had been deleted and one was left. Loading it meant stepping over millions of tombstones, and took 20 seconds. The team shortened the lifetime of tombstones from ten days to two, which was reasonable because they ran a repair that brings the copies of the data back into agreement every night. They also changed their query code to skip the empty stretches.

The [Cassandra documentation](https://cassandra.apache.org/doc/latest/cassandra/managing/operating/compaction/tombstones.html) explains why the markers cannot simply go. If a server is unreachable for longer than the waiting period, it still holds the old record and nobody else holds the marker. The record then spreads back to the others. The documentation calls it a zombie.

Take three things from it. A partial write that arrives after a delete can create a record that never existed. A marker’s lifetime must be longer than the longest time an old copy can stay away. And markers have a cost, so choose that lifetime on purpose.

### Project task

Build a berth board for a small harbor. It takes 75 to 120 minutes and needs only Python and the SQLite that ships with it. The scenario is fictional.

Sandling Harbor gives each visiting boat a berth. The harbor office changes berths as the weather turns and cancels some bookings. It exports every change with a booking ID, a revision and the full berth, or an empty berth for a canceled booking. The dock crew sees a board of active boats. Last month an old export was loaded by mistake, and the crew kept a berth free for a boat that had canceled.

1. **Build the basic version.** Write about fifteen changes for five bookings, two of which are canceled and stay canceled. Give each change a day number as well, and never use one revision for two different facts. Load the changes with a conditional upsert. Keep the database in a **file**, and store the day beside each booking. Print the board.
   *Acceptance check:* shuffle the changes 200 times, repeat five random ones in each shuffle and load them into an empty database. A database in memory is quicker for this check. The full table is identical every time, and no canceled boat is on the board.
2. **Extend it with a feed and a checkpoint.** Number the changes from 1 and apply them three at a time. Save the checkpoint in the same transaction. Add a command-line option that ends the process with `os._exit(1)` just before a chosen commit. That call stops Python at once, with no clean-up, much like a real crash.
   *Acceptance check:* fifteen changes make five commits. Stop the program at each one in turn and run it again without the option. The final file matches a run that was never stopped. Then swap the order on purpose, committing the checkpoint before the data, and show a run that loses a change. Try every commit, because a later full change to the same booking can hide the loss.
3. **Harden it.** Write a function that loads a dated export and counts each change as applied, older, repeated or in conflict. A conflict is a different berth at the same revision, and it goes into its own table. Add a `purge` command that takes today’s day number and a number of days to keep. It deletes older deletion markers and records the day of the purge. Then write a `unittest` file. [ENG-05](../ENG-05/README.md#practice) shows how one works. The first test purges the markers, then tries to load an old export made before one of the cancellations. It expects that boat to stay off the board. Run it and watch it fail. Now fix it: refuse any export dated before the last purge.
   *Acceptance check:* the test fails before the fix and passes after it. If you remove the date check, it fails again. A second test loads the fifteen changes with one conflicting berth and two repeats added. The four counts add up to 18, and one of them is a conflict.

This prepares you for [CAP-03](../CAP-03/README.md), where readings arrive late after an outage and a dispatcher has to know when they can be trusted.

### Keep learning

- [UPSERT](https://www.sqlite.org/lang_upsert.html) in the SQLite documentation. One page with the exact rules for `ON CONFLICT`, `excluded` and the `WHERE` clause. Suits an Intermediate reader.
- [Capturing Every Change From Shopify’s Sharded Monolith](https://shopify.engineering/capturing-every-change-shopify-sharded-monolith). Compares scheduled queries with reading the log, on a real system. Read the sections on hard deletes and `updated_at` first. Suits an Intermediate reader.
- [Debezium connector for PostgreSQL](https://debezium.io/documentation/reference/stable/connectors/postgresql.html). Read the overview and the parts on snapshots and delete events. Suits an Advanced reader.
- [Data Processing Pipelines](https://sre.google/sre-book/data-processing-pipelines/), a chapter of Google’s free Site Reliability Engineering book. It explains why large pipelines that run on a timer become fragile, and what replaced them. Suits an Advanced reader.
- [Tombstones](https://cassandra.apache.org/doc/latest/cassandra/managing/operating/compaction/tombstones.html) in the Cassandra documentation. Read the sections on zombies and the grace period. Suits an Advanced reader.

## Sources

- [Debezium 3.8 PostgreSQL connector](https://github.com/debezium/debezium/blob/v3.8.0.Final/documentation/modules/ROOT/pages/connectors/postgresql.adoc#L87-L97) describes how a snapshot connects to a change stream and why earlier history can disappear. The retained SQL marker here is a local application choice.
- [SQLite UPSERT tests](https://github.com/sqlite/sqlite/blob/version-3.50.4/test/upsert1.test) demonstrate updating a row on a key conflict. [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html) defines `excluded` and the conditional update.
- [Capturing Every Change From Shopify’s Sharded Monolith](https://shopify.engineering/capturing-every-change-shopify-sharded-monolith) is the source for the limits of `updated_at` queries.
- [Airflow, Backfill](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html) and [dbt, Incremental models](https://docs.getdbt.com/docs/build/incremental-models) describe those tools' behavior.
- [How Discord Stores Billions of Messages](https://discord.com/blog/how-discord-stores-billions-of-messages) and [Cassandra, Tombstones](https://cassandra.apache.org/doc/latest/cassandra/managing/operating/compaction/tombstones.html) are the sources for the real case.

---

[← Data quality and schema evolution](../DAT-06/README.md) · [Data and SQL](../../topics/DAT.md) · [Warehouses, lineage and operational analytics →](../DAT-08/README.md)
