# Integrations

[All topics](../README.md#learn-by-topic) / 7 lessons · [Study plans](../PLAN.md)

A customer sends an order. Your service stores it but the reply never arrives. Explore how APIs, retries, queues and reconciliation keep both sides in agreement.

**Useful before the first lesson** · [Python, files and data validation](../lessons/ENG-02/README.md)

## Lessons

### 1. [HTTP, REST and API contracts](../lessons/INT-01/README.md)

Specify the request and response for creating a ticket, and test how two client versions behave on invalid input.

INT-01 · 25 min · [Worked example](../lessons/INT-01/README.md#worked-example) · [Practice](../lessons/INT-01/README.md#practice) · [Quiz](../lessons/INT-01/README.md#quiz)

[Field case · A phone promises a ticket that the server has only queued](../lessons/INT-01/README.md#field-case)

### 2. [Pagination, rate limits and retry budgets](../lessons/INT-02/README.md)

Fetch every page without skipping IDs, waiting too long or following the same cursor forever.

INT-02 · 30 min · [Worked example](../lessons/INT-02/README.md#worked-example) · [Practice](../lessons/INT-02/README.md#practice) · [Quiz](../lessons/INT-02/README.md#quiz)

[Field case · A nightly export obeys every wait and still misses cutoff](../lessons/INT-02/README.md#field-case)

### 3. [Retry a support ticket import safely](../lessons/INT-03/README.md)

Handle a lost response by retrying safely, preserving one ticket per event and limiting repeated attempts.

INT-03 · 45 min · [Worked example](../lessons/INT-03/README.md#worked-example) · [Practice](../lessons/INT-03/README.md#practice) · [Quiz](../lessons/INT-03/README.md#quiz)

[Field case · A replay arrives after the duplicate record expires](../lessons/INT-03/README.md#field-case)

### 4. [Webhooks and message queues](../lessons/INT-04/README.md)

Acknowledge a saved delivery, prevent older snapshots from undoing newer ones and isolate invalid messages for review.

INT-04 · 35 min · [Worked example](../lessons/INT-04/README.md#worked-example) · [Practice](../lessons/INT-04/README.md#practice) · [Quiz](../lessons/INT-04/README.md#quiz)

[Field case · The webhook receipt and the worker acknowledgement mean different things](../lessons/INT-04/README.md#field-case)

### 5. [Synchronization and reconciliation](../lessons/INT-05/README.md)

Compare a baseline with two edited copies, recover missing records and protect changes made by both sides.

INT-05 · 30 min · [Worked example](../lessons/INT-05/README.md#worked-example) · [Practice](../lessons/INT-05/README.md#practice) · [Quiz](../lessons/INT-05/README.md#quiz)

[Field case · A completed change feed omits an unchanged ticket](../lessons/INT-05/README.md#field-case)

### 6. [Legacy connectors and offline transfer](../lessons/INT-06/README.md)

Validate an offline file before accepting it, recognize a repeated delivery and flag a changed batch for investigation.

INT-06 · 30 min · [Worked example](../lessons/INT-06/README.md#worked-example) · [Practice](../lessons/INT-06/README.md#practice) · [Quiz](../lessons/INT-06/README.md#quiz)

[Field case · Verify a large delivery on a small branch computer](../lessons/INT-06/README.md#field-case)

### 7. [Long-running jobs and compensation](../lessons/INT-07/README.md)

Resume a job after an uncertain response and compensate a confirmed refusal without duplicating an earlier reservation.

INT-07 · 35 min · [Worked example](../lessons/INT-07/README.md#worked-example) · [Practice](../lessons/INT-07/README.md#practice) · [Quiz](../lessons/INT-07/README.md#quiz)

[Field case · The release succeeds but its receipt disappears](../lessons/INT-07/README.md#field-case)

## Try it without notes

Draw the steps from accepting an event to issuing a receipt. Cross out the first response and walk through the retry.

<details>
<summary>What a good answer covers</summary>

Show the key that survives the retry, how the sender sees the first outcome, and where a conflicting change goes for investigation.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
