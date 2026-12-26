# REG-05 · Residency and support access

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 5 of 6

**50 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [SEC-01](../SEC-01/README.md), [ENV-01](../ENV-01/README.md)

**Goal.** Trace where data is stored, processed and viewed, then find a cross-border path that a storage region setting leaves open.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You can do the core of this lesson on paper. People, companies, contracts and counts here are fictional, apart from the real case, the products and the links under [Go deeper](#go-deeper).

> [!NOTE]
> This lesson is not legal advice. The customer’s legal or compliance team decides which laws apply, what the contract allows and whether a path is a transfer in the legal sense. Rules were checked on 25 December 2026 and can change.

**You should be able to**

- Draw one arrow for each copy of a piece of data and name who can read it. [SEC-01](../SEC-01/README.md#key-idea) teaches this.
- Say where a product runs and who looks after each part. [ENV-01](../ENV-01/README.md#key-idea) teaches this.
- Say what a cloud region is. The [AWS page on Regions and Zones](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) explains it with a diagram.
- For the optional code and the Advanced exercise, read a short Python function. [ENG-02](../ENG-02/README.md) covers it, and [ENG-04](../ENG-04/README.md) introduces sets. This lesson explains any other Python before you need it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Data residency.** A rule about which country or region data may be stored and processed in. This lesson adds a third part, where people view it. Taught in [AIM-03](../AIM-03/README.md).
- **Data path.** One route that data takes from where it lives to a place, a program or a person. New in this lesson.
- **Follow-the-sun support.** A support team spread over several time zones, so each office works in its own daytime. New in this lesson.
- **Cross-border transfer.** Sending personal data to an organization in another country, or letting it see the data there. Each law has its own exact test. New in this lesson.
- **Break-glass access.** Rare emergency access that someone approves, that is logged and that ends by itself. New in this lesson.
- **Standing access.** Permission to get in that stays switched on between jobs. Taught in [ENV-01](../ENV-01/README.md).
- **Personal data.** Any information about a person who can be identified. Taught in [SEC-01](../SEC-01/README.md).

**Ready check**

<details>
<summary>1. A log tool and a database run in the same city, but different companies operate them. Did data cross a boundary when it was copied to the log?</summary>

Yes. A new company and new readers now hold a copy. The city does not change that. If you missed it, reread the [key idea in SEC-01](../SEC-01/README.md#key-idea).

</details>

<details>
<summary>2. A product runs in the customer’s own cloud account. The vendor’s engineers have a login that is always on. What is that called, and why does it matter?</summary>

Standing access. The software sits in the customer’s account, and people elsewhere can still reach in at any time. If that was new, reread [ENV-01](../ENV-01/README.md#key-idea).

</details>

**Pick your path.** New to residency questions: read in order. Have drawn data maps for customers: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Data residency** is a promise about which places data may be in. Ask three questions. Where is the data stored? Where is it processed? Where are the people who can view it?

Picture a diary kept in a drawer in Oslo. Your brother holds a page up to the camera for a friend in Toronto. The diary never left the room. The friend still read the page.

Now suppose he sends a photo of one page to a translation service in Madrid, and the service deletes it after replying. Nothing is kept in Madrid. A machine there still read the page.

| Question | With the diary | In your product |
| --- | --- | --- |
| Where is it **stored**? | The drawer in Oslo | The database, its backups, logs and tickets |
| Where is it **processed**? | The translation service in Madrid | The computer that runs a query, a report or a model |
| Where is it **viewed**? | The friend’s screen in Toronto | The desk of every person who can open a record |

A cloud region setting usually describes the drawer. Error reports, text sent out for a summary and the engineer on night duty are each a separate **data path**, one route that data takes from where it lives to a place, a program or a person.

**Why a customer cares.** The customer has often promised its own patients, clients or regulator that data stays in certain places. If your answer covers only storage, the customer repeats a promise that is untrue. It usually finds out during an audit or an incident, when a correction costs most.

## Scenario

Lumme Dental runs 14 clinics in Finland. Its contract says patient data is "stored, processed and viewed only in Finland, Germany and Ireland." Your database is in a German region. A colleague drafts this answer for the customer.

> "All data stays in the agreed countries. Our storage region is set to Germany."

Then you read last Sunday’s tickets. At 02:10 a clinic reported a missing booking. Your support team works **follow-the-sun**, so each office covers its own daytime. The engineer on duty was in Canada.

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

The diagram follows that one ticket. The clinic writes to the engineer in Canada. The engineer opens the patient record in the admin console, which reads the booking from the database in Germany. The name, date and treatment travel back to the engineer’s screen. The booking is restored.

The database never moved. The read still put a patient’s name and treatment on a screen in Canada.

Lumme’s data protection lead, Aino, expects your answer on Thursday. You succeed if every path is on one page, every gap has an owner, and the answer you send is true on the day you send it.

### How it works

#### Step 1. Read the promise word by word

Underline the verbs, the places and the kind of data. Lumme’s clause has three verbs, three countries and "patient data". Another customer may promise only storage, or name "the EU" as a whole. Never assume that one customer’s wording fits the next.

#### Step 2. Follow one record

Take a made-up patient and follow the name through the product. Ask at each stop what gets copied, sent out or shown. These are the paths teams forget most often.

| Often forgotten | Why it is missed |
| --- | --- |
| Backups | Someone set the location once, years ago |
| Error reports | The error text can include the record that failed |
| Outside services | Email, summaries and maps feel like features, not places |
| Support tickets | Users paste screenshots |
| Support staff | People are not on the architecture diagram |

#### Step 3. Ask the three questions of every path

```mermaid
flowchart TD
    A[One data path] --> B{Stored only in agreed places}
    B -->|No or unknown| X[Record a gap with an owner]
    B -->|Yes| C{Processed only in agreed places}
    C -->|No or unknown| X
    C -->|Yes| D{Viewed only from agreed places}
    D -->|No or unknown| X
    D -->|Yes| E[Record as inside with the evidence]
```

The diagram takes one path through three questions: storage, processing and viewing. A "no" at any of them records a gap with an owner. So does "unknown", because nobody can promise what nobody has checked. Only a path that passes all three is recorded as inside, together with the evidence. Ask all three even after the first "no", since each gap may need its own fix.

#### Step 4. Find evidence for each cell

A setting, a provider’s written statement or a log can support a cell. A memory cannot. This is the difference between a claim and a record. For viewing, the best evidence is the access log, which shows who opened what and from where.

#### Step 5. Give every gap one fix and one owner

There are four kinds of fix. Remove the data from the path. Move the path into an agreed place. Close the path. Or ask the customer to change the agreement, in writing, before the data moves.

## Worked example

1. List every path that patient data takes, including backups, error reports, outside services and support.
2. Fill in all three places for each path. "Processed" here means the place where a computer works on the data. Write "nobody" only after someone has checked.

Before you look at step 3, cover the text below the table and mark the cells that break Lumme’s contract.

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

### What a good path record looks like

The table gives an overview. Each gap also gets a short record that somebody else could check. Here is the one for overnight support.

| Field | Entry |
| --- | --- |
| Path | Overnight support opens a booking in the admin console |
| Data | Patient name, date and treatment |
| Stored, processed, viewed | Germany, Germany, Canada |
| Agreement | Contract clause 7: Finland, Germany and Ireland only |
| Evidence | Admin console access log, Sunday 02:14, one record opened from Canada |
| Employer of the viewer | To confirm. Aino needs this for her legal question |
| Fix | Remove the record view from the overnight role |
| Test | A Canadian engineer opens a made-up patient. Expect a refusal and a log entry |
| Owner and date | Support manager, by Friday |
| Customer told | Aino, today, by phone and in writing |

Notice the test. "We told the team not to" cannot be checked. A refusal can.

### Contract and law are separate questions

Tell Lumme’s data protection lead before you reply. She decides which laws apply and what the contract allows. The contract names three countries, so a reader in Canada breaks it.

GDPR, the EU’s data protection law, asks a different question: was there a **transfer**? The European regulators' [guidelines](https://www.edpb.europa.eu/system/files/documents/2023-02/edpb_guidelines_05-2021_interplay_between_the_application_of_art3-chapter_v_of_the_gdpr_v2_en_0.pdf) say yes only when all three of these are true.

1. The sender is subject to GDPR for this processing.
2. It makes the data available to another organization, one that decides how the data is used or handles it for someone else.
3. That receiver is outside the European Economic Area (the EU countries plus Iceland, Liechtenstein and Norway), or is an international organization.

Guidelines are not law. They show how the regulators read the law, and a court can read it differently.

Showing a record on a screen for remote support can meet them. An employee on a business trip who opens his own company’s data does not meet the second. GDPR’s other duties still apply.

So the contract asks *where* and GDPR also asks *who*. A path can break one and not the other. A transfer can also be lawful, when the conditions GDPR sets for it are met. Canada shows the difference. The European Commission has [recognized](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en) that commercial organizations there protect personal data well enough, which can make a transfer to one of them lawful. Lumme’s contract still says no. Tell Aino who employs the engineer in Canada, and leave the ruling to her.

This test belongs to GDPR. Other countries have their own rules on where data may go, and the customer’s lawyers know which apply.

### Check it with code

The program compares each path with the contract. An unknown location fails too. Follow the row for the visit summary by hand first. The set of storage places is empty, so nothing is outside. The processing set holds the United States, which is not in the agreed set, so one line is reported.

[ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `{"Germany"}` and `set()` | A set with one place in it, and an empty set |
| `places - AGREED` | The places that are not in the agreed set |
| `zip(VERBS, places_by_verb, strict=True)` | Pair each verb with its set of places. `strict=True` stops the program if the two lists have different lengths |
| `[... for verb, places in ... for place in ...]` | Build a list with one line for each place that is outside, taking the verbs in order |
| `f"{verb} in {place}"` | An **f-string**. Python replaces the parts in braces with their values |
| `', '.join(...) or 'inside'` | Put the findings on one line. When there are none the text is empty, and `or` supplies `inside` |
| `p[0]` | The first of the three sets, which is storage. Counting starts at 0 |
| `sum(bool(...) for ...)` | Count the paths with at least one finding. An empty list counts as 0 |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Answering a residency question with the region setting | The answer covers storage and stays silent on the other two | Give three answers, one for each verb |
| Leaving an unknown location blank | The reader takes the blank for a yes | Write "unknown", name an owner and set a date |
| Treating "deleted afterward" as "never there" | A processing place goes unreported | Record where the computer that read it was |
| Trusting an instruction to staff | Nobody can show it was followed | Remove the permission and test the refusal |
| Deciding the legal question yourself | The customer relies on a ruling you cannot give | Supply the facts, including who employs the viewer |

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

### 1. Basic · Does the key close the path?

Lumme’s database is encrypted and the key is held in Germany. A teammate says this closes the overnight path, because nobody in Canada holds the key. Is that right?

<details>
<summary>Check your reasoning</summary>

No. The database decrypts the booking for any request it accepts, so the engineer sees readable text without touching the key. Encryption helps if a disk or backup is stolen. To close this path, change who may open the record and from where.

</details>

### 2. Intermediate · Add a path nobody listed

Your service builds a weekly report in Germany and emails it through a mail provider. The clinic manager reads it in Finland. The provider has not said where it handles or keeps mail.

1. Write the three places for this path before running anything. Use `unknown` where you have no evidence.
2. In a scratch copy, add the row at the end of `paths` and predict the new line. Update the expected storage list and the count in the first two assertions, because both change. Then run it.
3. Rewrite the colleague’s draft answer in three sentences. It must be true today.

<details>
<summary>Check your work</summary>

The row is `"weekly report": ({"Germany", "unknown"}, {"Germany", "unknown"}, {"Finland"})`. It prints `weekly report: stored in unknown, processed in unknown`, the storage list becomes `["error tracker", "weekly report"]` and the count becomes 4.

One honest answer reads "The booking database and its backups are stored in Germany and Ireland. Four other paths can take patient data outside the agreed countries or have no confirmed location, and they are listed below. We will send an owner and a date for each by Friday." A common mistake is to wait for every fix before correcting the first answer.

</details>

### 3. Advanced · Compare the map with the access log

Allow 45 to 60 minutes. Use only the Python standard library.

A map says what should happen. An access log says what did. Ostenby Pharmacy is a fictional chain in Denmark. Patient data may be viewed only from Denmark and Sweden. The signed map lets Danish staff open prescriptions. Anyone else in an agreed country needs break-glass access: a ticket, an approver who is a different person, and at most 60 minutes. Delivery status holds no patient data, so the Portuguese office may see it.

The starter uses three more pieces of Python. `datetime.fromisoformat(...)` turns text such as `2027-02-01T09:00+00:00` into a moment. `timedelta(minutes=60)` is a length of time, and one moment minus another gives such a length. `None` means no value, so here it means that nobody approved.

Copy this starter into a new file.

```python
from datetime import datetime, timedelta

AGREED = {"Denmark", "Sweden"}
MAP = {  # path: places it is normally viewed from
    "prescription": {"Denmark"},
    "delivery status": {"Denmark", "Sweden", "Portugal"},
}
PATIENT_DATA = {"prescription"}
LIMIT = timedelta(minutes=60)


def t(text):
    return datetime.fromisoformat(f"2027-02-{text}+00:00")


# ticket, person, country, path, start, end, approver
SESSIONS = [
    ("S-201", "Freja", "Denmark", "prescription", t("01T09:00"), t("01T09:12"), None),
    ("S-207", "Tiago", "Portugal", "delivery status", t("02T01:10"), t("02T01:15"), None),
    ("S-207", "Tiago", "Portugal", "prescription", t("02T01:16"), t("02T01:21"), None),
    ("S-219", "Nils", "Sweden", "prescription", t("03T02:05"), t("03T02:25"), "Freja"),
    ("S-230", "Nils", "Sweden", "prescription", t("05T02:00"), t("05T04:30"), "Nils"),
    ("S-233", "Maja", "unknown", "delivery status", t("06T03:00"), t("06T03:04"), None),
    ("S-240", "Freja", "Denmark", "label archive", t("07T10:00"), t("07T10:05"), None),
]
```

1. Write `problems(session)`. It returns a list of reasons, or an empty list if the session is fine. An unknown country and a path missing from the map are both problems.
2. Print one line for each session with a problem. Predict which of the seven will appear.
3. List every place that the map allows and nobody used. Each is a permission you might remove.
4. Write two sentences to Ostenby’s data protection lead about ticket S-207.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the starter. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `ticket, person, ... = session` | Give a name to each of the seven values in a session |
| `country in MAP[path]` | True when the map allows this path to be viewed from this country |
| `(end - start) // timedelta(minutes=1)` | The number of whole minutes between two moments |
| `if found := problems(s):` | Store the result in `found`, and continue only if the list is not empty |
| `{(s[3], s[2]) for s in SESSIONS}` | The set of every path and country pair that appears in the log |

```python
def problems(session):
    ticket, person, country, path, start, end, approver = session
    if path not in MAP:
        return ["path is not on the map"]
    if country == "unknown":
        return ["location unknown"]
    if country in MAP[path]:
        return []
    if path in PATIENT_DATA and country not in AGREED:
        return ["outside the agreement"]
    found = []  # anything left must be break-glass access
    if not ticket or not approver or approver == person:
        found.append("no independent approval")
    if end - start > LIMIT:
        found.append(f"open {(end - start) // timedelta(minutes=1)} minutes")
    return found


for s in SESSIONS:
    if found := problems(s):
        print(f"{s[0]} {s[1]} in {s[2]}, {s[3]}: {'; '.join(found)}")

used = {(s[3], s[2]) for s in SESSIONS}
print("never used:", sorted((path, place) for path, places in MAP.items()
                            for place in places if (path, place) not in used))
assert [s[0] for s in SESSIONS if not problems(s)] == ["S-201", "S-207", "S-219"]
```

```text
S-207 Tiago in Portugal, prescription: outside the agreement
S-230 Nils in Sweden, prescription: no independent approval; open 150 minutes
S-233 Maja in unknown, delivery status: location unknown
S-240 Freja in Denmark, label archive: path is not on the map
never used: [('delivery status', 'Denmark'), ('delivery status', 'Sweden')]
```

Check these points.

- **S-207 appears once.** Tiago’s first session was allowed. A minute later the same ticket led him to a prescription. The ticket was real and the view was still outside the agreement.
- **S-230 has two reasons.** Nils approved himself, and the session stayed open for two and a half hours.
- **S-240 is a gap in the map.** Freja may have done nothing wrong. Nobody has asked the three questions about the label archive.
- **One week of log proves little about unused permissions.** Look at a longer period before you remove one.

A sound message is: "On 2 February at 01:16 UTC a support engineer in Portugal opened one prescription record for five minutes, which the agreement does not allow. We are removing that permission today, and we will send you the access log and the engineer’s employer so your team can decide what follows." It gives facts and leaves the legal ruling to her. [REG-04](../REG-04/README.md) explains why the time matters.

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

**Three minutes.** A customer asks "Does our data ever leave the country?" Your support team is global. Then an outage starts and only the overseas engineer is awake. Score one point for each.

- Separate stored, processed and viewed before answering.
- Name one path that the region setting does not cover.
- Offer an approved and logged emergency route with a time limit.
- Say who on the customer’s side decides whether it is allowed.

## Handoff

Give Lumme the path table with an owner for each failure and the date of the next check. It covers only the paths you know about today, so a new outside service needs a new row before launch. Lumme’s data protection lead decides whether overnight viewing may continue.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Cloud settings answer part of the question.** These were read on 25 December 2026.

| Tool | What it controls | What it leaves open |
| --- | --- | --- |
| AWS condition key [`aws:RequestedRegion`](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html), used in access policies | Which regions a request may be sent to | AWS notes that it does not control the effect of the operation. A request to an allowed region can set up copying to another one |
| Azure Policy, [Allowed locations](https://learn.microsoft.com/en-us/azure/governance/policy/samples/built-in-policies) | Where new resources may be created | Resources that use the "global" region are excluded |
| Amazon Bedrock [cross-Region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html), for calling AI models | Whether a request is routed within one geography or worldwide | You choose the profile. The worldwide option is cheaper, so someone may pick it for the price |
| [Customer Lockbox for Azure](https://learn.microsoft.com/en-us/azure/security/fundamentals/customer-lockbox-overview) and Google Cloud [Access Approval](https://docs.cloud.google.com/assured-workloads/access-approval/docs/overview) | Whether the provider’s own staff may open customer data for supported services | Your own support team, which is a separate path |

None of them knows where your support engineer is sitting.

**Emergency access has a life cycle.** Design it before the first emergency.

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Requested: ticket and reason
    Requested --> Closed: refused
    Requested --> Open: second person approves
    Open --> Closed: work done or time is up
    Closed --> Reviewed: log checked next day
    Reviewed --> [*]
```

Access starts closed. A request needs a ticket and a reason. A second person refuses it or opens it. It closes when the work is done or the time is up, whichever comes first. The next day somebody checks the log. The approver must be reachable at 02:00, or people will find a way around the process.

**Some customers want more than location.** They ask who operates the cloud, under which country’s law, and whether it could run cut off from the rest of the world. People call this **digital sovereignty**. Providers now sell separate clouds for it. The [AWS European Sovereign Cloud](https://aws.amazon.com/blogs/aws/opening-the-aws-european-sovereign-cloud/) is one that is generally available, with its first region in Brandenburg, Germany. It may still not cover your ticket tool or your night shift.

**Where the simple version breaks.**

- **People travel.** An approved engineer opens a laptop at an airport. Decide in advance whether location is checked at sign-in, and how reliable that check is. A network address can mislead.
- **Suppliers have suppliers.** Your mail provider may use another company. Ask for the list and for notice of changes.
- **Countries in a table hide organizations.** The legal question often turns on who employs the viewer. Add a column for it.
- **The map ages.** Tie it to the release process, so that a new outside service cannot go live without a row.

### A real case

On 30 April 2025 the Irish Data Protection Commission decided a case against TikTok. It [announced](https://www.dataprotection.ie/en/news-media/latest-news/irish-data-protection-commission-fines-tiktok-eu530-million-and-orders-corrective-measures-following) fines of €530 million in total. It also ordered TikTok to bring its processing into line within six months, and to suspend its transfers to China if it did not. The records in question were stored in Singapore and the United States. Staff in China could open some of them remotely. TikTok accepted that this remote access was a transfer under GDPR. The regulator found that TikTok had not verified and shown that the data had protection equivalent to the EU’s when staff in China accessed it. It also found that an earlier privacy policy had not explained the remote access.

There was a second problem. TikTok had said during the inquiry that it did not store this data on servers in China. In April 2025 it told the regulator that a limited amount had in fact been stored there, which it had discovered in February. That led to a [new inquiry](https://www.dataprotection.ie/en/news-media/press-releases/dpc-announces-inquiry-tiktok-technology-limiteds-transfers-eea-users-personal-data-servers-located) in July 2025.

TikTok appealed, and the Irish High Court gave two judgments in June 2026.

| Part of the decision | What the High Court said | Where it stood on 25 December 2026 |
| --- | --- | --- |
| The two findings, on transfers and on the privacy policy | The [first judgment](https://judgments.courts.ie/judgments/39167), of 3 June, rejected TikTok’s challenges to both | Upheld by this court |
| The orders to change the processing and suspend transfers | The regulator had not considered one late expert opinion. It had not explained why TikTok’s newer safeguards fell short. The judge proposed to cancel the orders and send the question back, after hearing both sides on the final wording | Back with the regulator, on that proposal. We found no new order |
| The fines | The regulator was entitled to impose fines. The [second judgment](https://judgments.courts.ie/judgments/41428), of 30 June, left the way they were calculated open | Four questions are before the EU’s highest court, in [case C-1009/26](https://eur-lex.europa.eu/eli/C/2026/6338/oj). We found no answer yet |

Two habits follow. Ask about viewing as seriously as storage. And test the sentence "we do not store it there" before you give it to anyone, by searching for the data in the place where it should not be.

### Project task

Build a tracer that finds a planted name in every place your small app writes to. Allow 60 to 90 minutes. You need Python with SQLite, which is in the standard library. The customer is Hollisand Clinics, a fictional group whose patient data must stay in Germany and Ireland. The work prepares you for [CAP-04](../CAP-04/README.md).

These pieces of Python cover the parts that this lesson has not used yet.

| Code | What it means |
| --- | --- |
| `db = sqlite3.connect("places/germany/bookings.db")` | Open a database file, or create it. Load the tool with `import sqlite3`. Create the folder first |
| `db.execute("INSERT INTO bookings VALUES (?, ?)", (number, name))` | Run one SQL statement. The values replace the question marks. [DAT-02](../DAT-02/README.md) teaches SQL |
| `db.commit()` and `db.close()` | Save the change and let go of the file. Do both before you copy it |
| `shutil.copy(source, target)` | Copy a file. Load it with `import shutil` |
| `Path("places").rglob("*")` | Every file and folder below `places`. Load it with `from pathlib import Path`. `path.is_file()` tells files from folders |
| `name.encode() in path.read_bytes()` | True when the file contains the name, compared as raw bytes |
| `raise PermissionError("outside the agreement")` | Refuse, and stop the function with a reason |
| `sys.exit(1)` | Stop with exit code 1, which means failure. Load it with `import sys` |

Use folders as countries: `places/germany`, `places/ireland` and `places/united-states`.

1. **Build the basic version.** Write a short program that saves one booking for a made-up patient, "Testina Kanarek", in an SQLite file in the German folder. Copy the database to the Irish folder as a backup. Write an error line that includes the failed record to a log in the US folder. Then write a tracer that reads every file as bytes and reports each one containing the name.
   **Check.** The tracer lists three files and marks only the US log as outside. It exits with a non-zero **exit code**, the number by which a program reports failure ([OPS-01](../OPS-01/README.md) introduces it).
2. **Extend it with viewing.** Add a function `open_record(person, country, ticket)` that returns the booking or refuses, and appends a line to an access log either way. Log the booking number and never the name.
   **Check.** A request from Canada is refused and logged. A request from Ireland succeeds and is logged. The tracer does not find the name in the access log.
3. **Harden it.** Send only an approved list of fields to the error log. Add break-glass access that needs a different approver and expires. Put both behaviors under automated tests with `unittest`, which [ENG-05](../ENG-05/README.md#practice) teaches, and run the tracer as the last test. Start each test from an empty `places` folder, so that old error lines are gone.
   **Check.** The tracer finds two files, both inside, and exits with code 0. Put the name back into the error line and the test run fails. A break-glass request fails when the approver is the requester, and fails again after it expires.

### Keep learning

- [EDPB guide to international transfers for small businesses](https://www.edpb.europa.eu/sme-data-protection-guide/international-data-transfers_en). A plain introduction to when GDPR sees a transfer and which routes exist. Suits a Basic reader.
- [Microsoft on EU Data Boundary transfers](https://learn.microsoft.com/en-us/privacy/eudb/eu-data-boundary-transfers-for-all-services). See how a large provider writes down the paths that remain. Suits an Intermediate reader.
- [EDPB Guidelines 05/2021](https://www.edpb.europa.eu/system/files/documents/2023-02/edpb_guidelines_05-2021_interplay_between_the_application_of_art3-chapter_v_of_the_gdpr_v2_en_0.pdf). Work through the numbered examples and predict each answer. Suits an Advanced reader.
- [AWS sample region policies](https://github.com/aws-samples/service-control-policy-examples/tree/main/Region-controls). Read what a real region restriction exempts, and why. Suits an Advanced reader.

## Sources

- [European Data Protection Board Guidelines 05/2021](https://www.edpb.europa.eu/system/files/documents/2023-02/edpb_guidelines_05-2021_interplay_between_the_application_of_art3-chapter_v_of_the_gdpr_v2_en_0.pdf) list the three criteria in paragraph 9. Section 2.2 covers support access on a screen, and Example 8 covers the employee abroad.
- [Microsoft on EU Data Boundary transfers](https://learn.microsoft.com/en-us/privacy/eudb/eu-data-boundary-transfers-for-all-services) shows a large provider disclosing similar paths, including remote access by staff, virtual desktops and support case titles stored elsewhere.
- [Data Protection Commission on the TikTok decision](https://www.dataprotection.ie/en/news-media/latest-news/irish-data-protection-commission-fines-tiktok-eu530-million-and-orders-corrective-measures-following), and the High Court judgments [\[2026\] IEHC 347](https://judgments.courts.ie/judgments/39167) of 3 June 2026 and [\[2026\] IEHC 419](https://judgments.courts.ie/judgments/41428) of 30 June 2026, are the sources for the real case. The EU’s [Official Journal of 14 December 2026](https://eur-lex.europa.eu/eli/C/2026/6338/oj) lists the four questions in case C-1009/26.
- [European Commission on adequacy decisions](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en) lists Canada for commercial organizations.
- [AWS global condition keys](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html) describe what `aws:RequestedRegion` does and does not control.

The three questions, contracts and counts are teaching examples. Rules and product pages were read on 25 December 2026.

---

[← Incident notification clocks](../REG-04/README.md) · [Regulated delivery](../../topics/REG.md) · [AI risk classification and model records →](../REG-06/README.md)
