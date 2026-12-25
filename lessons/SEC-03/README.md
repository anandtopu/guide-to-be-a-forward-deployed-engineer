# SEC-03 · Authorization and tenant isolation

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Python 3.10+** · Builds on [SEC-02](../SEC-02/README.md) and [DAT-01](../DAT-01/README.md).

## Scenario

Alder and Birch both have a file named `42.pdf`. Two support agents have the same job title. They should see different files, even when the second request hits a warm cache.

**Authorization** answers whether this actor may perform this action on this particular resource. A **tenant** is a customer organization whose data must remain separate from others. Start with a permission matrix. Every unlisted action is denied.

| Verified role | Own account’s ticket, cache and file | Other account’s resources | Export all |
| --- | --- | --- | --- |
| Agent | Read | Deny | Deny |
| Supervisor | Read | Deny | Deny |
| Suspended | Deny | Deny | Deny |

## Follow each read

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

Save as `isolation.py` and run `python3 isolation.py`. The two records and three stores are synthetic. Each result includes its origin so any mix-up is visible.

Run the example from the guide root with `python3 tools/example.py SEC-03`.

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

## Practice

Spend eight minutes adding a `trainee` role that can read the row but cannot obtain cached data or files. Write three expectations before updating the check.

<details>
<summary>Check the rule</summary>

A trainee in Alder may read Alder’s row. Deny Birch’s row and both other stores, even within Alder. If the file opens, check whether a general role list granted access before the resource-specific decision.

</details>

## Interview

In two minutes, score one point each for trusted membership, default denial, separate keys and tests with matching IDs.

**Handoff.** Have the customer confirm the matrix. Repeat the tests after changes to membership or storage layout.

## Sources

- [OWASP authorization guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authorization_Cheat_Sheet.md) recommends checks on every request.
- [OWASP tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) covers tenant context across caches, data stores and files.
