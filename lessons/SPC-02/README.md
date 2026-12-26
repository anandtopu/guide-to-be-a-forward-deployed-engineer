# SPC-02 · Model adaptation and fine-tuning

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 2 of 5

**60 minutes** · Advanced · Builds on [AIM-04](../AIM-04/README.md), [EVA-02](../EVA-02/README.md)

**Goal.** Choose between updating the evidence, improving examples and training a model, then test for regressions.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need Python 3.10 or later and no network. No large model is trained here. You will train a tiny one, small enough to read every number.

**You should be able to**

- Put a worked example in a prompt and check that the reply has the right fields. [AIM-04](../AIM-04/README.md#how-it-works) teaches both.
- Keep a labeled test set away from the team that tunes the system. [EVA-02](../EVA-02/README.md#how-it-works) teaches this.
- Say what retrieval does. [RET-01](../RET-01/README.md#key-idea) covers it.
- Read a short Python program with functions, loops and dictionaries. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains them.
- Read a table as rows and columns of numbers. [Introduction to Matrices](https://www.mathsisfun.com/algebra/matrix-introduction.html) at Math is Fun is enough.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Weights.** The numbers a model learned during training. Taught in [AIM-03](../AIM-03/README.md).
- **Retrieval.** Searching for the right passages and handing them to the model with the question. Taught in [RET-01](../RET-01/README.md).
- **Few-shot example.** A sample input with its correct output, placed in the prompt. Taught in [AIM-04](../AIM-04/README.md).
- **Fine-tuning.** Training an existing model a little more on your own examples, so its behavior changes. New in this lesson.
- **Adapter.** A small set of extra numbers trained beside a model whose own numbers stay fixed. New in this lesson.
- **Overfitting.** Learning the practice examples so closely that new cases go worse. New in this lesson.
- **Data leakage.** Letting a model see, during training or testing, something it will not have in real use. Taught in [AIM-01](../AIM-01/README.md).
- **Regression.** A case that used to pass and now fails. Taught in [EVA-07](../EVA-07/README.md).

**Ready check**

<details>
<summary>1. A model returns `{"duration": 12, "unit": "months"}`. The JSON is valid. What else should your program check before it trusts the value?</summary>

That the source text supports it. A reply can have the right shape and the wrong number. AIM-04 calls this an evidence check. If that was unfamiliar, reread [How it works in AIM-04](../AIM-04/README.md#how-it-works).

</details>

<details>
<summary>2. The team has looked at the held-out results five times and changed the prompt each time. Can the sixth score be trusted as before?</summary>

No. Each look lets a little information about those cases into the system. Collect fresh cases for the next decision. Reread [How it works in EVA-02](../EVA-02/README.md#how-it-works) if you missed this.

</details>

**Pick your path.** New to training models: read in order. Know what an adapter is: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Think of a new colleague who makes two kinds of mistake. Sometimes she quotes last month’s price, because nobody gave her the new list. Sometimes she has the right price and writes it in the wrong format. For the first, you hand her the new list. For the second, you show her an example. If she still slips after many examples, you might send her on a course.

**Model adaptation** is the same choice for a model. A library assistant gives last month’s closing time. Supply the current calendar first. If the time is correct but readers need it in a 24-hour format, show a conversion example and check the result. Those two errors call for different fixes, and neither needs training.

| The colleague | The model | What changes | Good for |
| --- | --- | --- | --- |
| Give her the new list | Retrieval | The text supplied with each question | Facts, above all facts that change |
| Show her an example | A better prompt with examples | The instructions | Format and rules you can state |
| Send her on a course | **Fine-tuning** | The model’s own numbers | A stable habit that examples in the prompt did not fix |

A course has a cost that the other two do not. It takes time and money, and she may come back having picked up a new bad habit. A fine-tuned model can do the same. A case that used to pass and now fails is called a **regression**, and it can hide behind a better average.

A customer cares because "train it on our documents" sounds like the obvious request. For documents that change, it is usually the slowest and most expensive way to stay out of date. Your job is to find out which mistake they really have, before anyone pays for a course.

## Scenario

Eldergate Supplies, a distributor, wants a model trained on every product manual. Two problems motivate the request. Yesterday’s warranty change is missing from answers. Even with the correct warranty supplied, the assistant sometimes omits the required unit.

The product manager says: "We have 4,000 manuals. Train it on all of them and it will finally know our products." You succeed when you can show her which failures training would fix, prove any improvement on products the model never saw, and switch the change off in a minute if a correct answer goes wrong. The company and all its numbers are fictional.

### How it works

#### Step 1. Sort the failures

Collect real failures and read them one at a time. Ask two questions of each. Was the correct fact in front of the model? If so, did it use the fact in the wrong way?

```mermaid
flowchart TD
    A[Read one failure] --> B{Was the right fact supplied?}
    B -->|No| C[Retrieve the approved revision]
    B -->|Yes| D{Can you state the rule?}
    D -->|Yes| E[Add an example and validate]
    D -->|Hard to state| F[Collect reviewed examples]
    E --> G{Do errors persist?}
    G -->|No| H[Stop here]
    G -->|Yes| F
    F --> I[Trial an adapter]
```

The diagram starts with one failure. If the right fact was not supplied, the fix is retrieval. If it was supplied and you can state the rule, add an example to the prompt and validate the reply. If that solves it, stop. You reach a trial of an **adapter** only when errors persist after examples, or when the rule is hard to put into words and you have reviewed examples of it. Step 4 explains what an adapter is.

Sort Eldergate’s two problems this way.

| Failure | Right fact supplied? | First fix |
| --- | --- | --- |
| The answer gives the old warranty | No | Search the approved, dated source for each question |
| The answer says "12" with no unit | Yes | Show "12 months" becoming `{"duration":12,"unit":"months"}` and validate every reply |

Keep changing policies in a source with versions. Then a change to one document reaches the next answer, and you can show which version was used. Consider training only if the errors that remain are consistent, and the gain justifies the cost of maintaining and testing another model.

#### Step 2. See what training does

A model holds a very large number of weights. **Training** shows it an input and the correct output, measures the miss, and nudges the weights to make the miss smaller. Then it repeats.

Here is the whole idea with one weight. The model multiplies its input by the weight. The weight starts at 2. The input is 3 and the correct output is 9. Each nudge is one tenth of the miss, times the input.

| Round | Weight | Output for input 3 | Miss from 9 | Nudge |
| --- | --- | --- | --- | --- |
| 1 | 2 | 6 | 3 | 0.1 × 3 × 3 = 0.9 |
| 2 | 2.9 | 8.7 | 0.3 | 0.1 × 0.3 × 3 = 0.09 |
| 3 | 2.99 | 8.97 | 0.03 | 0.009 |

Two things follow. Training only learns what the examples show. And the same weights are used for every other question, so a nudge for one case can move the answer to another. That is where regressions come from.

#### Step 3. Write examples that match real use

**Supervised fine-tuning** learns from pairs. Each pair is an input with the output you want. One pair for Eldergate:

- Input: `Warranty text: "Cover lasts two years from delivery."`
- Output: `{"duration":2,"unit":"years"}`

The input may contain only what will exist when a real question arrives. A field that is filled in later is **data leakage**. A person should check every output, because the model will copy your mistakes as faithfully as your rules.

#### Step 4. Train a small part

Changing every weight of a large model needs a lot of memory, and leaves you with a second full copy to store. An **adapter** avoids both. The model’s own weights are frozen. You train a small set of extra numbers beside them, and add their effect to the result. In the table above, the weight would stay at 2 while an adapter grew from 0 to 0.9 and then 0.99. Remove the adapter and you have the original model again.

A widely used kind is called **LoRA**, short for low-rank adaptation. Weights are stored in large tables of numbers. LoRA describes the change to a table with two thin tables that are multiplied together. A small example shows the saving. Take a column (1, 2, 0) and a row (3, 0, 1), and multiply every pair.

| | 3 | 0 | 1 |
| --- | --- | --- | --- |
| **1** | 3 | 0 | 1 |
| **2** | 6 | 0 | 2 |
| **0** | 0 | 0 | 0 |

Six stored numbers produced a change with nine entries. The saving grows with size.

1. A table of 1,000 by 1,000 holds 1,000,000 numbers.
2. Two thin tables, 1,000 by 4 and 4 by 1,000, hold 4,000 + 4,000 = 8,000 numbers.
3. 8,000 ÷ 1,000,000 = 0.8% of the original.

The 4 is called the **rank**. A higher rank can express a richer change and needs more numbers. There is a limit. A thin change cannot describe everything, as the second row above shows. It is always twice the first.

#### Step 5. Watch for memorizing

A student who memorizes last year’s exam does well on last year’s exam. **Overfitting** is the same failure. The model gets better at its training examples and worse at new ones. You see it by scoring cases it never trained on. These figures are invented.

| Passes over the training examples | Errors on training examples | Errors on unseen cases |
| --- | --- | --- |
| 1 | 40% | 42% |
| 2 | 22% | 28% |
| 3 | 12% | 20% |
| 4 | 6% | 18% |
| 5 | 3% | 23% |
| 6 | 1% | 29% |

```mermaid
xychart-beta
    title "Invented training run"
    x-axis "Passes over the training examples" [1, 2, 3, 4, 5, 6]
    y-axis "Errors in percent" 0 --> 50
    line "Training examples" [40, 22, 12, 6, 3, 1]
    line "Unseen examples" [42, 28, 20, 18, 23, 29]
```

The chart plots both columns. The two lines fall together at first. After the fourth pass the training line keeps falling toward zero, and the unseen line turns upward. The fourth pass is the one to keep. The training score alone would have told you to continue.

The cases used to pick the fourth pass have now influenced the model. Judge the finished candidate on a third set that nobody has used.

Unseen has to mean unseen. Manuals for the same product family share sentences. If one family lands on both sides, a memorized answer looks like learning. So hold out whole families.

#### Step 6. Release it like software

```mermaid
stateDiagram-v2
    [*] --> Trained
    Trained --> Held : a protected case fails
    Trained --> Trial : gain and no loss
    Trial --> Live : trial passes
    Trial --> Disabled : regression found
    Live --> Disabled : regression found
    Held --> [*]
    Disabled --> [*]
```

The diagram shows the life of one adapter. After training it is held if a protected case fails, or goes to a trial if there is a gain and no loss. A trial that passes goes live. From a trial or from live use, a regression sends it to disabled, and the original model answers again. A new attempt is a new adapter with its own version.

> [!TIP]
> Record four versions with every answer: the base model, the adapter, the prompt and the search index. Without them you cannot say which change caused a bad answer.

## Worked example

Eldergate’s team tried both routes. They held out ten product families that appeared in no example. Both methods used the same approved facts and the same base model. Each position in these simulated human judgments represents one family, numbered from 1 on the left. A 1 means correct and a 0 means incorrect.

| Method | Format | Facts |
| --- | --- | --- |
| Prompt examples | `1111111000` | `1111111110` |
| Adapter | `1111111110` | `1111111101` |

Before you read on, decide. The rule agreed in advance is better formatting, with no previously correct fact lost. Does the adapter pass?

1. **Count the format scores.** The prompt route gets seven families right and the adapter gets nine. That is a gain of two.
2. **Count the fact scores.** Both get nine of ten. On totals, the adapter looks like a free improvement.
3. **Compare the facts one family at a time.**

| Family | Prompt examples | Adapter | What happened |
| --- | --- | --- | --- |
| 1 to 8 | Correct | Correct | No change |
| 9 | Correct | Incorrect | Lost |
| 10 | Incorrect | Correct | Gained |

4. **Apply the rule.** Family 9 was correct and is now wrong, so hold the trial even though family 10 improved. One loss and one gain cancel in the total and do not cancel for the customer who owns product 9.
5. **Estimate the setup cost.** Four GPU hours at $3 per hour cost $12. Two review hours at $40 per hour add $80. The total is $92. The people cost more than the machine. These prices are invented and no training takes place.

The product manager’s request had two parts. The missing warranty change is solved by search, without training. The formatting gain is real, and it is on hold until someone explains family 9.

The program repeats the comparison. `compare` returns the format gain, the list of families whose facts were lost and the decision. The assertions check three situations: a gain with a loss, a gain without a loss, and no gain at all.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SPC-02`.

It uses a few pieces of Python that ENG-02 does not cover.

| Code | What it means |
| --- | --- |
| `new[0].count("1")` | How many times the character 1 appears in the format string |
| `zip(old[1], new[1], strict=True)` | Walk through two strings together, one pair of characters at a time. `strict=True` stops with an error if one is longer |
| `enumerate(..., 1)` with `i, (a, b)` | Number the pairs from 1. `i` is the family, and `a` and `b` are its old and new results |
| `[i for ... if a == "1" and b == "0"]` | Build a list of the families that were correct and are now wrong |
| `"trial" if gain > 0 and not lost else "hold"` | Choose between two values. `not lost` is true when the list is empty |
| `assert ... == ...` | Stop with an error unless both sides are equal |

<!-- run-example -->
```python
examples = ("1111111000", "1111111110")
adapter = ("1111111110", "1111111101")

def compare(old, new):
    gain = new[0].count("1") - old[0].count("1")
    lost = [i for i, (a, b) in enumerate(zip(old[1], new[1], strict=True), 1)
            if a == "1" and b == "0"]
    return gain, lost, "trial" if gain > 0 and not lost else "hold"

print("setup dollars", 4 * 3 + 2 * 40)
print(compare(examples, adapter))
assert compare(examples, adapter) == (2, [9], "hold")
assert compare(examples, (adapter[0], examples[1]))[2] == "trial"
assert compare(examples, examples)[2] == "hold"
```
```text
setup dollars 92
(2, [9], 'hold')
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Training a model on facts that change | The answer is out of date again after the next price list, and it cites nothing | Search a dated source when the question arrives |
| Training before trying examples in the prompt | You pay for a course that one example would have replaced | Measure the prompt route first and keep its score as the baseline |
| Comparing totals only | Nine of ten twice looks equal, and family 9 broke | List every case that was correct and is now wrong |
| Putting one product family on both sides of the split | A memorized answer scores as learning | Hold out whole families, customers or incidents |
| Judging by the training score | The model looks best just as it begins to memorize | Choose the stopping point on unseen cases, then test on a fresh set |

## Field case

### Which labeling mistakes are worth training on?

A facilities team routes maintenance notes into trades. In a development sample, “water under the electrical panel” goes to plumbing. The handbook reserves this combination for urgent electrical review. Two labelers disagree because one follows the symptom and the other follows the risk.

A **supervised example** pairs the text available at decision time with the desired response. Agree on the rule with the duty engineer before creating examples. Keep the same work order and its follow-up messages in one data split. Otherwise a model could see a near copy of the test case during training.

Compare two frozen candidates on 200 separate, previously unseen jobs. Twenty require urgent review.

| Candidate | Correct routes | Urgent jobs missed |
| --- | --- | --- |
| Prompt with worked examples | 180 | 1 |
| Fine-tuned model | 189 | 3 |

Overall accuracy improves from 90% to 94.5%. Urgent recall, the fraction of true emergencies caught, falls from 19/20 to 17/20. The team requires no increase in urgent misses on this set. Keep manual review and examine the disagreements before expanding.

**Investigate a suspicious score.** A proposed training export includes a field named `final_trade`, filled in after the technician closes the job. Where can you use it?

<details>
<summary>Identify the information available at prediction time</summary>

Use it as evidence when preparing reviewed target labels, subject to the agreed urgency rule. Exclude it from the input. Evaluate with exactly the fields that exist when a new job arrives. Reserve fresh cases for the next release decision after tuning on these errors.

</details>

## Practice

### 1. Basic · Count the format gain

How many product families gain correct formatting in the example?

<details>
<summary>Check your reasoning</summary>

The original format string has seven successes and the adapter has nine. Two additional families now pass the format check.

</details>

### 2. Intermediate · Design a comparison

Allow eight minutes.

1. Mark where each method got the facts right in the two factual score strings. List one gain and one loss that an overall accuracy figure hides.
2. Write an input and expected output for one training family. Reserve a different family as a test with the same format and a different duration. Keep it out of development.
3. Budget 1,000 trial requests at $0.02 each on top of the setup cost. State whether to proceed and which failure would force you to disable the adapter.

<details>
<summary>Check your work</summary>

Both methods get nine facts right. Family nine regresses while ten improves. A training pair could normalize "two years" to an integer and unit. Reserve another family’s "18 months" for testing. Trial cost adds $20 to $92, excluding storage and operations.

Total estimated spend is $112. The original hold decision stands because a previously correct fact changed. One possible training target for "two years" is `{"duration":2,"unit":"years"}`. A test target for "18 months" is `{"duration":18,"unit":"months"}`.

</details>

### 3. Advanced · Train a tiny adapter and catch its side effects

Allow 60 minutes. Use only the Python standard library.

Selkirn Playhouse sorts emails into refund, seating and access. The present model scores each word from a fixed table and adds the scores up. The playhouse has a new rule: a message that mentions a wheelchair, a ramp or a hearing aid goes to access, even when it also asks about a seat. You will teach that rule with an adapter and look for what it breaks. All of the data is invented.

Start with this data.

```python
LABELS = ["refund", "seating", "access"]
# Frozen base table: one row per word, one score per label.
BASE = {"refund": (3, 0, 0), "cancel": (3, 0, 0), "money": (3, 0, 0),
        "seat": (0, 3, 0), "row": (0, 3, 0), "view": (0, 3, 0),
        "wheelchair": (0, 0, 1), "ramp": (0, 0, 1), "hearing": (0, 0, 1),
        "please": (0, 0, 0), "change": (0, 1, 0), "friday": (0, 0, 0)}

NEW_RULE = [("wheelchair seat", "access"), ("ramp row", "access"),
            ("wheelchair row please", "access"), ("hearing seat friday", "access")]
REMINDERS = [("seat change", "seating"), ("row friday", "seating"),
             ("view please", "seating"), ("cancel please", "refund")]
HELD_OUT = [("wheelchair view", "access"), ("ramp seat please", "access"),
            ("hearing row", "access"), ("wheelchair change", "access")]
PROTECTED = [("seat row", "seating"), ("view friday", "seating"),
             ("change row please", "seating"), ("seat please", "seating"),
             ("refund please", "refund"), ("cancel seat money", "refund"),
             ("money friday", "refund")]
```

Here is the training loop, because the update rule is not the point of the exercise. The adapter is one thin column, with a number for each word, and one thin row, with a number for each label. Its effect on a word and a label is the two numbers multiplied. The loop turns scores into shares that add up to 1, compares them with the right answer, and nudges only the adapter. Turning scores into shares is the softmax step from [AIM-02](../AIM-02/README.md#how-it-works).

| Code | What it means |
| --- | --- |
| `{word: 0.0 for word in BASE}` | A dictionary with a 0.0 for every word in the base table |
| `column, row = adapter = new_adapter()` | Keep the pair under the name `adapter`, and also give its two parts their own names |
| `exp(s)` | A function from Python’s `math` module. It turns any score into a number above zero, and higher scores into much larger numbers |
| `share[j] - (LABELS[j] == label)` | The miss for one label. A true comparison counts as 1 and a false one as 0, so the right label should have a share of 1 |
| `sum(e * r for e, r in zip(error, row))` | Multiply the two lists pair by pair and add the results |
| `x -= 0.1 * y` | Make `x` smaller by a tenth of `y` |

```python
def new_adapter():
    return {word: 0.0 for word in BASE}, [0.3, -0.3, 0.1]   # thin column, thin row


def train(examples, rounds=200, rate=0.1):
    column, row = adapter = new_adapter()
    for _ in range(rounds):
        for text, label in examples:
            raw = [exp(s) for s in scores(text, adapter)]
            share = [r / sum(raw) for r in raw]                 # turn scores into shares
            error = [share[j] - (LABELS[j] == label) for j in range(len(LABELS))]
            words = text.split()
            pull = sum(e * r for e, r in zip(error, row))
            strength = sum(column[w] for w in words)
            for w in words:
                column[w] -= rate * pull
            for j in range(len(LABELS)):
                row[j] -= rate * error[j] * strength
    return adapter
```

Now do the work.

1. Write `scores(text, adapter=None)`. It returns three totals. For each word, add its row from `BASE`. If there is an adapter, also add `column[word] * row[j]` for each label `j`. Write `predict`, which returns the label with the highest total.
2. Write a report that prints how many cases are right in `NEW_RULE`, `HELD_OUT` and `PROTECTED`, and lists every protected case that the base got right and the candidate gets wrong. Run it for the base alone.
3. Train on `NEW_RULE` and report. Decide: trial or hold? Hold if any protected case is lost.
4. Train on `NEW_RULE + REMINDERS` and report again. Then write one more reminder of your own that is not in `PROTECTED`, add it and report. Try up to three, one at a time. You pass by reporting what each one lost, even if none of them loses nothing.
5. Check two safety facts in code. An untrained adapter changes no score. With the adapter switched off, the results equal the base results.

Hand in the program, its output and a four-sentence release note: the gain, the losses, the decision and how to switch it off.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put `from math import exp` at the top, then the data and the training loop, then this.

Three more pieces of Python: `s.index(max(s))` is the position of the highest score, `{name:<22}` pads text to 22 characters, and `all(...)` is true when every item is true.

```python
def scores(text, adapter=None):
    total = [0.0] * len(LABELS)
    for word in text.split():
        for j in range(len(LABELS)):
            total[j] += BASE[word][j]
            if adapter:
                total[j] += adapter[0][word] * adapter[1][j]
    return total


def predict(text, adapter=None):
    s = scores(text, adapter)
    return LABELS[s.index(max(s))]


def report(name, adapter):
    line = []
    for cases in (NEW_RULE, HELD_OUT, PROTECTED):
        line.append(f"{sum(predict(t, adapter) == y for t, y in cases)}/{len(cases)}")
    lost = [t for t, y in PROTECTED if predict(t) == y and predict(t, adapter) != y]
    print(f"{name:<22} trained-on {line[0]}  held-out {line[1]}  protected {line[2]}  lost {lost}")
    return lost


report("base", None)
first = train(NEW_RULE)
report("adapter, new rule only", first)
second = train(NEW_RULE + REMINDERS)
report("adapter with reminders", second)
third = train(NEW_RULE + REMINDERS + [("seat friday", "seating")])
report("one more reminder", third)

assert all(scores(t) == scores(t, new_adapter()) for t, _ in PROTECTED)   # untrained: no change
assert report("adapter switched off", None) == []
print("frozen numbers", len(BASE) * len(LABELS), "adapter numbers", len(BASE) + len(LABELS))
print("word 'friday' in the first adapter:", round(first[0]["friday"], 2))
```

```text
base                   trained-on 0/4  held-out 0/4  protected 7/7  lost []
adapter, new rule only trained-on 4/4  held-out 4/4  protected 4/7  lost ['seat row', 'change row please', 'seat please']
adapter with reminders trained-on 4/4  held-out 4/4  protected 6/7  lost ['seat please']
one more reminder      trained-on 4/4  held-out 4/4  protected 7/7  lost []
adapter switched off   trained-on 0/4  held-out 0/4  protected 7/7  lost []
frozen numbers 36 adapter numbers 15
word 'friday' in the first adapter: 0.66
```

- **The first adapter looks perfect.** It gets 4/4 on training and 4/4 on held-out wheelchair, ramp and hearing messages. It also sends "seat row" to access. Every training example with "seat" was labeled access, so the adapter learned that seats mean access. Hold it.
- **Reminders help.** They show ordinary cases that must stay as they are. "seat please" still fails, because no reminder covered a plain seat request.
- **One more reminder, "seat friday", fixes it.** You have now used `PROTECTED` to steer training, so its 7/7 is no longer clean evidence. Write fresh cases before you release.
- **Friday means nothing, and the first adapter gave it a weight of 0.66.** One training example happened to mention Friday. With four examples, an accident looks like a rule.
- **Switching off works.** The 36 base numbers never changed.

Your own reminder may do worse. We tried 33 new ones of one or two words, each with the label the base gives it. Only six lost nothing. Adding "row money" as seating broke two refund cases and left "seat please" broken. A reviewer would look for the list of lost cases, the hold decision after step 3, and the admission that the protected set is used up.

</details>

## Quiz

1. A model learns from work orders that include the trade assigned after each job closed. Which evaluation most closely resembles routing a new order?
   - A. Include the final trade in the input because it is accurate
   - B. Test on unseen jobs with only intake fields and use reviewed outcomes as labels
   - C. Test on an earlier message from each training order

2. Why reserve entire product families for evaluation?
   - A. It tests whether the behavior transfers beyond families seen during training.
   - B. It guarantees the test distribution will exactly match live traffic.
   - C. It reduces the time needed to label training data.

3. The team must preserve every previously correct fact. Formatting improves and nine of ten product families still get correct answers. What would block the trial?
   - A. A previously correct family now has a factual error.
   - B. The format and factual score strings have equal length.
   - C. The same family remains incorrect and every earlier success is preserved.

<details>
<summary>Answers and explanations</summary>

1. **B** — Only intake fields are available at prediction time. Keeping related messages together also reduces leakage between training and evaluation.
2. **A** — Similar examples from one family can otherwise make memorization look like generalization.
3. **A** — The policy protects individual correct facts as well as the total.

</details>

## Interview

**Two minutes.** The warranty changes daily. What do you version and how do you recover? Score one point for each item.

- Separate knowledge from formatting.
- Preserve unseen families.
- Disable the adapter on factual regression.

## Handoff

Tell the product manager that yesterday’s warranty change needs search and no training. Keep the example-based path and current retrieval source. Formatting improved from seven to nine families in the trial, and one correct fact was lost, so the adapter stays off.

The model owner should investigate family nine and record the base, adapter and index versions before retrying. Eldergate’s product team owns the ten held-out families and decides when a fresh set is needed.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**The training run is the small part.** Teams spend most of their time on examples: choosing them, agreeing on labels, removing private data and checking for near copies. Microsoft’s [fine-tuning lesson](https://github.com/microsoft/generative-ai-for-beginners/blob/main/18-fine-tuning/README.md) advises measuring the base model with good prompts and retrieval first, so you can prove the gain.

**Services close.** OpenAI offered fine-tuning that any customer could run without help. Its [deprecations page](https://developers.openai.com/api/docs/deprecations#update-to-openais-self-serve-fine-tuning), opened on 25 December 2026, gives the scope and the dates. It covers the self-serve fine-tuning API and the Fine-tuning tab in the dashboard.

| Date | What changed |
| --- | --- |
| 7 May 2026 | Organizations that had never run a fine-tuning job could no longer create one |
| 2 July 2026 | Organizations that had not used a fine-tuned model in the past 60 days could no longer create training jobs |
| 15 December 2026 | The API and the dashboard tab shut down for everyone, ahead of an earlier cutoff of 6 January 2027 for new jobs |

Existing fine-tuned models still answer until their base model shuts down. For versions built on `gpt-4.1-2025-04-14`, that is 14 January 2027. The history of past jobs is gone. So plan the exit on the first day. Keep the reviewed examples, the test set and the scores in the customer’s own storage. They are what you need to repeat the work on another model.

**Where the adapter lives is a choice.**

| Choice | What you gain | What you give up |
| --- | --- | --- |
| Keep the adapter separate | Switch it off at once. Serve several adapters on one base model | A little extra work for each request |
| Merge it into the weights | One ordinary model to deploy | A full copy to store, and going back means loading another model |
| Managed service | No GPUs to run | The provider decides what can be trained and for how long |

**Training can weaken safety behavior.** [Qi and colleagues](https://arxiv.org/abs/2310.03693) found in 2023 that fine-tuning a model on ordinary, harmless data could reduce its refusals of harmful requests, though less than training on data chosen to do so. Rerun your safety cases after every training run, even when the change was about formatting. The real case in [EVA-07](../EVA-07/README.md#go-deeper) shows a behavior that no release check measured.

**Adapters learn less and forget less.** [A 2024 study of LoRA](https://arxiv.org/abs/2405.09673) compared it with full fine-tuning on programming and mathematics. With standard settings LoRA improved less on the new subject, and kept more of the model’s earlier ability. If you need a small, contained change, that trade can suit you.

**Tools teams use.** [PEFT](https://github.com/huggingface/peft) adds adapters to open models. [TRL](https://github.com/huggingface/trl) runs supervised fine-tuning on pairs. Both had new releases in the last two months of 2026. Serving software such as [vLLM](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/features/lora.md) can pick an adapter for each request. For any base model, have the customer’s legal team read the license before you train or ship.

**Where this lesson’s version breaks.** Ten families are too few to detect a small drop. [EVA-06](../EVA-06/README.md) shows how to size a comparison. Strict "no fact lost" rules also need care when a model’s answers vary between runs, so repeat each case.

### A real case

Mastercard turns short, messy transaction descriptions into ten fixed fields, such as the merchant’s name, city and phone number. In [a 2026 paper](https://arxiv.org/abs/2606.08051) accepted for the ICDM conference, the authors report on their own system. Three of the four work at Mastercard, so read it as the builders' account. The company already used a LoRA adapter on a model with eight billion weights, and wanted to know how small a replacement could be.

They began with the baseline. Eight open models tried the task with no adapter and with the written rules in the prompt. The best scored 75.8 out of 100 on F1, a measure that falls both for values that are missed and for values that are invented. Its replies were always valid JSON, yet only 4% had exactly the ten required fields. After training on 6,125 examples labeled by experts, the same model with the same prompt scored 96.6. All eight models improved, and at least 95.6% of replies then had the right fields. This task suits training. The facts are already in the input, and the ten fields are fixed.

Then they moved 14 adapted versions to the service that would run them and tested again on the same 1,213 records. Twelve stayed within 1.1 points of their first score. Two, both built on the same base model, lost 2.7 and 5.1 points. The study did not find the cause. The authors advise testing every candidate where it will really run.

Two weaknesses are in the paper itself. The scores of the older production adapter survived, and the adapter, its base version and its settings were not kept with them. So nobody can rebuild it from that record. The team also chose each stopping point using the test records, and says this can make the scores look better than they are. Step 5 warned you about that.

Take three things from this. Score the prompt first, so that you can prove what training added. Test again on the system that will serve the customer. Store the versions with the scores, because a score alone cannot be repeated.

### Project task

Build the release desk for an adapter: the checks that stand between a training run and a customer. It takes 90 to 120 minutes and needs only Python. It prepares you for [CAP-05](../CAP-05/README.md), which puts a release gate in front of an agent.

1. **Check the training data.** Write 12 training pairs and 10 held-out pairs as two files in JSON Lines, with one JSON object per line. Give each a `family`, an `input` and an `output`. Write a checker that reports four problems with the file and line number: a held-out family that also appears in training, an input field that will not exist at request time, a repeated input, and an output that breaks the format.
   *Acceptance check:* a clean file reports nothing. Plant one of each problem, each on a line of its own, and it reports exactly four, on the right lines.
2. **Compare case by case.** Save the results of two candidates as JSON Lines with a case ID, a group and a pass or fail for each measure. Print what was gained and what was lost for each measure and each group. Return `trial` only when there is a gain and no protected loss.
   *Acceptance check:* the lesson’s four score strings give a format gain of 2, a lost fact in family 9 and `hold`. Swapping the order of the rows in one file changes nothing, because you match by ID. A case missing from one file stops the comparison with an error.
3. **Harden the release.** Write a small record for each adapter with the base model version, the adapter version, the index version, a SHA-256 digest of the training file and the verdict. The digest is a short fingerprint that changes when the file changes. Python’s `hashlib` makes it, as in the Advanced exercise of [EVA-02](../EVA-02/README.md#practice). Write a registry, a small program that knows which adapter is on. It enables an adapter only if the base matches, the digest matches and the verdict is `trial`. Add a switch that turns it off, and a log line for every change.
   *Acceptance check:* tests show a refusal for another base version, for changed training data and for a `hold` verdict. After a refusal the base model is still answering. Turning the adapter off takes one call, and the next answer comes from the base.

*Optional stretch.* With a computer that can run a small open model, follow the [LoRA unit of the Hugging Face course](https://huggingface.co/learn/llm-course/chapter11/4). It needs an install and a model download. Put the result through your release desk.

### Keep learning

- [Overfitting](https://developers.google.com/machine-learning/crash-course/overfitting/overfitting) in Google’s Machine Learning Crash Course. Clear pictures of a model that memorizes. Suits a Basic reader.
- [Supervised fine-tuning](https://huggingface.co/learn/llm-course/chapter11/1), chapter 11 of the free Hugging Face course. It walks through data format, training, adapters and evaluation with real code. Suits an Intermediate reader.
- [SFT Trainer guide](https://github.com/huggingface/trl/blob/v1.20.0/docs/source/sft_trainer.md) from TRL. Read the section on dataset format before you write your first training file. Suits an Intermediate reader.
- [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685). The original paper. The first four sections are readable once Step 4 makes sense. Suits an Advanced reader.
- [QLoRA](https://arxiv.org/abs/2305.14314). It trains adapters on top of a model stored in 4 bits, which joins this lesson to [SPC-01](../SPC-01/README.md). Suits an Advanced reader.

## Sources

- [Microsoft fine-tuning lesson](https://github.com/microsoft/generative-ai-for-beginners/blob/main/18-fine-tuning/README.md) compares prompting, retrieval and model adaptation.
- [Hugging Face TRL guide](https://github.com/huggingface/trl/blob/main/docs/source/sft_trainer.md) documents supervised prompt and completion pairs.
- [Microsoft LoRA](https://github.com/microsoft/LoRA/blob/main/README.md) illustrates adding trainable low-rank matrices to a model. The [LoRA paper](https://arxiv.org/abs/2106.09685) supports the frozen base weights and the smaller count of trained numbers.
- [Google on overfitting](https://developers.google.com/machine-learning/crash-course/overfitting/overfitting) supports the definition and the diverging curves.
- [PEFT LoRA reference](https://huggingface.co/docs/peft/package_reference/lora) documents merging an adapter into the base weights and keeping it separate.
- [Huang and colleagues, arXiv 2606.08051](https://arxiv.org/abs/2606.08051), version 4 of 8 September 2026, is the real case.
- [OpenAI deprecations](https://developers.openai.com/api/docs/deprecations#update-to-openais-self-serve-fine-tuning) gives the scope and dates of the fine-tuning closure. Its [supervised fine-tuning page](https://developers.openai.com/api/docs/guides/supervised-fine-tuning) repeats the shutdown and gives the GPT-4.1 example. Opened 25 December 2026.
- [Qi and colleagues](https://arxiv.org/abs/2310.03693) and [Biderman and colleagues](https://arxiv.org/abs/2405.09673) support the notes on safety and forgetting.

---

[← Inference performance and GPU sizing](../SPC-01/README.md) · [Specialist systems](../../topics/SPC.md) · [Voice and real-time interaction →](../SPC-03/README.md)
