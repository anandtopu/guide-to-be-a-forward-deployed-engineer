# REG-04 · Incident notification clocks

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 4 of 6

**35 minutes** · Field exercise · Python 3.10+ for the example · Builds on [REG-01](../REG-01/README.md), [OPS-06](../OPS-06/README.md)

**Goal.** Build a timeline from detection to notice for several regimes, find the earliest deadline and name who decides that each clock has started.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **notification clock** is a time limit for telling a regulator, a customer or affected people about an incident. Its **trigger** is the event that starts it. Two rules that both say 72 hours can start on different days, as a 14-day return period may run from order or delivery.

Four triggers matter here.

- **Detection.** A tool or person first notices something.
- **Awareness.** An organization is reasonably sure an incident happened, even if the cause is unknown.
- **Classification.** It decides how serious the incident is under a rule.
- **Determination.** It reaches a formal conclusion, such as “this matters to investors”.

The customer’s legal and compliance teams decide which rules apply and when each clock started. This lesson gives no legal advice. Your job is to record accurate times, pass on facts quickly and get the arithmetic right.

## Scenario

A fictional US insurance group stores claim documents in your service. It owns an EU insurer and a licensed New York company, and its shares trade in the United States. In March 2027 a misconfigured link exposes claim files. All times are UTC.

- **Fri 5 March, 06:10** Your alert fires.
- **Fri 07:40** You confirm that a stranger downloaded files.
- **Fri 09:00** You tell the customer. Its privacy lead agrees that personal data was exposed.
- **Fri 14:00** The EU insurer’s compliance lead classifies the incident as major.
- **Fri 16:00** The New York company’s security chief determines that a cybersecurity incident occurred.
- **Sat 15:00** The group’s disclosure committee determines that it is **material**, meaning important to investors.

### How it works

GDPR is the EU data protection law and DORA covers technology risk in EU finance. NYDFS regulates finance in New York and the SEC regulates US securities markets. The table was checked against the texts under Sources in December 2026.

| Rule | Who tells whom | Trigger | Outer limit |
| --- | --- | --- | --- |
| GDPR Article 33 | Controller to data protection authority | Awareness of the personal data breach | 72 hours, where feasible |
| DORA initial notification | Financial entity to its competent authority | Classification as major, and awareness | 4 hours from classification and no later than 24 hours from awareness |
| NYDFS 500.17(a) | Covered entity to the superintendent | Determination that a cybersecurity incident occurred, including at an affiliate or service provider | 72 hours |
| SEC Form 8-K Item 1.05 | US-listed company to the public | Determination that the incident is material | 4 business days |

A **controller** decides why and how personal data is used. You are a **processor**, acting on its behalf. Article 33 tells you to notify the controller without undue delay. Your contract usually sets a number, here four hours after you confirm an incident.

Each limit is a last moment, and the first three rules ask for earlier notice where possible. The SEC form wants the materiality decision without unreasonable delay, so a team cannot postpone the meeting to gain time.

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

Your 09:00 message starts the GDPR clock and the 24-hour part of the DORA limit. The customer’s later decisions start the others.

## Worked example

1. **Contract.** You confirmed at 07:40, so the limit is 11:40. The 09:00 notice was in time.
2. **DORA.** Classification at 14:00 plus four hours is Friday 18:00. Awareness at 09:00 plus 24 hours is Saturday 09:00. The earlier applies, so the first regulator deadline is **Friday 18:00**.
3. **GDPR.** Awareness at 09:00 plus 72 hours is Monday 09:00. Saturday and Sunday count.
4. **NYDFS.** Determination at 16:00 plus 72 hours is Monday 16:00, seven hours after GDPR because the trigger differs.
5. **SEC.** The determination falls on a Saturday. The form says the period then begins on, and includes, the next business day. Monday is day one and **Thursday 11 March** is day four.

Rolling forward to Monday and then adding four business days would give Friday, one day late. A determination on the Friday before gives the same Thursday.

