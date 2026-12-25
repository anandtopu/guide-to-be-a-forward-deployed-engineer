# DSC-05 · Scope, constraints and acceptance

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Beginner · 30 minutes · Paper or optional Python 3.10+** · Builds on [DSC-02](../DSC-02/README.md) and [DSC-04](../DSC-04/README.md).

## Scenario

The support manager wants a Friday launch. Your team can rehearse a change before then. A **scope agreement** tells both sides what evidence the rehearsal can produce, who decides and what remains outside the commitment. Draft the acceptance tests before you see results.

## Write the agreement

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

Follow the upper branch first. A demonstration with invented inputs can test a screen, but cannot satisfy the agreed comparison.

For 17 on time, only three urgent cases on time and no duplicates, predict the verdict. Check on paper or save as `accept.py` and run `python3 accept.py`.

Run the example from the guide root with `python3 tools/example.py DSC-05`.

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

## Practice

In seven minutes, rewrite Friday’s agreement when Lee’s export slips a week. Include what Jo will deliver, what Kim can decide and the next checkpoint.

<details>
<summary>Example revision</summary>

Jo rehearses six invented cases and records usability issues. Friday, Kim can approve screen revisions. Move the comparison to the Friday after delivery and keep its original thresholds. Changing the denominator while retaining the same success claim would invalidate the comparison.

</details>

## Interview

In two minutes, explain the delay. Score one point each for dependency, revised artifact, unchanged safety criterion and named decision owner.

**Handoff.** Ask Lee to confirm the revised date. Jo keeps the existing queue active.

## Sources

- [Vergadia’s scope template](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/one-page-scope.md) includes exclusions and ownership of a measured target.
- [Digital Services Playbook, Play 4](https://github.com/usds/playbook/blob/gh-pages/_plays/04.md) supports small working increments with early feedback.
