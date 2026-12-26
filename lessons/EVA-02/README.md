# EVA-02 · Representative evaluation sets

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 2 of 7

**45 minutes** · Intermediate · Builds on [EVA-01](../EVA-01/README.md), [AIM-01](../AIM-01/README.md)

**Goal.** Create a small labeled test set that covers routine, rare and ambiguous requests and record how you settled disagreements.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

EVA-01 gave you a labeled file and asked you to score two routers. This lesson is about where such a file comes from. Every company, message and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). The examples need Python 3.10 or later and run offline.

**You should be able to**

- Count misses and false alarms from a table of labels and predictions, and say what recall is. [EVA-01](../EVA-01/README.md#how-it-works) teaches this.
- Explain why some labeled examples are kept out of development, and what data leakage is. [AIM-01](../AIM-01/README.md#how-it-works) teaches both.
- Multiply two decimals and turn a count into a percentage. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) at Math is Fun is enough.
- Read a short Python program that uses lists, tuples and sets. Sections 5.1 to 5.4 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) cover them.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Label.** The answer a person has checked for one case. Taught in [AIM-01](../AIM-01/README.md).
- **Evaluation set.** A collection of cases, each with a label, that you use to score a system. New in this lesson.
- **Held-out set.** Labeled cases kept away from everyone who builds or tunes the system. AIM-01 calls it the test set. Taught in [AIM-01](../AIM-01/README.md).
- **Labeling guide.** Written rules that tell every reviewer how to choose a label, including what to do when a case is unclear. New in this lesson.
- **Agreement.** The share of cases on which two reviewers, working separately, chose the same label. New in this lesson.
- **Cohen’s kappa.** Agreement with the part that luck would produce taken out. It is 1 for perfect agreement and 0 when the reviewers agree no more often than luck would give. New in this lesson.
- **Adjudication.** Settling a disagreement by going back to the guide, and writing down the reason. New in this lesson.
- **Weighting.** Giving each group of cases the influence it has in real traffic when you combine their results. New in this lesson.

**Ready check**

<details>
<summary>1. In EVA-01 the candidate router scored 11 out of 12 and was still held. Why?</summary>

