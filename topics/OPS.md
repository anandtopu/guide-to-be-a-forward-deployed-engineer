# Deployment and operations

[All topics](../README.md#learn-by-topic) / 8 lessons · [Study plans](../PLAN.md)

A deployment succeeds, yet some stores see stale data. Follow the release from its running process to the signals an on-call engineer needs to investigate and recover.

**Useful before the first lesson** · [Terminal, Git and reproducible setup](../lessons/ENG-01/README.md) · [DNS, TCP, TLS and load balancing](../lessons/SYS-03/README.md)

## Lessons

### 1. [Linux processes and runtime diagnosis](../lessons/OPS-01/README.md)

Separate a startup failure, a wrong port and a storage problem before choosing a repair.

OPS-01 · 25 min · [Worked example](../lessons/OPS-01/README.md#worked-example) · [Practice](../lessons/OPS-01/README.md#practice) · [Quiz](../lessons/OPS-01/README.md#quiz)

[Field case · A print service fails after exactly 240 jobs](../lessons/OPS-01/README.md#field-case)

### 2. [Containers and repeatable environments](../lessons/OPS-02/README.md)

Build a report container twice from the same base and verify that both copies serve the expected result.

OPS-02 · 40 min · [Worked example](../lessons/OPS-02/README.md#worked-example) · [Practice](../lessons/OPS-02/README.md#practice) · [Quiz](../lessons/OPS-02/README.md#quiz)

[Field case · Both sites run the same image but print different labels](../lessons/OPS-02/README.md#field-case)

### 3. [Cloud, private networks and infrastructure as code](../lessons/OPS-03/README.md)

Review a proposed network change for both unintended exposure and lost access to required services.

OPS-03 · 35 min · [Worked example](../lessons/OPS-03/README.md#worked-example) · [Practice](../lessons/OPS-03/README.md#practice) · [Quiz](../lessons/OPS-03/README.md#quiz)

[Field case · The approved infrastructure plan is a day old](../lessons/OPS-03/README.md#field-case)

### 4. [Delivery pipelines and rollback](../lessons/OPS-04/README.md)

Limit a release to one account and verify that turning it off leaves both older reads and writes working.

OPS-04 · 35 min · [Worked example](../lessons/OPS-04/README.md#worked-example) · [Practice](../lessons/OPS-04/README.md#practice) · [Quiz](../lessons/OPS-04/README.md#quiz)

[Field case · The app rolls back but the reports still break](../lessons/OPS-04/README.md#field-case)

### 5. [Logs, metrics and distributed traces](../lessons/OPS-05/README.md)

Use a request reference to separate time spent waiting in a queue from time spent doing work.

OPS-05 · 30 min · [Worked example](../lessons/OPS-05/README.md#worked-example) · [Practice](../lessons/OPS-05/README.md#practice) · [Quiz](../lessons/OPS-05/README.md#quiz)

[Field case · The slowest branch disappears in the company dashboard](../lessons/OPS-05/README.md#field-case)

### 6. [Reliability targets and incident response](../lessons/OPS-06/README.md)

Calculate a monthly reliability allowance and decide when current customer impact requires an immediate alert.

OPS-06 · 30 min · [Worked example](../lessons/OPS-06/README.md#worked-example) · [Practice](../lessons/OPS-06/README.md#practice) · [Quiz](../lessons/OPS-06/README.md#quiz)

[Field case · An outage starts while the monthly target is still green](../lessons/OPS-06/README.md#field-case)

### 7. [Recovery, backups and continuity](../lessons/OPS-07/README.md)

Restore a backup and a sequence of later changes, then test the data-loss and service-restoration targets separately.

OPS-07 · 35 min · [Worked example](../lessons/OPS-07/README.md#worked-example) · [Practice](../lessons/OPS-07/README.md#practice) · [Quiz](../lessons/OPS-07/README.md#quiz)

[Field case · A restored database can charge customers twice](../lessons/OPS-07/README.md#field-case)

### 8. [Kubernetes rollout and scaling](../lessons/OPS-08/README.md)

Diagnose repeated restarts during startup and calculate how much healthy capacity a queue needs.

OPS-08 · 35 min · [Worked example](../lessons/OPS-08/README.md#worked-example) · [Practice](../lessons/OPS-08/README.md#practice) · [Quiz](../lessons/OPS-08/README.md#quiz)

[Field case · More search pods can overload the database](../lessons/OPS-08/README.md#field-case)

## Try it without notes

Write a short recovery note for a release that starts returning old positions. Name the customer impact, the first signal to check, the rollback owner and the recovery test.

<details>
<summary>What a good answer covers</summary>

Have a partner follow it. They should be able to verify a fresh position at an affected store, even if the status page stayed green throughout.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
