# OPS-03 · Cloud, private networks and infrastructure as code

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Python 3.10+** · Builds on [SYS-03](../SYS-03/README.md) and [SEC-04](../SEC-04/README.md).

## Scenario

A retailer runs order intake in the cloud but keeps its warehouse database on premises. A new reporting worker needs order totals. A proposed infrastructure change opens the database to a broad source range. Review the change without deploying resources or spending money.

**Infrastructure as code** means keeping desired resource settings in versioned files. Review the proposed plan against a drawing of the intended traffic, identity and storage boundaries. A network path gives connectivity. Application permissions still decide what someone can do.

## Draw approved connections

```mermaid
flowchart TD
    A[Store browser] -->|HTTPS 443| B[Public gateway]
    B -->|Private 8443| C[Private order API]
    C -->|Private link 5432| D[On-premises database]
    E[Reporting worker] -->|Private 8443| C
    D -->|Backup identity| F[Restricted regional vault]
```

Trace each arrow. The gateway authenticates stores, and the API limits access to their own orders. A reporting identity may call the totals endpoint. It has no database credentials. Only the backup job writes snapshots to the approved regional vault. Keep restore access separate.

## Review a change

Save as `plan.py` and run `python3 plan.py`. These fictional rules stand in for a reviewed plan. Each tuple represents source, destination and TCP port. Compare effective new connections with the approved set.

Run the example from the guide root with `python3 tools/example.py OPS-03`.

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

## Practice

Take ten minutes. Remove the unnecessary connection. Then simulate a second change that deletes the API’s database path. Does the additions check catch it?

<details>
<summary>Check your review</summary>

The additions check misses removed access. Compare `approved - after` for required missing paths too. Review routes, direction, identity policies and storage changes separately. A clean tuple comparison cannot establish that the private link works or that backups remain protected.

</details>

## Interview

In two minutes, earn one point each for identifying the public boundary, minimum worker access, a dangerous addition and a dangerous removal.

**Handoff.** Ask the platform owner for a corrected plan. Verify a totals request and denied direct database access in an authorized test environment before release.

## Sources

- [Terraform plan reference](https://github.com/hashicorp/terraform/blob/v1.10.0/website/docs/cli/commands/plan.mdx) explains previewing changes before applying them.
- [Kubernetes network policies](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/services-networking/network-policies.md) distinguish inbound and outbound rules for workloads.
