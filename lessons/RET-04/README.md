# RET-04 · Citations, abstention and permissions

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 4 of 6

**30 minutes** · Intermediate · Builds on [RET-02](../RET-02/README.md), [AIM-04](../AIM-04/README.md), [SEC-03](../SEC-03/README.md)

**Goal.** Give a supported answer using only the reader's authorized sources and recognize when to ask for help.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know document permissions, retrieval and typed output. Use Python 3.10+ offline.

## Key idea

Permission and evidence answer separate questions. May this reader see the passage? Does it support this particular claim? If either check fails, **abstain** by withholding the claim and offering a safe next step.

A visitor handbook confirms that a museum opens at ten. It says nothing about free entry. A sentence giving the opening time can cite the handbook. The admission question still needs an authorized source.

## Scenario

A university wants an assistant to explain travel allowances. A separate staff policy doubles the limit. Staff, students and auditors see different documents. Can the assistant answer a student's question without revealing the private staff policy?

### How it works

A citation identifies a source. **Support** means that the source actually justifies the sentence. Apply permission checks before passing text to a model. Check the answer against those same permitted passages before display.

```mermaid
flowchart LR
    A[Authenticated role] --> B[Filter documents]
    B --> C[Match requested policy]
    C --> D[Compare values]
    D --> E[Quote with source or abstain]
```

Auditors can see both policies. Without a traveler type the question is ambiguous, so ask which policy applies before quoting a limit. Missing and restricted information receive the same response so the reply does not reveal whether a private policy exists.

## Worked example

P1 sets a student rail limit of $40 per trip. P2 sets a staff limit of $80. An auditor has access to both documents. The amounts are fictional.

1. A student asking about rail receives the $40 limit and the P1 citation. An auditor asking simply “rail” has two possible answers. Ask which traveler type applies.
2. A student asking about a taxi gets “ask travel office”. Only staff can read the taxi policy P3, so the student’s permitted sources cannot justify a fare.
3. Use a template that emits one sentence per fact. Require an exact pair of sentence and document ID. This checks the narrow template only. An arbitrary paraphrase needs a separate review.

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

## Practice

### 1. Quick check

Why should a student's taxi request and a request about an undocumented boat route get the same reply?

<details>
<summary>Check your reasoning</summary>

Distinguishing them could reveal that a restricted taxi document exists. Both lack usable evidence for the student.

</details>

### 2. Verify two claims in five minutes

1. Run `answer("student", "rail")` and `answer("student", "taxi")` in a copy. Draft a two-sentence reply using only those results.
2. Match each factual sentence to an entry in `evidence` for the same role and topic. Remove any unsupported charge or limit.
3. Repeat the rail question as an auditor. Write the smallest follow-up question that resolves the ambiguity without quoting either limit.

<details>
<summary>Check your work</summary>

Quote P1 for rail and refer the taxi question to the office. A taxi amount would require evidence absent from the student's permitted set. If P3 appears, inspect the identity used before retrieval.
One possible reply is “rail limit is 40 dollars. [P1] Please ask the travel office about taxi coverage.” For the auditor, ask “Which type of traveler is this for?”

</details>

## Quiz

1. When should document permission checks first run?
   - A. After the model's response is formatted
   - B. Before any retrieved text goes to the model
   - C. When a reader follows a citation

2. A cited passage covers rail but a sentence claims a taxi limit. What is missing?
   - A. A clickable citation
   - B. An additional copy of the rail rule
   - C. Support for that specific claim

3. An auditor can see two valid limits for different travelers. What should happen first?
   - A. Ask which traveler type applies.
   - B. Always use the larger limit.
   - C. Choose the first document by ID.

<details>
<summary>Answers and explanations</summary>

1. **B** — Restricting the input prevents private text from influencing the generated reply.
2. **C** — A real source can be irrelevant to the claim.
3. **A** — Clarifying the applicable policy resolves the ambiguity without guessing.

</details>

## Interview

**Two minutes.** A supervisor asks why you cannot resolve the disagreement by picking the larger number. What changes if dates are available? Score one point for each item.

- Explain access filtering.
- Check every sentence.
- Request the authoritative effective-date rule.

## Handoff

Ask the travel office to confirm which policy applies to each traveler type. Pause ambiguous answers until the traveler type is verified.

## Sources

- [Azure search permissions](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/login_and_acl.md) shows how document access changes with user identity.
- [Azure answer evaluation](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) discusses citation matching and the limits of automated evidence grading.

---

[← Hybrid search and reranking](../RET-03/README.md) · [Search and retrieval](../../topics/RET.md) · [Index freshness and invalidation →](../RET-05/README.md)
