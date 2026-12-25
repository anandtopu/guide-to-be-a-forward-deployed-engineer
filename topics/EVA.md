# Evaluation and experiments

[All topics](../README.md#learn-by-topic) / 5 lessons · [Study plans](../PLAN.md)

The new router gets more tickets right overall but misses an outage. Learn to design a test set, inspect failures and make a release decision.

**Useful before the first lesson** · [Turn a vague request into a pilot](../lessons/DSC-01/README.md)

## Lessons

### 1. [Score a support routing pilot](../lessons/EVA-01/README.md)

Compare missed emergencies and false alarms before deciding whether a new router deserves a shadow trial.

EVA-01 · 25 min · [Worked example](../lessons/EVA-01/README.md#worked-example) · [Practice](../lessons/EVA-01/README.md#practice) · [Quiz](../lessons/EVA-01/README.md#quiz)

[Field case · What four perfect catches can hide](../lessons/EVA-01/README.md#field-case)

### 2. [Representative evaluation sets](../lessons/EVA-02/README.md)

Create a small labeled test set that covers routine, rare and ambiguous requests and record how you settled disagreements.

EVA-02 · 35 min · [Worked example](../lessons/EVA-02/README.md#worked-example) · [Practice](../lessons/EVA-02/README.md#practice) · [Quiz](../lessons/EVA-02/README.md#quiz)

[Field case · When a tougher test makes error rates look worse](../lessons/EVA-02/README.md#field-case)

### 3. [Retrieval and answer evaluation](../lessons/EVA-03/README.md)

Find out whether a wrong answer arose from missing evidence or a mistake in using evidence.

EVA-03 · 35 min · [Worked example](../lessons/EVA-03/README.md#worked-example) · [Practice](../lessons/EVA-03/README.md#practice) · [Quiz](../lessons/EVA-03/README.md#quiz)

[Field case · A perfectly supported answer omits a required warning](../lessons/EVA-03/README.md#field-case)

### 4. [Agent traces and model graders](../lessons/EVA-04/README.md)

Use a record of actions to detect unsafe results a grader could miss by reading only the final message.

EVA-04 · 30 min · [Worked example](../lessons/EVA-04/README.md#worked-example) · [Practice](../lessons/EVA-04/README.md#practice) · [Quiz](../lessons/EVA-04/README.md#quiz)

[Field case · The approval arrived after the money moved](../lessons/EVA-04/README.md#field-case)

### 5. [Online experiments and drift](../lessons/EVA-05/README.md)

Design a gradual rollout and distinguish a change in customer traffic from a safety failure.

EVA-05 · 35 min · [Worked example](../lessons/EVA-05/README.md#worked-example) · [Practice](../lessons/EVA-05/README.md#practice) · [Quiz](../lessons/EVA-05/README.md#quiz)

[Field case · One busy account reverses the trial result](../lessons/EVA-05/README.md#field-case)

## Try it without notes

Compare a system that finds all four emergencies and sends two false alarms with one that finds three and sends none. Choose a release rule before picking a winner.

<details>
<summary>What a good answer covers</summary>

Report urgent recall of 4/4 versus 3/4. Explain the cost of a miss and who must agree to accept that risk.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
