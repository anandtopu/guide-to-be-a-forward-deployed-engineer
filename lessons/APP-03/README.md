# APP-03 · Concurrent edits and optimistic UI

[Home](../../README.md) / [Customer applications](../../topics/APP.md) / Lesson 3 of 4

**35 minutes** · Intermediate · Python 3.10+ with SQLite · Builds on [APP-02](../APP-02/README.md)

**Goal.** Reject an edit based on an old version and let the operator recover their work.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

When two people read the same record, the second person to save may be unaware of the first edit. A version check lets the service spot this conflict before it writes.

Two planners open a rota at revision 6. One changes Tuesday and saves revision 7. The second edits Friday. Saving the entire old rota would undo Tuesday. Reapplying the Friday change after reviewing revision 7 can preserve both decisions.

A **lost update** is a successful change erased by a later save based on stale data. In an optimistic design you let people edit in parallel and settle conflicts at save time. A database lock instead makes competing writes wait while a short transaction finishes. Holding a lock while a person considers a form can block everyone else for minutes. Prefer a short check at submission when collisions are uncommon and users can resolve them.

## Scenario

Mei and Sam both open ticket 42. Mei assigns it to Shipping. Sam, looking at an older copy, selects Refunds. Silent overwrites make ownership unpredictable. Protect the confirmed owner and preserve Sam’s draft for review.

### Separate draft from confirmation

An **optimistic interface** immediately shows a proposed edit while the server decides. Give it a visible “Saving” status. Each tab keeps the version it actually read. With HTTP, a strong `ETag` is a server-issued label for a particular representation. The client sends that label back in `If-Match`. A mismatch produces HTTP 412, meaning the required condition failed.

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

## Worked example

Both tabs show **Intake** as the owner of ticket 42 at version 1. The service has already checked both operators’ access.

| Save attempt | Version the tab sends | What the database does |
| --- | --- | --- |
| Mei chooses Shipping | 1 | Finds version 1, saves Shipping and advances to version 2. The service returns 200. |
| Sam chooses Refunds | 1 | Finds no row for ticket 42 at version 1. Nothing changes and the service returns 412. |

A single SQL statement checks the version and changes the row together. Sam’s tab can now show **Shipping** as the current owner and **Refunds** as the unsaved draft.

Save this offline simulation as `tabs.py` and run `python3 tabs.py`.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py APP-03`.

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

</details>

## Field case

### Two harmless edits overbook a loading bay

A bay can take 12 pallets. Both planners open booking B8 at revision 9. One changes the number of trucks. The other edits pallets per truck. The controls are different, so the product manager suggests merging the changes automatically.

| Version | Trucks | Pallets per truck | Space required |
| --- | --- | --- | --- |
| Original | 2 | 4 | 8 |
| First planner's save | 3 | 4 | 12 |
| Second planner's draft | 2 | 5 | 10 |
| Proposed merge | 3 | 5 | 15 |

A **business invariant** is a rule that must hold after every accepted change. Here it is `trucks × pallets_per_truck ≤ 12`. Version checks catch a stale starting point. Only checking the proposed combined state catches the capacity breach.

After the first save, reject the second planner's revision 9 edit. Load revision 10 and show “3 trucks confirmed. Applying your change to those three trucks would require 15 spaces. Only 12 are available.” Preserve the draft. When the user revises it, check capacity and expected version together on the server.

**Try a different boundary.** The bay now has two separate bookings. Each planner increases a different booking from 5 to 7 pallets. Is a version per booking enough?

<details>
<summary>Trace the competing writes</summary>

Each sees 7 + 5 = 12. Both can save their own unchanged version while the combined load reaches 14. Coordinate writes through one shared bay and time-slot record. For example, lock it inside a transaction, recompute the total, and commit only if it fits. Every writer must follow that rule.

</details>

## Practice

### 1. Quick check

If the service reports 412 for Sam, which team owns the ticket and what should remain on Sam’s screen?

<details>
<summary>Check your reasoning</summary>

Shipping is confirmed. Show Refunds as an unsaved draft beside the newer assignment so Sam can compare them.

</details>

### 2. Hands-on task

Reverse the race in ten minutes.

1. In `tabs.py`, keep both initial reads. Save Refunds using Sam’s original version first. Check the returned status.
2. Store Mei’s Shipping proposal in `draft`. Attempt to save it with her original version. Predict the returned status and the result of `read()`.
3. Update the assertions and run the file. Sketch Mei’s conflict screen with separate actions for accepting or revising the current assignment.

<details>
<summary>Expected state</summary>

Sam saves Refunds at version 2. Mei sees 412, confirmed Refunds and draft Shipping. Offer “Discard draft” or “Review changes.” Require explicit confirmation before resubmitting against version 2. If both writes succeed, inspect the version predicate and increment.

</details>

## Quiz

1. A booking allows at most 20 boxes. One edit raises shipments from 2 to 4. Another changes boxes per shipment from 4 to 6. What should happen when combining the drafts?
   - A. Apply both because they edit different fields
   - B. Save the combined row and increment its version twice
   - C. Recheck capacity and block the combined change

2. Why put the version check inside the SQL update?
   - A. It removes the need to read the updated record
   - B. It avoids checking permissions
   - C. It prevents another writer slipping in between the check and the change

3. Another edit arrives while Sam reviews the conflict. What should a resubmission do?
   - A. Apply the same check against the version Sam reviewed
   - B. Use an unconditional write because Sam already confirmed
   - C. Overwrite the latest record after one warning

<details>
<summary>Answers and explanations</summary>

1. **C** — Each edit alone fits, but 4 × 6 gives 24 boxes. A new version number cannot make an invalid combination safe.
2. **C** — One conditional write succeeds only if the stored version still matches.
3. **A** — Reviewing one revision cannot confirm a later change the operator never saw.

</details>

## Interview

In two minutes, defend retaining a stale draft. Score one point each for the atomic check, distinct pending state, explicit review and a test with reversed arrival order.

**Handoff.** Ask support to verify both tab orders and confirm that a rejected edit never displays “Saved.”

## Sources

- [MDN on ETag](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/etag/index.md) explains resource version identifiers.
- [MDN on If-Match](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/if-match/index.md) describes strong comparisons and failed preconditions.
- [PostgreSQL UPDATE](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ref/update.sgml) explains row conditions, affected row counts and RETURNING for conditional writes.

---

[← Frontend state and accessible interaction](../APP-02/README.md) · [Customer applications](../../topics/APP.md) · [Streaming and cancellation →](../APP-04/README.md)
