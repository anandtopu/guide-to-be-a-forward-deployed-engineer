# AGT-02 · Function calling and validation

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 2 of 8

**25 minutes** · Intermediate · Builds on [AGT-01](../AGT-01/README.md), [SEC-03](../SEC-03/README.md)

**Goal.** Allow a model to propose an order lookup while the application validates the input and enforces account access.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know API contracts and authorization scopes. Use Python 3.10+ offline.

## Key idea

A **tool** is a function the application can run for a model. Its arguments describe the requested operation. A **session** tells the application who is signed in. These two inputs deserve different levels of trust.

A visitor asks a receptionist to open locker 12. The number is valid, but the receptionist must also check the visitor's pass. Writing another person's name on the request does not transfer their access rights.

## Scenario

A service assistant can look up a repair order. A customer types an order number and the assistant proposes a tool call. Only numbers belonging to the signed-in account may reach the order service.

### How it works

A **function call** is a proposal containing a tool name and arguments. Application code decides whether it can run. The public tool accepts exactly one positive integer called `order`. The internal `lookup` function also needs an account, which the application adds. The server obtains identity and allowed objects from a verified session.

```mermaid
flowchart LR
    A[Proposed arguments] --> B[Check types and fields]
    B --> C[Verify session and order scope]
    C --> D[Read authorized order]
    B --> E[Reject invalid input]
    C --> F[Deny missing rights]
```

Check the argument shape before reading anything. Check object access even when the type is valid. Limit the data query to the same verified customer account, also called a tenant. A program that lets a model choose an account makes identity part of untrusted input.

A tool description gives the model a name, a purpose and a description of the expected arguments. When the model requests `lookup` for order 17, the application receives a proposal as data. The **dispatcher** is the code that chooses which registered function, if any, to run.

Track three outcomes separately.

| Outcome | Meaning | Order service contacted |
| --- | --- | --- |
| Invalid | The proposed fields or types violate the contract | No |
| Denied | The request is valid but outside the caller’s rights | No |
| Successful | The caller may read this order and the service returned a status | Yes |

These are useful internal distinctions. A public denial should avoid confirming that another customer’s order exists.

## Worked example

The signed-in account is Pine. It may read order 17, which is ready. Order 18 belongs to Oak. Follow the checks in order.

1. Compare `17` with `"17"`, `True` and `18`. The first passes both the type and the permission check. The next two fail the type check. The last has the right type but belongs to someone else. In Python, booleans can behave like integers. Use the exact type here.
2. Check the service call log. It should contain exactly one lookup, Pine order 17, with the result `ready`. A convincing denial message means little if the service already ran.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-02`.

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

</details>

## Field case

### Validate what comes back from a tool

An order lookup passes the input checks. A service upgrade then changes the response. The model sees a large internal record, including fields the customer should never receive. A **response contract** specifies the fields that may leave the service boundary and what each value means.

Use this invented trace. The authorized request is for Pine order 17. The customer interface accepts only `ready` or `queued`.

| Service reply | Application decision |
| --- | --- |
| Pine, 17, ready, internal note | Return only the order and status |
| Oak, 17, ready | Stop and report a scope mismatch |
| Pine, 17, awaiting_parts | Report status unavailable |

Before handing anything to the assistant, check that the account and order agree with the authorized request. Then validate the status against the agreed meanings. Construct a fresh object with the allowed fields. Simply deleting the current internal note risks exposing another private field in the next release.

Responding “unavailable” for a new status can generate extra support calls. Count unknown statuses by service version so the owners can agree on a display rule. Keep private notes out of that count.

**A product decision.** The service owner confirms that `awaiting_parts` belongs in the customer’s `queued` category. How would you roll out the mapping?

<details>
<summary>Test the revised boundary</summary>

Add the explicit mapping after the account and order checks. Test the new status on Pine 17 and Oak 17. Pine should return queued, Oak should still fail, and an unrecognized future status should remain unavailable.

</details>

## Practice

### 1. Quick check

Why does the program respond differently to `"17"` and `18`?

<details>
<summary>Check your reasoning</summary>

The first value is a string, so it fails the type check. The second is an integer in the right format, but the current account lacks permission to read that order.

</details>

### 2. Test overlapping order numbers in five minutes

1. After the existing checks, add order 17 to the oak account with status “queued”. Keep pine's original entry.
2. Create a separate simulated session for oak with read access to 17. Call `dispatch` using that session. Compare its status with pine's and write the full expected call log.
3. Repeat with the oak session's read permission switched off. Confirm that the denied call leaves the log unchanged.

<details>
<summary>Check your work</summary>

After the existing checks, add `records["oak", 17] = "queued"` and call `dispatch({"order": 17}, dict(session, account="oak"))`. Expect pine then oak, both with 17. A repeated pine result suggests an account-blind lookup or cache.
The final log should be `[("pine", 17), ("oak", 17)]`. Use `dict(session, account="oak", read=False)` for the last test. Expect `"denied"`.

</details>

## Quiz

1. Which value belongs in the proposed tool arguments here?
   - A. The set of orders the caller may read
   - B. The name of the account to use
   - C. The requested order number

2. The caller requests Pine order 17. The tool returns Oak order 17 with a valid status. What should the application do?
   - A. Stop and record a scope mismatch before forwarding the result.
   - B. Remove the account name and return only the status.
   - C. Return the status because the order number matches.

3. A valid order number belongs to two accounts. Which key should the data lookup use?
   - A. The account named in the conversation
   - B. The verified account and order number together
   - C. Only the order number

<details>
<summary>Answers and explanations</summary>

1. **C** — The application obtains identity and permissions from trusted session data.
2. **A** — The value belongs to a different account. Removing the account name would still disclose its order status.
3. **B** — Account-specific order numbers can collide. The session determines which record may be read.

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
- [OpenAI tool guardrails](https://github.com/openai/openai-agents-python/blob/main/docs/guardrails.md#tool-guardrails) describes validating arguments before a function runs.

---

[← Workflows and model decisions](../AGT-01/README.md) · [Tools and agents](../../topics/AGT.md) · [State, durable execution and approvals →](../AGT-03/README.md)
