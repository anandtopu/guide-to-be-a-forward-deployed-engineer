# Pick a learning plan

[Home](README.md) · [Learn by topic](README.md#learn-by-topic) · [Catalog](CATALOG.md) · [Research](SOURCES.md)

Start with the role description. Underline the verbs. “Integrate our platform with customer systems” calls for a different demonstration from “optimize GPU inference.” If you don’t have a listing, use the support integration project.

Each lesson has two practice exercises and a three-question quiz. Allow about five extra minutes for the optional **Field case** in each lesson. Use it to try the same skill under a different constraint. You can retry the quiz [offline](README.md#offline-quiz). For a timed interview, save the field case and quiz for after the timer.

## Start with one case

A retailer wants faster help for stores. The help desk retries requests, different accounts reuse ticket numbers, and urgent payment outages must reach a human. The four lessons use **separate synthetic samples** from this domain. The ticket IDs in one exercise do not identify rows in another.

| Session | Open this lesson | What to keep |
| --- | --- | --- |
| 25 min | [DSC-01 · Scope a pilot](lessons/DSC-01/README.md) | A five-line proposal with a measurable outcome and a stop condition. |
| 25 min | [DAT-01 · Model ticket ownership](lessons/DAT-01/README.md) | A callback list that survives a handoff and a reused ticket number. |
| 45 min | [INT-03 · Handle a lost reply](lessons/INT-03/README.md) | A retry function that passes the four practice checks. |
| 25 min | [EVA-01 · Evaluate routing](lessons/EVA-01/README.md) | A decision with counts of urgent misses and false alarms. |

The estimates total **two hours** if you already know basic Python and SQL. New to code? Start with the two paper exercises and the table in [EVA-01](lessons/EVA-01/README.md). Use [ENG-01](lessons/ENG-01/README.md), [ENG-02](lessons/ENG-02/README.md), [DAT-02](lessons/DAT-02/README.md) and [DAT-03](lessons/DAT-03/README.md) in the [catalog](CATALOG.md) to build up to [INT-03](lessons/INT-03/README.md).

## Audit a pickup dashboard

**30-minute lab** · Paper or Python 3.10+ with SQLite · Practice [discovery](lessons/DSC-03/README.md), [SQL joins](lessons/DAT-02/README.md), [retries](lessons/INT-03/README.md) and [pilot decisions](lessons/FLD-02/README.md) on the same fictional shift.

> “The dashboard says 83% of pickups get a driver within five minutes. Our pilot gate is 80%. Can I roll this out to the other depots on Monday?”

Leave the meeting with a corrected result, the IDs to investigate and a recommendation the operations lead can act on.

### 1. Establish what counts · 5 minutes

The lead defines success as **a driver accepting a pickup within five minutes of the request**, including exactly five. At 09:15 every request below has passed its deadline. A request without evidence of acceptance counts as a miss in this snapshot. The gate applies across both depots combined.

The dispatcher supplies a request register. A second feed carries acceptance messages. The dashboard team has placed all matching messages beside each request for you. Times below are minutes after 09:00.

| Depot | Request | Requested | Acceptance messages |
| --- | --- | --- | --- |
| North | 17 | 0 | a at 3, a at 3 again |
| North | 18 | 2 | b at 8 |
| North | 19 | 4 | c at 8 |
| South | 17 | 1 | None received |
| South | 20 | 3 | d at 8 |
| South | 21 | 4 | e at 8 |

The mobile app sends the same event again if it loses the receipt. Each depot issues its own request numbers. Circle the columns that identify one pickup and write the question the current dashboard actually answers if it counts every received message.

<details>
<summary>Check the unit of work</summary>

The pair of depot and request number identifies a pickup. The dashboard is asking what fraction of received messages carry an on-time acceptance. It counts event a twice and never sees South 17. Six messages and six requests happen to give the same denominator. Comparing counts alone cannot detect this bug.

</details>

### 2. Rebuild the report · 10 minutes

Write a delay beside each request. Keep missing evidence distinct from a late acceptance. Compute the rate by depot and overall. Then rerun the calculation after removing the second copy of a. Which number should stay fixed?

<details>
<summary>Compare your calculation with a runnable query</summary>

North has delays of 3, 6 and 4 minutes. South has one missing response and delays of 5 and 4. Each depot passes 2 of 3. The combined result is **4 of 6, or 66.7%**. The old report gets 5 of 6 by counting a twice. Removing the duplicate alone still gives 4 of 5 on that report, just enough to pass incorrectly.

Save the following block as `pickups.py` and run `python3 pickups.py`. It uses a temporary in-memory database. The query starts from all requests, uses both key columns, and keeps the earliest acceptance. This works because the customer cares about the first acceptance. It would not tell us who ultimately drove the route.

<!-- run-example -->
```python
import sqlite3

requests = [("North", 17, 0), ("North", 18, 2), ("North", 19, 4),
            ("South", 17, 1), ("South", 20, 3), ("South", 21, 4)]
messages = [("North", 17, 3), ("North", 17, 3), ("North", 18, 8),
            ("North", 19, 8), ("South", 20, 8), ("South", 21, 8)]

def report(events):
    db = sqlite3.connect(":memory:")
    try:
        db.execute("""CREATE TABLE requests(
            depot TEXT, ref INTEGER, opened INTEGER, PRIMARY KEY(depot, ref))""")
        db.execute("CREATE TABLE messages(depot TEXT, ref INTEGER, accepted INTEGER)")
        db.executemany("INSERT INTO requests VALUES (?, ?, ?)", requests)
        db.executemany("INSERT INTO messages VALUES (?, ?, ?)", events)
        return db.execute("""
            SELECT r.depot, r.ref, MIN(m.accepted) - r.opened AS delay
            FROM requests AS r
            LEFT JOIN messages AS m ON m.depot = r.depot AND m.ref = r.ref
            GROUP BY r.depot, r.ref, r.opened
            ORDER BY r.depot, r.ref
        """).fetchall()
    finally:
        db.close()

def on_time(rows):
    return sum(delay is not None and 0 <= delay <= 5 for _, _, delay in rows)

rows = report(messages)
assert report(messages[1:]) == rows
assert len(rows) == 6 and ("South", 17, None) in rows
assert on_time(rows) == 4
for depot, ref, delay in rows:
    print(depot, ref, "missing" if delay is None else delay)
print(f"On time {on_time(rows)}/{len(rows)}")
```

```text
North 17 3
North 18 6
North 19 4
South 17 missing
South 20 5
South 21 4
On time 4/6
```

For a diagnostic test, change `LEFT JOIN` to `JOIN`. The row-count check should fail because South 17 disappears. Restore the left join and remove the depot comparison. The two requests numbered 17 now share evidence, and the missing-row check should fail. Restore both conditions.

</details>

### 3. Handle new evidence · 10 minutes

At 09:20 a delayed mobile upload reports that South 17 was accepted at **09:06**. The driver was offline. The business wants to know both when someone accepted the work and whether a dispatcher knew by the deadline. Recalculate each answer. Assume every other message was visible immediately and this event's device clock was verified.

<details>
<summary>Test the change without rewriting the old observation</summary>

Add these lines after the original program.

<!-- pickup-replay -->
```python
later = report(messages + [("South", 17, 6)])
assert ("South", 17, 5) in later
assert on_time(later) == 5
```

The driver took 6 − 1 = 5 minutes. The dispatcher waited 20 − 1 = 19 minutes for evidence. The eventual acceptance metric passes at 5 of 6. Timely visibility remains 4 of 6. Store both the event time and the time it became available to dispatch. Keep the earlier report with its observation time so an incident reviewer can reproduce the original decision.

</details>

### 4. Give the customer a decision · 5 minutes

Write three sentences. Name which target passed, what remains unsafe and what you would test next. The customer has only approved an expansion review, so distinguish a recommendation from permission to launch.

<details>
<summary>Compare a possible customer update</summary>

“Drivers accepted five of six pickups on time after we accounted for the delayed upload. Dispatch could see only four of six acceptances by the deadline, so I recommend keeping the pilot at two depots. Before Monday, the dispatch lead and I will compare both clocks over a full shift, test an offline phone and agree on a fallback for unconfirmed pickups.”

The sample is small enough that one request moves the rate by almost 17 percentage points. It exposes a measurement problem. It cannot establish lasting performance across the fleet.

</details>

For the underlying rules, see [the SQLite developers’ example of preserving unmatched rows](https://github.com/sqlite/sqlite/blob/master/src/select.c#L426-L442) and [the source notes for SQL joins](lessons/DAT-02/README.md#sources). The numbers and rollout gate are exercise assumptions.

## Ten sessions before an interview

Budget about an hour per session. This is a rehearsal schedule for someone who can already build a small program. Follow the linked IDs below for instructions and worked answers. If you stall on a prerequisite, use the longer path below.

| Session | Rehearse | Evidence to save |
| --- | --- | --- |
| 1 | Read the job and do [DSC-01](lessons/DSC-01/README.md) and [IVW-01](lessons/IVW-01/README.md) aloud. | A map of who does what, a baseline and three questions you still have. |
| 2 | Extend [DAT-01](lessons/DAT-01/README.md) with an empty account and tied assignment timestamps. Apply [DAT-02](lessons/DAT-02/README.md) and [DAT-04](lessons/DAT-04/README.md), breaking ties by step. | SQL that preserves empty accounts and returns one latest owner per ticket. |
| 3 | Build the [INT-02](lessons/INT-02/README.md) fake client and attempt [IVW-02](lessons/IVW-02/README.md) under time pressure. | A trace of pages fetched and tests for rate limits and duplicates. |
| 4 | Do [INT-03](lessons/INT-03/README.md). Then remove the account from a scratch copy’s uniqueness rule and diagnose the failing test. | The reproduction, smallest correction and an explanation of why retries are safe. |
| 5 | Try [IVW-04](lessons/IVW-04/README.md). Add [SYS-01](lessons/SYS-01/README.md) capacity math, [SEC-03](lessons/SEC-03/README.md) permissions and [OPS-05](lessons/OPS-05/README.md) tracing. | A labeled system diagram and a new constraint that changes one decision. |
| 6 | Score [EVA-01](lessons/EVA-01/README.md). Explain the decision once to an operator and once to an engineer. | A two-minute recording or transcript using counts from the sample. |
| 7 | Pick a drill from the role table below. | One failure you intentionally tested and how you detected it. |
| 8 | Do a one-hour version of [IVW-06](lessons/IVW-06/README.md). Deliver a narrow feature and write down omissions. | A runnable submission with a client note and explicit assumptions. |
| 9 | Rehearse [IVW-07](lessons/IVW-07/README.md) and [IVW-08](lessons/IVW-08/README.md). Ask a peer to challenge your proposed rollout. | Four truthful story outlines and one five-minute walkthrough. |
| 10 | Run the [mock interview](#mock-interview) without notes. | A score, one correction and a scheduled retry of the weakest skill. |

For session 4, update the matching SQL conflict target in your scratch copy as well. Otherwise the conflict target would no longer match the table’s uniqueness rule. Keep the lookup scoped to the account and explain why the second write can no longer create a distinct ticket.

## Six-week project path

Allow four to six hours a week for a first pass. These are suggested milestones. A newcomer can split each week into as many sessions as needed. Pick one portfolio project and keep a single case throughout.

| Week | Work | Move on when |
| --- | --- | --- |
| 1. Understand | Shadow an operator in a role-play. Write a scoped agreement using [DSC-01](lessons/DSC-01/README.md) through [DSC-05](lessons/DSC-05/README.md). Set up a scratch project with [ENG-01](lessons/ENG-01/README.md). | A peer can repeat the outcome, access constraints and stop rule in their own words. |
| 2. Model | Use [ENG-02](lessons/ENG-02/README.md), [ENG-05](lessons/ENG-05/README.md) and [DAT-01](lessons/DAT-01/README.md) through [DAT-03](lessons/DAT-03/README.md) to build a small store with fixtures. | You can reject a malformed row, retain history and recover from a failed transaction. |
| 3. Connect | Use [INT-01](lessons/INT-01/README.md) through [INT-04](lessons/INT-04/README.md) and [DAT-06](lessons/DAT-06/README.md). Define a contract before implementing it. | Losing a reply and restarting a process both preserve the intended result. |
| 4. Protect | Sketch [SYS-01](lessons/SYS-01/README.md) and [SYS-02](lessons/SYS-02/README.md). Apply [SEC-01](lessons/SEC-01/README.md) through [SEC-03](lessons/SEC-03/README.md) and [OPS-05](lessons/OPS-05/README.md). | You can demonstrate separate accounts, measure a slow request and explain where sensitive data goes. |
| 5. Specialize | Choose one row below. Start with a tiny version and extend it only after it works. | A second person can reproduce the most important failure and the recovery or safe refusal. |
| 6. Deliver | Use [EVA-01](lessons/EVA-01/README.md) and [FLD-01](lessons/FLD-01/README.md) through [FLD-06](lessons/FLD-06/README.md) as prompts. Package the demo, test instructions, evidence and operator handoff. | The operator can disable the feature. You can defend the rollout decision and name the reusable product change. |

### Choose a role

| Signals in the listing | Focus drill for one session | Longer project |
| --- | --- | --- |
| SQL, enterprise APIs, ERP, data onboarding | Reconcile a missing record and a conflicting edit in [INT-05](lessons/INT-05/README.md). | [CAP-01](lessons/CAP-01/README.md) with a nightly feed and a reconciliation report. |
| Full-stack development, workflow tools, rapid prototypes | Sketch the [APP-02](lessons/APP-02/README.md) queue in all four states and test with a peer. | [CAP-01](lessons/CAP-01/README.md) with an accessible operator screen and stale-write protection. |
| LLMs, retrieval, tools, agent reliability | Design [IVW-05](lessons/IVW-05/README.md). Show an unauthorized query, a missing answer and a failed tool call. | [CAP-02](lessons/CAP-02/README.md) with evaluation, permissions and approval tests. |
| Cloud, Kubernetes, reliability, disconnected sites | Diagnose a stale dashboard with healthy processes using [OPS-06](lessons/OPS-06/README.md). | [CAP-03](lessons/CAP-03/README.md) with an offline buffer and a recovery drill. |
| Inference, GPU capacity, throughput | Use [SPC-01](lessons/SPC-01/README.md) to estimate memory and identify which measurement would invalidate the estimate. | Adapt [CAP-03](lessons/CAP-03/README.md) to report queue delay, first-token latency and throughput for a simulated inference service. |

For a complete prerequisite list, run one command from the repository root. Follow each ID in the [catalog](CATALOG.md) to open the full lesson.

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

[Open the complete CAP-01 project](lessons/CAP-01/README.md)

Import the mock interview events, a missing ID and a conflicting redelivery. Keep a rejection report. Show that a retry after a lost reply leaves two valid incidents and that a conflicting subject leaves the original unchanged. Run the separate [routing evaluation](lessons/EVA-01/README.md) and explain why correct ingestion alone cannot justify automated paging.

### CAP-02 · Knowledge assistant

[Open the complete CAP-02 project](lessons/CAP-02/README.md)

Write six short policies split between two accounts. Give a staff member and a manager different access. Prepare eight questions with expected sources, including a restricted page, a missing answer and a changed policy. Compare keyword search to a second retrieval method. Report correct sources, unsupported answers and unauthorized results. Hold the release on any unauthorized result. A deterministic answer stub is enough to test access logic. Explain what still needs a model evaluation.

### CAP-03 · Remote telemetry

[Open the complete CAP-03 project](lessons/CAP-03/README.md)

Simulate two sites producing one event per second each. Disconnect one for 30 minutes. At 1 KB per event, predict a 1,800-event buffer of about 1.8 MB before overhead at that site. Reconnect, inject one duplicate and compare unique counts. Verify an alert when data grows stale and a recovery signal when it catches up. Have another person follow your runbook.

### Review the project

Hand over a one-page problem statement, a diagram, a reproducible demo, test evidence, a failure log and a short customer decision. Reuse the mock rubric above, replacing the incident count with the project’s primary correctness check. Keep a private progress log outside the repository.

| Date | Topic | What I demonstrated | What broke | Next attempt |
| --- | --- | --- | --- | --- |
| Example | [INT-03](lessons/INT-03/README.md) | Two deliveries, one stored ticket | My sender retried a validation error | Test the exception type before waiting |
