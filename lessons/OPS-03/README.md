# OPS-03 · Cloud, private networks and infrastructure as code

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 3 of 10

**35 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-03](../SYS-03/README.md), [SEC-04](../SEC-04/README.md)

**Goal.** Review a proposed network change for both unintended exposure and lost access to required services.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A network rule describes who may connect to which destination and on which port. A plan previews proposed infrastructure changes. To review it, ask which paths it opens and which working paths it removes.

An office visitor needs directions to reception. Unlocking the records room gives them more access than requested. Closing the staff entrance at the same time would interrupt an existing workflow. A review must catch both mistakes.

Keep three things distinct when reading infrastructure code. **Configuration** describes what the team wants. **State** maps those declarations to resources the tool manages. The **live environment** is what actually exists now. A plan uses those inputs to predict changes. Inspect replacements and deletions as carefully as additions. A private service can become unavailable even when every new access rule is correctly restricted.

## Scenario

A retailer runs order intake in the cloud but keeps its warehouse database on premises, inside its own facilities. A new reporting worker needs order totals. A proposed infrastructure change opens the database to a broad source range. Review the change without deploying resources or spending money.

**Infrastructure as code** means keeping desired resource settings in versioned files. Review the proposed plan against a drawing of the intended traffic, identity and storage boundaries. A network path gives connectivity. Application permissions still decide what someone can do.

### Draw approved connections

```mermaid
flowchart TD
    A[Store browser] -->|HTTPS 443| B[Public gateway]
    B -->|Private 8443| C[Private order API]
    C -->|Private link 5432| D[On-premises database]
    E[Reporting worker] -->|Private 8443| C
    D -->|Backup identity| F[Restricted regional vault]
```

Trace each arrow. The gateway authenticates stores, and the API limits access to their own orders. A reporting identity may call the totals endpoint. It has no database credentials. Only the backup job writes snapshots, which are saved copies of the database, to the approved regional vault. Keep restore access separate.

## Worked example

Compare the old and proposed plans. Two connections appear for the first time. The reporting worker may call the API on port 8443, so that change passes. The internet may now reach the database on port 5432, but only the private API has permission for that connection. The review therefore reports `reject internet database 5432`.

Save the Python example as `plan.py` and run `python3 plan.py`. These fictional rules stand in for a reviewed plan. Each tuple represents source, destination and TCP port. Compare effective new connections with the approved set.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-03`.

<!-- run-example -->
```python
approved = {("gateway", "api", 8443), ("api", "database", 5432),
            ("report", "api", 8443)}
before = approved - {("report", "api", 8443)}
after = before | {("report", "api", 8443), ("internet", "database", 5432)}
added = after - before
denied = added - approved
assert ("report", "api", 8443) in added
assert ("report", "api", 8443) not in denied
assert denied == {("internet", "database", 5432)}
for src, dst, port in sorted(denied):
    print("reject", src, dst, port)
```
```text
reject internet database 5432
```

</details>

## Field case

### The approved infrastructure plan is a day old

A payment operations team wants to resize a private reporting worker before month end. The engineer shows a plan from yesterday that changes only CPU capacity. Overnight, the network team moved the worker to a replacement private subnet during an incident. The reporting application now depends on that change.

**Drift** occurs when deployed infrastructure differs from what the versioned configuration describes. Compare all three records before deciding whether to proceed.

| Setting | Configuration | Current environment | Customer needs |
| --- | --- | --- | --- |
| Worker CPU units | 4 | 2 | 4 |
| Subnet | Private A | Private B | Private B |
| Database route | Via A | Via B | Via B |

An updated plan could undo the network repair or replace the worker. Ask the network owner to confirm that B should persist. Bring the desired configuration into agreement, then generate a fresh plan against current state. Review replacement actions, route dependencies and downtime before applying the approved artifact. Keep plan files in restricted storage because they can contain sensitive values.

**Review a shortcut.** A colleague suggests skipping the refresh to make the change appear smaller. Which question would remain unanswered?

<details>
<summary>Compare the intended and actual paths</summary>

You would lose evidence that the plan accounted for the overnight change. Require an updated preview and a test from a representative reporting worker to the approved endpoint. Confirm that the existing payment service keeps its route too. No cloud deployment is needed for this paper review.

</details>

## Practice

### 1. Quick check

The reporting worker can reach the private API. Does that alone let it read every customer’s order?

<details>
<summary>Check your reasoning</summary>

No. A successful network connection says the service is reachable. The API still needs to verify the worker’s identity, allowed operations and customer scope.

</details>

### 2. Hands-on task

Test both directions of the proposed change in ten minutes.

1. Run `plan.py` once to see the unexpected path. Keep the original checks and append your experiment at the end.
2. Create `corrected` by subtracting the denied rules from `after`. Make a second set named `revised` that also removes the API-to-database rule.
3. Compare new additions against the approved set and compare required connections against `revised`. Print both results and decide whether to release.

<details>
<summary>Check your review</summary>

The additions check misses removed access. Compare `approved - revised` for required missing paths too. Review routes, direction, identity policies and storage changes separately. A clean tuple comparison cannot establish that the private link works or that backups remain protected.

If `revised = corrected - {("api", "database", 5432)}`, then `(revised - before) - approved` is empty, yet `approved - revised` contains the missing API connection. Hold the release until the required path is restored.

</details>

## Quiz

1. An approved plan changes CPU. The live subnet changed overnight during an incident. What evidence is needed before proceeding?
   - A. Yesterday's CPU diff alone
   - B. A plan that skips reading remote changes
   - C. A fresh comparison with the intended subnet and current resources

2. The plan contains no unexpected additions. Which failure could remain?
   - A. A required route was removed
   - B. Every declared path works in production
   - C. The reviewer necessarily tested every application

3. A restored service can reach the backup vault. What else matters before restoring data?
   - A. Whether the report worker can bypass the API
   - B. Whether the restore identity is permitted to read that backup
   - C. The number of public gateway addresses

<details>
<summary>Answers and explanations</summary>

1. **C** — The desired configuration may undo the emergency repair. Confirm the intended state and review changes to connectivity and replacement actions.
2. **A** — The original check compares only newly introduced connections.
3. **B** — Reachability does not authorize access to protected snapshots.

</details>

## Interview

In two minutes, earn one point each for identifying the public boundary, minimum worker access, a dangerous addition and a dangerous removal.

**Handoff.** Ask the platform owner for a corrected plan. Verify a totals request and denied direct database access in an authorized test environment before release.

## Sources

- [Terraform plan reference](https://github.com/hashicorp/terraform/blob/v1.10.0/website/docs/cli/commands/plan.mdx) explains previewing changes before applying them.
- [Kubernetes network policies](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/services-networking/network-policies.md) distinguish inbound and outbound rules for workloads.

---

[← Containers and repeatable environments](../OPS-02/README.md) · [Deployment and operations](../../topics/OPS.md) · [Delivery pipelines and rollback →](../OPS-04/README.md)
