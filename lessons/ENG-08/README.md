# ENG-08 · Code review and coding assistants

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 8 of 8

**25 minutes** · Beginner · Builds on [ENG-05](../ENG-05/README.md)

**Goal.** Evaluate a suggested code change against a written rule and supply a small test that exposes unintended changes.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ and a local diff. Treat every suggested change as a hypothesis. The examples use fictional data.

## Key idea

A customer asks you to remove spaces at the edges of printed product labels. One proposed edit also removes internal spaces. That turns both “A B” and “AB” into “AB”. A tidy-looking label now identifies two different products.

A reviewer can turn that risk into a **counterexample**, a specific input showing why a proposed rule fails. It is often more useful than a long debate about style.

Write down which differences should disappear and which must survive. `" AB "` and `"AB"` should match after trimming. `"A B"` and `"AB"` must remain distinct. The first pair checks that the requested change works. The second guards behavior the customer already depends on. A test suite with only the first pair would approve both proposals.

## Scenario

A coding assistant suggests replacing a one-line parser with an automatic type conversion. The customer reported just one issue. Padding around a ticket code prevents lookups. Can you resolve that without changing the codes themselves?

### How it works

```mermaid
flowchart LR
    Rule[Written contract] --> Evidence[Examples]
    Evidence --> Compare[Compare candidates]
    Compare --> Decision[Review the smallest passing change]
```

Start with a testable agreement. Accept strings, strip surrounding whitespace and preserve everything inside. Blank strings and nonstrings must produce a validation error. A **patch** is a proposed change. A **diff** shows removed lines with `-` and added ones with `+`. The suggested patch converts digit strings to integers to make sorting easier. That extra behavior creates a risk for padded identifiers.

## Worked example

Review the input `" 007 "`. The suggested change strips the outer spaces and converts the remaining digits to an integer. Converting back to text yields `"7"`, making the original code indistinguishable from ticket 7.

Keep the existing validation and return the trimmed text directly. The result is `"007"`. Test `" a B "` as well. Its expected value, `"a B"`, checks that the internal space and letter case survive. The resulting diff changes just the return line. Use only synthetic values when discussing this change with a tool.

Before accepting a suggestion, find where the returned code goes next. A label displayed on a screen can look correct even when a dictionary lookup uses the wrong key. If `"007"` and `"7"` are separate entries, show which entry each version retrieves. If sorting is a separate requirement, define a display order independently and leave the stored identity intact.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-08`.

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

</details>

The printed diff is a proposal, so the script never calls `validate`. This short change assumes the existing `validate` already enforces the same type and blank checks as `checked`. Read that helper before approving. If whitespace passes validation, include the missing check in your patch.

## Field case

### The generated test agrees with the generated mistake

A parts distributor says lookup should ignore spaces around a code. A coding assistant proposes trimming the code and converting it to uppercase. It generates tests that compute the expected answer with `raw.strip().upper()`. All pass. What evidence should a reviewer ask for before accepting the patch?

Tests need an **independent expected result**. Deriving the answer from the same operations as the patch makes the test agree even when the assumption about case is wrong. Ask the distributor whether lowercase and uppercase codes can refer to different parts. Suppose they confirm these synthetic examples match their catalog rules.

| Entered code | Expected part | Proposed lookup |
| --- | --- | --- |
| `" ab4 "` | ab4, short hose | AB4, long hose |
| `"AB4"` | AB4, long hose | AB4, long hose |

Freeze the expected codes in the tests as literal strings. Run the first example against the original parser to show the whitespace defect, then against the proposal to show the wrong part. A trim-only patch should pass both. Include the two results in the review so another engineer can reproduce the decision.

**Change request.** Sales asks for case-insensitive search. Should the order form start uppercasing saved part IDs?

<details>
<summary>Design the ambiguous result</summary>

Search can return both matching parts. Show each original code and description and require a selection. Save the exact chosen ID. Test that entering `Ab4` produces two choices and never silently orders either hose.

</details>

## Practice

### 1. Quick check

Which characters must survive when the input is `"  a B  "`? Would changing every letter to uppercase be safe under this contract?

<details>
<summary>Check your answer</summary>

The correct value is `"a B"`. The internal space and original case are part of the code. Only the surrounding whitespace is removable.

</details>

### 2. Write a review another engineer can verify · 6 minutes

1. In your scratch script, print the results of calling `suggested` on `" 0 "` and `" 00 "`. Repeat using `checked`.
2. Write an assertion that would fail if the two distinct codes became equal. Run the script and save the observed results.
3. Write a three-sentence review comment describing the customer impact, the smaller change and a repeatable test.

<details>
<summary>Check your work</summary>

“The proposed conversion maps two distinct customer codes to `0`. Keep IDs as text. Trim only the ends and assert `checked(' 0 ') != checked(' 00 ')`.” A test with only alphabetic IDs would miss the collision. Include the observed pair `"0"` and `"00"` in the comment so a teammate can check it without guessing the contract.

</details>

## Quiz

1. A generated test derives its answer with the exact same expression as the proposed parser. Which replacement gives independent evidence?
   - A. Run that test on a larger random input set
   - B. Use customer-confirmed pairs of synthetic inputs and literal expected outputs
   - C. Copy the expression into a helper and call it from the test

2. What must be checked before accepting the short diff?
   - A. How many lines the assistant generated
   - B. Whether a larger library also supports sorting
   - C. Whether the existing validator rejects nonstrings and blank strings

3. How can a reviewer share a reproducible customer-data bug with an external coding assistant safely in this exercise?
   - A. Remove the customer name but keep actual ticket identifiers
   - B. Supply invented codes that preserve the relevant pattern
   - C. Include a complete original record for context

<details>
<summary>Answers and explanations</summary>

1. **B** — A shared assumption can make an incorrect parser and its test agree. Independently chosen examples expose the disagreement with the contract.
2. **C** — The patch delegates these checks to a helper. The behavior of that helper determines whether the contract holds.
3. **B** — The leading-zero pattern alone reproduces the issue. The real records add exposure without improving this test.

</details>

## Interview

Take three minutes. The assistant claims its patch passes all tests. Award one point each for checking the contract independently, supplying a counterexample and limiting what data the tool receives.

## Handoff

“Review found a code collision before release. The application owner should confirm blank-code handling and replay the synthetic checks before merging.”

## Sources

- [Google's code review guidance](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#L63-L81) asks reviewers to verify that tests really fail on broken code.
- [Python unittest examples](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.rst) demonstrate checking exact values and expected errors.

---

[← Concurrency and bounded work](../ENG-07/README.md) · [Software engineering](../../topics/ENG.md) · [Choose another topic →](../../README.md#learn-by-topic)
