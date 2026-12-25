# EVA-01 · Score a support routing pilot

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 1 of 5

**25 minutes** · Beginner · Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Compare missed emergencies and false alarms before deciding whether a new router deserves a shadow trial.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

You should be able to run a Python script and read a fraction. Everything runs offline with the standard library.

## Key idea

An overall score gives every mistake equal weight. A customer may care much more about one kind of error. **Precision** asks how often an alarm is justified. **Recall** asks how many real emergencies triggered an alarm.

A fire detector sounds three times. Two alarms coincide with real fires, and a third fire goes undetected. Both precision and recall are 2/3 here. Removing just the false alarm brings precision to 2/2, while recall stays at 2/3 because one fire is still missed.

## Scenario

Your customer wants fewer interruptions for the on-call team. A proposed AI router would mark support tickets as `urgent` or `normal`. An unnecessary alert interrupts staff. A missed outage can leave every store unable to take payments.

Decide whether to advance the candidate to **shadow testing**, where it predicts in parallel while the existing router still makes every live decision.

The support lead sets two rules **before** seeing the results. The candidate must catch every urgent case in this exercise and raise fewer false alarms than the existing router. These thresholds are specific to this pilot.

```mermaid
flowchart TD
    A[Same labeled tickets for both routers] --> B[Count errors overall and by language]
    B --> C{Any urgent misses?}
    C -->|Yes| D[Hold and inspect the cases]
    C -->|No| E{Fewer false alarms?}
    E -->|No| D
    E -->|Yes| F[Shadow test with live routing unchanged]
```

## Worked example

1. Open [tickets.csv](tickets.csv). The 12 tickets, reference labels (`expected`) and both routers' predictions are synthetic. No model ran. The goal is to test the decision process.
2. Read T09, “Nadie puede cobrar desde ayer” (“Nobody has been able to take payments since yesterday”). The baseline, the existing router, flags an outage. The candidate sends it to the normal queue. This is a **miss**.
3. Read T10, an address change. The baseline marks it urgent. This is a **false alarm**. The candidate corrects it.
4. Predict which router gets more Spanish tickets right. Then run [lab.py](lab.py) from the repository root.

```sh
python3 lessons/EVA-01/lab.py
python3 -B -m unittest discover -s lessons/EVA-01 -v
```

Expect five passing tests. The script prints this report.

```text
all baseline: correct 9/12, urgent caught 4/4, false alarms 3
all candidate: correct 11/12, urgent caught 3/4, false alarms 0
en baseline: correct 6/8, urgent caught 3/3, false alarms 2
en candidate: correct 8/8, urgent caught 3/3, false alarms 0
es baseline: correct 3/4, urgent caught 1/1, false alarms 1
es candidate: correct 3/4, urgent caught 0/1, false alarms 0
NO SHIP: missed urgent T09
```

Both routers get three of four Spanish tickets right. They fail on different tickets. Look at **which errors** the customer can tolerate.

| Measure | Calculation | Baseline | Candidate |
| --- | --- | --- | --- |
| Accuracy | Correct routes / all tickets | 9/12 | 11/12 |
| Urgent precision | Correct urgent predictions / all urgent predictions | 4/7 | 3/3 |
| Urgent recall | Urgent cases caught / all real urgent cases | 4/4 | 3/4 |

Every urgent alert from the candidate was justified. It still missed one of four emergencies. **Hold the pilot.** If you see a missing-label error instead, check the CSV. The loader requires both kinds of ticket in each language so an empty group cannot silently pass.

## Practice

### 1. Quick check

A router sends three urgent alerts and all three are justified. What else do you need to know before declaring success?

<details>
<summary>Check your reasoning</summary>

Count how many emergencies actually occurred. Three justified alerts can still miss a fourth emergency. Check the missed cases by language too.

</details>

### 2. Simulate a revised candidate in five minutes

1. Suppose only T09 and T10 change to `urgent`. Predict accuracy, urgent recall, false alarms and the decision before running the change.
2. In a Python shell opened in `lessons/EVA-01`, import `load` and `report` from `lab`. Call `rows = load()` and change the `candidate` field only for the two matching IDs. Keep the reference labels fixed.
3. Run `report(rows)`. Compare the Spanish results with the first run and explain whether matching accuracy implies the same decision.

<details>
<summary>Check your solution</summary>

Run from the repository root in a shell.

```sh
(
  cd lessons/EVA-01 || exit 1
  python3 -B - <<'PY'
from lab import load, report

rows = load()
for ticket in rows:
    if ticket["id"] in {"T09", "T10"}:
        ticket["candidate"] = "urgent"
report(rows)
PY
)
```

The revised candidate still scores **11/12**. It catches **4/4** urgent tickets and produces **one** false alarm, down from the baseline's three. Expect `PASS: proceed to shadow testing only`. The [practice test](test_lab.py) checks this outcome. Editing predictions simulates a different result and tells us nothing about whether a real model can achieve it.
The Spanish group still has three correct routes out of four. Catching the urgent case now costs a false alarm on an address change. The original candidate had the opposite error.

</details>

## Quiz

1. A router raises five alerts. Four are real, and two other emergencies receive no alert. What is its urgent recall?
   - A. 4/5
   - B. 4/6
   - C. 5/6

2. Why compare results for each language?
   - A. A small group can contain a costly mistake hidden in the total.
   - B. A language with more examples always deserves a higher threshold.
   - C. Groups with one emergency provide precise long-term estimates.

3. What does passing the exercise authorize?
   - A. Replacing the live router immediately
   - B. Collecting parallel predictions with the existing router still in control
   - C. Skipping further testing for the smaller language group

<details>
<summary>Answers and explanations</summary>

1. **B** — Six emergencies occurred. The router caught four.
2. **A** — Reporting the counts separately exposes the missed outage while preserving the sample size.
3. **B** — The agreed gate allows a shadow test. Actual customer impact still requires evaluation.

</details>

## Interview

**Two-minute drill.** The customer says, “We improved accuracy and eliminated false alarms. Why are you holding the launch?” Answer in plain language, then explain how you would collect enough evidence to reconsider.

Award one point per item. Aim for four.

- Identify T09 and explain the operational cost of a delayed payment outage.
- Compare urgent recall and false alarms with counts for both routers.
- Explain why one Spanish outage cannot establish a general language gap.
- Propose a fresh, representative, human-reviewed test set and a safe next step if the rules pass.

**Handoff to the support lead.** Keep the existing router. Ask a bilingual reviewer to check T09 and label fresh urgent and normal examples from both queues using approved, redacted data. Have engineering record the router version, rerun on held-out cases and share misses by language before requesting a shadow trial. A live launch would need separate evidence on latency, cost and operational risk.

## Sources

- [scikit-learn model evaluation](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst) explains precision, recall and the tradeoff between them.
- [OpenAI Evals guide](https://github.com/openai/evals/blob/main/docs/build-eval.md) covers matching predictions against reference answers and versioning evaluation sets.
- [Azure sample evaluation guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) demonstrates reviewing synthetic examples for realism and comparing runs. Its worked task is question answering.

---

[Evaluation and experiments](../../topics/EVA.md) · [Representative evaluation sets →](../EVA-02/README.md)

**Two-hour path** · [Try the mock interview →](../../PLAN.md#mock-interview)
