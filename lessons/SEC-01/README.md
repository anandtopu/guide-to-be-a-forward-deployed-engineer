# SEC-01 · Data classification and trust boundaries

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 1 of 5

**25 minutes** · Beginner · Paper or Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Trace sensitive data into every copy and choose the smallest set of fields each recipient needs.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Data classification means deciding how carefully to handle information based on what it reveals. Two destinations can legitimately need different details about the same transaction.

A courier needs a street address to deliver a parcel. The team measuring daily delivery volume needs a count. If one household is the only delivery on a small street, even a count by street can reveal who received a parcel. Combining streets into a larger area can reduce that risk.

## Scenario

During a callback pilot a store supplies a contact address, free-text notes and a ticket number. Engineering wants to copy all three fields into logs to troubleshoot missed calls. The analyst only needs a daily count. Which copies should exist when a store requests deletion?

A **trust boundary** is where control over information changes. Treat a monitoring vendor and a downloadable report as separate destinations even if both are reached through your application.

### Inventory the copies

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

## Worked example

A proposed callback event has four fields, `request_ref`, `email`, `notes` and `status`. Compare them with the event log row in the policy table. Operations can find a request by its reference and count failures by status. Cross out `email` and `notes`. Those are the two names the checker flags for removal.

To check the field names in Python, save the example as `fields.py` and run `python3 fields.py`. This checks field names only.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-01`.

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

</details>

## Practice

### 1. Quick check

A callback failed. Does the analyst responsible for daily counts need the customer’s email to record that failure?

<details>
<summary>Check your reasoning</summary>

A count of failures can be computed from the outcome code. The support team may need contact details for the callback, but that is a separate purpose.

</details>

### 2. Hands-on task

Check for sensitive information inside otherwise permitted fields. Allow seven minutes.

1. On paper or in `fields.py`, compare two events with the same `request_ref` and `status` fields. One status is `FAILED`. The other is `FAILED for test@example.org`. Predict the result of checking the field names.
2. Design a second check that admits only `OK` and `FAILED` as status values. Try both events and a third event with no status.
3. Trace the error path through the diagram. List each destination that might receive a copy and name someone who could verify its cleanup.

<details>
<summary>Verify the boundary</summary>

The field check passes. Restrict status to approved codes and test that unexpected text is rejected before logging. Inspect error reporting and exports too. Record the owner of each cleanup task.

For example, test `event.get("status") in {"OK", "FAILED"}` for these strings. The plain code passes. The code with an address and the missing value both fail. On rejection, record a fixed error code without copying the raw value.

</details>

## Quiz

1. Which question best decides whether to collect free-text notes?
   - A. What approved task needs their contents?
   - B. How much space is available?
   - C. Can the field be made optional?

2. Which change crosses a trust boundary even if the application stays in one region?
   - A. Changing the color of an internal status indicator
   - B. Sorting the same local records by date
   - C. Sending operational events to an external monitoring provider

3. A live row has been removed. Which item still matters to the deletion plan?
   - A. Whether recovery from a backup could restore that row
   - B. The original field order
   - C. The interface’s default sort

<details>
<summary>Answers and explanations</summary>

1. **A** — Defining a use first helps avoid collecting sensitive information by default.
2. **C** — The external provider gains control over a copy of the data.
3. **A** — Backup expiry and restoration procedures affect how long old information can reappear.

</details>

## Interview

In two minutes, score one point each for a purpose, minimum fields, a secondary copy and a deletion constraint.

**Handoff.** Ask the data owner to approve retention and region details before enabling exports. Keep diagnostics limited to approved codes.

## Sources

- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) identifies sensitive fields to exclude from logs.
- [Digital Services Playbook, Play 11](https://github.com/usds/playbook/blob/gh-pages/_plays/11.md) asks who collects, shares and deletes personal information.

---

[Security and governance](../../topics/SEC.md) · [Authentication, SSO and delegation →](../SEC-02/README.md)
