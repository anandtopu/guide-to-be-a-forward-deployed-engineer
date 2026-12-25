# FLD-07 · Engagement economics and statements of work

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 7 of 8

**35 minutes** · Intermediate · Python 3.10+ for the example · Builds on [FLD-05](../FLD-05/README.md), [DSC-05](../DSC-05/README.md)

**Goal.** Price a customer engagement, separate shared work from custom work and turn a new request into a signed change.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **statement of work** says what you will deliver, what it assumes, what it costs and how anyone can change it. **Effort** is the working days you expect to spend. The **price** is what the customer pays. The **margin** is what remains after your company pays its own costs.

Think of a caterer quoting for a wedding. Driving to the venue, serving and cleaning up take paid hours too. A line you forget in your estimate becomes a loss nobody chose.

Every figure in this lesson is fictional. Your finance and legal teams own real rates and contract wording.

## Scenario

A group of nine veterinary clinics wants blood test results to appear in each animal’s record. Today a nurse retypes them. Rosa runs operations for the clinics and signs the agreement. Your product manager, Idris, says other customers have asked for the same laboratory connection.

Rosa wants a price by Thursday. Your first draft lists only the connector and the field mapping. It leaves out training, travel and the weeks after launch.

### How it works

Sort each piece of work by who will benefit.

- **Shared work** goes into the product and serves later customers, like the laboratory connector.
- **Custom work** helps only this customer, like mapping results to these clinics’ own fields.

Billing Rosa for shared work asks her to fund a product others will use. Leave it out of her price only if the product team agrees in writing to pay for it. Your company still spends those days, but from the product budget.

Three more terms belong in the agreement. An **assumption** is something the price depends on, such as test access by day one. An **exclusion** names work the price does not cover. A **ceiling** is the most the customer can be charged for the agreed work without signing again.

## Worked example

Use $1,200 a day as the customer’s rate, $800 a day as your company’s cost and $1,500 a trip. Travel is billed at cost, so it adds no margin.

| Work | Days | Who pays |
| --- | ---: | --- |
| Laboratory connector | 8 | Product team |
| Clinic field mapping | 6 | Rosa |
| Acceptance and training | 4 | Rosa |
| Support, one day a week for four weeks | 4 | Rosa |

1. Add Rosa’s days. Six, four and four make 14 custom days, or $16,800. Two trips add $3,000. Her price is $19,800.
2. Subtract your costs. Fourteen days cost $11,200 and travel costs $3,000. The margin is $5,600, about 28% of the price.
3. Test the funding assumption. If Idris never confirms the eight shared days, they cost this job another $6,400. The margin falls to minus $800. Get his approval in writing before you send the quote.
4. Set the ceiling at $22,000 and write one exclusion. “Results from any second laboratory are out of scope.”

In week three Rosa writes, “We just signed with a second lab. Can you add it while you’re here?” You estimate six more custom days. That is $7,200 and brings the total to $27,000. The work is excluded, so it needs a **change request**, a short document that adds the new work, price and dates to the agreement once both sides sign. This one must also raise the ceiling.

```mermaid
stateDiagram-v2
    [*] --> Raised
    Raised --> Sized: estimate days and dates
    Sized --> Signed: both sides approve
    Sized --> Deferred: keep for later
    Sized --> Declined: customer says no
    Signed --> Working: start the new work
```

Only a signature leads to work. Deferring or declining a request leaves the original plan in place.

Suppose you absorb the six days as a favor. They cost your company $4,800 and leave $800 of the $5,600 margin. The launch may slip too, and Rosa never agreed to that.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py FLD-07`.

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

### 1. Change the support period

Rosa asks for six weeks of support in place of four, still one day a week, and a third trip. Keep the other lines and the product funding. Find the new price and margin.

<details>
<summary>Check your answer</summary>

Custom work is now 6 + 4 + 6 = 16 days, or $19,200. Three trips add $4,500, so the price is $23,700. Each custom day earns $400 of margin, giving $6,400. The price exceeds the $22,000 ceiling, so agree on a higher one before anyone signs.

</details>

### 2. Write the change request

The second laboratory still needs six days. Rosa can approve only the $2,200 left between the $19,800 price and the $22,000 ceiling.

1. Choose something useful that fits her limit.
2. Write a change request of at most eight lines. Include the request, days, price, effect on dates, what stays the same, who decides and by when.
3. Ask a peer what Rosa gets for her money. If they answer “the second lab”, rewrite it.

<details>
<summary>Check your work</summary>

One day costs $1,200 and leaves $1,000, which cannot buy a second.

“Request: test sample files from the second laboratory and report what a full connection needs. One day, $1,200, for a new total of $21,000. The test follows the first launch, so that date holds. Until a later change is signed, nurses keep typing the second laboratory’s results. Rosa decides by Friday.”

Approval of this one day does not approve the other five.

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

## Handoff

“Rosa has a signed price of $19,800 for the first laboratory, with a $22,000 ceiling. Idris owns the connector after launch. Rosa decides on the one-day file test by Friday.”

## Sources

- [U.S. Digital Services Playbook, Play 5](https://github.com/usds/playbook/blob/gh-pages/_plays/05.md) asks what the scope and deliverables are, and wants frequent deliverables with room to adjust priorities.
- [18F guide to deciding what to buy](https://guides.18f.org/derisking/federal-field-guide/deciding-what-to-buy/) recommends paying for time and materials under a not-to-exceed ceiling for agile software work. It addresses U.S. federal agencies and was archived in January 2025.
- [OpenAI forward deployed role in New York](https://jobs.ashbyhq.com/openai/533c0fc9-b773-476d-9f96-a0528efbab0e) listed preparing detailed scopes of work when read on 25 December 2026. The link may stop working when the role closes.

---

[← Executive readout and expansion](../FLD-06/README.md) · [Customer delivery](../../topics/FLD.md) · [Status reports, risks and decisions →](../FLD-08/README.md)
