# FLD-04 · Runbooks and technical handoff

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **30 minutes** · Builds on [OPS-06](../OPS-06/README.md), [FLD-01](../FLD-01/README.md)

## Scenario

A store manager needs to disable a broken pickup estimator before opening. The only engineer who knows its settings is unavailable. Write a **runbook**, a procedure another person can follow under pressure. A running process can still give the wrong answer.

```mermaid
flowchart TD
    A[Record current version] --> B[Enable new estimator on one store]
    B --> C{Known order returns 12 minutes?}
    C -->|Yes| D[Record result]
    C -->|No| E[Disable and verify old estimate]
```

Give a partner these steps. Use only the toy service below. The agreed fixture is a three-item order. Classic estimates five minutes per item. Version two should use four.

1. Verify that Classic returns 15. If it does not, stop and contact the shift lead.
2. Turn on version two for the test store and run the same order. Expect 12. Record version and actual minutes.
3. On any mismatch disable version two. Verify 15 again. Escalate if the fallback check fails. Do not enable more sites.

Run the example from the guide root with `python3 tools/example.py FLD-04`.

<!-- run-example -->
```python
def estimate(enabled, per_item):
    return 3 * (per_item if enabled else 5)

def deploy(rate):
    assert estimate(False, rate) == 15
    observed = estimate(True, rate)
    keep = observed == 12
    return observed, keep, estimate(keep, rate)

assert deploy(4) == (12, True, 12)
assert deploy(0) == (0, False, 15)
print("New estimate, enabled, final estimate", deploy(40))
```

```text
New estimate, enabled, final estimate (120, False, 15)
```

## Practice

Ask your partner to change the final rate from 40 to 4, then simulate a zero estimate. Without coaching, have them identify the active version and record all three outcomes. Time the recovery. If alone, close the guide and try using just your written checklist.

<details>
<summary>Check your work</summary>

The good rate leaves version two enabled. Zero and 120 both trigger fallback to 15. A “service healthy” response would miss both faults. If your partner struggles to find the switch, add its exact location and expected value. For a real system add access requirements, a named owner, environment, approved rollback command and a tested contact route. The function models one check only.

</details>

## Interview

In 90 seconds explain why a written procedure might still fail. Score one point each for verifying access, observing an unaided attempt and testing fallback with real output.

**Handoff.** The store lead owns the completed checklist. Schedule another drill whenever the flag, fixture or fallback changes.

## Sources

- [Play 10](https://github.com/usds/playbook/blob/gh-pages/_plays/10.md) links repeatable deployments to functional testing.
- [Play 3](https://github.com/usds/playbook/blob/gh-pages/_plays/03.md) asks whether users can finish unaided and understand their current step.
