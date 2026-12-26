# REG-03 · Security questionnaires and review meetings

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 3 of 6

**55 minutes** · Advanced · Field exercise · Python 3.10+ for the example · Builds on [REG-01](../REG-01/README.md), [SEC-07](../SEC-07/README.md)

**Goal.** Answer five security review questions with evidence, a limitation or a dated plan, and correct an answer that promises more than the system does.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is marked Advanced because it asks for judgment under pressure. Every new term is still explained from the beginning. People, companies and numbers here are fictional, apart from the real case, the official texts and the links under [Go deeper](#go-deeper).

> [!NOTE]
> This lesson is not legal advice. Your contract owner and legal team decide what you may promise. The customer’s legal or compliance team decides which rules apply to it.

**You should be able to**

- Judge whether a dated record covers the right period and the full population. [REG-01](../REG-01/README.md#key-idea) teaches this.
- Say what a digest, a signature and an SBOM can each show, and what stays open. [SEC-07](../SEC-07/README.md#key-idea) teaches this.
- For the optional code and the Advanced exercise, read a short Python function with `if` and `return`. [ENG-02](../ENG-02/README.md) covers it. This lesson explains any other Python before you need it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Security questionnaire.** A list of questions a customer asks before trusting a supplier with its data. New in this lesson.
- **Limitation.** A plain statement of what a protection does not cover, and what that means for the customer. New in this lesson.
- **Dated plan.** Work that is not finished yet, written with a named owner and a date. New in this lesson.
- **Encryption at rest.** Scrambling stored data so that someone who copies the disk cannot read it without a key. New in this lesson.
- **SOC 2 report.** An independent accountant’s report on the controls a service company uses to protect its customers' systems and data. New in this lesson.
- **Confidentiality agreement.** A contract in which the reader promises not to pass a document on. Many people say NDA. New in this lesson.
- **Control.** An action that a person or a program takes to make a requirement true. Taught in [REG-01](../REG-01/README.md).
- **Evidence.** A dated record that lets someone else check that a control ran. Taught in [REG-01](../REG-01/README.md).
- **Digest.** A short fingerprint computed from every byte of a file. Change one byte and the digest changes. Taught in [OPS-02](../OPS-02/README.md).
- **SBOM.** Short for software bill of materials. A list of the components inside one release, with their versions. Taught in [SEC-07](../SEC-07/README.md).

**Ready check**

<details>
<summary>1. A record from last month shows that 12 administrator accounts were reviewed. The system has 15. May you write "all administrator accounts are reviewed"?</summary>

No. The record supports 12 of 15. The word "all" claims the full population, and the evidence does not reach it. If you missed it, read [REG-01](../REG-01/README.md#key-idea).

</details>

<details>
<summary>2. A customer asks whether your release contains a certain library. You send a valid signature. Did you answer?</summary>

No. A signature shows who signed the file. The list of components is the SBOM. One record cannot answer another record’s question. [SEC-07](../SEC-07/README.md#key-idea) shows which record answers what.

</details>

**Pick your path.** New to security reviews: read in order. Have filled in questionnaires before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **security questionnaire** is a list of questions a customer asks before trusting a supplier with its data. Each honest answer takes one of three forms. You show **evidence**, state a **limitation** or give a **dated plan**.

Imagine a neighbor asks whether your garage is safe for their bicycle. "Yes, totally safe" tells them nothing they can use. "It locks, the side window doesn’t, and the new latch goes on Friday" lets them decide whether to wait until Saturday.

That second answer uses all three forms.

| Form | In the garage | What it needs to be useful |
| --- | --- | --- |
| Evidence | "It locks." You can try the handle | A record with a date and a scope |
| Limitation | "The side window doesn’t" | What is not covered, and what that means for the customer |
| Dated plan | "The new latch goes on Friday" | A named owner and a date that the owner has confirmed |

**Scope** means exactly what a statement covers: which systems, which people, which period. Most wrong answers in a questionnaire are true for a smaller scope than they claim. "Data is encrypted" may be true for the database and false for a copy on another disk.

Someone may read your "yes" again after an incident. A reviewer who finds one false answer starts to doubt the rest.

**Why a customer cares.** The reviewer has to decide whether to accept a risk on behalf of people who will never meet you. A limitation is useful to them. They can turn a feature off, add their own protection or delay the start. A false "yes" takes that choice away. It can also become part of the contract, or the subject of a dispute.

**Why you care.** You are often the only person in the room who knows how the system really behaves. The salesperson knows the deal. The lawyer knows the contract. You know that the search cache sits on an unencrypted disk.

## Scenario

A credit union with 90,000 members is reviewing your loan document search tool. Its security analyst, Bea, sends a spreadsheet and wants it back on Friday. It is 11 January 2027. A colleague in sales has already filled in five answers to save time.

| Question | Drafted answer | What you find |
| --- | --- | --- |
| 1. Is data encrypted at rest? | All customer data is encrypted at rest. | True for the database and file store. A search cache on worker disks is not encrypted. |
| 2. Do you have a SOC 2 Type 2 report? | Yes, we have a type 2 report. | You hold a type 1 report as of 30 September 2026. |
| 3. Do administrators use a second factor? | Admin sign-in requires a second factor. | True. On 2 December 2026 an export showed the rule on all 7 administrator accounts, and test AT-31 refused a password alone. |
| 4. Is data deleted 30 days after we leave? | Backups keep deleted data for 35 more days. | True but vague. The last copy goes on day 65. |
| 5. Will you report incidents within 24 hours? | We will report any incident within 24 hours. | The standard contract says 72 hours after confirmation. |

A few words from the table. A **credit union** is a bank-like cooperative owned by its members. A **search cache** is a temporary copy that makes repeated searches fast. A **worker** is a server that does background jobs. A **second factor** is an extra proof at sign-in, such as a code from a phone.

Your colleague did not lie on purpose. Each draft was the kind of thing people say in a meeting. On Friday it becomes a written statement by your company.

Success is a sheet where every answer survives the question "how do you know?", and where Bea can see the one real risk without having to dig for it.

### How it works

#### Step 1. Sort facts from promises

A **fact** describes how things are. You can check it. A **promise** says what your company will do in future, and it can bind the company. "Backups expire after 35 days" is a fact. "We will tell you within 24 hours" is a promise.

Engineers answer facts. The person who owns the contract answers promises. You can explain how fast detection works. That person must agree to any new deadline.

#### Step 2. Take each fact through one short path

```mermaid
flowchart TD
    Q[Question] --> P{Fact or promise?}
    P -->|Promise| L[Contract owner decides]
    P -->|Fact| E{Dated record for the full scope?}
    E -->|Yes| A[Answer with evidence]
    E -->|Partly| B[State the limitation and its effect]
    E -->|Not yet| D[Give an owner and a date]
```

A promise goes to the contract owner. A fact with a current record gets evidence. A fact that is true for part of the system gets a limitation that says what the gap means for the customer. Something still to come gets an owner and a date.

One question can need two forms. Encryption in this scenario needs evidence for the database, a limitation for the cache and a plan to close the gap.

#### Step 3. Learn what the report really says

Question 2 depends on a definition. A **SOC 2 report** gives an independent accountant’s opinion on a supplier’s controls. The rules for it come from the AICPA, the professional body for accountants in the United States. It is a report that companies choose or are asked to buy. It is neither a law nor a pass mark.

There are two types, and a kitchen explains them. A **type 1** visit looks at the kitchen’s design on one day. Are there enough sinks, and is there a cleaning plan? A **type 2** visit also checks how the kitchen worked over several months.

| | Type 1 | Type 2 |
| --- | --- | --- |
| Question | Were the controls suitably designed? | Were they suitably designed, and did they operate effectively? |
| Time covered | A point in time | A period |
| Describes the tests and their results | No | Yes |
| In this scenario | As of 30 September 2026 | Period began on 1 October 2026, report expected by 31 May 2027 |

A type 1 report is honest evidence of design. It cannot show that a control ran in November.

#### Step 4. Write it so that it cannot be misread

| Instead of | Write | Because |
| --- | --- | --- |
| "All data is encrypted" | "The database and file store are encrypted" | The reader sees the scope |
| "Backups are always tested" | "The last restore test passed on 14 October 2026" | A date can be checked |
| "We take security seriously" | Nothing | It answers no question |
| "Coming soon" | "Ravi, by 26 February 2027" | A plan without an owner is a wish |
| "N/A" | "We store no card numbers, so this does not apply" | The reader can disagree with a reason |

#### Step 5. Have a second person check it

Ask someone who runs the system to read each answer with the record open beside it. Then store the answer with its record, its date and its owner. The next customer will ask the same thing.

## Worked example

Correct each draft yourself before you read the numbered list. The path in step 2 tells you which form to use.

### Correct the drafts

1. **Encryption.** The word "all" is false. Write "The database and file store are encrypted at rest. A search cache on worker disks holds document excerpts for up to 24 hours and is not encrypted. Ravi will encrypt it by 26 February." Attach the dated settings for the database and file store.
2. **SOC 2.** Write "We have a type 1 report as of 30 September 2026. The type 2 period began on 1 October and Mina expects the report by 31 May 2027." Offer the type 1 report under a confidentiality agreement.
3. **Second factor.** Ready. Attach the dated export and test AT-31. The test covers one sign-in, and the export shows the rule applies to every administrator.
4. **Deletion.** Say what the customer experiences. "Live data is removed within 30 days. Backups expire 35 days later, so the last copy is gone by day 65."
5. **Incident notice.** Send it to the contract owner. Tell Bea who will reply and when.

Question 3 deserves a second look, because it is the only draft that passes. It has two records that answer two different doubts. The export answers "is the rule set for all 7 administrators?" The test answers "does the rule actually stop someone?" One without the other would leave a gap.

Question 4 needs arithmetic. The drafted answer mentions 35 days, and the question mentions 30. A reader could think the total is 35. Adding them gives 30 + 35 = 65 days, which is the number the customer lives with.

### See the finished sheet

Here is what Bea receives on Friday. Look at how much she can decide from it without a phone call.

| # | Answer | Form | Support | Owner and date |
| --- | --- | --- | --- | --- |
| 1a | The database and file store are encrypted at rest. | Evidence | Settings export, 12 January 2027 | |
| 1b | A search cache on worker disks holds document excerpts for up to 24 hours and is not encrypted. Someone who copied a worker disk could read one day of excerpts. | Limitation | Design note, section on the cache | |
| 1c | The cache will be encrypted. | Dated plan | Work item, linked | Ravi, 26 February 2027 |
| 2a | We have a type 1 report as of 30 September 2026. | Evidence | Report, under a confidentiality agreement | |
| 2b | A type 2 report is expected. Its period began on 1 October 2026. | Dated plan | Letter confirming the period | Mina, 31 May 2027 |
| 3 | Every administrator account requires a second factor. | Evidence | Export of all 7 accounts and test AT-31, 2 December 2026 | |
| 4 | Live data is removed within 30 days of leaving. Backups expire 35 days later, so the last copy is gone by day 65. | Limitation | Backup settings export, 12 January 2027 | |
| 5 | Our standard contract gives notice within 72 hours after confirmation. Your request for 24 hours is with our contract owner. | Promise, open | | Contract owner, reply by 20 January 2027 |

Bea can now see the open risk, a day of excerpts on worker disks until late February. She may accept it, ask for the cache to be turned off or delay the start. The old answer hid that choice.

### Understand why she asks about 24 hours

Reviewers have deadlines of their own. Suppose Bea’s credit union is in the United States and federally insured. Then [12 CFR 748.1(c)](https://www.ecfr.gov/current/title-12/section-748.1) tells it to notify its regulator, the National Credit Union Administration. The [rule that added this duty](https://www.federalregister.gov/documents/2023/03/01/2023-03682/cyber-incident-notification-requirements-for-federally-insured-credit-unions) took effect on 1 September 2023. The credit union must report as soon as possible, and no later than 72 hours after it reasonably believes it has had a reportable cyber incident. For some incidents that come through a third party, such as a cloud provider, the 72 hours can also start when that party tells it. The earlier of the two counts.

That rule binds the credit union. It does not set your deadline. It does explain why a slow supplier is a problem for her. Pass that context to your contract owner, and leave the ruling on what applies to her compliance team. [REG-04](../REG-04/README.md) covers such clocks in detail.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `support=None, day=None` | Defaults. A call that leaves a value out gets `None`, which means no value here. For a limitation, `support` holds the sentence that says what the gap means |
| `{word.strip(".,").lower() for word in text.split()}` | The set of words in the text, without full stops or commas and in small letters |
| `ABSOLUTE & {...}` | The words that are in both sets |
| `min(found)` | The first of those words in alphabetical order |
| `0 <= (TODAY - day).days <= 365` | True when the record is between 0 and 365 days old |
| `"ready" if ... else "attach..."` | Choose between two values on one line |
| `raise ValueError(...)` | Stop with an error, because the kind is not one the program knows |
| `enumerate(drafts, 1)` | Number the drafts, starting at 1 |
| `problem(*draft)` | The star hands over the values in `draft` one by one |

<details>
<summary>View the Python example and expected output</summary>

The program below flags absolute words, missing or old evidence and plans without an owner. It cannot tell whether an answer is true. A person who knows the system must check that. From the repository root, run `python3 tools/example.py REG-03`.

<!-- run-example -->
```python
from datetime import date

TODAY = date(2027, 1, 11)
ABSOLUTE = {"all", "always", "any", "every", "never"}

def problem(kind, text, support=None, day=None, owner=None):
    if kind == "promise":
        return "send to the contract owner"
    found = ABSOLUTE & {word.strip(".,").lower() for word in text.split()}
    if found:
        return f"check the scope of '{min(found)}'"
    if kind == "evidence":
        fresh = day is not None and 0 <= (TODAY - day).days <= 365
        return "ready" if support and fresh else "attach a record from the last year"
    if kind == "limitation":
        return "ready" if support else "say what it means for the customer"
    if kind == "plan":
        return "ready" if owner and day and day > TODAY else "add an owner and a date"
    raise ValueError(f"unknown kind {kind}")

drafts = [
    ("evidence", "All customer data is encrypted at rest."),
    ("evidence", "Yes, we have a type 2 report."),
    ("evidence", "Admin sign-in requires a second factor.",
     "export and test AT-31", date(2026, 12, 2)),
    ("limitation", "Backups keep deleted data for 35 more days."),
    ("promise", "We will report any incident within 24 hours."),
]
for number, draft in enumerate(drafts, 1):
    print(number, problem(*draft))

plan = ("plan", "Type 2 report expected.", None, date(2027, 5, 31))
assert problem(*plan, "Mina") == "ready"
assert problem(*plan) == "add an owner and a date"
assert problem("evidence", "Restore tested.", "R-9", date(2025, 6, 1)) != "ready"
```

```text
1 check the scope of 'all'
2 attach a record from the last year
3 ready
4 say what it means for the customer
5 send to the contract owner
```

The finished answer to question 3 says "every". The program would flag it, and rightly so. A flagged word means "check the scope". The export of all 7 accounts is that check. The 365 days are a choice made for this example, so ask the customer what age they accept.

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reusing last year’s answers unread | The system changed and the sheet did not. | Store a date with each answer and check it before you reuse it. |
| Offering a type 1 report as proof of a year | The reviewer finds the error on page one. | Say what the type covers, and when the next report is due. |
| Hiding a gap in a long paragraph | Bea finds it, and wonders what else is buried. | Put the limitation in the first two sentences. |
| Agreeing to a deadline to be helpful | An engineer has just changed a contract. | Pass promises to the contract owner with the facts they need. |
| Giving a date the owner has not confirmed | The plan fails in public. | Ask the owner first. If there is no date, say when there will be one. |

## Field case

### A colleague answers too quickly in the review meeting

A group of food testing laboratories holds a 45-minute review before going live on 1 February. Six people attend. Their security architect, Dev, asks "Can your support staff read our sample results?" Your account manager says "No, never."

You know that is wrong. Support has an emergency access role that can open a record. It was used six times last quarter across all customers. Each use needs a second person’s approval and leaves a log entry.

Correct it now, calmly and with numbers.

> "I need to correct that. A support engineer can open a record in an emergency, if a second person approves. It happened six times last quarter, each with a log entry. I’ll send you a summary today, with customer names removed."

This costs ten awkward seconds. Waiting would leave a false statement in Dev’s notes. Write down each open question with a name and a date, and read the list aloud before people leave.

**Dev makes an offer.** It is 18 January. "I’ll approve today if you confirm that this access will be removed before go-live." Your engineers estimate three weeks. A setting that asks the customer to approve each session already exists. What do you say?

<details>
<summary>Answer without inventing a date</summary>

Three weeks from 18 January is 8 February, a week after go-live. Say so. Offer the per-session approval setting for 1 February and show it working before then. Offer removal as a plan, with a date the engineering owner has confirmed.

Dev can approve with a condition, move the go-live date or decline. A "yes" to keep the date would send the laboratories live on a false assurance.

</details>

## Practice

### 1. Basic · Rewrite one answer

A question asks "Are backups tested?" The draft says "Yes, backups are always tested." The last restore test passed on 14 October 2026 and covered the main database. File attachments have never been restored. Write the answer.

<details>
<summary>Check your answer</summary>

"We restored the main database successfully on 14 October 2026. We have not yet tested restoring file attachments." Then add an owner and a date for the attachment test. The draft claimed the full scope and gave no date.

</details>

### 2. Intermediate · Run a ten-minute review

1. Choose a tool you have built or use the search tool above. Write five questions a cautious customer would ask. Make at least one ask for a promise.
2. Answer each with evidence, a limitation or a dated plan. Put the promise in a separate list with the person who can agree to it.
3. Ask a partner to play the reviewer and challenge two answers with "How do you know?" The exercise passes if you can point to a dated record or say "I don’t know yet, I’ll reply by Thursday."

<details>
<summary>Check your work</summary>

Look for three weak spots. A record with no date cannot show that a control works now. A limitation such as "some data is excluded" needs the data named. A plan owned by "the team" has no owner. Put a review date on each answer before you reuse it.

</details>

### 3. Advanced · Reuse the answers for a second customer

Allow 45 to 60 minutes. Write a small Python program.

It is 1 March 2027. Stonecroft Mutual, a fictional insurer, asks the same kind of questions. Sales wants to send Bea’s sheet with the name changed. Stonecroft will receive release 5.2 of the search tool. Your **answer register**, the stored list of approved answers, says this.

| Answer | What it claims | What supports it |
| --- | --- | --- |
| Encryption | Database, file store, cache and exports | Settings export of 12 January 2027, for the database and file store |
| Cache plan | The cache will be encrypted | Ravi, due 26 February 2027. No result recorded |
| SOC 2 | Type 1 report | As of 30 September 2026 |
| Second factor | All administrators | Export of 7 accounts, 2 December 2026. There are 9 today |
| Components | SBOM for the delivered release | SBOM that names the digest of release 5.1 |
| Restore test | Main database can be restored | Test of 20 January 2026 |
| Incident notice | 24 hours | Agreed by the contract owner, for Bea’s credit union only |

1. Write a program that takes each answer and lists every reason it cannot be reused. Treat evidence older than 365 days as too old.
2. Cover six kinds of problem: scope, age, a changed population, a file that does not match, an overdue plan and a promise made to someone else.
3. Write the corrected text for the second factor and the cache.

<details>
<summary>Compare with a worked solution</summary>

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `sha256(b"search tool 5.2").hexdigest()` | The digest of a few bytes, as text. The `b` marks bytes. The short text stands in for the real release file |
| `a.get("claims", set())` | Look up `claims`. When it is missing, use an empty set |
| `if missing := ...:` | Store a value and test it in one step. An empty set counts as false |
| `(age := (TODAY - a["day"]).days) > 365` | The same idea. Store the age in days, then compare it |
| `{a['due']:%d %b}` | Inside an f-string, write a date as day and short month, such as `26 Feb` |
| `'; '.join(...) or 'ready'` | Put the reasons on one line, or write `ready` when there are none |
| `[name for name, answer in ... if not problems(answer)]` | The names of the answers without a problem |

```python
from datetime import date
from hashlib import sha256

TODAY, CUSTOMER = date(2027, 3, 1), "Stonecroft"
DELIVERED = sha256(b"search tool 5.2").hexdigest()

register = {
    "encryption": {"claims": {"database", "files", "cache", "exports"},
                   "covers": {"database", "files"}, "day": date(2027, 1, 12)},
    "cache plan": {"due": date(2027, 2, 26), "done": False, "owner": "Ravi"},
    "SOC 2 type 1": {"day": date(2026, 9, 30)},
    "second factor": {"day": date(2026, 12, 2), "checked": 7, "today": 9},
    "components": {"digest": sha256(b"search tool 5.1").hexdigest(),
                   "day": date(2027, 1, 12)},
    "restore test": {"day": date(2026, 1, 20)},
    "incident notice": {"agreed_for": {"credit union"}},
}

def problems(a):
    found = []
    if missing := a.get("claims", set()) - a.get("covers", set()):
        found.append("no evidence for " + ", ".join(sorted(missing)))
    if "day" in a and (age := (TODAY - a["day"]).days) > 365:
        found.append(f"evidence is {age} days old")
    if a.get("checked") != a.get("today"):
        found.append(f"evidence covers {a['checked']} of {a['today']}")
    if "digest" in a and a["digest"] != DELIVERED:
        found.append("record belongs to another release")
    if "due" in a and not a["done"] and a["due"] < TODAY:
        found.append(f"plan overdue since {a['due']:%d %b}, ask {a['owner']}")
    if "agreed_for" in a and CUSTOMER not in a["agreed_for"]:
        found.append("promise was made to another customer")
    return found

for name, answer in register.items():
    print(f"{name}: {'; '.join(problems(answer)) or 'ready'}")

ready = [name for name, answer in register.items() if not problems(answer)]
assert ready == ["SOC 2 type 1"]
```

It prints this.

```text
encryption: no evidence for cache, exports
cache plan: plan overdue since 26 Feb, ask Ravi
SOC 2 type 1: ready
second factor: evidence covers 7 of 9
components: record belongs to another release
restore test: evidence is 405 days old
incident notice: promise was made to another customer
```

One answer out of seven can be sent today.

**Second factor.** Export the rule again before you write anything. If all 9 accounts have it, write "Every administrator account requires a second factor, 9 of 9 on 1 March 2027." If the export shows 8, that is your answer, with a fix and an owner.

**Cache.** Ask Ravi first. If the work is finished, get a dated settings export and move the cache into the evidence. If it is late, write "The search cache is not yet encrypted. It was planned for 26 February and is now due on" and add the date he confirms. Bea was given the old date, so tell her too.

**Check yourself.** Your program should list two reasons when an answer has two faults. Test it by making the encryption record two years old. A reviewer would also ask what happens to a register entry with no evidence at all. Here it prints "ready", which is wrong. Add a rule that refuses it.

</details>

## Quiz

1. A supplier holds a SOC 2 type 1 report. A customer asks for evidence that controls worked throughout last year. Which reply is accurate?
   - A. The report covers design at a point in time, so other evidence is needed
   - B. The report covers the whole year, because an independent accountant signed it
   - C. The report covers the whole year, provided that no control has changed since

2. A questionnaire asks you to agree to report incidents within 12 hours. Your contract says 48. Who should answer?
   - A. The engineer on call, who knows how fast alerts arrive
   - B. The sales lead, because the deal depends on it
   - C. The contract owner, using facts from engineering

3. A questionnaire asks whether data is encrypted at rest. Encryption covers the database but not an export folder, where files are deleted after two hours. Which answer helps the reviewer most?
   - A. Yes, because the database holds the main copy, with details on request
   - B. The database is, exports are not, and they are deleted after two hours
   - C. No, because one location fails, so the whole answer has to be negative

<details>
<summary>Answers and explanations</summary>

1. **A** — A type 1 report addresses whether controls were suitably designed at a point in time. Operation over a period needs a type 2 report or other dated records.
2. **C** — The question asks for a commitment. Engineering supplies detection times and the contract owner decides what to promise.
3. **B** — The reviewer can judge the size of the gap. A bare "yes" hides it and a bare "no" hides the protection that exists.

</details>

## Interview

Take two minutes. In a customer review, your own manager overstates a security feature. Score one point for each item.

- Correct the statement in the meeting with a specific fact.
- State the limitation and its effect on the customer.
- Promise only a follow-up you control.
- Leave a written list of open questions with owners.

## Handoff

Give the customer’s reviewer the corrected answers, the evidence list and the open items with dates. Give your own team the same list. The customer’s security and legal teams decide whether the remaining risk is acceptable.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**The same questions arrive in several formats.** Each status below was checked on 25 December 2026.

| What you may be sent or asked for | What it is | Status |
| --- | --- | --- |
| [CAIQ v4.1](https://cloudsecurityalliance.org/artifacts/star-level-1-security-questionnaire-caiq-v4-1) | Yes or no questions about a cloud service, from the Cloud Security Alliance, an industry body | Released 27 January 2026. A supplier can publish its answers in the [STAR Registry](https://cloudsecurityalliance.org/star/registry) |
| [SOC 2 report](https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services) | An independent accountant’s report, type 1 or type 2 | Paid for by the supplier. Written for readers who know the service, so expect a confidentiality agreement |
| The customer’s own spreadsheet | Anything from 20 to several hundred questions | Different for every customer. Ask which questions decide the outcome |

A published answer sheet can save a week. It is still the supplier describing itself, so treat it as an interview from [REG-01](../REG-01/README.md#key-idea).

**Know what sits behind the reviewer.** In the United States, three banking regulators, the Federal Reserve Board, the FDIC and the OCC, issued [joint guidance on third-party relationships](https://www.federalregister.gov/documents/2023/06/09/2023-12340/interagency-guidance-on-third-party-relationships-risk-management), final as of 6 June 2023. It addresses the banking organizations those three supervise. The agencies state that guidance does not have the force of law.

That text may soon change. In September 2026 the three agencies, joined by the National Credit Union Administration, [proposed new guidance to replace it](https://www.federalregister.gov/documents/2026/09/15/2026-18859/proposed-third-party-risk-management-guidance). Comments closed on 16 December 2026, after [an extension](https://www.federalregister.gov/documents/2026/11/18/2026-23416/proposed-third-party-risk-management-guidance-extension-of-comment-period). We found no final version on 25 December 2026. Bea works for a credit union, and her regulator did not issue the 2023 text, so do not quote it to her as her rule. Ask her what her team follows.

One passage of the 2023 text helps you anyway. It says a bank may not be able to get all the information it wants from a third party. The bank should then identify and document the limitation, understand the risk and consider alternatives, such as extra controls. That is a limitation doing its job. An honest "we cannot show you that" gives a careful reviewer something to work with.

**An answer has a life.**

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Checked: second person opens the record
    Checked --> Sent: customer named
    Sent --> Stale: system changes or date passes
    Stale --> Draft: new evidence collected
    Sent --> Corrected: error found
    Corrected --> Sent: customer told
```

An answer starts as a draft. A second person opens the record beside it, and it becomes checked. Once it goes to a named customer, it is sent. When the system changes or the evidence gets too old, it becomes stale and goes back to draft with new evidence. If someone finds an error in a sent answer, it is corrected, and the customer is told.

The arrow from sent to corrected is the one teams forget. Keep a list of who received which version. Without it you cannot tell anyone that an answer was wrong.

**Where the simple version breaks.**

- **Hundreds of questions, one Friday.** Sort them first. Reuse answers with fresh evidence. Send new facts to the person who runs that system. Send promises out on day one, because they take longest.
- **A tool drafts the answers.** Language models can match a new question to an old answer. They will also produce a confident "yes" with nothing behind it. Let the tool find the stored answer and its record. Let a person approve each line.
- **The evidence itself is sensitive.** A settings export can show server names and staff names. Share the smallest useful extract through a channel both sides approved.
- **Questions that assume another kind of system.** "Describe your data center guards" makes no sense for a tool the customer hosts. Say who is responsible for that control and why.

> [!TIP]
> Before the review meeting, agree with your colleagues who answers facts and who answers promises. Agree on one sentence anyone may use: "Let me check that and reply by tomorrow."

### A real case

The Pennsylvania State University does research under contracts with the US Department of Defense and NASA. Those contracts carried security requirements from a published standard, NIST SP 800-171. The version that applied had 110 of them. Defense contractors also had to report a score to the department. If a requirement was not yet met, they had to give the date by which they expected to meet them all. That is a dated plan, written into a contract.

In October 2024 the university agreed to pay $1.25 million to settle a claim by the US government. The [settlement agreement](https://www.justice.gov/opa/media/1374276/dl) sets out what the government claimed. It said that from November 2020 the university had disclosed that it had not implemented certain requirements. The government alleged that the university knowingly misstated the dates by which it expected to finish and did not pursue its plans to get there. The government also made claims about controls that were missing and a cloud provider that did not meet the required level. The case began with a whistleblower, a person who reports suspected wrongdoing. He was a former chief information officer of one of the university’s laboratories.

Read this with care. The [Department of Justice announcement](https://www.justice.gov/archives/opa/pr/pennsylvania-state-university-agrees-pay-125m-resolve-false-claims-act-allegations-relating) says that the claims are allegations only and that there was no determination of liability. The agreement states that it is neither an admission of liability by the university nor a concession by the government that its claims were weak.

Look at what the dispute was about. The government’s claims were not only about the gaps, which had been disclosed. They were also about the dates and plans beside them. A date is a claim about the future that someone can check later. So confirm it with the owner, track it, and tell the customer when it moves.

### Project task

Build an answer register that you could defend in a review. Allow 90 to 120 minutes. Use a tool you have built, or invent a small booking service. The customer is Ashcombe Homes, a fictional housing charity. You need Python and its standard library. The work prepares you for [CAP-04](../CAP-04/README.md), where a customer asks for proof about a release you hand over.

1. **Build the basic version.** Write ten questions in five areas: access, encryption, backups, incident notice and components. Answer each one in the finished-sheet format above. At least one answer must be a limitation, one a dated plan and one a promise that you leave open for its owner.
   **Check.** For every line marked evidence you can open a dated record, such as a settings file, a test result or a log. A reader who sees only the sheet can name your biggest open risk.
2. **Extend it with a checker.** Store the answers as JSON and write a program that lists every reason an answer is not ready: an absolute word, no record, a record older than the limit, a plan without an owner or past its date. A flagged word can be right, as in "every administrator, 7 of 7". Add a field that records who checked its scope, and let the program accept the word when that field is filled in.
   **Check.** Your ten answers pass. Then plant one fault of each kind. The program names all of them, and an answer with two faults shows both.
3. **Harden it for reuse.** Add the release digest to every record about a release, and add the list of customers each promise was made to. Produce the customer’s copy from an approved list of fields, so that internal notes stay behind. Then move the date forward by a year, change the release and run it again.
   **Check.** With the later date, every evidence line with a record older than the limit is refused. With the new release, every record tied to the old digest is refused. A search of the customer’s copy finds none of your internal notes. Finish with a five-minute review in which a partner asks "how do you know?" three times.

### Keep learning

- [CAIQ v4.1](https://cloudsecurityalliance.org/artifacts/star-level-1-security-questionnaire-caiq-v4-1). Read the description to see how a standard questionnaire is built. You can download it without an account. Suits an Intermediate reader.
- [STAR Registry](https://cloudsecurityalliance.org/star/registry). Look up a cloud company you use and read a few of its published answers. Mark which ones show scope and which only say yes. Suits an Intermediate reader.
- [NCSC supply chain security guidance](https://www.ncsc.gov.uk/collection/supply-chain-security) from the UK’s National Cyber Security Centre. Read the principles to see the review from the customer’s side. Suits an Intermediate reader.
- [AICPA SOC 2 guide, chapter 1 excerpt](https://catalogimages.wiley.com/images/db/pdf/9781945498602.excerpt.pdf). Read paragraphs 1.05 to 1.11 on the two types and the intended readers. Suits an Advanced reader.
- [NIST SP 800-161 Revision 1](https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final). A long guide to managing supplier risk across an organization. Read the introduction when you need to talk to a customer’s risk team. Suits an Advanced reader.

## Sources

- [CSA CAIQ v4.1](https://cloudsecurityalliance.org/artifacts/star-level-1-security-questionnaire-caiq-v4-1) is a published questionnaire of yes or no questions that customers can put to cloud providers. The page gives the release date of 27 January 2026.
- [AICPA SOC 2 guide, chapter 1 excerpt](https://catalogimages.wiley.com/images/db/pdf/9781945498602.excerpt.pdf) defines type 1 and type 2 examinations in paragraph 1.05 and the intended readers in paragraph 1.08.
- [FTC order on GoDaddy](https://www.ftc.gov/news-events/news/press-releases/2025/05/ftc-finalizes-order-godaddy-over-data-security-failures) shows a regulator acting on alleged misleading security claims and barring further misrepresentation.
- [12 CFR 748.1](https://www.ecfr.gov/current/title-12/section-748.1) paragraph (c) sets the reporting rule for federally insured credit unions in the United States. The [final rule](https://www.federalregister.gov/documents/2023/03/01/2023-03682/cyber-incident-notification-requirements-for-federally-insured-credit-unions) of 1 March 2023 gives the effective date.
- [Interagency guidance on third-party relationships](https://www.federalregister.gov/documents/2023/06/09/2023-12340/interagency-guidance-on-third-party-relationships-risk-management), published 9 June 2023, covers what a bank can do when information is missing. It also says that supervisory guidance does not have the force and effect of law. The [proposal of 15 September 2026](https://www.federalregister.gov/documents/2026/09/15/2026-18859/proposed-third-party-risk-management-guidance) would replace it, and a [later notice](https://www.federalregister.gov/documents/2026/11/18/2026-23416/proposed-third-party-risk-management-guidance-extension-of-comment-period) moved its comment deadline to 16 December 2026.
- [Settlement agreement with the Pennsylvania State University](https://www.justice.gov/opa/media/1374276/dl), recitals C to G, and the [Department of Justice announcement](https://www.justice.gov/archives/opa/pr/pennsylvania-state-university-agrees-pay-125m-resolve-false-claims-act-allegations-relating) are the sources for the real case.

---

[← Change windows, freezes and approvals](../REG-02/README.md) · [Regulated delivery](../../topics/REG.md) · [Incident notification clocks →](../REG-04/README.md)
