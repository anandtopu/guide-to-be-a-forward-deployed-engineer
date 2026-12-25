# REG-05 · Residency and support access

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 5 of 6

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [SEC-01](../SEC-01/README.md), [ENV-01](../ENV-01/README.md)

**Goal.** Trace where data is stored, processed and viewed, then find a cross-border path that a storage region setting leaves open.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

**Data residency** is a promise about which places data may be in. Ask three questions. Where is the data stored? Where is it processed? Where are the people who can view it?

Picture a diary kept in a drawer in Oslo. Your brother holds a page up to the camera for a friend in Toronto. The diary never left the room. The friend still read the page.

A cloud region setting usually describes the drawer. Error reports, text sent out for a summary and the engineer on night duty are each a separate path.

## Scenario

Lumme Dental runs 14 clinics in Finland. Its contract says patient data is “stored, processed and viewed only in Finland, Germany and Ireland.” Your database is in a German region. A colleague drafts this answer for the customer.

> “All data stays in the agreed countries. Our storage region is set to Germany.”

Then you read last Sunday’s tickets. At 02:10 a clinic reported a missing booking. Your support team works **follow-the-sun**, so each office covers its own daytime. The engineer on duty was in Canada. All names and figures here are fictional.

```mermaid
sequenceDiagram
    participant C as Clinic in Finland
    participant E as Engineer in Canada
    participant A as Admin console
    participant D as Database in Germany
    C->>E: Ticket about a missing booking
    E->>A: Open the patient record
    A->>D: Read the booking
    D-->>A: Name, date and treatment
    A-->>E: Record shown on screen
    E-->>C: Booking restored
```

The database never moved. The read still put a patient’s name and treatment on a screen in Canada.

## Worked example

1. List every path that patient data takes, including backups, error reports, outside services and support.
2. Fill in all three places for each path. “Processed” here means the place where a computer works on the data. Write “nobody” only after someone has checked.

| Path | Stored in | Processed in | Viewed from |
| --- | --- | --- | --- |
| Booking database | Germany | Germany | Finland |
| Nightly backup | Ireland | Ireland | Nobody |
| Error tracker | United States | United States | Ireland |
| Visit summary service | Nowhere | United States | Finland |
| Overnight support | Germany | Germany | Canada |

3. Compare each cell with the three agreed countries. Three rows fail. The error tracker stores the full error text, which can include a patient’s name. The summary provider says it keeps nothing, yet it reads the visit notes in the United States. Overnight support fails only on viewing.
4. Give each failure its own fix.

| Failure | A fix to propose | Who agrees |
| --- | --- | --- |
| Error tracker | Strip patient fields before sending, delete the old errors and test with a made-up name | Product owner |
| Visit summary service | Use an endpoint that processes in an agreed country, or turn the feature off | Customer and product owner |
| Overnight support | Keep tickets that need a record until the Irish office opens | Support manager |

Checking storage alone would have caught only the error tracker.

### Contract and law are separate questions

Tell Lumme’s data protection lead before you reply. She decides which laws apply and what the contract allows. The contract names three countries, so a reader in Canada breaks it.

GDPR, the EU’s data protection law, asks whether there was a **transfer**. The European regulators’ guidelines say yes only when all three of these are true.

1. The sender is subject to GDPR for this processing.
2. It makes the data available to another organization, one that decides how the data is used or handles it for someone else.
3. That receiver is outside the European Economic Area, or is an international organization.

Showing a record on a screen for remote support can meet them. An employee on a business trip who opens his own company’s data does not meet the second. GDPR’s other duties still apply. So tell her who employs the engineer in Canada, and leave the ruling to her.

The program compares each path with the contract. An unknown location fails too.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py REG-05`.

<!-- run-example -->
```python
AGREED = {"Finland", "Germany", "Ireland"}
VERBS = ("stored", "processed", "viewed")

# path: places stored, places processed, places viewed from
paths = {
    "booking database": ({"Germany"}, {"Germany"}, {"Finland"}),
    "nightly backup": ({"Ireland"}, {"Ireland"}, set()),
    "error tracker": ({"United States"}, {"United States"}, {"Ireland"}),
    "visit summary": (set(), {"United States"}, {"Finland"}),
    "overnight support": ({"Germany"}, {"Germany"}, {"Canada"}),
}

def outside(places_by_verb):
    return [f"{verb} in {place}"
            for verb, places in zip(VERBS, places_by_verb, strict=True)
            for place in sorted(places - AGREED)]

for name, places in paths.items():
    print(f"{name}: {', '.join(outside(places)) or 'inside'}")

