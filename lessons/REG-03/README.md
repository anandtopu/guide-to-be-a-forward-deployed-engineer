# REG-03 · Security questionnaires and review meetings

[Home](../../README.md) / [Regulated delivery](../../topics/REG.md) / Lesson 3 of 6

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [REG-01](../REG-01/README.md), [SEC-07](../SEC-07/README.md)

**Goal.** Answer five security review questions with evidence, a limitation or a dated plan, and correct an answer that promises more than the system does.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **security questionnaire** is a list of questions a customer asks before trusting a supplier with its data. Each honest answer takes one of three forms. You show **evidence**, state a **limitation** or give a **dated plan**.

Imagine a neighbor asks whether your garage is safe for their bicycle. “Yes, totally safe” tells them nothing they can use. “It locks, the side window doesn’t, and the new latch goes on Friday” lets them decide whether to wait until Saturday.

Someone may read your “yes” again after an incident. A reviewer who finds one false answer starts to doubt the rest.

## Scenario

A credit union with 90,000 members is reviewing your loan document search tool. Its security analyst, Bea, sends a spreadsheet and wants it back on Friday. It is 11 January 2027. A colleague in sales has already filled in five answers to save time.

| Question | Drafted answer | What you find |
| --- | --- | --- |
| 1. Is data encrypted at rest? | All customer data is encrypted at rest. | True for the database and file store. A search cache on worker disks is not encrypted. |
| 2. Do you have a SOC 2 Type 2 report? | Yes, we have a type 2 report. | You hold a type 1 report as of 30 September 2026. |
| 3. Do administrators use a second factor? | Admin sign-in requires a second factor. | True. On 2 December 2026 an export showed the rule on all 7 administrator accounts, and test AT-31 refused a password alone. |
| 4. Is data deleted 30 days after we leave? | Backups keep deleted data for 35 more days. | True but vague. The last copy goes on day 65. |
| 5. Will you report incidents within 24 hours? | We will report any incident within 24 hours. | The standard contract says 72 hours after confirmation. |

### How it works

Question 2 depends on a definition. A SOC 2 report gives an independent accountant’s opinion on a supplier’s controls. A **type 1** report covers whether controls were suitably designed at a point in time. A **type 2** report also covers whether they operated effectively over a period, and it describes the tests and results. Your period started on 1 October 2026. The report is expected by 31 May 2027.

Question 5 asks for a promise. You can explain how detection works. The person who owns the contract must agree to any new deadline.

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

## Worked example

Correct the drafts one at a time.

1. **Encryption.** The word “all” is false. Write “The database and file store are encrypted at rest. A search cache on worker disks holds document excerpts for up to 24 hours and is not encrypted. Ravi will encrypt it by 26 February.” Attach the dated settings for the database and file store.
2. **SOC 2.** Write “We have a type 1 report as of 30 September 2026. The type 2 period began on 1 October and Mina expects the report by 31 May 2027.” Offer the type 1 report under a confidentiality agreement.
3. **Second factor.** Ready. Attach the dated export and test AT-31. The test covers one sign-in, and the export shows the rule applies to every administrator.
4. **Deletion.** Say what the customer experiences. “Live data is removed within 30 days. Backups expire 35 days later, so the last copy is gone by day 65.”
5. **Incident notice.** Send it to the contract owner. Tell Bea who will reply and when.

Bea can now see the open risk, a day of excerpts on worker disks until late February. She may accept it, ask for the cache to be turned off or delay the start. The old answer hid that choice.

The program below flags absolute words, missing or old evidence and plans without an owner. It cannot tell whether an answer is true. A person who knows the system must check that.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py REG-03`.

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

</details>

## Field case

### A colleague answers too quickly in the review meeting

A group of food testing laboratories holds a 45-minute review before going live on 1 February. Six people attend. Their security architect, Dev, asks “Can your support staff read our sample results?” Your account manager says “No, never.”

You know that is wrong. Support has an emergency access role that can open a record. It was used six times last quarter across all customers. Each use needs a second person’s approval and leaves a log entry.

Correct it now, calmly and with numbers.

> “I need to correct that. A support engineer can open a record in an emergency, if a second person approves. It happened six times last quarter, each with a log entry. I’ll send you a summary today, with customer names removed.”

This costs ten awkward seconds. Waiting would leave a false statement in Dev’s notes. Write down each open question with a name and a date, and read the list aloud before people leave.

**Dev makes an offer.** It is 18 January. “I’ll approve today if you confirm that this access will be removed before go-live.” Your engineers estimate three weeks. A setting that asks the customer to approve each session already exists. What do you say?

<details>
<summary>Answer without inventing a date</summary>

Three weeks from 18 January is 8 February, a week after go-live. Say so. Offer the per-session approval setting for 1 February and show it working before then. Offer removal as a plan, with a date the engineering owner has confirmed.

Dev can approve with a condition, move the go-live date or decline. A “yes” to keep the date would send the laboratories live on a false assurance.

</details>

## Practice

### 1. Rewrite one answer

A question asks “Are backups tested?” The draft says “Yes, backups are always tested.” The last restore test passed on 14 October 2026 and covered the main database. File attachments have never been restored. Write the answer.

<details>
<summary>Check your answer</summary>

“We restored the main database successfully on 14 October 2026. We have not yet tested restoring file attachments.” Then add an owner and a date for the attachment test. The draft claimed the full scope and gave no date.

</details>

### 2. Run a ten-minute review

1. Choose a tool you have built or use the search tool above. Write five questions a cautious customer would ask. Make at least one ask for a promise.
2. Answer each with evidence, a limitation or a dated plan. Put the promise in a separate list with the person who can agree to it.
3. Ask a partner to play the reviewer and challenge two answers with “How do you know?” The exercise passes if you can point to a dated record or say “I don’t know yet, I’ll reply by Thursday.”

<details>
<summary>Check your work</summary>

Look for three weak spots. A record with no date cannot show that a control works now. A limitation such as “some data is excluded” needs the data named. A plan owned by “the team” has no owner. Put a review date on each answer before you reuse it.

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
3. **B** — The reviewer can judge the size of the gap. A bare “yes” hides it and a bare “no” hides the protection that exists.

</details>

## Interview

Take two minutes. In a customer review, your own manager overstates a security feature. Score one point for each item.

- Correct the statement in the meeting with a specific fact.
- State the limitation and its effect on the customer.
- Promise only a follow-up you control.
- Leave a written list of open questions with owners.

## Handoff

Give the customer’s reviewer the corrected answers, the evidence list and the open items with dates. Give your own team the same list. The customer’s security and legal teams decide whether the remaining risk is acceptable.

## Sources

- [CSA CAIQ v4.1](https://cloudsecurityalliance.org/artifacts/star-level-1-security-questionnaire-caiq-v4-1) is a published questionnaire of yes or no questions that customers can put to cloud providers.
- [AICPA SOC 2 guide, chapter 1 excerpt](https://catalogimages.wiley.com/images/db/pdf/9781945498602.excerpt.pdf) defines type 1 and type 2 examinations in paragraph 1.05.
- [FTC order on GoDaddy](https://www.ftc.gov/news-events/news/press-releases/2025/05/ftc-finalizes-order-godaddy-over-data-security-failures) shows a regulator acting on alleged misleading security claims and barring further misrepresentation.

---

[← Change windows, freezes and approvals](../REG-02/README.md) · [Regulated delivery](../../topics/REG.md) · [Incident notification clocks →](../REG-04/README.md)
