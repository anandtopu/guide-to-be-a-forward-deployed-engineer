# FLD-07 · Engagement economics and statements of work

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 7 of 8

**45 minutes** · Advanced · Python 3.10+ for the example · Builds on [FLD-05](../FLD-05/README.md), [DSC-05](../DSC-05/README.md)

**Goal.** Price a customer engagement, separate shared work from custom work and turn a new request into a signed change.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is a field exercise in arithmetic and plain writing. You will price a small job, write the agreement for it and answer a customer who asks for more. You need paper or a spreadsheet, and a text editor. The Python example is optional.

Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). This lesson teaches a method. It is not legal or financial advice. Your finance and legal teams decide real rates and contract wording.

**You should be able to**

- Tell a shared product feature from one customer’s settings, as in [FLD-05](../FLD-05/README.md#key-idea).
- Write a test that finished work must pass, and name what an agreement leaves out, as in [DSC-05](../DSC-05/README.md#key-idea).
- Work out one number as a percentage of another. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) is a short primer.
- Optional, for the code. Run one command in a terminal, as in [ENG-01](../ENG-01/README.md), and read a short Python function. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains the pieces. The three exercises need no code.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Statement of work.** The document that says what you will deliver, what it assumes, what it costs and how it can be changed. Often shortened to SOW. New in this lesson.
- **Margin.** What is left of the price after your company has paid its own costs. New in this lesson.
- **Shared work.** Work that goes into the product, where later customers will use it too. New in this lesson.
- **Custom work.** Work that helps only this customer. New in this lesson.
- **Price ceiling.** The most a customer can be charged for the agreed work without signing again. This lesson shortens it to ceiling. New in this lesson.
- **Change request.** A short document that adds new work, its price and its dates to a signed agreement, once both sides sign. New in this lesson.
- **Exclusion.** Something the agreement says this work will not do or claim. Taught in [DSC-05](../DSC-05/README.md).
- **Assumption.** A number or condition you are using without having measured it. Taught in [DSC-04](../DSC-04/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. Three clinics want lab results to appear in their records. Each clinic names its fields differently. Which part is shared, and which part belongs to each clinic?</summary>

Bringing the results in is shared, because it does the same thing for everyone. The list that matches the lab’s field names to one clinic’s own names belongs to that clinic. If you were unsure, revisit [FLD-05](../FLD-05/README.md#key-idea).

</details>

<details>
<summary>2. A job is priced at $10,000 and costs your company $7,000. What is left, and what share of the price is that?</summary>

$3,000 is left. 3,000 ÷ 10,000 = 0.30, or 30% of the price. If you divided by 7,000, read the percentage primer linked above.

</details>

**Pick your path.** New to pricing work: read in order. Have written a statement of work before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **statement of work** says what you will deliver, what it assumes, what it costs and how anyone can change it. **Effort** is the working days you expect to spend. The **price** is what the customer pays. The **margin** is what remains after your company pays its own costs.

Think of a caterer quoting for a wedding. Driving to the venue, serving and cleaning up take paid hours too. A line you forget in your estimate becomes a loss nobody chose.

The caterer’s written quote also protects the couple. If 20 more guests are invited, nobody argues about whether they were included. The caterer names a price, and the couple says yes or no before anyone cooks. A statement of work does the same job. Each part answers a question that would otherwise become an argument.

| Part | Question it answers | In the caterer’s quote |
| --- | --- | --- |
| Deliverables | What will exist at the end? | One hot meal for 80 guests |
| Acceptance | How will we both know it is done? | Served by 19:00, room cleared by midnight |
| Assumptions | What must be true for this price to hold? | The venue has a working kitchen |
| Exclusions | What is not included? | Drinks and the cake |
| Price and ceiling | What will it cost, and what is the most it can cost? | $4,000, and never more than $4,400 without a new signature |
| Changes | What happens when somebody wants more? | A written price for the extra meals, signed first |

**Why a customer cares.** The person who signs has to defend the number to somebody else. A surprise invoice embarrasses them. A clear agreement lets them say in advance what the money buys, what it leaves out and who decides about extras. It protects you too. An engineer who says yes to small favors all month can use up the whole margin without anyone having decided to.

> [!NOTE]
> Agreeing to every request is easy, and so is refusing it. The skill here is the third answer: "Yes, and here is what it takes. Please sign before we start."

## Scenario

A group of nine veterinary clinics wants blood test results to appear in each animal’s record. Today a nurse retypes them. Rosa runs operations for the clinics and signs the agreement. Your product manager, Idris, says other customers have asked for the same laboratory connection.

Rosa wants a price by Thursday. Your first draft lists only the connector and the field mapping. It leaves out training, travel and the weeks after launch.

A **connector** is the piece of software that fetches results from the laboratory’s system. **Field mapping** is the list that says which laboratory field goes into which box in the clinics' records. The missing lines show up only when you ask about the rest of the job.

> **You** "On the day this goes live, who shows the nurses what changed?"
>
> **Rosa** "I assumed you would. There are two shifts, so somebody would have to come in twice."
>
> **You** "And in the first weeks, if a result lands in the wrong record, who looks into it?"
>
> **Rosa** "You, please. My team would not know where to start."
>
> **You** "Which laboratories do you use?"
>
> **Rosa** "One, Ashdell Laboratory. We are talking to another, but nothing is signed."

Three questions found the training, the two trips, the support after launch and a second laboratory that may arrive later.

| Person | What they decide | What they need from you |
| --- | --- | --- |
| Rosa, operations lead | Signs for the clinics | One price, the most it can become and what it leaves out |
| Idris, product manager | Whether the product team pays for shared work | The shared days, and who else has asked |
| Your finance partner | The daily rate and the daily cost | The list of work and the trips |

Success is a page Rosa can sign on Thursday, and a clear way to answer her the next time she asks for something new.

### How it works

Seven steps turn a request into an agreement you can keep.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | List every piece of work, including the parts that are not engineering | A complete list |
| 2 | Estimate each line in days | Effort |
| 3 | Mark each line as shared or custom | Who should pay for it |
| 4 | Multiply the customer’s days by the rate and add travel | The price |
| 5 | Subtract what the work costs your company | The margin |
| 6 | Write assumptions, exclusions, acceptance and a ceiling | The statement of work |
| 7 | Send every new request through a change request | A signed record of each change |

**Step 1 is where money is lost.** Walk through the job in time order: getting access, building, testing, training, launch, the weeks after launch, the handover. Ask who does each thing.

**Step 3 sorts each piece of work by who will benefit.**

- **Shared work** goes into the product and serves later customers, like the laboratory connector.
- **Custom work** helps only this customer, like mapping results to these clinics’ own fields.

Billing Rosa for shared work asks her to fund a product others will use. Leave it out of her price only if the product team agrees in writing to pay for it. Your company still spends those days, but from the product budget.

```mermaid
flowchart TD
    A[One piece of work] --> B{Will later customers use it}
    B -->|No| C[Custom work in the customer price]
    B -->|Yes| D{Has the product team agreed in writing}
    D -->|Yes| E[Shared work paid by the product team]
    D -->|No| F[Stop and settle who pays first]
```

The diagram takes one piece of work at a time. If later customers will not use it, it is custom work and goes into the customer’s price. If they will, ask a second question: has the product team agreed in writing to pay? If yes, it is shared work on the product budget. If no, stop and settle who pays before you send a price.

**Step 6 uses three terms that belong in every agreement.** An **assumption** is something the price depends on, such as test access by day one. An **exclusion** names work the price does not cover. A **ceiling** is the most the customer can be charged for the agreed work without signing again.

The ceiling matters because there are two common ways to charge for the same work.

| | Fixed price | Pay for time, up to a ceiling |
| --- | --- | --- |
| What the customer pays | One agreed amount, whatever it takes | The days actually worked, up to the ceiling |
| If the work takes fewer days | You keep the difference | The customer keeps the difference |
| If the work takes more days | You pay for them | Work pauses at the ceiling until both sides agree what to do |
| Suits | Work you have done before and can describe exactly | Work where something is still unknown |

Rosa’s agreement is the second kind. The field case below is the first.

## Worked example

Use $1,200 a day as the customer’s rate, $800 a day as your company’s cost and $1,500 a trip. Travel is billed at cost, so it adds no margin.

### Step 1. Sort the work

| Work | Days | Who pays |
| --- | ---: | --- |
| Laboratory connector | 8 | Product team |
| Clinic field mapping | 6 | Rosa |
| Acceptance and training | 4 | Rosa |
| Support, one day a week for four weeks | 4 | Rosa |

One engineer does the work in this order. The connector and the mapping take 14 days. Acceptance and training take 4 more, so the launch is at the end of day 18. The support days follow.

### Step 2. Work out the price

Add Rosa’s days. Six, four and four make 14 custom days. 14 × $1,200 = $16,800. Two trips add 2 × $1,500 = $3,000. Her price is $16,800 + $3,000 = **$19,800**.

### Step 3. Work out the margin

Subtract your costs. Fourteen days cost 14 × $800 = $11,200 and travel costs $3,000. The margin is $19,800 − $11,200 − $3,000 = **$5,600**, about 28% of the price.

A shortcut gives the same answer. Each custom day brings in $1,200 and costs $800, so it earns $400. Fourteen of them earn $5,600.

### Step 4. Test the funding assumption

If Idris never confirms the eight shared days, they cost this job another 8 × $800 = $6,400. The margin falls to $5,600 − $6,400 = **minus $800**. Get his approval in writing before you send the quote. One short message is enough.

> "Idris, the laboratory connector is 8 days of shared work. Three other customers have asked for it. Please confirm by Wednesday that the product team funds those days and owns the connector after launch. Without that, I cannot send Rosa $19,800."

### Step 5. Write the agreement

Set the ceiling at $22,000 and write one exclusion. “Results from any second laboratory are out of scope.” The ceiling leaves $2,200 above the price for small surprises inside the agreed work.

Compare weak lines with strong ones before you write the rest.

| Before | What goes wrong | After |
| --- | --- | --- |
| "Integrate lab results, about 2 to 3 weeks, travel extra." | No end point, no price and no limit | "Results from Ashdell Laboratory appear in the animal’s record at all nine clinics. $19,800, never more than $22,000 without a new signature." |
| "Support as needed." | It never ends | "Support one day a week for four weeks after launch." |
| "Client to provide access." | No name and no date | "Rosa’s team gives us a test login by the morning of day 1." |
| "Subject to customer satisfaction." | Nobody can test it | "40 sample results reach the right record, and none reaches a wrong one." |

Here is the filled-in page.

| Part | What Rosa signs |
| --- | --- |
| Purpose | Nurses stop retyping blood test results. |
| Deliverables | Results from Ashdell Laboratory appear in the animal’s record at all nine clinics. Two training sessions, one for each shift. |
| Acceptance | 40 sample results reach the right record and none reaches a wrong one. Two nurses find a result without help. |
| Price | $16,800 for 14 days at $1,200, plus two trips at $1,500. Total $19,800. |
| Ceiling | $22,000. We tell you before we reach it, and we do not pass it without your signature. |
| Paid by others | Our product team pays for the connector and owns it after launch. |
| Assumptions | Test login by the morning of day 1. Rosa’s team supplies the 40 sample results by day 10. |
| Exclusions | Results from any second laboratory are out of scope. |
| Dates | Launch at the end of day 18. Support one day a week for the four weeks after. |
| Changes | Any new work starts after both sides sign a change request. |
| Signed by | Rosa for the clinics. Your engagement lead for your company. |

### Step 6. Answer the new request

In week three Rosa writes, “We just signed with a second lab. Can you add it while you’re here?” You estimate six more custom days. That is 6 × $1,200 = $7,200 and brings the total to $19,800 + $7,200 = **$27,000**. The work is excluded, so it needs a **change request**, a short document that adds the new work, price and dates to the agreement once both sides sign. This one must also raise the ceiling, because $27,000 is more than $22,000.

> **Rosa** "It is the same thing again, isn’t it? Can you slip it in?"
>
> **You** "It is similar, and we reuse the connector. Their files use different test names, so the mapping and the checks have to be done again. That is six days."
>
> **Rosa** "Will it delay the launch?"
>
> **You** "If we start now, yes, by six days. If we start after launch, the first laboratory still goes live on day 18. I will send you one page with the price and both dates."

| Part | Change request 1 |
| --- | --- |
| Request | Add results from the second laboratory. |
| Days and price | 6 days, $7,200. New total $27,000. |
| Ceiling | Rises from $22,000 to $28,000. |
| Dates | Starts after launch. Launch stays at the end of day 18. |
| What stays the same | Every other part of the agreement. |
| Until it is signed | Nurses retype the second laboratory’s results. |
| Decision | Rosa, by Friday. |

```mermaid
stateDiagram-v2
    [*] --> Raised
    Raised --> Sized: estimate days and dates
    Sized --> Signed: both sides approve
    Sized --> Deferred: keep for later
    Sized --> Declined: customer says no
    Signed --> Working: start the new work
```

A request is Raised, then Sized once you have estimated its days and its effect on dates. From there it is Signed, Deferred or Declined. Only a signature leads to work. Deferring or declining a request leaves the original plan in place.

### Step 7. See what a favor costs

Suppose you absorb the six days as a favor. They cost your company 6 × $800 = $4,800 and leave $800 of the $5,600 margin. The launch may slip too, and Rosa never agreed to that.

| Unpaid days | 0 | 2 | 4 | 6 | 8 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Margin left | $5,600 | $4,000 | $2,400 | $800 | −$800 |

```mermaid
xychart-beta
    title "Margin left after unpaid days"
    x-axis "Unpaid days" [0, 2, 4, 6, 8]
    y-axis "Dollars" -1000 --> 6000
    line [5600, 4000, 2400, 800, -800]
```

The chart plots the table. The line starts at $5,600 and falls by $800 for each unpaid day. The margin is gone at day 7, because $5,600 ÷ $800 = 7. Seven days of favors spread over two months are easy to miss.

You may still decide to give something away. Make it a decision: write it as a change request priced at $0, say who approved it and let the customer see it.

<details>
<summary>View the Python example and expected output</summary>

You do not need this code to finish the lesson. `quote` adds up the days and returns the price and the margin. `change` returns the new total and says whether work may start. Three pieces may be new. `days[kind] += count` adds to the number stored under that kind. `{margin / price:.0%}` prints a fraction as a whole percentage. The star in `*change(...)` hands the two returned values to `print` one by one. From the repository root, run `python3 tools/example.py FLD-07`.

<!-- run-example -->
```python
RATE, COST, TRIP = 1200, 800, 1500  # fictional dollars

work = [("lab connector", 8, "shared"), ("clinic field mapping", 6, "custom"),
        ("acceptance and training", 4, "custom"), ("support", 4, "custom")]

def quote(lines, trips, product_funds_shared):
    days = {"shared": 0, "custom": 0}
    for name, count, kind in lines:
        days[kind] += count  # an unknown kind raises KeyError
    price = days["custom"] * RATE + trips * TRIP
    paid_days = days["custom"] + (0 if product_funds_shared else days["shared"])
    return price, price - paid_days * COST - trips * TRIP

def change(price, ceiling, days, signed):
    total = price + days * RATE
    return total, "start" if signed and total <= ceiling else "wait"

price, margin = quote(work, 2, True)
print("price", price, "margin", margin, f"{margin / price:.0%}")
print("no product funding", quote(work, 2, False)[1])
print("second lab", *change(price, 22000, 6, False))
print("signed, new ceiling", *change(price, 28000, 6, True))
assert quote(work, 2, False) == (19800, -800)
assert change(price, 22000, 6, True)[1] == "wait"
```

```text
price 19800 margin 5600 28%
no product funding -800
second lab 27000 wait
signed, new ceiling 27000 start
```

</details>

Look at the last assertion. Even with a signature, the answer is `wait` while the total is above the ceiling. The signed change has to raise the ceiling too.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Estimating only the engineering | Training, travel and support are done unpaid. | Walk through the job in time order and ask who does each thing. |
| Leaving shared work off the quote without written approval | Your job pays for the product. Here, $5,600 becomes minus $800. | Get the product team’s yes in writing before you send the price. |
| Writing "support as needed" | The work has no end, and neither side can say when it is finished. | Give a number of days and an end date. |
| Starting new work because the sponsor asked nicely | The customer is surprised by the invoice, or you are never paid. | Size it, write one page and wait for the signature. |
| Refusing every request that is out of scope | The customer stops telling you what they need. | Offer a price, a smaller version or a later date. |

## Field case

### Site access arrives five days late

A bus depot buys a fixed-price installation that takes two engineers 18 working days. The agreement says this.

> “The depot provides network access on the morning of day 1. After two working days of delay, the depot chooses one option. It may hold the team at $900 per person per day, or release the team until its next free date.”

Access will now arrive on the morning of day 6. Your two engineers are free again on day 11 if released. The depot needs the work finished by day 25.

| Choice | Fee | Work runs | Finishes by day 25? |
| --- | ---: | --- | --- |
| Hold the team | 2 people × 3 days × $900 = $5,400 | Day 6 to day 23 | Yes |
| Release the team | $0 | Day 11 to day 28 | No |

Five days are lost and the first two are free, so three are charged. Show the depot manager both rows by the morning of day 3, before any fee starts. A surprise invoice would start a dispute.

**The deadline moves.** On day 3 you learn that the work can finish as late as day 30. Which option do you recommend, and what do you confirm first?

<details>
<summary>Compare the two options again</summary>

Release the team. Finishing on day 28 leaves two spare days and saves the depot $5,400. First confirm that both engineers are free on day 11. Then get the choice and new dates agreed in writing.

</details>

## Practice

### 1. Basic · Change the support period

Rosa asks for six weeks of support in place of four, still one day a week, and a third trip. Keep the other lines and the product funding. Find the new price and margin.

<details>
<summary>Check your answer</summary>

Custom work is now 6 + 4 + 6 = 16 days, or $19,200. Three trips add $4,500, so the price is $23,700. Each custom day earns $400 of margin, giving $6,400. The price exceeds the $22,000 ceiling, so agree on a higher one before anyone signs.

If you found a larger margin, check that you did not count the third trip as profit. Travel is billed at cost.

</details>

### 2. Intermediate · Write the change request

The second laboratory still needs six days. Rosa reads change request 1 and says she cannot raise the ceiling this quarter. She can approve only the $2,200 left between the $19,800 price and the $22,000 ceiling.

1. Choose something useful that fits her limit.
2. Write a change request of at most eight lines. Include the request, days, price, effect on dates, what stays the same, who decides and by when.
3. Ask a peer what Rosa gets for her money. If they answer “the second lab”, rewrite it. If you are working alone, wait an hour, read it aloud and answer the question yourself.

<details>
<summary>Check your work</summary>

One day costs $1,200. Of the $2,200, that leaves $1,000, which cannot buy a second day.

“Request: test sample files from the second laboratory and report what a full connection needs. One day, $1,200, for a new total of $21,000. The test follows the first launch, so that date holds. Until a later change is signed, nurses keep typing the second laboratory’s results. Rosa decides by Friday.”

Approval of this one day does not approve the other five.

A common mistake is to offer "a start on the second laboratory". That sounds like a promise to finish. Name a result Rosa can hold: a one-page report that says what the full connection needs.

</details>

### 3. Advanced · Choose an offer when the estimate is a range

Allow 45 to 60 minutes. Paper or a spreadsheet is enough.

A year later Rosa wants three years of old results moved into the animals' records. The old files come from several systems, and nobody knows how clean they are. This time you estimate each line three ways, as in the [sensitivity check in DSC-04](../DSC-04/README.md#worked-example).

| Work, all custom | Low | Likely | High |
| --- | ---: | ---: | ---: |
| Mapping the old fields | 4 | 6 | 9 |
| Moving 36 months of results | 5 | 8 | 16 |
| Acceptance and training | 3 | 4 | 6 |
| Total days | 12 | 18 | 31 |

The rate is still $1,200 a day and the cost $800. Leave travel out. You can make one of two offers.

- **Offer A.** A fixed price of $24,000.
- **Offer B.** $1,200 for each day worked, up to a ceiling of $24,000. At the ceiling, work pauses until both sides sign.

Hand in five things.

1. A table with the customer’s bill and your margin for both offers at 12, 18 and 31 days.
2. The number of days at which offer A earns nothing.
3. The offer you recommend to Rosa, in two sentences she would accept.
4. Offer B is signed. At the end of day 12, mapping is finished and took 6 days. The other 6 days moved 12 of the 36 months. Acceptance and training still need 4 days. Forecast the total days and the bill at this pace.
5. The message you send Rosa on day 12, with two options and a date.

<details>
<summary>Compare with a worked solution</summary>

**1. The two offers.**

| Days the work takes | A: bill | A: margin | B: bill | B: margin | B: days still unsigned |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 12 | $24,000 | $14,400 | $14,400 | $4,800 | 0 |
| 18 | $24,000 | $9,600 | $21,600 | $7,200 | 0 |
| 31 | $24,000 | −$800 | $24,000 | $8,000 | 11 |

The ceiling pays for $24,000 ÷ $1,200 = 20 days. In the high case, offer B stops at day 20 with 11 days of work left.

**2. Thirty days.** $24,000 ÷ $800 = 30. On day 31 the fixed price loses money.

**3. Recommend offer B.** "We do not know how clean the old files are, and a fixed price would charge you for that doubt even if they turn out to be easy. With this offer you pay only for the days we use, and you decide what happens if we get near $24,000."

Offer A is defensible if Rosa needs one certain number. Say that she pays more for that certainty in the low and likely cases.

**4. Twenty-eight days and $33,600.** Twelve months took 6 days, so one month takes half a day. The other 24 months need 12 days. 12 + 12 + 4 = 28 days, and 28 × $1,200 = $33,600. That is $9,600 over the ceiling.

**5. One possible message.**

> "Rosa, moving the old results is slower than our likely estimate. After 12 days we have moved 12 of 36 months. At this pace the whole job takes 28 days and costs $33,600, which is $9,600 above the ceiling. You have two choices. **One.** Stay within $24,000. We move the most recent 20 months, train your team and stop. The other 16 months stay in the old system. **Two.** Raise the ceiling to $33,600 and we move all 36 months. Please choose by noon on day 14. Until then we keep moving the most recent months, which both choices need."

The 20 months come from the ceiling. It pays for 20 days. Twelve are spent and four are kept for acceptance and training, which leaves 4 days, or 8 more months. 12 + 8 = 20.

**How to check yourself.** If your forecast is 34 days, you counted all 36 months again and forgot that 12 are done. If your first option moves 28 months, you left no days for acceptance and training. If your message goes out on day 20, Rosa’s only choices are to pay more or to stop with nothing tested.

**What a reviewer would look for.** The message goes out while there are still eight paid days to steer, and each option ends with something tested and usable.

</details>

## Quiz

1. A job needs ten custom days at $1,000 and one $2,000 trip billed at cost. Five shared days are funded by the product team in writing. What does the customer pay?
   - A. $10,000, because travel is an internal expense
   - B. $12,000, because custom days and travel are billed
   - C. $17,000, because all fifteen days are real effort

2. The agreement excludes extra reports. Midway through, the sponsor asks for one in a chat message. It needs four days. What should you do first?
   - A. Build it now and add the four days to the final invoice
   - B. Decline it, because excluded work can never be added
   - C. Size it, send a change request and await a signature

3. An engagement was planned to earn a $5,000 margin at a fixed price. The team quietly absorbs eight extra days that cost the company $700 each. What happens to the margin?
   - A. It becomes a loss of $600
   - B. It stays at $5,000
   - C. It falls to a profit of $600

<details>
<summary>Answers and explanations</summary>

1. **B** — Ten days cost $10,000 and the trip adds $2,000. The product team covers the shared days.
2. **C** — An exclusion marks where a new agreement is needed.
3. **A** — Eight days at $700 cost $5,600. Taking that from $5,000 leaves minus $600. A fixed price protects the customer, so the cost is yours.

</details>

## Interview

In three minutes, answer a sponsor who says, “It’s a tiny addition. Can’t you do it for free?” Halfway through, learn that the launch date cannot move. Score one point each for sizing the request in days, naming the effect on the launch, offering a smaller or later option, and saying who signs and by when.

To practice, answer aloud with a timer running, then score yourself.

- **Size.** You give a number of days before you give an opinion.
- **Launch.** You say what happens to the date if the work starts now.
- **Another option.** When the date is fixed, you offer a smaller version now or the full version after launch.
- **Signature.** You name the person and the day.

Repeat until you can score four without notes.

## Handoff

A good handoff gives an outcome, a limitation, a next action and an owner. Write yours for Rosa’s job, then compare. Find all four in this one.

> “Rosa has a signed price of $19,800 for the first laboratory, with a $22,000 ceiling. Idris owns the connector after launch. Rosa decides on the one-day file test by Friday.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson had one rate, one engineer and one page. A real engagement has a legal agreement above the statement of work, several roles and a finance system.

| | In this lesson | On a real project |
| --- | --- | --- |
| Paper | One page | A master agreement with the legal terms, and a statement of work for each piece of work |
| Rates | One daily rate | A rate for each role |
| Estimate | One number for each line | A range, checked by another engineer |
| Changes | One page and two signatures | The same page, with finance and the account team in the loop |

**Know which kind of contract you are in.** The United States government’s purchasing rules, the Federal Acquisition Regulation, describe both kinds from this lesson. Part 16 says a firm-fixed-price contract places maximum risk on the contractor. It allows a time-and-materials contract only when the extent of the work cannot be estimated accurately in advance, and it points out that such a contract gives the contractor no profit incentive to control costs. The same section requires a price ceiling that the contractor exceeds at its own risk. The 18F guide to buying custom software recommends the second kind for work whose requirements are still being discovered.

**Teams have rules for small changes too.** GitLab publishes how its professional services team works. A change to scope that needs more money goes through a change order, which is another name for a change request. A change that fits the signed duration and budget needs no change order, but the project manager must get the customer’s written confirmation and file it. Starting before the paperwork is finished needs approval from the team’s leaders, and GitLab gives that situation a name: work at risk. Its scoping guidelines add a rule for estimates. Any estimate above $50,000 is reviewed by a technical architect before a statement of work is written.

**You can read a real template for free.** Common Paper publishes a standard professional services agreement written by a committee of more than 40 lawyers. Its cover page has blanks for the services, the deliverables, the fees and the term. Its change order clause says that a change binds nobody until both sides agree to it in writing.

```mermaid
sequenceDiagram
    participant C as Customer sponsor
    participant E as Engineer
    participant P as Product manager
    participant F as Finance
    C->>E: Can you add this
    E->>P: Is any of it shared work
    P-->>E: Written yes or no
    E->>F: Days, price and new ceiling
    F-->>E: Approved to offer
    E->>C: One page change request
    C-->>E: Signed and work can start
```

The diagram follows one request on a real project. The engineer gets a written answer from the product manager about shared work, then finance’s approval for the days, the price and the new ceiling. The customer signs a one-page change request, and only then can the work start. Ask in your first week how long this loop takes.

The simple version in this lesson breaks in three places.

- **Your own days may be funded in another way.** A company may bill for its engineers or treat them as a cost of winning a customer. Ask who pays for yours. A change request still helps when the price is $0, because the days and dates are real.
- **Who owns the result is a legal question.** The agreement should say who may reuse the code you write on site. Your legal team decides the wording.
- **Assumptions fail quietly.** Check each one on its due date, and write to the customer the same day if it was missed.

> [!WARNING]
> Never agree to a price, a discount or a contract term in a conversation on site. Say, "I will send you that in writing," and ask the person at your company who has the authority to offer it.

### A real case

The Australian state of Queensland needed to replace the payroll system of its public health service, and on 5 December 2007 it signed a contract with IBM Australia. In 2013 a Commission of Inquiry published a [report on what went wrong](https://cabinet.qld.gov.au/documents/2013/aug/health%20payroll%20response/Attachments/Report.pdf). Two early statements of work gave IBM about a month in total to define what the new system had to do. The next, known as SOW 8, was the agreement to build it. The price was about 6.2 million Australian dollars, and SOW 8 first aimed for launch in late September 2008. The system went live in March 2010, after nine changes of date. The state paid IBM $25.7 million, more than four times the original price, and many staff were paid wrongly or not at all.

The commissioner gave two related reasons for the rising price. The first was scope. The state did not tell IBM everything the payroll needed to do, and it accepted scope documents that were incomplete and full of reservations. The report says most of the later changes should have been included from the start. The second was that faults were handled one at a time as they appeared, and the state paid for work that the original scope should have contained. In mid-2009 one large change cost $9 million and was meant to settle the scope for good. The report says it did not. IBM argued that it depended on the customer to supply the requirements. The commissioner found that both sides shared that duty. The report also names a better way to find the scope: sit beside a payroll clerk and watch how the job is done. That was skipped because the time allowed was so short.

Take two things from it. The big change in 2009 was signed by both sides, and it still could not repair an unclear agreement. And when request after request turns out to be something the customer always needed, stop and rewrite the scope before you price the next one.

### Project task

Price a job, sort its requests and keep watch on the ceiling. Allow 60 to 90 minutes. You need a text editor and Python. A spreadsheet works for the first two steps.

A fictional company, Tarrowby Archives, stores paper delivery notes for shipping firms. It wants to search them by customer name and date.

| Work | Days | Kind |
| --- | ---: | --- |
| Document connector | 6 | Shared |
| Indexing rules for Tarrowby’s forms | 5 | Custom |
| Acceptance and training | 3 | Custom |
| Support, one day a week for three weeks | 3 | Custom |

The rate is $1,000 a day, the cost is $650 a day and one trip costs $900, billed at cost. The ceiling is $14,000. The agreement excludes any second type of document. Its acceptance test says that a search finds a name with or without its accents.

1. **Build the basic version.** Work out the price, the margin with product funding and the margin without it. Write the one-page statement of work with every part from the [worked example](#worked-example).
   **Check.** You get $11,900, $3,850 and −$50. Someone who has not seen this lesson can read your page and tell you what is excluded, who signs and what happens to a new request.
2. **Extend it.** Three requests arrive in one week. Rename two search fields, half a day. Add invoices as a second type of document, four days. Searches for "Jose" miss "José". Write a rule or a function that sorts any request into one of three answers. Use `fix, no charge` when the signed acceptance test already promises it. Use `change request` when the agreement excludes it or it would pass the ceiling. Use `confirm in writing` for small work that is neither, as GitLab’s team does above. Work out each new total from the original $11,900, then write the reply to each request.
   **Check.** Renaming the fields is `confirm in writing`, because the total of $12,400 stays under the ceiling and nothing excludes it. The invoices are a `change request` with a total of $15,900 and a new ceiling. The missed accents are `fix, no charge`, because the acceptance test already promises them.
3. **Harden it.** Set the three requests aside. Keep a file with the custom days worked each week and the days you think are left. Write a short script that forecasts the total, including the trip, and warns you when it passes the ceiling. Make it reject a line whose kind is neither shared nor custom. In Python, `raise SystemExit("message")` stops a script and prints the message.
   **Check.** With 8 days worked and 5 left, the forecast is $13,900 and there is no warning. With 8 worked and 6 left, it is $14,900 and the warning says $900 over. A line marked `misc` stops the script with a clear message.

Keep the page, the three replies and the script. They show an interviewer that you can protect both sides of an agreement.

### Keep learning

- [Professional Services Agreement](https://commonpaper.com/standards/professional-services-agreement/) from Common Paper. A free standard contract with a fill-in cover page. Read the cover page and the change order clause. Suits a Basic reader.
- [Structure budgets and contracts to support delivery](https://playbook.usds.gov/#play5), play 5 of the U.S. Digital Services Playbook. A short checklist from the buyer’s side. Read it to see what a careful customer will ask you for. Suits a Basic reader.
- [Professional Services Project Management](https://handbook.gitlab.com/handbook/customer-experience/professional-services-engineering/project-mgmt/) in the GitLab handbook. Read the sections on scope changes, change orders and work at risk. Suits an Intermediate reader.
- [Deciding what to buy](https://guides.18f.org/derisking/federal-field-guide/deciding-what-to-buy/) in the 18F guide. A long argument for paying for time under a ceiling when requirements will change. Suits an Intermediate reader.
- [Part 16, Types of Contracts](https://www.acquisition.gov/far/part-16) of the Federal Acquisition Regulation. Read 16.202 and 16.601 for who carries the risk under each kind. Suits an Advanced reader.

## Sources

- [U.S. Digital Services Playbook, Play 5](https://github.com/usds/playbook/blob/gh-pages/_plays/05.md) asks what the scope and deliverables are, and wants frequent deliverables with room to adjust priorities.
- [18F guide to deciding what to buy](https://guides.18f.org/derisking/federal-field-guide/deciding-what-to-buy/) recommends paying for time and materials under a not-to-exceed ceiling for agile software work. It addresses U.S. federal agencies and was archived in January 2025.
- [One-page scope](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/one-page-scope.md) from Priyanka Vergadia’s FDE cookbook shows the same habit in a forward deployed engineer’s template. It asks for an outcome, a baseline, a target with a date, who has to say yes and what is out of scope.
- [Queensland Health Payroll System Commission of Inquiry, Report, 31 July 2013](https://cabinet.qld.gov.au/documents/2013/aug/health%20payroll%20response/Attachments/Report.pdf) reports the prices, the dates, the $9 million change and the findings on scope, in its chapter on the contract. This copy is on the Queensland Cabinet site. The report was also tabled in parliament as paper 5413T2967.
- [Federal Acquisition Regulation, Part 16](https://www.acquisition.gov/far/part-16) describes firm-fixed-price contracts in 16.202 and time-and-materials contracts in 16.601.
- [GitLab handbook, Professional Services Project Management](https://handbook.gitlab.com/handbook/customer-experience/professional-services-engineering/project-mgmt/) describes change orders, written confirmation and work at risk. [EM Scoping Guidelines](https://handbook.gitlab.com/handbook/customer-experience/professional-services-engineering/engagement-mgmt/scoping-information/) gives the $50,000 review rule.
- [Common Paper, Professional Services Agreement](https://commonpaper.com/standards/professional-services-agreement/) contains the cover page and the change order clause. Its [repository](https://github.com/CommonPaper/PSA) describes the committee and the license.

All outside pages were opened on 25 December 2026.

---

[← Executive readout and expansion](../FLD-06/README.md) · [Customer delivery](../../topics/FLD.md) · [Status reports, risks and decisions →](../FLD-08/README.md)
