# IVW-03 · Learning and debugging live

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 3 of 9

**60 minutes** · Intermediate · Python 3.10+ · Builds on [ENG-06](../ENG-06/README.md)

**Goal.** Reproduce a disappearing count with three records, then explain the fix and its limits.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill. You are handed code you did not write, built on a library you may not know, and asked to find a bug while you talk. You learn the method first, then run a 30-minute drill, then score yourself. Every name and number here is fictional, apart from the public pages linked under [Go deeper](#go-deeper) and [Sources](#sources).

**Timed attempt.** Keep every solution closed until your timer stops. The drill runs from the [worked example](#worked-example) through exercise 2 in [Practice](#practice) to the [interview](#interview). Take the [quiz](#quiz) afterward. Nothing here uses the network.

**You should be able to**

- Follow a wrong number back to the first step that produced it. [ENG-06](../ENG-06/README.md#worked-example) teaches this.
- Read a short Python function, a `for` loop and a dictionary. Section 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) covers dictionaries.
- Count repeated values with a `Counter`. [ENG-03](../ENG-03/README.md#key-idea) introduces it.
- Run a Python file from a terminal. [ENG-01](../ENG-01/README.md) covers that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Run.** An unbroken stretch of equal values in a sequence. In red, red, blue, red there are three runs. New in this lesson.
- **Iterator.** An object that hands out items one at a time, in order, and cannot go back. New in this lesson.
- **Consume.** To read items from an iterator. Once read, they are gone from it. New in this lesson.
- **Invariant.** Something that must stay true at every step, such as “the counts add up to the number of rows”. Taught in [APP-03](../APP-03/README.md).
- **Minimal failing input.** The smallest input that still shows the bug. New in this lesson.
- **Regression test.** A test you keep so that a fixed bug cannot come back unnoticed. Taught in [ENG-06](../ENG-06/README.md).
- **Counter.** A dictionary made for counting. Taught in [ENG-03](../ENG-03/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A report shows a total that is too small. You print the data at three points. After parsing, every row is present. After grouping, the total is already too small. After writing, it is the same too-small number. Which step do you open first?</summary>

Grouping. It is the first point where the value is wrong, so the fault is at or just before it. If you wanted to start at the writer, reread the worked example in [ENG-06](../ENG-06/README.md#worked-example).

</details>

<details>
<summary>2. What does this Python expression produce, and why does it have two entries? <code>{name: len(name) for name in ["ab", "cde", "ab"]}</code></summary>

`{'ab': 2, 'cde': 3}`. The loop visits three names. The third visit stores a value under the key `ab`, which already exists, so the old value is replaced. If that surprised you, read section 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html).

</details>

**Pick your path.** New to live debugging: read in order. Have debugged in front of an interviewer before: start the timer at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **run** is an uninterrupted stretch of equal values. Think of passing red, red, blue, red houses on a street. You see three red houses in two separate runs. An operation that reports one count per run can give you two different counts for red.

A fast way to investigate a report is to find something that must stay true as records move through it. If every delivery belongs to exactly one depot, the sum of depot counts must equal the number of input rows. Check that equality after parsing, after grouping and after writing the final output. The first failed check narrows the search. Then reorder the same inputs without changing their contents. A correct total for each depot should survive the shuffle.

Those paragraphs name two tools. An **invariant** is a statement that must hold at every step. “Rows in equals the sum of counts out” is one. A shuffle is the second tool: if the question is “how many deliveries per depot”, the order of the rows should not matter, so an answer that changes with the order is wrong somewhere.

Around those two tools sits a method with four steps. It works on any unfamiliar code.

| Step | What you do | What you say aloud in an interview |
| --- | --- | --- |
| 1. Reproduce small | Find the **minimal failing input**, the smallest input that still shows the bug | “Before I change anything I want to see it fail on three rows.” |
| 2. Find the broken invariant | Print the value at each stage and check what must be true | “The rows are all here after parsing. They are gone after grouping.” |
| 3. Learn the library | Run the unfamiliar call alone on the small input, then read its documentation | “I have not used this function. Let me print what it yields, then read its page.” |
| 4. Fix and prove | Change one thing, keep the small input as a **regression test**, and say what is still unknown | “This test failed before and passes now. I cannot yet say which old reports were wrong.” |

**Why a customer cares.** A report that silently drops rows is worse than one that crashes. Someone plans staff or pays a bill from it. A customer wants the bug fixed, and also wants to know which past numbers they can still trust.

**Why an interviewer cares.** Field work means reading code and tools you have never seen. One public set of interview notes, based on what candidates report, says of the debugging round that interviewers watch whether you reproduce the bug before you edit anything. This drill also scores how you learn a function you have not used, in front of someone.

> [!TIP]
> When code uses a function you do not know, run that one call alone on a tiny input and print the result. Thirty seconds of looking beats ten minutes of guessing.

## Scenario

An unfamiliar reporting utility counts deliveries by depot. It works on the morning file. After a second file is appended, some deliveries disappear from the report. Take 30 minutes to diagnose the problem aloud.

The operations analyst who reported it says: “Yesterday’s report showed fewer deliveries than the drivers logged. Nothing crashed. The morning numbers were right, and it went wrong after the afternoon file was added.” You succeed when you can show the loss on a tiny input, explain the cause in two sentences, show a fix that passes a test, and say honestly which past reports might be wrong.

The drill has six timed parts.

| Minutes | Where | What you do |
| --- | --- | --- |
| 0–5 | [Worked example](#worked-example) | Predict the output for two small inputs |
| 5–12 | Worked example | Reproduce the loss with three rows |
| 12–18 | Worked example | Learn what the library call really does |
| 18–24 | Worked example | Fix it without relying on file order |
| 24–28 | [Practice](#practice), exercise 2 | Fix it again under a constraint from the maintainer |
| 28–30 | [Interview](#interview) | Answer “are last month’s totals safe?” |

### How it works

The utility uses Python’s `itertools.groupby`. Before reading the reference, predict what happens to the two North records in a North, South, North sequence. Does the library collect every occurrence or just one adjacent run?

Write your prediction down now. You will test it in the drill. First, watch the four-step method work on a different bug, so that the drill is yours to solve.

#### The method on a small example

A colleague’s script pairs each trainee with a test score and prints the pairs. The class has three trainees. The printout shows two. Nothing crashed.

```python
names = ["Asha", "Ben", "Chen"]
scores = [7, 9]
pairs = list(zip(names, scores))
```

**Step 1. Reproduce small.** These five values already are the minimal failing input. Run the three lines and print `pairs`. You see `[('Asha', 7), ('Ben', 9)]`. Chen is missing.

**Step 2. Find the broken invariant.** The script’s author assumed that the number of pairs equals the number of names. Check it: three names went in and two pairs came out. Both lists are intact before `zip`, so `zip` is the first step where the invariant fails.

**Step 3. Learn the library.** You may never have read the page for `zip`. Read it now. The Python documentation says that by default `zip()` stops when the shortest input is exhausted, and that it ignores the remaining items in the longer ones. The function did what its page says. The author expected something else.

**Step 4. Fix and prove.** The same page recommends `strict=True` when the inputs are meant to be the same length. With it, `zip(names, scores, strict=True)` raises `ValueError: zip() argument 2 is shorter than argument 1`. Now a missing score stops the script and nobody is dropped quietly. You keep the three-name, two-score input as a test. You also say what you do not know: whether earlier printouts lost anyone.

| Step | In the trainee example | The same step in the drill |
| --- | --- | --- |
| Reproduce small | Three names and two scores | Three depot names in a chosen order |
| Broken invariant | Pairs out should equal names in | Sum of counts should equal rows in |
| Learn the library | Read what `zip` does with unequal lengths | Find out what `groupby` puts in one group |
| Fix and prove | `strict=True`, and keep the input as a test | Your fix, and the three rows as a test |

#### The drill’s pipeline

```mermaid
flowchart TD
    A[Alternating depot names] --> B[Inspect yielded groups]
    B --> C[Compare with documentation]
    C --> D[Change one thing]
    D --> E[Repeat with several input orders]
```

The diagram shows your route through the drill, from top to bottom. You feed the utility depot names that alternate, inspect the groups the library yields and compare them with the documentation. You change one thing, then repeat the check with several input orders.

Inspect the intermediate groups before changing the file reader. If all input rows appear there, the fault lies later. A dictionary assignment with an existing key replaces the prior value.

```mermaid
stateDiagram-v2
    [*] --> Reported
    Reported --> Reproduced: Fails on a small input
    Reported --> NeedInput: Cannot make it fail
    NeedInput --> Reported: Customer sends the file
    Reproduced --> Located: First broken invariant found
    Located --> Explained: Library behavior confirmed
    Explained --> Fixed: One change made
    Fixed --> Proven: Failing test now passes
    Proven --> [*]
```

The diagram shows the states a bug passes through. If you cannot make a Reported bug fail on a small input, you need the customer’s input before you go on. A Reproduced bug becomes Located when you find the first broken invariant, and Explained when you have confirmed what the library does. One change makes it Fixed. It is Proven only when a test that failed before now passes. In an interview, say which state you are in.

#### The new Python in this lesson

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, loops, lists, dictionaries and `assert`. These pieces are new. The one call left out is `groupby`, because finding out what it does is the drill.

| Code | What it means |
| --- | --- |
| `{key: value for key, group in pairs}` | Build a dictionary in one line. Each pair is split into two names, and each step stores one value |
| `len(list(group))` | Read every item in `group` into a list, then count them |
| `zip(a, b)` | Pair the first items of two lists, then the second items, and so on |
| `next(reader)` | Take the next item from an iterator |
| `iter(rows)` | Turn a list into an iterator, so that it can be read only once |
| `sum(1 for _ in members)` | Add 1 for each item, which counts them without storing them |
| `Counter(rows)` | Count each distinct value. `Counter(rows).values()` gives just the counts |

## Worked example

This is the drill. Start your 30-minute timer now. Open an interactive Python session or an empty file. Talk while you work.

1. **Minutes 0–5.** Predict totals for North, North, South and then North, South, North. Use this implementation.

   ```python
   from itertools import groupby

   def original(rows):
       return {key: len(list(group)) for key, group in groupby(rows)}
   ```
2. **Minutes 5–12.** Reproduce the loss with three strings. Print each key and group size before constructing the dictionary.
3. **Minutes 12–18.** Trace the groups by hand or read the linked library section. Explain aloud why the code must read each group before it moves to the next one.
4. **Minutes 18–24.** Fix the issue without relying on file ordering. Test your fix on both inputs from step 1.

The library section for step 3 is the entry for [`itertools.groupby`](https://docs.python.org/3/library/itertools.html#itertools.groupby) in the Python documentation. Reading it during the drill is allowed and expected.

When your fix passes on both orders, go straight to exercise 2 in [Practice](#practice) for minutes 24–28 and to the [interview](#interview) for minutes 28–30.

**Stop reading here until your timer has stopped.** Everything below in this section is for review.

<details>
<summary>After the timer · A sample answer for minutes 0–24, with commentary</summary>

This is one good performance. Compare the moves, in order, with what you did.

| Minute | What the candidate says or does | The move |
| --- | --- | --- |
| 0 | “I have used `groupby` in SQL and pandas. I have not used this one, so I will not assume it works the same way.” | Says what is known and unknown |
| 1 | Writes on paper: “North, North, South gives North 2, South 1. North, South, North: I expect North 2, South 1 if it gathers all equal values. I am not sure.” | A written prediction, doubt included |
| 5 | Runs `original(["North", "South", "North"])` and reads out `{'North': 1, 'South': 1}`. “Three rows in, counts add to two. One delivery is gone.” | Reproduces on three rows and names the broken invariant |
| 7 | “Is three the smallest? Two rows, North and South, give the right answer. North and North do too. So three, with the repeat separated, is minimal.” | Checks that the input cannot shrink |
| 8 | Prints `[(key, list(group)) for key, group in groupby(rows)]` and sees three groups, two of them North. | Looks inside the unfamiliar call |
| 10 | “All three rows are in the groups. So `groupby` did not lose them. The loss is in the dictionary. The second North group stores 1 under a key that already holds 1.” | Locates the first step where data disappears |
| 12 | Opens the documentation and reads that a new group starts every time the key changes, which is why input usually needs sorting first. | Confirms the observation against the source |
| 15 | “The groups and `groupby` share one input iterator. Moving to the next group uses up anything unread in the last one. `len(list(group))` reads each group in time, so the count of each run is right.” | Answers step 3 and rules out a second cause |
| 18 | “Two fixes. Sort first, so each depot is one run. Or stop using runs and count every row with a `Counter`.” | Puts two options on the table |
| 20 | “I choose the `Counter`. Sorting needs the whole file in memory and usually costs more than one pass. A counter keeps one number per depot and does not care about order.” | Justifies the choice by cost and cause |
| 22 | Runs both orders through the fix, gets North 2 and South 1 each time, then asserts that the counts add up to the number of rows. | Proves the fix on both inputs |
| 24 | “This fixes new reports. It does not tell me which old ones were wrong.” | States the limit before being asked |

**The two inputs, traced.**

| Input | Runs that `groupby` yields | What the dictionary ends with | Sum of counts | Rows in |
| --- | --- | --- | ---: | ---: |
| North, North, South | (North, 2), (South, 1) | North 2, South 1 | 3 | 3 |
| North, South, North | (North, 1), (South, 1), (North, 1) | North 1, South 1 | 2 | 3 |

In the second input, the third run writes North 1 over the North 1 already stored. No error is raised, because storing under an existing key is an ordinary thing for a dictionary to do.

```mermaid
flowchart LR
    A[Run 1 is North with 1 row] --> D[Dictionary key North]
    B[Run 2 is South with 1 row] --> E[Dictionary key South]
    C[Run 3 is North with 1 row] --> D
```

The diagram shows three runs on the left and two dictionary keys on the right. Runs 1 and 3 both point at the key North, and the dictionary keeps only the value from the last one.

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

The candidate reads the scenario, says “the second file must be loading wrong” and spends twelve minutes reading the file reader. Finding nothing, they change the function to this and run it once on North, South, North.

```python
def original(rows):
    out = {}
    for key, group in groupby(rows):
        out[key] = out.get(key, 0) + len(list(group))
    return out
```

It prints `{'North': 2, 'South': 1}`. The candidate says “fixed”.

| What happened | What it costs |
| --- | --- |
| Started at the file reader on a hunch | Twelve minutes on a part of the code that was never shown to be wrong |
| Never printed the groups | The candidate cannot say what `groupby` does, only that the output changed |
| Did not open the documentation | A follow-up question about why sorted input worked has no answer |
| Ran one input once | Nobody knows whether the change broke the case that used to work, or an empty file |
| Said “fixed” | The customer’s real question, which past numbers to trust, is untouched |

The patched function is correct. The answer is weak because the candidate cannot explain why it works or show that it keeps working.

</details>

<details>
<summary>After the timer · Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-03`.

<!-- run-example -->
```python
from itertools import groupby
from collections import Counter


def original(rows):
    # groupby yields one (key, group) pair for each run of neighbouring equal values.
    return {key: len(list(group)) for key, group in groupby(rows)}


rows = ["North", "South", "North"]
expected = {"North": 2, "South": 1}
print([(key, list(group)) for key, group in groupby(rows)])
print("original", original(rows))
print("fixed", dict(Counter(rows)))
assert original(sorted(rows)) == expected       # sorted input hides the bug
assert original(rows) != expected               # the smallest failing order
assert Counter(iter(rows)) == expected          # the fix works on a one-pass stream
assert Counter([]) == {}                        # an empty file gives an empty report
assert sum(Counter(rows).values()) == len(rows) # every row is counted exactly once
```

```text
[('North', ['North']), ('South', ['South']), ('North', ['North'])]
original {'North': 1, 'South': 1}
fixed {'North': 2, 'South': 1}
```

The first line of output shows the three runs. The second shows the old report, where the counts add up to 2 for 3 rows. The third shows the fix. The five `assert` lines are the regression tests.

</details>

### Common mistakes

Read this table after your attempt.

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Editing before reproducing | You change the file reader, the count is still wrong, and you no longer know what the original did. | Make it fail on three rows first. Change nothing until it does. |
| Assuming a familiar name means familiar behavior | You expect `groupby` to gather all equal values, as SQL’s `GROUP BY` does, and never look. | Run the call alone on a tiny input and print what it yields. |
| Checking the output by eye | `{'North': 1, 'South': 1}` looks plausible, and nobody adds it up. | Assert the invariant: the counts must add up to the number of rows. |
| Saying “fixed” and stopping | The customer still does not know which old reports to trust. | Say what the fix covers, what it does not, and how to find the affected dates. |

## Field case

### The debug print made the rows disappear

You fix the overwritten counts. During review another engineer says, “My diagnostic prints two North deliveries. The very next line counts zero.” Ask to see the exact order of operations.

An **iterator** is a reader that advances as you ask for items. Reading a group to print it spends those items. To reproduce the surprise, trace this short fragment in a fresh Python session.

```python
from itertools import groupby

groups = groupby(["North", "North", "South"])
name, members = next(groups)
print(name, list(members))
print(sum(1 for _ in members))
```

The first print shows `North ['North', 'North']`. The list consumed both North entries. The second print shows `0` because no North items remain. The source file still has all three rows. This failure also occurs with sorted input, so sorting again will leave the symptom unchanged.

```mermaid
sequenceDiagram
    participant Y as Your code
    participant G as groupby
    participant S as Source rows
    Y->>G: Give me the first group
    G->>S: Read one row
    S-->>G: North
    G-->>Y: Key North and a reader for its run
    Y->>G: List the run for my print
    G->>S: Read until the key changes
    S-->>G: North then South
    G-->>Y: North and North
    Y->>G: Count the run again
    G-->>Y: Nothing left
```

The diagram shows your code, `groupby` and the source rows. Asking for the first group returns a key and a reader for its run. Listing the run for the print makes `groupby` read on until the key changes. When your code counts the same run again, it gets nothing, because the reader has already handed out everything it had.

For a tiny diagnostic, save `batch = list(members)` immediately after `next` and use that list for both the print and the count. Explain why you changed the observation itself before changing production logic.

**The largest group contains ten million rows.** You only need a count and the depot name. Replace the two print calls without storing the entire group.

<details>
<summary>Count once and log the result</summary>

Use `count = sum(1 for _ in members)` followed by `print(name, count)`. Complete this before advancing the outer iterator. The result is two for North and needs just a running count. Separate North runs still need their counts combined.

</details>

## Practice

### 1. Basic · Catch the overwrite

Trace the original function with East, East, West, East. Write each key and run length. Compare the sum of the final dictionary values with the row count.

<details>
<summary>Check your answer</summary>

The runs are (East, 2), (West, 1), (East, 1). The last East count replaces the first. The final total is 2 even though there are 4 rows.

The dictionary ends as East 1, West 1. The invariant fails by two rows, and both missing rows belong to East. A depot only loses rows when it appears in more than one run.

</details>

### 2. Intermediate · Fix the original function under a constraint

**Minutes 24–28.** The maintainer wants to retain `groupby`. Write a one-line correction and compare it to the counter on a large unsorted input such as `rows = ["East", "West", "East"] * 10_000`. Add an empty-file check.

<details>
<summary>Check your work</summary>

`original(sorted(rows))` groups equal strings together, and `original([])` returns an empty dictionary. Sorting materializes input and usually costs more than one counting pass. A counter retains one entry per distinct depot. If a test unexpectedly reports zero groups, verify whether an earlier inspection consumed a generator.

On the large input both methods must give East 20,000 and West 10,000. The unsorted `original(rows)` gives East 1 and West 1, because each depot’s last run has length one and replaces every run before it.

**A sample answer for these four minutes.**

> “You want to keep `groupby`. Then each depot has to arrive in one run, so the smallest change is to sort at the call: `original(sorted(rows))`. On 30,000 rows it agrees with `Counter(rows)`. An empty file still gives an empty report.
>
> The cost is memory. `sorted` **materializes** the input, which means it builds the whole list in memory, so this fix cannot run on a file larger than memory. The counter can. If you keep this version, I would check inside the report that the counts add up to the rows, so a future change cannot drop rows quietly.”

**A common mistake.** Arguing with the constraint. The maintainer may have a reason, such as other code that needs the groups in order. Meet the constraint, state its cost and let them decide.

</details>

### 3. Advanced · Audit a week of reports and count a stream

Allow 45 to 60 minutes. The fix is in. Now answer the customer’s real question with code. This combines the invariant from this lesson with the first-wrong-step habit from [ENG-06](../ENG-06/README.md).

Here are five days of input, in the order the rows arrived.

```python
DAYS = {
    "Mon": ["North", "North", "North", "South", "South", "West"],
    "Tue": ["North", "North", "South", "North", "South", "South", "West"],
    "Wed": ["North", "South", "West", "East", "East"],
    "Thu": ["West", "West", "North", " west", "WEST "],
    "Fri": [],
}
```

Write a program that does four things.

1. **Audit.** For each day, compare the old function’s report with the true counts. Print how many rows the old report lost and for which depots.
2. **Count a stream.** Write `count_depots(rows)` that works on any iterator in one pass, without sorting and without storing the rows. It must check the invariant itself.
3. **Handle spellings without deciding for the customer.** Thursday has three spellings of West. Count them together under a cleaned name, and also return every raw spelling you saw, so that someone at the customer can confirm they are the same depot.
4. **Prove order does not matter.** Shuffle the week’s rows 20 times with fixed seeds and assert that the counts never change. Then count a generated stream of 300,000 rows.

Hand in the program, its output and one sentence for the analyst about Thursday.

<details>
<summary>Compare with a worked solution</summary>

**What a correct result looks like.** Tuesday is the only day the old report got wrong. It lost 3 rows, 2 from North and 1 from South, and showed a total of 4 for 7 rows. Monday, Wednesday and Friday are safe. Thursday’s total is right, and the old report still listed West under three names. The week’s counts are east 2, north 8, south 6, west 7, which add up to the 23 rows that arrived. The stream gives north 200,000 and south 100,000.

**Tuesday by hand.** The rows are North, North, South, North, South, South, West. The runs are (North, 2), (South, 1), (North, 1), (South, 2), (West, 1). The dictionary keeps the last run for each depot: North 1, South 2, West 1. That adds up to 4. The truth is North 3, South 3, West 1.

**Why Wednesday is safe.** A second file was appended on Wednesday too. No depot appears in both parts, so every depot still has exactly one run. The rule to give the customer is this: a day is affected only if some depot appears in more than one run.

**The sentence about Thursday.** “Thursday’s total is correct, but West appears as ‘West’, ‘ west’ and ‘WEST ’. I have counted them together as 4 and listed the spellings, and I need you to confirm they are one depot before I change the report.”

This solution was run as shown. Four pieces go beyond the drill. `spellings.setdefault(key, set()).add(raw)` finds the set for that key, creating an empty one the first time, and adds the raw name. `week[:]` copies a list. `random.Random(seed).shuffle(x)` shuffles in an order that the seed fixes, so a failure can be repeated. `(depot for ... in ...)` in round brackets is a generator: it hands out items one at a time and never builds the list.

```python
import random
from collections import Counter
from itertools import groupby

DAYS = {
    "Mon": ["North", "North", "North", "South", "South", "West"],
    "Tue": ["North", "North", "South", "North", "South", "South", "West"],
    "Wed": ["North", "South", "West", "East", "East"],
    "Thu": ["West", "West", "North", " west", "WEST "],
    "Fri": [],
}


def original(rows):
    """The old report: one count per run, later runs replace earlier ones."""
    return {key: len(list(group)) for key, group in groupby(rows)}


def clean(name):
    return name.strip().casefold()


def count_depots(rows):
    """Count in one pass without sorting or storing the rows. Works on any iterator."""
    counts, spellings, seen = Counter(), {}, 0
    for raw in rows:
        seen += 1
        key = clean(raw)
        counts[key] += 1
        spellings.setdefault(key, set()).add(raw)
    assert sum(counts.values()) == seen, "every row must be counted exactly once"
    return dict(counts), spellings


def audit(days):
    """For each day, how many rows the old report lost and for which depots."""
    for day, rows in days.items():
        old, true = original(rows), Counter(rows)
        short = {depot: true[depot] - old[depot] for depot in true if old[depot] != true[depot]}
        status = "safe" if not short else f"short by {sum(short.values())} {short}"
        print(f"{day}: {len(rows)} rows, old report total {sum(old.values())}, {status}")


audit(DAYS)

# The answer must not depend on the order of the rows.
week = [row for rows in DAYS.values() for row in rows]
expected, spellings = count_depots(week)
for seed in range(20):
    shuffled = week[:]
    random.Random(seed).shuffle(shuffled)
    assert count_depots(iter(shuffled))[0] == expected
print("week", dict(sorted(expected.items())))
print("spellings to confirm", {k: sorted(v) for k, v in sorted(spellings.items()) if len(v) > 1})

# A stream far larger than the test data, never held in memory as a list.
big = (depot for _ in range(100_000) for depot in ("North", "South", "North"))
print("stream", count_depots(big)[0])

assert original(["North", "South", "North"]) == {"North": 1, "South": 1}   # the old bug, kept as evidence
assert count_depots(["North", "South", "North"])[0] == {"north": 2, "south": 1}
assert count_depots([]) == ({}, {})
```

```text
Mon: 6 rows, old report total 6, safe
Tue: 7 rows, old report total 4, short by 3 {'North': 2, 'South': 1}
Wed: 5 rows, old report total 5, safe
Thu: 5 rows, old report total 5, safe
Fri: 0 rows, old report total 0, safe
week {'east': 2, 'north': 8, 'south': 6, 'west': 7}
spellings to confirm {'west': [' west', 'WEST ', 'West']}
stream {'north': 200000, 'south': 100000}
```

`casefold` is Python’s way of lowering case for comparison. `strip` removes spaces at both ends.

**What a reviewer looks for.** The audit compares the old function with an independent count, not with itself. The invariant lives inside `count_depots`, so it runs in production as well as in tests. The spelling rule is reported, not hidden. The old function is kept in a test as evidence of what the bug was.

</details>

## Quiz

1. What does Python’s itertools.groupby collect together?
   - A. Adjacent values with the same key
   - B. Every value with the same key in the input, even across gaps
   - C. Equal values after automatically sorting the input

2. Which input exposes the bug in a dictionary built from run lengths?
   - A. North, North, South
   - B. North, South, North
   - C. North, North, North

3. For an unsorted stream, what does a Counter need to retain to count each depot?
   - A. One count per distinct depot
   - B. Only the current run
   - C. Every delivery in arrival order

<details>
<summary>Answers and explanations</summary>

1. **A** — A key change starts another run. The input order is preserved.
2. **B** — The second North run writes to a key that already exists.
3. **A** — It updates a running count for each key as new records arrive.

</details>

## Interview

**Minutes 28–30.** The client asks whether last month’s totals are safe. Score one point for each item.

- Give the minimal failing order.
- Explain adjacent runs and replacement.
- Present a passing regression.
- Name the historical uncertainty.

Speak for two minutes, then stop the timer. Open the answers below only after you have finished.

<details>
<summary>After the timer · A sample closing</summary>

> “Some of last month’s totals may be too low. None can be too high. I can tell you which days once I have the input files.
>
> The smallest input that shows the problem is three rows: North, South, North. The old report says North 1. The truth is 2.
>
> The cause is that the grouping step counts stretches of neighbouring rows with the same depot. It does not gather every row for a depot. When a depot shows up in two separate stretches, the second count replaces the first. In your morning files each depot came in one stretch. Appending the afternoon file split some depots in two.
>
> The fix counts every row, whatever the order. I have a test with those three rows that failed before and passes now, and a check that the counts add up to the number of rows.
>
> What I don’t know yet is which past days were affected. A day is at risk only if a depot appeared in more than one stretch. If you still have the input files, I can re-count every day and list the differences. If a file is gone, that day’s total stays uncertain, and I would mark it so on the report.”

After the opening, each paragraph earns points: the failing order, the cause, the passing test and the uncertainty about past days. The opening tells the client which way the error runs. A depot’s old count is the length of its last stretch, so it can be lower than the truth and never higher.

</details>

<details>
<summary>After the timer · A weak closing, and what is missing</summary>

> “Yes, they should be fine now. There was an issue with how groupby handles the dictionary, and I’ve switched it to a Counter, so the totals are correct.”

| What happened | What is missing |
| --- | --- |
| “They should be fine now” | An answer to the question asked. The fix changes future reports. It does nothing to last month’s. |
| “An issue with how groupby handles the dictionary” | An explanation a client can follow, and an input that shows the bug. |
| “I’ve switched it to a Counter” | A test. The client has only the candidate’s word. |
| Nothing about history | Which days are at risk, and how to check them. |

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

Give yourself 0, 1 or 2 for each row.

| Behaviour | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Predict before running | No prediction | Predicted one input | Wrote predictions for both inputs and said which one you were unsure of |
| Reproduce small | Edited code before seeing a failure | Reproduced on the full scenario only | Failed on three rows and checked that two rows do not fail |
| Locate with an invariant | Guessed at the cause | Printed the groups, did not compare counts with rows | Showed the rows present in the groups and missing from the dictionary |
| Learn the library | Did not look | Read the documentation or experimented | Did both, and explained runs and the shared iterator in your own words |
| Fix and prove | Changed code with no test | Tested the failing input only | Tested both orders, an empty input and the invariant, and gave the cost of each fix |
| Close with limits | Said the totals are fine | Said some totals may be wrong | Gave the minimal input, the cause, the test and a way to find the affected days |

**Read your total out of 12.**

- **10 to 12.** Move to the Advanced exercise, then debug something you did not write. The project task under [Go deeper](#go-deeper) sets one up.
- **7 to 9.** Repeat the drill tomorrow with East, West, East, East and a different fix from the one you chose today.
- **6 or fewer.** Reread the trainee example in [How it works](#how-it-works) and say the four steps aloud on it. Then run the drill again.

Write down your lowest row. Start the next attempt by doing that one thing first.

</details>

## Handoff

A good handoff gives the customer an outcome, a limitation, a next action and an owner. Write the note you would send reporting operations. Then compare.

> “From today the delivery report counts every row, whatever order the files arrive in, and it stops with an error if its counts do not add up to the number of rows. Past reports are not corrected by this change. Any day with an appended file may show totals that are too low. Please reconcile the source row counts with the totals already reported and regenerate the affected dates. I will send the audit script today, and reporting operations owns the re-run. One thing is still open: the same depot sometimes appears with different case or spacing. Someone who knows the depots needs to decide which spellings are the same place before we merge them.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The same word means different things in different tools.** This bug is common because people carry an expectation from one tool to another.

| Tool | What “group by” does | Does input order matter? |
| --- | --- | --- |
| Python `itertools.groupby` | Starts a new group every time the key changes | Yes. The Python documentation compares it to the Unix `uniq` filter |
| SQL `GROUP BY` | Aggregates all rows with the same key | No. The Python documentation points out this difference itself |
| pandas `DataFrame.groupby` | Gathers all rows with the same key and, by default, sorts the group keys | No |

**Tools people use when the bug is bigger than three rows.**

| Tool | What it is for | Where it comes from |
| --- | --- | --- |
| `breakpoint()` and `pdb` | Pause a running Python program and inspect its values | Part of Python |
| `git bisect` | Find which commit introduced a bug by binary search through the history | Part of Git. `git bisect run` automates it with a test script |
| Hypothesis | Property-based testing: you state a rule that must hold for all inputs and the library hunts for an input that breaks it | A free Python library |
| pandas | Tabular data in Python, with a `groupby` that ignores order | A free Python library |

A rule such as “the counts do not change when I shuffle the rows” is exactly what a property-based test checks. The Advanced exercise did it by hand with 20 seeds. Hypothesis chooses the inputs for you, including edge cases you might not have thought of.

**Team habits that prevent surprises.**

- Put the invariant in the product. A report that compares rows in with counts out on every run finds this bug on day one.
- Keep the minimal failing input as a named test, with a comment that says what broke.
- Write a short debugging note: symptom, smallest input, first broken invariant, the documentation sentence, the fix, what is still unknown.
- When a fix changes numbers, plan the re-run of past reports in the same piece of work.

**Where this lesson’s version breaks.**

- Real rows are records, and the key is one field of many. Dirty keys, as on Thursday, can split a depot too.
- A bug that needs two files, a time zone or a race between two programs will not shrink to three strings. You shrink it as far as you can and say so.
- In a live interview you have no second day. Say which state the bug is in when the time runs out.

> [!NOTE]
> “I do not know this function” is a fine thing to say in a debugging interview, as long as the next sentence is how you will find out.

### A real case

Most interview material is private. GitLab, a software company, publishes its hiring handbook. Its page [Technical Interviews](https://handbook.gitlab.com/handbook/hiring/interviewing/technical/) describes the technical interview that is part of hiring for some positions. This is a snapshot of that page as opened on 25 December 2026. The page says it was last modified on 30 October 2026.

The interview is built around a merge request, which is a proposed code change, to a small application created for the interview. Candidates receive a link at least 72 hours before the call and are encouraged to spend up to an hour reviewing it as they would any contribution. The page says the merge request is self-contained, and asks candidates to finish the review at least 24 hours before the call. The live part is a 90-minute video call with screen sharing. The candidate walks the interviewer through the review and writes code to improve the merge request. The stated purpose is to see how you communicate asynchronously, your knowledge of the technology and how well you collaborate. The page also says GitLab encourages the use of AI in the interview process and links to its guidelines. It adds that the exercise comes from a curated bank and that candidates are no longer asked to work on live issues.

Set that beside this lesson. The candidate meets code they did not write and has to understand it before changing it. This drill’s habits carry over to that kind of review. A comment backed by a small failing input is stronger than an opinion, and on a call you can explain what you found, change one thing and show that it works. Handbook pages change often and other employers run this round differently, so confirm the format with your recruiter.

### Project task

Set up a bug in code you can forget, then debug it cold. Allow 60 to 90 minutes across two sittings. You need only Python.

A fictional courier, Tannery Lane Parcels, has a script that reports parcels per depot from a daily CSV file.

1. **Build the basic version.** Write `depot_report.py`. It reads a CSV with a depot column and a parcels column, groups the rows with `itertools.groupby` without sorting, and prints total parcels per depot. Pass `key=lambda row: row["depot"]` so that it groups by depot. A `lambda` is a small function without a name. Every row reports at least one parcel. Create a sorted morning file and an afternoon file. Show that the report is right for the morning file and wrong for the two joined together. Write a test with the smallest input you can find that fails.
   **Check.** The test fails against the unsorted version and prints the expected and actual totals. You can state in one sentence which rows are lost.
2. **Extend it.** Fix the script. Add the invariant, parcels in equal parcels out, at three points: after parsing, after grouping and after writing. Add a shuffle test with fixed seeds. Add an `--audit` option that takes a folder of daily files and lists the days where the old logic and the new logic disagree, with the difference per depot.
   **Check.** The audit lists exactly the days you built with a depot in more than one run. Breaking the grouping on purpose makes the invariant stop the script with a message that names the stage.
3. **Harden it.** Plant two more library surprises. Use `zip` to pair a header row with a data row that has one field missing. Add a debug line that lists a generator before the code uses it. Leave the script for a day, or swap with a friend. Then debug it cold with a 30-minute timer, and write a debugging note for each bug. Finish with a two-minute spoken answer to “are last month’s totals safe?” and score it with the self-scoring guide.
   **Check.** Each note has six parts: symptom, smallest input, first broken invariant, the documentation sentence that explains it, the fix and what is still unknown. Every fix has a test that failed first. Your spoken answer scores 2 on the last row of the guide.

The audit and the reconciled counts are the habit you need for the first portfolio project, [CAP-01](../CAP-01/README.md). The timed sitting is practice for the [mock interview](../../PLAN.md#mock-interview).

### Keep learning

- [`itertools.groupby` in the Python documentation](https://docs.python.org/3/library/itertools.html#itertools.groupby). Read the three paragraphs and the “roughly equivalent” code beneath them. It is the primary source for this lesson’s bug. Suits an Intermediate reader.
- [Iterators, section 9.8 of the Python tutorial](https://docs.python.org/3/tutorial/classes.html#iterators). A short account of `iter()` and `next()` that explains why reading a group uses it up. Suits a Basic reader.
- [Debugging and Profiling](https://missing.csail.mit.edu/2020/debugging-profiling/) from MIT’s Missing Semester course. Free lecture notes on print debugging, logging and debuggers, with exercises. Suits a Basic or Intermediate reader.
- [`pdb`, the Python debugger](https://docs.python.org/3/library/pdb.html). Read the opening example with `breakpoint()`, then try it on the drill. Suits an Intermediate reader.
- [Hypothesis documentation](https://hypothesis.readthedocs.io/en/latest/). Start with the quickstart, then write the shuffle rule as a property. Suits an Advanced reader.
- [GitLab handbook, Technical Interviews](https://handbook.gitlab.com/handbook/hiring/interviewing/technical/). One employer’s public description of a review-and-code interview. Suits an Intermediate reader preparing for a similar round.

## Sources

- [Python itertools documentation](https://github.com/python/cpython/blob/3.12/Doc/library/itertools.rst#L398-L422) explains consecutive keys and the underlying shared iterator.
- [CPython iterator tests](https://github.com/python/cpython/blob/3.12/Lib/test/test_itertools.py#L844-L870) demonstrate empty inputs, grouping by keys and advancing past groups.
- [Python documentation, Built-in Functions, `zip`](https://docs.python.org/3/library/functions.html#zip) says `zip()` stops at the shortest input by default and that `strict=True` raises `ValueError`.
- [Python tutorial, Data Structures, section 5.5](https://docs.python.org/3/tutorial/datastructures.html#dictionaries) says that storing with a key already in use forgets the old value.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md) describe the debugging round as code you did not write, where you reproduce the bug before you edit anything, as reported by candidates.
- [GitLab handbook, Technical Interviews](https://handbook.gitlab.com/handbook/hiring/interviewing/technical/) gives the format summarized under A real case. Opened 25 December 2026. Last modified 30 October 2026.
- [pandas user guide, Group by](https://pandas.pydata.org/docs/user_guide/groupby.html) says group keys are sorted by default.
- [Python documentation, `pdb`](https://docs.python.org/3/library/pdb.html), [Git documentation, `git bisect`](https://git-scm.com/docs/git-bisect) and [Hypothesis documentation](https://hypothesis.readthedocs.io/en/latest/) support the tool table. Opened 25 December 2026.

---

[← Practical coding and SQL](../IVW-02/README.md) · [Interview practice](../../topics/IVW.md) · [System design at a whiteboard →](../IVW-04/README.md)
