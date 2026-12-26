# INT-05 · Synchronization and reconciliation

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 5 of 8

**50 minutes** · Advanced · Builds on [INT-03](../INT-03/README.md), [DAT-07](../DAT-07/README.md)

**Goal.** Compare a baseline with two edited copies, recover missing records and protect changes made by both sides.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Explain why a lost message or a repeated one is normal, and how a stable key makes a repeat harmless. [INT-03](../INT-03/README.md#key-idea) teaches this.
- Apply a feed of changes by record ID, and say why a deletion needs an explicit marker. The [worked example in DAT-07](../DAT-07/README.md#worked-example) shows both.
- Read Python code that uses `dict.get` and combines sets with `|`. The [data structures chapter](https://docs.python.org/3/tutorial/datastructures.html) of the Python tutorial covers sets and dictionaries.

Use Python 3.10 or later. The example runs offline with dictionaries and compares one account at one agreed moment. The Advanced exercise adds SQLite, which Python includes.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Reconciliation.** Comparing two stores that should agree, repairing what is safe to repair and reporting the rest. New in this lesson.
- **Sync baseline.** The last version of a record that both systems accepted. New in this lesson.
- **Three-way comparison.** Comparing two current copies with the version they both started from. New in this lesson.
- **Conflict.** A record that both sides changed, in different ways, since they last agreed. New in this lesson.
- **Full export.** A list of every record in scope at one moment. New in this lesson.
- **Delta feed.** A list of only what changed since a saved point, delivered in rounds. It is one kind of change feed from DAT-07. New in this lesson.
- **Webhook.** An HTTP message that one system sends to another to announce that something happened. Taught in [INT-03](../INT-03/README.md).
- **Transaction.** A group of database changes that are all saved or all undone. Taught in [DAT-03](../DAT-03/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A sender posts an event, gets no reply and gives up. Name the two things that may have happened, and say which one leaves the two systems disagreeing.</summary>

Either the request never arrived, or it arrived and only the reply was lost. The first leaves the systems disagreeing, because the sender has a record that the receiver never got. This lesson finds and repairs that gap afterward. If the two explanations are new to you, reread the [key idea in INT-03](../INT-03/README.md#key-idea).

</details>

<details>
<summary>2. Yesterday’s change file mentions shipments A and B. Your table also holds shipment C. Should you delete C?</summary>

No. A file of changes says nothing about records it leaves out. C is probably unchanged. Delete it only when the source says so. If you were unsure, reread the [worked example in DAT-07](../DAT-07/README.md#worked-example), where a cancellation arrives as its own marked row.

</details>

**Pick your path.** New to syncing two systems: read in order. Have written a sync job before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

You and a colleague both start with a meeting at 10. You move it to 11 and your colleague moves it to 12. Neither new time matches the original, so choosing one automatically loses someone’s edit. If your colleague left it at 10, your 11 o’clock change would be the only edit to consider.

The baseline represents the last version both sides accepted. It lets you distinguish a one-sided edit from a conflict.

### Two copies show a difference. Three show who made it

With only the two current values, 11 and 12, you cannot tell whether the meeting moved earlier, later or twice in different directions. A **three-way comparison** uses the baseline as the third value.

| Last agreed | Your copy | Colleague’s copy | What the history reveals |
| --- | --- | --- | --- |
| 11 | 11 | 12 | Only your colleague changed it. |
| 12 | 11 | 12 | Only you changed it. |
| 10 | 11 | 12 | Both changed it differently. |

The visible disagreement is identical in all three rows. Only the first column tells them apart. A program that compares two copies has to guess, and each guess is wrong for one of these rows.

### Four outcomes cover every record

Give the three values short names. `old` is the last agreed value, `here` is your local copy and `there` is the other system’s copy. Every record then falls into one of four rows.

| Test | Meaning | Safe action |
| --- | --- | --- |
| `here` equals `there` | The two sides already agree | Do nothing |
| `here` equals `old`, `there` differs | Only the other side changed it | Copy their value |
| `there` equals `old`, `here` differs | Only you changed it | Keep yours and queue it to be published |
| All three differ | Both sides changed it | Keep both values and ask a person |

The last row is a **conflict**. The program can detect it. It cannot settle it, because the right answer depends on what the two people meant.

### A missing record is a value too

A record that is absent from one copy fits the same table. Treat "absent" as one more possible value.

- Absent from the baseline and present in the source: somebody created it there.
- Present in the baseline and absent from the source: somebody deleted it there.

With two copies those cases look the same: one side has the record and the other does not. Copying it over might bring back something a person deleted. Deleting it might destroy something a person just created. The baseline settles which one happened.

This reasoning depends on one condition. The source list must be **complete**. If the export stopped halfway, every record after the break looks deleted.

### Agreement has to be written down

Once a change is agreed and saved on both sides, update the baseline for that record. Otherwise the next edit will be judged against an outdated starting point. A record that is still in dispute keeps its old baseline, because the two sides have not agreed on anything new.

A customer cares because sync errors are quiet. No screen shows an error when a colleague’s edit is overwritten. Someone notices weeks later, and by then nobody can say which value was right.

## Scenario

A help desk missed a webhook during maintenance. A manager also edited a local title while the source team changed it remotely. Repair the missing row without erasing either person’s work.

The help desk belongs to Brackwater Leisure, which runs eight swimming pools. Repairs are done by a contractor, Ostrander Maintenance, and every fault has a ticket in both systems. The contractor’s system sends a webhook when a ticket changes. Imogen manages the help desk. She tells you, "One fault never reached us at all. And I renamed a ticket so my staff could find it, and I’m afraid your fix will wipe that out." The companies, the people and all ticket data are fictional. Only the linked real case and the sources describe real systems.

**Ask before coding.** Which fields may both sides edit, and which belong to one side? Can the contractor give you a full export for exactly these eight pools? How will you know the export is complete? Where is the last agreed copy, and when was it taken? Who decides when both sides changed the same title? Here the shared field is the title. The contractor supplies a complete export, and a copy was saved the last time the two systems matched.

**Success means** that every ticket either matches on both sides or appears on a short list with a reason. Nobody’s edit is overwritten without a decision. Running the comparison a second time changes nothing more.

### How it works

First, see how the two systems drifted apart. Nothing in this picture is a bug in the webhook receiver.

```mermaid
sequenceDiagram
    participant S as Contractor
    participant H as Help desk
    participant R as Reconciler
    S->>H: Ticket E created
    Note over H: Down for maintenance
    S->>H: Last retry for E
    Note over S: Gives up
    R->>S: Request full export
    S-->>R: A, C, D and E
    R->>H: Read local tickets
    H-->>R: A, B, C and D
    R->>H: Add E
```

The diagram shows the contractor announcing ticket E while the help desk is down. Its retries run out and it gives up. Later a separate job, the reconciler, asks the contractor for a full export and reads the local tickets. E is in one list and missing from the other, so the reconciler adds it to the help desk. A webhook gives you speed. A regular comparison gives you a second chance when the webhook is lost.

**Reconciliation** is that second job. It compares the current stores against their last agreed values.

```mermaid
flowchart LR
    Base[Last agreed copy] --> Compare
    Local --> Compare
    Source --> Compare
    Compare --> Repair
    Compare --> Review
    Compare --> Keep
```

The diagram shows three inputs: the last agreed copy, the local copy and the source. One comparison reads all three. Each record leaves by one of three exits. It is repaired, sent for review or kept as it is until it can be published.

When local still matches the baseline, apply the source change. If only local changed, keep it pending publication. If both changed differently, record a conflict. Absence here is meaningful only because the source export is complete and covers the same eight pools.

The job has five steps.

#### Step 1. Prove the source list is complete

Check for the final page, or for a record count that the source states separately. Check the scope too. An export of seven pools, compared with eight local ones, makes a whole pool look deleted. If you cannot prove completeness, stop here and change nothing.

#### Step 2. Visit every ID that appears anywhere

Take the **union** of the three sets of IDs. A union holds every item that is in at least one of the sets. Each source on its own has a blind spot, as the worked example shows.

#### Step 3. Ask the questions in order

```mermaid
flowchart TD
    A[One ticket ID] --> B{Local equals source}
    B -->|Yes| C[Nothing to do]
    B -->|No| D{Local equals baseline}
    D -->|Yes| E[Take the source value]
    D -->|No| F{Source equals baseline}
    F -->|Yes| G[Pending publication]
    F -->|No| H[Review by a person]
```

The diagram shows three yes or no questions. If local equals source, there is nothing to do. If not, ask whether local still equals the baseline. If it does, only the source moved, so take its value, which may mean removing the ticket. If local has moved, ask whether the source still equals the baseline. If it does, the local edit is pending publication. If neither side matches the baseline, a person reviews it.

#### Step 4. Repair the safe cases and list the rest

Copying and removing are safe because the local side had no edit to lose. Pending and review items stay untouched, with their ID and all three values, so the person who decides has the full story.

#### Step 5. Move the baseline for settled tickets only

Each ticket moves between a few states over its life.

```mermaid
stateDiagram-v2
    [*] --> Agreed
    Agreed --> Agreed: only source changed
    Agreed --> Pending: only local changed
    Agreed --> Review: both changed
    Pending --> Agreed: published
    Pending --> Review: source changed too
    Review --> Pending: person keeps local
    Review --> Agreed: person keeps source
```

The diagram shows a ticket that starts agreed. When only the source changes, the reconciler copies the value and the ticket is agreed again with a new baseline. When only local changes, the ticket is pending until the edit is published. If the source changes before that, the ticket goes to review. When both change at once, it also waits in review. A person who keeps the local title turns it into a pending edit. A person who keeps the source title makes it agreed.

The baseline moves each time a ticket arrives back at agreed. It also moves when a person decides to keep the local title. Somebody has now seen the source’s title and chosen against it, so that title becomes the new starting point. From then on only the local side differs from the baseline, which is what pending means.

> [!WARNING]
> Never save "sync finished" for the whole batch while conflicts are still open. If the baseline moves past an unresolved ticket, the next run sees a one-sided change and quietly overwrites somebody’s edit.

## Worked example

Each letter below identifies a ticket. Compare the last agreed title with today’s local and source copies. A dash means the ticket is absent. The example assumes the export is complete.

Cover the last column and predict each action first.

| Ticket | Last agreed | Local | Source | Action and reason |
| --- | --- | --- | --- | --- |
| A | Door | Door | Hinge | Copy Hinge. Only the source changed. |
| B | Fan | Fan | — | Remove B. The source deleted it and local has no edits. |
| C | Lamp | Bulb | Switch | Keep Bulb for review. Both sides edited the title. |
| D | Gate | Ramp | Gate | Keep Ramp pending publication. Only local changed. |
| E | — | — | Desk | Copy the new ticket. |

E is the ticket whose webhook was lost. C is the title Imogen renamed.

**Trace the loop.** `reconcile` starts from a copy of the local tickets, so it never edits its input. The `|` operator takes the union of the three sets of keys, including every ID seen in any copy. Looping over the source alone would miss B’s deletion. Looping over the local copy alone would miss E’s creation. In the program `None` represents an absent ID because all titles are text.

| ID | `old` | `here` | `there` | First test that decides | Action |
| --- | --- | --- | --- | --- | --- |
| A | Door | Door | Hinge | `here` equals `old`, `there` has a value | `copy` |
| B | Fan | Fan | None | `here` equals `old`, `there` is None | `remove` |
| C | Lamp | Bulb | Switch | `here` differs from `old`, `there` differs too | `review` |
| D | Gate | Ramp | Gate | `here` differs from `old`, `there` equals `old` | `pending` |
| E | None | None | Desk | `here` equals `old`, `there` has a value | `copy` |

The repaired local copy is A Hinge, C Bulb, D Ramp and E Desk.

**Run it again.** Feed the repaired copy back in with the same baseline and source. A and E now match the source, so the first test skips them. B is absent on both sides, so it is skipped too. Only C and D still need decisions. A second run that repairs nothing is good evidence that the first one worked.

**Then ask what the next change does.** The sample keeps the original baseline fixed for the repeat test and returns proposed actions without publishing local edits. Suppose you left it like that in production, and tomorrow the contractor renames A from Hinge to Latch.

| Baseline kept for A | `old` | `here` | `there` | Result |
| --- | --- | --- | --- | --- |
| Never moved | Door | Hinge | Latch | `review`, a false conflict |
| Moved to Hinge after the repair | Hinge | Hinge | Latch | `copy`, which is right |

Nobody at the help desk touched A. The stale baseline makes the reconciler’s own repair look like a local edit.

The title is the only shared field here. A local operator note would stay outside this comparison.

### The new Python in this example

[ENG-02](../ENG-02/README.md#how-it-works) explains functions, loops and dictionaries. These are the additions.

| Code | What it means |
| --- | --- |
| `local.copy()` | A second dictionary with the same contents. Changing it leaves `local` alone |
| `base.keys() \| local.keys() \| source.keys()` | Every key that is in at least one of the three dictionaries, each listed once |
| `sorted(...)` | The same keys in alphabetical order, so the output is the same on every run |
| `old, here, there = ...` | Give three values their names in one line |
| `continue` | Skip the rest of the loop for this key and go to the next one |
| `"pending" if there == old else "review"` | One value or the other. It is `"pending"` when the condition is true |
| `elif` | Short for "else, if". It is tested only when the condition above it was false |
| `del result[key]` | Remove that key and its value from the dictionary |

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py INT-05`.

<!-- run-example -->
```python
base = {"A": "Door", "B": "Fan", "C": "Lamp", "D": "Gate"}
local = {"A": "Door", "B": "Fan", "C": "Bulb", "D": "Ramp"}
source = {"A": "Hinge", "C": "Switch", "D": "Gate", "E": "Desk"}

def reconcile(base, local, source):
    result = local.copy()
    actions = {}
    for key in sorted(base.keys() | local.keys() | source.keys()):
        old, here, there = base.get(key), local.get(key), source.get(key)
        if here == there:
            continue
        if here != old:
            actions[key] = "pending" if there == old else "review"
        elif there is None:
            del result[key]
            actions[key] = "remove"
        else:
            result[key] = there
            actions[key] = "copy"
    return result, actions

fixed, actions = reconcile(base, local, source)
assert fixed == {"A": "Hinge", "C": "Bulb", "D": "Ramp", "E": "Desk"}
assert actions["C"] == "review" and actions["E"] == "copy"
again, pending = reconcile(base, fixed, source)
assert again == fixed and pending == {"C": "review", "D": "pending"}
print(actions)
```

```text
{'A': 'copy', 'B': 'remove', 'C': 'review', 'D': 'pending', 'E': 'copy'}
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Comparing only the two current copies | A deletion and a creation look the same, so deleted tickets come back | Keep the last agreed copy and compare three ways |
| Treating a partial export as complete | Every ticket after the break looks deleted and is removed locally | Require proof of the final page or a separate count before comparing |
| Letting the newest timestamp win every conflict | One person’s edit disappears with no trace, and two clocks may disagree | Hold the record with all three values and name who decides |
| Never moving the baseline | Yesterday’s repair looks like today’s local edit, and false conflicts pile up | Move it for each settled ticket, in the same transaction as the repair |
| Moving the baseline for everything | An open conflict becomes a one-sided change and is overwritten next time | Leave unsettled tickets on their old baseline |

## Field case

### A completed change feed omits an unchanged ticket

A connector switches from a nightly full export to a **delta feed**. A full export lists everything in scope. A delta lists changes since a saved point. Applying the full-export removal rule to a delta could erase most of a customer’s records.

Start with agreed titles A Door, B Fan and C Lamp. The local team changes C to Bulb. Read this synthetic feed using the completion rules illustrated by Microsoft Graph.

| Response | Records | Link |
| --- | --- | --- |
| First page | A becomes Hinge | Next page |
| Second page | Empty | Next page |
| Final page | B explicitly removed | Next round of changes |

Continue through the empty page because a continuation link remains. Reconstruct the source view by starting from the saved source snapshot, changing A and removing B. The resulting source still contains C Lamp. C never appeared in the changes, so its source title stays as it was.

Now compare against the baseline and local copy. Adopt Hinge, remove B and keep Bulb pending. Save the new feed position with the durable changes and any unresolved work.

**One missing marker.** Suppose the last page instead contains no records and supplies the same kind of completion link. Should B disappear?

<details>
<summary>Explain what completion guarantees</summary>

Keep B Fan. The link means this round of changes is complete. An unchanged ticket can be absent from every page. Only a confirmed removal or a separate complete snapshot justifies deleting B here.

</details>

## Practice

### 1. Basic · Tell a conflict from a pending edit

Look at C and D in the sample. Both local titles changed. Why does only one need a conflict review?

<details>
<summary>Check your answer</summary>

For C the source also changed, choosing Switch while local chose Bulb. For D the source is still Gate. Only the local copy changed to Ramp, so it stays pending publication.

</details>

### 2. Intermediate · Detect an incomplete export

Allow 10 minutes.

1. At the end of your script create `partial = source.copy()` and remove E using `partial.pop("E")`. Leave the real source intact.
2. Run `candidate, proposed = reconcile(base, local, partial)` and print the proposed changes. Compare them with the complete run. Identify the removal you can no longer justify.
3. Add a condition before reconciliation that requires a confirmed final page. Test both the incomplete and complete cases, preserving the original local dictionary on the incomplete path.

<details>
<summary>Check your work</summary>

E cannot be repaired. Even B’s deletion becomes uncertain. Stop before reconciliation until all pages arrive or require explicit deletion markers. Never advance a shared checkpoint over unresolved edits. For example, this version starts from "nothing changed" and compares only when the export is complete.

```python
complete = False
candidate, proposed = local.copy(), {}
if complete:
    candidate, proposed = reconcile(base, local, source)
assert candidate == local and proposed == {}
```

With `complete = True` you get the original five actions, and the last assertion must be removed. A real connector needs completion evidence from the provider and must pass the corresponding assembled export.

</details>

### 3. Advanced · Reconcile from a delta feed that can fail

Allow 50 to 70 minutes. Use only the Python standard library, in a new file in a scratch folder.

The worked example had a complete export and forgot everything when it ended. Real connectors read a delta feed, save their place in it and run again tomorrow. Build that version in SQLite with four production constraints.

- **Only a completed round counts.** Follow `next` links, even after an empty page. If the feed ends without a `done` link, change nothing.
- **Everything moves together.** The local rows, the baseline, the saved source view, the list of open work and the feed position change in one transaction.
- **A removal limit.** If one round would remove more than a quarter of the local rows, stop and ask a person.
- **Unsettled records keep their old baseline.** A person’s decision on a conflict must turn it into an ordinary pending edit.

Start from eight tickets: A Door, B Fan, C Lamp, D Gate, F Sign, G Tap, H Lock and I Pump. Locally C has become Bulb and D has become Ramp. Use this feed, where `None` is an explicit removal.

| Link | Items | Then |
| --- | --- | --- |
| `start` | A becomes Hinge | next is `p2` |
| `p2` | none | next is `p3` |
| `p3` | B removed, C becomes Switch, E created as Desk | done, the next round starts at `round-2` |
| `round-2` | A, F and G removed | done, the next round starts at `round-3` |

Show five things: a feed with `p3` missing, a crash just before the commit, a good first round, a stopped second round, and C after Imogen decides to keep Bulb. Hand in the program, its output and one sentence on why the position must not be saved before the rows.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class Stop(Exception):` | Define your own kind of error, so the program can tell it apart from others |
| `with closing(...) as db:` | Close the database when the block ends, even after an error |
| `with db:` | One transaction. It commits at the end of the block and undoes everything after an error |
| `db.executemany(sql, rows)` | Run one statement once for each row |
| `rows.pop(key, None)` | Remove the key if it is there. Do nothing if it is not |
| `{**BASE, "C": "Bulb"}` | A copy of `BASE` in which C has a new value |
| `list(db.iterdump())` | The whole database written out as SQL lines, which makes two states easy to compare |

```python
import sqlite3
from contextlib import closing

MAX_REMOVED = 0.25  # stop if one round would remove more than a quarter of local rows


class Stop(Exception):
    """The round is not safe to apply. Nothing has been saved."""


def read(db, side):
    return dict(db.execute("SELECT id, title FROM record WHERE side = ?", (side,)))


def write(db, side, rows):
    db.execute("DELETE FROM record WHERE side = ?", (side,))
    db.executemany("INSERT INTO record VALUES (?, ?, ?)", [(side, k, v) for k, v in rows.items()])


def put(rows, key, title):
    """Store one title, or drop the record when the title is None."""
    if title is None:
        rows.pop(key, None)
    else:
        rows[key] = title


def setup(db, base, local):
    db.executescript("""
        CREATE TABLE record (side TEXT, id TEXT, title TEXT NOT NULL, PRIMARY KEY (side, id));
        CREATE TABLE work (id TEXT PRIMARY KEY, kind TEXT NOT NULL);
        CREATE TABLE position (token TEXT NOT NULL);
        INSERT INTO position VALUES ('start');
    """)
    with db:
        write(db, "base", base)
        write(db, "local", local)
        write(db, "source", base)  # the source view as it stood at the last agreed point


def read_round(feed, token):
    """Collect every page of one round. Only a 'done' link proves the round is complete."""
    changes = []
    while True:
        page = feed.get(token)
        if page is None:
            raise Stop(f"feed ended at {token} without a completion link")
        changes += page["items"]
        if "done" in page:
            return changes, page["done"]
        token = page["next"]


def compare(base, local, source):
    """Return the new local copy, the new baseline and the work left for people."""
    new_local, new_base, work, removed = dict(local), dict(base), {}, 0
    for key in sorted(base.keys() | local.keys() | source.keys()):
        old, here, there = base.get(key), local.get(key), source.get(key)
        if here != there and here != old:
            work[key] = "pending" if there == old else "review"
            continue                      # not agreed, so the baseline stays where it is
        if here is not None and there is None:
            removed += 1
        put(new_local, key, there)
        put(new_base, key, there)
    return new_local, new_base, work, removed


def sync(db, feed, crash=False):
    token = db.execute("SELECT token FROM position").fetchone()[0]
    changes, done = read_round(feed, token)
    source = read(db, "source")
    for key, title in changes:            # None is an explicit removal marker
        put(source, key, title)
    local = read(db, "local")
    new_local, new_base, work, removed = compare(read(db, "base"), local, source)
    if removed > MAX_REMOVED * len(local):
        raise Stop(f"{removed} of {len(local)} local rows would be removed")
    with db:                              # rows, baseline, work and position move together
        write(db, "local", new_local)
        write(db, "base", new_base)
        write(db, "source", source)
        db.execute("DELETE FROM work")
        db.executemany("INSERT INTO work VALUES (?, ?)", work.items())
        db.execute("UPDATE position SET token = ?", (done,))
        if crash:
            raise RuntimeError("worker died before the commit")
    return work


def resolve(db, key, title):
    """A person chose a title. The source's current title becomes the agreed one."""
    with db:
        base, local, source = read(db, "base"), read(db, "local"), read(db, "source")
        put(base, key, source.get(key))
        put(local, key, title)
        write(db, "base", base)
        write(db, "local", local)


BASE = {"A": "Door", "B": "Fan", "C": "Lamp", "D": "Gate", "F": "Sign", "G": "Tap", "H": "Lock", "I": "Pump"}
LOCAL = {**BASE, "C": "Bulb", "D": "Ramp"}
FEED = {
    "start": {"items": [("A", "Hinge")], "next": "p2"},
    "p2": {"items": [], "next": "p3"},
    "p3": {"items": [("B", None), ("C", "Switch"), ("E", "Desk")], "done": "round-2"},
    "round-2": {"items": [("A", None), ("F", None), ("G", None)], "done": "round-3"},
}

with closing(sqlite3.connect(":memory:")) as db:
    setup(db, BASE, LOCAL)
    before = list(db.iterdump())

    def attempt(label, feed, crash=False):
        try:
            print(label, "->", sync(db, feed, crash))
        except (Stop, RuntimeError) as error:
            print(label, "-> stopped:", error)

    attempt("last page missing", {k: v for k, v in FEED.items() if k != "p3"})
    attempt("crash", FEED, crash=True)
    assert list(db.iterdump()) == before          # neither failure changed one row
    attempt("round 1", FEED)
    assert read(db, "local")["E"] == "Desk" and "B" not in read(db, "local")
    assert read(db, "base")["C"] == "Lamp" and read(db, "base")["A"] == "Hinge"
    attempt("round 2", FEED)
    resolve(db, "C", "Bulb")
    quiet = {"round-2": {"items": [], "done": "round-2"}}
    attempt("C resolved, quiet round", quiet)
    print("local", read(db, "local"))
    print("position", db.execute("SELECT token FROM position").fetchone()[0])
```

```text
last page missing -> stopped: feed ended at p3 without a completion link
crash -> stopped: worker died before the commit
round 1 -> {'C': 'review', 'D': 'pending'}
round 2 -> stopped: 3 of 8 local rows would be removed
C resolved, quiet round -> {'C': 'pending', 'D': 'pending'}
local {'A': 'Hinge', 'C': 'Bulb', 'D': 'Ramp', 'E': 'Desk', 'F': 'Sign', 'G': 'Tap', 'H': 'Lock', 'I': 'Pump'}
position round-2
```

A correct result has these features.

- **Two failures, no change.** The assertion compares a full dump of the database before and after. The missing page is caught before any write. The crash rolls the transaction back.
- **Round 1 repairs three tickets and leaves two.** A is copied, B is removed and E is created. C and D are listed as work, and their baselines are still Lamp and Gate.
- **Round 2 is stopped by the limit.** Three of eight is 37.5 percent, above the 25 percent limit. The position stays at `round-2`, so the same round is read again after a person has checked it.
- **The decision becomes an ordinary edit.** `resolve` sets the agreed value to the source’s Switch and keeps the local Bulb. The next comparison sees that only local changed, so C is pending.
- **Why the position waits.** If the position were saved first and the worker died, the next run would start at `round-2` and never see the changes in round 1.

The last lines use a stand-in quiet round, because the real `round-2` is still being held. A reviewer would ask who receives the stop message, and how a genuine mass removal is approved. They would also ask what publishes D. That is a call to another system, so it needs a stable key and the retry rules from [INT-03](../INT-03/README.md).

</details>

## Quiz

1. Which title wins automatically if both sides independently changed a record to the same new value?
   - A. The matching value stays in place
   - B. The older baseline is restored
   - C. Both values are sent for conflict review

2. A complete delta feed lists a change to A. Ticket B appeared in the saved snapshot and has no removal marker. What should the connector infer?
   - A. B has been deleted because this round is complete
   - B. B must have the same new value as A
   - C. The feed provides no change for B, so retain its prior source value

3. Which result after a second complete run supports safe reconciliation?
   - A. All actions repeat and update every row
   - B. The baseline automatically overwrites local changes
   - C. No additional repairs, with unresolved edits still visible

<details>
<summary>Answers and explanations</summary>

1. **A** — Both sides already agree. The equality check skips work.
2. **C** — A delta omits unchanged records. Completion ends the round without turning a list of changes into a full inventory.
3. **C** — The known repairs have already been applied. Pending edits and unresolved conflicts still need attention.

</details>

## Interview

**Take 4 minutes.** An interviewer says: "Our sales system and our help desk each hold 10,000 customers, both can be edited, and they no longer match. Bring them back into agreement." Answer aloud, then score yourself.

Award one point for each of these. You hold a record that both sides changed, and show a person both values. You name what goes wrong when there is no baseline. You say how a second run proves that repaired records stay unchanged.

If the interviewer adds that no baseline exists, say so plainly. Matching records can become the first baseline today. Every record that differs is a question for a person or for an agreed rule about which system owns which field.

## Handoff

“E is restored in the simulation. Support should review C and approve D’s local edit before sync resumes.”

A fuller note names the limits. State the scope that was compared, the moment it was taken and the evidence that the export was complete. List each open ticket with its three values and the person who decides. Say who receives the alert when a run stops, and who may approve a large removal.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**Use both a fast path and a slow path.** Teams usually keep webhooks or a delta feed for speed and run a full comparison on a schedule. The scheduled run also measures the fast path. If it finds three missing tickets every night, the fast path is losing messages.

**Every provider has its own rules for starting over.** These were checked on 25 December 2026.

| Question | [Microsoft Graph delta query](https://learn.microsoft.com/en-us/graph/delta-query-overview) | [Google Calendar sync](https://developers.google.com/workspace/calendar/api/guides/sync) |
| --- | --- | --- |
| How do you know a round is complete? | A `deltaLink` replaces the `nextLink` | The last page carries `nextSyncToken` |
| How is a deletion shown? | An `@removed` object with the ID | Deleted entries are included in the results |
| Can your saved position stop working? | Yes. For directory objects a token lasts seven days. The service can also answer 410 Gone, the HTTP status for something that no longer exists. | Yes. The server can invalidate it and answer 410. |
| What then? | Restart with a full synchronization | Wipe the client’s store and do a full sync |

Graph also warns that the same change can appear again in a later response. Your apply step must therefore tolerate repeats.

Read the last row with care. "Wipe the store" is right for a read-only copy. If your users can edit locally, wiping loses their pending edits. Refresh the saved source view instead, and keep the baseline, the local rows and the work list.

```mermaid
sequenceDiagram
    participant C as Connector
    participant P as Provider
    participant D as Local database
    C->>P: Changes since saved position
    P-->>C: 410 Gone
    C->>P: Full export
    P-->>C: All pages and a new position
    C->>D: Replace source view only
    C->>D: Compare three ways and commit
    Note over D: Pending edits are still here
```

The diagram shows a connector whose saved position is refused with 410 Gone. It fetches a full export and a new position. It replaces only its saved view of the source, then compares three ways and commits. The pending local edits survive.

**Removal limits are standard practice.** Microsoft Entra Connect Sync, which copies user accounts to the cloud, [stops before deleting anything](https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sync-feature-prevent-accidental-deletes) if one run would delete more than 500 objects by default, and emails an administrator. The file tool [rclone bisync](https://rclone.org/bisync/) aborts by default if more than 50 percent of files would be deleted.

**Choose a conflict rule for each field, and write it down.**

| Rule | Works when | Risk |
| --- | --- | --- |
| One system owns the field | Ownership is clear, such as finance owning the credit limit | Edits on the other side are always discarded, so make the field read-only there |
| A person reviews | Conflicts are few and matter | The queue grows if nobody owns it |
| Latest edit wins | Losing an edit is cheap | Clocks differ, and the losing edit leaves no trace unless you log it |
| Merge the parts | The value is a set, such as tags | A removed tag can come back without a baseline |

**Team habits that prevent surprises.**

- Run every new reconciler in report-only mode first. Review the proposed actions with the customer before it writes.
- Publish three numbers after each run: repaired, pending and in review. Alert on the age of the oldest open item.
- Log the old value with every overwrite, so a wrong rule can be undone.
- Match records by a stable shared ID. If you must match on names or emails, treat that match as its own reviewed step.

**Where the lesson’s version breaks.** It loads every record into memory. It compares one field. It reads the two systems at slightly different times, so a record that changes between the two reads can look wrong for one run. And it treats a renamed ID as one deletion and one creation.

### A real case

Dropbox keeps a folder on your computer the same as its copy in the cloud. On 20 April 2020 Isaac Goldberg described how the company tested its rewritten sync engine, Nucleus, in [Testing sync at Dropbox](https://dropbox.tech/infrastructure/-testing-our-new-sync-engine).

The old engine stored the work still to be done, such as "upload this file". The new one stores what it has observed, as three trees of files. The Remote Tree is the latest state in the cloud. The Local Tree is the last state seen on disk. The Synced Tree is the last state in which the two were fully in sync. The post compares each entry in that third tree to a merge base in version control, which is the last version that two lines of work had in common. It is this lesson’s baseline.

The post gives the same reason for it that you met above. A file is in the cloud and missing from the disk. Without the third tree, the engine could not tell a file newly added in the cloud from one the user had just deleted locally.

The design also gave Dropbox a rule it could test. Whatever the three trees look like at the start, they must all end up the same. Dropbox generates random starting trees and checks that rule. The post reports tens of millions of randomized runs every night. Each run is driven by a recorded random seed, so a failure can be replayed exactly.

One difference matters. Files have stable IDs in the new engine, so a move is one update. The old engine identified files by path and treated a move as a delete plus an add.

There are two things to take from it. Store what you observed and derive the actions, as `reconcile` does. And turn "both sides end up equal" into an automated test, which the project task asks you to do.

### Project task

Build a reconciler you can trust with random data. Allow 60 to 120 minutes. You need only Python. The work prepares you for [CAP-01](../CAP-01/README.md), where an importer must account for every row.

The scenario is fictional. Haverley Allotments has two secretaries. Each keeps a list of 12 garden plots and the name of the person who rents each one. They last agreed in January and have both made edits since.

1. **Build the basic version.** Write three CSV files with columns `plot` and `holder`: `agreed.csv`, `mine.csv` and `theirs.csv`. Plant one difference of each kind: copied, removed, created on either side, pending and conflicting. Print a report with the plot, all three values and the action.
   *Acceptance check:* the report lists exactly the differences you planted, and no plot that matches. Now delete from `agreed.csv` the line of the plot you planted as removed. Its action changes from remove to pending, and you can say why.
2. **Extend it.** Write the repaired list and the new agreed list. Move the agreed value only for settled plots. Add a command that records a person’s decision on one conflict. Refuse to run if `theirs.csv` does not match a row count supplied in a separate file.
   *Acceptance check:* a second run repairs nothing and shows the same open items. After you decide the conflict, it is reported as pending or disappears. With one row removed from `theirs.csv`, no file changes.
3. **Harden it.** Write a randomized test. A **seed** is a number that fixes a series of random choices. In Python, `rng = random.Random(7)` makes the same choices on every run. For each seed from 1 to 1,000, create a random agreed list of up to 12 plots, then change, add and remove some plots at random on each side. Check three rules. Every plot you edited in `mine` still has your value after the comparison. A second comparison repairs nothing and lists the same open plots with the same actions. After every conflict is decided and every pending edit is published, all three lists are equal.
   *Acceptance check:* all 1,000 seeds pass, and a failing test prints its seed. Break the comparison on purpose by also moving the agreed value for conflicts. The second rule now fails for many seeds. In a trial of this task it failed for about seven in ten.

### Keep learning

- [Basic Branching and Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging) in the free Pro Git book. It shows a three-way merge with a common ancestor in a tool you already use. Suits a Basic or Intermediate reader.
- [Synchronize resources efficiently](https://developers.google.com/workspace/calendar/api/guides/sync) in the Google Calendar documentation. A short, complete account of a first full sync, later incremental ones and what to do on a 410. Suits an Intermediate reader.
- [Delta query overview](https://learn.microsoft.com/en-us/graph/delta-query-overview) in the Microsoft Graph documentation. Read the sections on replays, synchronization reset and token duration. Suits an Intermediate reader.
- [Testing sync at Dropbox](https://dropbox.tech/infrastructure/-testing-our-new-sync-engine). Read the rest of the post for how the random tests are built and made repeatable. Suits an Advanced reader.
- [rclone bisync](https://rclone.org/bisync/). A free two-way file sync tool. Read its options for conflicts and its safety measures, then try it on two test folders. Suits an Advanced reader.

## Sources

- [Microsoft Graph delta overview](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/a1634c2bcf8f9b9637479d061f12f70094d67c2b/concepts/delta-query-overview.md#L35-L49) distinguishes a page continuation link from a link for the next round of changes.
- [Microsoft Graph user examples](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/concepts/delta-query-users.md) show explicit removal markers.
- [dbt incremental guidance](https://github.com/dbt-labs/docs.getdbt.com/blob/current/website/docs/docs/build/incremental-models.md) explains updating records with a stable unique key.
- [Microsoft Graph delta overview, published page](https://learn.microsoft.com/en-us/graph/delta-query-overview) states the replay warning, the 410 reset and the seven-day token limit for directory objects.
- [Google Calendar synchronization guide](https://developers.google.com/workspace/calendar/api/guides/sync) documents sync tokens, deleted entries and the full sync after a 410.
- [Prevent accidental deletes](https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sync-feature-prevent-accidental-deletes) gives the default limit of 500 in Microsoft Entra Connect Sync.
- [rclone bisync](https://rclone.org/bisync/) documents the default 50 percent deletion check and the conflict options.
- [Testing sync at Dropbox](https://dropbox.tech/infrastructure/-testing-our-new-sync-engine) is the source for the real case.

---

[← Webhooks and message queues](../INT-04/README.md) · [Integrations](../../topics/INT.md) · [Legacy connectors and offline transfer →](../INT-06/README.md)
