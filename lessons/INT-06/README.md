# INT-06 · Legacy connectors and offline transfer

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 6 of 7

**30 minutes** · Intermediate · Builds on [DAT-06](../DAT-06/README.md), [INT-03](../INT-03/README.md)

**Goal.** Validate an offline file before accepting it, recognize a repeated delivery and flag a changed batch for investigation.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+, local files and SQLite. All files live in a temporary directory. No transfer service or customer data is needed.

## Key idea

A bookshop expects two invoices totaling 800 cents. A replacement file also contains two invoices but changes one line by 100 cents. A row count alone cannot tell whether the agreed file arrived.

A **digest** is a value computed from the file’s bytes. Comparing it with a trusted expected value helps detect a changed or truncated file. A receipt records which version the importer already processed, so it can distinguish a repeat from a replacement.

## Scenario

A branch office sends a nightly CSV by removable drive. Yesterday the connection failed halfway through copying. Today someone submitted the same export twice. The billing clerk needs a trustworthy receipt for each batch.

### How it works

```mermaid
flowchart LR
    File --> Verify[Compare with trusted manifest]
    Verify -->|Mismatch| Hold
    Verify -->|Match| Validate[Check rows]
    Validate --> Ledger[Commit rows and receipt]
```

A **manifest** is a separate record listing the expected batch ID, digest and row count. Get it through a separately trusted channel. A checksum detects changed bytes. Someone who can replace both the file and its manifest could make them agree. Keep the last accepted digest per batch to distinguish repeats from conflicting replacements.

## Worked example

Batch `night-7` contains invoice A for 300 cents and B for 500 cents. The sender records the expected digest and a count of two before transfer.

1. Copy all but the final three bytes. The digest fails verification, so the importer returns `incomplete` and stores no rows.
2. Copy the whole file. The digest and count match. The importer saves the two invoices and their receipt together.
3. Submit the file again. The receipt matches both the batch ID and digest, so the importer returns `repeat`.

The invoice total stays at 800 cents. Here `incomplete` signals any digest mismatch. Truncation is only one possible cause.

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

## Practice

### 1. Quick check

Why does the first load need to leave both tables empty? What would happen if the program recorded success after receiving only the first invoice?

<details>
<summary>Check your answer</summary>

A partial load cannot justify a receipt for the whole batch. If accepted prematurely, the receipt might cause the complete file to be skipped on replay, leaving a missing invoice.

</details>

### 2. Challenge a conflicting replacement · 7 minutes

1. In the scratch script, after `print(outcomes)` but still inside the temporary-directory block, create `changed = payload.replace(b"500", b"600")` and call `path.write_bytes(changed)`.
2. Construct a replacement manifest with the original batch ID, `sha256(changed).hexdigest()` and a count of two. Predict how `load` handles the changed file with each manifest.
3. Print both results. Repeat the assertion on total invoice cents. Explain why correcting an accepted batch needs an explicit process.

<details>
<summary>Check your work</summary>

Expect `conflict` with the new digest, `incomplete` with the old digest and 800 cents retained. Obtain an approved correction batch before adjusting billing. The digest comparison runs first. With the replacement manifest the file passes that check, then conflicts with the existing receipt. With the original manifest the changed bytes fail verification immediately.

</details>

## Quiz

1. What distinguishes a harmless repeat in this example?
   - A. A verified file matching the existing batch ID and digest
   - B. The same filename and directory
   - C. The same row count and date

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

1. **A** — Two different exports can have the same filename and number of rows.
2. **A** — The transaction groups the ledger entries and their completion record into a single commit.
3. **C** — A comparison is useful only if the expected value itself is trustworthy.

</details>

## Interview

Take three minutes. Score one each for verifying before parsing, distinguishing repeat from replacement and explaining why the in-memory ledger must become persistent.

## Handoff

“Two invoices passed locally. Billing should archive the approved manifest and hold mismatches for branch review.”

## Sources

- [Python hashlib](https://github.com/python/cpython/blob/3.12/Doc/library/hashlib.rst) shows how to compute a digest over bytes.
- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) documents transactional writes on one connection.

---

[← Synchronization and reconciliation](../INT-05/README.md) · [Integrations](../../topics/INT.md) · [Long-running jobs and compensation →](../INT-07/README.md)