If the insurer first classifies the incident as major more than 24 hours after awareness, the DORA limit is four hours from classification.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py REG-04`.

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
- **Later notices.** DORA requires further reports. GDPR may require telling the people affected.
- **Weekends and cutoffs.** A DORA deadline on a weekend or bank holiday may move to noon on the next working day, though not for banks’ initial notices or those of several other groups. An SEC filing begun after 17:30 Eastern counts as the next business day.
- **Exceptions.** The US Attorney General can delay an SEC disclosure for national security or public safety. Many foreign companies use a different form.

Rules change. The EU Council’s October 2026 negotiating position has a 96-hour GDPR limit for high-risk breaches only. It is a proposal, and 72 hours remains the law. Store each rule with its source and the date you checked it.

## Field case

### A closed support ticket starts the clock three weeks early

A supplier sends appointment reminders for US physiotherapy clinics. Under the US health privacy law HIPAA it is a **business associate**, a company handling health information for a provider. On 12 January 2027 a support employee sees that 640 reminders went to the wrong patients. She fixes the template and closes the ticket.

On 5 February the privacy officer finds the ticket and records “discovered 5 February”. Counsel treats the event as a breach of unsecured health information.

A breach is discovered on the first day the business associate knows of it, or would have known with reasonable diligence. Knowledge held by any employee or agent counts, except the person who committed the breach. Notice to the clinics is due without unreasonable delay and no later than 60 calendar days after discovery.

Day 60 is Saturday 13 March counted from the ticket and Tuesday 6 April counted from the privacy officer. Give counsel both dates and work to the earlier one. The rule does not move a weekend date to Monday.

**Read the contract next.** It requires notice to the clinics within five calendar days of discovery. It is now 5 February. What should happen today?

<details>
<summary>Decide what to send</summary>

Five days from 12 January was 17 January, so the contract date has probably passed. Tell the clinics today, once counsel has approved the wording. Send the date, the affected patients, the kind of information shown, the fix and the open questions through an approved channel. Keep the ticket exactly as it is and record both dates with their reasons.

</details>

## Practice

### 1. Move the classification

The EU insurer still becomes aware on Friday at 09:00, but classifies the incident as major on Saturday at 07:00. When is the DORA initial notice due, ignoring any weekend relief?

<details>
<summary>Check your answer</summary>

Four hours from classification is Saturday 11:00. Twenty-four hours from awareness is Saturday 09:00. Classification came within 24 hours of awareness, so the earlier limit wins. The notice is due at 09:00.

</details>

### 2. Build the clock sheet

1. Make a table with these columns: rule, who notifies whom, trigger time in UTC, who decided it, deadline and source.
2. Fill a row for GDPR and a row for SEC Item 1.05. You tell the customer on Wednesday 7 April 2027 at 23:00 UTC and it is aware at once. It determines materiality on Friday 9 April at 18:00 UTC. Assume no holidays.
3. What should the SEC row say on Thursday at 01:00 UTC? The sheet passes if every trigger names who decided it.

<details>
<summary>Check your work</summary>

GDPR runs to Saturday 10 April at 23:00 UTC. The SEC count starts after Friday, so Monday is one and Thursday 15 April is four.

On Thursday nobody has decided materiality yet, so write “not determined” in the SEC row and name who will decide. A date counted from your notice would be wrong.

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

## Sources

- [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) Article 33 gives the 72-hour limit and the processor’s duty.
- [EDPB Guidelines 9/2022](https://www.edpb.europa.eu/system/files/documents/2023-04/edpb_guidelines_202209_personal_data_breach_notification_v2.0_en.pdf) explain awareness, which in principle comes once the processor informs the controller.
- [Delegated Regulation 2025/301](https://eur-lex.europa.eu/eli/reg_del/2025/301/oj/eng) Article 5 sets the DORA limits and weekend rule.
- [23 NYCRR 500.17](https://www.law.cornell.edu/regulations/new-york/23-NYCRR-500.17) gives the NYDFS limit in Cornell’s copy of the code. It matches the [department’s 2023 amendment](https://www.dfs.ny.gov/system/files/documents/2023/10/rf_fs_2amend23NYCRR500_text_20231101.pdf), which lists the three kinds of incident.
- [SEC Form 8-K](https://www.sec.gov/files/form8-k.pdf) sets the day count in General Instruction B.1 and the trigger and delay in Item 1.05.
- [17 CFR 232.13](https://www.law.cornell.edu/cfr/text/17/232.13) sets the 17:30 Eastern cutoff.
- [45 CFR 164.410](https://www.ecfr.gov/current/title-45/section-164.410) covers discovery and the 60-day limit.
- [Council document 14756/26](https://data.consilium.europa.eu/doc/document/ST-14756-2026-INIT/en/pdf) contains the proposed 96-hour limit.

---

[← Security questionnaires and review meetings](../REG-03/README.md) · [Regulated delivery](../../topics/REG.md) · [Residency and support access →](../REG-05/README.md)
