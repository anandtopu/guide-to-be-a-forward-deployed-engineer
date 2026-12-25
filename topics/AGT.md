# Tools and agents

[All topics](../README.md#learn-by-topic) / 6 lessons · [Study plans](../PLAN.md)

An assistant can look up a booking. Should it also cancel one? Separate model suggestions from the permissions, limits and approvals that govern real actions.

**Useful before the first lesson** · [Prompt design and structured responses](../lessons/AIM-04/README.md) · [Service boundaries and storage choices](../lessons/SYS-02/README.md)

## Lessons

### 1. [Workflows and model decisions](../lessons/AGT-01/README.md)

Decide where a model can help route requests and when to send the decision to a person.

AGT-01 · 25 min · [Worked example](../lessons/AGT-01/README.md#worked-example) · [Practice](../lessons/AGT-01/README.md#practice) · [Quiz](../lessons/AGT-01/README.md#quiz)

[Field case · A high routing score hides a second request](../lessons/AGT-01/README.md#field-case)

### 2. [Function calling and validation](../lessons/AGT-02/README.md)

Allow a model to propose an order lookup while the application validates the input and enforces account access.

AGT-02 · 25 min · [Worked example](../lessons/AGT-02/README.md#worked-example) · [Practice](../lessons/AGT-02/README.md#practice) · [Quiz](../lessons/AGT-02/README.md#quiz)

[Field case · Validate what comes back from a tool](../lessons/AGT-02/README.md#field-case)

### 3. [State, durable execution and approvals](../lessons/AGT-03/README.md)

Resume an approved action after a restart and check that retries create only one local record.

AGT-03 · 35 min · [Worked example](../lessons/AGT-03/README.md#worked-example) · [Practice](../lessons/AGT-03/README.md#practice) · [Quiz](../lessons/AGT-03/README.md#quiz)

[Field case · A payment succeeds just before the worker crashes](../lessons/AGT-03/README.md#field-case)

### 4. [Prompt injection defenses and tool limits](../lessons/AGT-04/README.md)

Prevent a document from authorizing changes and stop tool calls before a resource limit is exceeded.

AGT-04 · 30 min · [Worked example](../lessons/AGT-04/README.md#worked-example) · [Practice](../lessons/AGT-04/README.md#practice) · [Quiz](../lessons/AGT-04/README.md#quiz)

[Field case · Two allowed lookups race for one budget](../lessons/AGT-04/README.md#field-case)

### 5. [Model Context Protocol and connectors](../lessons/AGT-05/README.md)

Explain how a connector advertises tools, then demonstrate why a listed tool can still reject a call.

AGT-05 · 30 min · [Worked example](../lessons/AGT-05/README.md#worked-example) · [Practice](../lessons/AGT-05/README.md#practice) · [Quiz](../lessons/AGT-05/README.md#quiz)

[Field case · The catalog tool disappears after an upgrade](../lessons/AGT-05/README.md#field-case)

### 6. [Memory, delegation and handoffs](../lessons/AGT-06/README.md)

Hand a specialist the minimum useful information and stop transfers when time or the case budget runs out.

AGT-06 · 30 min · [Worked example](../lessons/AGT-06/README.md#worked-example) · [Practice](../lessons/AGT-06/README.md#practice) · [Quiz](../lessons/AGT-06/README.md#quiz)

[Field case · A filtered handoff still carries the old chat](../lessons/AGT-06/README.md#field-case)

## Try it without notes

Draw the steps for a booking change. Mark the point at which an assistant must pause for confirmation. Try a duplicate request and an expired approval.

<details>
<summary>What a good answer covers</summary>

The duplicate produces one change at most. The expired approval stops execution. Identify where a reviewer can see each decision.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
