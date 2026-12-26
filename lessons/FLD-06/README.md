# FLD-06 · Executive readout and expansion

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 6 of 8

**45 minutes** · Advanced · Field exercise · Python 3.10+ for the example · Builds on [FLD-02](../FLD-02/README.md)

**Goal.** Present a business decision using measured results, likely costs and a reason to stop.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a field exercise in arithmetic and plain speaking. You will turn a pilot result into a monthly value, test the assumption it rests on and give a budget owner a short report that asks for one decision. You need paper or a spreadsheet, and a timer. The Python example is optional.

Every person, company and number here is fictional, apart from the public cases and the links under [Go deeper](#go-deeper). This lesson teaches a method. It is not financial or legal advice, and your customer’s finance team decides how a benefit is counted.

**You should be able to**

- Work out how much of an improvement belongs to a feature by subtracting a holdout’s change, as in [FLD-02](../FLD-02/README.md#worked-example).
- Change one assumption and see whether your recommendation changes, as in [DSC-04](../DSC-04/README.md#worked-example).
- Turn minutes into hours and multiply by an hourly rate. [How to Safely Convert From One Unit to Another](https://www.mathsisfun.com/measure/unit-conversion-method.html) is a short primer.
- Optional, for the code. Run one command in a terminal, as in [ENG-01](../ENG-01/README.md), and read a short Python function. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains the pieces. Every exercise here can be done without code.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Readout.** A short report, spoken or written, that tells a decision-maker what was tried, what was measured and what you recommend. New in this lesson.
- **Released capacity.** Working time that a change gives back to a team. It is worth something only if the team can use it for other work. New in this lesson.
- **Cash savings.** A real drop in what the customer pays out, such as a smaller overtime bill. New in this lesson.
- **Monthly net value.** The value a change produces in a month minus what it costs to run in that month. New in this lesson.
- **Payback period.** The number of months of net value needed to recover a one-time cost. New in this lesson.
- **Relative gain.** The offered group’s improvement minus the holdout’s improvement over the same period. Taught in [FLD-02](../FLD-02/README.md).
- **Sensitivity check.** Changing one assumption at a time to see whether your recommendation changes. Taught in [DSC-04](../DSC-04/README.md).
- **Comparison group.** The people or site that kept working the usual way during the trial. It is another name for the holdout. Taught in [FLD-02](../FLD-02/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. The offered group’s handling time fell from 12 minutes to 8. The holdout’s fell from 12 to 11. How much of the improvement can you credit to the feature?</summary>

3 minutes. The offered group improved by 4 and the holdout by 1, and 4 − 1 = 3. The holdout shows what happened without the feature. If you answered 4, work through [FLD-02](../FLD-02/README.md#worked-example).

</details>

<details>
<summary>2. A team handles 600 cases a month and saves 3 minutes on each. How many hours is that?</summary>

30 hours. 600 × 3 = 1,800 minutes, and 1,800 ÷ 60 = 30. If the division by 60 was not obvious, read the unit conversion primer linked above.

</details>

**Pick your path.** New to business cases: read in order. Have presented pilot results before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Released capacity** means time a team can use for other work. **Cash savings** require an actual drop in spending. If a clerk saves an hour and helps more customers on the same salary, that can be valuable even though payroll stays the same.

Give a budget owner both the estimate and the condition behind it. “We could handle 30 more requests if we can move the saved time to the busy shift” is a claim someone can test.

Keep three lines in your estimate. The first converts time into potential value. The second subtracts recurring expenses to get the **monthly net value**. The third lists one-time setup costs. With $500 of monthly value, $300 of monthly costs and a $1,000 installation, the net is $200 a month. Five full months at that rate recover the setup cost. A three-month contract would end too early. Ask how long the customer expects to use the system and whether usage will take time to grow.

A dishwasher makes the same point at home. It saves a household twenty minutes every evening. The grocery bill does not change. Whether those minutes are worth anything depends on what the household does with them. And the machine has a price in the shop and a cost in electricity every month. Time saved, running cost and purchase price are the same three lines.

| | Released capacity | Cash savings |
| --- | --- | --- |
| What it is | Time people get back | Money the customer no longer spends |
| Evidence | Measured time per case, set against a similar group | A payroll, overtime or invoice line that went down |
| Who confirms it | The person who plans the shifts | Finance |
| How to say it | “About 40 hours a month are freed if the roster can use them.” | “Overtime payments fell by $900 a month.” |
| Common error | Multiplying hours by a wage and calling the result savings | Claiming it before any budget line has moved |

Here are the three lines for the small example above.

| Line | Amount | What it tells the budget owner |
| --- | ---: | --- |
| 1. Potential value a month | $500 | What the freed time is worth if it is used |
| 2. Recurring cost a month | $300 | What it costs to keep running |
| Monthly net value | $200 | Line 1 minus line 2 |
| 3. One-time setup cost | $1,000 | What must be recovered before the change has paid for itself |
| Payback period | 5 months | $1,000 ÷ $200 |

The setup cost is recovered a month at a time.

| Month | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Setup cost still to recover | $1,000 | $800 | $600 | $400 | $200 | $0 |

```mermaid
xychart-beta
    title "Setup cost still to recover"
    x-axis "Month" [0, 1, 2, 3, 4, 5]
    y-axis "Dollars" 0 --> 1000
    line [1000, 800, 600, 400, 200, 0]
```

The chart plots the table. The line falls by $200 each month and reaches zero at month 5. A contract that ends at month 3 stops with $400 still unrecovered.

**A readout puts the decision first.** A budget owner may give you two minutes. Lead with what you recommend, then give the evidence for it.

| Line | What it says |
| --- | --- |
| Decision | What you recommend, in one sentence |
| Evidence | The baseline, the result and the comparison |
| Value | The monthly net value, and the condition it depends on |
| Limit | What the trial did not show, including any reason to stop |
| Next step | Who does what, by when |

Here is a filled-in readout for a bakery that put its phone orders on a form. It takes 500 orders a month.

> **Decision.** Keep the order form for another quarter. Do not extend it to the second shop yet.
>
> **Evidence.** Taking an order took 6 minutes before and 4 minutes with the form. The second shop, which did not have the form, stayed at 6.
>
> **Value.** That frees about 17 hours a month. At $30 an hour it is worth $500 if counter staff use the time to serve customers. Running costs are $300, so the net is $200 a month.
>
> **Limit.** Setup cost $1,000, so the form needs five months to pay for itself. We have measured one.
>
> **Next step.** The owner looks at the numbers again on 1 June and decides about the second shop.

**Why a customer cares.** The person you report to must repeat your number to someone else, often to finance. If you say “savings” and no budget line goes down, they are the one who has to explain it. A number with its condition attached is one they can defend. A stated reason to stop protects them too, because it shows that the trial could have failed.

> [!TIP]
> Say “frees” or “releases” for time, and keep “saves” for money that stops being spent. The habit prevents most arguments with finance.

## Scenario

A director asks whether to fund deployment to every depot. Users like the tool. The pilot reduced average handling time from nine to six minutes. The comparison group improved by one minute too. The director needs the value of an additional deployment and the remaining risk.

The customer is a parcel company with several depots. At each depot, clerks handle cases. A **case** is a request from someone whose parcel is late, damaged or needs to go somewhere else. Some cases are **urgent**, such as a parcel of medicine that must be rerouted the same day. For one month, clerks at one depot used a tool that looks up the parcel and drafts a reply. A second depot of similar size worked as usual and served as the comparison group.

| Fact | Value | Where it comes from |
| --- | --- | --- |
| Cases at the pilot depot | 1,200 a month | The case system |
| Average handling time, pilot depot | 9 minutes before, 6 during | Case timestamps, over every case |
| Average handling time, comparison depot | 9 minutes before, 8 during | Case timestamps, over every case |
| Value of a clerk hour | $30 | Agreed with finance before the pilot |
| Cost of running the tool | $800 a month for each depot | The supplier’s price |
| Urgent cases missed during the pilot | 1 | The operations review |
| Pilot agreement | Expand only if the monthly net value is positive and no urgent case is missed | Signed before the pilot |

The comparison depot got a minute faster because new label printers reached every depot that month.

Four people are involved.

| Person | Role | What they need from the readout |
| --- | --- | --- |
| Ingrid | Director. She decides the funding | A recommendation she can repeat to her board |
| Farid | Finance partner | To confirm the $30 rate and what kind of benefit this is |
| Nkechi | Operations lead. She plans the shifts and owns safety | To say whether freed time can be used, and to review the missed case |
| You | The engineer who ran the pilot | A result you can defend line by line |

Ingrid stops you in the corridor the day before the readout.

> **Ingrid** “The clerks love it, and nine minutes became six. Can I tell the board we are rolling out to every depot?”
>
> **You** “I would hold that sentence for a day. Three things sit behind the three minutes. The other depot got a minute faster without the tool. The hours we free are worth money only if Nkechi can put them to use. And one urgent case was missed during the pilot.”
>
> **Ingrid** “Then what do I tell them?”
>
> **You** “What we measured, what it is worth if the time is used, and the one thing that must be cleared before the next depot.”

Success is a readout that Ingrid can give in two minutes, with numbers that Farid and Nkechi have already seen.

### How it works

A readout is built in seven steps. The first six are arithmetic and checking. The last is the order you say things in.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Subtract the comparison group’s change | The relative gain, in minutes per case |
| 2 | Multiply by the monthly volume and convert to hours | Hours released a month |
| 3 | Multiply by the agreed hourly value | Potential value, labeled as capacity |
| 4 | Subtract the recurring cost | Monthly net value |
| 5 | Check each condition in the pilot agreement separately | Pass or fail for value, and pass or fail for safety |
| 6 | Change the weakest assumption and recompute | A range, and what would change your answer |
| 7 | Put the decision first | A five-line readout |

**Step 3 uses a rate that finance has agreed.** You do not choose what an hour is worth. Ask before the pilot, write the answer down and name who gave it.

**Step 5 keeps two questions apart.** The agreement has a value condition and a safety condition. A large value does not make up for a failed safety condition. Each is checked alone, and both must pass.

```mermaid
flowchart TD
    A[Adjust for comparison group] --> B[Estimate monthly capacity released]
    B --> C[Subtract ongoing cost]
    C --> D{Safety and economic checks pass?}
    D -->|No| E[Hold and investigate]
    D -->|Yes| F[Request limited expansion]
```

The diagram follows steps 1 to 5. After the arithmetic, one question decides the path: do the safety check and the economic check both pass? If either fails, you hold and investigate. If both pass, you request a limited expansion, which means one more site and never every site at once.

## Worked example

You will work through steps 1 to 6 with the scenario’s numbers. Predict each result before you read it.

### Step 1. Find the relative gain

| Depot | Before | During | Change |
| --- | ---: | ---: | ---: |
| Pilot | 9 minutes | 6 minutes | 3 minutes faster |
| Comparison | 9 minutes | 8 minutes | 1 minute faster |

3 − 1 = **2 minutes**. Use two minutes per case as the estimated relative gain.

### Step 2. Convert to hours a month

At 1,200 cases a month, one minute per case equals 20 hours, because 1,200 ÷ 60 = 20. Two minutes per case is **40 hours**.

The estimate covers all cases, so do not apply adoption a second time. The six-minute average was taken over every case at the pilot depot, including cases handled by clerks who never opened the tool. Low use is already inside that average. Multiplying by an adoption percentage would count it twice.

### Step 3. Value the hours

Value an hour of released capacity at $30. It only creates value if staff can redeploy that time. 40 × $30 = **$1,200** of potential capacity a month.

### Step 4. Subtract the running cost

Subtract $800 monthly running costs. $1,200 − $800 = **$400** a month.

### Step 5. Check both conditions

The pilot agreement requires positive value and zero missed urgent cases.

| Condition | Result | Pass? |
| --- | --- | --- |
| Monthly net value is positive | $400 | Yes |
| No urgent case was missed | 1 missed | No |

One missed urgent case still blocks expansion. Show the director both results. Hiding the $400 would understate what the tool can do. Hiding the miss would break the agreement she signed.

### Step 6. Vary the weakest assumption

Vary time saved before making a recommendation. Two minutes came from one month and two depots, which cannot fix the gain exactly, so try one minute and three.

| Minutes saved per case | Hours a month | Potential value | Monthly net value | Decision with one miss |
| ---: | ---: | ---: | ---: | --- |
| 1 | 20 | $600 | −$200 | Hold |
| 2 | 40 | $1,200 | $400 | Hold |
| 3 | 60 | $1,800 | $1,000 | Hold |

The table adds two things to the $400. At one minute the tool costs more than it returns. And at every value the miss decides the outcome, so the first job is the missed case.

### Step 7. Choose your words

Most weak readouts fail on a few sentences. Compare these.

| Weak sentence | What is wrong with it | Stronger sentence |
| --- | --- | --- |
| “Users love the tool.” | Liking a tool is not a result | “Average handling time at the pilot depot fell from nine minutes to six.” |
| “We saved three minutes a case.” | It ignores the comparison depot | “The comparison depot improved by one minute without the tool, so we credit the tool with two.” |
| “That is $14,400 a year in savings.” | Capacity is presented as cash, one month is stretched to twelve and running costs are missing | “The pilot frees about 40 clerk hours a month. That time has value only if the roster can use it.” |

Putting the whole note together, with the decision in the first line, is the second exercise under [Practice](#practice).

Each number in the readout belongs to someone. Agree it with them before the meeting.

```mermaid
sequenceDiagram
    participant Y as You
    participant D as Director
    participant F as Finance
    participant O as Operations
    Y->>D: Recommendation first with both conditions
    D->>F: Is 30 dollars an hour right
    F-->>D: Yes if the hours are reused
    D->>O: Was an urgent case missed
    O-->>D: Yes and the review is under way
    D-->>Y: Hold and return after the review
```

You give the director the recommendation first, with both conditions. The director checks the hourly rate with finance and the missed case with operations. Both confirm what you said, so the director tells you to hold and return after the review. If finance or operations hears a number for the first time in that meeting, the meeting becomes an argument about the number.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. `decision` takes the minutes saved per case and the number of missed urgent cases. It returns the monthly net value and the recommendation. `int(net)` drops the decimal point. The text after it uses a short form of `if`: the first text when the condition is true, the text after `else` when it is not. The loop prints the three rows of the table in step 6. From the repository root, run `python3 tools/example.py FLD-06`.

<!-- run-example -->
```python
def decision(minutes, misses):
    capacity = 1200 * minutes / 60
    net = capacity * 30 - 800
    return int(net), "expand one site" if net > 0 and misses == 0 else "hold"

assert decision(2, 0) == (400, "expand one site")
assert decision(2, 1) == (400, "hold")
for minutes in [1, 2, 3]:
    print(minutes, decision(minutes, 1))
```

```text
1 (-200, 'hold')
2 (400, 'hold')
3 (1000, 'hold')
```

</details>

The two assertions compare the same $400 with and without a miss. Only the pilot with no miss may expand.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reporting the raw before-and-after change | Three minutes is claimed where two can be defended. The value is overstated by half. | Subtract the comparison group’s change first. |
| Calling released capacity “savings” | Finance looks for a budget line that fell, finds none and distrusts the rest. | Say hours freed, and state the condition for using them. |
| Applying adoption to an average that already covers everyone | Low use is counted twice and the value is understated. | Check which cases the average was measured over. |
| Letting a large value outweigh a failed safety condition | The agreement is broken and the next miss happens at more sites. | Check each condition alone. Any failure means hold. |
| Multiplying one month by twelve | A one-month result is presented as a year, with no setup cost and no slow start. | Report the monthly figure and the payback period. |

## Field case

### Finance asks which shift can actually use the hours

A follow-up pilot clears the urgent-case check. The original estimate releases 40 hours a month at $30 per hour. The finance director asks, “Can we cover the Saturday queue with those hours?”

A **sensitivity check** changes one assumption and recomputes the decision. Ask the roster planner where the saved minutes occur. In this fictional month the planner finds 24 hours on shifts with a waiting queue. The other 16 fall in quiet periods with no work that can move between shifts.

| Planning assumption | Usable hours | Monthly value after $800 operating cost |
| --- | ---: | ---: |
| All saved time can be reused | 40 | $1,200 − $800 = $400 |
| Current roster | 24 | $720 − $800 = −$80 |

The original timing evidence still holds. Its financial interpretation changed. Funding a full rollout now would assume the team can rearrange work it has yet to identify.

**Decision request.** “Approve one week of schedule testing. The roster lead will document tasks that fit the released time. Finance will review the result before the next depot starts.”

**The planner finds five additional usable hours a month** but coordination costs another $100 monthly. Does this clear the positive-value condition?

<details>
<summary>Recalculate before recommending expansion</summary>

Twenty-nine hours are worth $870. Monthly cost rises to $900, leaving a $30 shortfall. Hold expansion. At $30 per hour, even 30 usable hours would only cover the cost. The agreement requires a positive margin.

</details>

## Practice

### 1. Basic · Check the investment threshold

Running costs are $800 a month and usable staff time is valued at $30 per hour. Find the minimum number of whole hours that covers costs. Check both sides of the threshold.

<details>
<summary>Check your answer</summary>

At 26 hours the value is $780, which is $20 short. At 27 hours it is $810. The smallest whole number is 27, assuming every hour can be reused.

</details>

### 2. Intermediate · Make an expansion decision

1. Write the first line of your decision note. One urgent case was missed.
2. Add the baseline, comparison, base estimate, plausible range and a named next checkpoint.
3. Consider a different pilot with zero misses and a $2,400 up-front cost. Calculate how long the base case would take to repay the investment.

<details>
<summary>Check your work</summary>

“Hold expansion because an urgent case was missed. Handling time fell from nine minutes to six, and the comparison depot’s fell from nine to eight. After that adjustment we estimate 40 staff hours per month, worth $400 net if reused. At one to three minutes saved the net ranges from −$200 to $1,000. Operations will review the missed case and a fresh sample next Friday.”

With no misses, the base case takes six months to repay $2,400. The low case never breaks even. This range is a sensitivity check, not a confidence interval.

Check your own note against the five lines of a readout. A common mistake is to open with the $400 and reach the miss in the last sentence, or to leave it out.

</details>

### 3. Advanced · Model a rollout that takes time to pay back

Allow 45 to 60 minutes. Use a spreadsheet or Python.

A follow-up pilot has cleared the urgent-case check. Ingrid now asks, “If I fund more depots, when do I get the money back, and how far down will I be at the worst point?” The estimate so far assumes full use from the first day. Real use builds up.

Use these facts for one depot.

- Setup costs $2,400 once, paid before month 1.
- Running costs start in month 1.
- An hour is valued at $30.
- Clerks reach 25% of the full effect in month 1, 50% in month 2, 75% in month 3 and all of it from month 4.

Test three cases.

| Case | Usable hours a month at full effect | Running cost a month |
| --- | ---: | ---: |
| A. Every freed hour is reused | 40 | $800 |
| B. Today’s roster | 24 | $800 |
| C. A new roster with extra coordination | 34 | $900 |

Hand in five things.

1. For case A, the net value and the running total for each of the first twelve months. The running total starts at −$2,400.
2. For each case, the month in which the running total first reaches zero, the lowest running total in the first year and the running total after twelve months.
3. The fewest usable hours a month that repay the setup within twelve months, with running costs of $800.
4. The amount the company would be down at the worst point if four depots started in the same month under case A.
5. A five-line readout for Ingrid.

<details>
<summary>Compare with a worked solution</summary>

**1. Case A, month by month.** The full effect is 40 × $30 = $1,200. The first three months bring $300, $600 and $900.

| Month | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Net value | −500 | −200 | 100 | 400 | 400 | 400 | 400 | 400 | 400 | 400 | 400 | 400 |
| Running total | −2,900 | −3,100 | −3,000 | −2,600 | −2,200 | −1,800 | −1,400 | −1,000 | −600 | −200 | 200 | 600 |

**2. The three cases.**

| Case | Payback month | Lowest point in year one | After twelve months |
| --- | --- | ---: | ---: |
| A | 11 | −$3,100 | $600 |
| B | Never | −$4,440 | −$4,440 |
| C | 33 | −$3,570 | −$2,490 |

Case B loses $80 every month at full effect, so its total keeps falling. Case C earns $120 a month at full effect and needs until month 33.

**3. Thirty-nine hours.** Over twelve months the slow start is worth 1.5 full months, so the year holds 10.5 full months of value. The year’s costs are 12 × $800 + $2,400 = $12,000. Each usable hour brings 10.5 × $30 = $315 over the year, and $12,000 ÷ $315 is just over 38. The smallest whole number is 39.

**4. $12,400.** One depot is $3,100 down at its lowest point, in month 2. Four depots started together are four times that.

**5. One possible readout.**

> **Decision.** Do not fund four depots yet. Approve a roster test at the next depot, and fund its rollout only if the test finds at least 39 usable hours a month.
>
> **Evidence.** The pilot freed 40 clerk hours a month after the comparison adjustment. The follow-up pilot missed no urgent case.
>
> **Value.** If all 40 hours are reused, a depot repays its $2,400 setup in month 11 and is $600 ahead after a year. On today’s roster, with 24 usable hours, it loses $80 a month and never repays.
>
> **Limit.** Use builds over three months, so each depot is $3,100 down at its lowest point. Four depots started together would be $12,400 down.
>
> **Next step.** Nkechi reports the roster test by the 15th. Farid confirms the $30 rate. Ingrid decides on the next depot at the following review.

**How to check yourself.** A correct answer finds month 11 for case A. If you found month 6, you divided $2,400 by $400 and left out the slow start. If your lowest point is −$2,400, you forgot that the first two months add to the loss. If your readout recommends four depots because case A ends the year ahead, look at how thin the margin is: one usable hour fewer than 39 and the year ends behind.

You can check your table against this Python version, which was run as shown. `months` builds the monthly rows and `summary` reads three answers from them. `next(... , None)` gives the first item that passes the test, or `None` when there is none. `rows[:12]` is the first twelve rows, and `rows[11][2]` is the running total of the twelfth, because Python counts from 0.

```python
RATE, SETUP, RAMP = 30, 2400, (0.25, 0.50, 0.75)   # fictional dollars; share of full use in months 1 to 3


def months(usable_hours, running, horizon):
    """Net value and running total for each month after paying the setup cost."""
    total, rows = -SETUP, []
    for month in range(1, horizon + 1):
        share = RAMP[month - 1] if month <= len(RAMP) else 1.0
        net = usable_hours * RATE * share - running
        total += net
        rows.append((month, round(net), round(total)))
    return rows


def summary(usable_hours, running):
    rows = months(usable_hours, running, 60)
    payback = next((month for month, _, total in rows if total >= 0), None)
    lowest = min(total for _, _, total in rows[:12])
    return payback, lowest, rows[11][2]


cases = [("A all 40 hours reused", 40, 800), ("B current roster", 24, 800), ("C new roster", 34, 900)]
for name, hours, running in cases:
    payback, lowest, year = summary(hours, running)
    print(f"{name:22} payback month {payback}  lowest point {lowest}  after 12 months {year}")

print("A month by month", [total for _, _, total in months(40, 800, 12)])
enough = next(hours for hours in range(1, 61) if summary(hours, 800)[2] >= 0)
print("fewest usable hours that repay within 12 months:", enough)
print("four depots need cover of", 4 * -summary(40, 800)[1])
assert summary(40, 800) == (11, -3100, 600)
assert summary(24, 800)[0] is None
```

```text
A all 40 hours reused  payback month 11  lowest point -3100  after 12 months 600
B current roster       payback month None  lowest point -4440  after 12 months -4440
C new roster           payback month 33  lowest point -3570  after 12 months -2490
A month by month [-2900, -3100, -3000, -2600, -2200, -1800, -1400, -1000, -600, -200, 200, 600]
fewest usable hours that repay within 12 months: 39
four depots need cover of 12400
```

A reviewer would look for three things. The readout opens with a decision. It gives the month of payback and the lowest point, because a director plans for both. And it names the test that would change the answer.

</details>

## Quiz

1. A pilot saves three minutes and a comparison site saves one. Which number should you use as the estimated extra improvement?
   - A. Three minutes
   - B. Two minutes
   - C. Four minutes

2. The project creates $400 of estimated monthly value after costs. An urgent case was missed. What does the agreement require?
   - A. Hold expansion and investigate the miss
   - B. Cover the miss with a larger value estimate
   - C. Scale to every site

3. What would justify reporting actual cash savings rather than additional capacity?
   - A. A shift plan that assigns the released time to more reviews
   - B. A modeled reduction in staffing hours valued at the current wage
   - C. Verified lower overtime payments attributable to the change

<details>
<summary>Answers and explanations</summary>

1. **B** — The comparison site suggests that one minute may have been saved without the pilot.
2. **A** — The agreement makes safety an independent condition.
3. **C** — A reduction in payments is a spending change. Faster work alone does not establish one.

</details>

## Interview

Take 90 seconds. Score one point each for leading with a decision, distinguishing capacity from cash, naming the missed case and specifying what would change your answer.

To practice, imagine the director says, “Give me the short version. Do we expand?” Answer aloud with a timer running, then score yourself.

- **Leading with a decision.** Your first sentence is the recommendation.
- **Capacity and cash.** You say hours freed, and you state the condition for using them.
- **The missed case.** You name it without being asked.
- **What would change your answer.** You name one result, with a date, that would move you from hold to expand.

Repeat until you can score four without notes.

## Handoff

Ask finance to validate the hourly value and operations to sign off on safety before the next site starts.

A good handoff gives an outcome, a limitation, a next action and an owner. Write yours, then compare. Find all four in this one.

> “The pilot freed about 40 clerk hours a month, worth $400 a month after running costs if the hours are reused. Expansion is on hold because one urgent case was missed, and the value has not been tested against the roster. Farid confirms the $30 rate in writing by Wednesday. Nkechi reviews the missed case and a fresh sample by Friday, and signs off on safety before any second depot starts. Ingrid decides on the next depot at the review after that.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson had one depot, one month and one rate. A real expansion decision covers many sites and several years, and other people check your numbers.

| | In this lesson | On a real project |
| --- | --- | --- |
| Comparison | One similar depot | Several sites, or the same site in an earlier period, with an analyst’s help |
| Value of time | One agreed hourly rate | Rates by role, with overtime and agency staff priced separately |
| Costs | A setup cost and a monthly cost | Licenses, support, training, travel and the customer’s own staff time |
| Timing | One month, then a forecast | Years, with a slow start at each site |
| After approval | The lesson ends | Someone measures whether the benefit arrived |

**Finance has names for the two kinds of benefit.** The UK Treasury’s Green Book is the government’s guidance on appraising spending, and its 2026 edition draws the line this lesson draws. A cash-releasing benefit affects the income or spending of a public body, and its example is an efficiency saving that reduces labor costs. A non-cash-releasing benefit does not. Your customer’s finance partner may use other words. Ask which, and adopt them.

**Optimism is predictable, so adjust for it.** The same guidance describes optimism bias as a demonstrated, systematic tendency to be too hopeful about costs, benefits and how long things take. It tells practitioners to adjust for it openly at the start, by raising cost and time estimates and lowering benefit estimates. It also asks for sensitivity analysis and for **switching values**, which are the values an assumption would have to reach for the option to stop being worth doing. The threshold you found in the first exercise is a switching value.

**The comparison has a name.** Analysts call the subtraction in step 1 difference-in-differences. It assumes that the two groups would have moved in the same way without the change. Two depots and one month cannot test that. Say so in the limit line.

**Payback is the simplest measure, and it has known gaps.** The payback period ignores the time value of money and ignores what happens after the payback date. Finance will use other measures for a decision that runs over several years.

**Public announcements use the same two kinds of claim.** In February 2024 the payments company Klarna announced that its AI assistant was doing the equivalent work of 700 full-time agents, and that it was estimated to drive a $40 million profit improvement that year. The first statement is about capacity. The second is about money, and the release labels it as an estimate. Both are the company’s own figures. In May 2025 its chief executive said the assistant’s share of the work was still growing, while the company was also hiring people for harder conversations. Work equal to 700 agents is a measure of capacity. It does not tell you how many people the company needs.

**Someone measures afterwards.** Keep the readout to one page and put the working in an appendix. After approval, name the person who will measure the result at each new site, and the date.

The simple version in this lesson breaks in three places.

- **Freed minutes arrive in small pieces.** Two minutes saved on each of 1,200 cases is 40 hours on paper. Nobody can roster two-minute pieces. The [field case](#field-case) is that problem.
- **An hour is not always worth the same.** An hour of overtime avoided is cash. An hour inside a salaried shift is capacity. One rate hides the difference.
- **Sites differ.** A second depot may have a different mix of cases, a different roster and a different starting time per case. Each new site needs its own baseline.

> [!WARNING]
> Never turn released hours into a number of jobs in a readout. Decisions about staffing belong to the customer’s management, and where they affect employment, to its human resources and legal teams. Your figure is hours and the condition for using them.

### A real case

The UK Cabinet Office’s Next Generation Shared Services strategy set out to move the back-office functions of up to 14 government departments, and the public bodies attached to them, into two independent shared service centers. The original forecast was savings of £128 million a year. In May 2016 the National Audit Office, which audits UK government spending, published a [report on the program](https://www.nao.org.uk/reports/shared-service-centres/). In their first two and a half years the centers had delivered £90 million of savings to their customers, at a cost of £94 million. The report says the savings fell short because some departments had not outsourced and transformed their back-office work as planned. The forecast had also depended on every customer moving to a single shared system. Because of delays in designing, building and testing it, only 2 of the 26 planned customers had moved. Meanwhile costs rose, mostly because departments had to keep old systems running for longer. The auditors found that the Cabinet Office had not secured enough support from departments early on, and had no single business case that covered the centers and the departments together. At the time of the report the Cabinet Office still estimated total savings of £484 million by 2023-24, at a cost of £159 million. The auditors concluded that the program had made savings and had not yet achieved value for money.

Take three things from it. The forecast rested on a condition, that departments would move and change how they worked. When the condition slipped, the value slipped while the costs kept running. Two and a half years in, savings were still below costs, which is why the month of payback matters as much as the size of the benefit. And without one business case, it was hard to show each department how its choices affected the whole program.

### Project task

Build the readout for a pilot of your own. Allow 60 to 90 minutes. You need a spreadsheet or Python, and a timer.

A fictional company, Marlowe Dental Group, runs six clinics. Receptionists phone patients to confirm appointments. For one month, one clinic used a text-message assistant that confirms appointments and updates the diary. A second clinic worked as usual.

| Fact | Value |
| --- | --- |
| Confirmations at the pilot clinic | 900 a month |
| Receptionist time per confirmation, pilot clinic | 5 minutes before, 3 during |
| Receptionist time per confirmation, comparison clinic | 5 minutes before, 4.5 during |
| Value of a receptionist hour, agreed with the practice manager | $28 |
| Running cost | $350 a month for each clinic |
| Setup cost | $1,400 for each clinic |
| Patients sent a wrong appointment time during the pilot | None |
| Pilot agreement | Expand only if the monthly net value is positive and no patient is sent a wrong time |

1. **Build the basic version.** Work out the relative gain, the hours released, the potential value, the monthly net value and the payback period at full use. Write a five-line readout.
   **Check.** You get 1.5 minutes, 22.5 hours, $630, $280 and 5 months. Your first line is a decision. The word “savings” does not appear next to the hours.
2. **Extend it.** The practice manager thinks only part of the freed time can be used at the front desk. Build a table of monthly net value for 1.0, 1.5 and 2.0 minutes saved against 60%, 80% and 100% of the hours being usable. Mark the cells where the decision changes, and find the smallest relative gain that covers the running cost when every hour is usable.
   **Check.** The table has nine cells and two of them are negative. At 1.5 minutes and 80% the net is $154. The switching value is about 0.83 minutes.
3. **Harden it.** Assume 1.5 minutes and 80% usable. Use reaches half of the full effect in month 1, three quarters in month 2 and all of it from month 3. Find the payback month and the lowest running total for one clinic. Add the safety condition so that one wrong appointment time returns “hold” whatever the value. Then record yourself giving the readout in 90 seconds and score it with the four points under [Interview](#interview). For the third point, state the result of the safety condition, since this pilot had no missed case.
   **Check.** Payback falls in month 12 and the lowest point is −$1,498. Your function returns “hold” for a positive value with one wrong time. Your recording scores four, and it names one result that would change your answer.

Keep the table, the script and the readout. They prepare you for the customer memo in the first portfolio project, [CAP-01](../CAP-01/README.md), where a decision has to rest on counts that a reader can check.

### Keep learning

- [The readout](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md), a four-sentence template from Priyanka Vergadia’s FDE cookbook. Fill it in for your last project in five minutes. Suits a Basic reader.
- [Payback Period Method](https://openstax.org/books/principles-finance/pages/16-1-payback-period-method), section 16.1 of OpenStax Principles of Finance, free to read online. A worked example with a table, followed by the method’s three weaknesses. Suits a Basic reader.
- [Writing for understanding](https://digital.gov/guides/plain-language/writing) in the U.S. government’s plain language guides. Short advice on active voice and short sentences. Use it to edit your readout. Suits a Basic reader.
- [The Green Book (2026)](https://www.gov.uk/government/publications/the-green-book--2) from the UK Treasury. In chapter 6 of the main document, read the passages on cash and non-cash benefits, optimism bias, and sensitivity analysis and switching values. Suits an Intermediate reader.
- [Difference-in-Differences](https://mixtape.scunning.com/09-difference_in_differences), a chapter of Scott Cunningham’s Causal Inference: The Mixtape, free to read online. It explains the assumption behind subtracting a comparison group’s change and how analysts test it. Suits an Advanced reader.

## Sources

- [U.S. Digital Services Playbook, Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md#checklist) asks the product owner to document estimated costs and funding sources.
- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/readout.md?plain=1#L5-L10) connects an observed change to its business meaning and a decision.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/one-page-scope.md?plain=1#L5-L13) prompts agreement on the baseline, target, timeframe and owner.
- [National Audit Office, Shared service centres](https://www.nao.org.uk/reports/shared-service-centres/), 20 May 2016, reports the savings, the costs, the forecast, the 2 of 26 customers and the finding on the business case. The [full report](https://www.nao.org.uk/wp-content/uploads/2016/05/Shared-services-centres.pdf) adds the finding on departments’ support, in paragraph 15.
- [HM Treasury, The Green Book (2026)](https://www.gov.uk/government/publications/the-green-book--2) defines cash-releasing and non-cash-releasing benefits, optimism bias, sensitivity analysis and switching values.
- The OpenStax and Cunningham pages under Keep learning support the statements about payback and difference-in-differences.
- [Klarna press release, 27 February 2024](https://www.klarna.com/international/press/klarna-ai-assistant-handles-two-thirds-of-customer-service-chats-in-its-first-month/) contains the statements about capacity and estimated profit. [CMSWire, 20 May 2025](https://www.cmswire.com/contact-center/klarna-ceo-were-giving-ai-more-customer-service-work-not-less/) reports the later interview.

All outside pages were opened on 25 December 2026.

---

[← Product feedback and reusable patterns](../FLD-05/README.md) · [Customer delivery](../../topics/FLD.md) · [Engagement economics and statements of work →](../FLD-07/README.md)
