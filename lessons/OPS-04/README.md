# OPS-04 · Delivery pipelines and rollback

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Python 3.10+ with SQLite** · Builds on [OPS-02](../OPS-02/README.md) and [ENG-05](../ENG-05/README.md).

## Scenario

A new routing rule should prioritize payment outages. A process can start successfully while sending urgent tickets to the wrong queue. Release to one fictional account first, then prove the previous behavior still works after a schema change.

A **feature flag** selects a behavior at runtime. A **canary** exposes a change to a small group before wider release. Reverting the flag can limit harm while the team decides whether to restore an older application build.

## Rehearse a release

```mermaid
flowchart TD
    A[Build versioned artifact] --> B[Unit and contract tests]
    B --> C[Add optional column]
    C --> D[Enable for Alder]
    D --> E{Synthetic urgent case reaches on-call?}
    E -->|Yes| F[Observe before expanding]
    E -->|No| G[Disable and verify old path]
```

Build once and promote the same artifact. Test both versions against the expanded schema. Keep existing columns available until old applications are retired. A **smoke check** is a short test of an important user action after deployment.

Save as `release.py` and run `python3 release.py`. This simulation intentionally routes an urgent case incorrectly. It uses no live queues.

Run the example from the guide root with `python3 tools/example.py OPS-04`.

<!-- run-example -->
```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tickets (id INTEGER PRIMARY KEY, priority TEXT)")
db.execute("INSERT INTO tickets VALUES (1, 'urgent')")
db.execute("ALTER TABLE tickets ADD COLUMN suggestion TEXT")
enabled = {"Alder"}

def route(account):
    priority, = db.execute("SELECT priority FROM tickets WHERE id=1").fetchone()
    if account in enabled:
        return "normal"
    return "on-call" if priority == "urgent" else "normal"

assert route("Birch") == "on-call"
assert route("Alder") != "on-call"
if route("Alder") != "on-call":
    enabled.remove("Alder")
print("after rollback:", route("Alder"))
assert route("Alder") == "on-call"
db.close()
```
```text
after rollback: on-call
```

## Practice

Take ten minutes. Add a legacy write after rollback and before `db.close()`. Insert ticket 2 with normal priority. Verify that its new column can remain empty and ticket 1 remains readable.

<details>
<summary>Check compatibility</summary>

Use `INSERT INTO tickets(id, priority) VALUES (2, 'normal')`. Selecting `suggestion` for ticket 2 should return SQL null. If an old insert supplies two unnamed values, SQLite expects all three columns. Fix the older writer before the migration or postpone the change.

</details>

## Interview

In two minutes, score one point each for limiting exposure, checking behavior, testing old writes and describing how to reconcile earlier misroutes.

**Handoff.** Tell support the flag is off. Review affected cases before declaring recovery. Disabling a flag cannot undo pages already sent.

## Sources

- [Kubernetes deployments](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md) describe rollout history and what a rollback restores.
- [Kubernetes probes](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md) explain readiness checks that complement a business-level test.
