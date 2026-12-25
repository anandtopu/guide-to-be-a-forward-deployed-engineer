# REG-01 · From a requirement to a control and evidence

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 1 of 6

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [SEC-05](../SEC-05/README.md), [SEC-06](../SEC-06/README.md)

**Goal.** Turn one written requirement into a control, a test and a dated record, then find the period that has no evidence.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **requirement** says what must be true. A **control** is the action a person or program takes to make it true. **Evidence** is a dated record that lets someone else check the control ran.

Picture a café with a rule that milk stays below 5 degrees. The rule is the requirement. Reading the fridge thermometer at opening and closing is the control. The sheet with a time, a temperature and initials is the evidence. If Thursday’s row is blank, the milk may have been fine. Nobody can show it.

Many gaps look like that blank row. The customer’s compliance and legal teams decide which rules apply. You build controls that leave a record and say plainly when one is missing.

## Scenario

A water utility uses your pump scheduling tool. Ana, the compliance lead, sends one clause from the utility’s own security policy.

> Administrator access to the scheduling system is reviewed at least once every quarter by a person who does not hold that access.

An auditor arrives in January 2027 to look at the four quarters of 2026. Ana asks you for “the evidence that we comply”.

### How it works

Split the sentence into parts that can each pass or fail. This clause has three.

| Part of the clause | Control | Test | Evidence |
| --- | --- | --- | --- |
| Every quarter | A scheduled review with a named owner | Is there one dated review in each quarter? | Review record with its date |
| Administrator access | Export every administrator account, then review the export | Do the reviewed accounts match the full export? | The export and a decision for each account |
| Reviewer without that access | Assign a reviewer outside the administrator group | Is the reviewer on that day’s administrator list? | Reviewer name and the list |

The full set of things a control should cover is its **population**. A review of only the accounts someone remembered can miss the risky one.

An assessor can learn about a control in three ways. They can **examine** a record, **interview** the person who does the work, or **test** the control by running it and comparing the result with what should happen. A policy document supports only the claim that somebody intended to do the work.

```mermaid
flowchart TD
    R[Requirement] --> C[Control with an owner]
    C --> E[Dated record]
    E --> T{Covers period and population?}
    T -->|Yes| S[Supported]
    T -->|No| G[Record a gap]
    G --> F[Owner, fix and due date]
    F --> C
```

If the record covers the right period and the full population, the claim is supported. Otherwise you log a gap with an owner and a date, and the fix changes the next run.

## Worked example

Omar and Lena hold administrator access. Read each quarter’s record.

1. **Q1.** Ines reviewed 12 of 12 accounts on 18 March. She is not an administrator. All parts pass.
2. **Q2.** Omar reviewed 12 of 12 accounts on 24 June. He reviewed a list that includes himself, so the independence part fails.
3. **Q3.** The folder holds a calendar invitation. That shows a plan. There is no review.
4. **Q4.** Ines reviewed 12 accounts on 9 December. The system export from that day lists 15. Three accounts were created in November and never reached her spreadsheet.

One quarter out of four is supported. The others need different fixes. Q2 needs another reviewer. Q3 needs an owner and a reminder that escalates. Q4 needs the review to start from a fresh export.

Ana asks whether Ines can review the accounts today, 5 January, and file it under Q3. A review done today is evidence about today. Date it 5 January, state that it follows a missed quarter and attach it to the gap. Putting a September date on it would turn a missed control into a false record.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py REG-01`.

<!-- run-example -->
```python
from datetime import date

ADMINS = {"Omar", "Lena"}
ALL_12 = {f"a{n}" for n in range(1, 13)}
ALL_15 = {f"a{n}" for n in range(1, 16)}
# quarter: (review date, reviewer, accounts in the system, accounts reviewed)
records = {
    "Q1": (date(2026, 3, 18), "Ines", ALL_12, ALL_12),
    "Q2": (date(2026, 6, 24), "Omar", ALL_12, ALL_12),
    "Q3": None,
    "Q4": (date(2026, 12, 9), "Ines", ALL_15, ALL_12),
}

def findings(quarter, record):
    if record is None:
        return ["no evidence"]
    day, reviewer, population, reviewed = record
    found = []
    if day.year != 2026 or f"Q{(day.month - 1) // 3 + 1}" != quarter:
        found.append(f"dated {day}, outside {quarter}")
    if reviewer in ADMINS:
        found.append(f"{reviewer} holds the access under review")
    if population - reviewed:
        found.append(f"{len(population - reviewed)} accounts not reviewed")
    return found

for quarter, record in records.items():
    print(quarter, "; ".join(findings(quarter, record)) or "supported")

