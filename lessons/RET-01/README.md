# RET-01 · Ingestion, OCR and chunk boundaries

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 30 minutes · DAT-06, SEC-01**. Know how to check imported records and document permissions. Use Python 3.10+ offline.

## Scenario

A benefits team needs searchable leave rules. Page one contains a table of allowances. Page two is a scan with an exception for supervisors. A search result that says only “20” could mislead both groups.

## How it works

**Ingestion** converts source files into searchable records. A parser can read structured text. Optical character recognition (OCR) estimates words from pixels and can confuse letters with digits. Capture the page and access rules before dividing the content.

```mermaid
flowchart LR
    A[Policy] --> B[Read table cells]
    A --> C[Recognize scanned text]
    C --> D[Check uncertain words]
    B --> E[Passages plus metadata]
    D --> E
```

A passage, or chunk, must make sense on its own. Carry the heading and unit into each row. Keep an exception together and preserve its visibility. Mixed permissions require separate chunks.

## Worked example

1. Predict which allowance applies to a seasonal worker. Identify the letter that looks like a number in the low-confidence scan.
2. Simulate a parser with CSV and a scan with two prerecorded OCR attempts. The 0.90 cutoff illustrates a policy chosen for this exercise. OCR confidence alone cannot certify accuracy.

Run the example from the guide root with `python3 tools/example.py RET-01`.

<!-- run-example -->
```python
import csv

table = ["Team,Days", "Permanent,20", "Seasonal,8"]
chunks = []
for row in csv.DictReader(table):
    text = f"{row['Team']} receives {row['Days']} days"
    chunks.append(("Leave", 1, "v3", "staff", text))

def scan(text, confidence):
    if confidence < 0.90:
        return "review"
    chunks.append(("Exception", 2, "v3", "supervisors", text))
    return "indexed"

print(scan("Approve 1O extra days", 0.68))
assert len(chunks) == 2
assert scan("Approve 10 extra days", 0.97) == "indexed"
for passage in chunks:
    print(*passage)
assert chunks[-1][:4] == ("Exception", 2, "v3", "supervisors")
```
```text
review
Leave 1 v3 staff Permanent receives 20 days
Leave 1 v3 staff Seasonal receives 8 days
Exception 2 v3 supervisors Approve 10 extra days
```

## Practice

Take five minutes. Add a temporary team with five days. List the evidence an authorized supervisor needs to verify the exception. Then explain how to handle a missing visibility tag.

<details>
<summary>Check your work</summary>

Append `"Temporary,5"` to the table and change the first count to three. Expect four passages after the corrected scan. A reviewer needs the source document, version, page and section. Reject missing access metadata before indexing. If numbers appear without units, inspect the parser's header mapping.

</details>

## Interview

**Two minutes.** A table continues on the next page. How would you preserve meaning? Score one point for each item.

- Retain the validated heading and units.
- Preserve page boundaries for citation.
- Route uncertain values to review.

## Handoff

Ask benefits operations to compare extracted allowances with both original pages. The simulation exercises ingestion decisions. Real scans need a separate image-quality check.

## Sources

- [Azure document ingestion](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md) illustrates structure-preserving table extraction, splitting and page metadata.
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract/blob/main/README.md) lists supported image inputs, text outputs and image-quality considerations.
