# ENG-08 · Code review and coding assistants

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 8 of 8

**45 minutes** · Intermediate · Builds on [ENG-05](../ENG-05/README.md)

**Goal.** Evaluate a suggested code change against a written rule and supply a small test that exposes unintended changes.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Use Python 3.10 or later. On Windows, type `py -3` wherever this lesson says `python3`. The core lesson needs no coding assistant and no account. Treat every suggested change as a hypothesis. Every person, company, code and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Write an assertion and say what a contract between two programs is. [ENG-05](../ENG-05/README.md#key-idea) teaches both.
- Explain why an identifier such as `007` is kept as text. [ENG-02](../ENG-02/README.md#key-idea) teaches this.
- Read a short Python program with functions, loops, `try` and `except`. [ENG-02](../ENG-02/README.md) explains each piece in a table. This lesson also uses the text methods `strip`, `isdigit` and `upper`. The [string methods](https://docs.python.org/3/library/stdtypes.html#string-methods) section of the Python documentation lists each one with a short description.
- Optional. Use Git branches for the project task. [ENG-01](../ENG-01/README.md) teaches Git.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Code review.** A second person reads a proposed change and the evidence for it before the change becomes part of the product. New in this lesson.
- **Patch.** A proposed change to code, described as lines to remove and lines to add. New in this lesson.
- **Diff.** A listing of the lines that differ between two versions. Removed lines start with a minus sign and added lines start with a plus sign. Taught in [ENG-01](../ENG-01/README.md).
- **Coding assistant.** A tool built on an AI language model that suggests code, edits files or comments on changes when asked. New in this lesson.
- **Counterexample.** One specific input that shows a proposed rule or change is wrong. New in this lesson.
- **Independent expected result.** An expected answer written down from the customer’s rule, without running the code under review. New in this lesson.
- **Contract.** The agreement about what each value is called, what type it has and what it means. Taught in [ENG-05](../ENG-05/README.md).
- **Identifier.** A code that names one thing, such as a ticket number. It is a label, so `007` and `7` can name different things.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A ticket code arrives as the text 007. A program converts it to a whole number and back to text. What does it hold now, and can the original be recovered?</summary>

It holds `7`. The two leading zeros are gone, and nothing in `7` says how many there were, so the original cannot be recovered. If that was not obvious, reread the [key idea in ENG-02](../ENG-02/README.md#key-idea).

</details>

<details>
<summary>2. In ENG-05 a stub fed prepared answers to your code and every test passed. What did that leave unproven?</summary>

It left unproven what the live service really sends. The tests showed that your code handles the examples you thought of. This lesson meets the same gap in a new form: tests written by the author of a change share the author’s assumptions. If this was unclear, reread the [key idea in ENG-05](../ENG-05/README.md#key-idea).

</details>

**Pick your path.** New to code review: read in order. Comfortable reading a diff: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A customer asks you to remove spaces at the edges of printed product labels. One proposed edit also removes internal spaces. That turns both “A B” and “AB” into “AB”. A tidy-looking label now identifies two different products.

A reviewer can turn that risk into a **counterexample**, a specific input showing why a proposed rule fails. It is often more useful than a long debate about style.

**Code review** is the habit of having a second person read a proposed change before it becomes part of the product. The reviewer asks two questions. Does the change do what was asked? Does it do anything that was not asked? The second question finds most of the surprises.

A **coding assistant** is a tool built on an AI language model that writes or edits code when you describe what you want. Its suggestions arrive in seconds, read fluently and usually run. Think of each one as work from a capable new colleague who has never met the customer. That colleague knows the programming language well. That colleague does not know that this customer’s ticket `007` and ticket `7` belong to different people, unless somebody wrote it down. So a suggestion is a hypothesis. It may be right. You test it exactly as you would test a person’s change.

The test has two halves. Write down which differences should disappear and which must survive. `" AB "` and `"AB"` should match after trimming. `"A B"` and `"AB"` must remain distinct. The first pair checks that the requested change works. The second guards behavior the customer already depends on. A test suite with only the first pair would approve both proposals.

Different kinds of evidence prove different things. A reviewer who knows the difference asks for the right one.

| Evidence offered for a change | What it shows | What it leaves open |
| --- | --- | --- |
| The code runs without an error | Nothing crashed on the inputs that were tried | Whether the results are right |
| The author’s own tests pass | The code agrees with its author’s assumptions | Whether those assumptions match the customer’s rule |
| The diff is short | There is less to read | Whether code it relies on elsewhere does its part |
| Examples the customer confirmed pass, with answers written as fixed values | The change follows the rule in those cases | Cases nobody listed |
| One counterexample fails | The change is wrong for a real input | Nothing. One is enough to send the change back |

A customer cares because codes are keys to records. If two ticket codes become one, an agent opens the wrong customer’s ticket, or an order ships the wrong part. A review comment with one reproducible example prevents that for the price of a few minutes.

## Scenario

A support desk looks up tickets by code. Agents paste codes from emails, and a pasted code often carries a space before or after it. The lookup then finds nothing. Padding around a ticket code is the only issue the customer reported.

A teammate asks a coding assistant for a fix. The assistant suggests replacing a one-line parser with an automatic type conversion, which also turns codes made of digits into numbers to make sorting easier. Can you resolve the padding problem without changing the codes themselves?

The support lead puts it this way: “Fix the spaces. Do not touch my codes. Ticket 007 and ticket 7 are two different customers.”

You succeed when you can show four things. Padded codes find their tickets. Every existing code still maps to itself. A teammate can rerun your evidence in a minute. Nothing real was sent to an outside tool.

### How it works

```mermaid
flowchart LR
    Rule[Written rule] --> Evidence[Examples with fixed answers]
    Evidence --> Compare[Run each candidate change]
    Compare --> Decision[Review the smallest passing change]
```

The diagram shows the order of work. The written rule comes first. Examples with fixed answers come from the rule. Each candidate change is run against those examples. The smallest change that passes is the one you review. The steps below fill in each box.

#### Step 1. Write the rule as sentences you can test

Start with a testable agreement. Accept strings, strip surrounding whitespace and preserve everything inside. Blank strings and nonstrings must produce a validation error. Each sentence gets an example and an expected result.

| Rule | Example input | Expected result |
| --- | --- | --- |
| Accept text only | The number `7`, or `None` | A validation error |
| Remove whitespace at both ends | `" 007 "` | `"007"` |
| Keep everything inside: inner spaces, letter case and leading zeros | `" a B "` | `"a B"` |
| Reject text that is empty after trimming | `"  "` | A validation error |

A rule in this form can settle an argument. A sentence such as “clean up the codes” cannot.

#### Step 2. Choose examples of two kinds and fix their answers first

| Kind of example | Inputs | After the change |
| --- | --- | --- |
| Should become equal | `" 007 "` and `"007"` | They give the same code |
| Must stay different | `"007"` and `"7"` | They give different codes |
| Must stay different | `"a B"` and `"aB"` | They give different codes |
| Must be refused | `None`, `7`, `"  "` | Each raises an error |

Write the expected answers as plain values, such as `"007"`. An **independent expected result** comes from the rule and the customer, never from running the code you are reviewing. The field case shows what happens when a test computes its expected answer with the same steps as the patch.

#### Step 3. Read the diff, including what it removes

A **patch** is a proposed change. A **diff** shows removed lines with `-` and added ones with `+`. Here is the assistant’s suggestion as a diff of a fictional file.

```text
--- a/parser.py
+++ b/parser.py
@@ -1,3 +1,3 @@
 def parse_code(value):
-    validate(value)
-    return value
+    code = str(value).strip()
+    return str(int(code)) if code.isdigit() else code
```

Read it one marker at a time.

- `--- a/parser.py` and `+++ b/parser.py` name the old and the new version of the file.
- `@@ -1,3 +1,3 @@` says this piece starts at line 1 and covers 3 lines in the old file and 3 in the new one.
- A line that starts with a space is unchanged. It is there for context.
- A line that starts with `-` was removed. A line that starts with `+` was added.

Now read it as a reviewer. Three things stand out, and only one of them was requested.

1. `.strip()` removes the padding. This is the request.
2. The call to `validate` is gone. Removed lines are easy to skim past. Ask what each one was protecting.
3. `str(int(code))` rewrites any code made of digits. Nobody asked for this.

#### Step 4. Run every candidate against the same examples

Put the suggested change and a smaller change side by side, and feed both the examples from step 2. You are looking for one input where a candidate gives an answer that differs from the fixed answer. That input is your counterexample. You need only one.

#### Step 5. Follow the value to where it is used

Before accepting a suggestion, find where the returned code goes next. A label displayed on a screen can look correct even when a dictionary lookup uses the wrong key. If `"007"` and `"7"` are separate entries, show which entry each version retrieves. If sorting is a separate requirement, define a display order independently and leave the stored identity intact.

#### Step 6. Review the smallest change that passes, and say why

A useful review comment has three parts: what the customer would experience, the smaller change you propose and a test anyone can rerun. The conversation between the people and tools looks like this.

```mermaid
sequenceDiagram
    participant C as Customer
    participant E as Engineer
    participant A as Assistant
    participant T as Example checks
    C->>E: Rule and confirmed examples
    E->>A: Task with invented codes only
    A-->>E: Patch and its own tests
    E->>T: Run the patch on the confirmed examples
    T-->>E: 007 became 7
    E->>A: Ask for a trim only change
    A-->>E: Smaller patch
    E->>T: Run again
    T-->>E: All examples pass
    E->>C: Change with evidence and limits
```

The diagram shows four participants. The customer gives the engineer the rule and confirmed examples. The engineer gives the assistant a task that contains invented codes only. The assistant returns a patch and its own tests. The engineer runs the patch against the confirmed examples and learns that 007 became 7. The engineer asks for a change that only trims, gets a smaller patch, runs the checks again and sees them pass. The engineer then reports the change, the evidence and the limits to the customer.

#### Step 7. Keep real data out of the conversation

Use only synthetic values when discussing this change with a tool. The bug depends on a pattern, leading zeros, and an invented code such as `007` reproduces it completely.

> [!WARNING]
> Whatever you type or paste into an outside tool leaves the customer’s environment. Before any customer code or data goes to one, check the customer’s policy. Their security and legal teams decide what is allowed, and you do not decide it for them.

#### The new Python in this example

[ENG-02](../ENG-02/README.md) explained functions, loops, `isinstance`, `strip` and catching errors. These are the additions.

| Code | What it means |
| --- | --- |
| `str(value)` and `int(code)` | Turn a value into text, or text made of digits into a whole number |
| `code.isdigit()` | True when the text is not empty and every character in it is a digit |
| `x if condition else y` | Pick one of two values on one line: `x` when the condition is true, otherwise `y` |
| `for value, expected in [(..., ...), ...]:` | Take one pair at a time from the list and name its two parts |
| `continue` | Skip the rest of this turn of the loop and start the next one |
| `raise AssertionError(bad)` | Stop with an error that names `bad`. The loop reaches this line only when `checked` accepted a value it should refuse |
| `unified_diff(before, after, "old", "new", lineterm="")` | Compare two lists of lines and produce the lines of a diff, with these two labels. Load it with `from difflib import unified_diff` |
| `"\n".join(lines)` | Join the lines into one text with a line break between them |

## Worked example

Before you read the steps, predict two things. What does the suggested change return for `" 007 "`? What does it return for `None`?

Review the input `" 007 "`. The suggested change strips the outer spaces and converts the remaining digits to an integer. Converting back to text yields `"7"`, making the original code indistinguishable from ticket 7.

1. **Trace `" 007 "` through the suggestion.** `str(value)` leaves the text as it is. `.strip()` gives `"007"`. `"007".isdigit()` is true, so the code goes to `int`, which gives the number 7. The zeros are gone at this point. `str(7)` gives `"7"`.
2. **Trace `None` through the suggestion.** `str(None)` gives the four letters `"None"`. Nothing is stripped, and `"None".isdigit()` is false, so the function returns `"None"`. A missing code has become a code that looks valid.
3. **Trace `" 007 "` through the smaller change.** `checked` first asks whether the value is text and whether anything is left after trimming. Both are true. It returns `value.strip()`, which is `"007"`.
4. **Check that the inside survives.** `" a B "` becomes `"a B"`, so the inner space and the letter case are kept. `"É1"` comes back unchanged, so a letter outside the English alphabet is kept too.
5. **Check the refusals.** `None`, the number `7` and the blank text `"  "` each make `checked` raise a `ValueError`. The loop treats a raised error as the correct outcome. If any of the three were accepted, the loop would raise an `AssertionError` that names the value.

| Input | The rule says | Suggested change | Smaller change |
| --- | --- | --- | --- |
| `" 007 "` | `"007"` | `"7"` | `"007"` |
| `" a B "` | `"a B"` | `"a B"` | `"a B"` |
| `None` | An error | `"None"` | An error |
| `"  "` | An error | An empty code | An error |

The first row is the counterexample for the conversion. The third and fourth rows are counterexamples for the missing validation.

6. **Print the smallest diff.** The script builds a two-line before and after and prints their diff. Keep the existing validation and return the trimmed text directly. The resulting diff changes just the return line.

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Approving because the tests that came with the patch pass | Those tests share the patch’s assumptions, so they agree with its mistakes | Add examples the customer confirmed, with expected answers written as fixed values |
| Testing only that the requested change works | A patch that changes more than was asked passes | Add pairs that must stay different, such as `"007"` and `"7"` |
| Reading only the added lines of a diff | A removed validation call goes unnoticed | Read every removed line and ask what it protected |
| Accepting an improvement bundled with the fix | Sorting gets easier and identifiers change | Ask for the extra as a separate change with its own rule |
| Pasting a real record into an outside tool to explain the bug | Customer data leaves the customer’s environment | Invent values that keep the pattern |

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

### 1. Basic · Say what must survive

Which characters must survive when the input is `"  a B  "`? Would changing every letter to uppercase be safe under this contract?

<details>
<summary>Check your answer</summary>

The correct value is `"a B"`. The internal space and original case are part of the code. Only the surrounding whitespace is removable.

</details>

### 2. Intermediate · Write a review another engineer can verify

Allow 6 minutes. Work in the `demo.py` you saved from the worked example.

1. In your scratch script, print the results of calling `suggested` on `" 0 "` and `" 00 "`. Repeat using `checked`.
2. Write an assertion that would fail if the two distinct codes became equal. Run the script and save the observed results.
3. Write a three-sentence review comment describing the customer impact, the smaller change and a repeatable test.

<details>
<summary>Check your work</summary>

“The proposed conversion maps two distinct customer codes to `0`. Keep IDs as text. Trim only the ends and assert `checked(' 0 ') != checked(' 00 ')`.” A test with only alphabetic IDs would miss the collision. Include the observed pair `"0"` and `"00"` in the comment so a teammate can check it without guessing the contract.

</details>

### 3. Advanced · Replay a catalog through four candidate patches

Allow 45 to 60 minutes. Use only the Python standard library.

Before the release, the support lead asks for proof on existing data: every code already in the system must still find its own ticket. The real catalog may not leave the customer’s environment. You build a synthetic catalog that keeps its patterns, and replay it through every candidate change.

Save your work as `replay.py`. Start from these four candidates and this catalog. Each catalog code is a different ticket.

```python
def trim_only(value):
    if not isinstance(value, str) or not value.strip():
        raise ValueError("ticket code")
    return value.strip()


def suggested(value):                 # the assistant's first patch
    code = str(value).strip()
    return str(int(code)) if code.isdigit() else code


def uppercase(value):                 # the patch from the field case
    return trim_only(value).upper()


def squash(value):                    # a patch that removes every space
    return "".join(trim_only(value).split())


CANDIDATES = [trim_only, suggested, uppercase, squash]

CATALOG = sorted(
    {f"{number:0{width}d}" for number in range(12) for width in (1, 2, 3)}
    | {"ab4", "AB4", "Ab4", "a b", "ab", "A B", "AB", "x-1", "X 1", "x1"}
)
```

Build these parts.

1. **Collisions.** Write `collisions(normalize)`. It returns every group of two or more catalog codes that a candidate turns into the same code.
2. **The requested change.** Write `padded_lookups_fixed(normalize)`. It is true when every catalog code, wrapped in two spaces and a tab, comes out the same as the clean code.
3. **Refusals.** Write `rejects_bad_input(normalize)`. It is true when `None`, `7`, `""` and `"   "` each raise a `ValueError`.
4. **A report.** Print one line per candidate with the three results, the number of collision groups, the number of tickets that would be hidden behind another ticket, and the first group.
5. **Beyond the catalog.** Find one input on which `suggested` stops with an error where the rule says it should return the text unchanged. Hint: `isdigit` accepts some characters that `int` refuses.

Hand in the program, its output and a three-sentence review comment on the worst candidate.

These pieces of Python appear in the starting code or help with your own.

| Code | What it means |
| --- | --- |
| `CANDIDATES = [trim_only, suggested, ...]` | A list of functions. Without brackets after the name, nothing runs yet. `for candidate in CANDIDATES:` then lets you call `candidate(code)`, and `candidate.__name__` is its name as text |
| `{... for number in range(12) for width in (1, 2, 3)}` | A set built by two loops, one inside the other. A set keeps each value once |
| `f"{number:0{width}d}"` | The number as text, padded with zeros to the given width. The number 7 at width 3 gives `007` |
| A vertical bar between two sets | One set that holds everything in either of them |
| `groups.setdefault(key, []).append(code)` | Find the list stored under `key`, creating an empty one if needed, and add `code` to it |
| `all(... for code in CATALOG)` | True when the condition holds for every code |
| `sum(len(codes) - 1 for codes in clashes)` | Add up one number per group |
| `f"  {code}\t"` | The code with two spaces before it and a tab after it. `\t` means a tab |
| `"".join(text.split())` | Cut the text at every space, then join the pieces with nothing between them |
| `sorted(groups, key=lambda codes: ...)` | Sort by a value worked out for each item. A `lambda` is a small function written on one line without a name |
| `"\u00b2"` and `ascii(x)` | A character written by its number, and a printable form of any text |

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.11, 3.12 and 3.14. Put it below the candidates and the catalog.

```python
def collisions(normalize):
    """Group catalog codes by their normalized form and keep the groups of two or more."""
    groups = {}
    for code in CATALOG:
        groups.setdefault(normalize(code), []).append(code)
    return sorted((codes for codes in groups.values() if len(codes) > 1),
                  key=lambda codes: (len(codes[0]), codes))


def padded_lookups_fixed(normalize):
    """The requested change: a padded code must find its own ticket."""
    return all(normalize(f"  {code}\t") == normalize(code) for code in CATALOG)


def rejects_bad_input(normalize):
    for bad in (None, 7, "", "   "):
        try:
            normalize(bad)
        except ValueError:
            continue
        return False
    return True


print(len(CATALOG), "catalog codes")
for candidate in CANDIDATES:
    clashes = collisions(candidate)
    hidden = sum(len(codes) - 1 for codes in clashes)
    print(f"{candidate.__name__:9} padding fixed={padded_lookups_fixed(candidate)} "
          f"refuses bad input={rejects_bad_input(candidate)} "
          f"groups={len(clashes)} hidden={hidden} first={clashes[0] if clashes else None}")

assert collisions(trim_only) == [] and padded_lookups_fixed(trim_only)
assert rejects_bad_input(trim_only) and not rejects_bad_input(suggested)
assert all(trim_only(code) == code for code in CATALOG)

odd = "\u00b2"                        # the character for "squared"
print(ascii(odd), "isdigit:", odd.isdigit(), "| trim_only keeps it:", trim_only(odd) == odd)
try:
    suggested(odd)
except ValueError as error:
    print("suggested raised", type(error).__name__)
```

```text
44 catalog codes
trim_only padding fixed=True refuses bad input=True groups=0 hidden=0 first=None
suggested padding fixed=True refuses bad input=False groups=12 hidden=22 first=['0', '00', '000']
uppercase padding fixed=True refuses bad input=True groups=3 hidden=4 first=['AB', 'ab']
squash    padding fixed=True refuses bad input=True groups=2 hidden=2 first=['A B', 'AB']
'\xb2' isdigit: True | trim_only keeps it: True
suggested raised ValueError
```

A correct result has these features.

- **Every candidate fixes the padding.** All four print `padding fixed=True`. A test of the requested change alone would approve all four. This is the lesson’s main point in one column.
- **Only one candidate keeps every ticket.** `trim_only` has no collision groups, and every clean code maps to itself.
- **The conversion is the worst.** `suggested` merges 12 groups and hides 22 of the 44 tickets. The numbers 0 to 9 each have three spellings that collapse into one, which hides 20. The numbers 10 and 11 each have two, which hides 2 more. It also accepts `None`.
- **The other two fail more quietly.** `uppercase` merges 3 groups and hides 4 tickets. `squash` merges 2 groups and hides 2. Both would pass a catalog that happened to hold only digits.
- **The catalog is not the whole world.** The character for “squared” counts as a digit for `isdigit`, and `int` cannot convert it. `suggested` stops with a `ValueError` on a code the rule says to keep.

A good review comment: “The suggested conversion makes 22 of 44 synthetic ticket codes unreachable, for example `0`, `00` and `000` all become `0`, and it accepts a missing code as the text `None`. Keep codes as text and change only the return line to `value.strip()`. Rerun `replay.py`, which must print zero collision groups for the accepted patch.”

A reviewer would ask how the synthetic catalog was chosen. Say which patterns you copied from the real one, and ask the customer to run the same script inside their own environment against the real codes.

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

Say what the evidence covers. The checks used invented codes that copy the patterns you were told about. The application owner owns the decision to merge. The support lead owns the list of patterns, and should say if real codes contain one you did not test.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Review on a team.** On most teams a proposed change travels as a **pull request**: the diff, a description and the results of automated tests. At least one other person approves it before it is merged. Google publishes its own guide, which calls a proposed change a CL, short for changelist. Its [standard of code review](https://google.github.io/eng-practices/review/reviewer/standard.html) asks reviewers to approve a change once it clearly improves the health of the codebase, even if it is not perfect, and states that technical facts and data overrule opinions and personal preferences. A counterexample is a technical fact. The guide’s page on [small changes](https://google.github.io/eng-practices/review/developer/small-cls.html) gives a rule of thumb: about 100 lines is a reasonable size and 1,000 is usually too large, and related tests belong in the same change.

**What coding assistants do.** The products change within months, so learn the roles. The examples below were checked against their documentation in December 2026.

| Role | What the tool does | A documented example | What stays with you |
| --- | --- | --- | --- |
| Suggests | Proposes lines or functions in an editor or a chat | Most assistants | Reading and testing each suggestion before you keep it |
| Acts as an agent | Reads a repository, edits files, runs commands and tests | The [Claude Code security page](https://code.claude.com/docs/en/security) describes permission modes that set what the tool may do without asking, and says you are responsible for reviewing proposed code and commands | The permissions you grant, and the review of the resulting diff |
| Reviews | Comments on a pull request and suggests fixes | GitHub’s page on [Copilot code review](https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/code-review) says the tool is not guaranteed to find every problem, advises a human review as well, and says that by default its review does not count toward required approvals. An administrator can change that default | The decision to let its approval count, and a human review |

Both pages tell you to check the tool’s work yourself. Read a tool’s current documentation before you describe it to a customer.

**Write the rule where the tool reads it.** Many agents read an instruction file in the repository. [AGENTS.md](https://agents.md/) is an open format for that file. Its site describes a plain Markdown file for build steps, test commands and conventions, says the format is stewarded by the Agentic AI Foundation under the Linux Foundation, and lists support in tools from several vendors. Some tools read a file with their own name. A line such as “ticket codes are text and are never converted” belongs there. The test still does the enforcing, because an instruction can be ignored and a failing test cannot.

**Three questions before an assistant touches customer work.**

| Question | Who answers | What you need in writing |
| --- | --- | --- |
| What leaves the customer’s environment, and what does the vendor keep? | The customer’s security and legal teams | Which tools and plans are approved, and for which data |
| What may the tool run or change without asking? | The team that owns the repository | Permission settings, and whether it runs in an isolated environment |
| Who verifies each change, and with what evidence? | The engineering lead | The review rule, and the tests that must pass |

**Text can carry instructions.** An agent reads files, web pages and comments, and some of that text may have been written to steer it. The Claude Code page calls this prompt injection. Treat what a tool reads as data. [AGT-04](../AGT-04/README.md) covers the defenses and [AGT-08](../AGT-08/README.md) covers running generated code in isolation.

**Measure the help.** In 2025 the research group METR ran a [controlled trial](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) with 16 experienced open-source developers and 246 tasks in their own repositories. With the AI tools of early 2025 allowed, tasks took 19% longer. The developers had forecast a 24% speedup, and afterward they still believed they had been 20% faster. METR calls that result a snapshot of one setting.

METR’s [February 2026 update](https://metr.org/blog/2026-02-24-uplift-update/) reports a follow-up with 57 developers and the tools of late 2025. In its raw results, tasks with AI took 18% less time for developers who returned from the first study, and 4% less for new ones. Both ranges of uncertainty include no effect at all: from 38% less time to 9% more, and from 15% less to 9% more. METR calls the data an unreliable signal. More developers declined to take part because they did not want to work without AI, and 30% to 50% said they held back some tasks for the same reason. METR thinks developers were probably helped more in early 2026 than in early 2025, and says its data is only very weak evidence for how much.

Neither study tells you what will happen on your customer’s team. In the first one, belief and measurement pointed in opposite directions. If a customer asks whether an assistant helps their team, measure it on their work.

**Where this lesson’s version breaks.** A one-line patch is easy to hold in your head. A change of 40 files from an agent is not, and a tired reviewer approves what they cannot read. Ask for the work in small pieces, and judge generated tests by whether they fail when the code is broken on purpose.

### A real case

In February 2014 Apple released iOS 7.0.6 to fix a flaw in the code that checks whether a secure connection really reaches the server it claims to reach. Adam Langley’s analysis, [Apple’s SSL/TLS bug](https://www.imperialviolet.org/2014/02/22/applebug.html), walks through it, and the [source file](https://github.com/apple-oss-distributions/Security/blob/Security-55471/libsecurity_ssl/lib/sslKeyExchange.c) is public.

The function `SSLVerifySignedServerKeyExchange` contained two `goto fail;` lines in a row. The first belonged to an `if` statement. The second did not, so it always ran. It jumped past the final check of the server’s signature, and the function reported success because the step before it had succeeded. The analysis explains the effect: a server could present a genuine certificate and sign the exchange with the wrong key, or not sign it at all, and the connection was accepted. It lists as affected some versions of iOS 6, iOS 7 before 7.0.6 and OS X 10.9 before 10.9.2.

The public file does not show how the extra line got there. In a diff it would be one added line that looks exactly like its neighbor. Langley compiled a small copy of the pattern with two common compilers and the option named “all warnings”, and neither gave a warning. One of them has a separate option that does. It says a test could have caught the bug, and that such a test is hard to write because it needs a program able to send deliberately invalid exchanges. It adds that code review can be effective against this kind of bug.

Take three things from this. Connections to honest servers kept working, so a test that checked only valid cases would pass. The missing example was the one that must be refused, which is the same shape as the pair that must stay different in this lesson. And a tidy diff proves little. One duplicated line switched off a security check.

### Project task

Run a review of a change you did not write, with evidence a colleague can rerun. It takes 60 to 90 minutes and needs Python and Git. The work prepares you for [CAP-01](../CAP-01/README.md), where changes to a ticket integration need this kind of evidence.

The fictional setting: a tool-hire shop labels equipment with asset tags such as `D-042`, `d-042` and `D 042`. These are three different machines at three sites. Staff paste tags with stray spaces at the ends, and lookups fail.

1. **Build the basic version.** In a new Git repository, write `tags.py` with `normalize(tag)`. It validates that the tag is nonblank text and returns it unchanged. That is the starting point with the bug. Write `RULE.md` with four sentences you can test. Write `test_tags.py` with at least eight examples as fixed values, in three groups: should become equal, must stay different and must be refused. Commit on `main`.
   *Acceptance check:* `python3 -m unittest -v` shows the should-become-equal tests failing and every other test passing. You have reproduced the reported bug and nothing else.
2. **Extend it with a suggested patch.** Create a branch named `suggested`. Put a change on it that goes too far. If your employer and the customer allow it, ask a coding assistant for one, giving it invented tags only. Otherwise make the last line of `normalize` read `return tag.strip().upper().replace(" ", "-")`, which turns all three example tags into `D-042`. Save the output of `git diff main suggested`. Run the tests on that branch. Write `REVIEW.md` with a three-sentence comment and one counterexample. Then create a branch named `trim-only` with the smallest change that passes.
   *Acceptance check:* on `suggested`, at least one must-stay-different test fails, and `REVIEW.md` quotes that exact input with both outputs. On `trim-only` every test passes and the diff of `tags.py` against `main` changes one line.
3. **Harden it.** On `main`, add `replay.py`. It builds a synthetic catalog of at least 200 tags that covers leading zeros, letter case, inner spaces and hyphens. It exits with status 1 if two tags collide after `normalize` or if a clean tag changes. Add an `AGENTS.md` that states the rule, the command that runs every check and the instruction never to paste real tags. Commit both on `main`, then run `git merge main` on each of the two branches so that they have the files. The gate for merging a branch is that `python3 -m unittest` and `python3 replay.py` both succeed there.
   *Acceptance check:* the gate passes on `trim-only` and fails on `suggested`. A person who has only the repository can reproduce your counterexample from `REVIEW.md` in under two minutes. No file in the repository contains a real tag, name or customer detail.

### Keep learning

- [What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html) from Google’s engineering practices. A checklist of design, function, tests and naming. Suits a Basic reader preparing for a first review.
- [Pull request reviews](https://docs.github.com/en/pull-requests/reference/pull-request-reviews) in the GitHub documentation. It explains commenting, approving and requesting changes. Suits a Basic reader who has not used pull requests.
- [Copilot code review](https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/code-review) in the GitHub documentation. Read the sections on what the tool does and on validating its feedback, as one vendor’s own statement of the limits. Suits an Intermediate reader.
- [Hypothesis](https://hypothesis.readthedocs.io/en/latest/), a property-based testing library for Python. You state what should hold for every input in a range, and it searches for inputs that break it. Point it at `suggested`. Suits an Intermediate reader.
- [METR’s 2025 study](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) and its [2026 update](https://metr.org/blog/2026-02-24-uplift-update/). Read both for how hard it is to measure an assistant’s effect, and why the second study changed its design. Suits an Intermediate reader advising a customer.
- [Apple’s SSL/TLS bug](https://www.imperialviolet.org/2014/02/22/applebug.html) by Adam Langley. A short technical account of the real case, with the code. Suits an Advanced reader.

## Sources

- [Google’s code review guidance](https://github.com/google/eng-practices/blob/3bb3ec25b3b0199f4940b1aa75f0ac5c5753301c/review/reviewer/looking-for.md#L63-L81) asks reviewers to verify that tests really fail on broken code.
- [Python unittest examples](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.rst) demonstrate checking exact values and expected errors.
- [The Standard of Code Review](https://google.github.io/eng-practices/review/reviewer/standard.html) and [Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html) support the approval standard, the weight of technical facts and the size rule of thumb.
- [Apple’s SSL/TLS bug](https://www.imperialviolet.org/2014/02/22/applebug.html) describes the duplicated line, its effect, the affected versions, the compiler behavior and the remarks on testing and review.
- [sslKeyExchange.c, Security-55471](https://github.com/apple-oss-distributions/Security/blob/Security-55471/libsecurity_ssl/lib/sslKeyExchange.c) contains the function with the two consecutive `goto fail;` lines.
- [Copilot code review](https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/code-review) states the tool’s limits, the advice to add human review, and the default on required approvals and how it can be changed.
- [Claude Code security](https://code.claude.com/docs/en/security) describes permission modes, prompt injection and the user’s responsibility to review.
- [AGENTS.md](https://agents.md/) describes the format, its steward and the tools that support it.
- [METR, early-2025 developer study](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) and [METR, February 2026 update](https://metr.org/blog/2026-02-24-uplift-update/) give the trial design, the results and the stated limits.
- [Hypothesis documentation](https://hypothesis.readthedocs.io/en/latest/) describes property-based testing.

---

[← Concurrency and bounded work](../ENG-07/README.md) · [Software engineering](../../topics/ENG.md) · [Choose another topic →](../../README.md#learn-by-topic)
