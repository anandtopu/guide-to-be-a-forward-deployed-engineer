# SEC-03 · Authorization and tenant isolation

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 3 of 5

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SEC-02](../SEC-02/README.md), [DAT-01](../DAT-01/README.md)

**Goal.** Build a permission matrix and test that account boundaries hold across database records, cached copies and files.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A role describes a person’s duties. A resource is the specific item they want to access. To grant permission, check both their role and their relationship to the item.

Two teachers may both grade assignments, yet each should see work only from their assigned classes. Checking just the title “teacher” misses the class boundary. The same check must apply when a teacher downloads a file instead of reading it on screen.

## Scenario

Alder and Birch both have a file named `42.pdf`. Two support agents have the same job title. They should see different files, even when the second request hits a warm cache.

**Authorization** answers whether this actor may perform this action on this particular resource. A **tenant** is a customer organization whose data must remain separate from others. Start with a permission matrix. Every unlisted action is denied.

| Verified role | Own account’s ticket, cache and file | Other account’s resources | Export all |
| --- | --- | --- | --- |
| Agent | Read | Deny | Deny |
| Supervisor | Read | Deny | Deny |
| Suspended | Deny | Deny | Deny |

### Follow each read

```mermaid
flowchart TD
    A[Verified session] --> B{Role and account match?}
    B -->|No| C[Deny before lookup]
    B -->|Yes| D[Account and ticket key]
    D --> E[Database row]
    D --> F[Cache entry]
    D --> G[File]
```

The service derives membership from the session and applies the same rule before each lookup. Isolation must continue through storage keys. A shared cache keyed only by number can mix records despite a correct database filter.

## Worked example

Follow an agent signed in to Alder. Reading Alder’s ticket 42 returns `Alder-row`. Requesting Birch’s ticket 42 with that same session returns no record because the account differs. Repeat the check for the cached copy and the file. An Alder agent should see only `Alder-cache` and `Alder-file`. If that agent is suspended, even Alder’s own resources must be denied.

Save the Python example as `isolation.py` and run `python3 isolation.py`. The two records and three stores are synthetic. Each result includes its origin so any mix-up is visible.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-03`.

<!-- run-example -->
```python
stores = {
    kind: {(acct, 42): f"{acct}-{kind}" for acct in ("Alder", "Birch")}
    for kind in ("row", "cache", "file")
}

def read(session, account, kind):
    member, role = session
    if role not in {"agent", "supervisor"} or member != account:
        return None
    return stores[kind].get((member, 42))

for kind in stores:
    for account, other in [("Alder", "Birch"), ("Birch", "Alder")]:
        session = (account, "agent")
        assert read(session, account, kind) == f"{account}-{kind}"
        assert read(session, other, kind) is None
        assert read((account, "suspended"), account, kind) is None
    print(kind, "isolated")
```
```text
row isolated
cache isolated
file isolated
```

</details>

## Practice

### 1. Quick check

An agent has already viewed Alder’s ticket 42. Can the next agent from Birch reuse that saved result because the ticket number matches?

<details>
<summary>Check your reasoning</summary>

No. A warm cache already contains a saved result, but its contents belong to Alder. Verify the second agent’s membership first, then use Birch’s distinct key.

</details>

### 2. Hands-on task

Add a trainee role with access to one kind of resource. Allow eight minutes.

1. Define the rule before editing `isolation.py`. A trainee may read their own account’s row only. Write expected results for an own-account row, another account’s row and both copies of the file.
2. Add a session `("Alder", "trainee")` and assertions covering the row, cache and file. Run these tests before changing `read`.
3. Keep the account check independent of role. Update the allowed resource types for trainees and rerun the file, including the original suspended-user checks.

<details>
<summary>Check the rule</summary>

A trainee in Alder may read Alder’s row. Deny Birch’s row and both other stores, even within Alder. If the file opens, check whether a general role list granted access before the resource-specific decision.

For the trainee, `read(session, "Alder", "row")` should give `"Alder-row"`. Both file requests and the Alder cache request should return `None`. Existing agents must retain their original access.

</details>

## Quiz

1. Why test users with the same role and ticket number in different accounts?
   - A. It removes the need for a file check
   - B. It isolates whether membership affects access
   - C. It proves all roles can share files

2. The table contains no permission for a newly added export action. What is the safe default?
   - A. Give it to supervisors automatically
   - B. Allow it for any user who can read one row
   - C. Deny until a specific permission is approved

3. The database enforces membership correctly. Which other path still needs an isolation test?
   - A. Cached responses and downloadable files
   - B. Only expired login sessions
   - C. Only the login page

<details>
<summary>Answers and explanations</summary>

1. **B** — Keeping the other inputs fixed makes an account mix-up visible.
2. **C** — Bulk export is a separate ability with different consequences.
3. **A** — Both stores can return copies without another database lookup.

</details>

## Interview

In two minutes, score one point each for trusted membership, default denial, separate keys and tests with matching IDs.

**Handoff.** Have the customer confirm the matrix. Repeat the tests after changes to membership or storage layout.

## Sources

- [OWASP authorization guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authorization_Cheat_Sheet.md) recommends checks on every request.
- [OWASP tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) covers tenant context across caches, data stores and files.

---

[← Authentication, SSO and delegation](../SEC-02/README.md) · [Security and governance](../../topics/SEC.md) · [Service permissions and secret rotation →](../SEC-04/README.md)
