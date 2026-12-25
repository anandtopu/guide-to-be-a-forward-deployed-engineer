# INT-03 · Retry a support ticket import safely

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 3 of 7

**45 minutes** · Intermediate · Builds on [INT-02](../INT-02/README.md), [DAT-03](../DAT-03/README.md)

**Goal.** Handle a lost response by retrying safely, preserving one ticket per event and limiting repeated attempts.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

You should be comfortable with Python functions, exceptions and SQL `INSERT` and `SELECT`. Use Python 3.10+ with SQLite 3.24+ in the standard library. This lab runs offline with fictional data.

## Key idea

You submit a reservation form and the confirmation screen goes blank. The desk may already have booked your seat. Supplying the same booking reference lets staff find the existing reservation instead of creating a second one.

For software, **idempotency** means that repeating the same operation has the same intended effect as doing it once. An **idempotency key** is a stable reference that tells the receiver which attempts belong together.

Compare “set the number of seats to two” with “add two seats”. Starting from zero, the first command leaves two seats after either one or two attempts. Repeating the second produces four. Some operations therefore need explicit duplicate detection.

Choose the key when the customer makes a decision, before the first network call. Keep it for retries, including after a restart. If the customer deliberately books two more seats later, issue a fresh key even when the seat count and customer name are identical.

## Scenario

“When our warehouse printer breaks, two agents sometimes call us about the same ticket. Can you stop the double calls without dropping new requests?”

A help desk sends a **webhook**, an HTTP message announcing an event. Your importer creates a ticket, but the reply gets lost. The sender sees a timeout. It cannot tell whether the importer saved the ticket.

**Ask before coding.** Which ID survives a retry? Can two customers use the same ID? Can a subject change during redelivery? For this exercise, the provider sends one immutable `ticket.created` event per request. Immutable means the creation event’s fields cannot change. Its ID survives retries and is unique within one customer account. Edits arrive as separate events outside this lab. Assume the importer has already verified the sender and identified the account.

**Success means** one local ticket for any number of deliveries of the same event, with the same ticket ID on every successful response. This property is called **idempotency**. Two customers reporting the same issue must still get separate tickets.

### Trace the failure · 5 minutes

```mermaid
sequenceDiagram
    participant S as Help desk
    participant I as Importer
    participant D as SQLite
    S->>I: alder / evt-731
    I->>D: Insert ticket and commit
    D-->>I: Ticket 1 saved
    I--xS: Reply lost
    S->>I: Retry alder / evt-731
    I->>D: Try insert, then read by key
    D-->>I: Existing ticket 1
    I-->>S: Ticket 1
```

Cover the bottom half of the diagram. If the importer blindly inserted a row on every delivery, how many tickets would the warehouse see? The first commit survives the lost reply, so the second delivery would create a second ticket.

## Worked example

**Run the importer · 10 minutes.**

**1.** Run these commands from the repository root. The demo simulates a lost reply inside Python so you can repeat the failure without a network.

```sh
python3 -B lessons/INT-03/lab.py
```

```text
Attempt 1: response lost after commit
Attempt 2: received ticket 1
Stored tickets: 1
```

**2.** Open [lab.py](lab.py). Find the `UNIQUE (account, event_id)` constraint, then read the two statements in `receive`.

```sql
INSERT INTO tickets (account, event_id, subject) VALUES (?, ?, ?)
ON CONFLICT (account, event_id) DO NOTHING
```

Read the question marks as slots for the account, event ID and subject. The first insert fills a new row. On redelivery, the pair `(alder, evt-731)` already exists. The conflict clause skips the insert and execution continues to the lookup. That is how both paths can return ticket 1. Skipping the insert alone would leave the sender without a ticket number.

The database enforces the key even if two workers try to insert at once. A separate “check first, insert later” in application code alone could let both workers conclude that the ticket is missing. The next `SELECT` reads the winning row. If the subject changed, the importer flags a conflict and preserves the original. On success the transaction commits as Python exits `with db`. Find where the timeout happens relative to that line.

