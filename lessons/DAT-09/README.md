# DAT-09 · Live schema changes and cutover

[Home](../../README.md) / [Data and SQL](../../topics/DAT.md) / Lesson 9 of 9

**55 minutes** · Advanced · Python 3.10+ with SQLite 3.35+ · Builds on [DAT-07](../DAT-07/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Rename a live column while two application versions keep working, and name the last safe point to go back.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every step is shown with its rows, so you can follow on paper. To run the code you need SQLite 3.35 or later. `python3 -c "import sqlite3; print(sqlite3.sqlite_version)"` prints your version. Names, companies and numbers are fictional, apart from the public case and links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a backfill is, and why old values must not overwrite newer ones. See [How it works in DAT-07](../DAT-07/README.md#how-it-works).
- Explain a transaction and a lock. See [How it works in DAT-03](../DAT-03/README.md#how-it-works).
- Read a short Python program that sends SQL to SQLite, as in the [worked example in DAT-07](../DAT-07/README.md#worked-example).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Expand and contract.** Add the new structure beside the old one, move everybody over, then remove the old one. New in this lesson.
- **Database trigger.** A rule stored in the database that runs by itself whenever a row changes. New in this lesson.
- **Cutover.** The moment when users move from the old system to the new one. New in this lesson.
- **Deploy.** To put a new version of a program into use.
- **Backfill.** Loading historical data after the live flow has started. Here it means filling the new column for old rows. Taught in [DAT-07](../DAT-07/README.md).
- **Schema (database).** The layout of a database: its tables, their columns and the type of each column. Taught in [OPS-04](../OPS-04/README.md).
- **Lock.** A marker the database sets while one connection is writing, so that another cannot write at the same moment. Taught in [DAT-03](../DAT-03/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A backfill copies last year’s records while people are still editing them. Why can it damage data?</summary>

It may carry an old value and write it over a correction that someone saved a minute ago. DAT-07 prevented this by comparing revisions. This lesson uses a simpler rule, because the backfill only fills cells that are still empty. If the danger was not clear, reread the [key idea in DAT-07](../DAT-07/README.md#key-idea).

</details>

<details>
<summary>2. Connection A has changed a row and has not committed. Connection B wants to write to the same SQLite database. What happens to B?</summary>

B waits. If A does not finish in time, B gets the error `database is locked`. If you expected B to go ahead, reread [How it works in DAT-03](../DAT-03/README.md#how-it-works). Changing a table takes locks too, and [Go deeper](#go-deeper) shows how that can stop a whole application.

</details>

**Pick your path.** New to live changes: read in order. Know the expand and contract pattern: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A road crew replacing a bridge builds the new one beside the old one. Traffic uses both for a while. The crew removes the old bridge only when nobody drives on it.

You can change a live database the same way. **Expand** means adding the new structure while the old one still works. **Contract** means removing the old structure once nothing uses it. Between the two you copy existing data, compare both sides and move the readers. Most of these small steps can be undone.

The alternative is one big step at night, with everything switched off. Compare them.

| | One big step | Expand and contract |
| --- | --- | --- |
| Users notice | A maintenance window | Nothing, if it goes well |
| Old and new program | Never run together | Both work for days |
| When a problem shows up | Restore a backup, or repair in a hurry | Move the readers back |
| Cost | A short, risky night | Several small releases and some extra code |

A customer cares because many businesses have no quiet night. A clinic, a warehouse and a payment page all lose something every minute they are closed. They also care about the way back. "What do we do if it goes wrong at ten in the morning?" deserves a precise answer before you begin.

## Scenario

A dental lab tracks crowns and bridges in a table called `cases`. The column `due` has caused arguments, because some staff read it as the day the case leaves the lab and others as the day the patient needs it. The team wants to call it `due_date` and document its meaning.

The lab runs its application on several servers and updates them one at a time. For about an hour, version 1 and version 2 run side by side. Version 1 asks for `due`. Version 2 asks for `due_date`. The lab cannot stop taking cases.

The lab manager puts it like this: "I don’t mind how long you take. I mind a technician looking at the wrong day." You succeed when both versions show the same date at every moment they run together, and when the team can say until which step it is safe to go back.

### How it works

#### Step 1. See why a direct rename fails

A direct rename takes one statement.

```sql
ALTER TABLE cases RENAME COLUMN due TO due_date;
```

| Program | Its query | After the rename |
| --- | --- | --- |
| Version 2 | `SELECT due_date FROM cases WHERE id = 1` | `03-02` |
| Version 1 | `SELECT due FROM cases WHERE id = 1` | `no such column: due` |

The moment it finishes, every version 1 server fails. Renaming after all servers run version 2 does not help either, because version 2 fails until the rename. The table needs a period in which both names work.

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

The diagram shows the states of the table. Adding the column and the copying leads from Original to Expanded. Copying the old rows leads to Backfilled. After a comparison, moving the readers leads to Switched. From there one arrow goes back to Backfilled, because both columns still receive every change. The other leads to Contracted, and no arrow leads back from it. The table can stay in any state before that for days.

#### Step 2. Expand

Add the new column, empty.

```sql
ALTER TABLE cases ADD COLUMN due_date TEXT;
```

| id | due | due_date |
| ---: | --- | --- |
| 1 | 03-02 | NULL |
| 2 | 03-05 | NULL |

Version 1 names the columns it uses, so an extra one does not disturb it. The new column must accept empty values, because version 1 will never fill it.

#### Step 3. Start copying every new write

This lesson copies with a **trigger**, a rule the database runs whenever a row changes. A write to either column updates the other. Here is one of the three triggers in the example.

```sql
CREATE TRIGGER copy_old AFTER UPDATE OF due ON cases
WHEN NEW.due IS NOT NEW.due_date
BEGIN
  UPDATE cases SET due_date = NEW.due WHERE id = NEW.id;
END;
```

- `AFTER UPDATE OF due ON cases` says when it runs: after a statement sets `due`.
- `NEW` is the row as it stands after that statement.
- `WHEN ...` is a condition. The trigger does nothing if the columns already agree.
- Between `BEGIN` and `END` is the work. Here it copies the date across. These two words mark the body of the trigger. They do not start a transaction.

The trigger belongs to the statement that set it off. Both columns change together or neither does.

A second trigger, `copy_new`, does the same in the other direction. Do they set each other off forever? No. When `copy_old` sets `due_date`, the two columns agree, so the `WHEN` test of `copy_new` is false and the chain stops.

The third trigger, `copy_insert`, handles new rows. It uses `coalesce(a, b)`, which returns the first value that is not `NULL`. Whichever column the program filled supplies the other.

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

In the diagram, version 1 sets `due` to March 10. The database copies the value to `due_date` by itself. When version 2 reads `due_date`, it gets March 10. Version 2 sees the write, and version 1 needs no change.

Some teams make the application write both columns instead. That works only if every running version does it.

#### Step 4. Backfill the old rows

Cases 1 and 2 were saved before the triggers existed. Fill them now.

```sql
UPDATE cases SET due_date = due WHERE due_date IS NULL;
```

The order of steps 3 and 4 matters. Suppose you backfill first and start copying ten minutes later.

| Time | Event | Case 2 `due` | Case 2 `due_date` |
| --- | --- | --- | --- |
| 10:00 | Backfill | 03-05 | 03-05 |
| 10:04 | Version 1 moves the date | 03-07 | 03-05 |
| 10:10 | Copying starts | 03-07 | 03-05 |

The backfill has passed and the trigger was not there yet. Nothing will correct case 2 until someone happens to edit it.

#### Step 5. Compare values, including the empty ones

```sql
SELECT COUNT(*) FROM cases WHERE due IS NOT due_date;
```

`IS NOT` treats `NULL` as a value, so a row with a date on one side and `NULL` on the other counts as different. The usual `<>` gives `NULL` for that row, and `WHERE` skips it. Right after step 2 the query above returns 2. The same query with `<>` returns 0, which looks like success.

`IS NOT` between two columns is SQLite’s spelling. PostgreSQL writes `IS DISTINCT FROM`.

#### Step 6. Move the readers, then wait

Deploy version 2, one server at a time. Both versions are right during that hour. Then wait until nothing asks for `due` any more. Look beyond your own servers. A nightly report, a spreadsheet connection and a script on someone’s laptop can all read the old name.

#### Step 7. Stop copying, then drop

These are two separate actions, and the first is the serious one. As soon as copying stops, version 2 keeps writing to `due_date` and `due` stands still.

| State | Is `due` current? | Can you return to version 1? |
| --- | --- | --- |
| Expanded, backfilled or switched | Yes | Yes |
| Copying stopped, `due` still there | No | It runs, and shows outdated dates |
| `due` dropped | Gone | No. It fails with an error |

## Worked example

The table starts with case 1 due on `03-02` and case 2 due on `03-05`. Before you read the steps, predict one thing. After which step would a return to version 1 show a wrong date?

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

The program plays both versions in one process. `save("due", ...)` acts as version 1 and `save("due_date", ...)` as version 2. The function `both_work` lets each version insert and update a case, and checks that the other reads the same date. It runs once after the expand step and once after the backfill. `differ` is the query from step 5.

These pieces of Python appear in it.

| Code | What it means |
| --- | --- |
| `sqlite3.sqlite_version_info < (3, 35)` | True when SQLite is older than 3.35. `raise SystemExit("...")` then stops the program with that message |
| `f"UPDATE cases SET {column}=? ..."` | Text with a value filled in. Python puts the column name in place of `{column}` |
| `.rowcount` | The number of rows the statement changed. It is 0 when the case does not exist yet, so `save` inserts it |
| `.fetchone()[0]` | The first value of the first result row |
| `for writer, reader in [("due", "due_date"), ...]` | Go through the pairs and name both parts. Each column takes a turn as the one written to |
| `db.executescript("...")` | Run several SQL statements in a row |
| `try:`, `except ... as error:` and `else:` | If the read fails, print the error. If it does **not** fail, the lines under `else` run, and here they report a mistake |

Column names cannot be sent as `?` values, so the program puts them into the SQL text. That is safe here because they are fixed in the code. Never build SQL from a name that a user typed.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Renaming the column directly | Every running copy of the old version fails at once | Add the new name beside the old one |
| Backfilling before copying starts | Edits made in between are lost from the new column | Start copying first |
| Comparing row counts, or using `<>` | Empty or outdated values go unnoticed | Compare values with a test that understands `NULL` |
| Copying in one direction only | Moving forward works, and going back shows old values | Copy both ways until you are sure |
| Stopping the copying and dropping the column in one evening | The way back closes before a problem can appear | Leave a full business cycle before you stop copying |

## Field case

### Every booking is present and 54 cancellations are missing

A ferry company moves its bookings to a new database. A change feed copies each edit across, and every edit has a position number. This move from one system to another is a **cutover**. The figures are fictional.

| Time | Old database | New database | Bookings in each |
| --- | --- | --- | ---: |
| 22:00 | Writes stopped at position 5,120 | Applied through 5,066 | 18,400 |
| 22:06 | 5,120 | Applied through 5,120 | 18,400 |
| 22:10 | Read only | Open for sales | 18,400 |

At 22:00 the counts already match, and someone suggests opening early. The 54 missing edits are all cancellations. A cancellation changes a status and leaves the number of rows alone. Opening at 22:00 would put 54 cancelled passengers back on the boarding list.

Wait until the position matches, then compare each booking’s status. Zero differences at 22:06 is the evidence for opening.

**A fault at 22:25.** The new database has sold 30 bookings. Now the ticket printer cannot read from it. The vendor expects a fix by midnight, and boarding starts at 05:30. Nothing copies changes back to the old database. Should the team switch back?

<details>
<summary>Weigh the 30 new bookings</summary>

Stay on the new database. Sales work, and the tickets can be printed after midnight with hours to spare. The old database knows nothing about the 30 bookings, so switching back would drop them unless the team pauses sales, copies them over and compares again. The free way back closed with the first new sale after 22:10.

Agree on a limit now. If the printer still fails at 02:00, print a boarding list from the new database. Next time, set up copying in the reverse direction before opening.

</details>

## Practice

### 1. Basic · One forgotten server

The compare step reports zero differences. Version 2 is on every server except one that nobody noticed, which still runs version 1. The team turns off copying. What happens to a case edited on that server?

<details>
<summary>Check your reasoning</summary>

Version 1 writes to `due` and succeeds. Nothing copies the change to `due_date`, so everyone using version 2 sees the old date. No error alerts anyone. Before you turn off copying, look for queries that still use `due`, including scheduled reports and scripts.

</details>

### 2. Intermediate · Break the expand step

Allow 8 minutes. Work in the `demo.py` you saved from the worked example.

1. In a scratch copy, change the first table definition to `due TEXT NOT NULL`, meaning the column refuses an empty value. Predict which version fails first, then run it.
2. Restore the original. Delete the two lines that create `copy_new` and run it again. Find which promise is now broken.
3. Write one sentence for the release plan about each failure.

<details>
<summary>Check your work</summary>

The first change fails with `NOT NULL constraint failed: cases.due`. Version 2 inserts a case without mentioning `due`, and the database rejects it before the trigger can fill the value. Relax the old rule as part of the expand step.

The second change stops at the assertion inside `both_work`. A version 2 edit no longer reaches `due`, so version 1 reads the earlier date. One-way copying supports moving forward and gives no safe way back.

</details>

### 3. Advanced · Change a column’s type while both versions write

Allow 60 to 90 minutes. Use Python and its built-in SQLite. This task adds the checkpoint from [DAT-07](../DAT-07/README.md#how-it-works) and a column whose meaning changes.

The lab’s `cases` table stores `fee` as text in pounds, such as `12.50`. Version 2 needs `fee_pence`, a whole number, because adding up text is unsafe. The table has 2,000 cases, people keep saving, and a few fees were typed by hand. The office manager has one rule: "Never turn a fee you can’t read into zero."

1. Build the table with random fees. Set case 7 to `12.5`, case 40 to `tbc` and case 900 to `1,200.00`.
2. Write a SQL expression that turns a clear fee into pence and everything else into `NULL`. `GLOB` compares text with a pattern. `*` stands for any text, `?` for one character, `[0-9]` for one digit and `[^0-9.]` for one character that is neither a digit nor a dot.
3. Expand with triggers that convert in both directions.
4. Backfill 100 IDs at a time. Save the last ID in the same transaction as the batch. After each batch, let both versions save a case, sometimes an old one and sometimes a new one. Leave cases 40 and 900 alone, because a new fee there would hide the problem you are testing. Crash after batch 8 and resume.
5. Write `blockers(today)`. It returns the reasons why copying must not stop yet: rows that differ, fees nobody could read, and any reader of `fee` seen in the last seven days. Record readers in a small table.
6. Rehearse the contract step on a copy made with `db.backup(copy)`. Try to drop the column before you drop the triggers.

These pieces of code help.

| Code | What it means |
| --- | --- |
| `CASE WHEN test THEN x ELSE y END` | SQL that picks a value. Without `ELSE`, the result is `NULL` when the test is false |
| `CAST(x AS INTEGER)` and `ROUND(x)` | Turn a value into a whole number by cutting off the decimals, and round to the nearest whole number |
| `printf('%.2f', x)` | SQLite writes the number as text with two decimals |
| `"... {0} ...".format("fee")` | Fill the gap `{0}` in a text with `fee` |
| `db.executemany(sql, rows)` | Run one statement once for each row in a list |
| `class Crash(Exception): pass` | A new kind of error that you raise on purpose, as in DAT-07 |
| `rng = Random(9)` and `rng.randrange(500, 90000)` | A source of random choices that repeats on every run, and a whole number from 500 to 89,999 |
| `dict(db.execute("SELECT id, fee_pence ..."))` | A dictionary built from rows of two values |
| `PRAGMA table_info(cases)` | SQLite’s list of the table’s columns. The name is the second value in each row |

Hand in the program, its output and the question you would send to the office manager.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and SQLite 3.49. It does not keep live saves away from cases 40 and 900, and with this seed none of them hits either. With 2 of the 31 seeds tried, one did, and the list of unreadable fees came out shorter. That is why your version should leave those two cases alone.

```python
import sqlite3
from random import Random

# SQL text that turns a fee such as '12.5' into 1250, and anything unclear into NULL.
PENCE = """CASE WHEN {0} GLOB '[0-9]*' AND {0} NOT GLOB '*[^0-9.]*'
    AND {0} NOT GLOB '*.*.*' AND {0} NOT GLOB '*.???*'
    THEN CAST(ROUND({0} * 100) AS INTEGER) END"""
POUNDS = "CASE WHEN {0} IS NOT NULL THEN printf('%.2f', {0} / 100.0) END"

EXPAND = f"""
ALTER TABLE cases ADD COLUMN fee_pence INTEGER;
CREATE TRIGGER copy_insert AFTER INSERT ON cases BEGIN
  UPDATE cases SET fee_pence = coalesce(NEW.fee_pence, {PENCE.format('NEW.fee')}),
    fee = coalesce(NEW.fee, {POUNDS.format('NEW.fee_pence')}) WHERE id = NEW.id; END;
CREATE TRIGGER copy_old AFTER UPDATE OF fee ON cases
  WHEN NEW.fee_pence IS NOT {PENCE.format('NEW.fee')}
  BEGIN UPDATE cases SET fee_pence = {PENCE.format('NEW.fee')} WHERE id = NEW.id; END;
CREATE TRIGGER copy_new AFTER UPDATE OF fee_pence ON cases
  WHEN NEW.fee_pence IS NOT {PENCE.format('NEW.fee')}
  BEGIN UPDATE cases SET fee = {POUNDS.format('NEW.fee_pence')} WHERE id = NEW.id; END;
CREATE TABLE progress(only INTEGER PRIMARY KEY CHECK (only = 1), last_id INTEGER NOT NULL);
INSERT INTO progress VALUES (1, 0);
CREATE TABLE column_use(reader TEXT PRIMARY KEY, last_day INTEGER);
"""
DIFFER = f"SELECT COUNT(*) FROM cases WHERE fee_pence IS NOT {PENCE.format('fee')}"
UNREADABLE = f"SELECT id, fee FROM cases WHERE fee IS NOT NULL AND {PENCE.format('fee')} IS NULL"


class Crash(Exception):
    pass


def backfill(size=100, crash_after=None):
    """Fill old rows in small transactions. A restart continues from the saved ID."""
    batches, last = 0, db.execute("SELECT MAX(id) FROM cases").fetchone()[0]
    while True:
        done = db.execute("SELECT last_id FROM progress").fetchone()[0]
        if done >= last:
            return batches
        with db:                                    # rows and progress commit together
            db.execute(f"""UPDATE cases SET fee_pence = {PENCE.format('fee')}
                WHERE id > ? AND id <= ? AND fee_pence IS NULL""", (done, done + size))
            db.execute("UPDATE progress SET last_id = ?", (min(done + size, last),))
        batches += 1
        live_writes()
        if batches == crash_after:
            raise Crash


def blockers(today, quiet_days=7):
    """Reasons not to stop copying yet."""
    reasons = []
    differ = db.execute(DIFFER).fetchone()[0]
    if differ:
        reasons.append(f"{differ} rows differ")
    unreadable = db.execute(UNREADABLE).fetchall()
    if unreadable:
        reasons.append(f"unreadable fees {unreadable}")
    for reader, day in db.execute("SELECT reader, last_day FROM column_use"):
        if today - day < quiet_days:
            reasons.append(f"{reader} read fee {today - day} days ago")
    return reasons


rng, db = Random(9), sqlite3.connect(":memory:")
db.execute("CREATE TABLE cases(id INTEGER PRIMARY KEY, fee TEXT)")
truth = {n: rng.randrange(500, 90000) for n in range(1, 2001)}     # the right fee in pence
db.executemany("INSERT INTO cases VALUES (?, ?)", [(n, f"{p / 100:.2f}") for n, p in truth.items()])
db.executemany("UPDATE cases SET fee = ? WHERE id = ?", [("12.5", 7), ("tbc", 40), ("1,200.00", 900)])
truth.update({7: 1250, 40: None, 900: None})
db.commit()
db.executescript(EXPAND)
print("expanded:", db.execute(DIFFER).fetchone()[0], "rows differ")


def live_writes():
    """Both versions keep saving while the backfill runs."""
    for version in (1, 2):
        case = rng.choice([rng.randrange(1, 2001), max(truth) + 1])     # an old case or a new one
        pence = rng.randrange(500, 90000)
        column, value = ("fee", f"{pence / 100:.2f}") if version == 1 else ("fee_pence", pence)
        with db:
            if not db.execute(f"UPDATE cases SET {column} = ? WHERE id = ?", (value, case)).rowcount:
                db.execute(f"INSERT INTO cases(id, {column}) VALUES (?, ?)", (case, value))
        truth[case] = pence


try:
    backfill(crash_after=8)
except Crash:
    print("crashed at ID", db.execute("SELECT last_id FROM progress").fetchone()[0])
print("resumed and ran", backfill(), "more batches")
print("backfilled:", db.execute(DIFFER).fetchone()[0], "rows differ,", len(truth), "cases")
assert dict(db.execute("SELECT id, fee_pence FROM cases")) == truth

db.executemany("INSERT INTO column_use VALUES (?, ?)", [("version 1", 2), ("invoice export", 9)])
print("day 12:", blockers(today=12))
with db:                                            # the lab settles the two unclear fees
    db.execute("UPDATE cases SET fee_pence = 120000 WHERE id = 900")
    db.execute("UPDATE cases SET fee_pence = 8500 WHERE id = 40")
print("case 900 for version 1:", db.execute("SELECT fee FROM cases WHERE id = 900").fetchone()[0])
print("day 17:", blockers(today=17))

db.commit()
rehearsal = sqlite3.connect(":memory:")             # contract on a copy first
db.backup(rehearsal)
try:
    rehearsal.execute("ALTER TABLE cases DROP COLUMN fee")
except sqlite3.OperationalError as error:
    print("refused:", error)
for name in ("copy_insert", "copy_old", "copy_new"):
    rehearsal.execute(f"DROP TRIGGER {name}")
rehearsal.execute("ALTER TABLE cases DROP COLUMN fee")
print("columns after contract:", [row[1] for row in rehearsal.execute("PRAGMA table_info(cases)")])
```

```text
expanded: 1998 rows differ
crashed at ID 800
resumed and ran 13 more batches
backfilled: 0 rows differ, 2022 cases
day 12: ["unreadable fees [(40, 'tbc'), (900, '1,200.00')]", 'invoice export read fee 3 days ago']
case 900 for version 1: 1200.00
day 17: []
refused: error in trigger copy_insert after drop column: no such column: NEW.fee
columns after contract: ['id', 'fee_pence']
```

A correct result has these features.

- **Zero differences, and two fees still unread.** The first line says 1,998, not 2,000. An unreadable fee converts to `NULL`, and the new column is `NULL`, so the two sides agree. A comparison of converted values cannot see a failed conversion. List those rows separately.
- **No fee became zero or lost a penny.** `CAST('tbc' AS REAL)` gives 0.0 in SQLite, and `1,200.00` gives 1.0, so the pattern test has to come first. `19.99 * 100` comes out slightly below 1,999 in the computer’s arithmetic. Without `ROUND`, the cast gives 1998.
- **The crash costs nothing.** The work resumes at ID 800. The final check compares every case with the expected fee.
- **The export blocks the contract.** Version 1 was last seen ten days ago, which is long enough. The invoice export ran three days ago.
- **Version 1 still gets text.** After the office settles case 900, version 1 reads `1200.00`.
- **The drop is refused while triggers mention the column.** The exact wording varies between SQLite versions.

For the office manager: "Two fees need you. Case 40 says 'tbc' and case 900 says '1,200.00'. What should each be?"

A reviewer would ask how readers get into `column_use`. SQLite keeps no record of who reads a column. The applications have to report it, or you search the scripts and ask every owner.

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

In three minutes, plan a column rename for a customer that cannot accept downtime. Then add that a nightly report, owned by another team, reads the old name. Score one point each for keeping both versions working, comparing values before the switch, naming the last safe point to go back, and getting the report’s owner to agree before contracting.

## Handoff

Give the lab manager the switch time and what staff will notice, which should be nothing. The release owner records the comparison result and who approved turning off copying. The database owner drops the old column on a later date, after a full week that includes every scheduled report.

A short written version could say: "Both names now show the same date for every case. We can go back until we stop copying, planned for the 20th. Before then I need the owner of the nightly report to confirm that it reads `due_date`."

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**A quick change can still stop everyone.** In PostgreSQL, many forms of `ALTER TABLE` need a lock that conflicts with every other use of the table, including reads. The change itself may take milliseconds. Getting the lock may not.

```mermaid
sequenceDiagram
    participant R as Long report
    participant M as Schema change
    participant T as Table
    participant U as Normal query
    R->>T: Start reading
    M->>T: Ask for a full lock
    T-->>M: Wait for the report
    U->>T: Ask to read
    T-->>U: Wait behind the change
    R->>T: Finish
    T-->>M: Lock granted
    M->>T: Finish
    T-->>U: Read allowed
```

The diagram shows a long report reading a table. A schema change asks for a full lock and has to wait for the report. A normal query arrives next and has to wait behind the schema change, although it could have read beside the report. Everyone waits as long as the report runs.

The copying from step 3 is a schema change too. In PostgreSQL, `CREATE TRIGGER` takes a lock that blocks writes to the table until it is done, and lets plain reads continue.

The usual protection is PostgreSQL’s `lock_timeout` setting. If the change cannot get its lock within, say, two seconds, it gives up and you try again later. A failed change is better than a stopped application.

**Tools apply the pattern for you.** Their pages were opened in December 2026.

| Tool | Database | What it does |
| --- | --- | --- |
| [pgroll](https://github.com/xataio/pgroll) | PostgreSQL | Keeps the old and new schema versions usable together until you complete or roll back |
| [gh-ost](https://github.com/github/gh-ost) | MySQL | Builds a changed copy of the table, follows the change log and swaps the tables when you allow it |
| [Strong Migrations](https://github.com/ankane/strong_migrations) | Databases behind Ruby on Rails | Warns developers about unsafe changes before they run |

**The last swap still deserves care.** GitHub’s [availability report for November 2021](https://github.blog/news-insights/company-news/github-availability-report-november-2021/) describes a migration on a large MySQL table. During the final rename, a large share of the read replicas, the copies that answer reads, got stuck in a deadlock. That is a state in which processes wait for each other forever. The healthy replicas could not carry the load, and core GitHub services suffered. Choose the hour of the final step, and have people watching.

**Two databases cannot share one simple transaction.** Inside a single database, a trigger copies in the same transaction. When you move to another database, as in the field case, an application that writes to both can fail between the two writes. Teams use a change feed, or the outbox from [SYS-02](../SYS-02/README.md), so that a missed write is sent again.

**Where this lesson’s version breaks.** Triggers add work to every write, and they cannot help if the new meaning cannot be converted back. If `due_date` splits into two dates, version 1 cannot show both. Then the way back ends with the first new-style record, and the customer should hear that before you start.

### A real case

GoCardless, a payments company, wrote about [15 seconds of unexpected API downtime](https://gocardless.com/blog/zero-downtime-postgres-migrations-the-hard-parts/) during a planned change to its PostgreSQL database.

The team already knew the rules in this lesson. Their article lists them, starting with not renaming a column that is in use. The change looked harmless. They were dropping and recreating foreign keys on tables that were empty and unused. A **foreign key** is a rule that a value must match a row in another table. When they ran the change again afterward, on a backup of the database, it took a few hundred milliseconds.

The new tables were idle, but the foreign keys pointed at tables that were among the busiest they had. PostgreSQL needed a lock on those too. A long-running read happened to be in progress on one, so the change waited, and API queries queued up behind it. Clients timed out for about 15 seconds, until the change went through.

They recommend removing long-running queries from the application, setting `lock_timeout` in migration scripts and splitting schema changes up.

The article describes an older PostgreSQL. The [current documentation](https://www.postgresql.org/docs/current/sql-altertable.html) gives a weaker lock for adding a foreign key. It blocks writes to both tables and allows plain reads. Dropping a constraint has no such exception there, so it still takes the strongest lock on its table. Look up the lock for your version, and for every table the statement touches.

Take two things from it. A test on an idle copy measures the change and misses the waiting. And the tables at risk include the ones your statement only refers to.

### Project task

Move a small booking system from one database file to another while it is in use. It takes 90 to 120 minutes and needs only Python and SQLite. The scenario is fictional.

Mossgate Tool Hire takes bookings all day. Each has an ID and a status: booked, paid or cancelled. You will move them from `old.db` to `new.db`. The owner says, "You may stop bookings for two seconds. You may not lose one."

These notes save time.

- Open connections with `sqlite3.connect(path, isolation_level=None, timeout=10)` and write `BEGIN IMMEDIATE` and `COMMIT` yourself. `BEGIN IMMEDIATE` takes the write lock at the start, so nobody can change the `writable` flag between your check and your write.
- `threading.Thread(target=writer).start()` runs your function `writer` in the background. Each thread needs connections of its own.
- `time.perf_counter()` is a stopwatch reading in seconds. Take one before and one after, then subtract.
- Let the writer sleep for a few milliseconds after each save. A writer that never rests can keep the cutover waiting for the lock.

1. **Build the copy.** Write one `save` function that stores a booking and adds a row to a `feed` table with a rising position, in the same transaction. Do this in Python and not with a trigger, because in step 3 a trigger would also record the changes you copy in and send them back. Take a snapshot and its position together. Load it into the new file, then apply later feed rows in order and save the position with them.
   *Acceptance check:* make 200 random status changes to 400 existing bookings after the snapshot. Before you apply them, both files hold 400 bookings and many statuses differ. Afterward the positions match and every row is equal.
2. **Extend it with a cutover.** Store a `writable` flag in each file, and make every write check it inside its own transaction. The `cutover` command first copies until the new file is almost up to date, while bookings continue. Then it closes the old file, applies the last changes until the positions match, compares all rows and opens the new file. Give it a limit, two seconds by default. If any row differs, or the limit has passed before it opens the new file, it reopens the old file, lists the rows that differ and says why it stopped. Run a second thread that keeps saving bookings. When a file refuses it, it waits a moment and tries the other one. It notes a booking as saved only after the commit.
   *Acceptance check:* run the cutover with a limit of 0. It must refuse, the old file must take bookings again, and none may be lost. Next, add a booking with ID 999999 to the new file by hand, an ID the writer never uses. The cutover must refuse and name it. Remove it and run the cutover with the normal limit. The program prints the length of the pause, and every booking the writer was told is saved is in the new file with the right status. The length depends on your computer. If a slow or busy one passes two seconds, the program should refuse and lose nothing. That is the correct result, so try again when the computer is quiet.
3. **Harden it with a way back.** Send changes made in the new file back to the old one with the same method. Wait until the writer has saved at least 30 changes in the new file, then run the cutover in the other direction. Then repeat the exercise with the reverse copying switched off. The positions can never match in that run, so let the limit end the wait.
   *Acceptance check:* with reverse copying, every row is equal after you return. Without it, the comparison finds every booking the old file is missing or shows with an outdated status, and the return is refused.

This gives you the evidence habit you need in [CAP-01](../CAP-01/README.md), where an importer must account for every message.

### Keep learning

- [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html) on Martin Fowler’s site. A short explanation of the pattern with a code example. Suits a Basic reader.
- [Using the expand and contract pattern](https://www.prisma.io/dataguide/types/relational/expand-and-contract-pattern) in Prisma’s Data Guide. The pattern applied to a database, one phase at a time. Suits an Intermediate reader.
- [Strong Migrations](https://github.com/ankane/strong_migrations/blob/master/README.md). Its README is a catalogue of unsafe changes with a safe version of each. It is useful even if you never write Ruby. Suits an Intermediate reader.
- [Online migrations at scale](https://stripe.com/blog/online-migrations) from Stripe. Moves live subscriptions to a new table by writing to both, then moving the reads, then the writes. Suits an Advanced reader.
- [Explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html) in the PostgreSQL documentation. Read section 13.3.1 and the table of conflicting locks. Suits an Advanced reader.

## Sources

- [Parallel change](https://martinfowler.com/bliki/ParallelChange.html) by Danilo Sato describes the expand, migrate and contract phases, and warns that skipping the final phase leaves you worse off.
- [SQLite ALTER TABLE](https://www.sqlite.org/lang_altertable.html) documents renaming, adding and dropping columns, and why a drop fails while other parts of the schema still mention the column. The [3.35.0 release notes](https://www.sqlite.org/releaselog/3_35_0.html) show when dropping was added. [SQLite CREATE TRIGGER](https://www.sqlite.org/lang_createtrigger.html) defines `NEW`, `WHEN` and `UPDATE OF`.
- [PostgreSQL ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) states that an ACCESS EXCLUSIVE lock is taken unless a form says otherwise, and lists the weaker lock for a foreign key. The triggers and dates here are a local example. [PostgreSQL client settings](https://www.postgresql.org/docs/current/runtime-config-client.html) defines `lock_timeout`.
- [Zero-downtime Postgres migrations, the hard parts](https://gocardless.com/blog/zero-downtime-postgres-migrations-the-hard-parts/), GoCardless, is the source for the real case.
- [pgroll](https://github.com/xataio/pgroll), [gh-ost](https://github.com/github/gh-ost) and [Strong Migrations](https://github.com/ankane/strong_migrations) describe those tools. [GitHub Availability Report, November 2021](https://github.blog/news-insights/company-news/github-availability-report-november-2021/) describes the deadlock during a table rename.

---

[← Warehouses, lineage and operational analytics](../DAT-08/README.md) · [Data and SQL](../../topics/DAT.md) · [Choose another topic →](../../README.md#learn-by-topic)
