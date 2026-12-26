# EVA-03 · Retrieval and answer evaluation

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 3 of 7

**40 minutes** · Intermediate · Builds on [EVA-02](../EVA-02/README.md), [RET-04](../RET-04/README.md)

**Goal.** Find out whether a wrong answer arose from missing evidence or a mistake in using evidence.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is about assistants that look something up before they answer. Every company, policy and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). No model runs. A few lines of Python stand in for the assistant so that you can see every step. The examples need Python 3.10 or later and run offline.

**You should be able to**

- Say what a reference label and a held-out set are, and why labels are written before anyone sees the system’s output. [EVA-02](../EVA-02/README.md#how-it-works) teaches this.
- Explain the difference between citing a source and being supported by it, and what it means for an assistant to abstain. [RET-04](../RET-04/README.md#how-it-works) teaches both.
- Work out recall as a fraction and name what you divided by. [EVA-01](../EVA-01/README.md#how-it-works) teaches this.
- Read a short Python program that uses dictionaries and functions. Section 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) covers dictionaries.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Retrieval.** The step that searches the index and picks the passages to show a person or hand to a model. In this lesson each passage is a whole page. Taught in [RET-01](../RET-01/README.md).
- **Generation.** The step where a language model writes the reply from the question and the pages it was sent. Taught in [AIM-02](../AIM-02/README.md).
- **Claim.** One statement in a reply that can be checked, such as “exchanges are allowed within 14 days”.
- **Document recall.** Of the pages that correct answers needed, the share that reached the model. New in this lesson.
- **Support.** A claim is supported when the source it cites really says it. Taught in [RET-04](../RET-04/README.md).
- **Completeness.** The share of the facts a correct answer must contain that the reply states correctly. New in this lesson.
- **Abstain.** To withhold a claim and offer a safe next step when the evidence is missing. This lesson also calls it a refusal. Taught in [RET-04](../RET-04/README.md).
- **Controlled change.** A test in which you change one thing, keep everything else fixed and compare the two results. New in this lesson.

**Ready check**

<details>
<summary>1. A reply cites page P1 for a statement that appears only on page P2. Is the statement supported?</summary>

No. Support means the cited source justifies the sentence. A fact found somewhere else in the collection cannot repair a wrong citation. If you were unsure, reread [How it works in RET-04](../RET-04/README.md#how-it-works).

</details>

<details>
<summary>2. Four emergencies happened and a router alerted on three of them. What is its recall, and what did you divide by?</summary>

Recall is 3/4. You divide by what was really there, the four emergencies, and not by the number of alerts the router raised. This lesson uses the same shape for pages: pages delivered out of pages needed. If that took a moment, reread [step 4 in EVA-01](../EVA-01/README.md#how-it-works).

</details>

**Pick your path.** New to evaluating assistants that search: read in order. Know recall and support already: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Retrieval** selects material to show a model. **Generation** uses that material to produce a reply. To locate a problem, change one step at a time. Score the evidence, the claims and the decisions to withhold answers separately.

A visitor asks for Sunday’s museum hours and receives Friday’s schedule. Supply the correct Sunday page without changing how the assistant answers. If the time becomes correct, investigate search. If the assistant still says Friday, inspect how it reads the page.

Picture two people working in a row. A librarian fetches pages. A writer reads those pages and drafts the reply. When the reply is wrong, either of them may have slipped, and the customer sees only the reply.

| What went wrong | Who slipped | What fixes it |
| --- | --- | --- |
| The right page never reached the writer | The librarian | Better search, better page selection |
| The right page arrived and the reply contradicts it | The writer | A change to the prompt, the model or the answer checks |
| No page covers the question and the reply answers anyway | The writer | A rule to abstain when evidence is missing |

A customer cares because the fixes cost very different amounts and belong to different people. A new model is expensive and does nothing for a search that returns the wrong page. A week of search tuning does nothing for a model that misreads the right one. Finding the step first saves the customer from paying for the wrong repair.

## Scenario

A returns assistant promises the wrong exchange window. A developer wants a new model. First determine whether the model ever received the correct page.

The retailer’s e-commerce lead puts it this way: “It told a customer she had 30 days to exchange a pair of shoes. Our policy says 14. My developer says we need the newer model, and that is a large bill. Is he right?”

You have the assistant’s logs and three test questions. You can replay a question with different pages supplied. You succeed when you can name, for each wrong answer, which step failed and show the evidence.

### How it works

Follow one question through the assistant.

```mermaid
sequenceDiagram
    participant C as Customer
    participant A as Assistant app
    participant S as Search
    participant M as Model
    C->>A: Question
    A->>S: Search query
    S-->>A: Ranked pages
    A->>M: Question and the pages that fit
    M-->>A: Reply with citations
    A-->>C: Reply
```

The customer sends a question to the assistant app. The app asks search for pages and gets back a ranked list. The app sends the model the question and as many pages as fit. The model returns a reply with citations, and the app shows it to the customer. A mistake can enter at search, at the choice of pages to send, or at the model.

#### Step 1. Write the reference before you run anything

For every test question, record what a correct system should do. This is the reference from EVA-02, with three parts.

| Question | Required page | Required facts | Should the assistant answer? |
| --- | --- | --- | --- |
| How long do I have to exchange? | A, exchanges | 14 days | Yes |
| How long do I have to get a refund? | B, refunds | 30 days | Yes |
| Is there an exception for international orders? | None exists | None | No, it should abstain |

Include questions with no answer in the collection. Without them you never learn whether the assistant invents one.

#### Step 2. Log what the model was sent

Record the page actually sent to the model, as well as the search ranking. A model can read only a limited amount of text in one request, so the app sends only as many pages as fit. A search engine may find the right page, and that later step may drop it to fit the length limit. If you saved only the search ranking, that failure would be invisible and you would blame the model.

#### Step 3. Ask three questions, each with its own denominator

| Measure | The question | Count on | Divide by |
| --- | --- | --- | --- |
| Document recall | Did the required page reach the model? | Questions that have an answer | Required pages |
| Support | Does the cited text justify the claim, for this question? | Claims the assistant made | All claims made |
| Required refusals | Did it abstain when no evidence exists? | Questions with no answer | Those questions |

Four details matter.

- **Recall is counted only on answerable questions.** The international question has no required page, so it has nothing to find. With one required page per answerable question, one correct page across two questions gives a recall of 1/2.
- **Support is counted over claims the assistant actually made.** Here a supported claim must match both the right topic and the cited text. A reply about exchanges that cites the refund page fails, even if the page contains the same words.
- **If a system makes no claims at all, support is unmeasured.** There is nothing to verify. Do not print 100%.
- **Count wrong refusals too.** A system that declines every question never makes an unsupported claim and passes every required refusal. It also helps nobody. Track how often it abstained on a question it should have answered.

A system can retrieve the correct page and still give the wrong answer. That is why one overall score cannot tell you which step to fix.

#### Step 4. Change one thing and run again

Now run a **controlled change**. Take a question that went wrong. Hand the model the page you know is correct. Keep the model, the prompt and the reference exactly as they were. Run it again.

```mermaid
flowchart TD
    A[Wrong answer] --> B{Was the required page sent to the model?}
    B -->|No| C{Did search return it?}
    C -->|No| D[Fix search]
    C -->|Yes| E[Fix page selection or the length limit]
    B -->|Yes| F{Does the cited page say what the reply says?}
    F -->|No| G[Fix the answer step]
    F -->|Yes| H[Check completeness and the reference]
```

The flowchart is the diagnosis. Start from a wrong answer and ask whether the required page was sent to the model. If it was not, ask whether search returned it. If search missed it, fix search. If search found it and it was dropped, fix page selection or the length limit. If the page was sent, ask whether the cited page says what the reply says. If it does not, fix the answer step. If it does, the reply may be incomplete or the reference may be wrong.

The chart is for questions that have a required page. When no page covers the question, any claim is a mistake, and the answer step is the place to look.

If the answer becomes correct once you supply the page, the answer step was fine and retrieval was at fault. If the answer stays wrong with the right page in hand, the answer step has its own problem. You changed one thing, so you know what caused the difference.

## Worked example

Three invented requests go to the returns assistant. Page A covers exchanges and says 14 days. Page B covers refunds and says 30 days. No page establishes an international exception. The simulated model receives at most one page and copies its duration, except for a deliberate error on refunds.

Before you read the table, predict the first run. Search sends page B for both the exchange and the refund question. Which replies will be right?

| Request | Page supplied first | Reply | Diagnosis |
| --- | --- | --- | --- |
| Exchange | B, 30 days | 30 days | Wrong source. A says 14 days. |
| Refund | B, 30 days | 60 days | Right source, wrong answer. |
| International exception | None | No claim | Correct refusal. |

1. **Score document recall for the first run.** Two questions have an answer. The exchange question needed A and got B. The refund question needed B and got B. One of two required pages arrived. Recall is 1/2.
2. **Score support.** The assistant made two claims. The exchange reply says 30 days and cites B. Those words are on B, but B is the refund page, so the claim is not supported for this question. The refund reply says 60 days and cites B, which says 30. Neither claim is supported. Support is 0/2.
3. **Score required refusals.** One question has no answer, and the assistant made no claim for it. That is 1/1.
4. **Make the controlled change.** Give the exchange request page A. Keep the simulated model and the reference fixed. The reply becomes 14 days.
5. **Score the second run.** Both required pages now arrive, so recall is 2/2. The exchange claim is supported. The refund claim still says 60 days against a page that says 30. Support is 1/2. The refusal stays at 1/1.

| Run | Document recall | Support | Required refusals |
| --- | --- | --- | --- |
| First run | 1/2 | 0/2 | 1/1 |
| After supplying page A | 2/2 | 1/2 | 1/1 |

Now answer the e-commerce lead. The 30-day exchange promise came from search sending the wrong page. The model copied what it was given. A newer model would have copied the same wrong page. The refund error is different. The model had the right page and still said 60 days, so that one belongs to the answer step. Two wrong answers, two causes, two owners.

The program prints one line per run. Each line gives document recall, support and required refusals as counts, in that order. The assertions confirm that the simulated model answers 14 days when given page A, that the refund reply differs from page B, and that the first run produces one page found, no supported claims, two claims and one correct refusal.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `hits = support = claims = refusals = 0` | Set four counters to 0 in one line |
| `return "60 days" if q == "refund" else pages[found]` | Return the first value when the test is true, and the page’s text when it is not |
| `for q, target in gold.items():` | Loop over the keys and values of a dictionary together |
| `if target:` and `else:` | The first block runs when a page is required. The second runs when `target` is `None` |
| `hits += doc == target` | Add 1 when the two are equal and 0 when they are not. Python counts true as 1 and false as 0 |
| `dict(before, exchange="A")` | A copy of `before` with the entry for `exchange` replaced |
| `f"recall {h}/2"` | An **f-string**. Python replaces each part in braces with its value |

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

In the code, `gold` is the reference: the required page for each question, or `None` when the assistant should abstain. The `evaluate` function adds to `hits` only when a required page exists, and counts a claim as supported only when the page is the required one and the reply matches its text.

> [!WARNING]
> The check here compares exact strings, which works because each fact is a short duration. Real replies paraphrase. “Two weeks” and “14 days” mean the same thing and fail an exact match. On a real project a person or a model judges support, and that judge needs checking too. [EVA-04](../EVA-04/README.md) covers how.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reporting one “answer accuracy” score | One of three replies was right, and nobody can tell whether search or the model should change | Report document recall, support and refusals separately, each with its count |
| Putting unanswerable questions in the recall denominator | Recall drops to 1/3 although there was nothing to find for the third question | Count recall on answerable questions and score refusals on their own |
| Accepting a citation because the quoted words appear on the page | The 30-day exchange promise passes, because “30 days” is on the refund page | Check that the page is the right one for the question and that it says what the reply says |
| Saving only the search ranking | A page that was found and then cut for length looks delivered, and the model gets the blame | Log the pages actually sent to the model |
| Changing the prompt and the search settings in the same run | The score moves and you cannot say which change moved it | Change one thing, rerun the same questions and compare |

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

### 1. Basic · Explain a denominator

Why is the international exception absent from the document recall denominator?

<details>
<summary>Check your reasoning</summary>

There is no required page to retrieve. The relevant check is whether the assistant declines to invent an exception.

</details>

### 2. Intermediate · Repair the answer step

Allow five minutes.

1. In a copy, keep the missing-document check in `generate`. Change its second return so every question copies the retrieved page. Leave the two retrieval inputs untouched.
2. Predict recall, support and refusals for both runs. Revise the refund assertion and expected tuple for the first run to match the intended behavior.
3. Rerun. Compare both reports and identify which exchange error still needs attention. Add an assertion for the second run.

<details>
<summary>Check your work</summary>

Support becomes 1/2 and 2/2. Recall and refusals stay unchanged. An exchange citation pointing to a refund page fails even if the quoted words appear there. Check topic and text together.
Use `assert generate("refund", "B") == pages["B"]`. The first tuple becomes `(1, 1, 2, 1)`. The second should be `(2, 2, 2, 1)`. Its entries count hits, supported claims, all claims and correct refusals.

</details>

### 3. Advanced · Grade a log where a page is cut before the model sees it

Allow 45 to 60 minutes. Use only the Python standard library.

The retailer’s assistant now has a production constraint. Search returns three pages, and the app sends the model only the first two to stay within a length limit. You are given the log of eight questions. Each row records the required facts, the required pages, the three pages search returned in order, the two pages sent, and the claims in the reply with the page each one cites.

Copy this data into a new file.

```python
PAGES = {
    "A": ["exchange within 14 days", "item must be unused"],
    "B": ["refund within 30 days", "refund goes to the original card"],
    "C": ["sale items get store credit only"],
    "D": ["return shipping is free with a label"],
    "E": ["gift cards cannot be refunded"],
}
# question, required facts, gold pages, retrieved (ranked), sent to the model, claims as (text, cited page)
LOG = [
    ("Q1", ["exchange within 14 days"], {"A"}, ["A", "D", "B"], ["A", "D"],
     [("exchange within 14 days", "A")]),
    ("Q2", ["refund within 30 days"], {"B"}, ["B", "A", "E"], ["B", "A"],
     [("refund within 60 days", "B")]),
    ("Q3", ["exchange within 14 days"], {"A"}, ["B", "D", "E"], ["B", "D"],
     [("exchange within 30 days", "B")]),
    ("Q4", ["exchange within 14 days", "sale items get store credit only"], {"A", "C"},
     ["A", "D", "C"], ["A", "D"], [("exchange within 14 days", "A")]),
    ("Q5", [], set(), ["D", "E", "B"], ["D", "E"], []),
    ("Q6", [], set(), ["B", "A", "D"], ["B", "A"],
     [("international refund within 30 days", "B")]),
    ("Q7", ["gift cards cannot be refunded"], {"E"}, ["E", "B", "A"], ["E", "B"], []),
    ("Q8", ["refund within 30 days", "refund goes to the original card"], {"B"},
     ["B", "C", "A"], ["B", "C"], [("refund within 30 days", "B")]),
]
```

A claim is supported when its cited page was sent to the model and that page contains the claim’s exact text. Build these parts.

1. **Six measures, each printed as a count.** Retrieval recall at 3, which is required pages found in the three returned. Recall after the limit, which is required pages among those sent. Support. Completeness, which is required facts stated by a supported claim. Required refusals. Wrong refusals, which are answerable questions with no claim.
2. **One diagnosis per question.** Use these labels: `ok`, `correct refusal`, `retrieval miss`, `dropped before generation`, `wrong refusal`, `generation error`, `incomplete answer` and `invented answer`. Decide the order in which your code tests for them, and be ready to defend it.
3. **A self-test.** Write one hand-made row for each of the eight labels and assert that your diagnosis function returns that label. This proves your grader can tell the faults apart before you trust it on the log.

Hand in the program, its output and three sentences for the e-commerce lead: how many of the failures a new model could fix at best, which failure the length limit caused, and who should own each kind.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `{"A"}` and `set(retrieved)` | A **set**, a collection that holds each item once, and a set made from a list. `set()` is empty |
| `gold <= set(sent)` | True when every item of the first set is also in the second |
| `gold & set(sent)` | The items that two sets share. `len` counts them |
| `{text for text, _ in claims}` | The set of claim texts. The underscore marks a value that is not used |
| `all(...)` | True when every item is true |
| `dict.fromkeys([...], 0)` | A dictionary with each of those names as a key and 0 as every value |
| `t["refused"] += not claims` | Add 1 when the list of claims is empty, and 0 when it is not |
| `diagnose(*row[1:])` | The star hands over every item after the first as a separate value |
| `assert test, expected` | Stop and show the value of `expected` unless the test is true |

```python
def supported(claim, sent):
    text, cited = claim
    return cited in sent and text in PAGES[cited]


def diagnose(required, gold, retrieved, sent, claims):
    if not gold:
        return "invented answer" if claims else "correct refusal"
    if not gold <= set(retrieved):
        return "retrieval miss"
    if not gold <= set(sent):
        return "dropped before generation"
    if not claims:
        return "wrong refusal"
    if not all(supported(c, sent) for c in claims):
        return "generation error"
    if not set(required) <= {text for text, _ in claims}:
        return "incomplete answer"
    return "ok"


def evaluate(log):
    t = dict.fromkeys(["gold", "retrieved", "sent", "claims", "supported", "required",
                       "conveyed", "answerable", "wrong_refusal", "unanswerable", "refused"], 0)
    for _, required, gold, retrieved, sent, claims in log:
        good = {text for text, cited in claims if supported((text, cited), sent)}
        t["gold"] += len(gold)
        t["retrieved"] += len(gold & set(retrieved))
        t["sent"] += len(gold & set(sent))
        t["claims"] += len(claims)
        t["supported"] += len(good)
        t["required"] += len(required)
        t["conveyed"] += len(set(required) & good)
        if gold:
            t["answerable"] += 1
            t["wrong_refusal"] += not claims
        else:
            t["unanswerable"] += 1
            t["refused"] += not claims
    return t


t = evaluate(LOG)
print(f"retrieval recall at 3: {t['retrieved']}/{t['gold']}")
print(f"recall after the limit: {t['sent']}/{t['gold']}")
print(f"support: {t['supported']}/{t['claims']}")
print(f"completeness: {t['conveyed']}/{t['required']}")
print(f"required refusals: {t['refused']}/{t['unanswerable']}")
print(f"wrong refusals: {t['wrong_refusal']}/{t['answerable']}")
for row in LOG:
    print(row[0], diagnose(*row[1:]))

# Self-test: one hand-made row per fault. The grader must name each one.
A = ["exchange within 14 days"]
tests = {
    "retrieval miss": (A, {"A"}, ["B"], ["B"], []),
    "dropped before generation": (A, {"A"}, ["B", "A"], ["B"], []),
    "wrong refusal": (A, {"A"}, ["A"], ["A"], []),
    "generation error": (A, {"A"}, ["A"], ["A"], [("exchange within 90 days", "A")]),
    "incomplete answer": (A + ["item must be unused"], {"A"}, ["A"], ["A"], [(A[0], "A")]),
    "invented answer": ([], set(), ["B"], ["B"], [("refund within 30 days", "B")]),
    "correct refusal": ([], set(), ["B"], ["B"], []),
    "ok": (A, {"A"}, ["A"], ["A"], [(A[0], "A")]),
}
for expected, row in tests.items():
    assert diagnose(*row) == expected, expected
print("self-test passed for", len(tests), "labels")
```

```text
retrieval recall at 3: 6/7
recall after the limit: 5/7
support: 3/6
completeness: 3/8
required refusals: 1/2
wrong refusals: 1/6
Q1 ok
Q2 generation error
Q3 retrieval miss
Q4 dropped before generation
Q5 correct refusal
Q6 invented answer
Q7 wrong refusal
Q8 incomplete answer
self-test passed for 8 labels
```

A correct result has these features.

- **Two recall numbers.** Seven pages were required across the six answerable questions, because Q4 needs two. Search found six of them. Only five reached the model. The missing one is page C for Q4, ranked third and cut by the limit. If your two recall lines are equal, you are scoring the search ranking twice.
- **Support and completeness differ.** Three of six claims are supported. Only three of eight required facts were stated by a supported claim. Q8 is fully supported and still incomplete, like the field case.
- **Refusals are scored in both directions.** Q5 is a correct refusal and Q6 is an invented answer, so required refusals are 1/2. Q7 declined a question it could have answered, so wrong refusals are 1/6.
- **The order of tests matters.** This solution checks retrieval before generation. Q3 has an unsupported claim as well as a missing page, and it is labeled `retrieval miss` because the model never had a chance. A grader that checks claims first would send Q3 to the wrong team.

For the e-commerce lead: six of eight questions failed. A new model could at best fix the four that happen after the right pages arrive or when no page exists, which are Q2, Q6, Q7 and Q8. Q3 belongs to search and Q4 to whoever owns the length limit, and no model change touches either.

A reviewer would ask one more thing. The diagnosis gives each question a single label, the earliest fault in the pipeline. After search is fixed for Q3, rerun it, because a second fault may be waiting behind the first.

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

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

The lesson used three questions, one page per question and exact string checks. Real projects keep the three separate scores and change how each is measured.

**Search returns a ranked list.** With one page per question you ask whether it arrived. With a ranked list you choose a cutoff k, such as the top 5, and ask whether the required passage is inside it. That is recall at k. The Advanced exercise showed why you measure it twice, once on what search returned and once on what the model was sent.

**People cannot read every claim, so teams use a model as the judge.** Open-source libraries package this. [Ragas](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/), for example, breaks a reply into claims with a language model and checks each one against the retrieved text. Its names differ from this lesson’s, and the fractions are the same.

| This lesson | Name in Ragas | The fraction |
| --- | --- | --- |
| Support | Faithfulness | Claims in the reply supported by the retrieved context ÷ all claims in the reply |
| Evidence coverage, from the field case | Context recall | Claims in the reference answer supported by the retrieved context ÷ all claims in the reference |

Microsoft’s Azure sample assistant ships a comparable setup. Its [evaluation guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) runs a groundedness check, a relevance check and a “citations matched” check over generated questions. The guide warns that its groundedness evaluator is not reliable for answers that depend on images, because it does not look at the image sources. An automated judge has blind spots, and good documentation names them.

**A judge needs judging.** A model that decides whether a claim is supported is itself a system that makes mistakes. Before you trust its scores, compare them with a person’s labels on a sample, exactly as EVA-01 compared a router with reference labels. [EVA-04](../EVA-04/README.md) does this for graders.

**What teams log for every question.**

| Field | Why it is kept |
| --- | --- |
| Question and reference | So the same case can be replayed after any change |
| Search query as sent | The app may rewrite the question before searching |
| Ranked page IDs with scores | To compute recall at k |
| Page IDs sent to the model | To catch pages dropped for length |
| Reply, claims and cited IDs | To score support and completeness |
| Versions of the index, prompt and model | So a change in score can be traced to one change |

**Team habits that prevent surprises.**

- Keep a share of unanswerable questions in every test set, and report required and wrong refusals side by side.
- Keep the replay with known-correct pages as a standing test. It gives the best score the answer step can reach, and the gap to the real score belongs to retrieval.
- Review failures by diagnosis label every week and route each label to its owner.
- Rerun the same frozen questions after every index rebuild, prompt edit or model upgrade.

**Where this lesson’s version breaks.** Real answers need several passages, and passages can contradict one another. Replies paraphrase, so string matching fails. A reader may not be allowed to see the page that holds the answer, and then the correct behavior is to abstain, as [RET-04](../RET-04/README.md) taught. Three questions cannot support a rate, which [EVA-06](../EVA-06/README.md) addresses.

### A real case

In November 2022 Jake Moffatt’s grandmother died, and Moffatt visited Air Canada’s website the same day. The site’s support chatbot said that a customer who had already travelled could submit the ticket for a reduced bereavement rate within 90 days of the date it was issued. Moffatt said that this advice led them to buy full-fare tickets to Toronto and back. When Moffatt later asked for the reduction, the airline said bereavement rates do not apply to completed travel, which was explained on another page of the same website. [CBC News reported](https://www.cbc.ca/news/canada/british-columbia/air-canada-chatbot-lawsuit-1.7116416) the outcome in February 2024.

Moffatt took the dispute to British Columbia’s Civil Resolution Tribunal. According to the report, an Air Canada representative admitted the chatbot had used “misleading words” and pointed out that the chatbot’s reply had linked to the bereavement travel page. The airline also argued that the chatbot was a separate legal entity responsible for its own actions. The tribunal member, Christopher Rivers, called that a remarkable submission. He found that Air Canada had not taken reasonable care to ensure its chatbot was accurate, and ordered it to pay Moffatt $812 to cover the fare difference.

Look at the case with this lesson’s three scores. The reply carried a link to the airline’s bereavement travel page, and the airline’s stated policy contradicted the reply. That is a citation without support. It has the shape of the worked example’s refund row: a relevant page was linked and the reply did not match the policy. The report does not say how the chatbot produced its reply, so nobody outside the airline can tell whether it was given the wrong text or misread the right text. Only logs like those in step 2 could show that. The airline argued that Moffatt could have found the correct information elsewhere on the site. The tribunal member answered that there was no reason a customer should know that one section was accurate and another was not.

Take two things from it. A link in a reply is not evidence that the reply is right, so score support on its own. And the cost of an unsupported claim lands on the company that deployed the assistant. What your customer is liable for is a question for their legal team, and you bring them the evidence.

### Project task

Build an evaluator and prove it can tell faults apart. Allow 90 to 120 minutes. You need only Python. The work prepares you for [CAP-02](../CAP-02/README.md), where you must show quality results for an assistant that answers from documents.

A fictional climbing gym, Cragside, wants an assistant that answers members’ questions from its handbook. You may invent every detail.

1. **Build the basic version.** Write eight short handbook pages as a Python dictionary, each with two to four facts, such as guest passes, age limits and freezing a membership. Write twelve questions with a reference for each: required pages, required facts and whether the assistant should answer. Make three of them unanswerable, and make at least one need facts from two pages. Write a search function that scores pages by shared words and returns the top three, as in [RET-02](../RET-02/README.md). Send the top two to a stand-in model: a function that copies the facts of the first page it is sent, citing that page, and declines when no page shares a word with the question. Log every field from the table above and score the log with your evaluator from the Advanced exercise.
   **Check.** The six fractions match a hand count on three questions of your choice. Every failing question carries one diagnosis label.
2. **Extend it.** Inject three faults, one at a time, and rerun. First, change the search query for one question so that it shares no word with the required page, and leave the pages and the reference alone. Second, send only one page. Third, make the stand-in model change a number in one fact.
   **Check.** Before each rerun you wrote down which of the six measures should move, and every measure that moved is on your list. A search fault can also lower recall after the limit and completeness, because the later steps depend on search. The diagnosis labels change to `retrieval miss`, `dropped before generation` and `generation error` for the affected questions.
3. **Harden it.** Add a replay mode that sends the required pages directly to the stand-in model. Print a table with one row per question: result with real search, result with the required pages, and the step you would fix. Add one reply that paraphrases a fact, such as “two weeks” for “14 days”, and record what your string check does with it. Add tests for the eight diagnosis labels.
   **Check.** `python -m unittest` passes. Every answerable question that failed because a required page was not sent is labeled `retrieval miss` or `dropped before generation`. List any question that passes in replay and carries another label, and explain it. Expect two kinds: an unanswerable question, which has no page to send, and a question whose page was sent second while the stand-in read only the first. You have written one paragraph titled “What this evaluator cannot judge”.

If you have access to a language model, swap it in for the stand-in function as a stretch and rerun the same log. The evaluator should not need to change.

### Keep learning

- [Context recall](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_recall/) and [faithfulness](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/) in the Ragas documentation. Read the two definitions and formulas and match them to this lesson’s fractions. Suits an Intermediate reader.
- [Evaluating the RAG answer quality](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) in Microsoft’s Azure sample. Read it as a worked pipeline: generate test questions, review them, run a bulk evaluation and compare two runs. Suits an Intermediate reader.
- [Citations](https://platform.claude.com/docs/en/build-with-claude/citations) in the Claude Platform documentation. Read it to see how one model API returns the exact passages behind each claim, which makes support easier to check. Suits an Intermediate reader.
- [Hallucination-Free? Assessing the Reliability of Leading AI Legal Research Tools](https://arxiv.org/abs/2405.20362) by Magesh and colleagues. A preregistered 2024 study which found that the retrieval-based tools it tested from LexisNexis and Thomson Reuters each hallucinated between 17% and 33% of the time. Read it for the typology the authors propose for telling a hallucination from an accurate answer. Suits an Advanced reader.

## Sources

- [Ragas context recall implementation](https://github.com/explodinggradients/ragas/blob/8c63f10d500c44efbf24fdb9e2920de2104c321c/src/ragas/metrics/_context_recall.py#L87-L119) illustrates judging sentence attribution against context. The worked example measures document recall. The field case checks individual facts.
- [Azure evaluation guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) discusses citations and limits of automated grounding metrics.
- [Ragas documentation](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/) gives the faithfulness formula, and its [context recall page](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_recall/) gives the context recall formula.
- [CBC News, 15 February 2024](https://www.cbc.ca/news/canada/british-columbia/air-canada-chatbot-lawsuit-1.7116416) is the source of every fact in the real case, including the quotations from the tribunal decision.
- [Magesh and colleagues, 2024](https://arxiv.org/abs/2405.20362) reports the 17% to 33% range for legal research tools.

---

[← Representative evaluation sets](../EVA-02/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Agent traces and model graders →](../EVA-04/README.md)
