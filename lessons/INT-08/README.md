# INT-08 · Fixed-width, mainframe and EDI files

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 8 of 8

**30 minutes** · Intermediate · Python 3.10+ · Builds on [INT-06](../INT-06/README.md), [ENG-02](../ENG-02/README.md)

**Goal.** Decode a fixed-width mainframe file and refuse to load it until its record count and control total agree.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Picture a paper form with one box per letter and no labels. The first six boxes hold a member number and the next nine hold a name. Without a key, it is just a row of characters.

A **fixed-width file** works the same way. Each field sits at an agreed position, so there are no commas and often no line breaks. The meaning lives in a separate document called the **layout**. On mainframes the layout often comes from a COBOL program and is called a **copybook**. Ask for it before you ask for the file.

## Scenario

A grain cooperative pays its growers from a mainframe. Each night it exports the day's payments for a new web portal. The first developer opened the file in a text editor and saw nonsense. The second guessed the layout and showed a payment of $125,050 to a grower who was owed $1,250.50.

The cooperative's accountant has one rule. The portal shows all of last night's payments or none of them.

### How it works

The bytes themselves leave out three things.

- **The encoding.** Many mainframes store text as **EBCDIC**, a family of encodings whose byte values differ from ASCII. The letter D is byte C4 and the digit 0 is byte F0. A **code page** names one member of the family. Byte 4A is `Ä` in the German code page 273 and `¢` in code page 037. Digits are the same in both, so a wrong guess can pass every total and still damage names.
- **The decimal point.** An **implied decimal** is a point that the layout describes and the file leaves out. A COBOL layout marks it with a V. The digits `0125050` with two implied decimals mean 1,250.50.
- **Proof of completeness.** The last record is a **trailer**. It states how many records came before it and a **control total**, the sum the sender calculated.

```mermaid
flowchart TD
    A[Raw bytes] --> B{Shape right?}
    B -->|Yes| D[Decode each field]
    D --> E{Totals agree?}
    E -->|Yes| F[Load all rows]
    B -->|No| H[Reject file]
    E -->|No| H
```

The first check looks for whole records and a trailer. The second compares the row count and the sum with that trailer. Failing either one rejects the whole file.

Some fields are not text. **Packed decimal** puts two digits in each byte and a sign in the last half byte, so translating the whole file as text would corrupt it. Request a binary transfer that leaves the bytes alone, cut the records by byte position, then decode one field at a time. Ask how signs are stored too. This lesson's file gives the sign its own byte, but other layouts fold it into the first or last digit, which then looks like a letter or symbol.

## Worked example

Every record in this fictional file is 24 bytes long.

| Bytes | Field | Detail record | Trailer record |
| --- | --- | --- | --- |
| 1 | Kind | `D` | `T` |
| 2 to 7 | Grower number | `000417` | `000003`, the row count |
| 8 to 16 | Name | `OKAFOR` and three spaces | Spaces |
| 17 to 23 | Amount, two implied decimals | `0125050` | `0130049`, the control total |
| 24 | Sign | `+` | `+` |

1. **Cut.** The file has 96 bytes. Divide by 24 to get four records with nothing left over.
2. **Decode.** The first seven bytes are `c4 f0 f0 f0 f4 f1 f7`. Code page 037 turns them into `D000417`. Keep the grower number as text, or its leading zeros disappear.
3. **Place the decimal point.** The three amounts are 1,250.50, 89.99 and minus 40.00. The last one is a correction, and its sign sits in byte 24.
4. **Reconcile.** Three rows match the trailer's count. The sum is 1,250.50 + 89.99 − 40.00 = 1,300.49, which matches the control total. The file can load.

Now damage the file. If the transfer stops ten bytes early, 86 bytes remain. That is three whole records and 14 stray bytes, so the file is rejected before any decoding. A cut exactly at a record boundary passes that first check. The missing trailer catches it.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py INT-08`.

<!-- run-example -->
```python
from decimal import Decimal

