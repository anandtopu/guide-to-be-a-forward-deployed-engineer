# Software engineering

[All topics](../README.md#learn-by-topic) / 8 lessons · [Study plans](../PLAN.md)

Your teammate sends a file that breaks an import. Start by reproducing their setup, then follow a row through parsing, testing, debugging and review.

**Start here** · No prior lessons required.

## Lessons

### 1. [Terminal, Git and reproducible setup](../lessons/ENG-01/README.md)

Reproduce a bug in a fresh Git clone and reverse the commit that introduced it while keeping a teammate’s later work.

ENG-01 · 30 min · [Worked example](../lessons/ENG-01/README.md#worked-example) · [Practice](../lessons/ENG-01/README.md#practice) · [Quiz](../lessons/ENG-01/README.md#quiz)

[Field case · The fix works on a laptop but disappears in a clone](../lessons/ENG-01/README.md#field-case)

### 2. [Python, files and data validation](../lessons/ENG-02/README.md)

Convert two different exports into matching records, preserving identifiers and explaining which rows need human review.

ENG-02 · 30 min · [Worked example](../lessons/ENG-02/README.md#worked-example) · [Practice](../lessons/ENG-02/README.md#practice) · [Quiz](../lessons/ENG-02/README.md#quiz)

[Field case · A valid timestamp hides an unexpected column](../lessons/ENG-02/README.md#field-case)

### 3. [Collections, algorithms and complexity](../lessons/ENG-03/README.md)

Rank the busiest queues for each account and prove the result stays the same when the order of events changes.

ENG-03 · 30 min · [Worked example](../lessons/ENG-03/README.md#worked-example) · [Practice](../lessons/ENG-03/README.md#practice) · [Quiz](../lessons/ENG-03/README.md#quiz)

[Field case · Combining two shifts changes the winner](../lessons/ENG-03/README.md#field-case)

### 4. [Graphs, intervals and state](../lessons/ENG-04/README.md)

Schedule work that can finish, identify a circular dependency and explain which other tasks must wait.

ENG-04 · 30 min · [Worked example](../lessons/ENG-04/README.md#worked-example) · [Practice](../lessons/ENG-04/README.md#practice) · [Quiz](../lessons/ENG-04/README.md#quiz)

[Field case · Two imports share a scanner during a maintenance window](../lessons/ENG-04/README.md#field-case)

### 5. [Unit, integration and contract tests](../lessons/ENG-05/README.md)

Reproduce a type mismatch with a simulated service and prove that uncertain requests go to review.

ENG-05 · 30 min · [Worked example](../lessons/ENG-05/README.md#worked-example) · [Practice](../lessons/ENG-05/README.md#practice) · [Quiz](../lessons/ENG-05/README.md#quiz)

[Field case · The review queue looks right but the pager still rings](../lessons/ENG-05/README.md#field-case)

### 6. [Debugging an unfamiliar codebase](../lessons/ENG-06/README.md)

Trace a calendar-day error to the first wrong transformation and keep boundary cases as regression tests.

ENG-06 · 25 min · [Worked example](../lessons/ENG-06/README.md#worked-example) · [Practice](../lessons/ENG-06/README.md#practice) · [Quiz](../lessons/ENG-06/README.md#quiz)

[Field case · A missing hour turns out to be two readings with the same label](../lessons/ENG-06/README.md#field-case)

### 7. [Concurrency and bounded work](../lessons/ENG-07/README.md)

Limit simultaneous requests, recover permits after a timeout and show which depot failed without hiding successful readings.

ENG-07 · 35 min · [Worked example](../lessons/ENG-07/README.md#worked-example) · [Practice](../lessons/ENG-07/README.md#practice) · [Quiz](../lessons/ENG-07/README.md#quiz)

[Field case · A refresh runs out of time while requests wait in line](../lessons/ENG-07/README.md#field-case)

### 8. [Code review and coding assistants](../lessons/ENG-08/README.md)

Evaluate a suggested code change against a written rule and supply a small test that exposes unintended changes.

ENG-08 · 25 min · [Worked example](../lessons/ENG-08/README.md#worked-example) · [Practice](../lessons/ENG-08/README.md#practice) · [Quiz](../lessons/ENG-08/README.md#quiz)

[Field case · The generated test agrees with the generated mistake](../lessons/ENG-08/README.md#field-case)

## Try it without notes

Give a teammate a command that reproduces one bad input and a test that shows your fix. Include a second input that should still work.

<details>
<summary>What a good answer covers</summary>

A clean checkout should reproduce both results. Explain one case the fix deliberately leaves for human review.

</details>

---

[All topics](../README.md#learn-by-topic) · [Practice in the offline quiz](../README.md#offline-quiz) · [Mock interview](../PLAN.md#mock-interview)
