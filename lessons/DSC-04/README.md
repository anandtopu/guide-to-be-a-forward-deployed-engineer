# DSC-04 · Value, feasibility and uncertainty

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 4 of 5

**45 minutes** · Intermediate · Paper or optional Python 3.10+ · Builds on [DSC-03](../DSC-03/README.md)

**Goal.** Calculate monthly hours saved after review work and test whether a different assumption changes your recommendation.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need a calculator and paper. This lesson takes the timeline from [DSC-03](../DSC-03/README.md) and turns it into a monthly estimate that a manager can plan with. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Split one case into waiting time and hands-on work, as in the [DSC-03 worked example](../DSC-03/README.md#worked-example).
- Take a percentage of a count and turn minutes into hours. 25% of 1,200 is 300, and 600 minutes is 10 hours. If that feels rusty, read [Introduction to Percents](https://www.mathsisfun.com/percentage.html).
- Read a formula in which words stand for numbers. [Introduction to Algebra](https://www.mathsisfun.com/algebra/introduction.html) covers what you need in ten minutes.
- Optional. Run one command in a terminal if you want to try the Python check. [ENG-01](../ENG-01/README.md) teaches that. You can skip the code and lose nothing.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Adoption (of a change).** The share of eligible work that actually uses a change. New in this lesson.
- **Eligible case.** A request that the change could handle at all. New in this lesson.
- **Active work.** The hands-on minutes a person spends on a case. DSC-03 calls it work time. Taught in [DSC-03](../DSC-03/README.md).
- **Review time.** The minutes a person spends checking or correcting what a tool produced. New in this lesson.
- **Assumption.** A number or condition you are using without having measured it. New in this lesson.
- **Break-even point.** The value of one input at which a change saves exactly nothing. Past that point the change costs time. New in this lesson.
- **Sensitivity check.** Changing one assumption at a time to see whether your recommendation changes. New in this lesson.
- **Feasibility.** Whether a change can be made here, given the data, permissions, people and time it needs. New in this lesson.

**Ready check**

Answer both before you open them.

<details>
<summary>1. A ticket sits untouched for 12 minutes and then needs 3 minutes of typing. A tool makes the typing twice as fast. How many staff minutes does it release for that ticket?</summary>

One and a half. Only the 3 minutes of hands-on work change, and half of 3 is 1.5. The 12 minutes of waiting matter to the store, and they are not staff time. If you answered 7.5, reread the [key idea in DSC-03](../DSC-03/README.md#key-idea).

</details>

<details>
<summary>2. What is 25% of 1,200? How many hours is 600 minutes?</summary>

300, and 10 hours. Multiply 1,200 by 0.25. Divide 600 by 60. If either took more than a moment, read [Introduction to Percents](https://www.mathsisfun.com/percentage.html) and come back.

</details>

**Pick your path.** New to estimating: read in order. Have built a savings estimate before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Adoption** is the share of eligible work that actually uses a change. If a shortcut saves two minutes and only 30 of 100 requests use it, you save one hour. Counting all 100 would predict more than three hours.

Use this formula on paper. **Hours saved = cases using the change × minutes saved per case ÷ 60.** Include time spent checking or correcting the new output.

Here is the idea in everyday life. A supermarket installs self-checkout tills. How much cashier time do they free up? That depends on how many shoppers choose them, which is adoption. It depends on how long an attendant spends clearing alerts and approving age-restricted items, which is **review time**. And the shop needs the floor space and a free attendant before any of it can happen, which is **feasibility**. A plan that assumes every shopper will use the new tills, with no attendant, promises far more than the shop will see.

An estimate for a customer answers three questions. Keep them apart.

| Question | In plain words | What you write down |
| --- | --- | --- |
| Value | If it works, how much time comes back each month? | Hours saved, from the formula |
| Feasibility | Can we do this here, this month? | What the change needs: data, permission, people |
| Uncertainty | Which of my numbers are guesses, and would a different guess change the choice? | A low and a high value for each guess |

The middle part of the formula hides a subtraction. **Minutes saved per case = old active minutes − new handling minutes − review minutes.** Suppose a reply takes six minutes by hand. A tool drafts it, the operator spends one minute handling the draft and two minutes checking it. The saving is 6 − 1 − 2 = 3 minutes. Leave out the checking and you would claim 5.

Check the units before comparing proposals. A tool that saves four minutes on each of 100 eligible cases at 25% adoption releases 100 minutes. A smaller improvement of two minutes at 75% adoption releases 150 minutes. The second proposal wins on time. Ask why people might skip the first tool. If only easy cases can use it, measure the time saved on those easy cases before multiplying. A saving measured on difficult cases may never materialize.

**Why a customer cares.** A manager uses this number to plan shifts and to ask for budget. If you promise 40 hours and 10 arrive, the manager has made commitments that the team cannot keep. A range with its assumptions named is less exciting and far more useful, because the manager can see what has to be true for the top of the range to happen.

> [!NOTE]
> Hours released are not money saved. Two minutes freed on each of 900 requests arrive as 900 small gaps spread across a team. Whether those gaps become useful time is the manager’s question to answer. Report hours, and leave staffing decisions to the people who own them.

## Scenario

> “You watched the queue for an hour. So how many hours a month would a fix give my team back?”

The speaker manages the support team you observed in DSC-03. A shorter wait benefits a store. Only reduced **active work** releases operator time. Keep separate estimates for those two outcomes.

Three changes are on the table. All of them aim at the six minutes an operator spends on each request. Six is the manager’s figure for the whole request, from reading it to replying to the store. It is more than the three minutes of reading and assigning you timed in DSC-03, and nobody has timed it yet.

| Change | What it does | Who has to agree or help |
| --- | --- | --- |
| Keyword rule | Routes a ticket by fixed words in its subject, such as “card reader”. The operator checks the suggestion. | Operators who know which words stores use |
| Shorter intake form | Asks stores for fewer fields, so the operator has less to read and retype. | The person who owns the form |
| Model suggestion | A language model drafts the routing and a reply. The operator reviews the draft. | The owner of the ticket data, and someone with time to review |

The constraint is that nothing has been timed yet. You have one hour of observation and the manager’s monthly count. The decision is which change to try first. Success is a small table of hours at a low and a high adoption, with the one assumption that would change your advice written beside it.

### How it works

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Fix the workload | Eligible cases a month, and today’s active minutes per case |
| 2 | Work out minutes saved per case for each change | Old minutes minus handling minus review |
| 3 | Choose a low and a high adoption | Cases using the change at each level |
| 4 | Multiply and convert | Hours a month, in a range |
| 5 | Check feasibility | What each change needs before it can start |
| 6 | Run a sensitivity check | The assumption that would change the choice |

**Step 1 holds the workload still.** Every change is compared on the same number of requests and the same starting minutes. If each proposal brings its own workload, you are comparing guesses about demand.

**Step 2 counts all the new work.** A tool removes some work and adds some. Handling the tool’s output and reviewing it are both new work. Subtract both.

**Step 3 admits that you do not know adoption.** Nobody can tell you today how many operators will use a new form. Pick a cautious value and a hopeful one, and carry both through.

**Step 4 is arithmetic.** Cases using the change, times minutes saved, divided by 60.

**Step 5 asks what must be true first.** A change that needs approved data cannot start until the data is approved, however many hours it promises.

**Step 6 changes one assumption at a time.** If the best option stays best across the range, recommend it. If it flips, you have found the number to measure before anyone commits.

```mermaid
flowchart TD
    A[Eligible cases] --> B[Cases using change]
    B --> C[Old work minus handling and review]
    C --> D[Monthly hours recovered]
    A --> E[Remaining cases use old process]
```

Start with the eligible cases. Some of them use the change. For those, subtract the new handling and review minutes from the old work to get the saving, and add it up into monthly hours recovered. The remaining cases follow the old process and contribute nothing. Only adopted cases contribute savings.

## Worked example

Assume 1,200 eligible requests a month, each costing six minutes of active work today. An adopted change replaces that work with handling plus review. All numbers are fictional estimates.

### Step 1. Fix the workload

Today the team spends 1,200 × 6 = 7,200 minutes a month on these requests. That is 7,200 ÷ 60 = 120 hours. Every saving below is a slice of those 120 hours.

### Step 2. Work out minutes saved per case

Before you read the last column, predict which change saves the most on each request that uses it.

| Change | Handling minutes | Review minutes | Constraint | Minutes saved per case |
| --- | ---: | ---: | --- | ---: |
| Keyword rule | 3 | 1 | Requires a stable vocabulary | 6 − 3 − 1 = 2 |
| Shorter intake form | 4 | 0 | Requires the form owner’s approval | 6 − 4 − 0 = 2 |
| Model suggestion | 1 | 2 | Requires approved data and a reviewer | 6 − 1 − 2 = 3 |

The rule and the form reach the same saving by different routes. The rule is quicker to handle and needs a check. The form is slower to handle and needs none.

### Step 3. Choose two adoption levels

Nobody has measured adoption, so use two values. At 25% adoption, 1,200 × 0.25 = 300 requests use the change. At 75%, 1,200 × 0.75 = 900 do. Assume every remaining request takes the original six minutes.

### Step 4. Multiply and convert

Take the rule at 25% adoption. It handles 300 cases. Two minutes saved per case gives 600 minutes, or ten hours.

| Monthly hours released | 25% adoption, 300 requests | 75% adoption, 900 requests |
| --- | ---: | ---: |
| Rule | 300 × 2 ÷ 60 = 10 | 900 × 2 ÷ 60 = 30 |
| Form | 300 × 2 ÷ 60 = 10 | 900 × 2 ÷ 60 = 30 |
| Model suggestion | 300 × 3 ÷ 60 = 15 | 900 × 3 ÷ 60 = 45 |

Set those against the 120 hours from step 1. The most cautious figure, 10 hours, is about 8% of the work. The most hopeful, 45 hours, is under 38%.

```mermaid
xychart-beta
    title "Hours released a month by adoption"
    x-axis ["0%", "25%", "50%", "75%", "100%"]
    y-axis "Hours" 0 --> 60
    line "Rule or form" [0, 10, 20, 30, 40]
    line "Model suggestion" [0, 15, 30, 45, 60]
```

The chart plots hours released against adoption. The lower line is the rule and the form, which share the same numbers: 0, 10, 20, 30 and 40 hours at 0%, 25%, 50%, 75% and 100% adoption. The upper line is the model suggestion: 0, 15, 30, 45 and 60 hours. Both lines start at zero, because a change nobody uses saves nothing. Each line rises steadily, and the steeper one is the change that saves more per case.

### Step 5. Check feasibility

Hours tell you what a change is worth if it happens. Feasibility tells you whether it can happen this month.

| Change | What must be true before it starts | Can a trial start this week? |
| --- | --- | --- |
| Keyword rule | Stores describe the same problem in the same words, month after month | Yes, if operators can list the words |
| Shorter intake form | The form owner agrees to remove fields | Yes, if the owner approves |
| Model suggestion | The data owner approves the tickets it will read, and someone has time to review every draft | Not until both are in place |

### Step 6. Run a sensitivity check

The table in step 4 gave every change the same adoption. That is itself an assumption. A shorter form reaches every operator without a choice. A model suggestion is something each operator chooses to trust. Test what happens if adoption differs.

| Case | Form | Model suggestion | Larger |
| --- | ---: | ---: | --- |
| Both at 75% | 30 hours | 45 hours | Model |
| Form at 75%, model at 50% | 30 hours | 600 × 3 ÷ 60 = 30 hours | Tie |
| Form at 75%, model at 25% | 30 hours | 15 hours | Form |

The ranking flips. If the form reaches 75% adoption, the model must reach 50% to match it. You have found one assumption that changes the advice.

A second one is review time. The model saves three minutes each time if review takes two minutes. A longer review can change the ranking. A negative result means extra work. You will find the exact turning points in [Practice](#practice).

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. It repeats the table in step 4. Each printed line gives a change, its hours at 25% adoption and its hours at 75%. From the repository root, run `python3 tools/example.py DSC-04`.

If you would like to read the code, these are its pieces.

| Code | What it means |
| --- | --- |
| `ELIGIBLE = 1200` | Give the number a name. Python ignores anything after `#` |
| `def hours(adoption, handling, review):` | Name a calculation so it can be run again. You hand in three numbers |
| `"""Monthly hours ..."""` | A note for people. It changes nothing |
| `return ... * ... / 60` | Hand back the answer. `*` multiplies and `/` divides |
| `.25` | The same as 0.25, or 25% |
| `assert a == b` | Stop with an error unless the two are equal |
| `for name, work, review in [...]:` | Repeat the indented line for each row, and name the three values in it |
| `print(...)` | Show the results on the screen |

<!-- run-example -->
```python
ELIGIBLE = 1200  # requests a month
OLD_MINUTES = 6  # active work per request today


def hours(adoption, handling, review):
    """Monthly hours released. A negative result means extra work."""
    return ELIGIBLE * adoption * (OLD_MINUTES - handling - review) / 60


assert hours(.25, 3, 1) == 10   # the rule at 25% adoption
assert hours(0, 1, 2) == 0      # a change nobody uses saves nothing
assert hours(.75, 1, 6) == -15  # six minutes of review makes the model cost time
for name, work, review in [("rule", 3, 1), ("form", 4, 0), ("model", 1, 2)]:
    print(name, hours(.25, work, review), hours(.75, work, review))
```

```text
rule 10.0 30.0
form 10.0 30.0
model 15.0 45.0
```

</details>

### Step 7. Say what the estimate allows

| Kind of statement | What you can say |
| --- | --- |
| Estimate | On 1,200 requests a month, the rule or the form would release 10 to 30 hours, and the model suggestion 15 to 45, between 25% and 75% adoption. |
| Assumptions nobody has measured | Adoption for each change, and the two minutes of review for the model. |
| What it points to | The model looks best only if operators adopt it more than two thirds as much as the form and reviews stay short. Time a few reviews before choosing. |
| What it cannot show | Whether routing gets better or worse, what stores experience, or what the change costs to build and keep running. |

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Multiplying by every eligible case | 1,200 × 2 ÷ 60 promises 40 hours. At 25% adoption, 10 arrive. | Multiply by the cases that use the change. |
| Leaving out review time | The model appears to save 5 minutes a case, or 75 hours at 75% adoption, when the figure with review is 45. | Subtract handling and review from the old minutes. |
| Mixing the two clocks | A 12-minute shorter wait for stores is reported as 12 staff minutes per ticket. | Report customer waiting and staff active work as two separate results. |
| Giving one number | The manager plans on 45 hours and never learns it needed 75% adoption. | Give a low and a high value and name the assumption behind each. |
| Applying a saving to the wrong cases | A saving timed on hard tickets is multiplied by easy ones that the tool barely helps. | Measure on the kind of case that will use the change. |

## Field case

### The monthly saving disappears on the night shift

A fulfillment lead wants to shorten a returns form at two warehouses. Both save two minutes whenever someone uses it. If the item code is missing, the next shift spends eight minutes calling the sender. The following estimates come from a fictional rehearsal.

| Warehouse | Eligible returns | Use shorter form | Need a callback among users |
| --- | ---: | ---: | ---: |
| Day | 800 | 75% | 5% |
| Night | 400 | 50% | 35% |

Calculate each site separately. At Day, 600 uses save 1,200 minutes. Thirty callbacks consume 240 minutes, leaving 960 minutes or **16 hours**. At Night, 200 uses save 400 minutes. Seventy callbacks consume 560 minutes. Night takes **160 extra minutes**.

The combined gain of 800 minutes hides a loss for the team with fewer staff. Ask the night supervisor where the code comes from. Making the field mandatory could prevent repeat calls while slowing every submission.

**Decision note.** “Trial the shorter form at Day. Measure callbacks through the following shift. Keep the existing form at Night until we test code capture.”

**The night lead offers a scanner.** It reduces callbacks to 10% but adds 30 seconds per shortened form. Recalculate Night’s gain for 200 uses.

<details>
<summary>Account for every scanner use</summary>

The 200 scans cost 100 minutes. Twenty callbacks cost 160 minutes. Subtract both from 400 to get 140 minutes saved. Check equipment cost and scanner availability before treating those minutes as a purchase recommendation.

</details>

## Practice

### 1. Basic · Find the break-even point

A suggested response takes one minute to produce. A manual response takes six. How long can the operator spend reviewing the suggestion before all the time savings disappear?

<details>
<summary>Check your answer</summary>

Five minutes. One minute of preparation plus five of review equals the six-minute manual baseline. At six minutes of review the new method adds work.

</details>

### 2. Intermediate · Choose a trial under a new constraint

Reviewers now expect four minutes per suggestion. The form owner can approve a trial this week.

1. Recalculate the model row at both adoption levels.
2. Compare the result with the form. Which would you test first?
3. Write one measurement that would make you reverse the choice.

<details>
<summary>Compare approaches</summary>

The model saves one minute per adopted case, giving five or fifteen hours. Try the form if it preserves all required details. Track follow-up minutes per request. Two extra minutes of clarification erase its expected benefit. If you calculated 45 hours again, check whether you subtracted the new review time.

</details>

### 3. Advanced · Estimate with ranges, rework and upkeep

The manager wants one recommendation between the form and the model suggestion. You now have better inputs, and each one is a range. Everything is fictional. Today’s active work is still six minutes per request.

| Input | Shorter form | Model suggestion |
| --- | --- | --- |
| Eligible requests a month | 1,200 | 900. The data owner excludes tickets that mention card details |
| Handling minutes | 4 | 1 |
| Review minutes | 0 | 2 to 4 |
| Adoption | 50% to 90% | 30% to 80% |
| Rework: share of adopted cases that need a fix | 10% | 5% to 15% |
| Minutes per fix | 5. A missing field means a follow-up message | 8. A wrong draft that was sent must be rerouted |
| Upkeep, in hours a month | 0 | 6. Someone samples the drafts and updates the instructions |

Rework and upkeep are new costs. Rework adds minutes to some adopted cases. Upkeep is paid every month whether anyone uses the change or not.

Work on paper, in a spreadsheet or in Python. Hand in five things.

1. The formula for monthly hours, extended with rework and upkeep.
2. The low, middle and high estimate for the form. Use 70% adoption for the middle.
3. The lowest, middle and highest estimate for the model. Use 55% adoption, 3 minutes of review and 10% rework for the middle.
4. Two turning points for the model: the review time at which its middle case releases exactly nothing, and the review time at which its best adoption and rework only tie with the form’s middle.
5. A recommendation of at most three sentences, with the first thing you would measure.

<details>
<summary>Compare with a worked solution</summary>

**1. The formula.** Hours = eligible × adoption × (6 − handling − review − rework share × minutes per fix) ÷ 60 − upkeep. Rework is an average: if 10% of cases need a 5-minute fix, each adopted case carries 0.10 × 5 = 0.5 minutes of rework.

**2. The form releases 15 to 27 hours, with 21 in the middle.** Each adopted case saves 6 − 4 − 0 − 0.5 = 1.5 minutes.

| Adoption | Cases | Hours |
| ---: | ---: | ---: |
| 50% | 600 | 600 × 1.5 ÷ 60 = 15 |
| 70% | 840 | 840 × 1.5 ÷ 60 = 21 |
| 90% | 1,080 | 1,080 × 1.5 ÷ 60 = 27 |

**3. The model ranges from 8.4 hours of extra work to 25.2 hours released, with 3.9 in the middle.**

| Case | Minutes saved per case | Cases | Hours after upkeep |
| --- | ---: | ---: | ---: |
| Highest: 80% adoption, 2 minutes of review, 5% rework | 6 − 1 − 2 − 0.4 = 2.6 | 720 | 720 × 2.6 ÷ 60 − 6 = 25.2 |
| Middle: 55%, 3 minutes, 10% | 6 − 1 − 3 − 0.8 = 1.2 | 495 | 495 × 1.2 ÷ 60 − 6 = 3.9 |
| Lowest: 80%, 4 minutes, 15% | 6 − 1 − 4 − 1.2 = −0.2 | 720 | 720 × −0.2 ÷ 60 − 6 = −8.4 |

Look at the lowest row. When each case loses time, more adoption makes the result worse. At 30% adoption the same case gives 270 × −0.2 ÷ 60 − 6 = −6.9 hours, which is less bad than −8.4. The worst case is high adoption of a change that costs time.

**4. The turning points are about 3.5 and 2.35 minutes of review.**

- Break-even for the middle case. The 495 adopted cases must first pay for 6 hours of upkeep, which is 360 minutes, or 360 ÷ 495 = 0.73 minutes per case. So 6 − 1 − review − 0.8 must equal 0.73, and review is 3.47 minutes. Above about three and a half minutes, the model’s middle case costs time.
- Tie with the form. In the model’s best case for adoption and rework, 720 cases must release 21 + 6 = 27 hours, which is 1,620 minutes, or 2.25 minutes per case. So 6 − 1 − review − 0.4 must equal 2.25, and review is 2.35 minutes. The model beats the form’s middle estimate only if reviews take under about 2 minutes 20 seconds and everything else goes well.

**5. One possible recommendation.** “Trial the shorter form first. It releases 15 to 27 hours a month and cannot go below zero on these inputs, while the model ranges from costing 8 hours to releasing 25. Before spending on the model, time 30 reviews on approved tickets, and trial it only if they average close to two minutes.”

**How to check yourself.** A correct answer has six numbers for the ranges, 15, 21 and 27 for the form and −8.4, 3.9 and 25.2 for the model, and two turning points near 3.5 and 2.35. If your form figures are 20, 28 and 36, you left out rework. If your highest model figure is 31.2, you left out upkeep. If your lowest is −6.9, you assumed that low adoption is always the worst case. If your break-even is 4.2 minutes, you forgot that upkeep must be paid before any hour counts as saved.

A reviewer would look for three things. Every range names the assumptions at each end. The recommendation says what would reverse it. Nothing claims that released hours are spare staff.

This Python version prints the same numbers. It was run as shown.

Reading it is optional. The guide teaches Python from the start in [ENG-02](../ENG-02/README.md). These pieces go beyond that lesson’s worked example.

| Code | What it means |
| --- | --- |
| `def form(adoption):` | A shorter calculation that runs `hours` with the form’s fixed numbers filled in |
| `f"{form(0.5):.1f}"` | Text with a value filled in where the braces are. `:.1f` shows one decimal place |
| `[model(a, r, w) for a in ... for r in ... for w in ...]` | Run the calculation for every combination of the three inputs, eight in all |
| `min(corners)` and `max(corners)` | The smallest and the largest of those results |
| `abs(x) < 1e-9` | True when `x` is almost zero. `abs` drops the minus sign and `1e-9` is one billionth. Computers store most decimals with a tiny error, so the check allows for it |

```python
OLD_MINUTES = 6  # active work per request today


def hours(eligible, adoption, handling, review, rework_share, fix_minutes, upkeep):
    """Monthly hours released after review, rework and upkeep. Negative means extra work."""
    saved_per_case = OLD_MINUTES - handling - review - rework_share * fix_minutes
    return eligible * adoption * saved_per_case / 60 - upkeep


def form(adoption):
    return hours(1200, adoption, 4, 0, 0.10, 5, 0)


def model(adoption, review, rework_share):
    return hours(900, adoption, 1, review, rework_share, 8, 6)


print(f"form: {form(0.5):.1f} to {form(0.9):.1f} hours, middle {form(0.7):.1f}")

corners = [model(a, r, w) for a in (0.3, 0.8) for r in (2, 4) for w in (0.05, 0.15)]
print(f"model: {min(corners):.1f} to {max(corners):.1f} hours, middle {model(0.55, 3, 0.10):.1f}")

# Break-even: the review time at which the model's middle case releases exactly nothing.
cases = 900 * 0.55
break_even = OLD_MINUTES - 1 - 0.10 * 8 - 6 * 60 / cases
print(f"model breaks even at {break_even:.2f} review minutes")
assert abs(model(0.55, break_even, 0.10)) < 1e-9

# Tie: the review time at which the model's best adoption and rework match the form's middle.
cases = 900 * 0.8
tie = OLD_MINUTES - 1 - 0.05 * 8 - (form(0.7) + 6) * 60 / cases
print(f"model ties with the form at {tie:.2f} review minutes")
assert abs(model(0.8, tie, 0.05) - form(0.7)) < 1e-9
```

```text
form: 15.0 to 27.0 hours, middle 21.0
model: -8.4 to 25.2 hours, middle 3.9
model breaks even at 3.47 review minutes
model ties with the form at 2.35 review minutes
```

</details>

## Quiz

1. A rule saves two minutes per case. Out of 600 eligible cases, half use it. How many hours are released?
   - A. 5
   - B. 20
   - C. 10

2. A new view cuts the customer’s wait by 12 minutes while the employee still works for six. How many staff minutes are released per case?
   - A. Six
   - B. Zero
   - C. Twelve

3. A team uses a new form 120 times. Each use saves two staff minutes. Thirty cases need six extra minutes of follow-up each. How much staff time does the change release in total?
   - A. Four hours
   - B. Three hours
   - C. One hour

<details>
<summary>Answers and explanations</summary>

1. **C** — 300 uses times two minutes is 600 minutes, or ten hours.
2. **B** — Customer waiting and active labor have different clocks. Measure each separately.
3. **C** — Initial savings are 120 × 2 = 240 minutes. Follow-up consumes 30 × 6 = 180 minutes. The difference is 60 minutes across the team.

</details>

## Interview

**Give a 90-second answer, then score it · 3 minutes.** “You say this saves between 10 and 45 hours a month. Defend the estimate.”

Give yourself one point for each observable behavior.

- You state the fixed workload: 1,200 eligible requests at six active minutes each.
- You give adoption as an explicit assumption, with a low and a high value.
- You subtract review time and say what happens if reviews run long.
- You name a cost that the estimate leaves out, such as maintenance.

Repeat until you can score four without reading.

## Handoff

Send the manager a short note with the table. A good handoff gives the customer an outcome, a limitation, a next action and an owner. Write yours, then compare.

> “On 1,200 requests a month, the rule or the shorter form would release 10 to 30 hours and the model suggestion 15 to 45, depending on how many requests use them. These are capacity estimates from one hour of observation, and nobody has timed a review yet. Please ask the operators to time both routine cases and rework for a week before committing staffing changes. I will redo the table with their numbers.”

| Part | Where it appears in the note |
| --- | --- |
| Outcome | A range of hours for each change on the same 1,200 requests. |
| Limitation | These are capacity estimates. Review time has not been measured. |
| Next action | Operators time routine cases and rework for a week. |
| Owner | The manager asks the operators. You redo the table. |

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

A real estimate uses the same formula with measured inputs and more lines of cost.

| | In this lesson | On a real project |
| --- | --- | --- |
| Workload | One monthly count | A month of logs, split by ticket type, site and shift |
| Minutes | Agreed by eye | Timed on a sample, with easy and hard cases kept apart |
| Adoption | Two values you chose | Measured each week once a trial starts. [FLD-02](../FLD-02/README.md) teaches how |
| Costs | Handling and review | Rework, upkeep, licences and usage fees too. [AIM-06](../AIM-06/README.md) prices a resolved case in full |
| Result | Hours in a range | Hours in a range, the assumptions behind them and the date they were last checked |

**Keep an assumptions table.** Teams that estimate for a living write every input on its own row: the value, a low and a high, where it came from, who could confirm it and when it was last checked. The estimate is then a formula over that table, and anyone can see which rows are guesses.

**Use the standard checks by name.** UK government analysts publish an Uncertainty Toolkit for Analysts in Government. Its chapter on measuring uncertainty describes break-even analysis as working backwards: if we were to break even, what would the input have to be? It describes scenario analysis for cases with several uncertain inputs: agree a small set of coherent scenarios with the decision maker and show the outcome of each. You did both in this lesson. The UK government’s AQuA Book, revised in July 2025, covers how to check that an analysis is fit to support a decision.

**Expect estimates to lean hopeful.** HM Treasury publishes supplementary guidance on optimism bias for estimates of a project’s costs, benefits and duration when strong evidence is missing. Its summary says that people who appraise projects tend to be over optimistic, and that estimates should be adjusted using data from past or similar projects. You can act on that idea without the guidance’s own figures. Put your cautious number first, and ask who has an interest in the hopeful one.

**Move from two points to a spread when it matters.** Tools exist for carrying whole ranges through a formula. Squiggle is an open-source language for probabilistic estimates, released under the MIT licence and still labeled beta on its site. A few lines of Python with the `random` module do the same job: draw each input from its range a thousand times and look at how often each option wins.

Use the range to decide what to do next.

```mermaid
flowchart TD
    A[Estimate with a low and a high value] --> B{Does the best option change across the range}
    B -->|No| C[Recommend it and state the range]
    B -->|Yes| D[Find the assumption that flips it]
    D --> E{Can you measure it cheaply this week}
    E -->|Yes| F[Measure a small sample and estimate again]
    E -->|No| G[Choose the option that is easiest to undo]
```

Start with an estimate that has a low and a high value. If the best option is the same across the whole range, recommend it and state the range. If it changes, find the assumption that flips it. When that assumption is cheap to measure this week, measure a small sample and estimate again. When it is not, choose the option that is easiest to undo.

The simple version in this lesson breaks in four places.

- **Adoption moves.** It starts low, climbs as people learn, and can fall when the novelty fades. One percentage for a whole month hides that.
- **People’s own reports mislead.** Operators asked how much time a tool saves will answer sincerely and can still be wrong. Time the work, and compare with a similar group over the same period.
- **Speed is only one result.** A draft that is faster and wrong creates work downstream. [EVA-01](../EVA-01/README.md) teaches you to count misses and false alarms beside time.
- **Small samples wobble.** Thirty timed reviews give a rough average. [EVA-06](../EVA-06/README.md) teaches you to put an honest range around a measured rate.

> [!WARNING]
> Never present released hours as a headcount saving. Whether time freed in small pieces can be redeployed is a staffing question, and it belongs to the manager and the people who advise them on employment matters.

### A real case

In early 2025 the research group METR ran a controlled trial of AI coding tools. It recruited 16 experienced developers of large open-source projects and had them work on 246 real tasks from their own repositories. Each task was randomly assigned to allow or forbid AI tools, and the developers recorded how long each one took. Before starting, the developers forecast that AI would cut their time by 24%. The [measured result](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) went the other way: tasks took 19% longer when AI was allowed. After the study, the same developers still estimated that AI had cut their time by 20%. METR was careful about scope. It studied one kind of expert on familiar code with the tools of that moment, and it claimed nothing about other settings. In February 2026 it published an [update](https://metr.org/blog/2026-02-24-uplift-update/). A larger follow-up, with 57 developers and more than 800 tasks, showed some evidence of a speedup. METR called that data unreliable, because a growing share of developers declined to take part or held back tasks they did not want to do without AI. It said developers are probably helped more now than the first estimate suggested, and it is redesigning the study.

Take three things from it. A forecast and a sincere self-report both missed a measured result by about 40 percentage points, so treat “minutes saved” as an assumption until someone has timed it. Who chooses to take part changes the answer, which is the adoption problem from this lesson appearing inside the measurement. And a careful team states where its number applies and revises it in public when the evidence changes. [FLD-02](../FLD-02/README.md#go-deeper) returns to this study and looks at how its comparison group broke down.

### Project task

Allow 60 to 90 minutes. You need a text editor, and a spreadsheet or Python.

The delivery manager at a fictional shop, Harrowfield Furniture, tells you, “We answer 800 emails a month from customers who want to move a delivery. Each takes seven minutes. Someone said AI could give us those hours back.” Compare three changes: reply templates, a self-service link that lets customers pick a new slot, and replies drafted by a model and checked by an agent. You may invent every detail.

1. **Build the basic version.** Write an assumptions table with one row per input: its value, a low and a high, whether it was measured or guessed, and who could confirm it. Compute monthly hours for each change at low and high adoption, and show the units in each step.
   **Check.** Every number in your result traces to a row of the table. Setting adoption to zero gives zero hours. A friend recomputes one cell by hand and matches it.
2. **Extend it.** Add review time, a rework rate with minutes per fix, and a fixed monthly upkeep. Find the break-even review time and the break-even adoption for the model. Then vary one assumption at a time from low to high, holding the others at their middle, and rank the assumptions by how far each moves the answer.
   **Check.** Your formula returns zero, within rounding, at each break-even value. The ranking names the one assumption worth measuring first.
3. **Harden it.** Split the workload into weekday and weekend staff with different adoption and rework, and show whether the combined figure hides a loss. Then draw each uncertain input at random from its range 1,000 times, with a fixed random seed, and report how often each change wins and how often the model costs time. Finish with a recommendation, the first measurement and a paragraph titled “What this cannot show”.
   **Check.** The two groups add up to the combined total. Running the simulation again with the same seed gives identical numbers. The recommendation names the assumption that would reverse it.

Keep the assumptions table. You will need the same habit for the customer memo in the first portfolio project, [CAP-01](../CAP-01/README.md), and for the readout in [FLD-06](../FLD-06/README.md).

### Keep learning

- [The readout template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md) from Priyanka Vergadia’s FDE cookbook. Four sentences that turn a measured change into a business decision. Suits a Basic reader.
- [Understanding and measuring uncertainty](https://analystsuncertaintytoolkit.github.io/UncertaintyWeb/chapter_5.html), chapter 5 of the Uncertainty Toolkit for Analysts in Government. Read the parts on break-even analysis and scenario analysis. Suits an Intermediate reader.
- [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) from METR, with its [February 2026 update](https://metr.org/blog/2026-02-24-uplift-update/). Read the list of things the authors do not claim. Suits an Intermediate reader.
- [Generative AI at Work](https://www.nber.org/papers/w31161) by Brynjolfsson, Li and Raymond. A study of 5,179 customer support agents found a 14% average rise in issues resolved per hour, 34% for novice and low-skilled agents and little change for experienced, highly skilled ones. Read it for how a saving differs between groups. Suits an Advanced reader.
- [Squiggle](https://www.squiggle-language.com/), a small language for estimates written as ranges. Try your project task in its online playground. Suits an Advanced reader.

## Sources

- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/readout.md#L5-L10) connects a measured change to a business decision.
- [Digital Services Playbook, Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) explains why usage and service performance both matter.
- [METR, Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 10 July 2025, reports the 16 developers, 246 tasks, the 24% forecast, the 19% slowdown and the 20% belief afterwards. The same figures appear in the [paper’s abstract](https://arxiv.org/abs/2507.09089).
- [METR, update of 24 February 2026](https://metr.org/blog/2026-02-24-uplift-update/) reports the follow-up with 57 developers and more than 800 tasks, and why METR considers that data unreliable.
- [Uncertainty Toolkit for Analysts in Government, chapter 5](https://analystsuncertaintytoolkit.github.io/UncertaintyWeb/chapter_5.html) describes break-even analysis and scenario analysis. Opened 25 December 2026.
- [The AQuA Book](https://www.gov.uk/guidance/the-aqua-book), revised edition published 30 July 2025, is UK government guidance on assuring analysis.
- [HM Treasury, Green Book supplementary guidance: optimism bias](https://www.gov.uk/government/publications/green-book-supplementary-guidance-optimism-bias), published 21 April 2013, covers estimates of costs, benefits and duration in the absence of robust primary evidence. Only its summary page was read for this lesson, which states that appraisers tend to be over optimistic and that estimates should be adjusted using data from past or similar projects.
- [Brynjolfsson, Li and Raymond, Generative AI at Work](https://www.nber.org/papers/w31161), NBER Working Paper 31161, later published in The Quarterly Journal of Economics in 2025, gives the 5,179 agents and the 14% and 34% figures. A later version, cited in [FLD-02](../FLD-02/README.md#sources), reports 5,172 agents and a 15% average.
- [Squiggle on GitHub](https://github.com/quantified-uncertainty/squiggle) shows the MIT licence. The [project site](https://www.squiggle-language.com/) labels it beta. Opened 25 December 2026.

---

[← Workflow observation and decomposition](../DSC-03/README.md) · [Discovery and scope](../../topics/DSC.md) · [Scope, constraints and acceptance →](../DSC-05/README.md)
