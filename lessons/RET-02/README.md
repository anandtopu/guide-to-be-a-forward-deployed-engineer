# RET-02 · Lexical and vector search

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 2 of 6

**30 minutes** · Intermediate · Builds on [RET-01](../RET-01/README.md), [AIM-02](../AIM-02/README.md)

**Goal.** Rank the same passages by word overlap and vector similarity, then explain when either ranking misleads.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know lists, tokenization and basic arithmetic. Use Python 3.10+ offline.

## Key idea

Matching exact words helps with identifiers. A **vector** is a list of numbers that can represent meaning. If two lists point in similar directions, their cosine similarity is close to one.

A customer searches for “cannot sign in”. A guide titled “Login problems” shares no words with the request. A model that learned those phrases together could rank the guide highly. For an exact error code like E42, a direct text match is valuable evidence.

## Scenario

An appliance service has five troubleshooting passages. Technicians search for exact code X7. Customers ask why the freezer feels warm. Choose a search method for each query.

### How it works

Lexical search looks for shared terms. A vector represents each passage with numbers. Cosine similarity measures how closely two vectors point in the same direction. To find the dot product, multiply matching components and add the products. Divide by the two vector lengths multiplied together. For (1, 0) and (2, 1), the result is 2 divided by the square root of 5, about 0.89. A zero vector has no direction.

```mermaid
flowchart LR
    Q[Query] --> T[Count shared terms]
    Q --> V[Compare vector directions]
    T --> L[Term ranking]
    V --> R[Vector ranking]
```

Both paths rank the same passages. Real embeddings learn patterns from data. Here the two coordinates are invented scores for cooling issues and administrative questions.

## Worked example

1. Write the five passages in ID order. A is “warranty terms”, B is “X7 reset”, C is “cooling failure”, D is “fan noise” and E is “delivery status”.
2. Search for “X7”. Only B shares that term, so B wins. For “freezer warm”, no words match. Sorting ties by ID puts A first even though there is no evidence for a warranty answer.
3. Both queries use the invented vector (1, 0). C has that same vector, giving a cosine similarity of 1. B scores about 0.89 with (2, 1). C wins both vector searches. That helps the customer describing a warm freezer but misses the technician’s exact code.

Each output line shows the query, term ranking, vector ranking and largest number of shared terms. The first letter of each ranking is the winner.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py RET-02`.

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

</details>

## Practice

### 1. Quick check

Why does A appear first in the word ranking for “freezer warm” when it discusses warranties?

<details>
<summary>Check your reasoning</summary>

Every passage has zero matching words, so the alphabetical tie-break puts A first. There is no lexical evidence for choosing it.

</details>

### 2. Change one query vector in five minutes

1. Find the pair containing the X7 query in the loop. In a scratch copy, change its vector to `(2, 1)`. Keep the freezer query unchanged.
2. Predict both winners for X7. Rerun and compare the first letter of each ranking with your predictions.
3. Design a timing check for an approximate index, which skips some comparisons to answer faster. State what results you would treat as the reference.

<details>
<summary>Check your work</summary>

B wins both rankings for X7. If the result never changes, check which query vector you replaced. Compare approximate top results with an exhaustive reference on the same corpus. Searching fewer candidates can reduce latency while losing true neighbors.
For example, if a fast search returns three of the five neighbors found by exact search, its neighbor recall at five is 3/5. Compare timings over the same query set.

</details>

## Quiz

1. Which query offers the strongest reason to use exact term matching?
   - A. A general description of a fault
   - B. A part number with a distinctive suffix
   - C. A synonym of the manual's heading

2. How does doubling every component of a nonzero vector affect its cosine similarity to the original?
   - A. It halves the similarity.
   - B. The similarity stays at one.
   - C. It doubles the similarity.

3. An approximate search is fast but drops two of five exact neighbors. What is its neighbor recall at five?
   - A. 60%
   - B. 40%
   - C. 100%

<details>
<summary>Answers and explanations</summary>

1. **B** — Changing a single character in an identifier can point to a different part.
2. **B** — Both vectors point in the same direction. Length cancels in the ratio.
3. **A** — It retained three of the five reference results.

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

---

[← Ingestion, OCR and chunk boundaries](../RET-01/README.md) · [Search and retrieval](../../topics/RET.md) · [Hybrid search and reranking →](../RET-03/README.md)
