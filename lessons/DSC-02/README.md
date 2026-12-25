# DSC-02 · Stakeholders and decision rights

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 2 of 5

**20 minutes** · Beginner · Paper or optional Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Leave a meeting knowing who can approve each step, what you can do today and what must wait.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **stakeholder** is someone who does the work, depends on it, pays for it or controls a risk. A **decision right** is the authority to approve one particular action.

Imagine your manager says, “The budget is approved. Show us a demo on Friday.” Does that include permission to copy customer records into the demo? You have a decision about money. You still need a decision about data.

**A useful question for your next meeting** is “Who can say yes to this step, and what will they need to see?” Ask it separately for funding, data access and changing a live system.

Try replacing the word “approved” with a full sentence. “The data owner permits the trainer to use fictional records for Tuesday’s rehearsal” identifies a person, action, resource and limit. You can now test a proposed change against the sentence. Adding another trainer changes the person. Using yesterday’s export changes the resource. Bring just the changed condition back to the approver. The rest of the rehearsal can usually continue within the original agreement.

## Scenario

> “Our last payment outage sat in the queue for twelve minutes. We have funding now. Can the software alert an engineer automatically?”

The support team calls an urgent alert a **page**. An operator must confirm each page before it goes out. The **on-call lead** is responsible for the team that responds. A false page wakes someone up. A missed page leaves a store unable to take payments.

You are the engineer building the pilot. Your task is to find a faster way to handle tickets while preserving the required human check.

## Worked example

### Step 1. Find the people behind the request

These four people work on the same pilot. Notice how the decision changes with the question.

| Person | Concern | Decision |
| --- | --- | --- |
| Jo, operator | Two tickets can look identical | Confirms each page after checking the account |
| Kim, sponsor | Stores lose sales while waiting | Funds the rehearsal and owns the target |
| Lee, data owner | Exports can include sensitive text | Permits only a synthetic replay this week |
| Noor, on-call lead | A false page wakes an engineer | Approves live routing rules and requires human review |

### Step 2. Turn the request into a safe trial

**You ask Jo** “Where do those twelve minutes go?”

**Jo** “The ticket is buried in the inbox. I can confirm an alert quickly once I see it.”

**You** “Let’s put the oldest waiting tickets at the top and time a rehearsal. You’ll still confirm each alert.”

```mermaid
flowchart TD
    A[Kim funds trial] --> B[Lee permits synthetic cases]
    B --> C[Jo rehearses a sorted queue]
    C --> D[Noor reviews evidence]
    D --> E[Separate decision on live trial]
```

### Step 3. Record the decision

| Can start now | Still on hold | Who follows up |
| --- | --- | --- |
| Jo times a sorted queue using fictional tickets. | Reading real tickets or changing live alerts. | Lee reviews the data request. Noor reviews the trial results. |

The sorted queue targets the long wait before anyone opens a ticket. Removing the confirmation step would change a safety rule and might save very little time.

**Optional code check.** Suppose funding and routing are approved. The example subtracts those approvals from the set needed to send a live alert. Predict which two checks remain.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DSC-02`.

<!-- run-example -->
```python
required = {"live data", "routing", "operator confirmation"}

def missing(grants):
    return sorted(required - grants)

assert missing(required) == []
assert missing({"routing", "live data"}) == ["operator confirmation"]
print(missing({"funding", "routing"}))
```
```text
['live data', 'operator confirmation']
```

</details>

## Field case

### When an approval has an expiry date

Lee sends a signed note for the fictional support pilot.

> “Jo may review 20 redacted tickets in the training room on Tuesday. Keep the files there. Delete the working copy before leaving.”

Redaction removes sensitive details from a copy. Kim asks you to send the team a screenshot for Friday’s meeting. It would save another trip to the training room. Jo can hide the customer names, but the image still includes ticket subjects and store numbers.

Write a **decision log**, a short record of the permission, its limits and the next unresolved question. Read the note as a set of conditions that must all hold together.

| Proposed use | Decision | Reason |
| --- | --- | --- |
| Jo reviews the redacted set on Tuesday in the room | Proceed | Matches the named user, place and date |
| Engineer downloads the same rows | Hold | Another person and location |
| Kim shares the screenshot on Friday | Hold | The screenshot carries ticket data beyond the approved session |

You can still show the layout using invented values. Ask Lee separately whether a summary with no ticket details can leave the room. Record the answer and the deletion check alongside the decision.

**A delegate replies** “A count is fine.” The slide lists one outage in a named two-person store. What would you send?

<details>
<summary>Check the proposed slide</summary>

Keep the slide back. A tiny group can make a person identifiable from context. Confirm the delegate’s authority and ask whether a combined count across stores is allowed. Use invented counts with a clear label until the scope is settled.

</details>

## Practice

### 1. Match a request to its owner

You can ask one person each question. Who would you ask for permission to read real tickets? Who decides whether to change the routing rule? Who presses the final confirmation button?

Try answering with people's names before looking back at the table.

<details>
<summary>Check your answer</summary>

Lee decides on data access. Noor decides on the routing rule. Jo confirms an individual alert. Kim can fund and prioritize the work but cannot grant those three permissions.

</details>

### 2. Write the message you would send today

Noor approves the routing design. Lee is unavailable. Kim wants a progress update in five minutes.

1. Write one sentence naming what Jo can test now.
2. Write one sentence naming the blocked action and why it matters.
3. Ask the right person for a decision. Include a fallback if they are away.

Use this sentence starter if you get stuck. “We can show [demo] by Friday. Before we [action], we need [decision] from [owner].”

<details>
<summary>Check the decision</summary>

“Jo can rehearse the sorted queue with fictional tickets by Friday. We’ll keep real records out of the demo until data access is approved. Kim, can you help us find Lee’s authorized delegate so we can schedule a supervised test?”

Check that your message gives a next step, keeps human confirmation and names the missing approval.

</details>

## Quiz

1. A sponsor funds the trial. Which action is already covered by that decision?
   - A. Read live customer records
   - B. Spend the approved budget on the agreed trial
   - C. Remove the human confirmation step

2. Lee approves live data and Noor approves routing. A new urgent ticket arrives. What is still required?
   - A. Jo, the operator, confirms the alert for that ticket
   - B. Kim, the sponsor, approves the same budget again
   - C. Lee approves the routing logic

3. Your data owner is on leave. Which plan keeps the project moving within its permissions?
   - A. Ask the project sponsor to approve live data as part of the existing budget
   - B. Limit the live export to five records while waiting for permission
   - C. Rehearse with approved fictional cases and locate the delegated approver

<details>
<summary>Answers and explanations</summary>

1. **B** — The sponsor controls the budget. Access and alerting rules have separate owners.
2. **A** — The operator checks each alert. A one-time design approval cannot replace that check.
3. **C** — The rehearsal can proceed without real data. A named delegate can resolve the remaining decision.

</details>

## Interview

In 90 seconds, answer “Why can’t we go live today?” Score one point each for naming the blocked decision, identifying its owner, preserving review and proposing useful work today.

**Handoff.** “Jo, rehearse sorting on fictional tickets. Record urgent waits for Noor. Kim will request Lee’s access decision before we schedule a live test.”

## Sources

- [Vergadia’s stakeholder map](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/stakeholder-map.md#L3-L12) prompts questions about incentives and who can block progress.
- [U.S. Digital Services Playbook, Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md#key-questions) explains the authority needed by an accountable product owner.

---

[← Turn a vague request into a pilot](../DSC-01/README.md) · [Discovery and scope](../../topics/DSC.md) · [Workflow observation and decomposition →](../DSC-03/README.md)
