# EVA-03 · Retrieval and answer evaluation

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 3 of 5

**35 minutes** · Intermediate · Builds on [EVA-02](../EVA-02/README.md), [RET-04](../RET-04/README.md)

**Goal.** Find out whether a wrong answer arose from missing evidence or a mistake in using evidence.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know reference labels, retrieval and evidence checks. Use Python 3.10+ offline.

## Key idea

**Retrieval** selects material to show a model. **Generation** uses that material to produce a reply. To locate a problem, change one step at a time. Score the evidence, the claims and the decisions to withhold answers separately.

A visitor asks for Sunday's museum hours and receives Friday's schedule. Supply the correct Sunday page without changing how the assistant answers. If the time becomes correct, investigate search. If the assistant still says Friday, inspect how it reads the page.

## Scenario

A returns assistant promises the wrong exchange window. A developer wants a new model. First determine whether the model ever received the correct page.

### How it works

Separate three questions. Did search retrieve the required document? Did the cited text support each answer? Did the assistant decline when evidence was unavailable? A system can retrieve the correct page and still give the wrong answer.

```mermaid
flowchart LR
    A[Reference questions] --> B[Check retrieved IDs]
    B --> C[Check claims against citations]
    C --> D[Check required refusals]
    B --> E[Repeat with known page]
    E --> F[Compare unchanged generator]
```

Count recall only on answerable questions. Count support over claims the assistant actually made. Here a supported claim must match both the correct topic and the cited text. Measure required refusals on unanswerable questions. Also inspect incorrect refusals separately, since refusing every question avoids unsupported sentences without delivering value.

For each test question, record the expected policy page before running search. Record the page actually sent to the generator as well. A search engine may find the right page and a later step may discard it to fit a length limit. Saving only the original search ranking would hide that failure.

With one required page per answerable question, one correct page across two questions gives retrieval recall of 1/2. The question with no applicable policy belongs in a separate refusal check. If a system makes no claims at all, mark support as unmeasured because there is nothing to verify.

## Worked example

1. Use three invented requests. Page A covers exchanges, B covers refunds, and no page establishes an international exception. The simulated generator receives at most one page and copies its duration except for a deliberate refund error.
2. Change only the supplied page for exchanges. Keep generation and reference labels fixed.

| Request | Page supplied first | Reply | Diagnosis |
| --- | --- | --- | --- |
| Exchange | B, 30 days | 30 days | Wrong source. A says 14 days. |
| Refund | B, 30 days | 60 days | Right source, wrong answer. |
| International exception | None | No claim | Correct refusal. |

The first search finds one of the two required pages. Neither claim is supported for its question. Give the exchange request page A and it returns 14 days. Search now succeeds twice, but only one of two claims is supported. The remaining error needs a change to the answer step.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py EVA-03`.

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

</details>

## Field case

### A perfectly supported answer omits a required warning

A retailer asks whether a customer can return a sale item. The reviewer’s fictional reference contains three facts.

1. Returns are allowed within 14 days.
2. The item must be unused.
3. Sale items qualify for store credit only.

The search log shows that the assistant received the general returns page with facts 1 and 2. The sale policy with fact 3 was missing. Its reply says “Return unused items within 14 days.”

**Support** asks how many claims in the reply have evidence. Both claims do, so support is 2/2. **Completeness** asks how many required facts the reply conveys. The answer gives only 2/3. A customer could reasonably expect a cash refund.

Measure evidence coverage before changing the prompt. The supplied pages establish only 2/3 of the reference facts. Replay the same question with both authorized pages. If the warning now appears, investigate retrieval and page selection. If it stays missing, inspect how the answer step handles exceptions. Until resolved, avoid promising a refund method.

**Change the reply.** Both pages now reach the assistant. It includes the first two facts and says “Your card will be credited.” Score evidence coverage, answer support and completeness.

<details>
<summary>Keep the three denominators separate</summary>

The pages establish 3/3 required facts. The reply contains three claims, two supported, so support is 2/3. It conveys two of the three required facts correctly, so completeness is also 2/3. Flag the contradiction separately because the wrong payment method could cause harm.

</details>

## Practice

### 1. Quick check

Why is the international exception absent from the document recall denominator?

<details>
<summary>Check your reasoning</summary>

There is no required page to retrieve. The relevant check is whether the assistant declines to invent an exception.

</details>

### 2. Repair the answer step in five minutes

1. In a copy, keep the missing-document check in `generate`. Change its second return so every question copies the retrieved page. Leave the two retrieval inputs untouched.
2. Predict recall, support and refusals for both runs. Revise the refund assertion and expected tuple for the first run to match the intended behavior.
3. Rerun. Compare both reports and identify which exchange error still needs attention. Add an assertion for the second run.

<details>
<summary>Check your work</summary>

Support becomes 1/2 and 2/2. Recall and refusals stay unchanged. An exchange citation pointing to a refund page fails even if the quoted words appear there. Check topic and text together.
Use `assert generate("refund", "B") == pages["B"]`. The first tuple becomes `(1, 1, 2, 1)`. The second should be `(2, 2, 2, 1)`. Its entries count hits, supported claims, all claims and correct refusals.

</details>

## Quiz

1. An answer states two supported facts and omits the third required fact. What are its support and completeness scores?
   - A. Support 2/2 and completeness 2/3
   - B. Support 2/3 and completeness 2/2
   - C. Support 2/3 and completeness 2/3

2. A system declines every question. Which measure could still look perfect here?
   - A. The number of completed customer answers
   - B. Correct refusals on requests without evidence
   - C. Supported answers for the two documented policies

3. Which experiment best isolates the impact of the retrieved document?
   - A. Add ten more questions with different policies.
   - B. Replace only the page for the affected question and keep the generator fixed.
   - C. Change both the prompt and the source page.

<details>
<summary>Answers and explanations</summary>

1. **A** — Support considers the two claims made. Completeness uses all three required facts as its denominator.
2. **B** — It correctly declines the one unsupported request. It also withholds two answers it should provide.
3. **B** — A single controlled change lets you connect the difference to the evidence supplied.

</details>

## Interview

**Two minutes.** The customer sees one overall score. Which fix comes first? Score one point for each item.

- Show the exchange intervention.
- Identify the independent generation error.
- Explain the denominators.

## Handoff

Ask search engineering to inspect the exchange query. Ask the answer owner to add a refund regression test. Exact string checks cover only these constrained facts.

## Sources

- [Ragas context recall implementation](https://github.com/explodinggradients/ragas/blob/main/src/ragas/metrics/_context_recall.py#L87-L119) illustrates judging sentence attribution against context. The worked example measures document recall. The field case checks individual facts.
- [Azure evaluation guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) discusses citations and limits of automated grounding metrics.

---

[← Representative evaluation sets](../EVA-02/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Agent traces and model graders →](../EVA-04/README.md)
