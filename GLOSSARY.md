# Glossary

[Home](README.md) · [Learn by topic](README.md#learn-by-topic) · [Study plans](PLAN.md) · [Checkpoints](CHECKPOINTS.md)

Every lesson opens with a short list of **words to know**. This page collects them in one place. Each entry gives a plain definition and the lesson that teaches the idea. The page is generated from the lessons, so edit a definition in its lesson and run `python3 tools/glossary.py`.

[A](#a) · [B](#b) · [C](#c) · [D](#d) · [E](#e) · [F](#f) · [G](#g) · [H](#h) · [I](#i) · [J](#j) · [K](#k) · [L](#l) · [M](#m) · [N](#n) · [O](#o) · [P](#p) · [Q](#q) · [R](#r) · [S](#s) · [T](#t) · [U](#u) · [V](#v) · [W](#w)

## A

**Abstain.** To withhold a claim and offer a safe next step when the evidence is missing. Learn it in [RET-04 · Citations, abstention and permissions](lessons/RET-04/README.md). Also used in [EVA-03](lessons/EVA-03/README.md), [IVW-05](lessons/IVW-05/README.md), [CAP-02](lessons/CAP-02/README.md).

**Acceptance condition.** A test, agreed in advance, that a valid result must pass before it supports moving forward. Learn it in [DSC-05 · Scope, constraints and acceptance](lessons/DSC-05/README.md).

**Accepted risk.** A threat the customer has chosen to live with for now, with an owner, a reason and a review date. Learn it in [SEC-06 · Threat modeling a customer deployment](lessons/SEC-06/README.md).

**Access period.** How long a particular session may use a piece of information. Learn it in [AGT-06 · Memory, delegation and handoffs](lessons/AGT-06/README.md).

**Access token.** A short piece of signed data that an app shows with each request, in place of a password. It stops working when it expires. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md). Also used in [SEC-08](lessons/SEC-08/README.md).

**Accuracy.** The share of all cases the system got right. Learn it in [EVA-01 · Score a support routing pilot](lessons/EVA-01/README.md).

**Acknowledge.** To reply that you have seen a request and taken it on. Learn it in [FLD-03 · Escalation and expectation management](lessons/FLD-03/README.md).

**Acknowledgement.** A reply that says “I have taken responsibility for this message”. Learn it in [INT-04 · Webhooks and message queues](lessons/INT-04/README.md). Also used in [SPC-05](lessons/SPC-05/README.md).

**Active work.** The hands-on minutes a person spends on a case. DSC-03 calls it work time. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md). Also used in [DSC-04](lessons/DSC-04/README.md).

**Adapter.** A small set of extra numbers trained beside a model whose own numbers stay fixed. Learn it in [SPC-02 · Model adaptation and fine-tuning](lessons/SPC-02/README.md).

**Additive.** Safe to add up. Shipment counts are additive across days. Percentages are not. Learn it in [DAT-08 · Warehouses, lineage and operational analytics](lessons/DAT-08/README.md).

**Address range.** A block of neighboring network addresses written in a short form such as `10.20.3.0/24`. Learn it in [OPS-03 · Cloud, private networks and infrastructure as code](lessons/OPS-03/README.md).

**Adjacent evidence.** Something you did that is similar, in another setting. You say what differs. Learn it in [IVW-09 · Repositioning your background](lessons/IVW-09/README.md).

**Adjudication.** Settling a disagreement by going back to the guide, and writing down the reason. Learn it in [EVA-02 · Representative evaluation sets](lessons/EVA-02/README.md).

**Adoption (of a change).** The share of eligible work that actually uses a change. Learn it in [DSC-04 · Value, feasibility and uncertainty](lessons/DSC-04/README.md).

**Adoption (of a feature).** The fraction of the offered group who did a real, useful action with the feature in a stated period. Learn it in [FLD-02 · Pilot rollout and adoption](lessons/FLD-02/README.md). Also used in [FLD-05](lessons/FLD-05/README.md).

**Agent.** A program that calls a model again and again in a loop. In each round the model picks the next action and the program decides whether to carry it out. Learn it in [AGT-01 · Workflows and model decisions](lessons/AGT-01/README.md). Also used in [EVA-04](lessons/EVA-04/README.md), [CAP-05](lessons/CAP-05/README.md).

**Aggregation.** Turning several rows into one summary value, such as a count or a total. Learn it in [DAT-02 · SQL joins, aggregation and nulls](lessons/DAT-02/README.md). Also used in [RET-06](lessons/RET-06/README.md).

**Agreement.** The share of cases on which two reviewers, working separately, chose the same label. Learn it in [EVA-02 · Representative evaluation sets](lessons/EVA-02/README.md).

**Air gap.** A deliberate break between a network and the outside world. Data crosses it only when a person carries it over. Learn it in [ENV-01 · Choosing a deployment model](lessons/ENV-01/README.md). Also used in [ENV-06](lessons/ENV-06/README.md).

**Alias.** A stable name that points to one index and can be moved to another. Learn it in [RET-07 · Replacing an embedding model](lessons/RET-07/README.md).

**Allowlist.** A list of what is permitted. Anything missing from the list is left out or refused. Learn it in [SEC-05 · Privacy review and auditability](lessons/SEC-05/README.md). Also used in [ENV-02](lessons/ENV-02/README.md), [ENV-04](lessons/ENV-04/README.md), [AGT-08](lessons/AGT-08/README.md), [CAP-04](lessons/CAP-04/README.md).

**Answer latency budget.** The time you allow for one complete, checked answer, shared out among the steps that produce it. People often shorten the name to latency budget. Learn it in [IVW-05 · Applied AI design](lessons/IVW-05/README.md).

**API.** An agreed way for one program to ask another program to do something. Learn it in [INT-01 · HTTP, REST and API contracts](lessons/INT-01/README.md).

**API contract.** The written agreement between the two programs. It lists what to send, what comes back on success and how to recognize each failure. Learn it in [INT-01 · HTTP, REST and API contracts](lessons/INT-01/README.md).

**Approval.** A recorded decision by a named person that allows one exact action. Learn it in [AGT-03 · State, durable execution and approvals](lessons/AGT-03/README.md). Also used in [AGT-07](lessons/AGT-07/README.md), [CAP-05](lessons/CAP-05/README.md).

**Approximate index.** A structure that answers a vector search quickly by comparing the query with only some of the stored vectors. It can miss a true match. Learn it in [RET-02 · Lexical and vector search](lessons/RET-02/README.md).

**Arguments.** The values passed to a function, such as the order number in a lookup. Also used in [AGT-02](lessons/AGT-02/README.md).

**Arrival rate and service rate.** The arrival rate is how many jobs come in each second. The service rate is how many the workers finish each second. Learn it in [SYS-06 · Backpressure and graceful degradation](lessons/SYS-06/README.md).

**Artifact.** The packaged program that a pipeline builds, such as a container image. The same artifact moves through every later step. Learn it in [OPS-04 · Delivery pipelines and rollback](lessons/OPS-04/README.md).

**Assertion.** One line in a test that states what must be true. If it is false, the program stops and tells you where. Learn it in [ENG-05 · Unit, integration and contract tests](lessons/ENG-05/README.md).

**Assisted attempt.** A try in which you gave a hint or an explanation. It can show that a hint works. It cannot show that the screen works alone. Learn it in [FLD-01 · Prototypes and user testing](lessons/FLD-01/README.md).

**Association.** Connecting a value to the label, row and column it belongs to. Learn it in [SPC-04 · Multimodal document processing](lessons/SPC-04/README.md).

**Assumption.** A number or condition you are using without having measured it. Learn it in [DSC-04 · Value, feasibility and uncertainty](lessons/DSC-04/README.md). Also used in [FLD-07](lessons/FLD-07/README.md), [FLD-08](lessons/FLD-08/README.md).

**Asynchronous.** The service accepts the work now, replies straight away and finishes the work later. Learn it in [SYS-02 · Service boundaries and storage choices](lessons/SYS-02/README.md).

**Atomic.** Done as one unit, so that nobody can see or use a half-finished change. Learn it in [AGT-04 · Prompt injection defenses and tool limits](lessons/AGT-04/README.md).

**Attempt.** One request sent to a model, whether or not it leads to a useful answer. Learn it in [AIM-06 · AI serving costs and routing](lessons/AIM-06/README.md).

**Attention.** The step in which a model decides how much each token so far should count toward the next prediction. Learn it in [AIM-02 · Tokens, attention and generation](lessons/AIM-02/README.md).

**Attribution.** Working out how much of a change came from your work and how much from other things that happened at the same time. Learn it in [IVW-07 · Behavioral stories and project deep dive](lessons/IVW-07/README.md).

**Audience.** The service a token is meant for. Every other service must refuse it. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md). Also used in [AGT-05](lessons/AGT-05/README.md).

**Audit.** A planned check, by someone who did not do the work, of whether what should happen did happen. Learn it in [REG-01 · From a requirement to a control and evidence](lessons/REG-01/README.md).

**Audit trail.** A list of who changed what and when. Entries are only ever added, so the list can be trusted later. Learn it in [APP-01 · Backend service and persistence](lessons/APP-01/README.md). Also used in [SEC-05](lessons/SEC-05/README.md), [REG-01](lessons/REG-01/README.md).

**Authentication.** Checking who someone is. Showing your passport at an airport is authentication. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md).

**Authoritative record.** The one place that decides what is true now, such as the system where staff publish and withdraw pages. Learn it in [RET-05 · Index freshness and invalidation](lessons/RET-05/README.md).

**Authorization.** Deciding what an identified person or program may do. A boarding pass authorizes you to board one flight. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md). Also used in [SEC-03](lessons/SEC-03/README.md).

**Automated abort.** A program that sends the canary’s traffic back to the old version when a rule is met, without waiting for a person. Learn it in [OPS-09 · Canary releases and automated aborts](lessons/OPS-09/README.md).

**Autonomy.** How much a system may do before a person has to agree. Learn it in [AGT-07 · Choosing a level of autonomy](lessons/AGT-07/README.md).

**Autoscaler.** A program that changes the number of copies when a measurement, such as processor use, moves away from a target. Learn it in [OPS-08 · Kubernetes rollout and scaling](lessons/OPS-08/README.md).

**Awareness.** The moment an organization is reasonably sure that an incident happened. Learn it in [REG-04 · Incident notification clocks](lessons/REG-04/README.md).


## B

**B-tree.** The usual shape of an index: a few layers of pages that lead from a starting page to the right sorted entries. Learn it in [DAT-05 · Indexes and query plans](lessons/DAT-05/README.md).

**Backend.** The part of an application that runs on a server, away from the user’s screen. It receives requests, applies the rules and stores the data. Learn it in [APP-01 · Backend service and persistence](lessons/APP-01/README.md).

**Backfill.** Loading historical data again, or for the first time, after the live flow has started. Learn it in [DAT-07 · Pipelines, backfills and change capture](lessons/DAT-07/README.md). Also used in [DAT-09](lessons/DAT-09/README.md), [RET-07](lessons/RET-07/README.md).

**Backlog.** The work that has arrived and is not yet finished. Learn it in [INT-04 · Webhooks and message queues](lessons/INT-04/README.md). Also used in [SYS-06](lessons/SYS-06/README.md), [OPS-08](lessons/OPS-08/README.md), [SPC-05](lessons/SPC-05/README.md), [IVW-01](lessons/IVW-01/README.md).

**Backout.** The planned steps that return the live system to how it was before a change. Learn it in [REG-02 · Change windows, freezes and approvals](lessons/REG-02/README.md).

**Backpressure.** A signal from a busy service that tells the senders of work to slow down. Learn it in [SYS-06 · Backpressure and graceful degradation](lessons/SYS-06/README.md).

**Backup.** A separate copy of data as it was at one moment, kept so that you can go back to it. Learn it in [OPS-07 · Recovery, backups and continuity](lessons/OPS-07/README.md).

**Barge-in.** A caller starting to talk while the system is still speaking. Learn it in [SPC-03 · Voice and real-time interaction](lessons/SPC-03/README.md).

**Baseline.** The number you measure before you change anything. Later results are compared with it. Learn it in [DSC-01 · Turn a vague request into a pilot](lessons/DSC-01/README.md). Also used in [AIM-01](lessons/AIM-01/README.md), [FLD-02](lessons/FLD-02/README.md), [IVW-05](lessons/IVW-05/README.md), [IVW-07](lessons/IVW-07/README.md).

**Baseline group.** A second small group, the same size as the canary, that stays on the old version during the same minutes. Learn it in [OPS-09 · Canary releases and automated aborts](lessons/OPS-09/README.md).

**Bastion.** One guarded computer that everyone must pass through to reach the machines behind it. Also called a jump host. Learn it in [ENV-02 · Access requests and the first week onsite](lessons/ENV-02/README.md).

**Batch.** A set of requests you submit together and collect later, usually at a discount. Learn it in [AIM-07 · Prompt caching and batch work](lessons/AIM-07/README.md).

**Behavioral question.** An interview question about something you did in the past. It often begins "Tell me about a time when". Learn it in [IVW-07 · Behavioral stories and project deep dive](lessons/IVW-07/README.md).

**Big O.** A short way to say how work or memory grows as the input grows. O(n) means that doubling the input roughly doubles the work. Learn it in [ENG-03 · Collections, algorithms and complexity](lessons/ENG-03/README.md).

**Blast radius.** The set of tenants that one problem can reach. Learn it in [SYS-07 · Tenancy models and noisy neighbors](lessons/SYS-07/README.md).

**Blue-green switch.** Running the old and new versions side by side, then moving all readers at once. Learn it in [RET-07 · Replacing an embedding model](lessons/RET-07/README.md).

**Boolean.** A value with exactly two possibilities, true and false. Python writes them `True` and `False`. JSON writes them `true` and `false`. Learn it in [ENG-05 · Unit, integration and contract tests](lessons/ENG-05/README.md).

**Boot number.** A number that goes up by one each time the device starts, so that a restarted counter cannot repeat an old identity. Learn it in [SPC-05 · Edge deployments and disconnected sites](lessons/SPC-05/README.md). Also used in [CAP-03](lessons/CAP-03/README.md).

**Bound approval.** An approval tied to one exact request, one version of the facts and a time limit. Learn it in [CAP-05 · Approval-gated exceptions agent](lessons/CAP-05/README.md).

**Bound value.** A value handed to the database separately from the SQL text, so it can never be read as a command. Learn it in [RET-06 · Natural language to SQL](lessons/RET-06/README.md).

**Boundary case.** An input that sits right at an edge where behavior changes, such as one minute before midnight. Learn it in [ENG-06 · Debugging an unfamiliar codebase](lessons/ENG-06/README.md).

**Bounded queue.** A waiting line with a maximum length. When it is full, whoever wants to add work has to wait. Learn it in [ENG-07 · Concurrency and bounded work](lessons/ENG-07/README.md).

**Bounding polygon.** The corner points of the area on a page where a value was found. Learn it in [SPC-04 · Multimodal document processing](lessons/SPC-04/README.md).

**Break-even point.** The value of one input at which a change saves exactly nothing. Past that point the change costs time. Learn it in [DSC-04 · Value, feasibility and uncertainty](lessons/DSC-04/README.md). Also used in [AIM-06](lessons/AIM-06/README.md), [IVW-01](lessons/IVW-01/README.md).

**Break-glass access.** Rare emergency access that someone approves, that is logged and that ends by itself. Learn it in [REG-05 · Residency and support access](lessons/REG-05/README.md).

**Breakpoint.** A marker that says where the reusable prefix ends. Learn it in [AIM-07 · Prompt caching and batch work](lessons/AIM-07/README.md).

**Broker.** A service that runs queues, hands each message to a worker and waits for its acknowledgement. Learn it in [INT-04 · Webhooks and message queues](lessons/INT-04/README.md).

**Budget.** A limit set before the run starts, such as four steps, ten seconds or five cents. Learn it in [AGT-01 · Workflows and model decisions](lessons/AGT-01/README.md). Also used in [AGT-04](lessons/AGT-04/README.md), [AGT-06](lessons/AGT-06/README.md).

**Buffer.** A holding area for bytes that have arrived and do not yet form a complete message. Learn it in [APP-04 · Streaming and cancellation](lessons/APP-04/README.md).

**Build system.** The service that turns source code into the file a customer installs. Also used in [SEC-07](lessons/SEC-07/README.md).

**Burn rate.** How fast you are spending the error budget, compared with the pace that would spend exactly all of it by the end of the period. Learn it in [OPS-06 · Reliability targets and incident response](lessons/OPS-06/README.md).

**Business day.** A working day in the place whose rule you follow. Weekends and public holidays do not count. Learn it in [REG-04 · Incident notification clocks](lessons/REG-04/README.md).

**Business event.** One thing that happened in the customer’s world, such as one broken card reader. Learn it in [CAP-01 · Support ticket integration](lessons/CAP-01/README.md).

**Business object.** A thing the customer’s team works with every day, such as an account, a support ticket or an invoice. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md).


## C

**Cache.** A fast place to keep a copy of an answer, so the next person who asks does not have to wait for the original. Learn it in [SYS-04 · Caching and consistency](lessons/SYS-04/README.md). Also used in [SEC-03](lessons/SEC-03/README.md), [RET-05](lessons/RET-05/README.md).

**Cache key.** The label a copy is stored under and looked up by. Two reads share a copy only when their keys are equal. Learn it in [SYS-04 · Caching and consistency](lessons/SYS-04/README.md).

