# OPS-06 · Reliability targets and incident response

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **30 minutes** · Builds on [OPS-05](../OPS-05/README.md)

## Scenario

A dispatcher sees a green status page while trucks are following old routes. A successful request can return an outdated location. Define **fresh** as a scheduled check that finds a position at most 60 seconds old. Every expected check counts. A missed check is bad too.

The customer’s service level objective (SLO) is at least 99.9% fresh checks per month. The **error budget** is the number of bad checks they can tolerate while still meeting that goal.

```mermaid
flowchart TD
    A[Scheduled check] --> B{Position at most 60 seconds old?}
    B -->|Yes| C[Count fresh]
    B -->|No or missing| D[Spend one unit of budget]
    D --> E[Check recent impact and alert]
```

1. For 30,000 scheduled checks in a fictional month, allow one bad result per thousand. Round down to whole events.
2. The prior part of the month has 26 bad checks. Read the final sample in chronological order. A missing value counts exactly once.
3. Track budget and paging separately. The example pages on three consecutive bad samples for one site, even with budget left.

Run the example from the guide root with `python3 tools/example.py OPS-06`.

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

## Practice

Write a one-line alert with site, symptom, owner and first action. At 14:00 UTC the last three checks at Depot 6 failed. In two minutes draft the first customer update. At 14:05 the next three ages are 25, 32 and 28. Decide what to verify before closing.

<details>
<summary>Check your work</summary>

“Depot 6 location feed is stale for three checks. Fleet on-call, inspect the last source timestamp and queue depth.” At 14:00 tell dispatch to verify routes by phone and promise an update at 14:05. The three fresh checks clear this paging condition. Verify a newly sent position on the dispatcher’s screen, check the backlog has drained and ask dispatch to confirm. Fresh readings do not erase earlier failures. If all checks disappear, a separate monitor must detect the absent schedule.

</details>

## Interview

Take two minutes. Why page before the budget is spent? Score one point each for quantifying current harm, computing the remaining budget and giving a user-visible recovery check.

**Handoff.** The incident lead records the impact interval and gives fleet operations the next update time.

## Sources

- [Sloth example](https://github.com/slok/sloth/blob/main/examples/getting-started.yml) defines an event ratio and a 99.9% objective.
- [Prometheus alert rules](https://github.com/prometheus/prometheus/blob/main/docs/configuration/alerting_rules.md) explain pending alerts and runbook annotations. The sample’s consecutive-check rule is local.
