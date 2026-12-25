# SPC-04 · Multimodal document processing

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **35 minutes** · Builds on [RET-01](../RET-01/README.md), [AIM-04](../AIM-04/README.md)

## Scenario

A finance team gets one invoice as a table and another as a scanned form. It needs **line items** with quantity, unit and unit price. OCR turns pixels into text. A layout-aware extractor also connects labels, rows and columns. A model can read a number correctly and still attach it to the wrong field.

```mermaid
flowchart TD
    A[Page and layout] --> B[Extract labeled values]
    B --> C[Normalize fields and units]
    C --> D{Legible and totals agree?}
    D -->|Yes| E[Reviewable draft]
    D -->|No| F[Hold page with reason]
```

1. Sketch page A as two rows, “2 each at 150 cents” and “1 each at 200 cents”. Page B uses labels “Count 3, unit box, price per box 400 cents”. Circle the evidence for each value.
2. The code starts with simulated extraction results for each layout. Use integer cents. These examples have one currency, no discounts, no taxes and whole quantities.
3. Preserve the source page for review. An unreadable amount must never silently become zero.

Run the example from the guide root with `python3 tools/example.py SPC-04`.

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

## Practice

Change the scanned page to “3 each” while leaving its price per box unchanged. The printed total still matches the multiplication. Create a review entry with page, conflicting fields and action. Then test a missing row on page A.

<details>
<summary>Check your work</summary>

Hold page B. Ask the operator for the pack size and original price basis. A matching total cannot certify compatible units. Removing the second A row leaves 300 against 500 and triggers a total mismatch. Preserve the original crop in an authorized store for review. A passing draft still requires normal payment controls.

</details>

## Interview

In two minutes name three distinct errors and one control per error. Give a bonus point for separating extraction accuracy from approval authority.

**Handoff.** Finance should sample accepted drafts alongside rejected ones to find plausible but wrong matches.

## Sources

- [Azure invoice sample](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/documentintelligence/azure-ai-documentintelligence/samples/sample_analyze_invoices.py) shows invoice items and extracted fields.
- [Azure ingestion walkthrough](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md) covers page ranges and layout-aware text and table extraction.
