# IVW-09 · Repositioning your background

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 9 of 9

**40 minutes** · Timed interview · Python 3.10+ for the example · Builds on [IVW-07](../IVW-07/README.md), [FLD-05](../FLD-05/README.md)

**Goal.** Match your real experience to a forward deployed role, name one gap and answer “why this move?” in 90 seconds.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

**Repositioning** means describing true experience in terms of a new job’s needs. The facts stay fixed. You choose which facts to show first.

A **claim** is something you say you can do. **Evidence** is a specific thing you did that you can describe under questioning. A school cook applying to a restaurant can say, “I served 300 lunches by noon each day.” If she has never run a dinner service, she says so.

Sort each match into three groups. **Direct** evidence is the same work. **Adjacent** evidence is similar work in another setting, and you say what differs. A **gap** has no evidence.

## Scenario

Lena has spent six years in software testing at a company that sells parking permits. She wants to become a forward deployed engineer. A friend tells her to write “owned production systems” on her resume. Another team ran production, and Lena was never on call.

She has a fictional posting with five needs. Which experience counts, and what does she say about the rest?

### How it works

Read real postings before you rewrite anything. These three are dated snapshots, and any may have closed. Each row lists only some requirements.

| Role | Snapshot | What it asked for |
| --- | --- | --- |
| Anthropic, Applied AI, London | February 2026 | Four or more years facing customers in a technical role, or consulting as an engineer. Python, production language models, evaluation |
| Red Hat, AI inference, U.S. | February 2026 | Eight or more years in backend, reliability or infrastructure work. Deep Kubernetes, Python and Go |
| OpenAI, New York | 25 December 2026 | Seven or more years of full-stack work. Relational databases, scopes of work, up to 50% travel |

One title covers different jobs, so map yourself to a specific posting. The next table is this guide’s opinion about where to look first. It says nothing about you until you can describe your own example.

| Coming from | Look here for evidence | Expect questions about |
| --- | --- | --- |
| Testing and QA | Acceptance checks, finding failures | Owning a service after release |
| DevOps and SRE | Installs, incidents, access and networks | Application code and customer discovery |
| Product engineering | Building and testing features | Working inside systems you do not control |
| Solutions engineering | Discovery, demos, difficult meetings | Code that you kept running for months |
| Data engineering | Messy sources, SQL, reconciliation | APIs, user interfaces and live customer work |

## Worked example

1. Lena writes one claim beside each need.
2. She asks, “What could I describe if someone asked three more questions?”
3. She labels each result and refuses any claim without evidence.

| Need | Lena’s evidence | Result |
| --- | --- | --- |
| Python service | Wrote a test-data service that four teams use | Direct |
| Evaluating model answers | Built release checks that stopped three bad builds | Adjacent, because they tested ordinary software |
| Customer discovery | Met support agents weekly to choose which failures to test first | Adjacent, because they were colleagues |
| Production ownership | “Basically ran production”, with nothing to describe | Refused, so a gap |
| Customer network install | None | Gap |

Three of five needs have evidence, and two of those come with a stated difference. The refused claim is the dangerous one. An interviewer would ask, “What paged you last?” and then doubt her true answers too.

```mermaid
flowchart TD
    A[Need in the posting] --> B{Can you describe what you did?}
    B -->|Same work| C[Direct evidence]
    B -->|Similar setting| D[Adjacent and name the difference]
    B -->|No| E[Gap]
    E --> F[Start one small project and date it]
```

A gap leads to a small dated project. Lena picks production ownership. From Monday she will run a small service for two weeks, cause one failure on purpose and write the recovery steps. She will call it a personal project, because it is not production experience.

**Her answer, inside 90 seconds.** “I’ve tested software for six years. The part I liked most was meeting our support agents each week, because their stories changed what we tested. I want to do that with customers and build the fix myself. I wrote a Python service that four teams use, and my release checks stopped three bad builds. Those checks covered ordinary software, so judging model answers is new to me. I also haven’t been on call. Another team ran production. On Monday I start a two-week project. I’ll run a small service, break it on purpose and write the recovery guide. I can send you the guide when it’s done.”

Lena is fictional. Replace every sentence with your own facts.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-09`.

<!-- run-example -->
```python
needs = ["python service", "evaluating model answers", "customer discovery",
         "production ownership", "customer network install"]

claims = [
    ("python service", "direct", "test-data service I wrote, used by four teams"),
    ("evaluating model answers", "adjacent", "release checks that stopped three bad builds"),
    ("customer discovery", "adjacent", "weekly sessions with support agents"),
    ("production ownership", "direct", "")]

def coverage(needs, claims):
    found, refused = {}, []
    for need, kind, evidence in claims:
        if need not in needs or kind not in {"direct", "adjacent"}:
            raise ValueError("check claim: " + need)
        if evidence.strip():
            found[need] = kind
        else:
            refused.append(need)
    return found, refused, [need for need in needs if need not in found]

found, refused, gaps = coverage(needs, claims)
print(len(found), "of", len(needs), "have evidence")
for need, kind in found.items():
    print(kind, "|", need)
