# SEC-01 · Data classification and trust boundaries

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Beginner · 25 minutes · Paper or Python 3.10+** · Builds on [DSC-01](../DSC-01/README.md).

## Scenario

During a callback pilot a store supplies a contact address, free-text notes and a ticket number. Engineering wants to copy all three fields into logs to troubleshoot missed calls. The analyst only needs a daily count. Which copies should exist when a store requests deletion?

A **trust boundary** is where control over information changes. Treat a monitoring vendor and a downloadable report as separate destinations even if both are reached through your application.

## Inventory the copies

```mermaid
flowchart TD
    A[Store form] --> B[Callback service]
    B --> C[Restricted database]
    C --> D[Encrypted regional backup]
    B --> E[Operational events]
    B --> F[Daily counts]
```

Start with a fictional policy. Ask the customer to confirm it before implementation. The policy is a teaching assumption, not legal guidance.

| Destination | Minimum fields or content | Owner and lifetime |
| --- | --- | --- |
| Form and service | Ticket ID and email for contact. Remove unused notes from collection. | Support, through submission |
| Database | Ticket ID and email | Support, until seven days after closure |
| Backup | Protected snapshot | Operations, expire each copy after 14 days |
| Event log | Random request reference and status | Operations, seven days |
| Export | Reviewed daily totals | Analyst, thirty days |

Keep all copies in the approved region. Review small totals for possible identification. On deletion, remove live records and prevent old backups from restoring deleted data. Agree how to document outstanding backup expiry.

## Check a proposed log

On paper, cross out fields not listed for operations. Alternatively, save as `fields.py` and run `python3 fields.py`. This checks field names only.

Run the example from the guide root with `python3 tools/example.py SEC-01`.

<!-- run-example -->
```python
allowed = {"request_ref", "status"}

def unexpected(fields):
    return sorted(set(fields) - allowed)

assert unexpected(["request_ref", "status"]) == []
assert unexpected(["new_field"]) == ["new_field"]
print(unexpected(["request_ref", "email", "notes", "status"]))
```
```text
['email', 'notes']
```

## Practice

Spend seven minutes following an error through the diagram. A validation failure embeds an email inside `status`. Predict whether the check catches it and propose a control.

<details>
<summary>Verify the boundary</summary>

The field check passes. Restrict status to approved codes and test that unexpected text is rejected before logging. Inspect error reporting and exports too. Record the owner of each cleanup task.

</details>

## Interview

In two minutes, score one point each for a purpose, minimum fields, a secondary copy and a deletion constraint.

**Handoff.** Ask the data owner to approve retention and region details before enabling exports. Keep diagnostics limited to approved codes.

## Sources

- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) identifies sensitive fields to exclude from logs.
- [Digital Services Playbook, Play 11](https://github.com/usds/playbook/blob/gh-pages/_plays/11.md) asks who collects, shares and deletes personal information.