**Cache write and cache read.** A write processes a prefix and saves the result. A read reuses a saved result, usually at a much lower price. Learn it in [AIM-07 · Prompt caching and batch work](lessons/AIM-07/README.md).

**Cache-aside.** An arrangement where the application looks in the cache first, reads the source on a miss and stores the copy itself. Learn it in [SYS-04 · Caching and consistency](lessons/SYS-04/README.md).

**Cadence.** The agreed gap between one update and the next, such as every fifteen minutes. Learn it in [FLD-03 · Escalation and expectation management](lessons/FLD-03/README.md).

**Callback.** Code you hand over now that runs later, when a piece of text, an error or a completion signal arrives. Learn it in [APP-04 · Streaming and cancellation](lessons/APP-04/README.md).

**Canary.** The small group that receives a change first, so you can compare outcomes before everyone gets it. Learn it in [OPS-04 · Delivery pipelines and rollback](lessons/OPS-04/README.md). Also used in [OPS-09](lessons/OPS-09/README.md).

**Cancellation.** A request to stop work that has already started. It asks. It does not prove that anything stopped. Learn it in [APP-04 · Streaming and cancellation](lessons/APP-04/README.md). Also used in [SPC-03](lessons/SPC-03/README.md).

**Capture time.** The moment a measurement was taken. It differs from the moment it arrived. Learn it in [SPC-05 · Edge deployments and disconnected sites](lessons/SPC-05/README.md). Also used in [CAP-03](lessons/CAP-03/README.md).

**Captured model.** A model that is treated in a test as if an attacker wrote every answer. Learn it in [CAP-05 · Approval-gated exceptions agent](lessons/CAP-05/README.md).

**Cash savings.** A real drop in what the customer pays out, such as a smaller overtime bill. Learn it in [FLD-06 · Executive readout and expansion](lessons/FLD-06/README.md).

**Ceiling.** The most freedom an action can ever earn, whatever its record. Learn it in [AGT-07 · Choosing a level of autonomy](lessons/AGT-07/README.md).

**Certificate.** A file a server presents to prove its name. A trusted organization has signed it, and it carries an expiry date. Learn it in [SYS-03 · DNS, TCP, TLS and load balancing](lessons/SYS-03/README.md). Also used in [ENV-03](lessons/ENV-03/README.md).

**Certificate authority.** An organization, or a program run by a company, that signs certificates. Often shortened to CA. Learn it in [ENV-03 · Corporate proxies and private certificates](lessons/ENV-03/README.md).

**Certificate chain.** The links from a server’s certificate, through the authority that signed it, up to one that signed itself. Learn it in [ENV-03 · Corporate proxies and private certificates](lessons/ENV-03/README.md).

**Chain of custody.** The record of who held something, when and where, with no gaps. Learn it in [ENV-06 · Delivering to a disconnected network](lessons/ENV-06/README.md).

**Change advisory board.** The group that reviews proposed changes and approves or rejects them. Many people say CAB. Learn it in [REG-02 · Change windows, freezes and approvals](lessons/REG-02/README.md).

**Change feed.** An ordered list of the inserts, updates and deletes made in another system. Learn it in [DAT-07 · Pipelines, backfills and change capture](lessons/DAT-07/README.md).

**Change log.** An ordered, numbered record of every change made after the backup. Learn it in [OPS-07 · Recovery, backups and continuity](lessons/OPS-07/README.md).

**Change record.** A short document that says what will change, how it was tested, how to undo it and who decides. Learn it in [REG-02 · Change windows, freezes and approvals](lessons/REG-02/README.md).

**Change request.** A short document that adds new work, its price and its dates to a signed agreement, once both sides sign. Learn it in [FLD-07 · Engagement economics and statements of work](lessons/FLD-07/README.md).

**Change window.** An agreed time when the customer allows changes to live systems. Learn it in [ENV-02 · Access requests and the first week onsite](lessons/ENV-02/README.md). Also used in [ENV-05](lessons/ENV-05/README.md), [REG-02](lessons/REG-02/README.md).

**Checkpoint.** A saved note of how far through a feed you have safely got. Learn it in [DAT-07 · Pipelines, backfills and change capture](lessons/DAT-07/README.md). Also used in [INT-07](lessons/INT-07/README.md).

**Chunk.** Another word for a passage. To chunk a document is to split it into passages. Learn it in [RET-01 · Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md).

**Citation.** A pointer from a sentence to the source it came from, such as a document ID and section. Learn it in [RET-04 · Citations, abstention and permissions](lessons/RET-04/README.md).

**Citation resolver.** The small service that opens the right page when a reader clicks a citation. Learn it in [RET-05 · Index freshness and invalidation](lessons/RET-05/README.md).

**Claim.** One statement in a reply that can be checked by itself. Learn it in [RET-04 · Citations, abstention and permissions](lessons/RET-04/README.md). Also used in [EVA-03](lessons/EVA-03/README.md).

**Clock skew.** The difference between what two machines' clocks say at the same moment. Learn it in [OPS-05 · Logs, metrics and distributed traces](lessons/OPS-05/README.md).

**Clock trigger.** The event that starts a notification clock. Learn it in [REG-04 · Incident notification clocks](lessons/REG-04/README.md).

**Clone.** A complete copy of a repository, history included, placed in a new folder. Learn it in [ENG-01 · Terminal, Git and reproducible setup](lessons/ENG-01/README.md).

**Cloud.** Computers, storage and networks that you rent from a provider and control through its website or its programming interface, instead of buying and housing them yourself. Learn it in [OPS-03 · Cloud, private networks and infrastructure as code](lessons/OPS-03/README.md). Also used in [OPS-10](lessons/OPS-10/README.md).

**Code review.** A second person reads a proposed change and the evidence for it before the change becomes part of the product. Learn it in [ENG-08 · Code review and coding assistants](lessons/ENG-08/README.md).

**Coding assistant.** A tool built on an AI language model that suggests code, edits files or comments on changes when asked. Learn it in [ENG-08 · Code review and coding assistants](lessons/ENG-08/README.md). Also used in [IVW-06](lessons/IVW-06/README.md).

**Cohen’s kappa.** Agreement with the part that luck would produce taken out. It is 1 for perfect agreement and 0 when the reviewers agree no more often than luck would give. Learn it in [EVA-02 · Representative evaluation sets](lessons/EVA-02/README.md).

**Cohort.** A group of things that share a starting condition, such as all tickets opened on one day. Learn it in [DAT-04 · Windows, time series and cohorts](lessons/DAT-04/README.md).

**Column.** One heading in a table. It answers one question about every row. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md).

**Command.** One line that you type and run by pressing Enter. It starts with the name of a program. Learn it in [ENG-01 · Terminal, Git and reproducible setup](lessons/ENG-01/README.md).

**Commit (database).** The step that makes a transaction’s changes permanent and visible to everyone. Learn it in [DAT-03 · Transactions, constraints and isolation](lessons/DAT-03/README.md). Also used in [APP-01](lessons/APP-01/README.md), [SYS-05](lessons/SYS-05/README.md).

**Commit (Git).** One saved version of the project, stored with a message, an author and a unique ID. Learn it in [ENG-01 · Terminal, Git and reproducible setup](lessons/ENG-01/README.md).

**Company directory.** The customer’s own list of its people, with an identifier and a status for each. Learn it in [SEC-08 · User provisioning and offboarding](lessons/SEC-08/README.md).

**Comparison group.** The people or site that kept working the usual way during the trial. It is another name for the holdout. Learn it in [FLD-02 · Pilot rollout and adoption](lessons/FLD-02/README.md). Also used in [FLD-06](lessons/FLD-06/README.md).

**Comparison store.** A store that worked the usual way during the pilot, so you can see what would have changed anyway. Learn it in [IVW-08 · Customer presentation and pushback](lessons/IVW-08/README.md).

**Compatible.** A change is compatible when a program written for the other version still reaches the right decision. Learn it in [DAT-06 · Data quality and schema evolution](lessons/DAT-06/README.md).

**Compensation.** A new business action that offsets one that already succeeded, such as releasing a reserved part. Learn it in [INT-07 · Long-running jobs and compensation](lessons/INT-07/README.md).

**Completeness.** The share of the facts a correct answer must contain that the reply states correctly. Learn it in [EVA-03 · Retrieval and answer evaluation](lessons/EVA-03/README.md).

**Component.** A ready-made part inside a program, often a library written by someone else. Also used in [SEC-07](lessons/SEC-07/README.md).

**Composite key.** A key made of several fields together, such as account plus ticket number. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md). Also used in [IVW-02](lessons/IVW-02/README.md).

**Comprehension check.** A question at the end that asks the participant to say what they think just happened. Learn it in [FLD-01 · Prototypes and user testing](lessons/FLD-01/README.md).

**Concurrency.** Several pieces of work in progress during the same period. They overlap or take turns. They need not run at the very same instant. Learn it in [ENG-07 · Concurrency and bounded work](lessons/ENG-07/README.md).

**Confidence interval.** A range of true rates that fit reasonably well with the sample you saw. Learn it in [EVA-06 · Sample size and uncertainty](lessons/EVA-06/README.md).

**Confidentiality agreement.** A contract in which the reader promises not to pass a document on. Many people say NDA. Learn it in [REG-03 · Security questionnaires and review meetings](lessons/REG-03/README.md).

**Conflict.** A record that both sides changed, in different ways, since they last agreed. Learn it in [INT-05 · Synchronization and reconciliation](lessons/INT-05/README.md).

**Confusion matrix.** A small table that counts how often each kind of right and wrong answer happened. Learn it in [EVA-01 · Score a support routing pilot](lessons/EVA-01/README.md).

**Connection.** One open line between a program and a database. Two people saving at once are two connections. Learn it in [DAT-03 · Transactions, constraints and isolation](lessons/DAT-03/README.md).

**Connection pool.** A fixed number of open lines to a service that requests take turns to use. When every line is busy, the next request waits. Learn it in [SYS-01 · Requirements and capacity estimates](lessons/SYS-01/README.md). Also used in [OPS-08](lessons/OPS-08/README.md).

**Connector.** A small program that sits in front of one system and offers its actions to assistants in a shared format. Learn it in [AGT-05 · Model Context Protocol and connectors](lessons/AGT-05/README.md).

**Consistent snapshot.** A copy of every record as it stood at one single moment. Learn it in [DAT-07 · Pipelines, backfills and change capture](lessons/DAT-07/README.md).

**Constraint.** A rule about the data that the database checks on every change, such as “this column may not be empty”. Learn it in [DAT-03 · Transactions, constraints and isolation](lessons/DAT-03/README.md). Also used in [INT-03](lessons/INT-03/README.md), [IVW-06](lessons/IVW-06/README.md).

**Consume.** To read items from an iterator. Once read, they are gone from it. Learn it in [IVW-03 · Learning and debugging live](lessons/IVW-03/README.md).

**Container.** A process started from an image, with its own private view of files and network ports. Learn it in [OPS-02 · Containers and repeatable environments](lessons/OPS-02/README.md). Also used in [OPS-08](lessons/OPS-08/README.md), [AGT-08](lessons/AGT-08/README.md).

**Context window.** The largest number of tokens a model can work with at once. It has to hold your input and the reply. Learn it in [AIM-02 · Tokens, attention and generation](lessons/AIM-02/README.md). Also used in [AIM-05](lessons/AIM-05/README.md).

**Contract.** The agreement between two programs about what each value is called, what type it has and what it means. Learn it in [ENG-05 · Unit, integration and contract tests](lessons/ENG-05/README.md). Also used in [ENG-08](lessons/ENG-08/README.md), [OPS-04](lessons/OPS-04/README.md).

**Contract schema.** The part of an agreement between a sender and a receiver that describes each field in a record: its name, its type and what its value means. This lesson says **schema** for short. Learn it in [DAT-06 · Data quality and schema evolution](lessons/DAT-06/README.md).

**Control.** An action that a person or a program takes to make a requirement true. Learn it in [REG-01 · From a requirement to a control and evidence](lessons/REG-01/README.md). Also used in [REG-03](lessons/REG-03/README.md).

**Control total.** A sum the sender calculates and sends with the file, so that the receiver can compare. Learn it in [INT-08 · Fixed-width, mainframe and EDI files](lessons/INT-08/README.md).

**Controlled change.** A test in which you change one thing, keep everything else fixed and compare the two results. Learn it in [EVA-03 · Retrieval and answer evaluation](lessons/EVA-03/README.md).

**Controlled vocabulary.** A short, reviewed list that says which everyday words stand for which topic. Learn it in [CAP-02 · Permission-aware knowledge assistant](lessons/CAP-02/README.md).

**Controller.** The organization that decides why and how personal data is used. Learn it in [REG-04 · Incident notification clocks](lessons/REG-04/README.md).

**Conversation memory.** The messages and tool results an agent carries along while it answers the current request. Learn it in [AGT-06 · Memory, delegation and handoffs](lessons/AGT-06/README.md).

**Cosine similarity.** A score for how closely two arrows point the same way. It is 1 for the same direction and 0 for arrows at a right angle. Learn it in [RET-02 · Lexical and vector search](lessons/RET-02/README.md).

**Cost per resolution.** Everything you spent on a group of cases, divided by the number of cases that were really solved. Learn it in [AIM-06 · AI serving costs and routing](lessons/AIM-06/README.md).

**Counter.** A dictionary made for counting. Each key is a thing you saw and its value is how many times you saw it. Learn it in [ENG-03 · Collections, algorithms and complexity](lessons/ENG-03/README.md). Also used in [IVW-03](lessons/IVW-03/README.md).

**Counterexample.** One specific input that shows a proposed rule or change is wrong. Learn it in [ENG-08 · Code review and coding assistants](lessons/ENG-08/README.md).

**Covering index.** An index that holds every column a query needs, so the table is never opened. Learn it in [DAT-05 · Indexes and query plans](lessons/DAT-05/README.md).

**Credential.** Anything presented to prove who you are or what you may do, such as a password, a key or a token. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md). Also used in [SEC-04](lessons/SEC-04/README.md).

**Critical case.** A test case for a failure that the customer calls unacceptable. It gets its own rule. Learn it in [EVA-07 · Release gates for AI changes](lessons/EVA-07/README.md). Also used in [CAP-05](lessons/CAP-05/README.md).

**Critical path.** The longest chain of steps that wait for each other. It sets the earliest finish. Learn it in [ENV-02 · Access requests and the first week onsite](lessons/ENV-02/README.md).

**Cross-border transfer.** Sending personal data to an organization in another country, or letting it see the data there. Each law has its own exact test. Learn it in [REG-05 · Residency and support access](lessons/REG-05/README.md).

**Cross-encoder.** A model that reads the question and one page together and returns a score for how well they match. Learn it in [RET-03 · Hybrid search and reranking](lessons/RET-03/README.md).

**CSV.** Short for comma-separated values. A text file in which each line is a row and commas separate the cells. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md).

**Cursor.** A bookmark that the provider hands you with one page so that you can ask for the next. You send it back exactly as you received it. Learn it in [INT-02 · Pagination, rate limits and retry budgets](lessons/INT-02/README.md). Also used in [AGT-05](lessons/AGT-05/README.md), [IVW-02](lessons/IVW-02/README.md).

**Custom work.** Work that helps only this customer. Learn it in [FLD-07 · Engagement economics and statements of work](lessons/FLD-07/README.md).

**Cutover.** The moment when users move from the old system to the new one. Learn it in [DAT-09 · Live schema changes and cutover](lessons/DAT-09/README.md). Also used in [OPS-07](lessons/OPS-07/README.md).

**Cycle.** A path of arrows that leads back to the job where it started. Learn it in [ENG-04 · Graphs, intervals and state](lessons/ENG-04/README.md).


## D

**Data classification.** Sorting information into a few named levels by how much harm it would cause in the wrong hands. Each level comes with handling rules. Learn it in [SEC-01 · Data classification and trust boundaries](lessons/SEC-01/README.md).

**Data flow diagram.** A drawing of the parts of a system, with an arrow for each piece of data that moves between them. Learn it in [SEC-06 · Threat modeling a customer deployment](lessons/SEC-06/README.md).

**Data leakage.** A model getting information during training or testing that it will not have in real use. The test score then looks too good. Learn it in [AIM-01 · Machine learning and baselines](lessons/AIM-01/README.md). Also used in [SPC-02](lessons/SPC-02/README.md).

**Data minimization.** Giving each recipient only the fields its task needs, and nothing extra. Learn it in [SEC-01 · Data classification and trust boundaries](lessons/SEC-01/README.md).

**Data owner.** The person who decides who may see or copy a set of records, and under what limits. Learn it in [DSC-02 · Stakeholders and decision rights](lessons/DSC-02/README.md). Also used in [ENV-02](lessons/ENV-02/README.md).

**Data path.** One route that data takes from where it lives to a place, a program or a person. Learn it in [REG-05 · Residency and support access](lessons/REG-05/README.md).

**Data residency.** A rule about which country or region data may be stored and processed in. Learn it in [AIM-03 · Model choice and hosting](lessons/AIM-03/README.md). Also used in [REG-05](lessons/REG-05/README.md).

**Data warehouse.** A database that collects copies of records from other systems so that people can analyze them. It has nothing to do with a building full of parcels. Learn it in [DAT-08 · Warehouses, lineage and operational analytics](lessons/DAT-08/README.md).

**Database trigger.** A rule stored in the database that runs by itself whenever a row changes. Learn it in [DAT-09 · Live schema changes and cutover](lessons/DAT-09/README.md).

