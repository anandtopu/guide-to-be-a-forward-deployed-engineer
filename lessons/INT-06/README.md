# INT-06 · Legacy connectors and offline transfer

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Prerequisites DAT-06, INT-03**. Use Python 3.10+, local files and SQLite. All files live in a temporary directory. No transfer service or customer data is needed.

## Scenario

A branch office sends a nightly CSV by removable drive. Yesterday the connection failed halfway through copying. Today someone submitted the same export twice. The billing clerk needs a trustworthy receipt for each batch.

## How it works

```mermaid
flowchart LR
    File --> Verify[Compare with trusted manifest]
    Verify -->|Mismatch| Hold
    Verify -->|Match| Validate[Check rows]
    Validate --> Ledger[Commit rows and receipt]
```

A **manifest** lists the expected batch ID, byte digest and row count. Get it through a separately trusted channel. A checksum detects changed bytes. Someone who can replace both the file and its manifest could make them agree. Keep the last accepted digest per batch to distinguish repeats from conflicting replacements.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Predict which attempt can write invoice rows. A fictional sender generates the manifest once before transfer.

Run the example from the guide root with `python3 tools/example.py INT-06`.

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

## Practice

In seven minutes change B to 600 cents and simulate a replacement manifest under the same batch ID.

<details>
<summary>Check your work</summary>

Expect `conflict` with the new digest, `incomplete` with the old digest and 800 cents retained. Obtain an approved correction batch before adjusting billing.

</details>

## Interview

Take three minutes. Score one each for verifying before parsing, distinguishing repeat from replacement and explaining why the in-memory ledger must become persistent.

## Handoff

“Two invoices passed locally. Billing should archive the approved manifest and hold mismatches for branch review.”

## Sources

- [Python hashlib](https://github.com/python/cpython/blob/3.12/Doc/library/hashlib.rst) shows how to compute a digest over bytes.
- [Python SQLite guide](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) documents transactional writes on one connection.
