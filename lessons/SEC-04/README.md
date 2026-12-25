# SEC-04 · Service permissions and secret rotation

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Python 3.10+** · Builds on [SEC-02](../SEC-02/README.md).

## Scenario

Two reporting workers share a scheduled export. Their vendor credential expires Friday. The vendor allows two active credentials during a planned change. How do you rotate without losing scheduled reports or giving the workers access to other accounts?

## Bound access first

Use separate workload identities for each environment. In this example, allow production workers to read one secret reference, read Alder’s daily totals and create a file under Alder’s report prefix. Deny listing secrets, deleting reports or reading Birch’s totals. Make the rotation job a separate identity. Prefer short-lived workload access when the vendor offers it.

```mermaid
flowchart TD
    A[Old version active] --> B[Enable new version]
    B --> C[Move first worker and verify]
    C --> D[Move second worker and verify]
    D --> E[Revoke old version]
    E --> F[Verify old denied and new accepted]
```

The overlap keeps workers running during migration. Give it a deadline. If a new worker fails its read check, pause and restore its previous configuration while the old version is valid. A suspected disclosure calls for a separate incident response.

## Simulate the sequence

Save as `rotate.py` and run `python3 rotate.py`. The numbers are public configuration versions. No credential material appears in the model. Use successful worker calls and version counts as evidence.

Run the example from the guide root with `python3 tools/example.py SEC-04`.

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

## Practice

Spend eight minutes changing the simulation. Add a third worker stuck on version 1. Insert a check before revocation that blocks the operation until all workers have switched.

<details>
<summary>Check the rollout</summary>

For this offline exercise, add `assert all(v == 2 for v in workers)` before removal. Use an explicit conditional stop in a deployed system because optimized Python can skip assertions. It should fail until the third worker reloads. A successful readiness check during overlap can conceal a stale worker because both versions work. Check the worker inventory against completed reports too.

</details>

## Interview

In two minutes, earn one point each for minimum permissions, migration evidence, a rollback point and proof of revocation. Explain what changes if the vendor supports one version only.

**Handoff.** Operations should verify the next scheduled report, record the cutover time and confirm old access is denied.

## Sources

- [OWASP secrets management](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Secrets_Management_Cheat_Sheet.md) covers phased rotation with overlapping credentials.
- [Kubernetes Secrets guidance](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/security/secrets-good-practices.md) explains how broad read or list permissions expose unrelated data.
