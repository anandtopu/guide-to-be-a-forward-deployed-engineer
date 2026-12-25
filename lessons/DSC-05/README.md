# DSC-05 · Scope, constraints and acceptance

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 5 of 5

**30 minutes** · Beginner · Paper or optional Python 3.10+ · Builds on [DSC-02](../DSC-02/README.md), [DSC-04](../DSC-04/README.md)

**Goal.** Write an agreement that distinguishes a successful rehearsal from permission to go live.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **scope agreement** says exactly what you will test, how you will judge it and who can authorize the next step. A good agreement helps when a deadline slips.

For example, a manager can approve a mock-up after three staff members try it. Turning it on for paying customers may still require a privacy review. Writing down both decisions protects the team from making a promise it cannot keep.

Write two kinds of conditions. **Entry conditions** tell you whether a result would count as evidence. For example, both operators must have practiced with each screen before the comparison. **Acceptance conditions** tell you whether a valid result supports moving forward. For example, both operators must finish without sending a duplicate. A missing training session calls for rescheduling the comparison. A duplicate during a valid run calls for investigating the design. Record different next actions for those outcomes.

## Scenario

The support manager wants a Friday launch. Your team can rehearse a change before then. Agree on a trial with Jo, the operator, Kim, the sponsor, Lee, the data owner, and Noor, the lead responsible for live alerts.

## Worked example

Use this fictional one-page example. Read it aloud and underline every promise that depends on another person.

| Question | Agreement |
| --- | --- |
| What changes? | Jo tests an age-sorted view against the current view with identical staffing and arrivals. |
| What is needed? | Lee supplies 20 approved, de-identified cases including four urgent cases by Tuesday. |
| What counts? | Today 12 of 20 reach an owner within ten minutes. Require at least 16 of 20, all four urgent cases on time and zero duplicate assignments. |
| Who decides? | Kim reviews the results Friday. Passing permits a request to Noor for a supervised trial. |
| What remains excluded? | Live writes, automatic pages, staffing reductions and claims about other stores. |

```mermaid
flowchart TD
    A{Approved sample ready?} -->|No| B[Rehearse with invented cases]
    A -->|Yes| C[Run paired comparison]
    C --> D{All tests pass?}
    D -->|Yes| E[Request supervised trial]
    D -->|No| F[Keep current view]
```

Start with the question “Approved sample ready?” A demonstration with invented inputs can test a screen, but cannot satisfy the agreed comparison.

**Try a decision.** Seventeen cases were on time, including three urgent ones. There were no duplicates. The team must still hold the trial because one urgent case was late. The optional code assumes the approved sample includes exactly four urgent cases.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DSC-05`.

<!-- run-example -->
```python
def verdict(approved, total, timely, urgent_timely, duplicates):
    if not approved or total != 20 or not 0 <= urgent_timely <= timely <= total:
        return "insufficient evidence"
    if urgent_timely != 4 or timely < 16 or duplicates:
        return "hold"
    return "request trial"

assert verdict(True, 20, 16, 4, 0) == "request trial"
assert verdict(False, 20, 20, 4, 0) == "insufficient evidence"
assert verdict(True, 20, 19, 4, 1) == "hold"
print(verdict(True, 20, 17, 3, 0))
```
```text
hold
```

</details>

## Field case

### Agree on what happens when the clock runs out

A repair company will rehearse automatic reminders with 30 invented claims. The sponsor proposes “90% on time” and the technician asks, “If my phone is offline, does sending still count?”

Write the acceptance test before running the rehearsal. The customer wants technicians to see urgent work, so use receipt at the device. A server log can show the attempt even when the phone never gets it.

| Agreement item | Testable wording |
| --- | --- |
| Start and finish | From claim creation to first device receipt, at most five minutes |
| Eligible cases | All 30 claims, each observed for at least five minutes |
| Safety | All six urgent claims must arrive on time. No duplicate alerts. |
| Next step | The shift lead may request one staffed trial after a pass. |

In the rehearsal, 29 sends start promptly. Only 27 devices confirm receipt within five minutes. Two urgent receipts arrive late. The overall result is exactly 27 ÷ 30 = 90%. Hold the request because the urgent condition failed. Investigate offline devices and rehearse a phone fallback before repeating.

**Now the technician loses the receipt log** for three devices, including one urgent claim. The other 27 arrived on time. Can the team call this a pass or a proven delivery failure?

<details>
<summary>Separate missing evidence from a late receipt</summary>

Neither conclusion is justified. The urgent claim lacks proof of timely delivery. Keep the rollout on hold, recover independent receipt evidence if available or repeat the trial with working measurement. Do not shrink the agreed set to 27.

</details>

## Practice

### 1. Apply every condition

The team has 20 approved cases. Sixteen reach an owner in time, including all four urgent cases. There is one duplicate assignment. What should Kim decide? Name the check that decides it.

<details>
<summary>Check your answer</summary>

Hold the trial. Both timing tests pass, but one duplicate violates the requirement of zero. Fix the duplication and rerun the same comparison.

</details>

### 2. Renegotiate a missed deadline

Lee's export will arrive a week late. Rewrite Friday’s agreement in three lines.

1. Name what Jo can still demonstrate without the export.
2. State which decision Kim can make on Friday and which must wait.
3. Set a new checkpoint and preserve the original acceptance tests.

<details>
<summary>Example revision</summary>

Jo rehearses six invented cases and records usability issues. Friday, Kim can approve screen revisions. Move the comparison to the Friday after delivery and keep its original thresholds. Changing the denominator while retaining the same success claim would invalidate the comparison.

</details>

## Quiz

1. The agreed 20 cases arrive but only two are urgent. Can this sample prove the four-urgent-case requirement?
   - A. Yes, if every case is timely
   - B. No, the agreed urgent sample is missing
   - C. Yes, if both urgent cases pass

2. The rehearsal passes every check. Only Noor can authorize a live trial. What can Kim do next?
   - A. Permit automatic paging at the rehearsal site only
   - B. Ask Noor to authorize a supervised trial
   - C. Start a one-shift live trial with an operator watching

3. A comparison fails its safety check. What makes a retest fair?
   - A. Fix the cause and rerun with the same acceptance rules
   - B. Drop the failed cases
   - C. Lower the threshold after reviewing the results

<details>
<summary>Answers and explanations</summary>

1. **B** — A different case mix answers a different question. Obtain the agreed cases or agree to a new test before using its results.
2. **B** — The test gives Kim evidence for a request. Noor still owns the live routing decision.
3. **A** — Keeping the agreed criteria lets both sides interpret the new result against the same standard.

</details>

## Interview

In two minutes, explain the delay. Score one point each for dependency, revised artifact, unchanged safety criterion and named decision owner.

**Handoff.** Ask Lee to confirm the revised date. Jo keeps the existing queue active.

## Sources

- [Vergadia’s scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md#L5-L13) includes exclusions and ownership of a measured target.
- [Digital Services Playbook, Play 4](https://github.com/usds/playbook/blob/gh-pages/_plays/04.md#key-questions) supports small working increments with early feedback.

---

[← Value, feasibility and uncertainty](../DSC-04/README.md) · [Discovery and scope](../../topics/DSC.md) · [Choose another topic →](../../README.md#learn-by-topic)
