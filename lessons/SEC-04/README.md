# SEC-04 · Service permissions and secret rotation

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 4 of 8

**40 minutes** · Intermediate · Python 3.10+ · Builds on [SEC-02](../SEC-02/README.md)

**Goal.** Rotate an application credential without missing a scheduled job, then verify that the retired version is denied.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

SEC-02 said that a program needs its own identity. This lesson gives that identity the smallest set of permissions that works, then replaces its credential while the program keeps running. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). The examples use version numbers and values invented at run time. No real secret appears anywhere.

**You should be able to**

- Explain why a nightly job uses its own identity and never a person’s token. [Step 6 of How it works in SEC-02](../SEC-02/README.md#how-it-works) teaches this.
- Tell a 401 response from a 403 response. Step 5 of the same section covers it.
- Read a short Python program that uses a list, a set and `all`. Section 5.4 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) is enough.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Service identity.** An account that belongs to a program instead of a person, with its own permissions. Also called a workload identity. Taught in [SEC-02](../SEC-02/README.md).
- **Credential.** Anything presented to prove who you are or what you may do, such as a password, a key or a token. Taught in [SEC-02](../SEC-02/README.md).
- **Secret.** A credential that must stay private, such as a password or an API key. Anyone who reads it can act as its owner. New in this lesson.
- **Secret store.** A service that keeps secrets, controls who may read each one and records every read. New in this lesson.
- **Least privilege.** Giving an identity only the permissions its job needs. New in this lesson.
- **Rotation.** Replacing a credential with a new one on purpose, while the program that uses it keeps working. New in this lesson.
- **Overlap window.** The planned period in which the old and the new credential both work. New in this lesson.
- **Revoke.** To cancel a credential so that it is refused from then on. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A nightly job compares orders with shipments while nobody is signed in. Whose identity should it call the shipment API with?</summary>

