# INT-06 · Legacy connectors and offline transfer

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 6 of 8

**45 minutes** · Intermediate · Builds on [DAT-06](../DAT-06/README.md), [INT-03](../INT-03/README.md)

**Goal.** Validate an offline file before accepting it, recognize a repeated delivery and flag a changed batch for investigation.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Explain why unclear rows are held for review with a reason, and compare the outcome with the number of input rows. [DAT-06](../DAT-06/README.md#key-idea) teaches both.
- Say how a receipt lets a receiver recognize a repeated request. The [key idea in INT-03](../INT-03/README.md#key-idea) covers it.
- Say when a `with db:` block saves its changes and when it undoes them. The [worked example in INT-03](../INT-03/README.md#worked-example) shows both.
- Read a CSV file in Python with `csv.DictReader`. The [csv documentation](https://docs.python.org/3/library/csv.html) has a short example.

Use Python 3.10 or later, local files and SQLite, which Python includes. All files live in a temporary directory. No transfer service or customer data is needed.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Digest.** A short fingerprint computed from every byte of a file. Change one byte and the digest changes. Taught in [OPS-02](../OPS-02/README.md).
- **Manifest.** A separate record of what a delivery should contain: its name, its digest and how many records it holds. New in this lesson.
- **Offline transfer.** Moving a file without a live connection between the two systems, for example on a drive. New in this lesson.
- **Receipt.** The receiver’s lasting record that links a key to the result it produced the first time. Taught in [INT-03](../INT-03/README.md).
- **Staging area.** A private place where a file waits while it is checked, before anyone can use its contents. New in this lesson.
- **Ledger.** The table of accepted invoices that billing relies on.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A receiver commits a ticket, and then the same key arrives again with a different subject. Should it return the first result or report a problem?</summary>

It should report a problem. The same key with the same content is a repeat. The same key with different content means that one of the two systems has broken the agreement. This lesson applies that rule to whole files. If it surprised you, reread the [key idea in INT-03](../INT-03/README.md#key-idea).

</details>

<details>
<summary>2. A program writes 40 rows inside one `with db:` block and the 41st raises an error. How many rows are saved?</summary>

None. The error leaves the block, so the whole transaction is undone. This lesson relies on that to avoid half-loaded files. If you expected 40, reread the [worked example in INT-03](../INT-03/README.md#worked-example).

</details>

**Pick your path.** New to file transfers: read in order. Have loaded nightly files before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A bookshop expects two invoices totaling 800 cents. A replacement file also contains two invoices but changes one line by 100 cents. A row count alone cannot tell whether the agreed file arrived.

A **digest** is a value computed from the file’s bytes. Comparing it with a trusted expected value helps detect a changed or truncated file. A receipt records which version the importer already processed, so it can distinguish a repeat from a replacement.

### Why files still matter

Many older systems have no API. They write a file every night and expect somebody to collect it. A branch with a poor connection may send that file on a removable drive. A site that keeps its network closed may allow nothing else. A **legacy connector** is the code you write to bring such a file into a newer system.

An API call gives you an answer straight away. A file does not. You cannot see whether the sender finished writing it, and the sender cannot see whether you loaded it. The checks and the receipt supply the missing answers.

### A file can go wrong in four ways

| What went wrong | What you see | What catches it |
| --- | --- | --- |
| The copy stopped early | A shorter file that may still open normally | The digest |
| The file arrived twice | The same bytes under the same name | The receipt |
| Somebody changed the file and sent it again | Different bytes under a name you know | The receipt, by comparing digests |
| The sender’s export was wrong from the start | Correct bytes, wrong contents | Counts, totals and business rules |

No single check covers the table. A digest proves that you hold the same bytes the sender hashed. If the sender hashed a bad file, the digest still matches.

### Each check answers its own question

| Check | What it can establish | What still needs checking |
| --- | --- | --- |
| Batch ID | Which delivery the sender intends | Whether these are the agreed bytes |
| Digest against a trusted manifest | Whether the bytes match the expected file | Whether those rows make business sense |
| Record count and amount checks | Whether the parsed rows satisfy selected rules | Whether the ledger already includes them |

Suppose a transfer utility changes line endings. A spreadsheet may display identical rows while the digest changes. Agree on the file encoding and transfer the original bytes so the parties can reproduce the same check.

### Accept the whole file or none of it

It is tempting to load the good rows and skip the rest. For a billing file that creates a new problem: nobody can say which invoices are in the ledger. Load every row together with the receipt, or load nothing and say why. A customer cares because a missing invoice is lost income, and a doubled one is an angry phone call.

Some feeds are different. In DAT-06 you held single unclear rows in quarantine and used the others. That is right when each row stands alone and the held rows are counted. Choose with the customer, and write the choice down.

## Scenario

A branch office sends a nightly CSV by removable drive. Yesterday the connection failed halfway through copying. Today someone submitted the same export twice. The billing clerk needs a trustworthy receipt for each batch.

The branch belongs to Greyfell Laundry, which washes linen for hotels. Its oldest depot has no reliable network, so a driver carries the invoice file to head office each evening. Tomasz is the billing clerk. He says, "I need to know which nights are in the ledger. Last month I billed one hotel twice and forgot another." The company, the people and every invoice are fictional. Only the linked real case and the sources describe real systems.

**Ask before coding.** Who creates the file, and what tells you that it is finished? What names a batch, and can a name ever be reused? How does the expected digest reach you, and could the driver change it? What should happen when one row is bad? Who can approve a correction? Here each night has one batch ID that is never reused. The depot manager sends the digest and row count to head office in a text message, which never touches the drive. Billing wants the whole batch or nothing.

**Success means** that a damaged copy leaves the ledger untouched. A second delivery of an accepted file changes nothing and says so. A different file under an accepted name stops and goes to Tomasz.

### How it works

```mermaid
flowchart LR
    File --> Verify[Compare with trusted manifest]
    Verify -->|Mismatch| Hold
    Verify -->|Match| Validate[Check rows]
    Validate --> Ledger[Commit rows and receipt]
```

The diagram shows one file going through two gates. First its bytes are compared with the trusted manifest. A mismatch is held. A match moves on to have its rows checked. Only then are the rows and the receipt saved together in the ledger.

A **manifest** is a separate record listing the expected batch ID, digest and row count. Get it through a separately trusted channel. A checksum detects changed bytes. Someone who can replace both the file and its manifest could make them agree. Keep the last accepted digest per batch to distinguish repeats from conflicting replacements.

A checksum is any small value computed from data to spot changes. A digest is the kind this lesson uses. It comes from SHA-256, a standard function that turns any file into 256 bits, usually written as 64 characters from `0` to `9` and `a` to `f`.

This is the same path seen as a conversation.

```mermaid
sequenceDiagram
    participant D as Depot
    participant H as Head office
    participant L as Ledger
    D->>H: Digest and row count by text message
    D->>H: File on a drive
    H->>H: Hash the file
    H->>L: Look up the receipt
    L-->>H: None for this batch
    H->>H: Check rows
    H->>L: Save rows and receipt together
    H-->>D: Accepted with count and total
```

The diagram shows two deliveries taking different routes. The digest and the count come by text message, and the file comes on a drive. Head office hashes the file, looks for an earlier receipt, checks the rows and saves rows and receipt together. Then it tells the depot what it accepted. That last message closes the loop, because the depot can now stop keeping its copy ready for resending.

The order of the checks matters. Take them one at a time.

#### Check 1. Are these the agreed bytes?

Compute the digest of what arrived and compare it with the manifest. If they differ, stop. Do not open the file to see whether it "looks fine". A damaged file often does.

#### Check 2. Have I seen this batch before?

Look up the batch ID among the receipts. There are three possible answers.

| Receipt for this batch | Meaning | Result |
| --- | --- | --- |
| None | First delivery | Continue |
| Same digest | The same file again | `repeat`, change nothing |
| Different digest | A different file under an accepted name | `conflict`, ask a person |

#### Check 3. Do the rows make sense?

Read the rows. Compare their number with the manifest. Check the amounts and any other rule the customer relies on.

#### Check 4. Save everything in one transaction

Insert the rows and the receipt in the same transaction. If the program stops in the middle, neither is saved, and the file can simply be tried again.

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> Held: digest differs
    Received --> Verified: digest matches
    Verified --> Repeat: same digest on file
    Verified --> Conflict: other digest on file
    Verified --> Held: rows fail a check
    Verified --> Loaded: rows and receipt saved
```

The diagram shows the states of one delivery. It starts as received. If its digest differs from the manifest it is held. If it matches, it is verified. A verified file becomes a repeat when the receipt holds the same digest, and a conflict when the receipt holds another one. It is held if its rows fail a check. Otherwise it is loaded, which means that both the rows and the receipt are saved.

> [!WARNING]
> A digest shows that bytes changed. It does not show who changed them. If the manifest travels on the same drive as the file, anyone who can replace one can replace both.

## Worked example

Batch `night-7` contains invoice A for 300 cents and B for 500 cents. The sender records the expected digest and a count of two before transfer.

1. Copy all but the final three bytes. The digest fails verification, so the importer returns `incomplete` and stores no rows.
2. Copy the whole file. The digest and count match. The importer saves the two invoices and their receipt together.
3. Submit the file again. The receipt matches both the batch ID and digest, so the importer returns `repeat`.

The invoice total stays at 800 cents. Here `incomplete` signals any digest mismatch. Truncation is only one possible cause.

**Look closely at the damaged copy.** The full file has 21 bytes. The short one has 18.

| | Full file | Short copy |
| --- | --- | --- |
| Last line | `B,500` | `B,5` |
| Rows after parsing | 2 | 2 |
| Total in cents | 800 | 305 |
| Digest starts with | `96869b473979` | `87457654797a` |

The short copy opens without an error. It has two rows, so the row count passes. One customer would be billed 5 cents where 500 were due. The digest is the check that notices.

**Trace the three calls.** `load` runs the checks in the order above and returns at the first one that decides.

| Call | Digest equals manifest? | Receipt found? | Rows equal 2? | Returns | Ledger total |
| --- | --- | --- | --- | --- | --- |
| Short copy | No | Not checked | Not checked | `incomplete` | none |
| Full file | Yes | No | Yes | `loaded` | 800 |
| Full file again | Yes | Yes, same digest | Not checked | `repeat` | 800 |

Order matters even for a familiar batch ID. Verify the received bytes against the supplied manifest first. A copy that stops halfway must fail even when a previous delivery of the same batch succeeded. Then compare the verified digest with the receipt. A different digest at that point means the sender supplied a different verified file under a previously accepted ID. Escalate that conflict before touching the ledger.

### The new Python in this example

[ENG-02](../ENG-02/README.md#how-it-works) explains functions, loops, `csv.DictReader` and `io.StringIO`. [INT-03](../INT-03/README.md#worked-example) introduces the SQL. These are the additions.

| Code | What it means |
| --- | --- |
| `b"id,cents\nA,300\n"` | The `b` makes this bytes, the raw contents of a file. Each `\n` is one line break |
| `sha256(payload).hexdigest()` | The digest of those bytes, as 64 characters |
| `payload[:-3]` | Everything except the last three bytes |
| `path.read_bytes()` and `path.write_bytes(...)` | Read or write a whole file as bytes, with no conversion |
| `raw.decode("utf-8")` | Turn bytes into text |
| `with TemporaryDirectory() as tmp:` | Make a folder that is deleted when the block ends |
| `Path(tmp) / "night.csv"` | The path of a file inside that folder |
| `db.execute("... WHERE batch=?", (batch,))` | Run one SQL statement. The value in the group replaces the question mark. The comma makes it a group of one |
| `.fetchone()` | The first row found, or `None`. `seen[0]` is the first column of that row |
| `db.executemany(sql, rows)` | Run the statement once for each row |

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py INT-06`.

<!-- run-example -->
```python
import csv, io, sqlite3
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

payload = b"id,cents\nA,300\nB,500\n"
manifest = ("night-7", sha256(payload).hexdigest(), 2)
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE receipt(batch TEXT PRIMARY KEY, digest TEXT)")
db.execute("CREATE TABLE invoice(id TEXT PRIMARY KEY, cents INTEGER)")

def load(path, manifest):
    batch, digest, expected = manifest
    raw = path.read_bytes()
    if sha256(raw).hexdigest() != digest:
        return "incomplete"
    seen = db.execute("SELECT digest FROM receipt WHERE batch=?", (batch,)).fetchone()
    if seen:
        return "repeat" if seen[0] == digest else "conflict"
    rows = list(csv.DictReader(io.StringIO(raw.decode("utf-8"))))
    if len(rows) != expected:
        return "count mismatch"
    with db:
        db.executemany("INSERT INTO invoice VALUES (?,?)", [(r["id"], int(r["cents"])) for r in rows])
        db.execute("INSERT INTO receipt VALUES (?,?)", (batch, digest))
    return "loaded"

with TemporaryDirectory() as tmp:
    path = Path(tmp) / "night.csv"
    path.write_bytes(payload[:-3])
    first = load(path, manifest)
    assert first == "incomplete" and not db.execute("SELECT * FROM invoice").fetchall()
    assert not db.execute("SELECT * FROM receipt").fetchall()
    path.write_bytes(payload)
    outcomes = [first, load(path, manifest), load(path, manifest)]
    assert outcomes == ["incomplete", "loaded", "repeat"]
    assert db.execute("SELECT SUM(cents) FROM invoice").fetchone() == (800,)
    print(outcomes)
db.close()
```

```text
['incomplete', 'loaded', 'repeat']
```

</details>

The ledger here lives in memory and disappears when the program ends. A real importer keeps the invoices and receipts in a database file or server. Without lasting receipts, it would load yesterday’s file again tomorrow.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Trusting a file because it opens | A cut-off last line becomes a wrong amount that looks normal | Compare the digest before you parse anything |
| Recording the receipt before the rows | A crash in between leaves a receipt for invoices that were never saved, and the resend is skipped | Save rows and receipt in one transaction |
| Recognizing repeats by file name alone | A corrected file with the old name is silently ignored | Compare the digest too, and report a conflict |
| Reading a file that is still being written | You hash and load half a file | Wait for the manifest or a rename that the sender does last |
| Opening the file in a spreadsheet to check it, then saving | Line endings, dates or leading zeros change, and the digest fails | Work on a copy and keep the original bytes |

## Field case

### Verify a large delivery on a small branch computer

A clinic receives a 3 GiB file on a device with 512 MiB of available memory. One GiB is 1,024 MiB. Reading the entire file at once requires at least 3,072 MiB even before decoding the text or building invoice rows. The sample loader is unsuitable at this size.

Copy the file into a private staging area in 4 MiB chunks. Feed each chunk to the same digest object in order. The file needs 768 chunks. The receiver can reuse memory as each chunk is written, although it still needs enough disk space for the full copy.

Try the same principle with the tiny example. After the `payload` assignment, add these lines and rerun.

```python
check = sha256()
for offset in range(0, len(payload), 4):
    check.update(payload[offset:offset + 4])
assert check.hexdigest() == sha256(payload).hexdigest()
```

Compare the final digest with the trusted manifest. Parse the verified staged copy as a stream, checking record counts and invoice rules before publishing. A chunk can split a quoted field or a character. Let a single CSV reader handle the continuous text stream.

**Space constraint.** Only 2 GiB of staging space remains. Would smaller chunks fix this?

<details>
<summary>Identify the limiting resource</summary>

No. The staged copy still requires 3 GiB plus room for processing. Obtain approved storage or agree on smaller independently verifiable batches. Keep incomplete invoices out of the live ledger.

</details>

## Practice

### 1. Basic · Explain why a partial load gets no receipt

Why does the first load need to leave both tables empty? What would happen if the program recorded success after receiving only the first invoice?

<details>
<summary>Check your answer</summary>

A partial load cannot justify a receipt for the whole batch. If accepted prematurely, the receipt might cause the complete file to be skipped on replay, leaving a missing invoice.

</details>

### 2. Intermediate · Challenge a conflicting replacement

Allow 10 minutes.

1. In the scratch script, after `print(outcomes)` but still inside the temporary-directory block, create `changed = payload.replace(b"500", b"600")` and call `path.write_bytes(changed)`.
2. Construct a replacement manifest with the original batch ID, `sha256(changed).hexdigest()` and a count of two. Predict how `load` handles the changed file with each manifest.
3. Print both results. Repeat the assertion on total invoice cents. Explain why correcting an accepted batch needs an explicit process.

<details>
<summary>Check your work</summary>

Expect `conflict` with the new digest, `incomplete` with the old digest and 800 cents retained. Obtain an approved correction batch before adjusting billing. The digest comparison runs first. With the replacement manifest the file passes that check, then conflicts with the existing receipt. With the original manifest the changed bytes fail verification immediately.

</details>

### 3. Advanced · Load a large batch in fixed memory

Allow 45 to 60 minutes. Use only the Python standard library, in a new file in a scratch folder.

The field case explained how to handle a file that does not fit in memory. Now build it. Generate a synthetic file of 200,000 invoices, then write a loader that meets these constraints.

- **Fixed memory.** Copy the file to a staging area in 1 MiB chunks and hash each chunk on the way past. Then read the staged copy as a stream, one row at a time. Python’s own peak must stay under 5 MiB, measured with [`tracemalloc`](https://docs.python.org/3/library/tracemalloc.html).
- **Awkward text.** Put a quoted value that contains a line break and a non-English letter in every thousandth row. Counting lines is then the wrong way to count rows.
- **Whole batch or nothing.** Check the row count and the total in cents from the manifest inside the same transaction as the insert. A bad amount anywhere refuses the batch and names the record.
- **A clean finish.** Check for enough staging space first. Delete the staged copy whether the load succeeds or fails.

Show four deliveries: a manifest that promises one row too many, the correct file, the same file again, and a file of 50,000 rows whose second-to-last amount is `1O5` with a letter O. Measure the peak memory of the correct load. Hand in the program, its output and one sentence on why the loader hashes while it copies.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It takes about ten seconds. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class Refuse(Exception):` | Define your own kind of error for a batch that must not be loaded |
| `while chunk := src.read(CHUNK):` | Read up to 1 MiB, name it `chunk` and repeat until nothing is left |
| `yield` | Hand over one row and pause until the next one is asked for. The file is never held in memory as a whole |
| `enumerate(..., start=1)` | Loop and count, starting from 1 |
| `(row["cents"] or "").isdecimal()` | True when the text is made only of digits. The `or ""` covers a missing value |
| `try:` and `finally:` | The `finally` lines run however the block ends, so the staged copy is always deleted |
| `{**manifest, "rows": 200_001}` | A copy of the manifest with one value changed |
| `f"{x:.1f}"` | Text with the value of `x` placed inside it, shown to one decimal |
| `with closing(...) as db` | Close the database when the block ends |

```python
import csv, json, shutil, sqlite3, tracemalloc
from contextlib import closing
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

CHUNK = 1024 * 1024


class Refuse(Exception):
    """The batch must not be published. The message says why."""


def copy_and_hash(source, staged):
    """Copy in fixed-size chunks and hash the same bytes on the way past."""
    digest = sha256()
    with open(source, "rb") as src, open(staged, "wb") as dst:
        while chunk := src.read(CHUNK):
            digest.update(chunk)
            dst.write(chunk)
    return digest.hexdigest()


def rows(staged, batch):
    """Yield one checked row at a time from the staged copy."""
    with open(staged, encoding="utf-8", newline="") as text:
        for number, row in enumerate(csv.DictReader(text), start=1):
            if not (row["cents"] or "").isdecimal():
                raise Refuse(f"record {number}: bad cents {row['cents']!r}")
            yield batch, row["id"], row["patient_ref"], int(row["cents"])


def load(db, source, manifest, staging):
    batch, digest = manifest["batch"], manifest["sha256"]
    if shutil.disk_usage(staging).free < 2 * source.stat().st_size:
        raise Refuse("not enough staging space")
    staged = staging / "incoming.part"            # our own name, never one from the file
    try:
        if copy_and_hash(source, staged) != digest:
            raise Refuse("digest mismatch")
        seen = db.execute("SELECT digest FROM receipt WHERE batch = ?", (batch,)).fetchone()
        if seen:
            return "repeat" if seen[0] == digest else "conflict"
        with db:                                  # any error below rolls all of it back
            db.executemany("INSERT INTO invoice VALUES (?, ?, ?, ?)", rows(staged, batch))
            found = db.execute(
                "SELECT COUNT(*), TOTAL(cents) FROM invoice WHERE batch = ?", (batch,)
            ).fetchone()
            if found != (manifest["rows"], manifest["cents"]):
                raise Refuse(f"loaded {found[0]} rows and {found[1]:.0f} cents")
            db.execute("INSERT INTO receipt VALUES (?, ?)", (batch, digest))
        return "loaded"
    finally:
        staged.unlink(missing_ok=True)


def make_batch(path, name, count, bad_row=None):
    """Write a synthetic delivery and return the manifest the sender would supply."""
    total = 0
    with open(path, "w", encoding="utf-8", newline="") as out:
        writer = csv.writer(out)
        writer.writerow(["id", "patient_ref", "cents"])
        for n in range(1, count + 1):
            cents = 100 + n % 900
            total += cents
            ref = f"Zoë\nward {n % 7}" if n % 1000 == 0 else f"ref-{n}"
            writer.writerow([f"{name}-{n}", ref, "1O5" if n == bad_row else cents])
    digest = copy_and_hash(path, Path(str(path) + ".copy"))
    Path(str(path) + ".copy").unlink()
    return {"batch": name, "sha256": digest, "rows": count, "cents": total}


with TemporaryDirectory() as tmp, closing(sqlite3.connect(Path(tmp) / "ledger.db")) as db:
    tmp = Path(tmp)
    db.execute("CREATE TABLE invoice (batch TEXT, id TEXT PRIMARY KEY, patient_ref TEXT, cents INTEGER)")
    db.execute("CREATE TABLE receipt (batch TEXT PRIMARY KEY, digest TEXT NOT NULL)")

    def attempt(label, path, manifest):
        try:
            result = load(db, path, manifest, tmp)
        except Refuse as reason:
            result = f"refused, {reason}"
        count = db.execute("SELECT COUNT(*) FROM invoice").fetchone()[0]
        print(f"{label}: {result} | ledger {count} rows")

    good, bad = tmp / "good.csv", tmp / "bad.csv"
    manifest = make_batch(good, "night-8", 200_000)
    print(json.dumps({**manifest, "sha256": manifest["sha256"][:12] + "..."}))
    attempt("sender promised one more row", good, {**manifest, "rows": 200_001})
    tracemalloc.start()
    attempt("first delivery", good, manifest)
    peak = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    attempt("second delivery", good, manifest)
    attempt("one bad amount", bad, make_batch(bad, "night-9", 50_000, bad_row=49_999))
    size = good.stat().st_size
    print(f"file {size / 2**20:.1f} MiB, Python peak under 5 MiB: {peak < 5 * 2**20}")
    assert db.execute("SELECT COUNT(*) FROM receipt").fetchone() == (1,)
    assert not (tmp / "incoming.part").exists()
```

```text
{"batch": "night-8", "sha256": "c270d4191d55...", "rows": 200000, "cents": 109830200}
sender promised one more row: refused, loaded 200000 rows and 109830200 cents | ledger 0 rows
first delivery: loaded | ledger 200000 rows
second delivery: repeat | ledger 200000 rows
one bad amount: refused, record 49999: bad cents '1O5' | ledger 200000 rows
file 5.7 MiB, Python peak under 5 MiB: True
```

A correct result has these features.

- **Two refusals leave no rows.** The first delivery inserted 200,000 rows and then found that the manifest promised 200,001. The error rolled all of them back, so the ledger shows 0 rows.
- **The bad amount is named.** Record 49,999 is refused, although 49,998 good rows came before it. The ledger still holds only the first batch.
- **Memory stays flat.** The file is 5.7 MiB and Python’s peak stays under 5 MiB. The peak depends on the chunk size and the row size. Try 400,000 rows and it should barely move. `tracemalloc` counts Python’s memory and leaves out SQLite’s own.
- **Why hash while copying.** The digest then describes exactly the bytes that were staged. If you hashed the original and copied it afterward, the file could change between the two reads.

A reviewer would check that the staged name is chosen by your program and not taken from the manifest. They would also ask what happens when two deliveries arrive at once, since both would use `incoming.part`. A fixed name is safe only while one loader runs at a time.

</details>

## Quiz

1. A file exceeds available memory. Which approach can still reproduce the sender’s whole-file digest?
   - A. Hash each chunk independently and concatenate the printed hashes
   - B. Feed all original chunks in order into one digest object
   - C. Decode each row and hash the reformatted CSV

2. Why put the receipt and invoice writes in one transaction?
   - A. To prevent a success receipt from persisting without its invoices
   - B. To let every batch reuse the same invoice ID
   - C. To guarantee the removable drive remains connected

3. Why does the manifest need its own trusted source?
   - A. The digest can only be read by the original sender
   - B. The Python reader cannot compare values on one disk
   - C. An untrusted replacement could change both the file and the expected value

<details>
<summary>Answers and explanations</summary>

1. **B** — Successive updates process the original sequence of bytes. Independent digests or reformatted text represent different inputs.
2. **A** — The transaction groups the ledger entries and their completion record into a single commit.
3. **C** — A comparison is useful only if the expected value itself is trustworthy.

</details>

## Interview

**Take 3 minutes.** An interviewer says: "A branch sends us a file on a drive every night. Some nights it is cut short and some nights it comes twice. Design the import." Answer aloud, then score yourself.

Score one each for verifying before parsing, distinguishing repeat from replacement and explaining why the in-memory ledger must become persistent.

If the interviewer says that the branch cannot supply a manifest, offer the next best evidence. Ask for a last line in the file that states the count and total, which [INT-08](../INT-08/README.md) covers. Compare each night with the usual size. Say clearly that these checks are weaker.

## Handoff

“Two invoices passed locally. Billing should archive the approved manifest and hold mismatches for branch review.”

A fuller note gives one line per night: batch ID, digest, rows, total and outcome. Name who receives a held file and who may approve a correction. State what the checks do not prove, such as whether the depot recorded every wash. Say how long the original files are kept, which the customer’s records or compliance team decides.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Files move through a few common channels.** Each one changes which checks you must do yourself.

| Channel | What it checks for you | What you still do |
| --- | --- | --- |
| Removable drive | Nothing you can rely on | Everything in this lesson, plus the customer’s rules for scanning and handling drives |
| SFTP, file transfer over an encrypted connection. [AWS Transfer Family](https://docs.aws.amazon.com/transfer/latest/userguide/what-is-aws-transfer-family.html) is a managed example. | Protects the bytes on the way | Knowing when the file is finished, repeats and contents |
| Cloud storage such as [Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity.html) | Compares a checksum sent with the upload before it stores the object | Whether the sender’s file was right, repeats and contents |

**Know when a file is finished.** A reader that watches a folder can catch a file half written. Agree on a signal. The sender may write under a temporary name and rename the file at the end. Or it may send the manifest last, so that a file without a manifest is not ready.

**Use standard tools for the digest.** On most Linux systems, `sha256sum file` prints a digest and `sha256sum --check list.txt` verifies a whole list. On Windows, the PowerShell command [`Get-FileHash`](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash) prints a SHA-256 digest by default. In Python 3.11 or later, [`hashlib.file_digest`](https://docs.python.org/3/library/hashlib.html) hashes an open file without your own loop.

**There is a published layout for this.** [BagIt](https://www.rfc-editor.org/rfc/rfc8493.html) is a folder convention for storing and transferring files, written by authors at the Library of Congress and university libraries. A "bag" holds the files in a `data` folder beside a list of digests such as `manifest-sha256.txt`. A bag is *complete* when every listed file is present and every present file is listed. It is *valid* when every digest also matches. It is an informational RFC from October 2018. It is not an Internet standard, and it says so itself.

Two of its warnings apply to any manifest. Digests give high confidence against accidental damage and are not designed to stop an attacker, so agree on something stronger, such as a digital signature, if you face one. And never trust a path in a manifest. A name like `../../secret.txt` could make a careless program read or overwrite a file outside the delivery.

**Corrections need their own route.** Never edit an accepted batch. Ask for a new batch with its own ID that says which one it corrects, load it as separate rows, and keep both. An auditor can then see the mistake and the fix.

Payment files work this way too. In April 2021 the payments company ACI Worldwide sent about 1.4 million mortgage payment entries into the United States bank network by accident. They came from files made for a performance test. The next day it sent reversing files, new files whose entries offset the first ones. The [consent order](https://files.consumerfinance.gov/f/documents/cfpb_aci-worldwide-corp_consent-order_2023-06.pdf) from the regulator, the Consumer Financial Protection Bureau, describes both in paragraphs 21 to 32. It also shows a limit of file checks. The test files were well formed, so the systems that received them took them for real ones.

```mermaid
flowchart TD
    A[Conflict on night 7] --> B{Clerk checks with depot}
    B -->|Sent by mistake| C[Keep the accepted batch]
    B -->|Real correction| D[Depot sends batch night 7 fix 1]
    D --> E[Same checks as any batch]
    E --> F[Both batches stay in the ledger]
```

The diagram shows what happens after a conflict. The clerk checks with the depot. If the second file was a mistake, the accepted batch stays as it is. If it is a real correction, the depot sends a new batch with its own name. That batch passes the same checks, and both stay in the ledger.

**Team habits that prevent surprises.**

- Send a receipt back every time: batch, rows, total and outcome. The sender should notice when no receipt comes.
- Alert when an expected file is missing by a set time. A file that never arrives raises no error.
- Keep the original bytes, read-only, for as long as the customer’s policy says.
- Test with a file larger than any you have seen. Limits hide in tools you did not write. The real case in [DAT-01](../DAT-01/README.md#go-deeper) shows what one hidden row limit cost.

**Where the lesson’s version breaks.** It reads the whole file at once. It checks a count and no total. It keeps receipts in memory. And one bad character raises an unhandled error where the clerk needs a clear message.

### A real case

On the morning of Christmas Day 2021, the bank Santander UK paid a set of business payments twice. About 75,000 payments were repeated, worth about £130 million. They came from roughly 2,000 business customers and included wages and payments to suppliers. The facts here come from two news reports that quote the bank, by [CBS News](https://www.cbsnews.com/news/santander-bank-seeks-to-recover-175-million-christmas-mistake/) and [NBC News](https://www.nbcnews.com/business/business-news/bank-accidentally-deposits-176-million-peoples-accounts-christmas-day-rcna10538). We found no public technical report, so the inner workings are not known.

The bank blamed a "scheduling issue" and said it was quickly fixed. It said the second payments came from its own reserves, so its business customers lost no money.

Look at it through this lesson. A repeated payment has a real payee, a correct account and a correct amount. Checks on format, count and total have nothing to object to. The question that matters is a different one: have I already done this batch? Only a lasting receipt can answer it, and only if the program looks before it pays.

Undoing the repeat was slower than making it. Much of the money had reached accounts at other banks, so Santander had to ask those banks to recover it. CBS News cites a report in The Times that one bank was reluctant to take back money its customer had already spent. When your batch has an effect outside your own database, no rollback can reach it. [INT-07](../INT-07/README.md) takes up that problem.

There are two things to take from it. Test the second delivery as carefully as the first, including a job that is started twice by a scheduler. And agree in advance who corrects a repeat, because you may need help from people who do not work for you.

### Project task

Build a drop folder that accepts deliveries safely. Allow 60 to 90 minutes. You need only Python. The work prepares you for [CAP-04](../CAP-04/README.md), where an offline release must refuse altered files, and for [INT-08](../INT-08/README.md).

The scenario is fictional. A small museum group receives a folder of three daily ticket-sales files from each site on a drive.

1. **Build the basic version.** Write a sender script that puts CSV files in `data/` and writes `manifest-sha256.txt` beside that folder, with one digest and one path per line. Write a receiver that checks every listed file.
   *Acceptance check:* an untouched folder is valid. Changing one digit in one file is reported with that file’s name.
2. **Extend it.** Report files that are listed and missing, and files that are present and not listed. Store a receipt per delivery with the digest of the manifest itself. Load the rows and the receipt in one transaction. Compare the rows in the table with the rows in the files before you commit.
   *Acceptance check:* the same delivery twice loads once. A changed delivery under the same name, with a new manifest that matches it, is a conflict. Deleting a file, or adding a stray one, refuses the whole delivery.
3. **Harden it.** Refuse any manifest path that leads outside `data/`. Hash and parse as streams. Print a receipt that the site can keep. Add a check that reports a site whose delivery has not arrived by a given time.
   *Acceptance check:* a manifest line for `../../secret.txt` is refused before any listed file is opened. When one site has sent nothing by the deadline, the report names that site. Your notes say in two sentences what the manifest proves and what it cannot prove when it travels on the same drive.

### Keep learning

- [csv, the Python documentation](https://docs.python.org/3/library/csv.html). Read why files must be opened with `newline=""`, which matters for quoted line breaks. Suits a Basic or Intermediate reader.
- [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180.html). Seven short rules that describe common CSV. It is informational, and many real files break it, so use it to list questions for the sender. Suits an Intermediate reader.
- [bagit-python](https://github.com/LibraryOfCongress/bagit-python) from the Library of Congress. A small tool that creates and validates bags from the command line. Make one, damage a file and validate it. Suits an Intermediate reader.
- [RFC 8493, the BagIt format](https://www.rfc-editor.org/rfc/rfc8493.html). Read section 3 on complete and valid bags and section 5 on security. Suits an Advanced reader.
- [Checking object integrity](https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity.html) in the Amazon S3 guide. See how a storage service applies the same idea to every upload. Suits an Advanced reader.

## Sources

- [Python hashlib](https://github.com/python/cpython/blob/3.12/Doc/library/hashlib.rst#L204-L218) explains how repeated updates combine bytes before producing the digest.
- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) documents transactional writes on one connection.
- [hashlib, current documentation](https://docs.python.org/3/library/hashlib.html) states that `file_digest` was added in Python 3.11.
- [RFC 8493](https://www.rfc-editor.org/rfc/rfc8493.html) defines complete and valid bags and warns about unsafe paths and active attacks. Its status is Informational.
- [Amazon S3 object integrity](https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity.html) describes the checksum comparison before an object is stored.
- [The sha256sum manual page](https://manpages.debian.org/bookworm/coreutils/sha256sum.1.en.html), as shipped in Debian Linux, documents the command and its `--check` option.
- [Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash) in the PowerShell documentation gives SHA-256 as the default.
- [Consumer Financial Protection Bureau consent order, file 2023-CFPB-0005](https://files.consumerfinance.gov/f/documents/cfpb_aci-worldwide-corp_consent-order_2023-06.pdf), describes the test files and the reversing files at ACI Worldwide. The company agreed to the order without admitting or denying its findings.
- [CBS News, with the AFP news agency](https://www.cbsnews.com/news/santander-bank-seeks-to-recover-175-million-christmas-mistake/), and [NBC News, with CNBC](https://www.nbcnews.com/business/business-news/bank-accidentally-deposits-176-million-peoples-accounts-christmas-day-rcna10538), are news reports that support the real case.

---

[← Synchronization and reconciliation](../INT-05/README.md) · [Integrations](../../topics/INT.md) · [Long-running jobs and compensation →](../INT-07/README.md)
