# CAP-04 · Customer-hosted release bundle

[Home](../../README.md) / [Portfolio projects](../../topics/CAP.md) / Lesson 4 of 5

**120 minutes** · Project · Python 3.10+ with SQLite for the example · Builds on [ENV-06](../ENV-06/README.md), [ENV-05](../ENV-05/README.md), [SEC-07](../SEC-07/README.md)

**Goal.** Build an offline release that refuses altered files, upgrades customer data, survives a failed upgrade and exports a safe support file.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

When a customer hosts your software, you cannot log in to repair a half-finished upgrade. A **release bundle** carries the program, the data change and enough checks for someone else to install it safely or stop in time.

Think of flat-pack furniture sent to a remote cabin. The parts list lets the owner refuse an incomplete box before building anything. If a step fails, the owner should still have the old table.

A **manifest** lists each file with its **digest**, a value computed from the file's bytes. Matching digests show that the files equal the list. They say nothing about who wrote the list. A **migration** is a script that changes the shape of stored data. A **rollback** returns both the program and the data to their last working state. A **support export** is a small file the customer can read and send you when something goes wrong.

## Scenario

A regional seed bank runs your sample register on one server in a building with no outside connection. Mira manages the collection and installs updates from a disc. The register holds the weight of every seed sample. Measuring again would mean opening sealed packets.

Version 1 stores grams as text. Version 2 adds a whole number of milligrams. Version 3 has a faulty migration that you will use to test the rollback. Mira must be able to finish or return to version 2 without phoning you.

```mermaid
flowchart TD
    A[Bundle arrives] --> B{Files match manifest and form?}
    B -->|No| R[Reject and change nothing]
    B -->|Yes| C{Data at the expected version?}
    C -->|No| R
    C -->|Yes| D[Back up data and copy program]
    D --> E[Run migration and confirm it saved]
    E -->|Succeeds| F[Switch to new version]
    E -->|Fails| G[Keep failed copy and restore backup]
    G --> H[Old version still current]
```

Both checks happen before the first write. The switch comes last, so a full disk while copying the program cannot leave new data under the old program. If any step after the backup reports an error, the installer restores the data and the old version stays current.

## Worked example

1. **20 minutes. Build and verify.** Write a program file, a migration script and a manifest for each version. Put the manifest's own digest on a paper transfer form that travels separately from the disc. Change one number in the version 2 script and confirm the installer rejects the bundle before it opens the database. Then try a deleted file and an extra one.
2. **25 minutes. Install and upgrade.** SQLite keeps a spare number in each database file called `user_version`. Use it to record the data version. Version 3 needs data at 2, so a site at 1 must be stopped. Then install version 2 and check that 12.5 grams becomes 12,500 milligrams and 0.4 grams becomes 400.
3. **30 minutes. Force a failure.** The version 3 script divides every weight by 1,000 and then writes to a table that does not exist. The first statement has already been saved when the second one fails. Predict what the weights look like at that moment.
4. **15 minutes. Export support data.** Include the running version, the row count and only those settings that are on an approved list and hold the expected type. Count the rest without naming them, because a secret can also sit in a field name or inside an approved field.

At the moment of failure sample S1 holds 12 and S2 holds 0. Whole-number division threw away the remainders, so multiplying by 1,000 would give 12,000 and 0. The backup brings back 12,500 and 400, and the site still points to version 2.

Before restoring, the installer copies the damaged database to `failed.db`, which you need to find the cause.

A better script puts both statements between `BEGIN` and `COMMIT`, so that neither is saved unless both work. Keep the backup anyway. You will need it if a script succeeds and stores wrong values.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py CAP-04`.

<!-- run-example -->
```python
import json, shutil, sqlite3
from contextlib import closing, suppress
from hashlib import sha256
from pathlib import Path

SITE = Path("site")
DB, SAVED, FAILED = SITE / "register.db", SITE / "before.db", SITE / "failed.db"
CURRENT = SITE / "current.txt"
CONFIG = {"port": 8080, "db_password": "fictional-pw", "contact": "mira@seedbank.example"}
ALLOWED = {"port": int}  # settings that may leave the site, with their type

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def digests(folder):
    return {p.relative_to(folder).as_posix(): digest(p) for p in folder.rglob("*") if p.is_file()}

def build(schema, sql):
    folder = Path(f"bundle-v{schema}")
    folder.mkdir()
    (folder / "app.txt").write_text(f"sample register v{schema}")
    (folder / "migrate.sql").write_text(sql)
    manifest = {"schema": schema, "files": digests(folder)}
    (folder / "manifest.json").write_text(json.dumps(manifest))
    return folder, digest(folder / "manifest.json")

def verify(folder, form_digest):
    found = digests(folder)
    if found.pop("manifest.json", None) != form_digest:
        return None
    manifest = json.loads((folder / "manifest.json").read_text())
    return manifest["schema"] if found == manifest["files"] else None

