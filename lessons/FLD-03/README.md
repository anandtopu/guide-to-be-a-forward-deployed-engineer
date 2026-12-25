# FLD-03 · Escalation and expectation management

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **20 minutes** · Builds on [DSC-02](../DSC-02/README.md), [OPS-06](../OPS-06/README.md)

## Scenario

At 14:00 UTC, 18 of 60 stores have inventory data older than five minutes. Checkout is still available. A vendor maintenance window overlaps the outage. The sponsor wants a cause and a restoration time now.

An escalation asks a named person to take a specific action. An update tells affected people what to do while that action is underway. Both need a clock.

```mermaid
flowchart TD
    A[Verify customer impact] --> B[Give operators a workaround]
    B --> C[Escalate to inventory on-call]
    C --> D[Set next update time]
    D --> E[Report progress even if unresolved]
```

1. Tell stores which decisions are unsafe. The route to the vendor is an investigation lead. No causal link has been established.
2. Ask inventory on-call to compare source timestamps with queue lag and acknowledge within five minutes. Escalate to the incident lead if nobody acknowledges.
3. Choose a fifteen-minute update cadence for this exercise. Check the timestamp arithmetic, including midnight rollover. This commitment concerns communication only.

Run the example from the guide root with `python3 tools/example.py FLD-03`.

<!-- run-example -->
```python
from datetime import datetime, timedelta, timezone

def due(now):
    return (now + timedelta(minutes=15)).strftime("%d %H:%M UTC")

start = datetime(2026, 4, 3, 14, tzinfo=timezone.utc)
assert due(start) == "03 14:15 UTC"
assert due(start.replace(hour=23, minute=55)) == "04 00:10 UTC"
print(f"{18 / 60:.0%} affected, next update on day {due(start)}")
```

```text
30% affected, next update on day 03 14:15 UTC
```

## Practice

Write five sentences and read them aloud in one minute. Cover impact, known facts, uncertainty, workaround and the next update. At 14:15 five stores remain stale. Practice an update that avoids declaring full recovery.

<details>
<summary>Check your work</summary>

“Inventory is stale at 18 of our 60 stores. Checkout remains available and inventory on-call is tracing delivery delays. We have no confirmed cause or recovery time. Confirm stock by phone before promising pickup. I will update you at 14:15 UTC.”

At 14:15 give the new count and retain the workaround at affected stores. Commit to 14:30 UTC. A technical detail such as queue depth helps on-call but leaves cashiers without a decision.

</details>

## Interview

In 60 seconds respond to “Was it the vendor?” Award one point each for separating evidence from timing, describing an investigation, naming an owner and committing to the next update.

**Handoff.** Record acknowledgments and verify a new inventory change at each affected site before closing.

## Sources

- [Vergadia’s customer skills](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/five-skills.md) adapts explanations to the listener and emphasizes follow-through.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md) connects system performance and user behavior to service improvements.
