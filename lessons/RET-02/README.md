# RET-02 · Lexical and vector search

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · RET-01, AIM-02**. Know lists, tokenization and basic arithmetic. Use Python 3.10+ offline.

## Scenario

An appliance service has five troubleshooting passages. Technicians search for exact code X7. Customers ask why the freezer feels warm. Choose a search method for each query.

## How it works

Lexical search looks for shared terms. A vector represents each passage with numbers. Cosine similarity measures how closely two vectors point in the same direction. Divide their dot product by the product of their lengths. A zero vector has no direction.

```mermaid
flowchart LR
    Q[Query] --> T[Count shared terms]
    Q --> V[Compare vector directions]
    T --> L[Term ranking]
    V --> R[Vector ranking]
```

Both paths rank the same passages. Real embeddings learn patterns from data. Here the two coordinates are invented affinities for cooling issues and administrative questions.

## Worked example

1. Rank by hand for X7. Then compare “freezer warm” with “cooling failure” even though the terms differ.
2. Sort ties by ID for a repeatable result. Zero matches provide no lexical evidence even if the sort places one first.

Run the example from the guide root with `python3 tools/example.py RET-02`.

<!-- run-example -->
```python
from math import hypot

docs = {"A": ("warranty terms", (0, 1)),
        "B": ("X7 reset", (2, 1)),
        "C": ("cooling failure", (1, 0)),
        "D": ("fan noise", (3, 1)),
        "E": ("delivery status", (1, 3))}

def cosine(a, b):
    scale = hypot(*a) * hypot(*b)
    if not scale:
        raise ValueError("missing direction")
    return sum(x*y for x, y in zip(a, b)) / scale

def rank(scores):
    return "".join(sorted(scores, key=lambda k: (-scores[k], k)))

for query, vector in [("X7", (1, 0)), ("freezer warm", (1, 0))]:
    terms = set(query.split())
    lex = {k: len(terms.intersection(t.split())) for k, (t, v) in docs.items()}
    sim = {k: cosine(vector, v) for k, (t, v) in docs.items()}
    print(query, rank(lex), rank(sim), "best overlap", max(lex.values()))
assert max(lex.values()) == 0
assert cosine((1, 0), (2, 0)) == 1
```
```text
X7 BACDE CDBEA best overlap 1
freezer warm ABCDE CDBEA best overlap 0
```

## Practice

Take five minutes. Use `(2, 1)` for X7 only and rerun. Which passage wins? Explain how to test a faster approximate index.

<details>
<summary>Check your work</summary>

B wins both rankings for X7. If the result never changes, check which query vector you replaced. Compare approximate top results with an exhaustive reference on the same corpus. Searching fewer candidates can reduce latency while losing true neighbors.

</details>

## Interview

**Two minutes.** Why keep exact search after adding embeddings? The catalog grows tenfold. Score one point for each item.

- Use the X7 result.
- Diagnose the zero-overlap tie.
- Measure neighbor recall and latency together.

## Handoff

Ask support to label a sample of codes and paraphrases. The toy vectors demonstrate ranking arithmetic and provide no estimate of production quality.

## Sources

- [scikit-learn feature extraction](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/feature_extraction.rst) explains bag-of-words features and their limitations.
- [pgvector search](https://github.com/pgvector/pgvector/blob/master/README.md) covers cosine distance and the speed versus recall tradeoff in approximate search.
