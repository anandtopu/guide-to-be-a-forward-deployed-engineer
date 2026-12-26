# RET-01 · Ingestion, OCR and chunk boundaries

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 1 of 7

**50 minutes** · Intermediate · Builds on [DAT-06](../DAT-06/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Split a policy into searchable passages without losing the meaning, source or access rules.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first lesson on search, and it explains the subject from the ground up. Every company, policy and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). The examples need Python 3.10 or later and no network.

**You should be able to**

- Decide what to do with a record that is incomplete or unclear. [DAT-06](../DAT-06/README.md#key-idea) teaches you to hold it for review.
- Say who may see a piece of information and why every copy needs the same care. [SEC-01](../SEC-01/README.md#key-idea) teaches this.
- Read a short Python program that uses lists, dictionaries and a function. [ENG-02](../ENG-02/README.md#worked-example) walks through one, and explains CSV files too. Python that ENG-02 does not cover is explained here before each program.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Document.** One whole source, such as a policy, a manual or a web page, before anyone splits it. New in this lesson.
- **Passage.** A short part of a document that search can return on its own. Some teams call it a chunk. New in this lesson.
- **Chunk.** Another word for a passage. To chunk a document is to split it into passages. New in this lesson.
- **Search index.** A prepared copy of the passages, arranged so that a program can find the right ones quickly. New in this lesson.
- **Retrieval.** The step that searches the index and picks the passages to show a person or hand to a model. New in this lesson.
- **Top k.** The k best matches, where k is a number you choose. Top 3 means the three best. New in this lesson.
- **Metadata.** Facts about a passage, such as its source, page, version and permitted readers. New in this lesson.
- **OCR.** Short for optical character recognition. Software that looks at a picture of text and estimates which characters it shows. New in this lesson.

**Ready check**

<details>
<summary>1. A supplier’s file says "price 300" and gives no unit. What should your importer do with that row?</summary>

Hold it in a review area with the reason and ask the supplier. If 300 means cents and you read it as dollars, the price is wrong by a factor of a hundred. This lesson treats an unclear scan the same way. If that was unfamiliar, reread the [key idea in DAT-06](../DAT-06/README.md#key-idea).

</details>

<details>
<summary>2. A page holds nine lines anyone may read and one line for supervisors only. You store the page as a single record. Who may read that record?</summary>

Only supervisors. A record takes the level of its most sensitive part. Splitting the page lets staff see the nine open lines. If you missed this, reread the [key idea in SEC-01](../SEC-01/README.md#key-idea).

</details>

**Pick your path.** New to search: read in order. Know what a chunk and top k are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A search engine often returns only a small part of a document. Put enough context in that part to let someone read it safely. That part is called a **passage**, or a **chunk**. The facts you keep beside it are its **metadata**, which records where the passage came from and who may see it.

A timetable cell says "08:15". By itself that could be the departure or the arrival. "Weekday departure from Central, 08:15" retains the row and column headings. Keeping the timetable date also lets a traveler verify the service is current.

### Why an assistant needs passages at all

Many customers want an assistant that answers questions about their own rules. Behind it is a **language model**, a program trained on a very large amount of text to continue whatever text it is given. [AIM-02](../AIM-02/README.md) opens one up. You do not need it here. Three facts are enough.

| Fact about the model | What it means for the customer |
| --- | --- |
| It learned from text gathered before a certain date | It has never read this customer’s private leave policy, or last week’s change to a public one |
| It writes text that sounds likely | Asked about a policy it has not seen, it can produce a confident, wrong number |
| It can read only a limited amount per question | You cannot always hand it every document the customer owns |

So you do what you would do for a new colleague at the help desk. You do not hope she guesses the leave policy. You find the right paragraph, put it in front of her and say, "Answer from this." Finding that paragraph is **retrieval**. The whole method, finding the text and then handing it to a model along with the question, is called **retrieval-augmented generation**, or RAG for short.

### One tiny search by hand

Four passages make up the whole collection. A collection of texts is often called a **corpus**.

| ID | Passage |
| --- | --- |
| P1 | Leave: permanent staff receive 20 days each year |
| P2 | Leave: seasonal staff receive 8 days each year |
| P3 | Parking: staff park in the north yard |
| P4 | Expenses: send receipts within 30 days |

Someone asks, "How many days leave do seasonal staff receive?" Score each passage by counting the words it shares with the question. That is a simple scoring rule. [RET-02](../RET-02/README.md) covers better ones.

| ID | Shared words | Score | Place |
| --- | --- | --- | --- |
| P2 | days, leave, receive, seasonal, staff | 5 | 1 |
| P1 | days, leave, receive, staff | 4 | 2 |
| P3 | staff | 1 | 3, tied |
| P4 | days | 1 | 3, tied |

Now choose how many passages to hand over. That number is **k**, and the winners are the **top k**. With k = 1 the model receives P2 alone and can answer "8 days". With k = 2 it also receives P1, which is harmless here. With k = 4 it receives the parking rule and the expenses rule too. A bigger k gives the right passage more chances to be included and gives the reader more text that does not matter.

Look at what made this work. P2 says who it is about, what it measures and which rule it belongs to. Suppose the passage had been stored as the bare table cell `8`. It shares no word with the question, so it scores 0 and is never found. If it were found, nobody could tell what the 8 meant. No later step can repair that. The quality of the answer was decided when the document was cut up, which is why this lesson comes first.

A customer cares because this failure is quiet. The assistant replies smoothly with a number from the wrong row, and an employee plans a holiday around it.

## Scenario

A benefits team needs searchable leave rules. Page one contains a table of allowances. Page two is a scan with an exception for supervisors. A search result that says only "20" could mislead both groups.

The benefits lead puts it this way: "People ring us all day about leave. I want them to look it up. But the last tool told a seasonal worker he had 20 days, and it showed everyone a rule that only supervisors should see." You succeed when each allowance can be found and understood on its own, points back to its page, and the supervisor rule reaches supervisors only.

### How it works

**Ingestion** is the work of turning source files into searchable records. It happens ahead of time, before anyone asks anything. You do five things in order.

#### Step 1. Get the text out

How you read a file depends on what is inside it.

| Source | How the text is stored | How to read it | What tends to go wrong |
| --- | --- | --- | --- |
| Spreadsheet, CSV, web page | As characters with structure | A parser recovers headings, table rows and text directly | A header row is mistaken for data |
| PDF made from a word processor | As characters placed on a page | A PDF parser | Columns run together, table cells lose their headings |
| Scan or photo | As a picture | **OCR** | Similar shapes are confused, faint marks vanish |

A parser reads what is written in the file. OCR estimates words from pixels and can confuse letters with digits. It usually reports a **confidence score**, its own estimate of how reliable a reading is, from 0 to 1 or 0 to 100. Use the score to decide what a person looks at first. Choose the cutoff by comparing OCR output with a sample of the customer’s real scans.

> [!WARNING]
> A confidence score covers the characters the software found. It says nothing about a mark it missed. A row can score 0.99 and still have lost the star that pointed to a footnote.

#### Step 2. Capture the page and the access rule

Record the document, version, page and permitted readers now, while you still know them. After the text is cut up, no one can tell which page a sentence came from.

#### Step 3. Hold what you cannot trust

An uncertain reading goes to a review queue. So does a page with no stated readers. Neither one goes into the index with a guess attached.

```mermaid
flowchart TD
    A[Policy] --> B[Read table cells]
    A --> C[Recognize scanned text]
    C --> D{Confident enough}
    D -->|No| R[Review queue]
    D -->|Yes| E[Passage plus metadata]
    R -->|Corrected by a person| E
    B --> E
    E --> F[Search index]
```

The diagram shows the policy taking two routes. Table cells are read directly and become passages with metadata. Scanned text goes through OCR and then a question: is the reading confident enough? If yes, it becomes a passage too. If no, it waits in a review queue until a person corrects it. Only finished passages enter the search index.

#### Step 4. Choose where to cut

A passage must make sense on its own. The simplest way to split text is by length, and it ignores meaning. Take these two sentences, where the second is for supervisors only.

> Seasonal staff receive 8 days each year. Supervisors may approve 10 extra days for a family emergency.

Cut every 35 characters and you get three pieces.

| Piece | Text | Problem |
| --- | --- | --- |
| 1 | `Seasonal staff receive 8 days each` | Lucky. The number kept its owner |
| 2 | `year. Supervisors may approve 10 ex` | The word "extra" is cut in half, and a restricted rule has joined an open one |
| 3 | `tra days for a family emergency.` | Days of what, and approved by whom? |

A common repair is **overlap**: each piece repeats the last few characters of the one before. With an overlap of 10, one piece reads `rs may approve 10 extra days for a `. The amount is whole again. The word "Supervisors" is now the one that got cut. Overlap softens a bad boundary and does not remove it.

The better habit is to cut where the document itself changes subject.

| Way to split | Good for | Watch out for |
| --- | --- | --- |
| Fixed length, often with overlap | Long plain prose with no headings | It cuts tables, lists and conditions anywhere |
| By heading or section | Policies, manuals, web pages | A long section may still need splitting. Repeat its heading in each part |
| One passage per table row | Price lists, allowances, timetables | Carry the column headings and the unit into every row |
| By access rule, always | Any document with mixed permissions | Mixed permissions require separate chunks, however short they are |

Two rules hold for every method. Carry the heading and unit into each row. Keep an exception together with the thing it limits, and preserve its visibility.

Size is a trade. Short passages can isolate a useful fact. Longer passages can keep a condition beside it but may bring unrelated rules into a search result. Test a proposed boundary by reading the passage with the rest of the file covered. If you cannot tell what it means, neither can the reader.

#### Step 5. Store the words and the facts about them

The words a reader sees and the fields a search service uses serve different purposes.

| Part of a searchable record | Example | Why keep it |
| --- | --- | --- |
| Passage text with the team, amount and unit | Seasonal receives 8 days | Lets a reader interpret a match |
| Document ID, version, page and section | Leave policy, v3, page 1, Leave | Lets a reviewer find the exact source |
| Allowed reader group | staff | Lets the service exclude restricted matches |

The **search index** is where these records live. Think of the index at the back of a book: somebody prepares it once so that every later reader can find things fast.

## Worked example

The policy is version 3. Before you read the steps, predict how many passages staff should be able to find, and how many a supervisor should be able to find.

1. **Read the table.** On page 1 the first line is `Team,Days`. Python’s CSV reader pairs `Permanent,20` and `Seasonal,8` with those headings. Each row becomes a sentence: "Permanent receives 20 days" and "Seasonal receives 8 days". Both get the metadata Leave, page 1, v3, staff.
2. **Read the scan.** On page 2, a simulated scan reads "Approve 1O extra days" with confidence 0.68. Look closely at the second character in `1O`. The score falls below the exercise’s 0.90 cutoff, so the passage goes to review. The index still holds two passages.
3. **Correct it.** A person compares the text with the page. The corrected scan reads "Approve 10 extra days" with confidence 0.97. Index it as a separate supervisor-only exception with the metadata Exception, page 2, v3, supervisors. Staff can still find both general allowances. OCR confidence alone cannot certify accuracy.
4. **Search as staff.** The question is "seasonal days" with k = 1. The seasonal passage shares two words and the permanent passage shares one. The top 1 is "Seasonal receives 8 days", and it carries its source, Leave page 1 v3.
5. **Search for the exception twice.** The question is "extra". For a member of staff the supervisor passage is left out before scoring, and no other passage contains the word. The result is an empty list. For a supervisor the same question returns the exception with its page.

So staff can find two passages and a supervisor can find three.

```mermaid
sequenceDiagram
    participant S as Seasonal worker
    participant A as Leave assistant
    participant I as Search index
    participant M as Model
    S->>A: How many days do seasonal staff get
    A->>I: Question, readers staff, k is 1
    I-->>A: Seasonal receives 8 days, Leave page 1 v3
    A->>M: Question plus that passage
    M-->>A: Seasonal staff receive 8 days
    A-->>S: Seasonal staff receive 8 days, Leave page 1 v3
```

The diagram shows what happens later, when someone asks. The worker asks the assistant. The assistant sends the question, the worker’s reader group and k to the search index. The index returns one passage with its source. The assistant hands the question and that passage to the model, which words the answer. The worker sees the answer with its page. The model never saw the supervisor rule, because the index did not return it. The program below stops at the search step and calls no model.

The question names seasonal staff for a reason. "How many days do I get" shares only the word "days" with both allowances, so the two would tie and the wrong one could win. Many assistants add facts they know about the signed-in person, such as the team, to the question before they search.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md) explained loops, functions, lists, tuples, `append` and `assert`. These pieces are new.

| Code | What it means |
| --- | --- |
| `csv.DictReader(table)` | The CSV reader from ENG-02. It accepts a list of lines as well as a file |
| `f"{row['Team']} receives {row['Days']} days"` | An **f-string**. Python replaces each part in braces with its value, which gives `Permanent receives 20 days` |
| `print(*passage)` | The star hands over the items of the tuple one at a time, so they print side by side |
| `chunks[-1][:4]` | Position `-1` is the last item of a list. `[:4]` takes the first four values inside it |
| `question.lower().split()` | Change the text to lower case, then cut it at the spaces into a list of words |
| `set(...)` | A **set**, a collection that holds each item once and in no particular order |
| `len(words & other)` | `&` gives the items that two sets share. `len` counts them |
| `if reader in groups and shared:` | Go on only when the reader group is in the set and the count is not zero |
| `(-shared, text, source)` | The count is stored as a negative number, so that the highest count sorts first |
| `sorted(scored)[:k]` | Sort from smallest to largest and keep the first `k`. A tie is settled by the text, in alphabetical order |
| `for _, text, source in ...` | Unpack three values on each pass. The underscore marks a value the loop does not use |

The program handles one policy, so it leaves out the document ID. A real index needs it.

The first line of output is the review decision. The next three lines are the finished passages. The last three are the searches from steps 4 and 5.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py RET-01`.

<!-- run-example -->
```python
import csv

table = ["Team,Days", "Permanent,20", "Seasonal,8"]
chunks = []
for row in csv.DictReader(table):
    text = f"{row['Team']} receives {row['Days']} days"
    chunks.append(("Leave", 1, "v3", "staff", text))

def scan(text, confidence):
    if confidence < 0.90:
        return "review"
    chunks.append(("Exception", 2, "v3", "supervisors", text))
    return "indexed"

print(scan("Approve 1O extra days", 0.68))
assert len(chunks) == 2
assert scan("Approve 10 extra days", 0.97) == "indexed"
for passage in chunks:
    print(*passage)
assert chunks[-1][:4] == ("Exception", 2, "v3", "supervisors")

def search(question, groups, k):
    words = set(question.lower().split())
    scored = []
    for section, page, version, reader, text in chunks:
        shared = len(words & set(text.lower().split()))
        if reader in groups and shared:
            scored.append((-shared, text, f"{section} page {page} {version}"))
    return [f"{text} [{source}]" for _, text, source in sorted(scored)[:k]]

print("top 1:", search("seasonal days", {"staff"}, 1))
print("staff:", search("extra", {"staff"}, 1))
print("supervisor:", search("extra", {"staff", "supervisors"}, 1))
assert len(search("days", {"staff"}, 5)) == 2
```
```text
review
Leave 1 v3 staff Permanent receives 20 days
Leave 1 v3 staff Seasonal receives 8 days
Exception 2 v3 supervisors Approve 10 extra days
top 1: ['Seasonal receives 8 days [Leave page 1 v3]']
staff: []
supervisor: ['Approve 10 extra days [Exception page 2 v3]']
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Storing table rows without their headings | "20" matches no question, or matches the wrong one | Write the team, the measure and the unit into every row passage |
| Splitting every document at one fixed length | A condition lands in a different passage from the rule it limits | Cut at headings and rows first. Use length only for sections that are still too long |
| Treating a high OCR score as proof | A missing star or a clean-looking wrong digit is published | Compare money, dates and allowances with the page image |
| Keeping mixed permissions in one passage and hiding part of it on screen | Search and the model still receive the restricted text | Split by access rule, and filter by reader before scoring |
| Filling in missing metadata with a default such as "everyone" | A restricted page becomes public without anyone deciding so | Hold the page until its owner states who may read it |

## Field case

### Keep the footnote attached to the fare

A transit agency supplies a fictional PDF. Its search assistant gives the correct price to the wrong passengers. Review what the parser extracted.

| Page | Element | Extracted text |
| --- | --- | --- |
| 6 | Heading | Weekend passes, effective June |
| 6 | Table columns | Passenger, one day, three days |
| 6 | Row | Adult, $8, $17 |
| 7 | Continued row | Child*, $3, $7 |
| 7 | Footnote | * Ages 6–12 with a paying adult |

A **chunk** is the unit that search can return alone. Reading the child row alone leaves two unexplained prices. Returning all of page 7 still loses the ticket durations. Check the page image for matching column positions and a continued table before carrying the headings forward.

For a three-day child pass, save a passage that includes June, the weekend restriction, $7, the age range and the accompanying adult. Cite pages 6–7 of this version. Preserve the star in the extracted row so reviewers can trace the exception. Repeating the conditions costs storage but lets each fare stand on its own.

**A rescan changes the evidence.** The star vanishes from the child row and the parser reports 99% confidence. Can you publish the price?

<details>
<summary>Decide which records to hold</summary>

Hold the child passage until someone checks the marker against the scan. High confidence in recognized characters cannot establish that a symbol was never omitted. Other independently verified rows can proceed.

</details>

## Practice

### 1. Basic · Spot the risky character

The scan says `Approve 1O extra days`. What makes this wording risky even though you might guess its meaning?

<details>
<summary>Check your reasoning</summary>

The second character in "1O" is a capital O. Treating a guess as a verified number could change an allowance. Hold it for review.

</details>

### 2. Intermediate · Add a new row and audit the evidence

Allow ten minutes. Save the example as a file of your own.

1. Add a temporary team with five leave days to the input table in a copy. Predict the passage count before and after the corrected scan.
2. Update the first count check and run the copy. Find the new row and the exception. Record the source details an authorized supervisor needs to verify them. The last check in the file, on a staff search for "days", will also need a new number.
3. Imagine the exception arrives with its visibility field missing. Write a handling rule and explain why you chose it.

<details>
<summary>Check your work</summary>

Append `"Temporary,5"` to the table before the loop and change the first count to three. Expect four passages after the corrected scan. The last check becomes three, because staff can now find three rows that contain "days". A reviewer needs the source document, version, page and section. Reject missing access metadata before indexing. If numbers appear without units, inspect the parser’s header mapping.

The new row should read `Leave 1 v3 staff Temporary receives 5 days`. The exception stays on page 2 and remains restricted to supervisors.

</details>

### 3. Advanced · Prove that your cuts keep the answer whole

Allow 45 to 60 minutes. Use only the Python standard library.

Stonecrop is a fictional campsite with a three-page handbook. A parser has already read it into a list of elements. The fee table continues onto page 2. One row has a star that points to a note. One rule is for staff only. One line arrived with no reader group.

Copy this data into a new file. Each question comes with the facts that a single passage must contain to answer it.

```python
# (page, kind, text, readers) as a parser might return them. Fictional.
ELEMENTS = [
    (1, "heading", "Pitch fees from 1 April", "all"),
    (1, "columns", "Pitch|One night|Three nights", "all"),
    (1, "row", "Small tent|18|48", "all"),
    (1, "row", "Large tent|26|69", "all"),
    (2, "row", "Motorhome*|34|90", "all"),
    (2, "note", "* Electric hookup included", "all"),
    (2, "heading", "Quiet hours", "all"),
    (2, "text", "Keep noise down from 22:00 to 07:00.", "all"),
    (3, "heading", "Refunds", "all"),
    (3, "text", "Cancel seven days ahead for a full refund.", "all"),
    (3, "text", "The duty manager may waive this for illness.", "staff"),
    (3, "text", "Unclaimed deposits go to box 7.", None),
]
QUESTIONS = [
    ("price of three nights in a motorhome", ["motorhome", "three nights", "90"]),
    ("one night fee for a large tent", ["large tent", "one night", "26"]),
    ("does the motorhome pitch include electric hookup", ["motorhome", "electric hookup"]),
    ("when do quiet hours start", ["quiet hours", "22:00"]),
    ("how many days ahead to cancel for a refund", ["cancel", "seven days", "refund"]),
]
```

1. **Cut by length.** Write `fixed(size, overlap)`. Join the text of the elements that anyone may read with spaces, then cut it into pieces of `size` characters, each repeating `overlap` characters of the piece before.
2. **Cut by structure.** Write `structured()`. Make one passage per table row and one per text line. Carry the heading into each, and the column headings into each row. Attach the note to the starred row only. Keep the reader group and every page the passage depends on. Return the held elements separately.
3. **Search.** Score by shared words. Count any unbroken run of letters, digits or colons as one word, in lower case. The plain `split()` from the worked example is too crude here, because it reads `Motorhome*|34|90` as a single word. Leave out passages the reader may not see before you score. Break ties by passage order.
4. **Measure.** A question passes when the top 1 passage contains every needed fact, ignoring capitals. Print the number of passages and the score out of 5 for a size of 60, for 60 with an overlap of 20, for 120, and for your structured version.
5. **Check access.** Search for "waive refund for illness" as the public and as staff.

Hand in the program, its output and three sentences for the site manager: which method you would ship, what you held back, and what your test does not show.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `re.findall(r"[a-z0-9:]+", text)` | A list of every unbroken run of lower-case letters, digits and colons in the text |
| `[f(p) for p in passages if test]` | Build a list from the items that pass the test |
| `range(0, end, step)` | The numbers 0, `step`, twice `step` and so on, stopping before `end` |
| `zip(columns[1:], cells[1:])` | Pair the first item of one list with the first of the other, then the second with the second |
| `any(...)` and `all(...)` | True when at least one item is true, and true when every item is |
| `text.rstrip("*")`, `text.lstrip("* ")` | Remove those characters from the right end, or from the left end |
| `f"{name:20}"` | Pad the value with spaces to 20 characters, so the columns line up |

Put the program below the data.

```python
import re


def words(text):
    return set(re.findall(r"[a-z0-9:]+", text.lower()))

def search(passages, question, groups, k):
    asked = words(question)
    scored = [(-len(asked & words(p["text"])), n) for n, p in enumerate(passages)
              if p["readers"] in groups and asked & words(p["text"])]
    return [passages[n] for _, n in sorted(scored)[:k]]

def fixed(size, overlap):
    text = " ".join(t for _, _, t, readers in ELEMENTS if readers == "all")
    step = size - overlap
    return [{"text": text[i:i + size], "readers": "all"}
            for i in range(0, max(1, len(text) - overlap), step)]

def structured():
    passages, held = [], []
    heading, start, columns, rows = "", 0, [], {}
    for page, kind, text, readers in ELEMENTS:
        if readers is None:
            held.append((page, text))
        elif kind == "heading":
            heading, start, columns, rows = text, page, [], {}
        elif kind == "columns":
            columns = text.split("|")
        elif kind == "row":
            cells = text.split("|")
            star = cells[0].endswith("*")
            name = cells[0].rstrip("*")
            facts = ", ".join(f"{c} {v}" for c, v in zip(columns[1:], cells[1:]))
            passage = {"text": f"{heading}. {columns[0]} {name}. {facts}.",
                       "pages": sorted({start, page}),
                       "readers": readers, "star": star}
            passages.append(passage)
            rows[name] = passage
        elif kind == "note":
            for passage in rows.values():
                if passage["star"]:
                    passage["text"] += " " + text.lstrip("* ") + "."
        else:
            passages.append({"text": f"{heading}. {text}", "pages": sorted({start, page}),
                             "readers": readers, "star": False})
    return passages, held

def score(passages, k):
    good = 0
    for question, needed in QUESTIONS:
        found = search(passages, question, {"all"}, k)
        good += any(all(n in p["text"].lower() for n in needed) for p in found)
    return good

smart, held = structured()
versions = [("fixed 60", fixed(60, 0)), ("fixed 60 overlap 20", fixed(60, 20)),
            ("fixed 120", fixed(120, 0)), ("structure", smart)]
for name, passages in versions:
    print(f"{name:20}{len(passages)} passages, top 1: {score(passages, 1)}/5")
motorhome = search(smart, QUESTIONS[0][0], {"all"}, 1)[0]
print(motorhome["text"], "pages", motorhome["pages"])
print("held:", held)
for groups in ({"all"}, {"all", "staff"}):
    found = search(smart, "waive refund for illness", groups, 3)
    print(sorted(groups), "sees the waiver:", any("waive" in p["text"] for p in found))
assert len(smart) + len(held) == 7
```

```text
fixed 60            4 passages, top 1: 2/5
fixed 60 overlap 20 6 passages, top 1: 3/5
fixed 120           2 passages, top 1: 4/5
structure           6 passages, top 1: 5/5
Pitch fees from 1 April. Pitch Motorhome. One night 34, Three nights 90. Electric hookup included. pages [1, 2]
held: [(3, 'Unclaimed deposits go to box 7.')]
['all'] sees the waiver: False
['all', 'staff'] sees the waiver: True
```

A correct result has these features.

- **Size 60 passes two questions.** The cut falls inside "Small tent", so the column headings sit in one piece and the large tent and motorhome prices in the next. The note about the hookup is cut as well.
- **Overlap rescues one question.** The hookup note is whole again in a third piece. The three-night price still fails, because no 60-character piece holds the headings, the motorhome and its 90 together.
- **Size 120 passes four.** One piece now holds almost the whole table. Read it, though: `Motorhome*|34|90`. The facts are present and the reader has to count columns to use them. The hookup question still fails, because the cut lands inside "hookup".
- **Structure passes five.** The motorhome passage names the season, both durations and the hookup, and it cites pages 1 and 2 because its headings are on page 1.
- **Access.** The public search never returns the waiver. Staff see it. The line about unclaimed deposits is held, because nobody said who may read it.

The final check in the code accounts for every fact: six passages plus one held element makes seven. A reviewer would also point out what the test leaves out. Five questions on one tidy handbook cannot tell you which method is best for a customer’s real files. If your structured score is 4, check your word rule first. Splitting only at spaces gives that result, because `motorhome.` and `motorhome` no longer match. Otherwise print the top passage for the failing question and compare it with the needed facts.

</details>

## Quiz

1. A table continues onto a second page without a header. What should happen before indexing that page?
   - A. Confirm the first page’s headings still apply and carry them into each passage.
   - B. Use only the largest numeric value.
   - C. Use a generic heading for the entire page.

2. Which passage boundary best protects a restricted exception?
   - A. Include the exception in overlapping copies of each staff passage.
   - B. Store the general rule and exception separately with their own permissions.
   - C. Put both into one staff passage and hide the exception in the interface.

3. The scan reads “10 days” with high confidence, but the footnote marker is absent. Which check determines whether an exception applies?
   - A. Repeat the same OCR and compare only the digits.
   - B. Use the confidence attached to the number as the score for the row.
   - C. Inspect the source image for a marker and read any linked footnote.

<details>
<summary>Answers and explanations</summary>

1. **A** — Headers identify the measure and its unit. The page change requires checking that the columns have the same meaning.
2. **B** — Each searchable copy needs the access rules for its content.
3. **C** — A correct number can still be conditional. A score for the recognized characters cannot establish that every symbol survived.

</details>

## Interview

**Two minutes.** A table continues on the next page. How would you preserve meaning? Score one point for each item.

- Retain the validated heading and units.
- Preserve page boundaries for citation.
- Route uncertain values to review.

## Handoff

Tell benefits operations what they now have: each allowance can be found by itself, shows its page and version, and the supervisor exception reaches supervisors only.

Ask benefits operations to compare extracted allowances with both original pages. The simulation exercises ingestion decisions. Real scans need a separate image-quality check. The benefits lead owns the review queue and decides who may read each page.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**First ask whether you need to search at all.** If the customer has a handful of short documents, you can hand all of them to the model with every question. Anthropic’s [2024 post on retrieval](https://www.anthropic.com/research/contextual-retrieval) gives a rough line for its models of the time: under 200,000 tokens, about 500 pages, include everything. A token is a piece of a word. You still need the metadata and the permission check.

**Teams start from a default size and then measure.** Published starting points differ, which tells you there is no correct number.

| Source, opened December 2026 | Suggested starting point |
| --- | --- |
| [Microsoft’s chunking guide for Azure AI Search](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents), which Microsoft’s pages now also call Foundry IQ | 512 tokens, about 2,000 characters, with 25% overlap |
| [Microsoft’s open-source chat sample](https://github.com/Azure-Samples/azure-search-openai-demo/blob/9e8fe4299478c9d9512028e8483581bc79ab577d/docs/data_ingestion.md#chunking) | About 1,000 characters with 10% overlap, cut at sentence ends |
| [Hugging Face’s advanced RAG recipe](https://huggingface.co/learn/cookbook/en/advanced_rag) | 1,000 characters with 100 overlap, which the authors call arbitrary, then resized to fit the model |

**Tools do much of the work.** [Docling](https://github.com/docling-project/docling) is an open-source converter that recovers page layout, reading order and tables, and includes OCR support. Its [chunkers](https://docling-project.github.io/docling/concepts/chunking/) split along document structure, attach headings and captions, and repeat table headers when a table spans several chunks. That is the rule you applied by hand. [Tesseract](https://github.com/tesseract-ocr/tesseract) is a long-standing open-source OCR engine. Cloud providers sell similar services. Whichever one the customer has, run it on their ten worst pages before you promise anything.

**Add context when the document leaves it out.** A sentence such as "The limit rises to 50" may sit three pages from the heading that says which limit. Some teams have a model write a short line that places each passage in its document, and store the two together. The same Anthropic post measured this. The share of needed passages missing from the top 20 fell from 5.7% to 3.7% in its tests. [RET-03](../RET-03/README.md#go-deeper) looks at the rest of that experiment.

**Habits that prevent surprises.**

- Keep the original file and the extracted text side by side, so any passage can be compared with its page.
- Count everything: elements read, passages stored, elements held. The numbers must add up.
- Keep a set of real questions with the facts each answer needs. Rerun it after every change to the parser or the splitting rule.
- Give each passage a stable ID, so a new version replaces the old passage. [RET-05](../RET-05/README.md) covers what happens when that goes wrong.

**Where this lesson’s version breaks.** Real tables have merged cells and two-line headings. Scans arrive skewed. Counting shared words misses a question asked in other words, which is the subject of the next lesson.

### A real case

On 24 July 2013 the German researcher David Kriesel found wrong numbers in a scanned construction plan. A Xerox office machine had copied it, and rooms on the copy had the wrong floor area. He [published his findings](https://www.dkriesel.com/en/blog/2013/0802_xerox-workcentres_are_switching_written_numbers_when_scanning) at the start of August. OCR was switched off, so this was no reading error. To save space, the machine’s image compression reused small picture patches that looked alike, and a 6 could be replaced by the patch of an 8. The digits were crisp. Nothing looked damaged.

Xerox first pointed to a compression setting. On 12 August Kriesel reported that the company had [confirmed a software bug](https://www.dkriesel.com/en/blog/2013/0812_xerox_scanning_issue_fully_confirmed) affecting every compression mode. By his account it had been there for eight years and hundreds of thousands of devices needed the patch. The first patches followed on 22 August.

Think about what your pipeline would have done. OCR on such a scan could read the false 8 perfectly and report high confidence, because an 8 is what the picture shows. The fault happened before the text existed. The plan gave itself away in one place: a larger room was labeled with a smaller area than its neighbor.

Take two habits from it. For numbers that matter, compare against a second source, such as the paper original or the system that issued the document. And add checks on meaning, such as totals that must add up or a child fare that must not exceed the adult fare. They catch what a character score cannot.

### Project task

Build an ingestion pipeline with a review queue for Marlpit, a fictional community workshop. Allow 60 to 120 minutes. You need only Python. The work prepares you for [CAP-02](../CAP-02/README.md), whose assistant needs passages it can cite and restrict.

Write three small source files yourself: `rules.md` with four `## ` sections, one of them with `(staff only)` at the end of its heading; `fees.csv` with a version, a reader group, a machine, a price per hour and a price per day; and `scan.tsv`, a pretend OCR result with columns for page, readers, confidence and text. Put one fault in each of the last two files: a fee row with an empty reader group, and a scanned line that reads `1O hours` at 0.71. An **element** in this task is one line of text in `rules.md`, one fee row or one scanned line. Headings and column names do not count, because they travel inside the passages.

Four pieces of Python help. `Path("rules.md").read_text(encoding="utf-8")` reads a file after `from pathlib import Path`, and `write_text` saves one. `csv.DictReader(stream, delimiter="\t")` reads a file whose columns are separated by tabs, which is what `.tsv` means. `json.dumps(passage)` turns a dictionary into one line of JSON.

1. **Build the basic version.** Turn `rules.md` into passages, one per line of text, each starting with its section heading. Write them to `passages.jsonl`, one JSON object per line, with document, version, section, readers and text.
   *Acceptance check:* cover the source file and read any passage aloud. A friend can say what it is about and who may read it.
2. **Extend it to all three sources.** Write each fee row as a sentence with its units. Send low-confidence lines and lines with no readers to `review.jsonl` with a reason.
   *Acceptance check:* the elements read equal the passages stored plus the elements held. Exactly two elements are held, one for each planted fault, and neither appears in `passages.jsonl`.
3. **Harden it for reruns.** Give each passage an ID made from a hash of its document, section and text. A hash is a short fingerprint that changes when the input changes. In Python, `hashlib.sha256(text.encode()).hexdigest()[:12]` makes one from a piece of text. Then add the search function from the Advanced exercise. Make it ignore common words such as "how", "do", "I" and "the", or every question will match nearly every passage. Write eight test questions with their needed facts, including one that only staff may have answered.
   *Acceptance check:* two runs on unchanged files produce identical output files. Changing one closing time in `rules.md` replaces exactly one ID. At least seven of the eight questions find their facts in the top 1, and you can explain any miss. The staff question returns the staff passage to staff and never to a public reader. In a trial run without the common-word rule, a public reader who asked how to reset the alarm was shown the opening hours, because both contain "the".
   *Optional stretch:* install Tesseract, photograph a printed page and run `tesseract photo.png out tsv`. Feed the result through the same review rule, and list every error that scored above your cutoff.

### Keep learning

- [What is RAG?](https://aws.amazon.com/what-is/retrieval-augmented-generation/) from AWS. A plain overview of why models are given documents and what each step is called. Suits a Basic reader.
- [Chunk large documents](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents) from Microsoft. Read the table of techniques and the one that shows how size and overlap change the number of chunks for the same book. Suits an Intermediate reader.
- [Improving the quality of the output](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html) in the Tesseract manual. It explains why resolution, skew and dark borders matter before OCR starts. Suits an Intermediate reader with real scans.
- [Docling chunking concepts](https://docling-project.github.io/docling/concepts/chunking/). Read how the hybrid chunker splits, merges and repeats table headers. Suits an Intermediate reader choosing a tool.
- [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) from Anthropic. It describes adding context to each chunk and shows the measured effect. Suits an Advanced reader.

## Sources

- [Azure document ingestion](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md#document-extraction) illustrates structure-preserving table extraction, splitting and page metadata.
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract/blob/main/README.md) lists supported image inputs, text outputs and image-quality considerations.
- [Tesseract command line usage](https://tesseract-ocr.github.io/tessdoc/Command-Line-Usage.html) documents the TSV output used in the project’s stretch task.
- [Docling chunking concepts](https://docling-project.github.io/docling/concepts/chunking/) documents structure-aware chunks and repeated table headers.
- [Microsoft’s chunking guide](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents) gives the 512-token starting point and the overlap advice.
- [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), 19 September 2024, reports the 200,000-token guideline and the change from 5.7% to 3.7%.
- David Kriesel’s [report on altered numbers in scans](https://www.dkriesel.com/en/blog/2013/0802_xerox-workcentres_are_switching_written_numbers_when_scanning) holds the timeline and examples. [ITPro’s news report](https://www.itpro.com/security/20364/xerox-rushes-patch-number-swapping-scanning-flaw) of 8 August 2013 covers it independently, including the reuse of image patches.

---

[Search and retrieval](../../topics/RET.md) · [Lexical and vector search →](../RET-02/README.md)