**Dated plan.** Work that is not finished yet, written with a named owner and a date. Learn it in [REG-03 · Security questionnaires and review meetings](lessons/REG-03/README.md).

**Daylight saving time.** The practice of moving clocks forward in spring and back in autumn. On those two days the local clock skips an hour or repeats one. Also used in [ENG-06](lessons/ENG-06/README.md).

**Dead-letter queue.** A separate place for messages that could not be processed, kept for a person to inspect. Learn it in [INT-04 · Webhooks and message queues](lessons/INT-04/README.md).

**Deadline.** A fixed moment by which a whole job must end, however many requests it contains. Learn it in [ENG-07 · Concurrency and bounded work](lessons/ENG-07/README.md). Also used in [INT-02](lessons/INT-02/README.md).

**Decision log.** A short written record of each permission: who gave it, for what, with which limits, and what is still open. Learn it in [DSC-02 · Stakeholders and decision rights](lessons/DSC-02/README.md).

**Decision right.** The authority to say yes or no to one particular action. Learn it in [DSC-02 · Stakeholders and decision rights](lessons/DSC-02/README.md). Also used in [DSC-05](lessons/DSC-05/README.md).

**Decoding.** The phase in which a model writes the answer one token at a time. Learn it in [SPC-01 · Inference performance and GPU sizing](lessons/SPC-01/README.md).

**Decompose.** To split one big question into smaller ones that you can each answer with a fact or a number. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md). Also used in [IVW-01](lessons/IVW-01/README.md).

**Default deny.** The rule that anything the matrix does not list is refused. Learn it in [SEC-03 · Authorization and tenant isolation](lessons/SEC-03/README.md).

**Delegate.** Someone an approver has named to decide in their place, usually for a set period and a set kind of question. Learn it in [DSC-02 · Stakeholders and decision rights](lessons/DSC-02/README.md).

**Delegation.** Asking another agent to do one piece of work while the first one still owes the answer. Learn it in [AGT-06 · Memory, delegation and handoffs](lessons/AGT-06/README.md).

**Deletion marker.** A stored row that says "this record was deleted at revision 2". Many tools call it a tombstone. Learn it in [DAT-07 · Pipelines, backfills and change capture](lessons/DAT-07/README.md). Also used in [RET-05](lessons/RET-05/README.md).

**Deletion register.** A list of approved deletions, kept outside the backups so that a restore cannot erase it. Learn it in [SEC-05 · Privacy review and auditability](lessons/SEC-05/README.md).

**Delivery attempt.** One try at sending a business event to another system. One event can take several attempts. Learn it in [CAP-01 · Support ticket integration](lessons/CAP-01/README.md).

**Delivery log.** A lasting list of attempts and what became of each. Learn it in [CAP-01 · Support ticket integration](lessons/CAP-01/README.md).

**Delivery pipeline.** A fixed sequence of automated steps that takes a change from source code to running software. Each step can stop the change. Learn it in [OPS-04 · Delivery pipelines and rollback](lessons/OPS-04/README.md). Also used in [EVA-07](lessons/EVA-07/README.md).

**Delta feed.** A list of only what changed since a saved point, delivered in rounds. It is one kind of change feed from DAT-07. Learn it in [INT-05 · Synchronization and reconciliation](lessons/INT-05/README.md).

**Denominator.** The bottom number of a fraction. Here it is the count of all the people you are judging. Learn it in [DSC-01 · Turn a vague request into a pilot](lessons/DSC-01/README.md). Also used in [FLD-02](lessons/FLD-02/README.md).

**Dependency.** Something you need from another person before a step can happen, with a date. Learn it in [DSC-05 · Scope, constraints and acceptance](lessons/DSC-05/README.md).

**Deploy.** To put a new version of a program into use. Also used in [DAT-09](lessons/DAT-09/README.md).

**Deployment model.** The answer to two questions about a piece of software: where does it run, and who looks after each part? Learn it in [ENV-01 · Choosing a deployment model](lessons/ENV-01/README.md).

**Diagnostic record.** A small record that helps an engineer find a fault, such as a service name and an error code. Learn it in [SEC-05 · Privacy review and auditability](lessons/SEC-05/README.md).

**Dictionary.** A Python value that stores named items. You look up an item by its name, called a key, as in `row["id"]`. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md). Also used in [ENG-03](lessons/ENG-03/README.md), [ENG-04](lessons/ENG-04/README.md).

**Diff.** A listing of the lines that differ between two versions. Learn it in [ENG-01 · Terminal, Git and reproducible setup](lessons/ENG-01/README.md). Also used in [ENG-08](lessons/ENG-08/README.md).

**Digest.** A short fingerprint computed from every byte of a file. Change one byte and the digest changes. Learn it in [OPS-02 · Containers and repeatable environments](lessons/OPS-02/README.md). Also used in [INT-06](lessons/INT-06/README.md), [SEC-07](lessons/SEC-07/README.md), [ENV-06](lessons/ENV-06/README.md), [REG-03](lessons/REG-03/README.md), [CAP-04](lessons/CAP-04/README.md).

**Direct evidence.** Something you did that is the same work the posting asks for. Learn it in [IVW-09 · Repositioning your background](lessons/IVW-09/README.md).

**Directory.** Another word for a folder. Learn it in [ENG-01 · Terminal, Git and reproducible setup](lessons/ENG-01/README.md).

**Discordant pair.** A case that one version got right and the other got wrong. Learn it in [EVA-06 · Sample size and uncertainty](lessons/EVA-06/README.md).

**Discovery.** Asking a connector what it offers before using it. Learn it in [AGT-05 · Model Context Protocol and connectors](lessons/AGT-05/README.md).

**Dispatcher.** The code that receives a tool call, checks it and chooses which function to run, if any. Learn it in [AGT-02 · Function calling and validation](lessons/AGT-02/README.md).

**Distributed trace.** The timed record of one request as it passes through several programs, tied together by one shared ID. Engineers usually say just "trace". Learn it in [OPS-05 · Logs, metrics and distributed traces](lessons/OPS-05/README.md).

**DNS.** The Domain Name System. It is the lookup service that turns a name such as `api.warehouse.example` into an IP address. Learn it in [SYS-03 · DNS, TCP, TLS and load balancing](lessons/SYS-03/README.md).

**Document.** One whole source, such as a policy, a manual or a web page, before anyone splits it. Learn it in [RET-01 · Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md).

**Document recall.** Of the pages that correct answers needed, the share that reached the model. Learn it in [EVA-03 · Retrieval and answer evaluation](lessons/EVA-03/README.md). Also used in [CAP-02](lessons/CAP-02/README.md).

**Double write.** Sending every change to both the old and the new index. Learn it in [RET-07 · Replacing an embedding model](lessons/RET-07/README.md).

**Drain time.** How long it takes until nothing is waiting, counted from now. Learn it in [SYS-06 · Backpressure and graceful degradation](lessons/SYS-06/README.md).

**Drift.** A difference between what the files describe and what really exists, usually because someone changed the environment by hand. Learn it in [OPS-03 · Cloud, private networks and infrastructure as code](lessons/OPS-03/README.md).

**Drill.** A practice run of a runbook when nothing is broken, done by someone other than its author. Learn it in [FLD-04 · Runbooks and technical handoff](lessons/FLD-04/README.md).

**Duplicate.** A second record for a request that already has one. Also used in [IVW-01](lessons/IVW-01/README.md).

**Durable.** Stored so that it survives a crash or a restart. A value held only in a program’s memory is not durable. Learn it in [SYS-02 · Service boundaries and storage choices](lessons/SYS-02/README.md). Also used in [AGT-03](lessons/AGT-03/README.md), [SPC-05](lessons/SPC-05/README.md), [IVW-04](lessons/IVW-04/README.md).


## E

**EBCDIC.** A family of encodings used on IBM mainframes. Its byte values differ from the ones most other computers use. Learn it in [INT-08 · Fixed-width, mainframe and EDI files](lessons/INT-08/README.md).

**Edge (graph).** One link in a graph. In this lesson every edge is an arrow from a job to a job that has to wait for it. Learn it in [ENG-04 · Graphs, intervals and state](lessons/ENG-04/README.md).

**Edge (location).** The place where data is made or used, away from the central servers, such as a shop, a ship or a pumping station. Learn it in [SPC-05 · Edge deployments and disconnected sites](lessons/SPC-05/README.md).

**EDI.** Electronic data interchange. Standard file formats that companies use to exchange orders, invoices and similar documents. Learn it in [INT-08 · Fixed-width, mainframe and EDI files](lessons/INT-08/README.md).

**Egress.** Data or connections going out from your system. Learn it in [AGT-08 · Sandboxing generated code](lessons/AGT-08/README.md).

**Elapsed time.** Minutes counted on the clock without stopping, through nights and weekends. Learn it in [FLD-05 · Product feedback and reusable patterns](lessons/FLD-05/README.md).

**Eligible case.** A request that the change could handle at all. Learn it in [DSC-04 · Value, feasibility and uncertainty](lessons/DSC-04/README.md).

**Embedding.** A list of numbers that a model uses to stand for a token or a longer piece of text. Learn it in [AIM-02 · Tokens, attention and generation](lessons/AIM-02/README.md). Also used in [RET-02](lessons/RET-02/README.md).

**Embedding model.** A model that turns a piece of text into a list of numbers, so that texts with similar meaning get similar numbers. Learn it in [RET-02 · Lexical and vector search](lessons/RET-02/README.md). Also used in [RET-07](lessons/RET-07/README.md).

**Emergency change.** A change that skips the normal queue to stop serious harm, with a named approver and a later review. Learn it in [REG-02 · Change windows, freezes and approvals](lessons/REG-02/README.md).

**Encoding.** The rule that says which byte stands for which character. Learn it in [INT-08 · Fixed-width, mainframe and EDI files](lessons/INT-08/README.md).

**Encryption at rest.** Scrambling stored data so that someone who copies the disk cannot read it without a key. Learn it in [REG-03 · Security questionnaires and review meetings](lessons/REG-03/README.md).

**Engineer-day.** One engineer working for one day. Teams use it to estimate and compare effort. Learn it in [FLD-05 · Product feedback and reusable patterns](lessons/FLD-05/README.md).

**Entry condition.** Something that must be true before a result counts as evidence at all. Learn it in [DSC-05 · Scope, constraints and acceptance](lessons/DSC-05/README.md).

**Environment variable.** A named setting, such as `REGION=north`, that a process receives when it starts. Learn it in [OPS-01 · Linux processes and runtime diagnosis](lessons/OPS-01/README.md). Also used in [ENV-03](lessons/ENV-03/README.md).

**Error budget.** The number of bad events you can have in the period and still meet the target. Learn it in [OPS-06 · Reliability targets and incident response](lessons/OPS-06/README.md).

**Escalate.** To ask a named person to take over or decide something, with a deadline. Learn it in [FLD-03 · Escalation and expectation management](lessons/FLD-03/README.md). Also used in [FLD-04](lessons/FLD-04/README.md).

**Escalation.** A request to a named person to take a specific action by a stated time, made when the current owner cannot fix or decide something alone. Learn it in [FLD-03 · Escalation and expectation management](lessons/FLD-03/README.md).

**ETag.** A label the server attaches to one exact version of a record it sends out. The client sends it back to show which version it read. Learn it in [APP-03 · Concurrent edits and optimistic UI](lessons/APP-03/README.md).

**Evaluation set.** A collection of cases, each with a label, that you use to score a system. Learn it in [EVA-02 · Representative evaluation sets](lessons/EVA-02/README.md). Also used in [REG-06](lessons/REG-06/README.md).

**Event loop.** The part of `asyncio` that runs one task until it pauses, then gives another ready task a turn. Learn it in [ENG-07 · Concurrency and bounded work](lessons/ENG-07/README.md).

**Evidence.** A dated record that lets someone else check that a control ran. Learn it in [REG-01 · From a requirement to a control and evidence](lessons/REG-01/README.md). Also used in [REG-03](lessons/REG-03/README.md).

**Evidence bank.** One private list of true things you have done, from which you choose for each posting. Learn it in [IVW-09 · Repositioning your background](lessons/IVW-09/README.md).

**Evidence check.** A test that the source text really supports the value the model returned. Learn it in [AIM-04 · Prompt design and structured responses](lessons/AIM-04/README.md). Also used in [AIM-05](lessons/AIM-05/README.md), [SPC-04](lessons/SPC-04/README.md).

**Exception.** A case that leaves the usual route, for example because a supervisor must approve it. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md).

**Exclusion.** Something the agreement says this work will not do or claim. Learn it in [DSC-05 · Scope, constraints and acceptance](lessons/DSC-05/README.md). Also used in [FLD-07](lessons/FLD-07/README.md).

**Exit code.** A small whole number that a process hands back when it stops. Zero means success. Any other number means failure. Learn it in [OPS-01 · Linux processes and runtime diagnosis](lessons/OPS-01/README.md). Also used in [EVA-07](lessons/EVA-07/README.md).

**Expand and contract.** Add the new structure beside the old one, move everybody over, then remove the old one. Learn it in [DAT-09 · Live schema changes and cutover](lessons/DAT-09/README.md).

**Experience gap.** A need in the posting for which you have nothing to describe. Learn it in [IVW-09 · Repositioning your background](lessons/IVW-09/README.md).

**Exposure.** The moment a customer actually receives a response from the new service. Learn it in [EVA-05 · Online experiments and drift](lessons/EVA-05/README.md).


## F

**Facilitator.** The person who runs the session. They read the task, stay quiet and step in only when the participant is completely stuck. Learn it in [FLD-01 · Prototypes and user testing](lessons/FLD-01/README.md).

**Fact table.** A table of events or measurements, such as one row for each dispatched shipment. Learn it in [DAT-08 · Warehouses, lineage and operational analytics](lessons/DAT-08/README.md).

**Failover.** Switching service from a writer that has stopped to one of its replicas, which becomes the new writer. Learn it in [SYS-05 · Replication, partitioning and availability](lessons/SYS-05/README.md). Also used in [IVW-04](lessons/IVW-04/README.md).

**Fair queuing.** A rule that gives each tenant with work waiting an equal turn, and gives unused turns to whoever is waiting. Learn it in [SYS-07 · Tenancy models and noisy neighbors](lessons/SYS-07/README.md).

**Fallback.** The earlier, working way of doing something that you return to when a change goes wrong. Learn it in [FLD-04 · Runbooks and technical handoff](lessons/FLD-04/README.md).

**False abort.** Stopping a release that was as good as the old version. Learn it in [OPS-09 · Canary releases and automated aborts](lessons/OPS-09/README.md).

**False alarm.** The system raised an alert and the reference label says there was no emergency. Learn it in [EVA-01 · Score a support routing pilot](lessons/EVA-01/README.md).

**False failure.** The grader rejected a run that met the rubric. Learn it in [EVA-04 · Agent traces and model graders](lessons/EVA-04/README.md).

**False pass.** The grader accepted a run that a careful reviewer rejected. Learn it in [EVA-04 · Agent traces and model graders](lessons/EVA-04/README.md).

**Fan-out.** What happens when a join makes one row appear several times because it matched several rows on the other side. Learn it in [DAT-02 · SQL joins, aggregation and nulls](lessons/DAT-02/README.md).

**Feasibility.** Whether a change can be made here, given the data, permissions, people and time it needs. Learn it in [DSC-04 · Value, feasibility and uncertainty](lessons/DSC-04/README.md).

**Feature.** One piece of information about an example that the model is allowed to use, such as a word in the message. Learn it in [AIM-01 · Machine learning and baselines](lessons/AIM-01/README.md).

**Feature flag.** A setting that code reads while it runs to choose between an old behavior and a new one. Changing it needs no new deployment. Learn it in [OPS-04 · Delivery pipelines and rollback](lessons/OPS-04/README.md). Also used in [FLD-04](lessons/FLD-04/README.md).

**Feature request.** What a customer asks the product to do, in their own words. It usually describes a solution, and the need behind it takes a question or two to find. Learn it in [FLD-05 · Product feedback and reusable patterns](lessons/FLD-05/README.md).

**Few-shot example.** A sample input with its correct output, placed in the prompt to show the model what you want. Learn it in [AIM-04 · Prompt design and structured responses](lessons/AIM-04/README.md). Also used in [SPC-02](lessons/SPC-02/README.md).

**Fine-tuning.** Training an existing model a little more on your own examples, so its behavior changes. Learn it in [SPC-02 · Model adaptation and fine-tuning](lessons/SPC-02/README.md).

**Fingerprint.** A short value computed from a certificate, used to check that two copies are the same. Learn it in [ENV-03 · Corporate proxies and private certificates](lessons/ENV-03/README.md).

**Fix forward.** To repair the new version in place because going back would cost too much. Learn it in [ENV-05 · Versions, upgrades and compatibility](lessons/ENV-05/README.md).

**Fixed cost.** The part of a bill that stays the same in a slow month and a busy one. Learn it in [OPS-10 · Cloud cost and unit economics](lessons/OPS-10/README.md).

**Fixed-width file.** A file in which every field always sits at the same position, with no commas between fields. Learn it in [INT-08 · Fixed-width, mainframe and EDI files](lessons/INT-08/README.md).

**Fixture.** A known input with an agreed result, kept for testing. It does not change from day to day. Learn it in [FLD-04 · Runbooks and technical handoff](lessons/FLD-04/README.md). Also used in [IVW-02](lessons/IVW-02/README.md).

**Focus.** The one control on a page that will receive the next keystroke. Pressing Tab moves it to the next control. Learn it in [APP-02 · Frontend state and accessible interaction](lessons/APP-02/README.md).

