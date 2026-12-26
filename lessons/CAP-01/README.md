# CAP-01 · Support ticket integration

[Home](../../README.md) / [Portfolio projects](../../topics/CAP.md) / Lesson 1 of 5

**225 minutes** · Intermediate · Project · Python 3.10+ for the example · Builds on [INT-03](../INT-03/README.md), [EVA-01](../EVA-01/README.md), [DAT-06](../DAT-06/README.md)

**Goal.** Build and demonstrate a ticket importer that survives a lost reply and reports every rejected row.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a project. You build one piece of work in three milestones and finish with something you can show. Plan it over three or four sittings. You need Python 3.10 or later, which includes SQLite, and nothing else. It all runs offline. Every company, person, ticket and model reply here is fictional and written by hand, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Retry a request with the same key and let the database refuse a duplicate. [INT-03](../INT-03/README.md#worked-example) teaches both.
- Read two versions of a record and hold the rows you cannot use. [DAT-06](../DAT-06/README.md#worked-example) teaches this.
- Count misses and false alarms for a ticket router. [EVA-01](../EVA-01/README.md#worked-example) teaches this.

**What you need first**

| Milestone | Skill it uses | Lesson that teaches it |
| --- | --- | --- |
| 1. Small working version | Same key on every retry, uniqueness constraint | [INT-03](../INT-03/README.md) |
| | Transaction and commit | [DAT-03](../DAT-03/README.md) |
| 2. Full brief | Record versions, held rows, counts that add up | [DAT-06](../DAT-06/README.md) |
| | Recall, false alarms, a rule written first | [EVA-01](../EVA-01/README.md) |
| 3. Hardened and defended | Tests with `unittest` | [ENG-05](../ENG-05/README.md) |
| | Instructions a stranger can follow | [FLD-04](../FLD-04/README.md) |

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Business event.** One thing that happened in the customer’s world, such as one broken card reader. New in this lesson.
- **Delivery attempt.** One try at sending a business event to another system. One event can take several attempts. New in this lesson.
- **Delivery log.** A lasting list of attempts and what became of each. New in this lesson.
- **Idempotency key.** A stable reference sent with every attempt of one operation. Taught in [INT-03](../INT-03/README.md).
- **Quarantine.** A holding area for rows you cannot use yet, each with the reason. Taught in [ENG-02](../ENG-02/README.md).
- **Reconciliation.** Comparing two stores that should agree and reporting the differences. Taught in [INT-05](../INT-05/README.md).

**Ready check**

<details>
<summary>1. An importer saves a ticket and the reply is lost. The sender tries again with a new event ID. How many tickets exist?</summary>

Two. The importer compares keys, and a new key looks like a new event. The sender must repeat the first key. If you said one, reread the [key idea in INT-03](../INT-03/README.md#key-idea).

</details>

<details>
<summary>2. A file has 14 rows. You stored 8 tickets and held 4 rows. Is a row missing?</summary>

You cannot tell yet. The other two may be repeats of stored tickets, which create nothing. Give every row one result and check that the results add up to 14. If this was new, reread the [worked example in DAT-06](../DAT-06/README.md#worked-example).

</details>

**Pick your path.** New to projects: read in order. Comfortable with retries: skim to the [worked example](#worked-example), then build. Experienced: read the brief under Scenario and go straight to the milestones in [Practice](#practice).

## Key idea

Separate **delivery attempts** from **business events**. If a store sends one incident three times, the delivery log should explain three attempts while the help desk still sees one incident. The pair (account, event ID) tells you which attempts belong together. Keep the customer’s first report intact if a later attempt disagrees.

Think of a parcel that a courier tries to deliver three times. The courier’s sheet has three lines. You ordered one parcel. Counting the sheet to find out how many parcels you bought gives the wrong answer, and throwing the sheet away leaves nobody able to explain the delay.

A **retry** repeats a delivery because the sender lacks a reliable outcome. A **correction** changes what the sender means. Treating both as updates destroys the evidence needed to tell them apart.

| What arrives | Rule | Result you record |
| --- | --- | --- |
| A new key | Create one record | `created` |
| A known key with matching fields | Return that record’s number | `repeat` |
| A known key with different fields | Keep the original and ask a person | `conflict` |
| No usable key, or a format you do not know | Write no ticket and say why | `invalid` |

Write these rules beside your database design. Enforce the key in the database, so that two requests arriving together cannot both decide the key is free. Keep a separate process for approved corrections that records the change and its author.

A customer cares because both mistakes are silent. A duplicate sends two people to one fault. A dropped row sends nobody.

## Scenario

A retailer wants to automate urgent support routing. Its help desks reuse numbers across accounts and retry deliveries. The sponsor asks for proof that important reports survive every retry. Your deliverable is a reproducible ingestion demo, an exception report and a recommendation about paging.

Copperbeck Stores sells homeware in 40 shops. Its head of support, Philippa Ingram, says: "Last month one till outage was logged three times and another report never arrived. A vendor wants to page my engineers automatically. Before I talk about paging, show me that nothing gets lost and nothing gets doubled."

| Part of the brief | What it means for you |
| --- | --- |
| Two help desks | `alder` serves the shops. `birch` serves the warehouse and web shop. Both number their events from 1 |
| Two file formats | Version 1 calls the ticket text `subject`. Version 2 calls it `title` |
| Success | One ticket per event, every line accounted for, every rejected line reported with a reason |
| Out of scope | Changing live routing, sending pages, editing help desk data |
| Privacy | The exception report leaves the support team, so it holds no ticket text |
| People | Philippa Ingram decides about paging. Theo Adeyemi, integration owner, resolves rejected events |

Assume the caller has already authenticated the sender and resolved the account. Event IDs are permanent within an account, so a new subject under an existing ID breaks the contract. Do not turn it into another ticket.

Save this export as `data/deliveries.jsonl`. Each line is one delivery in JSON. Line 8 was cut off in transit, so leave it broken.

```text
{"v": 1, "account": "alder", "event": "7", "subject": "Card reader down"}
{"v": 1, "account": "birch", "event": "7", "subject": "Card reader down"}
{"v": 1, "account": "alder", "event": "7", "subject": "Card reader down"}
{"v": 2, "account": "birch", "event": "", "title": "No signal"}
{"v": 1, "account": "alder", "event": "7", "subject": "Receipt jam"}
{"v": 2, "account": "birch", "event": "8", "title": "Nobody can log in to the web shop"}
{"v": 1, "account": "alder", "event": "8", "subject": "Move a desk to the back office"}
{"v": 1, "account": "alder", "event": "12", "subj
{"v": 2, "account": "birch", "event": "8", "title": "Nobody can log in to the web shop"}
{"v": 3, "account": "alder", "event": "9", "text": "Loyalty points missing"}
{"v": 1, "account": "alder", "event": "10", "subject": "Every till in shop 12 is offline"}
{"v": 2, "account": "birch", "event": "9", "title": "Update the invoice address"}
{"v": 1, "account": "alder", "event": "11", "subject": "Spare label printer is offline"}
{"v": 2, "account": "birch", "event": "10", "title": "Invoice page is down to one column"}
```

The help desks also sent an independent list of the events they raised: `alder` 7 to 12 and `birch` 7 to 11. That is 11 events. Save it as `data/helpdesk_list.csv` with the columns `account,event`.

### How it works

#### One delivery, one decision

```mermaid
flowchart TD
    A[Validate delivery] -->|Missing key| B[Report for repair]
    A -->|Valid| C[Write under account plus event]
    C -->|Changed subject| D[Preserve original and flag]
    C -->|Success or retry| E[Return existing ticket number]
    E --> F[Reconcile distinct incidents]
    F --> G[Evaluate routing separately]
```

The diagram follows one delivery. A delivery with no key goes to the repair report. A valid one is written under its account and event. If the stored subject differs, the original stays and the delivery is flagged. Otherwise the sender gets the ticket number, whether this was the first attempt or a repeat. Two later steps look at the whole set: reconcile the incidents, then judge routing on its own.

#### Three milestones, one folder

| Milestone | You can show | Time |
| --- | --- | --- |
| 1. Basic | Five deliveries, one lost reply, two tickets, after any number of runs | 45 minutes |
| 2. Intermediate | The full brief: 14 lines, two formats, exception report, reconciliation, routing scores | 100 minutes |
| 3. Advanced | It survives a crash at any line and two workers at once, and you can defend it | 3 to 4 hours |

Stop after any milestone and you still have something that runs. Work in your own folder outside this repository.

```text
ticket-import/
  data/            deliveries.jsonl  helpdesk_list.csv  labels.csv  corrections.jsonl
  importer.py      reads deliveries and stores tickets
  report.py        exceptions, reconciliation and routing scores
  test_project.py  milestone 3
  README.md  MEMO.md  TEST-REPORT.md  DEMO.md
```

## Worked example

This is the heart of the project: a function that accepts one delivery. It handles the first five lines of the export. Write down how many tickets you expect before you read on.

1. **The lost reply.** `alder 7` arrives. The importer inserts ticket 1 and commits. The reply is lost, so the sender sees a timeout and knows nothing.
2. **The replay.** The sender starts again with all five lines. `alder 7` is already stored with the same subject, so line 1 is a `repeat` of ticket 1.
3. **The other account.** `birch 7` has the same number and the same subject. The account differs, so it is `created` as ticket 2.
4. **Line 3** is `alder 7` again. It is a `repeat`.
5. **Line 4** has a blank event ID. There is no key to protect it, so it is `invalid` and nothing is written.
6. **Line 5** is `alder 7` with the subject "Receipt jam". The key is known and the text differs. It is a `conflict`, and ticket 1 keeps "Card reader down".

Two tickets are stored, and lines 4 and 5 need a person. The commit comes before the reply on purpose. If the importer replied first and then failed to save, the sender would believe a report was safe when it was gone.

The reference importer models one sender and serialized writes. Serialized means one at a time. The unique key also protects against duplicate insertion. The report is an in-memory rehearsal. A production service needs a durable exception queue and a retention policy. You build the durable part in milestone 3.

[ENG-02](../ENG-02/README.md) explained functions, tuples, `try` and `assert`. These pieces are new.

| Code | What it means |
| --- | --- |
| `with closing(sqlite3.connect(path)) as db:` | Open the database file and close it when the indented block ends |
| `with db:` | One transaction. It commits at the end of the block, or undoes everything if an error leaves the block |
| `VALUES (?,?,?)` and a tuple | Each `?` is filled from the tuple, so ticket text is never read as SQL |
| `ON CONFLICT(account,event) DO NOTHING` | If the key exists, skip the insert without an error |
| `write.rowcount` | How many rows the insert added: 1 or 0 |
| `.fetchone()` | The first row of the result, as a tuple |
| `accept(path, *first)` | Spread the three items of `first` into three arguments |
| `else:` after `except` | Runs only if no error happened |
| `TemporaryDirectory()` | A folder that is deleted at the end of its block |

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py CAP-01`.

<!-- run-example -->
```python
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

def accept(path, account, event, subject, lose_reply=False):
    if not all(isinstance(s, str) and s.strip() for s in (account, event, subject)):
        return "invalid", None
    with closing(sqlite3.connect(path)) as db:
        with db:
            db.execute("""CREATE TABLE IF NOT EXISTS tickets(
                id INTEGER PRIMARY KEY, account TEXT, event TEXT,
                subject TEXT, UNIQUE(account,event))""")
            write = db.execute("""INSERT INTO tickets(account,event,subject)
                VALUES (?,?,?) ON CONFLICT(account,event) DO NOTHING""",
                (account, event, subject))
            number, original = db.execute(
                "SELECT id,subject FROM tickets WHERE account=? AND event=?",
                (account, event)).fetchone()
        if lose_reply:
            raise TimeoutError("receipt lost")
        if original != subject:
            return "conflict", number
        return ("created" if write.rowcount else "repeat"), number

with TemporaryDirectory() as folder:
    path = Path(folder) / "pilot.db"
    first = ("alder", "7", "Card reader down")
    try:
        accept(path, *first, lose_reply=True)
    except TimeoutError:
        print("Unknown outcome. Retry same key.")
    else:
        raise AssertionError("expected lost receipt")

    events = [first, ("birch", "7", first[2]), first,
              ("birch", "", "No signal"), ("alder", "7", "Receipt jam")]
    report = [accept(path, *e) for e in events]
    assert report == [("repeat", 1), ("created", 2), ("repeat", 1),
                      ("invalid", None), ("conflict", 1)]
    with closing(sqlite3.connect(path)) as db:
        stored = db.execute("SELECT account,event,subject FROM tickets ORDER BY id").fetchall()
    assert stored == [first, events[1]]
    print([state for state, number in report])
    print("Stored", len(stored), "Review", [i for i, row in enumerate(report, 1)
                                             if row[0] in {"invalid", "conflict"}])
```

```text
Unknown outcome. Retry same key.
['repeat', 'created', 'repeat', 'invalid', 'conflict']
Stored 2 Review [4, 5]
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Counting `created` replies to find the number of tickets | One reply was lost, so the count is too low | Count stored keys and compare them with an independent list |
| Leaving the account out of the key | `birch 7` disappears into `alder 7` | Use the account and the event ID together |
| Overwriting the subject on a conflict | The first report is lost and nobody notices | Keep the original and send the difference to a person |
| Judging the importer by its routing | A correct import hides a missed emergency, or the reverse | Report the two results on separate lines |

## Field case

### Reconcile a timeout with a five-row report

Your reviewer says, “I counted six calls to the importer. Why does the report have five rows?” Reconstruct the run before changing the counter.

The demonstration separates a deliberately lost reply from the five rows in the batch. A **reconciliation** accounts for each attempt and checks its effects against an independent record. The sender can record a timeout even when it has no ticket number yet.

| Attempt | Batch row | Sender sees | What the receiver stores |
| --- | --- | --- | --- |
| 1 | Before batch | Unknown outcome | Alder 7 as ticket 1 |
| 2 | 1 | Repeat | Existing ticket 1 |
| 3 | 2 | Created | Birch 7 as ticket 2 |
| 4 | 3 | Repeat | Existing ticket 1 |
| 5 | 4 | Invalid | No write |
| 6 | 5 | Conflict | Original Alder subject preserved |

Add this table to your project evidence. The batch has only one “created” response, yet the database holds two tickets. The first write committed before its reply vanished. Use distinct attempt numbers for investigation and keep the business key stable across retries. A dashboard counting successful responses alone would misstate the number of incidents.

**Change the failure point.** Simulate losing the connection before the first insert. Which batch row changes, and which checks should remain identical?

<details>
<summary>Trace the earlier failure</summary>

Row 1 now creates ticket 1. Row 2 still creates ticket 2. The rejected row numbers, stored keys and original subjects remain unchanged. To try this locally, raise the simulated timeout before calling `accept` in the initial `try` block and update the first expected batch status.

</details>

## Practice

These three exercises are the project. Each milestone says what to build, how long it takes and how to check it. Try each one before you open its worked excerpt.

### 1. Basic · Milestone 1, a small working version

**Allow** 45 minutes.

**Plan on paper first.** Send (A, 9, outage) twice, then (B, 9, outage), then (A, 9, refund). Predict the four results and the final contents before writing any code.

**Build**

1. Create `importer.py`. Copy `accept` and its imports from the worked example.
2. Read the first five lines of the export and pass each one to `accept`. Keep the tickets in a file named `pilot.db`, so that they survive between runs.
3. Lose the reply to line 1 once, then send the same event again.
4. Print one result per line, then the stored tickets.

**Check.** Run it twice. Both runs end with the same two tickets. The second run has three repeats, one invalid line and one conflict, and it creates nothing.

<details>
<summary>Compare with a worked excerpt</summary>

On paper: a new record, a repeat, another new record and a conflict. The stored keys are (A, 9) and (B, 9), and both keep the subject "outage". Check the keys and values as well as the count.

This goes below `accept`. The line `if __name__ == "__main__":` means "only when this file is run directly", so your later files can import `accept` without starting an import.

```python
import json

def deliver(path, event, lose_reply=False):
    """The sender's side: after a lost reply, send the same event once more."""
    try:
        return accept(path, *event, lose_reply=lose_reply)
    except TimeoutError:
        print("  reply lost, sending the same event again")
        return accept(path, *event)

if __name__ == "__main__":
    with open("data/deliveries.jsonl", encoding="utf-8") as file:
        for line, raw in enumerate(file.readlines()[:5], 1):
            row = json.loads(raw)
            event = (row["account"], row["event"], row.get("subject", row.get("title")))
            result, number = deliver("pilot.db", event, lose_reply=(line == 1))
            print("line", line, result, "ticket", number)
    with closing(sqlite3.connect("pilot.db")) as db:
        for ticket in db.execute("SELECT id,account,event,subject FROM tickets ORDER BY id"):
            print("stored", ticket)
```

First run:

```text
  reply lost, sending the same event again
line 1 repeat ticket 1
line 2 created ticket 2
line 3 repeat ticket 1
line 4 invalid ticket None
line 5 conflict ticket 1
stored (1, 'alder', '7', 'Card reader down')
stored (2, 'birch', '7', 'Card reader down')
```

On the second run, line 2 changes to `repeat ticket 2` and nothing else changes.

**Common mistakes**

- **A total of two proves little.** A missing account could have been replaced by an extra row elsewhere. Compare the keys and the saved subject.
- **The first retry creates a new row.** Check that the transaction committed before the timeout and that both calls use the same file.
- **The second run starts from nothing.** Your program deletes or recreates `pilot.db`. Leave the file alone.

</details>

### 2. Intermediate · Milestone 2, the full brief

**Allow** 100 minutes.

**Build**

1. **Read all 14 lines** into a new database file, so that nothing is left over from milestone 1. Translate both versions into account, event and subject. Hold a line that is not JSON, has an unknown version or has no event ID. Each line gets one result, and each held line gets a reason. A line you cannot read must never stop the lines after it.
2. **Lose two replies**, on lines 1 and 6. Retry each with the same key.
3. **Write `exceptions.csv`** with the line number, account, event, result and reason. Leave the account and event empty when you cannot read them. Leave out the ticket text.
4. **Reconcile.** Compare the stored keys with `helpdesk_list.csv`. Print the keys that are missing and the keys that are extra.
5. **Score routing on its own.** Save the table below as `data/labels.csv`. For the baseline, mark a ticket urgent when its stored text contains "down", "offline" or "log in". Print recall, precision, missed tickets and false alarms for both routers. The rule was agreed first: a router that misses an urgent ticket does not page anyone. If scoring is rusty, run `python3 lessons/EVA-01/lab.py` in this repository first.

| account | event | expected | candidate |
| --- | --- | --- | --- |
| alder | 7 | urgent | urgent |
| birch | 7 | urgent | urgent |
| birch | 8 | urgent | normal |
| alder | 10 | urgent | urgent |
| alder | 8 | normal | normal |
| alder | 11 | normal | normal |
| birch | 9 | normal | normal |
| birch | 10 | normal | normal |

> [!NOTE]
> The `candidate` column holds hand-written replies. No model ran. As an optional extra, write a function that sends one invented ticket text to a model you have access to and returns `urgent` or `normal`. Fill the column from it and record the model’s name and the date. No check in this lesson depends on it. With a customer’s real tickets you would need approval first.

**Check.** The results add up to 14. The database holds 8 tickets. Lines 4, 5, 8 and 10 are in the exception report. The reconciliation finds three missing events and no extra ones, and you can match each missing event to a rejected line or say why you cannot.

<details>
<summary>Compare with a worked excerpt</summary>

These functions replace the main block of milestone 1. `accept` stays as it was. New pieces of Python for this milestone:

| Code | What it means |
| --- | --- |
| `{1: "subject", 2: "title"}` | A dictionary that maps each version to its field name |
| `lose=()` | An optional argument. Nothing is lost unless you pass line numbers, such as `lose={1, 6}` |
| `result, _ = accept(...)` | Take two returned values and ignore the second |
| `Counter(names)` from `collections` | Count how often each name appears |
| `set(rows)`, `a - b`, `a & b` | A set holds each item once. `-` gives items only in `a`. `&` gives items in both |
| `csv.DictReader(file)` | Read a CSV file as one dictionary per row |
| `csv.writer(file).writerows(rows)` | Write tuples as CSV lines. Open the file with `newline=""` |

```python
TEXT_FIELD = {1: "subject", 2: "title"}   # the name each version gives the ticket text

def translate(raw):
    """Return (account, event, subject, reason). reason is "" when the line is usable."""
    try:
        row = json.loads(raw)
    except ValueError:
        return "", "", "", "not json"
    if not isinstance(row, dict):
        return "", "", "", "not a record"
    account, event = row.get("account", ""), row.get("event", "")
    if row.get("v") not in (1, 2):
        return account, event, "", "unknown version"
    if not event:
        return account, event, "", "missing event"
    return account, event, row.get(TEXT_FIELD[row["v"]], ""), ""

def import_file(path, source, lose=()):
    """Deliver every line. Return one (line, account, event, result, reason) per line."""
    results = []
    with open(source, "rb") as file:
        for line, raw in enumerate(file, 1):
            account, event, subject, reason = translate(raw)
            result = "invalid"
            if not reason:
                try:
                    result, _ = accept(path, account, event, subject, lose_reply=line in lose)
                except TimeoutError:
                    result, _ = accept(path, account, event, subject)
                reason = {"conflict": "subject differs", "invalid": "blank field"}.get(result, "")
            results.append((line, account, event, result, reason))
    return results
```

The file is opened with `"rb"`, as bytes. `json.loads` accepts bytes, and a line cut in the middle of a letter then counts as "not json" instead of stopping the whole import. The `isinstance` check does the same for a line such as `[]`, which is JSON but not a record.

A finished `report.py` prints this on a fresh database.

```text
lines 14 {'repeat': 4, 'created': 6, 'invalid': 3, 'conflict': 1}
exceptions on lines [4, 5, 8, 10]
listed 11 stored 8
missing [('alder', '12'), ('alder', '9'), ('birch', '11')] extra []
baseline: recall 4/4 precision 4/6 missed [] false alarms ['alder 11', 'birch 10']
candidate: recall 3/4 precision 3/3 missed ['birch 8'] false alarms []
```

The order inside the first line may differ. For the reconciliation, load both lists of keys into sets. `listed - stored` gives the missing keys and `stored - listed` gives the extra ones.

- **Eight tickets and only six `created` replies.** Lines 1 and 6 were stored on the attempt whose reply was lost. This is the field case at a larger size.
- **Three missing, three invalid.** Line 10 names `alder 9` directly. Line 4 is a `birch` event with no number, so it is probably `birch 11`. Line 8 is broken text, and `alder 12` is the only event left. Write "probably" in your report. The help desk confirms.
- **Routing is a separate decision.** The candidate raises no false alarms and misses `birch 8`, where nobody can log in to the web shop. The rule says hold.

**Common mistakes**

- **Printing the held row to explain it.** The report leaves the team, and the text goes with it. Use a reason code.
- **Guessing a version from its fields.** Version 3 has a `text` field that looks usable. You do not know what else changed, so hold it.
- **An empty exception report.** It is a failure if any event was discarded.

</details>

### 3. Advanced · Milestone 3, hardened, tested and defended

**Allow** 3 to 4 hours, in two sittings.

Milestone 2 keeps its results in memory. If the program stops at line 9, nobody knows what happened to lines 1 to 8. Move the results into a delivery log that is saved together with the tickets.

**Build**

1. **A durable log.** Add a table `deliveries` with an `id`, the file, the line, the key, the result, the reason and the number of attempts. Write a line’s ticket and its log row in one transaction. When a line arrives again, add one to its attempts and return the first result.
2. **Name a file by its content.** Use a fingerprint of the bytes, made with SHA-256. Tomorrow’s export may have the same file name, and its lines must not be skipped.
3. **Corrections with an author.** Theo sends the three repaired events in a new file, `data/corrections.jsonl`. Write it yourself from the row below. The other two rows fix 8 with `alder 12` and 10 with `alder 9`, and you invent the text for `alder 12`. `fixes` is the `id` of the log row, because line numbers repeat in every file. `by` is the person who approved it. The file goes through the same importer as everything else. An exception closes when a correction that names it ends as `created` or `repeat`.
4. **Tests.** Stop the program at every line, just before and just after the commit, then run the import again. Run two workers on the same file. Import a file of odd lines, such as `[]`, a record with no account and a record with a blank subject, and check that the good line after them is still stored. Check that no ticket text reaches the exception report.
5. **Sabotage.** Break your own code on purpose, one line at a time, and confirm that a test fails. [IVW-06](../IVW-06/README.md) calls this a mutation test.
6. **Defend it.** Write the four documents under [Handoff](#handoff) and give the five-minute demo. Let `report.py` take the file name as an argument, so that one command imports the export and the same command imports the corrections.

This is the first correction row, for step 3.

```text
{"fixes": 4, "by": "T. Adeyemi", "v": 2, "account": "birch", "event": "11", "title": "No signal"}
```

```mermaid
sequenceDiagram
    participant S as Sender
    participant I as Importer
    participant D as Database
    S->>I: File f1 line 6
    I->>D: Begin, insert ticket, insert log row, commit
    D-->>I: Saved
    I--xS: Program stops before replying
    S->>I: File f1 line 6 again
    I->>D: Is f1 line 6 in the log
    D-->>I: Yes, created, now 2 attempts
    I-->>S: created
```

The diagram shows a stop just after the commit. The sender delivers line 6. The importer saves the ticket and the log row together, then the program stops before it replies. The sender delivers line 6 again. The importer finds the line in the log, counts a second attempt and returns the first result. No second ticket is created and no line is lost.

**Check.** After a stop at any line, a second run leaves the same tickets and results as a run with no stop. Two workers leave 8 tickets, 14 log rows and 28 attempts. After the corrections, 11 events are listed and 11 are stored, and one exception is still open. Every sabotage makes at least one test fail.

<details>
<summary>Compare with a worked excerpt</summary>

This was run with Python 3.12 and SQLite 3.49. `translate` now returns the whole row, the subject and a reason. `accept` is no longer called, so its check for blank fields moves here. Any line that raises an error would stop the import at the same place on every run, so each one must end with a reason.

```python
KINDS = {"account": str, "event": str, "by": str, "fixes": int}

def translate(raw):
    """Return (row, subject, reason). reason is "" when the line is usable."""
    try:
        row = json.loads(raw)
        json.dumps(row, ensure_ascii=False).encode("utf-8")   # refuse text SQLite cannot save
    except ValueError:
        return {}, "", "not json"
    if not isinstance(row, dict):
        return {}, "", "not a record"
    if any(name in row and not isinstance(row[name], kind) for name, kind in KINDS.items()):
        return {}, "", "wrong type"
    if row.get("v") not in (1, 2):
        return row, "", "unknown version"
    subject = row.get(TEXT_FIELD[row["v"]])
    for name, value in (("account", row.get("account")), ("event", row.get("event")),
                        ("subject", subject)):
        if not isinstance(value, str) or not value.strip():
            return row, "", "missing " + name
    return row, subject, ""
```

`any(...)` is true when at least one item passes the test. `.items()` gives each name with its value. `ensure_ascii=False` keeps every letter as it is, so `.encode` can refuse a broken one.

`setup` runs the `SETUP` text below with `db.executescript`, which creates both tables. In the call below, `(*key, subject)` joins the two items of `key` and the subject into one tuple of three.

```python
SETUP = """
CREATE TABLE IF NOT EXISTS tickets(
    id INTEGER PRIMARY KEY, account TEXT NOT NULL, event TEXT NOT NULL,
    subject TEXT NOT NULL, UNIQUE(account, event));
CREATE TABLE IF NOT EXISTS deliveries(
    id INTEGER PRIMARY KEY, source TEXT NOT NULL, line INTEGER NOT NULL,
    account TEXT, event TEXT, result TEXT NOT NULL, reason TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 1, fixes INTEGER, author TEXT,
    UNIQUE(source, line));
"""

class Crash(Exception):
    """Stands for the program stopping at this exact point."""

def deliver(path, source, line, raw, stop=None):
    """Save one line's ticket and its log row in one transaction."""
    row, subject, reason = translate(raw)
    key = (row.get("account"), row.get("event"))
    with closing(sqlite3.connect(path)) as db:
        with db:
            db.execute("BEGIN IMMEDIATE")
            seen = db.execute("SELECT id, result FROM deliveries WHERE source=? AND line=?",
                              (source, line)).fetchone()
            if seen:
                db.execute("UPDATE deliveries SET attempts=attempts+1 WHERE id=?", (seen[0],))
                return seen[1]
            result = "invalid"
            if not reason:
                new = db.execute("""INSERT INTO tickets(account, event, subject) VALUES (?,?,?)
                    ON CONFLICT(account, event) DO NOTHING""", (*key, subject)).rowcount
                original = db.execute("SELECT subject FROM tickets WHERE account=? AND event=?",
                                      key).fetchone()[0]
                result = "created" if new else "repeat"
                if original != subject:
                    result, reason = "conflict", "subject differs"
            db.execute("""INSERT INTO deliveries(source, line, account, event, result, reason,
                fixes, author) VALUES (?,?,?,?,?,?,?,?)""",
                (source, line, *key, result, reason, row.get("fixes"), row.get("by")))
            if stop == "before commit":
                raise Crash
        if stop == "after commit":
            raise Crash
    return result

def import_file(path, name, stop_at=None, stop=None):
    """Deliver every line. The file's fingerprint names it, so a new export is new work."""
    with open(name, "rb") as file:
        data = file.read()
    source = sha256(data).hexdigest()[:12]
    for line, raw in enumerate(data.splitlines(), 1):   # still bytes, one line at a time
        deliver(path, source, line, raw, stop if line == stop_at else None)
```

`BEGIN IMMEDIATE` takes SQLite’s write lock before the first read, so a second worker waits its turn. Without it, two workers can both read "not in the log" and collide. `sha256` comes from `hashlib`. It turns the file’s bytes into a short code that changes when the content changes. The lines stay bytes, so a damaged letter spoils one line and not the whole file.

The most valuable test stops the import 28 times. `self.database(name)` is a small helper that makes an empty database in a temporary folder, and `importer.query` runs one `SELECT`. `self.subTest` names the case that failed, and `self.assertRaises` checks that the stop really happened.

```python
    def test_crash_at_every_line(self):
        clean = self.database("clean.db")
        importer.import_file(clean, FILE)
        for line in range(1, 15):
            for stop in ("before commit", "after commit"):
                with self.subTest(line=line, stop=stop):
                    path = self.database(f"{line}-{stop[0]}.db")
                    with self.assertRaises(importer.Crash):
                        importer.import_file(path, FILE, line, stop)
                    importer.import_file(path, FILE)
                    for sql in (RESULTS, TICKETS):
                        self.assertEqual(importer.query(path, sql), importer.query(clean, sql))
```

`TICKETS` selects the account, event and subject. `RESULTS` selects the line, key, result and reason. It leaves out `attempts`, which should differ. For the two workers, start two `threading.Thread(target=importer.import_file, args=(path, FILE))` objects with `.start()`, wait for both with `.join()` and then count.

The open exceptions come from one query. Read it as "held lines that no accepted correction names".

```sql
SELECT id FROM deliveries AS held
WHERE result IN ('invalid', 'conflict')
  AND NOT EXISTS (SELECT 1 FROM deliveries AS fix
                  WHERE fix.fixes = held.id AND fix.result IN ('created', 'repeat'))
ORDER BY id;
```

The report after the export, then after the corrections:

```text
results [('conflict', 1), ('created', 8), ('invalid', 3), ('repeat', 2)]
open exceptions [4, 5, 8, 10]
listed 11, stored 8, missing [('alder', '12'), ('alder', '9'), ('birch', '11')], extra []

results [('conflict', 1), ('created', 11), ('invalid', 3), ('repeat', 2)]
open exceptions [5]
listed 11, stored 11, missing [], extra []
```

This version reports 8 `created` where milestone 2 reported 6, because the log remembers the first result of each line. The four rejected lines stay in the log after they are fixed. Exception 5 is still open because only the help desk can say which text is right. If it confirms "Card reader down", a correction with that text ends as `repeat` and closes it.

**Common mistakes**

- **Saving the log after the ticket commits.** A stop between the two leaves a ticket that the log cannot explain.
- **One odd line that stops everything.** The import fails at line 3, and it fails there again on every run. Lines 4 to 14 are never read. Give each line a result, whatever it holds.
- **Testing only the crash you thought of.** Loop over every line and both sides of the commit.
- **Editing the database to repair a row.** Nobody can later show what arrived or who changed it. Send a correction.

</details>

## Quiz

1. An importer commits a ticket and the reply is lost. Which retry is safe under this contract?
   - A. Resend the same account, event ID and content
   - B. Search for the subject alone and reuse the first matching ticket
   - C. Generate a fresh event ID to distinguish the second delivery

2. The same event key arrives with a different subject. What should the importer do?
   - A. Create a second incident using the same key
   - B. Treat arrival order as proof of a newer subject
   - C. Flag a conflict and keep the original

3. A replay preserves every ticket but the router misses an urgent case. Which conclusion follows?
   - A. The replay passed and the routing decision still needs review
   - B. Automated paging is ready
   - C. The import must be missing a row

<details>
<summary>Answers and explanations</summary>

1. **A** — The original key lets the importer recognize the completed write after a restart.
2. **C** — The event is immutable. A disagreement is evidence for the owner to resolve.
3. **A** — Storing incidents and detecting urgency are separate responsibilities with distinct tests.

</details>

## Interview

Use five minutes to defend the project. Award two points each for a repeatable run, account isolation, failure recovery, outcome-based evaluation and an actionable customer memo. Require eight of ten and no silent data loss. Explain how you would add a durable outbox before introducing external side effects.

An outbox is a table of messages waiting to be sent, saved in the same transaction as the ticket. [SYS-02](../SYS-02/README.md) teaches it, and the project task below builds one. For a longer rehearsal, use the [mock interview](../../PLAN.md#mock-interview) in the study plan.

## Handoff

The integration owner tracks rejected events. The support lead owns the independent paging decision. Put both names and the next review date on the first page.

Hand over four short documents. Below is a filled-in example of each. Use your own numbers.

### README.md

```text
# Ticket import rehearsal

Imports help desk events once each, even when replies are lost, and reports
every line it could not use. Copperbeck Stores is a fictional customer. All
data is synthetic. The router replies in data/labels.csv were written by hand.

Needs   Python 3.10 or later. No packages, no network.
Run     python3 report.py data/deliveries.jsonl
Fix     python3 report.py data/corrections.jsonl
Test    python3 -m unittest -v

Expect  14 lines, 8 tickets, open exceptions 4, 5, 8 and 10.
        After the corrections, 11 tickets and one open exception, 5.
Reset   Move pilot.db out of the folder.

Limits  One machine and one SQLite file. Senders are assumed to be verified.
        No page is ever sent. See TEST-REPORT.md for what was not tested.
```

### MEMO.md

> **To** Philippa Ingram. **Copy** Theo Adeyemi. **Next review** 14 January.
>
> The retry rehearsal stored one ticket per event despite two lost replies, and all 11 listed events are now accounted for. Theo should ask the shops' help desk about event 7, which arrived with two different texts. In a separate check the candidate router caught three of four urgent tickets, compared with four of four for the simple word rule, and it missed the web shop login failure. Keep live routing unchanged, start a one-account import pilot, and ask the on-call lead to review the missed case.

Four sentences cover the replay, the exceptions, the routing result and the next decision.

### TEST-REPORT.md

| Claim | Evidence | Result |
| --- | --- | --- |
| A stop at any line loses nothing | 28 stops, 14 lines by 2 positions, each compared with a clean run | Pass |
| Two workers do not duplicate | 8 tickets, 14 log rows, 28 attempts | Pass |
| The first subject survives a conflict | `alder 7` still reads "Card reader down" | Pass |
| An odd line does not block the rest | A list, a missing account and a blank subject, each held with a reason, and the good line after them stored | Pass |
| No ticket text in the exception report | Searched for three known phrases | Pass |
| Corrections are traceable | Three fixes, one named author | Pass |

| Sabotage | Test that failed |
| --- | --- |
| Account removed from the key | Five tests, including the two-worker test |
| Log saved in a second transaction | Crash at every line |
| File name used in place of the fingerprint | New export with the same name |
| Later subject overwrites the first | Conflict keeps the first subject, and four more |
| Ticket text added to the reason | Exception report holds no ticket text |

**Not tested.** Loss of power, a full disk, more than one machine, real help desk traffic and a real model.

### DEMO.md

| Minute | Show | Say |
| --- | --- | --- |
| 0 to 1 | The quote from Philippa | "She asked about paging. The first question was whether reports survive." |
| 1 to 2 | Run the export | "14 lines, 8 tickets, 4 exceptions. Every line has one result." |
| 2 to 3 | Run it again | "Still 8 tickets. The log now shows two attempts per line." |
| 3 to 4 | Break the code by saving the log separately, run the tests | "This test exists because that mistake is easy to make." |
| 4 to 5 | The memo | "Ship the import to one account. Hold the paging. Here is the missed ticket." |

### Show it in a portfolio

Say what it is in the first line: a rehearsal with a fictional customer and synthetic data. That is honest, and it takes nothing away from the engineering.

| Do not write | Write |
| --- | --- |
| "Built a ticket platform for a retail client" | "Built a ticket import rehearsal for a fictional retailer" |
| "Eliminated duplicate tickets" | "Kept one ticket per event across 28 simulated crashes" |
| "AI router with 100% precision" | "Scored hand-written router replies: 3 of 4 urgent tickets caught, so I advised holding" |

Publish the code, the four documents and one screenshot of the test run. If you started from this guide, say so and link it. Then name the part you decided yourself. [IVW-07](../IVW-07/README.md) shows how to talk about it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**Senders repeat themselves by design.** GitHub gives each webhook delivery an ID in the `X-GitHub-Delivery` header and keeps the same ID when you ask for a redelivery. Zendesk, a commercial help desk product, accepts an [`Idempotency-Key` header](https://developer.zendesk.com/api-reference/ticketing/introduction/) when you create a ticket. Its keys expire after two hours, and a known key with a different body gets an error. So before you build your own, read what the customer’s tools already promise and for how long.

| In this project | On a real project |
| --- | --- |
| A file of 14 lines | A webhook or a queue, plus a nightly export to compare with |
| One SQLite file | A shared database with the same uniqueness constraint |
| `exceptions.csv` | A review screen with an owner, an age and an alert |
| A list from the help desk | The help desk’s own API, read by a separate job |
| Subject compared as text | A fingerprint of every field that must not change |

**The independent list is the part teams skip.** Your own log can only tell you about deliveries that arrived. An event that was never sent leaves no trace in it. Compare counts and keys with the source every day, and send the differences to a named person.

**Where this version breaks.** One write lock means one line at a time. Any sender could write `fixes` and `by` in a row, so on a real project accept those two fields only from the integration owner’s own upload. The log grows forever, so agree how long to keep it. Rejected lines are recorded by number only, so somebody must keep the original file in a restricted place for as long as exceptions stay open. The customer’s legal or compliance team decides those periods.

### A real case

Segment, now part of Twilio, collects events from its customers' apps and passes them on. In June 2017 it described [how it removes duplicates](https://www.twilio.com/en-us/blog/insights/exactly-once-delivery/). The cause was the one in this lesson. Phones on poor networks sent data, missed the reply and sent it again. About 0.6% of the events that arrived within a four-week window were ones Segment had already received.

Each event carries a message ID made by the sender. A worker keeps the IDs it has seen on local disk and drops an event whose ID is known. The post reports about 60 billion keys and 1.5 terabytes on disk.

The hard part was the crash. A worker writes in several places, and it can stop between any two of them. Segment picked one place as the source of truth: the stream of events already published. After a restart the worker reads that stream and repairs its own list of IDs to match.

You solved the same problem in milestone 3 with one transaction, because your ticket and your log live in one database. When they do not, you need Segment’s answer: choose which record is the truth and rebuild the others from it. The post is also honest about a limit. The team capped the list by size, so in a sudden spike it can cover less than a day, and an engineer is paged when that happens.

### Project task

Add the page, safely. It extends the same folder and still sends nothing outside your computer. Use the baseline rule to decide which tickets are urgent.

1. **Build the basic version.** Add a table `pages` with one row per ticket and a state, `pending` or `sent`. In `deliver`, insert the row in the same transaction as a newly created urgent ticket.
   *Acceptance check:* the export leaves 6 pending pages, and importing it again still leaves 6. Repeat the 28-stop test. Every case ends with 6.
2. **Extend it.** Write a stand-in pager that counts calls, remembers keys and wakes the engineer only for a new key. Write a worker that sends each pending page with the key `page-` plus the ticket number and then marks it sent. Lose the pager’s reply once, then run the worker again.
   *Acceptance check:* 7 calls, 6 wake-ups and no pending pages.
3. **Harden it.** Stop the worker after the call and before it marks the page as sent, once for each of the 6 pages. Then turn off the pager’s memory for keys and repeat.
   *Acceptance check:* with the memory on, every case ends with 7 calls and 6 wake-ups. With it off, every case ends with 7 wake-ups. Write two sentences for Philippa on what you need from a pager vendor before anyone switches this on.

### Keep learning

- [Best practices for using webhooks](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks) in the GitHub documentation. A one-page checklist from a real sender. Suits a Basic or Intermediate reader.
- [About READMEs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes) in the GitHub documentation. What a visitor looks for first, and where GitHub shows the file. Suits a Basic reader.
- [Transactions](https://www.sqlite.org/lang_transaction.html) in the SQLite documentation. Read the part on deferred and immediate transactions to see why `BEGIN IMMEDIATE` helps two workers. Suits an Intermediate reader.
- [Delivering billions of messages exactly once](https://www.twilio.com/en-us/blog/insights/exactly-once-delivery/) on the Twilio blog. The full account behind the real case. Suits an Advanced reader.
- [How SQLite is tested](https://www.sqlite.org/testing.html). Read the section on crash testing, where the same idea as your 28 stops is applied to a database engine. Suits an Advanced reader.

## Sources

- [GitHub webhook delivery guidance](https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md) illustrates an identifier preserved on redelivery.
- [SQLite conflict tests](https://github.com/sqlite/sqlite/blob/b67e86f7304968052d2a0427dd48d70f23e5ddb8/test/upsert1.test#L18-L35) demonstrate targeted uniqueness handling.
- [Scikit-learn evaluation reference](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst) defines precision and recall for the separate routing check.
- [Zendesk API introduction](https://developer.zendesk.com/api-reference/ticketing/introduction/) documents the idempotency header, its two-hour life and the mismatch error.
- [Twilio Segment, 29 June 2017](https://www.twilio.com/en-us/blog/insights/exactly-once-delivery/) is the source of every figure in the real case.
- [SQLite transactions](https://www.sqlite.org/lang_transaction.html) describes when the write lock is taken.

---

[Portfolio projects](../../topics/CAP.md) · [Permission-aware knowledge assistant →](../CAP-02/README.md)