Its own. The identity provider issues the job a token under the job’s own name, and the API records the job as the actor. A borrowed personal token would hide who acted and would stop working when that person left. If this felt new, reread [step 6 of How it works in SEC-02](../SEC-02/README.md#how-it-works).

</details>

<details>
<summary>2. After a change, a worker’s calls start returning 401. Is the likely problem its credential or its permissions?</summary>

Its credential. A 401 says the credential was not accepted. A 403 says the credential was accepted and the action was not permitted. During a rotation that difference tells you whether to look at the secret or at the grant. If you hesitated, reread step 5 of [How it works in SEC-02](../SEC-02/README.md#how-it-works).

</details>

**Pick your path.** New to service accounts and secrets: read in order. Have rotated a credential before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **service identity** tells another system which program is calling. A **credential** proves that identity. **Rotation** replaces the proof. **Least privilege** means giving the program only the permissions required for its job.

A campus printer can read incoming print jobs. Replacing its access card should leave that role unchanged. If an older printer still uses the previous card, both printers might appear healthy until the old card is cancelled. Check which card each printer actually used.

The printer story holds three separate things. Keep them apart, because each one changes for a different reason.

| Thing | In the printer story | When it changes |
| --- | --- | --- |
| Identity | This is the library printer | Almost never |
| Permission | It may read incoming print jobs | When its job changes |
| Credential | The access card it presents | On a schedule, and at once if the card is lost |

Rotation is like changing the code on a shared office door whose keypad can hold two codes. You add the new code first. You watch each person open the door with it. Only then do you delete the old code. If you delete it first, whoever was away that day is locked out, and you find out when they arrive.

Work backward from the smallest successful job. If a worker reads a daily report from one folder, list only the operations it actually uses on that folder. Check whether it needs to list the folder or already knows the filename. Separate service identities make it possible to revoke one worker’s access and attribute failures without disrupting unrelated jobs. Prefer managed, short-lived credentials when the services support them.

**Why a customer cares.** Two things go wrong with service credentials. A credential that is never replaced keeps working for anyone who copied it, perhaps years ago. A credential replaced carelessly stops a job at night, and the customer learns about it from a missing report. A good rotation avoids both, and least privilege limits the damage when a credential leaks anyway.

## Scenario

Two reporting workers share a scheduled export. Their vendor credential expires Friday. The vendor allows two active credentials during a planned change. How do you rotate without losing scheduled reports or giving the workers access to other accounts?

A **worker** is a program that runs jobs in the background, with nobody watching a screen. These two belong to Alder, a shop that buys a reporting product. Every evening they read Alder’s daily totals, build a report and send it to an outside vendor’s API. The API key they use is a secret, kept in a secret store.

| Part | What it does | Who runs it |
| --- | --- | --- |
| Two reporting workers | Build and send the daily export | The product’s operations team |
| Secret store | Holds the vendor API key and hands it to the workers | The platform team |
| Vendor API | Accepts the export when the key is valid | An outside company |
| Rotation job | Creates the new key and retires the old one | The operations team, as a separate identity |

The constraints are a fixed date, a job that runs when nobody is watching and a vendor you cannot change. You succeed when both workers have sent a report with the new key, the old key is refused and nobody saw either key along the way.

### How it works

#### Step 1. Bound access first

Use separate workload identities for each environment. In this example, allow production workers to read one secret reference, read Alder’s daily totals and create a file under Alder’s report prefix. Deny listing secrets, deleting reports or reading Birch’s totals. Make the rotation job a separate identity. Prefer short-lived workload access when the vendor offers it.

| Action | Reporting worker | Rotation job |
| --- | --- | --- |
| Read its own vendor secret | Allow | Allow |
| List every secret | Deny | Deny |
| Read Alder’s daily totals | Allow | Deny |
| Create a file under Alder’s report prefix | Allow | Deny |
| Delete reports | Deny | Deny |
| Read Birch’s totals | Deny | Deny |
| Create and revoke vendor key versions | Deny | Allow |

Do this before rotating. A rotation delivers a credential to every consumer. If that credential opens too much, each delivery spreads the excess.

#### Step 2. Stored, delivered and used are three events

Changing the value in the secret store does not change what a running program holds.

| Event | What happened | Evidence |
| --- | --- | --- |
| Stored | The secret store holds the new version | The store shows the new version label |
| Delivered | The worker’s file or memory now holds the new value | The worker reloaded or restarted after the change |
| Used | The worker made a successful call with the new value | The vendor’s record, or the worker’s log, names the new version label |

Only the third event proves anything. A worker that read its secret once, when it started, keeps the old value in memory until it restarts.

#### Step 3. Rotate with an overlap

```mermaid
flowchart TD
    A[Old version active] --> B[Enable new version]
    B --> C[Move first worker and verify]
    C --> D[Move second worker and verify]
    D --> E[Revoke old version]
    E --> F[Verify old denied and new accepted]
```

The diagram is a chain of six steps. Start with the old version active. Enable the new version beside it. Move the first worker and verify a successful call. Move the second worker and verify again. Revoke the old version. Finish by verifying that the old version is denied and the new one accepted.

The overlap keeps workers running during migration. Give it a deadline. If a new worker fails its read check, pause and restore its previous configuration while the old version is valid. A suspected disclosure calls for a separate incident response.

Seen from one version’s point of view, a credential passes through four states.

```mermaid
stateDiagram-v2
    [*] --> Enabled: operator adds it
    Enabled --> Current: every consumer proved on it
    Current --> Overlap: next version enabled
    Overlap --> Current: rollback
    Overlap --> Revoked: every consumer proved on the next one
    Enabled --> Revoked: its own change rolled back
    Revoked --> [*]
```

The diagram shows the life of one version. An operator adds it, and it is enabled. Once every consumer has proved a call with it, it is the current version. If a consumer fails on it and the change is rolled back, it is revoked without ever becoming current. When the next version is enabled, the current one enters the overlap. From there it goes one of two ways. If the next version is rolled back, this one becomes current again. If every consumer proves a call on the next version, this one is revoked. A revoked version never comes back.

A **consumer** is any program that uses the credential. Revocation depends on proof from every consumer, which is why you need a complete list of them.

#### Step 4. Collect evidence for each consumer

During the overlap both versions work, so a healthy worker tells you nothing about which version it used. Ask a narrower question of each consumer: which version label did your last successful call use? Record the label, the time and the result. Never record the value.

| Evidence | What it proves |
| --- | --- |
| The worker is running and its health check is green | It holds a credential that works. During the overlap that could be either version |
| The secret store shows version 2 | Stored only |
| The worker’s last successful call names version 2 | Used. This is the proof |
| A test call with version 1 is refused after revocation | The old version is gone |

#### Step 5. Know when you are not rotating

A planned rotation and a leaked secret need opposite orders of work. In a planned rotation you keep the old version alive until everyone has moved. If a secret has been exposed, the old version is the danger. Revoke it first, accept the outage and repair the consumers afterward. That decision belongs to the customer’s incident process and security team.

> [!WARNING]
> Never paste a secret value into a ticket, a chat or a log to “show which one it is”. Use the version label. A value that has been pasted somewhere must be treated as exposed.

## Worked example

Model the vendor with a set called `valid`, which holds the version numbers it accepts. Model the two workers with a list called `workers`, which holds the version each one uses. The function `healthy()` returns true when every worker’s version is in `valid`.

Write the workers’ current versions side by side. They start at `[1, 1]`. Enable version 2 and move one worker, giving `[2, 1]`. Both can still work because both versions are active, but removing version 1 now would strand the second worker. Move it too. At `[2, 2]`, retire version 1 and verify two ready workers and a refusal for the old version.

Before you read the table, predict which rows are safe moments to revoke version 1.

| Step | `valid` | `workers` | `healthy()` | Every worker on 2? |
| --- | --- | --- | --- | --- |
| Start | `{1}` | `[1, 1]` | True | No |
| Enable version 2 | `{1, 2}` | `[1, 1]` | True | No |
| Move worker 1 | `{1, 2}` | `[2, 1]` | True | No |
| Move worker 2 | `{1, 2}` | `[2, 2]` | True | Yes |
| Revoke version 1 | `{2}` | `[2, 2]` | True | Yes |

`healthy()` is true on every row. It cannot tell you when to revoke. The last column can. Suppose you revoked at the third row. `valid` would be `{2}` and `workers` would be `[2, 1]`. Worker 2 holds a version the vendor no longer accepts, and its next report fails.

```mermaid
sequenceDiagram
    participant O as Operator
    participant V as Vendor
    participant A as Worker 1
    participant B as Worker 2
    O->>V: Enable version 2
    O->>A: Move to version 2
    A->>V: Report call with version 2
    V-->>A: Accepted
    O->>B: Move to version 2
    B->>V: Report call with version 2
    V-->>B: Accepted
    O->>V: Revoke version 1
    O->>V: Test call with version 1
    V-->>O: Refused
```

The diagram shows the operator, the vendor and the two workers. The operator enables version 2 at the vendor. The operator moves worker 1, which makes a report call with version 2 and is accepted. The same happens for worker 2. Only then does the operator revoke version 1. The last two messages are a test call with version 1 and the vendor’s refusal. That refusal is the proof that the old credential no longer works.

Save the Python example as `rotate.py` and run `python3 rotate.py`. The numbers are public configuration versions. No credential material appears in the model. Use successful worker calls and version counts as evidence.

[ENG-02](../ENG-02/README.md) explains functions, lists and `assert`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `valid = {1}` | A **set** that holds one item. `valid.add(2)` adds an item and `valid.remove(1)` takes one out |
| `all(version in valid for version in workers)` | True when every worker’s version is in the set |
| `workers[0] = 2` | Replace the first item of the list. Positions count from 0 |
| `sum(v in valid for v in workers)` | Count the workers whose version is in the set. Python counts `True` as 1 and `False` as 0 |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-04`.

<!-- run-example -->
```python
valid = {1}
workers = [1, 1]

def healthy():
    return all(version in valid for version in workers)

assert healthy()
valid.add(2)
workers[0] = 2
assert healthy()
assert not all(version == 2 for version in workers)
workers[1] = 2
assert healthy()
valid.remove(1)
assert healthy() and 1 not in valid
print("ready workers", sum(v in valid for v in workers))
print("retired version accepted", 1 in valid)
```
```text
ready workers 2
retired version accepted False
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Revoking because every health check is green | A worker still on the old version fails at its next run, often at night | Require a successful call on the new version from every consumer |
| Treating “the store shows the new version” as done | A program that read its secret at startup still holds the old value | Restart it through its normal rollout, then check which version it used |
| Leaving the old version enabled “just in case” | The old credential keeps working for anyone who copied it | Set a deadline for the overlap. Revoke, then prove the refusal |
| Rotating from a list of consumers made from memory | The consumer nobody remembered stops when the old version is revoked | Build the list from the vendor’s or the store’s access records |
| Giving every job one shared identity | One leak exposes everything, and you cannot tell which job made a call | Give each job its own identity with only the permissions it uses |

## Field case

### A nightly importer missed a credential change

A logistics company rotates a vendor credential during a planned maintenance window. New and old credentials may overlap until 23:00. At 22:15 the secret store shows version 8 and the online dashboard is green. Can the operator retire version 7?

| Consumer | How it reads credentials | Last successful version |
| --- | --- | --- |
| Dashboard | Reloads a mounted file | 8 at 22:14 |
| Importer | Reads configuration at startup | 7 at 22:10 |
| Nightly reconciliation | Starts at midnight | 7 yesterday |

Updating a stored value, delivering it to a process and using it successfully are three separate events. Kubernetes, a system that runs programs across many servers, can eventually update a mounted Secret, but a process that read it only at startup may still have the old value in memory. A file mounted via `subPath`, an option that mounts one file or folder from a larger set, also misses automatic Secret updates.

Restart the importer through its normal rollout. Exercise the scheduled job’s identity and configuration with a read-only vendor check in an approved rehearsal. Record the version label and result for each consumer. Keep credential values out of tickets and logs.

**Make the call at 22:50.** The nightly check reads the permitted folder but now also has permission to delete reports. Is the change ready?

<details>
<summary>Review both continuity and privilege</summary>

Pause the change and have the owner narrow the grant. Verify the allowed read and review the denied delete permission through the vendor’s policy simulator or a disposable test fixture. Escalate the overlap deadline before it expires. A successful read cannot establish least privilege.

</details>

## Practice

### 1. Basic · Two successful reports during the overlap

Both workers returned successful reports while versions 1 and 2 were active. Is that enough evidence to remove version 1?

<details>
<summary>Check your reasoning</summary>

No. One worker could still be on version 1. Check successful calls with version 2 for every expected worker.

</details>

### 2. Intermediate · Find a forgotten worker

Find a forgotten worker in eight minutes.

1. In `rotate.py`, change the initial list to `workers = [1, 1, 1]`. Keep the two existing migrations. Predict whether `healthy()` will pass during the overlap.
2. Immediately before removing version 1, add a check requiring every worker to use version 2. Run the file and identify where it stops.
3. Switch the third worker before that check. Rerun and record worker count and whether the retired version is accepted. Use only version identifiers as evidence.

<details>
<summary>Check the rollout</summary>

For this offline exercise, add `assert all(v == 2 for v in workers)` before removal. Use an explicit conditional stop in a deployed system because optimized Python can skip assertions. It should fail until the third worker reloads. A successful readiness check during overlap can conceal a stale worker because both versions work. Check the worker inventory against completed reports too.

After `workers[2] = 2` the report should show three ready workers and `False` for acceptance of the retired version.

</details>

### 3. Advanced · Rotate against a deadline with restart-only consumers

Allow 45 to 60 minutes. Use only the Python standard library. The worked example moved version numbers around in a list. Here the consumers hold secret values, the values are invented when the program starts, and the consumers do not all behave the same way.

**The situation.**

- Three consumers are on the inventory. The dashboard rereads its secret on every call. The importer, the nightly job and the archiver below read it once, when they start.
- A fourth consumer, the archiver, uses the same credential. Nobody listed it.
- Verifying one consumer takes 5 minutes. Restarting one takes 10 more.
- The vendor allows an overlap of 45 minutes, counted from enabling the new version.

Copy this starter code into a new file. Do not edit the two classes.

These pieces of Python may be new.

| Code | What it means |
| --- | --- |
| `class Vendor:` with `def __init__(self):` | A **class** describes a kind of object that keeps its own data. `Vendor()` makes one and runs `__init__`. `self` is the object itself |
| `self.enabled = {}` | A value that belongs to this object. Outside the class you write `vendor.enabled` |
| `fails_on=None` in the `def` line | A default. A call that leaves this value out gets `None` |
| `for version, known in self.enabled.items():` | Loop over a dictionary, taking each key with its value |
| `secrets.token_hex(16)` | Make a new random value, written as 32 characters |
| `secrets.compare_digest(known, value)` | True when both are equal. It is built so that the time it takes does not help someone guess the right value |
| `None if version == self.fails_on else ...` | Choose between two values on one line |
| `[fleet[name] for name in names]` | A list of the consumers you named, taken from the dictionary `fleet` |

```python
import secrets

VERIFY_MINUTES, RESTART_MINUTES, WINDOW = 5, 10, 45


class Vendor:
    """Accepts any credential value that is currently enabled."""

    def __init__(self):
        self.enabled = {}                       # version label -> secret value

    def call(self, value):
        """Return the version label that this value matches, or None for a refusal."""
        for version, known in self.enabled.items():
            if secrets.compare_digest(known, value):
                return version
        return None


class Consumer:
    def __init__(self, name, reloads, fails_on=None):
        self.name, self.reloads, self.fails_on = name, reloads, fails_on
        self.held = None

    def start(self, store):
        """Read the current version from the secret store, as a process does at startup."""
        version = store["current"]
        self.held = None if version == self.fails_on else store["values"][version]

    def call(self, vendor, store):
        if self.reloads:                        # rereads the mounted file on every call
            self.start(store)
        return vendor.call(self.held) if self.held else None


def setup(names, importer_fails_on=None):
    vendor, store = Vendor(), {"values": {1: secrets.token_hex(16)}, "current": 1}
    vendor.enabled[1] = store["values"][1]
    fleet = {"dashboard": Consumer("dashboard", reloads=True),
             "importer": Consumer("importer", reloads=False, fails_on=importer_fails_on),
             "nightly": Consumer("nightly", reloads=False),
             "archiver": Consumer("archiver", reloads=False)}
    for consumer in fleet.values():
        consumer.start(store)
    return vendor, store, [fleet[name] for name in names], fleet
```

`setup` returns the vendor, the secret store, the consumers you listed and the whole fleet. `fails_on=2` makes a consumer unable to load version 2, as if its new configuration held a typing mistake.

**Build this.**

1. `plan_minutes(consumers)` returns the worst-case time: every consumer verified, and every restart-only consumer restarted.
2. `rotate(vendor, store, consumers, audit)` refuses to start if the plan does not fit the window. Otherwise it creates version 2, enables it at the vendor and makes it current in the store. For each listed consumer it makes a call and notes which version label the vendor matched. A consumer still on the old version is restarted and called again. If a consumer cannot succeed on the new version, roll back: make the old version current, disable the new one and restart every listed consumer. Revoke the old version only after every consumer has proved the new one, then prove that the old value is refused.
3. Every step appends a line to `audit` with the minute, the consumer’s name and a version label. No line may hold a secret value.
4. Make three runs. Run A lists the dashboard, the importer and the nightly job. Run B lists the same three with `importer_fails_on=2`. Run C lists all four consumers.
5. Print each run’s result, the version each listed consumer ends on and the versions the vendor still accepts. After run A, print what happens when the unlisted archiver makes a call.

Hand in the program, its output and one sentence on what you would do about run C.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the starter code.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `sum(VERIFY_MINUTES + (...) for c in consumers)` | Work out the minutes for each consumer and add them up |
| `clock += VERIFY_MINUTES` | Add to the running total |
| `f"minute {clock}: ..."` | Text with values filled in where the braces are |
| `del vendor.enabled[new]` | Remove that entry from the dictionary |
| `listed + ["archiver"]` | A new list with one more item at the end |
| `values += list(...)` | Add every item of one list to the end of another |
| `... or "REFUSED"` | Use the first value, unless it is `None` or empty. Then use the second |
| `[line for audit in audits.values() for line in audit]` | Two loops in one line. Take every line from every audit |

```python
def plan_minutes(consumers):
    """Worst case: every consumer is verified, and every restart-only one is restarted."""
    return sum(VERIFY_MINUTES + (0 if c.reloads else RESTART_MINUTES) for c in consumers)


def rotate(vendor, store, consumers, audit):
    """Move every listed consumer to a new version, then revoke the old one."""
    needed = plan_minutes(consumers)
    if needed > WINDOW:
        audit.append(f"not started: plan needs {needed} minutes, window is {WINDOW}")
        return "not_started", 0

    clock, old, new = 0, store["current"], store["current"] + 1
    store["values"][new] = secrets.token_hex(16)
    vendor.enabled[new] = store["values"][new]
    store["current"] = new
    audit.append(f"minute {clock}: enabled v{new}, v{old} still valid")

    for consumer in consumers:
        used = consumer.call(vendor, store)
        clock += VERIFY_MINUTES
        if used == old:                                     # healthy, but on the old version
            audit.append(f"minute {clock}: {consumer.name} succeeded with v{old}, restarting")
            consumer.start(store)                           # restart through the normal rollout
            clock += RESTART_MINUTES
            used = consumer.call(vendor, store)
        audit.append(f"minute {clock}: {consumer.name} used "
                     f"{'v' + str(used) if used else 'nothing, call refused'}")
        if used != new:
            store["current"] = old                          # roll back while the old one works
            del vendor.enabled[new]
            for moved in consumers:
                moved.start(store)
            audit.append(f"minute {clock}: rolled back to v{old}, v{new} disabled")
            return "rolled_back", clock

    del vendor.enabled[old]                                 # revoke only after every proof
    refused = vendor.call(store["values"][old]) is None
    audit.append(f"minute {clock}: revoked v{old}, old value refused {refused}")
    return "rotated", clock


def report(vendor, store, consumers):
    return " | ".join(f"{c.name} v{c.call(vendor, store)}" for c in consumers)


listed = ["dashboard", "importer", "nightly"]
runs = [("A", listed, None), ("B", listed, 2), ("C", listed + ["archiver"], None)]
values, audits = [], {}
for label, names, importer_fails_on in runs:
    vendor, store, consumers, fleet = setup(names, importer_fails_on)
    audits[label] = []
    result, minute = rotate(vendor, store, consumers, audits[label])
    values += list(store["values"].values())
    print(f"{label} {result} at minute {minute} of {WINDOW}")
    print("  ", report(vendor, store, consumers), "| enabled versions", sorted(vendor.enabled))
    if label == "A":
        print("   archiver, which nobody listed:",
              fleet["archiver"].call(vendor, store) or "REFUSED")

lines = [line for audit in audits.values() for line in audit]
leaks = sum(value in line for value in values for line in lines)
assert leaks == 0
print("audit lines", len(lines), "| secret values found in audit", leaks)
print("audit of run A:")
for line in audits["A"]:
    print("  ", line)
print("audit of run C:", audits["C"][0])
```

```text
A rotated at minute 35 of 45
   dashboard v2 | importer v2 | nightly v2 | enabled versions [2]
   archiver, which nobody listed: REFUSED
B rolled_back at minute 20 of 45
   dashboard v1 | importer v1 | nightly v1 | enabled versions [1]
C not_started at minute 0 of 45
   dashboard v1 | importer v1 | nightly v1 | archiver v1 | enabled versions [1]
audit lines 13 | secret values found in audit 0
audit of run A:
   minute 0: enabled v2, v1 still valid
   minute 5: dashboard used v2
   minute 10: importer succeeded with v1, restarting
   minute 20: importer used v2
   minute 25: nightly succeeded with v1, restarting
   minute 35: nightly used v2
   minute 35: revoked v1, old value refused True
audit of run C: not started: plan needs 50 minutes, window is 45
```

A correct result has these features.

- **Run A finishes at minute 35 of 45.** The dashboard takes 5 minutes. The importer and the nightly job take 15 each, 5 to verify and 10 to restart. 5 + 15 + 15 = 35.
- **A healthy consumer was on the old version.** At minute 10 the importer’s call succeeded with version 1. A health check alone would have passed it. The version label is what exposed it.
- **The old value is refused at the end.** The last audit line of run A records the test.
- **The unlisted archiver is refused after run A.** Nobody moved it, because nobody knew about it. In production that is a missed job. The inventory must come from access records, such as the vendor’s list of which identities called with the old version during the overlap.
- **Run B rolls back at minute 20.** The importer could not load version 2. All three consumers are back on version 1, which is the only version the vendor accepts, and no job was missed. The rollback worked because version 1 was still valid.
- **Run C never starts.** Four consumers need 5 + 15 + 15 + 15 = 50 minutes, and the window is 45. Refusing to start is the right result. You could ask the vendor for a longer window, restart two consumers at the same time if that is safe, or change one consumer so that it reloads its secret.
- **Thirteen audit lines, no secret value.** Run A wrote 7, run B wrote 5 and run C wrote 1. The final `assert` compares every secret value with every line.

A reviewer would also ask who may call `rotate`. In this exercise anyone can. On a real project the rotation job has its own identity, as in step 1, and the workers cannot create or revoke versions.

</details>

## Quiz

1. Which permission set best fits a reporting worker?
   - A. Read its own secret and write reports only to its assigned location
   - B. Read every secret and delete old regional exports
   - C. Rotate the vendor credential and manage all accounts

2. The first worker fails its planned migration while version 1 remains safe and valid. What comes next?
   - A. Revoke version 1 immediately to force a retry
   - B. Pause migration and restore the worker’s previous configuration
   - C. Move all other workers before checking the error

3. A worker reads its credential only at startup. The mounted file now has version 2 while the successful request log still shows version 1. What should the team do before retiring version 1?
   - A. Rely on the file timestamp
   - B. Restart the worker through a controlled rollout and verify a version 2 request
   - C. Retire version 1 because requests are succeeding

<details>
<summary>Answers and explanations</summary>

1. **A** — The worker needs enough access to finish its own report without administering other accounts.
2. **B** — A bounded overlap provides a recovery point while the issue is diagnosed.
3. **B** — The running process still uses the old value. Confirm that each consumer actually makes an authorized call using the replacement.

</details>

## Interview

**Two minutes.** “Our vendor API key expires on Friday and two scheduled jobs depend on it. Walk me through the change.”

In two minutes, earn one point each for minimum permissions, migration evidence, a rollback point and proof of revocation. Explain what changes if the vendor supports one version only.

- **Minimum permissions.** You check what the workers may do before you move their credential, and you keep the rotation job as a separate identity.
- **Migration evidence.** You ask each consumer which version its last successful call used. You do not accept a green health check as evidence.
- **A rollback point.** You keep the old version valid until every consumer has proved the new one, and you set a deadline for the overlap.
- **Proof of revocation.** You finish with a test call on the old version and expect a refusal.

**If the vendor supports one version only.** There is no overlap, so there is no free rollback. Stage the new value, test it and promote it only after a test call succeeds. Plan the switch for a gap between scheduled runs, restart every consumer together and tell the customer that a short interruption is possible.

## Handoff

Operations should verify the next scheduled report, record the cutover time and confirm old access is denied.

A handoff gives the customer an outcome, a limitation, a next action and an owner. One version for the operations lead:

> “Both reporting workers sent a test export with version 2 of the vendor key at 14:20. Version 1 was revoked at 14:25 and a test call with it was refused. Nobody copied either value. The evidence is the version label on each call. We have not seen a scheduled run yet. Please check tonight’s 23:00 export and record the result on the change ticket. Operations owns that check. The platform team owns the question of whether any other job uses this key.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The best secret is one nobody holds for long.** Platforms increasingly hand a program a short-lived credential when it starts work, so there is nothing long-lived to rotate.

- AWS advises workloads to use temporary credentials through IAM roles in place of long-term access keys.
- Kubernetes by default gives each pod, its unit for running a program, a short-lived token that is rotated automatically. Its documentation recommends this over long-lived tokens stored in Secrets.
- GitHub Actions can obtain a short-lived token from a cloud provider through OpenID Connect, the protocol from SEC-02. The token is valid for a single job, and no long-lived cloud secret is stored in GitHub.
- HashiCorp Vault’s database secrets engine creates database credentials on request, each with a limited lifetime. OpenBao is an open-source fork of Vault hosted by the Linux Foundation.

**When you must hold a secret, let the platform rotate it.** AWS Secrets Manager runs a rotation as four steps named `createSecret`, `setSecret`, `testSecret` and `finishSecret`. It tracks versions with the labels `AWSPENDING`, `AWSCURRENT` and `AWSPREVIOUS`. Those are this lesson’s steps with a test before promotion: create the new version, set it at the vendor, test it and only then make it current.

**Delivery has rules of its own.** The Kubernetes documentation says a Secret mounted as a file is updated eventually, after a delay that depends on the cluster’s settings. A file mounted through `subPath` does not receive the update at all. It also says Secrets are stored unencrypted in the cluster’s data store by default, so turning on encryption at rest is a deliberate step.

**Find the permissions nobody uses.** Least privilege drifts as jobs change. AWS offers last-accessed information to show which permissions an identity has not used, and IAM Access Analyzer can generate a policy from an identity’s recorded activity. Other platforms have similar reports. Ask for them before you guess.

| | In this lesson | On a real project |
| --- | --- | --- |
| Credential | A version number | An API key, a certificate or a short-lived token |
| Consumers | Two, in a list | Dozens, found from access records |
| Moving a consumer | Assigning to a list | A rollout with its own approval |
| Evidence of use | Reading the list | The vendor’s or the store’s access log, by version label |
| Overlap | Until the code reaches the next line | A dated window agreed with the vendor |

**Team habits that prevent incidents.**

- Every secret has an owner, a list of consumers and a date of last rotation.
- Each consumer logs the version label it used. No consumer logs the value.
- Rotation is rehearsed in a test environment before the date forces it.
- A scanner checks the code repository for committed secrets. Gitleaks is one open-source example under the MIT license.
- An unused credential is revoked, and “we think it is unused” is checked against access records first.

**Where this lesson’s version breaks.** The overlap pattern needs a vendor that accepts two versions. It needs a complete list of consumers, and secrets copied into build systems or laptops are easy to miss. It assumes the old value is still private. How often to rotate is a policy question for the customer’s security team. A standard the customer follows may set a minimum, and the customer’s compliance team decides which standards apply.

> [!NOTE]
> A rotation that nobody has rehearsed is a first attempt made under a deadline. Practice it once when nothing is expiring.

### A real case

On 1 February 2024 Cloudflare published [an account of an intrusion](https://blog.cloudflare.com/thanksgiving-2023-security-incident/) that it had detected on 23 November 2023. The story starts a month earlier, when an attacker broke into the support system of Okta, a company whose sign-in service Cloudflare uses, and Cloudflare credentials leaked as a result. Cloudflare rotated the exposed credentials but missed one service token and three service accounts, out of thousands. The post says these were not rotated because it was mistakenly believed they were unused.

The attacker used those four. On 15 November they reached Cloudflare’s internal wiki and its ticket tracker, and by the time the security team was alerted on 23 November they had opened 36 tickets and 202 wiki pages and viewed 120 source code repositories. Seventy-six of those repositories were downloaded, and Cloudflare chose to treat them as taken. The company states that no customer data or systems were affected.

The response was far larger than the miss. Cloudflare rotated every production credential, more than 5,000 of them, and examined 4,893 systems.

Take three things from it. A rotation is complete only when the inventory is, and the credentials that someone believes are unused are the ones to check against access records. Service accounts need the same care as people’s accounts, because nobody notices when one behaves oddly. After a rotation, prove one by one that the old credentials are refused, which is the step that would have found these four.

### Project task

Run a rotation drill on your own machine. Allow 60 to 120 minutes. You need Python and nothing else. The audit log you build here, which names versions and never values, is practice for [CAP-04](../CAP-04/README.md), where a support export must show no secret.

Tidewell Aquarium, a fictional attraction, sends its daily ticket totals to a tourism board’s API. Three programs use the same API key: a ticket desk dashboard, an hourly uploader and a nightly summary job.

1. **Build the basic version.** Write a secret store as a small Python module backed by a JSON file in a temporary folder. It holds versions of one secret and a pointer to the current version. Create the values with `secrets.token_hex`. Write a pretend vendor that accepts enabled versions, and three consumers. Give each consumer an identity and write a permission table like the one in step 1.
   **Check.** Each consumer can read only its own secret reference. A consumer that asks to list all secrets is refused. Each successful call records the consumer’s name and the version label. The JSON file is outside your project folder.
2. **Extend it with a rotation.** Make the uploader and the summary job read the secret only at startup. Write a rotation that enables version 2, moves each consumer, collects the version label from a successful call and revokes version 1 only when every consumer has proved version 2. Add one consumer that is missing from the inventory.
   **Check.** With a complete inventory, every consumer ends on version 2 and a call with version 1 is refused. Then let the missing consumer make one call during the overlap. Your rotation stops before revoking, because the vendor’s record shows a call on version 1 from a name that is not on the list.
3. **Harden it.** Add a rollback for a consumer that fails on the new version, a deadline for the overlap and an emergency path that revokes first when a value is marked as exposed. Write every step to an audit log.
   **Check.** The rollback leaves every consumer working on version 1. The emergency path refuses the exposed version at once and reports which consumers are down. A search of the audit log and of your terminal output finds no secret value. Delete the temporary folder when you finish.

### Keep learning

- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html). Read the parts on rotation and on what to do when a secret is exposed. It is the reference for this lesson’s rules. Suits a Basic or Intermediate reader.
- [Kubernetes Secrets](https://kubernetes.io/docs/concepts/configuration/secret/). Read how mounted Secrets are updated and what the documentation says about `subPath`. Suits an Intermediate reader whose customer runs Kubernetes.
- [Rotation by Lambda function](https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotate-secrets_lambda-functions.html) in the AWS Secrets Manager guide. A managed version of the same four steps, with version labels. Suits an Intermediate reader.
- [Security best practices in IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) from AWS. Short advice on temporary credentials and on trimming unused permissions. Suits an Intermediate reader.
- [OpenID Connect in GitHub Actions](https://docs.github.com/en/actions/concepts/security/openid-connect). Shows how a build job gets a short-lived cloud token with no stored secret. Suits an Advanced reader.
- [Building Secure and Reliable Systems](https://google.github.io/building-secure-and-reliable-systems/raw/toc.html), a book by Google engineers that can be read online. Chapter 5 is “Design for Least Privilege”. Suits an Advanced reader.

## Sources

- [OWASP secrets management](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Secrets_Management_Cheat_Sheet.md) covers phased rotation with overlapping credentials.
- [Kubernetes Secrets guidance](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/security/secrets-good-practices.md) explains how broad read or list permissions expose unrelated data.
- [Kubernetes Secrets](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/configuration/secret.md) explains mounted file propagation and the subPath exception.
- [Thanksgiving 2023 security incident](https://blog.cloudflare.com/thanksgiving-2023-security-incident/), Cloudflare, 1 February 2024, is the source for the real case.
- [Rotation by Lambda function](https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotate-secrets_lambda-functions.html), AWS Secrets Manager, names the four rotation steps and the version labels.
- [Security best practices in IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html), AWS, covers temporary credentials, last-accessed information and policy generation.
- [Kubernetes service accounts](https://kubernetes.io/docs/concepts/security/service-accounts/) describes the short-lived, automatically rotated tokens.
- [OpenID Connect in GitHub Actions](https://docs.github.com/en/actions/concepts/security/openid-connect) describes the short-lived token for a single job.
- [Vault database secrets engine](https://developer.hashicorp.com/vault/docs/secrets/databases), [OpenBao](https://openbao.org/) and [Gitleaks](https://github.com/gitleaks/gitleaks) state what each tool does and how it is licensed or governed.

---

[← Authorization and tenant isolation](../SEC-03/README.md) · [Security and governance](../../topics/SEC.md) · [Privacy review and auditability →](../SEC-05/README.md)
