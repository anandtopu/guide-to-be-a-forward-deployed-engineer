# EVA-03 · Retrieval and answer evaluation

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · EVA-02, RET-04**. Know reference labels, retrieval and evidence checks. Use Python 3.10+ offline.

## Scenario

A returns assistant promises the wrong exchange window. A developer wants a new model. First determine whether the model ever received the correct page.

## How it works

Separate three questions. Did search retrieve the required document? Did the cited text support each answer? Did the assistant decline when evidence was unavailable? A system can retrieve the correct page and still give the wrong answer.

```mermaid
flowchart LR
    A[Reference questions] --> B[Check retrieved IDs]
    B --> C[Check claims against citations]
    C --> D[Check required refusals]
    B --> E[Repeat with known page]
    E --> F[Compare unchanged generator]
```

Count recall only on answerable questions. Count support over emitted claims. Measure required refusals on unanswerable questions. Also inspect incorrect refusals separately, since refusing every question avoids unsupported sentences without delivering value.

## Worked example

1. Use three invented requests. Page A covers exchanges, B covers refunds, and no page establishes an international exception. The simulated generator copies its first page except for a fixed refund error.
2. Change only the supplied page for exchanges. Keep generation and reference labels fixed.

Run the example from the guide root with `python3 tools/example.py EVA-03`.

<!-- run-example -->
```python
pages = {"A": "14 days", "B": "30 days"}
gold = {"exchange": "A", "refund": "B", "exception": None}

def generate(q, found):
    if not found:
        return None
    return "60 days" if q == "refund" else pages[found]

def evaluate(results):
    hits = support = claims = refusals = 0
    for q, target in gold.items():
        doc = results[q]
        reply = generate(q, doc)
        if target:
            hits += doc == target
        else:
            refusals += reply is None
        if reply is not None:
            claims += 1
            support += doc == target and reply == pages[doc]
    return hits, support, claims, refusals

before = {"exchange": "B", "refund": "B", "exception": None}
after = dict(before, exchange="A")
for rows in (before, after):
    h, s, c, r = evaluate(rows)
    print(f"recall {h}/2 support {s}/{c} refusal {r}/1")
assert generate("exchange", "A") == "14 days"
assert generate("refund", "B") != pages["B"]
assert evaluate(before) == (1, 0, 2, 1)
```
```text
recall 1/2 support 0/2 refusal 1/1
recall 2/2 support 1/2 refusal 1/1
```

## Practice

Spend five minutes. Change only the generator so refunds copy the retrieved page. Predict the new counts for both runs and update the assertions.

<details>
<summary>Check your work</summary>

Support becomes 1/2 and 2/2. Recall and refusals stay unchanged. An exchange citation pointing to a refund page fails even if the quoted words appear there. Check topic and text together.

</details>

## Interview

**Two minutes.** The customer sees one overall score. Which fix comes first? Score one point for each item.

- Show the exchange intervention.
- Identify the independent generation error.
- Explain the denominators.

## Handoff

Ask search engineering to inspect the exchange query. Ask the answer owner to add a refund regression test. Exact string checks cover only these constrained facts.

## Sources

- [Ragas context recall implementation](https://github.com/explodinggradients/ragas/blob/main/src/ragas/metrics/_context_recall.py) illustrates judging sentence attribution against context. Our recall measure uses required document IDs.
- [Azure evaluation guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) discusses citations and limits of automated grounding metrics.
