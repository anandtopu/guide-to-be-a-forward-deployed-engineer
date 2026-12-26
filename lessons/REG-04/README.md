# REG-04 · Incident notification clocks

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 4 of 6

**55 minutes** · Advanced · Field exercise · Python 3.10+ for the example · Builds on [REG-01](../REG-01/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Build a timeline from detection to notice for several regimes, find the earliest deadline and name who decides that each clock has started.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no legal background. People, companies and incidents here are fictional, apart from the real case, the official texts and the links under [Go deeper](#go-deeper).

> [!WARNING]
> This lesson is not legal advice. The customer’s legal or compliance team decides which rules apply, whether to notify, and when each clock started. Rules were checked on 25 December 2026 and can change.

**You should be able to**

- Turn a written rule into a control with an owner and a dated record. [REG-01](../REG-01/README.md#key-idea) teaches this.
- Follow an incident from alert to review, with one named owner. [OPS-06](../OPS-06/README.md#key-idea) teaches this.
- Convert a time with a UTC offset, such as 10:00+01:00, to UTC. [ENG-02](../ENG-02/README.md#key-idea) introduces offsets.
- For the optional code and the Advanced exercise, read a short Python function. [ENG-02](../ENG-02/README.md) covers it. This lesson explains any other Python before you need it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Notification clock.** A time limit for telling someone about an incident. New in this lesson.
- **Clock trigger.** The event that starts a notification clock. New in this lesson.
- **Awareness.** The moment an organization is reasonably sure that an incident happened. New in this lesson.
- **Controller.** The organization that decides why and how personal data is used. New in this lesson.
- **Processor.** An organization that handles personal data on a controller’s behalf. New in this lesson.
- **Material.** Important enough that a reasonable investor would want to know. New in this lesson.
- **Business day.** A working day in the place whose rule you follow. Weekends and public holidays do not count. New in this lesson.
- **Incident.** An unplanned fault that stops or weakens something customers depend on, and that someone is working to fix. Taught in [OPS-06](../OPS-06/README.md).

In this lesson an incident also includes data reaching the wrong people, even when every screen still works.

**Ready check**

<details>
<summary>1. A policy says "we tell customers quickly about incidents". What is missing before anyone could check it?</summary>

A limit that can pass or fail, an owner who sends the notice and a dated record that it was sent. If you missed one, reread the [key idea in REG-01](../REG-01/README.md#key-idea).

</details>

<details>
<summary>2. An alert fires. Who runs the incident, and what comes first: the cause or the harm?</summary>

One named owner runs it, and stopping the harm comes first. The cause can wait. Telling people can overlap with both. If that surprised you, reread [OPS-06](../OPS-06/README.md#key-idea).

</details>

<details>
<summary>3. What is Friday 23:30 UTC in a city at UTC+1?</summary>

Saturday 00:30. The day changed as well as the hour. That is why every time in this lesson carries a zone. [ENG-02](../ENG-02/README.md#key-idea) covers offsets.

</details>

**Pick your path.** New to notification rules: read in order. Have worked through an incident with a legal team: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **notification clock** is a time limit for telling a regulator, a customer or affected people about an incident. Its **trigger** is the event that starts it. Two rules that both say 72 hours can start on different days, as a 14-day return period may run from order or delivery.

Four triggers matter here. They are detection, awareness, classification and determination. Each one is a different moment in the same incident, and often a different person decides that it has arrived.

Think of a leak in a rented flat.

| Trigger | In the flat | In an incident |
| --- | --- | --- |
| **Detection** | You see a damp patch | A tool or person first notices something |
| **Awareness** | You open the cupboard and the pipe is dripping | An organization is reasonably sure an incident happened, even if the cause is unknown |
| **Classification** | The building manager calls it a major leak | It decides how serious the incident is under a rule |
| **Determination** | The insurer’s assessor writes a formal finding | It reaches a formal conclusion, such as "this matters to investors" |

You could detect the patch on Monday and be aware on Tuesday. The finding might come on Friday. A rule that says "within three days" means nothing until you know which of those moments it counts from.

The customer’s legal and compliance teams decide which rules apply and when each clock started. You will often hear the lawyers called **counsel**. Your job is to record accurate times, pass on facts quickly and get the arithmetic right.

**Why a customer cares.** The customer answers to its regulator for the notice, and often it learns of the incident only from you. Every hour you keep a confirmed fact to yourself is an hour taken from its team. A regulator may also ask later when you knew. A clear record answers that in a minute.

## Scenario

Varnholt Insurance Group stores claim documents in your service. It owns an EU insurer and a licensed New York company, and its shares trade in the United States. In March 2027 a misconfigured link exposes claim files.

The group’s incident lead, Ottilie, asks you one question on Friday morning. "What is due first, and who has to say so?" You have a chat log, an alert history and three offices in different time zones.

Here is what happened. UTC is the reference. In early March, New York is five hours behind it and the EU insurer’s office is one hour ahead.

| UTC | New York | EU office | What happened | Kind of moment |
| --- | --- | --- | --- | --- |
| Fri 5 March, 06:10 | 01:10 | 07:10 | Your alert fires | Detection |
| Fri 07:40 | 02:40 | 08:40 | You confirm that a stranger downloaded files | Your own confirmation |
| Fri 09:00 | 04:00 | 10:00 | You tell the customer. Its privacy lead agrees that personal data was exposed | Awareness |
| Fri 14:00 | 09:00 | 15:00 | The EU insurer’s compliance lead classifies the incident as major | Classification |
| Fri 16:00 | 11:00 | 17:00 | The New York company’s security chief determines that a cybersecurity incident occurred | Determination |
| Sat 15:00 | 10:00 | 16:00 | The group’s disclosure committee determines that it is **material** | Determination |

You succeed when Ottilie has one page with every deadline in order, and a named person beside every trigger.

### How it works

Five steps turn a messy morning into that page.

#### Step 1. Write down moments as they happen

Record what happened, when, in which zone, and who said so. Never edit an old entry. Add a correction below it. This is an audit trail like the one in [REG-01](../REG-01/README.md#key-idea).

#### Step 2. Ask who each rule binds

A rule applies to the kind of organization it names. Nothing below applies to every company, or to every country.

| Rule | Who it binds | Who is told | Status on 25 December 2026 |
| --- | --- | --- | --- |
| [GDPR Article 33](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng), EU data protection | Controllers covered by GDPR | The data protection authority | In force |
| [Delegated Regulation 2025/301](https://eur-lex.europa.eu/eli/reg_del/2025/301/oj/eng), Article 5, under DORA, the EU law on technology risk in finance | EU financial entities covered by DORA | Their competent authority | In force. Published 20 February 2025 |
| [23 NYCRR 500.17(a)](https://www.law.cornell.edu/regulations/new-york/23-NYCRR-500.17), New York finance rules, often called NYDFS | Companies that need a licence or similar permission under New York banking, insurance or financial services law | The state superintendent | In force, as amended in November 2023 |
| [SEC Form 8-K Item 1.05](https://www.sec.gov/files/form8-k.pdf), US securities rules | US-listed companies that file this form | The public | In force since 2023 |

The claim files hold **personal data**, information about people who can be identified ([SEC-01](../SEC-01/README.md) teaches this). Under GDPR, Varnholt is a **controller**, because it decides why and how the claim data is used. You are a **processor**, acting on its behalf. Article 33 tells a processor to notify the controller without undue delay. Your contract usually sets a number. Here it is four hours after you confirm an incident.

#### Step 3. Match each rule to its trigger and its unit

| Rule | Trigger | Outer limit | Unit |
| --- | --- | --- | --- |
| Your contract | You confirm the incident | 4 hours | Clock hours |
| GDPR Article 33 | Awareness of the personal data breach | 72 hours, where feasible | Clock hours, weekends included |
| DORA initial notification | Classification as major, and awareness | 4 hours from classification and no later than 24 hours from awareness | Clock hours |
| NYDFS 500.17(a) | Determination that a cybersecurity incident occurred, including at a related company or a service provider | 72 hours | Clock hours |
| SEC Item 1.05 | Determination that the incident is material | 4 business days | US business days |

Each limit is a last moment. GDPR, DORA and NYDFS all ask for earlier notice where possible. The SEC form wants the materiality decision without unreasonable delay, so a team cannot postpone the meeting to gain time.

Look at the last row again. The four business days run from the day the company decides that the incident is material. The day somebody discovered the incident does not start them.

```mermaid
flowchart TD
    A[A rule may apply] --> B{Has its trigger been decided}
    B -->|No| C[Write not determined and name who decides]
    B -->|Yes| D{Which unit}
    D -->|Hours| E[Add hours in UTC]
    D -->|Business days| F[Count working days in the rule's country]
    E --> G[Sort by earliest]
    F --> G
    C --> H[Ask again at the next update]
    H --> B
```

The diagram takes one rule at a time. If nobody has decided its trigger, write "not determined", name the person who decides and ask again at the next update. If the trigger is decided, look at the unit. Add hours in UTC. Count business days on the calendar of the country whose rule it is. Then sort all the results, earliest first.

#### Step 4. Send what you know

None of these first notices waits for a root cause. GDPR lets a controller send information in phases. The SEC form lets a company say that a detail is not yet determined and amend later. Say what is confirmed, what is unknown and when the next update comes.

#### Step 5. Keep the later clocks in view

A first notice can start another clock. Under DORA, an intermediate report is due within 72 hours of submitting the initial notification. A final report is due within one month of the intermediate report, or of its latest update.

```mermaid
sequenceDiagram
    participant V as Your team
    participant C as Customer
    participant A as Authorities
    V->>C: Fri 09.00 notice
    Note over C: GDPR and DORA awareness
    Note over C: Fri 14.00 classified as major
    C->>A: DORA initial notice by Fri 18.00
    Note over C: Fri 16.00 New York determination
    Note over C: Sat 15.00 material
    C->>A: GDPR notice by Mon 09.00
    C->>A: NYDFS notice by Mon 16.00
    C->>A: Form 8-K by Thu 11 March
```

This diagram shows Varnholt’s weekend in UTC. Your 09:00 message starts the GDPR clock and the 24-hour part of the DORA limit. The customer’s later decisions start the others. The notices then fall due on Friday evening, Monday morning, Monday afternoon and Thursday.

## Worked example

Before you read on, guess which deadline comes first and which comes last.

**1. Contract.** Hours, counted in UTC.

- Trigger: you confirmed on Friday at 07:40 UTC.
- Friday 07:40 + 4 hours = Friday 11:40 UTC.
- You wrote at 09:00 UTC. The notice was in time, with 2 hours 40 minutes left.

**2. DORA initial notification.** Two limits, and the earlier one wins. This and the next two sums are a **plain count**: the trigger time plus the hours.

- Classification: Friday 14:00 UTC + 4 hours = Friday 18:00 UTC.
- Awareness: Friday 09:00 UTC + 24 hours = Saturday 09:00 UTC.
- The earlier is **Friday 18:00 UTC**, which is 19:00 in the EU office. This is the first regulator deadline.

If the insurer first classifies the incident as major more than 24 hours after awareness, the limit is four hours from classification.

**3. GDPR.** Hours, with the weekend included.

- Trigger: aware on Friday at 09:00 UTC.
- + 24 hours = Saturday 09:00 UTC.
- + 48 hours = Sunday 09:00 UTC.
- + 72 hours = **Monday 8 March, 09:00 UTC**.

**4. NYDFS.** The same number of hours from a later trigger.

- Trigger: determined on Friday at 16:00 UTC, which is 11:00 in New York.
- + 72 hours = **Monday 8 March, 16:00 UTC**, which is 11:00 in New York.
- That is seven hours after GDPR, because the trigger came seven hours later.

**5. SEC.** Business days, counted in the United States.

- Trigger: determined on Saturday 6 March at 15:00 UTC, which is Saturday 10:00 in New York.
- The form says that after a weekend event the period begins on, and includes, the next business day.
- Monday 8 March is day one.
- Tuesday 9 March is day two.
- Wednesday 10 March is day three.
- **Thursday 11 March** is day four.
- Start the filing by 17:30 Eastern time that day, which is 22:30 UTC. A filing begun later counts as filed on the next business day.

Rolling forward to Monday and then adding four business days would give Friday, one day late. A determination on the Friday before gives the same Thursday.

**6. The EU’s own counting rules.** GDPR and DORA are EU law, and the EU has a [regulation on counting time](https://eur-lex.europa.eu/eli/reg/1971/1182/oj), number 1182/71. The guidance on GDPR from the EU’s data protection authorities points to it. Three parts matter for limits in hours.

| What the regulation says | What it does here |
| --- | --- |
| The hour in which the event happens is not counted. The period ends when its last hour is over | Varnholt was aware at 09:00, so counting starts at 10:00. The 72 hours end on Monday at 10:00 UTC, one hour after the plain count. In the same way, 18:00 for DORA becomes 19:00 |
| Weekends and public holidays count. The rule that moves a last day to the next working day leaves out limits in hours | A GDPR limit can end on a Saturday night. DORA has a weekend rule of its own, described below |
| Any period of two days or more must include at least two working days | Whether this adds time to 72 hours that cross a weekend is a question for counsel |

Each of these can only move a limit later. The plain count is therefore the safe time to work to, and this lesson uses it everywhere. Leave any extra time to counsel. This regulation does not cover the New York or SEC rules.

### What good looks like

Here is the page you hand Ottilie on Saturday at 15:30 UTC. Every row has a source and a person. Times are the plain count.

| Due, in UTC | Rule | Trigger, in UTC | Who decided it | State |
| --- | --- | --- | --- | --- |
| Fri 5 March, 11:40 | Contract, clause 9 | Fri 07:40, confirmed | Your incident lead | Sent Fri 09:00 |
| Fri 5 March, 18:00 | DORA, 2025/301 Art. 5 | Fri 14:00, classified. Fri 09:00, aware | EU compliance lead | Sent Fri 17:20 |
| Mon 8 March, 09:00 | GDPR Art. 33 | Fri 09:00, aware | Privacy lead | Draft with counsel |
| Mon 8 March, 16:00 | NYDFS 500.17(a) | Fri 16:00, determined | New York security chief | Draft with counsel |
| Mon 8 March, 17:20 | DORA intermediate report | Fri 17:20, initial sent | EU compliance lead | Not started |
| Thu 11 March, 22:30 | SEC Item 1.05 | Sat 15:00, material | Disclosure committee | Counsel drafting |

And here is the first message you sent, on Friday at 09:00 UTC.

> **Security incident affecting your claim files. First notice.**
>
> - **Confirmed.** A misconfigured link made claim documents readable without sign-in. At 07:40 UTC today we confirmed that an unknown party downloaded files.
> - **Times.** Alert 06:10 UTC. Confirmed 07:40 UTC. Link disabled 07:52 UTC.
> - **Data.** Claim documents. They can contain names, addresses and claim details.
> - **Not yet known.** How many files and people, and how long the link was open.
> - **What we need.** Please confirm who on your side will decide on notifications.
> - **Next update.** 13:00 UTC today, or sooner if a number is confirmed.
> - **Contact.** Incident lead, on the agreed phone number, day and night.

It names no cause and makes no legal claim. It never says "breach under GDPR", because that is the customer’s decision.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `datetime(2027, 3, 5, 9, 0, tzinfo=timezone.utc)` | 5 March 2027 at 09:00 on the UTC clock. `date(2027, 3, 11)` is a day without a time |
| `timedelta(hours=4)` | A length of time, which you can add to a moment |
| `timezone(timedelta(hours=-5))` | A clock that always runs five hours behind UTC |
| `minute=0`, `holidays=()` | A value to use when the caller gives none. `()` is an empty list of holidays that cannot be changed |
| `min(a, b)` | The earlier of two moments |
| `determined.astimezone(EASTERN).date()` | The same moment on the New York clock, then only its day |
| `day, counted = ..., 0` | Give two names a value on one line |
| `while counted < 4:` | Repeat the lines below until four business days are counted |
| `day.weekday() < 5` | True from Monday to Friday. Monday is 0 and Saturday is 5 |
| `counted += ... and ...` | Add 1 when both tests are true and 0 otherwise. Python counts `True` as 1 |
| `f"{due:%a %d %b %H:%M}"` | An **f-string**. Python replaces the part in braces with its value, here written like `Fri 05 Mar 18:00` |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py REG-04`. It computes the same five deadlines by the plain count.

<!-- run-example -->
```python
from datetime import date, datetime, timedelta, timezone

EASTERN = timezone(timedelta(hours=-5))  # Washington, until 14 March 2027

def at(day, hour, minute=0):
    return datetime(2027, 3, day, hour, minute, tzinfo=timezone.utc)

def plus(moment, hours):
    return moment + timedelta(hours=hours)

def dora_initial(aware, classified):
    if classified > plus(aware, 24):
        return plus(classified, 4)
    return min(plus(classified, 4), plus(aware, 24))

def sec_due(determined, holidays=()):
    day, counted = determined.astimezone(EASTERN).date(), 0
    while counted < 4:
        day += timedelta(days=1)
        counted += day.weekday() < 5 and day not in holidays
    return day

aware, material = at(5, 9), at(6, 15)
for name, due in [("contract", plus(at(5, 7, 40), 4)),
                  ("DORA initial", dora_initial(aware, at(5, 14))),
                  ("GDPR", plus(aware, 72)),
                  ("NYDFS", plus(at(5, 16), 72))]:
    print(f"{due:%a %d %b %H:%M} UTC {name}")
print(f"{sec_due(material):%a %d %b} SEC Form 8-K")

assert dora_initial(aware, at(6, 14)) == at(6, 18)  # classified late
assert sec_due(at(5, 15)) == sec_due(material) == date(2027, 3, 11)
assert sec_due(material, {date(2027, 3, 9)}) == date(2027, 3, 12)  # invented holiday
```

```text
Fri 05 Mar 11:40 UTC contract
Fri 05 Mar 18:00 UTC DORA initial
Mon 08 Mar 09:00 UTC GDPR
Mon 08 Mar 16:00 UTC NYDFS
Thu 11 Mar SEC Form 8-K
```

</details>

### What this leaves out

- **Whether to notify at all.** GDPR excludes breaches unlikely to put people at risk. NYDFS covers three listed kinds of incident.
- **Ransom payments.** NYDFS 500.17(c) asks for a separate notice within 24 hours of an extortion payment.
- **People as well as authorities.** GDPR Article 34 may require telling the people affected, when the risk to them is high.
- **DORA weekends.** A DORA deadline on a weekend or bank holiday may move to noon on the next working day. That does not cover the initial notice or intermediate report of banks and several other groups.
- **Exceptions.** The US Attorney General can delay an SEC disclosure for national security or public safety. Many foreign companies use a different form.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Starting every clock at the first alert | Dates look precise and are wrong, and real triggers go unrecorded | Give each rule its own trigger and its own decider |
| Waiting for the root cause before telling the customer | The customer loses hours it needed | Send confirmed facts and list the unknowns |
| Writing "Friday 16:00" without a zone | Two offices work to different deadlines | Store UTC and show local time beside it |
| Adding business days as if they were hours | A filing lands a day late | Count the days one by one on the right calendar |
| Using a proposed limit because it is longer | The notice is late under the law in force | Use the text in force and list proposals separately |

## Field case

### A closed support ticket starts the clock three weeks early

A supplier sends appointment reminders for US physiotherapy clinics. Under the US health privacy law HIPAA it is a **business associate**, a company handling health information for a provider. On 12 January 2027 a support employee sees that 640 reminders went to the wrong patients. She fixes the template and closes the ticket.

On 5 February the privacy officer finds the ticket and records "discovered 5 February". Counsel treats the event as a breach of unsecured health information.

Under [45 CFR 164.410](https://www.ecfr.gov/current/title-45/section-164.410), a breach is discovered on the first day the business associate knows of it, or would have known with reasonable diligence. Knowledge held by any employee or agent counts, except the person who committed the breach. Notice to the clinics is due without unreasonable delay and no later than 60 calendar days after discovery.

Count both dates, using calendar days.

- 12 January + 30 days = 11 February. + 30 more = **Saturday 13 March**.
- 5 February + 30 days = 7 March. + 30 more = **Tuesday 6 April**.

Give counsel both dates and work to the earlier one. The rule says nothing about moving a weekend date to Monday.

**Read the contract next.** It requires notice to the clinics within five calendar days of discovery. It is now 5 February. What should happen today?

<details>
<summary>Decide what to send</summary>

Five days from 12 January was 17 January, so the contract date has probably passed. Tell the clinics today, once counsel has approved the wording. Send the date, the affected patients, the kind of information shown, the fix and the open questions through an approved channel. Keep the ticket exactly as it is and record both dates with their reasons.

</details>

## Practice

### 1. Basic · Move the classification

The EU insurer still becomes aware on Friday at 09:00 UTC, but classifies the incident as major on Saturday at 07:00 UTC. When is the DORA initial notice due? Use the plain count and ignore any weekend relief.

<details>
<summary>Check your answer</summary>

Four hours from classification is Saturday 11:00. Twenty-four hours from awareness is Saturday 09:00. Classification came within 24 hours of awareness, so the earlier limit wins. The notice is due at 09:00 UTC.

</details>

### 2. Intermediate · Build the clock sheet

1. Make a table with these columns: rule, who notifies whom, trigger time in UTC, who decided it, deadline and source.
2. Fill a row for GDPR and a row for SEC Item 1.05. You tell the customer on Wednesday 7 April 2027 at 23:00 UTC and it is aware at once. It determines materiality on Friday 9 April at 18:00 UTC. Assume no holidays.
3. What should the SEC row say on Thursday at 01:00 UTC? The sheet passes if every trigger names who decided it.

<details>
<summary>Check your work</summary>

GDPR runs to Saturday 10 April at 23:00 UTC. The SEC count starts after Friday, so Monday is one and Thursday 15 April is four.

On Thursday nobody has decided materiality yet, so write "not determined" in the SEC row and name who will decide. A date counted from your notice would be wrong.

If your GDPR date is Tuesday or Wednesday, you skipped the weekend. Those 72 hours include it.

</details>

### 3. Advanced · Count across a clock change and a holiday

Allow 45 to 60 minutes. Use only the Python standard library.

Corvane Brokerage has the same mix as Varnholt: an EU firm, a New York licence and shares listed in the United States. The weekend is an awkward one. New York puts its clocks back on Sunday 7 November 2027, and Thursday 11 November is Veterans Day, a US federal holiday.

You confirm an incident on Friday 5 November at 13:00 UTC. Corvane is aware at 14:10 UTC. A New York determination was made at 20:00 UTC, but nobody wrote down who made it.

The starter uses the pieces explained above and three more.

| Code | What it means |
| --- | --- |
| `{date(2027, 11, 11)}` | A set, a collection you can ask "is this day in here?" |
| `-4 if summer else -5` | Choose between two values on one line |
| `None` | No value. Here it means that nobody has decided the trigger yet |

Copy this starter into a new file.

```python
from datetime import date, datetime, timedelta, timezone

UTC = timezone.utc
HOLIDAYS = {date(2027, 11, 11)}  # Veterans Day


def new_york(moment):
    """New York clocks go back on 7 November 2027 at 06:00 UTC."""
    summer = moment < datetime(2027, 11, 7, 6, tzinfo=UTC)
    return moment.astimezone(timezone(timedelta(hours=-4 if summer else -5)))


def utc(day, hour, minute=0):
    return datetime(2027, 11, day, hour, minute, tzinfo=UTC)


AWARE = utc(5, 14, 10)
# rule: who decides the trigger, when it was decided, when the source was checked
ROWS = {
    "contract": ("your incident lead", utc(5, 13), date(2027, 10, 1)),
    "GDPR": ("privacy officer", AWARE, date(2027, 10, 1)),
    "NYDFS": ("", utc(5, 20), date(2027, 10, 1)),
    "DORA initial": ("compliance lead", None, date(2027, 10, 1)),
    "SEC": ("disclosure committee", None, date(2027, 6, 1)),
}
```

1. Write `deadline(rule, trigger)`. It returns a UTC moment, a date for the SEC, or `None` while nobody has decided.
2. Write `sheet(rows, now)`. It returns the lines, earliest first with undecided rows last, and a to-do list. A row needs work if its trigger has no named decider, or its source was checked more than 90 days ago.
3. Print the sheet for Friday at 21:00 UTC. Predict the to-do list first.
4. Print it again for Monday at 18:30 UTC. Add these facts: the security chief made the New York determination, the incident was classified as major on Saturday at 11:00 UTC, and it was found material on Monday at 18:00 UTC. Someone rechecked the SEC source on 5 November.
5. A colleague adds 72 hours to "Friday 16:00" on a New York wall clock and gets Monday 16:00. Is that safe?

Hand in the program, both sheets and one sentence for question 5.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the starter. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `for rule, (decider, trigger, checked) in rows.items()` | Take each rule with its three values, and give every value a name |
| `isinstance(due, datetime)` | True when the deadline has a clock time. The SEC deadline is only a day |
| `due.isoformat()` | The time as text, such as `2027-11-08T14:10:00+00:00`. In UTC, sorting this text also sorts the times |
| `lines.append((0, ..., text))` | Store the text with two sorting keys. Rows that start with 0 come before undecided rows, which start with 1 |
| `[text for *_, text in sorted(lines)]` | Sort the rows, then keep only the last part of each. `*_` collects the parts you do not need |
| `(now.date() - checked).days` | The number of days between two dates |
| `ROWS \| {...}` | A copy of `ROWS` in which the second dictionary replaces matching entries |
| `print(a, *lines, sep="\n  ")` | Print each item of `lines` separately, with a new line and two spaces between them |

```python
def deadline(rule, trigger):
    if trigger is None:
        return None
    if rule == "SEC":
        day, counted = new_york(trigger).date(), 0
        while counted < 4:
            day += timedelta(days=1)
            counted += day.weekday() < 5 and day not in HOLIDAYS
        return day
    if rule == "DORA initial":
        after, cap = trigger + timedelta(hours=4), AWARE + timedelta(hours=24)
        return after if trigger > cap else min(after, cap)
    return trigger + timedelta(hours=4 if rule == "contract" else 72)


def sheet(rows, now):
    lines, todo = [], []
    for rule, (decider, trigger, checked) in rows.items():
        due = deadline(rule, trigger)
        if due is None:
            lines.append((1, "", f"{rule}: not determined, {decider} decides"))
        elif isinstance(due, datetime):
            lines.append((0, due.isoformat(), f"{rule}: {due:%a %d %b %H:%M} UTC, "
                          f"{new_york(due):%a %H:%M} New York"))
        else:
            lines.append((0, due.isoformat(), f"{rule}: {due:%a %d %b}, filing day"))
        if trigger and not decider:
            todo.append(f"{rule}: name who decided")
        if (now.date() - checked).days > 90:
            todo.append(f"{rule}: source last checked {checked}")
    return [text for *_, text in sorted(lines)], todo


monday = ROWS | {
    "NYDFS": ("security chief", utc(5, 20), date(2027, 10, 1)),
    "DORA initial": ("compliance lead", utc(6, 11), date(2027, 10, 1)),
    "SEC": ("disclosure committee", utc(8, 18), date(2027, 11, 5)),
}
for now, rows in [(utc(5, 21), ROWS), (utc(8, 18, 30), monday)]:
    lines, todo = sheet(rows, now)
    print(f"{now:%a %H:%M} UTC", *lines, sep="\n  ")
    print("  to do:", todo)

assert deadline("DORA initial", utc(6, 15)) == utc(6, 19)  # classified late
```

```text
Fri 21:00 UTC
  contract: Fri 05 Nov 17:00 UTC, Fri 13:00 New York
  GDPR: Mon 08 Nov 14:10 UTC, Mon 09:10 New York
  NYDFS: Mon 08 Nov 20:00 UTC, Mon 15:00 New York
  DORA initial: not determined, compliance lead decides
  SEC: not determined, disclosure committee decides
  to do: ['NYDFS: name who decided', 'SEC: source last checked 2027-06-01']
Mon 18:30 UTC
  contract: Fri 05 Nov 17:00 UTC, Fri 13:00 New York
  DORA initial: Sat 06 Nov 14:10 UTC, Sat 10:10 New York
  GDPR: Mon 08 Nov 14:10 UTC, Mon 09:10 New York
  NYDFS: Mon 08 Nov 20:00 UTC, Mon 15:00 New York
  SEC: Mon 15 Nov, filing day
  to do: []
```

Check these four points.

- **DORA.** Saturday 11:00 + 4 hours is 15:00 UTC. Awareness + 24 hours is 14:10 UTC, so 14:10 wins. Weekend relief may apply to some firms. The compliance lead decides that.
- **SEC.** Tuesday 9 is day one and Wednesday 10 is day two. Thursday 11 is a holiday. Friday 12 is day three and Monday 15 is day four. The 17:30 cutoff in New York is again 22:30 UTC, because the clocks have gone back.
- **The wall clock is unsafe.** Friday 16:00 in New York is 20:00 UTC. Adding 72 real hours gives Monday 20:00 UTC, which is now 15:00 in New York. The colleague’s 16:00 is one hour late, because that weekend has an extra hour.
- **An undecided row stays visible.** It has no date, and it has a person.

A reviewer would ask what happens in other years. The function `new_york` knows one clock change only. In production use Python’s [`zoneinfo`](https://docs.python.org/3/library/zoneinfo.html). Its guide notes that Windows usually needs the separate `tzdata` package.

</details>

## Quiz

1. A company becomes aware of an incident on Monday at 08:00 and classifies it as major at 20:00. The limit is 4 hours from classification and no later than 24 hours from awareness. When is the notice due?
   - A. Tuesday at 08:00
   - B. Monday at 12:00
   - C. Tuesday at 00:00

2. A listed company determines on a Sunday that an incident is material. The four business day period begins on, and includes, the next business day. No holidays fall that week. What is the last day?
   - A. Thursday
   - B. Friday
   - C. Wednesday

3. Your monitoring confirms that a customer’s data was exposed. Who decides when the customer’s regulatory clock started?
   - A. Your incident lead, because your alert came before anything else
   - B. The customer’s legal team, using the times you recorded
   - C. The regulator, once it has received and read the notice

<details>
<summary>Answers and explanations</summary>

1. **C** — Four hours after 20:00 is midnight at the start of Tuesday. That is earlier than 08:00 on Tuesday, so it applies.
2. **A** — Monday counts as day one, so Thursday is day four. Starting the count on Tuesday would give Friday, one day late.
3. **B** — The customer’s lawyers apply the rule to the facts. Your accurate times are the facts they need.

</details>

## Interview

Take three minutes. At 02:00 you confirm that a customer’s records were exposed. Your manager wants to wait for the root cause. Score one point for each item.

- Tell the customer now, separating known from unknown facts.
- Record detection, confirmation and notice times with a time zone.
- Explain that the customer’s notices may have different triggers.
- Leave scope and clock starts to the customer’s legal team.

## Handoff

Give the customer’s incident lead and counsel the timeline and clock sheet. Before go-live, agree who receives your first notice at night and test that contact. Name who rechecks each rule’s source every quarter.

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 90 minutes.

### In the field

**The first clock is usually yours.** Read the contract for three things before launch: the trigger word, the number of hours and the contact. "After becoming aware" and "after confirming" can be hours apart. Ask the contract owner which one was meant.

**One incident has many clocks, each in its own state.**

```mermaid
stateDiagram-v2
    [*] --> MayApply
    MayApply --> RuledOut: counsel records why
    MayApply --> Waiting: rule applies
    Waiting --> Running: trigger decided
    Running --> Sent: notice delivered
    Running --> LateSent: limit passed
    Sent --> Running: next report falls due
    Sent --> Closed: nothing more owed
    LateSent --> Closed: reasons recorded
    RuledOut --> [*]
    Closed --> [*]
```

A rule starts as one that may apply. Counsel either rules it out, with a reason, or accepts it. An accepted rule waits for its trigger. Once the trigger is decided the clock runs until the notice is sent. A sent notice may start the next report, as DORA’s does. A late notice is still sent, with reasons. GDPR Article 33 requires those reasons.

**Rules move, so store the version.** Here is what was moving when this lesson was checked on 25 December 2026.

| Rule | In force today | Proposed or changing |
| --- | --- | --- |
| GDPR Article 33 | 72 hours, unless a risk to people is unlikely | The Council of the EU, where the member states' governments sit, agreed a [negotiating position](https://data.consilium.europa.eu/doc/document/ST-14756-2026-INIT/en/pdf) on 21 October 2026. It has 96 hours, only for breaches likely to cause a high risk. It is not law. The European Parliament must agree too, and its [file](https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025/0360%28COD%29) still says "awaiting committee decision" |
| DORA initial notice | 4 hours and 24 hours, as above | The same Council text changes the route by which reports are sent. It does not touch these limits |
| HIPAA, 45 CFR 164.410 | 60 calendar days at most | A [Privacy Rule change](https://www.federalregister.gov/documents/2026/11/19/2026-23429/hipaa-privacy-rule-changes-to-support-coordinated-care-and-individual-engagement-and-reduce) takes effect on 19 January 2027, must be followed from 19 July 2027 and leaves this section alone. A [January 2025 proposal](https://www.federalregister.gov/documents/2025/01/06/2024-30983/hipaa-security-rule-to-strengthen-the-cybersecurity-of-electronic-protected-health-information) would add a separate 24-hour notice when a business associate activates its contingency plan. It is not final |
| SEC Item 1.05 | 4 business days | A Federal Register search found no proposed rule that changes it. In April 2026 [banking and securities groups](https://bpi.com/wp-content/uploads/2026/04/Joint-Financial-Trades-Reg-S-K-Cyber-Comment-Letter-4.10.26.pdf) asked the SEC to withdraw it. A request changes nothing |

A proposal never moves a deadline. Until it is adopted and applies, 72 hours remains the law for GDPR.

**Tools.** Incident tools such as PagerDuty keep a timeline. PagerDuty’s public [response guide](https://docs.pagerduty.com/ops-guides/incident-response-guide/different-roles) also gives one person the role of scribe, whose job is to write down what happens. The notices themselves go through each authority’s own form or portal, and the customer holds those accounts. Check before launch that someone can still sign in.

**Where the simple version breaks.**

- **Awareness can be argued.** A controller is in principle aware once the processor informs it. The real case below shows an exception.
- **Extra time is not yours to spend.** The EU counting rules in the worked example may add an hour or more. Plan with the plain count, and use the rest only when counsel confirms it.
- **Other countries have their own rules.** Never carry a number from this lesson to a customer elsewhere. Ask counsel for that country’s text.

### A real case

In December 2020 the Irish Data Protection Commission [fined Twitter International Company €450,000](https://www.dataprotection.ie/en/news-media/press-releases/data-protection-commission-announces-decision-twitter-inquiry). It found that a breach had been notified late and poorly documented. The [full decision](https://www.edpb.europa.eu/system/files_en?file=decisions/final_decision_-_in-19-1-1_9.12.2020.pdf) reads like this lesson’s timeline.

The Irish company was the controller. Its US parent, Twitter, Inc., was the processor. A bug could make a protected account public when its owner changed an email address on Android. A report about it reached a contractor on 26 December 2018. On 3 January 2019 the parent’s legal team judged that it might be a personal data breach and asked for an incident to be opened. The process said to add the data protection officer to the ticket. That step was missed. The officer heard about it on 7 January, during a weekly meeting. The company notified the regulator on 8 January at 18:08 GMT.

The company argued that its clock started on 7 January, so it was well inside 72 hours. The regulator disagreed. It held that the controller ought to have been aware by 3 January at the latest, because its own arrangement with the processor had failed. From that date the notice was late.

Take two things from it. "The customer is aware when we tell them" is the usual rule, and a broken handover does not reliably stop the clock. And one missing name on a ticket was enough to break the handover, so test that step in a drill.

### Project task

Build a clock sheet tool for a fictional payments firm, Ingleholt Payments. Allow 75 to 90 minutes. You need Python and a text editor. It prepares you for [CAP-04](../CAP-04/README.md), where you support software in a customer’s own environment.

These pieces of Python cover the parts that this lesson has not used yet.

| Code | What it means |
| --- | --- |
| `json.loads(Path("rules.json").read_text())` | Read a JSON file into lists and dictionaries. Load the tools with `import json` and `from pathlib import Path` |
| `datetime.fromisoformat("2027-03-05T10:00+01:00")` | Turn text into a moment. Without an offset, its `tzinfo` is `None`, so you can refuse it |
| `hashlib.sha256(Path("events.json").read_bytes()).hexdigest()[:12]` | The first 12 characters of the file’s digest. Load it with `import hashlib` |
| `sys.exit("refused: add an offset")` | Print a message and stop with exit code 1, which means failure. Load it with `import sys` |

1. **Build the basic version.** Put rules in `rules.json`. Each has an ID, a number of hours, a trigger name, who decides it, a source link, a checked date and a status. Put events in `events.json`. Each has a trigger name, a time with its offset and who reported it. Print the deadlines in UTC, earliest first, with undecided rules last.
   **Check.** Enter awareness as `2027-03-05T10:00+01:00` with a 72-hour rule. The tool prints Monday 8 March, 09:00 UTC. Remove the offset and it refuses with a clear message.
2. **Extend it with corrections.** Events are only ever added. If a later event has the same trigger name, use the later one and list the earlier one as superseded.
   **Check.** Add a second awareness event from counsel at `2027-03-05T08:50+01:00`. The deadline moves to Monday 07:50 UTC, and the old time still appears with the name of the person who gave it.
3. **Harden it.** Skip any rule whose status is not "in force" and list it separately. Print a digest of `events.json`, a short value that changes when any character changes ([OPS-02](../OPS-02/README.md) introduces digests). Write three automated tests with `unittest`, which [ENG-05](../ENG-05/README.md#practice) teaches: a missing offset, an undecided trigger and a proposed rule. Then hold the 15-minute drill below.
   **Check.** Adding a proposed 96-hour rule leaves every deadline unchanged. Editing one old event changes the digest. After the drill, your sheet matches the result under the table.

**The drill.** Start with `[]`, an empty list, in `events.json` and two rules in force: 72 hours from awareness, decided by the privacy lead, and 4 hours from classification, decided by the compliance lead. Keep the proposed 96-hour rule in the file. Ask a friend to read these lines aloud, one every two minutes, and to answer only what you ask.

| Your friend reads | Your friend knows, if asked |
| --- | --- |
| "Friday 12 March 2027. The alert fired at 09:20." | Ilse saw it. The time is UTC |
| "Ilse confirmed the leak at 10:05, Dublin time." | Dublin is on UTC in early March |
| "The privacy lead was aware at 11:30." | His name is Radek. He is in Warsaw, one hour ahead of UTC |
| "Correction. Radek was aware at 11:10. The call log shows it." | Counsel read the log. It uses Warsaw time |
| "This might be a major incident." | Nobody has classified it |

The 72-hour rule is due on Monday 15 March at 10:10 UTC, reported by counsel. The time from Radek, 10:30 UTC on Friday, is listed as superseded. The 4-hour rule says "not determined" and names the compliance lead. Every event has a time, a zone and a name. If you recorded a classification, you decided something that nobody told you.

### Keep learning

- [EDPB guide to data breaches for small businesses](https://www.edpb.europa.eu/sme-data-protection-guide/data-breaches_en). Plain explanations of awareness, risk and phased notices under GDPR. Suits a Basic reader.
- [EDPB Guidelines 9/2022](https://www.edpb.europa.eu/system/files/documents/2023-04/edpb_guidelines_202209_personal_data_breach_notification_v2.0_en.pdf). Read section II on when a controller becomes aware, with examples. Suits an Intermediate reader.
- [PagerDuty on incident roles](https://docs.pagerduty.com/ops-guides/incident-response-guide/different-roles). Look at what the scribe does, and why the person leading the incident should not do it as well. Suits an Intermediate reader.
- [NIST SP 800-61 Revision 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final), April 2025. How incident response fits into wider risk management. Suits an Advanced reader.

## Sources

All were read on 25 December 2026.

- [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) Article 33 gives the 72-hour limit, phased information and the processor’s duty. Article 34 covers telling people.
- [EDPB Guidelines 9/2022](https://www.edpb.europa.eu/system/files/documents/2023-04/edpb_guidelines_202209_personal_data_breach_notification_v2.0_en.pdf) explain awareness, which in principle comes once the processor informs the controller.
- [Regulation 1182/71](https://eur-lex.europa.eu/eli/reg/1971/1182/oj) sets the EU rules for counting time. Article 3 covers periods in hours, weekends and the two working days.
- [Delegated Regulation 2025/301](https://eur-lex.europa.eu/eli/reg_del/2025/301/oj/eng) Article 5 sets the DORA limits, the later reports and the weekend rule.
- [23 NYCRR 500.17](https://www.law.cornell.edu/regulations/new-york/23-NYCRR-500.17) gives the NYDFS limit and the notice of an extortion payment in Cornell’s copy of the code. It matches the [department’s 2023 amendment](https://www.dfs.ny.gov/system/files/documents/2023/10/rf_fs_2amend23NYCRR500_text_20231101.pdf), which lists the three kinds of incident.
- [SEC Form 8-K](https://www.sec.gov/files/form8-k.pdf) sets the day count in General Instruction B.1 and the trigger and delay in Item 1.05. The [2023 final rule](https://www.federalregister.gov/documents/2023/08/04/2023-16194/cybersecurity-risk-management-strategy-governance-and-incident-disclosure) introduced the item.
- [17 CFR 232.13](https://www.law.cornell.edu/cfr/text/17/232.13) sets the 17:30 Eastern cutoff. [17 CFR 240.0-2](https://www.law.cornell.edu/cfr/text/17/240.0-2) says the Commission is closed on federal holidays, and [5 U.S.C. 6103](https://www.law.cornell.edu/uscode/text/5/6103) lists Veterans Day.
- [45 CFR 164.410](https://www.ecfr.gov/current/title-45/section-164.410) covers discovery and the 60-day limit.
- [Council document 14756/26](https://data.consilium.europa.eu/doc/document/ST-14756-2026-INIT/en/pdf) contains the proposed 96-hour limit and the proposed change to DORA’s reporting route.
- [Irish Data Protection Commission, Twitter decision](https://www.edpb.europa.eu/system/files_en?file=decisions/final_decision_-_in-19-1-1_9.12.2020.pdf), 9 December 2020, is the source for the real case.

---

[← Security questionnaires and review meetings](../REG-03/README.md) · [Regulated delivery](../../topics/REG.md) · [Residency and support access →](../REG-05/README.md)
