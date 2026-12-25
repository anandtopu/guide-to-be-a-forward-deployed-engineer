# AGT-02 · Function calling and validation

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 25 minutes · AGT-01, SEC-03**. Know API contracts and authorization scopes. Use Python 3.10+ offline.

## Scenario

A service assistant can look up a repair order. A customer types an order number and the assistant proposes a tool call. Only numbers belonging to the signed-in account may reach the order service.

## How it works

A **function call** is a proposal containing a tool name and arguments. Application code decides whether it can run. Publish a narrow contract for `lookup` accepting exactly one positive integer called `order`. The server obtains identity and allowed objects from a verified session.

```mermaid
flowchart LR
    A[Proposed arguments] --> B[Check types and fields]
    B --> C[Verify session and order scope]
    C --> D[Read authorized order]
    B --> E[Reject invalid input]
    C --> F[Deny missing rights]
```

Check the argument shape before reading anything. Check object access even when the type is valid. Repeat tenant scoping in the data query. A program that lets a model choose an account makes identity part of untrusted input.

## Worked example

1. Compare a legitimate request with a string, a boolean and another account's number. In Python, booleans can behave like integers. Use the exact type here.
2. Maintain a log of actual service calls. A convincing denial message means little if the service already ran.

Run the example from the guide root with `python3 tools/example.py AGT-02`.

<!-- run-example -->
```python
session = {"account": "pine", "orders": {17}, "read": True}
records = {("pine", 17): "ready", ("oak", 18): "packed"}
calls = []

def lookup(account: str, order: int) -> str:
    calls.append((account, order))
    return records[(account, order)]

def dispatch(args, identity):
    if type(args) is not dict or set(args) != {"order"}:
        return "invalid"
    n = args["order"]
    if type(n) is not int or n <= 0:
        return "invalid"
    if not identity["read"] or n not in identity["orders"]:
        return "denied"
    return lookup(identity["account"], n)

for value in [17, "17", True, 18]:
    print(dispatch({"order": value}, session))
assert dispatch({"order": 17, "account": "oak"}, session) == "invalid"
assert dispatch({"order": 17}, dict(session, read=False)) == "denied"
assert calls == [("pine", 17)]
```
```text
ready
invalid
invalid
denied
```

## Practice

Take five minutes. Add a second account with its own order 17 and status “queued”. Run a successful lookup from that session. Write the exact expected call log.

<details>
<summary>Check your work</summary>

After the existing checks, add `records["oak", 17] = "queued"` and call `dispatch({"order": 17}, dict(session, account="oak"))`. Expect pine then oak, both with 17. A repeated pine result suggests an account-blind lookup or cache.

</details>

## Interview

**Two minutes.** A valid order is later transferred. What changes? Score one point for each item.

- Separate types from access.
- Recheck current ownership at read time.
- Test zero calls on denial.

## Handoff

Have the service owner review session expiry and per-account query filters. The synthetic session assumes authorization has already been verified.

## Sources

- [OpenAI function tools](https://github.com/openai/openai-agents-python/blob/main/docs/tools.md) explains schemas derived from typed arguments.
- [OpenAI tool guardrails](https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md) describes validating arguments before a function runs.
