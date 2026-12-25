# DSC-02 · Stakeholders and decision rights

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Beginner · 20 minutes · Paper or optional Python 3.10+** · Builds on [DSC-01](../DSC-01/README.md).

## Scenario

In [the support pilot](../DSC-01/README.md), a payment outage waited twelve minutes before anyone opened the ticket. The sponsor wants to skip review for repeat incidents. The on-call lead says a person must confirm every urgent page. Can you speed up the queue while keeping that promise?

A **decision right** is permission to settle a particular question. Split a broad request like “approve this pilot” into decisions a named person can actually make. The people and policy here are fictional.

## Map the decisions

Copy this table. Cover the last column and ask each person one question before revealing their answer.

| Person | Concern | Decision |
| --- | --- | --- |
| Jo, operator | Two tickets can look identical | Confirms each page after checking the account |
| Kim, sponsor | Stores lose sales while waiting | Funds the rehearsal and owns the target |
| Lee, data owner | Exports can include sensitive text | Permits only a synthetic replay this week |
| Noor, on-call lead | A false page wakes an engineer | Approves live routing rules and requires human review |

```mermaid
flowchart TD
    A[Kim funds trial] --> B[Lee permits synthetic cases]
    B --> C[Jo rehearses a sorted queue]
    C --> D[Noor reviews evidence]
    D --> E[Separate decision on live trial]
```

Read each arrow as the next conversation. Kim can pay for a trial. Only Lee can release an export. Neither can waive Noor’s rule. Make the oldest waiting ticket easier to see and keep Jo’s confirmation.

On paper, cross off completed approvals. Alternatively, save the snippet as `check.py` in a scratch folder and run `python3 check.py`. It models the required approvals for one live page.

Run the example from the guide root with `python3 tools/example.py DSC-02`.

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

## Practice

Take five minutes. Noor approves the routing design. Lee is unavailable. Write down what can proceed, what must wait and who can unblock it.

<details>
<summary>Check the decision</summary>

Jo can rehearse using the already approved fictional cases. Hold real tickets until Lee or a documented delegate authorizes live use. Each page still requires operator confirmation. If your answer accepts a sponsor email, check which row actually controls data access.

</details>

## Interview

In 90 seconds, answer “Why can’t we go live today?” Score one point each for naming the blocked decision, identifying its owner, preserving review and proposing useful work today.

**Handoff.** “Jo, rehearse sorting on fictional tickets. Record urgent waits for Noor. Kim will request Lee’s access decision before we schedule a live test.”

## Sources

- [Vergadia’s stakeholder map](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/stakeholder-map.md) prompts questions about incentives and who can block progress.
- [U.S. Digital Services Playbook, Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md) explains the authority needed by an accountable product owner.
