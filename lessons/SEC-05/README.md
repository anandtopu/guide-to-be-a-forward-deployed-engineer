# SEC-05 · Privacy review and auditability

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 5 of 5

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SEC-01](../SEC-01/README.md), [DAT-06](../DAT-06/README.md)

**Goal.** Create a useful diagnostic record with approved fields and explain which data copies still need follow-up.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A privacy review asks what information someone could infer from a record and whether they have permission to receive it. Auditability means another reviewer can later verify what the team did and why.

A partner investigating a slow appointment system may need an error code and duration. A patient name adds no diagnostic value. Even a precise time and a rare appointment type together could identify the visitor, so the reviewer may choose a time range instead.

## Scenario

An external support partner wants a trace of a failed address update. The customer's agreement keeps identifiable data inside its home region. A customer also requested deletion. Prepare a diagnostic record, a sharing decision and evidence that deletion reaches each copy.

An **audit trail** records what happened and who acted. A diagnostic trace helps engineers follow one request. Both may contain sensitive information. Treat a replacement reference that can be linked back to a person as sensitive too.

### Draw the review boundary

```mermaid
flowchart TD
    A[Original event in home region] --> B[Restricted audit record]
    A --> C[Allowlisted diagnostic fields]
    C --> D{Sharing approved?}
    D -->|No| E[Keep internal]
    D -->|Yes| F[Send approved fields only]
```

1. Keep the actor’s internal reference, time, action, outcome and case link in restricted storage under the agreed retention policy.
2. For the partner, start with no fields. Include only approved service, operation and outcome codes. Drop messages, headers and free text even on failure.
3. Ask the data owner and privacy reviewer whether this combination could still identify someone. Record the permitted destination and purpose before any transfer.

## Worked example

Start with a rejected profile update containing the note “Fictional street” and actor `agent-7`. The three approved values give the diagnostic summary `profile update rejected`. Both the note and actor stay out of that summary. If the outcome itself reads “rejected at Fictional street”, withhold the whole summary. The extra words would expose the address through an otherwise permitted field.

Save the Python example as `review.py` and run `python3 review.py`. The input records are fictional. The function builds a smaller record by selecting only permitted fields. This operation is called a projection. Nothing is sent to the partner.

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

## Practice

### 1. Quick check

A partner knows which customer made the only request that morning. Can removing the name alone make a diagnostic event safe to release?

<details>
<summary>Check your reasoning</summary>

The remaining context may identify the customer. Check the combination of fields, the intended recipient and the approved purpose before sharing.

</details>

### 2. Hands-on task

Prepare a ten-minute privacy review using only fictional records.

1. In `review.py`, compare `project(event)` with `project({**event, "outcome": "rejected at Fictional street"})`. Explain why a field name check alone would miss the difference.
2. Draw a checklist for a deletion request with one live row, one previously approved export and a backup that cannot be edited before it expires in 14 days.
3. For each copy, name an owner, the evidence needed and the earliest completion date you can justify. Draft a two-sentence progress update for the customer.

<details>
<summary>Check your evidence</summary>

Verify the request and any retention obligations. Remove eligible live rows, indexes and cached copies. Assign someone to confirm export removal. Track backup expiry and reapply deletions after restoration. Record evidence and unresolved copies without repeating the deleted details. A missing live row alone cannot establish completion.

The first projection contains three approved fields. The second returns `None`. A progress update after confirmed live deletion might read “Support has removed the live record. Operations is confirming export removal and will recheck backup expiry in 14 days.”

</details>

## Quiz

1. Which field is most appropriate in the restricted audit trail when a reviewer must establish who acted?
   - A. An internal actor reference under controlled access
   - B. A full set of request headers
   - C. An unfiltered copy of the customer’s note

2. All diagnostic values pass the code checks. What should happen before sharing?
   - A. Assume the recipient has permission for every region
   - B. Send the original trace so the partner can compare
   - C. Check the destination and purpose with the authorized reviewer

3. An earlier backup is restored. What preserves an approved deletion?
   - A. Reapplying recorded deletions before restored data becomes available
   - B. Marking the backup as previously approved
   - C. Deleting only the support ticket that requested removal

<details>
<summary>Answers and explanations</summary>

1. **A** — An internal reference can support accountability while limiting unrelated information.
2. **C** — Checking data format cannot grant permission to transfer it.
3. **A** — A restored copy could bring back information removed from the live system.

</details>

## Interview

In two minutes, score one point each for field minimization, destination approval, outstanding copies and verification after restore.

**Handoff.** Give the privacy reviewer a redacted status update. Keep the partner request on hold pending approval.

## Sources

- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) distinguishes events worth recording from data to exclude.
- [OWASP tenant management](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) covers deletion across versions, replicas and backups.

---

[← Service permissions and secret rotation](../SEC-04/README.md) · [Security and governance](../../topics/SEC.md) · [Choose another topic →](../../README.md#learn-by-topic)
