# RET-03 · Hybrid search and reranking

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · RET-02**. Know how term search and vector similarity produce ranked lists. Use Python 3.10+ offline.

## Scenario

A parts supplier gets recurring questions about seal replacement and motor resets. Each question needs two manual pages. The interface can display only three results. Determine whether combining search methods helps.

## How it works

**Reciprocal rank fusion** awards a page `1 / (k + rank)` for each list containing it. Ranks start at one. A constant softens the advantage of high ranks. This avoids adding scores from incompatible scales.

```mermaid
flowchart LR
    A[Term ranks] --> C[Fuse positions]
    B[Vector ranks] --> C
    C --> D[Keep four]
    D --> E[Rerank pairs]
    E --> F[Measure top three]
```

The second scorer reads a question and passage together. It can improve ordering within its shortlist. Pages absent from that shortlist cannot be recovered. Recall at three is the fraction of all required pages found in the first three results.

## Worked example

1. For seals, term search returns ACDE and vector search BCDE. Pages A and B are required. With k equal to two, shared page C earns two quarters.
2. Use fixed simulated pair preferences for two queries. Keep the required-page labels separate from scoring. Compare average recall across queries.

Run the example from the guide root with `python3 tools/example.py RET-03`.

<!-- run-example -->
```python
cases = [
    ("seals", "ACDE", "BCDE", {"A", "B"}, "ABCDE"),
    ("motor", "EGHI", "FGHI", {"E", "F"}, "FEHGI"),
]

def fuse(left, right):
    points = {}
    for order in (left, right):
        for r, page in enumerate(order, 1):
            points[page] = points.get(page, 0) + 1 / (2 + r)
    return sorted(points, key=lambda p: (-points[p], p))

totals = [0.0] * 4
for name, terms, vector, gold, preference in cases:
    merged = fuse(terms, vector)
    final = sorted(merged[:4], key=preference.index)
    print(name, "".join(merged), "".join(final))
    for i, order in enumerate((terms, vector, merged, final)):
        totals[i] += len(gold.intersection(order[:3])) / len(gold)
print("mean recall", [v / len(cases) for v in totals])
assert totals[-1] == 2 and totals[0] == 1
assert "B" not in fuse("ACDE", "BCDE")[:3]
```
```text
seals CDABE ABCD
motor GHEFI FEHG
mean recall [0.5, 0.5, 0.5, 1.0]
```

## Practice

Spend five minutes reducing the reranking pool to three. Predict which relevant pages disappear, then adjust the first assertion and rerun.

<details>
<summary>Check your work</summary>

B and F disappear. Each final list contains one required page, so the recall sum falls to one and the mean to 0.5. If the final score stays perfect, confirm the scorer uses only the shortlist.

</details>

## Interview

**Two minutes.** Should we rerank every result? The latency budget drops by half. Score one point for each item.

- Compute one fusion score.
- Explain the shortlist ceiling.
- Propose measuring latency and recall at several pool sizes.

## Handoff

Ask search operations to time both phases. These simulated preferences favor the required pages. Validate an actual reranker on unseen queries before adoption.

## Sources

- [pgvector fusion example](https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/rrf.py) combines lexical and semantic rank contributions in SQL.
- [pgvector cross-encoder example](https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/cross_encoder.py) scores query and document pairs before sorting.
