# INT-08 · Fixed-width, mainframe and EDI files

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 8 of 8

**50 minutes** · Advanced · Python 3.10+ · Builds on [INT-06](../INT-06/README.md), [ENG-02](../ENG-02/README.md)

**Goal.** Decode a fixed-width mainframe file and refuse to load it until its record count and control total agree.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Explain why a delivery is checked before it is parsed, and how a receipt recognizes a repeated file. [INT-06](../INT-06/README.md#key-idea) teaches both.
- Convert text from a file into numbers, keep an identifier as text, and reject a row with a reason. [ENG-02](../ENG-02/README.md#worked-example) teaches this.
- Take a slice of a Python string, such as `record[7:16]`, and say which characters it returns. The [Python tutorial on text](https://docs.python.org/3/tutorial/introduction.html#text) covers slices.
- Say that a computer stores text as numbered bytes. The first part of the [Unicode HOWTO](https://docs.python.org/3/howto/unicode.html) explains this from the start.

Use Python 3.10 or later. The example runs offline and builds its own small file.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Encoding.** The rule that says which byte stands for which character. New in this lesson.
- **EBCDIC.** A family of encodings used on IBM mainframes. Its byte values differ from the ones most other computers use. New in this lesson.
- **Fixed-width file.** A file in which every field always sits at the same position, with no commas between fields. New in this lesson.
- **Layout.** The separate document that says where each field starts, how long it is and what it means. New in this lesson.
- **Implied decimal.** A decimal point that the layout describes and the file leaves out. New in this lesson.
- **Control total.** A sum the sender calculates and sends with the file, so that the receiver can compare. New in this lesson.
- **EDI.** Electronic data interchange. Standard file formats that companies use to exchange orders, invoices and similar documents. New in this lesson.
- **Trailer.** The last record of a file. It says how many records should come before it and what they add up to. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A file matches its digest in the manifest, but one customer’s amount is wrong. How is that possible?</summary>

The digest proves that you hold the bytes the sender hashed. If the sender’s export was already wrong, the digest still matches. Counts, totals and business rules look for that kind of fault. If this was not clear, reread the [key idea in INT-06](../INT-06/README.md#key-idea).

</details>

<details>
<summary>2. An export contains the customer number `000417`. What is lost if you convert it to an integer?</summary>

The leading zeros. The integer is 417, and it no longer matches `000417` in the other system. Identifiers stay text, even when they are all digits. If you were unsure, reread the [worked example in ENG-02](../ENG-02/README.md#worked-example).

</details>

**Pick your path.** New to mainframe files: read in order. Have parsed fixed-width files before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Picture a paper form with one box per letter and no labels. The first six boxes hold a member number and the next nine hold a name. Without a key, it is just a row of characters.

A **fixed-width file** works the same way. Each field sits at an agreed position, so there are no commas and often no line breaks. The meaning lives in a separate document called the **layout**. On mainframes the layout often comes from a COBOL program and is called a **copybook**. Ask for it before you ask for the file.

### Why you will meet these files

A mainframe is a large computer that many banks, insurers, governments and cooperatives have used for decades to run their core records. COBOL is the programming language much of that work is written in. These programs were designed when storage was expensive, so their files leave out everything both sides were supposed to know already.

That choice is efficient and unforgiving. A CSV file with a missing column looks odd. A fixed-width file read with the wrong layout produces perfectly normal numbers that are wrong.

### The file does not explain itself

Compare the same payment in two formats.

| Format | What you receive | What you must already know |
| --- | --- | --- |
| CSV with a header | `grower,name,amount` then `000417,OKAFOR,1250.50` | Very little |
| Fixed width | `D000417OKAFOR   0125050+` | Where each field starts and ends, that `D` means detail, and that the amount has two decimal places |

Three things are missing from the second one: the encoding, the decimal point and the proof that the file is complete. How it works takes them in turn.

### Let the file prove itself

The sender can put a summary at the end. The last record is a **trailer**. It states how many records came before it and a **control total**, the sum the sender calculated. You count and add up what arrived, then compare.

It works like a delivery note that says "14 boxes, 212 kilograms". You do not need to open the boxes to know that one is missing.

A trailer has a limit. It shows that the file agrees with itself. If the sender paid the wrong grower, the count and the total still match. A customer cares about both halves of that. You can show that nothing was lost on the way. You cannot promise that the source was right.

## Scenario

A grain cooperative pays its growers from a mainframe. Each night it exports the day’s payments for a new web portal. The first developer opened the file in a text editor and saw nonsense. The second guessed the layout and showed a payment of $125,050 to a grower who was owed $1,250.50.

The cooperative’s accountant has one rule. The portal shows all of last night’s payments or none of them.

The cooperative is Sorrel Valley Growers and the accountant is Pieter. He says, "If one grower sees a wrong number, forty call me before breakfast." The cooperative, the people and every payment are fictional. Only the linked real case and the sources describe real systems.

**Ask before coding.** Can I have the layout, and is it the version that produced this file? Which code page does it use? Is any field stored as binary or packed numbers? How is a negative amount written? Does the file end with a count and a total? How is it transferred, and does anything on the way translate it? Can you give me one payment I can check by hand? Here Pieter’s team supplies the layout, confirms code page 037 and sends a statement for one grower.

**Success means** that the accepted count and total match the mainframe’s own report. A damaged file loads nothing and says what is wrong. Growers then see the last good payments with their date.

### How it works

The bytes themselves leave out three things.

- **The encoding.** Many mainframes store text as **EBCDIC**, a family of encodings whose byte values differ from ASCII. The letter D is byte C4 and the digit 0 is byte F0. A **code page** names one member of the family. Byte 4A is `Ä` in the German code page 273 and `¢` in code page 037. Digits are the same in both, so a wrong guess can pass every total and still damage names.
- **The decimal point.** An **implied decimal** is a point that the layout describes and the file leaves out. A COBOL layout marks it with a V. The digits `0125050` with two implied decimals mean 1,250.50.
- **Proof of completeness.** Only the trailer can tell you that the last record you hold is really the last one.

Bytes such as C4 are written in **hexadecimal**, a way of counting with sixteen digits, `0` to `9` and then `A` to `F`. One byte is always two hexadecimal digits, so each digit is half a byte. ASCII is the older common standard for English letters on other computers. There, D is byte 44 and 0 is byte 30.

```mermaid
flowchart TD
    A[Raw bytes] --> B{Shape right?}
    B -->|Yes| D[Decode each field]
    D --> E{Totals agree?}
    E -->|Yes| F[Load all rows]
    B -->|No| H[Reject file]
    E -->|No| H
```

The diagram shows two checks. The first looks for whole records and a trailer. The second compares the row count and the sum with that trailer. Failing either one rejects the whole file.

#### Step 1. Get the bytes unchanged

Some transfer tools translate mainframe text into ordinary text on the way. That helps when every field is text. It ruins fields that are not.

```mermaid
sequenceDiagram
    participant M as Mainframe
    participant T as Transfer
    participant I as Importer
    participant P as Portal
    M->>T: Payments file
    T->>I: Same bytes in binary mode
    I->>I: Check length and trailer
    I->>I: Decode, count and add
    I->>P: Publish all rows
    I-->>M: Accepted count and total
```

The diagram shows a file moving from the mainframe through a transfer in binary mode, so the importer receives the same bytes. The importer checks the length and the trailer, decodes the fields, counts and adds. Only then does the portal receive all the rows. The accepted count and total go back to the mainframe team.

#### Step 2. Cut by position, then decode

Divide the length by the record size. A remainder means the file is damaged. Then cut each record into fields by byte position, and decode one field at a time according to its type.

#### Step 3. Know the three ways a number can be stored

Some fields are not text. The same quantity can look very different, depending on the layout.

| Kind | How +1234 is stored | How -1234 is stored | What a text decoder shows |
| --- | --- | --- | --- |
| Text digits with a separate sign | `F1 F2 F3 F4` and `4E` | `F1 F2 F3 F4` and `60` | `1234+` and `1234-` |
| Zoned decimal, sign in the last digit | `F1 F2 F3 C4` | `F1 F2 F3 D4` | `123D` and `123M` |
| Packed decimal | `01 23 4C` | `01 23 4D` | Nonsense |

In **zoned decimal**, each digit takes one byte. The first half of the last byte carries the sign, C for plus and D for minus. That is why a payment can appear to end in a letter. **Packed decimal** puts two digits in each byte and a sign in the last half byte, so translating the whole file as text would corrupt it. A COBOL layout often calls it `COMP-3`.

Request a binary transfer that leaves the bytes alone, cut the records by byte position, then decode one field at a time. Ask how signs are stored too. The worked example’s file gives the sign its own byte. The Advanced exercise uses the other two.

#### Step 4. Compare with the trailer, then publish once

Count the detail records and add up the amounts. Use exact decimal arithmetic, since ordinary floating-point numbers can be off by a tiny amount and fail the comparison. If both agree with the trailer, put the rows in a staging table and publish them in one transaction, together with a receipt as in INT-06.

> [!WARNING]
> Never repair a damaged file to make it load. Do not add a missing trailer, change a count or replace an odd character. Each of those removes the evidence and leaves the fault in place.

## Worked example

Every record in this fictional file is 24 bytes long.

| Bytes | Field | Detail record | Trailer record |
| --- | --- | --- | --- |
| 1 | Kind | `D` | `T` |
| 2 to 7 | Grower number | `000417` | `000003`, the row count |
| 8 to 16 | Name | `OKAFOR` and three spaces | Spaces |
| 17 to 23 | Amount, two implied decimals | `0125050` | `0130049`, the control total |
| 24 | Sign | `+` | `+` |

People count positions from 1. Python counts from 0 and leaves out the end, so bytes 17 to 23 become the slice `16:23`. An off-by-one slip here is easy to make. Check that each slice ends where the next begins.

1. **Cut.** The file has 96 bytes. Divide by 24 to get four records with nothing left over.
2. **Decode.** The first seven bytes are `c4 f0 f0 f0 f4 f1 f7`. Code page 037 turns them into `D000417`. Keep the grower number as text, or its leading zeros disappear.
3. **Place the decimal point.** The three amounts are 1,250.50, 89.99 and minus 40.00. The last one is a correction, and its sign sits in byte 24.
4. **Reconcile.** Three rows match the trailer’s count. The sum is 1,250.50 + 89.99 − 40.00 = 1,300.49, which matches the control total. The file can load.

**Now damage the file.** Predict which check catches each fault before you read the last column.

| Damage | What arrives | Caught by |
| --- | --- | --- |
| The transfer stops ten bytes early | 86 bytes, which is three whole records and 14 stray bytes | The length, before any decoding |
| The cut falls exactly between records | 72 bytes, three whole detail records | The missing trailer |
| The second record is lost | Two details and a trailer that says three | The row count |
| Two digits change places, `0125050` to `0152050` | Three rows with a sum of 1,570.49 | The control total |

The second row is the sneaky one. The length divides evenly and every record is valid. Only the trailer shows that something should follow.

### The new Python in this example

[ENG-02](../ENG-02/README.md#how-it-works) explains functions, loops, lists and errors. These are the additions.

| Code | What it means |
| --- | --- |
| `"...".encode("cp037")` | Turn text into bytes using code page 037 |
| `record[start:end].decode("cp037")` | Cut out some bytes and turn them back into text |
| `LAYOUT[name]` | Look up the pair of positions stored for that field |
| `Decimal("125050").scaleb(-2)` | An exact decimal number, with its point moved two places to the left. The result is 1250.50 |
| `len(raw) % SIZE` | The remainder after dividing the length by 24. An `if` treats 0 as false |
| `range(0, len(raw), SIZE)` | The numbers 0, 24, 48 and so on, which are the places where records start |
| `records[-1]` | The last item of the list |
| `*details, trailer = records` | Put the last item in `trailer` and all the others in `details` |
| `f"{len(rows)} rows"` | Text with the value placed inside it |
| `sum(amount for _, _, amount in rows)` | Add up the third item of every row. The name `_` marks a value you do not need |
| `raw[:7].hex(" ")` | The first seven bytes written in hexadecimal, with a space between them |
| `raw.replace(a, b)` | A copy in which the bytes `a` are replaced by `b` |
| `else:` after `except` | Runs only if there was no error. Here that would mean a damaged file got through |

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

Look at `money` in the code. It refuses an amount that is not exactly seven digits with a plus or minus sign. It does not guess. `scaleb(-2)` moves the decimal point two places to the left without rounding.

Put the parsed rows into a staging table and publish them in one transaction. Record the file’s digest as in [INT-06](../INT-06/README.md), so a second delivery of the same file is recognized.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Guessing the layout from a few rows | Amounts are 100 times too large, and they look normal | Get the layout and check one payment against a statement |
| Translating the whole file to text first | Packed fields are destroyed | Transfer in binary, cut by position, decode field by field |
| Guessing the code page | Totals pass because digits match, while names are damaged | Ask for the code page and test a name with an accent |
| Calculating the missing trailer yourself | Your total agrees with whatever arrived, complete or not | Reject the file and ask for it again |
| Loading the good records and skipping the rest | Nobody can say which payments are shown | Load the whole file or none of it |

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

### 1. Basic · Place the decimal point

A field contains `0000805`. What amount is it with two implied decimals? What is it if the layout says three? How would you find out which is right?

<details>
<summary>Check your reasoning</summary>

With two it is 8.05. With three it is 0.805. The bytes are the same, so the file cannot tell you. Read the layout, then check one known payment against a statement from the sender. The control total will not help, because the sender’s total uses the same implied point.

</details>

### 2. Intermediate · Add a row and correct the trailer

Allow 10 minutes.

1. In a scratch copy, insert `"D001200HAUGEN   0075025+"` above the trailer line. Predict the rejection message, then run it.
2. Work out the new trailer by hand and correct it. The run should accept four rows.
3. Change the first zero in Haugen’s amount to a capital letter O. Decide whether your program should repair it.

<details>
<summary>Check your work</summary>

The first run stops with `4 rows, trailer says 3`. The new total is 1,300.49 + 750.25 = 2,050.74, so the trailer becomes `T000004         0205074+`. The program then accepts four rows.

The letter O gives `bad amount O075025+`. Leave it rejected. Repairing it would hide a fault in the sender’s export, and the next bad character might have two possible meanings. If you see stray bytes, count the spaces after the name. The record must be exactly 24 characters.

</details>

### 3. Advanced · Decode packed and zoned numbers, then load once

Allow 60 to 75 minutes. Use only the Python standard library, in a new file in a scratch folder.

Sorrel Valley’s second file records grain bags. It mixes text with numbers that are not text. Each record is 20 bytes.

| Bytes | Field | Stored as | In the trailer |
| --- | --- | --- | --- |
| 1 | Type, `D` or `T` | Text, code page 037 | `T` |
| 2 to 7 | Grower number | Text | The row count |
| 8 to 12 | Lot | Text | Spaces |
| 13 to 16 | Bags | Zoned decimal, four digits | Total bags |
| 17 to 20 | Amount | Packed decimal, seven digits, two implied decimals | Total amount |

Build the file from these four records. Encode the first part as code page 037 and add the bytes with `bytes.fromhex`.

| Text part | Bags | Amount |
| --- | --- | --- |
| `D000417L0031` | `f0 f1 f2 c0` | `01 25 05 0c` |
| `D000912L0032` | `f0 f0 f1 c8` | `00 08 99 9c` |
| `D001055L0033` | `f0 f0 f0 d5` | `00 04 00 0d` |
| `T000003` and five spaces | `f0 f1 f3 c3` | `01 30 04 9c` |

1. Decode the first record on paper. Then write `zoned` and `packed`, and refuse any half byte that is not allowed. The sign half is C or F for plus and D for minus.
2. Describe the layout as data, with one line per field, so that a new field of a known type needs no new code.
3. Check the row count and both totals against the trailer.
4. Add the receipt from INT-06. Load the rows and the receipt in one transaction.
5. Show six deliveries: a copy translated to text, a copy with the second record missing, one whose first amount ends in the half byte `b`, the good file, the good file again, and a changed file under the same name.

Hand in the program and its output. Add one sentence on why the translated copy should not be repaired by translating it back.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `b >> 4` | The first half of the byte `b`. For `c4` it is 12, which is C |
| `b & 15` | The second half of the byte. For `c4` it is 4 |
| `0xC` | The number 12 written in hexadecimal |
| `any(... for z in zones[:-1])` | True if the test is true for at least one item. `[:-1]` leaves out the last one |
| `"".join(map(str, digits))` | Turn each digit into text and join them, so 1, 2, 3 becomes `123` |
| `{"zoned": zoned, "packed": packed}[kind](raw)` | Pick a function by its name, then call it with `raw` |
| `for name, (found, promised) in checks.items()` | Loop over a dictionary and split each value into its two parts |
| `bytes.fromhex("0125050c")` | Bytes written as hexadecimal digits |
| `b"".join([...])` | Join pieces of bytes into one |

```python
import sqlite3
from contextlib import closing
from decimal import Decimal
from hashlib import sha256

SIZE = 20
CODE_PAGE = "cp037"
LAYOUT = [  # name, first byte, length, kind, implied decimals
    ("type", 0, 1, "text", 0),
    ("grower", 1, 6, "text", 0),
    ("lot", 7, 5, "text", 0),
    ("bags", 12, 4, "zoned", 0),     # PIC S9(4)
    ("amount", 16, 4, "packed", 2),  # PIC S9(5)V99 COMP-3
]
SIGNS = {0xC: 1, 0xF: 1, 0xD: -1}


class Refuse(Exception):
    pass


def zoned(raw):
    """One digit in each low half byte. The last high half byte is the sign."""
    zones, digits = [b >> 4 for b in raw], [b & 15 for b in raw]
    if any(z != 0xF for z in zones[:-1]) or zones[-1] not in SIGNS or max(digits) > 9:
        raise Refuse(f"bad zoned number {raw.hex(' ')}")
    return SIGNS[zones[-1]] * int("".join(map(str, digits)))


def packed(raw):
    """Two digits in each byte. The last half byte is the sign."""
    halves = [h for b in raw for h in (b >> 4, b & 15)]
    if max(halves[:-1]) > 9 or halves[-1] not in SIGNS:
        raise Refuse(f"bad packed number {raw.hex(' ')}")
    return SIGNS[halves[-1]] * int("".join(map(str, halves[:-1])))


def decode(record):
    row = {}
    for name, start, length, kind, decimals in LAYOUT:
        raw = record[start:start + length]
        if kind == "text":
            row[name] = raw.decode(CODE_PAGE).strip()
        else:
            value = {"zoned": zoned, "packed": packed}[kind](raw)
            row[name] = Decimal(value).scaleb(-decimals)
    return row


def parse(raw):
    if not raw or len(raw) % SIZE:
        raise Refuse(f"{len(raw)} bytes is not a whole number of {SIZE}-byte records")
    records = [decode(raw[i:i + SIZE]) for i in range(0, len(raw), SIZE)]
    *details, trailer = records
    if trailer["type"] != "T" or any(r["type"] != "D" for r in details):
        raise Refuse("expected detail records and then one trailer")
    checks = {
        "rows": (len(details), int(trailer["grower"])),
        "bags": (sum(r["bags"] for r in details), trailer["bags"]),
        "amount": (sum(r["amount"] for r in details), trailer["amount"]),
    }
    for name, (found, promised) in checks.items():
        if found != promised:
            raise Refuse(f"{name}: found {found}, trailer says {promised}")
    return details


def load(db, name, raw):
    digest = sha256(raw).hexdigest()
    seen = db.execute("SELECT digest FROM receipt WHERE name = ?", (name,)).fetchone()
    if seen:
        return "repeat" if seen[0] == digest else "conflict"
    rows = [(name, r["grower"], r["lot"], int(r["bags"]), str(r["amount"])) for r in parse(raw)]
    with db:
        db.executemany("INSERT INTO payment VALUES (?, ?, ?, ?, ?)", rows)
        db.execute("INSERT INTO receipt VALUES (?, ?)", (name, digest))
    return f"loaded {len(rows)}"


def text(value):
    return value.encode(CODE_PAGE)


GOOD = b"".join([
    text("D000417L0031") + bytes.fromhex("f0f1f2c0") + bytes.fromhex("0125050c"),
    text("D000912L0032") + bytes.fromhex("f0f0f1c8") + bytes.fromhex("0008999c"),
    text("D001055L0033") + bytes.fromhex("f0f0f0d5") + bytes.fromhex("0004000d"),
    text("T000003     ") + bytes.fromhex("f0f1f3c3") + bytes.fromhex("0130049c"),
])

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE payment (file TEXT, grower TEXT, lot TEXT, bags INTEGER, amount TEXT)")
    db.execute("CREATE TABLE receipt (name TEXT PRIMARY KEY, digest TEXT NOT NULL)")
    translated = GOOD.decode(CODE_PAGE).encode("utf-8")
    bad_sign = GOOD[:19] + b"\x0b" + GOOD[20:]
    for label, name, raw in [
        ("translated to text", "p-0412", translated),
        ("row lost", "p-0412", GOOD[:20] + GOOD[40:]),
        ("bad sign", "p-0412", bad_sign),
        ("good file", "p-0412", GOOD),
        ("same file again", "p-0412", GOOD),
        ("changed file, same name", "p-0412", GOOD.replace(text("L0031"), text("L0039"))),
    ]:
        try:
            print(f"{label}: {load(db, name, raw)}")
        except Refuse as reason:
            print(f"{label}: refused, {reason}")
    for row in db.execute("SELECT grower, lot, bags, amount FROM payment"):
        print(row)
```

```text
translated to text: refused, 86 bytes is not a whole number of 20-byte records
row lost: refused, rows: found 2, trailer says 3
bad sign: refused, bad packed number 01 25 05 0b
good file: loaded 3
same file again: repeat
changed file, same name: conflict
('000417', 'L0031', 120, '1250.50')
('000912', 'L0032', 18, '89.99')
('001055', 'L0033', -5, '-40.00')
```

A correct result has these features.

- **The first record, by hand.** The bags bytes `f0 f1 f2 c0` hold the digits 0, 1, 2 and 0, with sign C, so +120. The amount `01 25 05 0c` holds 0125050 with sign C, so 1,250.50.
- **The third record is negative twice.** `d5` is digit 5 with a minus sign, so the bags are -5. The amount ends in `0d`, so it is -40.00.
- **Both totals agree.** 120 + 18 - 5 = 133 bags, and 1,250.50 + 89.99 - 40.00 = 1,300.49.
- **The translated copy is refused.** It grew from 80 to 86 bytes, because some translated characters take two bytes. Do not rely on the length alone. A tool that writes one byte for each character keeps 80 bytes, and then `zoned` refuses the first bags field.
- **Why translating back is unsafe.** The tool treated numbers as letters. Some tools replace characters they cannot show, and then several different bytes end up the same. You would have to know exactly what the tool did, so ask for a binary copy.
- **Nothing is half loaded.** Every refusal happens before the first insert. The repeat and the conflict change nothing.

A reviewer would ask for a test with a known payment from a statement. The totals cannot catch a wrong number of implied decimals, because the trailer would be wrong by the same factor. They would also ask what your program does with an F sign in a field that should be signed.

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

**Take 3 minutes.** Describe how you would take in a nightly mainframe file you have never seen. Then add that the sender cannot produce a trailer. Answer aloud, then score yourself.

Score one point each for requesting the layout and code page, handling implied decimals with a known example, rejecting the whole file on a mismatch, and agreeing a separate count and total with a named person at the sender.

## Handoff

Show the accountant the accepted count and total beside the mainframe’s own report each morning. If the file is rejected, the portal keeps yesterday’s payments and shows their date. The cooperative’s operations desk owns the resend, and a passing check still says nothing about whether each payment was correct at the source.

Add three facts for whoever maintains this next. Record the layout version and the code page, and where each came from. Name the person who announces a layout change, and how early. List the faults your checks cannot see, such as two swapped amounts.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Fixed-width files are in daily use.** In the United States, electronic bank transfers over the ACH network travel in one. Nacha, the body that sets its rules, publishes a [developer guide](https://achdevguide.nacha.org/ach-file-overview). Every line is exactly 94 characters. Each batch and each file ends with a control record that holds counts, debit and credit totals and an **entry hash**. The entry hash is built by adding up the receiving banks' identification numbers. Nobody needs that sum for itself. It changes if one bank number is altered, which a money total would miss.

**Real layouts are messier than the lesson’s.** Expect these, and ask about each one.

| What you may find | Why it matters | Question to ask |
| --- | --- | --- |
| Several record types in one file | Each type needs its own layout | Which byte tells me the type? |
| One area described in two ways, `REDEFINES` in COBOL | The same bytes mean different things in different records | What decides which description applies? |
| Records of different lengths | Dividing by one size gives nonsense | Does each record start with its length? |
| Dates such as `260310` | The century and the order are unstated | Which format, and what does an empty date look like? |
| A filler field | New fields may be added there | Will you tell us before it is used? |

**Use a tested parser when the layout is large.** The details below were checked on 25 December 2026.

| Tool | What it does | Suits |
| --- | --- | --- |
| [Cobrix](https://github.com/AbsaOSS/cobrix), open source | Reads mainframe files into Apache Spark, a system for processing large data sets, using the copybook itself | Many or large files on a data platform |
| [pyx12](https://github.com/azoner/pyx12), open source | Parses and validates X12 documents used in United States health care | Health care EDI in Python |
| [AWS B2B Data Interchange](https://docs.aws.amazon.com/b2bi/latest/userguide/what-is-b2bi.html), managed | Converts X12, EDIFACT and HL7v2 documents to and from JSON and XML | Teams that already work on AWS |

A tool reads the format. It does not know that Pieter’s rule is all or nothing. You still write that part.

**EDI has its own receipt.** After reading a document, the receiver can send an acknowledgment. In X12 one common form is number 997.

```mermaid
sequenceDiagram
    participant B as Buyer
    participant S as Supplier
    B->>S: 850 purchase order
    S->>S: Check structure and counts
    S-->>B: 997 accepted or rejected
    S->>S: Check prices and parts
    S-->>B: 855 order response
```

The diagram shows a buyer sending an 850, the purchase order. The supplier checks its structure and counts and answers with a 997. Later the supplier checks prices and parts and sends an 855, which responds to the order itself. The [997](https://www.stedi.com/edi/x12/transaction-set/997) reports whether the document was received and is well formed. It does not say that anybody agreed to the order. This is the difference INT-04 drew between "received" and "done".

**Team habits that prevent surprises.**

- Keep the layout in version control beside the parser, with the date you received it.
- Save one realistic file, with personal data removed as the customer’s policy requires, as a permanent test.
- Compare one known record with a statement each time the layout changes.
- Show the count and total to the business every day. Somebody who knows the business will notice a strange total.

**Where the lesson’s version breaks.** It reads one record type of one length. It holds the file in memory. It trusts that the layout has not changed. And its trailer was written by the same program that wrote the rows, so both can be wrong together.

### A real case

HealthCare.gov opened in October 2013 so that people in many US states could buy health insurance. When someone chose a plan, the site sent the insurer an X12 document numbered 834, the standard form for enrolling a member. [DSC-02](../DSC-02/README.md#go-deeper) looks at who was in charge of that launch. This case looks at the files.

Early on, some of these never arrived or arrived wrong. A spokeswoman for the Centers for Medicare & Medicaid Services (CMS), the agency that ran the site, named three groups, as [ABC News reported](https://abcnews.com/blogs/politics/2013/12/quarter-of-early-obamacare-enrollments-had-errors/): forms that were not generated, duplicate forms, and forms with incorrect data. You have a check for each: a count, a receipt and a field rule.

On 14 December 2013 the agency [published an update](https://web.archive.org/web/20140102194335/http://www.hhs.gov/digitalstrategy/blog/2013/12/missing-834s-percentage-now-near-zero.html), kept in the Internet Archive. It said that between 1 October and 5 December, fewer than 15,000 consumers had no 834 produced for them. It put the rate of missing forms since the start of December close to zero.

How do you count documents that do not exist? The agency’s update does not say. This part rests on press reports, collected in a [summary by California Healthline](https://californiahealthline.org/morning-breakout/cms-enrollment-data-error-rates-reduced-to-nearly-zero/). Citing the Washington Post, it says the analysis compared the number of people who pressed the enroll button with the number of 834s sent. That is a control total taken from the source. It adds that the analysis did not list which people were affected. Citing the New York Times, it says insurers thought the agency was overstating the improvement.

The repair went further than counting. The update says that data files went to 300 insurers so that both sides could reconcile their records, and that every consumer who had chosen a plan was being contacted.

There are two things to take from it. A document that was never created cannot fail a check on the documents, so count at the source as well. And a count tells you that something is missing. Finding out who it is takes a comparison record by record, as in [INT-05](../INT-05/README.md).

### Project task

Build an intake checker, then measure what it can and cannot catch. Allow 60 to 90 minutes. You need only Python. The work prepares you for the Advanced stage of the [topic project](../../topics/INT.md) and for [CAP-01](../CAP-01/README.md), where every rejected row must be reported.

The scenario is fictional. A farm supply wholesaler receives the payments file from the worked example and this X12 order, written on one line.

```text
ST*850*0002~BEG*00*SA*PO7742**20260311~PO1*1*48*EA*2.15**BP*KX-200~PO1*2*12*EA*7.50**BP*KX-310~CTT*2~SE*6*0002~
```

1. **Build the basic version.** Move the layout of the worked example into a small CSV file with the columns field, start, length, type and decimals. Write a parser that reads any layout in that form. Print the accepted count and total, or one clear reason for rejection.
   *Acceptance check:* the worked example’s file gives 3 rows and 1,300.49. Adding a two-byte filler field needs a change to the layout file and the test data, and none to the parser.
2. **Extend it.** Write a checker for the X12 order. Check that it starts with `ST` and ends with `SE`, that both carry the same control number, that the segment count is right and that `CTT` matches the number of `PO1` lines.
   *Acceptance check:* the order above passes. Removing any one of its six segments makes it fail, and each message names the check. If you remove a `PO1` and also lower the number in `SE` to 5, the segment count passes and the `CTT` check refuses it.
3. **Harden it.** Write a damage tester for the worked example’s file. Cut it at every length from 0 to 95 bytes. Drop each record, and repeat each record. Raise each digit of each detail amount by one, with 9 becoming 0. Change one letter in each name. Swap each pair of amounts together with their signs. Count how many copies of each kind are refused.
   *Acceptance check:* all 96 cuts, all 4 dropped records, all 4 repeated records and all 21 changed digits are refused. No changed name and none of the 3 swaps is refused. Add a digest check, using the digest of the undamaged file. Show that it catches all 3 changed names and all 3 swaps. Say in one sentence why it would miss them if the sender’s own export had made the mistake.

Write your result as a table for the customer: kind of damage, caught or not, and by which check.

### Keep learning

- [Unicode HOWTO](https://docs.python.org/3/howto/unicode.html) in the Python documentation. It explains bytes, characters and encodings with small examples. Suits a Basic or Intermediate reader.
- [ACH file overview](https://achdevguide.nacha.org/ach-file-overview) by Nacha. A clear public example of a fixed-width format with batch and file control records. Suits an Intermediate reader.
- [X12 reference](https://www.stedi.com/edi/x12) by Stedi. Look up any segment or document number you meet, such as [850](https://www.stedi.com/edi/x12/transaction-set/850). Suits an Intermediate reader.
- [Cobrix](https://github.com/AbsaOSS/cobrix). Its README shows the choices a real project faces: code pages, record formats, signs and several record types in one file. Suits an Advanced reader.
- [Enterprise COBOL for z/OS Programming Guide](https://publibfp.dhe.ibm.com/epubs/pdf/igy6pg20.pdf) by IBM, a PDF of the version 6.2 guide. Read "Formats for numeric data" and the table of internal representations in chapter 3. Suits an Advanced reader.

## Sources

- [Python standard encodings](https://github.com/python/cpython/blob/main/Doc/library/codecs.rst#standard-encodings) lists cp037 and the German cp273 among the built-in codecs.
- [GnuCOBOL Programmer’s Guide](https://gnucobol.sourceforge.io/HTML/gnucobpg.html) explains that V marks an implied decimal point that takes no storage, how packed decimal stores digits and a sign, and how a sign can be folded into the first or last digit.
- [Stedi’s X12 reference for SE](https://www.stedi.com/edi/x12/segment/SE) defines the segment count as including ST and SE. Its [CTT page](https://www.stedi.com/edi/x12/segment/CTT) defines the number of line items. The order shown is invented and simplified.
- [IBM Enterprise COBOL Programming Guide](https://publibfp.dhe.ibm.com/epubs/pdf/igy6pg20.pdf), chapter 3, shows +1234 and -1234 in zoned and packed form and lists C, D and F as the preferred signs.
- [Nacha ACH file overview](https://achdevguide.nacha.org/ach-file-overview) and [file details](https://achdevguide.nacha.org/ach-file-details) give the 94-character records, the control records and the entry hash.
- [X12 997](https://www.stedi.com/edi/x12/transaction-set/997), [855](https://www.stedi.com/edi/x12/transaction-set/855) and [834](https://www.stedi.com/edi/x12/transaction-set/834) in Stedi’s reference describe the acknowledgment, the order response and the enrollment document.
- [AWS B2B Data Interchange](https://docs.aws.amazon.com/b2bi/latest/userguide/what-is-b2bi.html) lists the formats it converts.
- The archived [HHS update of 14 December 2013](https://web.archive.org/web/20140102194335/http://www.hhs.gov/digitalstrategy/blog/2013/12/missing-834s-percentage-now-near-zero.html), [ABC News](https://abcnews.com/blogs/politics/2013/12/quarter-of-early-obamacare-enrollments-had-errors/) and [California Healthline](https://californiahealthline.org/morning-breakout/cms-enrollment-data-error-rates-reduced-to-nearly-zero/) support the real case. The last two are news reports, and how the missing forms were counted rests on the last one alone.

---

[← Long-running jobs and compensation](../INT-07/README.md) · [Integrations](../../topics/INT.md) · [Choose another topic →](../../README.md#learn-by-topic)
