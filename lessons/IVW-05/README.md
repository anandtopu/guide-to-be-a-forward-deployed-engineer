# IVW-05 · Applied AI design

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 5 of 9

**65 minutes** · Advanced · Timed interview · Python 3.10+ for the example · Builds on [RET-04](../RET-04/README.md), [EVA-01](../EVA-01/README.md), [AGT-02](../AGT-02/README.md)

**Goal.** Defend the access checks, speed target and launch scope of a repair assistant.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill for an applied AI design round. You design an assistant that answers from documents, put a time and a cost on each answer, and decide what it may do at launch. You learn the idea first, then run a 35-minute drill, then score yourself. Every name, price and measurement here is fictional, apart from the public pages linked under [Go deeper](#go-deeper) and [Sources](#sources).

**Timed attempt.** Keep every solution closed until your timer stops. The drill runs from the [worked example](#worked-example) through exercise 2 in [Practice](#practice) to the [interview](#interview). The [field case](#field-case), exercise 1 and the [quiz](#quiz) are outside the timer, so leave them until afterward. You need paper and a pen. No model runs, and nothing uses the network.

**You should be able to**

- Say why a passage needs a permission check and a support check, and what an assistant does when either fails. [RET-04](../RET-04/README.md#key-idea) teaches this.
- Compare a new system with a baseline on labeled cases, and look inside groups as well as at the total. [EVA-01](../EVA-01/README.md#key-idea) teaches this.
- Explain why a model may propose an action while your application decides whether it runs. [AGT-02](../AGT-02/README.md#key-idea) teaches this.
- Find a 95th percentile in a sorted list. [SYS-01](../SYS-01/README.md#key-idea) covers it, and step 2 below repeats it.
- Optional. Read a short Python function, for the reference code and the Advanced exercise. [ENG-02](../ENG-02/README.md) explains the basics, and tables here explain the rest.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Answer latency budget.** The time you allow for one complete, checked answer, shared out among the steps that produce it. People often shorten the name to latency budget. New in this lesson.
- **Hybrid search.** Running a word search and a search by meaning for the same question and combining the results. Taught in [RET-03](../RET-03/README.md).
- **Reranking.** Scoring the best few results a second time with a slower, more careful method. Taught in [RET-03](../RET-03/README.md).
- **Abstain.** To withhold a claim and offer a safe next step when the evidence is missing. Taught in [RET-04](../RET-04/README.md).
- **Streaming.** Sending a response in pieces while the rest is still being produced. Taught in [APP-04](../APP-04/README.md).
- **Token (text).** A piece of text that a model handles as one unit. Model providers usually charge by the token. Taught in [AIM-02](../AIM-02/README.md).
- **Baseline.** The simple version you measure first, so that you can tell whether a change helped. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

Answer all three before you read on.

<details>
<summary>1. An assistant gives a correct repair step and cites a page the reader may not open. Which check failed?</summary>

The permission check. The citation supports the step, and the reader still should not have seen it. The two questions are separate. If you were tempted to accept the answer because it was right, reread the key idea in [RET-04](../RET-04/README.md#key-idea).

</details>

<details>
<summary>2. A new search finds the right page for 44 of 50 questions. The old one found 38. What else must you look at before you call it better?</summary>

The groups. The total can rise while one kind of question gets worse. Compare each group with the baseline, and check speed and wrongly shown pages too. If the group question was new, reread [EVA-01](../EVA-01/README.md#field-case).

</details>

<details>
<summary>3. A model replies with a well-formed request to order part 88. What has been ordered?</summary>

Nothing. The model wrote a request. Your application must check who is asking and what they may buy before any order exists. If you expected an order, reread [AGT-02](../AGT-02/README.md#key-idea).

</details>

**Pick your path.** New to AI design rounds: read in order. Have built a document assistant: start the timer at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

An **answer latency budget** divides a response deadline among the steps that produce an answer. If a two-second request spends 1.5 seconds writing the answer, only half a second remains for access checks, search and verification. An improvement to search can make the whole product slower.

Draw three checks alongside the time budget.

| Check | Question | Response if it fails |
| --- | --- | --- |
| Access | May this technician see this document now? | Exclude it before search results reach the model. |
| Relevance | Is this the manual for the installed equipment and revision? | Ask for the model number or find the right edition. |
| Support | Does the cited passage justify each instruction? | Withhold unsupported steps and offer an expert review. |

An answer can pass any two and still be wrong. Time the entire path, including the final access check, with the same inputs used to evaluate answer quality.

Think of a pharmacist at a busy counter. She checks that the prescription is yours. She checks that the box matches the strength on the paper. She checks that the label says what the doctor wrote. Each check takes seconds, and a long queue is no reason to drop one. If the queue is too long, she changes how the work is done, for example by having common items ready on a nearer shelf.

That is the whole round in one picture. The checks are fixed. The time is fixed. Your design is what you do inside those two limits, and what you refuse to launch until you have proof.

| The answer passes | It fails | What the technician gets |
| --- | --- | --- |
| Relevance and support | Access | A correct step from a document they should not have seen |
| Access and support | Relevance | A well-cited step for a different machine |
| Access and relevance | Support | The right manual, with an instruction it never gave |

**Why a customer cares.** A technician acts on the answer with a tool in their hand. A confident step for the wrong revision can break equipment or hurt someone.

**Why an interviewer cares.** Most candidates can draw search feeding a model. Fewer can say what the two seconds cover, how they would know the answers are good, and what they would leave out of the first release.

## Scenario

"Our technicians search manuals while visiting a customer. Design an assistant that answers repair questions in two seconds. Next quarter we want it to order parts."

Draw the read path before discussing any write. Tell the interviewer what the two seconds measure. For this exercise the target is a complete cited response within two seconds on 95% of queries. Only manuals visible to the technician may be used.

You succeed when your drawing shows where access is checked, your numbers add up to a time and a cost, and you can say in one sentence what launches first and what waits.

The drill has five timed parts.

| Minutes | Where | What you do |
| --- | --- | --- |
| 0-7 | [Worked example](#worked-example) | Ask about equipment, updates, access changes and unsafe advice |
| 7-17 | Worked example | Draw how documents get in and how answers get out |
| 17-25 | Worked example | Compare two searches. Work out one time and one cost |
| 25-32 | [Exercise 2](#2-intermediate--defend-two-changes-to-the-design) | Defend the design against two proposed changes |
| 32-35 | [Interview](#interview) | Give the whole design in one minute |

### How it works

This section uses a different assistant from the drill. Picture a museum whose guides ask questions about objects. The answers come from curators' notes, and some notes are private. The target is a complete answer within three seconds on 95% of questions.

#### Step 1. Spend the time on paper first

Write the steps in order and give each one a number.

| Step | Time | Running total |
| --- | ---: | ---: |
| Check who is asking | 150 ms | 150 ms |
| Search the notes | 400 ms | 550 ms |
| Write the answer | 1,900 ms | 2,450 ms |
| Check citations and access again | 250 ms | 2,700 ms |

The steps run one after another, so you add them. You are budgeting the wait for the complete answer. A phone assistant needs a different budget, for the wait until its voice starts, and [SPC-03](../SPC-03/README.md) covers that. This request has 300 ms to spare. A colleague suggests a reranker that takes 500 ms. The total becomes 3,200 ms and this request is late. You now know the real question: is a better search worth 500 ms, and where would that time come from?

There are three places to look. Write a shorter answer, because writing is the longest step. Rerank fewer results. Or use the slow step only for questions that need it.

#### Step 2. Judge speed on many requests

One request cannot tell you about 95% of them. Time a sample, sort it and look near the slow end. Suppose 20 questions took these times.

| Questions | Time for each | Within three seconds? |
| ---: | ---: | --- |
| 12 | 1.9 s | Yes |
| 6 | 2.4 s | Yes |
| 2 | 3.6 s | No |

18 of 20 are on time, which is 90%. The 95th percentile is the 19th time in the sorted list, 3.6 seconds. The target is missed. The average is 2.22 seconds, which looks comfortable and hides the problem. Always ask which questions the slow ones are. If both are about the oldest objects, one group of guides has a poor tool.

#### Step 3. Check access twice

People gain and lose access while the system runs. The first check decides what search may look at. The second decides what may be shown.

```mermaid
sequenceDiagram
    participant G as Guide
    participant A as Assistant
    participant P as Permission service
    participant S as Search
    G->>A: Ask about object 12
    A->>P: Which notes may this guide read
    P-->>A: Notes 12 and 40
    A->>S: Search notes 12 and 40 only
    S-->>A: Passage from note 12
    Note over P: Curator makes note 12 private
    A->>P: May this guide read note 12 now
    P-->>A: No
    A-->>G: I cannot answer. Please ask a curator
```

The guide asks a question. The assistant learns which notes this guide may read and searches only those. While the answer is being written, a curator makes note 12 private. The second check catches the change, so the assistant shows nothing from the note and suggests a person to ask.

The second check must sit immediately before display. A **cache**, a saved copy of an earlier result, needs it as well, because the copy was made when the rules were different.

#### Step 4. Decide how you will know the answers are good

Build a small set of real questions with the right page written beside each one. Then compare designs on the same set.

| What to count | Question it answers | A failure it catches |
| --- | --- | --- |
| Right page found | Did search return the page that holds the answer? | Good writing based on the wrong page |
| Answer supported | Does the cited page say it? | Invented steps |
| Correct refusals | Did it abstain when no page has the answer? | Confident guessing |
| Wrongly shown pages | Did anyone see a page they may not read? | A leak. The target is zero |
| Time per answer | Which questions were late? | A design that is good and too slow |

Start with the simplest search as a **baseline**. A clever design that cannot beat it is not worth its milliseconds.

#### Step 5. Price an answer

Providers usually charge separately for tokens you send and tokens you receive. Suppose the museum’s assistant sends 2,000 tokens at $0.003 per thousand and receives 300 at $0.015 per thousand.

- Input: 2 x $0.003 = $0.006
- Output: 0.3 x $0.015 = $0.0045
- One answer: $0.0105, so 10,000 answers cost $105

Say what the number leaves out: search, storage, retries and the people who check answers.

#### Step 6. Separate reading from doing

An assistant that reads can be wrong. An assistant that spends money can be wrong and cost something. Give the two different paths, checks and launch dates. The document that informs a decision never supplies the permission to act on it.

> [!WARNING]
> "The model will only do what the user is allowed to do" is a hope unless code enforces it. Point to the box on your drawing that says no.

## Worked example

This is the drill. Start your 35-minute timer now. Draw on paper and talk while you draw. If you have a partner, they play the service manager and answer only what you ask.

1. **Minutes 0-7.** The scenario gives you the target. Say it back and agree when the clock starts and stops. Ask about equipment IDs, document updates, access revocations and unsafe advice. Agree that missing evidence leads to an escalation. Reserve high-risk procedures for qualified staff.
2. **Minutes 7-17.** Draw **ingestion** (the slow path that prepares the manuals for search) and **serving** (the two-second path that answers a question) separately. Index text by equipment, version and page. Filter by access before retrieval and recheck permissions before display. An old index or cached response must never restore revoked access.
3. **Minutes 17-25.** Compare exact part-number search with hybrid search on labeled queries, which are test questions with the right page marked. Decide how you would measure recall (the share of needed pages that search returns), answer support, refusals and unauthorized disclosures. The toy example tests one permission change and a single latency trace. One response takes 100 ms for access, 320 ms for search, 1,080 ms for writing and 160 ms for verification. It uses 1,500 input tokens at $0.002 per thousand and 200 output tokens at $0.006 per thousand. Work out the total time, and estimate the token cost of 10,000 similar responses. These prices are illustrative.

Then go straight to [exercise 2](#2-intermediate--defend-two-changes-to-the-design) for minutes 25-32 and to the [interview](#interview) for minutes 32-35.

**Stop reading here until your timer has stopped.** Everything below in this section is for review.

<details>
<summary>After the timer · One drawing of the read path</summary>

```mermaid
flowchart TD
    A[Authenticated technician] --> B[Check account and equipment scope]
    B --> C[Search eligible manual versions]
    C --> D{Evidence still readable?}
    D -->|Yes| E[Answer with page and version]
    D -->|No| F[Abstain and offer escalation]
```


The path runs from top to bottom. The technician signs in, and the service works out which account and equipment they are attached to. Search looks only at manual versions they may read. Before anything is displayed, the service asks again whether the evidence is still readable. If yes, the answer appears with its page and version. If no, the assistant abstains and offers an escalation. Notice that the diagram has no arrow to a parts order.

</details>

<details>
<summary>After the timer · A sample answer for minutes 0-25, with commentary</summary>

This is one good performance. Compare the moves and their order with yours.

| Minute | What the candidate says or draws | Why this move earns credit |
| --- | --- | --- |
| 0 | "Two seconds until what? The first word, or a complete answer they can act on?" The manager says complete. | Fixes the measurement before designing for it. The two readings lead to different products. |
| 1 | "For every question, or for most?" They agree on 95%, measured from tap to full display. | A target now has a unit, a share and a start and end point. |
| 2 | "How does the assistant know which machine this is? Could two revisions look alike?" The manager says a plate carries the model and revision. | Finds the relevance check. Capturing the plate number makes search easier for free. |
| 4 | "How quickly does a manual change, and how quickly must lost access take effect?" The manager says manuals change monthly and access at once. | Two different clocks. Monthly suits an index. "At once" rules out trusting the index for permission. |
| 5 | "Which procedures could hurt someone?" The manager names gas and high voltage. "Those show a supervisor contact and no steps." | Sets a scope limit the customer agrees with, before any drawing. |
| 7 | Draws two lanes. The top lane: manuals in, split by page, tagged with equipment, version and who may read. | Separates slow preparation from the two-second path, so only one lane spends the budget. |
| 10 | Draws the lower lane: sign-in, scope, filter, search, write, check, show. Puts a red mark on filter and on check. | Two access checks are visible, each at a named place. |
| 13 | "If the plate is missing, I ask for it. I do not guess the closest model." | Turns a relevance failure into one short question. |
| 15 | "A saved answer goes through the last check too. Otherwise the cache hands back access that someone removed." | Applies the rule to the shortcut that usually breaks it. |
| 17 | "My baseline is exact part-number search. It is cheap, and technicians often have a number." | Begins with something simple that might be enough. |
| 19 | "I need about 100 past questions with the right page marked by a senior technician. I would include revoked users and questions with no answer, and read the results by type of question." | Names the size, the labeler, the awkward cases and the groups. |
| 21 | Adds 100 + 320 + 1,080 + 160 = **1,660 ms**. "340 to spare, on one request. I can’t claim 95% from that." | Does the sum and limits the claim in the same breath. |
| 23 | 1.5 x $0.002 + 0.2 x $0.006 = $0.0042. "Times 10,000 is **$42**, for tokens only." | Shows the working, and says what the figure covers. |
| 24 | "Writing takes 1,080 of the 1,660. If I need time back, I shorten the answer first." | Points at the largest item, where a saving matters most. |

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

> "I’d build a RAG pipeline. We chunk the manuals, embed them into a vector database and use the latest model to answer. We’d add a reranker for accuracy and stream the response so it feels instant. The system prompt tells it to only answer from the manuals and not to show restricted ones. For ordering, we give the agent a tool that calls the parts API. We’d use an LLM to evaluate quality."

RAG means retrieval-augmented generation: search for passages first, then let a model answer from them. The parts are real and the vocabulary is current. Here is what the interviewer writes down.

| What was said | What is missing | What it costs |
| --- | --- | --- |
| No questions | What two seconds covers, which revision, which procedures are dangerous | The target cannot be tested and the scope is unlimited |
| "The system prompt tells it not to show restricted ones" | A filter in code before search, and a check before display | The model has already read the restricted page. An instruction is a request, and requests can fail |
| "Add a reranker for accuracy" | Its time, and proof that it helps | The budget may already be spent |
| "Stream so it feels instant" | What may be shown before access is confirmed | Text that has been displayed cannot be taken back |
| "Give the agent a tool" for ordering | Who may buy, at what price, and what stops a double order | Next quarter’s risk arrives at launch |
| "An LLM to evaluate" | Labeled questions checked by a technician | Nobody has said what a right answer is |
| No numbers | Time, cost and sample size | The interviewer cannot tell whether it could work |

</details>

<details>
<summary>After the timer · Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-05`.

| Code | What it means |
| --- | --- |
| `{"A-v3-p7"}` and `set()` | A set with one page in it, and a set with nothing in it. A set holds each value once |
| `page in eligible` | True when the page is in the set |
| `x if condition else y` | Pick `x` when the condition is true, otherwise `y` |
| `sum([100, 320, 1080, 160])` | Add up the numbers in the list |
| `round(cost * 10_000, 2)` | Multiply by 10000, then round to two decimal places |

<!-- run-example -->
```python
def respond(page, eligible, current):
    """Show a page only if search was allowed to use it and the reader may still see it now."""
    return page if page in eligible and page in current else "ask supervisor"


visible = {"A-v3-p7"}
assert respond("A-v3-p7", visible, visible) == "A-v3-p7"
assert respond("B-v1-p1", visible, visible) == "ask supervisor"
print(respond("A-v3-p7", visible, set()))  # access was revoked after the search ran

elapsed = sum([100, 320, 1080, 160])  # auth, search, generation, verification
cost = (1500 * 0.002 + 200 * 0.006) / 1000  # prices are per thousand tokens
print(elapsed, "ms", round(cost * 10_000, 2), "dollars per 10k")
```

```text
ask supervisor
1660 ms 42.0 dollars per 10k
```

`eligible` is the set of pages the reader could see when search ran. `current` is what they may see at the moment of display. A page must be in both. The first printed line is the case where access was removed in between.

</details>

### Common mistakes

Read this table after your attempt.

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Checking access only before search | A revoked page is displayed because the check is a second old. | Check again immediately before any text or title is shown. |
| Claiming 95% from one timing | 1,660 ms looks like success, and rare equipment takes 3.5 seconds. | Time a sample, sort it, and look at the slow group. |
| Adding steps without taking time from others | Search improves and the product misses its target. | Keep the budget on the drawing and change it with every proposal. |
| Letting the prompt carry the permission rule | The model has read the page before it is told not to mention it. | Filter in code, so the page never reaches the model. |
| Treating a cited part as an approved purchase | A manual written years ago decides what gets bought today. | Give orders a separate path with its own permission and confirmation. |

## Field case

### A fast assistant that gets slower when it matters

The interviewer offers this fictional timing sample. Each of 100 technicians asks one question. Times include access checks, retrieval, generation and citation verification. Each answer in this sample has a valid citation. The service must finish within two seconds on at least 95% of requests.

| Request type | Count | Time for each complete answer |
| --- | ---: | ---: |
| Common parts | 90 | 1.2 seconds |
| Older equipment | 5 | 1.9 seconds |
| Rare equipment | 5 | 3.5 seconds |

Read the table from fastest to slowest. The first 95 answers meet the deadline, so the sample just passes. Every rare-equipment request misses it. Ask how costly a delay is for the technician who has travelled farthest.

A second ranking step adds 0.2 seconds to **every** request. Five older-equipment answers now take 2.1 seconds. Only 90 finish on time. Before adopting it, compare whether extra ranking actually helps identify the correct manual.

**Design change.** The interviewer proposes streaming the first sentence while the permissions check runs. It would make the assistant feel faster. What can the interface safely display?

<details>
<summary>Distinguish waiting feedback from the answer</summary>

Show a neutral progress message such as “Checking available manuals.” Hold back text, titles and citations until access is verified. A later denial cannot retract streamed content. Measure time to first feedback separately from time to a complete authorized answer. Recheck the slow equipment group after every change.

</details>

## Practice

### 1. Basic · Mark a mid-request permission change

A technician could read page 7 when the search ran. A supervisor revoked access before display. Draw a line at the last place you can prevent disclosure. What should the technician see?

<details>
<summary>Check your answer</summary>

Recheck the current permission immediately before returning any text or citation. Withhold the page and suggest asking a supervisor. A cache hit needs the same check.

The message should not name page 7. "You no longer have access to page 7 of the brake manual" tells the technician that the page exists. "I can’t answer this one. Please ask your supervisor" does not.

</details>

### 2. Intermediate · Defend two changes to the design

**Minutes 25-32.** A reranker adds 420 ms. A supervisor also asks for automatic ordering. On your diagram mark the point at which each proposal changes risk. Recommend what to launch and what to measure next.

1. Work out the new time for the traced request.
2. Say what evidence would persuade you to add the reranker.
3. List what must exist before the assistant can place an order.

You pass if your recommendation names a launch scope, one measurement and one thing you refuse for now.

<details>
<summary>Check your work</summary>

The trace now takes 2,080 ms. A single observation cannot establish p95, the 95th percentile. Compare tail latency and answer quality across representative traffic before adding the reranker. The $42 includes only modeled token usage. Track search, rechecks and retries too. Leave the ordering tool unavailable. A later release needs server-side purchase permissions, exact item and price confirmation, duplicate protection and an audit trail. A manual can describe a part but cannot authorize a purchase.

**A sample answer for these seven minutes, with commentary.**

| What the candidate says or does | Why this move earns credit |
| --- | --- |
| "1,660 plus 420 is 2,080. This request is now 80 ms late." | Starts with the fact. It says "this request" and claims no more. |
| "I’d test it on the labeled questions. If it only helps vague symptom questions, I’d run it only for those." | Turns yes or no into a design option with a test attached. |
| "Or I rerank ten results instead of fifty and see how much of the gain survives." | Offers a second cheap experiment. |
| Marks search for the reranker and draws a separate box off the page for ordering. | Shows that one change affects quality and time, and the other affects who can spend money. |
| "The first release reads and never buys. It can copy the part number so the technician can order the usual way." | Gives the supervisor something useful now without the risk. |
| "Before ordering: a check of who may buy, a screen with the exact item, price and quantity, a key so a double tap orders once, and a log." | A concrete list of conditions, so "later" has a meaning. |

**A common mistake.** Arguing about whether reranking is good in general. The interviewer gave you a number. Use it, then ask for the evidence that would change your mind.

</details>

### 3. Advanced · Choose a design from the evidence

Allow 45 to 60 minutes. You have five candidate designs and 40 labeled questions. Pick one to launch, using rules you set before you look at the scores.

All five check access before search (100 ms) and check citations at the end (160 ms). Time to write the answer depends on the question.

| Group | Questions | Writing time in ms |
| --- | ---: | --- |
| Has a part number | 24 | 500, 520, 540 and so on, up to 960 |
| Describes a symptom | 12 | 900, 930, 960 and so on, up to 1,230 |
| About a superseded model | 4 | 1,100, 1,150, 1,200, 1,250 |

| Design | Search | Rerank | Right page found, by group in the order above | Checks access again before display |
| --- | ---: | ---: | --- | --- |
| Word search | 120 | 0 | 23, 5, 1 | Yes |
| Hybrid | 320 | 0 | 23, 8, 2 | Yes |
| Hybrid, rerank 50 results | 320 | 420 | 23, 11, 3 | Yes |
| Hybrid, rerank 10 results | 320 | 140 | 23, 10, 3 | Yes |
| Hybrid, cached pages | 40 | 0 | 23, 8, 2 | No |

A design may launch only if its 95th percentile is at most 2,000 ms, no page is shown after access was removed, and no group does worse than word search. Among those that pass, choose the one that finds the most right pages.

1. **Predict.** Which designs fail, and on which rule? Write it down.
2. **Build.** Write a program that computes the 95th percentile, the number of late answers, the pages found and the leaks for each design. For leaks, test three readers: one who keeps access, one who loses it after the search and one who never had it.
3. **Advise.** In four sentences, tell the service manager what to launch, what it costs in quality, what the 40 questions cannot tell you and what you would measure in the pilot.

These pieces of Python help.

| Code | What it means |
| --- | --- |
| `[500 + 20 * n for n in range(24)]` | Build a list of 24 numbers. `n` runs from 0 to 23, so the last is 960 |
| `{"hybrid": (320, 0, (23, 8, 2), True)}` | A dictionary. The name `hybrid` leads to a group of four values |
| `for name, (search, rerank, found, rechecks) in DESIGNS.items():` | Take one design at a time and name its parts |
| `[w for group in WRITING.values() for w in group]` | Join the lists for all groups into one list |
| `sorted(values)[math.ceil(0.95 * len(values)) - 1]` | Sort, find the position that covers 95% (rounded up) and read that item. The `- 1` is there because positions count from 0 |
| `sum(t > 2000 for t in times)` | Count the late times. True counts as 1 and false as 0 |
| `all(f >= b for f, b in zip(found, baseline))` | Pair up two lists item by item, and ask whether every pair passes |
| `max(passing, key=passing.get)` | The name in the dictionary `passing` with the largest value |
| `f"{name:<21} {slow:>6}"` | Text with values filled in, padded to a width of 21 on the right and 6 on the left |

<details>
<summary>Compare with a worked solution</summary>

**What a correct result looks like.** Reranking 50 results finds the most pages, 37 of 40, and fails on speed: its 95th percentile is 2,200 ms with 12 late answers. Cached pages are the fastest at 1,500 ms and leak one page. Reranking 10 results passes every rule and finds 36, so it is the launch candidate.

Check one figure by hand. The 95th percentile of 40 values is the 38th in sorted order, because 0.95 x 40 = 38. The three longest writing times are 1,250, 1,230 and 1,200, so the 38th value uses 1,200. With 10 results reranked, that is 260 + 320 + 140 + 1,200 = 1,920 ms.

This solution was run as shown.

```python
import math

TARGET = 2000  # milliseconds for a complete, checked answer
FIXED = 100 + 160  # access check and citation check on every question

# Time to write the answer for each of 40 test questions, in milliseconds.
WRITING = {
    "part number": [500 + 20 * n for n in range(24)],
    "symptom": [900 + 30 * n for n in range(12)],
    "superseded model": [1100 + 50 * n for n in range(4)],
}
# search and rerank times, right pages found per group, and whether access is checked again before display
DESIGNS = {
    "word search": (120, 0, (23, 5, 1), True),
    "hybrid": (320, 0, (23, 8, 2), True),
    "hybrid + rerank 50": (320, 420, (23, 11, 3), True),
    "hybrid + rerank 10": (320, 140, (23, 10, 3), True),
    "hybrid, cached pages": (40, 0, (23, 8, 2), False),
}


def p95(values):
    """Nearest-rank 95th percentile: the smallest value that covers at least 95% of the list."""
    return sorted(values)[math.ceil(0.95 * len(values)) - 1]


def leaks(rechecks):
    """Count pages shown to a reader who lost access after the search ran."""
    cases = [(True, True), (True, False), (False, False)]  # (allowed at search, allowed at display)
    return sum(at_search and not now and not rechecks for at_search, now in cases)


print(f"{'design':<21} {'p95 ms':>6} {'late':>5} {'found':>6} {'leaks':>6}  verdict")
baseline = DESIGNS["word search"][2]
passing = {}
for name, (search, rerank, found, rechecks) in DESIGNS.items():
    times = [FIXED + search + rerank + w for group in WRITING.values() for w in group]
    slow, late, leaked = p95(times), sum(t > TARGET for t in times), leaks(rechecks)
    no_group_worse = all(f >= b for f, b in zip(found, baseline))
    ok = slow <= TARGET and leaked == 0 and no_group_worse
    if ok:
        passing[name] = sum(found)
    print(f"{name:<21} {slow:>6} {late:>5} {sum(found):>3}/40 {leaked:>6}  {'pass' if ok else 'fail'}")

best = max(passing, key=passing.get)
print("launch candidate:", best)
assert best == "hybrid + rerank 10"
```

```text
design                p95 ms  late  found  leaks  verdict
word search             1580     0  29/40      0  pass
hybrid                  1780     0  33/40      0  pass
hybrid + rerank 50      2200    12  37/40      0  fail
hybrid + rerank 10      1920     0  36/40      0  pass
hybrid, cached pages    1500     0  33/40      1  fail
launch candidate: hybrid + rerank 10
```

**A sample recommendation.** "Launch hybrid search that reranks ten results. It finds the right page for 36 of 40 test questions, against 29 for today’s word search, and it gives up one page compared with the slower version. Forty questions are few, and only four concern superseded models, so treat 3 out of 4 there as a hint. In the pilot I would track late answers and wrong pages for superseded models separately, every day."

**What a reviewer looks for.** The rules came before the scores. The fastest and the most accurate designs were both rejected, each for a stated reason. The leak is a gate that no score can buy back. The answer admits that the 95th percentile here rests on the two or three slowest questions, and that finding the right page does not yet prove the written answer is supported.

</details>

## Quiz

1. A request takes 1,660 ms. A second ranking step adds 420 ms. What can this observation establish?
   - A. All requests meet the target
   - B. This request now exceeds two seconds
   - C. 95% of requests are too slow

2. Which test covers a permission change while an answer is being prepared?
   - A. Revoke access after retrieval and check that display is blocked
   - B. Deny access before the search starts and verify that no page is returned
   - C. Revoke access after the full response and test only the next request

3. A manual recommends a part. What must authorize a future purchase?
   - A. The manual’s latest version
   - B. A high search score
   - C. A server-side permission check and explicit confirmation of the order

<details>
<summary>Answers and explanations</summary>

1. **B** — 2,080 ms is over the deadline. Measuring a percentile requires a sample of requests.
2. **A** — This tests the time between finding a passage and showing it.
3. **C** — A manual supplies product information. A purchase also needs a separate decision about who can spend money.

</details>

## Interview

**Minutes 32-35.** Defend the design in one minute, then score one point each for measurable latency, revocation at display, a retrieval baseline, cost boundaries and a separate write path. Rehearse the lowest-scoring decision.

Speak for one minute. Use the rest of the time for one follow-up question from your partner, or ask yourself "what would make you delay the launch?" Then stop the timer and open the answers.

<details>
<summary>After the timer · A sample defense, with commentary</summary>

> "We launch an assistant that reads manuals and answers with a page and a version. The target is a complete answer within two seconds for 95 of 100 questions, timed on the technician’s device. One traced request took 1.66 seconds, so I still need a real sample.
>
> Access is checked before search, and again just before display, so removing access works at once. If the evidence is missing or the job is dangerous, it names a person to call.
>
> My baseline is exact part-number search. Anything cleverer has to find more right pages in the same two seconds. Tokens cost about 42 dollars for 10,000 answers. Search, retries and expert review are extra.
>
> Ordering waits. It needs its own permission, a confirmation of item and price, and protection against double orders. One thing would delay the launch: a single page shown to someone who should not see it."

That is about 140 words, which fits in a minute at a calm pace.

| Point | Where it appears | Why it earns the point |
| --- | --- | --- |
| Measurable latency | "95 of 100 questions, timed on the technician’s device." | A share, a limit and a place to measure. It also refuses to overclaim from one trace. |
| Revocation at display | "And again just before display." | Names the moment, and explains what the second check adds to the first. |
| A retrieval baseline | "Anything cleverer has to find more right pages." | Sets the condition under which complexity is allowed in. |
| Cost boundaries | "Search, retries and expert review are extra." | Gives the figure and its edge. |
| A separate write path | "It needs its own permission." | States the conditions for later, so the refusal is a plan. |

</details>

<details>
<summary>After the timer · A weak defense, and what is missing</summary>

> "It’s a state-of-the-art RAG assistant with hybrid search and reranking. It’s fast, about 1.6 seconds, and very accurate because it cites its sources. Security is handled by the identity provider. We can add ordering in a later phase once the model is good enough."

| What was said | What is missing |
| --- | --- |
| "About 1.6 seconds" | That this is one request. The slow group is the one that matters. |
| "Accurate because it cites" | A test that the cited page supports the step. A citation can be real and irrelevant. |
| "Handled by the identity provider" | Sign-in proves who someone is. Which manual they may read now is a separate check. |
| "Once the model is good enough" | Ordering depends on permission and confirmation. A better model supplies neither. |
| No cost, no baseline | What it costs, and what it is better than. |

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

Give yourself 0, 1 or 2 for each row. Use your drawing and, if you recorded it, your narration.

| Behavior | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Define the target | Never said what the two seconds cover | Named the complete answer or the 95% share | Settled the start, the end and the 95% share before drawing |
| Access | In the prompt, or not at all | Only one of the two checks, or both with the cache forgotten | Filtered before search and checked at display, cache included |
| Relevance and support | One vague "accuracy" | Only one of them, or both with no response when they fail | Both, with what happens when each fails |
| Evaluation | "We’ll test it" | A labeled set or a baseline, or both without the awkward cases | Both, with refusals, revoked users and results by group |
| Time and cost | No figures | 1,660 ms or $42, or both with no limit stated | Both, each with its limit stated |
| Launch scope | Ordering included, or refused with no reason | Read-only at launch | Read-only at launch, with conditions for ordering |

**Read your total out of 12.**

- **10 to 12.** Do the Advanced exercise. Then repeat the drill for a different reader, such as a nurse or a tax clerk, and see which answers change.
- **7 to 9.** Repeat it tomorrow with a 1.5-second target. Decide aloud what you give up.
- **6 or fewer.** Reread [How it works](#how-it-works), redraw the museum sequence from memory, then run the drill again.

Write down your lowest row. Make it the first thing you do next time.

</details>

## Handoff

Ask the service manager for approved test manuals and a restricted-user fixture before a read-only pilot. A restricted-user fixture is a test account that is deliberately blocked from some manuals.

Here is that handoff as a note you could send.

> "The design for a read-only assistant is ready to test. It answers with a page and version, or it names someone to call. We have not measured speed on real questions yet, so please do not promise two seconds to technicians. To begin the pilot I need two things from you by Friday: the list of manuals approved for testing, and a test account that is blocked from at least one of them. Ordering is outside this pilot."

| Part | Where it appears |
| --- | --- |
| Outcome | A read-only design that is ready to test |
| Limitation | Speed is unmeasured and ordering is excluded |
| Next action | Send the approved manuals and a blocked test account |
| Owner | The service manager, by Friday |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**Search products can apply document permissions for you.** You still have to test them. Status checked on 25 December 2026.

| Tool | What it offers | What its documentation says |
| --- | --- | --- |
| Azure AI Search, which Microsoft now also calls Foundry IQ, document-level access | Filters results by the signed-in user’s permission when the query runs | Permission filtering for SharePoint and for Azure Data Lake Storage Gen2 is generally available. Sensitivity label enforcement is in preview |
| Azure AI Search, semantic ranker | A second ranking step over the first results | Only the top 50 results go forward to it |
| OpenAI Agents SDK 0.30.0, guardrails | Checks that run on input and output | Input checks run in parallel with the agent by default, so with streaming you can receive text before a check fails |

The last row is the field case in a real library. A check that must finish first has to be set to block. Read the default before you rely on it.

**The slow end gets worse as you add parts.** If an answer needs three services at once, it waits for the slowest of them. An average hides this. Google’s book on site reliability engineering shows a service whose typical request looks steady while its slowest requests change a great deal, and recommends percentiles for that reason. Record time per step for each request, so you can see which step made a slow one slow.

**Two clocks for a streamed answer.** Time to first token is how long until the first piece of text arrives. Total latency is how long until the last. Report both, and add a third for products like this one: time to a complete, checked answer.

**Ordering is a separate product.** When it comes, the model proposes and three other parts decide.

```mermaid
flowchart TD
    A[Model proposes a part] --> B{May this person buy it}
    B -->|No| C[Show the usual ordering route]
    B -->|Yes| D[Show exact item, price and quantity]
    D --> E{Technician confirms}
    E -->|No| F[Place no order]
    E -->|Yes| G[Order once and write the log]
```

The model’s only job is the first box. A server check then decides whether this person may buy the part. If they may, a screen shows the exact item, price and quantity. Nothing is ordered until the technician confirms, and one confirmation creates one order and one log entry. The OWASP guidance on excessive agency recommends the same two controls: a person approves high-impact actions, and code outside the model checks that every request is allowed.

**Where this lesson’s version breaks.**

- Real manuals contain scanned pages, tables and wiring diagrams. Finding the right page may depend on reading them correctly first.
- Permission data has its own delay. "At once" is only as fast as the system that records the change. Ask how long that takes.
- Labels go stale. When a manual is replaced, the right page for a test question changes too.
- Safety rules differ by industry and country. The customer’s safety and legal teams decide which procedures the assistant may show.

### A real case

Design questions from interviews are usually private. Inato, a company that works on clinical trials, put its AI engineer take-home assignment in a public repository, [inato/ai-engineer-test](https://github.com/inato/ai-engineer-test). This is a snapshot as opened on 25 December 2026. The last change was on 29 August 2025, and the repository was archived in September 2026, so it may no longer be in use.

The task has the shape of this lesson. When a hospital applies to join a trial, reviewers read the lead physician’s CV to see which earlier trials that person worked on. The candidate builds a program that takes a CV as a PDF and one target trial, and decides whether the CV includes the trial. The repository describes 43 CVs and a file with the correct answer for each. The brief asks for no more than three hours. It says to begin with a simple approach as a baseline for comparison, and it values clean code and insightful evaluation above repeated attempts to raise the score. AI coding tools are welcome, and the candidate is expected to understand the trade-offs behind every choice, including choices the AI made.

Set that beside this drill. The labeled file is what lets anyone say one design beats another. The baseline comes first. A useful evaluation would ask which kinds of CV fail, in the way the Advanced exercise looked at each group. The difference is scope: the brief has no live users, so it leaves out access changes, a time limit and an action that costs money. In a live design round you would raise those yourself. Other employers ask for different things, so follow the instructions you are given.

### Project task

Build the read path with no model and prove that its checks hold. Allow 60 to 120 minutes. You need only Python.

A fictional lift maintenance firm, Ravensby Lifts, has two regional teams. Each team may read its own manuals. Some pages cover brake work, which only certified staff may do.

1. **Build the basic version.** Write 12 short manual pages as a Python list. Give each an ID, a lift model, a version, a team, a brake flag and one sentence of text. Include two models with similar names, such as R20 and R200. Give each user a team, and a yes or no for brake certification. Write `answer(user, model, question)`. It keeps only pages for exactly this model that this user may read, which leaves out brake pages for uncertified staff. It ranks them by shared words, ignoring small words such as "the", and returns the text with its page ID. If fewer than two words match, it returns "ask supervisor".
   **Check.** Six questions behave as you wrote down in advance. Two plain questions and one about the similarly named model return the right page. One about another team’s manual, one that no page answers and one about brakes from an uncertified user return "ask supervisor".
2. **Extend it.** Add the second access check, a cache of earlier results and a way to remove a user’s access between search and display. Store each cached result under the user, the model and the question together. Then write 20 labeled questions in three groups: same words as the page, different words for the same thing, and questions that must be refused. Print pages found, correct refusals and wrongly shown pages for each group. Do it for your word ranking and for a simple baseline that returns the first readable page for the model.
   **Check.** Removing access mid-request returns "ask supervisor" with and without a warm cache, meaning one that already holds the answer. When you delete the second check on purpose, your test fails. Wrongly shown pages are zero in the final version.
3. **Harden it.** Give every step a pretend duration in milliseconds from a seeded random generator. For example, use 60 to 140 for access, 200 to 400 for search, 700 to 1,500 for writing and 100 to 200 for the last check. Refused questions skip the writing. Add a step that improves ranking and costs 150 to 250 ms, such as a small table of synonyms. Write your rule for accepting it before you see any result, for example "no group finds fewer pages, and at least 15 of 20 seeds have a 95th percentile of 2,000 ms or less". Then run 20 seeds with and without the step. Write one page for the service manager: the drawing, the launch scope, the time and cost with their limits, and the conditions for ordering. For the cost, assume the token counts and prices from the drill.
   **Check.** The same seed prints the same numbers twice. Your page says how many of the 20 seeds passed each way, and the rule was written before the result. A friend can name what the assistant refuses to do.

These two pieces of Python help with step 3. `rng = random.Random(7)` makes a random number source that repeats the same sequence for the same seed, here 7. `rng.randint(60, 140)` draws a whole number from 60 to 140.

**Why 20 seeds.** In our trial with these ranges, 16 of 20 seeds met the target without the synonym step and 1 of 20 met it with the step. One lucky seed would have approved a step that usually fails. The step also raised the "different words" group from 1 page found to 6 of 6, so the tempting answer was the wrong one under that rule. A third design runs the step only when the first search finds too little. Your numbers will differ.

**Two traps.** Draw the extra step’s duration for every question, even in the version that does not use it. Otherwise every later number changes too, and you compare two different samples. And with six or seven questions in a group, the 95th percentile is simply the slowest one, so call it that.

This is a small version of the portfolio project [CAP-02](../CAP-02/README.md), and the drill is practice for the [mock interview](../../PLAN.md#mock-interview).

### Keep learning

- [Inato, AI engineer technical assignment](https://github.com/inato/ai-engineer-test). Read the brief and spend 20 minutes on a design and an evaluation plan before you think about code. Suits an Intermediate reader.
- [Service Level Objectives](https://sre.google/sre-book/service-level-objectives/), chapter 4 of Google’s free book on site reliability engineering. Read the part on indicators for why percentiles beat averages. Suits an Intermediate reader.
- [Reducing latency](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency) in Anthropic’s documentation. Short definitions of latency and time to first token, and the usual ways to save time. Suits a Basic or Intermediate reader.
- [Document-level access control in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview). Shows several ways to carry permissions into search. Compare them with your drawing. Suits an Advanced reader.
- [OWASP, Excessive Agency, 2026 edition](https://genai.owasp.org/llm2026/llm032026-excessive-agency/). The risks of letting a model act, with a list of controls to use when a customer asks for ordering. Suits an Intermediate or Advanced reader.

## Sources

- [Azure document access](https://github.com/Azure-Samples/azure-search-openai-demo/blob/9e8fe4299478c9d9512028e8483581bc79ab577d/docs/login_and_acl.md#verifying-acl-filtering) illustrates document-level controls, with a script that compares results for different callers.
- [OpenAI Agents SDK guardrails](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/guardrails.md#execution-modes) explains why parallel input checks alone cannot prevent an early action, and what can reach the user while streaming. Version 0.30.0.
- [Microsoft, document-level access control](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview) and [semantic ranking](https://learn.microsoft.com/en-us/azure/search/semantic-search-overview) support the tool table. Opened 25 December 2026.
- [Inato, ai-engineer-test](https://github.com/inato/ai-engineer-test) is the brief summarized under A real case. Opened 25 December 2026. Archived September 2026.
- [Google SRE book, Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) explains why percentiles show what averages hide.
- [Anthropic, Reducing latency](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency) defines latency and time to first token.
- [OWASP, LLM03:2026 Excessive Agency](https://genai.owasp.org/llm2026/llm032026-excessive-agency/) recommends human approval for high-impact actions and authorization checks that do not rely on the model.

---

[← System design at a whiteboard](../IVW-04/README.md) · [Interview practice](../../topics/IVW.md) · [Take-home and live defense →](../IVW-06/README.md)