**3.** Predict these outcomes after the first commit, then check [the tests](test_lab.py).

| New delivery | Expected result | Why |
| --- | --- | --- |
| alder, evt-731, same subject | Return ticket 1 | Redelivery |
| birch, evt-731, same subject | New ticket | Different account |
| alder, evt-732, same subject | New ticket | Another incident |
| alder, evt-731, different subject | Reject and investigate | Provider contract violated |
| alder, blank ID, same subject | Reject before writing | No reliable key |

```sh
python3 -B -m unittest discover -s lessons/INT-03 -v
```

Expect **9 tests** and `OK`. Five check the receiver, including a replay after closing and reopening a temporary database. Four check the reference sender. The demo itself starts with an empty in-memory database on every run.

## Field case

### A replay arrives after the duplicate record expires

A help desk keeps active tickets in a fast database for a day. A scheduled job moves older tickets and their event IDs into an archive. The import service checks only the active table. The provider allows an operator to replay a failed delivery for seven days.

Follow a single incident through that policy.

1. Monday at 09:00, event `evt-19` creates ticket 88 for Alder. Its response is lost.
2. Tuesday at 10:00, the archive job removes the row from the active table.
3. Thursday at 09:00, a support agent replays the event. After 72 hours the active table can accept the same key again, even with its uniqueness constraint.

Separate ticket storage from the **receipt**, the durable mapping from account and event ID to the original result. Keep the receipt and enough information to detect conflicting requests through the full replay period, plus a margin for delivery delays. Create the receipt and ticket in one transaction. At 20,000 new events a day, an eight-day policy holds roughly 160,000 receipts. Check retention rules with the customer before choosing which fields to keep.

**Longer recovery.** Disaster exercises sometimes replay a month of messages. Can an eight-day receipt policy still guarantee one ticket per event?

<details>
<summary>Set an honest recovery boundary</summary>

Only if older replays use another reliable check. Reconcile archived event IDs before enabling those writes, or extend receipt retention with approval. Hold unverifiable messages for review. A matching subject alone cannot identify the original incident.

</details>

## Practice

### 1. Quick check

The sender times out once and the next attempt returns ticket 1. How many calls to `send` and `wait` should the sender have made? Which reference should remain the same?

<details>
<summary>Check your answer</summary>

Two sends and one wait of one second. Both sends must carry the same account and event ID. A fresh ID could create an additional ticket for the same incident.

</details>

### 2. Implement a bounded retry policy

**Build the sender · 20 minutes.** Your customer also owns the system sending these events. They want a retry policy with a hard limit so an outage will not trigger an endless stream of requests.

1. Create `lessons/INT-03/my_retry.py` with this starter. The caller supplies `send()`, which resends the same event, and `wait(seconds)`, which records delays in tests.

   ```python
   def send_with_retry(send, wait):
       return send()
   ```

2. Run the practice check below. The starter passes the immediate success case but fails when a timeout occurs.

   ```sh
   python3 -B lessons/INT-03/test_lab.py --practice RetryTests
   ```

3. Implement **three total attempts**. Return the first successful result immediately. After the first timeout, call `wait(1)`. After the second, call `wait(2)`. Let the third timeout reach the caller. Let any other exception reach the caller immediately, even if an earlier attempt timed out. Catching only `TimeoutError` keeps validation failures from triggering retries.
4. Repeat the practice check. Look for **4 tests** and `OK`. This command imports your file. Default test discovery always checks the reference solution.

<details>
<summary>Check your work</summary>

Compare your code with [one worked answer](retry_solution.py). The loop handles the first two attempts and delays. The third call can sit outside the loop because there is no later attempt to schedule. If it fails, the exception reaches the caller.

