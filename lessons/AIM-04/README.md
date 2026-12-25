# AIM-04 · Prompt design and structured responses

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 4 of 6

**25 minutes** · Beginner · Builds on [AIM-02](../AIM-02/README.md), [INT-01](../INT-01/README.md)

**Goal.** Extract a supported number from a message and route uncertain cases to a person.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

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

Read the two examples as an agreement between the model and the application. JSON stores named fields inside braces. The number `2`, the string `"2"` and the missing-value marker `null` have different types. A missing field is different again. Requiring both keys lets a reviewer distinguish an explicit “unknown” from an incomplete response.

Trace the first failed check for each proposed answer.

| Proposed answer | First decision |
| --- | --- |
| An opening brace alone | Reject incomplete JSON |
| A count with no quote field | Reject the missing field |
| Both fields present and null | Ask for review |
| Integer count and text quote | Compare with the original message |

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

## Field case

### Two counts pass through one field

A shop shows you a surprising synthetic model response to “12 screens cracked”.

`{"count":2,"count":12,"quote":"12 screens"}`

Which count will the worked example check? A JSON object is a collection of named values. Python’s default decoder keeps the **last** value for a repeated name. By the time `set(row)` checks the field names, the first count is gone. The quote matches 12, so the checker accepts the reply. A reviewer looking at the first count might order only two replacements.

Put a check at the point where the decoder still has the ordered pairs. Python’s `object_pairs_hook` lets a function see those pairs before they become a dictionary.

1. Start with an empty dictionary for each object.
2. For each name and value, reject the object if the name is already present. Otherwise store the pair.
3. Send a duplicate to review with a reason code. Run the usual type and evidence checks on successful objects.

This costs a little extra review work, but makes the outcome independent of which repeated field another consumer would choose.

**Change the input.** Both counts now say 12. Under the proposed contract, should you accept this reply? What would you expect from the original checker?

<details>
<summary>Compare the decoders</summary>

Reject the duplicate even when its value agrees. The contract requires unique names. The original checker accepts it because only one name survives decoding. Preserve this as a test alongside a valid single-count reply.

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

1. A parser accepts two conflicting counts and retains the second. Where should a validator detect the duplicate?
   - A. When checking the retained number against its quote
   - B. When comparing the final dictionary keys with the schema
   - C. While decoding the ordered name and value pairs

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

1. **C** — Decoding into a dictionary discards the earlier value. The later checks may see a perfectly valid single count.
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

- [Python JSON guide](https://github.com/python/cpython/blob/3.12/Doc/library/json.rst#L666-L678) shows how repeated names are decoded and where to inspect the original pairs.
- [JSON Schema validation specification](https://github.com/json-schema-org/json-schema-spec/blob/main/specs/jsonschema-validation.md) defines assertions for required fields and types.

---

[← Model choice and hosting](../AIM-03/README.md) · [Models and prompts](../../topics/AIM.md) · [Context management and fallback →](../AIM-05/README.md)
