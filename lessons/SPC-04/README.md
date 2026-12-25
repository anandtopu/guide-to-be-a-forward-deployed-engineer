# SPC-04 · Multimodal document processing

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 4 of 5

**35 minutes** · Advanced · Python 3.10+ for the example · Builds on [RET-01](../RET-01/README.md), [AIM-04](../AIM-04/README.md)

**Goal.** Check whether extracted invoice amounts, quantities and units support a reviewable draft.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Reading a document involves more than identifying numbers. The layout tells you which label or row a number belongs to. The **price basis** is the unit covered by a quoted price. Multiply quantity by price only when the units agree or a verified conversion is available.

A supplier lists two cartons at $30 per carton. The invoice total is $60. If a reader mistakes the quantity for two individual bottles, the arithmetic still produces $60. Checking the label beside each number catches the mismatch.

Separate three possible failures. **Recognition** might read 8 as 3. **Association** might put a correctly read 8 in the price column. **Interpretation** might treat eight packs as eight items. Check the first against the image, the second against the row and column labels, and the third against the order's unit definition. Track these errors separately to learn whether rescanning, layout changes or better business rules would help.

## Scenario

A finance team gets one invoice as a table and another as a scanned form. It needs **line items** with quantity, unit and unit price. Optical character recognition (OCR) turns pixels into text. A layout-aware extractor also connects labels, rows and columns. A model can read a number correctly and still attach it to the wrong field.

```mermaid
flowchart TD
    A[Page and layout] --> B[Extract labeled values]
    B --> C[Normalize fields and units]
    C --> D{Legible and totals agree?}
    D -->|Yes| E[Reviewable draft]
    D -->|No| F[Hold page with reason]
```

## Worked example

1. Sketch page A as two rows, “2 each at 150 cents” and “1 each at 200 cents”. Page B uses labels “Count 3, unit box, price per box 400 cents”. Circle the evidence for each value.
2. The code starts with simulated extraction results for each layout. Each row stores quantity, quantity unit, price in cents and price basis in that order. These examples have one currency, no discounts, no taxes and whole quantities.
3. Page A gives 2 × 150 + 1 × 200 = 500 cents. Page B gives 3 × 400 = 1,200 cents. Both match their printed totals and use matching units, so both can become drafts.
4. Now obscure the price on page B. The total is still visible, but the price can no longer be verified. Hold the page as unreadable and preserve the source for review. An unreadable amount must never silently become zero.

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

No. Both allocations give $120 per store. Match an independent order line reference and project code to the source row, or request a clearer document. Record the reviewer's correction and add the folded layout to the evaluation set.

</details>

## Practice

### 1. Quick check

Page B has a missing unit price. Why should it go to review even if the total is legible?

<details>
<summary>Check your reasoning</summary>

A missing price and a verified zero price mean different things. The total alone cannot verify the source field or identify a discount or missing row.

</details>

### 2. Prepare two review records in five minutes

1. In a copy, replace the scanned page's quantity unit with “each”. Keep its price basis as “box” and the total at 1,200 cents. Record the reason returned by `check`.
2. Run `check(a[:1], 500)` to simulate a missing second row on page A. Compute the difference from the printed amount.
3. For each rejected page, write down the page ID, conflicting evidence and next action. Name one condition that would let finance reconsider it.

<details>
<summary>Check your work</summary>

Hold page B. Ask the operator for the pack size and original price basis. A matching total cannot certify compatible units. Removing the second A row leaves 300 against 500 and triggers a total mismatch. Preserve the original crop in an authorized store for review. A passing draft still requires normal payment controls.
B returns `hold units or value`. A returns `hold total` and is short by 200 cents. Retrieve A's missing row and verify B's quantity and pack size against the original before repeating the checks.

</details>

## Quiz

1. The extracted invoice total and both line amounts match, but two department codes may have been swapped. What would test the allocation?
   - A. Recalculate the same invoice total
   - B. Match each source row to its order line and department
   - C. Increase the minimum confidence for reading digits

2. Three boxes are priced per individual item. What evidence is needed before multiplying?
   - A. The invoice's page count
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

**Handoff.** Finance should sample accepted drafts alongside rejected ones to find plausible but wrong matches.

## Sources

- [Azure invoice sample](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/documentintelligence/azure-ai-documentintelligence/samples/sample_analyze_invoices.py) shows invoice items and extracted fields.
- [Azure ingestion walkthrough](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md) covers page ranges and layout-aware text and table extraction.
- [Azure document layout sample](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/documentintelligence/azure-ai-documentintelligence/samples/sample_analyze_layout.py) exposes page regions, polygons and table cell positions for evidence review.

---

[← Voice and real-time interaction](../SPC-03/README.md) · [Specialist systems](../../topics/SPC.md) · [Edge deployments and disconnected sites →](../SPC-05/README.md)
