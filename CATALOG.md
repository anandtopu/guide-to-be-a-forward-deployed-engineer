# Forward deployed engineering topic catalog

[Start here](README.md) · [Study plans](PLAN.md) · [Research notes](SOURCES.md) · [Write a lesson](CONTRIBUTING.md)

Prefer a guided introduction? [Browse the 18 topics](README.md#learn-by-topic) and choose a worked example, exercise or quiz.

Open a linked skill for the full lesson. **Needs** lists earlier topics to review. If you can already pass their checks, skip ahead. Use the rightmost column to decide whether you can demonstrate the skill without notes.

For a focused list, run `python3 tools/roadmap.py path CAP-01` from the repository root. Replace `CAP-01` with your target ID. The command lists prerequisites in study order. [Study plans](PLAN.md) combine topics into sessions.

- **Build the core** · [Discovery](#dsc-discovery-and-scope) · [Coding](#eng-software-engineering) · [Data](#dat-data-and-sql) · [Integrations](#int-integrations) · [Interfaces](#app-customer-applications)
- **Ship and operate** · [Design](#sys-systems-design) · [Security](#sec-security-and-governance) · [Operations](#ops-deployment-and-operations) · [Customer environments](#env-customer-environments)
- **For AI roles** · [Models](#aim-models-and-prompts) · [Retrieval](#ret-search-and-retrieval) · [Agents](#agt-tools-and-agents) · [Evaluation](#eva-evaluation-and-experiments) · [Specialties](#spc-specialist-systems)
- **Show your work** · [Field delivery](#fld-customer-delivery) · [Regulated delivery](#reg-regulated-delivery) · [Interviews](#ivw-interview-practice) · [Projects](#cap-portfolio-projects)

## DSC Discovery and scope

[Open the discovery and scope guide with examples, exercises and quizzes →](topics/DSC.md)

[Read about user research and delivery](SOURCES.md#customer-work). Start with a support lead who wants “AI for tickets.” Find out whose day should change.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| DSC-01 | [Turn a vague request into a pilot](lessons/DSC-01/README.md) | — | Map one ticket from arrival to owner. Compute a baseline and propose a reversible pilot with a stop rule. |
| DSC-02 | [Stakeholders and decision rights](lessons/DSC-02/README.md) | DSC-01 | Name the operator, sponsor, data owner and approver. Resolve a conflict between a faster queue and mandatory review. |
| DSC-03 | [Workflow observation and decomposition](lessons/DSC-03/README.md) | DSC-01 | Trace an ordinary case and an exception. Split time spent waiting from time spent working and identify the bottleneck. |
| DSC-04 | [Value, feasibility and uncertainty](lessons/DSC-04/README.md) | DSC-03 | Compare a rule, a process change and a model on the same workload. Compute hours saved after review costs at two adoption rates. |
| DSC-05 | [Scope, constraints and acceptance](lessons/DSC-05/README.md) | DSC-02, DSC-04 | Write a one-page agreement with access dependencies, exclusions, owner, sample size and go/no-go tests. Cut scope when access slips a week. |

## ENG Software engineering

[Open the software engineering guide with examples, exercises and quizzes →](topics/ENG.md)

[Read the engineering references](SOURCES.md#engineering). Pick one language for timed work. The labs use Python 3 and its standard library.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| ENG-01 | [Terminal, Git and reproducible setup](lessons/ENG-01/README.md) | — | In a scratch project, run a script from a fresh clone, inspect a diff and revert a bad commit without losing a second change. |
| ENG-02 | [Python, files and data validation](lessons/ENG-02/README.md) | ENG-01 | Normalize CSV and JSON tickets. Test blank IDs, a comma inside quotes, Unicode and a bad timestamp. Report accepted and rejected row counts. |
| ENG-03 | [Collections, algorithms and complexity](lessons/ENG-03/README.md) | ENG-02 | Group events by account and find the top three queues. Compare a full sort with a bounded heap and define tie order. |
| ENG-04 | [Graphs, intervals and state](lessons/ENG-04/README.md) | ENG-03 | Order dependent imports using a graph. Return a useful error for a cycle and prove that independent imports remain runnable. |
| ENG-05 | [Unit, integration and contract tests](lessons/ENG-05/README.md) | ENG-02 | Stub one unavailable service. Show a test failing on an unexpected response field type and passing after validation. |
| ENG-06 | [Debugging an unfamiliar codebase](lessons/ENG-06/README.md) | ENG-05 | Minimize a timezone bug to two inputs across midnight. Trace the first wrong value and keep both as regression tests. |
| ENG-07 | [Concurrency and bounded work](lessons/ENG-07/README.md) | ENG-05 | Fan out to eight simulated endpoints with at most three in flight. Show that one timeout releases its slot and preserves seven results. |
| ENG-08 | [Code review and coding assistants](lessons/ENG-08/README.md) | ENG-05 | Review a suggested parser patch against a written contract. Show a missed edge case, a test and a smaller diff. Use synthetic inputs only. |

## DAT Data and SQL

[Open the data and SQL guide with examples, exercises and quizzes →](topics/DAT.md)

[Explore the data references](SOURCES.md#data-and-integration). A ticket has one owner at a time but many events. Decide which one a row represents before counting anything.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| DAT-01 | [Relational models and business objects](lessons/DAT-01/README.md) | — | Draw accounts, tickets and assignment events. Define keys, relationships and actions so two accounts can both own ticket 42. |
| DAT-02 | [SQL joins, aggregation and nulls](lessons/DAT-02/README.md) | DAT-01 | Count open tickets per account including an empty account. Add a second assignment and verify it cannot inflate the ticket count. |
| DAT-03 | [Transactions, constraints and isolation](lessons/DAT-03/README.md) | DAT-02 | Write an assignment and audit entry together. Force the second insert to fail and show neither change persists. Test two writers. |
| DAT-04 | [Windows, time series and cohorts](lessons/DAT-04/README.md) | DAT-02 | Find the first owner per ticket with a window function. Break timestamp ties deterministically and keep unassigned tickets visible. |
| DAT-05 | [Indexes and query plans](lessons/DAT-05/README.md) | DAT-02 | Capture a query plan before and after a composite index on a large fixture. Explain read savings and extra write cost. |
| DAT-06 | [Data quality and schema evolution](lessons/DAT-06/README.md) | DAT-02, ENG-02 | Profile a vendor feed for duplicates, missing fields, units and time zones. Quarantine ambiguous rows and reconcile totals. |
| DAT-07 | [Pipelines, backfills and change capture](lessons/DAT-07/README.md) | DAT-06, DAT-03 | Load two batches with a late edit and a deletion. Replay the second batch and compare final rows with a clean rebuild. |
| DAT-08 | [Warehouses, lineage and operational analytics](lessons/DAT-08/README.md) | DAT-04, DAT-07 | Trace a dashboard number to raw events through a fact table. Identify which partitions to recompute after a source correction. |
| DAT-09 | [Live schema changes and cutover](lessons/DAT-09/README.md) | DAT-07, DAT-03 | Rename a column used by two application versions. Expand, backfill, compare and contract while both versions keep working. State the last safe point to go back. |

## INT Integrations

[Open the integrations guide with examples, exercises and quizzes →](topics/INT.md)

[Study the API references](SOURCES.md#data-and-integration). Expect systems outside your control to return partial data, time out or repeat a delivery.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| INT-01 | [HTTP, REST and API contracts](lessons/INT-01/README.md) | ENG-02 | Specify a ticket endpoint with typed JSON, status codes and stable error fields. Test success, missing input and a version change. |
| INT-02 | [Pagination, rate limits and retry budgets](lessons/INT-02/README.md) | INT-01, ENG-05 | Consume a two-page fake API. Honor a 429 retry delay, stop on a repeated cursor and bound total waiting time. |
| INT-03 | [Retry a support ticket import safely](lessons/INT-03/README.md) | INT-02, DAT-03 | Lose the response after a commit and retry. Prove one ticket per account and event, even after reopening the database. |
| INT-04 | [Webhooks and message queues](lessons/INT-04/README.md) | INT-03 | Acknowledge after durable receipt. Replay a duplicate, an out-of-order update and a permanently invalid event. Show where each ended up. |
| INT-05 | [Synchronization and reconciliation](lessons/INT-05/README.md) | INT-03, DAT-07 | Compare a customer export with local rows. Repair one missing record without overwriting a newer edit. Log your conflict policy. |
| INT-06 | [Legacy connectors and offline transfer](lessons/INT-06/README.md) | DAT-06, INT-03 | Simulate a nightly file drop with a partial upload and a network outage. Resume from a checkpoint with matching counts. |
| INT-07 | [Long-running jobs and compensation](lessons/INT-07/README.md) | INT-04 | Model a two-system update as states. Fail the second write and demonstrate resume, compensation or manual review without duplicating the first. |
| INT-08 | [Fixed-width, mainframe and EDI files](lessons/INT-08/README.md) | INT-06, ENG-02 | Decode a fixed-width export with a legacy text encoding and implied decimals. Reconcile record counts and a control total before loading a row. |

## APP Customer applications

[Open the customer applications guide with examples, exercises and quizzes →](topics/APP.md)

[Read about browser requests and full-stack examples](SOURCES.md#engineering). Build the smallest screen an operator could actually use.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| APP-01 | [Backend service and persistence](lessons/APP-01/README.md) | INT-01, DAT-03 | Expose create and read operations on a local store. Restart the service and retrieve the same ticket by ID. |
| APP-02 | [Frontend state and accessible interaction](lessons/APP-02/README.md) | APP-01 | Build a review queue with loading, empty, error and retry states. Complete an assignment with only the keyboard and announce the result. |
| APP-03 | [Concurrent edits and optimistic UI](lessons/APP-03/README.md) | APP-02 | Open a ticket in two tabs. Reject the stale second change with a version check and keep the operator’s draft available. |
| APP-04 | [Streaming and cancellation](lessons/APP-04/README.md) | APP-02, ENG-07 | Stream a long result, interrupt it and retry. Show that the old stream cannot overwrite the new result. |

## SYS Systems design

[Open the systems design guide with examples, exercises and quizzes →](topics/SYS.md)

[Review system design examples](SOURCES.md#design-and-operations). For each decision, name the constraint that would change your answer.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| SYS-01 | [Requirements and capacity estimates](lessons/SYS-01/README.md) | DSC-01 | Convert 86,400 daily events into average requests per second. Size for a 20× peak and estimate storage for 30 days at 2 KB each. |
| SYS-02 | [Service boundaries and storage choices](lessons/SYS-02/README.md) | SYS-01, DAT-01, INT-01 | Draw a synchronous service and an asynchronous alternative. Label the source of truth, trust boundaries, latency budget and first failure point. |
| SYS-03 | [DNS, TCP, TLS and load balancing](lessons/SYS-03/README.md) | INT-01 | Trace a request from name lookup to backend. Distinguish a DNS error, certificate mismatch, connection timeout and HTTP 503 from example logs. |
| SYS-04 | [Caching and consistency](lessons/SYS-04/README.md) | SYS-02 | Compare read-through caching with direct reads. Demonstrate a stale answer after an edit and bound its lifetime. Isolate customer keys. |
| SYS-05 | [Replication, partitioning and availability](lessons/SYS-05/README.md) | SYS-02, DAT-03 | Route accounts to shards, then double one account’s traffic. Explain hot partitions and what a reader sees during replica lag or failover. |
| SYS-06 | [Backpressure and graceful degradation](lessons/SYS-06/README.md) | SYS-02, INT-04 | A queue receives 50 jobs/s and handles 40/s for a minute. Calculate the backlog and drain time at 30 arrivals/s. Define a load-shedding rule. |
| SYS-07 | [Tenancy models and noisy neighbors](lessons/SYS-07/README.md) | SYS-05, SYS-06 | Compare shared, pooled and dedicated tenancy on isolation and cost. Show one account starving another, then enforce a fair share. |
| SYS-08 | [Retry storms and overload recovery](lessons/SYS-08/README.md) | SYS-06, INT-02 | Calculate attempts reaching a failing service when three layers each retry. Add a retry budget and jitter, then show that the service recovers. |

## SEC Security and governance

[Open the security and governance guide with examples, exercises and quizzes →](topics/SEC.md)

[Study access control guidance](SOURCES.md#identity-and-data-protection). Apply these checks whenever the design crosses a user, company or network boundary.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| SEC-01 | [Data classification and trust boundaries](lessons/SEC-01/README.md) | DSC-01 | Trace sensitive fields through a request, log, backup and export. Specify minimization, retention, residency, deletion and an accountable owner. |
| SEC-02 | [Authentication, SSO and delegation](lessons/SEC-02/README.md) | INT-01, SEC-01 | Diagram a user login with OpenID Connect and delegated API access with OAuth. Contrast a service identity. Reject expired and wrong-audience test tokens. |
| SEC-03 | [Authorization and tenant isolation](lessons/SEC-03/README.md) | SEC-02, DAT-01 | Write a role and resource permission matrix. Verify that two users with the same role in different accounts see separate rows, caches and files. |
| SEC-04 | [Service permissions and secret rotation](lessons/SEC-04/README.md) | SEC-02 | Specify least-privilege cloud permissions. Rotate a mock credential without downtime and prove the old credential fails without logging it. |
| SEC-05 | [Privacy review and auditability](lessons/SEC-05/README.md) | SEC-01, DAT-06 | Build a redacted sample trace and deletion checklist. Identify which data may leave the region and what needs customer or legal approval. |
| SEC-06 | [Threat modeling a customer deployment](lessons/SEC-06/README.md) | SEC-03, SEC-04 | Draw a data flow with trust boundaries. List threats at each crossing, rank them and give every accepted risk an owner and a review date. |
| SEC-07 | [Software supply chain evidence](lessons/SEC-07/README.md) | SEC-04, ENG-08 | Verify an artifact against a pinned digest and an inventory. Reject a changed file and decide whether a reported vulnerability affects this deployment. |
| SEC-08 | [User provisioning and offboarding](lessons/SEC-08/README.md) | SEC-03, INT-05 | Synchronize a directory change to application accounts. Remove a leaver’s access, sessions and tokens within a deadline and keep their records. |

## OPS Deployment and operations

[Open the deployment and operations guide with examples, exercises and quizzes →](topics/OPS.md)

[Use the deployment and observability references](SOURCES.md#design-and-operations). A healthy process can still serve stale data. Test the user-visible result.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| OPS-01 | [Linux processes and runtime diagnosis](lessons/OPS-01/README.md) | ENG-01, SYS-03 | Diagnose a local service with a wrong port, missing config and full mock disk. Separate startup errors from network symptoms. |
| OPS-02 | [Containers and repeatable environments](lessons/OPS-02/README.md) | APP-01, OPS-01 | Package a local service with pinned dependencies, external config and a non-root process. Rebuild from scratch and test a real request. |
| OPS-03 | [Cloud, private networks and infrastructure as code](lessons/OPS-03/README.md) | SYS-03, SEC-04 | Sketch public, private and on-premises placement. Mark permitted traffic, storage, identity and backup boundaries. Review a proposed infrastructure diff for unintended exposure. |
| OPS-04 | [Delivery pipelines and rollback](lessons/OPS-04/README.md) | OPS-02, ENG-05 | Design build, test and smoke checks. Release behind a flag to one account, then roll back after a failed probe without breaking the database schema. |
| OPS-05 | [Logs, metrics and distributed traces](lessons/OPS-05/README.md) | SYS-02, SEC-01 | Trace one slow ticket through a queue and a worker. Correlate IDs and timings while keeping raw ticket text out of logs. |
| OPS-06 | [Reliability targets and incident response](lessons/OPS-06/README.md) | OPS-05 | Set a monthly freshness target. Compute the allowed bad events, draft an actionable alert and lead a timed incident update with a recovery check. |
| OPS-07 | [Recovery, backups and continuity](lessons/OPS-07/README.md) | OPS-06, DAT-07 | Define acceptable data loss and downtime. Restore a fixture, replay the gap and compare counts and timestamps against both targets. |
| OPS-08 | [Kubernetes rollout and scaling](lessons/OPS-08/README.md) | OPS-04, OPS-06 | Explain startup, liveness and readiness probes. Diagnose a rollout that restarts healthy slow pods, then specify a safe rollback and scaling signal. |
| OPS-09 | [Canary releases and automated aborts](lessons/OPS-09/README.md) | OPS-04, OPS-06 | Compare a canary with a baseline from the same period. Set a minimum sample, abort on a real regression and avoid aborting on two unlucky requests. |
| OPS-10 | [Cloud cost and unit economics](lessons/OPS-10/README.md) | OPS-03, SYS-01 | Break a bill into compute, storage, transfer and idle capacity. Compute cost per completed task and choose one change with its effect on reliability. |

## ENV Customer environments

[Open the customer environments guide with examples, exercises and quizzes →](topics/ENV.md)

[Read about installs, proxies and disconnected sites](SOURCES.md#customer-environments). The software worked in your account. Now it has to work in theirs, where someone else controls the network, the calendar and the keys.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| ENV-01 | [Choosing a deployment model](lessons/ENV-01/README.md) | SYS-02, SEC-01 | Compare shared cloud, customer account, on-premises and disconnected installs. Match one to a customer’s limits and name who patches, monitors and pays. |
| ENV-02 | [Access requests and the first week onsite](lessons/ENV-02/README.md) | DSC-02, SEC-04 | List every account, network path and approval a job needs. Order them by lead time and find the one that sets the start date. |
| ENV-03 | [Corporate proxies and private certificates](lessons/ENV-03/README.md) | SYS-03, OPS-01 | Diagnose a service that works on a laptop and fails on the customer’s server. Fix the proxy and trust settings without turning verification off. |
| ENV-04 | [Diagnosing a system you cannot reach](lessons/ENV-04/README.md) | OPS-05, SEC-05 | Write a support bundle the customer can run and inspect. Redact secrets, rank three hypotheses and ask for the one test that separates them. |
| ENV-05 | [Versions, upgrades and compatibility](lessons/ENV-05/README.md) | OPS-04, DAT-09 | Plan an upgrade path across three customers on different versions. Detect an unsupported jump before it starts and state when rollback stops being possible. |
| ENV-06 | [Delivering to a disconnected network](lessons/ENV-06/README.md) | ENV-05, SEC-07 | Build a manifest for every file, image and dependency. Verify it on the far side, reject a missing or altered item and record who carried it. |

## AIM Models and prompts

[Open the models and prompts guide with examples, exercises and quizzes →](topics/AIM.md)

[Start with the model references](SOURCES.md#applied-ai). For AI-facing roles, establish a cheap baseline and the cost of mistakes before picking a model.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| AIM-01 | [Machine learning and baselines](lessons/AIM-01/README.md) | DSC-01, ENG-02 | Compare a keyword rule to a proposed classifier. Split by account or time, keep duplicate cases in the same split and identify a feature that leaks the answer. |
| AIM-02 | [Tokens, attention and generation](lessons/AIM-02/README.md) | AIM-01 | Trace text through tokenization, embeddings, attention and next-token prediction. Fit a prompt, examples and output into a fixed window. Explain sampling variability. |
| AIM-03 | [Model choice and hosting](lessons/AIM-03/README.md) | AIM-02, SEC-01 | Compare managed, small local and open-weight models on the same ten cases. Record privacy, license, quality, latency and cost assumptions. Label simulated results if offline. |
| AIM-04 | [Prompt design and structured responses](lessons/AIM-04/README.md) | AIM-02, INT-01 | Turn a summary request into a typed extraction task with examples and an unknown value. Validate malformed JSON, missing evidence and extra fields. |
| AIM-05 | [Context management and fallback](lessons/AIM-05/README.md) | AIM-04 | Trim a long conversation to a token budget. Retain the user’s latest correction, isolate untrusted text and ask for clarification when evidence is missing. |
| AIM-06 | [AI serving costs and routing](lessons/AIM-06/README.md) | AIM-03, SYS-01 | Calculate cost per resolved case including retries, input, output and human review. Route hard cases to a second model and recompute the total. |
| AIM-07 | [Prompt caching and batch work](lessons/AIM-07/README.md) | AIM-06, AIM-05 | Order a prompt so its stable prefix can be reused. Find the break-even number of reuses and move work that can wait to a batch. |

## RET Search and retrieval

[Open the search and retrieval guide with examples, exercises and quizzes →](topics/RET.md)

[Consult the retrieval examples](SOURCES.md#retrieval-and-agents). In retrieval-augmented generation (RAG), test what the system can find separately from what it writes.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| RET-01 | [Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md) | DAT-06, SEC-01 | Extract a policy containing a table and a scanned page. Split into passages while retaining section, page, version and visibility metadata. |
| RET-02 | [Lexical and vector search](lessons/RET-02/README.md) | RET-01, AIM-02 | Rank five passages by terms and cosine similarity. Try a product code and a paraphrase. Explain when an approximate index trades recall for speed. |
| RET-03 | [Hybrid search and reranking](lessons/RET-03/README.md) | RET-02 | Combine keyword and embedding ranks, rerank the top results and compare recall at three against each method alone on labeled queries. |
| RET-04 | [Citations, abstention and permissions](lessons/RET-04/README.md) | RET-02, AIM-04, SEC-03 | Answer from authorized passages only. Verify sentence-level support and test a missing answer, a conflicting document and a restricted user. |
| RET-05 | [Index freshness and invalidation](lessons/RET-05/README.md) | RET-04, DAT-07 | Change a policy, revoke a user and delete a page. Confirm old passages disappear from search, caches and citations within a stated deadline. |
| RET-06 | [Natural language to SQL](lessons/RET-06/README.md) | DAT-04, AIM-04, SEC-03 | Map three questions to a read-only reporting view. Compare results to known queries, bound row counts and decline an ambiguous metric. |
| RET-07 | [Replacing an embedding model](lessons/RET-07/README.md) | RET-05, RET-03 | Build a second index beside the first. Compare them on labeled queries, switch readers once and keep a tested way back. |

## AGT Tools and agents

[Open the tools and agents guide with examples, exercises and quizzes →](topics/AGT.md)

[Read the tool and approval guides](SOURCES.md#retrieval-and-agents). Prefer a predictable sequence when every step is known. Make permitted actions explicit.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| AGT-01 | [Workflows and model decisions](lessons/AGT-01/README.md) | AIM-04, SYS-02 | Draw a fixed routing workflow and a model-directed alternative. Identify one justified model decision and a safe fallback when it is uncertain. |
| AGT-02 | [Function calling and validation](lessons/AGT-02/README.md) | AGT-01, SEC-03 | Define a typed lookup tool. Reject invalid arguments and out-of-scope requests before the tool runs. Derive identity from the session. |
| AGT-03 | [State, durable execution and approvals](lessons/AGT-03/README.md) | AGT-02, INT-03 | Pause a simulated refund for approval. Prove rejection leaves the ledger empty and two resumes after approval create one entry. |
| AGT-04 | [Prompt injection defenses and tool limits](lessons/AGT-04/README.md) | AGT-02, SEC-01 | Treat document text as untrusted input. Test that an instruction embedded in a document cannot authorize a write. Cap calls, time and spending. |
| AGT-05 | [Model Context Protocol and connectors](lessons/AGT-05/README.md) | AGT-02, SEC-02 | Sketch client, server and resource scopes. Compare a direct API with an MCP tool. Demonstrate discovery and a denied call using a mock server. |
| AGT-06 | [Memory, delegation and handoffs](lessons/AGT-06/README.md) | AGT-03, AGT-04 | Separate temporary conversation state from durable facts. Hand a case to a specialist with minimum context, then test expiry and a bounded handoff loop. |
| AGT-07 | [Choosing a level of autonomy](lessons/AGT-07/README.md) | AGT-03, AGT-04 | Classify five actions by reversibility and reach. Set who approves each one and the evidence required before the system may act alone. |
| AGT-08 | [Sandboxing generated code](lessons/AGT-08/README.md) | AGT-04, OPS-02 | Run an untrusted script with limits on time, memory, files and network. Show what each limit stops and name the threat a process limit cannot contain. |

## EVA Evaluation and experiments

[Open the evaluation and experiments guide with examples, exercises and quizzes →](topics/EVA.md)

[Read about evaluation design](SOURCES.md#applied-ai). Use these skills for rules, search, predictive models and agents. Agree on the launch decision before running the comparison.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| EVA-01 | [Score a support routing pilot](lessons/EVA-01/README.md) | DSC-01 | Compare accuracy, precision, recall and misses by language. Explain why a more accurate candidate might still fail the pilot. |
| EVA-02 | [Representative evaluation sets](lessons/EVA-02/README.md) | EVA-01, AIM-01 | Write a labeling guide, double-label ten cases and resolve disagreements. Freeze a held-out set with common, rare and ambiguous cases. |
| EVA-03 | [Retrieval and answer evaluation](lessons/EVA-03/README.md) | EVA-02, RET-04 | Score document recall, citation support and refusal behavior separately. Trace a wrong answer to retrieval or generation with one controlled change. |
| EVA-04 | [Agent traces and model graders](lessons/EVA-04/README.md) | EVA-02, AGT-03 | Inspect tool calls and side effects for a simulated refund. Compare a rubric grader to human labels. Record disagreement even when the final wording looks correct. |
| EVA-05 | [Online experiments and drift](lessons/EVA-05/README.md) | EVA-02, OPS-06 | Design a shadow run and staged experiment. Pick a randomization unit, a safety threshold and a rollback owner. Detect a shift in the mix of cases. |
| EVA-06 | [Sample size and uncertainty](lessons/EVA-06/README.md) | EVA-02 | Put an interval around a pass rate. Decide whether 46 of 50 beats 43 of 50 and estimate how many paired cases would settle it. |
| EVA-07 | [Release gates for AI changes](lessons/EVA-07/README.md) | EVA-06, OPS-04 | Turn an evaluation into a build check. Block a critical regression even when the average rises, and require a named owner for an exception. |

## SPC Specialist systems

[Open the specialist systems guide with examples, exercises and quizzes →](topics/SPC.md)

[Explore production examples](SOURCES.md#specialist-systems). Pick the area named in your target job. These are electives.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| SPC-01 | [Inference performance and GPU sizing](lessons/SPC-01/README.md) | AIM-06, OPS-05 | Split first-token delay from generation time. Estimate weight and cache memory. Compare batching and quantization on quality, throughput and tail latency. |
| SPC-02 | [Model adaptation and fine-tuning](lessons/SPC-02/README.md) | AIM-04, EVA-02 | Separate missing facts from format errors. Choose examples, retrieval or supervised tuning. Specify a held-out comparison, adapter cost and rollback trigger. |
| SPC-03 | [Voice and real-time interaction](lessons/SPC-03/README.md) | APP-04, AIM-05 | Allocate a response budget across speech recognition, reasoning and synthesis. Simulate an interruption and verify only heard audio enters the conversation record. |
| SPC-04 | [Multimodal document processing](lessons/SPC-04/README.md) | RET-01, AIM-04 | Extract line items from two invoice layouts. Check amounts and units against totals and send an unreadable page to human review. |
| SPC-05 | [Edge deployments and disconnected sites](lessons/SPC-05/README.md) | INT-06, OPS-07 | Buffer readings during a 30-minute outage. Size local storage and demonstrate ordered recovery with no duplicate readings and a visible freshness alarm. |

## FLD Customer delivery

[Open the customer delivery guide with examples, exercises and quizzes →](topics/FLD.md)

[Review the field research](SOURCES.md#customer-work). Practice explaining the same deployment to operators, engineering and a budget owner.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| FLD-01 | [Prototypes and user testing](lessons/FLD-01/README.md) | DSC-03 | Storyboard one task. Observe a peer attempting it without hints, record where they pause and adjust one step. |
| FLD-02 | [Pilot rollout and adoption](lessons/FLD-02/README.md) | DSC-05, FLD-01, EVA-01 | Define an eligible cohort and a holdout. Create onboarding, opt-out and weekly adoption checks. Separate usage from time saved. |
| FLD-03 | [Escalation and expectation management](lessons/FLD-03/README.md) | DSC-02, OPS-06 | Write a five-sentence outage update with impact, verified facts, unknowns, workaround and next update time. Deliver it in one minute. |
| FLD-04 | [Runbooks and technical handoff](lessons/FLD-04/README.md) | OPS-06, FLD-01 | Give a peer only the runbook. Observe whether they can deploy, verify, troubleshoot and safely disable a feature. Correct missing steps. |
| FLD-05 | [Product feedback and reusable patterns](lessons/FLD-05/README.md) | FLD-02 | Compare two customer requests. Extract a shared interface, preserve tenant configuration and send a redacted product proposal with evidence and maintenance cost. |
| FLD-06 | [Executive readout and expansion](lessons/FLD-06/README.md) | FLD-02 | Present baseline, actual result, uncertainty, cost and next decision on one page. Explain when you would stop even with positive user feedback. |
| FLD-07 | [Engagement economics and statements of work](lessons/FLD-07/README.md) | FLD-05, DSC-05 | Price an engagement from effort, travel and support. Separate custom work from reusable work and write a change request when scope grows. |
| FLD-08 | [Status reports, risks and decisions](lessons/FLD-08/README.md) | FLD-03, DSC-05 | Write a one-page weekly report from a noisy week. Log risks, assumptions, issues and decisions, and turn an amber status into a request for action. |

## REG Regulated delivery

[Open the regulated delivery guide with examples, exercises and quizzes →](topics/REG.md)

[Read the regulator and standards references](SOURCES.md#regulated-delivery). These lessons teach engineering habits and vocabulary. The customer’s compliance and legal teams decide what applies.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| REG-01 | [From a requirement to a control and evidence](lessons/REG-01/README.md) | SEC-05, SEC-06 | Turn one written requirement into a control, a test and a dated record. Find a control that exists on paper but has no evidence. |
| REG-02 | [Change windows, freezes and approvals](lessons/REG-02/README.md) | OPS-04, FLD-03 | Fit a release into a weekly change board and a quarter-end freeze. Write the change record and decide whether an urgent fix qualifies as an emergency. |
| REG-03 | [Security questionnaires and review meetings](lessons/REG-03/README.md) | REG-01, SEC-07 | Answer five review questions with evidence, a limitation or a dated plan. Correct an answer that promises more than the system does. |
| REG-04 | [Incident notification clocks](lessons/REG-04/README.md) | REG-01, OPS-06 | Build a timeline from detection to notice for several regimes. Find the earliest deadline and state who decides that the clock has started. |
| REG-05 | [Residency and support access](lessons/REG-05/README.md) | SEC-01, ENV-01 | Trace where data is stored, processed and viewed by support staff. Find a cross-border path that a storage region setting does not close. |
| REG-06 | [AI risk classification and model records](lessons/REG-06/README.md) | EVA-02, AIM-03, REG-01 | Classify two uses of the same model by consequence. Write a model record with intended use, limits, tests, owner and a trigger for review. |

## IVW Interview practice

[Open the interview practice guide with examples, exercises and quizzes →](topics/IVW.md)

[Compare two public hiring exercises](SOURCES.md#interview-evidence). Use the [mock interview](PLAN.md#mock-interview) to combine these drills. Confirm permitted tools for each employer.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| IVW-01 | [Customer discovery and decomposition](lessons/IVW-01/README.md) | DSC-03 | Take 15 minutes on “fix our backlog.” Ask for evidence, separate causes, compare two interventions and revise after a new constraint. |
| IVW-02 | [Practical coding and SQL](lessons/IVW-02/README.md) | ENG-03, DAT-04, INT-02 | In 45 minutes ingest two API pages, remove duplicates and query the latest ticket per account. Narrate assumptions, complexity and tests. |
| IVW-03 | [Learning and debugging live](lessons/IVW-03/README.md) | ENG-06 | In 30 minutes read an unfamiliar library example, reproduce a bug, consult docs and demonstrate a fix. State what remains uncertain. |
| IVW-04 | [System design at a whiteboard](lessons/IVW-04/README.md) | SYS-02, SEC-03, OPS-05 | In 40 minutes design a multi-tenant support queue. Estimate peak load, trace a write and change the design after a regional outage. |
| IVW-05 | [Applied AI design](lessons/IVW-05/README.md) | RET-04, EVA-01, AGT-02 | In 35 minutes design a read-only assistant. Discuss search, permission changes, quality, latency, spending and what must change before it can act. |
| IVW-06 | [Take-home and live defense](lessons/IVW-06/README.md) | INT-03, ENG-08 | Timebox a feed importer to two hours. Supply run instructions, tests, assumptions and a client note. Defend one omission and explain tool usage. |
| IVW-07 | [Behavioral stories and project deep dive](lessons/IVW-07/README.md) | DSC-01 | Prepare four true stories covering conflict, ownership, failure and learning. Give a two-minute version of one, then answer what you personally changed and measured. |
| IVW-08 | [Customer presentation and pushback](lessons/IVW-08/README.md) | FLD-06 | Demo a pilot in five minutes. A sponsor asks for immediate expansion. Explain the risks plainly and agree on the next decision and owner. |
| IVW-09 | [Repositioning your background](lessons/IVW-09/README.md) | IVW-07, FLD-05 | Map evidence from a previous role to an FDE job description. Name one real gap, show how you are closing it and answer “why this move?” in 90 seconds. |

## CAP Portfolio projects

[Open the portfolio projects guide with examples, exercises and quizzes →](topics/CAP.md)

[See the project briefs and scoring guide](PLAN.md#portfolio-projects). Pick one. A reviewer should be able to reproduce your main claim from a clean checkout.

| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| CAP-01 | [Support ticket integration](lessons/CAP-01/README.md) | INT-03, EVA-01, DAT-06 | Ingest two accounts’ events, reconcile one lost reply and assess the routing pilot. Defend the decision with row counts, missed cases and a customer memo. |
| CAP-02 | [Permission-aware knowledge assistant](lessons/CAP-02/README.md) | EVA-03, RET-05, AGT-04 | Return cited answers for two roles, abstain on missing information and demonstrate revocation. Show your baseline, quality results and tool boundaries. |
| CAP-03 | [Reliable remote-site telemetry](lessons/CAP-03/README.md) | SPC-05, FLD-04 | Replay an offline site’s backlog into a reporting store. Provide an outage timeline, capacity math, recovery checks and a field operator’s runbook. |
| CAP-04 | [Customer-hosted release bundle](lessons/CAP-04/README.md) | ENV-06, ENV-05, SEC-07 | Build a verifiable offline release, install it, upgrade it with a data migration and roll back. Reject a tampered bundle and export a redacted support file. |
| CAP-05 | [Approval-gated exceptions agent](lessons/CAP-05/README.md) | AGT-07, EVA-07, AGT-04 | Triage shipment exceptions with read-only tools and one gated write. Prove limits, duplicate protection and an audit trail, then pass a release gate. |
