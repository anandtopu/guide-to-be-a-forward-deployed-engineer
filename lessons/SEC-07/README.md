# SEC-07 · Software supply chain evidence

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 7 of 8

**35 minutes** · Intermediate · Python 3.10+ for the example · Builds on [SEC-04](../SEC-04/README.md), [ENG-08](../ENG-08/README.md)

**Goal.** Check a delivered file against its digest and inventory, then decide whether a reported vulnerability affects this deployment.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A software release passes through many hands before it reaches a customer. **Supply chain evidence** is the set of records that lets the customer check what arrived, who vouched for it, how it was made and what is inside. Trouble starts when somebody uses one record to answer another record's question.

Picture a jar of jam. An unbroken seal suggests that nobody opened it since it was sealed. The signed label names a cook. The kitchen log says how it was made. Only the ingredient list warns a guest with a nut allergy.

In software, a **digest** is a short value computed from every byte of a file. Matching digests show equal bytes and nothing about where they came from. A **signature** binds a digest to a key or an identity. **Provenance** is a statement about how the file was produced, signed by the build system. A **software bill of materials**, or SBOM, is an inventory of the components inside.

## Scenario

A port authority is about to install gate-scheduler 2.3, which books trucks through its container gates. Imani reviews every release before it reaches a server. She receives the program, a digest, a signature, a provenance statement and an SBOM. Your project lead says “It’s signed, so it’s secure.”

That morning a flaw is announced in xmlkit, an XML library, and the SBOM lists xmlkit. Imani needs two answers. Is this the file we agreed to install, and does the flaw affect our gates?

### What each record can and cannot show

| Record | What a successful check shows | What stays open |
| --- | --- | --- |
| Digest | These bytes equal the bytes someone recorded | Who recorded them, and whether the code is safe |
| Signature | The holder of a trusted key or identity signed this digest | Whether the signer reviewed the code or lost control of the key |
| Provenance | A build system you trust says it made this file from this source with these settings | Whether the source is harmless, or the build system was compromised |
| SBOM | The producer lists these components and versions | Whether the list is complete, and which flaws matter here |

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

Without the first step, agreed before any delivery, Imani could only confirm that the records match each other.

## Worked example

Imani has already checked the signature and provenance with a dedicated tool, which Python's standard library does not replace. This example covers the digest, the inventory and the triage. All components and flaws are invented.

1. **Match the file.** She computes the digest of the download and compares it with the value she received earlier by a separate route. They match, so these are the agreed bytes. Changing one character, 2.3 to 2.4, gives a different digest and a rejection.
2. **Match the inventory.** The SBOM names the digest of the file it describes. She checks that link first, because an accurate list for another build is useless here.
3. **Read the xmlkit report.** The flaw is fixed in 2.4.1 and the release contains 2.3.0. An attack needs an XML upload, and the gates have that feature turned off. The recorded answer is “not affected in this configuration”. The flawed code is still present, so the update stays on the list.
4. **Read the tlskit report.** The fix is in 1.9.0 and the release contains 1.8.4. The flaw needs outbound encrypted connections, which the gates use every day. This one is affected and needs an owner and a patch date.

If nobody knows whether a feature is on, the honest status is “under investigation”.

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

In the first assertion the changed file passes, because its digest and inventory were replaced too. One attacker can write a whole set of records that agree.

A **VEX** statement, short for Vulnerability Exploitability eXchange, gives this answer a standard shape. It records a product, a flaw and a status of not affected, affected, fixed or under investigation. The OpenVEX format requires a “not affected” entry to say why.

## Field case

### A valid signature on a build from the wrong branch

A veterinary clinic group receives version 5.2 of its appointment system. The digest matches and the signature verifies against the supplier's key. Before the administrator installs it, you compare the provenance with the values agreed at contract time.

| Field | Agreed value | Value in the provenance |
| --- | --- | --- |
| Builder | Supplier's hosted build service | Supplier's hosted build service |
| Source repository | appointments | appointments |
| Source reference | Tag v5.2 | Branch trial-reminders |
| File digest | Same as delivered file | Same as delivered file |

