# Pick a learning plan

[Home](README.md) · [Catalog](CATALOG.md) · [Research](SOURCES.md)

Start with the role description. Underline the verbs. “Integrate our platform with customer systems” calls for a different demonstration from “optimize GPU inference.” If you don’t have a listing, use the support integration project.

## Start with one case

A retailer wants faster help for stores. The help desk retries requests, different accounts reuse ticket numbers, and urgent payment outages must reach a human. The four lessons use **separate synthetic samples** from this domain. The ticket IDs in one exercise do not identify rows in another.

| Session | Open this lesson | What to keep |
| --- | --- | --- |
| 25 min | [DSC-01 · Scope a pilot](lessons/DSC-01/README.md) | A five-line proposal with a measurable outcome and a stop condition. |
| 25 min | [DAT-01 · Model ticket ownership](lessons/DAT-01/README.md) | A callback list that survives a handoff and a reused ticket number. |
| 45 min | [INT-03 · Handle a lost reply](lessons/INT-03/README.md) | A retry function that passes the four practice checks. |
| 25 min | [EVA-01 · Evaluate routing](lessons/EVA-01/README.md) | A decision with counts of urgent misses and false alarms. |

The estimates total **two hours** if you already know basic Python and SQL. New to code? Start with the two paper exercises and the table in EVA-01. Use ENG-01, ENG-02, DAT-02 and DAT-03 in the [catalog](CATALOG.md) to build up to INT-03. You can use the linked references and practice briefs while full lessons are being written.

## Ten sessions before an interview

Budget about an hour per session. This is a rehearsal schedule for someone who can already build a small program. Use the IDs to find exercises in the [catalog](CATALOG.md). If you stall on a prerequisite, use the longer path below.

