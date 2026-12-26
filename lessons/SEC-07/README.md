# SEC-07 · Software supply chain evidence

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 7 of 8

**50 minutes** · Advanced · Python 3.10+ for the example · Builds on [SEC-04](../SEC-04/README.md), [ENG-08](../ENG-08/README.md)

**Goal.** Check a delivered file against its digest and inventory, then decide whether a reported vulnerability affects this deployment.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is marked Advanced because it joins several kinds of evidence. Every new term is still explained from the beginning. You need no background in cryptography. Every person, company, component and flaw here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Explain why a credential that leaked must be revoked, and why its holder can act as its owner. [SEC-04](../SEC-04/README.md#key-idea) teaches this.
- Compare a result with an expected answer that was written down independently. [ENG-08](../ENG-08/README.md#key-idea) teaches this.
- Read a short Python program that uses dictionaries, tuples and functions. Chapter 5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) covers the data types.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Digest.** A short fingerprint computed from every byte of a file. Change one byte and the digest changes. Taught in [OPS-02](../OPS-02/README.md).
- **Signature.** Proof that the holder of a certain key, or a certain signed-in identity, signed one exact digest. It says nothing about whether they reviewed the file. New in this lesson.
- **Build system.** The service that turns source code into the file a customer installs.
- **Provenance.** A signed statement by the build system about which source and settings produced a file. New in this lesson.
- **Component.** A ready-made part inside a program, often a library written by someone else.
- **SBOM.** Short for software bill of materials. A list of the components inside one release, with their versions. New in this lesson.
- **Vulnerability.** A flaw that someone could use to make a program do harm. New in this lesson.
- **Triage.** Deciding quickly which reports matter here, and in what order. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A supplier’s signing key was copied by an intruder last week. Today a file arrives with a correct signature from that key. What does the signature prove?</summary>

Only that someone who holds the key signed the file. That could be the supplier or the intruder. The supplier must revoke the key and you must stop trusting it. If this felt new, reread the [key idea in SEC-04](../SEC-04/README.md#key-idea).

</details>

<details>
<summary>2. A program prints "42" and its own test says the answer should be 42, because the test copied the program’s output. Is that good evidence?</summary>

No. The expected answer came from the thing being checked, so both can be wrong together. Good evidence compares with an answer fixed separately, before the check. If you missed this, reread the [key idea in ENG-08](../ENG-08/README.md#key-idea). This lesson uses the same rule for files.

</details>

**Pick your path.** New to release checks: read in order. Already verify digests or signatures: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A software release passes through many hands before it reaches a customer. **Supply chain evidence** is the set of records that lets the customer check what arrived, who vouched for it, how it was made and what is inside. Trouble starts when somebody uses one record to answer another record’s question.

Picture a jar of jam. An unbroken seal suggests that nobody opened it since it was sealed. The signed label names a cook. The kitchen log says how it was made. Only the ingredient list warns a guest with a nut allergy.

In software, a **digest** is a short value computed from every byte of a file. Matching digests show equal bytes and nothing about where they came from. A **signature** binds a digest to a key or an identity. **Provenance** is a statement about how the file was produced, signed by the build system. A **software bill of materials**, or SBOM, is an inventory of the components inside.

| Jam jar | Software record | The question it answers |
| --- | --- | --- |
| Unbroken seal | Digest | Are these the bytes that someone recorded? |
| Signed label | Signature | Which key or identity signed these bytes? |
| Kitchen log | Provenance | Where and how was the file made? |
| Ingredient list | SBOM | What is inside? |

A signature deserves one more sentence, because the word misleads. It has nothing to do with handwriting. The supplier keeps a **private key**, a secret number, and publishes a matching **public key**. The private key produces a signature for one digest. Anyone with the public key can check that signature, and nobody can produce a new one without the private key.

**Why a customer cares.** A customer who installs your release runs your code, and the code of everyone you borrowed from, inside their own network. When a flaw in a popular library makes the news, their first question is "do we have it, and does it matter here?". A team with these records answers the same day. A team without them starts opening files.

## Scenario

A port authority is about to install gate-scheduler 2.3, which books trucks through its container gates. Imani reviews every release before it reaches a server. She receives the program, a digest, a signature, a provenance statement and an SBOM. Your project lead says "It’s signed, so it’s secure."

That morning a flaw is announced in xmlkit, an XML library, and the SBOM lists xmlkit. Imani needs two answers. Is this the file we agreed to install, and does the flaw affect our gates?

XML is a text format for exchanging data between programs. A **library** is code written once and reused inside many programs. The port never chose xmlkit. It arrived inside the scheduler, as an ingredient does in a jar.

The gates open at six tomorrow. Refusing a good release leaves the port on old software. Accepting a bad one puts unknown code between trucks and cranes. Success is a decision that Imani can explain line by line, with a record she can reopen when something changes.

### How it works

#### Step 1. Know what each record can and cannot show

| Record | What a successful check shows | What stays open |
| --- | --- | --- |
| Digest | These bytes equal the bytes someone recorded | Who recorded them, and whether the code is safe |
| Signature | The holder of a trusted key or identity signed this digest | Whether the signer reviewed the code or lost control of the key |
| Provenance | A build system you trust says it made this file from this source with these settings | Whether the source is harmless, or the build system was compromised |
| SBOM | The producer lists these components and versions | Whether the list is complete, and which flaws matter here |

Read the last column aloud to anyone who says "it’s signed, so it’s secure".

#### Step 2. Agree on the expected values before anything is delivered

Every row depends on something trusted beforehand. A digest needs a separate route, because someone who can swap the file on a download page can swap the digest beside it. A signature needs the right public key or signer identity. Provenance needs a list of accepted builders and expected values.

```mermaid
sequenceDiagram
    participant B as Build system
    participant S as Supplier
    participant I as Imani
    I->>S: Agree signer, builder and source in advance
    B->>S: Publish file, signature, provenance and SBOM
    S->>I: Download the release
    I->>I: Check signature and digest
    I->>I: Compare provenance with agreed values
    I->>I: Match SBOM to digest and triage flaws
```

The diagram shows the build system, the supplier and Imani. Before any delivery, Imani and the supplier agree on the signer, the builder and the source. Later the build system publishes the file with its signature, provenance and SBOM. Imani downloads the release and makes three checks: the signature and digest, the provenance against the agreed values, and the SBOM against the digest, followed by a look at reported flaws.

Without the first step, agreed before any delivery, Imani could only confirm that the records match each other.

#### Step 3. Tie every record to the same file

Four records are useful only if all four describe the file in front of you. The digest is the thread that ties them together. The signature covers a digest. The provenance names a digest. The SBOM should name one too. Compute the digest of the file yourself, then check that every record names that same value.

#### Step 4. Separate "present" from "affected"

A vulnerability report names a component and the versions that contain the flaw. It cannot know how your customer uses it. Work through the questions in order.

```mermaid
flowchart TD
    A[Flaw reported in a component] --> B{Listed in the SBOM?}
    B -->|No| C[Confirm the list is complete]
    B -->|Yes| D{Version already fixed?}
    D -->|Yes| E[Fixed]
    D -->|No| F{Feature it needs is on?}
    F -->|Yes| G[Affected]
    F -->|No| H[Not affected in this configuration]
    F -->|Unknown| I[Under investigation]
```

The diagram starts with a flaw reported in a component. If the SBOM does not list the component, confirm that the list is complete before you relax. If it does, compare versions. A version that contains the fix ends the matter. Otherwise ask whether the feature the attack needs is switched on here. Yes means affected. A confirmed no means not affected in this configuration. If nobody knows, the honest status is "under investigation".

"Not affected" is a statement about today’s settings. Write the setting beside it, so that the answer can be reopened when the setting changes.

## Worked example

Imani has already checked the signature and provenance with a dedicated tool, which Python’s standard library does not replace. This example covers the digest, the inventory and the triage. All components and flaws are invented.

**1. Match the file.** She computes the digest of the download and compares it with the value she received earlier by a separate route. They match, so these are the agreed bytes. Changing one character, 2.3 to 2.4, gives a different digest and a rejection.

**2. Match the inventory.** The SBOM names the digest of the file it describes. She checks that link first, because an accurate list for another build is useless here.

**3. Read the xmlkit report.** The flaw is fixed in 2.4.1 and the release contains 2.3.0. An attack needs an XML upload, and the gates have that feature turned off. The recorded answer is "not affected in this configuration". The flawed code is still present, so the update stays on the list.

**4. Read the tlskit report.** The fix is in 1.9.0 and the release contains 1.8.4. The flaw needs outbound encrypted connections, which the gates use every day. This one is affected and needs an owner and a patch date.

Put the two reports side by side and follow the flowchart again. Cover the last column and predict it.

| Question | xmlkit | tlskit |
| --- | --- | --- |
| Listed in the SBOM? | Yes, 2.3.0 | Yes, 1.8.4 |
| Fixed version present? | No, the fix is in 2.4.1 | No, the fix is in 1.9.0 |
| Feature the attack needs | XML upload | Outbound encrypted connections |
| Is that feature on here? | No | Yes |
| Status | Not affected in this configuration | Affected |

The program stores a version as a **tuple**, a fixed group of numbers such as `(2, 3, 0)`. Python compares tuples from left to right. `(2, 3, 0)` is less than `(2, 4, 1)`, because the first numbers are equal and 3 is less than 4. Text would mislead you here. As text, "1.10.0" sorts before "1.9.0", because the character 1 comes before the character 9.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `b"gate-scheduler 2.3"` | The `b` marks **bytes**, the raw form in which a file is stored |
| `sha256(data).hexdigest()` | The SHA-256 digest of those bytes, as text |
| `inventory["components"].get(name)` | Look inside a dictionary that sits in another one. The result is `None` when the name is missing |
| `"affected" if exposed else "not affected..."` | One value or the other, depending on whether `exposed` is true |
| `release.replace(b"2.3", b"2.4")` | A copy of the bytes with one part changed |
| `{**sbom, "subject": digest(changed)}` | A copy of `sbom` in which `subject` has a new value |
| `.startswith("reject")` | True when the text begins with that word |
| `triage(*flaw, sbom, features)` | The star hands over the three values in `flaw` as three separate inputs |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-07`.

<!-- run-example -->
```python
from hashlib import sha256

def digest(data):
    return sha256(data).hexdigest()

release = b"gate-scheduler 2.3 program bytes"
pinned = digest(release)          # Imani received this by a separate route
sbom = {"subject": pinned, "components": {"xmlkit": (2, 3, 0), "tlskit": (1, 8, 4)}}
features = {"xml_upload": False, "outbound_tls": True}

def accept(data, expected, inventory):
    if digest(data) != expected:
        return "reject: bytes differ from the pinned digest"
    if inventory["subject"] != expected:
        return "reject: inventory describes another file"
    return "bytes and inventory match"

def triage(name, fixed_in, needs, inventory, features):
    version = inventory["components"].get(name)
    if version is None:
        return "not listed, confirm the inventory is complete"
    if version >= fixed_in:
        return "fixed version present"
    exposed = features.get(needs)
    if exposed is None:
        return "under investigation"
    return "affected" if exposed else "not affected in this configuration"

changed = release.replace(b"2.3", b"2.4")
print(accept(release, pinned, sbom))
print(accept(changed, pinned, sbom))
assert accept(changed, digest(changed), {**sbom, "subject": digest(changed)}).startswith("bytes")
assert accept(release, pinned, {**sbom, "subject": digest(changed)}).startswith("reject")

flaw = ("xmlkit", (2, 4, 1), "xml_upload")
print("xmlkit:", triage(*flaw, sbom, features))
print("tlskit:", triage("tlskit", (1, 9, 0), "outbound_tls", sbom, features))
assert triage(*flaw, sbom, {"xml_upload": True}) == "affected"
assert triage(*flaw, sbom, {}) == "under investigation"
```

```text
bytes and inventory match
reject: bytes differ from the pinned digest
xmlkit: not affected in this configuration
tlskit: affected
```

</details>

In the first assertion the changed file passes, because its digest and inventory were replaced too. One attacker can write a whole set of records that agree. That is why the pinned value has to arrive by another route.

**5. Record the answer in a standard shape.** A **VEX** statement, short for Vulnerability Exploitability eXchange, gives this answer a standard shape. It records a product, a flaw and a status of not affected, affected, fixed or under investigation. OpenVEX, an open format for these statements, requires a "not affected" entry to say why. For the port, the xmlkit entry says not affected, because the upload feature that reaches the flawed code is off.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reading the digest from the same page as the file | Whoever swaps the file swaps the digest too, and they match | Get the digest or the signer’s key by a separate route, in advance |
| Treating a valid signature as a security review | Signed code can still contain flaws, or come from the wrong branch | Check the provenance and the SBOM for their own questions |
| Accepting an SBOM without checking which file it describes | You triage flaws against another build’s ingredients | Compare the digest named in the SBOM with the file |
| Marking every listed flaw as urgent | The team patches unreachable code first and misses the one that matters | Ask whether this deployment uses the feature the attack needs |
| Recording "not affected" without the reason | Someone turns the feature on next month and nobody looks again | Write the setting the answer depends on, and tell its owner |

## Field case

### A valid signature on a build from the wrong branch

A veterinary clinic group receives version 5.2 of its appointment system. The digest matches and the signature verifies against the supplier’s key. Before the administrator installs it, you compare the provenance with the values agreed at contract time.

| Field | Agreed value | Value in the provenance |
| --- | --- | --- |
| Builder | Supplier’s hosted build service | Supplier’s hosted build service |
| Source repository | appointments | appointments |
| Source reference | Tag v5.2 | Branch trial-reminders |
| File digest | Same as delivered file | Same as delivered file |

Nobody attacked anything. A supplier engineer started a release build from an experimental branch and the pipeline signed the result. The signature truthfully says that this supplier signed this file. The provenance truthfully names the branch. Only the comparison with an agreed value reveals the problem.

A signature check alone would have put trial code into 14 clinics. Hold the release, send the supplier the mismatched row and ask for a build from the tag. A tag can be moved, so agree the exact commit too.

**A corrected file arrives.** An hour later the supplier sends a new build. Its signature verifies and the provenance shows tag v5.2. The SBOM is the one from the morning. Can the clinics install?

<details>
<summary>Check what the inventory describes</summary>

Hold for one more record. The rebuilt file has a different digest, and the morning’s SBOM names the old one. It describes the trial build, which may contain different components. Ask for an SBOM generated from the new build and confirm that it names the new digest. The joint SBOM guidance led by CISA likewise expects a new SBOM for each new build or release.

</details>

## Practice

### 1. Basic · A digest on the download page

A supplier’s download page shows a file and its digest. You compute the digest and it matches. What have you learned, and what would make the check stronger?

<details>
<summary>Check your answer</summary>

The download matches what the page currently describes, so it was not damaged in transfer. Anyone able to change the page could have replaced both items. Get the digest by a separate route, or verify a signature against a key you confirmed earlier.

</details>

### 2. Intermediate · Triage a second port

A second port installs the same file. It accepts XML uploads from shipping lines. Its team cannot say whether outbound encrypted connections are in use.

1. Predict the status of both flaws for this port.
2. Save the example in an empty folder and call `triage` with a features dictionary that reflects these facts. Leave unknown items out of the dictionary.
3. Write one line per flaw for the port’s security lead, with a status, a reason and a next action.

<details>
<summary>Check your work</summary>

With `{"xml_upload": True}`, xmlkit is `affected` and tlskit is `under investigation`. A good note reads "xmlkit 2.3.0 is affected because uploads are on. Turn uploads off or restrict them today, and install the fixed build when it is available. tlskit 1.8.4 is under investigation. The network team confirms outbound connections by Thursday."

The file is the same as at the first port, but the deployment differs. If you reported tlskit as not affected, check whether you entered `False` for something nobody had confirmed.

</details>

### 3. Advanced · Build a release gate that explains itself

Allow 45 to 60 minutes. Use only the Python standard library. The port now receives a release every week, and Imani wants the same checks done the same way each time. Build a gate that compares a delivery with an agreed policy, lists every reason for its decision, and knows which earlier answers to reopen when a setting changes.

The gate does not verify cryptography. It receives the result of a real tool: which signer was verified, and for which digest. A delivery with no verified signature has `None` there.

Copy this starter code into a new file.

You can use `make` without following every line. These pieces explain it.

| Code | What it means |
| --- | --- |
| `def make(data=..., **changes):` | `data` has a value unless the caller gives one. `**changes` collects any other named inputs into a dictionary |
| `path.partition("__")` | Cut the text at the first `__`. The result is the part before it, the `__` itself and the part after |
| `good[part][field] = value` | Change one field in a dictionary that sits inside `good` |
| `{"release"}` | A **set**, a collection that holds each value once |

```python
from hashlib import sha256


def digest(data):
    return sha256(data).hexdigest()


POLICY = {                          # agreed with the supplier before any delivery
    "signer": "release@supplier.example",
    "builder": "hosted-build",
    "repository": "gate-scheduler",
    "ref": "refs/tags/v2.4",
    "commit": "c4f1",
    "parameters": {"profile": {"release"}},   # allowed build settings and values
}


def make(data=b"gate-scheduler 2.4", **changes):
    """Build one synthetic delivery. A change overrides the good value."""
    d = digest(data)
    good = {"data": data,
            "signature": {"signer": "release@supplier.example", "digest": d},
            "provenance": {"builder": "hosted-build", "repository": "gate-scheduler",
                           "ref": "refs/tags/v2.4", "commit": "c4f1",
                           "parameters": {"profile": "release"}, "digest": d},
            "sbom": {"subject": d, "components": {"xmlkit": "2.4.1", "tlskit": "1.9.0"},
                     "unknown": []}}
    for path, value in changes.items():
        part, _, field = path.partition("__")
        if field:
            good[part][field] = value
        else:
            good[part] = value
    return good


DELIVERIES = {
    "A": make(),
    "B": make(provenance__commit="9a02"),
    "C": make(sbom__subject=digest(b"gate-scheduler 2.4 first build")),
    "D": make(provenance__parameters={"profile": "release", "extra_script": "on"}),
    "E": make(sbom__components={"xmlkit": "2.4.1", "tlskit": None},
              sbom__unknown=["tlskit version"]),
    "F": make(signature=None, provenance__commit="9a02"),
}
```

`make()` builds a good delivery. A name such as `provenance__commit` replaces one value inside one record. The six deliveries A to F differ in one or two values.

**Build this.**

1. `gate(delivery, policy)` returns a decision and a list of reasons. Reject when any check fails: no verified signature, a signature for another file or signer, provenance that names another file or a value that differs from the policy, a build setting nobody agreed to, or an SBOM for another file. Hold when the only problem is something the supplier openly states as unknown. Accept otherwise. Report every reason, not only the first.
2. Predict the decision for A to F on paper, then run the gate.
3. `assess(flaw, components, settings)` returns a status and the name of the setting it depends on, if any. "Affected" depends on a setting as much as "not affected" does. A flaw is a tuple of component, fixed version and needed setting. Versions are text here, so convert them before you compare. A setting that nobody has confirmed gives "under investigation".
4. `reopened(records, changed_setting)` returns the flaws whose recorded answer relied on a setting that has just changed.
5. Assess these four flaws against components xmlkit 2.3.0, tlskit 1.8.4 and logkit 4.0.0, with XML upload off, outbound connections on and remote logging unknown: xmlkit fixed in 2.4.1 and needing XML upload, tlskit fixed in 1.9.0 and needing outbound connections, logkit fixed in 4.0.0, and logkit fixed in 4.1.0, both needing remote logging. Then turn XML upload on.

Hand in the program, its output and one sentence for the supplier about each rejected delivery.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the starter code.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `elif` | Short for "else, if". It is tested only when the conditions above it were false |
| `blocks += [... for f in FIELDS if ...]` | Build a list from the fields that pass the test, then add its items to `blocks` |
| `f"{f} is {provenance.get(f)}"` | An **f-string**. Python replaces each part in braces with its value |
| `provenance.get("parameters", {}).items()` | Each setting with its value, or nothing when there are no settings |
| `("hold", holds) if holds else ("accept", [])` | One pair or the other. An empty list counts as false |
| `tuple(int(part) for part in text.split("."))` | Cut `"2.4.1"` at the dots, turn each part into a number and collect them as `(2, 4, 1)` |
| `{name: assess(...) for name, flaw in flaws.items()}` | Build a dictionary with one answer for each flaw |
| `for name, (_, depends_on) in records.items()` | Name the parts of each answer. The underscore marks one the program does not use |

```python
FIELDS = ("builder", "repository", "ref", "commit")


def gate(delivery, policy):
    """Return (decision, reasons). Any failed check blocks. A stated unknown holds."""
    actual = digest(delivery["data"])
    blocks, holds = [], []

    signature = delivery.get("signature")
    if signature is None:
        blocks.append("no verified signature")
    elif signature["digest"] != actual or signature["signer"] != policy["signer"]:
        blocks.append("signature is for another file or signer")

    provenance = delivery.get("provenance")
    if provenance is None:
        blocks.append("no provenance")
    else:
        if provenance["digest"] != actual:
            blocks.append("provenance describes another file")
        blocks += [f"{f} is {provenance.get(f)}, agreed {policy[f]}"
                   for f in FIELDS if provenance.get(f) != policy[f]]
        for name, value in provenance.get("parameters", {}).items():
            if value not in policy["parameters"].get(name, set()):
                blocks.append(f"build setting {name}={value} was not agreed")

    sbom = delivery.get("sbom")
    if sbom is None:
        blocks.append("no inventory")
    elif sbom["subject"] != actual:
        blocks.append("inventory describes another file")
    else:
        holds += [f"supplier must state {item}" for item in sbom["unknown"]]

    if blocks:
        return "reject", blocks
    return ("hold", holds) if holds else ("accept", [])


def version(text):
    return tuple(int(part) for part in text.split("."))


def assess(flaw, components, settings):
    """Return (status, the setting the answer depends on or None)."""
    name, fixed_in, needs = flaw
    if name not in components:
        return "not listed", None
    if components[name] is None:
        return "under investigation", None
    if version(components[name]) >= version(fixed_in):
        return "fixed", None
    if settings.get(needs) is None:
        return "under investigation", needs
    return ("affected" if settings[needs] else "not affected"), needs


def reopened(records, changed_setting):
    """Names of flaws whose recorded answer relied on a setting that just changed."""
    return [name for name, (_, depends_on) in records.items() if depends_on == changed_setting]


for name, delivery in DELIVERIES.items():
    decision, reasons = gate(delivery, POLICY)
    print(name, decision, reasons)

installed = {"xmlkit": "2.3.0", "tlskit": "1.8.4", "logkit": "4.0.0"}
settings = {"xml_upload": False, "outbound_tls": True}
flaws = {"flaw-1": ("xmlkit", "2.4.1", "xml_upload"),
         "flaw-2": ("tlskit", "1.9.0", "outbound_tls"),
         "flaw-3": ("logkit", "4.0.0", "remote_logging"),
         "flaw-4": ("logkit", "4.1.0", "remote_logging")}
records = {name: assess(flaw, installed, settings) for name, flaw in flaws.items()}
for name, answer in records.items():
    print(name, *answer)
print("xml_upload turned on, reopen:", reopened(records, "xml_upload"))
settings["xml_upload"] = True
print("flaw-1 is now", assess(flaws["flaw-1"], installed, settings)[0])
assert version("1.10.0") > version("1.9.0") and "1.10.0" < "1.9.0"
```

```text
A accept []
B reject ['commit is 9a02, agreed c4f1']
C reject ['inventory describes another file']
D reject ['build setting extra_script=on was not agreed']
E hold ['supplier must state tlskit version']
F reject ['no verified signature', 'commit is 9a02, agreed c4f1']
flaw-1 not affected xml_upload
flaw-2 affected outbound_tls
flaw-3 fixed None
flaw-4 under investigation remote_logging
xml_upload turned on, reopen: ['flaw-1']
flaw-1 is now affected
```

A correct result has these features.

- **A is accepted.** Without one success, a gate that refuses everything would look perfect.
- **B is a signed file from the wrong commit.** The tag is right and the commit differs, which is what a moved tag looks like. The signature check alone would have passed it.
- **C has the inventory of an earlier build.** Its contents may be accurate for that build. The digest shows that it describes something else.
- **D carries a build setting nobody agreed to.** The gate refuses names it does not recognize. The SLSA specification recommends the same, because an unexpected setting is a way to change what gets built.
- **E is held.** The supplier admits that one version is unknown. That honesty is useful, so the gate asks a question instead of accusing anyone.
- **F shows two reasons.** A gate that stops at the first one costs the supplier a second round trip.
- **Turning on XML upload reopens flaw-1 only.** Its recorded answer named that setting. The others never depended on it. Turning outbound connections off would reopen flaw-2 in the same way.

A reviewer would also check that a missing setting is treated as unknown and never as off, and that `1.10.0` counts as newer than `1.9.0`. The last line of the solution tests the second point.

</details>

## Quiz

1. A release has a valid signature from the supplier’s key. Which conclusion follows?
   - A. The code was reviewed and contains no known flaws
   - B. The file was built from the approved source branch
   - C. Someone holding that key signed exactly these bytes

2. An SBOM lists a component version with a known flaw. The flaw needs a feature that the customer has confirmed is off. What should you record?
   - A. Not affected, with the reason and the setting it depends on
   - B. Affected, because the vulnerable version appears in the inventory
   - C. Fixed, because the attack cannot succeed in this deployment today

3. A supplier rebuilds a release after a mistake and sends last week’s SBOM with it. How can you tell they do not belong together?
   - A. The SBOM lists fewer components than the supplier’s last release
   - B. The SBOM names a digest that differs from the new file
   - C. The signature on the rebuilt file fails to verify with their key

<details>
<summary>Answers and explanations</summary>

1. **C** — A signature binds a key to a digest. Review quality and source branch need other evidence, and a stolen key signs just as well.
2. **A** — The vulnerable version is present and unreachable. The status holds only while the setting stays off, so record that condition.
3. **B** — The digest identifies the exact file an inventory describes. A release can drop components for good reasons, and the signature covers the new file alone.

</details>

## Interview

Take three minutes. A customer says “You signed it, so why do we need an SBOM?” Score one point each for stating what the signature proves, giving a question that only an inventory answers, explaining how provenance differs from both, naming something that must be trusted in advance and admitting one limit of the SBOM.

## Handoff

Give the port a record with the file digest, the signer, the builder and source values, the SBOM name and a status for each reported flaw. Imani owns acceptance. Turning on XML upload reopens the xmlkit answer, so operations must tell her first.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Computing a digest by hand.** You do not need Python for one file. On Linux use `sha256sum file`, on macOS `shasum -a 256 file`, and in PowerShell on Windows `Get-FileHash file`, which uses SHA-256 unless you say otherwise. Compare the whole value, and let a program do it when you can. People tend to check the first few characters.

**Signing with an identity instead of a key.** A long-lived private key is a secret, and SEC-04 showed how secrets leak. Newer tools can sign with a short-lived certificate tied to a sign-in instead. The person checking then states two expected values: the signer’s identity, and the **issuer**, the identity provider that confirmed it ([SEC-02](../SEC-02/README.md) teaches issuers). Checking the identity without the issuer is a mistake, because another provider could vouch for the same name.

**Tools teams use.** All of these are open source. Their commands and formats change, so follow the current documentation.

| Job | Tools to look at | What to know |
| --- | --- | --- |
| Sign and verify | [Cosign](https://docs.sigstore.dev/cosign/verifying/verify/), part of the Sigstore project | Verifies with a public key, or with an expected identity and issuer |
| Produce provenance | Build platforms that follow [SLSA](https://slsa.dev/spec/v1.2/), such as [GitHub artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) | An **attestation** is a signed statement about a file. Provenance is one kind |
| Create an SBOM | [Syft](https://github.com/anchore/syft) | Reads a folder, an archive or a container image and writes the CycloneDX or SPDX format |
| Match an SBOM to known flaws | [Grype](https://github.com/anchore/grype) | Accepts an SBOM as input and can apply OpenVEX statements to its results |

CycloneDX and SPDX are the two widely used SBOM formats. Ask the customer which one their tools read.

**When a component is not on the list.** An SBOM is written by a tool, and tools miss things: code copied into the source by hand, a file downloaded during installation, a library compiled into another one. The 2026 joint guidance led by CISA expects authors to state plainly what they do not know. Treat an SBOM that claims to know everything with some curiosity.

**Which flaw first?** A scan of a real product can report hundreds of entries. Teams sort them by three questions: is the feature reachable here, is the flaw already being used in real attacks, and how bad would it be? For the second question there is a public list of flaws known to be exploited, called KEV, and a public score that estimates the chance of exploitation, called EPSS. Grype can use both.

**Where this lesson’s version breaks.**

- **The gate runs once, and flaws arrive daily.** A release that was clean on Monday can be affected on Thursday with no byte changed. Keep the SBOM of every installed release and match it again each day.
- **A person cannot check every download.** Teams put the gate into the deployment system, so that an unverified file cannot start. Rehearse the emergency route too, with a named approver and an expiry.
- **The build system becomes the target.** Every record here is produced by it. The SLSA specification says plainly that even its highest build level, Build L3, does not cover a compromise of the build platform itself.

### A real case

Codecov makes a tool that measures how much of a program its tests exercise. In 2021 customers ran its upload script inside their build systems, often by downloading it fresh each time. According to the company’s [security update](https://about.codecov.io/security-update/) and its [post-mortem](https://about.codecov.io/apr-2021-post-mortem/), an intruder obtained a storage credential from a layer of one of Codecov’s public container images. With it, the intruder changed the script at the place customers downloaded it from. Between 31 January and 1 April 2021 there were 108 periods in which the script was altered. The altered version sent the settings of the customer’s build environment, which can include passwords and keys, to an outside server.

The discovery is the part to remember. On 1 April a customer computed the digest of the downloaded script and compared it with the digest published on GitHub. The two differed, and the customer reported it. The file was served from one place and the digest was published in another, so changing the first did not change the second. That is the separate route from step 2.

The company revoked the credential, changed its other keys and rebuilt its public images. It also wrote that the script had always offered a way to check its digest, and that the instructions had not been documented well enough.

Take three things from this. A published digest protects only the people who compare it. A check is worth building into the pipeline, so that it happens on every download. And a leaked secret, the subject of [SEC-04](../SEC-04/README.md), was the first step of a supply chain attack.

### Project task

Produce and check a full set of release records for a small tool of your own. Allow 60 to 90 minutes. You need Python, and the zip support that ships with it. The work prepares you for [CAP-04](../CAP-04/README.md), a release bundle that a customer checks without you.

The tool is a label printer for a fictional parcel office called Osier Post. It has a `__main__.py` and two small modules. Give `__main__.py` and one module a `VERSION` value, and leave it out of the other module on purpose. Python can run a zip file that contains a `__main__.py`.

1. **Build the basic version.** Write a build script that packs the three files into one archive and prints its SHA-256 digest. Sort the file names and give every entry the same fixed date, so that the same source gives the same bytes each time you build on your machine. Python’s `zipfile.ZipInfo` lets you set the date. A build on another operating system can still differ, because the zip format records which kind of system made it.
   **Check.** Two builds of the same source have equal digests, and the archive runs. Change one character in a module and the digest changes.
2. **Extend it with an inventory.** Write a second script that opens the archive and lists each of the three files with its version and its own digest. Read the version from the text of the file, without running it. Store the archive’s digest as the subject. Write `unknown` where a version is missing. Then write a `verify` script that takes the archive, the inventory and a digest you copied down separately.
   **Check.** The correct set is accepted. A rebuilt archive with the old inventory is rejected, and the message says which record is wrong. The module without a version appears as `unknown`.
3. **Harden it with a recorded answer.** Invent a flaw in one module that needs a setting your tool has switched off. Write an OpenVEX document for it, with the archive’s digest, the status, a justification from the specification’s list and a `status_notes` entry naming the setting and its value. Read the definitions before you choose the justification. `inline_mitigations_already_exist` is wrong here, because it covers protections that a user cannot switch off. Make `verify` read the tool’s current settings and refuse the statement when the named setting is on.
   **Check.** The statement is accepted while the setting is off and reported as out of date when it is on. If you have Syft and Grype installed, scan any project folder of yours and compare their inventory with your own.

### Keep learning

- [SLSA, supply chain threats](https://slsa.dev/spec/v1.2/threats-overview). One picture of the places where a release can be tampered with, from source to download. Suits an Intermediate reader.
- [SLSA, verifying artifacts](https://slsa.dev/spec/v1.2/verifying-artifacts). The checks from this lesson, written as a specification. Read "How to verify". Suits an Advanced reader.
- [Getting started with Syft](https://oss.anchore.com/docs/guides/sbom/getting-started/). Make your first SBOM from a folder or an image. Suits an Intermediate reader.
- [Cosign, verifying signatures](https://docs.sigstore.dev/cosign/verifying/verify/). Commands for checking a signature by key and by identity. Suits an Intermediate or Advanced reader.
- [vexctl](https://github.com/openvex/vexctl). A command-line tool for creating and merging OpenVEX statements. Compare its output with the one you wrote by hand. Suits an Advanced reader.
- [2026 Minimum Elements for an SBOM](https://www.cisa.gov/resources-tools/resources/2026-minimum-elements-software-bill-materials-sbom). The table in the appendix lists every field a good SBOM should carry. Suits an Advanced reader.

## Sources

- [OCI content descriptors](https://github.com/opencontainers/image-spec/blob/v1.1.1/descriptor.md#digests) explain that a digest received securely lets you verify content from an insecure source.
- [SLSA 1.2, verifying artifacts](https://slsa.dev/spec/v1.2/verifying-artifacts) describes checking the provenance signature, matching its subject to the file’s digest and comparing builder and source with expected values. It recommends refusing unrecognized build parameters and says that the build platform itself must be trusted.
- [Cosign verification](https://github.com/sigstore/docs/blob/main/content/en/cosign/verifying/verify.md) shows checks of a container image against a public key or an expected signer identity, and that the signed payload includes the image digest.
- [CISA and partners, 2026 Minimum Elements for an SBOM](https://www.cisa.gov/resources-tools/resources/2026-minimum-elements-software-bill-materials-sbom) is the joint guidance of July 29, 2026. It follows a 2025 public draft and updates the 2021 minimum elements. It expects a new SBOM for each new build or release and asks authors to mark unknown information. Those two points are in the [full document](https://www.ic3.gov/CSA/2026/260729.pdf), under "Frequency" and "Explicitly Identifying Unknown Information".
- [OpenVEX specification, version 0.2.0](https://github.com/openvex/spec/blob/v0.2.0/OPENVEX-SPEC.md#status-labels) defines the four statuses and requires a reason for "not affected".
- [Codecov, Bash Uploader Security Update](https://about.codecov.io/security-update/), 15 April 2021, and the [post-mortem](https://about.codecov.io/apr-2021-post-mortem/) are the sources for the real case.
- [GitHub artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations), [Syft](https://github.com/anchore/syft) and [Grype](https://github.com/anchore/grype) state what each tool produces and reads.

Tool and specification pages were read on 25 December 2026. Check the current version before you quote one to a customer.

---

[← Threat modeling a customer deployment](../SEC-06/README.md) · [Security and governance](../../topics/SEC.md) · [User provisioning and offboarding →](../SEC-08/README.md)
