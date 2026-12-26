# ENV-06 · Delivering to a disconnected network

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 6 of 6

**50 minutes** · Advanced · Python 3.10+ for the example · Builds on [ENV-05](../ENV-05/README.md), [SEC-07](../SEC-07/README.md)

**Goal.** Pack a complete offline release, verify it on the far side and keep a record of everyone who carried it.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is marked Advanced because it joins packing, checking and record keeping in one delivery. Every new term is still explained from the beginning. The customers, people, files and times are fictional, apart from the public case and the products and links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Plan an upgrade with a supported path and a last moment to go back. [ENV-05](../ENV-05/README.md#key-idea) teaches this.
- Say what a matching digest proves and what a signature adds. [SEC-07](../SEC-07/README.md#how-it-works) teaches this.
- Say what a container image is. [OPS-02](../OPS-02/README.md#key-idea) teaches this.
- Read a Python program that uses dictionaries and files. [ENG-02](../ENG-02/README.md) covers both.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Air gap.** A deliberate break between a network and the outside world. Data crosses it only when a person carries it over. Taught in [ENV-01](../ENV-01/README.md).
- **Release bundle.** The full set of files a site needs to install one release, packed together. New in this lesson.
- **Software dependency.** Something a program needs before it can install or run, such as a library. New in this lesson.
- **Wheel.** A ready-to-install Python package in a single file. New in this lesson.
- **Manifest.** A separate record of what a delivery should contain. Taught in [INT-06](../INT-06/README.md).
- **Digest.** A short fingerprint computed from every byte of a file. Taught in [OPS-02](../OPS-02/README.md).
- **Quarantine.** A holding area for things you cannot use yet, with the reason. Here it is a machine that holds files. Taught in [ENG-02](../ENG-02/README.md).
- **Chain of custody.** The record of who held something, when and where, with no gaps. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A site runs 1.4 and your disc holds 1.10. Is the disc newer, and what else must you know before you send it?</summary>

It is newer, because ten is greater than four. You must also know whether 1.10 can start from 1.4, or whether a release between them is a required stop. If a stop is missing from the disc, the site waits for the next delivery. If you missed this, reread the [key idea in ENV-05](../ENV-05/README.md#key-idea).

</details>

<details>
<summary>2. A disc holds a program and a file with the program’s digest. The two match. Could somebody have replaced the program on the way?</summary>

Yes. Whoever replaced the program could have written a new digest beside it. The expected value must reach you by another route. If that was new, reread [How it works in SEC-07](../SEC-07/README.md#how-it-works).

</details>

**Pick your path.** New to offline delivery: read in order. Know manifests and digests well: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **disconnected network** has no route to the internet. Software arrives on a disc or drive that someone carries in, often after a review. A **bundle** is the full set of files the site needs, packed together. If the installer reaches for one thing you forgot, nobody can download it.

Think of camping on an island with one ferry a fortnight. You pack from a list, and before leaving you cook one meal in the garden using only the bag.

A **manifest** is that list for software. It names every file with its digest, a value computed from the file’s bytes. Checked against a manifest you trust, the digests show whether everything you packed arrived unchanged. They do not show who made the files or whether they are safe to run. Whether you packed everything is another question, answered by a rehearsal with the network off.

Three questions run through this lesson. Each one has its own evidence, and none of them can answer for another.

| Question | Evidence | Camping version |
| --- | --- | --- |
| Is it complete? | An install rehearsed with the network off | The meal in the garden |
| Did it arrive unchanged? | Digests checked against a trusted manifest | Ticking off the list on the beach |
| Who had it on the way? | The record of each handover | Who carried the bag onto the ferry |

**Why a customer cares.** On a connected site a forgotten file costs a minute. Here it costs a fortnight, a flight and a second night without the system. The customer also keeps this network apart for a reason, and every disc is a hole in that wall. They need a way to refuse yours that does not depend on trusting you.

## Scenario

An offshore platform plans its maintenance on a server with no outside connection. Your release goes out by helicopter, and the next approved flight after this one is 14 days later. Tomas, the logistics lead, carries the disc. Rhea, the platform’s administrator, installs it.

The release needs two container images, a Python package and installation notes. Decide what to pack, how Rhea can reject a bad delivery without your help and what evidence shows who held the disc.

You succeed when Rhea can say yes or no from the disc, the form and one page of notes, with nobody to phone.

### How it works

#### 1. Pack from what the install needs

Write the list before you open the folder. If you start from the files you have, you will list exactly those and feel sure.

| Kind of thing | Easy to forget |
| --- | --- |
| Container images | Helper images named in a configuration file |
| Packages | The packages that your packages need. Each is a **software dependency** |
| Files for the right machine | The server’s processor and Python version, which may differ from your laptop’s |
| Licence, certificates and keys | A program that asks a vendor website for permission at startup |
| Earlier releases | A required stop from [ENV-05](../ENV-05/README.md), or the version to go back to |
| Notes and tools | The tool that loads the images, and instructions that assume no search engine |

#### 2. Rehearse with the network off

Take the bundle to a machine like the customer’s, with nothing left over from earlier installs. Turn the network off. Follow only the packed notes. Whatever the installer asks for now is missing from the bundle, and today you can still add it.

#### 3. Send the proof by a different route

The manifest holds one digest for each file. The manifest is a file too, so it has a digest of its own. That one value stands for the whole bundle.

```mermaid
sequenceDiagram
    participant E as Engineer
    participant T as Tomas
    participant O as Platform office
    participant R as Rhea
    E->>T: Disc with files and manifest
    E->>O: Form with the manifest digest
    T->>R: Disc by helicopter
    O->>R: Form by approved route
    R->>R: Compare manifest with form
    R->>R: Compare files with manifest
    R-->>E: Accept or reject with reasons
```

The diagram shows two routes that meet at Rhea. The disc, with the files and the manifest, goes from the engineer to Tomas and then to Rhea by helicopter. The transfer form, with the manifest’s digest, goes to the platform’s office and reaches Rhea by an approved route of its own. She compares the manifest with the form, then the files with the manifest, and reports back.

Someone who tampers with the disc can rewrite the manifest to match. To fool Rhea they would also have to change a form that never travelled with the disc.

#### 4. Let nothing run until it is accepted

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

A disc moves to transit only after a rehearsal. On arrival it waits in **quarantine**, a separate machine where files can be checked and nothing from the disc runs. There Rhea compares the digests and the file list, and does the platform’s own malware scan.

There is no arrow from Rejected back to Accepted. A rejected disc is kept as evidence, and a new one is packed.

#### 5. Write down every handover

**Custody** is the record of who held the disc and when. Each line has a time, a giver, a receiver and a place. The receiver on one line must be the giver on the next.

## Worked example

Predict the result of each step before you read its table.

1. **Start from what the install needs.** Write the list of needed items before looking at the disc. Your first attempt lacks `install.md`. The packing step compares the two lists and stops ashore.

| Needed | On the disc at first | Verdict |
| --- | --- | --- |
| `images/app.tar` | Yes | |
| `images/db.tar` | Yes | |
| `wheels/parser.whl` | Yes | |
| `install.md` | No | Stop, not packed |

2. **Write the manifest, then record its own digest.** That single value covers every listed file, because changing any listed digest changes the manifest. Send it on the transfer form, which reaches Rhea by a separate approved route. Anyone who altered the disc and rewrote its manifest would also have to alter the form.

3. **Check three things on arrival.** Suppose the package is missing, one image differs by a single character and an extra file named `autorun.inf` has appeared. Going through the manifest finds the first two. Only a second look, from the disc back to the manifest, finds the extra one.

| File | In the manifest | On the disc | Found by |
| --- | --- | --- | --- |
| `images/app.tar` | Yes | Same digest | Nothing to report |
| `images/db.tar` | `f9116b84...` | `2a5d3c64...` | Manifest to disc, altered |
| `wheels/parser.whl` | Yes | Absent | Manifest to disc, missing |
| `install.md` | Yes | Same digest | Nothing to report |
| `autorun.inf` | No | Present | Disc to manifest, unlisted |

One character changed in `images/db.tar`, and the digest looks completely different. The name `autorun.inf` is one that older versions of Windows used to start a program from a disc, so an unexpected one deserves attention.

4. **Trace custody.** Ines handed the disc to Tomas, and Tomas handed it to Rhea. Each giver must be the previous receiver. A gap means a period nobody can account for.

Rhea rejects the whole disc. Installing only the good image would leave the platform on a mixture nobody has tested.

### The program

[ENG-02](../ENG-02/README.md#how-it-works) explains functions, loops, lists, dictionaries, `raise`, `except` and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `Path("disc/manifest.json")` | The place of a file or folder. `disc / name` adds a name to the end of it |
| `sha256(path.read_bytes()).hexdigest()` | Read every byte of a file and return its digest as text |
| `root.rglob("*")` | Everything in a folder and in the folders below it. `p.is_file()` keeps only the files |
| `p.relative_to(root).as_posix()` | The path as a name such as `images/app.tar`, the same on Windows and Linux |
| `{name: digest(path) for name, path in files(root).items()}` | Build a dictionary with one entry for each file |
| `set(needed) - set(listed)` | The names that are in the first **set** and missing from the second. A set holds each name once. `sorted(...)` puts them in order |
| `json.dumps(listed, sort_keys=True)` | Turn the dictionary into JSON text, with the names in order. `json.loads` turns it back |
| `problems += [...]` | Add more lines to the end of a list |
| `(disc / name).parent.mkdir(parents=True, exist_ok=True)` | Make the folder that the file goes in, unless it is already there |
| `path.write_text(...)` and `path.unlink()` | Write a file. Delete a file |
| `zip(custody, custody[1:])` | Pair each handover with the one after it. `a[1] == b[0]` then compares a receiver with the next giver |
| `all(...)` | True when every comparison is true |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-06`. On Windows, type `python` or `py` where a command here says `python3`.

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

The form helps only if it travels separately from the disc. A signature adds evidence of origin, because Rhea can check it against a public key installed on an earlier visit. It shows which key signed the files, and a signed file can still be faulty. Cosign, a signing tool, can verify an image offline when the image, its signature and the **trusted root file** are local. That file holds the certificates and keys of the signing service itself. An image signed with a key pair also needs the public key. Pack the image and signature, and bring the root file and key in by an earlier, trusted route. [SEC-07](../SEC-07/README.md) covers what each kind of evidence proves.

### Check a disc without Python

Rhea may not have Python, so many teams also ship the manifest as a text file. Each line has a digest, two spaces and a file name. By habit the file is called `SHA256SUMS`. On Linux one command checks them all. Run it inside the folder that holds the file. The `-c` means "check the files named in this list".

```bash
sha256sum -c SHA256SUMS
```

A Mac has `shasum -a 256 -c SHA256SUMS` for the same job. It was not tried for this lesson.

PowerShell on Windows has no such command built in, and a short loop does the job. `Get-Content` reads the list, and `ForEach-Object` runs the lines in braces once for each line of it. `$_` is the current line. `-split '  ', 2` cuts it at the two spaces into the wanted digest and the name. `Get-FileHash` computes SHA-256 unless you ask for something else, and `-eq` compares two texts and ignores capital letters.

```powershell
Get-Content SHA256SUMS | ForEach-Object {
    $want, $name = $_ -split '  ', 2
    $have = (Get-FileHash $name).Hash
    if ($have -eq $want) { "OK $name" } else { "FAILED $name" }
}
```

Both look only from the list to the disc. For the second look, list what is really there with `find . -type f`, or `Get-ChildItem -Recurse -File -Name -Force` in PowerShell, where `-Force` includes hidden files. Compare that with the names in the file. The only extra name should be `SHA256SUMS` itself. `find` puts `./` in front of each name, and PowerShell writes `\` where the list has `/`.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Listing the files you have | The list is perfect and the install still stops | List what the install needs, then rehearse with the network off |
| Rehearsing on your own laptop | Old downloads and the wrong processor hide the gaps | Use a clean machine that matches the target |
| Sending the manifest’s digest on the same disc | Whoever changes the files changes the digest too | Send it on a form by another route |
| Checking from the manifest to the disc only | An added file is never noticed | Look in both directions |
| Installing the files that passed | The site runs a mixture nobody has tested | Reject the whole bundle and keep it |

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

**The transfer desk closes at 16:00.** It is 12:30 and the next desk slot is in nine days. The offline licence file has arrived. Repacking and writing a new manifest takes two hours. A rehearsal takes one. A colleague suggests sending the bundle now and emailing the missing files to the court’s administrator. What do you do?

<details>
<summary>Work backward from the desk</summary>

Repack and rehearse. Two hours plus one hour ends at 15:30, which leaves 30 minutes. Repacking should finish at 14:30. If it is not done by 15:00, tell the court that delivery moves by nine days.

Emailing them would route files around the court’s review, and no manifest would list them. If the rehearsal fails, keep the disc. A failed install would cost a maintenance window as well.

</details>

## Practice

### 1. Basic · Forty files listed, forty-one found

A bundle arrives with all 40 listed files present and matching. The folder holds 41 files. Should the administrator install it?

<details>
<summary>Check your answer</summary>

No. One file is unlisted. It may be a harmless thumbnail or something that runs. Keep the bundle in quarantine, record the file’s name and digest and ask the sender. Deleting it destroys the evidence.

</details>

### 2. Intermediate · Break the custody record

Use the example’s transfer list and add the time of each handover. Ines hands over at 07:10 and Tomas hands over at 11:40.

1. The flight leaves at 07:20 and lands at 09:20. The platform’s form says Tomas placed the disc in a locked cabinet at 10:05. Write a four-line custody log with time, holder, place and manifest digest.
2. Find the interval that no line explains. Write the question you would ask.
3. Save the example in an empty folder and change the second handover to `("Marek", "Rhea")`. Predict the result, then run it.

<details>
<summary>Check your work</summary>

The log has entries at 07:10, 09:20, 10:05 and 11:40. The flight explains the time up to 09:20, and the cabinet explains the time from 10:05. The 45 minutes between landing and the cabinet lack a stated place. Ask Tomas where the disc was and whether anyone else handled it. Record his answer.

With Marek as the second giver, the program stops with an `AssertionError`, because the first receiver was Tomas. The digests may still match. The gap is a separate finding, and the customer’s security owner decides whether it blocks the install.

</details>

### 3. Advanced · Find the gaps before the boat leaves

Allow 45 to 60 minutes. Use only the Python standard library.

Kittering Island has a weather station with an isolated server and one boat a month. A colleague packed the first bundle on a laptop. You have an hour before the boat leaves, and a full rehearsal takes two. Write a scanner that reads the bundle’s own text files, works out what the install will ask for and compares that with what was packed. It uses the digest rule from [OPS-02](../OPS-02/README.md): an image named by its digest cannot change under you.

Save this data as `gaps.py`. A wheel’s file name ends with three tags, for the Python version, a binary interface and the platform. In the last part, `py3-none-any` means that the wheel runs anywhere.

```python
APP = "registry.example/scheduler@sha256:" + "a1" * 32
FILES = {
    "compose.yaml": f"services:\n  app:\n    image: {APP}\n"
                    "  metrics:\n    image: registry.example/metrics:latest\n",
    "requirements.txt": "parser==2.1\nshiftcal==0.9\nlabelkit\n",
    "install.sh": "load-images images/\ncurl https://licence.example/check\n",
    "settings.ini": "map_tiles = https://tiles.example/v1\nstats_host = stats.example\n",
}
IMAGES = {APP: "amd64"}                          # packed image: processor
WHEELS = ["parser-2.1-cp312-cp312-manylinux_2_28_x86_64.whl",
          "shiftcal-0.9-py3-none-any.whl", "labelkit-1.4-py3-none-any.whl"]
WHEEL_NEEDS = {"shiftcal": ["daymath"]}          # read from each wheel's own metadata
TARGET = {"image": "arm64", "wheel": "aarch64", "python": "cp312"}
```

The server has an ARM processor. Images call it `arm64` and wheels call it `aarch64`.

1. Write `wanted(files)`. It returns the images after each `image:`, the lines of `requirements.txt` as name and version, and every web address with the file it came from.
2. Write `gaps(...)`. For images, report a missing digest, an image that is not packed and the wrong processor. For packages, report a missing exact version, a package that is not packed, the wrong processor and the wrong Python. Follow `WHEEL_NEEDS`, because a package can need another one. Report every web address.
3. Predict the number of lines, then run it.
4. Correct the data on paper until the scanner would print nothing. Then read `FILES` once more yourself. What did the scanner never report?

Hand in the output, sorted into "I can fix this in the hour" and "this needs the vendor", and your decision about the boat.

You also need these pieces of Python.

| Code | What it means |
| --- | --- |
| `import re` | Load Python’s tool for patterns. [ENV-04](../ENV-04/README.md#worked-example) introduces them |
| `re.search(r"image:\s*(\S+)", line)` | Find the first place where the pattern fits, or `None`. `\s*` allows spaces, `\S+` is a run of characters with no space, and `[1]` on the result gives the part in round brackets |
| `re.findall(r"https?://\S+", line)` | A list of every match. The `?` makes the `s` optional |
| `text.splitlines()` | The lines of a text, as a list |
| `line.partition("==")` | Cut at the first `==` into three parts: before, the sign itself and after. If there is no `==`, the last two are empty |
| `name.startswith(x)` and `name.endswith(x)` | True when the text begins or ends that way |
| `name.removesuffix(".whl").split("-")` | Drop the ending, then cut at each hyphen |
| `queue.pop(0)` | Take the first item off a list, so that you can work through a list that still grows |
| `seen = set()` and `seen.add(x)` | An empty set, and how to put a value in it |

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and 3.14. Put it below the data. `queue` holds the packages still to be checked. The name `_` stands for a value that the program does not need.

```python
import re


def wanted(files):
    """Collect every image, package and web address that the text files mention."""
    images, packages, addresses = [], [], []
    for name, text in files.items():
        for line in text.splitlines():
            image = re.search(r"image:\s*(\S+)", line)
            if image:
                images.append(image[1])
            addresses += [(name, url) for url in re.findall(r"https?://\S+", line)]
            if name == "requirements.txt" and line.strip():
                package, _, version = line.strip().partition("==")
                packages.append((package, version))
    return images, packages, addresses


def gaps(files, packed_images, wheels, needs, target):
    images, packages, addresses = wanted(files)
    found = []
    for image in images:
        if "@sha256:" not in image:
            found.append(f"image {image} has no digest")
        if image not in packed_images:
            found.append(f"image {image} is not packed")
        elif packed_images[image] != target["image"]:
            found.append(f"image {image.split('@')[0]} is for {packed_images[image]}")
    queue, seen = list(packages), set()
    while queue:                                 # follow needs of needs
        package, version = queue.pop(0)
        if package in seen:
            continue
        seen.add(package)
        if not version:
            found.append(f"package {package} has no exact version")
        start = f"{package}-{version}-" if version else f"{package}-"
        match = [w for w in wheels if w.startswith(start)]
        if not match:
            found.append(f"package {package} is not packed")
        for wheel in match:
            _, _, python, _, platform = wheel.removesuffix(".whl").split("-")
            if not (platform == "any" or platform.endswith(target["wheel"])):
                found.append(f"wheel {package} is for another processor")
            if python not in ("py3", target["python"]):
                found.append(f"wheel {package} is for another Python")
        queue += [(extra, "") for extra in needs.get(package, [])]
    return found + [f"{name} calls {url}" for name, url in addresses]


for line in gaps(FILES, IMAGES, WHEELS, WHEEL_NEEDS, TARGET):
    print(line)
```

```text
image registry.example/scheduler is for amd64
image registry.example/metrics:latest has no digest
image registry.example/metrics:latest is not packed
wheel parser is for another processor
package labelkit has no exact version
package daymath has no exact version
package daymath is not packed
install.sh calls https://licence.example/check
settings.ini calls https://tiles.example/v1
```

A correct result has these features.

- **There are nine lines, and digests would have caught none of them.** Every packed file could match its manifest perfectly.
- **The version is compared up to the next hyphen.** Without that hyphen, a request for `2.1` would accept a packed `2.10`.
- **`daymath` appears in no file that a person wrote.** `shiftcal` needs it, so the installer will ask for it. Add it to `requirements.txt` with an exact version, and both of its lines go away.
- **Two problems come from the colleague’s laptop.** The scheduler image and the parser wheel are for its processor.
- **The scanner missed `stats_host = stats.example`.** That is an outside address with no `https://` in front. A scan finds what you taught it to look for. Only an install with the network off finds the rest.
- **The licence check needs the vendor.** You can fetch another wheel in minutes. You cannot make a vendor produce an offline licence file in an hour.

The sound decision is to miss this boat. The bundle cannot be complete without the licence file, and there is no time for a rehearsal. Tell the station today, name the date of the next boat and use the month to rehearse. A reviewer would also ask you to keep the scanner. It runs in a second, so it belongs in the packing step, before the rehearsal and never instead of it.

</details>

## Quiz

1. All files in a bundle match its manifest, yet the offline install asks for a file that is absent. What happened?
   - A. The file was damaged or removed while the disc was in transit
   - B. The packing list never included something the install needs
   - C. The manifest was altered by someone after the last rehearsal

2. An attacker changes a file on the disc and updates the manifest on the same disc. Which check exposes the change?
   - A. Comparing the manifest’s digest with the separate form
   - B. Comparing every file’s digest with the manifest on the disc
   - C. Comparing the number of files with the number of manifest lines

3. You pack Python packages on a laptop for a server with a different processor. What is the safest preparation?
   - A. Copy the laptop’s installed packages, since they already work there
   - B. Include the package names so the server can resolve its own versions
   - C. Download for the server’s platform and install on a matching machine offline

<details>
<summary>Answers and explanations</summary>

1. **B** — A manifest can only describe what was packed. A rehearsal without a network reveals what was left out.
2. **A** — The file and the manifest on the disc now agree with each other. The form holds a value from outside the disc.
3. **C** — Packages can be specific to a processor and Python version. A matching offline machine tests both the choice and the completeness.

</details>

## Interview

Take three minutes. How would you ship a release to a site with no network and one delivery a fortnight? Score one point each for listing dependencies from the install’s needs, rehearsing offline on matching hardware, protecting the manifest by a separate route, rejecting missing, altered and extra files, and recording custody.

## Handoff

Give Rhea the disc, the transfer form, the notes and a one-page rule for rejecting a delivery. Ask her to keep the previous accepted bundle and a data backup on the platform so a rollback needs no flight. The platform’s security owner approves what comes in and what goes out, including logs.

The rejection page can be five lines long: "Copy the disc to the quarantine machine and run nothing. Compare the manifest’s digest with your form. Compare the files with the manifest, then the manifest with the files. Compare the names in the custody log. If any line fails, reject the whole disc, keep it and send us the line that failed."

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**Tools teams use.** These are free to use or part of tools you already have. Their options change, so read the current documentation.

| Job | Tool | What to know |
| --- | --- | --- |
| Ask a product what it needs | `kubeadm config images list` | [Kubernetes](https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/) can print the images its setup will want. Look for a command like this in every product |
| Collect Python packages | [`pip download`](https://pip.pypa.io/en/stable/cli/pip_download/) | Name the target with `--platform` and `--python-version`, together with `--only-binary=:all:`. pip’s documentation advises naming `--implementation` and `--abi` as well |
| Install them offline | [`pip install --no-index --find-links FOLDER`](https://pip.pypa.io/en/stable/cli/pip_install/) | Never asks the internet, so a gap fails at once |
| Move container images | [`docker image save`](https://docs.docker.com/reference/cli/docker/image/save/) or [Skopeo](https://github.com/podman-container-tools/skopeo) | Recent versions of Docker can save one named platform with `--platform`. `skopeo sync` copies a set of images to a folder, such as one on a USB drive |
| Pack a whole application | [Zarf](https://docs.zarf.dev/) | Packs an application for Kubernetes and what it needs into one file. It can also make a list of the software inside, the SBOM from [SEC-07](../SEC-07/README.md) |

**There is a standard for "complete".** Libraries and archives use a format called [BagIt](https://www.rfc-editor.org/rfc/rfc8493.html) to store and move digital collections. A bag is a folder with a manifest. The standard separates two words that people mix up. A bag is **complete** when every listed file is there and every file present is listed. It is **valid** when it is complete and every digest also matches. The worked example checked for both, and now you have names for them that you can use in a contract.

**An old disc can be perfectly genuine.** Suppose someone sends last year’s release again, with its real manifest and real signature. Every check in this lesson passes, and the site installs a flaw that was fixed months ago. The people behind The Update Framework, a design for safe software updates, call this a [rollback attack](https://theupdateframework.io/docs/security/). Compare the release number with the one installed, and put the number on the form.

**Some sites use a one-way device.** A **data diode** is network equipment that lets data travel in one direction only. Files can then arrive without a carrier, and the sender gets no receipt. The manifest and the second route matter just as much.

**Where this lesson’s version breaks.**

- **The bundle outgrows the disc.** A model or a database can be hundreds of gigabytes. Send only what changed since the last accepted bundle, and rehearse from exactly that state.
- **Things expire while nobody is looking.** Licences, certificates and lists of known malware all age offline. Keep a calendar, and send the renewal two deliveries early.
- **Something must come back.** You will want logs. They cross the same wall the other way, so plan the review with [ENV-04](../ENV-04/README.md).

### A real case

In October 2024 researchers at ESET, a security company, [published an analysis](https://www.eset.com/blog/en/research/mind-air-gap-goldenjackal-gooses-government-guardrails/) of a group they call GoldenJackal. The group went after networks that were kept apart from the internet on purpose. One target was a South Asian country’s embassy in Belarus, where ESET first saw the group’s tools in August 2019. Another was a government organization in a European Union country, between May 2022 and March 2024.

**What ESET found.** In the embassy case the thing people carried did the carrying. ESET analyzed a program that waits for USB drives. On an isolated computer it puts facts about that machine on the drive. When the drive returns to an infected computer with internet access, those facts go out and new programs are placed on the drive. On the next visit to the isolated side they run, and nobody has to click anything.

**What ESET infers.** The researchers do not know how the connected computer was first infected. They also never saw the part that put the first program on a drive. A similar tool that the group used later makes them think it probable that this part hid the most recently changed folder, took its name and showed the icon of a folder. A person on the isolated side would then open it by mistake. ESET says as well that another part, which copied files from the isolated computer to the drive, must exist and has not been seen.

Take three things from this. An air gap that a drive crosses every week is a slow connection. If ESET’s inference is right, a person looking at the drive saw only a folder with a familiar name. A comparison from the disc back to the manifest, with hidden files included, is the check that looks for a file nobody listed. And a drive that goes back and forth carries things in both directions. A write-once disc, or a drive that never returns to a connected machine, closes the way back.

### Project task

Build, deliver and refuse an offline release on your own computer. Allow 90 to 120 minutes. You need Python with `venv` and `pip`, which come with most installations. The customer is Fenwick Mine, whose underground control room prints gas alarm reports. The result prepares you for [CAP-04](../CAP-04/README.md), which adds a data upgrade and a support file.

This helper writes small wheels without any network. Save it as `wheels.py`. Each call to `release` makes two packages, and `gasreport` needs `gaslimits`. A wheel is a zip file with three information files inside, and the helper writes them for you. You do not need to follow every line.

```python
"""Write small Python packages by hand. No network, no build tool."""
import base64, hashlib, zipfile
from pathlib import Path


def wheel(folder, name, version, code, needs=()):
    info = f"{name}-{version}.dist-info"
    files = {
        f"{name}.py": code,
        f"{info}/METADATA": f"Metadata-Version: 2.1\nName: {name}\nVersion: {version}\n"
                            + "".join(f"Requires-Dist: {need}\n" for need in needs),
        f"{info}/WHEEL": "Wheel-Version: 1.0\nGenerator: lab\n"
                         "Root-Is-Purelib: true\nTag: py3-none-any\n",
    }
    record = []
    Path(folder).mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(Path(folder) / f"{name}-{version}-py3-none-any.whl", "w") as out:
        for path, text in files.items():
            value = base64.urlsafe_b64encode(hashlib.sha256(text.encode()).digest())
            record.append(f"{path},sha256={value.decode().rstrip('=')},{len(text.encode())}")
            out.writestr(path, text)
        out.writestr(f"{info}/RECORD", "\n".join(record + [f"{info}/RECORD,,"]) + "\n")


def release(folder, version, limit):
    wheel(folder, "gaslimits", version, f"LIMIT = {limit}\n")
    wheel(folder, "gasreport", version, needs=[f"gaslimits=={version}"], code=(
        "from gaslimits import LIMIT\n"
        "if __name__ == '__main__':\n"
        f"    print('gasreport {version}, alarm above', LIMIT)\n"))
```

To use it, write a second file beside it with `from wheels import release` and `release("r1/wheels", "1.4", 20)`. Your own code can reuse `digest`, `files`, `pack` and `receive` from the worked example. Three more pieces help.

| Code | What it means |
| --- | --- |
| `import shutil` and `shutil.copytree("r2", "copy1")` | Copy a whole folder to a new one |
| `line.split("  ", 1)` | Cut a line of `SHA256SUMS` at the two spaces into digest and name |
| `int(t[:2]) * 60 + int(t[3:])` | Turn a time such as `07:10` into minutes since midnight. `t[:2]` is the first two characters and `t[3:]` is everything after the colon |

1. **Build the basic version.** Make release 1.4 in `r1/wheels` with a limit of 20, and release 1.10 in `r2/wheels` with a limit of 25. Create a clean **virtual environment**, a folder with its own Python and its own packages, with `python3 -m venv far`. It plays the control room. Remove the `gaslimits` wheel from a copy of `r1`, and install from that copy with `far/bin/python -m pip install --no-index --find-links COPY/wheels gasreport`. On Windows the program is `far\Scripts\python`.
   **Check.** The first install fails and names the missing package, `gaslimits==1.4`. From the full `r1` it succeeds, and `far/bin/python -m gasreport` prints `gasreport 1.4, alarm above 20`.
2. **Extend it with a delivery check.** Write `pack` and `receive`. Add an `install.md` and a file named `RELEASE` that holds the release number. Write the manifest as `SHA256SUMS`, in the format shown above. Use `path.write_bytes(text.encode())`, because `write_text` on Windows ends each line with an extra character that older versions of `sha256sum` cannot read. Print its digest as your transfer form. Then damage five copies of `r2`: change a file, delete one, add one, add one and rewrite the manifest to include it, and leave the last one alone.
   **Check.** The untouched copy is accepted. The next three are rejected with the name of the file. The rewritten one is rejected because its manifest differs from the form. `sha256sum -c`, or the PowerShell loop, reports the changed file and the missing one as `FAILED`. It says nothing about the added one.
3. **Harden it against an old disc and a gap.** Make `receive` refuse a release that is not newer than the installed one, comparing the numbers as in ENV-05. Then write a custody log. Each line has the holder, who gave them the disc, the place, a start time and an end time. Report a line whose giver is not the holder on the line before, and any gap of more than 30 minutes between the end of one line and the start of the next.
   **Check.** With 1.10 installed, the genuine `r1` passes every digest check and is refused as older. A line that ends at 07:10, followed by one that starts at 09:00, is reported as a gap of 110 minutes. Install `gasreport==1.10` from `r2`, then go back with `gasreport==1.4` from the `r1` you kept. Name the version each time. If you ask only for `gasreport`, pip finds 1.4 already installed and changes nothing. Both work with no network. Say in one sentence why going back is a decision that somebody makes and an accepted old disc is a hole.

The task was run on Windows 11 and on Linux. It has not been tried on a Mac.

### Keep learning

- [Offline GitLab](https://docs.gitlab.com/topics/offline/quick_start_guide/). A real product’s instructions for a site with no internet. Count the places where it needs something that a connected install would fetch. Suits an Intermediate reader.
- [Secure installs with pip](https://pip.pypa.io/en/stable/topics/secure-installs/). How to put digests in `requirements.txt` so that pip itself refuses a changed package. Suits an Intermediate reader.
- [BagIt, RFC 8493](https://www.rfc-editor.org/rfc/rfc8493.html). Read sections 1 to 3. A short, clear standard for carrying files with a manifest. Suits an Intermediate reader.
- [Getting started with Zarf](https://docs.zarf.dev/getting-started/). Build a package on a connected machine and install it on one without. Needs some Kubernetes. Suits an Advanced reader.
- [The Update Framework, security](https://theupdateframework.io/docs/security/). A list of the ways an update can be attacked, in plain sentences. Ask of each one whether your disc is safe from it. Suits an Advanced reader.

## Sources

- [pip download](https://pip.pypa.io/en/stable/cli/pip_download/) explains that platform options default to the current system and how to name another one. [pip install](https://pip.pypa.io/en/stable/cli/pip_install/) documents `--no-index` and `--find-links`.
- [Cosign README, air-gapped verification](https://github.com/sigstore/cosign/blob/main/README.md#verify-a-container-in-an-air-gapped-environment) lists what must be available locally to verify an image without a network, including a trusted root file you keep current yourself.
- [NIST SP 800-53 Rev. 5, control MP-5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf) covers accountability, documentation and authorized people when media is transported. The customer’s security team decides whether the control applies to them.
- [Zarf README](https://github.com/zarf-dev/zarf/blob/main/README.md) shows an open-source tool that packs an application’s dependencies into one file for a disconnected install. The platform and court are fictional.
- [Docker image save](https://docs.docker.com/reference/cli/docker/image/save/) documents the `--platform` option, and the [Skopeo README](https://github.com/podman-container-tools/skopeo/blob/main/README.md) describes syncing images to a folder for air-gapped use.
- [The wheel format](https://packaging.python.org/en/latest/specifications/binary-distribution-format/) defines the file name and the three information files that the project’s helper writes.
- [PowerShell Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash) states that SHA-256 is the default.
- [NIST’s definition of a data diode](https://csrc.nist.gov/glossary/term/data_diode) comes from SP 800-82 Rev. 3.
- [ESET Research on GoldenJackal](https://www.eset.com/blog/en/research/mind-air-gap-goldenjackal-gooses-government-guardrails/), 7 October 2024, is the source for the real case.

---

[← Versions, upgrades and compatibility](../ENV-05/README.md) · [Customer environments](../../topics/ENV.md) · [Choose another topic →](../../README.md#learn-by-topic)
