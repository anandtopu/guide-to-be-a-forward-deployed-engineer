# IVW-05 · Applied AI design

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 5 of 8

**35 minutes** · Timed interview · Python 3.10+ for the example · Builds on [RET-04](../RET-04/README.md), [EVA-01](../EVA-01/README.md), [AGT-02](../AGT-02/README.md)

**Goal.** Defend the access checks, speed target and launch scope of a repair assistant.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

A **latency budget** divides a response deadline among the steps that produce an answer. If a two-second request spends 1.5 seconds writing the answer, only half a second remains for access checks, search and verification. An improvement to search can make the whole product slower.

Draw three checks alongside the time budget.

| Check | Question | Response if it fails |
| --- | --- | --- |
| Access | May this technician see this document now? | Exclude it before search results reach the model. |
| Relevance | Is this the manual for the installed equipment and revision? | Ask for the model number or find the right edition. |
| Support | Does the cited passage justify each instruction? | Withhold unsupported steps and offer an expert review. |

An answer can pass any two and still be wrong. Time the entire path, including the final access check, with the same inputs used to evaluate answer quality.

## Scenario

“Our technicians search manuals while visiting a customer. Design an assistant that answers repair questions in two seconds. Next quarter we want it to order parts.”

Draw the read path before discussing any write. Tell the interviewer what the two seconds measure. For this exercise the target is a complete cited response within two seconds on 95% of queries. Only manuals visible to the technician may be used.

## Worked example

```mermaid
flowchart TD
    A[Authenticated technician] --> B[Check account and equipment scope]
    B --> C[Search eligible manual versions]
    C --> D{Evidence still readable?}
    D -->|Yes| E[Answer with page and version]
    D -->|No| F[Abstain and offer escalation]
```

1. **Minutes 0–7.** Ask about equipment IDs, document updates, access revocations and unsafe advice. Agree that missing evidence leads to an escalation. Reserve high-risk procedures for qualified staff.
2. **Minutes 7–17.** Draw ingestion and serving separately. Index text by equipment, version and page. Filter by access before retrieval and recheck permissions before display. An old index or cached response must never restore revoked access.
3. **Minutes 17–25.** Compare exact part-number search with hybrid search on labeled queries. Measure recall, answer support, refusals and unauthorized disclosures. The toy example tests one permission change and a single latency trace. One response takes 1,660 ms. It uses 1,500 input tokens at $0.002 per thousand and 200 output tokens at $0.006 per thousand. Estimate the token cost of 10,000 similar responses. These prices are illustrative.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-05`.

<!-- run-example -->
```python
def respond(page, eligible, current):
    return page if page in eligible and page in current else "ask supervisor"

visible = {"A-v3-p7"}
assert respond("A-v3-p7", visible, visible) == "A-v3-p7"
assert respond("B-v1-p1", visible, visible) == "ask supervisor"
print(respond("A-v3-p7", visible, set()))
elapsed = sum([100, 320, 1080, 160])  # auth, search, generation, verification
cost = (1500 * 0.002 + 200 * 0.006) / 1000
print(elapsed, "ms", round(cost * 10_000, 2), "dollars per 10k")
```

```text
ask supervisor
1660 ms 42.0 dollars per 10k
```

</details>

## Field case

### A fast assistant that gets slower when it matters

The interviewer offers this fictional timing sample. Each of 100 technicians asks one question. Times include access checks, retrieval, generation and citation verification. Each answer in this sample has a valid citation. The service must finish within two seconds on at least 95% of requests.

| Request type | Count | Time for each complete answer |
| --- | ---: | ---: |
| Common parts | 90 | 1.2 seconds |
| Older equipment | 5 | 1.9 seconds |
| Rare equipment | 5 | 3.5 seconds |

Read the table from fastest to slowest. The first 95 answers meet the deadline, so the sample just passes. Every rare-equipment request misses it. Ask how costly a delay is for the technician who has travelled farthest.

A second ranking step adds 0.2 seconds to **every** request. Five older-equipment answers now take 2.1 seconds. Only 90 finish on time. Before adopting it, compare whether extra ranking actually helps identify the correct manual.

**Design change.** The interviewer proposes streaming the first sentence while the permissions check runs. It would make the assistant feel faster. What can the interface safely display?

<details>
<summary>Distinguish waiting feedback from the answer</summary>

Show a neutral progress message such as “Checking available manuals.” Hold back text, titles and citations until access is verified. A later denial cannot retract streamed content. Measure time to first feedback separately from time to a complete authorized answer. Recheck the slow equipment group after every change.

</details>

## Practice

### 1. Mark a mid-request permission change

A technician could read page 7 when the search ran. A supervisor revoked access before display. Draw a line at the last place you can prevent disclosure. What should the technician see?

<details>
<summary>Check your answer</summary>

Recheck the current permission immediately before returning any text or citation. Withhold the page and suggest asking a supervisor. A cache hit needs the same check.

</details>

### 2. Defend two changes to the design

**Minutes 25–32.** A reranker adds 420 ms. A supervisor also asks for automatic ordering. On your diagram mark the point at which each proposal changes risk. Recommend what to launch and what to measure next.

<details>
<summary>Check your work</summary>

The trace now takes 2,080 ms. A single observation cannot establish p95. Compare tail latency and answer quality across representative traffic before adding the reranker. The $42 includes only modeled token usage. Track search, rechecks and retries too. Leave the ordering tool unavailable. A later release needs server-side purchase permissions, exact item and price confirmation, duplicate protection and an audit trail. A manual can describe a part but cannot authorize a purchase.

</details>

## Quiz

1. A request takes 1,660 ms. A second ranking step adds 420 ms. What can this observation establish?
   - A. All requests meet the target
   - B. This request now exceeds two seconds
   - C. 95% of requests are too slow

2. Which test covers a permission change while an answer is being prepared?
   - A. Revoke access after retrieval and check that display is blocked
   - B. Deny access before the search starts and verify that no page is returned
   - C. Revoke access after the full response and test only the next request

3. A manual recommends a part. What must authorize a future purchase?
   - A. The manual’s latest version
   - B. A high search score
   - C. A server-side permission check and explicit confirmation of the order

<details>
<summary>Answers and explanations</summary>

1. **B** — 2,080 ms is over the deadline. Measuring a percentile requires a sample of requests.
2. **A** — This tests the time between finding a passage and showing it.
3. **C** — A manual supplies product information. A purchase also needs a separate decision about who can spend money.

</details>

## Interview

**Minutes 32–35.** Defend the design in one minute, then score one point each for measurable latency, revocation at display, a retrieval baseline, cost boundaries and a separate write path. Rehearse the lowest-scoring decision.

**Handoff.** Ask the service manager for approved test manuals and a restricted-user fixture before a read-only pilot.

## Sources

- [Azure document access](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md#verifying-acl-filtering) illustrates document-level controls.
- [OpenAI Agents SDK guardrails](https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md#execution-modes) explains why parallel input checks alone cannot prevent an early action.

---

[← System design at a whiteboard](../IVW-04/README.md) · [Interview practice](../../topics/IVW.md) · [Take-home and live defense →](../IVW-06/README.md)
