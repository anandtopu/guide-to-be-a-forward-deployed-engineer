# RET-01 · Ingestion, OCR and chunk boundaries

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 1 of 6

**30 minutes** · Beginner · Builds on [DAT-06](../DAT-06/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Split a policy into searchable passages without losing the meaning, source or access rules.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how to check imported records and document permissions. Use Python 3.10+ offline.

## Key idea

A search engine often returns only a small part of a document. Put enough context in that part to let someone read it safely. **Metadata** records where the passage came from and who may see it.

A timetable cell says “08:15”. By itself that could be the departure or the arrival. “Weekday departure from Central, 08:15” retains the row and column headings. Keeping the timetable date also lets a traveler verify the service is current.

## Scenario

A benefits team needs searchable leave rules. Page one contains a table of allowances. Page two is a scan with an exception for supervisors. A search result that says only “20” could mislead both groups.

### How it works

**Ingestion** converts source files into searchable records. A parser can recover headings, table rows and text directly from a structured file. Optical character recognition (OCR) estimates words from pixels and can confuse letters with digits. An OCR confidence score estimates how reliable a reading is. Use it to prioritize review and check the proposed cutoff against representative scans. Capture the page and access rules before dividing the content.

```mermaid
flowchart LR
    A[Policy] --> B[Read table cells]
    A --> C[Recognize scanned text]
    C --> D[Check uncertain words]
    B --> E[Passages plus metadata]
    D --> E
```

A passage, or chunk, must make sense on its own. Carry the heading and unit into each row. Keep an exception together and preserve its visibility. Mixed permissions require separate chunks.

Imagine retrieving just one row of a leave policy. The words a reader sees and the fields a search service uses serve different purposes.

| Part of a searchable record | Why keep it |
| --- | --- |
| Passage text with the team, amount and unit | Lets a reader interpret a match |
| Document ID, version, page and section | Lets a reviewer find the exact source |
| Allowed reader group | Lets the service exclude restricted matches |

Short passages can isolate a useful fact. Longer passages can keep a condition beside it but may bring unrelated rules into a search result. Test a proposed boundary by reading the passage with the rest of the file covered.

## Worked example

1. On page 1 of version 3, the heading is `Team,Days`. Python’s CSV reader pairs `Permanent,20` and `Seasonal,8` with those headings. A seasonal worker should find “Seasonal receives 8 days” with a reference to the Leave section, page 1.
2. On page 2, a simulated scan reads “Approve 1O extra days” with confidence 0.68. Look closely at the second character in `1O`. The score falls below the exercise’s 0.90 cutoff, so the passage goes to review.
3. The corrected scan reads “Approve 10 extra days” with confidence 0.97. Index it as a separate supervisor-only exception. Staff can still find both general allowances. OCR confidence alone cannot certify accuracy.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py RET-01`.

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

</details>

## Field case

### Keep the footnote attached to the fare

A transit agency supplies a fictional PDF. Its search assistant gives the correct price to the wrong passengers. Review what the parser extracted.

| Page | Element | Extracted text |
| --- | --- | --- |
| 6 | Heading | Weekend passes, effective June |
| 6 | Table columns | Passenger, one day, three days |
| 6 | Row | Adult, $8, $17 |
| 7 | Continued row | Child*, $3, $7 |
| 7 | Footnote | * Ages 6–12 with a paying adult |

A **chunk** is the unit that search can return alone. Reading the child row alone leaves two unexplained prices. Returning all of page 7 still loses the ticket durations. Check the page image for matching column positions and a continued table before carrying the headings forward.

For a three-day child pass, save a passage that includes June, the weekend restriction, $7, the age range and the accompanying adult. Cite pages 6–7 of this version. Preserve the star in the extracted row so reviewers can trace the exception. Repeating the conditions costs storage but lets each fare stand on its own.

**A rescan changes the evidence.** The star vanishes from the child row and the parser reports 99% confidence. Can you publish the price?

<details>
<summary>Decide which records to hold</summary>

Hold the child passage until someone checks the marker against the scan. High confidence in recognized characters cannot establish that a symbol was never omitted. Other independently verified rows can proceed.

</details>

## Practice

### 1. Quick check

The scan says `Approve 1O extra days`. What makes this wording risky even though you might guess its meaning?

<details>
<summary>Check your reasoning</summary>

The second character in “1O” is a capital O. Treating a guess as a verified number could change an allowance. Hold it for review.

</details>

### 2. Add a new row and audit the evidence in five minutes

1. Add a temporary team with five leave days to the input table in a copy. Predict the passage count before and after the corrected scan.
2. Update the first count check and run the copy. Find the new row and the exception. Record the source details an authorized supervisor needs to verify them.
3. Imagine the exception arrives with its visibility field missing. Write a handling rule and explain why you chose it.

<details>
<summary>Check your work</summary>

Append `"Temporary,5"` to the table before the loop and change the first count to three. Expect four passages after the corrected scan. A reviewer needs the source document, version, page and section. Reject missing access metadata before indexing. If numbers appear without units, inspect the parser's header mapping.
The new row should read `Leave 1 v3 staff Temporary receives 5 days`. The exception stays on page 2 and remains restricted to supervisors.

</details>

## Quiz

1. A table continues onto a second page without a header. What should happen before indexing that page?
   - A. Confirm the first page's headings still apply and carry them into each passage.
   - B. Use only the largest numeric value.
   - C. Use a generic heading for the entire page.

2. Which passage boundary best protects a restricted exception?
   - A. Include the exception in overlapping copies of each staff passage.
   - B. Store the general rule and exception separately with their own permissions.
   - C. Put both into one staff passage and hide the exception in the interface.

3. The scan reads “10 days” with high confidence, but the footnote marker is absent. Which check determines whether an exception applies?
   - A. Repeat the same OCR and compare only the digits.
   - B. Use the confidence attached to the number as the score for the row.
   - C. Inspect the source image for a marker and read any linked footnote.

<details>
<summary>Answers and explanations</summary>

1. **A** — Headers identify the measure and its unit. The page change requires checking that the columns have the same meaning.
2. **B** — Each searchable copy needs the access rules for its content.
3. **C** — A correct number can still be conditional. A score for the recognized characters cannot establish that every symbol survived.

</details>

## Interview

**Two minutes.** A table continues on the next page. How would you preserve meaning? Score one point for each item.

- Retain the validated heading and units.
- Preserve page boundaries for citation.
- Route uncertain values to review.

## Handoff

Ask benefits operations to compare extracted allowances with both original pages. The simulation exercises ingestion decisions. Real scans need a separate image-quality check.

## Sources

- [Azure document ingestion](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/data_ingestion.md#document-extraction) illustrates structure-preserving table extraction, splitting and page metadata.
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract/blob/main/README.md) lists supported image inputs, text outputs and image-quality considerations.

---

[Search and retrieval](../../topics/RET.md) · [Lexical and vector search →](../RET-02/README.md)