| Symptom | Check |
| --- | --- |
| `No module named 'my_retry'` | Save your file alongside `test_lab.py`. |
| Two tickets appear for one event | Check whether the sender generated a fresh event ID on retry. |
| Another customer's ticket disappears | Check whether the constraint and lookup both include the account. |
| The final timeout test fails | Trace the calls. The last send should end the sequence without a wait. |

</details>

## Quiz

1. A receipt is the importer’s only duplicate check. It expires after one day. A valid replay arrives on day three. What risk remains?
   - A. The same event may create another ticket
   - B. The provider must issue a new event ID
   - C. The importer must reject all events from that account

2. Which event should trigger an investigation under this exercise’s contract?
   - A. Same subject, new event ID
   - B. Different account, same event ID
   - C. Same account and ID, different subject

3. The third attempt times out. What should the sender do?
   - A. Return the timeout to the caller without waiting again
   - B. Generate a new event ID and start again
   - C. Wait four seconds before reporting the failure

<details>
<summary>Answers and explanations</summary>

1. **A** — Uniqueness protects stored keys. Once the only evidence expires, the importer can treat an old event as new.
2. **C** — Each creation event is immutable within an account. Changed content under its key conflicts with the stored event.
3. **A** — The allowed attempts are exhausted. Another delay serves no retry, and a fresh ID risks a duplicate.

</details>

## Interview

**Take 5 minutes.** A second worker receives the same event. Later, someone adds a call to an email service after each commit. Can you promise customers exactly one email? Draw the failure window and explain your response to both an engineer and a support manager.

Score one point per item. Repeat the drill until you can give all four answers without notes.

- Explain how a lost response can hide a successful commit.
- Justify the account and event key, including the case of two different tickets with the same subject.
- Separate a temporary timeout from a conflicting payload. Bound retries and explain why adding random variation to delays can spread retry traffic.
- Identify that SQLite protects only the local write. Propose saving a pending email in the same transaction, then having a worker send it with a stable key honored by the email provider. If the provider cannot deduplicate, a lost email acknowledgement still leaves uncertainty.

## Handoff · 5 minutes

Write three sentences to the support manager. State the verified result, one limitation and a rollout check. For example, “In our replay test, two deliveries produced one ticket. We have only tested the ticket import, so follow-up emails need a separate check. During a one-account pilot, support operations will reconcile distinct event IDs with ticket counts and pause the rollout if they differ.”

In a real deployment, use durable storage shared by the workers, retain keys throughout the provider's replay window, and investigate rejected events. Avoid logging ticket text. The fixed delays here make tests predictable. Set real timeouts and retry limits against the customer's latency budget.

## Sources

- [AWS Powertools guidance on expiration windows](https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md#L348-L353) shows how a previously seen request can be treated as new after its record expires.
- [GitHub webhook guidance](https://github.com/github/docs/blob/main/content/webhooks/using-webhooks/best-practices-for-using-webhooks.md) gives a concrete example of a delivery ID that survives redelivery. Check each provider's contract separately.
- [SQLite UPSERT tests](https://github.com/sqlite/sqlite/blob/master/test/upsert1.test) demonstrate targeted conflict handling in cases 101 and 102.
- [CPython's SQLite documentation](https://github.com/python/cpython/blob/3.10/Doc/library/sqlite3.rst#how-to-use-the-connection-context-manager) explains when a transaction commits or rolls back.
- [AWS Lambda Powertools](https://github.com/aws-powertools/powertools-lambda-python/blob/develop/docs/utilities/idempotency.md#payload-validation) covers key selection, expiration and changed payloads.
- [Stripe's Node SDK](https://github.com/stripe/stripe-node#network-retries) shows how an API client combines bounded retries, increasing delays and idempotency keys.

---

[← Pagination, rate limits and retry budgets](../INT-02/README.md) · [Integrations](../../topics/INT.md) · [Webhooks and message queues →](../INT-04/README.md)

**Two-hour path** · [Continue to Score a support routing pilot →](../EVA-01/README.md)
