# RET-03 · Hybrid search and reranking

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 3 of 7

**35 minutes** · Intermediate · Builds on [RET-02](../RET-02/README.md)

**Goal.** Calculate how many required pages reach the screen after combining and reordering search results.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how term search and vector similarity produce ranked lists. Use Python 3.10+ offline.

## Key idea

**Fusion** combines several ordered lists into one. **Reranking** evaluates the strongest candidates again, usually with a more expensive comparison. The number of candidates allowed into the second step limits what it can fix.

Imagine two librarians each suggesting three books. A reviewer can choose the best two from a pile of four finalists. If a necessary atlas was left out of that pile, even a perfect reviewer cannot select it.

## Scenario

A parts supplier gets recurring questions about seal replacement and motor resets. Each question needs two manual pages. The interface can display only three results. Determine whether combining search methods helps.

### How it works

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

A missing page earns zero from that list. With `k = 2`, first place earns 1/3 and second place earns 1/4. A page ranked second by both engines therefore earns 1/2 and beats a page that appears first in only one list. This rewards agreement, which can bury a rare but exact match.

A **cross-encoder** is one way to rerank. It processes the query and each candidate together so the meaning of a passage can depend on the question. Every additional candidate requires another comparison. The exercise substitutes a fixed preference order so you can inspect what the second stage can change without running a model.

## Worked example

1. For seals, term search returns ACDE and vector search BCDE. Pages A and B are required. With k equal to two, C earns 1/4 from each list for a total of 1/2. D earns 2/5. A, B and E each earn 1/3.
2. Break ties by page ID. The fused order is CDABE. The first three pages include only A from the required pair, so recall at three is 1/2.
3. Give the second scorer the top four, CDAB. Its simulated preference puts them in order ABCD. A and B now both reach the screen, raising recall to 2/2.

The example repeats the comparison for a motor reset. Keep the required-page labels separate from the simulated scoring preferences. Read the four mean scores in order as term search, vector search, fused results and reranked results.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py RET-03`.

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

</details>

## Field case

### Two copies of a page crowd out the fix

A technician needs a wiring diagram and the reset sequence. The manual was indexed twice, once from a PDF and once from a web export. Here are fictional ranked lists from the two search engines.

| Rank | Term search | Vector search |
| --- | --- | --- |
| 1 | PDF wiring | Web wiring |
| 2 | Web wiring | PDF wiring |
| 3 | Reset | Reset |

With a fusion constant of two, each wiring copy earns 1/3 + 1/4 = 7/12. Reset earns 1/5 + 1/5 = 2/5. If the next scorer sees two results, it receives two renderings of one diagram. It cannot select the missing reset instructions.

Introduce a **canonical ID**, a stable name for the underlying page. Check that both copies share the same revision, permissions and content. Within each list, keep the best occurrence of each ID and renumber the ranks. Wiring now earns 2/3 and Reset earns 1/2. Both fit, and the operator can still follow a link to the original page.

**Look again.** The web export is for revision 4 and the PDF is revision 3. The technician’s machine requires revision 3. Should you merge them?

<details>
<summary>Trace the revised selection</summary>

Keep separate versioned IDs. Restrict results to compatible material before fusion. Use the PDF and check that Reset also applies to revision 3. Similar wording cannot establish that the wiring is interchangeable.

</details>

## Practice

### 1. Quick check

Page C ranks second in both seal lists. With k equal to two, what score does it earn?

<details>
<summary>Check your reasoning</summary>

Each appearance adds 1 / (2 + 2). Together they contribute 0.5, more than A gets from first place in just one list.

</details>

### 2. Shrink the shortlist in five minutes

1. Write down the first three letters of each fused ranking. Compare them with the required pages in `gold` and circle each missing page.
2. In a copy, change `merged[:4]` to `merged[:3]`. Predict the sum of final recall across both queries and adjust the first assertion.
3. Run the copy. Compare the new mean with the original and explain whether a more accurate second scorer could restore the missing pages.

<details>
<summary>Check your work</summary>

B and F disappear. Each final list contains one required page, so the recall sum falls to one and the mean to 0.5. If the final score stays perfect, confirm the scorer uses only the shortlist.
The first assertion should now require `totals[-1] == 1`. The four mean scores all become 0.5.

</details>

## Quiz

1. With a fusion constant of two, a page ranks second in one list and third in another. What score does it earn?
   - A. 1/7
   - B. 9/20
   - C. 2/5

2. The question needs four documents. Three fit on the screen and two of those are required. What is recall at three?
   - A. 2/3
   - B. 2/4
   - C. 3/4

3. A relevant page never reaches the second scorer. Which change could restore it?
   - A. Move the current top result to the end.
   - B. Increase the final scorer's confidence threshold.
   - C. Improve candidate retrieval or expand the shortlist.

<details>
<summary>Answers and explanations</summary>

1. **B** — The page earns 1/4 plus 1/5, which equals 9/20. Add rank contributions separately for each list.
2. **B** — Recall divides the recovered required documents by all required documents.
3. **C** — The page needs to enter the candidate set before any final reordering can help.

</details>

## Interview

**Two minutes.** Should we rerank every result? The latency budget drops by half. Score one point for each item.

- Compute one fusion score.
- Explain the shortlist ceiling.
- Propose measuring latency and recall at several pool sizes.

## Handoff

Ask search operations to time both phases. These simulated preferences favor the required pages. Validate an actual reranker on unseen queries before adoption.

## Sources

- [pgvector fusion example](https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/rrf.py#L24-L45) combines lexical and semantic rank contributions in SQL.
- [pgvector cross-encoder example](https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/cross_encoder.py) scores query and document pairs before sorting.

---

[← Lexical and vector search](../RET-02/README.md) · [Search and retrieval](../../topics/RET.md) · [Citations, abstention and permissions →](../RET-04/README.md)
