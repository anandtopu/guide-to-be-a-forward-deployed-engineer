# SEC-04 · Service permissions and secret rotation

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 4 of 5

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SEC-02](../SEC-02/README.md)

**Goal.** Rotate an application credential without missing a scheduled job, then verify that the retired version is denied.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A service identity tells another system which program is calling. A credential proves that identity. Rotation replaces the proof. Least privilege means giving the program only the permissions required for its job.

A campus printer can read incoming print jobs. Replacing its access card should leave that role unchanged. If an older printer still uses the previous card, both printers might appear healthy until the old card is cancelled. Check which card each printer actually used.

## Scenario

Two reporting workers share a scheduled export. Their vendor credential expires Friday. The vendor allows two active credentials during a planned change. How do you rotate without losing scheduled reports or giving the workers access to other accounts?

### Bound access first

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

## Worked example

Write the workers’ current versions side by side. They start at `[1, 1]`. Enable version 2 and move one worker, giving `[2, 1]`. Both can still work because both versions are active, but removing version 1 now would strand the second worker. Move it too. At `[2, 2]`, retire version 1 and verify two ready workers and a refusal for the old version.

Save the Python example as `rotate.py` and run `python3 rotate.py`. The numbers are public configuration versions. No credential material appears in the model. Use successful worker calls and version counts as evidence.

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

## Practice

### 1. Quick check

Both workers returned successful reports while versions 1 and 2 were active. Is that enough evidence to remove version 1?

<details>
<summary>Check your reasoning</summary>

No. One worker could still be on version 1. Check successful calls with version 2 for every expected worker.

</details>

### 2. Hands-on task

Find a forgotten worker in eight minutes.

1. In `rotate.py`, change the initial list to `workers = [1, 1, 1]`. Keep the two existing migrations. Predict whether `healthy()` will pass during the overlap.
2. Immediately before removing version 1, add a check requiring every worker to use version 2. Run the file and identify where it stops.
3. Switch the third worker before that check. Rerun and record worker count and whether the retired version is accepted. Use only version identifiers as evidence.

<details>
<summary>Check the rollout</summary>

For this offline exercise, add `assert all(v == 2 for v in workers)` before removal. Use an explicit conditional stop in a deployed system because optimized Python can skip assertions. It should fail until the third worker reloads. A successful readiness check during overlap can conceal a stale worker because both versions work. Check the worker inventory against completed reports too.

After `workers[2] = 2` the report should show three ready workers and `False` for acceptance of the retired version.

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

3. Which observation verifies retirement?
   - A. The old version is denied and all migrated workers can complete their jobs
   - B. The new version exists
   - C. One report has finished

<details>
<summary>Answers and explanations</summary>

1. **A** — The worker needs enough access to finish its own report without administering other accounts.
2. **B** — A bounded overlap provides a recovery point while the issue is diagnosed.
3. **A** — Both the removal of old access and continuity of service matter.

</details>

## Interview

In two minutes, earn one point each for minimum permissions, migration evidence, a rollback point and proof of revocation. Explain what changes if the vendor supports one version only.

**Handoff.** Operations should verify the next scheduled report, record the cutover time and confirm old access is denied.

## Sources

- [OWASP secrets management](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Secrets_Management_Cheat_Sheet.md) covers phased rotation with overlapping credentials.
- [Kubernetes Secrets guidance](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/security/secrets-good-practices.md) explains how broad read or list permissions expose unrelated data.

---

[← Authorization and tenant isolation](../SEC-03/README.md) · [Security and governance](../../topics/SEC.md) · [Privacy review and auditability →](../SEC-05/README.md)
