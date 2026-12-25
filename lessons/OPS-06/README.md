# OPS-06 · Reliability targets and incident response

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 6 of 8

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [OPS-05](../OPS-05/README.md)

**Goal.** Calculate a monthly reliability allowance and decide when current customer impact requires an immediate alert.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A reliability target should describe something the user depends on. A monthly allowance helps the team evaluate performance over time. An alert tells an operator that a problem needs attention now.

Suppose a bakery promises 99 of every 100 pickups will be ready on time. With 500 pickups it can miss five. Even two delays in a row may justify checking the oven now because every order currently baking could be affected.

## Scenario

A dispatcher sees a green status page while trucks are following old routes. A successful request can return an outdated location. Define **fresh** as a scheduled check that finds a position with an age between 0 and 60 seconds inclusive. Every expected check counts. A missed check is bad too.

The customer’s service level objective (SLO) is at least 99.9% fresh checks per month. The **error budget** is the number of bad checks they can tolerate while still meeting that goal.

```mermaid
flowchart TD
    A[Scheduled check] --> B{Position age from 0 to 60 seconds?}
    B -->|Yes| C[Count fresh]
    B -->|No or missing| D[Spend one unit of budget]
    D --> E[Check recent impact and alert]
```

## Worked example

1. For 30,000 scheduled checks in a fictional month, allow one bad result per thousand. Round down to whole events.
2. The prior part of the month has 26 bad checks. Read the latest five checks in chronological order. A missing value counts exactly once.
3. Track budget and paging separately. Paging means sending an urgent notification to the on-call person. Three consecutive bad samples at one site trigger a page even with budget left. An impossible negative age also counts as bad in this example.

The five ages are 20 seconds, 60 seconds, 81 seconds, missing and 92 seconds. The first two pass. The final three fail in a row, so page the operator now. The monthly allowance is 30 bad checks. Subtract 26 earlier failures and these three to see why one bad check remains in the budget even as the alert fires.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-06`.

<!-- run-example -->
```python
def bad(age):
    return age is None or age < 0 or age > 60

def page(ages):
    return len(ages) >= 3 and all(bad(x) for x in ages[-3:])

assert not bad(60) and bad(61) and bad(None)
assert not page([90, 95]) and page([65, None, 70])
ages = [20, 60, 81, None, 92]
remaining = 30_000 // 1000 - 26 - sum(map(bad, ages))
print("Budget left", remaining, "Page", page(ages))
```

```text
Budget left 1 Page True
```

</details>

## Practice

### 1. Quick check

A scheduled check shows an age of exactly 60 seconds. The following check never arrives. How many bad checks should the report count?

<details>
<summary>Check your reasoning</summary>

One. The first sample meets the inclusive limit. The missing sample still belongs in the total and counts as bad.

</details>

### 2. Hands-on task

Run an incident drill using the sample as the last five checks before 14:00 UTC. The 30,000 checks represent the full month’s planned total.

1. At 14:00 UTC, Depot 6 has failed its last three checks. Write a one-line alert naming the site, symptom, owner and first action.
2. Take two minutes to draft a customer update. Include what dispatch should do while the location feed is unreliable and when to expect the next update.
3. At 14:05 the next three ages are 25, 32 and 28. Add `print(page([25, 32, 28]))` to a scratch copy of the Python block and run it to test the alert condition. Decide which evidence you need before closing the incident.

<details>
<summary>Check your work</summary>

“Depot 6 location feed is stale for three checks. Fleet on-call, inspect the last source timestamp and queue depth.” At 14:00 tell dispatch to verify routes by phone and promise an update at 14:05. The three fresh checks clear this paging condition. Verify a newly sent position on the dispatcher’s screen, check the backlog has drained and ask dispatch to confirm. Fresh readings do not erase earlier failures. If all checks disappear, a separate monitor must detect the absent schedule.

</details>

## Quiz

1. How many bad checks can a 99.9% target tolerate across 30,000 checks?
   - A. 30
   - B. 300
   - C. 3

2. The alert requires three consecutive missing or stale positions. Ages from 0 to 60 seconds are fresh. Which sequence triggers it?
   - A. 61 seconds, missing, 65 seconds
   - B. Missing, 40 seconds, missing
   - C. 61 seconds, 60 seconds, 65 seconds

3. The last three checks are fresh again. How does this affect the earlier failures?
   - A. The monthly target is automatically met
   - B. The last three failures disappear from the budget
   - C. The immediate alert clears while prior bad checks stay counted

<details>
<summary>Answers and explanations</summary>

1. **A** — The permitted bad fraction is 0.1%, or one per thousand.
2. **A** — Ages 61 and 65 both exceed the limit, and the missing reading between them also counts as bad.
3. **C** — Short-term alerting and monthly performance cover different time periods.

</details>

## Interview

Take two minutes. Why page before the budget is spent? Score one point each for quantifying current harm, computing the remaining budget and giving a user-visible recovery check.

**Handoff.** The incident lead records the impact interval and gives fleet operations the next update time.

## Sources

- [Sloth example](https://github.com/slok/sloth/blob/main/examples/getting-started.yml) defines an event ratio and a 99.9% objective.
- [Prometheus alert rules](https://github.com/prometheus/prometheus/blob/main/docs/configuration/alerting_rules.md) explain pending alerts and runbook annotations. The sample’s consecutive-check rule is local.

---

[← Logs, metrics and distributed traces](../OPS-05/README.md) · [Deployment and operations](../../topics/OPS.md) · [Recovery, backups and continuity →](../OPS-07/README.md)
