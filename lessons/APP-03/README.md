# APP-03 · Concurrent edits and optimistic UI

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Python 3.10+ with SQLite** · Builds on [APP-02](../APP-02/README.md).

## Scenario

Mei and Sam both open ticket 42. Mei assigns it to Shipping. Sam, looking at an older copy, selects Refunds. Silent overwrites make ownership unpredictable. Protect the confirmed owner and preserve Sam’s draft for review.

## Separate draft from confirmation

An **optimistic interface** immediately shows a proposed edit while the server decides. Give it a visible “Saving” status. Each tab keeps the version it actually read. With HTTP, a strong `ETag` identifies that version and `If-Match` carries it back.

```mermaid
sequenceDiagram
    participant A as Mei
    participant S as Service
    participant B as Sam
    S->>A: Ticket 42 version 1
    S->>B: Ticket 42 version 1
    A->>S: Ship if version 1
    S->>A: Saved version 2
    B->>S: Refund if version 1
    S->>B: 412 reload and compare
```

The second tab learns of the conflict because the server checks and changes the version in one operation. Checking first and writing later leaves room for another write in between.

## Reproduce the race

Save this offline simulation as `tabs.py`. Run `python3 tabs.py`. Two snapshots model two open tabs. One SQL statement makes the check atomic. Assume the service already verified each operator’s access to this ticket.

Run the example from the guide root with `python3 tools/example.py APP-03`.

<!-- run-example -->
```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tickets(id INTEGER PRIMARY KEY, team TEXT, version INTEGER)")
db.execute("INSERT INTO tickets VALUES(42, 'Intake', 1)")

def read():
    return db.execute("SELECT team, version FROM tickets WHERE id=42").fetchone()

def save(team, version):
    with db:
        result = db.execute(
            "UPDATE tickets SET team=?, version=version+1 WHERE id=42 AND version=?",
            (team, version))
        return 200 if result.rowcount else 412

mei, sam = read(), read()
draft = "Refunds"
assert save("Shipping", mei[1]) == 200
status = save(draft, sam[1])
assert status == 412 and read() == ("Shipping", 2)
print(status, "current:", read()[0], "draft:", draft)
db.close()
```
```text
412 current: Shipping draft: Refunds
```

## Practice

Take ten minutes. Swap the save order, update the assertions and sketch Mei’s conflict screen. Include actions for both accepting and revising the current assignment.

<details>
<summary>Expected state</summary>

Sam saves Refunds at version 2. Mei sees 412, confirmed Refunds and draft Shipping. Offer “Discard draft” or “Review changes.” Require explicit confirmation before resubmitting against version 2. If both writes succeed, inspect the version predicate and increment.

</details>

## Interview

In two minutes, defend retaining a stale draft. Score one point each for the atomic check, distinct pending state, explicit review and a test with reversed arrival order.

**Handoff.** Ask support to verify both tab orders and confirm that a rejected edit never displays “Saved.”

## Sources

- [MDN on ETag](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/etag/index.md) explains resource version identifiers.
- [MDN on If-Match](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/if-match/index.md) describes strong comparisons and failed preconditions.
