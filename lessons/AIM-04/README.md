# AIM-04 · Prompt design and structured responses

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 4 of 6

**25 minutes** · Beginner · Builds on [AIM-02](../AIM-02/README.md), [INT-01](../INT-01/README.md)

**Goal.** Extract a supported number from a message and route uncertain cases to a person.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know JSON objects and API contracts. Use Python 3.10+ offline.

## Key idea

A **schema** describes the fields and value types allowed in a response. A separate evidence check asks whether the source supports the value. With a dedicated unknown value, the system can express uncertainty without guessing.

A receipt says “3 boxes ordered, 2 delivered”. Both numbers have the right type. If the question asks for the delivered count, only the second phrase supports the answer. Without a delivery statement, “unknown” is safer than recording zero deliveries.

## Scenario

A repair shop asks for a summary of each intake message. Mechanics actually need one field they can sort by, the number of broken screens. An invented count could order the wrong parts.

### How it works

Give the model a precise instruction. “Extract the number of broken screens. Return only the two fields shown below. If the quantity is unclear, set both fields to null.” Ask for an integer count and the exact supporting phrase. Use two examples in the prompt.

- “2 screens cracked” → `{"count":2,"quote":"2 screens"}`
- “screen damaged” → `{"count":null,"quote":null}`

```mermaid
flowchart LR
    A[Message and examples] --> B[Proposed JSON]
    B --> C[Parse and check fields]
    C --> D[Verify evidence]
    D --> E[Accept or refer]
```

Parsing checks syntax. A schema checks shape. Evidence checks connect the proposed value to the source. Treat proposed output as untrusted at every stage.

## Worked example

The customer writes “12 screens cracked”. Compare `{"count":12,"quote":"12 screens"}` with `{"count":2,"quote":"2 screens"}`.

1. Both are valid JSON. The first earns `accept` because it quotes the complete quantity. The second fails the `evidence` check. A search for the substring “2 screens” would also match the end of “12 screens”, so compare whole numbers.
2. This narrow grammar recognizes a whole number written in digits followed by “screens”. It cannot understand negation or multiple items. A null reply goes to review.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-04`.

<!-- run-example -->
```python
import json
import re

def check(reply, source):
    try:
        row = json.loads(reply)
    except json.JSONDecodeError:
        return "syntax"
    if type(row) is not dict or set(row) != {"count", "quote"}:
        return "shape"
    n, quote = row["count"], row["quote"]
    if n is None and quote is None:
        return "review"
    if type(n) is not int or n < 0 or type(quote) is not str:
        return "type"
    matches = re.findall(r"\b[0-9]+ screens\b", source)
    return "accept" if matches == [quote] and quote == f"{n} screens" else "evidence"

source = "12 screens cracked"
for reply in ['{"count":12,"quote":"12 screens"}', '{',
              '{"count":2,"quote":"2 screens"}',
              '{"count":12,"quote":"12 screens","extra":0}',
              '{"count":null,"quote":null}']:
    print(check(reply, source))
assert check('{"count":12,"quote":"12 screens"}', source) == "accept"
assert check('{"count":12}', source) == "shape"
assert check('{"count":true,"quote":"1 screen"}', source) == "type"
```
```text
accept
syntax
evidence
shape
review
```

</details>

## Practice

### 1. Quick check

Why does the proposed quote “2 screens” fail when the message contains “12 screens”?

<details>
<summary>Check your reasoning</summary>

The first digit of a match must start at a word boundary. The 2 in 12 has a digit immediately before it, so the complete match is “12 screens”.

</details>

### 2. Test the meaning of a quote in five minutes

1. Pass `'{"count":12,"quote":"12 screens"}'` and the source “No damage to 12 screens” to `check`. Predict the result and run it.
2. In a scratch copy, route this particular kind of negative statement to review. Keep the original positive case working.
3. Add a test for each outcome and write one alternative wording your safeguard might miss.

<details>
<summary>Check your work</summary>

The phrase matches despite negation. For this example, route messages beginning with “No damage” to review before extraction. Assert the revised check returns review. This phrase rule cannot cover arbitrary negation. Require human confirmation before ordering.
For instance, `if source.startswith("No damage"): return "review"` at the start of the function handles the example. “All 12 screens are intact” still slips through. Check for `"accept"` on the original cracked-screen message.

</details>

## Quiz

1. Why distinguish an unknown count from zero?
   - A. Unknown always means the source is unreadable.
   - B. Zero is never valid JSON.
   - C. Zero asserts a quantity while unknown marks missing evidence.

2. The response parses and contains a count but no quote key. Which check fails first?
   - A. Shape
   - B. Evidence
   - C. Syntax

3. A quote occurs verbatim but refers to undamaged items. What information is still missing?
   - A. Whether the surrounding sentence supports the requested meaning
   - B. Whether the number is an integer
   - C. Whether the quote is a string

<details>
<summary>Answers and explanations</summary>

1. **C** — The source can be readable yet omit a quantity.
2. **A** — Parsing succeeded, but the required two-field object is incomplete.
3. **A** — A correct substring can support a different claim once the full sentence is considered.

</details>

## Interview

**Two minutes.** What if a model always produces valid JSON? Add a request to order parts automatically. Score one point for each item.

- Distinguish syntax from evidence.
- Show one false acceptance.
- Keep ordering behind a separate decision.

## Handoff

Ask the shop lead to review unknowns and contradictory text. The prototype checks a narrow phrase and leaves purchases untouched.

## Sources

- [Python JSON guide](https://github.com/python/cpython/blob/3.12/Doc/library/json.rst) explains decoding errors and Python value types.
- [JSON Schema validation specification](https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-validation.md) defines assertions for required fields and types.

---

[← Model choice and hosting](../AIM-03/README.md) · [Models and prompts](../../topics/AIM.md) · [Context management and fallback →](../AIM-05/README.md)
