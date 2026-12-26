# SEC-05 · Privacy review and auditability

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 5 of 8

**45 minutes** · Intermediate · Python 3.10+ · Builds on [SEC-01](../SEC-01/README.md), [DAT-06](../DAT-06/README.md)

**Goal.** Create a useful diagnostic record with approved fields and explain which data copies still need follow-up.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

SEC-01 mapped where data goes. This lesson uses that map twice: once to decide what an outside partner may receive, and once to prove that a deletion reached every copy. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). Nothing here is legal advice. On a real project the customer’s legal or compliance team decides what the law requires.

**You should be able to**

- List every copy of a piece of data, with an owner and an end date for each. [SEC-01](../SEC-01/README.md#worked-example) teaches this.
- Hold a record that breaks an agreed format instead of guessing what it meant. [DAT-06](../DAT-06/README.md#key-idea) teaches this.
- Read a short Python program that uses dictionaries and sets. Sections 5.4 and 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) are enough.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Audit trail.** A record of who did what, when, and with what result, kept so that someone can check it later. Taught in [APP-01](../APP-01/README.md).
- **Diagnostic record.** A small record that helps an engineer find a fault, such as a service name and an error code. New in this lesson.
- **Allowlist.** A list of what is permitted. Anything missing from the list is left out or refused. New in this lesson.
- **Projection.** A smaller record made by copying only chosen fields from a larger one. New in this lesson.
- **Indirect identifier.** A detail that names nobody but can point to one person when combined with other facts. Taught in [SEC-01](../SEC-01/README.md).
- **Retention (data).** How long a copy is kept before it is deleted. Taught in [SYS-01](../SYS-01/README.md).
- **Deletion register.** A list of approved deletions, kept outside the backups so that a restore cannot erase it. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A database row is deleted on day 10. Nightly backups are kept for 14 days. Is the data gone on day 11?</summary>

No. The backup from night 9 still holds the row, and it is kept until day 23, because 9 + 14 = 23. The live copy and the last backup have two different end dates. If this felt new, reread the [worked example in SEC-01](../SEC-01/README.md#worked-example).

</details>

<details>
<summary>2. An import expects the unit "g" or "kg". One row says "stones". Should the program convert it, pass it on or hold it?</summary>

Hold it for a person to look at. The agreed format lists the accepted values, and this value is outside the list. This lesson applies the same rule to records that leave your system. If you missed this, reread the [key idea in DAT-06](../DAT-06/README.md#key-idea).

</details>

**Pick your path.** New to privacy reviews: read in order. Already filter logs at work: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A privacy review asks what information someone could infer from a record and whether they have permission to receive it. Auditability means another reviewer can later verify what the team did and why.

A partner investigating a slow appointment system may need an error code and duration. A patient name adds no diagnostic value. Even a precise time and a rare appointment type together could identify the visitor, so the reviewer may choose a time range instead.

Think of a pharmacy. The label on the bag tells the patient what to take. The pharmacy’s own book says who handed over which medicine and when. A delivery driver sees neither, only a bag number and a street. Three readers get three records of the same event, because each has a different job.

A diagnostic log and an audit record serve different readers in the same way.

| | Diagnostic record | Audit record |
| --- | --- | --- |
| Reader | An engineer looking for a fault | An authorized reviewer checking a decision |
| Question | What failed, where and how long did it take? | Who did what, under which rule, with what result? |
| Typical fields | Service, software version, reason code, duration | Actor, decision, scope, policy version, outcome |
| Who can read it | The engineering team, and a partner if approved | A small named group |
| Kept for | Often days or weeks | As long as the customer’s policy says, usually longer |

Connect the two with a restricted reference if necessary. A reference is a random code that lets an authorized person find the audit record from the diagnostic one. Decide separately who can read each record, how long to retain it and how to detect unapproved changes.

**Why a customer cares.** Two questions arrive sooner or later. "What did you send to that vendor about us?" and "You said our data was deleted. Can you show it?" A team that kept two clear records can answer both in an afternoon. A team that logged everything in one place has to admit that it does not know who read what.

## Scenario

An external support partner wants a trace of a failed address update. The customer’s agreement keeps identifiable data inside its home region. A customer also requested deletion. Prepare a diagnostic record, a sharing decision and evidence that deletion reaches each copy.

An **audit trail** records what happened and who acted. A diagnostic trace helps engineers follow one request. Both may contain sensitive information. Treat a replacement reference that can be linked back to a person as sensitive too.

The people are a support engineer who wants the partner’s help today, a partner in another region who has asked for "the full log", a **data owner** at the customer who approves each use of the data, and a privacy reviewer who checks the request. The failed update belongs to a member of the public whose address was typed into a note.

You succeed when the partner has enough to look for the fault, when nothing in the record points to the person, and when you can name the state of every remaining copy.

### How it works

#### Step 1. Draw the review boundary

```mermaid
flowchart TD
    A[Original event in home region] --> B[Restricted audit record]
    A --> C[Allowlisted diagnostic fields]
    C --> D{Sharing approved?}
    D -->|No| E[Keep internal]
    D -->|Yes| F[Send approved fields only]
```

The diagram starts with the original event, which stays in the home region. Two smaller records are made from it. One is the restricted audit record. The other holds only allowlisted diagnostic fields. That second record then meets a question: has sharing been approved? If the answer is no, it stays internal. If the answer is yes, the approved fields are sent and nothing else.

Keep the actor’s internal reference, time, action, outcome and case link in restricted storage under the agreed retention policy.

#### Step 2. Start the partner’s record from nothing

There are two ways to make a safe record from a full one.

| Approach | How it works | What happens when someone adds a field next month |
| --- | --- | --- |
| Remove what looks sensitive | Copy the record, then delete the name, the email and the note | The new field is sent, because nobody added it to the removal list |
| Copy what is approved | Start with an empty record and add named fields | The new field stays behind until someone approves it |

The second way is an **allowlist**, and it fails safely. For the partner, start with no fields. Include only approved service, operation and outcome codes. Drop messages, headers and free text even on failure.

#### Step 3. Check the values as well as the names

A field called `outcome` sounds harmless. It stops being harmless when a programmer writes `rejected at Fictional street` into it. So the allowlist has two levels: which fields may leave, and which values each field may hold. A short list of fixed codes leaves no room for a surprise.

#### Step 4. Ask who could still be recognized

Ask the data owner and privacy reviewer whether this combination could still identify someone. Three harmless codes and a time can point to one person when few people did the same thing. Count how many events share the same combination.

| What the partner would see | Events that match | What the partner could work out |
| --- | --- | --- |
| Profile update, rejected, Tuesday 09:14 | 1 | Whoever visited at 09:14. A colleague may know who that was |
| Profile update, rejected, Tuesday morning | 3 | A small group. The reviewer may still say no |
| Profile update, rejected, that week | 41 | Very little about one person |

These counts are fictional. The reviewer picks a wider time range until the group is large enough for the customer’s policy. A count is a warning light and never a guarantee, because the recipient may know something you do not.

#### Step 5. Record the sharing decision

Record the permitted destination and purpose before any transfer. A usable decision fits on five lines: who receives it, for what purpose, which fields, until when, and who approved it. If any line is empty, the record stays internal.

#### Step 6. Follow a deletion through every copy

A deletion request is approved once and carried out many times, because each copy is removed in its own way. Give every copy a state.

```mermaid
stateDiagram-v2
    [*] --> Found
    Found --> Removed: copy can be edited
    Found --> Waiting: copy expires on a date
    Removed --> Verified: someone looked and it is gone
    Waiting --> Verified: expiry confirmed
    Verified --> Found: a restore brought it back
```

The diagram shows the life of one copy during a deletion. The copy is first found and listed. A copy that can be edited, such as a database row, is removed. A copy that cannot be edited, such as a backup, waits for its expiry date. Either way, someone checks that it is gone, and only then is it verified. One arrow leads back. If a restore brings the data back, the copy is found again and the work starts over.

"Removed" and "verified" are separate on purpose. Running a delete command is an action. Looking again and finding nothing is evidence.

## Worked example

Start with a rejected profile update containing the note "Fictional street" and actor `agent-7`. The three approved values give the diagnostic summary `profile update rejected`. Both the note and actor stay out of that summary. If the outcome itself reads "rejected at Fictional street", withhold the whole summary. The extra words would expose the address through an otherwise permitted field.

Here is the allowlist from the program. It names three fields and the values each may hold.

| Field | Permitted values |
| --- | --- |
| `service` | `profile` |
| `operation` | `update` |
| `outcome` | `rejected`, `accepted` |

The function `project(event)` checks each of the three fields in turn. If a field is missing, holds something other than text or holds an unlisted value, the function returns `None` and nothing is shared. Otherwise it builds a new record from the three fields. This operation is called a **projection**.

Before you read the last column, predict it for each event.

| Event | What differs | First check that fails | Result |
| --- | --- | --- | --- |
| 1 | The original, with a note and an actor as well | None | Three fields: `profile`, `update`, `rejected` |
| 2 | `outcome` is `rejected at Fictional street` | The value is not listed | `None` |
| 3 | Empty record | `service` is missing | `None` |
| 4 | `outcome` is an empty list | The value is not text | `None` |

Look at event 1 again. The note and the actor were never checked and never copied. The program does not need to know that they exist. That is the strength of starting from nothing.

Event 4 looks odd, but broken programs do send such things. Without the check for text, Python would stop with an error when it looked for a list inside a set. A crash report can carry the whole event with it, which would leak the note through a side door.

```mermaid
sequenceDiagram
    participant S as Profile service
    participant A as Restricted audit
    participant P as Projection
    participant R as Privacy reviewer
    participant X as Partner
    S->>A: Actor, time, action and outcome
    S->>P: Full event
    P->>R: Three approved codes
    R->>R: Check group size and purpose
    R->>A: Decision and approver
    R->>X: Three approved codes
```

The diagram follows event 1. The profile service writes the actor, time, action and outcome to the restricted audit store. It passes the full event to the projection, which hands three approved codes to the privacy reviewer. The reviewer checks the group size and the purpose, writes the decision to the audit store and only then sends the three codes to the partner. The full event never reaches the reviewer or the partner.

For event 2 the partner receives nothing, but the event itself must survive inside. The restricted audit store keeps the actor and time, and a fixed reason code such as `outcome_not_listed`. Dropping the whole event would hide a fault from your own team.

Save the Python example as `review.py` and run `python3 review.py`. The input records are fictional. Nothing is sent to the partner.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, dictionaries, `isinstance` and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `{"rejected", "accepted"}` | A **set**, a collection that holds each value once. `x not in values` is true when the set does not hold `x` |
| `for k, values in allowed.items()` | Loop over a dictionary, taking each key with its value |
| `any(test for ...)` | True when at least one item passes the test. Here the test looks for a fault |
| `{k: event[k] for k in allowed}` | Build a new dictionary with one entry for each key in `allowed` |
| `dict(service="profile", ...)` | Another way to write `{"service": "profile", ...}` |
| `{**event, "outcome": []}` | A copy of `event` in which `outcome` has a new value |
| `set(safe) == set(allowed)` | True when both dictionaries have the same keys |
| `print(*safe.values())` | The star hands over the values one at a time, so they print side by side |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-05`.

<!-- run-example -->
```python
allowed = {
    "service": {"profile"},
    "operation": {"update"},
    "outcome": {"rejected", "accepted"},
}

def project(event):
    if any(not isinstance(event.get(k), str) or event[k] not in values
           for k, values in allowed.items()):
        return None
    return {k: event[k] for k in allowed}

event = dict(service="profile", operation="update", outcome="rejected",
             note="Fictional street", actor="agent-7")
safe = project(event)
assert safe and set(safe) == set(allowed)
assert project({**event, "outcome": "rejected at Fictional street"}) is None
assert project({}) is None
assert project({**event, "outcome": []}) is None
print(*safe.values())
```
```text
profile update rejected
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Removing the known sensitive fields and sending the rest | A field added next month is sent before anyone reviews it | Start from an empty record and copy approved fields |
| Checking field names only | An address travels inside a permitted field | Check each value against a short list of codes |
| Replacing a name with a code and calling the record anonymous | Whoever holds the lookup table, or can guess the input, turns the code back into a name | Treat the code as sensitive. Leave it out unless the partner needs it |
| Calling a deletion complete when the live row is gone | The search index, an export or a backup still holds the data | Give every copy a state, an owner and a date |
| Keeping the deletion list inside the database it protects | A restore from an old backup erases the list as well | Keep the register outside the backup, under its own access rules |

## Field case

### A backup restores a customer who left last week

A software provider deletes a former customer’s active workspace on Monday. Its approved retention policy keeps restricted recovery snapshots for 30 days. On Wednesday a storage failure forces the team to rebuild from Sunday’s snapshot. A successful database restore would bring back both the workspace and its old administrator.

The recovery team needs a **deletion register** outside the restored snapshot. In this exercise it holds an opaque workspace ID, effective time, decision reference and verification state under a separate access and retention policy. Treat the register as sensitive too.

| Step | Evidence to record |
| --- | --- |
| Restore in isolation with outbound jobs disabled | Snapshot ID, operator and approved recovery scope |
| Apply decisions newer than Sunday | Former workspace excluded, old access revoked |
| Rebuild derived copies | No corresponding search entries, queued exports or cached records |
| Verify unaffected workspaces | Control workspace still readable by an authorized user |

Distinguish removing active records from expiry of retained backups in the customer update. Use the agreed retention schedule and document outstanding copies.

**Decide whether to reopen.** The primary data checks pass. The search index finishes rebuilding, but the export scheduler still has a queued task for the closed account. What should the incident lead do?

<details>
<summary>Check the remaining side effect</summary>

Keep exports disabled, cancel or quarantine that task, verify the destination received nothing and record the result. Reopen verified functions separately if the recovery plan allows it. Releasing the scheduler could recreate a copy outside the recovered store.

</details>

## Practice

### 1. Basic · One request that morning

A partner knows which customer made the only request that morning. Can removing the name alone make a diagnostic event safe to release?

<details>
<summary>Check your reasoning</summary>

No. The remaining context may identify the customer. Check the combination of fields, the intended recipient and the approved purpose before sharing.

</details>

### 2. Intermediate · Prepare a ten-minute privacy review

Use only fictional records.

1. In `review.py`, compare `project(event)` with `project({**event, "outcome": "rejected at Fictional street"})`. Explain why a field name check alone would miss the difference.
2. Draw a checklist for a deletion request with one live row, one previously approved export and a backup that cannot be edited before it expires in 14 days.
3. For each copy, name an owner, the evidence needed and the earliest completion date you can justify. Draft a two-sentence progress update for the customer.

<details>
<summary>Check your evidence</summary>

Verify the request and any retention obligations. Remove eligible live rows, indexes and cached copies. Assign someone to confirm export removal. Track backup expiry and reapply deletions after restoration. Record evidence and unresolved copies without repeating the deleted details. A missing live row alone cannot establish completion.

The first projection contains three approved fields. The second returns `None`. Both events have the same field names, so a check of names alone passes both. A progress update after confirmed live deletion might read "Support has removed the live record. Operations is confirming export removal and will recheck backup expiry in 14 days."

</details>

### 3. Advanced · Make a deletion survive a restore, and prove it

Allow 45 to 60 minutes. Use only the Python standard library. The field case described a restore that brings a former customer back. Here you build the recovery that prevents it, together with an audit trail that shows when someone has edited it.

You need one new idea. A **digest** is a short value computed from every byte of some text. Change one character and the digest changes. [OPS-02](../OPS-02/README.md) uses digests to name one exact image. Here each audit entry stores the digest of the entry before it, so the entries form a chain. Editing an old entry breaks the link to the next one.

Copy this starter code into a new file. Do not edit `restore_v1`.

The starter code uses these pieces of Python.

| Code | What it means |
| --- | --- |
| `deepcopy(live)` | A complete copy, including the lists inside. Later changes to `live` do not reach it |
| `[n for n in backups if today >= n + KEEP_DAYS]` | A list of the nights that pass the test |
| `del backups[night]` | Remove that key and its value |
| `live.clear()` and `live.update(...)` | Empty the dictionary, then copy in the entries of another one |

```python
import json
from copy import deepcopy
from hashlib import sha256

KEEP_DAYS = 14                      # a nightly backup is removed 14 days after it is taken
live = {"ws-7": ["invoice 1", "invoice 2"], "ws-9": ["invoice 3"]}
search = {"invoice 1": "ws-7", "invoice 2": "ws-7", "invoice 3": "ws-9"}
exports = {"export-1": "ws-7", "export-2": "ws-9"}
backups = {}                        # night -> copy of live as it stood that night


def take_backup(night):
    backups[night] = deepcopy(live)


def expire_backups(today):
    for night in [n for n in backups if today >= n + KEEP_DAYS]:
        del backups[night]


def restore_v1(night):
    """The restore as you found it. Do not edit."""
    live.clear()
    live.update(deepcopy(backups[night]))
```

`live` holds two workspaces. `search` and `exports` are copies made from it. `take_backup` and `expire_backups` manage the nightly copies.

**Build this.**

1. `residual(ws)` returns the name of every copy that still holds a workspace, including each backup.
2. `delete(ws, day, actor, decision)` writes to a deletion register kept outside the backups, removes the workspace from the live data, the search index and the exports, and adds an audit entry. The entry names the decision reference and never the deleted contents.
3. `restore_v2(night, day, actor, control)` restores a backup, applies every deletion in the register, rebuilds the search index and returns `True` only if no deleted workspace is present and the control workspace is.
4. `first_break(entries)` returns the position of the first audit entry that does not fit the chain, or `None`.
5. Run this timeline. Take backups on nights 1 to 5. Delete `ws-7` on day 6. Take backups on nights 6 and 7. On day 8 restore the backup from night 5, first with `restore_v1` and then with `restore_v2`. Find the day on which the last copy of `ws-7` disappears.
6. Change the actor in one stored entry and show that `first_break` finds it. Then rewrite the whole trail from the start with a different actor. Does `first_break` notice? What else would you need?

Hand in the program, its output and two sentences for the customer about what is gone and what is still waiting.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the starter code.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `json.dumps(entry, sort_keys=True).encode()` | Write the entry as text with its keys in a fixed order, then turn the text into bytes |
| `sha256(...).hexdigest()` | The digest of those bytes, as text |
| `audit[-1]["seal"] if audit else "start"` | The seal of the last entry, or `"start"` when the list is empty |
| `{k: v for k, v in stored.items() if k != "seal"}` | A copy of the entry without its seal |
| `{item: ws for ws, items in live.items() for item in items}` | Two loops in one. For each workspace, and for each item in it, store the item with its workspace |
| `[name for name, held in [...] if held]` | The names whose test was true |
| `f"backup {night}"` | An **f-string**. Python replaces the part in braces with its value |
| `live.pop(ws, None)` | Remove the key if it is there. Do nothing if it is not |
| `delete("ws-7", day=6, ...)` | Inputs given by name, which makes the call easier to read |
| `range(8, 30)` and `break` | The whole numbers from 8 to 29. `break` leaves the loop at once |
| `forged, audit = audit, []` | Give the old trail a second name and start a new, empty one |

```python
register = {}                       # workspace -> decision, stored outside the backups
audit = []


def seal(entry):
    """Digest of one entry, including the digest of the entry before it."""
    return sha256(json.dumps(entry, sort_keys=True).encode()).hexdigest()


def record(day, actor, action, ref, outcome):
    entry = {"day": day, "actor": actor, "action": action, "ref": ref,
             "outcome": outcome, "previous": audit[-1]["seal"] if audit else "start"}
    audit.append({**entry, "seal": seal(entry)})


def first_break(entries):
    """Return the position of the first entry that does not fit the chain, or None."""
    previous = "start"
    for position, stored in enumerate(entries):
        entry = {k: v for k, v in stored.items() if k != "seal"}
        if entry["previous"] != previous or seal(entry) != stored["seal"]:
            return position
        previous = stored["seal"]
    return None


def rebuild_search():
    search.clear()
    search.update({item: ws for ws, items in live.items() for item in items})


def residual(ws):
    """Name every copy that still holds the workspace."""
    found = [name for name, held in [("live", ws in live),
                                     ("search", ws in search.values()),
                                     ("exports", ws in exports.values())] if held]
    return found + [f"backup {night}" for night in sorted(backups) if ws in backups[night]]


def remove_active(ws):
    live.pop(ws, None)
    rebuild_search()
    for name in [n for n, owner in exports.items() if owner == ws]:
        del exports[name]


def delete(ws, day, actor, decision):
    register[ws] = {"day": day, "decision": decision}
    remove_active(ws)
    record(day, actor, "delete", decision, "active copies removed")


def restore_v2(night, day, actor, control):
    """Restore, reapply every recorded deletion, then check a workspace that must survive."""
    restore_v1(night)
    for ws in register:
        remove_active(ws)
    rebuild_search()
    clean = not any(ws in live or ws in search.values() for ws in register)
    ready = clean and control in live
    record(day, actor, "restore", f"backup {night}", "ready" if ready else "held")
    return ready


for night in range(1, 6):
    take_backup(night)
delete("ws-7", day=6, actor="op-2", decision="D-31")
print("after deletion:", residual("ws-7"))
take_backup(6)
take_backup(7)

restore_v1(5)                       # day 8: the old restore brings the workspace back
print("old restore:", "ws-7" in live)
print("new restore ready:", restore_v2(5, day=8, actor="op-4", control="ws-9"))
print("ws-7 in live:", "ws-7" in live, "| ws-9 in live:", "ws-9" in live)

for today in range(8, 30):
    expire_backups(today)
    if not residual("ws-7"):
        print("last copy gone on day", today)
        break
record(today, "op-2", "verify", "D-31", "no copies found")

print("audit entries:", len(audit), "| break:", first_break(audit))
head = audit[-1]["seal"]            # a second team keeps this value
edited = deepcopy(audit)
edited[1]["actor"] = "op-9"
print("edited copy breaks at entry", first_break(edited))

forged, audit = audit, []
for old in forged:                  # someone rewrites the whole trail with a changed actor
    record(old["day"], "op-9", old["action"], old["ref"], old["outcome"])
print("forged trail breaks at", first_break(audit), "| matches saved head:",
      audit[-1]["seal"] == head)
```

```text
after deletion: ['backup 1', 'backup 2', 'backup 3', 'backup 4', 'backup 5']
old restore: True
new restore ready: True
ws-7 in live: False | ws-9 in live: True
last copy gone on day 19
audit entries: 3 | break: None
edited copy breaks at entry 1
forged trail breaks at None | matches saved head: False
```

A correct result has these features.

- **Five backups still hold the workspace after the deletion.** Nights 1 to 5 were taken before day 6. An honest status names them.
- **The old restore brings `ws-7` back.** The new one leaves it out and keeps `ws-9`, so the refusal is paired with a success.
- **The last copy goes on day 19.** The backup from night 5 is kept 14 days, and 5 + 14 = 19. The two backups taken after the deletion never held `ws-7`.
- **A single edit is found.** The seal of entry 1 no longer matches its contents.
- **A complete rewrite is not found by the chain alone.** Whoever can rewrite every entry can also recompute every digest. The last line shows the remedy. Another team keeps the newest digest, called the head, in a place the writer cannot reach. The forged trail ends in a different value.

A reviewer would also look for a register that sits outside `backups`, an audit trail free of invoice text, and a restore that reports `held` when the control workspace is missing.

A fair message to the customer reads "Your workspace was removed from the live system, search and exports on day 6, and a restore on day 8 did not bring it back. The last backup that contains it expires on day 19, and we will confirm that on the day."

</details>

## Quiz

1. Which field is most appropriate in the restricted audit trail when a reviewer must establish who acted?
   - A. An internal actor reference under controlled access
   - B. A full set of request headers
   - C. An unfiltered copy of the customer’s note

2. A former customer is absent from the restored database, but an export for that account is queued. What should recovery staff do before restarting delivery?
   - A. Restart delivery because database checks passed
   - B. Hold the task and verify that no new copy can be delivered
   - C. Allow one delivery and mark it expired

3. An earlier backup is restored. What preserves an approved deletion?
   - A. Marking the backup as previously approved
   - B. Deleting only the support ticket that requested removal
   - C. Reapplying recorded deletions before restored data becomes available

<details>
<summary>Answers and explanations</summary>

1. **A** — An internal reference can support accountability while limiting unrelated information.
2. **B** — Queued work can recreate deleted data outside the recovered store. Inspect and resolve that side effect before resuming.
3. **C** — A restored copy could bring back information removed from the live system.

</details>

## Interview

**Two minutes.** "A partner wants our logs to fix a fault, and a former customer has asked us to delete their data. How do you handle both?" The interviewer then adds that last night’s database was rebuilt from an old backup.

Score one point each for field minimization, destination approval, outstanding copies and verification after restore.

- **Field minimization.** You start from an empty record and check values as well as names.
- **Destination approval.** You name the recipient, the purpose and the person who approves before anything is sent.
- **Outstanding copies.** You list the copies that still exist, with an owner and a date for each.
- **Verification after restore.** You reapply recorded deletions before the restored data becomes available, then look for the data and find none.

## Handoff

Give the privacy reviewer a redacted status update. Keep the partner request on hold pending approval.

A useful update gives an outcome, a limitation, a next action and an owner. For example:

> "The diagnostic record for the failed update holds three codes and no personal data. It has not been sent. The live row and the search entry for the deleted customer are gone, and support checked both today. One export and the nightly backups still hold a copy. Operations owns both and will confirm the export by Friday and the last backup on its expiry date. Please approve or refuse the partner request, including the time range we may show."

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Filtering moves into shared plumbing.** One function in one program is easy to check. A real product has dozens of services, each writing its own logs. Teams filter in two places: in the service, so that sensitive values are never written, and again in the pipeline that carries the logs, as a second net.

```mermaid
flowchart LR
    A[Service writes codes] --> B[Collector with allowlist]
    B --> C[Engineering logs]
    B --> D[Partner view]
    A --> E[Audit store]
    E --> F[Named reviewers]
```

The diagram shows one service writing to two places. Its diagnostic codes go to a collector that applies an allowlist, and from there to the engineering logs and to a partner view. Its audit entries go straight to a separate store that only named reviewers can read. The two paths never merge.

**Tools teams use.**

- **OpenTelemetry Collector.** An open-source program that receives logs, traces and metrics and passes them on. Its [redaction processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.167.0/processor/redactionprocessor/README.md) deletes attributes that are missing from an allowed list and masks values that match a blocked pattern. That is this lesson’s rule as configuration. Check the stability label for your type of data before you depend on it, because the labels differ for traces and logs and they change.
- **A structured logging library.** It writes named fields instead of sentences, so an allowlist has something to work with.
- **Write-once storage.** Some storage can refuse changes to a stored record until a date passes. The OWASP Multi-Tenant Security Cheat Sheet recommends enforcing append-only audit records through database permissions or storage of this kind, and adding a way to detect changes as well.

**A scrambled name is still a name.** Teams often replace a user ID with its digest and feel safe. The [OpenTelemetry guidance](https://opentelemetry.io/docs/security/handling-sensitive-data/) warns that such values can be reversed in practice when the possible inputs are few and predictable, such as numeric user IDs. Anyone can compute the digest of every number from 1 to a million and compare.

**Deletion from backups has three common answers.** Let the backups expire on a known date, as in this lesson. Keep backups short. Or encrypt each customer’s data with its own key and destroy the key, which makes every remaining copy unreadable at once. The third is quick, but it needs care. The key also opens any copy you are obliged to keep.

**Where this lesson’s version breaks.**

- **People ask for text, eventually.** Some faults cannot be solved from codes. Agree in advance on a supervised route, such as a shared screen inside the home region, so that nobody attaches a full log to an email.
- **Some records must be kept.** Invoices and audit entries may be subject to a legal duty to retain them. The customer’s legal or compliance team decides what is deleted, what is kept and for how long. Record that decision beside the request.
- **Reading the audit trail is itself an event.** Log who opened it. Otherwise the most sensitive store in the system is the only one nobody watches.

### A real case

In May 2023 the United States government filed a [complaint against Amazon](https://www.ftc.gov/system/files/ftc_gov/pdf/Amazon-Complaint-%28Dkt.1%29.pdf) about its Alexa voice service. A complaint states what one side alleges. On the day it was filed, the Federal Trade Commission [announced a proposed settlement](https://www.ftc.gov/business-guidance/blog/2023/05/out-mouths-babes-ftc-says-amazon-kept-kids-alexa-voice-data-forever-even-after-parents-ordered) with a civil penalty of 25 million dollars. Read what follows as the government’s account.

According to the complaint, users and parents could ask for voice recordings to be deleted. Until mid-2019 the service deleted the audio and kept the written transcripts of the same recordings in other data stores. The complaint says that users were not told. When someone chose to delete a recording, the play button and the text both disappeared from the screen.

The complaint describes a second gap with location data. Some of it sat in secondary storage that deletion requests did not reach. The company noticed the problem in February 2018, marked it as corrected in October 2018, found in April 2019 that it was still there, and took corrective action in September 2019. Further deletion errors turned up until early 2022.

Take three things from this. A copy in another form, such as a transcript, is still a copy and belongs on your list. "Removed" and "verified" are different states, and a problem marked as corrected needs someone to look again. What the screen shows is a promise, so the wording a customer sees must match what the system does.

### Project task

Build a small privacy review kit for a fictional lending library called Sandpiper. Allow 60 to 90 minutes. You need Python and the SQLite that ships with it. The work prepares you for [CAP-05](../CAP-05/README.md), where every action must leave a record that a reviewer can check. Invent all the data. The patrons are the library’s members.

1. **Build the basic version.** Create a file with 20 events, one JSON object per line. Give them a service, an operation, an outcome, a branch, a patron reference and a note. Use two operations and three branches, in every combination. Make two of them faulty: one with a name inside `outcome` and one with a missing field. Write a program that produces a partner file with four approved fields and a summary of what was held back, by reason code.
   **Check.** The partner file has 18 lines. A search of it finds no patron reference and no note. The summary shows two held events and none of their contents.
2. **Extend it with a review.** Group the partner file by all four fields and list each group with fewer than five events. Then remove the branch field and count again. Write a five-line sharing decision: recipient, purpose, fields, end date and approver.
   **Check.** Your output shows at least one small group before the change, and you can explain in one sentence whether removing the branch was enough.
3. **Harden it with a deletion rehearsal.** Keep patrons in an SQLite file, copy that file as a backup and write an export. Delete one patron from the live file and the export, record the deletion in a separate register file, restore the backup over the live file and apply the register. Write a function that asks the live file, the backup and the export whether they hold the patron. Use an SQL query for the two SQLite files. A plain text search can still find a deleted row, because SQLite may leave the old bytes in the file until it reuses the space.
   **Check.** The function names three copies before the deletion, the backup only after it, two copies straight after the restore, and the backup only once the register has been applied. A second patron is still in the live file at the end. The register holds the patron’s reference too, so say who may read it and when its entries expire.

### Keep learning

- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Read "Event attributes" and "Data to exclude". It is the shortest good list of what belongs in a log and what does not. Suits a Basic or Intermediate reader.
- [Handling sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/) in the OpenTelemetry documentation. Read the part on the limits of hashing, then the configuration examples. Suits an Intermediate reader.
- [OWASP Multi-Tenant Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html). Read sections 7 and 8, on offboarding a tenant, restoring a backup and audit. Suits an Intermediate reader.
- [NIST Privacy Framework](https://www.nist.gov/privacy-framework). A voluntary framework for managing privacy risk across an organization. Read its overview to learn the vocabulary a customer’s privacy team may use. Suits an Advanced reader.
- [De-Identification of Personal Information, NISTIR 8053](https://csrc.nist.gov/pubs/ir/8053/final). A survey of how records are stripped of identity and how people are recognized again. Suits an Advanced reader.

## Sources

- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) distinguishes events worth recording from data to exclude. It also says to replace a malformed field and record the failure without discarding the whole security event.
- [OWASP tenant management](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) covers deletion across versions, replicas and backups, tamper-evident audit records and the care needed before destroying a tenant’s encryption key.
- [OWASP on tenant backup restore](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#tenant-backup-restore) calls for restoring into a separate resource and reapplying current access and retention rules.
- [United States v. Amazon.com, complaint filed 31 May 2023](https://www.ftc.gov/system/files/ftc_gov/pdf/Amazon-Complaint-%28Dkt.1%29.pdf), paragraphs 26 to 32, is the source for the real case. The FTC’s [article of the same day](https://www.ftc.gov/business-guidance/blog/2023/05/out-mouths-babes-ftc-says-amazon-kept-kids-alexa-voice-data-forever-even-after-parents-ordered) describes the proposed settlement.
- [OpenTelemetry on sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/) and the [redaction processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.167.0/processor/redactionprocessor/README.md) support the statements about allowlists in a log pipeline and the limits of hashing.

The group sizes, the retention periods and the policy in this lesson are teaching examples.

---

[← Service permissions and secret rotation](../SEC-04/README.md) · [Security and governance](../../topics/SEC.md) · [Threat modeling a customer deployment →](../SEC-06/README.md)
