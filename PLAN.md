# Pick a learning plan

[Home](README.md) · [Learn by topic](README.md#learn-by-topic) · [Catalog](CATALOG.md) · [Research](SOURCES.md)

Start with the role description. Underline the verbs. “Integrate our platform with customer systems” calls for a different demonstration from “optimize GPU inference.” If you don’t have a listing, use the support integration project.

Each lesson has at least three practice exercises, from Basic to Advanced, and a three-question quiz. Allow about five extra minutes for the optional **Field case** in each lesson. Use it to try the same skill under a different constraint. You can retry the quiz [offline](README.md#offline-quiz). For a timed interview, save the field case and quiz for after the timer.

## Start with one case

A retailer wants faster help for stores. The help desk retries requests, different accounts reuse ticket numbers, and urgent payment outages must reach a human. The four lessons use **separate synthetic samples** from this domain. The ticket IDs in one exercise do not identify rows in another.

| Session | Open this lesson | What to keep |
| --- | --- | --- |
| 45 min | [DSC-01 · Scope a pilot](lessons/DSC-01/README.md) | A five-line proposal with a measurable outcome and a stop condition. |
| 45 min | [DAT-01 · Model ticket ownership](lessons/DAT-01/README.md) | A callback list that survives a handoff and a reused ticket number. |
| 60 min | [INT-03 · Handle a lost reply](lessons/INT-03/README.md) | A retry function that passes the four practice checks. |
| 40 min | [EVA-01 · Evaluate routing](lessons/EVA-01/README.md) | A decision with counts of urgent misses and false alarms. |

The estimates total **a little over three hours** if you already know basic Python and SQL. New to code? Start with the two paper exercises and the table in [EVA-01](lessons/EVA-01/README.md). Use [ENG-01](lessons/ENG-01/README.md), [ENG-02](lessons/ENG-02/README.md), [DAT-02](lessons/DAT-02/README.md) and [DAT-03](lessons/DAT-03/README.md) in the [catalog](CATALOG.md) to build up to [INT-03](lessons/INT-03/README.md).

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

At 09:20 a delayed mobile upload reports that South 17 was accepted at **09:06**. The driver was offline. The business wants to know both when someone accepted the work and whether a dispatcher knew by the deadline. Recalculate each answer. Assume every other message was visible immediately and this event’s device clock was verified.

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

For the underlying rules, see [the SQLite developers’ example of preserving unmatched rows](https://github.com/sqlite/sqlite/blob/b67e86f7304968052d2a0427dd48d70f23e5ddb8/src/select.c#L426-L442) and [the source notes for SQL joins](lessons/DAT-02/README.md#sources). The numbers and rollout gate are exercise assumptions.

## Ten sessions before an interview

Budget one to two hours per session. Go straight to the exercises and use the rest of each lesson as reference. This is a rehearsal schedule for someone who can already build a small program. Follow the linked IDs below for instructions and worked answers. If you stall on a prerequisite, use the longer path below.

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

Allow seven to nine hours a week for a first pass. The core lessons take about four to five of them. These are suggested milestones. A newcomer can split each week into as many sessions as needed. Pick one portfolio project and keep a single case throughout.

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
| Customer cloud accounts, on-premises installs, upgrades, support | Rank three causes from a support file in [ENV-04](lessons/ENV-04/README.md) without asking for access. | [CAP-04](lessons/CAP-04/README.md) with a verified install, an upgrade and a rollback. |
| Government, banking, healthcare, security reviews | Turn one requirement into a control and dated evidence with [REG-01](lessons/REG-01/README.md). | [CAP-04](lessons/CAP-04/README.md) plus one page of security review answers from [REG-03](lessons/REG-03/README.md). |
| Agents that act, workflow automation, evaluation | Set an approval level for five actions with [AGT-07](lessons/AGT-07/README.md). | [CAP-05](lessons/CAP-05/README.md) with a release gate and an audit trail. |
| Inference, GPU capacity, throughput | Use [SPC-01](lessons/SPC-01/README.md) to estimate memory and identify which measurement would invalidate the estimate. | Adapt [CAP-03](lessons/CAP-03/README.md) to report queue delay, first-token latency and throughput for a simulated inference service. |

For a complete prerequisite list, run one command from the repository root. Follow each ID in the [catalog](CATALOG.md) to open the full lesson.

```sh
python3 tools/roadmap.py path CAP-01
python3 tools/roadmap.py path CAP-02 IVW-05
python3 tools/roadmap.py path CAP-03
python3 tools/roadmap.py path CAP-04 REG-03
python3 tools/roadmap.py path CAP-05
```

<!-- Begin study by level generated by tools/levels.py -->
## Study by level

Every lesson has one level. A lesson builds only on lessons at its own level or below, so you can finish all the Basic lessons before you open an Intermediate one. Inside each lesson, the practice also runs from a Basic check to an Advanced task.

| Level | Lessons | Core time | Choose it when |
| --- | ---: | ---: | --- |
| [Basic](#basic-lessons) | 21 | 16h 10m | You are new to customer-facing engineering, or to this subject. |
| [Intermediate](#intermediate-lessons) | 61 | 53h 55m | You can already build a small program and want realistic failures. |
| [Advanced](#advanced-lessons) | 46 | 55h 25m | You are preparing for senior interviews or a specialist role. |

Core time covers each lesson through its quiz. The Advanced task and the **Go deeper** section at the end of a lesson are extra.

### Basic lessons

| Topic | Lessons in study order |
| --- | --- |
| [Discovery and scope](topics/DSC.md) | [DSC-01](lessons/DSC-01/README.md) Turn a vague request into a pilot · [DSC-02](lessons/DSC-02/README.md) Stakeholders and decision rights · [DSC-03](lessons/DSC-03/README.md) Workflow observation and decomposition |
| [Software engineering](topics/ENG.md) | [ENG-01](lessons/ENG-01/README.md) Terminal, Git and reproducible setup · [ENG-02](lessons/ENG-02/README.md) Python, files and data validation · [ENG-03](lessons/ENG-03/README.md) Collections, algorithms and complexity · [ENG-05](lessons/ENG-05/README.md) Unit, integration and contract tests |
| [Data and SQL](topics/DAT.md) | [DAT-01](lessons/DAT-01/README.md) Relational models and business objects · [DAT-02](lessons/DAT-02/README.md) SQL joins, aggregation and nulls |
| [Integrations](topics/INT.md) | [INT-01](lessons/INT-01/README.md) HTTP, REST and API contracts |
| [Systems design](topics/SYS.md) | [SYS-01](lessons/SYS-01/README.md) Requirements and capacity estimates · [SYS-03](lessons/SYS-03/README.md) DNS, TCP, TLS and load balancing |
| [Security and governance](topics/SEC.md) | [SEC-01](lessons/SEC-01/README.md) Data classification and trust boundaries |
| [Deployment and operations](topics/OPS.md) | [OPS-01](lessons/OPS-01/README.md) Linux processes and runtime diagnosis |
| [Models and prompts](topics/AIM.md) | [AIM-01](lessons/AIM-01/README.md) Machine learning and baselines · [AIM-02](lessons/AIM-02/README.md) Tokens, attention and generation · [AIM-04](lessons/AIM-04/README.md) Prompt design and structured responses |
| [Evaluation and experiments](topics/EVA.md) | [EVA-01](lessons/EVA-01/README.md) Score a support routing pilot |
| [Customer delivery](topics/FLD.md) | [FLD-01](lessons/FLD-01/README.md) Prototypes and user testing |
| [Interview practice](topics/IVW.md) | [IVW-01](lessons/IVW-01/README.md) Customer discovery and decomposition · [IVW-07](lessons/IVW-07/README.md) Behavioral stories and project deep dive |

### Intermediate lessons

| Topic | Lessons in study order |
| --- | --- |
| [Discovery and scope](topics/DSC.md) | [DSC-04](lessons/DSC-04/README.md) Value, feasibility and uncertainty · [DSC-05](lessons/DSC-05/README.md) Scope, constraints and acceptance |
| [Software engineering](topics/ENG.md) | [ENG-04](lessons/ENG-04/README.md) Graphs, intervals and state · [ENG-06](lessons/ENG-06/README.md) Debugging an unfamiliar codebase · [ENG-08](lessons/ENG-08/README.md) Code review and coding assistants |
| [Data and SQL](topics/DAT.md) | [DAT-03](lessons/DAT-03/README.md) Transactions, constraints and isolation · [DAT-04](lessons/DAT-04/README.md) Windows, time series and cohorts · [DAT-05](lessons/DAT-05/README.md) Indexes and query plans · [DAT-06](lessons/DAT-06/README.md) Data quality and schema evolution |
| [Integrations](topics/INT.md) | [INT-02](lessons/INT-02/README.md) Pagination, rate limits and retry budgets · [INT-03](lessons/INT-03/README.md) Retry a support ticket import safely · [INT-04](lessons/INT-04/README.md) Webhooks and message queues · [INT-06](lessons/INT-06/README.md) Legacy connectors and offline transfer |
| [Customer applications](topics/APP.md) | [APP-01](lessons/APP-01/README.md) Backend service and persistence · [APP-02](lessons/APP-02/README.md) Frontend state and accessible interaction · [APP-03](lessons/APP-03/README.md) Concurrent edits and optimistic UI |
| [Systems design](topics/SYS.md) | [SYS-02](lessons/SYS-02/README.md) Service boundaries and storage choices · [SYS-04](lessons/SYS-04/README.md) Caching and consistency · [SYS-06](lessons/SYS-06/README.md) Backpressure and graceful degradation |
| [Security and governance](topics/SEC.md) | [SEC-02](lessons/SEC-02/README.md) Authentication, SSO and delegation · [SEC-03](lessons/SEC-03/README.md) Authorization and tenant isolation · [SEC-04](lessons/SEC-04/README.md) Service permissions and secret rotation · [SEC-05](lessons/SEC-05/README.md) Privacy review and auditability · [SEC-06](lessons/SEC-06/README.md) Threat modeling a customer deployment |
| [Deployment and operations](topics/OPS.md) | [OPS-02](lessons/OPS-02/README.md) Containers and repeatable environments · [OPS-03](lessons/OPS-03/README.md) Cloud, private networks and infrastructure as code · [OPS-04](lessons/OPS-04/README.md) Delivery pipelines and rollback · [OPS-05](lessons/OPS-05/README.md) Logs, metrics and distributed traces · [OPS-06](lessons/OPS-06/README.md) Reliability targets and incident response · [OPS-10](lessons/OPS-10/README.md) Cloud cost and unit economics |
| [Customer environments](topics/ENV.md) | [ENV-01](lessons/ENV-01/README.md) Choosing a deployment model · [ENV-02](lessons/ENV-02/README.md) Access requests and the first week onsite · [ENV-03](lessons/ENV-03/README.md) Corporate proxies and private certificates · [ENV-04](lessons/ENV-04/README.md) Diagnosing a system you cannot reach |
| [Models and prompts](topics/AIM.md) | [AIM-03](lessons/AIM-03/README.md) Model choice and hosting · [AIM-05](lessons/AIM-05/README.md) Context management and fallback · [AIM-06](lessons/AIM-06/README.md) AI serving costs and routing |
| [Search and retrieval](topics/RET.md) | [RET-01](lessons/RET-01/README.md) Ingestion, OCR and chunk boundaries · [RET-02](lessons/RET-02/README.md) Lexical and vector search · [RET-03](lessons/RET-03/README.md) Hybrid search and reranking · [RET-04](lessons/RET-04/README.md) Citations, abstention and permissions |
| [Tools and agents](topics/AGT.md) | [AGT-01](lessons/AGT-01/README.md) Workflows and model decisions · [AGT-02](lessons/AGT-02/README.md) Function calling and validation · [AGT-04](lessons/AGT-04/README.md) Prompt injection defenses and tool limits · [AGT-05](lessons/AGT-05/README.md) Model Context Protocol and connectors |
| [Evaluation and experiments](topics/EVA.md) | [EVA-02](lessons/EVA-02/README.md) Representative evaluation sets · [EVA-03](lessons/EVA-03/README.md) Retrieval and answer evaluation · [EVA-06](lessons/EVA-06/README.md) Sample size and uncertainty |
| [Customer delivery](topics/FLD.md) | [FLD-02](lessons/FLD-02/README.md) Pilot rollout and adoption · [FLD-03](lessons/FLD-03/README.md) Escalation and expectation management · [FLD-04](lessons/FLD-04/README.md) Runbooks and technical handoff · [FLD-05](lessons/FLD-05/README.md) Product feedback and reusable patterns · [FLD-08](lessons/FLD-08/README.md) Status reports, risks and decisions |
| [Regulated delivery](topics/REG.md) | [REG-01](lessons/REG-01/README.md) From a requirement to a control and evidence · [REG-02](lessons/REG-02/README.md) Change windows, freezes and approvals · [REG-05](lessons/REG-05/README.md) Residency and support access |
| [Interview practice](topics/IVW.md) | [IVW-02](lessons/IVW-02/README.md) Practical coding and SQL · [IVW-03](lessons/IVW-03/README.md) Learning and debugging live · [IVW-06](lessons/IVW-06/README.md) Take-home and live defense · [IVW-09](lessons/IVW-09/README.md) Repositioning your background |
| [Portfolio projects](topics/CAP.md) | [CAP-01](lessons/CAP-01/README.md) Support ticket integration |

### Advanced lessons

| Topic | Lessons in study order |
| --- | --- |
| [Software engineering](topics/ENG.md) | [ENG-07](lessons/ENG-07/README.md) Concurrency and bounded work |
| [Data and SQL](topics/DAT.md) | [DAT-07](lessons/DAT-07/README.md) Pipelines, backfills and change capture · [DAT-08](lessons/DAT-08/README.md) Warehouses, lineage and operational analytics · [DAT-09](lessons/DAT-09/README.md) Live schema changes and cutover |
| [Integrations](topics/INT.md) | [INT-05](lessons/INT-05/README.md) Synchronization and reconciliation · [INT-07](lessons/INT-07/README.md) Long-running jobs and compensation · [INT-08](lessons/INT-08/README.md) Fixed-width, mainframe and EDI files |
| [Customer applications](topics/APP.md) | [APP-04](lessons/APP-04/README.md) Streaming and cancellation |
| [Systems design](topics/SYS.md) | [SYS-05](lessons/SYS-05/README.md) Replication, partitioning and availability · [SYS-07](lessons/SYS-07/README.md) Tenancy models and noisy neighbors · [SYS-08](lessons/SYS-08/README.md) Retry storms and overload recovery |
| [Security and governance](topics/SEC.md) | [SEC-07](lessons/SEC-07/README.md) Software supply chain evidence · [SEC-08](lessons/SEC-08/README.md) User provisioning and offboarding |
| [Deployment and operations](topics/OPS.md) | [OPS-07](lessons/OPS-07/README.md) Recovery, backups and continuity · [OPS-08](lessons/OPS-08/README.md) Kubernetes rollout and scaling · [OPS-09](lessons/OPS-09/README.md) Canary releases and automated aborts |
| [Customer environments](topics/ENV.md) | [ENV-05](lessons/ENV-05/README.md) Versions, upgrades and compatibility · [ENV-06](lessons/ENV-06/README.md) Delivering to a disconnected network |
| [Models and prompts](topics/AIM.md) | [AIM-07](lessons/AIM-07/README.md) Prompt caching and batch work |
| [Search and retrieval](topics/RET.md) | [RET-05](lessons/RET-05/README.md) Index freshness and invalidation · [RET-06](lessons/RET-06/README.md) Natural language to SQL · [RET-07](lessons/RET-07/README.md) Replacing an embedding model |
| [Tools and agents](topics/AGT.md) | [AGT-03](lessons/AGT-03/README.md) State, durable execution and approvals · [AGT-06](lessons/AGT-06/README.md) Memory, delegation and handoffs · [AGT-07](lessons/AGT-07/README.md) Choosing a level of autonomy · [AGT-08](lessons/AGT-08/README.md) Sandboxing generated code |
| [Evaluation and experiments](topics/EVA.md) | [EVA-04](lessons/EVA-04/README.md) Agent traces and model graders · [EVA-05](lessons/EVA-05/README.md) Online experiments and drift · [EVA-07](lessons/EVA-07/README.md) Release gates for AI changes |
| [Specialist systems](topics/SPC.md) | [SPC-01](lessons/SPC-01/README.md) Inference performance and GPU sizing · [SPC-02](lessons/SPC-02/README.md) Model adaptation and fine-tuning · [SPC-03](lessons/SPC-03/README.md) Voice and real-time interaction · [SPC-04](lessons/SPC-04/README.md) Multimodal document processing · [SPC-05](lessons/SPC-05/README.md) Edge deployments and disconnected sites |
| [Customer delivery](topics/FLD.md) | [FLD-06](lessons/FLD-06/README.md) Executive readout and expansion · [FLD-07](lessons/FLD-07/README.md) Engagement economics and statements of work |
| [Regulated delivery](topics/REG.md) | [REG-03](lessons/REG-03/README.md) Security questionnaires and review meetings · [REG-04](lessons/REG-04/README.md) Incident notification clocks · [REG-06](lessons/REG-06/README.md) AI risk classification and model records |
| [Interview practice](topics/IVW.md) | [IVW-04](lessons/IVW-04/README.md) System design at a whiteboard · [IVW-05](lessons/IVW-05/README.md) Applied AI design · [IVW-08](lessons/IVW-08/README.md) Customer presentation and pushback |
| [Portfolio projects](topics/CAP.md) | [CAP-02](lessons/CAP-02/README.md) Permission-aware knowledge assistant · [CAP-03](lessons/CAP-03/README.md) Reliable remote-site telemetry · [CAP-04](lessons/CAP-04/README.md) Customer-hosted release bundle · [CAP-05](lessons/CAP-05/README.md) Approval-gated exceptions agent |

<!-- End study by level -->

## Twelve-week roadmap

Use this when you have three months and seven to nine hours a week. It covers the shared core, then one specialty. Each stage ends with something another person can check.

In weeks 1 to 9 the core of the lessons takes about four to six hours a week, including the Basic and Intermediate practice and the quizzes. Spend the rest on setup, retries, field cases and the **Prove it** column. Treat each lesson’s Advanced exercise and **Go deeper** section as extra. If you are new to code, allow more weeks.

```mermaid
flowchart TD
    A[Weeks 1 to 3 Understand and build] --> B[Checkpoint 1]
    B --> C[Weeks 4 to 6 Ship and support]
    C --> D[Checkpoint 2]
    D --> E{Which role are you aiming for}
    E -->|AI| F[Weeks 7 to 9 Models search and agents]
    E -->|Infrastructure| G[Weeks 7 to 9 Customer networks and regulation]
    F --> H[Weeks 10 to 11 Portfolio project]
    G --> H
    H --> I[Week 12 Checkpoint 4 and mock interview]
```

Both routes meet at the portfolio project. If your target role needs both, take the route closer to the listing first and return to the other after the interview.

| Weeks | Study | Prove it |
| --- | --- | --- |
| 1 | [DSC-01](lessons/DSC-01/README.md) to [DSC-05](lessons/DSC-05/README.md), [ENG-01](lessons/ENG-01/README.md) | A one-page scope that a friend can repeat back to you |
| 2 | [ENG-02](lessons/ENG-02/README.md), [ENG-05](lessons/ENG-05/README.md), [DAT-01](lessons/DAT-01/README.md) to [DAT-03](lessons/DAT-03/README.md), [DAT-06](lessons/DAT-06/README.md) | A small store that rejects a bad row and survives a failed write |
| 3 | [INT-01](lessons/INT-01/README.md) to [INT-04](lessons/INT-04/README.md), [APP-01](lessons/APP-01/README.md) | A retry that creates one record, then [Checkpoint 1](CHECKPOINTS.md#checkpoint-1--understand-and-build) |
| 4 | [SYS-01](lessons/SYS-01/README.md) to [SYS-03](lessons/SYS-03/README.md), [SYS-06](lessons/SYS-06/README.md), [SYS-08](lessons/SYS-08/README.md), [OPS-01](lessons/OPS-01/README.md), [ENV-03](lessons/ENV-03/README.md) | A diagram with a capacity figure and the first thing that fails |
| 5 | [SEC-01](lessons/SEC-01/README.md) to [SEC-06](lessons/SEC-06/README.md) | A permission matrix, and one accepted risk with an owner |
| 6 | [OPS-02](lessons/OPS-02/README.md), [OPS-04](lessons/OPS-04/README.md) to [OPS-06](lessons/OPS-06/README.md), [OPS-08](lessons/OPS-08/README.md), [OPS-09](lessons/OPS-09/README.md) | A release you rolled back, then [Checkpoint 2](CHECKPOINTS.md#checkpoint-2--ship-and-support) |
| 7 to 9, AI route | [AIM-01](lessons/AIM-01/README.md) to [AIM-07](lessons/AIM-07/README.md), [RET-01](lessons/RET-01/README.md) to [RET-04](lessons/RET-04/README.md), [AGT-01](lessons/AGT-01/README.md) to [AGT-04](lessons/AGT-04/README.md), [AGT-07](lessons/AGT-07/README.md), [EVA-01](lessons/EVA-01/README.md) to [EVA-03](lessons/EVA-03/README.md), [EVA-06](lessons/EVA-06/README.md), [EVA-07](lessons/EVA-07/README.md) | An evaluated change you chose to ship or stop, then [Checkpoint 3](CHECKPOINTS.md#checkpoint-3--build-and-evaluate-ai) |
| 7 to 9, infrastructure route | [OPS-03](lessons/OPS-03/README.md), [ENG-08](lessons/ENG-08/README.md), [SEC-07](lessons/SEC-07/README.md), [DAT-07](lessons/DAT-07/README.md), [DAT-09](lessons/DAT-09/README.md), [ENV-01](lessons/ENV-01/README.md), [ENV-02](lessons/ENV-02/README.md), [ENV-04](lessons/ENV-04/README.md) to [ENV-06](lessons/ENV-06/README.md), [FLD-03](lessons/FLD-03/README.md), [REG-01](lessons/REG-01/README.md) to [REG-05](lessons/REG-05/README.md), [EVA-01](lessons/EVA-01/README.md) | An offline install and an upgrade that a second person repeated, then the questions you missed in Checkpoint 2 |
| 10 to 11 | One project from [CAP-01](lessons/CAP-01/README.md) to [CAP-05](lessons/CAP-05/README.md), with [FLD-01](lessons/FLD-01/README.md) to [FLD-04](lessons/FLD-04/README.md) | A clean checkout that runs, a failure log and an operator handoff |
| 12 | Two or three lessons from [IVW-01](lessons/IVW-01/README.md) to [IVW-09](lessons/IVW-09/README.md), chosen by your target loop | [Checkpoint 4](CHECKPOINTS.md#checkpoint-4--deliver-and-explain) and a scored [mock interview](#mock-interview) |

Checkpoints cover whole topics, so a few questions reach past the lessons listed so far. If you miss one of those, read its linked lesson and leave the question out of your score.

For weeks 10 to 11, [CAP-01](lessons/CAP-01/README.md) suits either route, [CAP-05](lessons/CAP-05/README.md) follows the AI route and [CAP-04](lessons/CAP-04/README.md) follows the infrastructure route. [CAP-02](lessons/CAP-02/README.md) and [CAP-03](lessons/CAP-03/README.md) need extra lessons first. List them with the `path` command above. Before each interview lesson, check its **Builds on** line for anything you skipped.

If a week slips, drop a lesson and keep the proof. If two weeks slip in a row, extend the plan instead of skipping the project.

## Start from your background

You already have evidence for part of this work. The **Start with** column points at skills your current job may use least.

| You come from | What usually carries over | Start with | First thing to show |
| --- | --- | --- | --- |
| Product engineering | Coding, reviews, shipping | [DSC-01](lessons/DSC-01/README.md), [DSC-03](lessons/DSC-03/README.md), [ENV-02](lessons/ENV-02/README.md) | A scope you cut after watching a user |
| Testing and quality | Failure thinking, regression suites, acceptance rules | [INT-03](lessons/INT-03/README.md), [EVA-02](lessons/EVA-02/README.md), [EVA-07](lessons/EVA-07/README.md) | A release gate that blocks a real regression |
| Operations and reliability | Incidents, deployment, diagnosis | [DSC-02](lessons/DSC-02/README.md), [APP-01](lessons/APP-01/README.md), [FLD-03](lessons/FLD-03/README.md) | A customer update and a fix from the same incident |
| Solutions or sales engineering | Discovery, demos, objections | [ENG-02](lessons/ENG-02/README.md), [ENG-05](lessons/ENG-05/README.md), [INT-02](lessons/INT-02/README.md) | A tested integration in a public repository |
| Data engineering | Models, pipelines, SQL | [APP-02](lessons/APP-02/README.md), [SEC-03](lessons/SEC-03/README.md), [FLD-01](lessons/FLD-01/README.md) | A screen an operator used without help |
| A new graduate | Fundamentals and time to practice | [DSC-01](lessons/DSC-01/README.md), [ENG-01](lessons/ENG-01/README.md), [DAT-01](lessons/DAT-01/README.md) | One finished project instead of three started ones |

These are starting suggestions, not a hiring rule. Check your own gaps with [Repositioning your background](lessons/IVW-09/README.md).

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

### CAP-04 · Customer-hosted release

[Open the complete CAP-04 project](lessons/CAP-04/README.md)

Build a release that installs without internet access. Change one file and show that the install refuses it. Upgrade a small database, force a failure partway and restore the earlier version with its data. Export a support file with the secrets removed. Explain why matching hashes alone cannot prove who published the release.

### CAP-05 · Exceptions agent

[Open the complete CAP-05 project](lessons/CAP-05/README.md)

Give a scripted assistant two read-only tools and one write that needs approval. Hide an instruction inside a carrier’s note and show that it books nothing, even when the script believes it. Approve the same request twice and count one record. Finish with a release gate that fails when a critical case gets worse, even if the average improves. State what a test with a real model would still need.

### Review the project

Hand over a one-page problem statement, a diagram, a reproducible demo, test evidence, a failure log and a short customer decision. Reuse the mock rubric above, replacing the incident count with the project’s primary correctness check. Keep a private progress log outside the repository.

| Date | Topic | What I demonstrated | What broke | Next attempt |
| --- | --- | --- | --- | --- |
| Example | [INT-03](lessons/INT-03/README.md) | Two deliveries, one stored ticket | My sender retried a validation error | Test the exception type before waiting |