def query(sql, path=DB):
    with closing(sqlite3.connect(path)) as db:
        return db.execute(sql).fetchall()

def install(folder, form_digest):
    schema = verify(folder, form_digest)
    if schema is None:
        return "rejected, bundle does not match the form and manifest"
    if query("PRAGMA user_version") != [(schema - 1,)]:
        return f"stopped, needs data at v{schema - 1}"
    with closing(sqlite3.connect(DB)) as live, closing(sqlite3.connect(SAVED)) as copy:
        live.backup(copy)
    program = SITE / folder.name
    try:
        shutil.copytree(folder, program)
        with closing(sqlite3.connect(DB)) as db:
            db.executescript((folder / "migrate.sql").read_text())
            db.execute(f"PRAGMA user_version = {schema}")
        if query("PRAGMA user_version") != [(schema,)]:
            raise sqlite3.Error("the script never committed its changes")
        (SITE / "next.txt").write_text(f"v{schema}")
        (SITE / "next.txt").replace(CURRENT)  # the switch is the last step
    except Exception as error:
        with suppress(OSError):  # a full disk must not block the restore
            shutil.copyfile(DB, FAILED)
        shutil.copyfile(SAVED, DB)
        shutil.rmtree(program, ignore_errors=True)
        return f"rolled back after {type(error).__name__}"
    return f"running v{schema}"

def support_export():
    shared = {k: CONFIG[k] for k, kind in ALLOWED.items() if type(CONFIG.get(k)) is kind}
    rows, = query("SELECT COUNT(*) FROM samples")[0]
    return json.dumps({"running": CURRENT.read_text(), "rows": rows, "config": shared,
                       "withheld": len(CONFIG) - len(shared)})

SITE.mkdir()
v1 = build(1, """CREATE TABLE samples(id TEXT, grams TEXT);
                 INSERT INTO samples VALUES ('S1', '12.5'), ('S2', '0.4');""")
v2 = build(2, """ALTER TABLE samples ADD COLUMN mg INTEGER;
                 UPDATE samples SET mg = ROUND(grams * 1000);""")
