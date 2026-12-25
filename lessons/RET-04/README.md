# RET-04 · Citations, abstention and permissions

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · RET-02, AIM-04, SEC-03**. Know document permissions, retrieval and typed output. Use Python 3.10+ offline.

## Scenario

A university wants an assistant to explain travel allowances. A separate staff policy doubles the limit. Staff, students and auditors see different documents. Can the assistant answer a student's question without revealing the private staff policy?

## How it works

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

1. Predict what the student and auditor see. All values are synthetic dollars per trip.
2. Use a template that emits one sentence per fact. Require an exact pair of sentence and document ID. This checks the narrow template only. An arbitrary paraphrase needs a separate review.

Run the example from the guide root with `python3 tools/example.py RET-04`.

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

## Practice

Take five minutes. Draft a two-sentence reply to a student asking about rail and taxis. Verify each claim and its citation separately.

<details>
<summary>Check your work</summary>

Quote P1 for rail and refer the taxi question to the office. A taxi amount would require evidence absent from the student's permitted set. If P3 appears, inspect the identity used before retrieval.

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
