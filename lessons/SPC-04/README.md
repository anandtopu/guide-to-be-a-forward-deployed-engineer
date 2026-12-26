# SPC-04 · Multimodal document processing

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 4 of 5

**55 minutes** · Advanced · Python 3.10+ for the example · Builds on [RET-01](../RET-01/README.md), [AIM-04](../AIM-04/README.md)

**Goal.** Check whether extracted invoice amounts, quantities and units support a reviewable draft.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no scanner and no reading service. The programs start from words that a reader has already found, and run offline. Every company, invoice and number is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what OCR does, what its confidence score covers and why an unclear value waits for a person. [RET-01](../RET-01/README.md#how-it-works) teaches this.
- Check a proposed value against its source before you accept it. [AIM-04](../AIM-04/README.md#how-it-works) teaches this.
- Read a short Python function that uses lists, tuples and dictionaries. [ENG-02](../ENG-02/README.md#worked-example) and [ENG-03](../ENG-03/README.md) cover them.
- Find a point from two numbers, across and down. [Cartesian coordinates at Math is Fun](https://www.mathsisfun.com/data/cartesian-coordinates.html) takes ten minutes.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Multimodal.** Able to work with more than one kind of input, such as text and pictures together. New in this lesson.
- **OCR.** Short for optical character recognition. Software that looks at a picture of text and estimates which characters it shows. Taught in [RET-01](../RET-01/README.md).
- **Line item.** One row of an invoice: what was sold, how many, in which unit and at what price. New in this lesson.
- **Price basis.** The unit that a quoted price covers, such as one bottle or one carton. New in this lesson.
- **Association.** Connecting a value to the label, row and column it belongs to. New in this lesson.
- **Bounding polygon.** The corner points of the area on a page where a value was found. New in this lesson.
- **Evidence check.** A test that the source really supports the proposed value. Taught in [AIM-04](../AIM-04/README.md).
- **Purchase order.** The buyer’s own record of what it agreed to buy, written before the invoice arrives.

**Ready check**

<details>
<summary>1. OCR reads "8" on a scanned page with a confidence score of 0.99. What does that score tell you, and what does it leave open?</summary>

It says the software is very sure that the mark is an 8. It says nothing about what the 8 counts, or whether a mark nearby was missed. If you thought 0.99 made the whole row safe, reread [How it works in RET-01](../RET-01/README.md#how-it-works).

</details>

<details>
<summary>2. A model returns <code>{"count": 12, "quote": "12 screens"}</code> in perfect JSON. The message says "No damage to 12 screens". Should you accept a count of 12 broken screens?</summary>

No. The format is right and the quote is in the message, but the message does not support the claim. Correct format and correct meaning are separate checks. If you accepted it, reread the [key idea in AIM-04](../AIM-04/README.md#key-idea).

</details>

**Pick your path.** New to document processing: read in order. Know how a layout-aware extractor works: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Hold a supplier’s bill in your hand. You see the number 30, and you know at once that it is a price, because it sits under the word Price and beside the word carton. You used the position of the number as well as its shape. Software has to be told to do the same. Reading a document involves more than identifying numbers. The layout tells you which label or row a number belongs to.

Now look closer at that price. The supplier lists two cartons at $30 per carton, so the total is $60. The **price basis** is the unit covered by a quoted price, here one carton. If a reader mistakes the quantity for two individual bottles, the arithmetic still produces $60. The sum agrees and the record is wrong. Checking the label beside each number catches the mismatch. Multiply quantity by price only when the units agree or a verified conversion is available.

Software that works with pictures as well as text is called **multimodal**. Three different things can go wrong when it reads a page. Track them separately, because each has its own check and its own repair.

| Failure | Example | Check it against | What would help |
| --- | --- | --- | --- |
| **Recognition**: the wrong character | An 8 is read as a 3 | The picture | A better scan |
| **Association**: the right character in the wrong place | A correct 8 lands in the price column | The row and column labels | Better handling of the layout |
| **Interpretation**: the right place with the wrong meaning | Eight packs are treated as eight items | The order’s unit definition | A better business rule |

The middle row is the hardest to notice. Take 8 boxes at 40 dollars and swap the two numbers. You get 40 boxes at 8 dollars. Both come to 320, so the sum stays silent.

A customer cares because a wrong invoice record looks exactly like a right one. Nobody sees an error message. The shop pays for goods it did not order, or charges the wrong department, and someone finds out weeks later.

## Scenario

Hollinbeck Nurseries runs a chain of garden centers. Its finance team gets one invoice as a table and another as a scanned form. Clerks type both into the accounts system by hand. The team needs each **line item** with its quantity, unit and unit price.

The finance lead says: "Give me drafts that my clerks can check faster than they can type. If you cannot read something, say so. I would rather have ten honest question marks than one wrong number that looks finished." You succeed when every page ends as a draft with evidence behind each value, or on hold with a reason a clerk can act on. The program never pays anything.

### How it works

#### Step 1. Get the words and their positions

A scan is a picture. **Optical character recognition (OCR)** turns pixels into text. It also reports where each word was found.

Positions are counted in pixels from the top left corner. x goes to the right. y goes down, so a larger y is lower on the page. Here are six words from one small invoice.

| Word | x | y |
| --- | --- | --- |
| Qty | 220 | 100 |
| Price | 340 | 100 |
| 3 | 221 | 124 |
| 4000 | 338 | 124 |
| 8 | 222 | 148 |
| 5500 | 339 | 148 |

Real tools give the area of a word as a **bounding polygon**, a list of corner points. A slanted word gets a slanted box. One point per word is enough to learn the idea.

#### Step 2. Connect each value to its label

This is **association**. You do it by comparing positions.

1. **Which row?** Words with nearly the same y are on one line. `8` and `5500` both have y = 148, so they belong together.
2. **Which column?** Compare x with the headings. `8` is at 222. That is 2 pixels from Qty and 118 pixels from Price. It is a quantity.

A **layout-aware extractor** is a tool that does this for you. It returns labels, rows and columns along with the words. A model can read a number correctly and still attach it to the wrong field. One common cause is a page scanned at a slant. At its right-hand edge, each value has slipped down toward the next row.

You will meet three kinds of reader.

| Reader | What it gives you | Where it tends to fail |
| --- | --- | --- |
| Plain OCR | Words and positions | You must work out rows and columns yourself |
| Layout-aware extractor | Labeled fields and table cells, with positions | Tables with merged cells, unusual forms, faint lines |
| Multimodal model that looks at the picture | Any fields you ask for, in the format you ask for | It may write a likely value where the page is unreadable. Positions may be missing or approximate |

The checks below stay the same whichever one the customer has. Treat its output as a proposal, as you did with the model’s replies in AIM-04.

#### Step 3. Normalize the fields

One supplier writes `Count`, another `Qty`, a third `Quantity`. Map all three to one name. Do the same for units: `ea` and `each` become `each`. To **normalize** a value is to put it into one agreed form.

Store money as whole cents. `$1.50` becomes 150. Whole numbers add up exactly, while a computer stores many decimal fractions only approximately. Record the currency too, and never guess it from the page’s language.

Keep the original text beside the normalized value. A reviewer needs to see what the page said.

#### Step 4. Settle the unit before you multiply

Ask two questions. What does the quantity count? What does the price cover? If the answers match, multiply. If they differ, you need a fact that is probably not on the page.

| On the invoice | What you need to know | Amount |
| --- | --- | --- |
| 3 boxes, 400 cents per box | Nothing more | 1,200 cents |
| 2 cartons, 250 cents per bottle | Bottles in a carton. The supplier confirms 12 | 2 × 12 × 250 = 6,000 cents |
| 2 bags, 250 cents per bottle | Bottles in a bag. Nobody knows | Hold |
| 500 screws, 800 cents per 100 | Nothing more | 500 ÷ 100 × 800 = 4,000 cents |

The last row is common with small parts. Its price covers a hundred pieces, and forgetting that makes the bill a hundred times too large.

#### Step 5. Run the checks in order and stop at the first failure

Each check relies on the one before. You cannot compare units you could not read.

| Order | Check | Catches | Misses |
| --- | --- | --- | --- |
| 1 | Every value was read clearly | Smudges, folds, missing cells | A clear but wrong character |
| 2 | Units agree, or a confirmed conversion exists | Boxes priced per item | A unit that was misread in both places |
| 3 | Quantity times price equals the line amount | A single misread digit | Quantity and price swapped |
| 4 | Lines add up to the printed total | A missing row | Two rows that traded labels |
| 5 | Each line matches the **purchase order** | Swaps, wrong goods, wrong quantities | A mistake in the order itself |

Checks 1 to 4 use only the page. A page can agree with itself and be wrong. Check 5 is different, because someone else wrote its evidence before the invoice existed.

```mermaid
flowchart TD
    A[Page and layout] --> B[Extract labeled values]
    B --> C[Normalize fields and units]
    C --> D{Legible and totals agree?}
    D -->|Yes| E[Reviewable draft]
    D -->|No| F[Hold page with reason]
```

The diagram shows the path of one page. Its words and layout become labeled values. The fields and units are put into one agreed form. Then comes the question: is everything legible, and do the units and totals agree? A yes gives a draft for a person to review. A no holds the page with the reason written down. The purchase order check joins in the [field case](#field-case).

#### Step 6. Hand over evidence, and leave the payment decision to people

For each value, keep the page, the row, the position, the text as read and its confidence. A reviewer can then look at one small area and does not have to search the page.

A **draft** is a proposal. **Posting** an invoice means entering it in the accounts as money owed. Posting and paying need a person or a rule with the authority to do so. Reading accuracy, however high, does not give your program that authority.

> [!WARNING]
> Never turn a value you could not read into zero. Zero is a price. It means free. Use an explicit "unknown", and hold the page.

## Worked example

Two pages arrive. Before you read the steps, predict which of them can become drafts.

1. **Sketch the pages.** Draw page A as two rows, "2 each at 150 cents" and "1 each at 200 cents", with a printed total of 500 cents. Page B is a form with labels: "Count 3, unit box, price per box 400 cents", and a printed total of 1,200 cents. Circle the evidence for each value.
2. **Put both into one shape.** The code starts with simulated extraction results for each layout. Each row stores quantity, quantity unit, price in cents and price basis, in that order. These examples have one currency, no discounts, no taxes and whole quantities.

| Page | Quantity | Unit | Price in cents | Price basis | Where the evidence is |
| --- | --- | --- | --- | --- | --- |
| A, row 1 | 2 | each | 150 | each | Table row 1 |
| A, row 2 | 1 | each | 200 | each | Table row 2 |
| B | 3 | box | 400 | box | Labels Count, unit and price per box |

3. **Check them.** Page A gives 2 × 150 + 1 × 200 = 500 cents. Page B gives 3 × 400 = 1,200 cents. Both match their printed totals and use matching units, so both can become drafts.
4. **Now obscure the price on page B.** The total is still visible, but the price can no longer be verified. Hold the page as unreadable and preserve the source for review. You could work backward, since 1,200 ÷ 3 = 400. That would be a guess that uses the total as its own proof. A discount or a missing row would go unseen.

| Case | Values readable? | Units agree? | Sum | Printed total | Result |
| --- | --- | --- | --- | --- | --- |
| Page A | Yes | Yes | 500 | 500 | `draft` |
| Page A, total read as 501 | Yes | Yes | 500 | 501 | `hold total` |
| Page B | Yes | Yes | 1,200 | 1,200 | `draft` |
| Page B, price hidden | No | Not checked | Not computed | 1,200 | `hold unreadable` |
| 3 each at 400 per box | Yes | No | Not computed | 1,200 | `hold units or value` |

Look at the last row. Its sum would have been 1,200, and the total agrees. Only the unit check stops it.

```mermaid
sequenceDiagram
    participant E as Extractor
    participant C as Checker
    participant R as Reviewer
    participant F as Finance
    E->>C: Page A values with positions
    C->>F: Draft of 500 cents
    E->>C: Page B with no price
    C->>R: Hold, price unreadable on page B
    R->>R: Look at the marked area
    R->>C: Price confirmed from the original
    C->>F: Draft of 1200 cents
```

The diagram shows the two pages taking different routes. Page A goes from the extractor through the checker to finance as a draft. Page B arrives with no price, so the checker sends it to a reviewer with the reason and the page. The reviewer looks at the marked area and confirms the price from the original document. The corrected page goes through the checker again before finance sees a draft.

The function `check` returns one short result for each page. This is the Python you may not have met.

| Code | What it means |
| --- | --- |
| `None` | Python’s "no value here". It is different from 0 |
| `any(v is None for row in rows for v in row)` | Go through every row and every value in it. True if at least one is missing |
| `for q, unit, price, basis in rows` | Unpack the four values of each row into four names |
| `sum(q * price for q, unit, price, basis in rows)` | Multiply quantity by price in every row, then add up the results |
| `"draft" if amount == total else "hold total"` | Choose between two values on one line |
| `tuple(b[k] for k in ("count", "unit", "price", "basis"))` | Take the form’s fields in a fixed order, so that page B has the same shape as a table row |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SPC-04`.

<!-- run-example -->
```python
def check(rows, total):
    if not rows or any(v is None for row in rows for v in row):
        return "hold unreadable"
    if any(q <= 0 or price < 0 or unit != basis
           for q, unit, price, basis in rows):
        return "hold units or value"
    amount = sum(q * price for q, unit, price, basis in rows)
    return "draft" if amount == total else "hold total"

a = [(2, "each", 150, "each"), (1, "each", 200, "each")]
b = {"count": 3, "unit": "box", "price": 400, "basis": "box"}
line = tuple(b[k] for k in ("count", "unit", "price", "basis"))
assert check(a, 500) == "draft" and check(a, 501) == "hold total"
assert check([(3, "each", 400, "box")], 1200) == "hold units or value"
print(check(a, 500), check([line], 1200))
print(check([(3, "box", None, "box")], 1200))
```

```text
draft draft
hold unreadable
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Trusting a page because its total agrees | Swapped rows, swapped columns and wrong units all pass | Compare each line with the purchase order as well |
| Storing 0 for a value nobody could read | Finance sees a free item | Store "unknown" and hold the page |
| Using the character confidence as the score for a field | A perfectly read 8 in the wrong column scores 0.99 | Check the reading and the association separately |
| Converting packs with a number someone remembers | Every invoice for that item is wrong by the same factor | Use a conversion confirmed by the supplier, with a date |
| Fixing the draft and leaving no trace | The same layout fails again next month | Record the original reading, the correction and who made it |

## Field case

### The invoice balances even though the wrong store will pay

A supplier sends two lines for the same part. The scan has a fold through the store column. A model recognizes every quantity and price with high confidence, but connects each amount to the neighboring store.

| Source row | Store | Quantity | Unit price | Line amount |
| --- | --- | --- | --- | --- |
| Page 2, row 6 | West | 3 | $40 | $120 |
| Page 2, row 7 | East | 8 | $40 | $320 |

Swapping the store labels preserves both multiplications and the $440 invoice total. West would be charged $200 too much. A **bounding polygon** records where an extracted value appears on the page. Keep the page, table, row and polygon with each value so a reviewer can see the evidence behind the association.

Compare each proposed store and quantity with the corresponding purchase order line. If the order expects West 3 and East 8, flag both discrepancies together. Present the two source rows side by side and hold posting until someone confirms the allocation. A confidence score for reading characters cannot verify the pairing.

**Change the source.** Both rows now say quantity 3, but each belongs to a different project. Can matching the store totals establish that the projects were booked correctly?

<details>
<summary>Find an independent check</summary>

No. Both allocations give $120 per store. Match an independent order line reference and project code to the source row, or request a clearer document. Record the reviewer’s correction and add the folded layout to the evaluation set.

</details>

## Practice

### 1. Basic · Explain a hold

Page B has a missing unit price. Why should it go to review even if the total is legible?

<details>
<summary>Check your reasoning</summary>

A missing price and a verified zero price mean different things. The total alone cannot verify the source field or identify a discount or missing row.

</details>

### 2. Intermediate · Prepare two review records

Allow ten minutes. Copy the example into a file of your own.

1. Replace the scanned page’s quantity unit with "each". That is the value stored under `"unit"` in `b`. Keep its price basis as "box" and the total at 1,200 cents. Run the file and record the new reason.
2. Print `check(a[:1], 500)` to simulate a missing second row on page A. `a[:1]` is a list with only the first row. Compute the difference from the printed amount.
3. For each rejected page, write down the page ID, conflicting evidence and next action. Name one condition that would let finance reconsider it.

<details>
<summary>Check your work</summary>

B returns `hold units or value`. A returns `hold total` and is short by 200 cents, because the remaining row gives 300 against a printed 500.

| Page | Conflicting evidence | Next action | Finance can reconsider when |
| --- | --- | --- | --- |
| B | The quantity counts single items and the price covers a box | Ask the operator for the pack size and the original price basis | Both are confirmed against the original |
| A | One row adds up to 300 cents and the page prints 500 | Look for the missing row on the scan | The row is found and the sum is 500 |

A matching total cannot certify compatible units. Preserve the original image in an authorized store for review. A passing draft still requires normal payment controls. If page B still says `draft`, check that you changed `"unit"` and left `"basis"` alone.

</details>

### 3. Advanced · Straighten a page, then check it against the order

Allow 60 to 75 minutes. Use only the Python standard library.

So far the rows were given to you. Now you start from loose words, as OCR returns them. Quarrendon Flooring buys tiles for two stores, West and East. Seven invoices were scanned, and one lay crooked on the glass.

Copy this data into a file named `checker.py`. The function `page` pretends to be the OCR tool. Each word is a tuple of its text, its confidence, x and y. Text lines are 24 pixels apart, and the headings are on the first one. `tilt=0.08` moves a word down by 0.08 pixels for every pixel to the right.

You do not have to write this part, but you should be able to read it.

| Code | What it means |
| --- | --- |
| `def page(rows, total, tilt=0.0):` | `tilt` has a default. A call that leaves it out gets 0.0, a straight page |
| `row.split()` | Cut the text at its spaces into a list of words |
| `for (name, x), text in zip(HEADS, line)` | `zip` pairs the first heading with the first word, the second with the second and so on. Each heading is itself a pair of name and x |
| `text.endswith("?")`, `text.rstrip("?")` | Ask whether the text ends in a question mark, and remove it from the right end |
| `PACK = {("box", "each"): 12}` | A dictionary whose key is a pair of units |

```python
# Invented invoices. Prices and amounts are in cents. "?" marks a faint word.
HEADS = [("Site", 40), ("Qty", 220), ("Unit", 280), ("Price", 340), ("Per", 400), ("Amount", 460)]

def page(rows, total, tilt=0.0):
    """Pretend OCR output: a list of (text, confidence, x, y)."""
    lines = [[name for name, x in HEADS]] + [row.split() for row in rows]
    lines.append(["-", "-", "-", "-", "Total", str(total)])
    words = []
    for number, line in enumerate(lines):
        for (name, x), text in zip(HEADS, line):
            if text != "-":
                confidence = 0.55 if text.endswith("?") else 0.97
                y = 100 + 24 * number + tilt * x
                words.append((text.rstrip("?"), confidence, x, round(y, 1)))
    return words

PAGES = {
    "A": page(["West 3 box 4000 box 12000", "East 8 box 4000 box 32000"], 44000),
    "B": page(["West 3 box 4000 box 12000", "East 8 box 4000 box 32000"], 44000, tilt=0.08),
    "C": page(["East 3 box 4000 box 12000", "West 8 box 4000 box 32000"], 44000),
    "D": page(["West 2 box 50 each 1200"], 1200),
    "E": page(["West 2 bag 50 each 600"], 600),
    "F": page(["West 3 box 4000? box 12000"], 12000),
    "G": page(["West 3 box 4000 box 32000"], 32000),
}
ORDERS = {                                   # site -> (quantity, unit)
    "A": {"West": (3, "box"), "East": (8, "box")},
    "B": {"West": (3, "box"), "East": (8, "box")},
    "C": {"West": (3, "box"), "East": (8, "box")},
    "D": {"West": (2, "box")},
    "E": {"West": (2, "bag")},
    "F": {"West": (3, "box")},
    "G": {"West": (8, "box")},
}
PACK = {("box", "each"): 12}                 # confirmed with the supplier
```

1. **Rebuild the table.** Give each word a row number, `round((y - top) / 24)`, where `top` is the y of the word Site. Give it the column whose heading is nearest in x. Do this for page B and print the rows. Look at what East was sold.
2. **Straighten first.** The heading line should be level. Compute its slope, which is the change in y divided by the change in x from Site to Amount. Subtract slope × x from every y, then rebuild the table.
3. **Decide.** Run the five checks from Step 5 in order. Treat a confidence below 0.80 as unreadable. Use `PACK` when the units differ. Return the result and a reason a clerk can use.
4. **Predict, then run.** Write down your prediction for all seven pages first.

Hand in the program, its output and three sentences for the finance lead: which pages need a person and why, which check found page C, and what your result does not prove about real scans.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Some of its Python may be new.

| Code | What it means |
| --- | --- |
| `next(y for ... if ...)` | The first item that passes the test |
| `min(HEADS, key=lambda head: abs(head[1] - x))` | The heading with the smallest distance from `x`. A `lambda` is a small function without a name, and `abs` drops a minus sign |
| `grid.setdefault(row, {})[name] = ...` | Start an empty dictionary for a new row, then store the word in it |
| `for site, count, unit, *_ in clean` | Take the first three values and ignore the rest |
| `grid[r].get("Per", ("",))[0]` | The text under Per in this row. A row without that word gives empty text, so nothing breaks |
| `word[0].isdecimal()` | True when every character is a digit |
| `decide(*read_page(words), order)` | Pass the two results of `read_page` as two separate arguments |
| `if __name__ == "__main__":` | Run what follows only when you start this file directly. The project task imports the file and skips this part |
| `f"{verdict:16}"` | Pad the text with spaces to 16 characters, so the columns line up |

Put it below the data.

```python
def slope(words):
    """How far the heading line drops for each pixel to the right."""
    at = {text: (x, y) for text, confidence, x, y in words}
    (x1, y1), (x2, y2) = at["Site"], at["Amount"]
    return (y2 - y1) / (x2 - x1)

def read_page(words, straighten=True):
    lean = slope(words) if straighten else 0.0
    top = next(y - lean * x for text, _, x, y in words if text == "Site")
    grid = {}
    for text, confidence, x, y in words:
        row = round((y - lean * x - top) / 24)
        name = min(HEADS, key=lambda head: abs(head[1] - x))[0]
        grid.setdefault(row, {})[name] = (text, confidence, x, y)
    lines = [grid[r] for r in sorted(grid) if "Site" in grid[r] and r > 0]
    totals = [grid[r]["Amount"] for r in grid if grid[r].get("Per", ("",))[0] == "Total"]
    return lines, totals

def decide(lines, totals, order):
    clean = []
    if not lines or len(totals) != 1:
        return "hold unreadable", "no lines or no single total"
    for number, line in enumerate(lines, start=1):
        for name, _ in HEADS:
            word = line.get(name)
            number_field = name in ("Qty", "Price", "Amount")
            if not word or word[1] < 0.80 or (number_field and not word[0].isdecimal()):
                return "hold unreadable", f"line {number} {name} {word}"
        clean.append([line["Site"][0], int(line["Qty"][0]), line["Unit"][0],
                      int(line["Price"][0]), line["Per"][0], int(line["Amount"][0])])
    if totals[0][1] < 0.80 or not totals[0][0].isdecimal():
        return "hold unreadable", f"total {totals[0]}"
    for site, count, unit, price, per, amount in clean:
        factor = 1 if unit == per else PACK.get((unit, per))
        if factor is None:
            return "hold units", f"{site}: {count} {unit}, price per {per}"
        if count * factor * price != amount:
            return "hold line", f"{site}: {count} x {factor} x {price} is not {amount}"
    if sum(line[5] for line in clean) != int(totals[0][0]):
        return "hold total", "lines do not add up"
    found = {site: (count, unit) for site, count, unit, *_ in clean}
    if found != order or len(found) != len(clean):
        return "hold order", f"page {found}, order {order}"
    return "draft", "all checks passed"

if __name__ == "__main__":
    lines, totals = read_page(PAGES["B"], straighten=False)
    print("B as scanned:", [[line[name][0] for name, _ in HEADS if name in line] for line in lines])
    print("B slope:", round(slope(PAGES["B"]), 3))
    for key, words in PAGES.items():
        verdict, why = decide(*read_page(words), ORDERS[key])
        print(f"{key}: {verdict:16}| {why}")
```

```text
B as scanned: [['West', 'Qty', 'Unit', 'Price', 'Per', 'Amount'], ['East', '3', 'box', '4000', 'box', '12000']]
B slope: 0.08
A: draft           | all checks passed
B: draft           | all checks passed
C: hold order      | page {'East': (3, 'box'), 'West': (8, 'box')}, order {'West': (3, 'box'), 'East': (8, 'box')}
D: draft           | all checks passed
E: hold units      | West: 2 bag, price per each
F: hold unreadable | line 1 Price ('4000', 0.55, 340, 124.0)
G: hold line       | West: 3 x 1 x 4000 is not 32000
```

- **B before straightening.** East has West’s 3 boxes. Every character was read perfectly, and the line even multiplies correctly. The row above it is nonsense, which is the visible clue. The page drops 8 pixels in every 100, and one row is only 24 pixels high.
- **C.** Only the order finds it. The page agrees with itself in every way.
- **D and E.** Both need a conversion. D has one that the supplier confirmed, 2 × 12 × 50 = 1,200. E has none. You could divide 600 by 2 × 50 and get 6 items in a bag. That number would come from the invoice you are trying to check.
- **F.** The faint 4000 is right, and it still waits, because your program has no way to know that. The reason names the place on the page.
- **G.** An 8 was read as a 3 with high confidence. The line amount exposes it.

A reviewer would ask how you chose 0.80, and what happens on a page with a bent corner, where no single slope fits. Settle the first with a sample of the customer’s own scans. If page B is held in your version, check that you subtract slope × x from `top` as well.

</details>

## Quiz

1. The extracted invoice total and both line amounts match, but two department codes may have been swapped. What would test the allocation?
   - A. Recalculate the same invoice total
   - B. Match each source row to its order line and department
   - C. Increase the minimum confidence for reading digits

2. Three boxes are priced per individual item. What evidence is needed before multiplying?
   - A. The invoice’s page count
   - B. A verified number of items per box
   - C. A higher image resolution alone

3. Why use integer cents in this exercise?
   - A. It removes the need to verify quantity.
   - B. It makes every extracted price trustworthy.
   - C. It keeps arithmetic exact for whole quantities and cent-denominated prices.

<details>
<summary>Answers and explanations</summary>

1. **B** — A swap leaves the sum unchanged. Independent row evidence is needed to check which department owes each amount.
2. **B** — You need a conversion from boxes to individual items before applying the unit price.
3. **C** — Integer multiplication and addition avoid fractional binary rounding for these values.

</details>

## Interview

In two minutes name three distinct errors and one control per error. Give a bonus point for separating extraction accuracy from approval authority.

## Handoff

Tell the finance lead what the pilot does. It turns a readable page into a draft with evidence behind every value, and it holds the rest with a reason. It has been tried on simulated pages only. Reading quality on Hollinbeck’s own scans is still unmeasured.

Finance should sample accepted drafts alongside rejected ones to find plausible but wrong matches. The finance lead owns that sample and the list of confirmed pack sizes. Payment approval stays where it is today.

## Go deeper

Optional. About 15 minutes to read. The project task adds about two hours.

### In the field

**Ask for data before you ask for a better reader.** Many suppliers can send the invoice as a structured file, and then there is nothing to recognize. Peppol publishes specifications for exchanging such invoices. Its rules include the checks from Step 5.

| Rule, read in the May 2026 release | What it demands | In this lesson |
| --- | --- | --- |
| [R130](https://docs.peppol.eu/poacc/billing/3.0/rules/ubl-peppol/PEPPOL-EN16931-R130/) | If the price states a unit code, it is the same as the quantity’s | Check 2 |
| [R120](https://docs.peppol.eu/poacc/billing/3.0/rules/ubl-peppol/PEPPOL-EN16931-R120/) | Quantity × (price ÷ base quantity), adjusted for charges and discounts, equals the line amount | Check 3 |
| [BR-CO-10](https://docs.peppol.eu/poacc/billing/3.0/rules/ubl-tc434/BR-CO-10/) | The line amounts add up to the stated sum | Check 4 |

The base quantity is the price basis with a number attached, as in "800 cents per 100". No rule in the table can tell you that the right store is paying. That still needs the order. Which invoices must be electronic, and how long to keep the originals, are questions for the customer’s finance and legal teams.

**Tools teams use.** Cloud services from Microsoft, Google and Amazon return invoice fields and line items. [Docling](https://github.com/docling-project/docling) and [Tesseract](https://github.com/tesseract-ocr/tesseract) are open source, and both published a release in December 2026. Tesseract’s own guide says it has [a problem with tables](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html#tables-recognition) unless you add layout analysis. Multimodal models come with their own warnings. Anthropic’s [vision guide](https://platform.claude.com/docs/en/build-with-claude/vision#limitations), for example, says its model might hallucinate or make mistakes on low-quality, rotated or very small images, and calls its coordinates approximate.

**One tool can report two confidence scores.** Microsoft’s [guidance](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/concept/accuracy-confidence) separates the score for reading the text from the score for the extracted field. It says the first does not affect the second, so check both. That is recognition and association again. A note on the same page makes an exception. For custom models, the 2024-11-30 version includes the reading score in the field score. Find out which kind of score your tool returns before you set a limit.

**Small field errors become large page errors.** Suppose each field is right 98% of the time, errors are independent and an invoice has 20 fields. A whole page is right 0.98²⁰ of the time, about 67%. At 99.5% per field it is about 90%. Report accuracy per field, per line and per page, and say which one you mean.

**Team habits.**

- Keep a test set of the customer’s worst pages: folds, stamps, two-page tables, handwriting. Add every correction to it.
- Count pages that were accepted and wrong. That number matters more than the share processed without a person.
- Show the reviewer the piece of the page beside the value.
- Treat text on a page as data. An invoice can contain a sentence addressed to your model.

**Where this lesson’s version breaks.** Real invoices have tax, discounts, credit notes, several currencies and tables that continue on the next page. One slope cannot straighten a photo of a crumpled sheet.

### A real case

In April 2025 Uber’s engineers described [how they rebuilt invoice processing](https://www.uber.com/blog/advancing-invoice-document-processing-using-genai). Their suppliers use many templates and more than 25 languages. Each invoice has 15 to 20 fields to read, plus its line items.

They compared several models on a year of past invoices. One that they had trained further on their own data read the fields at the top of the page with over 90% accuracy. On the lines after the first, its accuracy dropped, and it sometimes made line details up. They chose a general model that did better on lines. They then added a layer of business rules after it.

They also kept people in the loop. A reviewer sees the original page and the extracted values side by side, with alerts and soft warnings in one place. Uber reports 90% overall accuracy, 70% less handling time and half as much manual invoicing. These are the company’s own figures. It also gives a spread: 35% of invoices reached 99.5% accuracy, and 65% achieved more than 80%. The post does not say whether the 65% includes the 35%. If it does, about a third of the invoices fell short of 80%. If it does not, none of them did.

Take two things from it. Measure lines separately from the top of the page, because that is where the trained model dropped. And ask what is inside an average. "90% accurate" can describe pages that are all fairly good, or a mixture of perfect ones and poor ones. Those two need very different amounts of review.

### Project task

Build a review desk that a clerk could use. It takes about two hours and needs only Python and a browser. It is good preparation for [CAP-02](../CAP-02/README.md), where every answer also has to show its evidence. Start with `checker.py` from the Advanced exercise. Put your new code in a second file that begins with `from checker import page, read_page, decide, PAGES, ORDERS, HEADS`.

1. **Show the evidence.** Write `review.html` with one section per page: the result, the reason, the order and a drawing of the words where they were found. Put `<!doctype html><meta charset="utf-8">` at the top, `<h2>` around each result and `<p>` around each line of text. HTML can draw with SVG. `<svg width="560" height="190" viewBox="0 75 560 190">` opens a drawing whose coordinates match the pages, and `</svg>` closes it. `<text x="340" y="124">4000</text>` places a word. `<rect x="336" y="109" width="44" height="20" fill="none" stroke="red"/>` draws a red box around it. Box the words behind each hold: the faint word, the two units for a unit problem, the three numbers for a line problem, and the site, quantity and unit of both lines for an order problem. Turn the reason into a sentence for a clerk, such as "Price on line 1 is too faint to trust".
   *Acceptance check:* open the file. Pages A, B and D have no box. F has one, E has two, G has three and C has six. Page B is visibly crooked. A friend can say what is wrong with F in ten seconds.
2. **Plant errors and count what slips through.** Generate 500 invoices for each fault below. Each has a line for West and one for East, with a random quantity from 1 to 9 and a price of 1,500, 2,500, 4,000 or 5,500 cents per box. Build the order from the true values. Apply the fault to what is read, and keep the true line amounts and the true total. Count the holds using the page’s own checks alone, and again with the order. For the first count, pass `decide` an order made from the page itself.

   | Fault | How to plant it |
   | --- | --- |
   | Digit | Change West’s quantity to another digit |
   | Columns | Swap West’s quantity and price |
   | Sites | Swap the two site names |

   *Acceptance check:* the page’s own checks hold all 500 digit faults, and none of the column or site faults. The order holds all 500 column faults and roughly eight in nine site faults. Your invoices are random, so expect a number between about 425 and 465. Work out what the others have in common before you read on. Both of their quantities happen to be equal. Now write a small check of your own that runs after `decide` and compares each site’s price with the agreed price. About 35 in 36 are now held, between about 475 and 497. The rest have the same quantity and price at both sites, which is the question at the end of the field case. Write down what evidence would settle them.
3. **Harden it.** Add three things.
   - *Corrections.* Save each one as a line in `corrections.jsonl`: page, line, field, text as read, confidence, new value and who changed it. Empty the file at the start of a run. Apply the correction to a copy of the words, with a confidence of 1.0 because a person has confirmed it. Run the copy through `decide` again.
   - *Repeats.* Remember each invoice number with its contents. A second delivery is a `repeat`, and different contents under the same number are a `conflict`. Compare the texts from `read_page` and leave out the positions, since a second scan never lands on the same pixels.
   - *A second look.* Seven pages are too few to sample. Send 500 correct invoices and the 500 site faults from step 2 through `decide` and your price check. Pick 10% of the accepted drafts, rounded up, with `random.Random(7).sample`. Generate the invoices from a fixed seed too, or each run has a different pile to pick from. Keep the drafts in a list. A set of texts can change its order between runs, and then the sample changes too.

   *Acceptance check:* confirming the price on F and correcting the quantity on G to 8 turns both into drafts. C and E are still held. The file has two lines, and `PAGES` is unchanged. Sending A twice gives `repeat`, a crooked scan of A also gives `repeat`, and A with 9 boxes for East gives `conflict`. Two runs of the program pick the same sample. Then count the wrong drafts in your sample and in the whole pile. With about 14 wrong among 514, a sample of 52 finds none of them in more than one case out of five, roughly 0.9¹⁴. Write one sentence telling the finance lead what a clean sample does not prove.

The Python for this task goes a little further than the exercise.

| Code | What it means |
| --- | --- |
| `html.escape(text)` | Replace characters such as `<`, so that a stray one on an invoice cannot break your page. Use it on every text you place, after `import html` |
| `random.Random(7)` | A generator that makes the same choices on every run. `.randint(1, 9)` gives a whole number from 1 to 9, `.choice(items)` one item, and `.sample(items, 52)` 52 different items |
| `with open("review.html", "w", encoding="utf-8") as file:` | Open a file for writing and empty it first. `"a"` in place of `"w"` adds to the end. `file.write(text)` writes |
| `json.dumps(record) + "\n"` | A dictionary as one line of JSON text |

### Keep learning

- [Improving the quality of the output](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html) in the Tesseract manual. Read about resolution, rotation and borders to see why scans fail before any model runs. Suits a Basic reader.
- [CORD](https://huggingface.co/datasets/naver-clova-ix/cord-v2), a public set of receipt photos with labeled fields. Look at ten of them and list what would break your checker. Suits an Intermediate reader.
- [Document question answering](https://huggingface.co/docs/transformers/tasks/document_question_answering) in the Hugging Face documentation. Shows a model that uses the text, the word positions and the picture together. Suits an Intermediate reader ready to install libraries.
- [Peppol BIS Billing 3.0](https://docs.peppol.eu/poacc/billing/3.0/bis/). Read the part on calculating line amounts to see how carefully a standard defines a price. Suits an Advanced reader.
- [Document layout sample](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/documentintelligence/azure-ai-documentintelligence/samples/sample_analyze_layout.py) from Microsoft. Follow how it prints polygons and table cells, and compare them with your grid. Suits an Advanced reader.

## Sources

- [Azure invoice sample](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/documentintelligence/azure-ai-documentintelligence/samples/sample_analyze_invoices.py) shows invoice items and extracted fields.
- [Azure ingestion walkthrough](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md) covers page ranges and layout-aware text and table extraction.
- [Azure document layout sample](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/documentintelligence/azure-ai-documentintelligence/samples/sample_analyze_layout.py) exposes page regions, polygons and table cell positions for evidence review.
- [Accuracy and confidence scores](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/concept/accuracy-confidence) from Microsoft supports the two separate scores and human review.
- [Peppol BIS Billing 3.0](https://docs.peppol.eu/poacc/billing/3.0/bis/) and its rules [R120](https://docs.peppol.eu/poacc/billing/3.0/rules/ubl-peppol/PEPPOL-EN16931-R120/), [R130](https://docs.peppol.eu/poacc/billing/3.0/rules/ubl-peppol/PEPPOL-EN16931-R130/) and [BR-CO-10](https://docs.peppol.eu/poacc/billing/3.0/rules/ubl-tc434/BR-CO-10/) support the table of rules.
- [Anthropic vision guide](https://platform.claude.com/docs/en/build-with-claude/vision#limitations) lists the limits on poor images and coordinates.
- [Uber Engineering, 17 April 2025](https://www.uber.com/blog/advancing-invoice-document-processing-using-genai) is the real case. Opened 25 December 2026.

---

[← Voice and real-time interaction](../SPC-03/README.md) · [Specialist systems](../../topics/SPC.md) · [Edge deployments and disconnected sites →](../SPC-05/README.md)