**Follow-the-sun support.** A support team spread over several time zones, so each office works in its own daytime. Learn it in [REG-05 · Residency and support access](lessons/REG-05/README.md).

**Foreign key.** A column, or group of columns, that must match the primary key of a row in another table. One row points at another this way. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md).

**Form validation.** Checking what a person typed against the rules before accepting it, and telling them how to fix what is wrong. Learn it in [APP-02 · Frontend state and accessible interaction](lessons/APP-02/README.md).

**Freeze.** A period when ordinary changes to the live system stop. Learn it in [REG-02 · Change windows, freezes and approvals](lessons/REG-02/README.md).

**Front end.** The part of an application that runs on the user’s device and that they see and operate. Learn it in [APP-02 · Frontend state and accessible interaction](lessons/APP-02/README.md).

**Frozen set.** Test cases that stay the same for every version, under a version name. Learn it in [EVA-02 · Representative evaluation sets](lessons/EVA-02/README.md). Also used in [EVA-07](lessons/EVA-07/README.md).

**Full export.** A list of every record in scope at one moment. Learn it in [INT-05 · Synchronization and reconciliation](lessons/INT-05/README.md).

**Fusion.** Merging several ordered lists into one. Learn it in [RET-03 · Hybrid search and reranking](lessons/RET-03/README.md).


## G

**Generation.** The step where a language model writes the reply from the question and the pages it was sent. Learn it in [AIM-02 · Tokens, attention and generation](lessons/AIM-02/README.md). Also used in [EVA-03](lessons/EVA-03/README.md).

**Go-live.** The moment a change starts to affect real customers or real work. Learn it in [DSC-05 · Scope, constraints and acceptance](lessons/DSC-05/README.md).

**Goodput.** Work finished in time to help someone. A busy server can have none. Learn it in [SYS-08 · Retry storms and overload recovery](lessons/SYS-08/README.md).

**GPU.** A processor that does very many small calculations at once and has its own fast memory. Learn it in [SPC-01 · Inference performance and GPU sizing](lessons/SPC-01/README.md).

**Graceful degradation.** Doing less in a planned order when overloaded, so that the most important work keeps running. Learn it in [SYS-06 · Backpressure and graceful degradation](lessons/SYS-06/README.md).

**Grader.** Whatever decides pass or fail for a run. It can be a rule in code, a model or a person. Learn it in [EVA-04 · Agent traces and model graders](lessons/EVA-04/README.md).

**Grain.** What exactly one row stands for, said in one sentence. Learn it in [DAT-08 · Warehouses, lineage and operational analytics](lessons/DAT-08/README.md). Also used in [RET-06](lessons/RET-06/README.md).

**Graph.** A picture of things and the links between them. The things are drawn as points, called nodes, and the links as lines. Learn it in [ENG-04 · Graphs, intervals and state](lessons/ENG-04/README.md).

**Grounded answer.** An answer you can trace to a source the reader is permitted to see. Learn it in [CAP-02 · Permission-aware knowledge assistant](lessons/CAP-02/README.md).


## H

**Half-open interval.** A stretch of time that includes its start and stops just before its end, so one booking can end at 09:04 and the next can begin at 09:04. Learn it in [ENG-04 · Graphs, intervals and state](lessons/ENG-04/README.md).

**Handler.** The function a service runs for one incoming request. It reads the request and decides the response. Learn it in [APP-01 · Backend service and persistence](lessons/APP-01/README.md).

**Handoff.** The moment when responsibility for an item moves from one person or system to another. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md). Also used in [AGT-06](lessons/AGT-06/README.md).

**Header.** A named line at the top of a request or response that describes the message, such as the format of the data it carries. Learn it in [INT-01 · HTTP, REST and API contracts](lessons/INT-01/README.md).

**Headroom.** The capacity left over after new work has been served. It is the only capacity that can shrink a queue. Learn it in [IVW-04 · System design at a whiteboard](lessons/IVW-04/README.md).

**Health check.** An automatic test of whether a service is running and replying. It does not test whether the replies are correct. Also used in [FLD-04](lessons/FLD-04/README.md).

**Heap.** A structure that always knows its smallest item, which makes it cheap to keep only the best few of many. Learn it in [ENG-03 · Collections, algorithms and complexity](lessons/ENG-03/README.md).

**Held-out set.** Labeled cases kept away from everyone who builds or tunes the system. AIM-01 calls it the test set. Learn it in [AIM-01 · Machine learning and baselines](lessons/AIM-01/README.md). Also used in [EVA-02](lessons/EVA-02/README.md), [EVA-06](lessons/EVA-06/README.md).

**High-risk.** The EU AI Act’s legal term for uses that carry extra duties. A house rule may use a similar word with another meaning. Learn it in [REG-06 · AI risk classification and model records](lessons/REG-06/README.md).

**Histogram.** A count of how many measurements fell into each range, such as "under 250 ms". Learn it in [OPS-05 · Logs, metrics and distributed traces](lessons/OPS-05/README.md).

**History.** The earlier turns of a conversation that your application sends along with the newest message. Learn it in [AIM-05 · Context management and fallback](lessons/AIM-05/README.md).

**Hit and miss.** A hit is a read that the cache answers from its copy. A miss is a read that finds no usable copy and has to go to the source. Learn it in [SYS-04 · Caching and consistency](lessons/SYS-04/README.md). Also used in [AIM-07](lessons/AIM-07/README.md).

**Holdout.** The group that keeps the existing service during the trial, so that you have something to compare with. Many teams call it the control group. Learn it in [FLD-02 · Pilot rollout and adoption](lessons/FLD-02/README.md). Also used in [EVA-05](lessons/EVA-05/README.md).

**Host.** The application a person uses, such as a chat assistant. It decides which connectors to use. Learn it in [AGT-05 · Model Context Protocol and connectors](lessons/AGT-05/README.md).

**Hosting.** Where a piece of software runs and who keeps it running. Learn it in [AIM-03 · Model choice and hosting](lessons/AIM-03/README.md).

**HTTP.** The set of rules that web browsers and most APIs use to exchange messages. One side asks and the other side answers. Learn it in [INT-01 · HTTP, REST and API contracts](lessons/INT-01/README.md).

**Hybrid search.** Running a word search and a vector search for the same question and combining the results. Learn it in [RET-03 · Hybrid search and reranking](lessons/RET-03/README.md). Also used in [IVW-05](lessons/IVW-05/README.md).

**Hypothesis.** A possible explanation that you have not checked yet. Learn it in [DSC-01 · Turn a vague request into a pilot](lessons/DSC-01/README.md). Also used in [DSC-03](lessons/DSC-03/README.md).


## I

**Idempotency.** The property that repeating an operation has the same intended effect as doing it once. Learn it in [INT-03 · Retry a support ticket import safely](lessons/INT-03/README.md).

**Idempotency key.** A stable reference sent with every attempt of one operation, so the receiver can tell that the attempts belong together. Learn it in [INT-03 · Retry a support ticket import safely](lessons/INT-03/README.md). Also used in [INT-07](lessons/INT-07/README.md), [AGT-03](lessons/AGT-03/README.md), [IVW-04](lessons/IVW-04/README.md), [IVW-06](lessons/IVW-06/README.md), [CAP-01](lessons/CAP-01/README.md).

**Idempotent.** Safe to repeat. Sending the same request twice leaves the same result as sending it once. Learn it in [INT-03 · Retry a support ticket import safely](lessons/INT-03/README.md). Also used in [SYS-02](lessons/SYS-02/README.md).

**Identifier.** A code that names one thing, such as a ticket number. It is a label, so `007` and `7` can name different things. Also used in [ENG-08](lessons/ENG-08/README.md).

**Identity provider.** The service that checks a person’s sign-in and tells other applications who that person is. A company usually runs one for all its staff. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md).

**Idle capacity.** The part of what you rent that is doing no work. Learn it in [OPS-10 · Cloud cost and unit economics](lessons/OPS-10/README.md).

**Image.** A sealed, read-only package that holds a program and every file it needs to run. Learn it in [OPS-02 · Containers and repeatable environments](lessons/OPS-02/README.md).

**Immutable.** Never changed after it is written. A correction arrives as a new record. Also used in [IVW-06](lessons/IVW-06/README.md).

**Impact claim.** A statement that your work caused a change, such as "my dashboard cut the delay in half". Learn it in [IVW-07 · Behavioral stories and project deep dive](lessons/IVW-07/README.md).

**Implied decimal.** A decimal point that the layout describes and the file leaves out. Learn it in [INT-08 · Fixed-width, mainframe and EDI files](lessons/INT-08/README.md).

**Incident.** An unplanned fault that stops or weakens something customers depend on, and that someone is working to fix. Learn it in [OPS-06 · Reliability targets and incident response](lessons/OPS-06/README.md). Also used in [FLD-03](lessons/FLD-03/README.md), [REG-04](lessons/REG-04/README.md).

**Incremental refresh.** Recalculating only the summaries that a change could have affected. A full refresh recalculates all of them. Learn it in [DAT-08 · Warehouses, lineage and operational analytics](lessons/DAT-08/README.md).

**Independent cases.** Cases where knowing the result of one tells you nothing extra about the next. Learn it in [EVA-06 · Sample size and uncertainty](lessons/EVA-06/README.md).

**Independent expected result.** An expected answer written down from the customer’s rule, without running the code under review. Learn it in [ENG-08 · Code review and coding assistants](lessons/ENG-08/README.md).

**Index.** A sorted copy of chosen columns that lets a database find rows quickly. Learn it in [DAT-05 · Indexes and query plans](lessons/DAT-05/README.md). Also used in [IVW-02](lessons/IVW-02/README.md).

**Indirect identifier.** A detail that does not name anyone but can point to one person when someone combines it with other facts. A pickup time and a bus stop are examples. Learn it in [SEC-01 · Data classification and trust boundaries](lessons/SEC-01/README.md). Also used in [SEC-05](lessons/SEC-05/README.md).

**Indirect prompt injection.** Prompt injection hidden in something the model reads for you, such as a web page, an email or a file. Learn it in [AGT-04 · Prompt injection defenses and tool limits](lessons/AGT-04/README.md).

**Inference.** Running a trained model on a new input to get an output. Learn it in [AIM-03 · Model choice and hosting](lessons/AIM-03/README.md).

**Infrastructure as code.** Keeping the description of your servers, networks and rules in text files under version control, and letting a tool make the real environment match. Learn it in [OPS-03 · Cloud, private networks and infrastructure as code](lessons/OPS-03/README.md).

**Input drift.** The mix of cases arriving now differs from the mix you measured before. Learn it in [EVA-05 · Online experiments and drift](lessons/EVA-05/README.md).

**Inspecting proxy.** A proxy that opens encrypted traffic, checks it and encrypts it again before passing it on. Learn it in [ENV-03 · Corporate proxies and private certificates](lessons/ENV-03/README.md).

**Instant.** One exact moment, the same everywhere on Earth. Clocks in different places show it with different readings. Learn it in [ENG-06 · Debugging an unfamiliar codebase](lessons/ENG-06/README.md).

**Intended use.** The job a model was tested and approved for. Learn it in [REG-06 · AI risk classification and model records](lessons/REG-06/README.md).

**Intent.** The name of a report your application knows how to produce, such as "open count". Learn it in [RET-06 · Natural language to SQL](lessons/RET-06/README.md).

**Interval.** A stretch of time with one clear start and one clear end. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md).

**Invalidation.** Removing a copy from the cache so that the next read fetches a fresh one. Learn it in [SYS-04 · Caching and consistency](lessons/SYS-04/README.md). Also used in [RET-05](lessons/RET-05/README.md).

**Invariant.** A rule that must be true after every accepted change, such as “the bay never holds more than 12 pallets”. Learn it in [APP-03 · Concurrent edits and optimistic UI](lessons/APP-03/README.md). Also used in [IVW-03](lessons/IVW-03/README.md).

**Inverted index.** A lookup table from each word to the passages that contain it, like the index at the back of a book. Learn it in [RET-02 · Lexical and vector search](lessons/RET-02/README.md).

**IP address.** The number that identifies one machine on a network, such as 203.0.113.10. Networks deliver data to numbers, never to names. Learn it in [SYS-03 · DNS, TCP, TLS and load balancing](lessons/SYS-03/README.md).

**Isolation.** The rules for what one connection can see of another connection’s unfinished work. Learn it in [DAT-03 · Transactions, constraints and isolation](lessons/DAT-03/README.md).

**Issue.** A problem that is happening now. Learn it in [FLD-08 · Status reports, risks and decisions](lessons/FLD-08/README.md).

**Issuer.** The service that created and signed a token. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md).

**Iterator.** An object that hands out items one at a time, in order, and cannot go back. Learn it in [IVW-03 · Learning and debugging live](lessons/IVW-03/README.md).


## J

**Join.** A step in a query that pairs rows from two tables when their key columns match. Learn it in [DAT-02 · SQL joins, aggregation and nulls](lessons/DAT-02/README.md).

**JSON.** A text format that writes data as named fields inside braces and lists inside square brackets. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md). Also used in [INT-01](lessons/INT-01/README.md), [AIM-04](lessons/AIM-04/README.md).


## K

**Kernel.** The core of the operating system. Every program depends on it to open files, use memory and reach the network. Learn it in [OPS-02 · Containers and repeatable environments](lessons/OPS-02/README.md). Also used in [AGT-08](lessons/AGT-08/README.md).

**Key and value cache.** The model’s working notes on the text it has read and written so far, kept separately for each request. Learn it in [SPC-01 · Inference performance and GPU sizing](lessons/SPC-01/README.md).

**Kubernetes.** A system that runs containers across a group of machines and keeps the number of copies you asked for. Learn it in [OPS-08 · Kubernetes rollout and scaling](lessons/OPS-08/README.md).


## L

**Label.** The correct answer for one example, checked by a person. Here it is urgent or routine. Learn it in [AIM-01 · Machine learning and baselines](lessons/AIM-01/README.md). Also used in [EVA-02](lessons/EVA-02/README.md).

**Labeling guide.** Written rules that tell every reviewer how to choose a label, including what to do when a case is unclear. Learn it in [EVA-02 · Representative evaluation sets](lessons/EVA-02/README.md).

**Large language model.** A model trained on a very large amount of text to predict what comes next. Chat assistants are built on one. Learn it in [AIM-02 · Tokens, attention and generation](lessons/AIM-02/README.md).

**Late reading.** A reading that the depot has taken and the center has not received yet. It will arrive. Learn it in [CAP-03 · Reliable remote-site telemetry](lessons/CAP-03/README.md).

**Latency.** The time between sending a request and receiving the reply. Also used in [AIM-03](lessons/AIM-03/README.md), [RET-03](lessons/RET-03/README.md).

**Latency budget.** A target for the total wait, divided among the steps that use it up. Learn it in [SPC-03 · Voice and real-time interaction](lessons/SPC-03/README.md).

**Layout.** The separate document that says where each field starts, how long it is and what it means. Learn it in [INT-08 · Fixed-width, mainframe and EDI files](lessons/INT-08/README.md).

**Lead time.** How long a request takes, from asking to having something you can use. Learn it in [ENV-02 · Access requests and the first week onsite](lessons/ENV-02/README.md).

**Least privilege.** Giving an identity only the permissions its job needs. Learn it in [SEC-04 · Service permissions and secret rotation](lessons/SEC-04/README.md). Also used in [ENV-02](lessons/ENV-02/README.md).

**Ledger.** A lasting list of effects that have been completed. Learn it in [AGT-03 · State, durable execution and approvals](lessons/AGT-03/README.md). Also used in [INT-06](lessons/INT-06/README.md), [EVA-04](lessons/EVA-04/README.md).

**Left join.** A join that keeps every row of the first table, even when nothing in the second table matches it. Learn it in [DAT-02 · SQL joins, aggregation and nulls](lessons/DAT-02/README.md). Also used in [DAT-04](lessons/DAT-04/README.md).

**Lexical search.** Search that ranks passages by the words they share with the query. Learn it in [RET-02 · Lexical and vector search](lessons/RET-02/README.md).

**Limitation.** A plain statement of what a protection does not cover, and what that means for the customer. Learn it in [REG-03 · Security questionnaires and review meetings](lessons/REG-03/README.md).

**Line item.** One row of an invoice: what was sold, how many, in which unit and at what price. Learn it in [SPC-04 · Multimodal document processing](lessons/SPC-04/README.md).

**Lineage.** The trail from a displayed number back to the records and calculations that produced it. Learn it in [DAT-08 · Warehouses, lineage and operational analytics](lessons/DAT-08/README.md).

**Link table.** A table in which each row joins one row of one table to one row of another. It is used when both sides can have many partners. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md).

**List.** An ordered collection that keeps every item you add, repeats included. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md). Also used in [ENG-03](lessons/ENG-03/README.md).

**Listener.** A process that has asked to receive the connections arriving on one address and port. Learn it in [OPS-01 · Linux processes and runtime diagnosis](lessons/OPS-01/README.md).

**Live region.** A part of a page whose changes a screen reader announces without the user having to move there. Learn it in [APP-02 · Frontend state and accessible interaction](lessons/APP-02/README.md).

**Load balancer.** A program that receives every incoming request for a service and passes each one to a machine that is able to handle it. Some teams call it a gateway. Learn it in [SYS-03 · DNS, TCP, TLS and load balancing](lessons/SYS-03/README.md).

