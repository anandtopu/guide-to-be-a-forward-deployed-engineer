# IVW-05 · Applied AI design

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **35 minutes** · Builds on [RET-04](../RET-04/README.md), [EVA-01](../EVA-01/README.md), [AGT-02](../AGT-02/README.md)

## Scenario

“Our technicians search manuals while visiting a customer. Design an assistant that answers repair questions in two seconds. Next quarter we want it to order parts.”

Draw the read path before discussing any write. Tell the interviewer what the two seconds measure. For this exercise the target is a complete cited response within two seconds on 95% of queries. Only manuals visible to the technician may be used.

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
3. **Minutes 17–25.** Compare exact part-number search with hybrid search on labeled queries. Measure recall, answer support, refusals and unauthorized disclosures. The toy example tests one permission change and a single latency trace. The costs below are synthetic dollars per thousand tokens.

Run the example from the guide root with `python3 tools/example.py IVW-05`.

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

## Practice

**Minutes 25–32.** A reranker adds 420 ms. A supervisor also asks for automatic ordering. On your diagram mark the point at which each proposal changes risk. Recommend what to launch and what to measure next.

<details>
<summary>Check your work</summary>

The trace now takes 2,080 ms. A single observation cannot establish p95. Compare tail latency and answer quality across representative traffic before adding the reranker. The $42 includes only modeled token usage. Track search, rechecks and retries too. Leave the ordering tool unavailable. A later release needs server-side purchase permissions, exact item and price confirmation, duplicate protection and an audit trail. A manual can describe a part but cannot authorize a purchase.

</details>

## Interview

**Minutes 32–35.** Defend the design in one minute, then score one point each for measurable latency, revocation at display, a retrieval baseline, cost boundaries and a separate write path. Rehearse the lowest-scoring decision.

**Handoff.** Ask the service manager for approved test manuals and a restricted-user fixture before a read-only pilot.

## Sources

- [Azure document access](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md) illustrates document-level controls.
- [OpenAI Agents SDK guardrails](https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md) explains why parallel input checks alone cannot prevent an early action.
