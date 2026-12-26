# SEC-01 · Data classification and trust boundaries

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 1 of 8

**40 minutes** · Basic · Paper or Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Trace sensitive data into every copy and choose the smallest set of fields each recipient needs.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first security lesson in the guide. You need no security background and no code. Every person, company, policy and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). Nothing here is legal advice. On a real project the customer’s legal or compliance team decides what the law requires.

**You should be able to**

- Say what a pilot is and who asks for one. [DSC-01](../DSC-01/README.md#key-idea) teaches this.
- Read a table and follow arrows between boxes in a diagram.
- Add and subtract whole numbers.
- Optional. Run one command in a terminal if you want to try the Python check. [ENG-01](../ENG-01/README.md) teaches that. You can do the whole lesson on paper.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Personal data.** Any information about a person who can be identified, either directly or by combining it with other details. A name, an email address and a home address are all personal data. New in this lesson.
- **Indirect identifier.** A detail that does not name anyone but can point to one person when someone combines it with other facts. A pickup time and a bus stop are examples. New in this lesson.
- **Data classification.** Sorting information into a few named levels by how much harm it would cause in the wrong hands. Each level comes with handling rules. New in this lesson.
- **Trust boundary.** A point where control over information changes hands, or where a new group of people can see it. New in this lesson.
- **Data minimization.** Giving each recipient only the fields its task needs, and nothing extra. New in this lesson.
- **Retention (data).** How long a copy is kept before it is deleted. Taught in [SYS-01](../SYS-01/README.md).
- **Log.** A running record that a program writes about what it did. Engineers read it to find out why something failed.
- **Pilot.** A small trial of a change, with a fixed end date. Taught in [DSC-01](../DSC-01/README.md).

**Ready check**

Answer both in your head before you open them.

<details>
<summary>1. A sponsor asks you to run a pilot of a new callback form. Name two things you agree before it starts.</summary>

Any two of the baseline, the target and the stop rule. This lesson adds a fourth agreement: which data the pilot may copy, and where. If those three terms felt unfamiliar, reread the [key idea in DSC-01](../DSC-01/README.md#key-idea).

</details>

<details>
<summary>2. A report shows 30 parcels for the day and 26 delivered before noon. How many were delivered after noon?</summary>

Four. 30 − 26 = 4. You will use this subtraction to check whether a hidden number in a report can be worked out from the numbers around it.

</details>

**Pick your path.** New to security: read in order. Already draw data flows at work: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

You already sort information by how careful you need to be with it. You tape a shopping list to the fridge. You keep your bank card’s PIN in your head. **Data classification** is the same habit written down for a team. It means deciding how carefully to handle information based on what it reveals. Two destinations can legitimately need different details about the same transaction.

A courier needs a street address to deliver a parcel. The team measuring daily delivery volume needs a count. If one household is the only delivery on a small street, even a count by street can reveal who received a parcel. Combining streets into a larger area can reduce that risk.

That small story holds the four ideas of this lesson.

**Personal data** is any information about a person who can be identified. Some fields identify a person on their own. Others do it only in combination, and those are the ones teams miss.

| Kind of field | Everyday examples | Why it matters |
| --- | --- | --- |
| Direct identifier | Name, email address, phone number, home address | One field is enough to find the person |
| **Indirect identifier** | Pickup time, bus stop, job title, postcode, date of birth | Harmless alone. Together with a roster or a map, they can single out one person |
| Free text | A notes box, an email body, an error message | You cannot know in advance what someone will type into it |
| Names nobody on its own | A random reference number, a status code, a daily total over a large group | Safer to share, as long as groups stay large and the reader cannot look the reference up |

A **classification scheme** gives each kind of information a named level and a handling rule. Here is a small fictional scheme with four levels. Real organizations choose their own names and rules.

| Level | What belongs here | Example | Handling rule in this fictional scheme |
| --- | --- | --- | --- |
| Public | Anything already published | Opening hours | Anyone may see it |
| Internal | Working information that names nobody on its own | A ticket number, a status code | Staff and approved vendors |
| Confidential | Personal data | A store contact’s email address | Named roles only, with an expiry date |
| Restricted | Data whose exposure causes serious harm | Passwords, health details, card numbers | Never copied into logs, reports or tickets |

One rule saves many arguments. A record takes the level of its most sensitive field. A row with a ticket number and an email address is Confidential, because the email is.

A **trust boundary** is a point where who controls or can see information changes. Think of your front door. Inside, you decide who reads your post. When you hand a letter to a courier, it crosses a boundary: someone else now controls a copy, under their rules. In software, a boundary is crossed whenever data moves to another company, another team or another tool with a different set of readers.

For every transfer, draw one arrow, including copies made for debugging, analytics and backups. Label it with the minimum fields needed, the recipient and when that copy should disappear. A log vendor and a support tool may run in the same region yet expose different data to different people. Geography alone cannot settle access.

**Data minimization** is the test you apply to each arrow. Ask it field by field.

```mermaid
flowchart TD
    A[One field and one recipient] --> B{Does the task need this field}
    B -->|No| C[Leave it out]
    B -->|Yes| D{Would a count or a code do the job}
    D -->|Yes| E[Send the count or the code]
    D -->|No| F[Send the field]
    F --> G[Name an owner and an expiry date]
```

The diagram starts with one field going to one recipient. If the recipient’s task does not need the field, you leave it out. If the task needs it, you ask whether a less revealing form would do the job, such as a count or a status code. If so, you send that form. Only when the task needs the field itself do you send it, and then you name an owner for the copy and a date when it expires.

**Why a customer cares.** Every extra copy is one more place where data can leak, and one more place to clean up when a person asks for deletion. A team that copies everything “just in case” cannot honestly answer the question “where is my data?”. A team that drew the arrows first can answer in one page. Customers also face laws and contracts about personal data. You do not interpret those. You give the customer’s legal or compliance team an accurate map, and they decide.

## Scenario

During a callback pilot a store supplies a contact email address, free-text notes and a ticket number. Engineering wants to copy all three fields into logs to troubleshoot missed calls. The analyst only needs a daily count. Which copies should exist when a store requests deletion?

A **trust boundary** is where control over information changes. Treat a monitoring vendor and a downloadable report as separate destinations even if both are reached through your application.

Here is the pilot in more detail. A shop’s till stops working. The store manager fills in a short web form asking support to call back. The form asks for a contact email address and has a notes box. The callback service creates a ticket, stores it and tells a support agent to make the call.

Four people want something from that data.

| Person | What they need to do | What they asked for |
| --- | --- | --- |
| Support agent | Reach the store contact | The email address |
| Engineer | Find out why some callbacks were missed | All three fields in the logs |
| Analyst | Report how many callbacks happen each day | A daily count |
| Support lead, the **data owner** | Answer the store if it asks what is held, and delete it on request | A list of every copy |

The data owner is the person at the customer who is accountable for a set of data. They approve who receives it and how long it is kept. The constraint is that a store can ask for its data to be deleted at any time. Success is a one-page map that shows every copy, the fields in it, who owns it and when it disappears.

### How it works

You build the map in four steps.

**Step 1. List the fields and classify each one.** Use the scheme from the key idea.

| Field | What it holds | Level | Note |
| --- | --- | --- | --- |
| Ticket ID | A number for this request | Internal | Links to a person only through the database |
| Email | The store contact’s address | Confidential | A direct identifier |
| Notes | Whatever the store manager typed | Unknown, so treat it as Confidential or higher | People type names, phone numbers and health details into notes boxes |
| Status | `OK` or `FAILED` | Internal | A fixed code, as long as nobody adds free text to it |

The notes box is the surprise. Nobody at the pilot has a use for it yet. A field with no purpose and unknown contents should not be collected at all.

**Step 2. Draw every copy.** Follow the data from the form to each place it lands. Include the copies nobody thinks of as copies: the log and the backup. A **backup** is a spare copy kept so that the database can be rebuilt after a failure. Each night’s backup is a **snapshot**, a copy of the whole database as it stood at that moment.

```mermaid
flowchart TD
    A[Store form] -->|ticket ID and email| B[Callback service]
    B -->|ticket ID and email| C[Restricted database]
    C -->|nightly snapshot| D[Encrypted regional backup]
    B -->|reference and status| E[Operational events]
    B -->|daily totals| F[Daily counts]
```

The diagram has six boxes. The store form sends the ticket ID and email to the callback service. The service writes both to a restricted database. Each night a snapshot of the database goes to an encrypted backup in the same region. Encrypted means scrambled, so that only someone who holds the key can read it. A region is the part of the world where the computers sit. The service also sends two smaller copies. Operational events, which is the log, receive a reference and a status. Daily counts receive totals. The label on each arrow is the complete list of what may cross it.

Each arrow is a trust boundary, because the readers change at every step. Support agents read the database. Operations staff read the log. If the log is sent to a monitoring vendor, an outside company whose product collects logs and raises alerts, that company’s staff can read it too. The analyst reads the counts and may forward them. The backup is read by nobody on a normal day, and by whoever runs a restore on a bad one.

**Step 3. Write the rule for each copy.** Start with a fictional policy. Ask the customer to confirm it before implementation. The policy is a teaching assumption, not legal guidance.

| Destination | Minimum fields or content | Owner and lifetime |
| --- | --- | --- |
| Form and service | Ticket ID and email for contact. Remove unused notes from collection. | Support, only while the request is being submitted |
| Database | Ticket ID and email | Support, until seven days after closure |
| Backup | Protected snapshot | Operations, expire each copy after 14 days |
| Event log | Random request reference and status | Operations, seven days |
| Export | Reviewed daily totals | Analyst, thirty days |

Compare the event log row with what engineering asked for. The engineer wanted the email, the notes and the ticket number. To find a missed callback, the engineer needs to locate one request and see whether it failed. A random request reference and a status do that. If the engineer needs to contact the store, the reference leads to the database row, which only support can read. The log never needs the address itself.

The reference is random on purpose. A reference built from the email, such as its first letters, would carry part of the personal data into the log. The log still has a seven-day limit, because support can follow a reference back to a person through the database.

**Step 4. Plan deletion before anyone asks for it.** Keep all copies in the approved region, the one the customer has agreed its data may be stored in. Review small totals for possible identification. On deletion, remove live records and prevent old backups from restoring deleted data. Agree how to document outstanding backup expiry.

A backup cannot usually be edited one row at a time. So a deleted row lives on in every snapshot taken before the deletion, until those snapshots expire. That is acceptable if three things are true: the snapshots expire on a known date, the team tells the requester that date, and any restore in the meantime removes the row again before the system goes back into use.

> [!NOTE]
> “Deleted” has to mean “deleted from every copy by a date we can name”. If you cannot name the date for one copy, the map is unfinished.

## Worked example

You will check one proposed log event, then follow one callback request through every copy and find the day its last trace disappears.

**Step 1. Check the proposed event.** A proposed callback event has four fields, `request_ref`, `email`, `notes` and `status`. Before you read on, decide which of them the event log may hold.

Compare them with the event log row in the policy table. Operations can find a request by its reference and count failures by status. Cross out `email` and `notes`. Those are the two names the checker flags for removal.

**Step 2. Follow one request.** Number the days of the pilot from 1. A store sends a request on day 1. The callback succeeds on day 3 and support closes the ticket that day.

```mermaid
sequenceDiagram
    participant S as Store
    participant C as Callback service
    participant D as Database
    participant B as Backup
    participant L as Event log
    S->>C: Day 1 request with email
    C->>D: Day 1 ticket ID and email
    C->>L: Day 1 reference and status
    D->>B: Nights 1 to 9 snapshot with email
    C->>L: Day 3 reference and status
    C->>D: Day 10 delete the row
    Note over L: Day 10 last event expires
    Note over B: Day 23 last snapshot expires
```

The diagram shows five parties from left to right: the store, the callback service, the database, the backup and the event log. On day 1 the store’s request reaches the service with the email. The service writes the ticket ID and email to the database and a reference and status to the event log. Every night from night 1 to night 9 a snapshot holding the email goes to the backup. On day 3 a second event records the successful call. On day 10 the service deletes the database row. The last log event expires the same day, and the last snapshot expires on day 23.

**Step 3. Work out each date.** Apply the policy table one row at a time.

| Copy | Holds the email? | Rule | Arithmetic | Gone on |
| --- | --- | --- | --- | --- |
| Database row | Yes | Seven days after closure | 3 + 7 | Day 10 |
| Event log, day 1 event | No | Seven days | 1 + 7 | Day 8 |
| Event log, day 3 event | No | Seven days | 3 + 7 | Day 10 |
| Last backup that holds the row | Yes | 14 days after it was taken | 9 + 14 | Day 23 |
| Daily total for day 3 | No | Thirty days | 3 + 30 | Day 33 |

The backup line needs one extra thought. The row is deleted during day 10, so the snapshot taken on night 9 is the last one that contains it. That snapshot is kept 14 days and expires on day 23.

**Step 4. Read the result.** The email exists in two kinds of copy, the database and the backups. It leaves the database on day 10 and the backups on day 23. The log and the daily total never held it. If the support lead is asked on day 12 whether the store’s email is gone, the honest answer is “it left the live system on day 10, and it will leave the last backup on day 23”.

Now imagine engineering had its way and the email went into the log. The log would become a third kind of copy holding the email. If the log is sent to a monitoring vendor, the vendor’s systems and the vendor’s own backups hold it too, under a retention rule you may not control. One field in one log line can add several places to the deletion plan.

To check the field names in Python, save the example as `fields.py` and run `python3 fields.py`. This checks field names only. The second line it prints is the backup date from step 3.

The code is optional. [ENG-02](../ENG-02/README.md) explains functions, `assert` and `print`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `{"request_ref", "status"}` | A **set**, a collection that holds each item once and in no order |
| `set(fields) - ALLOWED` | The items in the first set that are not in the second |
| `sorted(...)` | A list of those items in alphabetical order |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-01`.

<!-- run-example -->
```python
ALLOWED = {"request_ref", "status"}  # the event log row of the policy table
BACKUP_DAYS = 14                     # each nightly backup is kept for 14 days


def unexpected(fields):
    """Return the field names that the event log has not approved."""
    return sorted(set(fields) - ALLOWED)


def last_backup_expiry(deleted_on_day):
    """The last nightly backup that holds a row is taken the night before it is deleted."""
    return deleted_on_day - 1 + BACKUP_DAYS


assert unexpected(["request_ref", "status"]) == []
assert unexpected(["new_field"]) == ["new_field"]
assert last_backup_expiry(15) == 28

print(unexpected(["request_ref", "email", "notes", "status"]))
print("last backup with the email expires on day", last_backup_expiry(10))
```
```text
['email', 'notes']
last backup with the email expires on day 23
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Copying the whole record into the log “just in case” | Everyone who can read the log, and any vendor that receives it, now holds the email. Deletion has to chase every one of those copies. | Log a random reference and a status. Look up the record in the database when you need more. |
| Telling a customer their data is deleted once the live row is gone | A restore from last week’s backup brings the row back, and the customer was told something untrue. | Give two dates: when the live copy went and when the last backup expires. Remove the row again after any restore. |
| Treating “same region” or “same cloud” as “same trust” | A vendor’s staff can read a copy that the customer never approved for them. | Draw an arrow for every change of reader or controller, wherever the servers are. |
| Removing names and calling the result anonymous | A time, a place and a roster together point to one person. | Look for indirect identifiers. Widen the groups, and review small totals. |
| Collecting a field because the form had room for it | The notes box fills with details nobody planned to protect. | Collect a field only when a task needs it. Remove the unused ones. |

## Field case

### A harmless count reveals a private destination

A shuttle operator sells a monthly punctuality dashboard to employers. A trip record includes the employee name, pickup minute, stop, destination, driver note and seconds late. The employer wants to know whether to change the timetable. The dashboard team proposes dropping names and showing the remaining fields.

Consider a fictional Tuesday. The employer knows only one person finished work at 22:00. The row for a 22:05 pickup at Gate B shows a destination and a note about an appointment. A timestamp and a stop act as **indirect identifiers** when somebody can combine them with a shift roster.

Start with the decisions each recipient needs to make.

| Recipient | Task | Narrower input |
| --- | --- | --- |
| Active driver | Find the next rider | Current pickup details in the dispatch app |
| Reliability team | Diagnose late service | Restricted trip reference, route and delay |
| Employer | Change timetable | Reviewed weekly totals by route and broad time band |

Limit access and retention separately for each copy. Even coarse totals need a check for small groups and overlapping reports.

**Review a proposed export.** Policy hides groups below five rides. The total shows 26 rides, including 25 daytime rides. The night row is blank. What could the reader infer?

<details>
<summary>Try subtracting the visible cells</summary>

There was one night ride. Hiding only the small cell leaves the count recoverable. Combine time bands or hide another related total, which is called suppression. Then check other reports for the same subtraction. Five is a fictional reporting rule, never a guarantee of anonymity.

</details>

## Practice

### 1. Basic · Does the analyst need the email?

A callback failed. Does the analyst responsible for daily counts need the customer’s email to record that failure?

<details>
<summary>Check your reasoning</summary>

A count of failures can be computed from the outcome code. The support team may need contact details for the callback, but that is a separate purpose.

</details>

### 2. Intermediate · Find personal data inside a permitted field

Check for sensitive information inside otherwise permitted fields. Allow seven minutes.

1. On paper or in `fields.py`, compare two events with the same `request_ref` and `status` fields. One status is `FAILED`. The other is `FAILED for test@example.org`. Predict the result of checking the field names.
2. Design a second check that admits only `OK` and `FAILED` as status values. Try both events and a third event with no status.
3. Trace the error path through the diagram. List each destination that might receive a copy and name someone who could verify its cleanup.

<details>
<summary>Verify the boundary</summary>

The field check passes. Restrict status to approved codes and test that unexpected text is rejected before logging. Inspect error reporting and exports too. Record the owner of each cleanup task.

For example, test `event.get("status") in {"OK", "FAILED"}` for these strings. The plain code passes. The code with an address and the missing value both fail. On rejection, record a fixed error code without copying the raw value.

</details>

### 3. Advanced · Audit a week of events and plan a deletion

Allow 30 to 40 minutes. Work on paper, in a spreadsheet or in Python. The task joins three checks that a real review needs: the fields, the values and the report built from them. It ends with a deletion plan.

**Part A. Ten proposed log events.** Apply the event log policy. Only `request_ref` and `status` are allowed, both are required, and `status` must be exactly `OK` or `FAILED`.

```python
EVENTS = [
    {"request_ref": "r-101", "status": "OK"},
    {"request_ref": "r-102", "status": "FAILED"},
    {"request_ref": "r-103", "status": "FAILED", "email": "owner@harbour-books.example"},
    {"request_ref": "r-104", "status": "FAILED for owner@mill-lane.example"},
    {"request_ref": "r-105", "status": "OK", "notes": "call after 3pm, ask for Dana"},
    {"request_ref": "r-106"},
    {"request_ref": "r-107", "status": "OK"},
    {"request_ref": "r-108", "status": "ok"},
    {"request_ref": "r-109", "status": "FAILED", "debug": "ticket 4471"},
    {"request_ref": "r-110", "status": "OK"},
]
```

**Part B. The analyst’s weekly report.** The policy hides any count below five. The report prints a total for each row and each column.

| Region | Morning | Afternoon | Evening | Total |
| --- | ---: | ---: | ---: | ---: |
| North | 14 | 9 | 3 | 26 |
| South | 11 | 12 | 7 | 30 |
| Total | 25 | 21 | 10 | 56 |

**Part C. A deletion request.** A store’s ticket is still open on day 20 when the store asks for its data to be deleted. Support deletes the database row the same day.

Hand in four things.

1. The number of events accepted and rejected. For each rejected event, give its reference and one reason code from `unexpected_field`, `missing_field` and `bad_status`. Your rejection messages must not repeat any value from the event except the reference.
2. Which cell of the report is hidden, and whether a reader can work it out anyway. Show the subtraction.
3. A change to the report that removes the problem without publishing a count below five.
4. The two dates you give the store in part C.

<details>
<summary>Compare with a worked solution</summary>

**1. Four accepted, six rejected.**

| Reference | Reason code | Why |
| --- | --- | --- |
| r-103 | `unexpected_field` | It carries an `email` field |
| r-104 | `bad_status` | The status has an address typed into it. The field names look fine, which is why a name check alone misses it |
| r-105 | `unexpected_field` | It carries a `notes` field with a person’s name in it |
| r-106 | `missing_field` | It has no status |
| r-108 | `bad_status` | `ok` is not `OK`. Reject it and fix the sender. Guessing what the sender meant is how free text creeps back in |
| r-109 | `unexpected_field` | A `debug` field holds a ticket number. It names nobody, but it leads to the store’s record and nobody approved it for the log. Unknown fields are refused until someone does |

**2. North Evening is hidden, and a reader can rebuild it.** The row total is printed, so 26 − 14 − 9 = 3. The column gives it away as well: 10 − 7 = 3. Hiding one cell protects nothing while the totals around it are visible.

**3. Merge Afternoon and Evening into one band.** North becomes 14 and 12. South becomes 11 and 19. Every published count is five or more, and no cell is hidden, so there is nothing to subtract. You lose some detail about the time of day, and that is the price of the rule. Hiding more cells is the other route, and it needs care, because every hidden cell needs a second hidden cell in its row and in its column.

**4. Day 20 and day 33.** The live row is gone on day 20. The last snapshot that holds it was taken on night 19 and expires 14 days later, on day 33. Tell the store both dates. If a backup is restored before day 33, the row must be deleted again before the system goes back into use, so support keeps a list of deleted ticket IDs to apply after any restore. A ticket ID alone is enough for that list.

**How to check yourself.** A correct answer has these numbers: 4 accepted, 6 rejected, a recovered count of 3, merged counts of 12 and 19, and days 20 and 33. If you accepted 5, you probably let `ok` through. If you accepted 6, you checked field names only. If you answered day 34, you counted from the night of the deletion, when the row was already gone.

This Python version prints the same answers. It was run as shown, with the `EVENTS` list from part A pasted where the comment says. `REPORT` holds the table from part B without its totals.

These pieces of Python may be new.

| Code | What it means |
| --- | --- |
| `if set(event) - ALLOWED_FIELDS:` | `set(event)` collects the field names. The `if` runs when at least one name is left over |
| `for region, row in report.items():` | Loop over a dictionary, taking each key with its value |
| `[band for band, count in row.items() if count < MIN_CELL]` | A list of the time bands whose count is too small to show |
| `sum(row.values())` | Add up the counts in the row |
| `' - '.join(map(str, shown))` | Turn each number into text and join them with minus signs |
| `f"{region} {hidden[0]} = ..."` | Text with values filled in where the braces are |
| `[... for event in EVENTS if check(event)]` | One line for each event that has a reason code. `None` counts as false, so good events are skipped |
| `"\n".join(log)` | Join the lines with a line break between them |
| `not any(... for line in log)` | True when no line passes the test |
| `{region: {...} for region, row in REPORT.items()}` | Build a new report in one line, with a small dictionary for each region |

```python
ALLOWED_FIELDS = {"request_ref", "status"}   # the event log row of the policy table
ALLOWED_STATUS = {"OK", "FAILED"}
MIN_CELL = 5       # fictional reporting rule: hide any count below five
BACKUP_DAYS = 14   # each nightly backup is kept for 14 days

# Paste the EVENTS list from part A here.

REPORT = {"North": {"Morning": 14, "Afternoon": 9, "Evening": 3},
          "South": {"Morning": 11, "Afternoon": 12, "Evening": 7}}


def check(event):
    """Return None for an acceptable event, or a reason code that holds no raw value."""
    if set(event) - ALLOWED_FIELDS:
        return "unexpected_field"
    if ALLOWED_FIELDS - set(event):
        return "missing_field"
    if event["status"] not in ALLOWED_STATUS:
        return "bad_status"
    return None


def recovered(report):
    """Rebuild each hidden cell that is the only hidden cell in its row."""
    found = []
    for region, row in report.items():
        hidden = [band for band, count in row.items() if count < MIN_CELL]
        if len(hidden) == 1:
            shown = [count for band, count in row.items() if band != hidden[0]]
            total = sum(row.values())
            found.append(f"{region} {hidden[0]} = {total} - {' - '.join(map(str, shown))}"
                         f" = {total - sum(shown)}")
    return found


log = [f"{event['request_ref']} rejected {check(event)}" for event in EVENTS if check(event)]
print("\n".join(log))
print("accepted", len(EVENTS) - len(log), "rejected", len(log))
assert not any("@" in line or "Dana" in line or "4471" in line for line in log)

print("before merging:", recovered(REPORT))
merged = {region: {"Morning": row["Morning"], "Afternoon and evening": row["Afternoon"] + row["Evening"]}
          for region, row in REPORT.items()}
print("after merging:", merged, recovered(merged))
print("live row gone on day 20, last backup gone on day", 20 - 1 + BACKUP_DAYS)
```

```text
r-103 rejected unexpected_field
r-104 rejected bad_status
r-105 rejected unexpected_field
r-106 rejected missing_field
r-108 rejected bad_status
r-109 rejected unexpected_field
accepted 4 rejected 6
before merging: ['North Evening = 26 - 14 - 9 = 3']
after merging: {'North': {'Morning': 14, 'Afternoon and evening': 12}, 'South': {'Morning': 11, 'Afternoon and evening': 19}} []
live row gone on day 20, last backup gone on day 33
```

A reviewer would look for three things. The rejection messages hold a reference and a reason code and nothing else, which the `assert` line checks. The report was tested for subtraction and the result is written down. The store was given the backup date as well as the live date.

</details>

## Quiz

1. A report hides groups below five deliveries. It shows 43 deliveries overall and 41 daytime deliveries. There are only day and night shifts. What should a reviewer flag?
   - A. The hidden night count can be recovered by subtraction
   - B. The hidden row is safe because it has no names
   - C. The total must count 41 unique recipients

2. Which change crosses a trust boundary even if the application stays in one region?
   - A. Changing the color of an internal status indicator
   - B. Sorting the same local records by date
   - C. Sending operational events to an external monitoring provider

3. A live row has been removed. Which item still matters to the deletion plan?
   - A. Whether recovery from a backup could restore that row
   - B. The original field order
   - C. The interface’s default sort

<details>
<summary>Answers and explanations</summary>

1. **A** — 43 − 41 reveals two night deliveries. Other visible totals can defeat a small-group suppression rule. The counts also tell us nothing about unique recipients.
2. **C** — The external provider gains control over a copy of the data.
3. **A** — Backup expiry and restoration procedures affect how long old information can reappear.

</details>

## Interview

**Two minutes.** “Engineering wants the full callback record in the logs so they can debug missed calls. What do you propose?” The interviewer then adds that the logs go to an outside monitoring company.

In two minutes, score one point each for a purpose, minimum fields, a secondary copy and a deletion constraint.

- **Purpose.** You say what the engineer needs to do: find one request and see whether it failed.
- **Minimum fields.** You offer a random reference and a status, and say where the email can be looked up when contact is needed.
- **Secondary copy.** You name a copy others forget, such as the vendor’s storage or the nightly backup.
- **Deletion constraint.** You state a date by which the last copy is gone, and what happens after a restore.

## Handoff

Ask the data owner to approve retention and region details before enabling exports. Keep diagnostics limited to approved codes.

A handoff gives the customer an outcome, a limitation, a next action and an owner. One version for the support lead:

> “The callback log now holds a random reference and a status, so operations can trace a missed call without seeing a store’s email. This map covers the form, the database, the backups, the log and the daily counts. It leaves out copies we have not been shown, such as staff inboxes. Please confirm the retention periods and the approved region before we switch on the analyst’s export. You own that approval, and your compliance team decides whether the periods meet your obligations.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson had four fields and five copies. A real project keeps the same four steps and changes the scale.

| | In this lesson | On a real project |
| --- | --- | --- |
| Fields | Four | Hundreds, across many tables and message types |
| Copies | Five, drawn by hand | Dozens, including caches, search indexes, test systems, staff laptops and email |
| Scheme | Four fictional levels | The customer’s own, written before you arrived |
| Check | A list of allowed field names | Allow-lists in code, automated scanning and a review step for every new field |
| Decision | You, on paper | The data owner, with legal or compliance advice |

**Use the customer’s scheme.** Most organizations already have one. Carnegie Mellon University publishes a short example with four levels: Public, Private, Restricted and Restricted-Specified. The last is Restricted data that carries extra requirements from a contract, a sponsor or a regulation. The guideline treats anything unclassified as Private by default, and it classifies a collection of data by the most restrictive element in it, which is the rule from the key idea. The UK government uses three tiers named OFFICIAL, SECRET and TOP SECRET. The names differ and the method is the same: a few levels, a default and a handling rule for each.

**Know the legal vocabulary, and leave the ruling to the customer.** Many customers work under the European Union’s General Data Protection Regulation (GDPR). Its Article 4 defines personal data as any information relating to an identified or identifiable person, and it says a person can be identifiable directly or indirectly. That is why a pickup time and a stop can count as personal data when a roster exists. The same Article names **pseudonymisation**, which means replacing identifying details with a reference that only separate, protected information can link back to a person. The log’s random reference works that way, and the linked data may still be personal data in law. Article 5 lists principles that match this lesson’s steps: collect for a stated purpose, keep to what is necessary and store it no longer than necessary. Whether a design satisfies them is a question for the customer’s legal or compliance team.

**Draw the map as a data flow diagram.** Security teams use the same boxes and arrows you drew, under the name data flow diagram. The OWASP Threat Modeling Cheat Sheet lists what the diagram should show: trust boundaries, data flows, data stores, processes and the outside parties that interact with the system. You will use the same drawing to look for threats in [SEC-06](../SEC-06/README.md).

**Make the log safe by construction.** The OWASP Logging Cheat Sheet lists data that should usually stay out of logs, including access tokens, passwords, sensitive personal data, database connection strings and encryption keys. Teams enforce this with an allow-list in the logging code. An allow-list is a list of approved names, like `ALLOWED` in the worked example, and a new field is refused until someone adds it to the list. [OPS-05](../OPS-05/README.md) builds logs this way.

**Scan, and do not rely on the scan.** Tools can search text for things that look like names, emails and card numbers. Presidio is an open-source example under the MIT license. It began at Microsoft and is now run by its community under the Data Privacy Stack organization on GitHub. Its own README warns that there is no guarantee it will find all sensitive information. Use a scanner as a second check behind the allow-list.

**Team habits that help.** A new field in a log, an export or a message is reviewed like a code change, with the data owner named. Test systems use invented data, because production data copied into a test system is one more copy on the map. Every vendor that receives data gets its own box on the map.

The simple version in this lesson breaks in four places.

- **Free text is everywhere.** Error messages, file names and search queries carry personal data that no field list mentions.
- **Derived data counts too.** A summary, a score or a search index built from personal data is another copy.
- **Reports overlap.** Two safe reports can be subtracted from each other. National statistics offices treat this as a discipline of its own, called statistical disclosure control. The UK Office for National Statistics publishes its [disclosure control guidance](https://www.ons.gov.uk/methodology/methodologytopicsandstatisticalconcepts/disclosurecontrol).
- **People copy data by hand.** A spreadsheet attached to an email is outside every retention rule you wrote.

> [!WARNING]
> Do not test a log, a scanner or a report with real customer data “to see what happens”. That creates the very copy you are trying to prevent. Use invented records with realistic shapes.

### A real case

In March 2019 Facebook published a post titled [Keeping Passwords Secure](https://about.fb.com/news/2019/03/keeping-passwords-secure/). During a routine security review that January, the company had found that some user passwords were being stored in a readable format inside its internal data storage systems. The post explains that Facebook’s login systems are designed to mask passwords so that nobody at the company can see them. Readable copies had been written elsewhere in its internal storage all the same. Facebook said the passwords were never visible to anyone outside the company and that it had found no evidence of internal abuse. It estimated that it would notify hundreds of millions of Facebook Lite users, tens of millions of other Facebook users and tens of thousands of Instagram users. A month later, on 18 April 2019, the company updated the post. It had found additional logs of Instagram passwords stored in a readable format, and it now estimated that millions of Instagram users were affected.

Passwords sit in the Restricted level of this lesson’s scheme, and the mechanism is the same for an email address. Three points connect the case to the lesson. The login system masked passwords, and the readable copies sat elsewhere in internal storage, including logs. A secondary copy was the weak point. The estimate for Instagram rose from tens of thousands of users to millions when more logs were found. An inventory built after the fact can keep growing. The habit that guards against this is the one from the worked example: decide what a log may hold before anything is written to it, and check new fields against that list.

### Project task

Practise the whole lesson on a scenario of your own. Allow 60 to 90 minutes. You need paper or a drawing tool, and either a spreadsheet or Python.

Oakrise Vets, a fictional clinic, wants to send appointment reminders by text message. The booking form collects the owner’s name, mobile number, pet’s name, reason for visit, appointment time and a free-text box. A text-message company sends the reminders. The practice manager wants a weekly chart of missed appointments.

1. **Build the basic version.** Classify the six fields with the four-level scheme. Draw every copy as boxes and arrows, including the text-message company, a log and a backup. For each arrow write the fields that cross it, the owner of the copy and its lifetime.
   **Check.** A friend can answer three questions from your page alone: which copies hold the mobile number, who owns each one, and on what day the last one is gone after a deletion request. The reason for visit does not reach the text-message company.
2. **Extend it.** Write a checker for two destinations, the log and the message sent to the text-message company. Each has its own allowed field names and allowed values. Run it on at least twelve invented events. Include one with an extra field, one with a missing field and one with personal data typed into a permitted field.
   **Check.** The checker accepts every clean event and rejects the three bad ones. Its rejection messages contain a reference and a reason code, and no value from the event. Running it twice gives the same output.
3. **Harden it.** Build the weekly chart’s numbers as a small table of missed appointments by weekday and time band, with totals. Apply a rule that hides counts below five. Test whether any hidden count can be worked out by subtraction, then change the table until it cannot. Finish with a deletion drill: an owner asks for deletion on a day you choose, and you list the date each copy is gone.
   **Check.** No published count is below five and no hidden count can be recovered from the visible ones. Your drill names a date for every box on your diagram, including the text-message company’s copy. If you cannot find a date for one box, you have written down who must be asked.

Keep the diagram and the checker. They prepare you for the redacted support file in the fourth portfolio project, [CAP-04](../CAP-04/README.md).

### Keep learning

- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Read the section called “Data to exclude”. It is the standard checklist of what stays out of a log. Suits a Basic reader who has finished this lesson.
- [Guidelines for Data Classification](https://www.cmu.edu/data/guidelines/data-classification.html) from Carnegie Mellon University. A complete real scheme in one page, with a default level and a rule for collections. Read it to see how short a working scheme can be. Suits a Basic reader.
- [GDPR Article 4, definitions](https://gdpr-info.eu/art-4-gdpr/) on a readable copy of the regulation. Read definition 1, personal data, and definition 5, pseudonymisation. It gives you the customer’s legal vocabulary. Suits a Basic or Intermediate reader. Interpretation belongs to legal advisers.
- [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html). Read the part on modeling a system with data flow diagrams and trust boundaries. Suits an Intermediate reader heading for SEC-06.
- [Presidio](https://github.com/data-privacy-stack/presidio), an open-source tool that finds and masks personal data in text. Try it on invented text and note what it misses. Suits an Intermediate or Advanced reader who is comfortable installing Python packages.

## Sources

- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md) identifies sensitive fields to exclude from logs.
- [Digital Services Playbook, Play 11](https://github.com/usds/playbook/blob/gh-pages/_plays/11.md) asks who collects, shares and deletes personal information.
- [GDPR Article 4](https://gdpr-info.eu/art-4-gdpr/) defines personal data, including identification by indirect means. [Article 5](https://gdpr-info.eu/art-5-gdpr/) states the purpose limitation, data minimisation and storage limitation principles.
- [Carnegie Mellon University data classification guidelines](https://www.cmu.edu/data/guidelines/data-classification.html) give the four levels, the default level and the rule that a collection takes its most restrictive classification.
- [Government Security Classifications Policy](https://www.gov.uk/government/publications/government-security-classifications/government-security-classifications-policy-html), UK Cabinet Office, version updated 5 August 2024, names the OFFICIAL, SECRET and TOP SECRET tiers.
- [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) lists trust boundaries, data flows and data stores as the elements of a system model.
- [Keeping Passwords Secure](https://about.fb.com/news/2019/03/keeping-passwords-secure/), Facebook, 21 March 2019 with an update of 18 April 2019, is the source for the real case.
- [Presidio project transition](https://github.com/data-privacy-stack/presidio/blob/main/docs/project_transition.md) records the move to community governance and the MIT license.

---

[Security and governance](../../topics/SEC.md) · [Authentication, SSO and delegation →](../SEC-02/README.md)