storage_only = [n for n, p in paths.items() if p[0] - AGREED]
assert storage_only == ["error tracker"]
assert sum(bool(outside(p)) for p in paths.values()) == 3
assert outside(({"unknown"}, set(), set())) == ["stored in unknown"]
```

```text
booking database: inside
nightly backup: inside
error tracker: stored in United States, processed in United States
visit summary: processed in United States
overnight support: viewed in Canada
```

</details>

## Field case

### The night shift can see the crew list

Skarvik Ferries runs in Norway. Its crew records include medical certificates and may be stored, processed and viewed only in Norway and Ireland. Your Irish office covers 08:00 to 20:00. A team in Vietnam covers the other 12 hours.

The support manager is about to pay for an Irish night shift. First you read the last 40 overnight tickets. The counts are simulated.

| What solved the ticket | Tickets |
| --- | --- |
| Status, version and error code | 31 |
| A crew record, and it could wait until 08:00 | 7 |
| A crew record, and a sailing depended on it | 2 |

Remove the record view from the overnight role and keep the status page. The 7 that can wait go to Ireland in the morning. The 2 urgent ones go to an Irish engineer on call, who opens the record under a named ticket for a limited time. Such rare, approved and logged entry is called **break-glass access**.

The tickets reveal one more path. Crews attach screenshots of the crew list, and the ticket tool keeps them in Singapore. Skarvik agrees to block image uploads, delete the old screenshots and have crews quote a record number.

**Then the night team suggests a shortcut.** They would use a virtual desktop hosted in Ireland, with downloads blocked. Does this meet the agreement?

<details>
<summary>Ask all three questions again</summary>

Storage and processing pass, because the record opens on a machine in Ireland. The reader is still in Vietnam, so viewing fails.

It could support a new agreement. State the viewing path plainly to Skarvik’s data protection lead, and keep records closed to the night role until that person answers in writing. To check, ask a night engineer to open a made-up record. The request should be refused and logged.

</details>

## Practice

### 1. Quick check

Lumme’s database is encrypted and the key is held in Germany. A teammate says this closes the overnight path, because nobody in Canada holds the key. Is that right?

<details>
<summary>Check your reasoning</summary>

No. The database decrypts the booking for any request it accepts, so the engineer sees readable text without touching the key. Encryption helps if a disk or backup is stolen. To close this path, change who may open the record and from where.

</details>

### 2. Add a path nobody listed

Your service builds a weekly report in Germany and emails it through a mail provider. The clinic manager reads it in Finland. The provider has not said where it handles or keeps mail.

1. Write the three places for this path before running anything. Use `unknown` where you have no evidence.
2. In a scratch copy, add the row at the end of `paths` and predict the new line. Update the expected storage list and the count in the first two assertions, because both change. Then run it.
3. Rewrite the colleague’s draft answer in three sentences. It must be true today.

<details>
<summary>Check your work</summary>

The row is `"weekly report": ({"Germany", "unknown"}, {"Germany", "unknown"}, {"Finland"})`. It prints `weekly report: stored in unknown, processed in unknown`, the storage list becomes `["error tracker", "weekly report"]` and the count becomes 4.

One honest answer reads “The booking database and its backups are stored in Germany and Ireland. Four other paths can take patient data outside the agreed countries or have no confirmed location, and they are listed below. We will send an owner and a date for each by Friday.” A common mistake is to wait for every fix before correcting the first answer.

</details>

## Quiz

1. A database is in Germany. An engineer in Canada opens a patient record through the admin console. Which statement is accurate?
   - A. The data stayed in Germany for every purpose because no file was copied
   - B. The data was viewed in Canada even though it is still stored in Germany
   - C. The data is now stored in Canada because it appeared on a screen

2. An outside service summarizes visit notes in the United States and keeps nothing afterward. The contract limits where data is stored, processed and viewed. What should the review record?
   - A. A pass, because the service deletes the notes after it replies
   - B. A storage failure, because the notes left the agreed countries
   - C. A processing failure that needs a fix or an agreed change

3. Of 40 overnight tickets, 31 needed only a status and an error code. What is the best first change to overnight access?
   - A. Remove the record view from the night role and send 9 tickets to approved staff
   - B. Keep the record view for everyone because 9 tickets could not be solved without it
   - C. Move the database to the night team’s country so that viewing and storage match

<details>
<summary>Answers and explanations</summary>

1. **B** — Storage and viewing are separate questions. A region setting answers only the first.
2. **C** — Nothing is stored there, but a computer in a country outside the agreement still read the notes.
3. **A** — Most tickets never needed a record. The other 9 can wait or go to an approved engineer.

</details>

## Interview

**Three minutes.** A customer asks “Does our data ever leave the country?” Your support team is global. Then an outage starts and only the overseas engineer is awake. Score one point for each.

- Separate stored, processed and viewed before answering.
- Name one path that the region setting does not cover.
- Offer an approved and logged emergency route with a time limit.
- Say who on the customer’s side decides whether it is allowed.

## Handoff

Give Lumme the path table with an owner for each failure and the date of the next check. It covers only the paths you know about today, so a new outside service needs a new row before launch. Lumme’s data protection lead decides whether overnight viewing may continue.

## Sources

- [European Data Protection Board Guidelines 05/2021](https://www.edpb.europa.eu/system/files/documents/2023-02/edpb_guidelines_05-2021_interplay_between_the_application_of_art3-chapter_v_of_the_gdpr_v2_en_0.pdf) list the three criteria in paragraph 9. Section 2.2 covers support access on a screen, and Example 8 covers the employee abroad.
- [Microsoft on EU Data Boundary transfers](https://learn.microsoft.com/en-us/privacy/eudb/eu-data-boundary-transfers-for-all-services) shows a large provider disclosing similar paths, including remote access by staff, virtual desktops and support case titles stored elsewhere.

The three questions, contracts and counts are teaching examples.

---

[← Incident notification clocks](../REG-04/README.md) · [Regulated delivery](../../topics/REG.md) · [AI risk classification and model records →](../REG-06/README.md)