SIZE = 24
LAYOUT = {"kind": (0, 1), "grower": (1, 7), "name": (7, 16),
          "amount": (16, 23), "sign": (23, 24)}      # first byte, end

def field(record, name):
    start, end = LAYOUT[name]
    return record[start:end].decode("cp037").strip()

def money(record):
    digits, sign = field(record, "amount"), field(record, "sign")
    if len(digits) != 7 or not digits.isdecimal() or sign not in ("+", "-"):
        raise ValueError(f"bad amount {digits + sign}")
    return Decimal(sign + digits).scaleb(-2)         # two implied decimals

def parse(raw):
    if len(raw) % SIZE:
        raise ValueError(f"{len(raw) % SIZE} stray bytes")
    records = [raw[i:i + SIZE] for i in range(0, len(raw), SIZE)]
    if not records or field(records[-1], "kind") != "T":
        raise ValueError("no trailer")
    *details, trailer = records
    rows = [(field(r, "grower"), field(r, "name"), money(r)) for r in details]
    count, total = int(field(trailer, "grower")), money(trailer)
    if len(rows) != count:
        raise ValueError(f"{len(rows)} rows, trailer says {count}")
    found = sum(amount for _, _, amount in rows)
    if found != total:
        raise ValueError(f"total {found}, trailer says {total}")
    return rows

raw = ("D000417OKAFOR   0125050+"
       "D000912LINDQVIST0008999+"
       "D001055MORALES  0004000-"
       "T000003         0130049+").encode("cp037")
rows = parse(raw)
assert rows[2] == ("001055", "MORALES", Decimal("-40.00"))
print(raw[:7].hex(" "), "is", raw[:7].decode("cp037"))
print("accepted", len(rows), "rows, total", sum(r[2] for r in rows))

swapped = raw.replace("0125050".encode("cp037"), "0152050".encode("cp037"))
for problem, copy in [("cut mid-record", raw[:-10]), ("trailer lost", raw[:-24]),
                      ("row lost", raw[:24] + raw[48:]), ("digits swapped", swapped)]:
    try:
        parse(copy)
    except ValueError as error:
        print(problem, "->", error)
    else:
        raise AssertionError(problem)