Nobody attacked anything. A supplier engineer started a release build from an experimental branch and the pipeline signed the result. The signature truthfully says that this supplier signed this file. The provenance truthfully names the branch. Only the comparison with an agreed value reveals the problem.

A signature check alone would have put trial code into 14 clinics. Hold the release, send the supplier the mismatched row and ask for a build from the tag. A tag can be moved, so agree the exact commit too.

**A corrected file arrives.** An hour later the supplier sends a new build. Its signature verifies and the provenance shows tag v5.2. The SBOM is the one from the morning. Can the clinics install?

<details>
<summary>Check what the inventory describes</summary>

Hold for one more record. The rebuilt file has a different digest, and the morning's SBOM names the old one. It describes the trial build, which may contain different components. Ask for an SBOM generated from the new build and confirm that it names the new digest. CISA's guidance likewise expects a new SBOM for each new build or release.

</details>

## Practice

### 1. Quick check

A supplier's download page shows a file and its digest. You compute the digest and it matches. What have you learned, and what would make the check stronger?

<details>
<summary>Check your answer</summary>

The download matches what the page currently describes, so it was not damaged in transfer. Anyone able to change the page could have replaced both items. Get the digest by a separate route, or verify a signature against a key you confirmed earlier.

</details>

### 2. Triage a second port

A second port installs the same file. It accepts XML uploads from shipping lines. Its team cannot say whether outbound encrypted connections are in use.

1. Predict the status of both flaws for this port.
2. Save the example in an empty folder and call `triage` with a features dictionary that reflects these facts. Leave unknown items out of the dictionary.
3. Write one line per flaw for the port's security lead, with a status, a reason and a next action.

<details>
<summary>Check your work</summary>

With `{"xml_upload": True}`, xmlkit is `affected` and tlskit is `under investigation`. A good note reads “xmlkit 2.3.0 is affected because uploads are on. Turn uploads off or restrict them today, and install the fixed build when it is available. tlskit 1.8.4 is under investigation. The network team confirms outbound connections by Thursday.”

The file is the same as at the first port, but the deployment differs. If you reported tlskit as not affected, check whether you entered `False` for something nobody had confirmed.

</details>

## Quiz

1. A release has a valid signature from the supplier's key. Which conclusion follows?
   - A. The code was reviewed and contains no known flaws
   - B. The file was built from the approved source branch
   - C. Someone holding that key signed exactly these bytes

2. An SBOM lists a component version with a known flaw. The flaw needs a feature that the customer has confirmed is off. What should you record?
   - A. Not affected, with the reason and the setting it depends on
   - B. Affected, because the vulnerable version appears in the inventory
   - C. Fixed, because the attack cannot succeed in this deployment today

3. A supplier rebuilds a release after a mistake and sends last week's SBOM with it. How can you tell they do not belong together?
   - A. The SBOM lists fewer components than the supplier's last release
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

## Sources

- [OCI content descriptors](https://github.com/opencontainers/image-spec/blob/main/descriptor.md#digests) explain that a digest received securely lets you verify content from an insecure source.
- [SLSA 1.2, verifying artifacts](https://slsa.dev/spec/v1.2/verifying-artifacts) describes checking the provenance signature, matching its subject to the file's digest and comparing builder and source with expected values. It also says that the build platform itself must be trusted.
- [Cosign verification](https://github.com/sigstore/docs/blob/main/content/en/cosign/verifying/verify.md) shows checks of a container image against a public key or an expected signer identity, and that the signed payload includes the image digest.
- [CISA and partners, 2026 Minimum Elements for an SBOM](https://www.cisa.gov/resources-tools/resources/2026-minimum-elements-software-bill-materials-sbom) is the final joint guidance of July 29, 2026, following a 2025 public draft. It expects a new SBOM for each new build or release and asks authors to mark unknown information.
- [OpenVEX specification](https://github.com/openvex/spec/blob/main/OPENVEX-SPEC.md#status-labels) defines the four statuses and requires a reason for “not affected”.

---

[← Threat modeling a customer deployment](../SEC-06/README.md) · [Security and governance](../../topics/SEC.md) · [User provisioning and offboarding →](../SEC-08/README.md)
