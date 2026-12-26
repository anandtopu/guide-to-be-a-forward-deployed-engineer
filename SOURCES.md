# Research behind the catalog

[Catalog](CATALOG.md) · [Study plans](PLAN.md)

The curriculum uses three kinds of evidence. Job descriptions help choose priorities, public exercises suggest practice formats, and technical documentation supports the implementation advice. The exercises, budgets, thresholds and time estimates in this guide are teaching choices. Employers set their own expectations.

## Read a field case alongside its source

Each lesson’s **Sources** section links to the behavior being taught. The cases use fictional customers and constructed observations. When you adapt one, separate what the technology guarantees from the policy a customer has chosen.

| Try this exercise | Check the underlying behavior | Decide with the customer |
| --- | --- | --- |
| [Audit a pickup dashboard](PLAN.md#audit-a-pickup-dashboard) | [SQLite’s join example](https://github.com/sqlite/sqlite/blob/b67e86f7304968052d2a0427dd48d70f23e5ddb8/src/select.c#L426-L442) shows when a missing match still produces a row. | Does a late upload count as a timely acceptance, a missed notification or both? |
| [Reconcile a refund](lessons/SYS-02/README.md#field-case) | [AWS’s transactional outbox sample](https://github.com/aws-samples/transactional-outbox-pattern) explains why delivery may repeat. | Which receipt can finance use to prove the instruction was saved? |
| [Check a report download](lessons/SEC-03/README.md#field-case) | [OWASP on asynchronous work](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#tenant-aware-asynchronous-work) covers permissions that can change while work waits. | When must regional membership be checked? |
| [Size a mixed workload](lessons/SPC-01/README.md#field-case) | [vLLM’s serving guide](https://github.com/vllm-project/vllm/blob/main/docs/serving/parallelism_scaling.md) shows how to interpret cache capacity in tokens. | How much capacity should be kept available for live support? |

## Real cases in the lessons

Each lesson’s **Go deeper** section retells one public case and says what to take from it. Read the original too. Many of these accounts were written by the organization involved, so treat their figures as its own.

**[Discovery and scope](topics/DSC.md)**

- [DSC-01](lessons/DSC-01/README.md#go-deeper) · [Government Digital Service, The findings of our first generative AI experiment: GOV.UK Chat](https://insidegovuk.blog.gov.uk/2024/01/18/the-findings-of-our-first-generative-ai-experiment-gov-uk-chat/)
- [DSC-02](lessons/DSC-02/README.md#go-deeper) · [HHS Office of Inspector General, HealthCare.gov: Case Study of CMS Management of the Federal Marketplace](https://oig.hhs.gov/reports/all/2016/healthcaregov-case-study-of-cms-management-of-the-federal-marketplace)
- [DSC-03](lessons/DSC-03/README.md#go-deeper) · [Swancutt and others, Not all waits are equal: an exploratory investigation of emergency care patient pathways](https://pmc.ncbi.nlm.nih.gov/articles/PMC5482933/)
- [DSC-04](lessons/DSC-04/README.md#go-deeper) · [METR, Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
- [DSC-05](lessons/DSC-05/README.md#go-deeper) · [Government Digital Service, Apply for the Armed Forces Compensation and War Pension Scheme, alpha assessment](https://www.gov.uk/service-standard-reports/apply-for-the-armed-forces-compensation-and-war-pension-scheme)

**[Software engineering](topics/ENG.md)**

- [ENG-01](lessons/ENG-01/README.md#go-deeper) · [An update on the UMN affair](https://lwn.net/Articles/854645/)
- [ENG-02](lessons/ENG-02/README.md#go-deeper) · [Gene name errors: Lessons not learned](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1008984)
- [ENG-03](lessons/ENG-03/README.md#go-deeper) · [How I cut GTA Online loading times by 70%](https://nee.lv/2021/02/28/How-I-cut-GTA-Online-loading-times-by-70/)
- [ENG-04](lessons/ENG-04/README.md#go-deeper) · [Roblox Return to Service 10/28-10/31 2021](https://about.roblox.com/newsroom/2022/01/roblox-return-to-service-10-28-10-31-2021)
- [ENG-05](lessons/ENG-05/README.md#go-deeper) · [Mars Climate Orbiter Mishap Investigation Board Phase I Report](https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf)
- [ENG-06](lessons/ENG-06/README.md#go-deeper) · [How and why the leap second affected Cloudflare DNS](https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/)
- [ENG-07](lessons/ENG-07/README.md#go-deeper) · [Summary of the Amazon DynamoDB Service Disruption and Related Impacts in the US-East Region](https://aws.amazon.com/message/5467D2/)
- [ENG-08](lessons/ENG-08/README.md#go-deeper) · [Apple’s SSL/TLS bug](https://www.imperialviolet.org/2014/02/22/applebug.html)

**[Data and SQL](topics/DAT.md)**

- [DAT-01](lessons/DAT-01/README.md#go-deeper) · [PHE statement on delayed reporting of COVID-19 cases](https://www.gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases)
- [DAT-02](lessons/DAT-02/README.md#go-deeper) · [How a ‘NULL’ License Plate Landed One Hacker in Ticket Hell](https://www.wired.com/story/null-license-plate-landed-one-hacker-ticket-hell/)
- [DAT-03](lessons/DAT-03/README.md#go-deeper) · [Warszawski and Bailis, ACIDRain: concurrency attacks on database-backed web applications](https://www.bailis.org/papers/acidrain-sigmod2017.pdf)
- [DAT-04](lessons/DAT-04/README.md#go-deeper) · [Impact of registration delays on mortality statistics in England and Wales](https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/deaths/articles/impactofregistrationdelaysonmortalitystatisticsinenglandandwales/2022)
- [DAT-05](lessons/DAT-05/README.md#go-deeper) · [Postmortem: Clerk System Outage (February 19, 2026)](https://clerk.com/blog/2026-02-19-system-outage-postmortem)
- [DAT-06](lessons/DAT-06/README.md#go-deeper) · [CrowdStrike, External Technical Root Cause Analysis, Channel File 291](https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf)
- [DAT-07](lessons/DAT-07/README.md#go-deeper) · [How Discord Stores Billions of Messages](https://discord.com/blog/how-discord-stores-billions-of-messages)
- [DAT-08](lessons/DAT-08/README.md#go-deeper) · [An Update on Metrics and Reporting](https://about.fb.com/news/2016/11/an-update-on-metrics-and-reporting/)
- [DAT-09](lessons/DAT-09/README.md#go-deeper) · [Zero-downtime Postgres migrations, the hard parts](https://gocardless.com/blog/zero-downtime-postgres-migrations-the-hard-parts/)

**[Integrations](topics/INT.md)**

- [INT-01](lessons/INT-01/README.md#go-deeper) · [GitHub, REST API versions](https://docs.github.com/en/rest/about-the-rest-api/api-versions)
- [INT-02](lessons/INT-02/README.md#go-deeper) · [Evolving API Pagination at Slack](https://slack.engineering/evolving-api-pagination-at-slack/)
- [INT-03](lessons/INT-03/README.md#go-deeper) · [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
- [INT-04](lessons/INT-04/README.md#go-deeper) · [October 21 post-incident analysis](https://github.blog/2018-10-30-oct21-post-incident-analysis/)
- [INT-05](lessons/INT-05/README.md#go-deeper) · [Testing sync at Dropbox](https://dropbox.tech/infrastructure/-testing-our-new-sync-engine)
- [INT-06](lessons/INT-06/README.md#go-deeper) · [CBS News, Santander seeks to recover $175 million paid twice by mistake](https://www.cbsnews.com/news/santander-bank-seeks-to-recover-175-million-christmas-mistake/)
- [INT-07](lessons/INT-07/README.md#go-deeper) · [How Temporal Powers Reliable Cloud Operations at Netflix](https://netflixtechblog.com/how-temporal-powers-reliable-cloud-operations-at-netflix-73c69ccb5953)
- [INT-08](lessons/INT-08/README.md#go-deeper) · [ABC News, early HealthCare.gov enrollment records sent to insurers with errors](https://abcnews.com/blogs/politics/2013/12/quarter-of-early-obamacare-enrollments-had-errors/)

**[Customer applications](topics/APP.md)**

- [APP-01](lessons/APP-01/README.md#go-deeper) · [SQLite on Heroku](https://devcenter.heroku.com/articles/sqlite3)
- [APP-02](lessons/APP-02/README.md#go-deeper) · [GOV.UK Design System error summary](https://design-system.service.gov.uk/components/error-summary/)
- [APP-03](lessons/APP-03/README.md#go-deeper) · [Help: Edit conflict](https://en.wikipedia.org/wiki/Help:Edit_conflict)
- [APP-04](lessons/APP-04/README.md#go-deeper) · [Google on Rapid Reset](https://cloud.google.com/blog/products/identity-security/how-it-works-the-novel-http2-rapid-reset-ddos-attack)

**[Systems design](topics/SYS.md)**

- [SYS-01](lessons/SYS-01/README.md#go-deeper) · [Google Cloud, Bringing Pokémon GO to life on Google Cloud](https://cloud.google.com/blog/products/containers-kubernetes/bringing-pokemon-go-to-life-on-google-cloud)
- [SYS-02](lessons/SYS-02/README.md#go-deeper) · [Transactionally Staged Job Drains in Postgres](https://brandur.org/job-drain)
- [SYS-03](lessons/SYS-03/README.md#go-deeper) · [AWS, Summary of the Amazon DynamoDB Service Disruption in the Northern Virginia (US-EAST-1) Region](https://aws.amazon.com/message/101925/)
- [SYS-04](lessons/SYS-04/README.md#go-deeper) · [Scaling Memcache at Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala)
- [SYS-05](lessons/SYS-05/README.md#go-deeper) · [GitHub, October 21 post-incident analysis](https://github.blog/2018-10-30-oct21-post-incident-analysis/)
- [SYS-06](lessons/SYS-06/README.md#go-deeper) · [Stripe, Scaling your API with rate limiters](https://stripe.com/blog/rate-limiters)
- [SYS-07](lessons/SYS-07/README.md#go-deeper) · [Amazon Builders' Library, Workload isolation using shuffle-sharding](https://builder.aws.com/content/3F06NpJ8YeoIGP8VHTw4n81pFn8/workload-isolation-using-shuffle-sharding)
- [SYS-08](lessons/SYS-08/README.md#go-deeper) · [Slack’s Incident on 2-22-22](https://slack.engineering/slacks-incident-on-2-22-22/)

**[Security and governance](topics/SEC.md)**

- [SEC-01](lessons/SEC-01/README.md#go-deeper) · [Keeping Passwords Secure](https://about.fb.com/news/2019/03/keeping-passwords-secure/)
- [SEC-02](lessons/SEC-02/README.md#go-deeper) · [Results of Major Technical Investigations for Storm-0558 Key Acquisition](https://www.microsoft.com/en-us/msrc/blog/2023/09/results-of-major-technical-investigations-for-storm-0558-key-acquisition)
- [SEC-03](lessons/SEC-03/README.md#go-deeper) · [March 20 ChatGPT outage: Here’s what happened](https://openai.com/index/march-20-chatgpt-outage/)
- [SEC-04](lessons/SEC-04/README.md#go-deeper) · [Thanksgiving 2023 security incident](https://blog.cloudflare.com/thanksgiving-2023-security-incident/)
- [SEC-05](lessons/SEC-05/README.md#go-deeper) · [United States v. Amazon.com, complaint about Alexa voice recordings, 31 May 2023](https://www.ftc.gov/system/files/ftc_gov/pdf/Amazon-Complaint-%28Dkt.1%29.pdf)
- [SEC-06](lessons/SEC-06/README.md#go-deeper) · [Okta, Unauthorized Access to Okta’s Support Case Management System: Root Cause and Remediation](https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/)
- [SEC-07](lessons/SEC-07/README.md#go-deeper) · [Codecov, Bash Uploader Security Update](https://about.codecov.io/security-update/)
- [SEC-08](lessons/SEC-08/README.md#go-deeper) · [CISA and MS-ISAC, advisory AA24-046A on a former employee’s account](https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-046a)

**[Deployment and operations](topics/OPS.md)**

- [OPS-01](lessons/OPS-01/README.md#go-deeper) · [Summary of the Amazon Kinesis event in the Northern Virginia region](https://aws.amazon.com/message/11201/)
- [OPS-02](lessons/OPS-02/README.md#go-deeper) · [Trivy security advisory GHSA-69fq-xp46-6x23](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23)
- [OPS-03](lessons/OPS-03/README.md#go-deeper) · [Summary of the Amazon DynamoDB service disruption in the Northern Virginia region](https://aws.amazon.com/message/101925/)
- [OPS-04](lessons/OPS-04/README.md#go-deeper) · [SEC order in the matter of Knight Capital Americas LLC, Release No. 34-70694](https://www.sec.gov/litigation/admin/2013/34-70694.pdf)
- [OPS-05](lessons/OPS-05/README.md#go-deeper) · [Slack’s Outage on January 4th 2021](https://slack.engineering/slacks-outage-on-january-4th-2021/)
- [OPS-06](lessons/OPS-06/README.md#go-deeper) · [Google Cloud incident report, 12 June 2025](https://status.cloud.google.com/incidents/ow5i3PPK96RduMcb1SsW)
- [OPS-07](lessons/OPS-07/README.md#go-deeper) · [The Guardian, UniSuper’s Google Cloud account deletion](https://www.theguardian.com/australia-news/article/2024/may/09/unisuper-google-cloud-issue-account-access)
- [OPS-08](lessons/OPS-08/README.md#go-deeper) · [What was killing our healthy Kubernetes pods](https://www.basedash.com/blog/what-was-killing-our-healthy-kubernetes-pods)
- [OPS-09](lessons/OPS-09/README.md#go-deeper) · [Google Compute Engine Incident 16007](https://status.cloud.google.com/incident/compute/16007)
- [OPS-10](lessons/OPS-10/README.md#go-deeper) · [How we reduced our cloud spending by 20%](https://blog.duolingo.com/reducing-cloud-spending/)

**[Customer environments](topics/ENV.md)**

- [ENV-01](lessons/ENV-01/README.md#go-deeper) · [Microsoft, emergency updates for Exchange Server, 2 March 2021](https://techcommunity.microsoft.com/blog/exchange/released-march-2021-exchange-server-security-updates/2175901)
- [ENV-02](lessons/ENV-02/README.md#go-deeper) · [18F, Taking the ATO process from 6 months to 30 days](https://blog.18f.org/2018/07/19/taking-the-ato-process-from-6-months-to-30-days/)
- [ENV-03](lessons/ENV-03/README.md#go-deeper) · [GitLab, We need to talk: can we standardize NO_PROXY?](https://about.gitlab.com/blog/we-need-to-talk-no-proxy/)
- [ENV-04](lessons/ENV-04/README.md#go-deeper) · [NASA, progress toward understanding Voyager 1’s fault, 15 March 2024](https://science.nasa.gov/blogs/voyager/2024/03/15/nasa-engineers-make-progress-toward-understanding-voyager-1-issue/)
- [ENV-05](lessons/ENV-05/README.md#go-deeper) · [Upgrading GitHub.com to MySQL 8.0](https://github.blog/engineering/infrastructure/upgrading-github-com-to-mysql-8-0/)
- [ENV-06](lessons/ENV-06/README.md#go-deeper) · [ESET Research on GoldenJackal](https://www.eset.com/blog/en/research/mind-air-gap-goldenjackal-gooses-government-guardrails/)

**[Models and prompts](topics/AIM.md)**

- [AIM-01](lessons/AIM-01/README.md#go-deeper) · [Zech and others, a pneumonia model tested across hospitals, PLOS Medicine, 2018](https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.1002683)
- [AIM-02](lessons/AIM-02/README.md#go-deeper) · [nanoGPT model.py](https://github.com/karpathy/nanoGPT/blob/master/model.py)
- [AIM-03](lessons/AIM-03/README.md#go-deeper) · [Llama 3.2 acceptable use policy](https://www.llama.com/llama3_2/use-policy/)
- [AIM-04](lessons/AIM-04/README.md#go-deeper) · [CouchDB advisory CVE-2017-12635](https://docs.couchdb.org/en/stable/cve/2017-12635.html)
- [AIM-05](lessons/AIM-05/README.md#go-deeper) · [Simon Willison, Summer Yue’s account of an email agent](https://simonwillison.net/2026/Feb/23/summer-yue/)
- [AIM-06](lessons/AIM-06/README.md#go-deeper) · [OpenAI Cookbook, optimizing agents for cost and quality](https://developers.openai.com/cookbook/examples/agent_optimization/optimizing_agents_for_cost_and_quality)
- [AIM-07](lessons/AIM-07/README.md#go-deeper) · [Anthropic’s April 2026 postmortem](https://www.anthropic.com/engineering/april-23-postmortem)

**[Search and retrieval](topics/RET.md)**

- [RET-01](lessons/RET-01/README.md#go-deeper) · [David Kriesel, scanners that changed written numbers](https://www.dkriesel.com/en/blog/2013/0802_xerox-workcentres_are_switching_written_numbers_when_scanning)
- [RET-02](lessons/RET-02/README.md#go-deeper) · [pgvector 0.8.7 filtering](https://github.com/pgvector/pgvector/blob/v0.8.7/README.md#filtering)
- [RET-03](lessons/RET-03/README.md#go-deeper) · [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)
- [RET-04](lessons/RET-04/README.md#go-deeper) · [Liu, Zhang and Liang, Evaluating Verifiability in Generative Search Engines, 2023](https://arxiv.org/abs/2304.09848)
- [RET-05](lessons/RET-05/README.md#go-deeper) · [Lasso Security, Wayback Copilot](https://www.lasso.security/blog/lasso-major-vulnerability-in-microsoft-copilot)
- [RET-06](lessons/RET-06/README.md#go-deeper) · [Datadog Security Labs, a flaw in a PostgreSQL MCP server, 21 August 2025](https://securitylabs.datadoghq.com/articles/mcp-vulnerability-case-study-SQL-injection-in-the-postgresql-mcp-server/)
- [RET-07](lessons/RET-07/README.md#go-deeper) · [OpenAI, retirement of older embedding models, 6 July 2023](https://openai.com/index/gpt-4-api-general-availability/)

**[Tools and agents](topics/AGT.md)**

- [AGT-01](lessons/AGT-01/README.md#go-deeper) · [Agentless: demystifying software engineering agents, 2024](https://arxiv.org/abs/2407.01489)
- [AGT-02](lessons/AGT-02/README.md#go-deeper) · [BleepingComputer on the Asana exposure](https://www.bleepingcomputer.com/news/security/asana-warns-mcp-ai-feature-exposed-customer-data-to-other-orgs/)
- [AGT-03](lessons/AGT-03/README.md#go-deeper) · [Avoiding double payments in a distributed payments system](https://medium.com/airbnb-engineering/avoiding-double-payments-in-a-distributed-payments-system-2981f6b070bb)
- [AGT-04](lessons/AGT-04/README.md#go-deeper) · [EchoLeak, a flaw in Microsoft 365 Copilot](https://arxiv.org/abs/2509.10540)
- [AGT-05](lessons/AGT-05/README.md#go-deeper) · [Postmark, a malicious MCP package that used its name](https://postmarkapp.com/blog/information-regarding-malicious-postmark-mcp-package)
- [AGT-06](lessons/AGT-06/README.md#go-deeper) · [Anthropic’s multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)
- [AGT-07](lessons/AGT-07/README.md#go-deeper) · [Anthropic, Claude Code auto mode](https://www.anthropic.com/research/claude-code-auto-mode)
- [AGT-08](lessons/AGT-08/README.md#go-deeper) · [GitHub advisory, CVE-2025-5120 in smolagents](https://github.com/advisories/GHSA-6v92-r5mx-h5fx)

**[Evaluation and experiments](topics/EVA.md)**

- [EVA-01](lessons/EVA-01/README.md#go-deeper) · [Wong and colleagues, external validation of a sepsis model, JAMA Internal Medicine, 2021](https://pubmed.ncbi.nlm.nih.gov/34152373/)
- [EVA-02](lessons/EVA-02/README.md#go-deeper) · [Northcutt, Athalye and Mueller, label errors in benchmark test sets, 2021](https://arxiv.org/abs/2103.14749)
- [EVA-03](lessons/EVA-03/README.md#go-deeper) · [CBC News, Air Canada’s chatbot in court, 15 February 2024](https://www.cbc.ca/news/canada/british-columbia/air-canada-chatbot-lawsuit-1.7116416)
- [EVA-04](lessons/EVA-04/README.md#go-deeper) · [Yao and colleagues, τ-bench, 2024](https://arxiv.org/abs/2406.12045)
- [EVA-05](lessons/EVA-05/README.md#go-deeper) · [Microsoft Experimentation Platform, sample ratio mismatch, 2020](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/)
- [EVA-06](lessons/EVA-06/README.md#go-deeper) · [Card and colleagues, statistical power in language research, 2020](https://arxiv.org/abs/2010.06595)
- [EVA-07](lessons/EVA-07/README.md#go-deeper) · [OpenAI, expanding on sycophancy, May 2025](https://openai.com/index/expanding-on-sycophancy/)

**[Specialist systems](topics/SPC.md)**

- [SPC-01](lessons/SPC-01/README.md#go-deeper) · [TNG on long prompts](https://huggingface.co/blog/tngtech/llm-performance-blocked-by-long-prompts)
- [SPC-02](lessons/SPC-02/README.md#go-deeper) · [Huang and colleagues, arXiv 2606.08051](https://arxiv.org/abs/2606.08051)
- [SPC-03](lessons/SPC-03/README.md#go-deeper) · [Popoca Moran and colleagues, arXiv 2611.19118](https://arxiv.org/abs/2611.19118)
- [SPC-04](lessons/SPC-04/README.md#go-deeper) · [Uber Engineering, 17 April 2025](https://www.uber.com/blog/advancing-invoice-document-processing-using-genai)
- [SPC-05](lessons/SPC-05/README.md#go-deeper) · [The Mars Rover Spirit FLASH Anomaly](https://www.cs.princeton.edu/courses/archive/spr08/cos333/mars.rover.pdf)

**[Customer delivery](topics/FLD.md)**

- [FLD-01](lessons/FLD-01/README.md#go-deeper) · [Government Digital Service, Learning from user testing](https://gds.blog.gov.uk/2012/08/24/learning-from-user-testing/)
- [FLD-02](lessons/FLD-02/README.md#go-deeper) · [METR, Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
- [FLD-03](lessons/FLD-03/README.md#go-deeper) · [Atlassian, Post-Incident Review on the Atlassian April 2022 outage](https://www.atlassian.com/blog/how-we-build/post-incident-review-april-2022-outage)
- [FLD-04](lessons/FLD-04/README.md#go-deeper) · [GitLab, Postmortem of database outage of January 31](https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/)
- [FLD-05](lessons/FLD-05/README.md#go-deeper) · [Basecamp, Shape Up, chapter 3](https://basecamp.com/shapeup/1.2-chapter-03)
- [FLD-06](lessons/FLD-06/README.md#go-deeper) · [National Audit Office, Shared service centres](https://www.nao.org.uk/reports/shared-service-centres/)
- [FLD-07](lessons/FLD-07/README.md#go-deeper) · [Queensland Health Payroll System Commission of Inquiry, Report, 31 July 2013](https://cabinet.qld.gov.au/documents/2013/aug/health%20payroll%20response/Attachments/Report.pdf)
- [FLD-08](lessons/FLD-08/README.md#go-deeper) · [National Audit Office, Digital Media Initiative](https://www.nao.org.uk/wp-content/uploads/2015/01/BBC-Digital-Media-Initiative.pdf)

**[Regulated delivery](topics/REG.md)**

- [REG-01](lessons/REG-01/README.md#go-deeper) · [US Department of the Interior OIG, report 2021-ITA-005](https://www.doioig.gov/sites/default/files/2021-migration/Final%20Inspection%20Report_DOI%20Password_Public.pdf)
- [REG-02](lessons/REG-02/README.md#go-deeper) · [FCA press release on TSB](https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings)
- [REG-03](lessons/REG-03/README.md#go-deeper) · [Settlement agreement with the Pennsylvania State University](https://www.justice.gov/opa/media/1374276/dl)
- [REG-04](lessons/REG-04/README.md#go-deeper) · [Irish Data Protection Commission, Twitter decision](https://www.edpb.europa.eu/system/files_en?file=decisions/final_decision_-_in-19-1-1_9.12.2020.pdf)
- [REG-05](lessons/REG-05/README.md#go-deeper) · [Data Protection Commission on the TikTok decision](https://www.dataprotection.ie/en/news-media/latest-news/irish-data-protection-commission-fines-tiktok-eu530-million-and-orders-corrective-measures-following)
- [REG-06](lessons/REG-06/README.md#go-deeper) · [Court of Justice press release 186/23](https://curia.europa.eu/jcms/upload/docs/application/pdf/2023-12/cp230186en.pdf)

**[Interview practice](topics/IVW.md)**

- [IVW-01](lessons/IVW-01/README.md#go-deeper) · [Capital One, 4 tips to ace your Capital One case interview](https://www.capitalonecareers.com/4-tips-to-ace-your-capital-one-case-interview-101-students)
- [IVW-02](lessons/IVW-02/README.md#go-deeper) · [The Guardian, coding-exercises](https://github.com/guardian/coding-exercises)
- [IVW-03](lessons/IVW-03/README.md#go-deeper) · [GitLab handbook, Technical Interviews](https://handbook.gitlab.com/handbook/hiring/interviewing/technical/)
- [IVW-04](lessons/IVW-04/README.md#go-deeper) · [Amazon, interview preparation for Software Development Engineer III](https://atoz.amazon/en-us/jobs/hiring-process/interview-prep/software-development-engineer-iii)
- [IVW-05](lessons/IVW-05/README.md#go-deeper) · [Inato, ai-engineer-test](https://github.com/inato/ai-engineer-test)
- [IVW-06](lessons/IVW-06/README.md#go-deeper) · [Anthropic, Designing AI-resistant technical evaluations](https://www.anthropic.com/research/AI-resistant-technical-evaluations)
- [IVW-07](lessons/IVW-07/README.md#go-deeper) · [UK Civil Service, Success Profiles: Civil Service behaviours](https://www.gov.uk/government/publications/success-profiles/success-profiles-civil-service-behaviours)
- [IVW-08](lessons/IVW-08/README.md#go-deeper) · [Government Digital Service, The Technical Architect interview process](https://www.gov.uk/guidance/the-technical-architect-interview-process)
- [IVW-09](lessons/IVW-09/README.md#go-deeper) · [Palantir, Forward Deployed Software Engineer posting, archived copy](https://web.archive.org/web/20261211204322/https://jobs.lever.co/palantir/dab396d4-2f14-4796-aac0-0d82883dccf0)

**[Portfolio projects](topics/CAP.md)**

- [CAP-01](lessons/CAP-01/README.md#go-deeper) · [Twilio Segment, removing duplicate events, 29 June 2017](https://www.twilio.com/en-us/blog/insights/exactly-once-delivery/)
- [CAP-02](lessons/CAP-02/README.md#go-deeper) · [AppOmni, exposed ServiceNow knowledge bases, 17 September 2024](https://appomni.com/ao-labs/servicenow-knowledge-bases-data-exposures-uncovered/)
- [CAP-03](lessons/CAP-03/README.md#go-deeper) · [U.S.-Canada Power System Outage Task Force, final report, April 2004](https://www.energy.gov/sites/default/files/oeprod/DocumentsandMedia/BlackoutFinal-Web.pdf)
- [CAP-04](lessons/CAP-04/README.md#go-deeper) · [Re-release of August 2023 Exchange Server updates](https://techcommunity.microsoft.com/blog/exchange/re-release-of-august-2023-exchange-server-security-update-packages/3900025)
- [CAP-05](lessons/CAP-05/README.md#go-deeper) · [Anthropic, Project Vend, phase one](https://www.anthropic.com/research/project-vend-1)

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
- Google’s workbook on [canary releases](https://sre.google/workbook/canarying-releases/) explains why a canary needs a comparison group from the same period. The [cascading failures chapter](https://sre.google/sre-book/addressing-cascading-failures/) shows how retries multiply across layers.
- The FinOps Foundation defines [unit economics](https://www.finops.org/framework/capabilities/unit-economics/). [OpenCost’s specification](https://github.com/opencost/opencost/blob/develop/spec/opencost-specv01.md) separates idle cost from workload cost. The prices in [OPS-10](lessons/OPS-10/README.md) are fictional.

## Customer environments

- The [mitmproxy documentation](https://docs.mitmproxy.org/stable/concepts/how-mitmproxy-works/) shows how an inspecting proxy ends and re-signs an encrypted connection. Use it to explain why a laptop and a server can disagree in [ENV-03](lessons/ENV-03/README.md).
- [Troubleshoot’s redaction guide](https://troubleshoot.sh/docs/redact/) treats a support file as something that may contain secrets. [ENV-04](lessons/ENV-04/README.md) removes them before the file leaves the customer.
- [GitLab’s upgrade paths](https://docs.gitlab.com/update/upgrade_paths/) and the [Kubernetes version skew policy](https://kubernetes.io/releases/version-skew-policy/) are two public examples of supported jumps between versions. Read your own product’s policy before quoting either.
- [Zarf](https://github.com/zarf-dev/zarf/blob/main/README.md) packages an application for a disconnected site. [SLSA’s verification guide](https://slsa.dev/spec/v1.2/verifying-artifacts) explains what provenance adds to a matching digest.

## Regulated delivery

These references support engineering lessons. Rules change, and applicability depends on the customer. Ask the customer’s legal or compliance team before relying on a deadline or a classification.

- [NIST SP 800-53](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) lists controls, and [SP 800-53A](https://csrc.nist.gov/pubs/sp/800/53/a/r5/final) explains how to examine, interview and test for evidence. [REG-01](lessons/REG-01/README.md) uses that distinction.
- [REG-04](lessons/REG-04/README.md) links the legal text behind each notification clock and names what it simplifies. [REG-06](lessons/REG-06/README.md) does the same for the EU’s rules on high-risk AI.
- The European Data Protection Board’s [guidelines on transfers](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052021-interplay-between-application-article-3_en) discuss remote access from another country. [REG-05](lessons/REG-05/README.md) turns the idea into a data path review.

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