```

```text
c4 f0 f0 f0 f4 f1 f7 is D000417
accepted 3 rows, total 1300.49
cut mid-record -> 14 stray bytes
trailer lost -> no trailer
row lost -> 2 rows, trailer says 3
digits swapped -> total 1570.49, trailer says 1300.49
```

</details>

Put the parsed rows into a staging table and publish them in one transaction. Record the file's digest as in [INT-06](../INT-06/README.md), so a second delivery of the same file is recognized.

## Field case

### A purchase order says two lines and contains one

A parts distributor receives orders by **EDI**, electronic data interchange. Companies use its standard formats to exchange documents such as orders and invoices. In the X12 family, a document is a list of **segments**. Here `~` ends a segment and `*` separates its fields. This fictional order arrives on Tuesday.

```text
ST*850*0001~
BEG*00*SA*PO7741**20260310~
PO1*1*48*EA*2.15**BP*KX-200~
CTT*2~
SE*6*0001~
```

`ST` opens the document and `SE` closes it. The number in `SE` counts every segment, including those two. `PO1` is an order line with a quantity and a price. `CTT` states how many order lines there are.

Count what arrived. There are five segments and `SE` promises six. There is one order line and `CTT` promises two. Both failures point to a missing `PO1`.

Loading it anyway would ship 48 of KX-200, worth 48 × 2.15 = $103.20, and silently drop the other part. The buyer would find out when an assembly line stopped. Reject the document, quote PO7741 and control number `0001`, and ask for a new copy.

**The partner replies quickly.** The new copy is identical except that the last segment now reads `SE*5*0001~`. The partner says the count is fixed. Do you load it?

<details>
<summary>Compare the two promises</summary>

No. The segment count now matches, but `CTT` still promises two lines and one is present. It looks as though the count was changed to fit the damaged document. Ask the buyer to confirm the lines on PO7741 and have the partner generate the order again from its source system.

A count proves that a file agrees with itself. Only the buyer can confirm that it matches the order they meant to send.

</details>

## Practice

### 1. Quick check

A field contains `0000805`. What amount is it with two implied decimals? What is it if the layout says three? How would you find out which is right?

<details>
<summary>Check your reasoning</summary>

With two it is 8.05. With three it is 0.805. The bytes are the same, so the file cannot tell you. Read the layout, then check one known payment against a statement from the sender. The control total will not help, because the sender's total uses the same implied point.

</details>

### 2. Add a row in eight minutes

1. In a scratch copy, insert `"D001200HAUGEN   0075025+"` above the trailer line. Predict the rejection message, then run it.
2. Work out the new trailer by hand and correct it. The run should accept four rows.
3. Change the first zero in Haugen's amount to a capital letter O. Decide whether your program should repair it.

<details>
<summary>Check your work</summary>

The first run stops with `4 rows, trailer says 3`. The new total is 1,300.49 + 750.25 = 2,050.74, so the trailer becomes `T000004         0205074+`. The program then accepts four rows.

The letter O gives `bad amount O075025+`. Leave it rejected. Repairing it would hide a fault in the sender's export, and the next bad character might have two possible meanings. If you see stray bytes, count the spaces after the name. The record must be exactly 24 characters.

</details>

## Quiz

1. A layout gives a price field five digits with two implied decimals. The file contains `01995`. What is the price?
   - A. 1.995
   - B. 19.95
   - C. 1,995

2. A fixed-width file has 50-byte records. The received file is exactly 5,000 bytes and its last record is an ordinary detail record. The layout requires a trailer. What should the importer do?
   - A. Load 100 records, since the length divides evenly
   - B. Load the records and add up a trailer of its own
   - C. Reject the file, since the end of it may be missing

3. A payment file passes its record count and control total. Two growers' amounts were swapped before the file was made. What do the checks tell you?
   - A. Nothing about the swap, since the count and sum are unchanged
   - B. The swap is impossible, since the control total agrees
   - C. The trailer is wrong, since it should have detected the swap

<details>
<summary>Answers and explanations</summary>

1. **B** — The last two digits are the decimal part, so 01995 reads as 19.95.
2. **C** — An even length only shows that the cut fell between records. A trailer you calculate yourself would agree with whatever arrived.
3. **A** — Swapping two amounts leaves the number of rows and their sum the same. Finding it takes a comparison of individual payments.

</details>

## Interview

In three minutes, describe how you would take in a nightly mainframe file you have never seen. Then add that the sender cannot produce a trailer. Score one point each for requesting the layout and code page, handling implied decimals with a known example, rejecting the whole file on a mismatch, and agreeing a separate count and total with a named person at the sender.

**Handoff.** Show the accountant the accepted count and total beside the mainframe's own report each morning. If the file is rejected, the portal keeps yesterday's payments and shows their date. The cooperative's operations desk owns the resend, and a passing check still says nothing about whether each payment was correct at the source.

## Sources

- [Python standard encodings](https://github.com/python/cpython/blob/main/Doc/library/codecs.rst#standard-encodings) lists cp037 and the German cp273 among the built-in codecs.
- [GnuCOBOL Programmer's Guide](https://gnucobol.sourceforge.io/HTML/gnucobpg.html) explains that V marks an implied decimal point that takes no storage, how packed decimal stores digits and a sign, and how a sign can be folded into the first or last digit.
- [Stedi's X12 reference for SE](https://www.stedi.com/edi/x12/segment/SE) defines the segment count as including ST and SE. Its [CTT page](https://www.stedi.com/edi/x12/segment/CTT) defines the number of line items. The order shown is invented and simplified.

---

[← Long-running jobs and compensation](../INT-07/README.md) · [Integrations](../../topics/INT.md) · [Choose another topic →](../../README.md#learn-by-topic)
