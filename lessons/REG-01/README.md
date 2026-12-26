# REG-01 · From a requirement to a control and evidence

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 1 of 6

**50 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [SEC-05](../SEC-05/README.md), [SEC-06](../SEC-06/README.md)

**Goal.** Turn one written requirement into a control, a test and a dated record, then find the period that has no evidence.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no legal or audit background. People, companies and numbers here are fictional, apart from the real case, the official texts and the links under [Go deeper](#go-deeper).

> [!NOTE]
> This lesson is not legal advice. The customer’s legal or compliance team decides which rules apply and what they mean.

**You should be able to**

- Say what an audit record is for and how it differs from a diagnostic log. [SEC-05](../SEC-05/README.md#key-idea) teaches this.
- Name the owner, the reason and the review date of a risk that a customer has accepted. [SEC-06](../SEC-06/README.md#key-idea) teaches this.
- Compare two lists and find what is missing from one. You can do that on paper.
- For the optional code and the Advanced exercise, read a short Python function. [ENG-02](../ENG-02/README.md) covers it. This lesson explains any other Python before you need it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Regulator.** A public body that sets or enforces rules for an industry and can act against an organization that breaks them. New in this lesson.
- **Audit.** A planned check, by someone who did not do the work, of whether what should happen did happen. New in this lesson.
- **Control.** An action that a person or a program takes to make a requirement true. New in this lesson.
- **Evidence.** A dated record that lets someone else check that a control ran. New in this lesson.
- **Population.** The complete set of things a control should cover, such as every administrator account. New in this lesson.
- **Sign-off.** A named person’s recorded statement that they checked something and accept it. New in this lesson.
- **Audit trail.** A record of who did what, when, and with what result. Taught in [APP-01](../APP-01/README.md).
- **Retention (data).** How long a copy is kept before it is deleted. Taught in [SYS-01](../SYS-01/README.md).

**Ready check**

<details>
<summary>1. A reviewer asks who approved a deletion last March. Do you open the diagnostic log or the audit record?</summary>

The audit record. It says who did what, under which rule, with what result. The diagnostic log helps an engineer find a fault. If you missed it, reread the comparison table in [SEC-05](../SEC-05/README.md#key-idea).

</details>

<details>
<summary>2. A customer decides to live with a risk for now. Which three things must be written down?</summary>

An owner, a reason and a review date. Without them, nobody chose the risk. It was only forgotten. [SEC-06](../SEC-06/README.md#key-idea) explains the four responses to a threat.

</details>

**Pick your path.** New to audits: read in order. Have supplied evidence before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **requirement** says what must be true. A **control** is the action a person or program takes to make it true. **Evidence** is a dated record that lets someone else check the control ran.

Picture a café with a rule that milk stays below 5 degrees. The rule is the requirement. Reading the fridge thermometer at opening and closing is the control. The sheet with a time, a temperature and initials is the evidence. If Thursday’s row is blank, the milk may have been fine. Nobody can show it.

The same café explains most of the words you will hear in a regulated company.

| Word | In the café | At a customer |
| --- | --- | --- |
| Requirement | Milk stays below 5 degrees | One sentence in a law, a contract or a policy |
| Control | Reading the thermometer twice a day | Reviewing administrator accounts every quarter |
| Evidence | Thursday’s row on the sheet | The dated review record |
| Population | Every fridge, including the one in the cellar | Every account, including last month’s new ones |
| Sign-off | The manager’s initials at the end of the week | A named person accepts the result |
| Audit trail | The sheets in date order, with nothing rubbed out | The history of who did what and when |
| Retention | How long the sheets stay in the folder | How long the records must be kept |
| Auditor | The visitor who asks to see the sheets | The person who examines the records |
| Regulator | The public body that enforces food rules | The public body that enforces the industry’s rules |

The last two rows are different people. An **auditor** checks and reports. Some auditors work inside the company and some come from outside. A regulator has legal power over the company. Both need the same thing from you. They were not there on Thursday, so they need something to look at.

Many gaps look like that blank row. The work may have been done, and nobody can show it. **Compliance** means meeting the requirements that apply to you. The customer’s compliance and legal teams decide which ones apply. You build controls that leave a record and say plainly when one is missing.

**Why a customer cares.** The customer answers for the system in front of an auditor, even though you built it. Clean evidence can be checked in an afternoon. A folder of undated screenshots leads to weeks of questions. A reader who catches one false record will doubt all the others.

## Scenario

A water utility uses your pump scheduling tool. Ana, the compliance lead, sends one clause from the utility’s own security policy.

> Administrator access to the scheduling system is reviewed at least once every quarter by a person who does not hold that access.

An auditor arrives in January 2027 to look at the four quarters of 2026. Ana asks you for "the evidence that we comply".

Some background helps. An **administrator** can change pump schedules and create accounts. People change jobs, so the list of administrators slowly goes out of date. A review catches the person who moved to billing last spring and can still stop a pump this summer.

Success is a one-page table that Ana can defend in front of the auditor, with every gap visible and owned. A table with four green ticks and no records behind them would fail in the first ten minutes.

### How it works

Five steps take you from a sentence to something that can be checked.

#### Step 1. Find out who wrote the sentence

People say "it’s a regulatory requirement" about all kinds of sentences. The source decides who can explain it and who can change it.

| Source | Written by | When it binds the customer | Who settles its meaning |
| --- | --- | --- | --- |
| Law or regulation | A legislature or a regulator | When the customer is the kind of organization it names | The customer’s legal team |
| Standard or framework | A standards body | When a law or contract requires it, or the customer adopts it | The compliance team, with the published text |
| Contract | The customer and another party | When it is signed | The contract owner and the legal team |
| Internal policy | The customer | When management approves it | The policy owner |

Ana’s clause is internal policy. The utility chose "every quarter". Another utility may have chosen something else. Never carry an interval from one customer to the next.

#### Step 2. Split the sentence

Split it into parts that can each pass or fail. This clause has three.

| Part of the clause | Control | Test | Evidence |
| --- | --- | --- | --- |
| Every quarter | A scheduled review with a named owner | Is there one dated review in each quarter? | Review record with its date |
| Administrator access | Export every administrator account, then review the export | Do the reviewed accounts match the full export? | The export and a decision for each account |
| Reviewer without that access | Assign a reviewer outside the administrator group | Is the reviewer on that day’s administrator list? | Reviewer name and the list |

#### Step 3. Name the population

The full set of things a control should cover is its **population**. A review of only the accounts someone remembered can miss the risky one. Take the population from the system itself. A spreadsheet that someone maintains by hand is a copy, and copies fall behind.

#### Step 4. Choose how to check

An assessor can learn about a control in three ways. The names come from a US government guide, NIST SP 800-53A.

| Method | What you do | What it can show | What it cannot show alone |
| --- | --- | --- | --- |
| **Examine** | Read a record, a setting or a policy | What was written down | That the written thing happened |
| **Interview** | Ask the person who does the work | How they understand the job | That they did it in every period |
| **Test** | Run the control and compare the result with what should happen | How it behaves now | How it behaved last March |

A policy document supports only the claim that somebody intended to do the work.

#### Step 5. Judge the record, then log any gap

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

The diagram starts with the requirement. A control with an owner produces a dated record. If the record covers the right period and the full population, the claim is supported. Otherwise you log a gap with an owner and a due date, and the fix changes the next run of the control.

Use the word **supported** and avoid "compliant". You can say what the records show. Whether the utility complies is a judgment for its compliance team.

## Worked example

Omar and Lena each hold one of the administrator accounts. The rest belong to plant staff and to programs. You ask for the four review records and, for each review date, the system’s own export of administrator accounts. Cover the last column and predict each result.

| Quarter | What is in the folder | Reviewer | Reviewed / in export | Result |
| --- | --- | --- | --- | --- |
| Q1 | Record dated 18 March | Ines | 12 of 12 | Supported |
| Q2 | Record dated 24 June | Omar | 12 of 12 | Reviewer holds the access |
| Q3 | A calendar invitation | Nobody | Nothing | No evidence |
| Q4 | Record dated 9 December | Ines | 12 of 15 | 3 accounts not reviewed |

### Read each quarter

1. **Q1.** Ines reviewed 12 of 12 accounts on 18 March. She is not an administrator. All parts pass.
2. **Q2.** Omar reviewed 12 of 12 accounts on 24 June. He reviewed a list that includes himself, so the independence part fails. The date and the population pass, and the finding should say so.
3. **Q3.** The folder holds a calendar invitation. That shows a plan. There is no review.
4. **Q4.** Ines reviewed 12 accounts on 9 December. The system export from that day lists 15. Three accounts were created in November and never reached her spreadsheet.

One quarter out of four is supported. The others need different fixes. Q2 needs another reviewer. Q3 needs an owner and a reminder that escalates. Q4 needs the review to start from a fresh export.

### See what a good record looks like

Here is the Q1 record in full. A stranger can check it without phoning anyone.

| Field | Entry |
| --- | --- |
| Clause | Security policy, administrator access review |
| Period | Q1 2026 |
| Review date | 18 March 2026 |
| Reviewer | Ines, operations planning. Not on that day’s administrator list |
| Population | 12 accounts, from the system export taken on 18 March 2026 at 09:05 |
| Decisions | 11 kept. 1 removed, because the person moved to billing |
| Proof of the change | Removal logged on 18 March 2026 at 10:40, ticket attached |
| Sign-off | Ana, 19 March 2026 |
| Stored in | Compliance evidence folder, 2026, Q1 |

Compare it with a common entry: "Q1 access review done, all OK." That line has no date, no population, no reviewer and no decision. It repeats the claim it is supposed to prove.

The next diagram shows how a review produces a good record when it starts from the system.

```mermaid
sequenceDiagram
    participant S as Scheduling system
    participant I as Ines the reviewer
    participant A as Omar the administrator
    participant C as Ana in compliance
    S->>I: Fresh export of all accounts
    I->>I: Decide keep or remove for each
    I->>A: Remove this account
    A->>S: Remove access
    S-->>I: Dated removal entry
    I->>C: Export, decisions and removal entry
    C-->>I: Sign-off or questions
```

The system sends Ines a fresh export of all accounts. She decides on each one. She asks Omar, an administrator, to remove an account. He removes it and the system returns a dated entry to Ines. She sends Ana the export, her decisions and the entry. Ana signs off or asks questions. Ines never needs administrator access, so she stays independent.

### Do not repair the past

Ana asks whether Ines can review the accounts today, 5 January, and file it under Q3. A review done today is evidence about today. Date it 5 January, state that it follows a missed quarter and attach it to the gap. Putting a September date on it would turn a missed control into a false record.

> [!WARNING]
> **Backdating** means putting an earlier date on a record than the day it was made. You can explain a missed review. A backdated one raises questions about the honesty of the person who signed it.

### Write the gap log

This is the page Ana takes into the meeting.

| Gap | What the records show | Fix | Owner | Due |
| --- | --- | --- | --- | --- |
| G-1, Q2 | Omar reviewed a list that includes his own account, so the review was not independent | Name reviewers outside the administrator group for all of 2027 | Ana | 15 January 2027 |
| G-2, Q3 | No review between 1 July and 30 September | Attach the late review dated 5 January 2027. Remind Ana when any review is 14 days late | Ana | 15 January 2027 |
| G-3, Q4 | 12 of 15 accounts reviewed on 9 December. Three created in November were never checked | Review the three now. Start every review from a same-day export | Ines | 8 January 2027 |

The auditor will probably find these gaps anyway. When they are already listed, with owners and dates, the conversation moves to the fixes.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `date(2026, 3, 18)` | The day 18 March 2026. `day.year` and `day.month` read parts of it |
| `{f"a{n}" for n in range(1, 13)}` | Build the set of names from `a1` to `a12`. `range(1, 13)` stops before 13. The text after `f` is an **f-string**, in which Python replaces the part in braces with its value |
| `None` | No value here. Q3 has no record |
| `day, reviewer, population, reviewed = record` | Give a name to each of the four values in the record |
| `(day.month - 1) // 3 + 1` | The number of the quarter. `//` divides and drops the remainder, so March gives 1 and April gives 2 |
| `population - reviewed` | The accounts in the export that nobody reviewed. An empty set counts as false, so `if` skips it |
| `records.items()` | Each quarter together with its record |
| `"; ".join(...) or "supported"` | Put the findings on one line. When there are none, the text is empty and `or` supplies `supported` |

<details>
<summary>View the Python example and expected output</summary>

The program applies the three tests to the four records. From the repository root, run `python3 tools/example.py REG-01`.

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Offering a policy as proof | It shows an intention. The auditor still has to ask for the records. | Show the policy for what should happen and the dated record for what did. |
| Reviewing the list you already have | Three new accounts stay invisible. | Start from a fresh export and keep the export with the record. |
| Filling a missed period afterwards | One false date makes every true date doubtful. | Date the late work honestly and link it to a gap. |
| Writing "compliant" in your report | You have given a judgment that belongs to the customer. | Write "supported by" and name the record, or "gap" and name what is missing. |
| Copying an interval from another customer | You build a yearly review where this policy says quarterly. | Read this customer’s sentence and ask who wrote it. |

## Field case

### A screenshot shows the setting and misses nine machines

A car rental company must lock call center screens after 15 idle minutes, because agents see driving licence details. Its desktop team sends a screenshot of the central setting. It reads "15 minutes, enabled".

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

### 1. Basic · Name the missing part

A vendor manager says "We review supplier contracts every year. Here is the procedure, and Priya will confirm she does it." Which of examine, interview and test are on offer, and what would you ask for next?

<details>
<summary>Check your answer</summary>

You can examine a procedure and interview Priya. Neither shows that this year’s review covered every supplier. Ask for the supplier list on the review date and the dated decision for each one. Then pick two suppliers yourself and trace them from the list to a decision.

</details>

### 2. Intermediate · Judge a restore control

The utility has a second clause. "Pump schedule backups are restored to a separate system at least every six months and the restored data is checked." You find two records.

- 10 February 2026. Restore finished. 4,180 rows expected and 4,180 found. Signed by Lena.
- 22 July 2026. The job log says "restore completed". Nothing else.

1. Split the clause into parts that can pass or fail.
2. Judge each record and find the date by which the next complete record was due.
3. Write the gap in two sentences with an owner and a next action.

<details>
<summary>Check your work</summary>

The parts are a separate system, an interval of six months at most and a check of the data. Neither record names the target system, so ask. The February record shows a check. The July record shows only that a job ended. The next complete record was due by 10 August 2026 and none exists.

"A restore ran on 22 July without a recorded data check, so the six-month requirement has been unsupported since 10 August. Lena will run and record a checked restore this week, and the job will write row counts to its log from now on."

A common mistake is to count the July job because its status was green. Ask what a reviewer could conclude if the restored table had been empty.

</details>

### 3. Advanced · Test a year of leavers against two lists

Allow 45 to 60 minutes. Write a small Python program. The utility has a third clause.

> Access to the scheduling system is removed by the end of the next working day after a person’s last day. The record of each removal is kept for three years.

It is 5 January 2027. Working days are Monday to Friday, and Friday 25 December was a holiday.

| Source | What it says |
| --- | --- |
| Staff leavers, from human resources | Farid 13 March, Greta 9 June, Ivy 14 October, Hugo 24 December 2026 |
| Contractor leavers, from purchasing | Jonas 31 July, Kaia 28 August 2026 |
| Removal log | Farid 16 March, Milo 5 May, Greta 12 June, Jonas 3 August, Hugo 28 December 2026 |
| Accounts active today | Kaia, and current staff such as Omar and Lena |
| Last sign-in | Farid 13 March, Greta 11 June 2026 |

1. Compute the due date for each leaver and report on time, late or no record.
2. Count the on-time removals twice: for the staff list alone, then for the full population.
3. Report anything that needs a call today, and anything in the log that you cannot explain.
4. State the first day on which Farid’s removal record could be deleted under the clause.

<details>
<summary>Compare with a worked solution</summary>

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `timedelta(days=1)` | A length of one day, which you can add to a date |
| `day.weekday() >= 5` | True at the weekend. Monday is 0, so Saturday is 5 and Sunday is 6 |
| `removed.get(name)` | Look up a name. The result is `None` when it is missing |
| `last_sign_in.get(name, last_day)` | The same, with `last_day` as the result when the name is missing |
| `"still active" if ... else "account gone..."` | Choose between two values on one line |
| `{due:%d %b}` | Inside an f-string, write a date as day and short month, such as `10 Jun` |
| `staff \| contractors` | One dictionary with the entries of both |
| `sum(... == "on time" for ...)` | Count the matches. Python counts `True` as 1 and `False` as 0 |
| `sorted(..., key=lambda item: item[1])` | Sort by the second part of each pair, here the last working day. A `lambda` is a small function without a name |
| `removed.keys() - population.keys()` | The names in the log that are on neither leaver list |
| `"%d of %d" % (2, 4)` | An older way to put numbers into text. It gives `2 of 4` |

```python
from datetime import date, timedelta

HOLIDAYS = {date(2026, 12, 25)}

def next_working_day(day):
    day += timedelta(days=1)
    while day.weekday() >= 5 or day in HOLIDAYS:
        day += timedelta(days=1)
    return day

# name: last working day
staff = {"Farid": date(2026, 3, 13), "Greta": date(2026, 6, 9),
         "Ivy": date(2026, 10, 14), "Hugo": date(2026, 12, 24)}
contractors = {"Jonas": date(2026, 7, 31), "Kaia": date(2026, 8, 28)}
removed = {"Farid": date(2026, 3, 16), "Milo": date(2026, 5, 5),
           "Greta": date(2026, 6, 12), "Jonas": date(2026, 8, 3),
           "Hugo": date(2026, 12, 28)}
active_today = {"Omar", "Lena", "Kaia"}
last_sign_in = {"Greta": date(2026, 6, 11), "Farid": date(2026, 3, 13)}

def finding(name, last_day):
    due = next_working_day(last_day)
    done = removed.get(name)
    if done is None:
        state = "still active" if name in active_today else "account gone, date unknown"
        text = f"no removal record, {state}"
    elif done > due:
        text = f"late, due {due:%d %b}, removed {done:%d %b}"
    else:
        text = "on time"
    if last_sign_in.get(name, last_day) > last_day:
        text += f"; SIGNED IN AFTER LEAVING on {last_sign_in[name]:%d %b}"
    return text

def on_time(people):
    return sum(finding(n, d) == "on time" for n, d in people.items()), len(people)

population = staff | contractors
for name, last_day in sorted(population.items(), key=lambda item: item[1]):
    print(f"{name}: {finding(name, last_day)}")
print("removed but on no leaver list:", sorted(removed.keys() - population.keys()))
print("staff list only: %d of %d on time" % on_time(staff))
print("full population: %d of %d on time" % on_time(population))

assert next_working_day(date(2026, 12, 24)) == date(2026, 12, 28)
assert on_time(population) == (3, 6)
```

It prints this.

```text
Farid: on time
Greta: late, due 10 Jun, removed 12 Jun; SIGNED IN AFTER LEAVING on 11 Jun
Jonas: on time
Kaia: no removal record, still active
Ivy: no removal record, account gone, date unknown
Hugo: on time
removed but on no leaver list: ['Milo']
staff list only: 2 of 4 on time
full population: 3 of 6 on time
```

**What needs a call today.** Kaia left in August and her account still works. Ask an administrator to remove it now. Greta’s account was used on 11 June, two days after she left. That could be a person or a forgotten program. Tell the customer’s security lead today and keep the logs. Whether it is an incident is their decision.

**What you cannot explain.** Milo was removed in May and is on neither list. He may have changed jobs, or a leaver list is incomplete. Ask before you assume. If a list is incomplete, six people is not the population.

**Retention.** Farid’s removal was recorded on 16 March 2026, so three years run to 16 March 2029. The record can go on 17 March 2029, unless the compliance team has asked for it to be held longer.

**Check yourself.** Both counts come to 50%, so the percentage hides the difference. Only the full population shows Kaia. A reviewer would also check that Hugo passes, because his due date skips a holiday and a weekend.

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

Give the compliance owner a one-page table with the clause, control, test, evidence location, gap and owner. Ask them to confirm that your split of the clause is right. Agree where the next record will be stored, who can change it and how long it is kept.

## Go deeper

Optional. About 15 minutes to read. The project task adds 75 to 100 minutes.

### In the field

**Real rules look like Ana’s clause.** Here are four published texts. The wording and status of each were checked on 25 December 2026, and rules change, so look again before you rely on one. Start with the second column. A rule that does not name the customer’s kind of organization may not apply at all.

| Text and status | Who it applies to | What it says about access or records |
| --- | --- | --- |
| New York, [23 NYCRR 500.7](https://www.dfs.ny.gov/cybersecurity/23-NYCRR-Part-500). In force. An amendment took effect on 1 November 2023. The new parts of this section had to be met [by 1 May 2025](https://www.dfs.ny.gov/system/files/documents/2023/11/cybersecurity_implementation_timeline_covered_entities.pdf) | Organizations that need a licence or similar permission under New York’s Banking, Insurance or Financial Services Law. The rule lists some exemptions | Review all user access privileges at least annually, and remove or disable accounts and access that are no longer necessary |
| EU, [Delegated Regulation 2024/1774](https://eur-lex.europa.eu/eli/reg_del/2024/1774/oj/eng), Article 21. In force. It adds detail to DORA, the EU regulation on technology risk in finance, which has applied since 17 January 2025 | Financial entities covered by DORA. Some smaller ones follow a simplified set of rules instead | Have a policy that updates access rights when needed and at least once a year, or every six months for systems that support critical or important functions |
| US, [45 CFR 164.316](https://www.ecfr.gov/current/title-45/section-164.316), part of the HIPAA Security Rule. In force | Health organizations that HIPAA defines as covered entities, and their business associates | Keep two things for six years: the written security policies and procedures, and the written record of any action, activity or assessment that the Security Rule says must be documented. The six years run from the day a document was created or was last in effect, whichever is later. This paragraph does not set how long to keep medical records |
| [NIST SP 800-53](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final), control AC-6(7). A published catalog, release 5.2.0 of August 2025 | Organizations that adopt it or are required to use it | Review privileges at a frequency that the organization defines, and remove those no longer needed |

Annually, every six months and "you choose" are all real answers. None of them is the utility’s quarter. That is why step 1 asks who wrote the sentence.

**Records come from systems.** A person can review a list of 12 accounts. With 4,000 accounts in 60 systems, teams schedule the export, send each manager their part and store the decisions automatically. The new risk is the export itself. If its filter skips one region, every review built on it has the same hole.

**Controls are written as data.** [OSCAL](https://pages.nist.gov/OSCAL/) is a set of formats from NIST for writing controls, plans and assessment results in JSON, XML or YAML. On 25 December 2026 its latest release was 1.2.3, from August 2026. [Compliance Trestle](https://github.com/oscal-compass/compliance-trestle) is an open-source tool that works with such files, and it had a release in December 2026. For settings on a single machine, [OpenSCAP](https://www.open-scap.org/) offers open-source tools that check the machine against a published security policy.

**A gap has a life of its own.**

```mermaid
stateDiagram-v2
    [*] --> Open
    Open --> Fixing: owner and date agreed
    Open --> Excepted: risk accepted until a date
    Fixing --> Proving: control changed
    Proving --> Closed: next run leaves a good record
    Proving --> Open: next run fails
    Excepted --> Open: expiry date reached
    Closed --> [*]
```

A gap starts as open. With an owner and a date it moves to fixing. If the customer accepts the risk for a time, it is excepted until the expiry date and then opens again. After the control is changed, the gap waits in proving. It closes only when the next run leaves a good record. If that run fails, the gap opens again.

**Where the simple version breaks.**

- **Large populations are sampled.** An auditor may pick 25 changes out of 900. The pick is only fair if it comes from the full list. Expect to be asked how you know the list is complete.
- **Evidence contains personal data.** An access review names people. Use the approved-fields approach from [SEC-05](../SEC-05/README.md#key-idea) and keep only what the check needs.
- **Records can be edited.** Store them where the person under review cannot change them. The project task below adds a fingerprint that reveals edits.
- **A control can run perfectly and still fail its purpose.** The real case shows how.

### A real case

In January 2023 the Office of Inspector General at the US Department of the Interior, the department’s own watchdog, published an [inspection of its password controls](https://www.doioig.gov/sites/default/files/2021-migration/Final%20Inspection%20Report_DOI%20Password_Public.pdf). The department had written rules for how complex a password must be. A reader who only examined the policy would have found the control in place.

The inspectors also tested it. They took the scrambled passwords of 85,944 active accounts and tried to recover them. They recovered 18,174, or 21%. In the first 90 minutes they already had passwords for 16% of the accounts. Of the accounts they cracked, 99.99% met the complexity rule. The control did what it said and failed at what it was for.

A second finding concerns population. Multifactor sign-in asks for a second proof, such as a card, as well as a password. The inspectors went by hand through the department’s 28 high value assets, the systems whose loss would hurt it most, and 25 did not require it. When they shared that result, the department could not confirm the status of those 25 systems. The report also says that the central technology office had not checked claims by system owners that signing in once for many systems was protection enough.

Take three things from it. Examining a record and testing a control answer different questions. A list built system by system finds what a general statement hides. An owner’s word that a control is in place counts as an interview, so ask for the record behind it.

### Project task

Build an evidence folder that can defend itself. Allow 75 to 100 minutes. You need Python and its standard library. Osterby Libraries is a fictional group of public libraries. Its policy says, "Every public computer is checked for updates at least once each calendar month by the branch, and the record is kept for two years." The work prepares you for [CAP-04](../CAP-04/README.md), where a release must refuse altered files.

1. **Build the basic version.** Write a control sheet with the clause, its parts, the owner, the test and the place where evidence is stored. Create an inventory of 8 computers in 2 branches, with the month each one entered service. Then create one CSV file per month for January to June 2026, with the computer, the check date, the person and the result. Plant three faults: skip February, leave one computer out of March and give one April row a date in May.
   **Check.** Someone who has only the control sheet can say what each file should contain. Your three faults are written down in a separate note. Keep a second copy of the folder without the faults. Step 3 needs it.
2. **Extend it with a checker.** Write a program that reads the inventory and the monthly files, and prints one line per month: supported, or every reason it is not.
   **Check.** It names February, the computer missing from March and the misdated April row, and reports May and June as supported. On the copy without faults, all six months are supported. In the faulty folder, add a ninth computer that entered service in May, without adding its checks. The lines for January to April stay the same, and May and June each gain a finding.
3. **Harden it against edits.** Write a manifest, a file that lists the SHA-256 digest of each evidence file, using Python’s `hashlib`. Make the checker compare the files with the manifest first. Let it finish with `sys.exit(0)` when everything is supported and `sys.exit(1)` when anything is wrong. That number is the **exit code**, which tells other programs whether a program succeeded. Keep the manifest where the person who fills in the files cannot change it. Use the copy without faults here. Run the checker once, edit one result by hand and run it again.
   **Check.** The first run returns 0. After the edit, the checker names the edited file and returns 1. A deleted file and an extra file are each reported as well.

### Keep learning

- [Python tutorial, section 5.4 on sets](https://docs.python.org/3/tutorial/datastructures.html#sets). Read it if `population - reviewed` looked strange. Many evidence checks are set differences. Suits a Basic reader.
- [NIST SP 800-53A Revision 5](https://csrc.nist.gov/pubs/sp/800/53/a/r5/final). Open the PDF and read section 2.4.2 on the three methods, then the procedure for one control you know. Suits an Intermediate reader.
- [Interior Department password inspection](https://www.doioig.gov/sites/default/files/2021-migration/Final%20Inspection%20Report_DOI%20Password_Public.pdf). Read the results section as a model for writing findings: a number, a population and an effect. Suits an Intermediate reader.
- [OSCAL](https://pages.nist.gov/OSCAL/) from NIST. Read the overview to see how controls and results look as structured data. Suits an Advanced reader.
- [Compliance Trestle](https://github.com/oscal-compass/compliance-trestle) on GitHub. Read the README to see evidence and control text managed like code. Suits an Advanced reader.

## Sources

- [NIST SP 800-53A Revision 5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf) defines the examine, interview and test methods in section 2.4.2.
- [NIST SP 800-53 Revision 5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf) describes periodic review of assigned privileges in AC-6(7). The quarterly interval and the independent reviewer in this lesson are local policy. The [publication page](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) records release 5.2.0 of 27 August 2025.
- [AICPA SOC 2 guide, chapter 1 excerpt](https://catalogimages.wiley.com/images/db/pdf/9781945498602.excerpt.pdf) separates controls that are suitably designed from controls that operated effectively over a period.
- [23 NYCRR Part 500](https://www.dfs.ny.gov/cybersecurity/23-NYCRR-Part-500), a PDF from the regulator, the New York State Department of Financial Services. Section 500.7(a)(4) contains the annual review, 500.19 the exemptions and 500.22(d)(3) the 18 months. The regulator marks this copy as unofficial. Its [timeline](https://www.dfs.ny.gov/system/files/documents/2023/11/cybersecurity_implementation_timeline_covered_entities.pdf) gives 1 May 2025 for section 500.7. Cornell’s copy of the state code has the same [annual review](https://www.law.cornell.edu/regulations/new-york/23-NYCRR-500.7) and defines a covered entity in [section 500.1](https://www.law.cornell.edu/regulations/new-york/23-NYCRR-500.1).
- [Delegated Regulation (EU) 2024/1774](https://eur-lex.europa.eu/eli/reg_del/2024/1774/oj/eng), Article 21, point (e)(iv), sets the yearly and six-monthly updates. [Regulation (EU) 2022/2554](https://eur-lex.europa.eu/eli/reg/2022/2554/oj/eng), known as DORA, says who is covered in Article 2, sets the simplified framework in Article 16 and gives the start date in Article 64.
- [45 CFR 164.316](https://www.ecfr.gov/current/title-45/section-164.316) paragraph (b)(2)(i) sets the six-year period, and paragraph (b)(1) says which documents it covers.
- [US Department of the Interior OIG, report 2021-ITA-005](https://www.doioig.gov/sites/default/files/2021-migration/Final%20Inspection%20Report_DOI%20Password_Public.pdf), January 2023, is the source for the real case.
- The release pages for [OSCAL 1.2.3](https://github.com/usnistgov/OSCAL/releases/tag/v1.2.3) and [Compliance Trestle 5.2.2](https://github.com/oscal-compass/compliance-trestle/releases/tag/v5.2.2) give the version dates.

---

[Regulated delivery](../../topics/REG.md) · [Change windows, freezes and approvals →](../REG-02/README.md)
