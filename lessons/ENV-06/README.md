# ENV-06 · Delivering to a disconnected network

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 6 of 6

**35 minutes** · Advanced · Python 3.10+ for the example · Builds on [ENV-05](../ENV-05/README.md), [SEC-07](../SEC-07/README.md)

**Goal.** Pack a complete offline release, verify it on the far side and keep a record of everyone who carried it.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **disconnected network** has no route to the internet. Software arrives on a disc or drive that someone carries in, often after a review. A **bundle** is the full set of files the site needs, packed together. If the installer reaches for one thing you forgot, nobody can download it.

Think of camping on an island with one ferry a fortnight. You pack from a list, and before leaving you cook one meal in the garden using only the bag.

A **manifest** is that list for software. It names every file with its digest, a value computed from the file's bytes. Checked against a manifest you trust, the digests show whether everything you packed arrived unchanged. They do not show who made the files or whether they are safe to run. Whether you packed everything is another question, answered by a rehearsal with the network off.

## Scenario

An offshore platform plans its maintenance on a server with no outside connection. Your release goes out by helicopter, and the next approved flight after this one is 14 days later. Tomas, the logistics lead, carries the disc. Rhea, the platform's administrator, installs it.

The release needs two container images, a Python package and installation notes. Decide what to pack, how Rhea can reject a bad delivery without your help and what evidence shows who held the disc.

```mermaid
stateDiagram-v2
    [*] --> Packed: write manifest
    Packed --> Rehearsed: install with network off
    Packed --> Packed: add missing item and repack
    Rehearsed --> In_transit: sign transfer form
    In_transit --> Quarantined: Rhea receives disc
    Quarantined --> Accepted: all checks pass
    Quarantined --> Rejected: any check fails
    Accepted --> [*]
    Rejected --> [*]
```

A disc moves to transit only after a rehearsal. On arrival it waits in **quarantine**, a separate machine where files can be checked and nothing from the disc runs. There Rhea compares the digests and the file list, and does the platform's own malware scan.

## Worked example

1. **Start from what the install needs.** Write the list of needed items before looking at the disc. Your first attempt lacks `install.md`. The packing step compares the two lists and stops ashore.
2. **Write the manifest, then record its own digest.** That single value covers every listed file, because changing any listed digest changes the manifest. Send it on the transfer form, which reaches Rhea by a separate approved route. Anyone who altered the disc and rewrote its manifest would also have to alter the form.
3. **Check three things on arrival.** Suppose the package is missing, one image differs by a single character and an extra file named `autorun.inf` has appeared. Going through the manifest finds the first two. Only a second look, from the disc back to the manifest, finds the extra one.
4. **Trace custody.** **Custody** is the record of who held the disc and when. Ines handed it to Tomas, and Tomas handed it to Rhea. Each giver must be the previous receiver. A gap means a period nobody can account for.

Rhea rejects the whole disc. Installing only the good image would leave the platform on a mixture nobody has tested.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-06`.

<!-- run-example -->
```python
import json
from hashlib import sha256
from pathlib import Path

disc, MANIFEST = Path("disc"), Path("disc/manifest.json")

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def files(root):
    return {p.relative_to(root).as_posix(): p for p in root.rglob("*")
            if p.is_file() and p != MANIFEST}

def pack(root, needed):
    listed = {name: digest(path) for name, path in files(root).items()}
    if set(needed) - set(listed):
        raise ValueError(f"not packed: {sorted(set(needed) - set(listed))}")
    MANIFEST.write_text(json.dumps(listed, sort_keys=True))
    return digest(MANIFEST)

def receive(root, form_digest):
    if digest(MANIFEST) != form_digest:
        return ["manifest differs from the transfer form"]
    listed, found = json.loads(MANIFEST.read_text()), files(root)
    problems = [f"missing {n}" for n in listed if n not in found]
    problems += [f"altered {n}" for n in listed if n in found and digest(found[n]) != listed[n]]
    return problems + [f"unlisted {n}" for n in found if n not in listed]

needed = ["images/app.tar", "images/db.tar", "wheels/parser.whl", "install.md"]
for name in needed[:-1]:
    (disc / name).parent.mkdir(parents=True, exist_ok=True)
    (disc / name).write_text(f"fictional {name}")
try:
    pack(disc, needed)
except ValueError as error:
    print("Ashore:", error)
(disc / "install.md").write_text("Load both images, then run the installer.")
form = pack(disc, needed)
assert receive(disc, form) == []

(disc / "wheels/parser.whl").unlink()
(disc / "images/db.tar").write_text("fictional images/db.tab")
(disc / "autorun.inf").write_text("surprise")
print("\n".join(receive(disc, form)))
assert receive(disc, "another digest") == ["manifest differs from the transfer form"]