| Session | Rehearse | Evidence to save |
| --- | --- | --- |
| 1 | Read the job and do DSC-01 and IVW-01 aloud. | A map of who does what, a baseline and three questions you still have. |
| 2 | Extend DAT-01 with an empty account and tied assignment timestamps. Apply DAT-02 and DAT-04, breaking ties by step. | SQL that preserves empty accounts and returns one latest owner per ticket. |
| 3 | Build the INT-02 fake client and attempt IVW-02 under time pressure. | A trace of pages fetched and tests for rate limits and duplicates. |
| 4 | Do INT-03. Then remove the account from a scratch copy’s uniqueness rule and diagnose the failing test. | The reproduction, smallest correction and an explanation of why retries are safe. |
| 5 | Try IVW-04. Add SYS-01 capacity math, SEC-03 permissions and OPS-05 tracing. | A labeled system diagram and a new constraint that changes one decision. |
| 6 | Score EVA-01. Explain the decision once to an operator and once to an engineer. | A two-minute recording or transcript using counts from the sample. |
| 7 | Pick a drill from the role table below. | One failure you intentionally tested and how you detected it. |
| 8 | Do a one-hour version of IVW-06. Deliver a narrow feature and write down omissions. | A runnable submission with a client note and explicit assumptions. |
| 9 | Rehearse IVW-07 and IVW-08. Ask a peer to challenge your proposed rollout. | Four truthful story outlines and one five-minute walkthrough. |
| 10 | Run the [mock interview](#mock-interview) without notes. | A score, one correction and a scheduled retry of the weakest skill. |

For session 4, update the matching SQL conflict target in your scratch copy as well. Otherwise the conflict target would no longer match the table’s uniqueness rule. Keep the lookup scoped to the account and explain why the second write can no longer create a distinct ticket.

## Six-week project path

Allow four to six hours a week for a first pass. These are suggested milestones. A newcomer can split each week into as many sessions as needed. Pick one portfolio project and keep a single case throughout.

| Week | Work | Move on when |
| --- | --- | --- |
| 1. Understand | Shadow an operator in a role-play. Write a scoped agreement using DSC-01 through DSC-05. Set up a scratch project with ENG-01. | A peer can repeat the outcome, access constraints and stop rule in their own words. |
| 2. Model | Use ENG-02, ENG-05 and DAT-01 through DAT-03 to build a small store with fixtures. | You can reject a malformed row, retain history and recover from a failed transaction. |
| 3. Connect | Use INT-01 through INT-04 and DAT-06. Define a contract before implementing it. | Losing a reply and restarting a process both preserve the intended result. |
| 4. Protect | Sketch SYS-01 and SYS-02. Apply SEC-01 through SEC-03 and OPS-05. | You can demonstrate separate accounts, measure a slow request and explain where sensitive data goes. |
| 5. Specialize | Choose one row below. Start with a tiny version and extend it only after it works. | A second person can reproduce the most important failure and the recovery or safe refusal. |
| 6. Deliver | Use EVA-01 and FLD-01 through FLD-06 as prompts. Package the demo, test instructions, evidence and operator handoff. | The operator can disable the feature. You can defend the rollout decision and name the reusable product change. |

### Choose a role

| Signals in the listing | Focus drill for one session | Longer project |
| --- | --- | --- |
| SQL, enterprise APIs, ERP, data onboarding | Reconcile a missing record and a conflicting edit in INT-05. | CAP-01 with a nightly feed and a reconciliation report. |
| Full-stack development, workflow tools, rapid prototypes | Sketch the APP-02 queue in all four states and test with a peer. | CAP-01 with an accessible operator screen and stale-write protection. |
| LLMs, retrieval, tools, agent reliability | Design IVW-05. Show an unauthorized query, a missing answer and a failed tool call. | CAP-02 with evaluation, permissions and approval tests. |
| Cloud, Kubernetes, reliability, disconnected sites | Diagnose a stale dashboard with healthy processes using OPS-06. | CAP-03 with an offline buffer and a recovery drill. |
| Inference, GPU capacity, throughput | Use SPC-01 to estimate memory and identify which measurement would invalidate the estimate. | Adapt CAP-03 to report queue delay, first-token latency and throughput for a simulated inference service. |

For a complete prerequisite list, run one command from the repository root. An available lesson has a guide. A planned topic has a practice brief.

```sh
python3 tools/roadmap.py path CAP-01
python3 tools/roadmap.py path CAP-02 IVW-05
python3 tools/roadmap.py path CAP-03
```

## Mock interview

**50 minutes, one partner or a voice recorder.** This is an original practice exercise. Confirm the format and permitted tools for your real interview.

> A retailer has 200 stores. Staff say payment outages disappear in the support queue. The sponsor wants automatic paging on Monday. You have two days, a part-time operator and read-only access to ticket exports. What would you ship?

<details>
<summary>Interviewer facts to reveal when asked</summary>

The target is a first owner within ten minutes of arrival. An urgent outage must remain visible to an operator. Event IDs are immutable and unique within an account. The same delivery can appear twice. No permission to change the live queue has been granted.

</details>

1. **0–8 minutes.** Ask about the last incident, the baseline, the user, permissions and the cost of mistakes. List facts and assumptions separately.
2. **8–20 minutes.** Sketch a minimal flow. Mark stable IDs, storage, human decisions, failure handling and metrics. Compare a rule with a model on the same criteria.
3. **20–35 minutes.** Write a small function or SQL query that counts unique incidents per account. Use the three events below. State the key and handle a blank ID in a fourth event.
4. **35–43 minutes.** The interviewer reveals that an accurate new router missed a Spanish outage and that exports arrive 20 minutes late. Update the design and the launch decision.
5. **43–50 minutes.** Give a one-minute customer update and a technical defense. Leave time to score the round.

```text
account,event_id,subject
alder,7,Card reader down
birch,7,Card reader down
alder,7,Card reader down
```

<details>
<summary>Interviewer notes and scoring</summary>

The first and third rows are redeliveries under the stated assumption of immutable event IDs within an account. Expect one incident for Alder and one for Birch. Reject or quarantine the blank ID. If IDs can change on retry, ask for a business event identifier. Distinct outages can have identical subjects.

The export can support offline replay. A feed delayed by 20 minutes arrives too late to drive assignment within the ten-minute first-owner target. Read-only access also rules out direct paging. Propose a supervised review and request a timely feed with permissions before any live trial.

Score each dimension 0 for absent, 1 for a claim or 2 for a demonstration with evidence.

| Dimension | What earns 2 |
| --- | --- |
| Discovery | You clarify the decision maker, the urgent case and a measurable outcome. |
| Implementation | Your result matches both accounts and handles a missing key. |
| Design | Your diagram shows a failure, detection and recovery, with a justified trade-off. |
| Judgment | You change the plan after the late export and missed outage. |
| Communication | Your update separates what works, what is uncertain and who must decide next. |

Aim for 8/10 with no zero. This is a self-assessment threshold. Repeat any section below 2 with a different constraint.

</details>

## Portfolio projects

Use fictional inputs. A reviewer should need one command or one short sequence to reproduce the result. Label simulated data, estimates, observations and measured results separately.

### CAP-01 · Support integration

Import the mock interview events, a missing ID and a conflicting redelivery. Keep a rejection report. Show that a retry after a lost reply leaves two valid incidents and that a conflicting subject leaves the original unchanged. Run the separate [routing evaluation](lessons/EVA-01/README.md) and explain why correct ingestion alone cannot justify automated paging.

### CAP-02 · Knowledge assistant

Write six short policies split between two accounts. Give a staff member and a manager different access. Prepare eight questions with expected sources, including a restricted page, a missing answer and a changed policy. Compare keyword search to a second retrieval method. Report correct sources, unsupported answers and unauthorized results. Hold the release on any unauthorized result. A deterministic answer stub is enough to test access logic. Explain what still needs a model evaluation.

### CAP-03 · Remote telemetry

Simulate two sites producing one event per second each. Disconnect one for 30 minutes. At 1 KB per event, predict a 1,800-event buffer of about 1.8 MB before overhead at that site. Reconnect, inject one duplicate and compare unique counts. Verify an alert when data grows stale and a recovery signal when it catches up. Have another person follow your runbook.

### Review the project

Hand over a one-page problem statement, a diagram, a reproducible demo, test evidence, a failure log and a short customer decision. Reuse the mock rubric above, replacing the incident count with the project’s primary correctness check. Keep a private progress log outside the repository.

| Date | Topic | What I demonstrated | What broke | Next attempt |
| --- | --- | --- | --- | --- |
| Example | INT-03 | Two deliveries, one stored ticket | My sender retried a validation error | Test the exception type before waiting |