**Load shedding.** Refusing or postponing some new work on purpose, so that the rest still finishes on time. Learn it in [SYS-06 · Backpressure and graceful degradation](lessons/SYS-06/README.md). Also used in [SYS-08](lessons/SYS-08/README.md).

**Load test.** A rehearsal that sends a service a realistic amount of traffic and records how fast it answers and how often it fails. Learn it in [SYS-01 · Requirements and capacity estimates](lessons/SYS-01/README.md).

**Local outbox.** A table on the device that holds each reading until the center confirms it has been stored. Learn it in [SPC-05 · Edge deployments and disconnected sites](lessons/SPC-05/README.md). Also used in [CAP-03](lessons/CAP-03/README.md).

**Lock.** A marker the database sets while one connection is writing, so that another cannot write at the same moment. Learn it in [DAT-03 · Transactions, constraints and isolation](lessons/DAT-03/README.md). Also used in [DAT-09](lessons/DAT-09/README.md).

**Log.** Lines of text that a program writes while it runs, saying what it did and what went wrong. Learn it in [OPS-01 · Linux processes and runtime diagnosis](lessons/OPS-01/README.md). Also used in [SEC-01](lessons/SEC-01/README.md), [OPS-05](lessons/OPS-05/README.md).

**Loopback address.** The address `127.0.0.1`, which always means “this same computer”. Other machines cannot reach a program that listens only there. Learn it in [OPS-01 · Linux processes and runtime diagnosis](lessons/OPS-01/README.md).

**Lost update.** A saved change that disappears because someone else then saved from an older copy. Learn it in [APP-03 · Concurrent edits and optimistic UI](lessons/APP-03/README.md).

**Luck score.** This lesson’s name for the chance that two equally good versions would split their failures this unevenly, or worse. Learn it in [OPS-09 · Canary releases and automated aborts](lessons/OPS-09/README.md).


## M

**Managed endpoint.** A model that a provider runs for you. You send it a request over the network and get a reply, and you never touch the machine. Learn it in [AIM-03 · Model choice and hosting](lessons/AIM-03/README.md). Also used in [REG-06](lessons/REG-06/README.md).

**Manifest.** A separate record of what a delivery should contain: its name, its digest and how many records it holds. Learn it in [INT-06 · Legacy connectors and offline transfer](lessons/INT-06/README.md). Also used in [OPS-07](lessons/OPS-07/README.md), [ENV-04](lessons/ENV-04/README.md), [ENV-06](lessons/ENV-06/README.md), [CAP-04](lessons/CAP-04/README.md).

**Margin.** What is left of the price after your company has paid its own costs. Learn it in [FLD-07 · Engagement economics and statements of work](lessons/FLD-07/README.md).

**Material.** Important enough that a reasonable investor would want to know. Learn it in [REG-04 · Incident notification clocks](lessons/REG-04/README.md).

**Message broker.** A separate service that holds messages from one program until another program collects them. Many teams call the waiting line inside it a queue. Learn it in [SYS-02 · Service boundaries and storage choices](lessons/SYS-02/README.md).

**Message queue.** A store that holds tasks in order until something is ready to process them. Learn it in [INT-04 · Webhooks and message queues](lessons/INT-04/README.md).

**Metadata.** Facts about a passage, such as its source, page, version and permitted readers. Learn it in [RET-01 · Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md).

**Metastable failure.** An outage that continues by itself after its cause has been repaired. Learn it in [SYS-08 · Retry storms and overload recovery](lessons/SYS-08/README.md).

**Method.** The first word of a request. It says what kind of action you want, such as GET to read or POST to hand over new data. Learn it in [INT-01 · HTTP, REST and API contracts](lessons/INT-01/README.md).

**Metric.** A number measured again and again and summarized over many requests, such as the count of slow tickets in ten minutes. Learn it in [OPS-05 · Logs, metrics and distributed traces](lessons/OPS-05/README.md). Also used in [OPS-06](lessons/OPS-06/README.md).

**Metric label.** A named value attached to a metric, such as `service=api`, so you can split the numbers by it. Learn it in [OPS-05 · Logs, metrics and distributed traces](lessons/OPS-05/README.md).

**MicroVM.** A very small virtual machine with its own kernel, made to start quickly. Learn it in [AGT-08 · Sandboxing generated code](lessons/AGT-08/README.md).

**Migration.** A script that changes the shape of stored data. Learn it in [CAP-04 · Customer-hosted release bundle](lessons/CAP-04/README.md).

**Minimal failing input.** The smallest input that still shows the bug. Learn it in [IVW-03 · Learning and debugging live](lessons/IVW-03/README.md).

**Minimum sample.** The number of requests each group must handle before a release may move forward. Learn it in [OPS-09 · Canary releases and automated aborts](lessons/OPS-09/README.md).

**Miss.** There was a real emergency and the system stayed quiet. Learn it in [EVA-01 · Score a support routing pilot](lessons/EVA-01/README.md).

**Mock.** A stand-in that also records how it was called, so a test can check the calls afterward. Learn it in [ENG-05 · Unit, integration and contract tests](lessons/ENG-05/README.md).

**Model.** A program whose behavior comes from numbers it worked out from examples. Nobody typed its rules by hand. Learn it in [AIM-01 · Machine learning and baselines](lessons/AIM-01/README.md).

**Model Context Protocol.** A published set of message rules that lets any assistant talk to any connector that follows them. Usually shortened to MCP. Learn it in [AGT-05 · Model Context Protocol and connectors](lessons/AGT-05/README.md).

**Model escalation.** Sending a difficult case to a more capable model after a cheaper one could not finish it. Learn it in [AIM-06 · AI serving costs and routing](lessons/AIM-06/README.md).

**Model grader.** A grader that asks a language model to judge a run against a rubric. Learn it in [EVA-04 · Agent traces and model graders](lessons/EVA-04/README.md).

**Model record.** One page on one use of a model: its purpose, tests, limits, owner and review rules. Learn it in [REG-06 · AI risk classification and model records](lessons/REG-06/README.md).

**Model routing.** Deciding which model, or which person, handles each case. Learn it in [AIM-06 · AI serving costs and routing](lessons/AIM-06/README.md).

**Monthly net value.** The value a change produces in a month minus what it costs to run in that month. Learn it in [FLD-06 · Executive readout and expansion](lessons/FLD-06/README.md).

**Multimodal.** Able to work with more than one kind of input, such as text and pictures together. Learn it in [SPC-04 · Multimodal document processing](lessons/SPC-04/README.md).

**Must-pass question.** A test question agreed in advance that the new version has to get right, whatever the average says. Learn it in [RET-07 · Replacing an embedding model](lessons/RET-07/README.md).

**Mutation test.** You break the code on purpose in a copy, to see whether your tests notice. Learn it in [IVW-06 · Take-home and live defense](lessons/IVW-06/README.md).


## N

**Named time zone.** A region’s full set of clock rules, such as `America/Los_Angeles`, including the dates when its clocks change. A fixed offset holds no dates. Learn it in [ENG-06 · Debugging an unfamiliar codebase](lessons/ENG-06/README.md).

**Neighbor recall.** The share of the truly closest passages that a fast search managed to return. Learn it in [RET-02 · Lexical and vector search](lessons/RET-02/README.md).

**Net change.** What is left when you subtract what leaves from what arrives over the same period. Learn it in [IVW-01 · Customer discovery and decomposition](lessons/IVW-01/README.md).

**Network chunk.** The bytes that happen to arrive together in one read. Its edges have nothing to do with where a message begins or ends. Learn it in [APP-04 · Streaming and cancellation](lessons/APP-04/README.md).

**Noisy neighbor.** A tenant whose load slows the other tenants down. Learn it in [SYS-07 · Tenancy models and noisy neighbors](lessons/SYS-07/README.md).

**Normalization.** Rewriting values that mean the same thing so that they look the same, such as putting every time on one clock. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md). Also used in [DAT-06](lessons/DAT-06/README.md).

**Notification clock.** A time limit for telling someone about an incident. Learn it in [REG-04 · Incident notification clocks](lessons/REG-04/README.md).

**NULL.** The marker a database shows where a value is missing. It is different from zero and from empty text. Learn it in [DAT-02 · SQL joins, aggregation and nulls](lessons/DAT-02/README.md). Also used in [DAT-04](lessons/DAT-04/README.md), [AIM-04](lessons/AIM-04/README.md).


## O

**OCR.** Short for optical character recognition. Software that looks at a picture of text and estimates which characters it shows. Learn it in [RET-01 · Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md). Also used in [SPC-04](lessons/SPC-04/README.md).

**Offboarding.** Taking away everything a person could still use when they leave. Learn it in [SEC-08 · User provisioning and offboarding](lessons/SEC-08/README.md).

**Offered group.** The people who are given the new feature. Some of them will not use it, and they still belong to this group. Learn it in [FLD-02 · Pilot rollout and adoption](lessons/FLD-02/README.md).

**Offline transfer.** Moving a file without a live connection between the two systems, for example on a drive. Learn it in [INT-06 · Legacy connectors and offline transfer](lessons/INT-06/README.md).

**On-call.** It is this person’s turn to respond to urgent problems, at any hour. Learn it in [OPS-06 · Reliability targets and incident response](lessons/OPS-06/README.md). Also used in [FLD-03](lessons/FLD-03/README.md), [IVW-09](lessons/IVW-09/README.md).

**On-premises.** Running on computers in the customer’s own building. People often shorten it to "on-prem". Learn it in [ENV-01 · Choosing a deployment model](lessons/ENV-01/README.md).

**Open-weight model.** A model whose weights the maker lets you download, under a license that says what you may do with them. Learn it in [AIM-03 · Model choice and hosting](lessons/AIM-03/README.md).

**Operator.** The person who does the daily work you are trying to improve. In this lesson, the operator reads each new ticket and chooses a team to handle it. Learn it in [DSC-01 · Turn a vague request into a pilot](lessons/DSC-01/README.md). Also used in [DSC-02](lessons/DSC-02/README.md).

**Optimistic interface.** A screen that shows your change at once, marked as unconfirmed, while the server decides. Learn it in [APP-03 · Concurrent edits and optimistic UI](lessons/APP-03/README.md).

**Overfitting.** Learning the practice examples so closely that new cases go worse. Learn it in [SPC-02 · Model adaptation and fine-tuning](lessons/SPC-02/README.md).

**Overlap window.** The planned period in which the old and the new credential both work. Learn it in [SEC-04 · Service permissions and secret rotation](lessons/SEC-04/README.md).

**Overload trigger.** The event that starts an overload, such as a short pause in a database. Learn it in [SYS-08 · Retry storms and overload recovery](lessons/SYS-08/README.md).

**Ownership.** Being able to explain what you decided, what others did and how you checked the result. Learn it in [IVW-07 · Behavioral stories and project deep dive](lessons/IVW-07/README.md). Also used in [IVW-09](lessons/IVW-09/README.md).


## P

**P-value.** The chance of a result at least this lopsided if the two versions were equally good. Learn it in [EVA-06 · Sample size and uncertainty](lessons/EVA-06/README.md). Also used in [EVA-07](lessons/EVA-07/README.md).

**Page (alert).** An urgent alert that calls an engineer, day or night. Learn it in [DSC-01 · Turn a vague request into a pilot](lessons/DSC-01/README.md). Also used in [DSC-02](lessons/DSC-02/README.md), [ENG-05](lessons/ENG-05/README.md), [OPS-06](lessons/OPS-06/README.md).

**Page (database).** A fixed-size block of a database file. The database reads and writes whole pages. Learn it in [DAT-05 · Indexes and query plans](lessons/DAT-05/README.md).

**Pagination.** Splitting a long list into smaller parts called pages, so that a client fetches it a piece at a time. Learn it in [INT-02 · Pagination, rate limits and retry budgets](lessons/INT-02/README.md).

**Paper prototype.** Screens drawn by hand on paper or cards. A person swaps the cards to play the part of the computer. Learn it in [FLD-01 · Prototypes and user testing](lessons/FLD-01/README.md).

**Parse.** To read text in a known format and turn it into values a program can work with. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md). Also used in [AIM-04](lessons/AIM-04/README.md).

**Partial index.** An index that keeps entries only for rows that match a condition. Learn it in [DAT-05 · Indexes and query plans](lessons/DAT-05/README.md).

**Participant.** The person who tries the prototype while you watch. Choose someone who does the real job, or could. Learn it in [FLD-01 · Prototypes and user testing](lessons/FLD-01/README.md).

**Partition (storage).** One of the groups that a large set of records is divided into. In this lesson there is one group per date. Learn it in [SYS-05 · Replication, partitioning and availability](lessons/SYS-05/README.md). Also used in [DAT-08](lessons/DAT-08/README.md).

**Partition (window function).** The rows a window function treats as belonging together, such as all the events of one ticket. Learn it in [DAT-04 · Windows, time series and cohorts](lessons/DAT-04/README.md).

**Partition key.** The value in each record that decides which partition it belongs to, such as the customer or the order number. Learn it in [SYS-05 · Replication, partitioning and availability](lessons/SYS-05/README.md).

**Passage.** A short part of a document that search can return on its own. Some teams call it a chunk. Learn it in [RET-01 · Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md). Also used in [RET-02](lessons/RET-02/README.md), [RET-04](lessons/RET-04/README.md).

**Patch.** A proposed change to code, described as lines to remove and lines to add. Learn it in [ENG-08 · Code review and coding assistants](lessons/ENG-08/README.md). Also used in [ENV-01](lessons/ENV-01/README.md).

**Payback period.** The number of months of net value needed to recover a one-time cost. Learn it in [FLD-06 · Executive readout and expansion](lessons/FLD-06/README.md).

**Payload.** The data that one message carries, measured in bytes. Learn it in [SYS-01 · Requirements and capacity estimates](lessons/SYS-01/README.md). Also used in [AGT-06](lessons/AGT-06/README.md).

**Peak factor.** How many times busier the busiest moment is than the average moment. A peak factor of 20 means the rush is twenty times the average. Learn it in [SYS-01 · Requirements and capacity estimates](lessons/SYS-01/README.md).

**Percentage point.** The plain distance between two percentages. From 10% to 15% is five percentage points. Learn it in [EVA-05 · Online experiments and drift](lessons/EVA-05/README.md).

**Permission matrix.** A table with roles down the side and actions across the top. Each cell says allow or deny. Learn it in [SEC-03 · Authorization and tenant isolation](lessons/SEC-03/README.md).

**Permit.** One of a fixed number of passes. A piece of work may start only while it holds one, and it returns the pass when it ends. Learn it in [ENG-07 · Concurrency and bounded work](lessons/ENG-07/README.md).

**Persistence.** Keeping data so that it is still there after the program that wrote it has stopped. Learn it in [APP-01 · Backend service and persistence](lessons/APP-01/README.md). Also used in [OPS-02](lessons/OPS-02/README.md).

**Personal data.** Any information about a person who can be identified, either directly or by combining it with other details. A name, an email address and a home address are all personal data. Learn it in [SEC-01 · Data classification and trust boundaries](lessons/SEC-01/README.md). Also used in [REG-05](lessons/REG-05/README.md).

**Pilot.** A small trial of a change, with a fixed end date, run so that someone can decide what to do next. Learn it in [DSC-01 · Turn a vague request into a pilot](lessons/DSC-01/README.md). Also used in [SEC-01](lessons/SEC-01/README.md), [IVW-01](lessons/IVW-01/README.md).

**Pinned fact.** A detail your program stores outside the history and puts into every request, so trimming cannot remove it. Learn it in [AIM-05 · Context management and fallback](lessons/AIM-05/README.md).

**Plan.** The tool’s preview of what it would create, change and delete. Nothing changes until someone applies it. Learn it in [OPS-03 · Cloud, private networks and infrastructure as code](lessons/OPS-03/README.md).

**Playback cursor.** A marker for how much of a reply has really been played. Learn it in [SPC-03 · Voice and real-time interaction](lessons/SPC-03/README.md).

**Pod.** The smallest thing Kubernetes runs. It holds one container, or a few that must live together. Learn it in [OPS-08 · Kubernetes rollout and scaling](lessons/OPS-08/README.md).

**Polling.** Asking another system on a schedule whether anything has changed. Learn it in [INT-04 · Webhooks and message queues](lessons/INT-04/README.md).

**Population.** The complete set of things a control should cover, such as every administrator account. Learn it in [REG-01 · From a requirement to a control and evidence](lessons/REG-01/README.md).

**Port.** A number from 0 to 65535 that says which program on a machine should receive the data. Secure web traffic normally uses port 443. Learn it in [SYS-03 · DNS, TCP, TLS and load balancing](lessons/SYS-03/README.md). Also used in [OPS-01](lessons/OPS-01/README.md).

**Power.** The chance that a planned test will detect an improvement of a stated size, if the improvement is real. Learn it in [EVA-06 · Sample size and uncertainty](lessons/EVA-06/README.md).

**Precision.** The share of alerts that were justified. Learn it in [EVA-01 · Score a support routing pilot](lessons/EVA-01/README.md).

**Prefill.** The phase in which a model reads the whole prompt, before it can answer. Learn it in [SPC-01 · Inference performance and GPU sizing](lessons/SPC-01/README.md).

**Prefix.** The run of tokens from the very start of a request up to a chosen point. Learn it in [AIM-07 · Prompt caching and batch work](lessons/AIM-07/README.md).

**Preflight check.** A test that runs before a change and stops it if something is missing. Learn it in [ENV-05 · Versions, upgrades and compatibility](lessons/ENV-05/README.md). Also used in [CAP-04](lessons/CAP-04/README.md).

