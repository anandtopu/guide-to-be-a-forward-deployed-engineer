# ENG-08 · Code review and coding assistants

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 25 minutes · Prerequisites ENG-05**. Use Python 3.10+ and a local diff. Treat every suggested change as a hypothesis. The examples use fictional data.

## Scenario

A coding assistant suggests replacing a one-line parser with an automatic type conversion. The customer reported just one issue. Padding around a ticket code prevents lookups. Can you resolve that without changing the codes themselves?

## How it works

```mermaid
flowchart LR
    Rule[Written contract] --> Evidence[Examples]
    Evidence --> Compare[Compare candidates]
    Compare --> Decision[Review the smallest passing change]
```

Start with a testable agreement. Accept strings, strip surrounding whitespace and preserve everything inside. Blank strings and nonstrings must produce a validation error. The suggested patch converts digit strings to integers to make sorting easier. That extra behavior creates a risk for padded identifiers.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Predict the output for `" 007 "` before looking at the diff. Use only these synthetic cases when discussing the code with a tool.

Run the example from the guide root with `python3 tools/example.py ENG-08`.

<!-- run-example -->
```python
from difflib import unified_diff

def suggested(value):
    code = str(value).strip()
    return str(int(code)) if code.isdigit() else code

def checked(value):
    if not isinstance(value, str) or not value.strip():
        raise ValueError("ticket code")
    return value.strip()

assert suggested(" 007 ") == "7"
assert suggested(None) == "None"
for value, expected in [(" 007 ", "007"), (" a B ", "a B"), ("É1", "É1")]:
    assert checked(value) == expected
for bad in [None, 7, "  "]:
    try:
        checked(bad)
    except ValueError:
        continue
    raise AssertionError(bad)

before = ["validate(value)", "return value"]
after = ["validate(value)", "return value.strip()"]
print("\n".join(unified_diff(before, after, "old", "new", lineterm="")))
```

```text
--- old
+++ new
@@ -1,2 +1,2 @@
 validate(value)
-return value
+return value.strip()
```

This short diff assumes the existing `validate` already enforces the same type and blank checks as `checked`. Read that helper before approving. If whitespace passes validation, include the missing check in your patch.

## Practice

Spend six minutes writing a review comment. Test `" 0 "` and `" 00 "`. Explain the impact, propose a smaller change and give a test a teammate can repeat.

<details>
<summary>Check your work</summary>

“The proposed conversion maps two distinct customer codes to `0`. Keep IDs as text. Trim only the ends and assert `checked(' 0 ') != checked(' 00 ')`.” A test with only alphabetic IDs would miss the collision.

</details>

## Interview

Take three minutes. The assistant claims its patch passes all tests. Award one point each for checking the contract independently, supplying a counterexample and limiting what data the tool receives.

## Handoff

“Review found a code collision before release. The application owner should confirm blank-code handling and replay the synthetic checks before merging.”

## Sources

- [Google's code review guidance](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md) asks reviewers to inspect complexity and test coverage.
- [Python unittest examples](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.rst) demonstrate checking exact values and expected errors.
