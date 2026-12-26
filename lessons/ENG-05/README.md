# ENG-05 · Unit, integration and contract tests

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 5 of 8

**45 minutes** · Basic · Builds on [ENG-02](../ENG-02/README.md)

**Goal.** Reproduce a type mismatch with a simulated service and prove that uncertain requests go to review.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the guide’s first lesson on testing. You need no testing experience. On Windows, type `py -3` wherever this lesson says `python3`. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Read a short Python function that uses `if`, a dictionary, a `for` loop, and `try` with `except`. [ENG-02](../ENG-02/README.md) explains each piece in a table. Chapters 4 and 5 of the [Python tutorial](https://docs.python.org/3/tutorial/controlflow.html) have more examples.
- Explain why a validator sets a doubtful row aside with a reason and does not guess. [ENG-02](../ENG-02/README.md#worked-example) teaches this.
- Read a small JSON document and tell text from a number. [Working with JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON) on MDN is enough.
- Save a file and run it with Python 3.10 or later from a terminal. [ENG-01](../ENG-01/README.md) teaches the terminal. Nothing here uses the network or needs an extra package.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Test.** A small program that runs your code with an input you chose and compares the result with the answer you wrote down first. New in this lesson.
- **Assertion.** One line in a test that states what must be true. If it is false, the program stops and tells you where. New in this lesson.
- **Boolean.** A value with exactly two possibilities, true and false. Python writes them `True` and `False`. JSON writes them `true` and `false`. New in this lesson.
- **Contract.** The agreement between two programs about what each value is called, what type it has and what it means. New in this lesson.
- **Stub.** A stand-in for a service you cannot call. It returns answers you prepared in advance. New in this lesson.
- **Mock.** A stand-in that also records how it was called, so a test can check the calls afterward. New in this lesson.
- **Validation.** Checking that a value is complete and of the right kind before you use it. Taught in [ENG-02](../ENG-02/README.md).
- **Page (alert).** An urgent alert sent to the phone of the person on call. To page someone is to send that alert. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. In ENG-02 the importer read a row with an empty ID. What did it do with that row?</summary>

It rejected the row and recorded the row number and the field that was wrong. It did not invent an ID. This lesson makes the same choice for a value it cannot read. If that felt unfamiliar, reread the [worked example in ENG-02](../ENG-02/README.md#worked-example).

</details>

<details>
<summary>2. A Python dictionary named row has no key called urgent. What does row.get("urgent") return, and what does row["urgent"] do?</summary>

`row.get("urgent")` returns `None`, Python’s value for nothing. `row["urgent"]` stops the program with a `KeyError`. The corrected rule in this lesson uses `get`. If this was new, reread the Python table in [ENG-02](../ENG-02/README.md), or section 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) on dictionaries.

</details>

**Pick your path.** New to testing: read in order. Know what an assertion and a stub are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A clinic’s paper form has a consent box. A nurse reads “no” in the box and knows what it means. A program that only checks whether the box contains anything sees some text and treats the answer as yes.

A **test** catches this kind of mistake before a patient does. A test is a small program that runs your code with an input you chose and compares the result with the answer you wrote down first. Each comparison is called an **assertion**. If your code says yes for a box that holds “no”, the assertion is false and the test stops with an error.

A test needs something to check against. That something is the **contract**, the agreement between two programs about what each value is called, what type it has and what it means. Type matters more than it looks. A **Boolean** is a value with exactly two possibilities, true and false. In JSON, `false` is a Boolean. `"false"` in quotation marks is five characters of text. A person reads both as no. A program can read them as opposites.

| What the service sends | What it is | What a person reads | What Python’s `if` does with it |
| --- | --- | --- | --- |
| `true` | Boolean | Yes | Treats it as true |
| `false` | Boolean | No | Treats it as false |
| `"false"` | Text, five characters | No | Treats it as true, because the text is not empty |
| `"true"` | Text, four characters | Yes | Treats it as true, for the same reason |
| Nothing, the field is missing | No value | Unknown | Stops with an error or treats it as false, depending on how the code reads the field |

The last column shows the trap. Python’s `if` accepts any value. A few values count as false: `False` itself, `None`, the number zero, and empty things such as empty text or an empty list. Almost everything else counts as true. A value that `if` treats as true is called **truthy**. The text `"false"` is not empty, so it is truthy.

A useful test supplies two values that look alike and mean different things, and checks the decision made for each. Write the expected decision before you write the rule. If the contract permits only Booleans, decide what happens to anything else. Turning every unfamiliar value into false would make a broken data feed look like a stream of valid negative answers.

Tests come in three kinds, and each answers a different question. Think of a desk lamp. You can check the bulb alone on a workbench. You can check that the plug fits the wall socket. You can plug the lamp in and switch it on.

| Kind of test | Question it answers | Lamp version | What it cannot tell you |
| --- | --- | --- | --- |
| **Unit test** | Does one small piece of code make the right decision for this input? | The bulb lights on the workbench | Whether the pieces work once connected |
| **Contract test** | Do both sides agree on the names, types and meanings of the values they exchange? | The plug fits the socket | Whether either side does its own job correctly |
| **Integration test** | Do the pieces work when connected to each other? | The lamp lights when plugged in | Whether the real service, the real network and the real pager behave like your stand-ins |

Often the other side is not available. The service is down, or it costs money per call, or it belongs to a vendor. A **stub** solves this. A stub is a stand-in that returns answers you prepared in advance, like a stand-in at a rehearsal who reads the lines you handed over. A stub lets you test your own side today. It tells you nothing about what the real service will send tomorrow.

A customer cares because the mistake is expensive and quiet. An engineer who is paged for every ticket stops trusting pages, and then a real emergency waits. A test that feeds the rule the text `"false"` shows the false page in under a second, on a laptop, before anyone’s phone rings.

## Scenario

A building-maintenance company runs a support desk. A separate priority service, run by a vendor, marks each ticket urgent or not. An urgent ticket sends an alert, called a **page**, to the engineer on night duty.

Yesterday the service’s response changed from `{"urgent": false}` to `{"urgent": "false"}`. Night staff received a page for every ticket. In this fictional night there were 40 tickets and 3 real emergencies. A nonempty Python string is truthy, so an ordinary `if` treated every answer as urgent.

The on-call lead puts it this way: “I do not care which side changed. Show me that a real emergency still pages. Show me that a quiet ticket stays quiet. Anything you cannot read goes to a person. Then show me it stays that way.”

There is one more constraint. The priority service is down during development, so you cannot call it. You succeed when you have a test that fails on the old rule and passes on the new one, proof that both valid answers still work, and proof that every unreadable answer lands in a review queue. All of it must run on a laptop with no connection to the vendor.

### How it works

The work has six steps. Each one adds one idea.

#### Step 1. Write the contract down

Before any code, write what the two sides agreed. This is the whole contract for one field.

| Field | Type | Value | What your side does |
| --- | --- | --- | --- |
| `urgent` | Boolean | `true` | Page the night engineer |
| `urgent` | Boolean | `false` | Put the ticket in the normal queue |
| `urgent` | Anything else: text, a number, `null` or a missing field | Any | Put the ticket in the review queue for a person. Never guess |

The third row is the one teams forget. A contract that only describes good input leaves the bad input to chance.

#### Step 2. See why the old rule pages for the text "false"

Here is the old rule.

```python
def old(row):
    return "page" if row["urgent"] else "normal"
```

Read it aloud: return page if the value of `urgent` is truthy, otherwise return normal. Nothing in it asks what kind of value arrived. For `{"urgent": "false"}` the value is nonempty text, so the rule returns `"page"`.

#### Step 3. State the expected answer as an assertion

An assertion is one line.

```python
assert route({"urgent": False}) == "normal"
```

Read it like this: run `route` with this response, and the answer must equal `"normal"`. When the statement is true, nothing happens and the program continues. Silence means success. When it is false, Python raises an `AssertionError`, stops at that line and prints the file name and line number. ENG-02 used `assert` in the same way to check its importer.

One assertion checks one input. A handful of them, kept in a file and run after every change, is a test suite.

#### Step 4. Watch the test fail before you fix anything

A test that has never failed has never proved that it can see the bug. So the order matters. Write the expected decision. Run the test against the old code and watch it fail. Change the code. Run the same test again.

```mermaid
flowchart TD
    A[Write the expected decision] --> B[Run the test on the old code]
    B --> C{Does it fail}
    C -->|No| D[Rewrite the test]
    D --> B
    C -->|Yes| E[Change the code]
    E --> F[Run the same test again]
    F --> G{Does it pass}
    G -->|No| E
    G -->|Yes| H[Keep the test and add the valid cases]
```

The diagram starts with writing the expected decision and running the test on the old code. If the test does not fail, it cannot see the bug, so you rewrite the test and run it again. If it fails, you change the code and run the same test. You repeat the change until the test passes. Then you keep the test and add the valid cases beside it.

The last box matters as much as the first. A function that returns `"review"` for every ticket would pass a test that only feeds it the bad value. The two valid answers must be tested too.

#### Step 5. Check the type first, then the value

Here is the corrected rule.

```python
def route(row):
    if type(row.get("urgent")) is not bool:
        return "review"
    return "page" if row["urgent"] else "normal"
```

Take it one piece at a time.

- `row.get("urgent")` fetches the value, or `None` when the field is missing.
- `type(...)` asks what kind of thing the value is. `bool` is Python’s name for the Boolean type.
- `is not bool` is true for text, numbers, `None` and everything else that is not a Boolean. Those tickets go to review.
- Only a real Boolean reaches the last line. There the old question is safe, because the value can only be `True` or `False`.

```mermaid
flowchart TD
    R[Response from the service] --> V{Is urgent a Boolean}
    V -->|No| W[Review queue]
    V -->|Yes| T{Is it true}
    T -->|Yes| P[Page the night engineer]
    T -->|No| N[Normal queue]
```

The diagram shows one response arriving. The first question is whether `urgent` is a Boolean. If not, the ticket goes to the review queue and the second question is never asked. If it is, the second question is whether it is true. True pages the night engineer. False goes to the normal queue.

The check is deliberately strict. Python has looser ways to ask whether a value is true or false, and some of them let a number through. Exercise 2 lets you find one.

#### Step 6. Stand in for the missing service with a stub

Python’s standard library includes a class called `Mock`. Give it a list of prepared answers and it returns the next one each time it is called.

```python
from unittest.mock import Mock

fetch = Mock(side_effect=[{"urgent": True}, {"urgent": "false"}, {"urgent": False}])
```

The first call to `fetch()` returns `{"urgent": True}`. The second returns the response with the text. The third returns `{"urgent": False}`. A fourth call would stop with an error, because the list is used up. The object also keeps count, so `fetch.call_count` tells you how many times your code asked.

Used this way, the object is a stub: it supplies prepared answers. The same class can act as a **mock**, which means the test checks the calls it received. The field case below uses it that way.

```mermaid
sequenceDiagram
    participant T as Test
    participant S as Stub service
    participant R as Route rule
    participant Q as Queue list
    T->>S: Call 1
    S-->>T: urgent is true
    T->>R: Decide
    R-->>Q: page
    T->>S: Call 2
    S-->>T: urgent is the text false
    T->>R: Decide
    R-->>Q: review
    T->>S: Call 3
    S-->>T: urgent is false
    T->>R: Decide
    R-->>Q: normal
    T->>Q: Compare with the expected list
```

The diagram shows four participants. The test calls the stub three times. Each time the stub returns a prepared response, the test hands it to the route rule, and the rule’s decision is added to a list that stands in for the queue. The decisions are page, review and normal. At the end the test compares the whole list with the list it expected.

#### What each kind of test proved

| Evidence in the example | Kind | What it shows |
| --- | --- | --- |
| `route` returns normal for `False` and page for `True` | Unit | The rule decides correctly for valid input |
| Text, a missing field, the number 1 and `None` all go to review | Contract, checked on your side | Your code enforces the agreed type |
| Stub, rule and queue list run together and produce page, review, normal | Integration | The pieces connect and keep their order |

> [!WARNING]
> A stub repeats what you told it. A passing test against a stub shows that your side handles the examples you thought of. It does not show what the live service sends. Ask the service’s owner for real sample responses before you deploy.

#### The new Python in this example

[ENG-02](../ENG-02/README.md) explained functions, loops, dictionaries, `try` and `except`. These are the additions, in the order they appear in the code.

| Code | What it means |
| --- | --- |
| `from unittest.mock import Mock` | Load the `Mock` class from Python’s standard library. A class is a pattern for making objects, and `Mock(...)` makes one |
| `"page" if x else "normal"` | Pick one of two values on one line: `"page"` when `x` counts as true, otherwise `"normal"` |
| `type(value) is not bool` | True when the value is anything other than a real `True` or `False` |
| `else:` after `try` and `except` | Runs only when the lines under `try` finished without an error |
| `raise AssertionError("...")` | Stop the script with your own message, using the same kind of error that a failed `assert` raises |
| `for invalid in (drift, {}, ...):` | Run the indented line once for each response in the brackets. `{}` is a dictionary with nothing in it, so the field is missing |
| `Mock(side_effect=[...])` | Make a stand-in that returns the next item from this list each time it is called |
| `[route(fetch()) for _ in range(3)]` | Build a list by doing `route(fetch())` three times. `range(3)` supplies three turns, and `_` is a name for a value nobody needs. `fetch()` runs first, and its answer is handed to `route` |
| `a == 3 and b == c` | True only when both sides are true |

## Worked example

Before you read the steps, predict two things. What does the old rule return for `{"urgent": "false"}`? What should the queue hold after the responses `True`, the text `"false"` and `False`, in that order?

1. **Reproduce the false page.** The test states what should happen: `assert old(drift) == "review"`, where `drift` is `{"urgent": "false"}`. The old rule looks at the text `"false"`, finds it truthy and returns `"page"`. `"page"` does not equal `"review"`, so the assertion fails. That failure is the result you wanted, because it shows the test can see the bug.
2. **Catch the failure on purpose.** A failed assertion normally stops the program. Here the script wraps it in three parts. `try` runs the assertion. `except AssertionError` runs when the assertion fails, and prints `Old rule failed: page`. `else` runs only if the assertion passes. That would mean the old rule is not broken the way you believed, so the script raises its own error, `expected to reproduce the bug`.
3. **Check the two valid answers.** `route({"urgent": False})` reaches the last line of the rule, because `False` is a Boolean, and returns `"normal"`. `route({"urgent": True})` returns `"page"`. Both assertions hold, so nothing is printed.
4. **Check four ways to break the contract.** Each of these must return `"review"`.

| Response | What `row.get("urgent")` returns | Its type | Decision |
| --- | --- | --- | --- |
| `{"urgent": "false"}` | `"false"` | Text | review |
| `{}` | `None` | Nothing | review |
| `{"urgent": 1}` | `1` | Whole number | review |
| `{"urgent": None}` | `None` | Nothing | review |

5. **Run three responses through the stub.** The stub is loaded with `True`, the text and `False`. The loop calls it three times and routes each answer.

| Call | The stub returns | Is it a Boolean? | Added to the queue |
| --- | --- | --- | --- |
| 1 | `{"urgent": True}` | Yes | page |
| 2 | `{"urgent": "false"}` | No | review |
| 3 | `{"urgent": False}` | Yes | normal |

6. **Compare.** The last assertion checks two facts together. The stub was called exactly three times, and the queue equals `["page", "review", "normal"]`. Both hold, so the script prints the queue.

The program prints two lines. The first is the old rule’s wrong answer for the text. The second is the corrected queue. Every other check passes in silence.

A test that passes on both the broken and the corrected versions gives little evidence about this defect. That is why step 1 shows the old function breaking the expected decision first. Keep the input and the expected result fixed when you test the repair. Then keep the valid examples too.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-05`.

<!-- run-example -->
```python
from unittest.mock import Mock

def old(row):
    return "page" if row["urgent"] else "normal"

def route(row):
    if type(row.get("urgent")) is not bool:
        return "review"
    return "page" if row["urgent"] else "normal"

drift = {"urgent": "false"}
try:
    assert old(drift) == "review"
except AssertionError:
    print("Old rule failed:", old(drift))
else:
    raise AssertionError("expected to reproduce the bug")

assert route({"urgent": False}) == "normal"
assert route({"urgent": True}) == "page"
for invalid in (drift, {}, {"urgent": 1}, {"urgent": None}):
    assert route(invalid) == "review"

fetch = Mock(side_effect=[{"urgent": True}, drift, {"urgent": False}])
queue = [route(fetch()) for _ in range(3)]
assert fetch.call_count == 3 and queue == ["page", "review", "normal"]
print(queue)
```

```text
Old rule failed: page
['page', 'review', 'normal']
```

</details>

The tests show how this consumer handles known examples. A live provider might send a different document shape. Confirm sample responses with its owner before deployment.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Writing the test after the fix and never seeing it fail | The test may pass for a reason that has nothing to do with the bug, and nobody finds out | Run the test on the old code first. Keep the failure message as evidence |
| Testing only the broken input | A rule that sends every ticket to review passes, and real emergencies stop paging | Keep one test for each valid answer beside the test for the bad one |
| Turning any unreadable value into false | A broken feed looks like a quiet night, and urgent tickets wait in the normal queue | Send unreadable values to review with a reason a person can act on |
| Treating a passing stub test as proof about the live service | The provider changes its response again and your tests stay green | Ask the provider for sample responses, and rerun your tests when they change |
| Checking that a value looks true or false and skipping the type | A number or a text value slips through as if it were a Boolean | Check the type first, as `route` does |

## Field case

### The review queue looks right but the pager still rings

A new implementation sends an alert whenever the priority value is truthy. Both Boolean true and the nonempty string “false” pass that test. It then runs the corrected validator and records the result. The queue still reads page, review, normal for three tickets. The night team reports two alerts.

The missing test concerns a **side effect**, an action outside the returned value. A later decision cannot take back a page. Replace the sending function with a recording mock during this test. `pager = Mock()` makes one: it accepts any call, does nothing and remembers the call. Feed the three tickets through the same entry point that would normally send alerts.

| Ticket | Priority | Returned route | Allowed pager calls |
| --- | --- | --- | --- |
| T1 | Boolean true | page | One for T1 |
| T2 | Text “false” | review | None |
| T3 | Boolean false | normal | None |

Check both the queue contents and `pager.assert_called_once_with("T1")`. Checking only the number of pages would let a single page for T2 pass. Move the actual send behind the validated route decision and show that this test fails before the edit and passes afterward.

The mock can establish which call the program attempted. Delivery still needs a separate check against a test destination.

**Changed contract.** T3 is now urgent too. How would you catch a duplicate T1 that replaces the missing T3?

<details>
<summary>Check recipients as well as volume</summary>

For this ordered loop, compare `pager.call_args_list` with `[call("T1"), call("T3")]` using `call` from `unittest.mock`. Two calls for T1 have the right count and the wrong recipients.

</details>

## Practice

### 1. Basic · Route two look-alike values

A row contains an actual Boolean false. A second row contains the text “false”. Where should the corrected function send each one?

<details>
<summary>Check your answer</summary>

Boolean false is a valid nonurgent signal, so it enters the normal queue. The string violates the agreed field type, so it goes to review. Guessing the sender’s intent could hide a broken integration.

</details>

### 2. Intermediate · Expose a misleading equality test

Allow 7 minutes. Work in the `demo.py` you saved from the worked example.

1. In `demo.py` add `{"urgent": 0}` as the fourth response in `side_effect`. Update the loop length and expected call count to four. Predict the fourth queue entry and extend the expected list.
2. Run the script. Then replace the invalid-field condition with `if row.get("urgent") not in (True, False):` and rerun.
3. Identify the first failing assertion. Restore the strict type check and rerun all four responses.

<details>
<summary>Check your work</summary>

The fourth item belongs in review. Python compares 0 equal to False and 1 equal to True. `x not in (True, False)` asks whether `x` equals neither of them, so the check lets both slip through. Restore the explicit type check and rerun the invalid cases. The standalone check containing the integer 1 fails first, before the queue is built.

</details>

### 3. Advanced · Put the pager behind the validated route

Allow 45 to 60 minutes. Use only the Python standard library.

The night team wants the whole entry point tested, including the page itself. Write one function, `handle(ticket_id, fetch, pager, review)`, that follows this contract.

1. Call `fetch(ticket_id)` once. It returns the provider’s response. It raises `TimeoutError` when the provider does not answer.
2. A valid response is a dictionary whose `ticket` equals the ticket you asked about and whose `urgent` is a Boolean.
3. For a valid urgent response, call `pager(ticket_id)` once and return `"page"`. For a valid response that is not urgent, call nothing and return `"normal"`.
4. For anything else, including no answer, call `review(ticket_id, reason)` once with a short reason and return `"review"`. Never call `pager`.

Write the tests in a file named `test_pager_flow.py`, and put `handle` in the same file. Run them with `python3 -m unittest -v` from that folder. It finds every file whose name starts with `test`, runs every test in it and prints one line per test.

These pieces of Python are new. You need the first six. The last three appear in the worked solution.

| Code | What it means |
| --- | --- |
| `class HandleTest(unittest.TestCase):` | A named group of tests, built on a class that `unittest` provides. Load it with `import unittest` |
| `def test_true_pages_once(self):` | One test. It is a function inside the class, and its name must start with `test_`. `self` is the group the test belongs to |
| `self.assertEqual(a, b)` | An assertion that prints both values when they differ |
| `pager = Mock()` | A stand-in that accepts any call and remembers it |
| `pager.assert_called_once_with("T1")`, `pager.assert_not_called()` | Fail unless there was exactly one call, with exactly that value. Fail if there was any call |
| `Mock(side_effect=TimeoutError)` | A stand-in that raises that error when called |
| `def setUp(self):` and `self.pager = Mock()` | `setUp` runs before every test. A value stored on `self` can be read by the test, and each test gets a fresh one |
| `with self.subTest(response=response):` | Marks one turn of a loop inside a test, so a failure names the input and the loop carries on |
| `Mock(side_effect=lambda ticket_id: answers[ticket_id])` | A stand-in that works out its answer from the call. A `lambda` is a small function written on one line without a name |

Cover at least these cases: true pages exactly once for the right ticket, false is silent, the text `"false"` goes to review, at least four other wrong shapes go to review, an answer about a different ticket goes to review, a silent provider goes to review, and three tickets through the one entry point produce exactly one page.

Then prove the tests can fail. Change `handle` so that it pages whenever `urgent` is truthy, before it validates. Run the tests, count the failures and restore the code.

Hand in the file, the output of both runs and one sentence on what these tests cannot show.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.11, 3.12 and 3.14.

```python
import unittest
from unittest.mock import Mock, call


def check(ticket_id, response):
    """Return "page" or "normal" for a valid response, or raise ValueError with a reason."""
    if type(response) is not dict:
        raise ValueError("response is not an object")
    if response.get("ticket") != ticket_id:
        raise ValueError("ticket does not match")
    if type(response.get("urgent")) is not bool:
        raise ValueError("urgent is not a Boolean")
    return "page" if response["urgent"] else "normal"


def handle(ticket_id, fetch, pager, review):
    """Fetch the priority for one ticket, then page, hold for review or do nothing."""
    try:
        route = check(ticket_id, fetch(ticket_id))
    except TimeoutError:
        review(ticket_id, "no response")
        return "review"
    except ValueError as error:
        review(ticket_id, str(error))
        return "review"
    if route == "page":
        pager(ticket_id)
    return route


class HandleTest(unittest.TestCase):
    def setUp(self):
        self.pager = Mock()
        self.review = Mock()

    def run_one(self, ticket_id, response):
        fetch = Mock(side_effect=[response])
        route = handle(ticket_id, fetch, self.pager, self.review)
        fetch.assert_called_once_with(ticket_id)
        return route

    def test_true_pages_once(self):
        self.assertEqual(self.run_one("T1", {"ticket": "T1", "urgent": True}), "page")
        self.pager.assert_called_once_with("T1")
        self.review.assert_not_called()

    def test_false_is_normal_and_silent(self):
        self.assertEqual(self.run_one("T3", {"ticket": "T3", "urgent": False}), "normal")
        self.pager.assert_not_called()
        self.review.assert_not_called()

    def test_text_false_goes_to_review_without_a_page(self):
        self.assertEqual(self.run_one("T2", {"ticket": "T2", "urgent": "false"}), "review")
        self.pager.assert_not_called()
        self.review.assert_called_once_with("T2", "urgent is not a Boolean")

    def test_other_wrong_shapes_go_to_review(self):
        for response in ({"ticket": "T4"}, {"ticket": "T4", "urgent": 1},
                         {"ticket": "T4", "urgent": None}, ["T4", True], None):
            with self.subTest(response=response):
                self.assertEqual(self.run_one("T4", response), "review")
        self.pager.assert_not_called()
        self.assertEqual(self.review.call_count, 5)

    def test_answer_for_another_ticket_goes_to_review(self):
        self.assertEqual(self.run_one("T5", {"ticket": "T9", "urgent": True}), "review")
        self.pager.assert_not_called()
        self.review.assert_called_once_with("T5", "ticket does not match")

    def test_silent_provider_goes_to_review(self):
        fetch = Mock(side_effect=TimeoutError)
        self.assertEqual(handle("T6", fetch, self.pager, self.review), "review")
        self.pager.assert_not_called()
        self.review.assert_called_once_with("T6", "no response")

    def test_three_tickets_through_one_entry_point(self):
        answers = {"T1": {"ticket": "T1", "urgent": True},
                   "T2": {"ticket": "T2", "urgent": "false"},
                   "T3": {"ticket": "T3", "urgent": False}}
        fetch = Mock(side_effect=lambda ticket_id: answers[ticket_id])
        routes = [handle(t, fetch, self.pager, self.review) for t in ("T1", "T2", "T3")]
        self.assertEqual(routes, ["page", "review", "normal"])
        self.assertEqual(self.pager.call_args_list, [call("T1")])
        self.assertEqual(self.review.call_args_list, [call("T2", "urgent is not a Boolean")])


if __name__ == "__main__":
    unittest.main()
```

A correct result has these features.

- **First run.** `python3 -m unittest -v` prints seven lines ending in `ok`, then `Ran 7 tests` and `OK`. Your count may differ if you split the cases differently. Every case in the task must be covered.
- **Broken run.** With the page moved ahead of validation, four of these seven tests fail: the text `"false"`, the other wrong shapes, the answer for another ticket and the three-ticket run. The last one reports `[call('T1'), call('T2')] != [call('T1')]`, which is the field case caught by a test. The true, false and silent-provider tests still pass. If your broken version reads `response["urgent"]` without first checking that the response is a dictionary, the run also reports errors for the wrong shapes. If none of your tests fail, they check only the returned route and never look at the pager.
- **Order of work.** `pager` is called after `check` has returned. A reviewer reads for that first. A page cannot be taken back.
- **Reasons.** Every review call carries a reason a person can act on. “No response” and “urgent is not a Boolean” lead to different phone calls.
- **Wrong ticket.** The test for T5 feeds an urgent answer about T9. Without the `ticket` check, T5 would page on someone else’s emergency.

The sentence on limits should say something like this: every answer came from a stand-in, so these tests show how our side behaves and say nothing about what the provider sends or whether a page is delivered.

A reviewer would also ask what happens when `pager` itself raises an error. This solution lets the error surface. Decide with the on-call lead whether that ticket should also go to review.

</details>

## Quiz

1. Only T1 should page. Which test catches a single alert sent for T2 even when every returned route is correct?
   - A. Check that the sender was called exactly once with T1
   - B. Check that the sender was called once
   - C. Compare the queue with the expected routes

2. What does a passing test against a stub establish?
   - A. The provider still sends that exact shape
   - B. The live provider meets the response deadline
   - C. The consumer handled the supplied examples as expected

3. Which assertion catches an accidental switch from a Boolean type check to equality?
   - A. True routes to page
   - B. A missing field routes to review
   - C. Integer 1 routes to review

<details>
<summary>Answers and explanations</summary>

1. **A** — The queue records decisions. Verifying the exact outbound call also catches an alert directed to the wrong ticket.
2. **C** — A stub supplies predefined data. Independent provider evidence is needed to verify current behavior.
3. **C** — In Python, 1 compares equal to True even though the two values have different types.

</details>

## Interview

Take three minutes. Score one point each for reproducing the false page, separating the three levels of evidence and naming a response shape the stub misses.

## Handoff

“The local check holds ambiguous requests for review. The on-call lead must staff that queue and confirm the vendor’s Boolean contract.”

Say the limit in the same breath. Every test ran against a stand-in on a laptop. The vendor owns the proof of what the live service sends, and the on-call lead owns the review queue.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used one file, `assert` and a handful of cases. A real project keeps the same ideas and adds tools around them.

**Tests run by themselves.** Nobody runs test files by hand for long. A **test runner** finds every test, runs them and reports each failure. Python ships one called `unittest`, which you start with `python3 -m unittest`. The most common outside runner is [pytest](https://docs.pytest.org/en/stable/getting-started.html). It collects files named `test_*.py`, runs functions whose names start with `test_`, and lets you use plain `assert`. When an assertion fails it prints the values on both sides. Teams connect the runner to a service that runs every test on every proposed change. [OPS-04](../OPS-04/README.md) covers those delivery pipelines.

**Most tests are small.** Ham Vocke’s article [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) gives the usual shape: many fast unit tests, fewer integration tests and very few tests that drive the whole system. It adds a working rule. When a high-level test finds a bug that no lower-level test caught, write the lower-level test.

**Stand-ins have names.** This lesson used stub and mock. Martin Fowler’s [Test Double](https://martinfowler.com/bliki/TestDouble.html) page records the vocabulary Gerard Meszaros proposed, and teams use these words loosely, so ask what a colleague means.

| Name | What it does | Example from this lesson |
| --- | --- | --- |
| Dummy | Fills a parameter and is never used | A placeholder `review` function in a test that only looks at the pager |
| Stub | Returns prepared answers | `fetch` loaded with three responses |
| Spy | A stub that also records how it was called | `fetch.call_count` |
| Mock | Is checked against the calls you expected | `pager.assert_called_once_with("T1")` |
| Fake | A working shortcut that is unfit for production | The Python list that stands in for the queue |

**A stand-in can drift from the real thing.** A plain `Mock` accepts any call with any arguments. If the real pager function gains a second required argument, a test with a plain `Mock` keeps passing. The [unittest.mock documentation](https://docs.python.org/3/library/unittest.mock.html) describes `create_autospec`, which builds a stand-in with the same call signature as the real function, so a wrong call fails in the test as it would in production.

**Contracts become files.** A sentence in a document is easy to ignore. Teams write the contract in a form a program can check. [JSON Schema](https://json-schema.org/understanding-json-schema/reference/boolean) is one such form. The rule for this lesson’s field is `{"type": "boolean"}`, and it accepts only `true` and `false`. [Pact](https://docs.pact.io/) goes further. Its documentation calls the approach consumer-driven contract testing. The consumer’s tests record what the consumer expects. The provider’s team then runs those recorded expectations against the real provider. That closes the gap a stub leaves open, because the provider’s own build fails when it stops meeting your expectations.

**A validation library may guess for you.** Pydantic is a widely used Python validation library. Its [conversion table](https://pydantic.dev/docs/validation/latest/concepts/conversion_table/) shows that in the default mode a Boolean field accepts text such as `"false"`, `"no"`, `"off"` and `"0"` as false, and `"true"`, `"yes"`, `"on"` and `"1"` as true. Strict mode accepts only real Booleans. In this lesson’s scenario the default mode would have paged correctly and hidden the vendor’s change. Strict mode would have sent every ticket to review until someone called the vendor. Both are reasonable. The contract should say which one you chose, and a test should pin it.

**Team habits that prevent surprises.**

- A bug fix arrives with a test that failed before the fix.
- Real sample responses from the provider live in the repository as test data, with customer data removed.
- Tests run on every change, and a failing test blocks the release.
- A test for a side effect checks who received it as well as how many were sent.
- Someone owns each contract by name on both sides.

**Where this lesson’s version breaks.** One field is easy. Real responses have dozens of fields, optional parts and versions. A stub written in March describes the provider as it was in March. Tests that depend on the clock, the network or the order of a dictionary fail now and then for no reason, and a team that sees random failures stops trusting every test. [ENG-06](../ENG-06/README.md) uses tests to pin down a bug in code you did not write.

### A real case

NASA’s Mars Climate Orbiter was lost on 23 September 1999 as it tried to enter orbit around Mars. The investigation board’s [Phase I report](https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf), dated 10 November 1999, names one root cause, and it is a broken contract between two programs.

A ground program called SM_FORCES wrote thruster data into a file. A navigation team’s software read that file to model the spacecraft’s path. A document called the Software Interface Specification said the numbers in the file must be in newton-seconds. SM_FORCES wrote them in pound-force seconds. Every value was still a number, so a check that only looks for a number would accept it. The navigation software underestimated the effect of each thruster firing by a factor of 4.45. Over a nine-month cruise the small errors added up. The last course correction aimed for a closest approach of 226 km above Mars. Analysis after the loss put the real figure at 57 km. The report gives 80 km as the lowest altitude the spacecraft could survive.

The report lists the verification process among the contributing causes. The specification had been written, but it was not properly used when the ground software was developed and tested, and end-to-end testing of that software did not appear to have been done. For the next mission, the board recommended checking that units were used consistently, and auditing all data passed between the two teams against the specification.

Take three things from this. A wrong unit fails the same way as a wrong type: the value passes every check that only asks whether something is there. Writing the contract down is half the job, because a test has to feed the consumer what the producer really sends. And finding it late is expensive. The report says the files looked wrong within a week of the navigation team starting to use them, in April 1999. The units were identified as the cause on 29 September, six days after the loss. A test before launch was the cheap place to look.

[DAT-06](../DAT-06/README.md) shows how a data contract between teams can state what each number means, so a mix-up like this one is caught when the file arrives.

### Project task

Build a tested consent check for a pharmacy’s refill reminders. It takes 60 to 90 minutes and needs only Python. The work prepares you for [CAP-01](../CAP-01/README.md), where a ticket integration depends on another system’s responses.

The fictional setting: a pharmacy texts customers when a prescription is ready. A consent service holds each customer’s answer in a field named `sms_opt_in`. The pharmacy must never text someone who said no. An answer it cannot read, or no answer at all, goes to the pharmacist’s list.

1. **Build the basic version.** Write the contract for `sms_opt_in` as a three-row table in a `README.md`. Write `decide(record)`, which returns `"send"`, `"skip"` or `"review"`. Before you write it, write a naive version that uses `if record["sms_opt_in"]:` and a test that shows it sends a text for `"no"`. Then write tests for `True`, `False`, `"no"`, `"false"`, `0`, `None` and a missing field.
   *Acceptance check:* `python3 -m unittest -v` runs at least seven tests and prints `OK`. When you change `decide` to return `"review"` for everything, at least two tests fail.
2. **Extend it with stand-ins.** Write `remind(customer_id, lookup, send_text, hold)`. It looks up one customer, then sends a text, does nothing, or puts the customer on hold for the pharmacist. Stub `lookup` with `Mock(side_effect=[...])` for five customers. Make one of the five answers a `TimeoutError` and at least one an unreadable value such as `"no"`. Use recording mocks for `send_text` and `hold`. Assert the exact contents of `send_text.call_args_list`.
   *Acceptance check:* the test fails when you move the send ahead of validation. It also fails when you send every text to one fixed customer, even though the number of texts is right.
3. **Harden it.** Save the contract as a JSON Schema file, `contract.json`. This is enough: `{"type": "object", "required": ["sms_opt_in"], "properties": {"sms_opt_in": {"type": "boolean"}}}`. Create a `samples` folder with three valid responses and three invalid ones, one per file, named `valid-1.json`, `invalid-1.json` and so on. Write `test_contract.py` to load every sample and check it against the contract with a small checker of your own. The checker reads the file and answers three questions: is this an object, is every required field present, and is the field a Boolean? If you can install packages, use the [jsonschema](https://python-jsonschema.readthedocs.io/en/stable/) library. Then label each prepared answer in your step 2 stub as valid or invalid, and add one test that checks the contract agrees with every label. The stub can then no longer drift away from the contract unnoticed. Leave the timeout out of this test, because it is not a response. Finish with a five-line note to the owner of the consent service: what you assume, which real samples you need and how they could run your samples against their service.
   *Acceptance check:* one command, `python3 -m unittest -v`, runs everything. When you add a file `samples/valid-4.json` that contains `{"sms_opt_in": "false"}`, a test fails and its message names that file.

### Keep learning

- [pytest: Get Started](https://docs.pytest.org/en/stable/getting-started.html). Install pytest, write one failing test and read the report it prints. Ten minutes. Suits a Basic reader.
- [Test Double](https://martinfowler.com/bliki/TestDouble.html) by Martin Fowler. One short page that separates dummy, fake, stub, spy and mock. Suits a Basic reader who keeps hearing these words used for each other.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) by Ham Vocke. Read the sections on unit tests, integration tests and contract tests for longer worked examples of all three kinds. Suits a Basic or Intermediate reader.
- [unittest.mock](https://docs.python.org/3/library/unittest.mock.html) in the Python documentation. Read the quick guide, then the section on autospeccing. Suits an Intermediate reader writing tests with stand-ins.
- [Creating your first schema](https://json-schema.org/learn/getting-started-step-by-step) from the JSON Schema project. It builds a contract file step by step. Suits an Intermediate reader doing step 3 of the project task.
- [Pact documentation](https://docs.pact.io/). Read the introduction to see how a consumer’s expectations become a check in the provider’s build. Suits an Advanced reader working with several services.

## Sources

- [Python mock examples](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.mock.rst#L329-L391) show how to check exactly which calls a mock received.
- [Python unittest](https://github.com/python/cpython/blob/3.12/Doc/library/unittest.rst) illustrates how to check expected results and failure cases.
- [Python JSON decoder](https://github.com/python/cpython/blob/3.12/Doc/library/json.rst) shows Boolean and string values decode to distinct types.
- [Mars Climate Orbiter Mishap Investigation Board Phase I Report](https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf) gives the root cause, the factor of 4.45, the altitudes and the verification finding.
- [Test Double](https://martinfowler.com/bliki/TestDouble.html) defines dummy, fake, stub, spy and mock.
- [The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) describes the three kinds of test, the pyramid shape and consumer-driven contracts.
- [Pydantic conversion table](https://pydantic.dev/docs/validation/latest/concepts/conversion_table/) lists the text values a Boolean field accepts in the default mode and in strict mode.
- [pytest: Get Started](https://docs.pytest.org/en/stable/getting-started.html) documents test discovery and plain `assert`.

---

[← Graphs, intervals and state](../ENG-04/README.md) · [Software engineering](../../topics/ENG.md) · [Debugging an unfamiliar codebase →](../ENG-06/README.md)
