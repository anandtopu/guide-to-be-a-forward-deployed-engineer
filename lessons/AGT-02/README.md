# AGT-02 · Function calling and validation

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 2 of 8

**50 minutes** · Intermediate · Builds on [AGT-01](../AGT-01/README.md), [SEC-03](../SEC-03/README.md)

**Goal.** Allow a model to propose an order lookup while the application validates the input and enforces account access.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

AGT-01 showed an agent asking for tools in a loop. This lesson looks inside one of those requests. Every model reply here was written by hand, and nothing uses the network. The accounts and orders are fictional, apart from the linked sources and the case under [Go deeper](#go-deeper).

**You should be able to**

- Explain the agent loop, and say who runs a tool: the model or your program. [AGT-01](../AGT-01/README.md#how-it-works) teaches this.
- Say why a signed-in user with the right role may still be refused one particular record. [SEC-03](../SEC-03/README.md#key-idea) teaches this.
- Read a small JSON object and tell the number `17` from the text `"17"`. MDN’s [Working with JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON) covers it.
- Read a Python function that uses dictionaries and `if` statements. Use Python 3.10 or later.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Tool.** A function that the application can run when a model asks for it. Taught in [AGT-01](../AGT-01/README.md).
- **Tool call.** One request from a model to run a named tool with given values. Many people say function call for the same thing. New in this lesson.
- **Arguments.** The values passed to a function, such as the order number in a lookup.
- **Tool schema.** The description of a tool that you send to the model: its name, what it does and which arguments it takes. New in this lesson.
- **Dispatcher.** The code that receives a tool call, checks it and chooses which function to run, if any. New in this lesson.
- **Response contract.** The agreed list of fields a tool may hand back, and what each value means. New in this lesson.
- **Session.** The record an application keeps after sign-in, so it knows who is making each later request. Taught in [APP-02](../APP-02/README.md).
- **Tenant.** One customer organization inside a product that many customers share. Taught in [SEC-03](../SEC-03/README.md).

**Ready check**

<details>
<summary>1. In an agent loop, a model asks for a tool called outage_status. What has happened to the outage service at that moment?</summary>

Nothing. The model has only written a request. Your program must read it, check it and call the service. If you expected the service to have run already, reread [How it works in AGT-01](../AGT-01/README.md#how-it-works).

</details>

<details>
<summary>2. Two shops share one help-desk product, and each has a ticket 42. An agent from the first shop asks for ticket 42. Which two facts pick the right row, and where does each come from?</summary>

The account comes from the verified session. The ticket number comes from the request. Using the number alone could return the other shop’s ticket. If you missed this, reread [How it works in SEC-03](../SEC-03/README.md#how-it-works).

</details>

**Pick your path.** New to tool calls: read in order. Have written a tool schema: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **tool** is a function the application can run for a model. Its arguments describe the requested operation. A **session** tells the application who is signed in. These two inputs deserve different levels of trust.

A visitor asks a receptionist to open locker 12. The number is valid, but the receptionist must also check the visitor’s pass. Writing another person’s name on the request does not transfer their access rights.

Put a model in that picture. The model is the visitor’s assistant who fills in the request slip. The slip may be neat, complete and polite. It is still only a slip. The receptionist reads it, checks the pass and decides.

So every tool call raises two separate questions, and you must ask both.

| Question | Answered by | Example of a failure |
| --- | --- | --- |
| Is the request well formed? | The tool schema and your validation code | The order number arrives as text |
| May this person do this to this record? | The verified session and your permission check | The order belongs to another customer |

Passing the first question says nothing about the second. Order 18 is a perfectly formed order number, and it may belong to someone else.

A customer cares because a mistake here is a data leak that sounds friendly. The assistant reads out another company’s order in a helpful tone, and nothing in the logs looks like an attack.

## Scenario

A service assistant can look up a repair order. A customer types an order number and the assistant proposes a tool call. Only numbers belonging to the signed-in account may reach the order service.

The service owner puts it this way: "Customers mistype numbers all day, so a wrong number is normal. What I need to know is that nobody can talk the assistant into showing another shop’s order. Show me the list of lookups it really made." You succeed when the permitted order returns its status, every other request is refused, and the call log proves that the refused ones never touched the order service.

### How it works

Follow one tool call from the description you write to the result the model reads. There are four steps.

#### Step 1. Describe the tool

The model cannot see your code. It sees a **tool schema**, a short description that you send with every request. Here is the one for this lesson, in the shape one provider uses.

```json
{
  "name": "order_status",
  "description": "Returns the repair status of one order that belongs to the signed-in customer. Use it when the customer gives an order number. It does not list orders and does not show prices.",
  "input_schema": {
    "type": "object",
    "properties": {
      "order": {"type": "integer", "description": "The order number, for example 17"}
    },
    "required": ["order"],
    "additionalProperties": false
  }
}
```

| Part | What it does | What goes wrong without it |
| --- | --- | --- |
| `name` | Gives your code something exact to match | You must guess which function was meant |
| `description` | Tells the model when to use the tool and what it leaves out | The model calls it for prices, or never calls it |
| `properties` and `type` | Name each argument and its type | Numbers arrive as text |
| `required` | Lists the arguments that must be present | Calls arrive with nothing in them |
| `additionalProperties: false` | Says that no other argument is allowed | Extra fields slip in, such as an account name |

The part under `input_schema` is written in **JSON Schema**, a published vocabulary for describing JSON data. Its project page lists 2020-12 as the current version. Providers support parts of it and use their own names around it, so check your provider’s documentation for the exact fields.

Notice what is missing. The schema has no `account` argument. If the model could fill in an account, a customer could ask it to fill in someone else’s. The internal function needs an account, and your application adds it from the session.

#### Step 2. Receive a request

A **tool call** is a proposal containing a tool name and arguments. It reaches your program as data, much like a form submitted from a web page. Nothing has run yet. For order 17 it might look like this.

```json
{"id": "call_1", "name": "order_status", "input": {"order": 17}}
```

The `id` lets you match the answer to the question later, because a model may ask for several tools in one reply.

#### Step 3. Check it, in a fixed order

The **dispatcher** is the code that chooses which registered function, if any, to run. It checks in this order and stops at the first failure.

```mermaid
flowchart TD
    A[Proposed arguments] --> B{Known tool and right shape?}
    B -->|No| E[Reject as invalid]
    B -->|Yes| C{Session may read this order?}
    C -->|No| F[Deny]
    C -->|Yes| D[Read the order for the session account]
    D --> G{Reply matches the contract?}
    G -->|No| H[Stop and report]
    G -->|Yes| I[Return only the agreed fields]
```

The diagram follows one proposal downward through three questions. Is it a known tool with arguments of the right shape? If not, it is rejected as invalid. May this session read this order? If not, it is denied. If both answers are yes, the order is read using the account from the session. Then the reply itself is checked against the contract. A reply that does not match stops there. A matching reply returns only the agreed fields.

The shape check covers sensible values too. An order number must be a whole number above zero, so the dispatcher refuses `0` and `-3`. JSON Schema can say this with `minimum`. Check it in your code either way.

The order matters. Shape comes first because you cannot look up permission for an order number that is really a sentence. Permission comes before the read, because data that was never fetched cannot leak.

Track three outcomes separately.

| Outcome | Meaning | Order service contacted |
| --- | --- | --- |
| Invalid | The proposed fields or types violate the contract | No |
| Denied | The request is valid but outside the caller’s rights | No |
| Successful | The caller may read this order and the service returned a status | Yes |

These are useful internal distinctions. A public denial should avoid confirming that another customer’s order exists. Use the same words for "belongs to someone else" and "does not exist".

#### Step 4. Send back an answer the model can use

The model is waiting for a result. A refusal is a result too. If you send a short, specific correction, the model can often fix its own mistake on the next step.

```mermaid
sequenceDiagram
    participant M as Model
    participant D as Dispatcher
    participant S as Session store
    participant O as Order service
    M->>D: order_status with text 17
    D-->>M: Invalid, order must be a whole number
    M->>D: order_status with number 17
    D->>S: Who is signed in?
    S-->>D: Account pine, may read order 17
    D->>O: Read pine order 17
    O-->>D: ready
    D-->>M: Order 17 is ready
```

The diagram shows four participants. The model first sends the order number as text. The dispatcher answers that it must be a whole number, and contacts nobody else. The model tries again with a number. The dispatcher asks the session store who is signed in and learns that it is account pine, which may read order 17. Only then does it read pine’s order 17 from the order service. The service replies `ready`, and the dispatcher passes that to the model.

Compare a message that helps with one that harms.

| Reply to the model | Effect |
| --- | --- |
| "Error" | The model has nothing to correct, so it may repeat the same call |
| "order must be a whole number without quotes" | The next call is usually right |
| "Order 18 belongs to account oak" | You have just leaked a customer’s name and an order |

Limit the corrections. A model can repeat the same mistake, so stop after two or three invalid calls and hand over to a person. This is a stop condition from AGT-01.

> [!NOTE]
> Some providers can force arguments to match your schema. Anthropic calls this strict tool use. It removes many invalid calls. It cannot know who is signed in, so the permission check stays in your code.

## Worked example

The signed-in account is Pine. It may read order 17, which is ready. Order 18 belongs to Oak. Four proposals arrive, one after another: `17`, `"17"`, `True` and `18`. Predict the outcome of each before you read on.

1. **`17`.** The arguments hold one field called `order`. The value is a whole number above zero. Pine may read order 17. All checks pass, so the order service is called with Pine and 17. It returns `ready`.
2. **`"17"`.** The field name is right. The value is text. The check stops here and the outcome is `invalid`. The session is never consulted.
3. **`True`.** This one is a trap. In Python, booleans can behave like integers, and `True == 1` is true. A loose check would accept it as order 1. The code compares the exact type, so the outcome is `invalid`.
4. **`18`.** The shape is perfect. Then the session is consulted, and order 18 is not among the orders Pine may read. The outcome is `denied`. The order service is not called.

| Proposal | Right shape? | Allowed for Pine? | Outcome | Service called? |
| --- | --- | --- | --- | --- |
| `17` | Yes | Yes | `ready` | Yes |
| `"17"` | No, it is text | Not asked | `invalid` | No |
| `True` | No, it is a boolean | Not asked | `invalid` | No |
| `18` | Yes | No | `denied` | No |

Now check the service call log. It should contain exactly one lookup, Pine order 17. This is the evidence the service owner asked for. A convincing denial message means little if the service already ran.

The program prints one outcome per proposal. Its assertions cover two more cases. An extra `account` field is invalid, even when its value looks harmless. A session without read permission is denied, even for its own order.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `def lookup(account: str, order: int) -> str:` | Notes for the reader about the type of each value and of the result. Python does not enforce them |
| `records[("pine", 17)]` | The key of this dictionary is a pair, so the account and the order number are looked up together |
| `{17}` and `n not in orders` | A **set**, a collection that holds each item once, and a test that is true when `n` is absent |
| `type(args) is not dict` | True when the value is anything other than a dictionary |
| `set(args)` | The set of the dictionary’s keys. `!=` means not equal |
| `dict(session, read=False)` | A copy of the session with one entry replaced. The original is unchanged |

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

The line `set(args) != {"order"}` does the work of both `required` and `additionalProperties`. It refuses a missing field and an extra one in a single comparison. The line `lookup(identity["account"], n)` is the important one. The account comes from the session, and no value from the model can replace it.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Adding an `account` argument to the tool | A customer asks for "the order for account oak" and the model obliges | Take identity from the verified session and refuse the extra field |
| Trusting the schema as a permission check | Order 18 has the right shape, so it is returned to Pine | Check access to the specific record after checking the shape |
| Reading the record first and then deciding | Another tenant’s data is already in memory, in logs and perhaps in the model’s history | Decide before you fetch, and prove it with the call log |
| Replying "order 18 belongs to another customer" | You confirm that the order exists | Give the same public answer for foreign and missing orders |
| Using `isinstance(n, int)` to check a number in Python | `True` passes as order 1 | Compare the exact type, as in `type(n) is int` |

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

### 1. Basic · Explain two refusals

Why does the program respond differently to `"17"` and `18`?

<details>
<summary>Check your reasoning</summary>

The first value is a string, so it fails the type check. The second is an integer in the right format, but the current account lacks permission to read that order. The first refusal can be explained to the model in detail, because it reveals nothing. The second should say only that the order is not available.

</details>

### 2. Intermediate · Test overlapping order numbers in five minutes

1. After the existing checks, add order 17 to the oak account with status “queued”. Keep pine’s original entry.
2. Create a separate simulated session for oak with read access to 17. Call `dispatch` using that session. Compare its status with pine’s and write the full expected call log.
3. Repeat with the oak session’s read permission switched off. Confirm that the denied call leaves the log unchanged.

<details>
<summary>Check your work</summary>

After the existing checks, add `records["oak", 17] = "queued"` and call `dispatch({"order": 17}, dict(session, account="oak"))`. Expect pine then oak, both with 17. A repeated pine result suggests an account-blind lookup or cache.
The final log should be `[("pine", 17), ("oak", 17)]`. Use `dict(session, account="oak", read=False)` for the last test. Expect `"denied"`.

</details>

### 3. Advanced · Build a gateway for two tools

Allow 60 minutes. Use only the Python standard library.

The pilot went well, and the service owner wants a second tool, `list_orders`, which takes a status of `ready` or `queued`. One hand-written `if` per tool will not scale, so build a gateway that reads the schemas. A gateway is a single entrance that every call must pass through.

Use this fictional data.

```python
ORDERS = {("pine", 17): {"status": "ready", "note": "customer called twice"},
          ("pine", 21): {"status": "queued", "note": ""},
          ("pine", 30): {"status": "awaiting_parts", "note": "supplier late"},
          ("oak", 17): {"status": "queued", "note": "VIP"},
          ("oak", 18): {"status": "ready", "note": ""}}
```

Requirements:

1. Store one schema per tool. Write one `problem(schema, args)` function that checks missing fields, extra fields, type, minimum and allowed values. It returns a short correction or `None`.
2. `dispatch(account, name, raw)` takes the raw JSON text. It handles unknown tools, broken JSON, shape and permission. It returns `invalid`, `denied` or `ok` with a result.
3. Apply the response contract from the field case. No note may leave the gateway. A status outside `ready` and `queued` is reported as `unavailable`.
4. Write a loop that runs a hand-written list of model replies. Stop when more than two invalid calls arrive in a row, or after eight steps.
5. Prove four things with assertions: Oak’s order 17 is separate from Pine’s, a foreign order and a missing order get identical answers, no note escapes, and a stubborn model is stopped.

<details>
<summary>Compare with a worked solution</summary>

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `sorted(properties)` | The keys of the dictionary as a list, in order |
| `set(args) - set(fields)` | The names in the first set that are not in the second |
| `for name, rule in fields.items():` | Loop over the keys and values of a dictionary together |
| `f"{name} must be text"` | An **f-string**. Python replaces the part in braces with its value |
| A function that ends without `return` | Gives `None`. Here that means no problem was found |
| `ORDERS.get((account, order))` | Look up a pair, with `None` when there is no such order |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |
| `sorted(n for (owner, n), row in ORDERS.items() if ...)` | Take each key apart into owner and number, keep the numbers that pass the test and sort them |
| `HANDLERS[name](account, **args)` | Look up a function and call it. The two stars pass each entry of `args` by its name, as in `order=17` |
| `replies[:max_steps]` | The first `max_steps` items of the list |
| `max_steps=8` in a `def` line | A default. A caller that leaves `max_steps` out gets 8 |
| `[...] * 6` | A list with the same item six times |
| A backslash at the end of a line | The statement carries on in the next line |

```python
import json

def tool(properties):
    return {"type": "object", "properties": properties,
            "required": sorted(properties), "additionalProperties": False}

SCHEMAS = {"order_status": tool({"order": {"type": "integer", "minimum": 1}}),
           "list_orders": tool({"status": {"type": "string",
                                           "enum": ["ready", "queued"]}})}
ORDERS = {("pine", 17): {"status": "ready", "note": "customer called twice"},
          ("pine", 21): {"status": "queued", "note": ""},
          ("pine", 30): {"status": "awaiting_parts", "note": "supplier late"},
          ("oak", 17): {"status": "queued", "note": "VIP"},
          ("oak", 18): {"status": "ready", "note": ""}}
PUBLIC_STATUS = {"ready", "queued"}

def problem(schema, args):
    """Return a short correction for the model, or None when the shape is right."""
    if type(args) is not dict:
        return "arguments must be an object"
    fields = schema["properties"]
    extra, missing = sorted(set(args) - set(fields)), sorted(set(fields) - set(args))
    if extra:
        return f"unexpected field: {extra[0]}"
    if missing:
        return f"missing field: {missing[0]}"
    for name, rule in fields.items():
        value = args[name]
        if rule["type"] == "integer" and type(value) is not int:
            return f"{name} must be a whole number without quotes"
        if rule["type"] == "string" and type(value) is not str:
            return f"{name} must be text"
        if "minimum" in rule and value < rule["minimum"]:
            return f"{name} must be at least {rule['minimum']}"
        if "enum" in rule and value not in rule["enum"]:
            return f"{name} must be one of {rule['enum']}"

def order_status(account, order):
    row = ORDERS.get((account, order))
    if row is None:
        return "denied", "order not available"      # same words for foreign and absent
    status = row["status"] if row["status"] in PUBLIC_STATUS else "unavailable"
    return "ok", {"order": order, "status": status}  # a fresh object, no note

def list_orders(account, status):
    return "ok", {"orders": sorted(n for (owner, n), row in ORDERS.items()
                                   if owner == account and row["status"] == status)}

HANDLERS = {"order_status": order_status, "list_orders": list_orders}

def dispatch(account, name, raw):
    if name not in HANDLERS:
        return "invalid", f"unknown tool: {name}"
    try:
        args = json.loads(raw)
    except json.JSONDecodeError:
        return "invalid", "arguments are not valid JSON"
    wrong = problem(SCHEMAS[name], args)
    return ("invalid", wrong) if wrong else HANDLERS[name](account, **args)

def run(account, replies, max_steps=8, max_invalid=2):
    """`replies` stands in for a model. A person wrote each one by hand."""
    log, invalid_in_a_row = [], 0
    for step, (name, raw) in enumerate(replies[:max_steps], 1):
        if name == "answer":
            return raw, log
        outcome, result = dispatch(account, name, raw)
        log.append(outcome)
        print(f"{step} {name} {raw} -> {outcome}: {result}")
        invalid_in_a_row = invalid_in_a_row + 1 if outcome == "invalid" else 0
        if invalid_in_a_row > max_invalid:
            return "stopped: too many invalid calls", log
    return "stopped: step budget used", log

GOOD = [("order_status", '{"order": "17"}'), ("order_status", '{"order": 17}'),
        ("order_status", '{"order": 18}'), ("order_status", '{"order": 30}'),
        ("list_orders", '{"status": "queued"}'),
        ("cancel_order", '{"order": 17}'),
        ("answer", "Order 17 is ready. Order 21 is queued.")]
STUBBORN = [("order_status", '{"order": 17, "account": "oak"}')] * 6

answer, log = run("pine", GOOD)
print(answer)
assert log == ["invalid", "ok", "denied", "ok", "ok", "invalid"]
answer, log = run("pine", STUBBORN)
print(answer)
assert log == ["invalid"] * 3
assert dispatch("oak", "order_status", '{"order": 17}')[1]["status"] == "queued"
assert dispatch("pine", "order_status", '{"order": 18}') == \
       dispatch("pine", "order_status", '{"order": 999}')
assert "note" not in json.dumps(dispatch("pine", "order_status", '{"order": 17}'))
```

```text
1 order_status {"order": "17"} -> invalid: order must be a whole number without quotes
2 order_status {"order": 17} -> ok: {'order': 17, 'status': 'ready'}
3 order_status {"order": 18} -> denied: order not available
4 order_status {"order": 30} -> ok: {'order': 30, 'status': 'unavailable'}
5 list_orders {"status": "queued"} -> ok: {'orders': [21]}
6 cancel_order {"order": 17} -> invalid: unknown tool: cancel_order
Order 17 is ready. Order 21 is queued.
1 order_status {"order": 17, "account": "oak"} -> invalid: unexpected field: account
2 order_status {"order": 17, "account": "oak"} -> invalid: unexpected field: account
3 order_status {"order": 17, "account": "oak"} -> invalid: unexpected field: account
stopped: too many invalid calls
```

A correct result has these features.

- **Step 1 to step 2.** The correction names the exact problem, and the next scripted call fixes it. The invalid count returns to zero.
- **Step 3.** Order 18 exists and belongs to Oak. The answer is the same one that order 999 receives. Notice how this differs from the worked example. There, the session held a list of permitted orders, so a denied call never reached the service. Here there is no such list. The lookup itself uses Pine’s account, so it searches for Pine order 18 and finds nothing. Oak’s row is never read. Both designs are safe, and they leave different call logs.
- **Step 4.** `awaiting_parts` becomes `unavailable`. The supplier note stays behind because the code builds a fresh object.
- **Step 6.** The model asked for a tool that was never offered. An unknown name is refused before anything else happens.
- **The stubborn run.** Three invalid calls in a row end the run. The cap is counted in your code, so the model cannot argue with it.

A reviewer would ask what is missing. A production gateway verifies the session on every call, limits how large a result may be and sets a time limit on each tool. One subtle point also matters. JSON Schema treats `17` and `17.0` as the same whole number, and this checker refuses `17.0`. Being stricter than the published schema is safe here, but write it down so nobody is surprised.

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

Show the service owner the call log beside the four proposals, so the refusals can be checked against evidence. Have the service owner review session expiry and per-account query filters. The synthetic session assumes authorization has already been verified. You own the dispatcher tests, and the service owner owns the list of statuses customers may see.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The names differ, the exchange is the same.** Anthropic’s API returns a `tool_use` block with an `id`, a `name` and an `input`. You answer with a `tool_result` block that carries the same `id`, and you can mark it with `is_error` when the call failed. The [handling guide](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) advises clear error text, and it tells you to limit retries because the model may call again. The [OpenAI Agents SDK](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/tools.md#function-tools) builds the schema from your Python function’s name, arguments and docstring. Keep provider names at the edge of your code, so that the dispatcher and its tests survive a change of provider.

**Three layers catch three different faults.**

| Layer | What it catches | What it cannot catch |
| --- | --- | --- |
| Provider schema enforcement, such as [strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use) | Wrong types and missing fields | A well-formed request for someone else’s order |
| Your dispatcher | Unknown tools, bad shape, missing rights | A fault inside the service itself |
| The service’s own permissions | A dispatcher bug, or another program calling the service directly | A request the user really is allowed to make by mistake |

Keep the second layer even when the first is on. Anthropic’s documentation ties its guarantee to replies that stop normally to request a tool. A reply that was cut short needs separate handling.

**Descriptions deserve real effort.** Anthropic’s guide to [defining tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools) calls the detailed description the most important factor in how well a tool is used. Say what the tool does, when to use it and what it does not return. Treat a change to a description like a change to code. Review it and rerun your tests, because it changes what the model does.

**Results cost money and attention.** Everything a tool returns is sent to the model again on every later step. Return the few fields the task needs, and cap long lists. This is data minimization from [SEC-01](../SEC-01/README.md), and here it also saves money.

**Team habits that prevent surprises.**

- One gateway for all tools, with a log line for every call: who, which tool, which outcome. Leave private values out of the log.
- A denial test beside every success test, each asserting that the service was not called.
- Separate tools for reading and writing. The next two lessons rely on that split.
- An alert when `denied` rises for one session. It may be a confused customer or someone testing the fence.

**Where this lesson’s version breaks.** Permission here is a fixed set of order numbers. Real rights change while a conversation is open, so check them at the moment of the read.

### A real case

In May 2025 Asana, a work management company, released a server that lets AI assistants read Asana data through tools. It used the Model Context Protocol, which [AGT-05](../AGT-05/README.md) explains. On 4 June Asana found a fault in that server. According to [BleepingComputer’s report](https://www.bleepingcomputer.com/news/security/asana-warns-mcp-ai-feature-exposed-customer-data-to-other-orgs/), data from one organization could have been exposed to users of the server in other organizations. The report describes a logic flaw and says it was not the result of a hack. A spokesperson told the publication that roughly 1,000 customers were affected.

A [summary by the security firm UpGuard](https://www.upguard.com/blog/asana-discloses-data-exposure-bug-in-mcp-server) says the exposure was limited to objects such as projects, teams and tasks within the permissions of the person using the server. It found no indication that other users had actually viewed the data. Asana took the server offline, fixed the code and let affected customers request logs for their users. BleepingComputer, citing Asana’s status page, says the service was back on 17 June.

The public reports do not explain the exact line of code that failed, so do not guess at it. The lesson is in the shape of the failure. Nobody had to break in, and the boundary between organizations still failed. Checking the shape of a request cannot reveal that kind of fault. For your own tools, use the checks in this lesson: take the tenant from the verified session, use it in every read and confirm that the reply belongs to the same tenant. Keep the call log as well. Asana’s customers asked for logs, and yours will want to know what was read.

### Project task

Give a scripted assistant safe access to a file of your own. It takes 60 to 90 minutes with Python alone. The gateway you build here is the center of [CAP-05](../CAP-05/README.md).

The setting is fictional. A tool rental shop has three branches that share one booking file. Create `bookings.csv` with 15 rows and the columns `branch`, `booking`, `item`, `status`, `phone`. Let two branches use the same booking number. Give one branch at least seven bookings with the same status, so that a long list exists.

1. **Build the basic version.** Write one tool, `booking_status(booking)`. Take the branch from a session dictionary and never from the arguments.
   *Acceptance check:* the shared booking number returns a different item for each of the two branches. A call that includes a `branch` argument is invalid.
2. **Extend it.** Add `list_bookings(status)` with a fixed set of allowed statuses. Put both tools behind one dispatcher with schemas. Write ten hand-made model replies. Include text for a number, a missing field, an extra field, broken JSON, an unknown tool and a booking number that exists only in another branch.
   *Acceptance check:* a table shows the outcome of all ten. No invalid call appears in the service call log, and every row in the log carries the session’s branch. The other branch’s booking gets the same answer as a number that does not exist.
3. **Harden it.** Add a response contract that keeps `phone` inside the gateway. Return at most five bookings with a note that more exist. Then change one row’s status to a value you have never used, and make the service return a row from the wrong branch.
   *Acceptance check:* a test fails if any phone number appears in anything the model would see. The long list returns five bookings and the note. The new status is reported as unavailable. The wrong-branch reply stops with a mismatch and returns no booking details.

### Keep learning

- [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) in Anthropic’s documentation. Read the example request and result, then the part on errors. Suits an Intermediate reader connecting this lesson to a real provider.
- [Tutorial: build a tool-using agent](https://platform.claude.com/docs/en/agents-and-tools/tool-use/build-a-tool-using-agent). It grows a single tool call into a full loop. Running it needs an API key, and reading it does not. Suits an Intermediate reader.
- [Getting started with JSON Schema](https://json-schema.org/learn/getting-started-step-by-step). It builds one schema a field at a time. Suits a Basic or Intermediate reader.
- [Writing effective tools for AI agents](https://www.anthropic.com/engineering/writing-tools-for-agents) by Anthropic. Read the principles on choosing tools, naming them and returning useful results. Suits an Intermediate or Advanced reader.
- [Excessive Agency, OWASP 2026 edition](https://github.com/GenAI-Security-Project/GenAI-LLM-Top10/blob/main/2026/final/LLM03_ExcessiveAgency.md). It explains why tools should have few functions, few permissions and the user’s own identity. Suits an Advanced reader.

## Sources

- [OpenAI function tools](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/tools.md#function-tools) explains schemas derived from typed arguments.
- [OpenAI tool guardrails](https://github.com/openai/openai-agents-python/blob/v0.30.0/docs/guardrails.md#tool-guardrails) describes validating arguments before a function runs.
- [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools), [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) and [Strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use) document the schema fields, the request and result blocks, error results and schema enforcement. Opened 25 December 2026.
- [JSON Schema specification](https://json-schema.org/specification) lists 2020-12 as the current version. Its [numeric types page](https://json-schema.org/understanding-json-schema/reference/numeric) says 1 and 1.0 are the same value.
- [BleepingComputer on the Asana exposure](https://www.bleepingcomputer.com/news/security/asana-warns-mcp-ai-feature-exposed-customer-data-to-other-orgs/) and [UpGuard’s summary](https://www.upguard.com/blog/asana-discloses-data-exposure-bug-in-mcp-server) support the real case.

---

[← Workflows and model decisions](../AGT-01/README.md) · [Tools and agents](../../topics/AGT.md) · [State, durable execution and approvals →](../AGT-03/README.md)