**Price basis.** The unit that a quoted price covers, such as one bottle or one carton. Learn it in [SPC-04 · Multimodal document processing](lessons/SPC-04/README.md).

**Price ceiling.** The most a customer can be charged for the agreed work without signing again. This lesson shortens it to ceiling. Learn it in [FLD-07 · Engagement economics and statements of work](lessons/FLD-07/README.md).

**Primary key.** The column, or group of columns, whose value picks out exactly one row. No two rows may share it. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md). Also used in [DAT-02](lessons/DAT-02/README.md), [DAT-03](lessons/DAT-03/README.md).

**Private network.** A network whose addresses work only inside it. Machines on the public internet cannot connect to those addresses directly. Learn it in [OPS-03 · Cloud, private networks and infrastructure as code](lessons/OPS-03/README.md).

**Probability.** A number from 0 to 1 that says how likely one option is. The probabilities of all the options add up to 1. Also used in [AIM-02](lessons/AIM-02/README.md).

**Probe (access check).** A test read that asks a running service what a certain person would see right now. Learn it in [RET-05 · Index freshness and invalidation](lessons/RET-05/README.md).

**Probe (health check).** A question that Kubernetes puts to a container again and again. What happens after a failure depends on which kind of probe it is. Learn it in [OPS-08 · Kubernetes rollout and scaling](lessons/OPS-08/README.md).

**Process.** One running copy of a program. When it stops, everything it kept in memory is gone. Learn it in [OPS-01 · Linux processes and runtime diagnosis](lessons/OPS-01/README.md). Also used in [APP-01](lessons/APP-01/README.md), [OPS-02](lessons/OPS-02/README.md), [AGT-08](lessons/AGT-08/README.md).

**Processor.** An organization that handles personal data on a controller’s behalf. Learn it in [REG-04 · Incident notification clocks](lessons/REG-04/README.md).

**Profiling.** Looking at a whole batch for patterns, such as repeated IDs, before you change or load any of it. Learn it in [DAT-06 · Data quality and schema evolution](lessons/DAT-06/README.md).

**Profiling a person.** Evaluating someone automatically from their personal data. Learn it in [REG-06 · AI risk classification and model records](lessons/REG-06/README.md).

**Project deep dive.** A longer conversation about one piece of your work, in which the interviewer keeps asking how and why. Learn it in [IVW-07 · Behavioral stories and project deep dive](lessons/IVW-07/README.md).

**Project log.** A list of risks, issues, assumptions and decisions, each with an owner and a date. Learn it in [FLD-08 · Status reports, risks and decisions](lessons/FLD-08/README.md).

**Projected saving.** A saving calculated for places or months that nobody has measured yet. Learn it in [IVW-08 · Customer presentation and pushback](lessons/IVW-08/README.md).

**Projection.** A smaller record made by copying only chosen fields from a larger one. Learn it in [SEC-05 · Privacy review and auditability](lessons/SEC-05/README.md).

**Prompt.** The text you send to a model: the instructions, any examples and the input to work on. Learn it in [AIM-04 · Prompt design and structured responses](lessons/AIM-04/README.md). Also used in [RET-04](lessons/RET-04/README.md).

**Prompt caching.** Keeping the model’s work on a prefix so that a later request with the same prefix can reuse it. Learn it in [AIM-07 · Prompt caching and batch work](lessons/AIM-07/README.md).

**Prompt injection.** Text that makes a model follow instructions its operator never gave. Learn it in [AGT-04 · Prompt injection defenses and tool limits](lessons/AGT-04/README.md). Also used in [CAP-02](lessons/CAP-02/README.md), [CAP-05](lessons/CAP-05/README.md).

**Prototype.** A rough, cheap version of a product, made to answer one question before anyone builds the real thing. Learn it in [FLD-01 · Prototypes and user testing](lessons/FLD-01/README.md).

**Provenance.** A signed statement by the build system about which source and settings produced a file. Learn it in [SEC-07 · Software supply chain evidence](lessons/SEC-07/README.md).

**Provisioning.** Creating and updating accounts in an application from that list. Learn it in [SEC-08 · User provisioning and offboarding](lessons/SEC-08/README.md).

**Proxy.** A computer that makes outside connections on behalf of the machines inside a company. Learn it in [ENV-03 · Corporate proxies and private certificates](lessons/ENV-03/README.md).

**Purchase order.** The buyer’s own record of what it agreed to buy, written before the invoice arrives. Also used in [SPC-04](lessons/SPC-04/README.md).

**Pushback.** A listener’s challenge to your number, your decision or your timing. Learn it in [IVW-08 · Customer presentation and pushback](lessons/IVW-08/README.md).


## Q

**Quantization.** Storing a model’s numbers with fewer bits, so they take less memory and lose some precision. Learn it in [SPC-01 · Inference performance and GPU sizing](lessons/SPC-01/README.md).

**Quarantine.** A holding area for rows you cannot use yet, each with the reason. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md). Also used in [DAT-06](lessons/DAT-06/README.md), [ENV-06](lessons/ENV-06/README.md), [CAP-01](lessons/CAP-01/README.md).

**Query.** One question written in SQL. Its answer is a small table of result rows. Learn it in [DAT-02 · SQL joins, aggregation and nulls](lessons/DAT-02/README.md). Also used in [DAT-05](lessons/DAT-05/README.md).

**Query budget.** A limit on the time or work one query may use before the database stops it. Learn it in [RET-06 · Natural language to SQL](lessons/RET-06/README.md).

**Query plan.** The steps the database intends to take to answer one query. Learn it in [DAT-05 · Indexes and query plans](lessons/DAT-05/README.md).

**Queue.** The list of tickets that are waiting for someone to pick them up. Also used in [DSC-01](lessons/DSC-01/README.md).

**Quota.** A fixed amount that one tenant may use in a period, such as 100 requests a minute. Learn it in [SYS-07 · Tenancy models and noisy neighbors](lessons/SYS-07/README.md).


## R

**Race condition.** A fault that appears only when two pieces of work overlap in an unlucky order. Learn it in [AGT-04 · Prompt injection defenses and tool limits](lessons/AGT-04/README.md).

**Random draw.** Choosing people by chance, such as names from a hat, so that nobody’s judgment decides who gets the feature. Learn it in [FLD-02 · Pilot rollout and adoption](lessons/FLD-02/README.md).

**Randomized assignment.** Using chance to decide which customers get the new service, so that nobody’s judgment shapes the groups. Learn it in [EVA-05 · Online experiments and drift](lessons/EVA-05/README.md).

**Rate card.** A provider’s list of prices, usually with one price for input tokens and another for output tokens. Learn it in [AIM-06 · AI serving costs and routing](lessons/AIM-06/README.md). Also used in [AIM-07](lessons/AIM-07/README.md).

**Rate limit.** A cap on how many requests a client may send in a period of time. Learn it in [INT-02 · Pagination, rate limits and retry budgets](lessons/INT-02/README.md).

**Reach.** How many people one mistake affects. Learn it in [AGT-07 · Choosing a level of autonomy](lessons/AGT-07/README.md).

**Read check.** A comparison with the authoritative record, made at the moment someone reads a copy. Learn it in [RET-05 · Index freshness and invalidation](lessons/RET-05/README.md). Also used in [CAP-02](lessons/CAP-02/README.md).

**Readout.** A short report, spoken or written, that tells a decision-maker what was tried, what was measured and what you recommend. Learn it in [FLD-06 · Executive readout and expansion](lessons/FLD-06/README.md).

**Recall.** The share of real emergencies that got an alert. Learn it in [EVA-01 · Score a support routing pilot](lessons/EVA-01/README.md).

**Recall at k.** Of the pages an answer needs, the share that appears in the first k results. Learn it in [RET-03 · Hybrid search and reranking](lessons/RET-03/README.md).

**Receipt.** The receiver’s lasting record that links a key to the result it produced the first time. Learn it in [INT-03 · Retry a support ticket import safely](lessons/INT-03/README.md). Also used in [INT-06](lessons/INT-06/README.md).

**Reciprocal rank fusion.** A way to merge lists that gives each page points for its position in every list and adds them up. Learn it in [RET-03 · Hybrid search and reranking](lessons/RET-03/README.md).

**Reconciliation.** Comparing two stores that should agree, repairing what is safe to repair and reporting the rest. Learn it in [INT-05 · Synchronization and reconciliation](lessons/INT-05/README.md). Also used in [SEC-08](lessons/SEC-08/README.md), [AGT-03](lessons/AGT-03/README.md), [CAP-01](lessons/CAP-01/README.md).

**Recovery point objective (RPO).** The most recent work a customer accepts losing, written as a length of time. Learn it in [OPS-07 · Recovery, backups and continuity](lessons/OPS-07/README.md).

**Recovery time objective (RTO).** The longest time a customer accepts being without a usable service. Learn it in [OPS-07 · Recovery, backups and continuity](lessons/OPS-07/README.md).

**Redact.** To remove names and details that identify a customer before you share a document. Learn it in [ENV-04 · Diagnosing a system you cannot reach](lessons/ENV-04/README.md). Also used in [FLD-05](lessons/FLD-05/README.md).

**Redaction.** Removing sensitive values from a file before someone else sees it. Learn it in [ENV-04 · Diagnosing a system you cannot reach](lessons/ENV-04/README.md).

**Reference label.** The answer a person has checked for one case, such as `urgent` for one ticket. You compare every prediction with it. Learn it in [EVA-01 · Score a support routing pilot](lessons/EVA-01/README.md).

**Refresh token.** A credential that an app uses to fetch new access tokens without asking the person to sign in again. Learn it in [SEC-08 · User provisioning and offboarding](lessons/SEC-08/README.md).

**Registry.** A service that stores images so that other machines can download them. Learn it in [OPS-02 · Containers and repeatable environments](lessons/OPS-02/README.md).

**Regression.** A case that used to pass and now fails. Learn it in [EVA-07 · Release gates for AI changes](lessons/EVA-07/README.md). Also used in [SPC-02](lessons/SPC-02/README.md).

**Regression test.** A test you keep after fixing a bug, so the same bug cannot come back unnoticed. Learn it in [ENG-06 · Debugging an unfamiliar codebase](lessons/ENG-06/README.md). Also used in [IVW-03](lessons/IVW-03/README.md).

**Regulator.** A public body that sets or enforces rules for an industry and can act against an organization that breaks them. Learn it in [REG-01 · From a requirement to a control and evidence](lessons/REG-01/README.md).

**Rehearsal.** A practice run on safe data that changes nothing in the live system. Learn it in [DSC-05 · Scope, constraints and acceptance](lessons/DSC-05/README.md).

**Relationship.** A link between two tables. It says how many rows on one side can belong to one row on the other. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md).

**Relative gain.** The offered group’s improvement minus the holdout’s improvement over the same period. Learn it in [FLD-02 · Pilot rollout and adoption](lessons/FLD-02/README.md). Also used in [FLD-06](lessons/FLD-06/README.md), [IVW-08](lessons/IVW-08/README.md).

**Release bundle.** The full set of files a site needs to install one release, packed together. Learn it in [ENV-06 · Delivering to a disconnected network](lessons/ENV-06/README.md). Also used in [CAP-04](lessons/CAP-04/README.md).

**Release condition.** A result that must hold before anything goes live, whatever the other scores say. Learn it in [CAP-02 · Permission-aware knowledge assistant](lessons/CAP-02/README.md).

**Release exception.** A written decision to ship one version with one known failure for a limited time. Many teams call it a waiver. Learn it in [EVA-07 · Release gates for AI changes](lessons/EVA-07/README.md).

**Release gate.** An automatic check that a change must pass before it can ship. Learn it in [EVA-07 · Release gates for AI changes](lessons/EVA-07/README.md). Also used in [CAP-05](lessons/CAP-05/README.md).

**Released capacity.** Working time that a change gives back to a team. It is worth something only if the team can use it for other work. Learn it in [FLD-06 · Executive readout and expansion](lessons/FLD-06/README.md).

**Replay.** Sending stored past inputs through a new version in a place where it cannot affect anyone. Learn it in [OPS-09 · Canary releases and automated aborts](lessons/OPS-09/README.md). Also used in [IVW-02](lessons/IVW-02/README.md).

**Replica.** A second copy of the same records, kept on another server. Learn it in [SYS-05 · Replication, partitioning and availability](lessons/SYS-05/README.md). Also used in [OPS-07](lessons/OPS-07/README.md), [IVW-04](lessons/IVW-04/README.md).

**Replication lag.** How far a replica is behind its writer, counted in changes or in seconds. Learn it in [SYS-05 · Replication, partitioning and availability](lessons/SYS-05/README.md).

**Repositioning.** Describing true experience in terms of a new job’s needs. Learn it in [IVW-09 · Repositioning your background](lessons/IVW-09/README.md).

**Repository.** A project folder together with the full history of its saved versions. Learn it in [ENG-01 · Terminal, Git and reproducible setup](lessons/ENG-01/README.md).

**Reproducible.** Someone else can follow your instructions on their own machine and get the same result. Learn it in [IVW-06 · Take-home and live defense](lessons/IVW-06/README.md).

**Request.** The message a program sends to ask for something. The message that comes back is called the response. Learn it in [INT-01 · HTTP, REST and API contracts](lessons/INT-01/README.md). Also used in [SYS-01](lessons/SYS-01/README.md).

**Required stop.** A release on that path that nobody may skip. Learn it in [ENV-05 · Versions, upgrades and compatibility](lessons/ENV-05/README.md).

**Reranking.** Scoring the best few results a second time with a slower, more careful method, then reordering them. Learn it in [RET-03 · Hybrid search and reranking](lessons/RET-03/README.md). Also used in [IVW-05](lessons/IVW-05/README.md).

**Reservation.** Setting aside the most a call could use, before the call starts. Learn it in [AGT-04 · Prompt injection defenses and tool limits](lessons/AGT-04/README.md).

**Resource.** The one specific item a request is about, such as ticket 42 of one customer. Learn it in [SEC-03 · Authorization and tenant isolation](lessons/SEC-03/README.md).

**Response contract.** The agreed list of fields a tool may hand back, and what each value means. Learn it in [AGT-02 · Function calling and validation](lessons/AGT-02/README.md).

**Restore.** To build a working system again from a backup. Learn it in [OPS-07 · Recovery, backups and continuity](lessons/OPS-07/README.md). Also used in [ENV-05](lessons/ENV-05/README.md).

**Retention (data).** How long data is kept before it is deleted. Learn it in [SYS-01 · Requirements and capacity estimates](lessons/SYS-01/README.md). Also used in [SEC-01](lessons/SEC-01/README.md), [SEC-05](lessons/SEC-05/README.md), [AIM-03](lessons/AIM-03/README.md), [AGT-06](lessons/AGT-06/README.md), [REG-01](lessons/REG-01/README.md).

**Retention (users).** The fraction of one period’s users who used the feature again in a later period. Learn it in [FLD-02 · Pilot rollout and adoption](lessons/FLD-02/README.md).

**Retrieval.** The step that searches the index and picks the passages to show a person or hand to a model. Learn it in [RET-01 · Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md). Also used in [RET-04](lessons/RET-04/README.md), [EVA-03](lessons/EVA-03/README.md), [SPC-02](lessons/SPC-02/README.md).

**Retry budget.** A limit you set in advance on how much retrying a job may do, counted in seconds of waiting, number of calls or both. Learn it in [INT-02 · Pagination, rate limits and retry budgets](lessons/INT-02/README.md). Also used in [SYS-08](lessons/SYS-08/README.md), [AIM-06](lessons/AIM-06/README.md).

**Retry storm.** Extra traffic created by callers who repeat failed requests. Learn it in [SYS-08 · Retry storms and overload recovery](lessons/SYS-08/README.md).

**Reversibility.** Whether an action can be fully undone, and for how long. Learn it in [AGT-07 · Choosing a level of autonomy](lessons/AGT-07/README.md).

**Revert.** A new commit that applies the opposite of an earlier commit. The earlier commit stays in the history. Learn it in [ENG-01 · Terminal, Git and reproducible setup](lessons/ENG-01/README.md).

**Review time.** The minutes a person spends checking or correcting what a tool produced. Learn it in [DSC-04 · Value, feasibility and uncertainty](lessons/DSC-04/README.md).

**Review trigger.** An event that sends a record back for a fresh look, such as a new model version. Learn it in [REG-06 · AI risk classification and model records](lessons/REG-06/README.md).

**Revision.** A number the source raises by one or more each time it changes a record, so you can tell which version is newer. Learn it in [DAT-07 · Pipelines, backfills and change capture](lessons/DAT-07/README.md). Also used in [DAT-08](lessons/DAT-08/README.md).

**Revoke.** To cancel a credential so that it is refused from then on. Learn it in [SEC-04 · Service permissions and secret rotation](lessons/SEC-04/README.md).

**Risk.** Something that might happen and would cause harm if it did. Learn it in [FLD-08 · Status reports, risks and decisions](lessons/FLD-08/README.md).

**Risk class.** A label for how much harm a wrong output could do in one use. Learn it in [REG-06 · AI risk classification and model records](lessons/REG-06/README.md).

**Risk register.** The list of threats with a score, a response and an owner for each. Learn it in [SEC-06 · Threat modeling a customer deployment](lessons/SEC-06/README.md).

**Role.** A named set of duties, such as agent or supervisor. Everyone with the role may attempt the same kinds of action. Learn it in [SEC-03 · Authorization and tenant isolation](lessons/SEC-03/README.md). Also used in [RET-04](lessons/RET-04/README.md).

