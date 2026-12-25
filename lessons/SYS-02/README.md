# SYS-02 · Service boundaries and storage choices

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 30 minutes · Python 3.10+** · Builds on [SYS-01](../SYS-01/README.md) and [DAT-01](../DAT-01/README.md) and [INT-01](../INT-01/README.md).

## Scenario

A store files a damaged delivery claim. The clerk needs a receipt within 500 milliseconds. A separate fraud review sometimes takes two seconds. Ask exactly what the receipt promises. A claim number proves the store filed a report. It cannot promise that finance approved a refund.

## Draw two designs

```mermaid
flowchart TD
    A[Store device] -->|Authenticated request| B[Claims API]
    B -->|Synchronous| C[Review service]
    C --> D[Claims database]
    B -->|Asynchronous| E[Claim and pending job in one transaction]
    E --> D
    D --> F[Worker claims pending job]
    F --> C
```

The untrusted device crosses into the service at the API. Check identity and store membership there. Both designs keep the authoritative claim in the database. Only a worker with the appropriate service permissions should send required fields to the review system.

1. In the synchronous design, budget 60 ms for validation and 90 ms for persistence. The slow review pushes the total past the target. If review fails before persistence, there may be no claim to look up.
2. In the asynchronous design, commit a pending claim and its job together. Return a receipt and status URL only after commit. A database outage still blocks acceptance. A worker outage leaves accepted claims waiting.
3. Let the clerk check status. Use a stable client reference so a lost reply cannot create a second claim.

Check the fictional timings with `python3 claims.py` after copying this code into `claims.py`.

Run the example from the guide root with `python3 tools/example.py SYS-02`.

<!-- run-example -->
```python
def receipt(review_ms, asynchronous, database_up=True):
    if not database_up:
        return "unavailable", None
    if asynchronous:
        return "pending", 60 + 90
    return "reviewed", 60 + review_ms + 90

assert receipt(100, False) == ("reviewed", 250)
assert receipt(2000, True, False) == ("unavailable", None)
for mode in (False, True):
    status, latency = receipt(2000, mode)
    print(status, latency, latency <= 500)
```
```text
reviewed 2150 False
pending 150 True
```

## Practice

Take eight minutes. Redraw the asynchronous path when the worker stops for ten minutes. Add a signal, an operator action and the exact message on the receipt.

<details>
<summary>Review your design</summary>

Track the oldest pending claim. On alert, restore worker processing and compare pending and completed counts. Show “Received, awaiting review.” If a record says approved during the outage, inspect whether acceptance and completion share one state.

</details>

## Interview

In two minutes, score one point each for explaining the promise, failure boundary, durable handoff and independent completion target.

**Handoff.** Finance must agree on a review deadline before the store prints these receipts.

## Sources

- [Azure API guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) describe accepted requests and status monitors for long operations.
- [RabbitMQ queue guidance](https://github.com/rabbitmq/rabbitmq-website/blob/main/docs/queues.md) explains durability and redelivery when choosing a separate broker.
