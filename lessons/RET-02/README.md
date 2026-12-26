# RET-02 · Lexical and vector search

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 2 of 7

**50 minutes** · Intermediate · Builds on [RET-01](../RET-01/README.md), [AIM-02](../AIM-02/README.md)

**Goal.** Rank the same passages by word overlap and vector similarity, then explain when either ranking misleads.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Explain what a passage is and why it carries metadata such as its source and its allowed readers. [RET-01](../RET-01/README.md#how-it-works) teaches this.
- Say what a token and an embedding are. [AIM-02](../AIM-02/README.md#how-it-works) teaches both.
- Multiply, add and take a square root with a calculator, and find the long side of a right triangle. The [Pythagoras page at Math is Fun](https://www.mathsisfun.com/pythagoras.html) covers it in about ten minutes.
- Read and run a short Python program that uses lists, dictionaries and sets. Sections 5.4 and 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) are enough. You need Python 3.10 or later. Nothing in this lesson uses the network.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Passage.** A short part of a document that search can return on its own. Some teams call it a chunk. Taught in [RET-01](../RET-01/README.md).
- **Embedding.** A list of numbers that a model produces to stand for a piece of text. Taught in [AIM-02](../AIM-02/README.md).
- **Lexical search.** Search that ranks passages by the words they share with the query. New in this lesson.
- **Inverted index.** A lookup table from each word to the passages that contain it, like the index at the back of a book. New in this lesson.
- **Vector.** An ordered list of numbers. You can picture it as an arrow drawn on graph paper from the corner to the point those numbers name. New in this lesson.
- **Cosine similarity.** A score for how closely two arrows point the same way. It is 1 for the same direction and 0 for arrows at a right angle. New in this lesson.
- **Approximate index.** A structure that answers a vector search quickly by comparing the query with only some of the stored vectors. It can miss a true match. New in this lesson.
- **Neighbor recall.** The share of the truly closest passages that a fast search managed to return. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. In RET-01 you split a leave policy into passages. What does each passage keep besides its text, and why?</summary>

Each passage keeps metadata: the document, version, page and section it came from, and the group allowed to read it. A reviewer uses the first four to find the source. The search service uses the last one to leave out passages a reader may not see. If that felt unfamiliar, reread [How it works in RET-01](../RET-01/README.md#how-it-works).

</details>

<details>
<summary>2. A point sits 3 squares to the right and 4 squares up from the corner of a sheet of graph paper. How long is the straight line from the corner to the point?</summary>

It is 5 squares long. Square each distance, add the squares and take the square root. 3 × 3 = 9, 4 × 4 = 16, 9 + 16 = 25, and the square root of 25 is 5. This lesson uses that step to measure the length of a vector. If it was new, read the [Pythagoras page](https://www.mathsisfun.com/pythagoras.html) first.

</details>

**Pick your path.** New to search: read in order. Know what an inverted index and cosine similarity are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Think about finding one page in a thick service binder by hand. The quick way is the index at the back. You look up a word and it lists every page that uses it. **Lexical search** works the same way. It matches the exact words in the query, so it is strong for identifiers such as error codes and part numbers. For an exact error code like E42, a direct text match is valuable evidence.

Now a customer searches for “cannot sign in”, and the right page is titled “Login problems”. The two phrases share no word, so the index at the back finds nothing. A colleague who has read the binder would still hand you that page, because she knows the two phrases mean the same thing. **Vector search** imitates her. A model turns each text into a **vector**, a list of numbers that can represent meaning. If two vectors point in similar directions, their **cosine similarity** is close to one.

Each method fails in its own way, so you need to know which query suits which.

| | Lexical search | Vector search |
| --- | --- | --- |
| What it compares | The words in the query and the passage | The meaning of the query and the passage, held as numbers |
| Finds well | Codes, part numbers, names, exact phrases | Paraphrases and descriptions in a customer’s own words |
| Misses | A passage that says the same thing in different words | A query where one exact character matters |
| Evidence you can show | The shared words | A similarity score from a model |

A customer cares because both misses cost money. A technician who types a part number and gets the page for a similar part may fit the wrong part. A customer who describes a fault in everyday words and gets nothing phones the support line. A help search has to serve both people.

There is a third thing to know. Comparing a query with every stored vector is slow once a collection is large. Teams speed it up with an **approximate index**, which compares the query with only some of the vectors. It answers faster and can miss a true match. You measure how much it misses before you trust it.

## Scenario

An appliance service company has five troubleshooting passages in its help search. Two groups use it. Technicians search for the exact code X7. Customers ask why the freezer feels warm.

The support lead puts it this way: “When a technician types X7, the X7 page has to come first, every time. When a customer says the freezer is warm, they should get the cooling page, even though that page never says warm. Tell me which search to use for each query, and show me the numbers.” You succeed when each query’s top result is the right passage and you can explain the ranking from the scores.

Here are the five passages. They are kept short so you can do the arithmetic by hand. Real passages are full paragraphs with the metadata from RET-01. The company, the passages and every score in this lesson are invented. Only the linked sources and the case under [Go deeper](#go-deeper) are real.

| ID | Passage text |
| --- | --- |
| A | warranty terms |
| B | X7 reset |
| C | cooling failure |
| D | fan noise |
| E | delivery status |

### How it works

The mechanism has three parts. The first two rank the passages in different ways. The third makes the second one fast.

#### Step 1. Lexical search counts shared words

Split the query and every passage into **terms**. A term is a word or a code, such as `cooling` or `X7`. A passage scores one point for each query term it contains. For the query “X7”, passage B contains `X7` and scores 1. Every other passage scores 0. B comes first.

A search term is usually a whole word. A model token from AIM-02 can be a piece of a word. Both come from splitting text, but a search engine and a language model each split in their own way.

You could find the shared terms by reading every passage for every query. That is like reading the whole binder each time someone asks a question. It works for five passages and is far too slow for five million.

The index at the back of the binder solves this. You build it once. An **inverted index** maps each term to the passages that contain it. The name comes from turning the usual direction around. A passage normally leads you to its words. The index leads from a word back to its passages.

| Term | Passages that contain it |
| --- | --- |
| X7 | B |
| cooling | C |
| delivery | E |
| failure | C |
| fan | D |
| noise | D |
| reset | B |
| status | E |
| terms | A |
| warranty | A |

To search for “X7”, go to the X7 row and read off B. You never open passages A, C, D or E.

Now search for “freezer warm”. There is no `freezer` row and no `warm` row. Every passage scores 0. A program still has to print the passages in some order, so it breaks the tie by ID and prints A first. Passage A is about warranties.

> [!WARNING]
> A ranking always has a first place. When the best score is 0, first place is an accident of the tie-break. Check the score before you trust the order.

#### Step 2. Vector search compares directions

An **embedding model** converts text to a vector. In AIM-02 an embedding stood for one token inside a language model. A search system uses a model that produces one vector for a whole passage and one for the whole query.

Real embeddings have hundreds or thousands of numbers, and no single number has a meaning you can read. To make the arithmetic visible, this lesson invents vectors with two numbers. The first number says how much the text is about cooling problems. The second says how much it is about administrative questions.

| ID | Passage text | Invented vector | How to read it |
| --- | --- | --- | --- |
| A | warranty terms | (0, 1) | Only administrative |
| B | X7 reset | (2, 1) | Mostly cooling, partly administrative |
| C | cooling failure | (1, 0) | Only cooling |
| D | fan noise | (3, 1) | Mostly cooling |
| E | delivery status | (1, 3) | Mostly administrative |

Picture each vector on graph paper. The first number moves you right. The second moves you up. Draw an arrow from the corner to that point. C is an arrow pointing straight to the right. A points straight up. D points to the right and slightly up.

The query “freezer warm” is only about cooling, so give it the vector (1, 0). You want the passage whose arrow points most nearly the same way as the query’s arrow. **Cosine similarity** measures that in three small steps. Here they are for passage B, with the query (1, 0) and B at (2, 1).

1. **Dot product.** Multiply the numbers in matching positions and add the products. 1 × 2 + 0 × 1 = 2. The result grows when both vectors have large numbers in the same positions.
2. **Lengths.** The length of an arrow comes from the right-triangle rule in the ready check. The query’s length is √(1² + 0²) = 1. B’s length is √(2² + 1²) = √5, about 2.24.
3. **Divide.** Divide the dot product by the two lengths multiplied together. 2 ÷ (1 × 2.24) is about 0.89.

Step 3 is there for a reason. Look at D. Its dot product with the query is 1 × 3 + 0 × 1 = 3, larger than C’s dot product of 1. On dot product alone, D would beat C just because its numbers are bigger. Dividing by the lengths removes the advantage a vector would get simply from having larger numbers. Only direction is left. C points exactly along the query and scores 1. D points slightly upward and scores about 0.95.

Read the score like this. A score of 1 means the same direction. A score of 0 means the arrows are at a right angle, so the texts have nothing in common on these measures. Real embeddings can also give scores below 0 for arrows that point in opposite directions.

A vector of all zeros has length 0 and no direction, so step 3 would divide by zero. The program in this lesson rejects it before dividing.

Use the same embedding model for the passages and the query, so each position means the same thing in both. Some models specify different input formats for queries and passages. If you replace the model, re-encode the whole collection before you switch queries to the new model. Two different models that both produce 384 numbers are still incompatible. [RET-07](../RET-07/README.md) covers that replacement.

```mermaid
flowchart LR
    Q[Query] --> T[Split into terms]
    T --> I[Look up terms in inverted index]
    I --> L[Lexical ranking]
    Q --> M[Embedding model]
    M --> V[Compare directions with passage vectors]
    V --> R[Vector ranking]
```

The diagram shows one query taking two paths. On the first path the query is split into terms, the terms are looked up in the inverted index and the passages are ranked by shared terms. On the second path an embedding model turns the query into a vector, the vector is compared with every passage vector and the passages are ranked by cosine similarity. Both paths rank the same five passages and can disagree.

#### Step 3. An approximate index trades recall for speed

Exact vector search compares the query with every stored vector. Five passages need five comparisons. Five million passages need five million comparisons for every query.

Go back to the binder. Suppose someone has sorted the pages behind tab dividers by subject. For a question about cooling you open the cooling tab and read only those pages. You answer much faster. You also never see a useful page that was filed behind another tab.

An **approximate index** does this with vectors. One common design groups the stored vectors around a set of center points ahead of time. At query time it compares the query with the centers, opens the few nearest groups and compares the query only with the vectors inside them. Another design links each vector to its near neighbors and walks along the links toward the query. Both designs make fewer comparisons than exact search, and both can skip a passage that exact search would have returned.

```mermaid
flowchart TD
    Q[Query vector] --> N[Compare with group centers]
    N --> O[Open the nearest groups]
    N --> S[Skip the other groups]
    O --> C[Compare with every vector inside]
    C --> R[Return the closest passages]
    S --> X[A close passage filed here is never seen]
```

The diagram shows the query vector being compared with the group centers first. The nearest groups are opened, every vector inside them is compared and the closest passages are returned. The other groups are skipped, so a close passage that was filed in a skipped group is never compared and cannot be returned.

Because results can go missing without any error, you measure. Choose k, the number of results you want, such as 5. Run exact search and keep its top k passages as the reference. Run the approximate search for its top k. **Neighbor recall at k** is the number of reference passages the approximate search returned, divided by k. Say the exact top four are P, Q, R and S, and the approximate search returns P, R, T and U. Two of the four reference passages came back, so neighbor recall at four is 2 ÷ 4 = 50%.

Neighbor recall tells you how closely the fast search agrees with exact vector search. It says nothing about whether those passages answer the question. A person still has to judge that.

Every approximate index has a setting that widens the search by comparing more candidates. A wider search finds more of the true neighbors and takes longer. The time one query takes is called its **latency**. It is measured in milliseconds, written ms. One millisecond is a thousandth of a second. The numbers below are fictional. They show the usual shape of the trade.

| Candidates compared per query | Neighbor recall at 5 | Typical time per query |
| --- | --- | --- |
| 10 | 35% | 4 ms |
| 20 | 60% | 7 ms |
| 40 | 80% | 13 ms |
| 80 | 90% | 25 ms |
| 160 | 95% | 49 ms |
| All 50,000 with exact search | 100% | 900 ms |

```mermaid
xychart-beta
    title "Fictional test of one approximate index"
    x-axis "Candidates compared per query" [10, 20, 40, 80, 160]
    y-axis "Neighbor recall at 5 in percent" 0 --> 100
    line [35, 60, 80, 90, 95]
```

The chart plots the recall column against the candidates column. The line climbs steeply from 35% at 10 candidates to 80% at 40 candidates. Then it flattens, reaching 90% at 80 candidates and 95% at 160. Each doubling of candidates roughly doubles the time and buys less extra recall than the doubling before it.

The customer picks the point on that curve. If the support lead needs at least 90% neighbor recall and an answer within 30 ms, the 80-candidate setting is the only row that meets both. The rows above it miss on recall. The 160-candidate row takes too long.

> [!TIP]
> Report recall and time as a pair, measured on the same queries. Either number alone can be made to look good by giving up the other.

## Worked example

Before you read the steps, predict two things. Which passage does lexical search put first for “X7”? Which passage does it put first for “freezer warm”?

1. **Lexical search for “X7”.** The X7 row of the inverted index holds B. The scores are A 0, B 1, C 0, D 0 and E 0. B comes first. The four passages tied at 0 follow in ID order. The ranking is B, A, C, D, E and the best overlap is 1.
2. **Lexical search for “freezer warm”.** Neither term has a row in the index, so all five passages score 0. Sorting the tie by ID gives A, B, C, D, E. The best overlap is 0. A is first even though there is no evidence for a warranty answer.
3. **Vector search for both queries.** The code X7 is a cooling fault, so both queries get the invented vector (1, 0). That vector has length 1. Work through the table one row at a time.

| ID | Vector | Dot product with (1, 0) | Length | Cosine similarity |
| --- | --- | --- | --- | --- |
| A | (0, 1) | 1 × 0 + 0 × 1 = 0 | 1 | 0 ÷ 1 = 0.00 |
| B | (2, 1) | 1 × 2 + 0 × 1 = 2 | √5 ≈ 2.24 | 2 ÷ 2.24 ≈ 0.89 |
| C | (1, 0) | 1 × 1 + 0 × 0 = 1 | 1 | 1 ÷ 1 = 1.00 |
| D | (3, 1) | 1 × 3 + 0 × 1 = 3 | √10 ≈ 3.16 | 3 ÷ 3.16 ≈ 0.95 |
| E | (1, 3) | 1 × 1 + 0 × 3 = 1 | √10 ≈ 3.16 | 1 ÷ 3.16 ≈ 0.32 |

4. **Sort by cosine similarity.** The order is C 1.00, D 0.95, B 0.89, E 0.32 and A 0.00. C wins both vector searches. That helps the customer describing a warm freezer. It misses the technician’s exact code, because B is only third.
5. **Try a shortcut.** Suppose an approximate index opens one group that holds B, C and E. The best two inside it are C at 1.00 and B at 0.89. Exact search gave C and D as the top two. One of the two reference passages came back, so neighbor recall at two is 1 ÷ 2 = 0.5. D was never compared.

Put the two rankings side by side. For “X7”, lexical search is right and vector search is wrong. For “freezer warm”, vector search is right and lexical search has no evidence at all. A real embedding model would give the text “X7” a vector of its own. You still cannot assume that a short, rare code lands beside the right page, so test codes separately from descriptions.

The program prints six lines. Each of the first two shows a query, its term ranking, its vector ranking and the largest number of shared terms. The first letter of each ranking is the winner. The third line shows two lookups in the inverted index. The fourth shows the cosine scores from the table. The fifth shows the shortcut from step 5. The last line shows the program rejecting an all-zero vector. In the code, `hypot` returns the length of a vector.

[ENG-02](../ENG-02/README.md) explains loops, functions, lists, tuples and `append`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `for key, (text, _) in docs.items():` | `items()` gives each key with its value. The inner brackets split the value into its text and its vector. The underscore marks a value the loop does not use |
| `text.split()` | Cut the text at the spaces into a list of words |
| `index.setdefault(term, set()).add(key)` | Look up `term`. If it is missing, store an empty **set** there first. Then add `key`. A set holds each item once |
| `index.get(term, ())` | The value stored under `term`, or an empty tuple when there is none |
| `hypot(*a)` | The star hands over the numbers in `a` one at a time |
| `sum(x*y for x, y in zip(a, b))` | `zip` pairs the first number of `a` with the first of `b`, then the second with the second. Multiply each pair and add the results. This is the dot product |
| `sorted(scores, key=lambda k: (-scores[k], k))` | Sort the IDs by what follows `key=`. A `lambda` is a small function without a name. The minus sign puts the highest score first, and the ID settles a tie |
| `"".join(...)` | Join the pieces into one text with nothing between them |
| `dict.fromkeys(docs, 0)` | A new dictionary with the same keys, each holding 0 |
| `lex[key] += 1` | Add 1 to the number stored under `key` |
| `{k: cosine(vector, v) for k, (t, v) in docs.items()}` | Build a dictionary in one line. Each ID leads to its score |
| `f"{k}={sim[k]:.2f}"` | Text with values filled in where the braces are. `:.2f` shows two decimal places |
| `set(exact) & set(approx)` | The items that both sets share |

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

index = {}  # inverted index: term -> IDs of the passages that contain it
for key, (text, _) in docs.items():
    for term in text.split():
        index.setdefault(term, set()).add(key)

def cosine(a, b):
    scale = hypot(*a) * hypot(*b)
    if not scale:
        raise ValueError("missing direction")
    return sum(x*y for x, y in zip(a, b)) / scale

def rank(scores):
    return "".join(sorted(scores, key=lambda k: (-scores[k], k)))

for query, vector in [("X7", (1, 0)), ("freezer warm", (1, 0))]:
    lex = dict.fromkeys(docs, 0)
    for term in set(query.split()):
        for key in index.get(term, ()):
            lex[key] += 1
    sim = {k: cosine(vector, v) for k, (t, v) in docs.items()}
    print(query, rank(lex), rank(sim), "best overlap", max(lex.values()))
assert max(lex.values()) == 0
assert cosine((1, 0), (2, 0)) == 1

print("X7 ->", sorted(index["X7"]), "| freezer ->", sorted(index.get("freezer", ())))
print(" ".join(f"{k}={sim[k]:.2f}" for k in docs))
exact = rank(sim)[:2]
approx = rank({k: sim[k] for k in "BCE"})[:2]
print("exact", exact, "approximate", approx,
      "recall", len(set(exact) & set(approx)) / len(exact))
try:
    cosine((0, 0), (1, 0))
except ValueError as error:
    print("rejected:", error)
```
```text
X7 BACDE CDBEA best overlap 1
freezer warm ABCDE CDBEA best overlap 0
X7 -> ['B'] | freezer -> []
A=0.00 B=0.89 C=1.00 D=0.95 E=0.32
exact CD approximate CB recall 0.5
rejected: missing direction
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Showing the top lexical result when the best overlap is 0 | The customer asking about a warm freezer is sent to warranty terms, chosen only by the tie-break | Check the best score. When it is 0, say there is no word match and use the vector ranking or ask for other words |
| Using vector search alone for codes and part numbers | The X7 query returns cooling failure first and the X7 page third | Keep a lexical path for identifiers. [RET-03](../RET-03/README.md) combines the two rankings |
| Encoding the query with a different embedding model from the passages | If both models produce vectors of the same size, the search runs without an error and returns passages that have nothing to do with the query | Record the model name and version with every vector. Re-encode the collection before switching the query model |
| Ranking by dot product without dividing by the lengths | D at (3, 1) beats C at (1, 0) for a pure cooling query because its numbers are larger | Divide by both lengths, or scale every vector to length 1 once when you store it |
| Asking for more results to fix a short result list from an approximate index | The list stays short, because the missing passages were never compared | Widen the candidate search or search the permitted passages exactly, then measure neighbor recall |

## Field case

### Why a search for five manuals returns only two

A fleet engineer is allowed to see manuals for model R. An approximate index speeds up search by examining a limited set of possible neighbors. In this fictional trace, the database visits ten candidates, then applies the model restriction before it returns any text.

`Candidate models in order = S S R T S T R S S T`

Only positions 3 and 7 survive. Setting the requested result count to five cannot recover manuals the index never visited. The sparse result could mean either that few manuals exist or that the search stopped early.

Check the difference using an exact comparison over the authorized R manuals. It returns IDs A, B, C, D and E. The approximate result contains B and E. Its neighbor recall at five is 2/5. This measures agreement with exact vector search. A technician must still judge whether those manuals answer the question.

For a small authorized collection, try filtering first and computing every distance. For a large one, test a wider candidate search. Keep the permission check inside the trusted service in both cases.

**New measurements.** A wider search returns A, B, D, E and F in 95 ms. The target is at least 80% neighbor recall within 90 ms. Does it qualify?

<details>
<summary>Compare both requirements</summary>

Four of five exact neighbors survive, so recall reaches 80%. The search exceeds the time limit by 5 ms. Benchmark an index built only from model R manuals next and repeat across representative queries.

</details>

## Practice

### 1. Basic · Explain a tie

Why does A appear first in the word ranking for “freezer warm” when it discusses warranties?

<details>
<summary>Check your reasoning</summary>

Every passage has zero matching words, so the alphabetical tie-break puts A first. There is no lexical evidence for choosing it.

</details>

### 2. Intermediate · Change one query vector

Allow five minutes.

1. Find the pair containing the X7 query in the loop. In a scratch copy, change its vector to `(2, 1)`. Keep the freezer query unchanged.
2. Predict both winners for X7. Rerun and compare the first letter of each ranking with your predictions.
3. Design a timing check for an approximate index, which skips some comparisons to answer faster. State what results you would treat as the reference.

<details>
<summary>Check your work</summary>

B wins both rankings for X7. The first line becomes `X7 BACDE BDCEA best overlap 1` and the other five lines stay the same. The query vector now equals B’s vector, so B’s cosine similarity is 1. If the result never changes, check which query vector you replaced. For the timing check, use exact search over the same passages as the reference and compare the approximate top results with it. Searching fewer candidates can reduce latency while losing true neighbors.
For example, if a fast search returns three of the five neighbors found by exact search, its neighbor recall at five is 3/5. Compare timings over the same query set.

</details>

### 3. Advanced · Build a small search service and price its shortcut

Allow 45 to 60 minutes. Use only the Python standard library.

A company that services coffee machines has twelve help passages. Each has an audience from the RET-01 metadata. Passages marked `all` are public. Passages marked `tech` are for technicians only. The three numbers in each vector are invented scores for heating, water and paperwork. Queries come with invented vectors too, because this exercise has no embedding model.

Copy this data into a new file.

```python
# (ID, audience, text, vector). The three numbers are invented scores
# for heating, water and paperwork.
PASSAGES = [
    ("P01", "all",  "E21 boiler not heating",                   (9, 1, 0)),
    ("P02", "all",  "steam wand has weak pressure",             (7, 3, 0)),
    ("P03", "all",  "descale the boiler every month",           (5, 6, 0)),
    ("P04", "all",  "water tank leaks under the base",          (1, 9, 0)),
    ("P05", "all",  "E34 pump flow blocked",                    (2, 8, 0)),
    ("P06", "all",  "replace the water filter cartridge",       (0, 7, 3)),
    ("P07", "all",  "request a copy of an invoice",             (0, 0, 9)),
    ("P08", "all",  "warranty covers the boiler for two years", (4, 0, 7)),
    ("P09", "all",  "filter cartridge delivery is delayed",     (0, 3, 8)),
    ("P10", "all",  "coffee tastes burnt so lower the heat",    (8, 2, 0)),
    ("P11", "tech", "bypass the thermostat to test the heater", (9, 0, 1)),
    ("P12", "tech", "open the pump housing to clear E34",       (3, 8, 0)),
]
QUERIES = [
    ("drinks come out lukewarm",     (9, 2, 0)),
    ("puddle on the counter",        (1, 9, 1)),
    ("who pays for a broken heater", (6, 0, 5)),
    ("white crust inside the tank",  (5, 5, 1)),
    ("is limescale damage covered",  (7, 6, 8)),
]
```

Build these four parts. Steps 1 to 3 ignore the audience. Step 4 adds it.

1. **Inverted index and lexical search.** Lowercase the text and split it on spaces to get terms. Build an index from each term to the set of passage IDs. Write a search that returns the IDs of passages sharing at least one term with the query, best first, with ties in ID order. It must return an empty list when nothing matches. Test it with `e34` and with `lukewarm drinks`.
2. **Exact vector search.** Write `cosine` as in the worked example. Return the three passages with the highest cosine similarity to a query vector, with ties in ID order.
3. **A shortcut and its price.** Put each passage in a group named by the position of its largest number, so (9, 1, 0) goes to group 0. For a query, order the groups by the query’s own numbers from largest to smallest, with ties going to the lower position. Search only the first `probes` groups. For `probes` of 1, 2 and 3, print the average neighbor recall at 3 over the five queries and the average number of vectors compared. Twelve passages are too few for a stopwatch to show anything, so the comparison count stands in for time.
4. **A permission.** A customer may read only `all` passages. Take the customer query “heater will not switch on” with the vector (9, 0, 1). First run the shortcut with one probe for the top three and remove the `tech` passages afterward. Then keep only the permitted passages and run exact search over them. Print both lists and the neighbor recall of the first against the second.

Hand in the program, its output and two sentences: which `probes` value you would choose for a target of at least 0.9 average neighbor recall, and which order of filtering you would ship.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `def nearest(query, pool, k=K):` | `k` has a default. A call that leaves it out gets the value of `K` |
| `text.lower()` | The same text in small letters |
| `vector.index(max(vector))` | Find the largest number, then the position where it first appears. Positions count from 0 |
| `range(len(query))` | The positions 0, 1 and 2 for a vector of three numbers |
| `[pid for g in order[:probes] for pid in GROUPS.get(g, [])]` | Two loops in one line. For each group to open, take every ID in it |
| `hits = compared = 0` | Give two names the same starting value |
| `[pid for pid in ... if pid in allowed]` | Keep only the items that pass the test |

```python
from math import hypot

K = 3
VECTORS = {pid: vector for pid, _, _, vector in PASSAGES}


def terms(text):
    return set(text.lower().split())


def build_index(passages):
    index = {}
    for pid, _, text, _ in passages:
        for term in terms(text):
            index.setdefault(term, set()).add(pid)
    return index


def lexical(index, query):
    scores = {}
    for term in terms(query):
        for pid in index.get(term, ()):
            scores[pid] = scores.get(pid, 0) + 1
    return sorted(scores, key=lambda pid: (-scores[pid], pid))


def cosine(a, b):
    scale = hypot(*a) * hypot(*b)
    if not scale:
        raise ValueError("missing direction")
    return sum(x * y for x, y in zip(a, b)) / scale


def nearest(query, pool, k=K):
    return sorted(pool, key=lambda pid: (-cosine(query, VECTORS[pid]), pid))[:k]


GROUPS = {}
for pid, vector in VECTORS.items():
    GROUPS.setdefault(vector.index(max(vector)), []).append(pid)


def candidates(query, probes):
    order = sorted(range(len(query)), key=lambda g: (-query[g], g))
    return [pid for g in order[:probes] for pid in GROUPS.get(g, [])]


def recall(found, reference):
    return len(set(found) & set(reference)) / len(reference)


index = build_index(PASSAGES)
print("e34 ->", lexical(index, "e34"))
print("lukewarm drinks ->", lexical(index, "lukewarm drinks"))
print("group sizes", {g: len(ids) for g, ids in sorted(GROUPS.items())})

for probes in (1, 2, 3):
    hits = compared = 0
    for _, vector in QUERIES:
        pool = candidates(vector, probes)
        hits += recall(nearest(vector, pool), nearest(vector, VECTORS))
        compared += len(pool)
    print(f"probes={probes} recall@{K}={hits / len(QUERIES):.2f} "
          f"compared={compared / len(QUERIES):.1f} of {len(VECTORS)}")

# A customer may read only the passages marked "all".
allowed = [pid for pid, audience, _, _ in PASSAGES if audience == "all"]
query = (9, 0, 1)  # "heater will not switch on"
after = [pid for pid in nearest(query, candidates(query, 1)) if pid in allowed]
first = nearest(query, allowed)
print("filter after", after, f"recall@{K}={recall(after, first):.2f}")
print("filter first", first)

assert lexical(index, "E34") == ["P05", "P12"]
assert lexical(index, "lukewarm drinks") == []
assert nearest((9, 2, 0), candidates((9, 2, 0), 3)) == nearest((9, 2, 0), VECTORS)
assert "P11" not in after and "P11" not in first
```

```text
e34 -> ['P05', 'P12']
lukewarm drinks -> []
group sizes {0: 4, 1: 5, 2: 3}
probes=1 recall@3=0.73 compared=4.0 of 12
probes=2 recall@3=0.93 compared=8.2 of 12
probes=3 recall@3=1.00 compared=12.0 of 12
filter after ['P01', 'P10'] recall@3=0.67
filter first ['P01', 'P10', 'P02']
```

A correct result has these features.

- **Lexical.** `e34` finds P05 and P12 because both sides were lowercased. `lukewarm drinks` returns an empty list. It must not return twelve passages tied at zero.
- **One probe.** Recall is 0.73, from per-query scores of 1, 1, 2/3, 1/3 and 2/3. The broken heater query, (6, 0, 5), has its largest number in heating. It opens group 0 and never compares P08 about the warranty, which sits in the paperwork group. The white crust query ties between heating and water, opens heating and misses P03 and P12.
- **Two probes.** Recall rises to 0.93 for about twice the comparisons, 8.2 against 4.0. The limescale query still scores 2/3. Its three numbers are close together, and its third neighbor P03 sits in the water group, which this query opens last. Balanced questions are the hardest for this kind of shortcut.
- **Three probes.** Every group is open, so the shortcut is exact search and recall is 1.00. If you print anything else here, your grouping loses passages.
- **Choice.** Two probes is the smallest setting that meets 0.9. It saves about a third of the comparisons, 8.2 instead of 12.
- **Permission.** Filtering after the shortcut returns two passages when the customer asked for three, because P11 took a place and was then removed. Filtering first returns three. Ship the filter-first version for a small permitted set. Whichever you ship, P11 must never reach a customer.

A reviewer would also ask what you left out. Real indexes learn their group centers from the data. Five queries are too few to set a production value. The lexical search here needs the same audience filter before a customer sees P12.

</details>

## Quiz

1. Which query offers the strongest reason to use exact term matching?
   - A. A general description of a fault
   - B. A part number with a distinctive suffix
   - C. A synonym of the manual’s heading

2. How does doubling every component of a nonzero vector affect its cosine similarity to the original?
   - A. It halves the similarity.
   - B. The similarity stays at one.
   - C. It doubles the similarity.

3. An approximate search returns three passages, all among the five nearest authorized passages found by exact search. What is neighbor recall at five?
   - A. 60%
   - B. 40%
   - C. 100%

<details>
<summary>Answers and explanations</summary>

1. **B** — Changing a single character in an identifier can point to a different part.
2. **B** — Both vectors point in the same direction. Length cancels in the ratio.
3. **A** — The reference set contains five neighbors. Recovering three earns 3/5 even though all three returned results match.

</details>

## Interview

**Two minutes.** Why keep exact term matching after adding embeddings? The catalog grows tenfold. Score one point for each item.

- Use the X7 result.
- Diagnose the zero-overlap tie.
- Measure neighbor recall and latency together.

## Handoff

Tell the support lead what the numbers showed. The exact code needed the word match. The description in a customer’s own words needed the vector match. The help search should keep both.

Ask support to label a sample of codes and paraphrases with the passage that should come first. The toy vectors demonstrate ranking arithmetic and provide no estimate of production quality. The support lead owns the labeled sample. The search team owns the recall and latency test that uses it.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**Lexical scoring is smarter than counting.** This lesson gave one point per shared term. Production engines score with a formula called BM25. It is the default in Elasticsearch, a widely used search engine. SQLite, the small database that ships with Python, includes it in its FTS5 full-text extension as the `bm25()` function. BM25 keeps the idea of shared terms and adds three corrections. A rare term counts for more than a common one. Repeating a term helps less each time. A long passage does not win just by containing more words. The [Elasticsearch similarity reference](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity) lists the two settings that control the last two corrections.

**Terms are cleaned before they are indexed.** PostgreSQL is a widely used open-source database. Its full-text search lowercases words, often strips endings such as a plural s, and drops very common words, as its [introduction](https://www.postgresql.org/docs/current/textsearch-intro.html) describes. That cleaning helps ordinary words and can hurt codes. The default tokenizer in [SQLite FTS5](https://www.sqlite.org/fts5.html) treats punctuation as a separator, so a code written `X7-B` is indexed as the two terms `x7` and `b`. Before you promise exact matching on part numbers, type real part numbers into the real engine.

**Vectors are long and anonymous.** A small open model such as [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) produces 384 numbers per text. You cannot read them the way you read the cooling and administrative scores here. You judge an embedding model by testing it on labeled queries.

**The index type is a choice.** The [pgvector 1.0.0 README](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#indexing) describes the three options a PostgreSQL team has. Elasticsearch and Faiss offer the same kind of choice between exact and approximate search.

| Choice in pgvector | How it narrows the search | What you gain | What you pay | Setting that widens the search |
| --- | --- | --- | --- | --- |
| No vector index | It compares every row | Perfect recall | Time grows with every row | None needed |
| IVFFlat | It divides vectors into lists and searches the lists closest to the query | Faster to build and less memory than HNSW | Lower speed for the same recall. Build it after the table has data | `ivfflat.probes` |
| HNSW | It builds a layered graph of near neighbors and walks it | Better speed for the same recall | Slower to build and more memory | `hnsw.ef_search`, 40 by default |

**Tools teams use.** Teams that already run PostgreSQL can add pgvector and keep vectors beside the rest of their data. It reached version 1.0.0 on 8 December 2026 according to its [changelog](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md). Elasticsearch offers both approximate and exact vector search, and its [kNN guide](https://www.elastic.co/docs/solutions/search/vector/knn) recommends the exact kind for small or already filtered sets. [Faiss](https://github.com/facebookresearch/faiss/blob/main/README.md) is a library from Meta for teams that manage vectors in their own code.

**Team habits that prevent surprises.**

- Keep a labeled set of real queries with codes and paraphrases in it. Rerun it after every change to the index, the model or the cleaning rules.
- Measure neighbor recall with the same permission filters that production uses. Recall without filters flatters the index.
- Store the embedding model name and version beside every vector.
- Try exact search first. A few thousand passages rarely need an approximate index, and the pgvector README notes that a plain scan may be faster on a small table.
- Treat index settings as reviewed configuration. Write down the recall and time you measured when you chose them.

**Where this lesson’s version breaks.** Splitting on spaces misses punctuation and word endings. Two hand-set numbers cannot stand in for a trained model. Counting shared terms ignores how rare a term is. Real systems usually run both searches and merge the rankings, which is the subject of [RET-03](../RET-03/README.md).

### A real case

pgvector is an open-source extension that adds vector search to PostgreSQL, and its documentation records the same failure as the field case above. The [version 0.8.7 README](https://github.com/pgvector/pgvector/blob/v0.8.7/README.md#filtering) states that with an approximate index, a `WHERE` filter is applied after the index is scanned. A `WHERE` filter keeps only the rows that match a condition, such as the model R restriction. It gives its own example. If a condition matches 10% of rows, an HNSW index with the default `hnsw.ef_search` of 40 yields only about 4 matching rows on average, even when the query asks for more.

Version 0.8.0, released on 30 October 2024, added iterative index scans as a setting you switch on. They keep scanning until enough rows pass the filter or a limit such as `hnsw.max_scan_tuples` is reached. The [release announcement](https://www.postgresql.org/about/news/pgvector-080-released-2952/) calls the problem “overfiltering”. It adds that when PostgreSQL can answer with an ordinary index and an exact search, that route gives 100% recall. Version 1.0.0, released on 8 December 2026, turned iterative scans on by default for HNSW. Its [upgrade notes](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#upgrade-notes) warn that this can slow queries that filter by distance. The same release changed the IVFFlat default from one probe to the square root of the number of lists. IVFFlat iterative scans still have to be switched on.

Take three things from this. A short result list after a filter is known behavior for an approximate index, so check for it before you blame the data. Even with iterative scans, the 1.0.0 README says results stay limited by `hnsw.max_scan_tuples` and by memory. The fixes are the ones from the field case: search the permitted rows exactly, build an index for the filtered subset, or scan further. Defaults change between versions, so record the version you tested and measure recall again after an upgrade.

### Project task

Build a search tool for this guide’s own lessons. It takes 60 to 120 minutes and needs only Python and the SQLite that ships with it. The work prepares you for [CAP-02](../CAP-02/README.md), where search results must respect permissions.

Check your tools first. Run `python3 -c "import sqlite3; sqlite3.connect(':memory:').execute('create virtual table t using fts5(x)')"`. No output means FTS5 is available. If you see an error, use the inverted index from the Advanced exercise for step 1.

1. **Build the lexical version.** Split every `lessons/*/README.md` at its `## ` headings. Store each part as a passage with its lesson ID and section name, as RET-01 taught. Load the passages into an FTS5 table and rank matches with `ORDER BY rank`. Search for a lesson ID, a single technical word and a question in your own words. Three details will trip you. A lesson ID must be passed inside double quotes, as in `'"RET-05"'`, because FTS5 reads a bare hyphen as query syntax. Several bare words are joined with AND, so join the words of a question with `OR` to get a ranked list. Strip the question mark first, because FTS5 rejects it as a syntax error.
   *Acceptance check:* the program reports a passage count above one thousand. Every passage returned for `"RET-05"` has RET-05 in its text or as its lesson ID. A search for `"RET-99"` returns exactly one passage, the section you are reading now, because no such lesson exists and only this sentence mentions it.
2. **Extend it with exact vector search.** Give each passage a vector of word counts, stored as a dictionary from term to count. Adapt `cosine` to dictionaries and return the five passages closest to a query. These vectors hold words, so they carry no meaning beyond the words. Run your own-words question again and note whether the right lesson appears. Then search for one sentence copied from a long section. If another passage beats its source, list the words the two share. Common words such as `the` dominate plain counts, which is the weakness BM25 corrects.
   *Acceptance check:* the full text of any passage, used as the query, ranks that passage first with a score of 1.0 to six decimal places. A query of made-up words returns an empty list.
   *Optional stretch:* replace the count vectors with real embeddings by following the [Sentence Transformers quickstart](https://sbert.net/docs/quickstart.html). It needs an install and a one-time model download. Rerun the own-words question and compare.
3. **Harden it.** Add a shortcut: take the top N passages from FTS5 as candidates and rank only those by cosine similarity. Write ten queries. For N of 5, 20, 50 and 200, print the average neighbor recall at 5 against exact search and the median time per query. Then add a reader who may see only lessons whose ID starts with `RET`. Compare filtering after the shortcut with filtering before an exact search.
   *Acceptance check:* your table shows recall rising with N. A test fails if any result for the restricted reader comes from another topic. You can state in three sentences whether the shortcut is worth using at this size, with your recall and time numbers as evidence.

### Keep learning

- [pgvector README](https://github.com/pgvector/pgvector/blob/master/README.md#indexing). Read Indexing, Filtering and Troubleshooting. It is the shortest accurate account of what an approximate index changes. Suits an Intermediate reader.
- [Speech and Language Processing, chapter 11](https://web.stanford.edu/~jurafsky/slp3/11.pdf) by Jurafsky and Martin, draft of 19 August 2026. Sections 11.1 and 11.3 explain term weighting, BM25, the inverted index and dense vectors with full formulas. Free. Suits an Intermediate reader who wants the theory.
- [SQLite FTS5](https://www.sqlite.org/fts5.html). Read the sections on query syntax, tokenizers and `bm25()`. It is a real lexical engine already on your machine. Suits an Intermediate reader doing the project task.
- [Semantic search with FAISS](https://huggingface.co/learn/llm-course/chapter5/6) from the Hugging Face course. It walks through embedding a real dataset and searching it. Suits a Basic or Intermediate reader ready to install a model.
- [Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs](https://arxiv.org/abs/1603.09320) by Malkov and Yashunin. This is the paper behind HNSW. Suits an Advanced reader.
- [ANN-Benchmarks](https://ann-benchmarks.com/). Its plots show recall against queries per second for many indexes, the same curve as in this lesson. Its [README](https://github.com/erikbern/ann-benchmarks/blob/main/README.md) says the project is no longer actively maintained and points to a successor, so read it for the shape of the curves. Suits an Advanced reader.

## Sources

- [scikit-learn feature extraction](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/feature_extraction.rst) explains bag-of-words features and their limitations.
- [pgvector 1.0.0 README](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#indexing) covers cosine distance, the index types and the speed versus recall tradeoff in approximate search. Its [upgrade notes](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#upgrade-notes) describe the changed defaults.
- [pgvector 0.8.7 filtering](https://github.com/pgvector/pgvector/blob/v0.8.7/README.md#filtering) states that filtering is applied after an approximate index scan and gives the 10% example.
- [pgvector 0.8.0 release announcement](https://www.postgresql.org/about/news/pgvector-080-released-2952/) describes iterative index scans and the planner change. The [changelog](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md) gives the release dates and the 1.0.0 defaults. Opened 25 December 2026.
- [Elasticsearch similarity settings](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity) names BM25 as the default and documents its two settings.
- [SQLite FTS5](https://www.sqlite.org/fts5.html) documents the default tokenizer’s treatment of punctuation and the `bm25()` function.
- [Speech and Language Processing, chapter 11](https://web.stanford.edu/~jurafsky/slp3/11.pdf) supports the description of the inverted index, term weighting and dense retrieval.

---

[← Ingestion, OCR and chunk boundaries](../RET-01/README.md) · [Search and retrieval](../../topics/RET.md) · [Hybrid search and reranking →](../RET-03/README.md)
