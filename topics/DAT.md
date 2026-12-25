# Data and SQL

[All topics](../README.md#learn-by-topic) / 8 lessons · [Study plans](../PLAN.md)

Two retailers both have a ticket 42. Learn to keep them separate, ask useful questions with SQL and repair reports when old data changes.

**Start here** · No prior lessons required.

## Lessons

### 1. [Relational models and business objects](../lessons/DAT-01/README.md)

Sketch a small database that keeps separate customers’ tickets distinct and tells you who should act next.

DAT-01 · 25 min · [Worked example](../lessons/DAT-01/README.md#worked-example) · [Practice](../lessons/DAT-01/README.md#practice) · [Quiz](../lessons/DAT-01/README.md#quiz)

[Field case · Let several people follow a ticket without giving it several owners](../lessons/DAT-01/README.md#field-case)

### 2. [SQL joins, aggregation and nulls](../lessons/DAT-02/README.md)

Count open tickets and assignments separately while keeping customers with zero open tickets in the report.

DAT-02 · 25 min · [Worked example](../lessons/DAT-02/README.md#worked-example) · [Practice](../lessons/DAT-02/README.md#practice) · [Quiz](../lessons/DAT-02/README.md#quiz)

[Field case · A refund report triples a charge](../lessons/DAT-02/README.md#field-case)

### 3. [Transactions, constraints and isolation](../lessons/DAT-03/README.md)

Make an assignment and its audit entry succeed or fail together, then distinguish a busy database from a duplicate assignment.

DAT-03 · 35 min · [Worked example](../lessons/DAT-03/README.md#worked-example) · [Practice](../lessons/DAT-03/README.md#practice) · [Quiz](../lessons/DAT-03/README.md#quiz)

[Field case · A dispatcher saves an old screen after the lock has cleared](../lessons/DAT-03/README.md#field-case)

### 4. [Windows, time series and cohorts](../lessons/DAT-04/README.md)

Identify the first owner of each ticket, resolve tied event times and calculate wait time for the day a request opened.

DAT-04 · 30 min · [Worked example](../lessons/DAT-04/README.md#worked-example) · [Practice](../lessons/DAT-04/README.md#practice) · [Quiz](../lessons/DAT-04/README.md#quiz)

[Field case · A running backlog skips the busiest moment](../lessons/DAT-04/README.md#field-case)

### 5. [Indexes and query plans](../lessons/DAT-05/README.md)

Compare two database access plans and decide whether an index suits the actual filter and sort order.

DAT-05 · 30 min · [Worked example](../lessons/DAT-05/README.md#worked-example) · [Practice](../lessons/DAT-05/README.md#practice) · [Quiz](../lessons/DAT-05/README.md#quiz)

[Field case · Index only the open queue](../lessons/DAT-05/README.md#field-case)

### 6. [Data quality and schema evolution](../lessons/DAT-06/README.md)

Convert records from two vendor formats, hold uncertain data for review and reconcile the outcome with the input count.

DAT-06 · 30 min · [Worked example](../lessons/DAT-06/README.md#worked-example) · [Practice](../lessons/DAT-06/README.md#practice) · [Quiz](../lessons/DAT-06/README.md#quiz)

[Field case · A supplier migration passes every row check and still bills too much](../lessons/DAT-06/README.md#field-case)

### 7. [Pipelines, backfills and change capture](../lessons/DAT-07/README.md)

Replay historical shipments without undoing later corrections or bringing canceled shipments back.

DAT-07 · 35 min · [Worked example](../lessons/DAT-07/README.md#worked-example) · [Practice](../lessons/DAT-07/README.md#practice) · [Quiz](../lessons/DAT-07/README.md#quiz)

[Field case · Restart an import without skipping a cancellation](../lessons/DAT-07/README.md#field-case)

### 8. [Warehouses, lineage and operational analytics](../lessons/DAT-08/README.md)

Trace a dashboard total to its source records and repair the exact dates affected by a correction.

DAT-08 · 30 min · [Worked example](../lessons/DAT-08/README.md#worked-example) · [Practice](../lessons/DAT-08/README.md#practice) · [Quiz](../lessons/DAT-08/README.md#quiz)

[Field case · A weekly service metric changes while the shipment total stays flat](../lessons/DAT-08/README.md#field-case)

## Try it without notes

Sketch two accounts with overlapping ticket numbers. Add one account with no tickets. Write a query that returns a count for every account.

<details>
<summary>What a good answer covers</summary>

The empty account should appear with zero. A duplicate delivery should leave the count unchanged. Explain which key guarantees this.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