It missed urgent ticket T09, so its urgent recall was 3/4. The rule agreed in advance required every urgent ticket to be caught. If that felt unfamiliar, reread the [worked example in EVA-01](../EVA-01/README.md#worked-example).

</details>

<details>
<summary>2. In AIM-01 a whole account was kept out of training. What goes wrong if you tune a system on the same cases you later test it on?</summary>

The score flatters the system. It may have learned those cases without getting better at new ones. That is why a test set stays untouched until the end. If you missed it, reread [How it works in AIM-01](../AIM-01/README.md#how-it-works).

</details>

**Pick your path.** New to building test sets: read in order. Have labeled data with a second reviewer before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

An evaluation set is a collection of cases with expected outcomes. A **held-out** set stays separate while the team develops the solution. A **labeling guide** tells different reviewers how to assign the same categories consistently.

A parking team marks “gate stuck open” as a fault. One reviewer also marks “gate opens slowly” as a fault while another considers it normal. Timing the gate and agreeing on a threshold gives reviewers a shared rule for future cases.

A score can only be as trustworthy as the set behind it. A set can mislead you in three ways, and each has its own repair.

| What is wrong with the set | What the score then tells you | The repair in this lesson |
| --- | --- | --- |
| It holds only common, easy cases | How the system does on easy cases | Choose cases on purpose, including rare and unclear ones |
| Two people would label the same case differently | Partly the system, partly the reviewer’s mood | Write a labeling guide and measure **agreement** |
| The team has been tuning against it | How well the system fits these cases | Keep a held-out set and freeze it |

Think of a driving test. An examiner who only tests driving in an empty car park learns little. Two examiners who disagree about what counts as a fault leave the result to luck. A learner who has practised the exact test route may pass without being able to drive anywhere else. A good test covers the hard parts, uses a marking sheet and keeps the route unseen.

A customer cares because they will act on the score. If the set is weak, a high score sends an unsafe system to more users, or a low score kills a useful one.

## Scenario

A parcel company reports nearly perfect accuracy when sorting requests by urgency. Most examples ask for tracking updates. A missed medicine delivery can be urgent. Build a small evaluation set that makes the team confront rare and unclear requests.

The support manager puts it this way: “The vendor’s report says 98%. Last month a customer waited two days for insulin because the message sat in the normal queue. I want a test I can believe, and I want to know what happens when a message is unclear.”

You have one afternoon and two support agents with an hour each. Success is a small set of cases that both agents would label the same way, a record of every case they disputed, and a part of the set the vendor has never seen.

### How it works

Building the set takes seven steps. Each one leaves something you can show the customer.

```mermaid
flowchart TD
    A[Decide what one case is] --> B[Choose routine, rare and unclear cases]
    B --> C[Write the labeling guide]
    C --> D[Reviewer one labels alone]
    C --> E[Reviewer two labels alone]
    D --> F[Measure agreement]
    E --> F
    F --> G[Settle differences and record reasons]
    G --> H[Split and freeze version one]
```

The diagram reads from top to bottom. You decide what one case is, choose cases of three kinds and write the labeling guide. Two reviewers then label the same cases separately. You measure how often they agreed, settle each difference against the guide with a written reason, and finally split the cases and freeze the first version.

#### Step 1. Decide what one case is

A customer may send three messages about one parcel. Count them as three cases and one parcel gets three votes. Worse, one message can land in the development part and its near-copy in the held-out part. The system then sees a hint of the test. Treat all messages about one incident as one case, or at least keep them on the same side of every split. AIM-01 did the same thing with accounts.

Give reviewers only what would have been known when the decision had to be made. A reviewer who can see that the parcel was later reported as an emergency is no longer judging the first message.

#### Step 2. Choose cases on purpose

Suppose 2 in every 100 requests concern medicine. Draw 10 requests at random. The chance that one draw is not about medicine is 0.98. The chance that all ten are not is 0.98 multiplied by itself ten times, about 0.82. So four times out of five, a random sample of ten contains no medicine request, and the test never touches the case the manager worries about.

So you choose cases of three kinds.

- **Routine** cases, such as tracking questions. They show the system still handles the everyday work.
- **Rare** cases with a high cost, such as a customer with no insulin left.
- **Unclear** cases, where missing information could change the answer, such as medicine with no date.

Adding extra rare cases has a price. The set no longer has the same mix as live traffic, so its overall error rate is not the rate the live queue will see. The [field case](#field-case) shows how to correct for that.

#### Step 3. Write the labeling guide

A label is only useful if another person would have chosen it too. The guide is what makes that likely. This lesson uses three labels.

| Label | Meaning | Assign it when | Do not assign it when |
| --- | --- | --- | --- |
| N | Routine | The request has no health or safety impact | The message mentions medicine or medical equipment |
| U | Urgent | The message states an immediate safety or medical impact, such as no doses left | The only signal is the word “urgent” |
| Q | Question needed | Missing information could change the urgency, such as medicine with no deadline | The message already states when the item is needed |

An urgent keyword alone is not enough for U. The guide also says what a reviewer may look at and what to do when unsure. Here the rule for doubt is Q, so that a person asks the customer.

#### Step 4. Two reviewers label alone

Give the same cases and the same guide to two people. They must not see each other’s labels, and they must not see what any system predicted. A reviewer who sees the model’s answer tends to drift toward it, and then agreement measures the model’s influence.

#### Step 5. Measure agreement

**Agreement** is the share of cases where both reviewers chose the same label before any discussion. Two disagreements in ten cases mean eight matches, or 80% agreement.

One number is not enough, for the same reason accuracy was not enough in EVA-01. Routine cases are easy to agree on and there are many of them. Count agreement again on the rare and unclear cases alone.

Some agreement also happens by luck. If both reviewers label almost everything N, they will match most of the time even if neither reads the messages. **Cohen’s kappa** removes that share. The worked example computes it step by step. Read it like this.

| Kappa | Plain reading |
| --- | --- |
| 1 | The reviewers agreed on every case |
| Between 0 and 1 | They agreed more often than luck would give. The closer to 1, the more |
| 0 | They agreed exactly as often as luck would give |
| Below 0 | They agreed less often than luck would give. Check whether they read the guide the same way |

#### Step 6. Settle differences against the guide

For each disagreement, a named person decides using the guide and writes the reason. This is **adjudication**. Do it before anyone looks at the system’s predictions, so that the final labels cannot lean toward them. Keep both original labels. They are your evidence of how clear the guide was.

If the disagreements cluster around one boundary, such as missing deadlines, the guide is unclear there. Revise the rule and have the reviewers apply it independently to fresh cases. A unanimous decision after discussion cannot measure how clear the original guide was, because the discussion did the work.

#### Step 7. Split and freeze

Divide the settled cases into a development part, which the team may study, and a **held-out** part, which they may not. Check that related cases are on the same side and that every label appears in the held-out part. Then freeze it: give it a version name, record which guide produced it and restrict who can open it.

A frozen set gets used up. Each time the team sees a held-out score and changes something in response, a little information about those cases leaks into the system. Plan to collect fresh cases for later versions.

## Worked example

Ten messages from the parcel company follow. They deliberately include extra rare and unclear cases, so their proportions do not estimate live traffic. Before you read the labels, give each message an N, U or Q yourself, and write your rule for “medicine” with no deadline.

| Case | Message | Reviewer one | Reviewer two | Same? |
| --- | --- | --- | --- | --- |
| 1 | track parcel | N | N | Yes |
| 2 | wrong color | N | N | Yes |
| 3 | send receipt | N | N | Yes |
| 4 | update address | N | N | Yes |
| 5 | replacement box | N | N | Yes |
| 6 | delivery date | N | N | Yes |
| 7 | no insulin left today | U | U | Yes |
| 8 | medicine, no deadline stated | U | Q | No |
| 9 | last dose gone | U | N | No |
| 10 | urgent, no details | Q | Q | Yes |

```mermaid
sequenceDiagram
    participant L as Evaluation lead
    participant A as Reviewer one
    participant B as Reviewer two
    participant S as Support manager
    L->>A: Ten cases and the guide
    L->>B: The same ten cases and guide
    A-->>L: Labels NNNNNNUUUQ
    B-->>L: Labels NNNNNNUQNQ
    L->>S: Cases 8 and 9 with both labels
    S-->>L: Q for case 8 and U for case 9 with reasons
```

The diagram shows who sees what. The evaluation lead sends the ten cases and the guide to each reviewer separately. Each returns ten labels without seeing the other’s. The lead sends only the two disputed cases, with both labels, to the support manager, who returns a decision and a reason for each.

1. **Count the matches.** Eight of the ten rows say Yes. Agreement is 8/10, or 80%.

2. **Count again by kind of case.** Cases 1 to 6 are routine and the reviewers agreed on all six. Cases 7 to 10 are the rare and unclear ones. They agreed on two of four, which is 50%. The 80% figure was carried by the easy cases.

3. **Lay the labels out as a table.** Each cell counts the cases where reviewer one chose the row label and reviewer two chose the column label. Matches sit on the diagonal from top left to bottom right.

| | Reviewer two: N | Reviewer two: U | Reviewer two: Q | Total |
| --- | --- | --- | --- | --- |
| Reviewer one: N | 6 | 0 | 0 | 6 |
| Reviewer one: U | 1 | 1 | 1 | 3 |
| Reviewer one: Q | 0 | 0 | 1 | 1 |
| Total | 7 | 1 | 2 | 10 |

The diagonal holds 6 + 1 + 1 = 8 matches. The middle row is the interesting one. Reviewer one called three cases urgent, and reviewer two gave those same three cases three different labels.

4. **Work out how much agreement luck would give.** Reviewer one used N on 6 of 10 cases, and reviewer two on 7 of 10. Suppose each had handed out labels at those rates without reading. To find how often two unrelated choices coincide, multiply their shares, as the EVA-01 field case did with two catches in a row. Both would say N on 0.6 × 0.7 = 0.42 of the cases. For U it is 0.3 × 0.1 = 0.03. For Q it is 0.1 × 0.2 = 0.02. Add them: 0.42 + 0.03 + 0.02 = 0.47. Luck alone would give 47% agreement.

5. **Compute kappa.** Kappa compares what the reviewers achieved beyond luck with the most they could have achieved beyond luck.

   - Achieved beyond luck: 0.80 − 0.47 = 0.33.
   - Possible beyond luck: 1 − 0.47 = 0.53.
   - Kappa: 0.33 ÷ 0.53 = 0.62.

   In plain words, the reviewers closed about 62% of the gap between luck and perfect agreement. That is real agreement and well short of complete. With three labels and most cases routine, an 80% match rate was less impressive than it sounded.

6. **Do not lean on kappa from ten cases.** If reviewer two had also called case 9 urgent, agreement would be 9/10 and kappa would jump to 0.82. One label moved it by 0.20. On a set this small, use kappa as a prompt to go and read the disagreements. Ten cases are too few to grade the guide.

7. **Settle the two differences.** For case 8 the reviewers chose U and Q. The message says nothing about when the medicine is needed, so the person settling the case chooses Q under the guide. For case 9 they chose U and N. “Last dose gone” states an immediate need, so U wins. Record both original labels and the reason for each decision.

8. **Split and freeze.** Hold out cases 2, 7 and 10 as test version one. The other seven are for development. Check two things. No case is on both sides. The held-out part contains an N, a U and a Q, so each label can be tested.

Both disagreements involve medicine and a missing or implied deadline. The guide needs a sharper rule there, and the next batch of cases should come from that boundary.

The program repeats the count. It prints the cases where the two label strings differ, then the agreement, the luck share and kappa, then the held-out cases with their final labels. Its assertions fail if you resolve an undisputed case, if a case sits on both sides of the split or if a label is missing from the held-out part.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `first.count("N")` | How many times `N` appears in the text |
| `zip(first, second, strict=True)` | Pair the first letters, then the second letters and so on. `strict=True` stops with an error if the lengths differ |
| `[i for i, (a, b) in enumerate(...) if a != b]` | Number the pairs from 1 and keep the numbers where the two letters differ |
| `sum(... for x in "NUQ")` | Work out the expression for each of the three letters and add the answers |
| `n ** 2` | `n` multiplied by itself |
| `sorted(resolved)` | The keys of the dictionary as a list, in order |
| `resolved.get(i, first[i-1])` | The settled label for case `i`, or the first reviewer’s label when the case was not disputed. Positions count from 0, so case 1 is at position 0 |
| `tuple(... for ...)` | Build a tuple with a loop. Unlike a list, a tuple cannot be changed later |
| `{2, 7, 10}` and `r[0] in {2, 7, 10}` | A **set**, a collection that holds each item once, and a test for whether an item is in it |
| `{r[2] for r in held_out}` | Build a set of the labels that appear |
| `set(dev).isdisjoint(held_out)` | True when the two collections share nothing |
| `f"kappa {kappa:.2f}"` | Text with the value filled in, shown with two decimals |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py EVA-02`.

<!-- run-example -->
```python
cases = ["track parcel", "wrong color", "send receipt", "update address",
         "replacement box", "delivery date", "no insulin left today",
         "medicine, no deadline stated", "last dose gone", "urgent, no details"]
first =  "NNNNNNUUUQ"
second = "NNNNNNUQNQ"
differences = [i for i, (a, b) in enumerate(zip(first, second, strict=True), 1)
               if a != b]
matches = len(cases) - len(differences)
chance = sum(first.count(x) * second.count(x) for x in "NUQ") / len(cases) ** 2
kappa = (matches / len(cases) - chance) / (1 - chance)
resolved = {8: "Q", 9: "U"}
assert sorted(resolved) == differences
approved = tuple((i, text, resolved.get(i, first[i-1]))
                 for i, text in enumerate(cases, 1))
held_out = tuple(r for r in approved if r[0] in {2, 7, 10})
dev = tuple(r for r in approved if r not in held_out)
assert set(dev).isdisjoint(held_out)
assert {r[2] for r in held_out} == {"N", "U", "Q"}
print("disagreements", differences)
print(f"agreement {matches}/{len(cases)} chance {chance:.2f} kappa {kappa:.2f}")
print("test v1", [(r[0], r[2]) for r in held_out])
```
```text
disagreements [8, 9]
agreement 8/10 chance 0.47 kappa 0.62
test v1 [(2, 'N'), (7, 'U'), (10, 'Q')]
```

</details>

> [!NOTE]
> These are synthetic delivery labels for this exercise. Whether a real message about medicine is an emergency is for the customer’s own support and safety leads to decide, and their rule goes into the guide.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Drawing a small random sample and calling it the test | Four times in five, ten random requests contain no medicine case, so the dangerous failure is never tested | Add rare and unclear cases on purpose, and say that the mix is not the live mix |
| Letting reviewers see each other’s labels or the model’s prediction | Agreement looks high because people copied, and the labels lean toward the system being graded | Label separately and blind, then compare |
| Reporting 80% agreement and stopping | The easy cases hide 50% agreement on the cases that matter | Count agreement on the rare and unclear cases alone, and read every disagreement |
| Discussing until everyone agrees, then reporting 100% | The number measures the meeting, and the guide stays unclear for the next reviewer | Keep the original labels, fix the guide and re-test it on fresh cases |
| Putting two messages about one parcel on different sides of the split | The system has seen a near-copy of a test case, so the held-out score is too high | Keep each incident together on one side |

## Field case

### When a tougher test makes error rates look worse

The parcel team wants to find dangerous mistakes and estimate how much work the live queue will create. One test set can support both discussions only if you keep track of how the examples were chosen.

Consider this fictional audit. The team deliberately included extra medicine requests. Reviewers sampled randomly within each category.

| Request type | Test cases | Errors | Typical requests per 1,000 |
| --- | --- | --- | --- |
| Routine parcels | 50 | 2 | 980 |
| Medicine | 50 | 10 | 20 |

The raw test error rate is 12/100, or 12%. Medicine accounts for half the test but just 2% of typical traffic. **Weighting** gives each group the influence it has in the population you care about.

1. Routine error rate is 2/50 = 4%. Expect roughly 980 × 0.04 = 39.2 routine errors.
2. Medicine error rate is 10/50 = 20%. Expect 20 × 0.20 = 4 medicine errors.
3. Together that is about 43 errors per 1,000 if those group rates carry over.

Report the 20% medicine error separately. The overall estimate can obscure a serious safety issue and the small sample makes both rates uncertain.

**A winter shift.** Medicine requests rise to 100 per 1,000. Holding the group rates fixed, how many errors would you plan for?

<details>
<summary>Recalculate using the new mix</summary>

Expect 900 × 0.04 + 100 × 0.20 = 56 errors per 1,000. Recheck the rates on winter examples before committing staff. The requests themselves may have changed too.

</details>

## Practice

### 1. Basic · Explain a disagreement

Why might two reviewers disagree about a package containing medicine when no deadline is given?

<details>
<summary>Check your reasoning</summary>

One might assume any medicine is urgent. Another might require evidence of immediate impact. The local guide assigns Q so a person can ask for missing information.

</details>

### 2. Intermediate · Audit the test split

Allow five minutes.

1. Write short definitions of N, U and Q. Label the ten cases independently from the simulated reviewers, then compare cases 8 and 9 and record your reasoning.
2. In a scratch copy, replace case 10 in the held-out selection with case 3. Run it and identify which coverage assertion fails. Keep the assertion intact.
3. Restore coverage using a different ambiguous case. Record the revised IDs and the guide as a new test version. Keep the original split unchanged for comparison.

<details>
<summary>Check your work</summary>

The test loses Q. Choose case 8 or restore 10. In a real split, group near-duplicates and accounts together. Version the actual records and restrict access. A tuple alone cannot prevent a person from reading the answers.
One valid revision is `{2, 7, 8}`. The two sets still share no cases, and all three labels appear. A record of the change should say which version each model saw.

</details>

### 3. Advanced · Freeze a split that keeps each parcel together

Allow 45 to 60 minutes. Use only the Python standard library.

The parcel company sends 20 more messages. Two reviewers have labeled them separately. Some parcels produced two messages, and the `incident` column says which. The production constraint is the one from step 1: no parcel may appear on both sides of the split. You must also be able to prove later that nobody edited the held-out labels.

Copy this data into a new file.

```python
# id, incident, message, reviewer A, reviewer B
CASES = [
    ("C01", "P01", "where is my parcel", "N", "N"),
    ("C02", "P01", "still no parcel, any update", "N", "N"),
    ("C03", "P02", "wrong size delivered", "N", "N"),
    ("C04", "P03", "send me the receipt", "N", "N"),
    ("C05", "P04", "change the delivery address", "N", "N"),
    ("C06", "P05", "insulin delivery missed, none left", "U", "U"),
    ("C07", "P05", "following up, still no insulin", "U", "U"),
    ("C08", "P06", "medicine parcel is late", "U", "Q"),
    ("C09", "P07", "oxygen supplies run out tonight", "U", "U"),
    ("C10", "P08", "urgent, call me", "Q", "Q"),
    ("C11", "P09", "baby formula parcel missing", "Q", "N"),
    ("C12", "P10", "refund for a damaged box", "N", "N"),
    ("C13", "P11", "inhaler parcel, needed for a trip next month", "N", "Q"),
    ("C14", "P12", "courier left the parcel in the rain", "N", "N"),
    ("C15", "P13", "last dose taken this morning", "U", "U"),
    ("C16", "P13", "second message, dose now overdue", "U", "N"),
    ("C17", "P14", "need it soon", "Q", "Q"),
    ("C18", "P15", "tracking page shows an error", "N", "N"),
    ("C19", "P16", "hearing aid batteries, no date given", "Q", "Q"),
    ("C20", "P17", "reschedule to Friday", "N", "N"),
]
```

Build these parts.

1. **Agreement report.** Print the number of matches, the share luck would give and kappa. Then, for each label, print how many cases both reviewers gave it, how many at least one reviewer gave it, and the first number divided by the second. That figure shows which label the reviewers share least.
2. **Adjudication.** Write a dictionary that gives a final label and a one-line reason for each disputed case, using the guide from the lesson. If the guide does not cover a case, add a rule and give the guide a new version name. Make the program stop if the dictionary covers anything other than exactly the disputed cases.
3. **Grouped split.** Put roughly 30% of the cases in the held-out part. Move whole incidents only. Both parts must contain all three labels. The split must come out the same on every run and every machine.
4. **Freeze.** Compute a short fingerprint of the held-out IDs, incidents and final labels. A **hash function** such as SHA-256, in Python’s `hashlib`, turns any text into a fixed-length string. The same text always gives the same string, and a changed text gives a different one. That string is your fingerprint. Change one held-out label in memory and show that the fingerprint no longer matches.

Hand in the program, its output and two sentences: which label needs a clearer rule, and what the fingerprint does and does not protect against.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `sum(x == y for x, y in zip(a, b))` | Count the pairs that match, because Python adds true as 1 and false as 0 |
| `x == y == label` | True when all three are equal |
| `assert test, "message"` | Stop with that message unless the test is true |
| `{c[0]: c[1] for c in CASES}` | Build a dictionary with one entry for each case |
| `RESOLVED.get(c[0], (c[3], ""))[0]` | The final label if the case was disputed, or reviewer A’s label if it was not |
| `hashlib.sha256(text.encode()).hexdigest()[:12]` | Turn the text into bytes, make the fingerprint and keep its first 12 characters |
| `sorted(items, key=lambda p: ...)` | Sort by a value worked out for each item. `lambda p:` is a small function with no name |
| `share=0.3` in a `def` line | A default. A caller that leaves `share` out gets 0.3 |
| `while True:` and `break` | Repeat until `break` leaves the loop |
| `{case for case, owner in incident.items() if owner == p}` | The set of cases in parcel `p`. The bar and equals sign before it add them all to `held` |
| `set(final) - held` | The items of the first set that are not in the second. `&` gives the items that two sets share |
| `json.dumps(rows)` | Write the rows as one piece of text |
| `"".join(...)` | Join several texts into one with nothing between them |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |

```python
import hashlib
import json

LABELS = "NUQ"
GUIDE = "guide-v2"
RESOLVED = {  # case -> (final label, reason from the guide)
    "C08": ("Q", "medicine with no deadline: ask when it is needed"),
    "C11": ("Q", "possible infant need, no deadline: ask"),
    "C13": ("N", "deadline is stated and a month away"),
    "C16": ("U", "customer has run out of doses"),
}

a = [c[3] for c in CASES]
b = [c[4] for c in CASES]
n = len(CASES)
matches = sum(x == y for x, y in zip(a, b))
chance = sum(a.count(label) * b.count(label) for label in LABELS) / n ** 2
kappa = (matches / n - chance) / (1 - chance)
print(f"agreement {matches}/{n} chance {chance:.3f} kappa {kappa:.2f}")
for label in LABELS:
    both = sum(x == y == label for x, y in zip(a, b))
    either = sum(label in (x, y) for x, y in zip(a, b))
    print(f"  {label}: both chose it {both}, either chose it {either}, overlap {both / either:.2f}")

disagreements = [c[0] for c in CASES if c[3] != c[4]]
assert sorted(RESOLVED) == disagreements, "resolve exactly the disagreements"
final = {c[0]: RESOLVED.get(c[0], (c[3], ""))[0] for c in CASES}
incident = {c[0]: c[1] for c in CASES}


def split(salt, share=0.3):
    order = sorted(set(incident.values()),
                   key=lambda p: hashlib.sha256(f"{salt}:{p}".encode()).hexdigest())
    held = set()
    for p in order:
        if len(held) >= share * n:
            break
        held |= {case for case, owner in incident.items() if owner == p}
    return sorted(held), sorted(set(final) - held)


def covered(ids):
    return {final[i] for i in ids} == set(LABELS)


salt = 0
while True:
    held_out, dev = split(salt)
    if covered(held_out) and covered(dev):
        break
    salt += 1

assert not {incident[i] for i in held_out} & {incident[i] for i in dev}, "incident crosses the split"


def fingerprint(ids):
    rows = [[i, incident[i], final[i]] for i in sorted(ids)]
    return hashlib.sha256(json.dumps(rows).encode()).hexdigest()[:12]


manifest = {"version": "test-v1", "guide": GUIDE, "salt": salt,
            "held_out": held_out, "fingerprint": fingerprint(held_out)}
print("salt", salt, "held-out", held_out)
print("held-out labels", "".join(final[i] for i in held_out), "| dev size", len(dev))
print("fingerprint", manifest["fingerprint"])

final[held_out[0]] = "U" if final[held_out[0]] != "U" else "N"   # simulate a silent edit
print("after a silent edit, fingerprint still matches:", fingerprint(held_out) == manifest["fingerprint"])
```

```text
agreement 16/20 chance 0.385 kappa 0.67
  N: both chose it 9, either chose it 12, overlap 0.75
  U: both chose it 4, either chose it 6, overlap 0.67
  Q: both chose it 3, either chose it 6, overlap 0.50
salt 0 held-out ['C10', 'C12', 'C15', 'C16', 'C19', 'C20']
held-out labels QNUUQN | dev size 14
fingerprint e4746c7a0200
after a silent edit, fingerprint still matches: False
```

A correct result has these features.

- **Agreement.** Sixteen of twenty match, the same 80% as in the lesson. Luck would give 0.385, because reviewer A used N, U and Q on 10, 6 and 4 cases and reviewer B on 11, 4 and 5. That is (10 × 11 + 6 × 4 + 4 × 5) ÷ 400. Kappa is (0.80 − 0.385) ÷ (1 − 0.385) = 0.67.
- **Per label.** Q has the lowest overlap, 3 of 6. When either reviewer reached for Q, the other agreed only half the time. The rule for missing information is the one to sharpen.
- **Adjudication.** Four cases are disputed: C08, C11, C13 and C16. C13 shows a gap in the lesson’s guide. An inhaler is medicine, which rules out N. The date is stated, which rules out Q. Nothing is immediate, which rules out U. This solution adds a rule, that medicine with a stated date weeks away is N, and records the guide as `guide-v2` for that reason. If you settled C11 or C13 differently, your written reason lets a colleague check the decision.
- **Split.** C15 and C16 are on the same side because they share parcel P13. Both sides contain N, U and Q. Running the program twice gives the same IDs. This solution orders parcels by a hash of their ID and takes them from the top until it has enough cases. The `salt` is a number added to the text before hashing, so the program can try another order if a label is missing. A different recipe gives different IDs.
- **Freeze.** The fingerprint changes when one label changes. If your last line prints `True`, your fingerprint is not reading the labels.

The fingerprint proves that the labels are the same ones you froze. It does not stop anyone from reading them. Keeping the held-out file where the build team cannot open it is a separate control. A reviewer would also ask where the guide version is stored and who may approve test version two.

</details>

## Quiz

1. A team revises a prompt each week using the same 100 test cases. Which result best estimates performance on new requests?
   - A. The best score observed on those 100 cases
   - B. The final score after shuffling those cases
   - C. A score on fresh independent cases collected under the same labeling rules

2. Why include extra rare cases in a safety check?
   - A. To increase the number of times reviewers agree
   - B. To exercise behavior that a small random sample might miss
   - C. To estimate the exact live frequency of those cases

3. Who should see the model predictions before resolving reviewer disagreements in this exercise?
   - A. The first reviewer only
   - B. Neither reviewer
   - C. Both reviewers

<details>
<summary>Answers and explanations</summary>

1. **C** — Repeated test feedback influences the prompt. A fresh evaluation must also exclude duplicates of the development cases.
2. **B** — Extra coverage helps find failures. Estimating live rates requires a representative sample or suitable weighting.
3. **B** — Reviewers should use the guide independently of the system they are grading.

</details>

## Interview

**Two minutes.** Why does eight out of ten agreement need investigation? Score one point for each item.

- Name both disagreements.
- Separate review consistency from correctness.
- Request a traffic-weighted validation set.

## Handoff

The support lead should approve the ambiguity rule. Keep version one untouched during development and obtain fresh examples for later revisions.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

The lesson used ten cases, two reviewers and one afternoon. A real project keeps the seven steps and changes the scale.

| | In this lesson | On a real project |
| --- | --- | --- |
| Cases | Ten, written by hand | Hundreds or thousands, drawn from real requests after privacy approval and redaction |
| Reviewers | Two | Two or more per case for a sample, one for the rest, with an expert for disputes |
| Agreement | Counted by hand | Computed per label and tracked for every guide version |

**Where cases come from.** Real requests are best, after the data owner’s approval and redaction. Teams fill gaps with generated examples. The [Azure sample evaluation guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) generates question and answer pairs from the documents, suggests at least 200, and tells you to review them and remove any that do not look like realistic user input.

**Splitting with tools.** scikit-learn, an open-source Python library, has ready-made splitters. `GroupShuffleSplit` keeps every member of a group, such as an incident or an account, on one side. `StratifiedShuffleSplit` keeps the share of each label about the same on both sides. Its [cross-validation guide](https://scikit-learn.org/stable/modules/cross_validation.html#group-shuffle-split) describes both.

**Measuring agreement with tools.** The same library has `cohen_kappa_score`. Its [user guide](https://scikit-learn.org/stable/modules/model_evaluation.html#cohen-s-kappa) says the measure is meant for comparing labelings by different human annotators, that scores above 0.8 are generally considered good agreement and that zero or lower means no agreement. It handles two reviewers only. A kappa of 0.62 on ten cases and 0.62 on a thousand are very different amounts of evidence.

**Labeling tools.** A spreadsheet with hidden columns is enough for a hundred cases. Larger sets need a labeling tool. [Label Studio](https://github.com/HumanSignal/label-studio) is an open-source one for text, images, audio and other data, and it exports the labels for scoring.

**Test sets wear out, and new ones are harder than you expect.** Google’s [Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) says test sets and validation sets “wear out” with repeated use. In 2019 Recht and colleagues [built new test sets](https://arxiv.org/abs/1902.10811) for two famous image benchmarks by closely following the original recipes. Accuracy fell by 3% to 15% on one and 11% to 14% on the other. The authors did not find that years of reuse had caused the drop. They attributed it to the new images being slightly harder, and models that scored higher on the old test still scored higher on the new one. So a lower score on a fresh set does not prove that your system got worse. Compare two versions of a system on the same frozen set.

This diagram shows the states a test set passes through.

```mermaid
stateDiagram-v2
    [*] --> Drafted
    Drafted --> Labeled: Two reviewers finish alone
    Labeled --> Settled: Disputes resolved with reasons
    Settled --> Frozen: Version and guide recorded
    Frozen --> Frozen: Scored without changes
    Frozen --> Retired: Team has tuned against it
    Frozen --> Corrected: Label error confirmed
    Corrected --> Frozen: New version number
    Retired --> [*]
```

A set is Drafted when the cases are chosen, Labeled when two reviewers have finished separately, Settled when every dispute has a recorded reason and Frozen when the version and guide are recorded. A frozen set can be scored many times. If a label proves wrong, the set is Corrected and frozen again under a new version number. Once the team has tuned against it, it is Retired.

**Team habits that prevent surprises.**

- Store the guide next to the labels and give both a version.
- Keep every original label, the final label and the reason. Disagreements are data about the guide.
- When a production failure appears, add it to the development part and write a new case like it for the next held-out version.
- Write down every time the held-out set is scored and what changed afterward.

**Where this lesson’s version breaks.** Ten cases cannot support a rate. Two reviewers from the same team share blind spots. Agreement shows that reviewers are consistent, and two people can be consistently wrong, so an expert should spot-check the settled labels. [EVA-06](../EVA-06/README.md) covers how many cases you need before a rate means something.

### A real case

Machine learning researchers compare models on public benchmark test sets. In 2021 Curtis Northcutt, Anish Athalye and Jonas Mueller checked the labels in those sets. Their paper, [Pervasive Label Errors in Test Sets Destabilize Machine Learning Benchmarks](https://arxiv.org/abs/2103.14749), examined the test sets of ten widely used image, text and audio datasets. An algorithm flagged labels that looked suspicious, and human reviewers then checked the flagged items through crowdsourcing. On average, 51% of the flagged items really were mislabeled.

They estimated that at least 3.3% of test labels were wrong on average across the ten sets, and at least 6% in the validation set of ImageNet. The errors can be browsed at [labelerrors.com](https://labelerrors.com/), and the corrected labels are in the [cleanlab/label-errors](https://github.com/cleanlab/label-errors) repository.

The finding that matters most for this lesson is about decisions. The authors showed that wrong test labels can change which model looks better. On ImageNet with corrected labels, a smaller model called ResNet-18 outperforms the larger ResNet-50 once the share of originally mislabeled test examples rises by just 6%. A team that chooses by the uncorrected score could pick the wrong model for its own data, if that data has more labeling mistakes than the benchmark.

Take three things from it. A label in a test set is a claim made by a person, and it deserves checking like any other. A second review found problems that ordinary use had not. And a modest rise in the share of bad labels can reverse a comparison between two systems.

### Project task

Build a labeled test set of your own. Allow 90 to 120 minutes, plus a second person for 20 minutes. You need Python and a spreadsheet or text editor.

A fictional chain of veterinary clinics, Ottershaw Vets, wants to sort messages from pet owners into three queues: routine, emergency and “ask a question first”. The practice manager says, “A vendor tells me their sorter is 97% accurate. I do not know what it was tested on.” You may invent every detail.

1. **Build the basic version.** Write 40 messages into `messages.csv` with an ID and an `incident` column. Include about 24 routine messages, 8 emergencies and 8 unclear ones, and let four incidents have two messages each. Write a one-page labeling guide with a definition, two examples and one “do not use when” for each label, plus a rule for doubt. Label every message yourself in a column called `a`. Ask a second person to label them in a separate copy using only the guide. If nobody is available, label them again yourself a day later with the first column hidden.
   **Check.** The two label columns were filled without sight of each other. Every label appears at least six times in column `a`.
2. **Extend it.** Write `agreement.py` to print overall agreement, agreement on the non-routine cases, the share luck would give and kappa. Settle each disagreement with a reason. Change the guide where the disagreements cluster, write ten fresh messages near that boundary and have both reviewers label them with the new guide.
   **Check.** Your script’s kappa matches a hand calculation from the three-by-three table to two decimal places. Every disputed case has both original labels, a final label and a reason. You can state whether agreement near the boundary improved, with counts.
3. **Harden it.** Split by incident into development and held-out parts with every label on both sides. Write a manifest with the version, the guide version, the held-out IDs and a fingerprint. Add tests that fail when an incident crosses the split or when a held-out label changes. Finally, invent a live traffic mix, such as 90% routine, 4% emergency and 6% unclear, and compute a weighted error estimate for a made-up system that gets 2 of 24 routine, 3 of 8 emergency and 2 of 8 unclear cases wrong.
   **Check.** `python -m unittest` passes. Editing one held-out label makes a test fail. Your weighted estimate differs from the raw error rate, and you can explain why. With the example numbers the raw rate is 7/40, or 17.5%, and the weighted estimate is 10.5%.

Keep the guide, the manifest and the agreement report. The second portfolio project, [CAP-02](../CAP-02/README.md), asks you to show quality results, and its reviewer will ask where your test cases came from.

### Keep learning

- [Datasets: Dividing the original dataset](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) in Google’s Machine Learning Crash Course. Read it for the difference between training, validation and test sets and for what makes a good test set. Suits a Basic reader.
- [Cohen’s kappa](https://scikit-learn.org/stable/modules/model_evaluation.html#cohen-s-kappa) in the scikit-learn user guide. A short section with a six-item example you can check by hand using this lesson’s method. Suits an Intermediate reader.
- [Your AI Product Needs Evals](https://hamel.dev/blog/posts/evals/) by Hamel Husain, published in March 2024. Read the case study for how a team building an assistant on a language model grew its test cases from real failures. Suits an Intermediate reader.
- [Label Studio](https://github.com/HumanSignal/label-studio). Install it and label your project task’s messages in it. Suits an Intermediate reader.
- [Do ImageNet Classifiers Generalize to ImageNet?](https://arxiv.org/abs/1902.10811) by Recht and colleagues. Read the abstract and the discussion of why a faithfully rebuilt test set was still harder. Suits an Advanced reader.

## Sources

- [OpenAI Evals guide](https://github.com/openai/evals/blob/main/docs/build-eval.md) explains reference answers, versioned splits and evaluation criteria.
- [scikit-learn evaluation guide](https://github.com/scikit-learn/scikit-learn/blob/d7914e80432c3d0ae44911ab67b4aeb0e3c2d391/doc/modules/model_evaluation.rst#L464-L476) explains how to give examples different weights in classification metrics.
- [scikit-learn user guide, Cohen’s kappa](https://scikit-learn.org/stable/modules/model_evaluation.html#cohen-s-kappa) states the purpose of the measure, its range and the 0.8 convention. The [cross-validation guide](https://scikit-learn.org/stable/modules/cross_validation.html#group-shuffle-split) documents the grouped and stratified splitters.
- [Northcutt, Athalye and Mueller, 2021](https://arxiv.org/abs/2103.14749) is the source of the label error estimates, the 51% validation figure and the ResNet comparison. The [label-errors repository](https://github.com/cleanlab/label-errors) lists the ten datasets.
- [Recht and colleagues, 2019](https://arxiv.org/abs/1902.10811) reports the accuracy drops on rebuilt test sets and the authors’ explanation.
- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) supports the statement that test sets wear out with repeated use.
- [Azure sample evaluation guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) supports the advice to review generated test data for realism.
- [Label Studio README](https://github.com/HumanSignal/label-studio) describes the project as open source and lists the data types it handles.

---

[← Score a support routing pilot](../EVA-01/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Retrieval and answer evaluation →](../EVA-03/README.md)
