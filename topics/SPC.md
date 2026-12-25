# Specialist systems

[All topics](../README.md#learn-by-topic) / 5 lessons · [Study plans](../PLAN.md)

A job description mentions GPUs, live voice, document images or unreliable connections. Choose the lesson closest to the work and test the constraint that matters most.

**Useful before the first lesson** · [AI serving costs and routing](../lessons/AIM-06/README.md) · [Logs, metrics and distributed traces](../lessons/OPS-05/README.md)

## Lessons

### 1. [Inference performance and GPU sizing](../lessons/SPC-01/README.md)

Estimate whether a model fits on a GPU and decide which settings merit a real performance test.

SPC-01 · 40 min · [Worked example](../lessons/SPC-01/README.md#worked-example) · [Practice](../lessons/SPC-01/README.md#practice) · [Quiz](../lessons/SPC-01/README.md#quiz)

[Field case · Long contracts change how many users fit on a GPU](../lessons/SPC-01/README.md#field-case)

### 2. [Model adaptation and fine-tuning](../lessons/SPC-02/README.md)

Choose between updating the evidence, improving examples and training a model, then test for regressions.

SPC-02 · 40 min · [Worked example](../lessons/SPC-02/README.md#worked-example) · [Practice](../lessons/SPC-02/README.md#practice) · [Quiz](../lessons/SPC-02/README.md#quiz)

[Field case · Which labeling mistakes are worth training on?](../lessons/SPC-02/README.md#field-case)

### 3. [Voice and real-time interaction](../lessons/SPC-03/README.md)

Budget time to first audio and recover safely when a caller interrupts a reply.

SPC-03 · 35 min · [Worked example](../lessons/SPC-03/README.md#worked-example) · [Practice](../lessons/SPC-03/README.md#practice) · [Quiz](../lessons/SPC-03/README.md#quiz)

[Field case · A caller interrupts before hearing the cancellation fee](../lessons/SPC-03/README.md#field-case)

### 4. [Multimodal document processing](../lessons/SPC-04/README.md)

Check whether extracted invoice amounts, quantities and units support a reviewable draft.

SPC-04 · 35 min · [Worked example](../lessons/SPC-04/README.md#worked-example) · [Practice](../lessons/SPC-04/README.md#practice) · [Quiz](../lessons/SPC-04/README.md#quiz)

[Field case · The invoice balances even though the wrong store will pay](../lessons/SPC-04/README.md#field-case)

### 5. [Edge deployments and disconnected sites](../lessons/SPC-05/README.md)

Estimate offline storage, replay readings safely and tell operators when the data is current again.

SPC-05 · 40 min · [Worked example](../lessons/SPC-05/README.md#worked-example) · [Practice](../lessons/SPC-05/README.md#practice) · [Quiz](../lessons/SPC-05/README.md#quiz)

[Field case · A tunnel reconnects before the upload queue empties](../lessons/SPC-05/README.md#field-case)

## Try it without notes

Pick a deployment constraint and write a small acceptance test. Examples include time to first token, an interruption during a call or offline storage during a link failure.

<details>
<summary>What a good answer covers</summary>

State the unit, input conditions, passing threshold and fallback. Say what would still need to be measured on real equipment.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
