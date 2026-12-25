# SEC-05 · Privacy review and auditability

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Python 3.10+** · Builds on [SEC-01](../SEC-01/README.md) and [DAT-06](../DAT-06/README.md).

## Scenario

An external support partner wants a trace of a failed address update. The customer's agreement keeps identifiable data inside its home region. A customer also requested deletion. Prepare a diagnostic record, a sharing decision and evidence that deletion reaches each copy.

An **audit trail** records what happened and who acted. A diagnostic trace helps engineers follow one request. Both may contain sensitive information. Treat a replacement reference that can be linked back to a person as sensitive too.

## Draw the review boundary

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

Save as `review.py` and run `python3 review.py`. The two records are fictional. This local projection checks field values without sending anything.

Run the example from the guide root with `python3 tools/example.py SEC-05`.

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

## Practice

Take ten minutes to write a deletion checklist. An immutable backup expires in 14 days and a previously approved export still exists. Decide what you can confirm today.

<details>
<summary>Check your evidence</summary>

Verify the request and any retention obligations. Remove eligible live rows, indexes and cached copies. Assign someone to confirm export removal. Track backup expiry and reapply deletions after restoration. Record evidence and unresolved copies without repeating the deleted details. A missing live row alone cannot establish completion.

</details>

## Interview

In two minutes, score one point each for field minimization, destination approval, outstanding copies and verification after restore.

**Handoff.** Give the privacy reviewer a redacted status update. Keep the partner request on hold pending approval.

## Sources

- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) distinguishes events worth recording from data to exclude.
- [OWASP tenant management](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) covers deletion across versions, replicas and backups.
