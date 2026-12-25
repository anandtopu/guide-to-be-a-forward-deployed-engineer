# OPS-04 · Delivery pipelines and rollback

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 4 of 10

**35 minutes** · Intermediate · Python 3.10+ with SQLite · Builds on [OPS-02](../OPS-02/README.md), [ENG-05](../ENG-05/README.md)

**Goal.** Limit a release to one account and verify that turning it off leaves both older reads and writes working.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A delivery pipeline is a repeatable sequence of checks and release steps. A rollback returns the service to a known working behavior. The database may already contain changes from the new release.

A school adds an optional emergency phone field. If an older form still submits a student’s name and class, the database must know which fields those values belong to. Testing only the new form could leave the school unable to switch back.

Separate deploying code from enabling behavior. A **feature flag** can send only one account through the new path while everyone runs the same binary. A **canary** is the small group exposed first so you can compare outcomes before expanding. Pick a meaningful group, an observation window and a stop rule beforehand. Zero errors from a pilot account that received zero relevant requests tells you little.

## Scenario

A new routing rule should prioritize payment outages. A process can start successfully while sending urgent tickets to the wrong queue. Release to one fictional account first, then prove the previous behavior still works after a schema change.

A **feature flag** selects a behavior at runtime. A **canary** exposes a change to a small group before wider release. Reverting the flag can limit harm while the team decides whether to restore an older application build.

### Rehearse a release

```mermaid
flowchart TD
    A[Build versioned artifact] --> B[Unit and contract tests]
    B --> C[Add optional column]
    C --> D[Enable for Alder]
    D --> E{Synthetic urgent case reaches on-call?}
    E -->|Yes| F[Observe before expanding]
    E -->|No| G[Disable and verify old path]
```

The artifact is the packaged program. Build it once and move that same version through testing and deployment. Test both applications against the expanded schema, meaning the new table layout. Keep existing columns available until old applications are retired. A **smoke check** is a short test of an important user action after deployment.

## Worked example

Send the same synthetic urgent ticket, ID 1, through each routing rule. Birch uses the original rule and reaches `on-call`. Alder has the new rule enabled and reaches `normal`. That difference fails the release check. Remove Alder from the enabled set and repeat the request. It now reaches `on-call` even with the new optional column still in the table.

Save the Python example as `release.py` and run `python3 release.py`. This simulation intentionally routes an urgent case incorrectly. It uses no live queues.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-04`.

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

</details>

## Field case

### The app rolls back but the reports still break

A subscription company is moving from whole-dollar invoices to cents. The release adds an `amount_cents` column. Old workers read `amount_dollars` as an integer. A small rollout succeeds until a discounted invoice for $12.75 reaches the old reporting worker.

| Invoice | Whole dollars | Cents | Old reader sees |
| --- | --- | --- | --- |
| Before migration | 20 | Missing | $20 |
| Both writers compatible | 20 | 2,000 | $20 |
| Discount enabled | 12 | 1,275 | $12, short by $0.75 |

The last row illustrates a **lossy conversion**. Two columns alone cannot make an older program understand fractions. A rollback of application code would expose the same incompatible value again.

1. Add the new column. Upgrade every writer to save both values in one transaction for whole amounts. Once older writers have drained, backfill missing cents by multiplying whole dollars by 100. Reconcile sums and missing rows before switching readers.
2. Upgrade readers, including reports and exports, while keeping fractional invoices disabled.
3. Compare totals from a rehearsal including $12.75. Enable fractional writes only once the supported recovery version can read cents. Retire the old column separately.

**Decide at the incident desk.** A fractional invoice has already been issued. Should you immediately restore the whole-dollar reader?

<details>
<summary>Protect the invoice history</summary>

Pause further fractional issuance. Keep the exact cent value and locate all affected reports. Route reads to a verified cents-capable version, reconcile totals with finance and reissue incorrect reports through the approved process. Rounding historical invoices to make the rollback work would change money owed.

</details>

## Practice

### 1. Quick check

A new build starts normally but sends an urgent case to the normal queue. What should the first release check report?

<details>
<summary>Check your reasoning</summary>

The business check failed. Disable the new behavior for the trial account and verify the same urgent input reaches the correct queue again.

</details>

### 2. Hands-on task

Test whether an older writer still works. Allow ten minutes.

1. In `release.py`, locate the last successful check after rollback. Insert the practice statements between it and `db.close()`.
2. Write ticket 2 with priority `normal` using just the two columns the old program knows. Read the new column for ticket 2 and check how SQLite represents an absent value in Python.
3. Read ticket 1 again. Then try the two-value insert without naming the columns in a separate run. Describe what could block a rollback.

<details>
<summary>Check compatibility</summary>

Use `INSERT INTO tickets(id, priority) VALUES (2, 'normal')`. Selecting `suggestion` for ticket 2 should return SQL null. If an old insert supplies two unnamed values, SQLite expects all three columns. Fix the older writer before the migration or postpone the change.

After the named insert, `db.execute("SELECT suggestion FROM tickets WHERE id=2").fetchone()` returns `(None,)`. Ticket 1 should still have priority `urgent`. The two-value insert without a column list should fail with a column-count error.

</details>

## Quiz

1. Why promote the same build from testing to the first trial account?
   - A. It makes schema compatibility unnecessary
   - B. It avoids changing the program between verification and use
   - C. It guarantees business rules are correct

2. A release starts writing fractional invoices. The last version can read only whole dollars. Which recovery step protects amounts already issued?
   - A. Switch all readers back immediately
   - B. Pause new fractional writes and use a verified cents-capable reader
   - C. Round past invoices to match the old schema

3. What should happen after the flag is disabled?
   - A. Erase deployment records
   - B. Expand immediately to all accounts
   - C. Reconcile earlier misroutes and verify current routing

<details>
<summary>Answers and explanations</summary>

1. **B** — Rebuilding between stages can introduce differences from the tested artifact.
2. **B** — Restoring an older binary would misread existing records. Preserve the original amounts and reconcile affected reports.
3. **C** — Restoring the previous behavior cannot undo actions already taken.

</details>

## Interview

In two minutes, score one point each for limiting exposure, checking behavior, testing old writes and describing how to reconcile earlier misroutes.

**Handoff.** Tell support the flag is off. Review affected cases before declaring recovery. Disabling a flag cannot undo pages already sent.

## Sources

- [Kubernetes deployments](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md) describe rollout history and what a rollback restores.
- [Kubernetes probes](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md) explain readiness checks that complement a business-level test.

---

[← Cloud, private networks and infrastructure as code](../OPS-03/README.md) · [Deployment and operations](../../topics/OPS.md) · [Logs, metrics and distributed traces →](../OPS-05/README.md)