v3 = build(3, "UPDATE samples SET mg = mg / 1000; INSERT INTO audit_log VALUES ('done');")
print("v1", install(*v1))
script = v2[0] / "migrate.sql"
good = script.read_text()
script.write_text(good.replace("1000", "100"))
print("v2 altered", install(*v2))
print("v3 too early", install(*v3))
script.write_text(good)
print("v2", install(*v2))
print("v3", install(*v3))
print("failed copy", query("SELECT id, mg FROM samples", FAILED))
print("live data", query("SELECT id, mg FROM samples"))
assert query("SELECT * FROM samples") == [("S1", "12.5", 12500), ("S2", "0.4", 400)]
assert query("PRAGMA user_version") == [(2,)] and CURRENT.read_text() == "v2"
print(support_export())
CONFIG["port"] = "8080 fictional-pw"  # a secret in an approved field
assert "fictional-pw" not in support_export() and "mira" not in support_export()
```

```text
v1 running v1
v2 altered rejected, bundle does not match the form and manifest
v3 too early stopped, needs data at v2
v2 running v2
v3 rolled back after OperationalError
failed copy [('S1', 12), ('S2', 0)]
live data [('S1', 12500), ('S2', 400)]
{"running": "v2", "rows": 2, "config": {"port": 8080}, "withheld": 2}
```

</details>

State four limits in your write-up.

- It assumes the register is stopped during the upgrade. Entries saved after the backup would be lost in a rollback.
- It handles errors it can catch. A power cut can leave the data half changed and still marked as version 2, so running the installer again would back up damaged data over the good `before.db`. Write a marker to disk before the migration and make the next start restore first.
- It does not test whether the migrated weights make sense.
- **The manifest does not prove who made the bundle.** Anyone can build a consistent one. The paper form helps only as far as Mira trusts its route. A real release should carry a signature that she verifies with a public key obtained beforehand. That shows which key signed the bundle. It does not show that the program is harmless.

## Field case

### The backup needs more disk than the upgrade

A ferry operator hosts its crew roster on a ship-to-shore server. The database is 36 GB and the disk has 70 GB free. The release notes say version 6 needs 4 GB, so the operator approves the upgrade for a 45-minute gap between sailings.

| Item | Space needed at the same time |
| --- | --- |
| New program files | 4 GB |
| Backup of the database | 36 GB |
| Working copy while the migration rewrites its largest table | 36 GB |
| Total | 76 GB |

The migration would run out of space, 6 GB short, and waste the gap. A **preflight check** compares free space with this total before stopping the service. Measure it in a rehearsal and print it in the release notes.

**The operator offers a network drive for the backup.** It copies 60 MB each second. The migration takes 22 minutes and the final checks take 5. All of these figures are fictional. Does the plan fit the 45-minute gap?

<details>
<summary>Check space and time together</summary>

Space now works. The local disk needs 4 + 36 = 40 GB and has 70 GB.

Time does not. Copying 36,000 MB takes 600 seconds, or 10 minutes. The upgrade needs 10 + 22 + 5 = 37 minutes. If the final checks fail, restoring takes another 10, for a total of 47. That is two minutes past the sailing. Ask for a longer gap with some margin, or free well over 6 GB on the local disk and time a local backup and restore. Crew data would also leave the server, so the operator's security owner must approve the network drive.

</details>

## Practice

### 1. Check the way back

Suppose Mira has used version 2 for a week and added 60 samples. She now wants version 1 back. The file `before.db` was written just before the version 2 upgrade. What would restoring it do, and what do you offer her?

<details>
<summary>Check your answer</summary>

The restore would work and would erase the 60 samples, because the backup predates them. Ask what is wrong with version 2 and offer a fix there. If she must go back, export the 60 samples first, restore, and enter them again under her supervision.

</details>

### 2. Forge a bundle, then hand over the project

**Final 30 minutes.** Copy the example to `bundle.py` in an empty folder.

1. Act as an attacker. Find the line that prints `v3 too early`. Just before it, rewrite the version 2 manifest so that it lists the digest of the altered script. Offer the bundle with the original form digest, then predict what would happen with a new form digest.
2. Give a peer only the support export. Ask them to say which version is running and whether any secret is visible.
3. Assemble the portfolio package. Include the code, the output, a one-page install guide, the four limits and a note to Mira that says what she decides.

<details>
<summary>Check your work</summary>

Add these lines before `print("v3 too early", ...)`.

```python
listing = json.loads((v2[0] / "manifest.json").read_text())
listing["files"]["migrate.sql"] = digest(script)
(v2[0] / "manifest.json").write_text(json.dumps(listing))
print("forged", install(*v2))
```

It prints `forged rejected, bundle does not match the form and manifest`, because the manifest no longer matches the form. The program then stops with an error, because later steps expect the original manifest. If the attacker could also replace the form, `install(v2[0], digest(v2[0] / "manifest.json"))` would store 1,250 and 40 as the weights. Remove your lines afterward.

Your peer should answer “version 2, two rows, no secrets, two settings withheld”. If they can read the password, build the export from allowed settings. A list of forbidden words will miss the next secret.

</details>

## Quiz

1. A bundle's files all match its manifest, which arrived on the same disc without a signature. What has the customer established?
   - A. The files agree with the list, and the author is still unproven
   - B. The files came from the vendor, because all the digests are correct
   - C. The files are safe to run, because nothing changed after packing

2. A migration script divides all weights by 1,000, saves them and then fails on its second statement. What should the installer do?
   - A. Run the script again, because the first statement is already done
   - B. Switch to the new version, because most of the script ran
   - C. Restore the backup and keep the previous version current

3. An upgrade takes 30 minutes, including a 5-minute backup. Restoring takes 12 minutes. What is the shortest window that still allows a failure at the very end?
   - A. 30 minutes
   - B. 42 minutes
   - C. 47 minutes

<details>
<summary>Answers and explanations</summary>

1. **A** — Anyone can produce matching files and digests. Showing who made them needs a signature checked with a trusted key, or a trusted separate route for the manifest's digest.
2. **C** — The data has changed and the program has not. Restoring returns both to one version. A second run would divide the weights again.
3. **B** — The 30 minutes already include the backup. Add 12 minutes to restore after a failure at the end.

</details>

## Interview

Take five minutes to present the project to a customer's IT manager. Score two points each for rejecting a changed file before any write, explaining what the manifest cannot prove, stopping an unsupported version jump, restoring data and program together with the weights as evidence, and showing an export the customer can read before sending. Require eight points and an accurate answer on who made the bundle. Then explain how you would handle a power cut mid-migration.

## Handoff

Give Mira the bundle, the transfer form, the install guide and the last safe time to start a restore. She decides whether to install and reads every support export before it leaves the building. Your team owns the version 3 fix and asks for `failed.db` only if she approves its release, because it contains her collection data.

## Sources

- [Python sqlite3 documentation](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.backup) describes `backup` for copying a database, and says that any transaction control must be added to the script given to `executescript`.
- [SQLite pragma documentation](https://www.sqlite.org/pragma.html#pragma_user_version) says `user_version` is an integer that applications may use as they wish.
- [OCI content descriptors](https://github.com/opencontainers/image-spec/blob/main/descriptor.md#digests) explain that a digest lets you check content from an insecure source if the digest itself reached you securely.
- [Cosign verification](https://github.com/sigstore/docs/blob/main/content/en/cosign/verifying/verify.md) shows how a signed container image is checked against a public key provided by the signer.

---

[← Reliable remote-site telemetry](../CAP-03/README.md) · [Portfolio projects](../../topics/CAP.md) · [Approval-gated exceptions agent →](../CAP-05/README.md)
