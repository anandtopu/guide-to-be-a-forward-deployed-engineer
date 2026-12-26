# AIM-06 · AI serving costs and routing

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 6 of 7

**50 minutes** · Intermediate · Builds on [AIM-03](../AIM-03/README.md), [SYS-01](../SYS-01/README.md)

**Goal.** Compare routing strategies using the full cost of a resolved case, including retries and staff time.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is mostly multiplication and one division. The skill is knowing what to put above the line and what to put below it. A calculator is enough for the core path. The examples need Python 3.10 or later and no network.

Every company, price, token count and result here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). Look up your provider’s current prices before you quote a real figure.

**You should be able to**

- Compare hosting options by gates first and cost second, and say what a managed endpoint is. The [worked example in AIM-03](../AIM-03/README.md#worked-example) teaches this.
- Estimate a workload with a count, a time window and a unit of work. [SYS-01](../SYS-01/README.md#key-idea) teaches this.
- Work out a price per unit, such as $3.80 for 2 liters being $1.90 per liter. The [Unit Price page](https://www.mathsisfun.com/measure/unit-price.html) at Math is Fun takes five minutes.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Token (text).** A piece of text that a model handles as one unit. Taught in [AIM-02](../AIM-02/README.md).
- **Rate card.** A provider’s list of prices, usually with one price for input tokens and another for output tokens. New in this lesson.
- **Attempt.** One request sent to a model, whether or not it leads to a useful answer. New in this lesson.
- **Cost per resolution.** Everything you spent on a group of cases, divided by the number of cases that were really solved. New in this lesson.
- **Model routing.** Deciding which model, or which person, handles each case. New in this lesson.
- **Model escalation.** Sending a difficult case to a more capable model after a cheaper one could not finish it. New in this lesson.
- **Retry budget.** A limit you set in advance on how much retrying a job may do. Taught in [INT-02](../INT-02/README.md).
- **Break-even point.** The value at which a change saves exactly nothing. Taught in [DSC-04](../DSC-04/README.md).

**Ready check**

<details>
<summary>1. In AIM-03, a hosting option is the cheapest but its license is not approved. Does its price matter?</summary>

No. The license is a gate, and an option that fails a gate is out before cost is compared. The same order applies here: a cheaper route must still be good enough and allowed. If that was unfamiliar, reread the [key idea in AIM-03](../AIM-03/README.md#key-idea).

</details>

<details>
<summary>2. A service handles 100 cases a day. What else do you need before you can say whether it copes with the busiest minute?</summary>

The number of cases that arrive in that minute, or a peak factor to estimate it. A daily total hides the rush. If you were unsure, reread [How it works in SYS-01](../SYS-01/README.md#how-it-works).

</details>

**Pick your path.** New to AI costs: read in order. Can already price a single request: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A customer may need several model calls before a problem is solved. Count those calls as expenses. Count the customer’s resolved problem only once. Measuring **cost per resolution** makes the comparison meaningful when two routes take different numbers of steps.

A clinic spends $6 handling 12 messages from three patients. If only two patients' requests are resolved, each resolution costs $3. The $0.50 message average answers a different question and conceals the unfinished work.

The same $6 gives three honest numbers. Each answers its own question.

| Divide $6 by | Result | The question it answers |
| --- | --- | --- |
| 12 messages | $0.50 | What does one message cost us to process? |
| 3 patients | $2.00 | What does one patient who writes in cost us? |
| 2 resolved requests | $3.00 | What do we pay for each problem that is really solved? |

Think of hiring a plumber. One charges $40 a visit and needs three visits. Another charges $90 and fixes the leak the first time. The price per visit says the first is cheaper. Your kitchen says otherwise. Model prices per token work like the price per visit.

A customer cares because the cheapest model call often creates the most expensive work. A wrong or unfinished answer lands on a person’s desk, and a person’s time usually costs far more than a few thousand tokens.

## Scenario

Pemberline Leisure runs a membership service that closes 100 cases a day. Twenty ambiguous requests require manual review after a small model runs. Finance asks whether a second model can lower the cost per resolved case.

The finance lead says, "The bigger model costs eight times as much per call. Why would I add it to a system that already works?" That is a fair question, and it has a number for an answer. You succeed when you can show both totals, name everything that is in them, and say what would have to be true for the second model to stop paying for itself.

### How it works

Work in five steps: price one attempt, count every attempt, add the people, agree what "resolved" means, and compare only what changes.

```mermaid
flowchart TD
    A[100 cases] --> B[Small model]
    B --> C[80 resolved]
    B --> D[20 difficult]
    D --> E{Route}
    E -->|Today| F[Staff review all 20]
    E -->|Proposal| G[Second model]
    G --> H[Some resolved]
    G --> I[Staff review the rest]
```

The diagram shows 100 cases entering a small model. It resolves 80 and leaves 20 difficult ones. Today those 20 go straight to staff. In the proposal they go to a second model first, which resolves some of them, and staff review the rest. The small model does the same work in both designs.

#### Step 1. Price one attempt

Models are usually priced per token, with input and output priced separately. Output often costs more. So one attempt costs input tokens times the input rate, plus output tokens times the output rate.

Use this fictional rate card, in dollars per thousand tokens. Real cards often quote a price per million, so check the unit before you multiply.

| | Input tokens per attempt | Input rate | Output tokens per attempt | Output rate |
| --- | --- | --- | --- | --- |
| Small model | 500 | $0.02 | 100 | $0.05 |
| Second model | 800 | $0.10 | 200 | $0.20 |

The second model receives more input because it gets the case and the small model’s notes.

#### Step 2. Count every attempt

An **attempt** is one request sent to a model. Separate the four things that can happen to a case.

| Step | What it is | Does it add cost? | Does it add a case? |
| --- | --- | --- | --- |
| Original request | The first attempt | Yes | It is the case |
| Retry | The same attempt again after a temporary failure | Yes, if billed | No |
| Escalation | A difficult case sent to a more capable model | Yes | No |
| Review | A person finishes the case | Yes, in staff time | No |

Only the first row adds a customer problem. The others add cost to a problem you already counted. Do not assume that a failed attempt was free. Ask the provider’s usage report.

#### Step 3. Add the people

Each human review costs $2 in this lesson. In a real project, time ten reviews and multiply the average minutes by the full hourly cost of the person. Leaving staff out is an easy way to make a cheap model look good by accident.

#### Step 4. Agree what counts as resolved

Decide what counts as a resolution before comparing prices. For example, a support lead could count a case only if it stays closed for seven days. Compare two batches after both have had that long to reopen. Keep the cost of failed attempts in the total even when the associated cases never qualify as resolved.

Write the rule down with the customer. If you choose it after seeing the results, someone will reasonably ask whether you chose the flattering one.

#### Step 5. Compare only what changes

Separate **shared costs** from the costs that change with routing. Both options here run the small model on the same batch. When deciding whether to add a second model, compare its total bill with the human work it saves. Include the small model again when reporting the full cost.

> [!NOTE]
> Routing also changes waiting time and quality. A difficult case now waits for two models before a person sees it, and a confident wrong answer from the second model may never reach a person at all. Report both beside the cost.

## Worked example

Pemberline ran the small model on 100 cases with five extra attempts. Then it tried the second model on the 20 difficult cases, with two extra attempts, and 15 were resolved. Before you read on, guess which is larger: the second model’s bill or the cost of the reviews that remain.

1. **Price the small model.** Divide the token counts by 1,000 to use the quoted rates. A small attempt costs 0.5 × $0.02 for input plus 0.1 × $0.05 for output, or $0.015. With 100 initial attempts and five fully billed retries, that costs $1.575.
2. **Price today’s route.** Send the 20 difficult cases straight to staff. Their reviews add 20 × $2, bringing the batch to $41.575.
3. **Price the proposal.** Try the second model on all 20 cases, with two extra attempts. Each attempt costs 0.8 × $0.10 plus 0.2 × $0.20, or $0.12. The 22 attempts cost $2.64. If the model resolves 15 cases, five human reviews add $10.
4. **Divide.** Add $1.575, $2.64 and $10 to get $14.215. Assuming all remaining cases are resolved by staff, the cost per resolution falls from $0.41575 to $0.14215.

| Cost for 100 cases | Straight to staff | Second model first |
| --- | --- | --- |
| Small model, 105 attempts | $1.575 | $1.575 |
| Second model, 22 attempts | $0 | $2.640 |
| Staff reviews | $40.000 | $10.000 |
| **Total** | **$41.575** | **$14.215** |
| Per resolution, all 100 resolved | $0.41575 | $0.14215 |

The finance lead was right that one large call costs eight times as much as a small one: $0.12 against $0.015. It is also far less than a $2 review. The models are the small part of both columns.

Follow one difficult case through the proposal, and watch the bill.

```mermaid
sequenceDiagram
    participant C as Case 17
    participant S as Small model
    participant L as Second model
    participant P as Staff reviewer
    C->>S: Attempt 1 costs 0.015
    S-->>C: Unsure
    C->>L: Attempt 2 costs 0.12
    L-->>C: No reply but billed
    C->>L: Attempt 3 costs 0.12
    L-->>C: Unsure
    C->>P: Review costs 2.00
    P-->>C: Resolved once
```

The diagram follows one case. The small model is unsure and costs $0.015. The second model’s first reply is lost but billed at $0.12. A retry costs another $0.12 and is also unsure. A person then resolves the case for $2.00. The case cost $2.255 across three attempts and one review, and it counts as one resolution.

One likely failure is worth seeing before the code. If you divide $14.215 by the 127 attempts, you get about $0.11 and a number that improves whenever the system retries more. A measure that gets better as the system gets worse is a trap.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, loops, `raise` and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `not 0 <= solved <= 20` | True when `solved` is below 0 or above 20 |
| `f"batch ${total:.3f}"` | An **f-string**. Python replaces the part in braces with its value. `:.3f` shows three decimal places. The `$` is an ordinary dollar sign |
| `abs(small - 1.575) < 1e-9` | True when the two numbers are almost equal. `abs` drops the minus sign and `1e-9` is one billionth. Computers store most decimals with a tiny error, so an exact `==` can fail |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-06`.

<!-- run-example -->
```python
def bill(attempts, inputs, outputs, in_price, out_price):
    return attempts * (inputs * in_price + outputs * out_price) / 1000

small = bill(105, 500, 100, 0.02, 0.05)
large = bill(22, 800, 200, 0.10, 0.20)

def routed(solved):
    if not 0 <= solved <= 20:
        raise ValueError("invalid resolution count")
    return small + large + (20 - solved) * 2

direct = small + 20 * 2
for total in (direct, routed(15)):
    print(f"batch ${total:.3f}, per resolution ${total/100:.5f}")
assert abs(small - 1.575) < 1e-9
assert routed(1) > direct and routed(2) < direct
```
```text
batch $41.575, per resolution $0.41575
batch $14.215, per resolution $0.14215
```

</details>

The function `bill` prices any number of attempts. `routed` takes the number of cases the second model resolves and rejects a count outside 0 to 20. The last assertion compares two small values of that count with today’s route. You will work out why they matter in the Intermediate exercise.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Dividing by attempts | Retries make the average look better | Divide by cases that were really resolved |
| Leaving out staff time | A cheap model that hands over more work appears to win | Time real reviews and add them to the total |
| Mixing prices per thousand and per million tokens | The estimate is wrong by a factor of 1,000 | Write the unit beside every rate |
| Counting a case as resolved the moment it closes | Reopened cases are hidden savings that never happened | Agree a waiting period and count after it |
| Letting two layers both retry | One case produces many billed requests | Give one layer the retries and cap the total, as in the field case |

## Field case

### Find the hidden multiplier on the provider bill

A supervisor expects at most three model requests per customer case. Their application makes an initial attempt and two retries. The client library inside each attempt also retries twice on certain temporary failures. A **retry budget** caps the total extra attempts allowed for one operation.

Read this fictional trace of a single case. Each number is a distinct provider request. The provider finished processing, but the client lost each response and timed out.

| Application attempt | Provider request IDs |
| --- | --- |
| 1 | 101, 102, 103 |
| 2 | 104, 105, 106 |
| 3 | 107, 108, 109 |

Three attempts at each layer multiply to nine. Assume finance verifies that each completed request costs $0.04. That unresolved case consumed $0.36 before staff stepped in. A timeout alone cannot establish whether a request was billed. Reconcile provider usage against request IDs.

Let one layer own retries, with three total attempts and a case deadline. After that, route to staff. Shortening the wait can increase manual reviews, so measure both charges together.

**Finance changes the limit.** The library stays at two retries. The application may spend at most $0.20 per case on model requests. How many complete application attempts can it allow in the worst case?

<details>
<summary>Check both levels of the budget</summary>

One. A fully retried application attempt costs 3 × $0.04 = $0.12. Two could consume $0.24. To use the remaining $0.08 safely, the application would need control over the individual provider attempts.

</details>

## Practice

### 1. Basic · Explain the extra attempts

Why does the small model have 105 billed attempts but only 100 incoming cases?

<details>
<summary>Check your reasoning</summary>

Five retries consume tokens on existing cases. They add cost without creating five new customer problems.

</details>

### 2. Intermediate · Find the break-even point in five minutes

1. Use the second model’s token prices and 22 attempts to calculate its total charge.
2. Compare `routed(1)` and `routed(2)` to `direct`. Write the smallest number of reviews that must be avoided to save money.
3. Keep the expense of `routed(15)` fixed but assume ten cases reopen. Divide by the remaining resolutions and explain the change.

<details>
<summary>Check your work</summary>

The second stage costs $2.64. Two avoided reviews save $4 and beat that charge. At 90 resolutions, $14.215 / 90 is about $0.158 per resolution. A surprisingly low figure often means dividing by attempts or omitting staff.
A single small attempt costs $0.015. Counting only the original 100 attempts would omit $0.075. In the reopened-case calculation the work already took place, so its cost stays in the numerator.

</details>

### 3. Advanced · Price two routes from a request log

Allow 45 to 60 minutes. Use only the Python standard library.

Averages got Pemberline this far. Finance now wants the figures rebuilt from the request log, and support has a worry: "The second model closes cases that come back a week later." You replay ten cases through both routes. Reviews take different lengths of time, one timeout was billed on each model, and some cases reopened within seven days.

Copy the data into a new file. `SMALL` was run in both routes. `LARGE` was run only in the second.

Three pieces of Python appear in the data.

| Code | What it means |
| --- | --- |
| `{"C6"}` | A **set**, a collection that holds each value once |
| `SMALL + LARGE` | A new list with the rows of both |
| `{f"C{n}" for n in range(1, 11)}` | A set built by a loop. `range(1, 11)` gives 1 to 10, so the set holds `C1` to `C10` |

```python
from collections import Counter

# Fictional rate card, dollars per 1,000 tokens: (input, output)
RATES = {"small": (0.02, 0.05), "large": (0.10, 0.20)}
STAFF_PER_MIN = 0.40
# (case, model, input tokens, output tokens, outcome). Every row was billed.
SMALL = [
    ("C1", "small", 500, 100, "ok"), ("C2", "small", 500, 100, "ok"),
    ("C3", "small", 520, 90, "ok"), ("C4", "small", 480, 110, "timeout"),
    ("C4", "small", 480, 110, "ok"), ("C5", "small", 500, 100, "ok"),
    ("C6", "small", 500, 100, "ok"), ("C7", "small", 900, 100, "unsure"),
    ("C8", "small", 500, 100, "unsure"), ("C9", "small", 500, 100, "unsure"),
    ("C10", "small", 500, 100, "unsure"),
]
LARGE = [
    ("C7", "large", 1200, 200, "ok"), ("C8", "large", 800, 200, "timeout"),
    ("C8", "large", 800, 200, "ok"), ("C9", "large", 800, 200, "unsure"),
    ("C10", "large", 800, 200, "ok"),
]
ROUTES = {
    "staff": {"calls": SMALL, "review": {"C7": 4, "C8": 5, "C9": 6, "C10": 5},
              "reopened": {"C6"}},
    "second model": {"calls": SMALL + LARGE, "review": {"C9": 6},
                     "reopened": {"C6", "C10"}},
}
CASES = {f"C{n}" for n in range(1, 11)}
```

Build these four parts.

1. **Price the log.** Write `price(row)` for one row and `report(route, rework_minutes=0)`. With no rework, a reopened case is not resolved. Return the calls, the model cost, the staff cost and the cost per resolution.
2. **Price the reopened cases.** Suppose a person spends 10 or 15 minutes on each reopened case and then resolves it. Add that cost and count all ten cases as resolved. Print both routes for 0, 10 and 15 minutes.
3. **Find the tie.** Calculate the number of rework minutes per reopened case at which the routes cost the same.
4. **Check capacity.** As in SYS-01, look at the busiest minute. Twelve cases arrive in it, and the provider allows 15,000 tokens a minute, input and output together. Assume every step of a case falls within the same minute. Does each route fit?

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `_, model, tokens_in, tokens_out, _ = row` | Name the values in a row. The underscore marks one the program does not use |
| `sum(map(price, rows))` | Run `price` on every row and add the results |
| `r["review"].values()` | The values of a dictionary without its keys |
| `CASES - r["reopened"]` | The items of the first set that are not in the second |
| `len(CASES) if rework_minutes else ...` | One value or the other. The number 0 counts as false |
| `{x['model']:.4f}` | Inside an f-string, show four decimal places. `:.0f` shows none |
| `Counter(row[0] for row in rows).most_common(1)[0]` | Count how often each case appears, then take the most frequent one with its count |
| `all(... for r in ROUTES.values())` | True when every item passes the test |
| `set(r["review"]) <= CASES` | True when every item of the first set is also in the second |

```python
def price(row):
    _, model, tokens_in, tokens_out, _ = row
    rate_in, rate_out = RATES[model]
    return (tokens_in * rate_in + tokens_out * rate_out) / 1000


def report(route, rework_minutes=0):
    r = ROUTES[route]
    model = sum(map(price, r["calls"]))
    staff = STAFF_PER_MIN * sum(r["review"].values())
    rework = STAFF_PER_MIN * rework_minutes * len(r["reopened"])
    resolved = len(CASES) if rework_minutes else len(CASES - r["reopened"])
    return {"calls": len(r["calls"]), "model": model, "staff": staff,
            "rework": rework, "total": model + staff + rework, "resolved": resolved}


def tokens_per_case(route):
    rows = ROUTES[route]["calls"]
    return sum(row[2] + row[3] for row in rows) / len(CASES)


for rework in (0, 10, 15):
    print(f"rework {rework} min per reopened case")
    for route in ROUTES:
        x = report(route, rework)
        print(f"  {route}: calls {x['calls']}, model ${x['model']:.4f}, "
              f"staff ${x['staff'] + x['rework']:.2f}, resolved {x['resolved']}, "
              f"per resolution ${x['total'] / x['resolved']:.4f}")

base, routed = report("staff"), report("second model")
extra = len(ROUTES["second model"]["reopened"]) - len(ROUTES["staff"]["reopened"])
flip = (base["total"] - routed["total"]) / (extra * STAFF_PER_MIN)
print(f"routes tie at {flip:.1f} rework minutes per reopened case")
for route in ROUTES:
    print(f"{route}: {tokens_per_case(route):.0f} tokens per case, "
          f"{12 * tokens_per_case(route):.0f} in a minute with 12 cases")
most = Counter(row[0] for row in ROUTES["second model"]["calls"]).most_common(1)[0]
print("most calls on one case:", most)

assert all(set(r["review"]) <= CASES for r in ROUTES.values())
assert report("second model", 10)["total"] < report("staff", 10)["total"]
assert report("second model", 15)["total"] > report("staff", 15)["total"]
```

```text
rework 0 min per reopened case
  staff: calls 11, model $0.1731, staff $8.00, resolved 9, per resolution $0.9081
  second model: calls 16, model $0.8131, staff $2.40, resolved 8, per resolution $0.4016
rework 10 min per reopened case
  staff: calls 11, model $0.1731, staff $12.00, resolved 10, per resolution $1.2173
  second model: calls 16, model $0.8131, staff $10.40, resolved 10, per resolution $1.1213
rework 15 min per reopened case
  staff: calls 11, model $0.1731, staff $14.00, resolved 10, per resolution $1.4173
  second model: calls 16, model $0.8131, staff $14.40, resolved 10, per resolution $1.5213
routes tie at 12.4 rework minutes per reopened case
staff: 699 tokens per case, 8388 in a minute with 12 cases
second model: 1239 tokens per case, 14868 in a minute with 12 cases
most calls on one case: ('C8', 3)
```

A correct result has these features.

- **The first comparison flatters the second model.** At $0.40 against $0.91 per resolution it looks like an easy choice. Those figures ignore the work of putting reopened cases right.
- **Rework nearly closes the gap.** At 10 minutes a resolution costs $1.12 with the second model and $1.22 with staff. At 15 minutes the second model is the more expensive route.
- **The tie is at 12.4 minutes.** Without rework the routes differ by $8.1731 − $3.2131 = $4.96. The second route has one more reopened case, and a minute costs $0.40, so 4.96 ÷ 0.40 = 12.4. That is a question you can take to support: how long does a reopened case really take?
- **Capacity is the hidden limit.** The second route needs 14,868 of the 15,000 tokens a minute. One more retry in that minute breaks the limit, and the failures cause more retries. Ask for more capacity, or let difficult cases wait a few minutes.
- **Timeouts are in the bill.** C4 and C8 each paid twice. If the provider confirms that a timed-out request was not billed, remove the row and note where you learned it.

A reviewer would also point at the size of the sample. Ten cases show that the method works. They cannot tell you the true reopen rate. Before a decision, replay a few hundred cases and agree the seven-day rule first. [EVA-06](../EVA-06/README.md) teaches how many are enough.

</details>

## Quiz

1. A service permits one retry. Each service attempt calls a client that permits two retries. What is the maximum number of provider requests for one case?
   - A. Three
   - B. Five
   - C. Six

2. An additional model costs $5 per batch. Each avoided review saves $2. What is the minimum number of reviews it must prevent for a strict saving?
   - A. Five
   - B. Two
   - C. Three

3. What could make a cheaper model call increase cost per resolution?
   - A. Shorter outputs with unchanged quality
   - B. More retries and human interventions
   - C. Lower input rates with unchanged demand

<details>
<summary>Answers and explanations</summary>

1. **C** — The service can run twice. Each run may issue an initial request plus two more, giving 2 × 3 = 6.
2. **C** — Two save $4. Three save $6, which covers the extra $5 with $1 left.
3. **B** — Extra attempts and staff time can outweigh the lower unit price.

</details>

## Interview

**Two minutes.** A provider offers free retries. What else could make escalation unattractive? Score one point for each item.

- Show both token rates.
- Name a latency or quality risk.
- Specify how reopened cases affect resolution counts.

## Handoff

Ask finance to verify billable usage. Support should track reopens and handling time alongside cost before changing routing.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The definition of "resolved" can be a contract term.** Intercom sells an AI support agent called Fin and charges per outcome. Its [help page on outcomes](https://www.intercom.com/help/en/articles/8205718-fin-ai-agent-outcomes), read on 25 December 2026, counts two kinds of resolution. In a confirmed one, the customer says the answer helped. In an assumed one, the customer leaves without asking for more help. If the customer returns to the same conversation within 48 hours of the first answer, the resolution is deducted. A customer who gives up and phones you instead could look the same as a satisfied one. When you compare vendors, compare their definitions before their prices.

**There are two places to route.** You can choose a model before the first call, using a rule or a small classifier. Or you can start cheap and escalate when the first answer fails a check. The second pattern is often called a **cascade**.

| | Choose first | Start cheap, then escalate |
| --- | --- | --- |
| Calls for a difficult case | One | Two or more |
| What you need | A good guess at difficulty from the input alone | A reliable check on the first answer |
| Main risk | A hard case sent to the weak model | A confident wrong answer that passes the check |
| Suits | Clear categories, such as refunds over a set amount | Answers you can verify, as in AIM-04 |

**Published results are promising and specific.** The [FrugalGPT paper](https://arxiv.org/abs/2305.05176) described the cascade in 2023 and reported large savings in its experiments. A 2025 industry paper called [STREAQ](https://aclanthology.org/2025.emnlp-industry.121/) routed contact center quality checks between a small and a large model. On its own data, with one of the large models it tried, it reports 48% lower daily cost while keeping 88.9% of the large model’s precision on the answers that mattered most. **Precision** here is the share of flagged answers that were really worth flagging. Read the second number as carefully as the first. The authors also warn that flawed reasoning from a small model can make the result worse.

**Libraries retry without telling you.** The [OpenAI Python client](https://github.com/openai/openai-python/blob/v3.76.1/README.md#retries), version 3.76.1, retries certain failures up to twice by default, and one setting changes or disables it. Check the default in every client you use, then decide which layer owns retries.

**Capacity is counted in tokens too.** Providers limit how much you may send in a minute. [Microsoft’s sample application guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/3ff2ade14b9e42ff6c52c044e48db614acdf2b10/docs/productionizing.md) converts tokens per minute into conversations per minute and suggests waiting before retrying during short bursts. Routing changes that sum, because a difficult case now uses two allowances.

**Team habits that prevent surprises.**

- Tag every request with a case ID, a route name and an attempt number. Without them you cannot rebuild the bill.
- Reconcile your own log with the provider’s usage report each month.
- Put a spending cap on each case and an alert on daily spend.
- Store the rate card in one dated file. Prices change.
- Show quality and reopened cases on the same page as cost.

**Where this lesson’s version breaks.** It uses one token count per model. Real requests vary, and a few very long ones can dominate the bill. Look at the largest 5% as well as the average. Later lessons add reuse of repeated text ([AIM-07](../AIM-07/README.md)) and the cost of the machines around the model ([OPS-10](../OPS-10/README.md)).

### A real case

OpenAI’s Cookbook contains a small, complete experiment on this exact question: [Measure cost and quality on the same support tickets](https://developers.openai.com/cookbook/examples/agent_optimization/optimizing_agents_for_cost_and_quality). The tickets are fictional, and the model runs are real and recorded. It is a teaching example, not a customer deployment.

Ten support tickets went through three configurations. The first gave a large model the full record. The second gave it a shorter record. The third sent five simple tickets to a smaller model. A reply passed only if the proposed action matched the answer key and a separate model, acting as grader, accepted the explanation. The costs below leave out the grader.

| Configuration | Replies that passed | Estimated cost for ten |
| --- | --- | --- |
| Full record | 10 of 10 | 9.22 cents |
| Shorter record | 9 of 10 | 9.04 cents |
| Simple tickets to the smaller model | 8 of 10 | 4.53 cents |

Routing roughly halved the model cost, and the authors' advice was to hold the change. On one ticket the smaller model treated an ordinary return as a late one, although the record showed it was inside the allowed period.

Now apply this lesson. Dividing by passed replies gives 0.92 cents for the full record and 0.57 for the routed version, so routing still seems to win. Add this lesson’s fictional $2 review for each failed reply and the routed total becomes about $4.05, against 9 cents. That last step is our arithmetic, and it assumes someone notices the failures.

Take three things from it. The saving was measured in cents and the risk in wrong decisions. The team compared the same tickets on every route, which is what makes the table fair. And ten tickets were enough to stop a change, though they would be too few to approve one. The code and recorded measurements are [in the repository](https://github.com/openai/openai-cookbook/tree/7e0d584eceabc4e5de4835aea0ed5615faddb15f/examples/agent_optimization), so you can replay the result without an API key.

### Project task

Build a cost ledger that you can trust, using a pretend model. It takes 60 to 90 minutes and needs only Python. A ledger like this belongs in the evidence for [CAP-05](../CAP-05/README.md), where an agent makes several calls for each case.

1. **Build the basic version.** Write a pretend model function that uses a random seed and returns resolved, unsure or timeout. Run 200 fictional cases through a small model, then send the unresolved ones to staff at a price you choose. Write one CSV row per attempt and one per staff review, with the case, route, step number, tokens and cost. Store money as a whole number of millionths of a dollar, so $0.015 is 15,000. Decimal fractions can pick up tiny rounding errors in Python, and two correct totals may then fail an equality test.
   *Acceptance check:* the total from the CSV file equals, exactly, the total your program kept while running. Leaving out the review rows makes the check fail. You print cost per attempt, per case and per resolution, and can say what each one answers.
2. **Extend it with a second route.** Add a larger model for unresolved cases, and let a few closed cases reopen. Draw every random outcome once per case, before either route runs, so both routes see the same small-model results. Then find the review price at which the cost per resolution is the same for both.
   *Acceptance check:* you state the review price below which the second model stops paying. Runs at 10% below and 10% above it, on the same cases, give different winners. Reopened cases never count as resolved.
3. **Harden it.** Give one layer the retries. Add a cap on model spending per case. Before each attempt, add the most that attempt could cost, using your largest input and output sizes, and stop if the sum would pass the cap. Repeat the comparison with 20 different seeds.
   *Acceptance check:* an assertion proves that no case exceeds the cap, and you set the cap low enough to stop at least one case. You report the lowest and highest cost per resolution for each route across the seeds, and say whether the ranges overlap.

### Keep learning

- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing) in Anthropic’s documentation. Use it to practise reading a real rate card: input, output and the special cases below the main table. Suits a Basic reader.
- [Measure cost and quality on the same support tickets](https://developers.openai.com/cookbook/examples/agent_optimization/optimizing_agents_for_cost_and_quality) from the OpenAI Cookbook. Replay the recorded run and read how each reply was judged. Suits an Intermediate reader.
- [Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) in the Amazon Builders' Library. Read the part on retries at several layers, which is the field case at a larger scale. Suits an Intermediate reader.
- [FrugalGPT](https://arxiv.org/abs/2305.05176) by Lingjiao Chen, Matei Zaharia and James Zou, 2023. The abstract names three ways to cut cost, with the cascade as the third. Read the paper for the details. Suits an Advanced reader.
- [RouteLLM](https://github.com/lm-sys/RouteLLM/blob/main/README.md), an open-source framework for routing between a strong and a weak model. Read how it sets a threshold that trades cost for quality. Suits an Advanced reader.

## Sources

- [OpenAI Python client](https://github.com/openai/openai-python/blob/v3.76.1/README.md#retries), version 3.76.1, documents automatic retry behavior that can increase attempt counts.
- [Azure production guidance](https://github.com/Azure-Samples/azure-search-openai-demo/blob/3ff2ade14b9e42ff6c52c044e48db614acdf2b10/docs/productionizing.md) relates capacity to token demand and discusses handling short bursts.
- [Intercom on Fin outcomes](https://www.intercom.com/help/en/articles/8205718-fin-ai-agent-outcomes) defines confirmed and assumed resolutions and the 48-hour rule.
- [OpenAI Cookbook experiment](https://developers.openai.com/cookbook/examples/agent_optimization/optimizing_agents_for_cost_and_quality) gives the pass counts and costs in the real case.
- [STREAQ](https://aclanthology.org/2025.emnlp-industry.121/) and [FrugalGPT](https://arxiv.org/abs/2305.05176) report measured savings from routing.

---

[← Context management and fallback](../AIM-05/README.md) · [Models and prompts](../../topics/AIM.md) · [Prompt caching and batch work →](../AIM-07/README.md)
