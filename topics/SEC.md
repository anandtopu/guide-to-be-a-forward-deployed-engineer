# Security and governance

[All topics](../README.md#learn-by-topic) / 5 lessons · [Study plans](../PLAN.md)

One product serves several customers. Decide what data may cross each boundary, how to verify the caller and where to check access again.

**Useful before the first lesson** · [Turn a vague request into a pilot](../lessons/DSC-01/README.md)

## Lessons

### 1. [Data classification and trust boundaries](../lessons/SEC-01/README.md)

Trace sensitive data into every copy and choose the smallest set of fields each recipient needs.

SEC-01 · 25 min · [Worked example](../lessons/SEC-01/README.md#worked-example) · [Practice](../lessons/SEC-01/README.md#practice) · [Quiz](../lessons/SEC-01/README.md#quiz)

[Field case · A harmless count reveals a private destination](../lessons/SEC-01/README.md#field-case)

### 2. [Authentication, SSO and delegation](../lessons/SEC-02/README.md)

Distinguish a sign-in problem from an access problem by checking who issued a token, who should accept it and what it permits.

SEC-02 · 35 min · [Worked example](../lessons/SEC-02/README.md#worked-example) · [Practice](../lessons/SEC-02/README.md#practice) · [Quiz](../lessons/SEC-02/README.md#quiz)

[Field case · Payroll sign-in works but delegated access expires](../lessons/SEC-02/README.md#field-case)

### 3. [Authorization and tenant isolation](../lessons/SEC-03/README.md)

Build a permission matrix and test that account boundaries hold across database records, cached copies and files.

SEC-03 · 30 min · [Worked example](../lessons/SEC-03/README.md#worked-example) · [Practice](../lessons/SEC-03/README.md#practice) · [Quiz](../lessons/SEC-03/README.md#quiz)

[Field case · A manager changes teams while an export waits](../lessons/SEC-03/README.md#field-case)

### 4. [Service permissions and secret rotation](../lessons/SEC-04/README.md)

Rotate an application credential without missing a scheduled job, then verify that the retired version is denied.

SEC-04 · 30 min · [Worked example](../lessons/SEC-04/README.md#worked-example) · [Practice](../lessons/SEC-04/README.md#practice) · [Quiz](../lessons/SEC-04/README.md#quiz)

[Field case · A nightly importer missed a credential change](../lessons/SEC-04/README.md#field-case)

### 5. [Privacy review and auditability](../lessons/SEC-05/README.md)

Create a useful diagnostic record with approved fields and explain which data copies still need follow-up.

SEC-05 · 30 min · [Worked example](../lessons/SEC-05/README.md#worked-example) · [Practice](../lessons/SEC-05/README.md#practice) · [Quiz](../lessons/SEC-05/README.md#quiz)

[Field case · A backup restores a customer who left last week](../lessons/SEC-05/README.md#field-case)

## Try it without notes

Trace a request for an invoice from sign-in through the database and the audit log. Change the requested account to a different customer.

<details>
<summary>What a good answer covers</summary>

The service rejects the request before returning any private data. An operator can identify the failed action from the log without seeing the invoice.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
