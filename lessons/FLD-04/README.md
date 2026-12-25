# FLD-04 · Runbooks and technical handoff

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 4 of 6

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [OPS-06](../OPS-06/README.md), [FLD-01](../FLD-01/README.md)

**Goal.** Write recovery instructions another operator can follow without asking the author for help.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **runbook** gives someone an action, the result to expect and a choice if the result is wrong. Include how to return to the last working state.

Compare “Check the printer” with “Print one test label. If the barcode is blank, switch to the backup printer and scan the replacement label before sending an order.” The second instruction gives the operator a way to know when to stop.

## Scenario

A store manager needs to disable a broken pickup estimator before opening. The only engineer who knows its settings is unavailable. Write a **runbook**, a procedure another person can follow under pressure. A running process can still give the wrong answer.

## Worked example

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

**Try a bad setting.** A mistaken value of 40 minutes per item makes the estimate jump to 120 minutes. The operator disables version two and verifies that the same order returns to 15 minutes. That final check establishes that the fallback worked.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py FLD-04`.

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

</details>

## Practice

### 1. Write one missing branch

The old estimator gives 18 minutes for three items before your test. Should you enable version two? Write the next line in the runbook.

<details>
<summary>Check your answer</summary>

Stop the rollout and contact the shift lead. Check the fixture and current configuration. If you cannot reproduce the known result of 15, you cannot verify the fallback.

</details>

### 2. Watch another operator recover

1. Ask a partner to copy the example. Start with the rate of 40, then change it to 4, then to 0.
2. Without coaching, have them record the observed estimate, active version and final estimate each time.
3. Time recovery and add the first instruction they had to ask about. If alone, close the guide and try using just your checklist.

<details>
<summary>Check your work</summary>

The good rate leaves version two enabled. Zero and 120 both trigger fallback to 15. A “service healthy” response would miss both faults. If your partner struggles to find the switch, add its exact location and expected value. For a real system add access requirements, a named owner, environment, approved rollback command and a tested contact route. The function models one check only.

</details>

## Quiz

1. The new estimator returns HTTP 200 and a result of 120 minutes. The agreed result is 12. What should happen?
   - A. Disable the change and verify the previous estimate
   - B. Keep the new version because the service is reachable
   - C. Wait for a server error

2. What is the best evidence a new operator can recover the service?
   - A. The author read the steps aloud
   - B. A peer restored the expected estimate using only the runbook
   - C. The release log contains no warnings

3. The fallback also fails its known-order check. What should you do?
   - A. Report success because the flag was disabled
   - B. Stop expansion, record both results and escalate
   - C. Enable version two everywhere for comparison

<details>
<summary>Answers and explanations</summary>

1. **A** — The customer-visible result is wrong even though the service answered.
2. **B** — Unaided recovery tests both the procedure and its missing assumptions.
3. **B** — Disabling a flag is an action. A correct customer result is the recovery check.

</details>

## Interview

In 90 seconds explain why a written procedure might still fail. Score one point each for verifying access, observing an unaided attempt and testing fallback with real output.

**Handoff.** The store lead owns the completed checklist. Schedule another drill whenever the flag, fixture or fallback changes.

## Sources

- [Play 10](https://github.com/usds/playbook/blob/gh-pages/_plays/10.md) links repeatable deployments to functional testing.
- [Play 3](https://github.com/usds/playbook/blob/gh-pages/_plays/03.md) asks whether users can finish unaided and understand their current step.

---

[← Escalation and expectation management](../FLD-03/README.md) · [Customer delivery](../../topics/FLD.md) · [Product feedback and reusable patterns →](../FLD-05/README.md)