print("refused", refused)
print("gaps", gaps)
assert refused == ["production ownership"] and "production ownership" in gaps
assert coverage(needs, [("python service", "direct", "  ")])[0] == {}
```

```text
3 of 5 have evidence
direct | python service
adjacent | evaluating model answers
adjacent | customer discovery
refused ['production ownership']
gaps ['production ownership', 'customer network install']
```

The program refuses an empty claim. It cannot tell whether written evidence is true.

</details>

## Field case

### A recruiter suggests a better job title

Omar is a site reliability engineer at a concert ticket company. A recruiter edits his resume and says, “Everyone does this.”

| Suggested line | What Omar can support | Line he can defend |
| --- | --- | --- |
| Title: Forward Deployed Engineer | His contract gives another title | Site Reliability Engineer |
| Led deployments for 12 customers | Maintained 12 internal services for nine product teams | Maintained 12 internal services used by nine product teams |
| Cut outages by 60% | Monthly pages fell from 40 to 16 after he cleaned up alerts and two services were retired | Monthly pages fell from 40 to 16 after alert cleanup and two retirements |

The drop from 40 to 16 is 60%, but it counts pages, which are alerts that call an engineer. The suggested line changes what was measured and hides the retirements.

A reference check could expose the false title. Omar restores the real one and adds a truthful summary, “Reliability engineer moving into customer deployment work.”

**Omar remembers something.** During one incident he joined two calls with network engineers at a venue, one of the company’s customers, and tested a firewall change with them. Does this make “led deployments for 12 customers” acceptable?

<details>
<summary>Decide what the memory supports</summary>

No. It supports a smaller line of its own. “Joined two incident calls with a venue’s network engineers and tested a firewall change with them.” He should leave out the venue’s name unless he may share it.

</details>

## Practice

### 1. Label the evidence

A solutions engineer built a demo application that colleagues showed in three sales calls. The posting asks for two things, “builds applications for customers” and “has maintained code in production”. Label the evidence for each as direct, adjacent or a gap.

<details>
<summary>Check your answer</summary>

Building for customers is adjacent, because the code was a demo that nobody depended on. Maintaining production code is a gap. “I built a demo that we showed in three sales calls. I haven’t maintained code that customers rely on.” Saying that three customers used it would go beyond the facts.

</details>

### 2. Map yourself to one live posting

Set a 25-minute timer. Use a posting that is open today.

1. Copy five needs and write one piece of evidence for each. Leave the cell empty if you have none. Omit anything confidential.
2. Choose one real gap. Define a project of two weeks or less with a result another person can inspect, such as a recovery guide a friend has followed.
3. Record a 90-second answer to “why this move?”
4. Ask a listener to write down the gap they heard. If they cannot name one, you hid it.

<details>
<summary>Check your work</summary>

Every filled cell should survive “what exactly did you do?” Check the recording for claims a former colleague would dispute, and for a planned project described as finished. A common mistake is a gap that is really a boast, such as “I care too much about quality”.

</details>

## Quiz

1. A posting asks for customer discovery. You interviewed your own company’s warehouse staff to redesign a screen. How should you present this?
   - A. As adjacent evidence, and say the users were colleagues
   - B. As direct evidence, because every user counts as a customer
   - C. As a gap, because only interviews with paying customers count

2. You are asked about being on call. Your team had a rota, and you were never on it. Last week you began running a small service at home. Which answer works best?
   - A. “We handled on-call as a team, and I know the process well.”
   - B. “On-call matters less now, so I focused on building features.”
   - C. “I wasn’t on the rota. I’m now running a small service at home.”

3. Someone offers to change your past job title on your resume to match a posting. What should you do?
   - A. Accept it, because titles differ so much between companies
   - B. Keep the real title and explain the fit in a summary
   - C. Remove all titles so that nobody can compare them with yours

<details>
<summary>Answers and explanations</summary>

1. **A** — The interviews are real discovery work. Naming the setting keeps it honest.
2. **C** — It states the fact and a current step. The first answer hides that you were never on call.
3. **B** — The title is a fact someone can check. A summary line can show direction without changing the record.

</details>

## Interview

In 90 seconds, answer “Why this move, and why now?” Then take one follow-up. “You’ve never owned production, so why should I take the risk?” Score one point each for a specific reason, two pieces of evidence you can defend, a gap stated without being asked, a dated project and a calm answer to the follow-up. Score zero for the round if any claim has no evidence.

## Handoff

Give your interview partner the five-row table, the posting link and your gap project’s due date. Ask them to challenge one row each week. You own correcting any line they disprove.

## Sources

All opened on 25 December 2026. The live link may stop working when the role closes.

- [AI Engineering Field Guide analysis](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/role/06-fde.md) counts customer work in 251 of 277 sampled postings and evaluation, testing or monitoring in 183. The sample covers AI job listings only.
- [Archived Anthropic description](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/job-market/data_raw/2026-02-04/7861411_Anthropic_Forward_Deployed_Engineer_Applied_AI.yaml) and [archived Red Hat description](https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/bb0c198c99ca88a8a2343cecfd78135e5b7542a1/job-market/data_raw/2026-02-04/8291315_Red_Hat_Forward_Deployed_Engineer_AI_Inference_vLLM_and.yaml) support the first two table rows.
- [OpenAI live posting](https://jobs.ashbyhq.com/openai/533c0fc9-b773-476d-9f96-a0528efbab0e) supports the third.

---

[← Customer presentation and pushback](../IVW-08/README.md) · [Interview practice](../../topics/IVW.md) · [Choose another topic →](../../README.md#learn-by-topic)
