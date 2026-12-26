# CAP-04 · Customer-hosted release bundle

[Home](../../README.md) / [Portfolio projects](../../topics/CAP.md) / Lesson 4 of 5

**285 minutes** · Advanced · Project · Python 3.10+ with SQLite for the example · Builds on [ENV-06](../ENV-06/README.md), [ENV-05](../ENV-05/README.md), [SEC-07](../SEC-07/README.md)

**Goal.** Build an offline release that refuses altered files, upgrades customer data, survives a failed upgrade and exports a safe support file.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a project in three milestones. Plan it over three or four sittings. You need Python 3.10 or later, which includes SQLite, and nothing else. All companies, people, weights and settings here are fictional, apart from the public case and the links under [Go deeper](#go-deeper). The password in the examples is a made-up word. Never put a real one in a practice project.

**You should be able to**

- Check files that arrive on a disc against a number that came another way. [ENV-06](../ENV-06/README.md#worked-example) teaches this.
- Decide whether a site may upgrade, and plan the way back. [ENV-05](../ENV-05/README.md#worked-example) teaches this.
- Say what a signature proves and what it leaves open. [SEC-07](../SEC-07/README.md#key-idea) teaches this.

**What you need first**

| Milestone | Skill it uses | Lesson that teaches it |
| --- | --- | --- |
| 1. Small working version | Digest, manifest, separate route | [ENV-06](../ENV-06/README.md) |
| 2. Full brief | Preflight check, backup, restore | [ENV-05](../ENV-05/README.md), [OPS-07](../OPS-07/README.md) |
| | Support file built from an allowlist | [ENV-04](../ENV-04/README.md) |
| 3. Hardened and defended | Commit and transaction | [DAT-03](../DAT-03/README.md) |
| | Tests with `unittest` | [ENG-05](../ENG-05/README.md) |

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Migration.** A script that changes the shape of stored data. New in this lesson.
- **Upgrade marker.** A small file that exists only while an upgrade is under way, so that the next start knows the work was cut off. New in this lesson.
- **Release bundle.** The full set of files a site needs to install one release. Taught in [ENV-06](../ENV-06/README.md).
- **Digest.** A short fingerprint computed from every byte of a file. Taught in [OPS-02](../OPS-02/README.md).
- **Manifest.** A separate record of what a delivery should contain. Taught in [INT-06](../INT-06/README.md).
- **Rollback (release).** Returning a service to a behavior that is known to work. Taught in [OPS-04](../OPS-04/README.md).
- **Preflight check.** A test that runs before a change and stops it if something is missing. Taught in [ENV-05](../ENV-05/README.md).
- **Allowlist.** A list of what is permitted. Anything else is left out. Taught in [SEC-05](../SEC-05/README.md).

**Ready check**

<details>
<summary>1. A disc holds a program and a manifest. Every digest matches. Who made the disc?</summary>

You cannot tell. Anyone can make files and a matching list. You learn more if the manifest’s own digest reached you by another route that you trust. If that surprised you, reread the [key idea in ENV-06](../ENV-06/README.md#key-idea).

</details>

<details>
<summary>2. An upgrade fails after changing half the data. You put the old program back. Is the site well again?</summary>

No. The old program now meets data it does not understand. Program and data must go back together. If that was new, reread the [worked example in ENV-05](../ENV-05/README.md#worked-example).

</details>

**Pick your path.** New to projects: read in order. Comfortable with digests and backups: skim to the [worked example](#worked-example), then build. Experienced: read the brief under Scenario and go straight to the milestones in [Practice](#practice).

## Key idea

When a customer hosts your software, you cannot log in to repair a half-finished upgrade. A **release bundle** carries the program, the data change and enough checks for someone else to install it safely or stop in time.

Think of flat-pack furniture sent to a remote cabin. The parts list lets the owner refuse an incomplete box before building anything. If a step fails, the owner should still have the old table.

Matching digests show that the files equal the manifest. They say nothing about who wrote it. A **migration** is the riskiest file in the box, because it touches the one thing you cannot send again: the customer’s data. So the installer answers four questions, in this order.

| Question | If the answer is no |
| --- | --- |
| Are these the files the vendor listed? | Refuse. The site has not changed |
| Can this site take this upgrade now? | Refuse. The site has not changed |
| Did the new data come out right? | Restore data and program together |
| If the power failed here, would the next start know what to do? | Do not ship this installer yet |

A **support export** is a small file the customer can read and send you when something goes wrong. It is often the only view you get.

A customer cares because their afternoon and their data are at stake. An upgrade that refuses in ten seconds is a small nuisance. One that stops halfway, on a site you cannot reach, is a day without the system.

## Scenario

A regional seed bank runs your sample register on one server in a building with no outside connection. Mira manages the collection and installs updates from a disc. The register holds the weight of every seed sample. Measuring again would mean opening sealed packets.

Version 1 stores grams as text. Version 2 adds a whole number of milligrams. Version 3 has a faulty migration that you will use to test the rollback. Mira must be able to finish or return to version 2 without phoning you.

Fernhythe Seed Bank sits an hour from the nearest town. Mira Solheim says: "Your colleague’s last update stopped with a page of red text. I had three people waiting to weigh barley and no idea whether our numbers were still good. Tell me yes or no. If it is no, leave me what I had this morning."

| Part of the brief | What it means for you |
| --- | --- |
| Site | One server, no network. A disc arrives by post. A paper form arrives separately |
| Success | Mira finishes the upgrade or is back on the old version, with every weight intact, without a call |
| Must never happen | Weights changed and nobody told. Collection data or a password leaving the building |
| Deliverables | A bundle builder, an installer, a transfer form, a one-page install guide, a support export |
| Out of scope | A real register program. `app.txt` stands in for it |
| Who decides | Mira decides when to install, and reads every export before it leaves |

### How it works

#### One upgrade, from the envelope to the switch

```mermaid
flowchart TD
    A[Bundle arrives] --> B{Files match manifest and form?}
    B -->|No| R[Reject and change nothing]
    B -->|Yes| C{Data at the expected version?}
    C -->|No| R
    C -->|Yes| D[Back up data and copy program]
    D --> E[Run migration and check the result]
    E -->|Right| F[Switch to new version]
    E -->|Fails or wrong| G[Keep failed copy and restore backup]
    G --> H[Old version still current]
```

Both checks happen before the first write. The switch comes last, so a full disk while copying the program cannot leave new data under the old program. If any step after the backup reports an error, or the new weights are wrong, the installer restores the data and the old version stays current.

#### What the next start does after a power cut

```mermaid
stateDiagram-v2
    [*] --> Resting
    Resting --> Saved: backup complete
    Saved --> Marked: marker written
    Marked --> Switched: data checked and version switched
    Switched --> Resting: marker removed
    Marked --> Resting: next start restores the backup
```

The site rests between upgrades. First the backup is completed, then the marker is written, and only then does the data change. After the data is checked and the version is switched, the marker goes away. If the power fails while the site is Marked, the next start finds the marker and restores the backup. If it fails before that, the data was never touched. If it fails after the switch, only the marker is left to remove.

#### Three milestones, one folder

| Milestone | You can show | Time |
| --- | --- | --- |
| 1. Basic | A bundle that is accepted whole and refused if anything was changed, removed or added | 60 minutes |
| 2. Intermediate | The full brief: an upgrade that finishes or goes back, catches wrong weights, and an export Mira can read | 150 minutes |
| 3. Advanced | It survives a stop at any step, and you can defend it | 3 to 4 hours |

Stop after any milestone and you still have something that runs. Work in your own folder outside this repository.

```text
seed-release/
  pack.py          your side: builds the bundles and the form
  check.py         compares a bundle with its manifest and the form
  install.py       Mira's side: preflight, upgrade, way back, export
  rehearse.py      plays every case in order
  test_project.py  milestone 3
  README.md  INSTALL.md  MEMO.md  TEST-REPORT.md  DEMO.md
```

## Worked example

This small version makes the whole journey inside one folder. Follow it once before you build your own.

**1. Build and verify.** Each version gets a program file, a migration script and a manifest. The manifest’s own digest goes on a paper transfer form that travels separately from the disc. Change one number in the version 2 script and the installer rejects the bundle before it opens the database.

The installer reads each file once, checks those bytes and then installs those same bytes. It never goes back to the disc, so nothing can change between the check and the use. A bundle holds plain files only. A folder or a link to another place is refused. The manifest names the program’s folder on the server, because anyone can rename a folder on a disc.

**2. Install and upgrade.** SQLite keeps a spare number in each database file called `user_version`. The installer uses it to record the data version. Version 3 needs data at 2, so a site at 1 is stopped. Version 2 then turns 12.5 grams into 12,500 milligrams and 0.4 grams into 400.

**3. Force a failure.** The version 3 script divides every weight by 1,000 and then writes to a table that does not exist. The first statement has already been saved when the second one fails. Predict what the weights look like at that moment.

At the moment of failure sample S1 holds 12 and S2 holds 0. Whole-number division threw away the remainders, so multiplying by 1,000 would give 12,000 and 0. The backup brings back 12,500 and 400, and the site still points to version 2.

Before restoring, the installer copies the damaged database to `failed.db`, which you need to find the cause. If that copy fails, perhaps because the disk is full, it deletes the part it wrote. The restore needs that space more.

A better script puts both statements between `BEGIN` and `COMMIT`, so that neither is saved unless both work. Keep the backup anyway. You will need it if a script succeeds and stores wrong values.

**4. Export support data.** The file holds the running version, the row count and only those settings that are on an approved list and pass a test of their value. A port must be a whole number from 1 to 65535. It counts the rest without naming them, because a secret can also sit in a field name or inside an approved field. The version is tested in the same way before it is copied.

The scripts are written in SQL. [DAT-01](../DAT-01/README.md) teaches tables and queries.

| SQL in the scripts | What it does |
| --- | --- |
| `CREATE TABLE samples(id TEXT, grams TEXT)` | Makes a table with two columns of text |
| `INSERT INTO samples VALUES (...)` | Adds rows |
| `ALTER TABLE samples ADD COLUMN mg INTEGER` | Adds an empty column to a table that already holds data |
| `UPDATE samples SET mg = ROUND(grams * 1000)` | Fills that column in every row. SQLite turns the text `12.5` into a number first |
| `PRAGMA user_version = 2` | Sets the spare number to 2. Without `= 2` it reads the number |

| New Python | What it means |
| --- | --- |
| `sha256(data).hexdigest()` | The digest of some bytes, as 64 letters and digits |
| `folder.iterdir()` | Everything directly inside a folder |
| `path.is_symlink()` | True for a link, which only points to a file or folder somewhere else |
| `text.encode()`, `data.decode()` | Turns text into bytes, and bytes into text |
| `lambda value: ...` | A small function without a name. Here it tests one setting |
| `with closing(connect(path)) as db:` | Closes the file when the block ends |
| `live.backup(copy)` | Copies a whole SQLite database into another one |
| `db.executescript(text)` | Runs several SQL statements in a row |
| `re.fullmatch("v[0-9]+", text)` | Matches only if the whole text is a `v` and digits |
| `a.replace(b)` on a `Path` | Renames file `a` to `b`, taking the place of any old `b` |

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py CAP-04`.

<!-- run-example -->
```python
import json, re, shutil, sqlite3
from contextlib import closing
from hashlib import sha256
from pathlib import Path

SITE = Path("site")
DB, SAVED, FAILED = SITE / "register.db", SITE / "before.db", SITE / "failed.db"
CURRENT = SITE / "current.txt"
CONFIG = {"port": 8080, "db_password": "fictional-pw", "contact": "mira@seedbank.example"}
# Settings that may leave the site, each with a test that its value must pass.
ALLOWED = {"port": lambda value: type(value) is int and 0 < value < 65536}

def digest(data):
    return sha256(data).hexdigest()

def contents(folder):
    """Read everything once. A folder or a link gets None instead of bytes."""
    found = {}
    for path in folder.iterdir():
        plain = path.is_file() and not path.is_symlink()
        found[path.name] = path.read_bytes() if plain else None
    return found

def build(schema, sql):
    files = {"app.txt": f"sample register v{schema}".encode(), "migrate.sql": sql.encode()}
    listed = {name: digest(data) for name, data in files.items()}
    files["manifest.json"] = json.dumps({"schema": schema, "files": listed}).encode()
    folder = Path(f"bundle-v{schema}")
    folder.mkdir()
    for name, data in files.items():
        (folder / name).write_bytes(data)
    return folder, digest(files["manifest.json"])

def verify(folder, form_digest):
    """Return the version and the files that were checked, or None."""
    files = contents(folder)
    manifest = files.pop("manifest.json", None)
    if manifest is None or None in files.values() or digest(manifest) != form_digest:
        return None
    listing = json.loads(manifest)
    if {name: digest(data) for name, data in files.items()} != listing["files"]:
        return None
    return listing["schema"], files

def query(sql, path=DB):
    with closing(sqlite3.connect(path)) as db:
        return db.execute(sql).fetchall()

def copy_database(source, target):
    with closing(sqlite3.connect(source)) as old, closing(sqlite3.connect(target)) as new:
        old.backup(new)

def install(folder, form_digest):
    checked = verify(folder, form_digest)
    if checked is None:
        return "rejected, bundle does not match the form and manifest"
    schema, files = checked  # from here on, use these bytes and leave the disc alone
    if query("PRAGMA user_version") != [(schema - 1,)]:
        return f"stopped, needs data at v{schema - 1}"
    copy_database(DB, SAVED)
    program = SITE / f"bundle-v{schema}"  # named by the manifest, not by the disc
    try:
        program.mkdir()
        for name, data in files.items():
            (program / name).write_bytes(data)
        with closing(sqlite3.connect(DB)) as db:
            db.executescript(files["migrate.sql"].decode())
            db.execute(f"PRAGMA user_version = {schema}")
        if query("PRAGMA user_version") != [(schema,)]:
            raise sqlite3.Error("the script never committed its changes")
        (SITE / "next.txt").write_text(f"v{schema}")
        (SITE / "next.txt").replace(CURRENT)  # the switch is the last step
    except Exception as error:
        shutil.rmtree(program, ignore_errors=True)
        try:
            copy_database(DB, FAILED)
        except sqlite3.Error:  # perhaps the disk is full, so give the space back
            FAILED.unlink(missing_ok=True)
        copy_database(SAVED, DB)
        return f"rolled back after {type(error).__name__}"
    return f"running v{schema}"

def support_export():
    running = CURRENT.read_text()
    shared = {k: CONFIG[k] for k, passes in ALLOWED.items() if k in CONFIG and passes(CONFIG[k])}
    rows, = query("SELECT COUNT(*) FROM samples")[0]
    return json.dumps({"running": running if re.fullmatch("v[0-9]+", running) else "withheld",
                       "rows": rows, "config": shared, "withheld": len(CONFIG) - len(shared)})

SITE.mkdir()
v1 = build(1, """CREATE TABLE samples(id TEXT, grams TEXT);
                 INSERT INTO samples VALUES ('S1', '12.5'), ('S2', '0.4');""")
v2 = build(2, """ALTER TABLE samples ADD COLUMN mg INTEGER;
                 UPDATE samples SET mg = ROUND(grams * 1000);""")
v3 = build(3, "UPDATE samples SET mg = mg / 1000; INSERT INTO audit_log VALUES ('done');")
print("v1", install(*v1))
script = v2[0] / "migrate.sql"
good = script.read_bytes()
script.write_bytes(good.replace(b"1000", b"100"))
print("v2 altered", install(*v2))
print("v3 too early", install(*v3))
script.write_bytes(good)
print("v2", install(*v2))
print("v3", install(*v3))
print("failed copy", query("SELECT id, mg FROM samples", FAILED))
print("live data", query("SELECT id, mg FROM samples"))
assert query("SELECT * FROM samples") == [("S1", "12.5", 12500), ("S2", "0.4", 400)]
assert query("PRAGMA user_version") == [(2,)] and CURRENT.read_text() == "v2"
print(support_export())
CONFIG["port"] = "8080 fictional-pw"  # a secret in an approved field
CURRENT.write_text("v2 fictional-pw")  # and one in the version file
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
- It handles errors it can catch. A power cut, or Ctrl+C at the wrong moment, can leave the data half changed and still marked as version 2, so running the installer again would back up damaged data over the good `before.db`. Write a marker to disk before the migration and make the next start restore first. Milestone 3 does this.
- It does not test whether the migrated weights make sense. Milestone 2 does. A manifest that is not JSON still ends in red text, before any change. Milestone 1 fixes that.
- **The manifest does not prove who made the bundle.** Anyone can build a consistent one. The paper form helps only as far as Mira trusts its route. A real release should carry a signature that she verifies with a public key obtained beforehand. That shows which key signed the bundle. It does not show that the program is harmless.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Checking only the files that are listed | An extra file, folder or link rides along unseen | Compare both lists in full, and allow only plain files |
| Naming the program’s folder after the folder on the disc | A renamed bundle collides with the program that is running | Take the name from the checked manifest |
| Sending the form number on the same disc | Whoever changes the disc also changes the number | Send it by another route |
| Restoring data and forgetting the program | Old data meets a new program | Move both, and switch last |
| Treating "no error" as success | A script can finish and store wrong weights | Compare the result with the customer’s own values |
| Hiding known secrets from the export | The next secret has a name you did not list | List what may leave |

## Field case

### The backup needs more disk than the upgrade

A ferry operator hosts its crew roster on a ship-to-shore server. The database is 36 GB and the disk has 70 GB free. The release notes say version 6 needs 4 GB, so the operator approves the upgrade for a 45-minute gap between sailings.

| Item | Space needed at the same time |
| --- | --- |
| New program files | 4 GB |
| Backup of the database | 36 GB |
| Working copy while the migration rewrites its largest table | 36 GB |
| Total | 76 GB |

The migration would run out of space, 6 GB short, and waste the gap. A preflight check compares free space with this total before stopping the service. Measure it in a rehearsal and print it in the release notes.

**The operator offers a network drive for the backup.** It copies 60 MB each second. The migration takes 22 minutes and the final checks take 5. All of these figures are fictional. Does the plan fit the 45-minute gap?

<details>
<summary>Check space and time together</summary>

Space now works. The local disk needs 4 + 36 = 40 GB and has 70 GB.

Time does not. Copying 36,000 MB takes 600 seconds, or 10 minutes. The upgrade needs 10 + 22 + 5 = 37 minutes. If the final checks fail, restoring takes another 10, for a total of 47. That is two minutes past the sailing. Ask for a longer gap with some margin, or free well over 6 GB on the local disk and time a local backup and restore. Crew data would also leave the server, so the operator’s security owner must approve the network drive.

</details>

## Practice

These three exercises are the project. Each milestone says what to build, how long it takes and how to check it. Try each one before you open its worked excerpt.

### 1. Basic · Milestone 1, a bundle that can be refused

**Allow** 60 minutes.

**Think about the way back first.** Suppose Mira has used version 2 for a week and added 60 samples. She now wants version 1 back. The file `before.db` was written just before the version 2 upgrade. What would restoring it do, and what do you offer her?

**Build**

1. Write `pack.py` with the version 1 and version 2 scripts from the worked example. It writes each bundle into a folder named `out` and prints the form: the bundle’s name and the manifest’s digest in eight groups of eight characters.
2. Write `check.py`. Copy `digest` and `contents` from the worked example. Add `problems(files, form_number)`, where `files` is the dictionary that `contents` returns. It returns a list of every reason to refuse. An empty list means the bundle matches. Accept the form number with or without its spaces.
3. A manifest that is not JSON, or lacks a whole-number version or its list of files, also gets a reason. So does a bundle without `app.txt` or `migrate.sql`, and a folder that cannot be read. None of them may stop the program with an error.
4. Make `python3 check.py <folder> "<number>"` print the reasons. `sys.argv` holds the words typed after the program’s name. End with `sys.exit(0)` for a match and `sys.exit(1)` for a refusal. That number is the [exit code](../OPS-01/README.md). Print it with `echo $?` in a Unix shell or `echo $LASTEXITCODE` in PowerShell.
5. Damage a copy of bundle 2 in three ways at once: change 1000 to 100 in the script, delete `app.txt` and add a file.
6. Make three more copies. Put an empty folder in one, rename `app.txt` in the next, and write `not JSON` into the third one’s manifest. Give the third its own correct form number.

**Check.** The untouched bundle passes. The damaged one gives three separate reasons and exit code 1. Rewrite the manifest to fit the damaged files, keep the original form number, and it is still refused. The three copies from step 6 are refused too, each with a sentence and no red text.

<details>
<summary>Compare with a worked excerpt</summary>

The restore would work and would erase the 60 samples, because the backup predates them. Ask what is wrong with version 2 and offer a fix there. If she must go back, export the 60 samples first, restore, and enter them again under her supervision.

`digest` and `contents` are the two functions from the worked example. `needed - found` gives the names that are only on the left, `|` joins two sets of names, and `&` gives those on both sides.

```python
def problems(files, form_number):
    """Return every reason to refuse these files. An empty list means they match."""
    manifest = files.get("manifest.json")
    if manifest is None:
        return ["no manifest"]
    if digest(manifest) != "".join(form_number.split()).lower():
        return ["manifest does not match the form"]
    try:
        listing = json.loads(manifest)
        schema, listed = listing["schema"], listing["files"]
    except (ValueError, KeyError, TypeError, RecursionError):
        return ["the manifest cannot be read"]
    if type(schema) is not int or not isinstance(listed, dict):
        return ["the manifest cannot be read"]
    found = files.keys() - {"manifest.json"}
    needed = listed.keys() | {"app.txt", "migrate.sql"}
    return ([f"missing {name}" for name in sorted(needed - found)]
            + [f"not on the list: {name}" for name in sorted(found - listed.keys())]
            + [f"changed {name}" for name in sorted(found & listed.keys())
               if files[name] is None or digest(files[name]) != listed[name]])
```

The untouched bundle, the damaged one and the one with a rewritten manifest print this.

```text
matches the form and the manifest
exit 0
missing app.txt
not on the list: readme-first.txt
changed migrate.sql
exit 1
manifest does not match the form
exit 1
```

Your form numbers match a classmate’s only if every byte does. On Windows, `write_text` can change line endings. `write_bytes` never does.

A renamed file gives two reasons, one missing and one not on the list. The empty folder is "not on the list", because `contents` reports it with no bytes. Path tricks in a manifest gain nothing. A listed name such as `../notes.txt` is only compared with the names found in the bundle, so it is "missing". The program never opens a path that a manifest gave it.

**Common mistakes**

- **Stopping at the first problem.** Mira can only tell you what she sees. Three reasons on one screen save two phone calls.
- **Reading the manifest before checking its digest.** Until the number matches, the file is only a stranger’s claim.

</details>

### 2. Intermediate · Milestone 2, the full brief

**Allow** 150 minutes, including 15 with a peer. If nobody is free, do the rest and list the peer check as not tested.

**Build**

1. **Preflight.** Before any change, `install.py` refuses a bundle that fails milestone 1, a program or data at the wrong version, a register that SQLite cannot read or calls damaged, and a disk with too little room. `PRAGMA integrity_check` answers `ok` for a sound register. Require free space for three times the register plus the bundle: a backup, a damaged copy and a working copy. Let a test pass in its own free space. Return the version and the checked files, and use only those from here on.
2. **Upgrade with a way back**, as in the worked example. Restore by copying `before.db` into the register with SQLite’s backup call. If the backup itself cannot be made, refuse. If the restore fails, keep every file and end in 3.
3. **Check the weights** for every version from 2 on. Version 1 creates the table, so it has nothing to compare. Compare the register with `before.db`. No sample may be lost, added or have its grams changed. Each milligram value must be within half a milligram of the grams times 1,000. Do this sum in Python with `Decimal`, which keeps decimal fractions exact, so that it does not repeat the script’s own method.
4. **Say yes or no.** Exit code 0 means installed, 1 refused with the register unchanged, 2 rolled back, 3 stop and phone us. Print one plain sentence with it.
5. **Support export.** Include the version, the data version, the row count, the last five log codes and approved settings. Use these settings: `port` 8080, `db_password` "fictional-pw" and `contact` "mira@seedbank.example". Only `port` is approved, and only as a whole number from 1 to 65535. Write fixed codes to the log, such as `INSTALLED v2`. Test every line and the version before you copy them. The export must also work on a broken site.
6. **`rehearse.py`.** Play these in order: install 1, try 3 too early, try 2 with 20,000 bytes free, try a faulty 2 that uses `ROUND(grams) * 1000`, install 2, then try 3.
7. **Forge and hand over.** Act as an attacker. Change 1000 to 100 in the version 2 script and rewrite the manifest to match. Offer it with the original form number, then with a new one. Give a peer only the support export. Ask which version is running and whether any secret is visible.

**Check.** The six steps end in 0, 1, 1, 2, 0 and 2. A register filled with junk ends in 1, with one sentence and its bytes unchanged. Renaming the folder of a good bundle changes nothing about the result. After the faulty version 2, the register is at version 1 with its two original rows. After version 3, S1 still holds 12,500 and S2 holds 400. The forged bundle fails on the form number. With a new number it gets past the form, and the weight check rolls it back.

<details>
<summary>Compare with a worked excerpt</summary>

`shutil.disk_usage(folder).free` is the free space in bytes. `raise Refused(...)` stops with an error type of our own, made with `class Refused(Exception):` and a one-line note. The address ending in `?mode=rw` opens a database and refuses to create one that is missing. `contents` and `problems` come from `check.py`. `with suppress(OSError):` ignores that kind of error inside its block.

```python
def current():
    return CURRENT.read_text() if CURRENT.exists() else "v0"

def existing(path):
    """Open a database, and refuse to create one that is missing."""
    return closing(sqlite3.connect(f"{path.resolve().as_uri()}?mode=rw", uri=True))

def data_version(path=DB):
    with existing(path) as db:
        return db.execute("PRAGMA user_version").fetchone()[0]

def preflight(folder, form_number, free=None):
    """Return the version and the checked files, or raise Refused."""
    try:
        files = contents(folder)
    except OSError:
        raise Refused("the bundle cannot be read")
    reasons = problems(files, form_number)
    if reasons:
        raise Refused("; ".join(reasons))
    schema = json.loads(files["manifest.json"])["schema"]
    size = 0
    try:
        found = data_version() if DB.exists() else 0
        if (current(), found) != (f"v{schema - 1}", schema - 1):
            raise Refused(f"needs program and data at v{schema - 1}, "
                          f"found program {current()} and data v{found}")
        if DB.exists():
            size = DB.stat().st_size
            with existing(DB) as db:
                if db.execute("PRAGMA integrity_check").fetchone() != ("ok",):
                    raise Refused("the register is already damaged")
    except sqlite3.Error:
        raise Refused("the register cannot be read")
    need = 3 * size + sum(len(data) for data in files.values())
    free = shutil.disk_usage(SITE).free if free is None else free
    if free < need:
        raise Refused(f"needs {need} bytes free, found {free}")
    return schema, files
```

The check on the result takes a different route from the script that produced it.

```python
def wrong_weights():
    """Compare the new register with the backup, and each weight with the customer's own grams."""
    with existing(SAVED) as db:
        before = db.execute("SELECT id, grams FROM samples ORDER BY rowid").fetchall()
    with existing(DB) as db:
        after = db.execute("SELECT id, grams, mg FROM samples ORDER BY rowid").fetchall()
    if [row[:2] for row in after] != before:
        return ["samples lost, added or altered"]
    wrong = []
    for sample, grams, mg in after:
        try:
            good = abs(Decimal(grams) * 1000 - mg) <= Decimal("0.5")
        except (InvalidOperation, TypeError):
            good = False
        if not good:
            wrong.append(sample)
    return wrong
```

The way back is one function. It is safe to run twice. `install` deletes an older `failed.db` once the new backup is complete, so ask for that file before the next attempt.

```python
def undo(target):
    """Put program and data back together. It is safe to run again after another cut."""
    if f"v{data_version(SAVED) + 1}" != target:
        raise sqlite3.Error("before.db is not the backup for this upgrade")
    shutil.rmtree(SITE / f"bundle-{target}", ignore_errors=True)
    if not FAILED.exists():
        draft = FAILED.with_suffix(".new")
        try:
            copy_database(DB, draft)
            draft.replace(FAILED)
        except (sqlite3.Error, OSError):
            draft.unlink(missing_ok=True)       # give the room back to the restore
    copy_database(SAVED, DB)
```

In `install`, everything after the backup sits inside `try`.

```python
    except Exception as error:
        try:
            undo(f"v{schema}")
        except (sqlite3.Error, OSError) as second:
            log("STOPPED")
            return 3, f"stop and phone us, keep every file: {second}"
        log(f"ROLLED_BACK {current()}")
        return 2, f"rolled back to {current()}: {error}"
```

The export tests everything it copies. A part it cannot read stays "unreadable".

```python
VERSION = r"v[0-9]{1,3}"
CODE = rf"(INSTALLED|REFUSED|ROLLED_BACK|RECOVERED|STOPPED)( {VERSION})?"

def only(pattern, text):
    return text if re.fullmatch(pattern, text) else "withheld"

def support_export():
    """Text that Mira can read and send. It must also work on a broken site."""
    report = {"running": "unreadable", "data": "unreadable", "rows": "unreadable", "log": []}
    with suppress(OSError, ValueError):
        report["running"] = only(VERSION, current())
    with suppress(sqlite3.Error):
        report["data"] = data_version()
        with existing(DB) as db:
            report["rows"] = db.execute("SELECT COUNT(*) FROM samples").fetchone()[0]
    with suppress(OSError):
        lines = LOG.read_text(errors="replace").splitlines()[-5:]
        report["log"] = [only(CODE, line) for line in lines]
    report["config"] = {k: CONFIG[k] for k, good in ALLOWED.items() if k in CONFIG and good(CONFIG[k])}
    report["withheld"] = len(CONFIG) - len(report["config"])
    return json.dumps(report)
```

`rehearse.py` prints this.

```text
v1         0 running v1
v3 early   1 refused, register unchanged: needs program and data at v2, found program v1 and data v1
small disk 1 refused, register unchanged: needs 24877 bytes free, found 20000
v2 rounded 2 rolled back to v1: wrong weights for S1, S2 [('S1', '12.5'), ('S2', '0.4')]
v2         0 running v2 [('S1', '12.5', 12500), ('S2', '0.4', 400)]
v3         2 rolled back to v2: no such table: audit_log [('S1', '12.5', 12500), ('S2', '0.4', 400)]
```

Your byte count may differ by a little.

- **The faulty version 2 finished without any error.** It rounded 12.5 to 13 and 0.4 to 0 before multiplying. The worked example would have installed it.
- **Add a sample with grams `3,2`** and install the good version 2. SQLite reads the text up to the comma and stores 3,000. A check made with SQL would do the same and agree. `Decimal` refuses the comma, so S3 is reported and the site goes back. Look for such values in a rehearsal on a copy, before the day.
- **Your peer** has enough in the export to answer "version 2, two rows, no secrets, two settings withheld". This guide’s own test run had no second person, so treat that as what the file allows, and write down what your peer really said. If they can read the password, build the export from allowed settings. A list of forbidden words will miss the next secret.
- **The forged bundle with a new number** would store 1,250 and 40. The weight check stops it. An attacker who changes `app.txt` instead would meet no such check, so the form’s route still matters.

**Common mistakes**

- **Copying the log into the export.** An error message can contain a value from the data. Write fixed codes, and let out only lines that match one from start to end.
- **An export that needs a healthy database.** You need it most when the database is broken. Report "unreadable" and go on.
- **`isinstance(value, int)` for the port.** `True` passes it. Compare `type(value)` with `int`, and test the range too. A phone number is also a whole number.
- **Leaving a half-written `failed.db` on a full disk.** It takes the space that the restore needs.

</details>

### 3. Advanced · Milestone 3, hardened, tested and defended

**Allow** 3 to 4 hours, in two sittings.

The power fails in Mira’s building about twice a year. Now any step may be the last one.

**Build**

1. **Write the upgrade marker** after the backup is complete and before anything else changes. Remove it after the switch. Force it to the disk with `os.fsync`. On Linux and macOS, do the same for the folder that holds it, because the file’s name is stored there.
2. **`recover()`** runs first in every install, and in a real product at every start of the program. No marker: nothing to do. Marker, and the current version is already the new one: remove the marker. Otherwise check that `before.db` holds the version before this upgrade. Then remove the new program, keep a damaged copy, restore `before.db` and remove the marker last.
3. **Stop dead at every step.** Add an empty function `step(name)` and call it between the actions. For each SQL statement, use `db.set_trace_callback(lambda sql: step("statement"))`, which SQLite calls as each one starts. For each copied page, a block of the database file, pass `pages=1` and `progress=lambda *counts: step("page")` to `backup`. In a test, start a second Python process that calls `os._exit(9)` at step 1, then 2, then 3, until the installer reaches its end. Do it for versions 1 and 2 and for the failing version 3.
4. **Keep every check from milestone 2** and give each one a test. Include a manifest with unreadable content under a matching form number, a register that is not a database, and a `before.db` that is missing or empty. Imitate a full disk too: in one test, make the copy to `failed.db` write a few bytes and raise `sqlite3.OperationalError`. In another, make the restore raise it.
5. **Sabotage.** Break your own code one line at a time and confirm that a test fails. [IVW-06](../IVW-06/README.md) calls this a mutation test.
6. **Defend it.** Finish the documents under [Handoff](#handoff) and give the five-minute demo.

**Check.** After a stop at any step, `recover()` gives a site whose program version and data version agree and whose weights are right. Installing again without calling `recover()` yourself also works, and `before.db` never holds half-changed data. With `before.db` missing or empty, recovery stops with an error, `install` ends in 3, and the register and marker stay as they were. When only the copy to `failed.db` fails, the old version is back. When the restore fails, `install` ends in 3 and works again once there is room. Every sabotage makes at least one test fail, or you can name the second check that already covers it.

<details>
<summary>Compare with a worked excerpt</summary>

This was run with Python 3.12 on Windows and Python 3.14 on Linux. `Path.unlink()` deletes a file. `file.flush()` and `os.fsync` push the text out of memory and on to the disk.

```python
def sync_folder(folder):
    if os.name == "posix":                      # Windows cannot open a folder this way
        handle = os.open(folder, os.O_RDONLY)
        os.fsync(handle)
        os.close(handle)

def write_synced(path, data):
    with path.open("wb") as file:
        file.write(data)
        file.flush()
        os.fsync(file.fileno())                 # ask the disk to keep it now

def write_safely(path, text):
    """The file holds the old text or the new text, never half of one."""
    draft = path.with_suffix(".new")
    write_synced(draft, text.encode())
    draft.replace(path)
    sync_folder(path.parent)

def recover(code="RECOVERED"):
    """Run at every start. Finish or undo an upgrade that never reached its end."""
    if not MARKER.exists():
        return "nothing to recover"
    target = MARKER.read_text()
    if current() != target:                     # otherwise only the last step was missing
        undo(target)
    MARKER.unlink()
    sync_folder(SITE)
    log(f"{code} {current()}")
    return f"{code.lower()} {current()}"
```

`undo` is the function from milestone 2, now with a `step` before and after the restore. The way back after an error calls `recover("ROLLED_BACK")`, so there is one way back and it is the one you test. The marker goes last, so a second power cut during the restore only means doing it again.

Restoring with SQLite’s own copy is safer than copying the file over the top. After a cut, SQLite may have left a journal file beside the register, and it belongs to the damaged version. The SQLite page under [Keep learning](#keep-learning) explains that trap.

`install` calls `recover()` first. This part comes after the preflight check:

```python
    try:
        DB.touch()                              # an empty file is an empty database
        copy_database(DB, SAVED)
        step("saved")
        FAILED.unlink(missing_ok=True)          # it belongs to an earlier upgrade
        write_safely(MARKER, f"v{schema}")
    except (sqlite3.Error, OSError):
        if not MARKER.exists():
            log("REFUSED")
            return 1, "refused, register unchanged: the backup could not be made"
    step("marked")
```

The test cuts the power everywhere. `itertools.count(1)` counts upward without end, and `subprocess.run` starts a second program and waits for it. `site()` returns the program version, the data version and the rows. `self.cut(number, bundle)` returns the name of the step where it stopped, or an empty text at the end.

```python
    def cut_everywhere(self, bundle, ready, before, after, must):
        """Cut the power at step 1, 2, 3 and so on. Each time, start again and compare."""
        names = []
        for number in count(1):
            self.doCleanups()
            self.setUp()
            ready()
            name = self.cut(number, bundle())
            if not name:
                break                               # the installer reached its end
            names.append(name)
            with self.subTest(number=number, name=name):
                shutil.copytree(i.SITE, "as-cut")
                i.recover()                         # first, recover by hand and look
                self.assertEqual(site(), after if name == "switched" else before)
                self.assertFalse(i.MARKER.exists())
                shutil.rmtree(i.SITE)
                shutil.copytree("as-cut", i.SITE)
                i.install(*self.v1)                 # then again, and install must do it alone
                i.install(*self.v2)                 # a site that is already ahead refuses these
                self.assertEqual(site(), ("v2", "v2", V2))
                self.assertIn(rows(i.SAVED), (V1, V2))    # the way back is never half changed
        self.assertLessEqual(must, set(names))      # a test that never cut anything proves nothing
```

`doCleanups` and `setUp` give each round a fresh folder with version 1 installed. Every round starts another Python process, so the time depends on your computer. Look for `OK` at the end, and never for a number of seconds.

We broke the code in 20 ways, one at a time. Two of them were noticed by no test. One removed the check that the script committed, and the other let `mode=rw` create missing files. In both cases a later check catches the same fault: the weights, and the version of `before.db`. That is a fair answer. "I do not know why it passed" is not.

On Linux we also filled a small disk of 3 MB to 41 different levels, once before the upgrade and once just before the restore. Each time the site ended on the old version with its rows intact, in some cases only after space was freed and `recover()` ran again.

**Common mistakes**

- **Stopping with an ordinary exception.** The installer’s own `except` catches it and tidies up. A power cut does not tidy up. `os._exit` ends the process on the spot.
- **Calling `recover()` in every test.** Ours did at first. A sabotage that removed the call from `install` then passed everything, because the test had done the work.
- **A loop with a fixed limit.** `range(1, 200)` goes quiet if there are 200 steps, and a test that never cut anything passes too. Count until the installer finishes, and check the names of the steps you reached.
- **A restore that opens a missing file.** SQLite creates an empty database and copies nothing over the only register. Open the source with `mode=rw`, and check its version, because an empty file also counts as a database.
- **Calling this a power test.** It shows that the order of steps is right. Whether a disk really keeps what it confirmed is a separate question, so list it as not tested.

</details>

## Quiz

1. A bundle’s files all match its manifest, which arrived on the same disc without a signature. What has the customer established?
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

1. **A** — Anyone can produce matching files and digests. Showing who made them needs a signature checked with a trusted key, or a trusted separate route for the manifest’s digest.
2. **C** — The data has changed and the program has not. Restoring returns both to one version. A second run would divide the weights again.
3. **B** — The 30 minutes already include the backup. Add 12 minutes to restore after a failure at the end.

</details>

## Interview

Take five minutes to present the project to a customer’s IT manager. Score two points each for rejecting a changed file before any write, explaining what the manifest cannot prove, stopping an unsupported version jump, restoring data and program together with the weights as evidence, and showing an export the customer can read before sending. Require eight points and an accurate answer on who made the bundle. Then explain how you would handle a power cut mid-migration.

## Handoff

Give Mira the bundle, the transfer form, the install guide and the last safe time to start a restore. She decides whether to install and reads every support export before it leaves the building. Your team owns the version 3 fix and asks for `failed.db` only if she approves its release, because it contains her collection data.

Below is a filled-in example of each document, shortened. Use your own numbers.

### README.md

```text
# Offline release rehearsal

Installs an upgrade on a server nobody can reach, or puts everything back.
Fernhythe Seed Bank is a fictional customer. All weights are made up.

Needs   Python 3.10 or later. No packages, no network.
Run     python3 rehearse.py
Test    python3 -m unittest -v
Expect  Six steps ending in 0, 1, 1, 2, 0 and 2. Weights 12500 and 400.
Limits  Practice register with two samples. See TEST-REPORT.md for what was not tested.
```

### INSTALL.md

| Step | Mira does | She sees | If not |
| ---: | --- | --- | --- |
| 1 | Close the register on every desk. Note the time | Nobody is working in it | Wait. Entries made now could be lost |
| 2 | Put the paper form beside the screen and run the install line printed on it | One sentence and a number | No sentence after 10 minutes: phone us, change nothing |
| 3 | Read the number | **0** installed. **1** refused, carry on as before. **2** back on the old version, carry on | **3** keep every file and phone us |
| 4 | Look up S1 and S2 | 12.5 g and 0.4 g, as on the packets | Close the register and phone us |
| 5 | For 1, 2 or 3: run the export and read it | Versions, a count, short codes and one port number | Anything you would not send: do not send it |

**Transfer form.** Bundle: version 2. Number: eight groups of eight, printed by `pack.py`. Sent by post on 4 March, separately from the disc. Phone number for questions: from the contract, never from the disc.

**Last safe start.** The upgrade takes 4 minutes and going back takes 2. The desk opens at 13:00. The latest possible start is 12:54, so start no later than 12:45 and keep nine minutes in hand.

### MEMO.md

> **To** Mira Solheim. **Decision needed by** 11 March.
>
> The upgrade adds weights in milligrams. In rehearsal it either finished or put your register back as it was, including when we stopped the installer at every step. It refuses a disc that was changed on the way, as long as the number on the paper form is the one we sent. It cannot tell who made the disc, so please check the number with us by phone. Weights written with a comma, such as 3,2, will make it stop and go back. Please look for any before the day, and tell us which week suits you.

### TEST-REPORT.md

| Claim | Evidence | Result |
| --- | --- | --- |
| A stop at any step can be recovered | Second process ended at every step of a good and a failing upgrade | Pass |
| The backup is never overwritten by damaged data | Installed again after each stop, `before.db` compared | Pass |
| Wrong weights never stay | Rounded values, a decimal comma, a lost, an added and an altered sample | Pass |
| Changed bundles touch nothing | Changed, missing, extra, renamed and forged files, a folder, a link, an unreadable manifest. The register’s bytes are the same | Pass |
| A full disk does not block the way back | Copy to `failed.db` stopped halfway. Then the restore stopped, and run again | Pass |
| The export leaks none of the planted values | Password in an approved field, in the log and in the version file. A phone number as the port | Pass |

| Sabotage | Test that failed |
| --- | --- |
| Marker written after the migration | Stop at every step |
| Marker removed before the switch | Stop at every step |
| `recover()` not called by `install` | Installing again after a cut |
| Weights checked by the same method | Decimal comma |
| Form number ignored | Altered bundles |
| Log copied whole | Export |
| Program folder named after the disc | Renamed bundle |

**Not tested.** A real power cut, a failing disk, a second person using the register during the upgrade, a large register, a real network drive. Write here whether another person has followed INSTALL.md and read the export. If nobody has, say so.

### DEMO.md

| Minute | Show | Say |
| --- | --- | --- |
| 0 to 1 | Mira’s quote | "She needed a yes or a no, and her numbers." |
| 1 to 2 | The damaged bundle, three reasons | "Refused before the register was opened." |
| 2 to 3 | The rounded version 2 | "No error at all, and two wrong weights. This check caught it." |
| 3 to 4 | A stop in the middle, then a normal start | "The marker told it what to do." |
| 4 to 5 | The export, then the limits | "This is all I ever see. And it cannot prove who made the disc." |

### Show it in a portfolio

Say in the first line that the customer is fictional and the register is a stand-in.

| Do not write | Write |
| --- | --- |
| "Shipped air-gapped upgrades for a research institute" | "Built and rehearsed an offline upgrade for a fictional seed bank" |
| "Tamper-proof releases" | "Refuses changed files when the form number arrives by a trusted route" |
| "Zero-downtime, crash-proof" | "Recovered after a simulated stop at every step. A real power cut was not tested" |

Publish the code, the documents and one screenshot of the rehearsal. Leave out every `.db` file and every key, even practice ones. Label Mira’s words in the demo as invented, and never present them as a customer’s praise. If you started from this guide, say so and link it. Then name one decision that was yours. [IVW-07](../IVW-07/README.md) shows how to talk about it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Two ways back.** This project changes the data in place and keeps a backup. Many products build the new version beside the old one and switch over.

| Approach | Example | Strength | Cost |
| --- | --- | --- | --- |
| Change in place, restore on failure | This project | Simple, and needs little to explain | The way back is itself a risky step |
| Two copies, switch between them | [Android A/B updates](https://source.android.com/docs/core/ota/ab), [RAUC](https://rauc.readthedocs.io/en/latest/basic.html) for embedded Linux | The running copy is never touched. A failed start falls back | Room for two copies. Data shared by both needs its own plan |
| Add first, remove much later | [Parallel change](https://martinfowler.com/bliki/ParallelChange.html) | Old and new programs both work in between | Two formats to keep right for a while |

Version 2 is already a gentle case of the third row. It adds `mg` and leaves `grams` alone, so the customer’s own values stay available to check against. If your next release deletes the old column, that check disappears with it. Leave one release between the two.

| In this project | On a real project |
| --- | --- |
| A folder on a disc | Container images, operating system packages, license files and their own update order |
| Your own preflight and export | A shared toolset, such as Replicated’s [preflight checks and support bundles](https://docs.replicated.com/vendor/preflight-support-bundle-about) |
| Two samples, a restore in an instant | Hours of copying, so the last safe start is agreed in advance |
| One site | Dozens of sites on different versions, each with settings you have never seen |

**The setting you never saw** causes many failed upgrades. Ask each site for a copy of its settings without the values, and rehearse with the odd ones: another language, a decimal comma, an account with a changed name.

### A real case

On 8 August 2023 Microsoft released security updates for Exchange Server, the mail system that many organizations run on their own machines. The updates had a fault that showed only on servers running a non-English operating system. Microsoft’s [announcement of the second release](https://techcommunity.microsoft.com/blog/exchange/re-release-of-august-2023-exchange-server-security-update-packages/3900025) says the setup program stopped unexpectedly and left Exchange services in a disabled state.

Read that with Mira in mind. The update had failed, and the server was not back where it started either. Its services stayed switched off until somebody turned them on again. According to the [original announcement](https://techcommunity.microsoft.com/blog/exchange/released-august-2023-exchange-server-security-updates/3892811), Microsoft added the known problem the next day, with a command to reset the services. It also took the update off Microsoft Update and Windows Update for a time. A corrected version came on 15 August.

The workaround left a trace. Some administrators had created an extra account named "Network Service" by hand to get the first version installed. The second post explains that a server fixed this way goes on needing that account, also for later updates. To end that, Microsoft told them to remove the first version and the account, and then install the corrected one.

Take three questions into your own release review. What does the installer switch off or change besides data and files, and does the way back restore that too? Which customer has a language or setting that nobody rehearsed? And when you hand out a workaround, who writes down which sites used it?

### Project task

Let Mira check who made the bundle. Python’s standard library cannot check this kind of signature, and you should not write your own. `ssh-keygen` can, and it comes with OpenSSH on most Linux, macOS and current Windows systems. Run `ssh-keygen -Y`. If it answers `option requires an argument`, your version knows signatures. Any other complaint about the option means it is too old. Use a new practice key and never one you use to log in.

1. **Sign and verify by hand.** Make a folder `keys` outside the bundle.
   - Create a practice key: `ssh-keygen -t ed25519 -f keys/practice -C practice`. Press Enter twice when it asks for a passphrase. A real signing key would have one.
   - In a text editor, put `vendor`, a space and the content of `keys/practice.pub` on one line. Save it as plain UTF-8 text in `keys/allowed`. In Windows PowerShell 5.1, `>` writes another kind of text that `ssh-keygen` cannot read.
   - Sign: `ssh-keygen -Y sign -f keys/practice -n seed-register out/bundle-v2/manifest.json`. This writes `manifest.json.sig`. Move it beside the bundle as `out/bundle-v2.sig`, because `check.py` refuses extra files inside.
   - Verify with the first line below in a Unix shell, or the second in PowerShell. PowerShell has no `<`, and sending the file through its `|` changes the bytes, so a good signature looks bad.

   ```text
   ssh-keygen -Y verify -f keys/allowed -I vendor -n seed-register -s out/bundle-v2.sig < out/bundle-v2/manifest.json
   cmd /c "ssh-keygen -Y verify -f keys/allowed -I vendor -n seed-register -s out/bundle-v2.sig < out\bundle-v2\manifest.json"
   ```

   *Acceptance check:* it reports a good signature for vendor. Change one character in the manifest and it fails. Restore it, sign with a second practice key, and it fails again.
2. **Put it in the installer.** Right after `recover()`, read the bundle once with `contents`. Run the same command with `subprocess.run` and hand it the manifest’s bytes with `input=`. Accept only exit code 0. A missing signature, a missing tool or a timeout is also a refusal. Only then use the manifest’s own digest as the form number, and go on with those same files. Keep the allowed list on Mira’s server, never in the bundle, and call `ssh-keygen` by its full path, so that a program on the disc cannot take its place.
   *Acceptance check:* an unsigned bundle, a changed one and one signed by a stranger all end in 1 with the register unchanged. A good one installs without any paper form.
3. **Plan for old bundles and new keys.** A signature stays valid for years. Offer the signed version 1 to a site at version 2. Then change keys: list both, sign new releases with the new key, and later remove the old line.
   *Acceptance check:* the old bundle has a good signature and is still refused, because its version is wrong. While both keys are listed, bundles from either are accepted. After the old line is removed, only those signed with the new key are. Write two sentences for Mira on how a new key would reach her.

Delete the practice keys when you finish, and never add them to a repository.

### Keep learning

- [How to corrupt an SQLite database file](https://www.sqlite.org/howtocorrupt.html). A calm list of everything that goes wrong, by the people who built it. Read parts 1.2 to 1.4 for this project. Suits an Intermediate reader.
- [ssh-keygen manual](https://man.openbsd.org/ssh-keygen.1). Search for "allowed signers" to see the file format and the options used in the project task. Suits an Intermediate reader.
- [Minisign](https://jedisct1.github.io/minisign/). A small free tool that does nothing but sign files and check signatures. Good to compare with `ssh-keygen`. Suits a Basic reader.
- [The Update Framework, security](https://theupdateframework.io/docs/security/). A list of attacks on update systems, among them offering an old but genuine version. Suits an Advanced reader.
- [Android A/B system updates](https://source.android.com/docs/core/ota/ab). How a large system avoids touching the running copy. The page describes the original design and notes that Virtual A/B has replaced it. Suits an Advanced reader.

## Sources

- [Python sqlite3 documentation](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.backup) describes `backup` for copying a database, and says that any transaction control must be added to the script given to `executescript`.
- [SQLite pragma documentation](https://www.sqlite.org/pragma.html#pragma_user_version) says `user_version` is an integer that applications may use as they wish.
- [OCI content descriptors](https://github.com/opencontainers/image-spec/blob/main/descriptor.md#digests) explain that a digest lets you check content from an insecure source if the digest itself reached you securely.
- [Cosign verification](https://github.com/sigstore/docs/blob/main/content/en/cosign/verifying/verify.md) shows how a signed container image is checked against a public key provided by the signer.
- [How to corrupt an SQLite database file](https://www.sqlite.org/howtocorrupt.html) is the source for the warning about journal files and restored copies.
- [Re-release of August 2023 Exchange Server updates](https://techcommunity.microsoft.com/blog/exchange/re-release-of-august-2023-exchange-server-security-update-packages/3900025) and the [original announcement](https://techcommunity.microsoft.com/blog/exchange/released-august-2023-exchange-server-security-updates/3892811), Microsoft, August 2023, are the source of the real case. Opened 25 December 2026.
- [RAUC basics](https://rauc.readthedocs.io/en/latest/basic.html) and [Android A/B system updates](https://source.android.com/docs/core/ota/ab) support the table of ways back.

---

[← Reliable remote-site telemetry](../CAP-03/README.md) · [Portfolio projects](../../topics/CAP.md) · [Approval-gated exceptions agent →](../CAP-05/README.md)