**Rollback (release).** Returning a service to a behavior that is known to work. It does not undo data already saved. Learn it in [OPS-04 · Delivery pipelines and rollback](lessons/OPS-04/README.md). Also used in [ENV-05](lessons/ENV-05/README.md), [RET-07](lessons/RET-07/README.md), [EVA-05](lessons/EVA-05/README.md), [REG-02](lessons/REG-02/README.md), [CAP-04](lessons/CAP-04/README.md).

**Rollback (transaction).** The step that throws away a transaction’s unfinished changes, as if they had never been made. Learn it in [DAT-03 · Transactions, constraints and isolation](lessons/DAT-03/README.md).

**Rolling update.** Replacing old copies of a program with new ones a few at a time, so that some copies are always serving. Learn it in [OPS-08 · Kubernetes rollout and scaling](lessons/OPS-08/README.md).

**Roster.** The list of people eligible for the trial, fixed before it starts. Learn it in [FLD-02 · Pilot rollout and adoption](lessons/FLD-02/README.md).

**Rotation.** Replacing a credential with a new one on purpose, while the program that uses it keeps working. Learn it in [SEC-04 · Service permissions and secret rotation](lessons/SEC-04/README.md).

**Round trip.** One question to the customer and the answer that comes back. Learn it in [ENV-04 · Diagnosing a system you cannot reach](lessons/ENV-04/README.md).

**Row.** One entry in a table. It stands for one thing, such as one ticket. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md).

**Rubric.** A written list of the things an observer must see in a run for it to pass. Learn it in [EVA-04 · Agent traces and model graders](lessons/EVA-04/README.md).

**Rule sentence.** One sentence that states a feature as a trigger, a condition and an action. Learn it in [FLD-05 · Product feedback and reusable patterns](lessons/FLD-05/README.md).

**Run.** An unbroken stretch of equal values in a sequence. In red, red, blue, red there are three runs. Learn it in [IVW-03 · Learning and debugging live](lessons/IVW-03/README.md).

**Runbook.** A written procedure for one task. Each step gives an action, the result to expect and what to do if the result is different. Learn it in [FLD-04 · Runbooks and technical handoff](lessons/FLD-04/README.md). Also used in [CAP-03](lessons/CAP-03/README.md).


## S

**Safe fallback.** The safe action a program takes when it cannot answer reliably, such as asking a question. Learn it in [AIM-05 · Context management and fallback](lessons/AIM-05/README.md).

**Saga.** A series of separate steps in which each step that can be undone has a matching compensation. Learn it in [INT-07 · Long-running jobs and compensation](lessons/INT-07/README.md).

**Sample rate.** How many times per second a sound is measured and stored as a number. Learn it in [SPC-03 · Voice and real-time interaction](lessons/SPC-03/README.md).

**Sampling.** Choosing the next token by a random draw in which likelier tokens come up more often. Learn it in [AIM-02 · Tokens, attention and generation](lessons/AIM-02/README.md).

**Sandbox.** A place to run a program where the damage stays small even if the program does the worst thing it can. Learn it in [AGT-08 · Sandboxing generated code](lessons/AGT-08/README.md).

**SBOM.** Short for software bill of materials. A list of the components inside one release, with their versions. Learn it in [SEC-07 · Software supply chain evidence](lessons/SEC-07/README.md). Also used in [REG-03](lessons/REG-03/README.md).

**Scan.** Reading every row of a table, or every entry of an index, from one end to the other. Learn it in [DAT-05 · Indexes and query plans](lessons/DAT-05/README.md).

**Schema (database).** The layout of a database: its tables, their columns and the type of each column. Learn it in [OPS-04 · Delivery pipelines and rollback](lessons/OPS-04/README.md). Also used in [DAT-09](lessons/DAT-09/README.md).

**Schema (reply).** A description of the fields a reply must have and the type of value each one holds. Learn it in [AIM-04 · Prompt design and structured responses](lessons/AIM-04/README.md).

**Schema evolution.** The way a schema changes over time while programs keep using it. Learn it in [DAT-06 · Data quality and schema evolution](lessons/DAT-06/README.md).

**SCIM.** A common standard for sending account changes from a directory to an application over the web. Learn it in [SEC-08 · User provisioning and offboarding](lessons/SEC-08/README.md).

**Scope.** A named permission carried inside a token, such as permission to read shipments. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md). Also used in [AGT-04](lessons/AGT-04/README.md), [AGT-05](lessons/AGT-05/README.md).

**Scope agreement.** A short written statement of what you will test, how you will judge it and who can authorize the next step. Learn it in [DSC-05 · Scope, constraints and acceptance](lessons/DSC-05/README.md).

**Screen reader.** Software that reads a page aloud, or sends it to a braille display, for someone who cannot see the screen. Learn it in [APP-02 · Frontend state and accessible interaction](lessons/APP-02/README.md).

**Search index.** A prepared copy of the passages, arranged so that a program can find the right ones quickly. Learn it in [RET-01 · Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md).

**Secret.** A credential that must stay private, such as a password or an API key. Anyone who reads it can act as its owner. Learn it in [SEC-04 · Service permissions and secret rotation](lessons/SEC-04/README.md).

**Secret store.** A service that keeps secrets, controls who may read each one and records every read. Learn it in [SEC-04 · Service permissions and secret rotation](lessons/SEC-04/README.md). Also used in [ENV-04](lessons/ENV-04/README.md).

**Security questionnaire.** A list of questions a customer asks before trusting a supplier with its data. Learn it in [REG-03 · Security questionnaires and review meetings](lessons/REG-03/README.md).

**Semaphore.** The object that hands out permits and makes latecomers wait until one is returned. Learn it in [ENG-07 · Concurrency and bounded work](lessons/ENG-07/README.md).

**Sensitivity check.** Changing one assumption at a time to see whether your recommendation changes. Learn it in [DSC-04 · Value, feasibility and uncertainty](lessons/DSC-04/README.md). Also used in [FLD-06](lessons/FLD-06/README.md).

**Separating test.** A test for which each of your explanations predicts a different result. Learn it in [ENV-04 · Diagnosing a system you cannot reach](lessons/ENV-04/README.md).

**Sequence number.** A number on each update that says where it belongs in the order. Learn it in [APP-04 · Streaming and cancellation](lessons/APP-04/README.md).

**Serious error.** A mistake the customer has named in advance as unacceptable. Learn it in [AGT-07 · Choosing a level of autonomy](lessons/AGT-07/README.md).

**Service identity.** An account that belongs to a program instead of a person, with its own permissions. Also called a workload identity. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md). Also used in [SEC-04](lessons/SEC-04/README.md), [SEC-06](lessons/SEC-06/README.md), [OPS-03](lessons/OPS-03/README.md).

**Service level indicator (SLI).** The measured share of events that went well, such as 57 fresh checks out of 60. Learn it in [OPS-06 · Reliability targets and incident response](lessons/OPS-06/README.md).

**Service level objective (SLO).** The target for that share over a named period, such as at least 99.9% in a month. Learn it in [OPS-06 · Reliability targets and incident response](lessons/OPS-06/README.md).

**Session.** The service’s record that a person has signed in. It ends when they sign out or after a set time. Learn it in [APP-02 · Frontend state and accessible interaction](lessons/APP-02/README.md). Also used in [SEC-02](lessons/SEC-02/README.md), [SEC-03](lessons/SEC-03/README.md), [SEC-08](lessons/SEC-08/README.md), [AGT-02](lessons/AGT-02/README.md).

**Set.** A collection that holds each value once and keeps no order. It answers “is this value in here?” quickly. Learn it in [ENG-04 · Graphs, intervals and state](lessons/ENG-04/README.md).

**Setting.** A value that one customer can change without changing what the feature does, such as a number of minutes. Engineers also call it configuration. Learn it in [FLD-05 · Product feedback and reusable patterns](lessons/FLD-05/README.md).

**Shadow mode.** Running a new feed or program beside the old one and comparing results, while only the old one has any effect. Learn it in [DAT-06 · Data quality and schema evolution](lessons/DAT-06/README.md).

**Shadow testing.** Running a new system beside the old one. The new system’s answers are saved and compared, and they change nothing for customers. Learn it in [EVA-01 · Score a support routing pilot](lessons/EVA-01/README.md). Also used in [EVA-05](lessons/EVA-05/README.md).

**Shard.** A partition that lives on its own database server. Learn it in [SYS-05 · Replication, partitioning and availability](lessons/SYS-05/README.md). Also used in [SYS-07](lessons/SYS-07/README.md).

**Shared work.** Work that goes into the product, where later customers will use it too. Learn it in [FLD-07 · Engagement economics and statements of work](lessons/FLD-07/README.md).

**Shortlist.** The small set of results passed to the reranking step. Some teams call it the candidate pool. Learn it in [RET-03 · Hybrid search and reranking](lessons/RET-03/README.md).

**Sign-off.** A named person’s recorded statement that they checked something and accept it. Learn it in [REG-01 · From a requirement to a control and evidence](lessons/REG-01/README.md).

**Signature.** Proof that the holder of a certain key, or a certain signed-in identity, signed one exact digest. It says nothing about whether they reviewed the file. Learn it in [SEC-07 · Software supply chain evidence](lessons/SEC-07/README.md).

**Slack.** The working days left until a date minus the working days of work still to do. Learn it in [FLD-08 · Status reports, risks and decisions](lessons/FLD-08/README.md).

**Smoke check.** A short test of one important user action, run right after a deployment. Learn it in [OPS-04 · Delivery pipelines and rollback](lessons/OPS-04/README.md).

**Snapshot.** A message that carries the whole state of a record at one revision. Learn it in [INT-04 · Webhooks and message queues](lessons/INT-04/README.md). Also used in [APP-04](lessons/APP-04/README.md).

**SOC 2 report.** An independent accountant’s report on the controls a service company uses to protect its customers' systems and data. Learn it in [REG-03 · Security questionnaires and review meetings](lessons/REG-03/README.md).

**Software dependency.** Something a program needs before it can install or run, such as a library. Learn it in [ENV-06 · Delivering to a disconnected network](lessons/ENV-06/README.md).

**Sort key.** The value a sort compares in place of the item itself. You choose it to say what “first” means. Learn it in [ENG-03 · Collections, algorithms and complexity](lessons/ENG-03/README.md).

**Source of truth.** The one store whose value counts as correct when copies disagree. This guide also calls it the authoritative store. Learn it in [SYS-02 · Service boundaries and storage choices](lessons/SYS-02/README.md). Also used in [SYS-04](lessons/SYS-04/README.md).

**Span.** One timed operation inside a distributed trace, with a start and an end. Learn it in [OPS-05 · Logs, metrics and distributed traces](lessons/OPS-05/README.md).

**Specialist.** An agent set up for one narrow job, with its own instructions and tools. Learn it in [AGT-06 · Memory, delegation and handoffs](lessons/AGT-06/README.md).

**Speech recognition.** Software that turns recorded speech into text. Learn it in [SPC-03 · Voice and real-time interaction](lessons/SPC-03/README.md).

**Speech synthesis.** Software that turns text into a spoken voice. Learn it in [SPC-03 · Voice and real-time interaction](lessons/SPC-03/README.md).

**Sponsor.** The person who asked for the work and pays for it. Learn it in [DSC-02 · Stakeholders and decision rights](lessons/DSC-02/README.md). Also used in [DSC-01](lessons/DSC-01/README.md), [FLD-08](lessons/FLD-08/README.md), [IVW-08](lessons/IVW-08/README.md).

**SQL.** The language you use to ask a database questions and to change its rows. Learn it in [DAT-02 · SQL joins, aggregation and nulls](lessons/DAT-02/README.md).

**Staffed time.** Minutes counted only while a site is open and people are working. Many products call it business hours. Learn it in [FLD-05 · Product feedback and reusable patterns](lessons/FLD-05/README.md).

**Staging area.** A private place where a file waits while it is checked, before anyone can use its contents. Learn it in [INT-06 · Legacy connectors and offline transfer](lessons/INT-06/README.md).

**Stakeholder.** Anyone who does the work, depends on it, pays for it or controls a risk it creates. Learn it in [DSC-02 · Stakeholders and decision rights](lessons/DSC-02/README.md).

**Stale.** Describes data that was correct when it was fetched and may have changed since. Learn it in [SYS-04 · Caching and consistency](lessons/SYS-04/README.md). Also used in [APP-02](lessons/APP-02/README.md), [APP-03](lessons/APP-03/README.md), [AIM-05](lessons/AIM-05/README.md), [RET-05](lessons/RET-05/README.md).

**Stale data.** Information older than it should be. Here, a store’s stock count more than five minutes old. Also used in [FLD-03](lessons/FLD-03/README.md).

**Standing access.** Permission to get in that stays switched on between jobs. Learn it in [ENV-01 · Choosing a deployment model](lessons/ENV-01/README.md). Also used in [REG-05](lessons/REG-05/README.md).

**Starvation.** Low-priority work that waits without limit because more important work always goes first. Learn it in [SYS-06 · Backpressure and graceful degradation](lessons/SYS-06/README.md).

**State (job).** What is true about a job right now, such as waiting, running or finished. Learn it in [ENG-04 · Graphs, intervals and state](lessons/ENG-04/README.md). Also used in [AGT-03](lessons/AGT-03/README.md).

**State (screen).** One of the distinct situations a screen can be in, such as loading or showing an error. The state decides what the user sees and what they can do next. Learn it in [APP-02 · Frontend state and accessible interaction](lessons/APP-02/README.md). Also used in [APP-04](lessons/APP-04/README.md).

**State machine.** A list of the states a job can be in, together with the moves allowed between them. Learn it in [AGT-03 · State, durable execution and approvals](lessons/AGT-03/README.md).

**Statement of work.** The document that says what you will deliver, what it assumes, what it costs and how it can be changed. Often shortened to SOW. Learn it in [FLD-07 · Engagement economics and statements of work](lessons/FLD-07/README.md).

**Status code.** A three-digit number at the top of a response that says how the request went. Learn it in [INT-01 · HTTP, REST and API contracts](lessons/INT-01/README.md). Also used in [INT-02](lessons/INT-02/README.md), [SYS-03](lessons/SYS-03/README.md).

**Status report.** A regular one-page message that says whether a finish date still holds and what decision is needed to keep it. Learn it in [FLD-08 · Status reports, risks and decisions](lessons/FLD-08/README.md).

**Status update.** A short message that tells affected people what is known, what to do in the meantime and when they will hear from you next. Learn it in [FLD-03 · Escalation and expectation management](lessons/FLD-03/README.md).

**Step.** One round of the loop: one model reply, plus whatever the program does because of it. Learn it in [AGT-01 · Workflows and model decisions](lessons/AGT-01/README.md).

**Stock.** A count of something at one moment, such as 200 open repairs at closing time. Learn it in [IVW-01 · Customer discovery and decomposition](lessons/IVW-01/README.md).

**Stop condition.** A rule that ends the loop. Learn it in [AGT-01 · Workflows and model decisions](lessons/AGT-01/README.md).

**Stop rule.** A condition, agreed before the trial starts, that ends the trial early and puts things back the way they were. Learn it in [DSC-01 · Turn a vague request into a pilot](lessons/DSC-01/README.md). Also used in [OPS-09](lessons/OPS-09/README.md), [EVA-05](lessons/EVA-05/README.md), [IVW-01](lessons/IVW-01/README.md), [IVW-08](lessons/IVW-08/README.md).

**Story card.** A private note with the few facts you need to tell one true story. Learn it in [IVW-07 · Behavioral stories and project deep dive](lessons/IVW-07/README.md).

**Streaming.** Sending a response in pieces while the rest is still being produced, so the reader can start early. Learn it in [APP-04 · Streaming and cancellation](lessons/APP-04/README.md). Also used in [IVW-05](lessons/IVW-05/README.md).

**STRIDE.** Six prompts for finding threats, named after their first letters. Learn it in [SEC-06 · Threat modeling a customer deployment](lessons/SEC-06/README.md).

**String.** A piece of text held by a program, written between quotation marks. `"007"` is a string and `7` is a number. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md).

**Structured response.** A reply in a fixed format that a program can read, such as JSON with agreed field names. Learn it in [AIM-04 · Prompt design and structured responses](lessons/AIM-04/README.md). Also used in [RET-06](lessons/RET-06/README.md).

**Stub.** A stand-in for a service you cannot call. It returns answers you prepared in advance. Learn it in [ENG-05 · Unit, integration and contract tests](lessons/ENG-05/README.md). Also used in [INT-02](lessons/INT-02/README.md).

**Subnet.** A named slice of a private network’s addresses, used to group machines that should follow the same rules. Learn it in [OPS-03 · Cloud, private networks and infrastructure as code](lessons/OPS-03/README.md).

**Superseded.** Replaced by a later decision, and kept on record. Learn it in [FLD-08 · Status reports, risks and decisions](lessons/FLD-08/README.md).

**Supervised retest.** A repeat of the failed case, with someone watching, while the old way keeps running. Learn it in [IVW-08 · Customer presentation and pushback](lessons/IVW-08/README.md).

**Support.** A claim is supported when the source it cites really says it. Learn it in [RET-04 · Citations, abstention and permissions](lessons/RET-04/README.md). Also used in [EVA-03](lessons/EVA-03/README.md).

**Support bundle.** A package of logs, versions and status checks that a customer collects with a script and reads before sending. Learn it in [ENV-04 · Diagnosing a system you cannot reach](lessons/ENV-04/README.md).

**Sustaining effect.** A loop that keeps an overload going after its trigger has gone. Learn it in [SYS-08 · Retry storms and overload recovery](lessons/SYS-08/README.md).

