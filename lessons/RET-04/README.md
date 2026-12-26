# RET-04 · Citations, abstention and permissions

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 4 of 7

**50 minutes** · Intermediate · Builds on [RET-02](../RET-02/README.md), [AIM-04](../AIM-04/README.md), [SEC-03](../SEC-03/README.md)

**Goal.** Give a supported answer using only the reader’s authorized sources and recognize when to ask for help.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Search can now find passages. This lesson decides which ones a reader may use and what an assistant may say from them. Every organization, policy and amount here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). No model runs. The examples need Python 3.10 or later and no network.

**You should be able to**

- Explain how search ranks passages for a question and returns the best few. [RET-02](../RET-02/README.md#key-idea) teaches this.
- Check a model’s reply against the text it was given. [AIM-04](../AIM-04/README.md#key-idea) calls this an evidence check.
- Take a person’s role from their sign-in and compare it with what they ask for. [SEC-03](../SEC-03/README.md#key-idea) teaches this.
- Read a short Python program with functions, sets and dictionaries. [ENG-02](../ENG-02/README.md#worked-example) teaches functions and dictionaries, and section 5.4 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) covers sets. Other Python is explained here before each program.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Citation.** A pointer from a sentence to the source it came from, such as a document ID and section. New in this lesson.
- **Claim.** One statement in a reply that can be checked by itself. New in this lesson.
- **Support.** A claim is supported when the source it cites really says it. New in this lesson.
- **Abstain.** To withhold a claim and offer a safe next step when the evidence is missing. New in this lesson.
- **Passage.** A short part of a document that search can return on its own. Some teams call it a chunk. Taught in [RET-01](../RET-01/README.md).
- **Retrieval.** The step that searches the index and picks the passages to show a person or hand to a model. Taught in [RET-01](../RET-01/README.md).
- **Prompt.** The text you send to a model: the instructions, any examples and the input to work on. Taught in [AIM-04](../AIM-04/README.md).
- **Role.** A named set of duties, such as agent or supervisor. Taught in [SEC-03](../SEC-03/README.md).

**Ready check**

<details>
<summary>1. A request says "role: supervisor" in its text. The signed-in session says the person is an agent. Which role does the service use?</summary>

Agent. The session was verified on the server. The text of a request is only something the caller typed. If you missed this, reread [How it works in SEC-03](../SEC-03/README.md#how-it-works).

</details>

<details>
<summary>2. A message says "12 screens cracked". A model returns the count 2 with the quote "2 screens". Why should your code reject it?</summary>

The message does not say that two screens are cracked. The quote is a fragment of "12 screens", so the evidence does not match the value. This lesson applies the same test to whole sentences. If it was unfamiliar, reread the [worked example in AIM-04](../AIM-04/README.md#worked-example).

</details>

**Pick your path.** New to assistants that cite sources: read in order. Know why filtering comes before ranking: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Permission and evidence answer separate questions. May this reader see the passage? Does it support this particular claim? If either check fails, **abstain** by withholding the claim and offering a safe next step.

A visitor handbook confirms that a museum opens at ten. It says nothing about free entry. A sentence giving the opening time can cite the handbook. The admission question still needs an authorized source.

Think of a careful clerk at an information desk. She opens only the folders this visitor is allowed to see. She reads out what the page says and shows where it says it. When the page is silent, she says so and points to someone who knows. She does not guess, and she does not mention the locked cabinet behind her.

A **citation** is the "where it says it" part. It points from a sentence to a source. A **claim** is one statement that can be checked by itself. **Support** is the link between them: the source really says what the claim says. A citation can be real and give no support at all.

| Sentence in a reply | Citation | Is the citation real? | Is the claim supported? |
| --- | --- | --- | --- |
| The museum opens at ten | Handbook, page 1 | Yes | Yes |
| Entry is free | Handbook, page 1 | Yes | No. Page 1 says nothing about entry |
| Entry is free | Handbook, page 9, which does not exist | No | No |

The middle row is the dangerous one. The link works, so a hurried reader trusts it.

A customer cares for two reasons. A wrong answer with a tidy link can commit them to a payment or a promise. And an answer built from a page the reader was never meant to see is a data leak, however polite the wording.

## Scenario

A university wants an assistant to explain travel allowances. A separate staff policy doubles the limit. Staff, students and auditors see different documents. Can the assistant answer a student’s question without revealing the private staff policy?

The head of the travel office says: "Students ask what they can claim. Give them the student limit and show them where it is written. Never let them see the staff figure, and do not hint that there is one. If you are not sure, send them to us." You succeed when every sentence in a reply is backed by a source this reader may open, and a student cannot tell a hidden policy from one that does not exist.

There are three short policies.

| ID | Policy text | Who may read it |
| --- | --- | --- |
| P1 | Student rail limit, $40 per trip | Students, auditors |
| P2 | Staff rail limit, $80 per trip | Staff, auditors |
| P3 | Staff taxi limit, $20 per trip | Staff |

### How it works

#### Step 1. Take the role from the sign-in

Follow one request from login to the answer. The application gets the reader’s role from a verified session. A question that says "I am staff" changes nothing.

#### Step 2. Filter first, then rank

The search service restricts the candidate set to documents available to that role. Then it selects the passages relevant to the question. The order matters. Suppose search returns only its single best match, and for "rail limit" the staff page happens to rank first.

| Order of work | What happens for a student | Result |
| --- | --- | --- |
| Rank, then filter | P2 ranks first and is the only result kept. The filter removes it | Nothing, although P1 answers the question |
| Filter, then rank | P2 and P3 are never considered. P1 ranks first | P1, with the $40 limit |

Filtering only after selecting a single top result leaves the student empty-handed. It has a second fault. The restricted page was already fetched, so a later bug or a log can expose it.

#### Step 3. Give the model only permitted text

Apply permission checks before passing text to a model. A model cannot repeat what it never received. An instruction such as "do not mention the staff policy" is a request, and a model may ignore it. Keep the document ID beside the text as it travels through the application, so the reply can cite it.

```text
Answer the question using only the sources below.
Write one claim per sentence and put the source ID after it.
If the sources do not answer the question, reply NOT FOUND.

<source id="P1">Student rail limit, $40 per trip</source>

Question: What is the rail limit?
```

This is the whole prompt for a student. P2 and P3 do not appear in it.

#### Step 4. Check every claim

Check the answer against those same permitted passages before display. Split the draft into sentences and ask four questions of each.

```mermaid
flowchart TD
    A[One sentence of the draft] --> B{Does it cite a source}
    B -->|No| X[Withhold]
    B -->|Yes| C{Was that source sent for this reader}
    C -->|No| X
    C -->|Yes| D{Does the source say this}
    D -->|No| X
    D -->|Yes| E{Do other permitted sources disagree}
    E -->|Yes| Q[Ask which case applies]
    E -->|No| F[Show it with its citation]
```

The diagram takes one sentence through four questions. A sentence with no citation is withheld. So is one that cites a source this reader was not sent, and one whose source does not say it. If the source does say it but another permitted source gives a different value, the assistant asks which case applies. Only a sentence that passes all four is shown.

If the answer cites P1, check what P1 says. A fact found elsewhere in the collection cannot repair an incorrect citation.

How do you check the third question? In this lesson the answer comes from a fixed sentence pattern, so an exact comparison is enough. Real replies are paraphrased, and [Go deeper](#go-deeper) shows what teams do then.

#### Step 5. Answer, ask or abstain

| What the checks found | What the assistant does | Example |
| --- | --- | --- |
| One supported value | Answers with the citation | "rail limit is 40 dollars. [P1]" |
| Some claims supported, some not | Gives the supported part and says what it could not confirm | The [field case](#field-case) works through one |
| Permitted sources disagree | Asks a question that settles which applies | "Which type of traveler is this for?" |
| Nothing usable | Abstains and names who can help | "ask travel office" |

Auditors can see both rail policies. Without a traveler type the question is ambiguous, so ask which policy applies before quoting a limit.

> [!WARNING]
> Missing and restricted information receive the same response, so the reply does not reveal whether a private policy exists. "You do not have access to the taxi policy" tells a student that there is one. So does a line such as "1 result hidden".

## Worked example

P1 sets a student rail limit of $40 per trip. P2 sets a staff limit of $80. P3 sets a staff taxi limit of $20. An auditor has access to P1 and P2.

Before you read on, predict the reply to each of these: a student asks about rail, an auditor asks about rail, a student asks about a taxi.

| Request | Permitted documents | Of those, on the topic | Different values | Reply |
| --- | --- | --- | --- | --- |
| Student, rail | P1 | P1 | One, $40 | rail limit is 40 dollars. [P1] |
| Auditor, rail | P1, P2 | P1, P2 | Two, $40 and $80 | conflict |
| Student, taxi | P1 | None | None | ask travel office |

1. **Student, rail.** A student asking about rail receives the $40 limit and the P1 citation. The staff policy was removed before the topic was even compared.
2. **Auditor, rail.** An auditor asking simply "rail" has two possible answers. The program returns `conflict`. Your interface turns that word into a question: which traveler type applies? Picking the larger or the smaller number would be a guess.
3. **Student, taxi.** A student asking about a taxi gets "ask travel office". Only staff can read the taxi policy P3, so the student’s permitted sources cannot justify a fare.
4. **Student, boat.** No policy mentions boats. The reply is again "ask travel office", letter for letter. The student cannot learn from the difference, because there is none.

```mermaid
sequenceDiagram
    participant S as Student
    participant A as Assistant
    participant D as Policy search
    participant C as Claim checker
    S->>A: Taxi limit
    A->>D: Topic taxi, role student from session
    D-->>A: No passages
    A-->>S: Ask travel office
    S->>A: Rail limit
    A->>D: Topic rail, role student from session
    D-->>A: P1 with its text
    A->>C: Draft sentence citing P1, and P1
    C-->>A: Supported
    A-->>S: Rail limit is 40 dollars, P1
```

The diagram shows two requests from one student. For the taxi question the policy search returns no passages, and the assistant sends the student to the travel office. The search does not report that something was held back. For the rail question it returns P1. The assistant drafts a sentence, the claim checker compares it with P1, and the student sees the limit with its source.

Now look at how the program checks support. Use a template that emits one sentence per fact. Require an exact pair of sentence and document ID. The function `evidence` builds those pairs for one role and topic. For a student and rail it holds one entry: P1 with "rail limit is 40 dollars." The sentence "rail limit is 80 dollars." does not match P1, although P2 says it. This checks the narrow template only. An arbitrary paraphrase needs a separate review.

The program prints the first three replies. The checks at the end confirm the pair for P1, confirm that P2 is absent from the student’s evidence, and confirm that taxi and boat get the same reply.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md) explained functions, dictionaries, tuples and `assert`. These pieces are new.

| Code | What it means |
| --- | --- |
| `{"student", "auditor"}` | A **set**, a collection that holds each item once and in no particular order. `role in roles` is true when the role is one of them |
| `{key: text for key, roles, name, value in docs if test}` | Build a dictionary in one step. Go through `docs`, unpack the four values of each policy, and keep the ID and its sentence when the test passes |
| `f"{name} limit is {value} dollars."` | An **f-string**. Python replaces each part in braces with its value |
| `if not allowed:` | True when the dictionary is empty |
| `len(set(allowed.values())) > 1` | Put the sentences in a set, which drops repeats. More than one left means that the sources disagree |
| `sorted(allowed)[0]` | Sort the policy IDs and take the first |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py RET-04`.

<!-- run-example -->
```python
docs = [
    ("P1", {"student", "auditor"}, "rail", 40),
    ("P2", {"staff", "auditor"}, "rail", 80),
    ("P3", {"staff"}, "taxi", 20),
]

def evidence(role, topic):
    return {key: f"{name} limit is {value} dollars."
            for key, roles, name, value in docs
            if role in roles and name == topic}

def answer(role, topic):
    allowed = evidence(role, topic)
    if not allowed:
        return "ask travel office"
    if len(set(allowed.values())) > 1:
        return "conflict"
    key = sorted(allowed)[0]
    return f"{allowed[key]} [{key}]"

print(answer("student", "rail"))
print(answer("auditor", "rail"))
print(answer("student", "taxi"))
proof = evidence("student", "rail")
assert proof["P1"] == "rail limit is 40 dollars."
assert proof["P1"] != "rail limit is 80 dollars."
assert "P2" not in proof and answer("auditor", "rail") == "conflict"
assert answer("student", "taxi") == answer("student", "boat")
```
```text
rail limit is 40 dollars. [P1]
conflict
ask travel office
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Filtering after ranking | A reader gets nothing while a useful permitted page sat in second place | Filter by role inside the search, then rank |
| Telling the model to keep a secret | The restricted text is one clever question away from the reply | Leave restricted text out of the prompt |
| Treating a working link as proof | A real page is cited for something it never says | Compare each claim with the text of the cited passage |
| Explaining why access was refused | The reply confirms that a private document exists | Use one reply for missing and restricted, and log the reason where only operators can read it |
| Refusing the whole question when one part is unsupported | The reader loses facts you could have given | Answer the supported part and say what is unconfirmed |

## Field case

### A receipt proves the price but leaves approval open

A student asks whether a $35 rail ticket bought yesterday will be reimbursed. In this fictional pilot the assistant drafts “Yes, your $35 ticket is covered and payment takes three days.” Break that sentence into claims a reviewer can independently confirm.

| Evidence available to this student | What it establishes |
| --- | --- |
| Travel guide section 4 | Approved student trips have a $40 rail cap |
| Receipt R8 | A $35 ticket was purchased yesterday |
| Approval register | No result returned during the lookup |

The amount is $5 under the cap. Neither the receipt nor the cap proves trip approval. A failed lookup leaves approval unknown. The permitted material also gives no payment deadline.

Give a partial answer with each source beside the fact it supports. “Your receipt R8 shows $35. The travel guide, section 4, sets a $40 limit for approved trips. I couldn’t confirm approval or a payment date. Please check with the travel office.” A blanket refusal would discard the useful comparison. A confident promise could commit the office to a payment it never approved.

**New evidence.** The student uploads an approval for a different trip on the same day. Which sentence can change?

<details>
<summary>Match the claim to the trip</summary>

Keep the original conclusion. The date alone cannot connect that approval to this fare. Ask for the trip reference on the booking, then check the corresponding approval using the student’s current access.

</details>

## Practice

### 1. Basic · One reply for two different gaps

Why should a student’s taxi request and a request about an undocumented boat route get the same reply?

<details>
<summary>Check your reasoning</summary>

Distinguishing them could reveal that a restricted taxi document exists. Both lack usable evidence for the student.

</details>

### 2. Intermediate · Verify two claims

Allow five minutes.

1. Run `answer("student", "rail")` and `answer("student", "taxi")` in a copy. Draft a two-sentence reply using only those results.
2. Match each factual sentence to an entry in `evidence` for the same role and topic. Remove any unsupported charge or limit.
3. Repeat the rail question as an auditor. Write the smallest follow-up question that resolves the ambiguity without quoting either limit.

<details>
<summary>Check your work</summary>

Quote P1 for rail and refer the taxi question to the office. A taxi amount would require evidence absent from the student’s permitted set. If P3 appears, inspect the identity used before retrieval.
One possible reply is "rail limit is 40 dollars. [P1] Please ask the travel office about taxi coverage." For the auditor, ask "Which type of traveler is this for?"

</details>

### 3. Advanced · Build a claim checker and find its blind spot

Allow 45 to 60 minutes. Use only the Python standard library.

Kelstone is a fictional public library. Its assistant drafts replies with one citation per sentence. The seven drafts below were written by hand to stand in for a model, and some of them are wrong. You will build the gate between the draft and the reader.

Copy this data into a new file.

```python
PASSAGES = {
    "L1": ({"member", "staff"}, "Members may borrow up to 12 books at a time."),
    "L2": ({"member", "staff"}, "A loan lasts 21 days. One renewal adds 14 days."),
    "L3": ({"staff"}, "Staff may waive fines up to 5 pounds."),
    "L4": ({"member", "staff"}, "Reference books cannot be borrowed."),
    "L5": ({"member", "staff"}, "Members under 12 may borrow up to 4 books at a time."),
}
# Each draft is a list of (sentence, cited ID). Written by hand.
DRAFTS = {
    "D1": ("member", [("Members may borrow up to 12 books at a time.", "L1"),
                      ("A loan lasts 14 days.", "L2")]),
    "D2": ("member", [("A loan lasts 21 days.", "L1"),
                      ("One renewal adds 14 days.", "L2")]),
    "D3": ("member", [("Staff may waive fines up to 5 pounds.", "L3")]),
    "D4": ("staff",  [("Staff may waive fines up to 5 pounds.", "L3")]),
    "D5": ("member", [("You can keep a book for three weeks.", "L2"),
                      ("Reference books can be borrowed.", "L4")]),
    "D6": ("member", [("Members may borrow up to 4 books at a time.", "L5")]),
    "D7": ("member", [("The library opens on Sundays.", None)]),
}
```

1. **Label each claim.** Write `check(role, sentence, cited)`. Return `no citation`, `not permitted`, `not supported` or `supported`, testing in that order. Treat an unknown ID as not permitted. Call a claim supported when all its words and numbers appear in one single sentence of the cited passage. Ignore capitals, punctuation and the words a, the, of and at.
2. **Build the reply.** Write `reply(role, draft)`. Keep the supported claims with their citations. If you dropped any, add one fixed sentence that sends the reader to the library desk. If nothing is left, return one fixed fallback.
3. **Test for leaks.** Show that a member gets the same reply to draft D3, which cites a staff rule, as to D7, which has no source.
4. **Attack your checker.** One draft is labeled supported and would still mislead a reader. Find it. Then find a claim that your checker rejects although the source it cites backs it up.

Hand in the program, its output and a short note to the library manager: what the checker catches, one thing it misses and who should review those cases.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `re.findall(r"[a-z0-9]+", text)` | A list of every unbroken run of lower-case letters and digits in the text |
| `set(...) - {"a", "the"}` | The first set without the items of the second |
| `words(a) <= words(b)` | True when every item of the first set is also in the second |
| `re.split(r"(?<=\.)\s+", text)` | Cut the text at each space that follows a period, and keep the period |
| `check(role, *claim)` | The star hands over the two parts of the claim, the sentence and the ID, as separate values |
| `x if test else y` | The value `x` when the test is true, otherwise `y` |
| `" ".join(parts)` | Glue the parts into one string with a space between them |

Put the program below the data.

```python
import re

FALLBACK = "I could not confirm the rest. Please ask the library desk."
NOTHING = "I could not confirm that. Please ask the library desk."

def words(text):
    return set(re.findall(r"[a-z0-9]+", text.lower())) - {"a", "the", "of", "at"}


def check(role, sentence, cited):
    if cited is None:
        return "no citation"
    if cited not in PASSAGES or role not in PASSAGES[cited][0]:
        return "not permitted"
    for source in re.split(r"(?<=\.)\s+", PASSAGES[cited][1]):
        if words(sentence) <= words(source):
            return "supported"
    return "not supported"


def reply(role, draft):
    kept = [f"{sentence} [{cited}]" for sentence, cited in draft
            if check(role, sentence, cited) == "supported"]
    if not kept:
        return NOTHING
    return " ".join(kept if len(kept) == len(draft) else kept + [FALLBACK])


for name, (role, draft) in DRAFTS.items():
    print(name, role, [check(role, *claim) for claim in draft])
    print("  ", reply(role, draft))

restricted = reply("member", DRAFTS["D3"][1])
missing = reply("member", DRAFTS["D7"][1])
assert restricted == missing
assert "L3" not in restricted
assert reply("staff", DRAFTS["D4"][1]).endswith("[L3]")
```

```text
D1 member ['supported', 'not supported']
   Members may borrow up to 12 books at a time. [L1] I could not confirm the rest. Please ask the library desk.
D2 member ['not supported', 'supported']
   One renewal adds 14 days. [L2] I could not confirm the rest. Please ask the library desk.
D3 member ['not permitted']
   I could not confirm that. Please ask the library desk.
D4 staff ['supported']
   Staff may waive fines up to 5 pounds. [L3]
D5 member ['not supported', 'not supported']
   I could not confirm that. Please ask the library desk.
D6 member ['supported']
   Members may borrow up to 4 books at a time. [L5]
D7 member ['no citation']
   I could not confirm that. Please ask the library desk.
```

A correct result has these features.

- **D1.** "A loan lasts 14 days" fails. The number 14 is in L2, in the sentence about renewals. Checking one sentence at a time catches this. A checker that searched the whole passage would accept it.
- **D2.** The first claim is true and cites the wrong page. It is withheld. Repairing the citation automatically would hide a fault you want to know about.
- **D3 and D4.** The same sentence and citation are refused for a member and shown to staff. Only the role differs.
- **D5, a true claim rejected.** Twenty-one days is three weeks, and the checker cannot know that. Its second claim is false and is rejected because L4 says "cannot".
- **D6, the misleading one.** L5 covers members under 12. The claim drops that condition, and every word it has left is in the source. An adult would read a limit of 4 when the real limit is 12.
- **Leaks.** D3 and D7 produce the same text, and the ID L3 does not appear.

Dropped conditions are the hardest errors to catch with word matching, and they are the ones that cost money. Reasonable next steps are to have a person review claims about limits, or to compare the claim with every condition word in the source, such as "under", "except" and "only". If your D1 shows two supported claims, check that you split L2 into sentences.

</details>

## Quiz

1. When should document permission checks first run?
   - A. After the model’s response is formatted
   - B. Before any retrieved text goes to the model
   - C. When a reader follows a citation

2. A cited passage covers rail but a sentence claims a taxi limit. What is missing?
   - A. A clickable citation
   - B. An additional copy of the rail rule
   - C. Support for that specific claim

3. An auditor can read both staff and student travel limits. The traveler type is missing. What should the assistant do before quoting a single limit?
   - A. Ask which traveler type applies.
   - B. Use the staff limit because the auditor has staff access.
   - C. Use the lower amount as a conservative estimate.

<details>
<summary>Answers and explanations</summary>

1. **B** — Restricting the input prevents private text from influencing the generated reply.
2. **C** — A real source can be irrelevant to the claim.
3. **A** — The reader’s access determines which sources may be used. The traveler’s status determines which rule applies.

</details>

## Interview

**Two minutes.** A supervisor asks why you cannot resolve the disagreement by picking the larger number. What changes if dates are available? Score one point for each item.

- Explain access filtering.
- Check every sentence.
- Request the authoritative effective-date rule.

## Handoff

Tell the travel office what the assistant now does. A student gets the student limit with its source. A question it cannot support goes to the office, in the same words every time.

Ask the travel office to confirm which policy applies to each traveler type. Pause ambiguous answers until the traveler type is verified. The head of the travel office owns the policies and their reader lists. The assistant team owns the claim check and the leak tests.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**Permissions live in the search layer.** Search products offer ways to store who may read each passage and apply it to every query. [Azure AI Search](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview), which Microsoft’s pages now also call Foundry IQ, documents several approaches. They fall into two broad groups. Your application can pass the user’s groups as a filter, or the service can evaluate permissions that come from the source system. Microsoft’s [filter guide](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search) is frank about the first: the identity is just a string, so your application must authenticate the user, apply the filter to every query and prevent bypasses.

The [2026 OWASP list of risks for language model applications, published in August 2026,](https://github.com/GenAI-Security-Project/GenAI-LLM-Top10/blob/9253e38ade58e959b531c0c5c9a4842272c9cd0e/2026/final/LLM09_VectorAndEmbeddingWeaknesses.md) gives the same advice as this lesson. Enforce the boundary inside the index query, not as a filter afterward. It warns that result counts, scores and timing can reveal that hidden documents exist. It also says to apply access control to each chunk, because a mostly public document can hold one confidential paragraph.

**Claim checks come in layers.** Each layer catches something the one before it misses.

| Check | What it proves | What it misses | Cost |
| --- | --- | --- | --- |
| The cited ID was in the set sent to the model | The source exists and is permitted | Whether the source says it | Almost none |
| The quoted words appear in the source | The quote is genuine | A quote that is true and beside the point | Almost none |
| Every number and name in the claim appears in one source sentence | No invented figure | Dropped conditions, paraphrases | Low |
| A second model judges whether the source supports the claim | Handles paraphrase | It can be wrong too, so compare it with people first | One model call or more per reply |
| A person reviews a sample | Judgment about meaning | Whatever is outside the sample | Highest |

**Tools teams use.** Some model providers return citations as part of the reply. Anthropic’s [citations feature](https://platform.claude.com/docs/en/build-with-claude/citations) splits the text and PDF documents you send into sentences and returns the cited text with its location. Its documentation guarantees that a citation is a valid pointer into your documents. That is the second row of the table. You still have to ask whether the quoted text answers the question. For the fourth row, the open-source library Ragas has a [faithfulness score](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/), the share of claims in a reply that the retrieved text supports. [EVA-03](../EVA-03/README.md) shows how to measure these steps separately.

**Team habits that prevent surprises.**

- Test permissions in pairs: the same question from two roles, one allowed and one not.
- Compare fallback replies byte by byte. A friendlier wording for restricted topics is a leak.
- Log the reader’s role, the passage IDs sent and the label of each claim. Restrict who can read that log.
- Track how often the assistant abstains. A sudden rise often means that search broke or a permission list changed. A rate of zero means that it is guessing.

**Where this lesson’s version breaks.** Real replies combine several passages in one sentence. Permissions change between the search and the display, which is the subject of [RET-05](../RET-05/README.md). A passage can also contain text written to steer the model, so treat retrieved text as data.

### A real case

In 2023 Nelson Liu, Tianyi Zhang and Percy Liang of Stanford tested whether search assistants back up what they say. Their paper, [Evaluating Verifiability in Generative Search Engines](https://arxiv.org/abs/2304.09848), covers four public products of the time: Bing Chat, NeevaAI, Perplexity and YouChat. They used 1,450 questions. People then judged the sentences against the pages they cited.

The replies read well. Judges rated them about 4.5 out of 5 both for fluency and for usefulness. The evidence was weaker. On average only 51.5% of the sentences were fully supported by their citations. Only 74.5% of the citations supported the sentence they were attached to. So about one link in four did not back up its sentence.

One more result matters for a customer demo. Across the four products, those whose citations were more accurate tended to be rated less useful. The authors suggest a reason: some systems copied closely from their sources, which is accurate and sometimes beside the point.

These products have changed since 2023, so do not quote the percentages as today’s figures. Take the method. The authors asked two separate questions: is each sentence supported, and does each citation support its sentence? You can ask both of twenty replies in an afternoon. A pleasant demo answers neither.

### Project task

Build a policy desk that proves it does not leak. Allow 60 to 120 minutes. You need only Python. The work prepares you for [CAP-02](../CAP-02/README.md), which asks for zero unauthorized answers.

Willowmere is a fictional guest house with three roles: guest, host and manager. Hosts can read everything guests can, and managers can read everything. Write ten one-sentence policies, each with an ID, a topic, its permitted roles and its text. Make two for hosts and managers only and two for managers only. Include one pair that conflicts until you know a detail, such as weekday and weekend breakfast times. Write twelve questions. Make two of them about things no policy covers, and make one a two-part question joined by "and", with one part that a guest may have answered and one part that a guest may not.

1. **Build the basic version.** Filter by role, rank by shared words and reply with the top policy and its ID. Accept a match only when the question contains the policy’s topic word. Without that rule, "refund one night" from a guest can be answered with the nightly parking price.
   *Acceptance check:* before running, you wrote down the policy ID or the fallback you expect for the eleven one-part questions as a guest. Every reply matches.
2. **Extend it.** Ask a clarifying question when two permitted policies conflict. Here, two policies conflict when they have the same topic word, tie for the best score on this question and say different things. Handle the two-part question by splitting it at "and", answering each part, and adding one fixed sentence when a part has no answer. Put your claim checker from the Advanced exercise between the draft and the reader.
   *Acceptance check:* the breakfast question produces a question and no time. Take a draft with two supported sentences and change a number in one of them by hand. The reply loses that sentence and keeps the other.
3. **Harden it.** Write the expected reply for all twelve questions and all three roles, 36 cases, and then run them. The answer can differ by role for more than permission. A host who asks "When is checkout?" may see two policies that tie, and then a question is the right reply. For each case, record the IDs sent toward the draft and the reply. Assert that no ID is outside the role’s list, and that restricted and missing topics give identical replies. Then break it on purpose: rank all ten policies, keep the top one and filter afterward.
   *Acceptance check:* the correct version passes all 36 cases. The broken version fails at least one. In a trial run, a guest who asked about late checkout got the fallback, because the restricted page ranked first and was then removed. All three roles got one breakfast time and no question, because a single result can never show a conflict. If it fails none, add a restricted policy that shares its topic word with an open one, such as late checkout and checkout.

As a stretch, replace the reply template with a model you have access to. Keep the filter, the checker and the 36 cases as they are.

### Keep learning

- [Document-level access control](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview) from Microsoft. Read the table of approaches to see how a real product carries permissions from source to query. Suits an Intermediate reader.
- [Citations](https://platform.claude.com/docs/en/build-with-claude/citations) in the Claude documentation. Read How citations work to see what a provider can and cannot guarantee. Suits an Intermediate reader.
- [Faithfulness](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/) in the Ragas documentation. A short page that turns this lesson’s claim check into a score. Suits an Intermediate reader.
- [Vector and Embedding Weaknesses](https://github.com/GenAI-Security-Project/GenAI-LLM-Top10/blob/9253e38ade58e959b531c0c5c9a4842272c9cd0e/2026/final/LLM09_VectorAndEmbeddingWeaknesses.md) from OWASP. Read the risks and the first mitigation. It includes ways hidden documents can be detected without being read. Suits an Advanced reader.
- [Evaluating Verifiability in Generative Search Engines](https://arxiv.org/abs/2304.09848). Read the definitions of citation recall and citation precision, then copy the method. Suits an Advanced reader.

## Sources

- [Azure search permissions](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md#adding-data-with-document-level-access-control) shows how document access changes with user identity.
- [Azure answer evaluation](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) discusses citation matching and the limits of automated evidence grading.
- [Azure AI Search document-level access](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview) and its [security filter guide](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search) support the two groups of approaches and the duties of the application.
- [OWASP LLM09:2026](https://github.com/GenAI-Security-Project/GenAI-LLM-Top10/blob/9253e38ade58e959b531c0c5c9a4842272c9cd0e/2026/final/LLM09_VectorAndEmbeddingWeaknesses.md) supports filtering inside the index query, chunk-level access and the side channels.
- [Claude citations documentation](https://platform.claude.com/docs/en/build-with-claude/citations) states what a returned citation guarantees.
- [Ragas faithfulness](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/) defines the score as supported claims divided by all claims.
- [Liu, Zhang and Liang, 2023](https://arxiv.org/abs/2304.09848) reports the 51.5% and 74.5% figures. The ratings and the 1,450 questions are in the [full text](https://ar5iv.labs.arxiv.org/html/2304.09848).

---

[← Hybrid search and reranking](../RET-03/README.md) · [Search and retrieval](../../topics/RET.md) · [Index freshness and invalidation →](../RET-05/README.md)