custody = [("Ines", "Tomas"), ("Tomas", "Rhea")]
assert all(a[1] == b[0] for a, b in zip(custody, custody[1:]))
print("Carried by", " > ".join([custody[0][0]] + [receiver for _, receiver in custody]))
```

```text
Ashore: not packed: ['install.md']
missing wheels/parser.whl
altered images/db.tar
unlisted autorun.inf
Carried by Ines > Tomas > Rhea
```

</details>

The form helps only if it travels separately from the disc. A signature adds evidence of origin, because Rhea can check it against a public key installed on an earlier visit. It shows which key signed the files, and a signed file can still be faulty. Cosign, a signing tool, can verify an image offline when the image, its signature and the trusted root file are local. An image signed with a key pair also needs the public key. Pack the image and signature, and bring the root file and key in by an earlier, trusted route. [SEC-07](../SEC-07/README.md) covers what each kind of evidence proves.

## Field case

### Every digest matches and the install still reaches for the internet

A county court runs its evidence archive on an isolated network. All 212 files of a trial delivery match the manifest and custody is complete. The install fails after four minutes. The same bundle worked on your laptop.

| Line in the install log | What it means |
| --- | --- |
| Cannot reach registry.example for metrics:latest | A helper image is named in a config file and was never packed |
| No matching package for parser on this platform | The laptop and the court server use different processors |
| Licence check timed out | The program calls a vendor website at startup |

The bundle arrived intact and was incomplete. The laptop hid all three gaps because it had internet access and a different processor.

By default, `pip download` picks packages for the computer it runs on. To pack for another platform, name that platform and its Python version and allow only prebuilt packages. Record each image by digest and processor type, and search every config file for image names. For the licence, ask the vendor for a file that works offline.

Rehearse on a machine that matches the target, with an empty cache and the network cable unplugged. Follow only the packed notes.

**The transfer desk closes at 16:00.** It is 12:30 and the next desk slot is in nine days. The offline licence file has arrived. Repacking and writing a new manifest takes two hours. A rehearsal takes one. A colleague suggests sending the bundle now and emailing the missing files to the court's administrator. What do you do?

<details>
<summary>Work backward from the desk</summary>

Repack and rehearse. Two hours plus one hour ends at 15:30, which leaves 30 minutes. Repacking should finish at 14:30. If it is not done by 15:00, tell the court that delivery moves by nine days.

Emailing them would route files around the court's review, and no manifest would list them. If the rehearsal fails, keep the disc. A failed install would cost a maintenance window as well.

</details>

## Practice

### 1. Quick check

A bundle arrives with all 40 listed files present and matching. The folder holds 41 files. Should the administrator install it?

<details>
<summary>Check your answer</summary>

No. One file is unlisted. It may be a harmless thumbnail or something that runs. Keep the bundle in quarantine, record the file's name and digest and ask the sender. Deleting it destroys the evidence.

</details>

### 2. Break the custody record

Use the example's transfer list and add the time of each handover. Ines hands over at 07:10 and Tomas hands over at 11:40.

1. The flight lands at 09:20. The platform's form says Tomas placed the disc in a locked cabinet at 10:05. Write a four-line custody log with time, holder, place and manifest digest.
2. Find the interval that no line explains. Write the question you would ask.
3. Save the example in an empty folder and change the second handover to `("Marek", "Rhea")`. Predict the result, then run it.

<details>
<summary>Check your work</summary>

The log has entries at 07:10, 09:20, 10:05 and 11:40. The 45 minutes between landing and the cabinet lack a stated place. Ask Tomas where the disc was and whether anyone else handled it. Record his answer.

With Marek as the second giver, the program stops with an `AssertionError`, because the first receiver was Tomas. The digests may still match. The gap is a separate finding, and the customer's security owner decides whether it blocks the install.

</details>

## Quiz

1. All files in a bundle match its manifest, yet the offline install asks for a file that is absent. What happened?
   - A. The file was damaged or removed while the disc was in transit
   - B. The packing list never included something the install needs
   - C. The manifest was altered by someone after the last rehearsal

2. An attacker changes a file on the disc and updates the manifest on the same disc. Which check exposes the change?
   - A. Comparing the manifest's digest with the separate form
   - B. Comparing every file's digest with the manifest on the disc
   - C. Comparing the number of files with the number of manifest lines

3. You pack Python packages on a laptop for a server with a different processor. What is the safest preparation?
   - A. Copy the laptop's installed packages, since they already work there
   - B. Include the package names so the server can resolve its own versions
   - C. Download for the server's platform and install on a matching machine offline

<details>
<summary>Answers and explanations</summary>

1. **B** — A manifest can only describe what was packed. A rehearsal without a network reveals what was left out.
2. **A** — The file and the manifest on the disc now agree with each other. The form holds a value from outside the disc.
3. **C** — Packages can be specific to a processor and Python version. A matching offline machine tests both the choice and the completeness.

</details>

## Interview

Take three minutes. How would you ship a release to a site with no network and one delivery a fortnight? Score one point each for listing dependencies from the install's needs, rehearsing offline on matching hardware, protecting the manifest by a separate route, rejecting missing, altered and extra files, and recording custody.

## Handoff

Give Rhea the disc, the transfer form, the notes and a one-page rule for rejecting a delivery. Ask her to keep the previous accepted bundle and a data backup on the platform so a rollback needs no flight. The platform's security owner approves what comes in and what goes out, including logs.

## Sources

- [pip download](https://pip.pypa.io/en/stable/cli/pip_download/) explains that platform options default to the current system and how to name another one.
- [Cosign README, air-gapped verification](https://github.com/sigstore/cosign/blob/main/README.md#verify-a-container-in-an-air-gapped-environment) lists what must be available locally to verify an image without a network, including a trusted root file you keep current yourself.
- [NIST SP 800-53 Rev. 5, control MP-5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf) covers accountability, documentation and authorized people when media is transported. The customer's security team decides whether the control applies to them.
- [Zarf README](https://github.com/zarf-dev/zarf/blob/main/README.md) shows an open-source tool that packs an application's dependencies into one file for a disconnected install. The platform and court are fictional.

---

[← Versions, upgrades and compatibility](../ENV-05/README.md) · [Customer environments](../../topics/ENV.md) · [Choose another topic →](../../README.md#learn-by-topic)