**Sync baseline.** The last version of a record that both systems accepted. Learn it in [INT-05 · Synchronization and reconciliation](lessons/INT-05/README.md).

**Synchronous.** The caller waits while the work is done and gets the result in the same reply. Learn it in [SYS-02 · Service boundaries and storage choices](lessons/SYS-02/README.md).

**System call.** One request from a program to the kernel, such as "open this file". Learn it in [AGT-08 · Sandboxing generated code](lessons/AGT-08/README.md).


## T

**Table.** A list in a database where every entry has the same headings, like one tab of a spreadsheet. Learn it in [DAT-01 · Relational models and business objects](lessons/DAT-01/README.md).

**Tag.** A readable label for an image, such as `3.12`. The publisher can move a tag to newer contents at any time. Learn it in [OPS-02 · Containers and repeatable environments](lessons/OPS-02/README.md).

**Tail latency.** The time taken by the slowest few requests. Latency is the time one request takes from start to finish. Learn it in [SYS-01 · Requirements and capacity estimates](lessons/SYS-01/README.md).

**Take-home.** A small task you complete alone before an interview and hand in, usually followed by a conversation about it. Learn it in [IVW-06 · Take-home and live defense](lessons/IVW-06/README.md).

**Target.** The result you and the customer agree to aim for, written as a number with a rule for counting it. Learn it in [DSC-01 · Turn a vague request into a pilot](lessons/DSC-01/README.md).

**Task.** One piece of work the event loop runs, such as one poll of a depot. Also used in [ENG-07](lessons/ENG-07/README.md).

**Task prompt.** The goal you read to the participant. It uses their words and names no button. Learn it in [FLD-01 · Prototypes and user testing](lessons/FLD-01/README.md).

**TCP.** The Transmission Control Protocol. It opens a connection between two programs and delivers their data complete and in order. Learn it in [SYS-03 · DNS, TCP, TLS and load balancing](lessons/SYS-03/README.md). Also used in [OPS-01](lessons/OPS-01/README.md).

**Temperature.** A setting that makes sampling stick closer to the likeliest token or spread out over more of them. Learn it in [AIM-02 · Tokens, attention and generation](lessons/AIM-02/README.md).

**Tenancy model.** The decision about which parts of a system tenants share and which parts each tenant has to itself. Learn it in [SYS-07 · Tenancy models and noisy neighbors](lessons/SYS-07/README.md).

**Tenant.** One customer, site or team whose data must stay separate from every other one’s inside a shared system. Learn it in [SEC-03 · Authorization and tenant isolation](lessons/SEC-03/README.md). Also used in [APP-01](lessons/APP-01/README.md), [SYS-07](lessons/SYS-07/README.md), [RET-06](lessons/RET-06/README.md), [AGT-02](lessons/AGT-02/README.md), [IVW-04](lessons/IVW-04/README.md).

**Terminal.** A window where you type instructions as text and the computer prints its answers as text. Learn it in [ENG-01 · Terminal, Git and reproducible setup](lessons/ENG-01/README.md).

**Test.** A small program that runs your code with an input you chose and compares the result with the answer you wrote down first. Learn it in [ENG-05 · Unit, integration and contract tests](lessons/ENG-05/README.md).

**Test set.** Labeled examples that you keep away from training and use once, at the end, to check the model on material it has never seen. Learn it in [AIM-01 · Machine learning and baselines](lessons/AIM-01/README.md).

**Threat.** Something harmful that could happen to a system, written as an event. Learn it in [SEC-06 · Threat modeling a customer deployment](lessons/SEC-06/README.md).

**Threat modeling.** Working out what could go wrong with a system, and what to do about it, before it does. Learn it in [SEC-06 · Threat modeling a customer deployment](lessons/SEC-06/README.md).

**Three-way comparison.** Comparing two current copies with the version they both started from. Learn it in [INT-05 · Synchronization and reconciliation](lessons/INT-05/README.md).

**Threshold.** The cutoff that turns a model’s score into a decision, such as “flag everything at or above 0.5”. Learn it in [AIM-01 · Machine learning and baselines](lessons/AIM-01/README.md). Also used in [AGT-01](lessons/AGT-01/README.md).

**Throttle.** To refuse or delay requests from a client that is sending too many. Learn it in [INT-02 · Pagination, rate limits and retry budgets](lessons/INT-02/README.md).

**Throughput.** The amount of work a service finishes in a period of time, such as 20 requests per second. Learn it in [SYS-01 · Requirements and capacity estimates](lessons/SYS-01/README.md). Also used in [SPC-01](lessons/SPC-01/README.md).

**Ticket.** A written record of one request for help. A support team works through tickets one at a time. Also used in [DSC-01](lessons/DSC-01/README.md).

**Tie.** Two rows with the same value in the column you sort by. Also used in [DAT-04](lessons/DAT-04/README.md).

**Tie rule.** The agreed way to order two items that have the same count, such as alphabetically by name. Learn it in [ENG-03 · Collections, algorithms and complexity](lessons/ENG-03/README.md). Also used in [IVW-02](lessons/IVW-02/README.md).

**Time series.** One measurement for each period, listed in time order. Learn it in [DAT-04 · Windows, time series and cohorts](lessons/DAT-04/README.md).

**Time to first token.** The wait from sending a request to receiving the first piece of the answer. Learn it in [SPC-01 · Inference performance and GPU sizing](lessons/SPC-01/README.md).

**Time to live.** How long a copy may be used before it must be fetched again. It is usually written TTL. Learn it in [SYS-04 · Caching and consistency](lessons/SYS-04/README.md). Also used in [AIM-07](lessons/AIM-07/README.md).

**Timeout.** The longest you agree to wait for one answer. When it passes, you stop waiting and record that the answer is missing. Learn it in [ENG-07 · Concurrency and bounded work](lessons/ENG-07/README.md). Also used in [INT-03](lessons/INT-03/README.md), [SYS-08](lessons/SYS-08/README.md).

**TLS.** Transport Layer Security. It proves which server you reached and keeps the conversation private. Learn it in [SYS-03 · DNS, TCP, TLS and load balancing](lessons/SYS-03/README.md).

**Token (sign-in).** A short piece of data that a sign-in service issues, so that nobody has to pass a password around. It works for a limited time and a limited purpose. Learn it in [SEC-02 · Authentication, SSO and delegation](lessons/SEC-02/README.md).

**Token (text).** A piece of text that a model handles as one unit. It can be a word, part of a word or a punctuation mark. Learn it in [AIM-02 · Tokens, attention and generation](lessons/AIM-02/README.md). Also used in [AIM-05](lessons/AIM-05/README.md), [AIM-06](lessons/AIM-06/README.md), [IVW-05](lessons/IVW-05/README.md).

**Tool.** A function that the application can run when a model asks for it, such as looking up an order. Learn it in [AGT-01 · Workflows and model decisions](lessons/AGT-01/README.md). Also used in [AGT-02](lessons/AGT-02/README.md).

**Tool call.** One request from a model to run a named tool with given values. Many people say function call for the same thing. Learn it in [AGT-02 · Function calling and validation](lessons/AGT-02/README.md).

**Tool schema.** The description of a tool that you send to the model: its name, what it does and which arguments it takes. Learn it in [AGT-02 · Function calling and validation](lessons/AGT-02/README.md). Also used in [AGT-05](lessons/AGT-05/README.md).

**Top k.** The k best matches, where k is a number you choose. Top 3 means the three best. Learn it in [RET-01 · Ingestion, OCR and chunk boundaries](lessons/RET-01/README.md).

**Topological order.** A way of listing the jobs so that every job comes after everything it waits for. Learn it in [ENG-04 · Graphs, intervals and state](lessons/ENG-04/README.md).

**Trace (by hand).** To follow one record through a program and write down its value after every step. Learn it in [ENG-06 · Debugging an unfamiliar codebase](lessons/ENG-06/README.md).

**Trace (one case).** The record of one case, with the time of each step. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md).

**Trace (one run).** The recorded events of one run, in order: decisions, tool calls and results. Learn it in [OPS-05 · Logs, metrics and distributed traces](lessons/OPS-05/README.md). Also used in [EVA-04](lessons/EVA-04/README.md).

**Trailer.** The last record of a file. It says how many records should come before it and what they add up to. Learn it in [INT-08 · Fixed-width, mainframe and EDI files](lessons/INT-08/README.md).

**Training.** The step in which a program studies labeled examples and sets the model’s numbers. Learn it in [AIM-01 · Machine learning and baselines](lessons/AIM-01/README.md).

**Transaction.** A group of changes that the database treats as one. Either all of them are kept or none are. Learn it in [DAT-03 · Transactions, constraints and isolation](lessons/DAT-03/README.md). Also used in [DAT-07](lessons/DAT-07/README.md), [INT-03](lessons/INT-03/README.md), [INT-05](lessons/INT-05/README.md), [APP-03](lessons/APP-03/README.md), [SYS-02](lessons/SYS-02/README.md).

**Transactional outbox.** A database table of messages that the application still owes to another system, written in the same transaction as the business change. Learn it in [SYS-02 · Service boundaries and storage choices](lessons/SYS-02/README.md). Also used in [IVW-04](lessons/IVW-04/README.md).

**Transfer.** Data that leaves the provider’s network, often charged by the gigabyte. Learn it in [OPS-10 · Cloud cost and unit economics](lessons/OPS-10/README.md).

**Triage.** Deciding quickly which reports matter here, and in what order. Learn it in [SEC-07 · Software supply chain evidence](lessons/SEC-07/README.md).

**Trust boundary.** A point where control over information changes hands, or where a new group of people can see it. Learn it in [SEC-01 · Data classification and trust boundaries](lessons/SEC-01/README.md). Also used in [SEC-06](lessons/SEC-06/README.md), [ENV-01](lessons/ENV-01/README.md), [AGT-04](lessons/AGT-04/README.md).

**Trust store.** The list of certificate authorities that a program accepts. Learn it in [ENV-03 · Corporate proxies and private certificates](lessons/ENV-03/README.md).

**Tuple.** A small fixed group of values written in parentheses, such as `(-2, "lift")`. Python compares two tuples item by item from the left. Learn it in [ENG-03 · Collections, algorithms and complexity](lessons/ENG-03/README.md).

**Turn.** One user message and everything that follows it until the next user message, including lookups and the answer. Learn it in [AIM-05 · Context management and fallback](lessons/AIM-05/README.md).

**Turn-taking.** Deciding who may speak now, and when the other person has finished. Learn it in [SPC-03 · Voice and real-time interaction](lessons/SPC-03/README.md).


## U

**Unaided.** Finished without a hint or an explanation from you. Learn it in [FLD-01 · Prototypes and user testing](lessons/FLD-01/README.md). Also used in [FLD-04](lessons/FLD-04/README.md).

**Uncertain outcome.** The state of a request that was sent and never answered. It may have worked or not. Learn it in [INT-07 · Long-running jobs and compensation](lessons/INT-07/README.md).

**Undo window.** The time during which an effect can still be stopped or taken back. Learn it in [AGT-07 · Choosing a level of autonomy](lessons/AGT-07/README.md).

**Unit cost.** The full bill divided by the number of finished results the customer values. Learn it in [OPS-10 · Cloud cost and unit economics](lessons/OPS-10/README.md).

**Unrecorded time.** A stretch in which the recorder took no reading at all. No replay can fill it. Learn it in [CAP-03 · Reliable remote-site telemetry](lessons/CAP-03/README.md).

**Upgrade marker.** A small file that exists only while an upgrade is under way, so that the next start knows the work was cut off. Learn it in [CAP-04 · Customer-hosted release bundle](lessons/CAP-04/README.md).

**Upgrade path.** The ordered list of releases a site must install to reach the one it wants. Learn it in [ENV-05 · Versions, upgrades and compatibility](lessons/ENV-05/README.md).

**Upsert.** One SQL statement that inserts a row, or updates it when its key already exists. Learn it in [DAT-07 · Pipelines, backfills and change capture](lessons/DAT-07/README.md).

**UTC offset.** How far a local clock runs ahead of or behind Coordinated Universal Time (UTC), the world’s reference clock. `+02:00` means two hours ahead. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md). Also used in [ENG-06](lessons/ENG-06/README.md), [DAT-06](lessons/DAT-06/README.md).


## V

**Validation.** Checking that a value meets a rule you agreed, such as “the ID is not blank”. Learn it in [ENG-02 · Python, files and data validation](lessons/ENG-02/README.md). Also used in [ENG-05](lessons/ENG-05/README.md).

**Variable cost.** The part of a bill that grows with each extra result. Learn it in [OPS-10 · Cloud cost and unit economics](lessons/OPS-10/README.md).

**Vector.** An ordered list of numbers. You can picture it as an arrow drawn on graph paper from the corner to the point those numbers name. Learn it in [RET-02 · Lexical and vector search](lessons/RET-02/README.md). Also used in [RET-07](lessons/RET-07/README.md).

**Version.** A number stored with a record that goes up by one on every saved change. This lesson also calls it a revision. Learn it in [APP-03 · Concurrent edits and optimistic UI](lessons/APP-03/README.md).

**Version skew.** The difference in version between two parts of one system that run side by side. Learn it in [ENV-05 · Versions, upgrades and compatibility](lessons/ENV-05/README.md).

**View.** A saved query that you can read like a table. It shows only the rows and columns it selects. Learn it in [RET-06 · Natural language to SQL](lessons/RET-06/README.md).

**Virtual machine.** A computer made of software. One large physical computer can run many of them, each with its own operating system. Learn it in [ENV-01 · Choosing a deployment model](lessons/ENV-01/README.md).

**Volume.** Storage that lives outside a container and can be attached to it, so data survives when the container is replaced. Learn it in [OPS-02 · Containers and repeatable environments](lessons/OPS-02/README.md).

**VPN.** Short for virtual private network. An encrypted route over the internet that puts your laptop on the customer’s internal network. Learn it in [ENV-02 · Access requests and the first week onsite](lessons/ENV-02/README.md).

**Vulnerability.** A flaw that someone could use to make a program do harm. Learn it in [SEC-07 · Software supply chain evidence](lessons/SEC-07/README.md).


## W

**Wait time.** The minutes when an item sits and nobody is acting on it. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md).

**Webhook.** An HTTP message that one system sends to another to announce that something happened. Learn it in [INT-03 · Retry a support ticket import safely](lessons/INT-03/README.md). Also used in [INT-04](lessons/INT-04/README.md), [INT-05](lessons/INT-05/README.md).

**Weighting.** Giving each group of cases the influence it has in real traffic when you combine their results. Learn it in [EVA-02 · Representative evaluation sets](lessons/EVA-02/README.md). Also used in [EVA-06](lessons/EVA-06/README.md).

**Weights.** The numbers a model learned during training. Together they are the model, stored as a large file. Learn it in [AIM-03 · Model choice and hosting](lessons/AIM-03/README.md). Also used in [SPC-01](lessons/SPC-01/README.md), [SPC-02](lessons/SPC-02/README.md).

**Wheel.** A ready-to-install Python package in a single file. Learn it in [ENV-06 · Delivering to a disconnected network](lessons/ENV-06/README.md).

**Window frame.** The rows inside a partition that one calculation includes, such as “everything up to this row”. Learn it in [DAT-04 · Windows, time series and cohorts](lessons/DAT-04/README.md).

**Window function.** A SQL function that calculates across related rows and still keeps every row visible. Learn it in [DAT-04 · Windows, time series and cohorts](lessons/DAT-04/README.md). Also used in [IVW-02](lessons/IVW-02/README.md).

**Work time.** The minutes when a person or a system is actively doing something to the item. Some teams call it hands-on time. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md).

**Workaround.** A temporary way to keep working that reduces one specific risk while the fault is still there. Learn it in [FLD-03 · Escalation and expectation management](lessons/FLD-03/README.md). Also used in [REG-02](lessons/REG-02/README.md).

**Worker.** A program that takes a waiting task, does the work and records the outcome. Learn it in [SYS-02 · Service boundaries and storage choices](lessons/SYS-02/README.md). Also used in [INT-04](lessons/INT-04/README.md), [INT-07](lessons/INT-07/README.md), [SYS-06](lessons/SYS-06/README.md), [OPS-05](lessons/OPS-05/README.md), [OPS-10](lessons/OPS-10/README.md).

**Worker-hour.** One worker rented for one hour, whether or not it does anything. Twelve workers for two hours are 24 worker-hours. Learn it in [OPS-10 · Cloud cost and unit economics](lessons/OPS-10/README.md).

**Worker-second.** One worker kept busy for one second. Ten workers supply ten worker-seconds every second. Learn it in [SYS-07 · Tenancy models and noisy neighbors](lessons/SYS-07/README.md).

**Workflow.** The route a request takes through people and systems, from the moment it arrives to the moment it is finished. Learn it in [DSC-03 · Workflow observation and decomposition](lessons/DSC-03/README.md). Also used in [INT-07](lessons/INT-07/README.md), [AGT-01](lessons/AGT-01/README.md), [FLD-01](lessons/FLD-01/README.md).

**Writer.** The one server that accepts changes for a set of records. Many products call it the primary. Learn it in [SYS-05 · Replication, partitioning and availability](lessons/SYS-05/README.md).

**WSGI.** The Web Server Gateway Interface, a Python convention for how a web server passes a request to application code and gets the response back. Learn it in [APP-01 · Backend service and persistence](lessons/APP-01/README.md).

---

717 terms · [Back to the top](#glossary)