assert findings("Q1", records["Q1"]) == []
late = (date(2027, 1, 5), "Ines", ALL_15, ALL_15)
assert findings("Q3", late) == ["dated 2027-01-05, outside Q3"]
```

```text
Q1 supported
Q2 Omar holds the access under review
Q3 no evidence
Q4 3 accounts not reviewed
```

</details>

## Field case

### A screenshot shows the setting and misses nine machines

A car rental company must lock call center screens after 15 idle minutes, because agents see driving licence details. Its desktop team sends a screenshot of the central setting. It reads “15 minutes, enabled”.

The screenshot has no date and shows one group of machines. You ask for an export of every machine with its effective timeout, and a live check on one machine from each group.

| Group | Machines | Timeout |
| --- | --- | --- |
| Standard desks | 231 | 15 minutes |
| Floor displays | 9 | 60 minutes |

The setting is real and it covers 231 of 240 machines. Someone moved nine wall displays into a separate group so they would stop going dark.

**The desktop manager pushes back.** The nine displays show queue lengths and no customer details. A 15-minute lock would blank them during a shift. Should you report the control as met, change the timeout or do something else?

<details>
<summary>Choose what to record</summary>

Record an **exception**, a written and approved departure from the requirement. State the nine machines, the reason, who accepted the risk and the date it expires. Add what reduces the risk, such as a display account that can open only the queue screen. Then test that claim by trying to open a customer record from one display.

If the test opens a record, the reason for the exception is gone. Lock the machines until the account is restricted. The customer’s compliance owner decides whether the exception is acceptable. You supply the count and the test result.

</details>

## Practice

### 1. Name the missing part

A vendor manager says “We review supplier contracts every year. Here is the procedure, and Priya will confirm she does it.” Which of examine, interview and test are on offer, and what would you ask for next?

<details>
<summary>Check your answer</summary>

You can examine a procedure and interview Priya. Neither shows that this year’s review covered every supplier. Ask for the supplier list on the review date and the dated decision for each one. Then pick two suppliers yourself and trace them from the list to a decision.

</details>

### 2. Judge a restore control

The utility has a second clause. “Pump schedule backups are restored to a separate system at least every six months and the restored data is checked.” You find two records.

- 10 February 2026. Restore finished. 4,180 rows expected and 4,180 found. Signed by Lena.
- 22 July 2026. The job log says “restore completed”. Nothing else.

1. Split the clause into parts that can pass or fail.
2. Judge each record and find the date by which the next complete record was due.
3. Write the gap in two sentences with an owner and a next action.

<details>
<summary>Check your work</summary>

The parts are a separate system, an interval of six months at most and a check of the data. Neither record names the target system, so ask. The February record shows a check. The July record shows only that a job ended. The next complete record was due by 10 August 2026 and none exists.

“Restores ran on 22 July without a recorded data check, so the six-month requirement has been unsupported since 10 August. Lena will run and record a checked restore this week, and the job will write row counts to its log from now on.”

A common mistake is to count the July job because its status was green. Ask what a reviewer could conclude if the restored table had been empty.

</details>

## Quiz

1. An approved policy says logs are reviewed weekly. What does the policy document alone support?
   - A. That the reviews ran in most weeks of the year
   - B. That the reviews ran and found no problems
   - C. That someone intended the reviews to run

2. A quarterly review covers all 40 accounts in a spreadsheet. The system export from that day has 43 accounts. What is the finding?
   - A. Three accounts fall outside the review
   - B. The review passes because every listed account was checked
   - C. The export is wrong because the spreadsheet is newer

3. The third-quarter review was missed. It is now January. What should the team file?
   - A. A review dated in September, since the accounts have not changed
   - B. A review dated in January and linked to a recorded gap
   - C. A copy of the second-quarter review with a note

<details>
<summary>Answers and explanations</summary>

1. **C** — A policy states an intention. A dated record of each review would show that the work ran.
2. **A** — Compare the review with the full population from the system. The difference of three accounts was never examined.
3. **B** — A January review shows the state in January. An honest date and an open gap keep the rest of the records believable.

</details>

## Interview

Take two minutes. A customer’s auditor asks you to prove a control that you know was skipped for one quarter. Score one point for each item.

- Separate the requirement, the control and the evidence.
- State the gap with its dates and its population.
- Refuse to backdate a record and explain the cost.
- Name an owner, a fix and a date.

## Handoff

Give the compliance owner a one-page table with the clause, control, test, evidence location, gap and owner. Ask them to confirm that your split of the clause is right. Agree where the next record will be stored.

## Sources

- [NIST SP 800-53A Revision 5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf) defines the examine, interview and test methods in section 2.4.2.
- [NIST SP 800-53 Revision 5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf) describes periodic review of assigned privileges in AC-6(7). The quarterly interval and the independent reviewer in this lesson are local policy.
- [AICPA SOC 2 guide, chapter 1 excerpt](https://catalogimages.wiley.com/images/db/pdf/9781945498602.excerpt.pdf) separates controls that are suitably designed from controls that operated effectively over a period.

---

[Regulated delivery](../../topics/REG.md) · [Change windows, freezes and approvals →](../REG-02/README.md)
