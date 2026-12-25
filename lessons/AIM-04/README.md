# AIM-04 · Prompt design and structured responses

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 25 minutes · AIM-02, INT-01**. Know JSON objects and API contracts. Use Python 3.10+ offline.

## Scenario

A repair shop asks for a summary of each intake message. Mechanics actually need one field they can sort by, the number of broken screens. An invented count could order the wrong parts.

## How it works

Turn the loose request into an extraction contract. Ask for an integer count and the exact supporting phrase. Use two examples in the prompt.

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

1. Simulate replies to a message with one explicit quantity. Predict which answer is valid JSON but lacks support.
2. This narrow grammar recognizes a decimal number followed by “screens”. It cannot understand negation or multiple items. A null reply goes to review.

Run the example from the guide root with `python3 tools/example.py AIM-04`.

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

## Practice

Spend five minutes checking “No damage to 12 screens”. Describe one missing safeguard and add a regression case for it.

<details>
<summary>Check your work</summary>

The phrase matches despite negation. For this fixture route messages beginning with “No damage” to review before extraction. Assert the revised check returns review. This phrase rule cannot cover arbitrary negation. Require human confirmation before ordering.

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
