# AIM-01 · Machine learning and baselines

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 1 of 7

**50 minutes** · Basic · Builds on [DSC-01](../DSC-01/README.md), [ENG-02](../ENG-02/README.md)

**Goal.** Compare two ways to flag urgent messages and spot a test that gives one an unfair advantage.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the guide’s first lesson about artificial intelligence. It assumes you have never trained a model. The examples need Python 3.10 or later and no network.

Every company, branch, message and number in this lesson is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a baseline is and why you measure it before you change anything. [DSC-01](../DSC-01/README.md#how-it-works) teaches this.
- Read a short Python program that loops over records and stores results in a dictionary. [ENG-02](../ENG-02/README.md#worked-example) teaches this. Sections 5.3 to 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) cover tuples, sets and dictionaries.
- Turn a count into a share. Two correct out of three is about 67%. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) covers it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Model.** A program whose behavior comes from numbers it worked out from examples. Nobody typed its rules by hand. New in this lesson.
- **Label.** The correct answer for one example, checked by a person. Here it is urgent or routine. New in this lesson.
- **Feature.** One piece of information about an example that the model is allowed to use, such as a word in the message. New in this lesson.
- **Training.** The step in which a program studies labeled examples and sets the model’s numbers. New in this lesson.
- **Baseline.** The number you measure before you change anything. In this lesson it is the score of the simple rule the team already uses. Taught in [DSC-01](../DSC-01/README.md).
- **Test set.** Labeled examples that you keep away from training and use once, at the end, to check the model on material it has never seen. New in this lesson.
- **Data leakage.** A model getting information during training or testing that it will not have in real use. The test score then looks too good. New in this lesson.
- **Threshold.** The cutoff that turns a model’s score into a decision, such as “flag everything at or above 0.5”. New in this lesson.

**Ready check**

<details>
<summary>1. A team says its new tool sorts 80% of tickets correctly. What do you need to know before you can call that an improvement?</summary>

You need the baseline: how many tickets today’s process sorts correctly, counted the same way on the same kind of tickets. If it already reaches 85%, the new tool is worse. If that felt unfamiliar, reread [How it works in DSC-01](../DSC-01/README.md#how-it-works).

</details>

<details>
<summary>2. In Python, how many items does the set <code>{("Pine", 1), ("Pine", 1), ("Oak", 2)}</code> hold?</summary>

Two. A set keeps one copy of each distinct item, so the repeated `("Pine", 1)` collapses. A dictionary treats its keys the same way. If it surprised you, read section 5.4 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html).

</details>

**Pick your path.** New to machine learning: read in order. Know what a training set and a test set are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Think about how a new dispatcher learns to spot an urgent message. Nobody hands her a complete rulebook. She reads old messages that an experienced colleague has already marked urgent or routine, and she picks up the patterns. **Machine learning** works the same way. A program studies examples that people have already answered and builds its own way of answering new ones. What it builds is called a **model**.

You would not judge that dispatcher by quizzing her on the messages she studied, because she may simply remember them. You test her on messages she has never seen, and you compare her with what the team already does today. That comparison point is the **baseline**. A model earns its place only when it beats the baseline on fresh examples.

A model that sorts examples into categories is called a **classifier**. This lesson’s classifier sorts messages into urgent and routine.

One trap can make a weak model look strong. Imagine sorting damaged parcels by their photos. Some photos show a bright sticker that an inspector added after deciding the parcel was damaged. A model that learns “sticker means damaged” scores almost perfectly on those photos. It is useless on a new parcel, because nobody has inspected it yet and there is no sticker. The answer leaked into the input. This is **data leakage**: the model gets information during training or testing that it will not have in real use.

A customer cares because a leaked test is an expensive surprise. The demo shows 95%, the contract is signed, and the first real week shows 70%. Your job as a forward deployed engineer is to design a test that resembles real use, so the number on the slide is one the customer can rely on.

## Scenario

A printer service company supports small warehouses. When a warehouse cannot print shipping labels, parcels stop leaving the building. The support lead wants those messages moved to an urgent queue the moment they arrive.

Today a simple rule does the job: any message that contains “down” goes to the urgent queue. A team inside the company has trained a classifier and says it is better. The support lead puts the question to you: “We open a new branch next month. Will this thing beat our rule at a branch it has never seen? Show me on real messages, and tell me what the number does not prove.” You succeed when both approaches are scored on the same unseen incidents and you can explain every point of the difference.

Here is the export you are given. Each row has an account, an incident number, the first message and a label that a dispatcher checked. A label of 1 means urgent. Two rows are repeats, because some customers send the same message twice.

| Row | Account | Incident | First message | Label |
| --- | --- | --- | --- | --- |
| 1 | Pine | 1 | printer down | 1 |
| 2 | Pine | 1 | printer down | 1 |
| 3 | Pine | 5 | cannot ship labels | 1 |
| 4 | Pine | 6 | ink empty cannot ship | 1 |
| 5 | Pine | 7 | invoice copy | 0 |
| 6 | Pine | 8 | paper order | 0 |
| 7 | Oak | 2 | cannot ship | 1 |
| 8 | Oak | 2 | cannot ship | 1 |
| 9 | Oak | 3 | download form | 0 |
| 10 | Oak | 4 | ink price | 0 |

Ten rows are far too few for a real decision. They are enough to do every step by hand, and the steps are the same at ten rows or ten million.

### How it works

The mechanism has five steps. The first two build the things you will compare. The last three make the comparison fair.

#### Step 1. Training turns labeled examples into a model

```mermaid
flowchart LR
    A[Labeled examples] --> B[Training]
    B --> C[Model]
    D[New message] --> C
    C --> E[Prediction]
```

The diagram shows two phases. On the left, labeled examples go into training, and training produces a model. On the right, a new message with no label goes into the finished model, and the model returns a prediction. Training happens once, ahead of time. Prediction happens every time a message arrives.

A **feature** is an input the model can use. Here the features are the words of the first message, such as “cannot” and “ship”. Choosing features is a decision. You could also have used the time of day or the length of the message.

Training needs a method. This lesson uses the simplest one that still counts as learning. Go through the training messages one at a time. Every word in an urgent message gains one point. Every word in a routine message loses one point. When you finish, you hold a table of points per word. That table is the model.

To predict, add up the points of the words in a new message. A word the model never saw is worth 0. If the total is above 0, predict urgent. Otherwise predict routine. The cutoff of 0 is a **threshold**, and choosing it is another decision.

Real training follows the same pattern with better arithmetic. The model makes a prediction for each training example. A **loss function** gives a larger penalty the worse the prediction is. A training algorithm then adjusts the model’s internal numbers a little at a time to shrink the total penalty. The points table above is a crude version of those internal numbers.

> [!NOTE]
> Nobody typed “cannot means urgent” into the model. The table came from the examples. Change the examples and you get a different model. That is the difference between a learned model and a hand-written rule.

#### Step 2. Write down the baseline before you look at the model

A **baseline** is the simplest system worth replacing. Here it is the rule the team already runs: flag a message when it contains the letters “down”. If the model cannot beat it, the model is not worth its upkeep.

Sometimes the right baseline is even simpler. “Always answer routine” is a baseline. If 95 of 100 messages are routine, that do-nothing rule is right 95% of the time and misses every emergency. Keep it in mind whenever someone quotes a single accuracy number.

#### Step 3. Hold back a test set that matches the real question

If you score the model on the messages it trained on, you measure memory. So you split the labeled data in two. The **training set** is what the model studies. The **test set** is held back and used once, at the end.

How you split depends on the question the customer is asking.

| The customer’s question | How to split | What goes wrong with a plain random split |
| --- | --- | --- |
| Will it work at a branch it has never seen? | Hold back whole accounts | The model sees each branch’s wording in training and looks better than it will at a new branch |
| Will it work next month? | Train on earlier weeks, test on later weeks | The model sees the future during training |
| Will it work on tomorrow’s messages from the same branches? | A random split of incidents can be acceptable | Repeats of one incident land on both sides |

The support lead asked about a new branch. So you reserve an entire account. Pine becomes the training set. Oak becomes the test set.

```mermaid
flowchart LR
    A[Group by account] --> B[Train on Pine]
    A --> C[Reserve Oak]
    B --> D[Freeze classifier]
    D --> E[Compare to rule]
    C --> E
```

The diagram shows the rows being grouped by account first. Pine goes to training. Oak is set aside. Training produces a classifier, which is then frozen so that nothing about it changes. Only then is the frozen classifier compared with the rule, and both are scored on Oak.

Keep Oak out of training and out of every choice you make during development. That includes how you prepare the inputs and which total counts as urgent.

#### Step 4. Count each incident once

Rows 1 and 2 are the same incident. So are rows 7 and 8. If you count rows, a mistake on a repeated incident is counted twice and so is a success. Count distinct incidents instead. Pine has five and Oak has three.

Repeats do more damage when they straddle the split. Suppose you had split the ten rows at random and row 7 went to training while row 8 went to the test. The model would have studied “cannot ship” together with its answer, then been asked about “cannot ship” in the test. That test question measures memory. Keeping all rows of one incident, and here all incidents of one account, on the same side prevents it.

#### Step 5. Check what the model could know at decision time

Leakage is easiest to see on a timeline.

```mermaid
flowchart LR
    A[Message arrives] --> B[Model must decide here]
    B --> C[Dispatcher routes it]
    C --> D[Queue recorded]
    D --> E[Incident closed]
```

The diagram shows the life of one incident from left to right. The message arrives. The model must make its decision at that moment. Afterward a dispatcher routes the incident, the queue it ended up in is recorded, and later the incident is closed. Everything to the right of the decision point did not exist when the model had to decide.

A feature is safe only if it sits to the left of the decision point. The first message is safe. The queue the incident ended up in is unsafe, because a person chose that queue after reading the message. An export file hides this. It shows every column side by side, as if all of them existed at the same time.

Leakage comes in three common forms.

| Form | Example here | How to catch it |
| --- | --- | --- |
| A field that holds the answer | The final queue, the closing code, the name of the engineer who was sent | For each column ask when it is filled in and by whom |
| The same case on both sides of the split | One copy of incident 2 in training and one in the test | Group repeats and related cases before you split |
| Decisions made after looking at the test | Changing the rule until it scores well on Oak | Tune on separate data and test once |

That third form needs a third pile of data. Keep three jobs apart. Use the **training set** to learn the model’s numbers. Use a **validation set** to make choices such as the threshold. Use the untouched **test set** once to estimate how the chosen system performs. The small example below has no validation set, so it fixes the threshold at 0 before looking at Oak.

> [!WARNING]
> Every time you change something after seeing a test score, the test set becomes a little more like training data. When that has happened, say so, and get fresh examples for the next comparison.

## Worked example

Before you read the steps, predict two things. How many of Oak’s three incidents will the “down” rule get right? Which Oak message will fool the trained model?

**Step 1. Split and remove repeats.** Pine is for training and Oak is for testing. Collapse the repeated rows.

| Side | Incidents | Messages and labels |
| --- | --- | --- |
| Training, Pine | 1, 5, 6, 7, 8 | printer down 1 · cannot ship labels 1 · ink empty cannot ship 1 · invoice copy 0 · paper order 0 |
| Test, Oak | 2, 3, 4 | cannot ship 1 · download form 0 · ink price 0 |

No incident appears on both sides.

**Step 2. Train.** Go through the five Pine incidents. Add a point to each word of an urgent message. Subtract a point from each word of a routine message.

| Word | Urgent messages that contain it | Routine messages that contain it | Points |
| --- | --- | --- | --- |
| cannot | 2 | 0 | +2 |
| ship | 2 | 0 | +2 |
| printer | 1 | 0 | +1 |
| down | 1 | 0 | +1 |
| labels | 1 | 0 | +1 |
| ink | 1 | 0 | +1 |
| empty | 1 | 0 | +1 |
| invoice | 0 | 1 | −1 |
| copy | 0 | 1 | −1 |
| paper | 0 | 1 | −1 |
| order | 0 | 1 | −1 |

This table is the trained model. Notice “ink”. It appeared once, in an urgent message about an empty cartridge, so it carries +1. The model has no way to know that ink is usually a routine subject. One example was all it saw.

**Step 3. Freeze the model, then predict Oak.** Add up the points of each word. An unknown word is worth 0. A total above 0 means urgent.

| Oak incident | Message | Points | Model says | Label |
| --- | --- | --- | --- | --- |
| 2 | cannot ship | 2 + 2 = 4 | Urgent | Urgent |
| 3 | download form | 0 + 0 = 0 | Routine | Routine |
| 4 | ink price | 1 + 0 = 1 | Urgent | Routine |

**Step 4. Run the baseline on the same three incidents and compare.** The rule flags a message that contains the letters “down”. Put its answers beside the classifier’s.

| Oak incident | Human decision | Rule matching “down” | Trained classifier |
| --- | --- | --- | --- |
| 2 · cannot ship | Urgent | Routine | Urgent |
| 3 · download form | Routine | Urgent | Routine |
| 4 · ink price | Routine | Routine | Urgent |

The rule misses “cannot ship” and finds “down” inside “download”, so it gets only one of three right. The classifier gets two right but raises a false alarm on ink prices.

The two kinds of error are different, and a single score hides that. A **miss** is an urgent incident sent to the routine queue. A warehouse stays stuck. A **false alarm** is a routine incident sent to the urgent queue. A dispatcher loses a few minutes. The rule made one of each. The classifier made one false alarm and no miss. Report both counts, because the customer prices them differently.

Look at incident 3 again. The classifier was right about “download form” for a weak reason. It had never seen either word, so the total was 0 and the answer fell to routine. That is a default. With three test incidents you cannot tell luck from skill, which is why the handoff asks for more branches.

**Step 5. Try a leak.** The export also has a column for the queue each incident ended up in. Incident 2 ended in “escalated”. Incidents 3 and 4 ended in “standard”. A model that reads only that column scores three out of three. It is also useless, because the column is still empty when a live message arrives.

The program below does the same steps. It prints four lines. The first shows five of the learned word points. The second and third are the two scores out of three. The fourth is the score of the leaking queue column.

[ENG-02](../ENG-02/README.md) explains loops, functions, dictionaries, `row.get` and slices such as `r[:2]`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `{r[:2]: r[2:] for r in rows if r[0] == "Pine"}` | Build a dictionary in one line from the Pine rows. The first two items of a row are the key. The rest, message and label, are the value |
| `train.keys().isdisjoint(test)` | True when the two dictionaries share no key |
| `for msg, label in train.values():` | Loop over the stored pairs and give each part a name |
| `msg.split()` | Cut the message at the spaces into a list of words |
| `score.get(word, 0) + (1 if label else -1)` | The word’s points so far, or 0 for a new word, plus 1 for an urgent message and minus 1 for a routine one |
| `sum(score.get(word, 0) for word in msg.split())` | Add up the points of every word |
| `int(... > 0)` | Turn a true or false answer into 1 or 0 |
| `rule = lambda msg: int("down" in msg)` | A `lambda` is a one-line function. `in` looks for the letters anywhere in the text |
| `for key, (msg, _) in test.items()` | Take each key with its value and unpack the value. The underscore marks a part the line does not use |
| `f"{w}={score[w]:+d}"` | Text with values filled in where the braces are. `:+d` writes a whole number with its sign |
| `" ".join(...)` | Join the pieces with a space between them |
| `sum(rule(m) == y for m, y in test.values())` | Count the matches. Python counts `True` as 1 and `False` as 0 |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-01`.

<!-- run-example -->
```python
rows = [("Pine", 1, "printer down", 1),
        ("Pine", 1, "printer down", 1),
        ("Pine", 5, "cannot ship labels", 1),
        ("Pine", 6, "ink empty cannot ship", 1),
        ("Pine", 7, "invoice copy", 0),
        ("Pine", 8, "paper order", 0),
        ("Oak", 2, "cannot ship", 1),
        ("Oak", 2, "cannot ship", 1),
        ("Oak", 3, "download form", 0),
        ("Oak", 4, "ink price", 0)]
# A dictionary keeps one entry per (account, incident), so repeats collapse.
train = {r[:2]: r[2:] for r in rows if r[0] == "Pine"}
test = {r[:2]: r[2:] for r in rows if r[0] == "Oak"}
assert train.keys().isdisjoint(test) and len(train) == 5 and len(test) == 3

# Training: a word gains a point for each urgent message that contains it
# and loses a point for each routine one.
score = {}
for msg, label in train.values():
    for word in msg.split():
        score[word] = score.get(word, 0) + (1 if label else -1)

def predict(msg):
    return int(sum(score.get(word, 0) for word in msg.split()) > 0)

rule = lambda msg: int("down" in msg)
model = {key: predict(msg) for key, (msg, _) in test.items()}
assert model == {("Oak", 2): 1, ("Oak", 3): 0, ("Oak", 4): 1}
assert rule("download form") == 1 and rule("cannot ship") == 0
print("learned", " ".join(f"{w}={score[w]:+d}"
                          for w in ("cannot", "ship", "ink", "down", "invoice")))
print("rule correct", sum(rule(m) == y for m, y in test.values()))
print("model correct", sum(model[k] == test[k][1] for k in test))
# The queue is filled in by a person after routing, so it leaks the label.
queue = {("Oak", 2): "escalated", ("Oak", 3): "standard", ("Oak", 4): "standard"}
print("leaky correct", sum((queue[k] == "escalated") == test[k][1] for k in test))
```
```text
learned cannot=+2 ship=+2 ink=+1 down=+1 invoice=-1
rule correct 1
model correct 2
leaky correct 3
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Scoring the model on the examples it trained on | It gets all five Pine incidents right because it has seen those exact messages with their answers | Hold back a test set before training and score only on that |
| Splitting rows at random when the question is about a new branch | Each branch’s wording appears in training, so the score overstates what a new branch will see | Reserve whole accounts. Use a time split for a question about the future |
| Leaving repeats in the data | One incident counts twice, or one copy lands in training and the other in the test | Collapse rows to one per incident before you split and before you count |
| Using a column that is filled in after the decision | The queue column scores three out of three and is empty when a real message arrives | For every feature, ask when it is filled in. Keep only what exists at decision time |
| Reporting one accuracy number | A miss and a false alarm look the same, and “always routine” can look good | Report misses and false alarms separately, next to the baseline’s counts |

## Field case

### A better score that overwhelms dispatch

A **threshold** turns a model score into a decision. Dispatch flags scores at or above the threshold. A larger score indicates a higher rank for urgent review. You would need separate evidence to interpret 0.8 as an 80% chance of urgency.

A dispatcher can investigate four alerts per shift. On a fictional development shift, people reviewed all 40 distinct incidents afterward, including ones that never raised an alert. They found five urgent incidents.

| Score band | Urgent | Routine |
| --- | --- | --- |
| 0.8 and above | 3 | 1 |
| At least 0.5 and below 0.8 | 2 | 3 |
| Below 0.5 | 0 | 31 |

At 0.8 you send four alerts and miss two emergencies. At 0.5 you catch all five but send nine alerts. A promise to catch every emergency would depend on someone actually handling those five extra alerts. Quietly dropping the overflow defeats that promise.

Run both settings alongside normal dispatch with no change to the live queue. Ask dispatch to measure time to review and compare each setting with the current rule on untouched branches.

**Shift change.** A second dispatcher doubles capacity. Does either threshold now meet a zero-miss requirement within capacity?

<details>
<summary>Check the staffing decision</summary>

No. Eight reviews still leave one of nine alerts waiting. The table cannot tell you whether that last alert is urgent. Keep normal dispatch while testing another threshold against individual scores.

</details>

## Practice

### 1. Basic · Count incidents, then score

Oak sends urgent incident 2 twice, routine incident 3 once and routine incident 4 once. How many distinct urgent Oak incidents need a response? Then suppose someone scored the classifier on all four Oak rows without removing the repeat. What score would they report?

<details>
<summary>Check your reasoning</summary>

One. Both “cannot ship” rows refer to incident 2. Treating them as separate emergencies would count the same mistake twice.

Scored by rows, the classifier gets three of four, or 75%. It is right on both copies of incident 2 and on incident 3, and wrong on incident 4. Scored by incidents it gets two of three, about 67%. The repeat adds a second success for the same piece of work. Had the classifier been wrong on incident 2, the repeat would have added a second failure.

</details>

### 2. Intermediate · Improve the rule in five minutes

1. In a scratch copy, keep the original rule and write `revised(msg)`. Match “down” as a whole word or “cannot ship” as a phrase.
2. Use the existing sum for the rule score with `revised(m)`. Record the score out of three and one new message the rule could miss.
3. Mark which input you must exclude from training, the initial message or the eventual escalation queue. Identify where to test your revision next.

<details>
<summary>Check your work</summary>

Try `return int("down" in msg.split() or "cannot ship" in msg)` inside a new rule function. It scores 3/3. That estimate is optimistic because you saw Oak while revising it. Test on a fresh account. The eventual queue leaks the answer because it is assigned after routing.
For a new failure, try “nothing prints”. This rule misses it. Keep that example for development and reserve a separate customer for the next comparison.

</details>

### 3. Advanced · Test on every branch in turn and catch a leak

Allow 40 to 60 minutes. Use only the Python standard library.

The printer service sends a larger export from four branches. It has repeats. One incident was labeled twice with different answers. The last column is a closing code that a dispatcher types when the incident is closed. Copy the data into a new file.

```python
# (account, incident, first message, urgent, closing code)
# The closing code is typed by a dispatcher when the incident is closed.
EXPORT = [
    ("Pine", 1, "printer down", 1, "P1"),
    ("Pine", 1, "printer down", 1, "P1"),
    ("Pine", 5, "cannot ship labels", 1, "P1"),
    ("Pine", 6, "ink empty cannot ship", 1, "P1"),
    ("Pine", 7, "invoice copy", 0, "P3"),
    ("Pine", 8, "paper order", 0, "P3"),
    ("Pine", 22, "address change", 0, "P3"),
    ("Oak", 2, "cannot ship", 1, "P1"),
    ("Oak", 2, "cannot ship", 1, "P1"),
    ("Oak", 3, "download form", 0, "P3"),
    ("Oak", 4, "ink price", 0, "P3"),
    ("Oak", 9, "label printer down", 1, "P1"),
    ("Oak", 10, "order paper", 0, "P3"),
    ("Oak", 23, "billing address", 0, "P3"),
    ("Elm", 11, "printer down since morning", 1, "P1"),
    ("Elm", 12, "cannot print labels", 1, "P1"),
    ("Elm", 13, "price list", 0, "P3"),
    ("Elm", 14, "invoice question", 0, "P3"),
    ("Elm", 14, "invoice question", 1, "P1"),
    ("Elm", 15, "download driver", 0, "P3"),
    ("Elm", 24, "paper price", 0, "P3"),
    ("Ash", 16, "line stopped at dock", 1, "P1"),
    ("Ash", 17, "dispatch blocked", 1, "P1"),
    ("Ash", 18, "toner quote", 0, "P3"),
    ("Ash", 19, "copy of invoice", 0, "P3"),
    ("Ash", 20, "packing bench offline", 1, "P1"),
    ("Ash", 21, "paper order", 0, "P3"),
    ("Ash", 25, "billing question", 0, "P3"),
]
```

Build these four parts.

1. **Clean.** Keep one row per incident. If two rows for the same incident disagree in any field, set that incident aside for a person to relabel and leave it out of every count. Print how many rows came in, how many incidents you kept and which ones you set aside.
2. **Rotate the held-out branch.** For each account in turn, train the word-points model from the worked example on the other three accounts and test it on the one you held back. The production constraint is that the company will open more branches, so one lucky branch proves nothing.
3. **Compare four approaches per branch.** Score the “down” rule, a do-nothing rule that always answers routine, the trained model, and a rule that reads only the closing code and answers urgent for `P1`. For each, print the number correct, the misses and the false alarms. Then print the totals over all branches.
4. **Decide.** Write three sentences. Which approach would you take forward, which branch worries you and why, and which approach must be thrown out however well it scores?

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `seen, conflicts = {}, set()` | An empty dictionary and an empty set |
| `seen.setdefault(key, ...)` | Store the value only if the key is not there yet, so the first copy of an incident is the one kept |
| `{k: v for k, v in seen.items() if k not in conflicts}` | Copy the dictionary without the incidents that were set aside |
| `pairs = list(pairs)` | The pairs arrive one at a time and can be read only once. A list lets the function read them three times |
| `sorted({account for account, _ in incidents})` | Collect each account name once, then sort the names |
| `[v for (account, _), v in incidents.items() if account != held_out]` | A list of the incidents from every branch except the one held back |
| `{name:<15}` | Inside f-string braces, pad the text with spaces to 15 characters so the columns line up |
| `totals[name][i] += value` | Find the list for that approach and add to its item at position `i` |

```python
def clean(export):
    """Keep one row per incident. Set aside incidents whose copies disagree."""
    seen, conflicts = {}, set()
    for account, incident, message, urgent, code in export:
        key = (account, incident)
        if key in seen and seen[key] != (message, urgent, code):
            conflicts.add(key)
        seen.setdefault(key, (message, urgent, code))
    return {k: v for k, v in seen.items() if k not in conflicts}, sorted(conflicts)


def train(incidents):
    score = {}
    for message, urgent, _ in incidents:
        for word in message.split():
            score[word] = score.get(word, 0) + (1 if urgent else -1)
    return score


def predict(score, message):
    return int(sum(score.get(word, 0) for word in message.split()) > 0)


def rule(message):
    return int("down" in message)


def tally(pairs):
    """pairs holds (prediction, label). Return correct, misses, false alarms."""
    pairs = list(pairs)
    return (sum(p == y for p, y in pairs),
            sum(p == 0 and y == 1 for p, y in pairs),
            sum(p == 1 and y == 0 for p, y in pairs))


incidents, conflicts = clean(EXPORT)
print("rows", len(EXPORT), "incidents kept", len(incidents), "set aside", conflicts)

accounts = sorted({account for account, _ in incidents})
totals = {"rule": [0, 0, 0], "always routine": [0, 0, 0],
          "model": [0, 0, 0], "leak": [0, 0, 0]}
for held_out in accounts:
    fit = [v for (account, _), v in incidents.items() if account != held_out]
    check = [v for (account, _), v in incidents.items() if account == held_out]
    assert len(fit) + len(check) == len(incidents)
    score = train(fit)
    results = {
        "rule": tally((rule(m), y) for m, y, _ in check),
        "always routine": tally((0, y) for m, y, _ in check),
        "model": tally((predict(score, m), y) for m, y, _ in check),
        "leak": tally((int(code == "P1"), y) for m, y, code in check),
    }
    urgent = sum(y for _, y, _ in check)
    print(f"{held_out}: {len(check)} incidents, {urgent} urgent")
    for name, (correct, misses, alarms) in results.items():
        print(f"  {name:<15} correct {correct}  misses {misses}  false alarms {alarms}")
        for i, value in enumerate((correct, misses, alarms)):
            totals[name][i] += value

print("pooled over", len(incidents), "incidents")
for name, (correct, misses, alarms) in totals.items():
    print(f"  {name:<15} correct {correct}  misses {misses}  false alarms {alarms}")

assert conflicts == [("Elm", 14)]
assert totals["leak"][0] == len(incidents)
assert totals["always routine"][2] == 0
```

```text
rows 28 incidents kept 24 set aside [('Elm', 14)]
Ash: 7 incidents, 3 urgent
  rule            correct 4  misses 3  false alarms 0
  always routine  correct 4  misses 3  false alarms 0
  model           correct 4  misses 3  false alarms 0
  leak            correct 7  misses 0  false alarms 0
Elm: 5 incidents, 2 urgent
  rule            correct 3  misses 1  false alarms 1
  always routine  correct 3  misses 2  false alarms 0
  model           correct 5  misses 0  false alarms 0
  leak            correct 5  misses 0  false alarms 0
Oak: 6 incidents, 2 urgent
  rule            correct 4  misses 1  false alarms 1
  always routine  correct 4  misses 2  false alarms 0
  model           correct 6  misses 0  false alarms 0
  leak            correct 6  misses 0  false alarms 0
Pine: 6 incidents, 3 urgent
  rule            correct 4  misses 2  false alarms 0
  always routine  correct 3  misses 3  false alarms 0
  model           correct 6  misses 0  false alarms 0
  leak            correct 6  misses 0  false alarms 0
pooled over 24 incidents
  rule            correct 15  misses 7  false alarms 2
  always routine  correct 14  misses 10  false alarms 0
  model           correct 21  misses 3  false alarms 0
  leak            correct 24  misses 0  false alarms 0
```

A correct result has these features.

- **Clean.** 28 rows become 24 incidents. Pine 1 and Oak 2 collapse. Elm 14 is set aside because its two rows carry different labels. If you kept it, you chose a label by accident of row order.
- **Do-nothing rule.** It is right on 14 of 24 without reading a word, and it misses all 10 urgent incidents. Any accuracy number has to be read next to this one.
- **Model, pooled.** 21 of 24 looks strong. The “ink price” false alarm from the worked example is gone, because Elm’s “price list” and “paper price” taught the model that “price” is routine. More varied training data fixed it.
- **Model, per branch.** All three misses are at Ash. Ash staff write “line stopped”, “blocked” and “offline”, and none of those words appears at the other branches. At Ash the model does no better than answering routine every time. The pooled total hides this, and it is exactly the case the support lead asked about.
- **Leak.** The closing code scores 24 of 24. Throw it out. A dispatcher types it when the incident is closed, long after the routing decision.
- **Decision.** Take the model forward to a silent trial next to the current rule, since it missed nothing and raised no false alarm at three branches. Before any live use, collect labeled messages from Ash and from one more new branch, retrain and repeat the rotation.

A reviewer would also ask how many incidents sit behind each line. Seven incidents at Ash is thin evidence in either direction.

</details>

## Quiz

1. What split best tests a first deployment at a new branch?
   - A. Randomly reserve requests from every branch.
   - B. Reserve an entire unseen branch.
   - C. Reserve the last hour of a familiar branch.

2. One branch contributed 80 of 100 incidents. What would show whether performance transfers across branches?
   - A. Report each held-out branch separately with its incident count.
   - B. Give every message equal weight and pool the results.
   - C. Repeat the test on the largest branch to reduce noise.

3. You change a rule after seeing every test error. What evidence should you seek next?
   - A. A random reordering of those errors
   - B. The revised score on the same errors
   - C. A score on previously unseen cases

<details>
<summary>Answers and explanations</summary>

1. **B** — A new branch may have its own language and practices. A group split tests that change.
2. **A** — A pooled result can hide failures at smaller branches. Counts also show which estimates have little evidence.
3. **C** — The old test influenced the rule, so the new score on those cases can be optimistic.

</details>

## Interview

**Two minutes.** Would you deploy the classifier after the comparison? What if one branch supplied most rows? Score one point for each item.

- Explain the duplicate risk.
- Name the downstream field.
- Request another held-out account and a count of missed outages.

## Handoff

Tell dispatch that the original rule caught fewer cases correctly here. Have the evaluation owner compare missed outages across fresh branches before changing the queue.

Say what the result does not show. Three Oak incidents cannot separate skill from luck, and the classifier raised a false alarm on a word it met once. The support lead owns the decision to change the queue. The evaluation owner owns the next comparison and reports misses and false alarms per branch.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The data is larger and messier.** A real project starts with thousands of labeled messages and an argument about the labels. Two dispatchers will disagree on some messages, as the Elm 14 rows did in the Advanced exercise. Teams measure that disagreement first, because a model learns from the labels it is given, mistakes included.

**Urgent cases are rare.** If 2% of messages are urgent, “always routine” is 98% accurate. Teams stop quoting accuracy and count misses and false alarms, as you did. [EVA-01](../EVA-01/README.md) gives those counts their standard names and turns them into rates.

**The tools do the splitting for you, if you ask.** Most teams doing this kind of work in Python use [scikit-learn](https://scikit-learn.org/stable/), a free library. Four of its parts map directly onto this lesson.

| What you did by hand | scikit-learn name | What it does |
| --- | --- | --- |
| The do-nothing baseline | `DummyClassifier` | Predicts the most frequent label. Its [reference page](https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyClassifier.html) presents it as a baseline for judging other classifiers |
| Holding back whole accounts | `GroupKFold` | Rotates the held-out groups so that no group is ever on both sides, as the [cross-validation guide](https://scikit-learn.org/stable/modules/cross_validation.html) describes |
| Train on the past, test on the future | `TimeSeriesSplit` | Makes every test fold later than its training fold |
| Keeping preparation steps away from the test set | `Pipeline` | Bundles the preparation with the model so that both learn from training data only |

The last row matters more than it looks. Suppose you compute “the 500 most common words” over all the data and then split. The test set has already influenced the features. The scikit-learn [common pitfalls page](https://scikit-learn.org/stable/common_pitfalls.html) shows this kind of mistake and the fix.

**The model is often one you did not train.** On many projects today the “model” is a large language model that a provider trained, and your part is the instructions you give it. Every rule in this lesson still applies. You still need a baseline, a held-out set of the customer’s own cases and a check that the examples you put in the instructions are not also in the test. [AIM-02](../AIM-02/README.md) starts on how those models work.

**Team habits that prevent surprises.**

- Freeze the test set, give it a version and record every time someone scores against it.
- Write down, for every feature, when it is filled in and by whom.
- Run a new model silently next to the current process before it touches a live queue. The field case above does this.
- Report results per site, per language or per customer, with the number of cases behind each line.
- Keep the baseline in every report, long after the model has replaced it.

**Where this lesson’s version breaks.** Word points ignore word order, so “not down” and “down” look alike. A fixed threshold of 0 was never tuned. Ten rows cannot support any conclusion. A better model fixes the first, validation data fixes the second and only more data fixes the third. The split, the baseline and the search for leaks stay the same.

### A real case

In 2018 John Zech and colleagues asked whether a model that reads chest X-rays for signs of pneumonia would work at a hospital it had not trained on. Their [study in PLOS Medicine](https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.1002683) used 158,323 X-rays from three hospital systems.

A model trained on pooled images from two systems scored 0.931 on new images from those same two systems. On the score they used, 0.5 means guessing and 1.0 means perfect ranking. On images from the third system the same model scored 0.815.

The authors point to a shortcut. Pneumonia appeared in 34.2% of the images from one training hospital and 1.2% from the other, so knowing the hospital said a lot about the answer. A separate model trained to name the hospital was right on more than 99.9% of the images from those two. One clue was a metal marker that technicians place in the corner of the picture. Sorting the pooled images by hospital alone, without looking at any picture, scored 0.861. When the authors rebuilt the training data so that both hospitals had the same pneumonia rate, the gap at the third system was no longer significant. They also say they could not fully assess what other factors played a part.

Three things carry over to your work. The hospital played the role of the branch name here: a detail that predicts the label in your data and may mean nothing at a new site. The more honest number came from holding out an entire site, which is quiz question 1. And sorting by hospital was a baseline. A score of 0.931 looks different once you know that 0.861 needs no X-ray at all.

### Project task

Build a baseline and a small trained model on a public dataset and test them without leaking. It takes 60 to 90 minutes and needs only Python. The skills prepare you for the evaluation work in [CAP-05](../CAP-05/README.md).

Use the [SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) from the UCI Machine Learning Repository. It holds 5,574 text messages, each labeled `ham` for legitimate or `spam`. Download it yourself from that page and unzip it into a new empty folder. The data file has one message per line: the label, a tab, then the text.

1. **Build the baselines.** Load the file and lowercase each text. Print the number of rows and the number of distinct texts. Keep one copy of each distinct text. Shuffle with a fixed seed and hold back one message in five as the test set. Score two baselines on it: “always ham”, and a rule of your own that flags a message containing any of three words you choose before looking at the test set.
   *Acceptance check:* the training and test sizes add up to the number of kept messages. The “always ham” score equals the share of ham in your test set and its misses equal the number of spam messages there. A test in your program fails if any message text is on both sides.
2. **Extend it with a trained model.** Train the word-points model from this lesson on the training side only. Expect most words to have negative points, because the file holds far more ham than spam. That is why a threshold of 0 will not do. Carve a validation slice out of the training side and use it to pick the threshold that gives the fewest missed spam messages while flagging no more than 1 in 100 legitimate ones. Then score the frozen model once on the test set.
   *Acceptance check:* you can name the five words with the most points. Your output shows correct, misses and false alarms for the model and both baselines on the same test messages. The test set was scored exactly once after the threshold was fixed.
3. **Harden it.** Rerun the whole comparison without removing repeated texts (switch off the check from step 1 for this run) and count how many test messages also appear in training. Note how each score moves. Then write a five-line readout for a customer: the baseline, the model, the misses, the false alarms and one thing the test does not show.
   *Acceptance check:* your readout states the overlap count and says which run you trust. It names one limit of the data, such as the fact that researchers gathered the messages from a few specific sources, so they may not look like the customer’s traffic.

### Keep learning

- [Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course) from Google. Free and self-paced. Start with the Classification module, then Datasets, Generalization, and Overfitting. Suits a Basic reader who wants the standard vocabulary.
- [Dividing the original dataset](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) from the same course. One page on training, validation and test sets, including how a test set wears out with repeated use. Suits a Basic reader.
- [Common pitfalls and recommended practices](https://scikit-learn.org/stable/common_pitfalls.html) in the scikit-learn user guide. Read the section on data leakage for a runnable example of leaking through a preparation step. Suits an Intermediate reader.
- [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml) by Martin Zinkevich. Rule 1 says not to be afraid to launch without machine learning, and the next few rules explain why simple rules and measurement come first. Suits an Intermediate reader.
- [Leakage and the Reproducibility Crisis in ML-based Science](https://reproducible.cs.princeton.edu/) by Sayash Kapoor and Arvind Narayanan. A survey of leakage errors across research fields, with a list of the forms leakage takes. Suits an Advanced reader.

## Sources

- [scikit-learn pitfalls](https://github.com/scikit-learn/scikit-learn/blob/main/doc/common_pitfalls.rst) explains how unavailable features and preprocessing can leak test information.
- [Group cross-validation](https://github.com/scikit-learn/scikit-learn/blob/d7914e80432c3d0ae44911ab67b4aeb0e3c2d391/doc/modules/cross_validation.rst#L658-L666) shows how to reserve all records of a group together.
- [scikit-learn decision thresholds](https://github.com/scikit-learn/scikit-learn/blob/d7914e80432c3d0ae44911ab67b4aeb0e3c2d391/doc/modules/classification_threshold.rst#L9-L29) separates a model’s prediction score from the decision to take action.
- [Zech and others, PLOS Medicine, 2018](https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.1002683) supplies every figure in the real case: the image counts, the internal and external scores, the pneumonia rates and the score from sorting by hospital.
- [Dividing the original dataset](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) supports the three separate jobs of training, validation and test data and the warning about repeats.
- [SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) states the size and labels of the dataset used in the project task.

---

[Models and prompts](../../topics/AIM.md) · [Tokens, attention and generation →](../AIM-02/README.md)
