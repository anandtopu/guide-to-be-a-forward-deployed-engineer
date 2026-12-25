# Research behind the catalog

[Catalog](CATALOG.md) · [Study plans](PLAN.md)

The curriculum uses three kinds of evidence. Job descriptions help choose priorities, public exercises suggest practice formats, and technical documentation supports the implementation advice. The exercises, budgets, thresholds and time estimates in this guide are teaching choices. Employers set their own expectations.

## Read a field case alongside its source

Each lesson's **Sources** section links to the behavior being taught. The cases use fictional customers and constructed observations. When you adapt one, separate what the technology guarantees from the policy a customer has chosen.

| Try this exercise | Check the underlying behavior | Decide with the customer |
| --- | --- | --- |
| [Audit a pickup dashboard](PLAN.md#audit-a-pickup-dashboard) | [SQLite's join example](https://github.com/sqlite/sqlite/blob/master/src/select.c#L426-L442) shows when a missing match still produces a row. | Does a late upload count as a timely acceptance, a missed notification or both? |
| [Reconcile a refund](lessons/SYS-02/README.md#field-case) | [AWS's transactional outbox sample](https://github.com/aws-samples/transactional-outbox-pattern) explains why delivery may repeat. | Which receipt can finance use to prove the instruction was saved? |
| [Check a report download](lessons/SEC-03/README.md#field-case) | [OWASP on asynchronous work](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#tenant-aware-asynchronous-work) covers permissions that can change while work waits. | When must regional membership be checked? |
| [Size a mixed workload](lessons/SPC-01/README.md#field-case) | [vLLM's serving guide](https://github.com/vllm-project/vllm/blob/main/docs/serving/parallelism_scaling.md) shows how to interpret cache capacity in tokens. | How much capacity should be kept available for live support? |

## What the role requires

The [AI Engineering Field Guide’s analysis](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/role/06-fde.md) counted 277 distinct job IDs at 159 companies across ten snapshots from February to November 2026. The authors selected titles containing “FDE” or “forward deploy” in an AI job dataset and classified the descriptions. The categories overlap. This sample favors AI roles and cannot estimate the entire FDE market or predict interview questions.

| Responsibility in that sample | Postings | How to practice |
| --- | ---: | --- |
| Build or deploy production systems | 275 | Run, monitor and roll back a working change in OPS. |
| Work with customers | 251 | Interview an operator in DSC and deliver a decision in FLD. |
| Integrate systems, APIs or data | 232 | Reconcile inputs, retries and failure states in DAT and INT. |
| Discover requirements | 192 | Turn an observation into a measurable test in DSC. |
| Evaluate, test or monitor | 183 | Combine regression tests, operating signals and outcome measures in ENG, OPS and EVA. |
| Return feedback to the product team | 175 | Identify a behavior worth reusing across deployments in FLD-05. |

Read the responsibilities in **your** listing first. These archived descriptions from the same collection illustrate how the technical depth changes. They are snapshots from February 2026 and may have closed.

- [Anthropic, Applied AI](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/job-market/data_raw/2026-02-04/7861411_Anthropic_Forward_Deployed_Engineer_Applied_AI.yaml) connects discovery with tool integrations, evaluations and feedback into the product. Practice AGT, EVA and FLD.
- [Databricks, AI Engineer FDE](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/job-market/data_raw/2026-02-04/7933691_Databricks_AI_Engineer_-_FDE_Forward_Deployed_Engineer.yaml) combines data platforms, retrieval and teaching customers. Practice DAT, RET and a live handoff.
- [Red Hat, AI Inference](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/job-market/data_raw/2026-02-04/8291315_Red_Hat_Forward_Deployed_Engineer_AI_Inference_vLLM_and.yaml) emphasizes Kubernetes, inference performance and measured latency and throughput. Practice OPS and SPC-01.

## Customer work

- [U.S. Digital Services Playbook](https://github.com/usds/playbook/blob/gh-pages/_plays/01.md) starts with observed user tasks. [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md) pairs performance data with user feedback. Use both when choosing pilot measures.
- [Priyanka Vergadia’s FDE Cookbook](https://github.com/priyankavergadia/fde-cookbook) connects system design to customer situations. Its [soft skills section](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/README.md) separates stakeholder mapping, scoping and communicating results. Use those as different deliverables.
- [Amit Shekhar’s Forward Deployed Engineer Roadmap](https://github.com/amitshekhariitbhu/forward-deployed-engineer-roadmap/blob/f21eba8f9913bfda27ab8a97bdd82ed10fe53bb2/README.md) covers the engagement lifecycle and AI topics from model fundamentals to production inference and voice. This catalog puts integration and operations in the shared path and reserves voice and GPU sizing for specific roles.

## Interview evidence

Read public briefs for the constraints and deliverables. Use the original scenarios in this guide for practice. Preserve the employer’s assessment rules and any private materials.

- [Tangible Markets’ candidate brief](https://github.com/tangiblemarkets/fde-assignment/blob/ebdbb6c7fbf880a0cc7ae8a2f355c670f764b570/fde-assignment-candidate.md) pairs a two-hour data onboarding task with client communication. It explicitly permits AI assistance. Practice input validation, replay handling and prioritized questions.
- [Spartan Maritime’s field assessment](https://github.com/spartan-maritime-hiring/forward-deployed-engineer-assessment/blob/df7d1618377f522917ad2df85b5c209c5a933cf3/README.md) tests deployment planning, interrupted connectivity, data freshness and written updates. Tool rules vary even between parts of this single assessment.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md) and [a community decomposition guide](https://github.com/pingananth/fde-decomp-interview-guide) suggest drills for ambiguity, debugging, trade-offs and customer role-play. Treat these as preparation advice. The [Lorikeet posting](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/job-market/data_raw/2026-02-04/8005716_Lorikeet_Forward_Deployed_AI_Engineer.yaml) illustrates another format, a paid work trial.

## Engineering

- Git’s [clone](https://github.com/git/git/blob/master/Documentation/git-clone.adoc), [diff](https://github.com/git/git/blob/master/Documentation/git-diff.adoc) and [revert](https://github.com/git/git/blob/master/Documentation/git-revert.adoc) manuals explain the local recovery sequence in [ENG-01](lessons/ENG-01/README.md).
- [Python data structures](https://github.com/python/cpython/blob/3.12/Doc/tutorial/datastructures.rst) covers stacks, queues, sets and dictionaries. Choose a structure for ordering and deduplication and explain the cost.
- [Google’s reviewer guide](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md) discusses design, functionality, complexity and tests. Apply it to a proposed patch before accepting it.
- [MDN on browser network requests](https://github.com/mdn/content/blob/main/files/en-us/learn_web_development/core/scripting/network_requests/index.md) explains fetching data. [Docker’s example application](https://github.com/docker/getting-started-todo-app) connects a browser, API, container build and tests.

## Data and integration

- PostgreSQL’s [queries chapter](https://github.com/postgres/postgres/blob/master/doc/src/sgml/queries.sgml) and [advanced tutorial](https://github.com/postgres/postgres/blob/master/doc/src/sgml/advanced.sgml) cover joins, grouping, transactions and window functions. The local exercises use SQLite, so check dialect differences.
- [Data Engineering Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) links ingestion, orchestration, analytical models and pipeline operation. Use it to go deeper on DAT-06 through DAT-08.
- [Microsoft’s Azure API guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) describe repeatable operations, error responses, pagination and concurrency. These are service design conventions. Verify the specific provider’s retry and idempotency contract.
- [GitHub’s webhook guidance](https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md) discusses delivery identity and processing. Compare its redelivery behavior with the assumption in [INT-03](lessons/INT-03/README.md).

## Identity and data protection

- [OWASP OAuth guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/OAuth2_Cheat_Sheet.md) addresses delegation, client authentication and limiting access tokens. Check what a client can do on behalf of a user.
- [OWASP on tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) follows the account boundary through requests, caches, queues, storage and audit logs. Include those paths in your negative tests.

## Design and operations

- [System Design Primer](https://github.com/donnemartin/system-design-primer) offers trade-offs for caching, partitioning, replication and load balancing. Compare a diagram with the services in [Google’s Online Boutique](https://github.com/GoogleCloudPlatform/microservices-demo).
- Kubernetes documentation on [deployments](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md) and [probes](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md) separates rollout behavior, readiness and restarts.
- [OpenTelemetry’s Astronomy Shop](https://github.com/open-telemetry/opentelemetry-demo) illustrates distributed instrumentation. [OpenSLO](https://github.com/OpenSLO/OpenSLO) describes service targets in a vendor-independent format. Pick one user action and specify the events that count as good.
- Google's workbook on [canary releases](https://sre.google/workbook/canarying-releases/) explains why a canary needs a comparison group from the same period. The [cascading failures chapter](https://sre.google/sre-book/addressing-cascading-failures/) shows how retries multiply across layers.
- The FinOps Foundation defines [unit economics](https://www.finops.org/framework/capabilities/unit-economics/). [OpenCost's specification](https://github.com/opencost/opencost/blob/develop/spec/opencost-specv01.md) separates idle cost from workload cost. The prices in [OPS-10](lessons/OPS-10/README.md) are fictional.

## Customer environments

- The [mitmproxy documentation](https://docs.mitmproxy.org/stable/concepts/how-mitmproxy-works/) shows how an inspecting proxy ends and re-signs an encrypted connection. Use it to explain why a laptop and a server can disagree in [ENV-03](lessons/ENV-03/README.md).
- [Troubleshoot's redaction guide](https://troubleshoot.sh/docs/redact/) treats a support file as something that may contain secrets. [ENV-04](lessons/ENV-04/README.md) removes them before the file leaves the customer.
- [GitLab's upgrade paths](https://docs.gitlab.com/update/upgrade_paths/) and the [Kubernetes version skew policy](https://kubernetes.io/releases/version-skew-policy/) are two public examples of supported jumps between versions. Read your own product's policy before quoting either.
- [Zarf](https://github.com/zarf-dev/zarf/blob/main/README.md) packages an application for a disconnected site. [SLSA's verification guide](https://slsa.dev/spec/v1.2/verifying-artifacts) explains what provenance adds to a matching digest.

## Regulated delivery

These references support engineering lessons. Rules change, and applicability depends on the customer. Ask the customer's legal or compliance team before relying on a deadline or a classification.

- [NIST SP 800-53](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) lists controls, and [SP 800-53A](https://csrc.nist.gov/pubs/sp/800/53/a/r5/final) explains how to examine, interview and test for evidence. [REG-01](lessons/REG-01/README.md) uses that distinction.
- [REG-04](lessons/REG-04/README.md) links the legal text behind each notification clock and names what it simplifies. [REG-06](lessons/REG-06/README.md) does the same for the EU's rules on high-risk AI.
- The European Data Protection Board's [guidelines on transfers](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052021-interplay-between-application-article-3_en) discuss remote access from another country. [REG-05](lessons/REG-05/README.md) turns the idea into a data path review.

## Applied AI

- [Scikit-learn on data leakage](https://github.com/scikit-learn/scikit-learn/blob/main/doc/common_pitfalls.rst) explains separating training and test data. Its [model evaluation reference](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst) grounds the precision and recall calculations in [EVA-01](lessons/EVA-01/README.md).
- [Hugging Face’s transformer chapter](https://github.com/huggingface/course/blob/main/chapters/en/chapter1/4.mdx) explains attention and model architectures. The [Microsoft generative AI course](https://github.com/microsoft/generative-ai-for-beginners) includes model choice, prompting and application examples.
- [Azure’s evaluation walkthrough](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) shows how to review generated cases and compare results. Its [production guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/productionizing.md) adds capacity planning and load tests.

## Retrieval and agents

- [Azure ingestion](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md) illustrates overlapping chunks and source metadata. [Document permissions](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md) provide a concrete case for testing retrieval with two identities.
- [pgvector](https://github.com/pgvector/pgvector) describes exact and approximate search, filtering and index trade-offs. Benchmark recall on your own questions before choosing an index.
- The OpenAI Agents SDK explains [guardrail timing](https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md), [approval and resume](https://github.com/openai/openai-agents-python/blob/main/docs/human_in_the_loop.md) and [testing with simulated dependencies](https://github.com/openai/openai-agents-python/blob/main/docs/testing.md). Check whether a tool could act before a parallel guardrail finishes.
- The [MCP authorization specification, 2026-07-28](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/index.mdx) defines client and server responsibilities. Use its token audience rules when drawing an integration boundary. The [change list](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/changelog.mdx) explains what moved since 2025-11-25, including the removal of protocol sessions.

## Specialist systems

- [vLLM parallelism and scaling](https://github.com/vllm-project/vllm/blob/main/docs/serving/parallelism_scaling.md) discusses memory, cache capacity and distributed inference. Treat sizing calculations as a starting point for benchmarking.
- [Hugging Face PEFT](https://github.com/huggingface/peft) shows how LoRA limits trainable parameters. Compare against a simpler prompt using held-out examples.
- [OpenAI’s realtime agent examples](https://github.com/openai/openai-realtime-agents) demonstrate voice interaction, handoffs and tools. Trace which actions survive an interruption.
- [Azure ingestion options](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md) include extracting tables and images. The [maritime brief](#interview-evidence) provides constraints for offline telemetry.

For a new lesson, verify the relevant source and version again. External samples can require cloud accounts or paid services. The exercises shipped here use local synthetic data.
