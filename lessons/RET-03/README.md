# RET-03 · Hybrid search and reranking

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 3 of 7

**50 minutes** · Intermediate · Builds on [RET-02](../RET-02/README.md)

**Goal.** Calculate how many required pages reach the screen after combining and reordering search results.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

RET-02 left you with two rankings that disagree. This lesson turns them into one. Every company, page and score here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). The examples need Python 3.10 or later and no network.

**You should be able to**

- Explain why word matching finds an exact code and vector search finds a paraphrase. [RET-02](../RET-02/README.md#key-idea) teaches both.
- Add two fractions such as 1/3 and 1/4, and compare the result with 2/5. [Adding Fractions](https://www.mathsisfun.com/fractions_addition.html) at Math is Fun covers it.
- Read a short Python program that uses dictionaries and a `for` loop. [ENG-02](../ENG-02/README.md#worked-example) teaches both, and section 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) has more on dictionaries. Other Python is explained here before each program.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Hybrid search.** Running a word search and a vector search for the same question and combining the results. New in this lesson.
- **Fusion.** Merging several ordered lists into one. New in this lesson.
- **Reciprocal rank fusion.** A way to merge lists that gives each page points for its position in every list and adds them up. New in this lesson.
- **Reranking.** Scoring the best few results a second time with a slower, more careful method, then reordering them. New in this lesson.
- **Shortlist.** The small set of results passed to the reranking step. Some teams call it the candidate pool. New in this lesson.
- **Cross-encoder.** A model that reads the question and one page together and returns a score for how well they match. New in this lesson.
- **Recall at k.** Of the pages an answer needs, the share that appears in the first k results. New in this lesson.
- **Latency.** The time between sending a request and receiving the reply.

**Ready check**

<details>
<summary>1. A technician searches for the code X7. Which kind of search is more likely to put the X7 page first, and why?</summary>

Word search. It matches the exact characters. Vector search compares meaning, so pages about similar faults can score higher than the one with the right code. If that was unfamiliar, reread the [key idea in RET-02](../RET-02/README.md#key-idea).

</details>

<details>
<summary>2. What is 1/3 + 1/4, and is it more or less than 2/5?</summary>

7/12, which is about 0.58. It is more than 2/5, which is 0.40. You will add fractions like these to rank pages. If it took a while, read [Adding Fractions](https://www.mathsisfun.com/fractions_addition.html) first.

</details>

**Pick your path.** New to combined search: read in order. Have used reciprocal rank fusion: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Fusion** combines several ordered lists into one. **Reranking** evaluates the strongest candidates again, usually with a more expensive comparison. The number of candidates allowed into the second step limits what it can fix.

Imagine two librarians each suggesting three books. A reviewer can choose the best two from a pile of four finalists. If a necessary atlas was left out of that pile, even a perfect reviewer cannot select it.

The librarians are your two searches. One matches words, so it is called word search or **term search**. The other compares meaning, and it is called vector search. Asking both is called **hybrid search**. The pile of finalists is the **shortlist**. The reviewer is the reranker, who reads each finalist properly and takes longer over it.

| Step | What it does | Speed | What it can fix | What it cannot fix |
| --- | --- | --- | --- | --- |
| Two searches | Each ranks the whole collection its own way | Fast | A page that only one method would find | A page neither method finds |
| Fusion | Merges the two lists by position | Almost free | Having to choose one method | A good page buried low in both lists |
| Reranking | Reads each shortlisted page with the question | Slow, one comparison per page | A good page in the wrong place on the shortlist | A page that is not on the shortlist |

A customer cares because people look at the first few results and stop. An assistant is stricter still: the model reads only the passages it is handed. A page in fourth place on a screen that shows three might as well not exist. So this lesson keeps asking one question at every step. Are the pages the answer needs still here?

## Scenario

A parts supplier gets recurring questions about seal replacement and motor resets. Each question needs two manual pages. The interface can display only three results. Determine whether combining search methods helps.

The support manager says: "For a seal, the fitter needs the page with the part number and the page with the fitting steps. If one is missing he rings us. We have paid for two search engines. Show me whether using both gets both pages on the screen." You succeed when you can state, for each question, how many of the two required pages reach the first three places, before and after each step.

In this lesson each result is one page, stored as one passage. Pages are named with single letters so you can work by hand.

### How it works

```mermaid
flowchart LR
    A[Term ranks] --> C[Fuse positions]
    B[Vector ranks] --> C
    C --> D[Keep four]
    D --> E[Rerank pairs]
    E --> F[Measure top three]
```

The diagram shows two ranked lists arriving from the word search and the vector search. Their positions are fused into one list. The first four pages of that list form the shortlist. The reranker scores each of the four together with the question and reorders them. You then measure how many required pages are in the top three.

#### Step 1. See why you cannot add the scores

The obvious idea is to add the two scores for each page. It fails because the scores use different scales. A word search score can be any positive number. A cosine similarity is at most 1. Here are three fictional pages.

| Page | Word score | Cosine similarity | Sum |
| --- | --- | --- | --- |
| T | 14.2 | 0.20 | 14.40 |
| U | 9.0 | 0.95 | 9.95 |
| V | 8.8 | 0.97 | 9.77 |

The sum puts T first, although vector search thinks T is nearly irrelevant. The order T, U, V is just the word search order. The vector score is too small to change anything. It is like adding a price in cents to a price in dollars.

#### Step 2. Give points for position

Positions have the same scale in every list. First place is first place. **Reciprocal rank fusion**, or RRF, awards a page `1 / (k + rank)` for each list containing it. Ranks start at one. You add up a page’s points from every list. A page missing from a list earns zero from that list.

The constant `k` softens the advantage of high ranks. With `k = 2`, first place earns 1/3 and second place earns 1/4. A page ranked second by both engines therefore earns 1/2 and beats a page that appears first in only one list.

> [!NOTE]
> Two different numbers are called k. In "top k" and "recall at k" it is how many results you keep. In the RRF formula it is a constant inside a fraction. This lesson says "the constant" for the second one.

The size of the constant decides how much first place matters.

| Constant | Points for 1st | Points for 2nd | Points for 10th | 1st compared with 10th |
| --- | --- | --- | --- | --- |
| 2 | 0.3333 | 0.2500 | 0.0833 | 4 times as much |
| 60 | 0.0164 | 0.0161 | 0.0143 | 1.15 times as much |

With a constant of 2, one first place (0.3333) beats two tenth places (0.1667). With 60, two tenth places (0.0286) beat one first place (0.0164). A large constant means "agreement between the lists matters most". Many search products use 60. This lesson uses 2 so that the fractions stay small.

Rewarding agreement has a cost. It can bury a rare but exact match. A page that only the word search finds, because it holds the exact part number, starts with points from one list. Pages that are mediocre in both lists can pass it.

#### Step 3. Keep a shortlist and read it properly

Now take the first few pages of the fused list and score them again with a better method. A **cross-encoder** is one way to rerank. It processes the query and each candidate together so the meaning of a passage can depend on the question.

Compare it with the embedding model from RET-02.

| | Embedding model | Cross-encoder |
| --- | --- | --- |
| What it reads | One text at a time | The question and one page together |
| When it reads the pages | Once, ahead of time | Again for every question |
| What it returns | A vector, compared later | A score for this pair |
| Cost of searching a million pages | One vector comparison per page, or fewer with an index | A million model runs, which is far too slow |

The embedding model must sum up a page before it knows what anyone will ask. The cross-encoder knows the question, so it can notice that a page about seals covers the wrong pump. Every additional candidate requires another comparison. That is why it sees a shortlist and never the whole collection.

The second scorer can improve ordering within its shortlist. Pages absent from that shortlist cannot be recovered. The share of required pages on the shortlist is therefore a **ceiling** for the final result.

#### Step 4. Measure what reaches the screen

**Recall at three** is the fraction of all required pages found in the first three results. If a question needs two pages and one is in the top three, recall at three is 1/2. To measure it, somebody who knows the work must write down the required pages for each test question before looking at any ranking.

The size of the shortlist is a choice between recall and time. These fictional numbers show the usual shape. The first stage takes 40 ms and each reranked page adds 6 ms.

| Shortlist size | Recall at 3 | Time per question |
| --- | --- | --- |
| 3 | 55% | 58 ms |
| 5 | 70% | 70 ms |
| 10 | 84% | 100 ms |
| 20 | 90% | 160 ms |
| 40 | 91% | 280 ms |

```mermaid
xychart-beta
    title "Fictional effect of shortlist size"
    x-axis "Pages on the shortlist" [3, 5, 10, 20, 40]
    y-axis "Recall at 3 in percent" 0 --> 100
    line [55, 70, 84, 90, 91]
```

The chart plots the recall column. It rises quickly from 55% with 3 pages to 84% with 10, then flattens. Going from 20 to 40 pages gains one point and costs 120 ms more. If the customer allows 120 ms, the best row is 10 pages.

## Worked example

The constant is 2, ties are broken by page letter, the shortlist holds four pages and the screen shows three. Before you read on, look at the two lists for the seal question and predict which required page is in more danger, A or B.

**The seal question.** Term search returns A, C, D, E. Vector search returns B, C, D, E. Pages A and B are required.

1. **Score each page.** Go through both lists and add the points.

| Page | Term place | Vector place | Points | Total |
| --- | --- | --- | --- | --- |
| A | 1 | none | 1/3 + 0 | 1/3 ≈ 0.333 |
| B | none | 1 | 0 + 1/3 | 1/3 ≈ 0.333 |
| C | 2 | 2 | 1/4 + 1/4 | 1/2 = 0.500 |
| D | 3 | 3 | 1/5 + 1/5 | 2/5 = 0.400 |
| E | 4 | 4 | 1/6 + 1/6 | 1/3 ≈ 0.333 |

2. **Sort.** C leads, then D. A, B and E tie at 1/3 and go in letter order. The fused order is C, D, A, B, E. The first three pages include only A from the required pair, so recall at three is 1/2. Each engine alone also scored 1/2. Fusion has not helped yet, because C and D gained from agreement.
3. **Rerank the top four.** The shortlist is C, D, A, B. Its simulated preference puts them in order A, B, C, D. A and B now both reach the screen, raising recall to 2/2.

B was the page in danger. It took the last place on the shortlist, and only the letter order put it ahead of E. The two required pages were each found by one engine and missed by the other. That is exactly the case where hybrid search is useful and agreement works against you.

**The motor question.** Term search returns E, G, H, I. Vector search returns F, G, H, I. Pages E and F are required. The totals are G 1/2, H 2/5, and E, F and I at 1/3 each. The fused order is G, H, E, F, I. The first three hold E only, so recall is 1/2. The shortlist G, H, E, F contains both required pages. The simulated preference is F, E, H, G, I, so the final order is F, E, H, G and recall is 2/2.

```mermaid
sequenceDiagram
    participant U as Fitter
    participant S as Search service
    participant T as Term search
    participant V as Vector search
    participant R as Reranker
    U->>S: How do I replace the seal
    S->>T: Question
    S->>V: Question
    T-->>S: A, C, D, E
    V-->>S: B, C, D, E
    S->>S: Fuse and keep C, D, A, B
    S->>R: Question with each of the four pages
    R-->>S: A, B, C, D
    S-->>U: Show A, B, C
```

The diagram follows the seal question. The search service sends it to both engines and receives two lists. It fuses them itself and keeps four pages. It sends the question with each of those four pages to the reranker, which returns them in a new order. The fitter sees the first three, and both required pages are there.

The program checks both questions. Each of its first two lines shows the question, the fused order and the reranked shortlist. The last line gives four average recall scores in this order: term search, vector search, fused results and reranked results. The letters in the `cases` list are the term ranking, the vector ranking, the required pages and the simulated preference. The exercise substitutes a fixed preference order for a real cross-encoder so you can inspect what the second stage can change without running a model. Keep the required-page labels separate from the simulated scoring preferences. A real reranker never sees the labels.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md) explained loops, functions, lists and `enumerate`. These pieces are new.

| Code | What it means |
| --- | --- |
| `"ACDE"` as a ranking | Python can step through a string one character at a time, so four letters can stand for a list of four pages |
| `{"A", "B"}` | A **set**, a collection that holds each item once and in no particular order |
| `for name, terms, vector, gold, preference in cases` | Unpack the five values of each case into five names |
| `points.get(page, 0) + 1 / (2 + r)` | The points so far, or 0 if the page is new, plus the points for this position |
| `sorted(points, key=lambda p: (-points[p], p))` | Sort the pages. `lambda` is a small function without a name. It says what to sort by: most points first, then the letter |
| `sorted(merged[:4], key=preference.index)` | Take the first four pages and sort them by where each one stands in `preference` |
| `"".join(merged)` | Glue the letters into one string |
| `gold.intersection(order[:3])` | The required pages that are also in the first three |
| `[0.0] * 4` and `totals[i] += x` | Make a list of four zeros, then add `x` to one of them |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Adding a word score to a cosine similarity | The larger scale decides everything and the other search is ignored | Combine positions, or rescale both scores and test the result |
| Judging the reranker without checking the shortlist | You swap models for weeks while the needed page never reaches any of them | Measure recall on the shortlist first. It is the ceiling |
| Assuming fusion always beats both lists | Pages that are average in both lists push out a page that one list had first | Compare fused results with each single list on the same questions |
| Letting copies of one page take several places | The shortlist fills with duplicates and a second required page drops off | Merge copies under one ID within each list before fusion |
| Using the required-page labels inside the scorer | Recall looks perfect in the test and drops with real questions | Keep labels for measuring only, and test on questions nobody tuned for |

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

### 1. Basic · Score a page with a different constant

In the worked example, page C ranked second in both seal lists and page A ranked first in one list. Now set the constant to 60. What does each page earn, and which one ranks higher?

<details>
<summary>Check your reasoning</summary>

C earns 1/62 from each list, so 2/62, about 0.0323. A earns 1/61, about 0.0164, from its only list. C still ranks higher, now by almost two to one. With a constant of 2 it was 0.500 against 0.333, or one and a half to one. The larger constant makes agreement count for even more.

</details>

### 2. Intermediate · Shrink the shortlist

Allow five minutes.

1. Write down the first three letters of each fused ranking. Compare them with the required pages in `gold` and circle each missing page.
2. In a copy, change `merged[:4]` to `merged[:3]`. Predict the sum of final recall across both queries and adjust the first assertion.
3. Run the copy. Compare the new mean with the original and explain whether a more accurate second scorer could restore the missing pages.

<details>
<summary>Check your work</summary>

B and F disappear. Each final list contains one required page, so the recall sum falls to one and the mean to 0.5. If the final score stays perfect, confirm the scorer uses only the shortlist.
The first assertion should now require `totals[-1] == 1`. The four mean scores all become 0.5. No second scorer can restore the pages, because it never receives them.

</details>

### 3. Advanced · Choose a shortlist that fits the time limit

Allow 45 to 60 minutes. Use only the Python standard library.

Marrable Cycles, a fictional bike maker, has a help search for its electric bikes. Some pages were indexed twice, as a PDF and as a web export, and someone has confirmed that the copies match. The screen shows three results. The first stage takes 45 ms, and reranking takes 12 ms per page. An answer must arrive within 120 ms.

Copy this data into a new file.

```python
# Query: term ranking, vector ranking, required pages, and the order the
# second scorer would choose. "B2:web" is a web copy of page B2.
QUERIES = {
    "brake lever feels soft": (
        "B1:pdf B1:web B2:pdf B3:pdf B4:pdf B5:pdf", "B1:web B1:pdf B2:web B6:pdf B3:pdf B7:pdf",
        {"B1", "B6"}, "B1 B6 B2 B3 B4 B5 B7"),
    "error 52 on the display": (
        "E1:pdf E2:pdf E3:pdf E4:pdf E5:pdf E6:pdf", "E2:pdf E3:pdf E7:pdf E8:pdf E4:pdf E9:pdf",
        {"E1", "E7"}, "E1 E7 E2 E3 E4 E8 E5 E6 E9"),
    "battery drains overnight": (
        "D1:pdf D2:pdf D3:pdf D4:pdf D5:pdf D6:pdf", "D3:pdf D1:pdf D7:pdf D2:pdf D8:pdf D5:pdf",
        {"D1", "D5"}, "D1 D5 D3 D2 D7 D4 D8 D6"),
    "fit a child seat": (
        "F1:pdf F2:pdf F3:pdf F4:pdf F5:pdf F6:pdf", "F2:pdf F1:pdf F4:pdf F3:pdf F6:pdf F7:pdf",
        {"F1", "F2"}, "F4 F3 F1 F2 F5 F6 F7"),
}
```

1. **Fuse.** Write `fuse` with a constant of 60 and ties in ID order.
2. **Merge copies.** Within each list, keep the best position of each page, then renumber, as in the field case.
3. **Rerank.** Sort the shortlist by the given preference. A page and its copy have the same preference.
4. **Compare.** With a shortlist of 5, print the mean recall at 3 with copies kept and with copies merged.
5. **Sweep.** With copies merged, try shortlists of 3, 4, 5, 6 and 8. For each, print the mean shortlist recall, the mean final recall at 3, the time and whether it meets the limit.

Hand in the program, its output and a recommendation in three sentences: the shortlist size, the evidence, and the one question that still fails and why.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `item.split(":")[0]` | Cut `B2:web` at the colon and keep the first part, `B2` |
| `list(dict.fromkeys(items))` | Remove repeats and keep the first position of each item |
| `def fuse(*rankings)` | Accept any number of rankings. `fuse(*lists)` hands them over one by one |
| `found & needed` | The items that two sets share |
| `mean = lambda values: ...` | A one-line function with the name `mean` |
| `f"{x:7.3f}"` | Show a number in 7 places with 3 digits after the point |
| `dict(zip(a, b))` | Pair two lists item by item and make a dictionary from the pairs |

In the code and its output, `pool` is the shortlist size. Put the program below the data.

```python
SHOWN, CONSTANT = 3, 60
FIRST_MS, PER_PAGE_MS, BUDGET_MS = 45, 12, 120


def merge_copies(ranking):
    """Keep the best position of each page, then renumber."""
    return list(dict.fromkeys(item.split(":")[0] for item in ranking))


def fuse(*rankings):
    points = {}
    for ranking in rankings:
        for rank, page in enumerate(ranking, 1):
            points[page] = points.get(page, 0) + 1 / (CONSTANT + rank)
    return sorted(points, key=lambda p: (-points[p], p))


def rerank(shortlist, preference):
    order = preference.split()
    return sorted(shortlist, key=lambda item: (order.index(item.split(":")[0]), item))


def recall(results, needed):
    found = {item.split(":")[0] for item in results}
    return len(found & needed) / len(needed)


def run(pool, merge, second_stage=True):
    scores = []
    for terms, vector, needed, preference in QUERIES.values():
        lists = [terms.split(), vector.split()]
        if merge:
            lists = [merge_copies(ranking) for ranking in lists]
        shortlist = fuse(*lists)[:pool]
        final = rerank(shortlist, preference) if second_stage else shortlist
        scores.append((recall(shortlist, needed), recall(final[:SHOWN], needed)))
    return scores


mean = lambda values: sum(values) / len(values)
for merge in (False, True):
    print("pool 5, copies", "merged" if merge else "kept  ", mean([s[1] for s in run(5, merge)]))
print("pool ceiling recall@3 time")
for pool in (3, 4, 5, 6, 8):
    scores = run(pool, True)
    ms = FIRST_MS + PER_PAGE_MS * pool
    print(f"{pool:4} {mean([s[0] for s in scores]):7.3f} {mean([s[1] for s in scores]):8.3f} "
          f"{ms:4} ms", "ok" if ms <= BUDGET_MS else "too slow")
print("per query at pool 6:", dict(zip(QUERIES, run(6, True))))
```

```text
pool 5, copies kept   0.75
pool 5, copies merged 0.875
pool ceiling recall@3 time
   3   0.500    0.500   81 ms ok
   4   0.875    0.750   93 ms ok
   5   1.000    0.875  105 ms ok
   6   1.000    0.875  117 ms ok
   8   1.000    0.875  141 ms too slow
per query at pool 6: {'brake lever feels soft': (1.0, 1.0), 'error 52 on the display': (1.0, 1.0), 'battery drains overnight': (1.0, 1.0), 'fit a child seat': (1.0, 0.5)}
```

A correct result has these features.

- **Copies cost recall.** With copies kept, the five places for the brake question hold B1 twice and B2 twice, so B6 never reaches the reranker. Merging raises the mean from 0.75 to 0.875 with no extra time.
- **The ceiling moves first.** At size 3 only half of the required pages are on the shortlist. The mean ceiling reaches 1.000 at size 5. Beyond that, a longer shortlist adds time and nothing else.
- **Recommend 5.** It gives the best final recall, 0.875, at 105 ms. Size 6 also fits and gains nothing. Size 8 breaks the limit.
- **One question still fails.** For "fit a child seat" the shortlist holds both required pages, and the reranker moves F2 out of the top three. At size 3 the same question scored a full 1.0, because the reranker had nothing to swap in. The fix is a better scorer or a change to that page. A longer shortlist cannot help.

The ceiling can never fall as the shortlist grows, because a longer shortlist contains the shorter one. If yours falls, look for ties that sort differently between runs. A reviewer would add that four questions are far too few to choose a production setting, and that 12 ms is an assumption until someone measures it on the customer’s hardware.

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
   - B. Increase the final scorer’s confidence threshold.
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

Tell the support manager what the numbers showed. Each search engine alone put one of the two required pages on the screen. Merging the lists did not change that. Merging and then rereading the best four put both pages on the screen for both questions.

Ask search operations to time both phases. These simulated preferences favor the required pages. Validate an actual reranker on unseen queries before adoption. The support manager owns the list of test questions and their required pages.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**Fusion is usually a setting.** You will rarely write the formula yourself. Check what the customer’s search product already does.

| Tool, checked December 2026 | How it fuses | Defaults worth knowing |
| --- | --- | --- |
| [Elasticsearch RRF retriever](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion) | Reciprocal rank fusion over two or more searches | The constant, `rank_constant`, is 60. `rank_window_size`, the number of results taken from each search, defaults to the number of results you ask for |
| [Azure AI Search](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking), which Microsoft’s pages now also call Foundry IQ | Reciprocal rank fusion for hybrid queries | Vector queries can be given more or less weight. An optional semantic ranker runs after fusion |
| [pgvector with PostgreSQL](https://github.com/pgvector/pgvector-python/blob/b6eb8e0138d095741fd708b0113f2d68697d3651/examples/hybrid_search/rrf.py) | You write it in SQL. The project’s example is about 20 lines | The example uses 60 and takes 20 results from each search |

Look closely at the window size. If a search returns only its top 10 to the fusion step, a page in eleventh place earns nothing from that list. It is a shortlist limit in another form.

**Where 60 comes from.** The [2009 paper that introduced RRF](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf) fixed the constant at 60 after a pilot. The authors report that 60 was near the best value and that the choice was not critical. Their table shows almost the same quality from 20 to 100. Spend your time on test questions before you tune this number.

**Reranking has a real price.** The [Sentence Transformers guide](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) describes retrieving about 100 candidates and reranking them with a cross-encoder. The [model card for one small open cross-encoder](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2) reports 1,800 documents per second on a V100 graphics card, and 960 for the next size up. At those rates 100 candidates take about 56 ms or 104 ms. On an ordinary processor, expect it to be slower, and time it. Hosted reranking services add a network trip and send the customer’s text to another company, so check that with whoever owns the data.

**Team habits that prevent surprises.**

- Log the list of page IDs after every stage: each search, fusion, shortlist, rerank. Then "why is this page missing?" has a quick answer.
- Report the ceiling and the final recall side by side. The gap belongs to the reranker. Everything below the ceiling belongs to the searches.
- Apply permission filters inside each search, before fusion. A restricted page that is removed later has already taken a place.
- Keep the plain word search as a baseline. If hybrid search does not beat it on the customer’s questions, do not ship the extra parts.

**Where this lesson’s version breaks.** Real required pages are a matter of judgment, and two experts can disagree. Averages hide groups of questions that got worse. A real cross-encoder can prefer a fluent page to a correct one.

### A real case

In September 2024 Anthropic published [an experiment on retrieval](https://www.anthropic.com/research/contextual-retrieval) that measures the same stages as this lesson. The team used several collections, including code, fiction and scientific papers. For each test question they checked whether the needed chunks were in the top 20. They report the failure rate, which is one minus recall at 20.

| Setup | Needed chunks missing from the top 20 |
| --- | --- |
| Embeddings on plain chunks | 5.7% |
| Embeddings on chunks with a short added context | 3.7% |
| The same, fused with word search on those chunks | 2.9% |
| The same, then reranked | 1.9% |

The reranked setup first retrieved 150 chunks and then kept the best 20. So the shortlist was more than seven times as long as the final list. Each added stage lowered the failure rate further. The authors also say that reranking adds some delay, and that you should test how many chunks to rerank for your own case.

Read it with care. Anthropic sells models, and it chose the collections and the method. The figures are averages for the best embedding setup they tested. The transferable part is the method. Pick one failure measure, add one stage at a time, and write down what each stage bought. Your customer’s numbers will differ, and the table you hand them can look just like this one.

### Project task

Add fusion and reranking to a search over this guide’s own lessons, and find out whether they help. Allow 60 to 120 minutes. It needs Python with SQLite’s FTS5 extension, which the [project task in RET-02](../RET-02/README.md#go-deeper) shows you how to check. The work prepares you for [CAP-02](../CAP-02/README.md), which compares two ways of finding an answer.

1. **Build two rankings and fuse them.** Split every `lessons/*/README.md` at its `## ` headings, one passage per section. Rank them two ways: with FTS5 and `ORDER BY rank`, and by cosine similarity between word-count vectors. Take the top 20 from each and fuse them with a constant of 60. If you did the RET-02 project, reuse its code. If you did not, read step 1 of that task first. It lists three details of FTS5 queries that trip people. For the vectors, use a dictionary from word to count, and compare them with the cosine formula from RET-02.
   *Acceptance check:* for one question, work out the fused points of the top two passages by hand from their positions. They match your program.
2. **Label and measure.** Write ten questions in your own words. For each, find the lesson section that answers it by reading, and record it before you run any search. Choose questions that one section clearly answers. Print recall at 3 for the word search, the vector search and the fused list.
   *Acceptance check:* the table has ten questions and three columns, and you can name at least one question where the lists disagree.
3. **Rerank and set a limit.** Write a pair scorer that is slower and more careful than either search. A simple one adds up the rarity of each question word found in the section and gives a bonus for two question words that appear side by side. Try shortlists of 3, 5, 10, 20 and 40. Print the ceiling, the final recall at 3 and the median time for each.
   *Acceptance check:* the ceiling never falls as the shortlist grows, and final recall never exceeds it. Your last line recommends a setting, or recommends the plain word search, and quotes the numbers.

Do not expect every added stage to help. This is what one trial run with ten questions gave in December 2026. The lessons keep changing, and an earlier run on the same day differed by one question in two rows. Your numbers will differ too.

| Setup | Questions with the right section in the top 3 |
| --- | --- |
| Word search alone | 8 of 10 |
| Vector search alone | 4 of 10 |
| The two fused | 8 of 10 |
| Fused, then the best 5 or 10 reranked | 9 of 10 |
| Fused, then the best 20 or 40 reranked | 8 of 10 |

Raw word-count vectors are a weak ranker, so fusion brought no gain. A shortlist of 5 already held 9 of the 10 sections, and longer ones held no more. At 20 and 40 they only gave the simple pair scorer more chances to prefer a wrong section. With ten questions, a gap of one question is weak evidence, so say that when you recommend a setting. The tenth section was not in the top 20 of either search, so no shortlist could contain it.

### Keep learning

- [Hybrid search scoring](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking) from Microsoft. A clear walk through RRF, with a table of the score ranges that make adding scores a bad idea. Suits an Intermediate reader.
- [Retrieve and Re-Rank](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) in the Sentence Transformers documentation. It explains the two stages and links to a notebook you can run. Suits an Intermediate reader ready to install a model.
- [Semantic reranking](https://www.elastic.co/docs/solutions/search/ranking/semantic-reranking) from Elastic. Read the comparison of cross-encoders and embedding models. Suits an Intermediate reader.
- [Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf) by Cormack, Clarke and Büttcher. Two pages, and the formula is on the first. Suits an Advanced reader.
- [Speech and Language Processing, chapter 11](https://web.stanford.edu/~jurafsky/slp3/11.pdf) by Jurafsky and Martin. Section 11.2 explains recall, precision and measures that reward a good order. Free. Suits an Advanced reader.

## Sources

- [pgvector fusion example](https://github.com/pgvector/pgvector-python/blob/b6eb8e0138d095741fd708b0113f2d68697d3651/examples/hybrid_search/rrf.py#L24-L45) combines lexical and semantic rank contributions in SQL.
- [pgvector cross-encoder example](https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/cross_encoder.py) scores query and document pairs before sorting.
- [Elasticsearch reciprocal rank fusion](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion) documents the formula, the default constant of 60 and the window size.
- [Azure AI Search hybrid scoring](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking) documents fusion, vector weights and score ranges.
- [Cormack, Clarke and Büttcher, 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf) introduces RRF and tests values of the constant.
- [Sentence Transformers Retrieve and Re-Rank](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) and the [MiniLM cross-encoder model card](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2) support the candidate count and the speeds.
- [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), 19 September 2024, reports the failure rates and the 150-candidate shortlist.

---

[← Lexical and vector search](../RET-02/README.md) · [Search and retrieval](../../topics/RET.md) · [Citations, abstention and permissions →](../RET-04/README.md)
