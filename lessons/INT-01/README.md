# INT-01 · HTTP, REST and API contracts

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 1 of 7

**25 minutes** · Beginner · Builds on [ENG-02](../ENG-02/README.md)

**Goal.** Specify the request and response for creating a ticket, and test how two client versions behave on invalid input.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Python 3.10+ strings, dictionaries and JSON. Simulate a service boundary without opening a port.

## Key idea

At a parcel counter, the correct form plus a destination earns a receipt number. An incomplete form earns a request to fix a specific box. Moving that box on tomorrow’s form could confuse anyone still using yesterday’s instructions.

An **API** is an agreed way for programs to communicate. In a REST-style API, a path identifies a resource or collection and an HTTP method expresses the action. The contract also tells the caller how to recognize success and what to fix after a failure.

HTTP organizes an exchange into a **request** from the client and a **response** from the server. In `POST /parcels`, the method `POST` asks the server to process information sent to the parcel collection. In this contract, that means creating a parcel. A later `GET /parcels/17` asks to read the parcel with ID 17.

**Headers** describe the message. For example, `Content-Type` tells the recipient how to interpret the **body**, the data carried by the message. The same JSON body can have different meanings on different routes.

## Scenario

A mobile team wants to create support tickets. Its app must highlight missing fields even if the server team rewrites every English error message. Older devices will continue using version 1 during rollout.

### How it works

```mermaid
flowchart LR
    Post[POST JSON] --> Route{Known version?}
    Route -->|No| Missing[404]
    Route -->|Yes| Validate{Valid title?}
    Validate -->|No| Invalid[400]
    Validate -->|Yes| Create[201 with ID]
```

The app and server agree to exchange JSON. The HTTP status is a number describing the outcome. Here 201 means created, 400 means invalid input and 404 means the requested path is missing. The app sends `POST /v1/tickets` with `Content-Type: application/json`. Require one nonblank string called `title`. Return a new integer ID on creation. Clients branch on the status and machine-readable error code. Version 2 explicitly renames the input to `subject`.

## Worked example

Try creating “Gate stuck” with the document `{"title":"Gate stuck"}`. The same document can produce two different outcomes depending on the path.

| Request | Field the server checks | Result |
| --- | --- | --- |
| Send the document to `/v1/tickets` | `title` | 201, ticket 1 created |
| Send it unchanged to `/v2/tickets` | `subject` | 400, `required_text` for `subject` |
| Send `{"subject":"Lift jam"}` to `/v2/tickets` | `subject` | 201, ticket 2 created |

Only the two valid requests add records. The gateway has already checked that each request uses POST and carries JSON.

Follow a failed request through the checks in order. Sending `{` to the known route fails during JSON parsing, so the app gets `invalid_json`. Sending `{}` succeeds at parsing but supplies no title. The app gets `required_text` with the field `title`. Both failures have status 400, yet the first calls for fixing how the client encodes requests and the second can be addressed by filling in a form.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py INT-01`.

<!-- run-example -->
```python
import json

tickets = []

def post(path, raw):
    def error(status, code, field=None):
        return status, {"error": {"code": code, "field": field}}

    field = {"/v1/tickets": "title", "/v2/tickets": "subject"}.get(path)
    if not field:
        return error(404, "unknown_route")
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError:
        return error(400, "invalid_json")
    value = payload.get(field) if isinstance(payload, dict) else None
    if not isinstance(value, str) or not value.strip():
        return error(400, "required_text", field)
    tickets.append(value.strip())
    return 201, {"id": len(tickets)}

old = '{"title":"Gate stuck"}'
assert post("/v1/tickets", old) == (201, {"id": 1})
assert post("/v1/tickets", "{}")[1]["error"]["field"] == "title"
assert post("/v1/tickets", '{"title":7}')[0] == 400
assert post("/v1/tickets", "{")[1]["error"]["code"] == "invalid_json"
print(post("/v2/tickets", old))
print(post("/v2/tickets", '{"subject":"Lift jam"}'))
assert tickets == ["Gate stuck", "Lift jam"]
```

```text
(400, {'error': {'code': 'required_text', 'field': 'subject'}})
(201, {'id': 2})
```

</details>

The printed pairs show the HTTP status and the response object before conversion to JSON text. In these Python examples, `None` becomes JSON `null`. This temporary list forgets records on exit.

## Field case

### A phone promises a ticket that the server has only queued

A maintenance company adds photo inspection before issuing a ticket. The check can take a minute. Phones disconnect after ten seconds. The existing app displays “Ticket created” for every successful HTTP status. That shortcut now risks promising a ticket that might never exist.

Separate the inspection request from its eventual result. Agree on the following exchange with the mobile team.

| Step | Response | What the user can safely see |
| --- | --- | --- |
| Phone submits a photo | 202 with a status URL `/jobs/J8` | Submitted for review |
| Phone reads `/jobs/J8` | 200 with state `pending` | Still checking |
| Phone reads the job later | 200 with state `rejected` and code `photo_blurred` | Retake the photo |

A 200 on the last read means the app fetched a status successfully. The status itself reports a business failure. For an approved job, return a ticket link in the job result. Save the status URL across app restarts so the phone can resume checking.

Introduce the new behavior on an endpoint understood by updated phones. Existing clients expect an immediate ticket ID.

**Policy change.** Every submission now creates a ticket immediately. Photo inspection only affects its priority. Which response fits?

<details>
<summary>Identify the resource that already exists</summary>

Return 201 with the new ID and a `Location` header such as `/tickets/92`. Show the ticket number with priority pending. The later inspection changes an existing ticket.

</details>

## Practice

### 1. Quick check

An older phone sends a valid title to the version 2 route. The request reaches the server, so why does it still fail? Which part of the response tells the phone where to look?

<details>
<summary>Check your answer</summary>

Version 2 expects `subject`. Its response includes `error.field` set to `subject` and `error.code` set to `required_text`. A retry with the same document would fail again.

</details>

### 2. Compare invalid input with a missing endpoint · 5 minutes

1. Write down the status, error code and field you expect for a whitespace-only title on version 1. Predict the same three values for an unknown version.
2. At the end of `demo.py`, print `post("/v1/tickets", '{"title":"   "}')` and `post("/v3/tickets", old)`.
3. Print `len(tickets)` before and after those calls. Explain what a mobile client should change in each case.

<details>
<summary>Check your work</summary>

Expect 400 with `required_text` and 404 with `unknown_route`. Neither call should grow the list. A third stored ticket suggests validation ran too late. The first error identifies `title`, so request text from the user. The unknown route has no field to edit. The client needs a supported path.

</details>

## Quiz

1. A server accepts a submission for inspection. A ticket exists only if inspection passes later. What can the phone show after a 202 response?
   - A. The ticket has been created
   - B. The request is pending and can be checked at the supplied status URL
   - C. The photo was rejected and should be replaced

2. Which response field should determine the client’s behavior when the English wording changes?
   - A. The length of the message
   - B. The first word of the error message
   - C. A documented machine-readable code

3. How can the team rename the input while supporting existing phones?
   - A. Send 201 for old requests even if no ticket is stored
   - B. Continue accepting the established version 1 shape on its existing path
   - C. Replace the old field on version 1 immediately

<details>
<summary>Answers and explanations</summary>

1. **B** — Acceptance confirms submission for processing. The status resource reports the eventual outcome.
2. **C** — Stable codes let clients respond predictably across wording changes and translations.
3. **B** — Keeping the existing contract available gives older clients a working migration path.

</details>

## Interview

Take three minutes. Score one each for specifying field types, separating client-readable errors from stable codes and explaining how old devices remain supported.

## Handoff

“Both versions pass the local examples. The mobile owner should confirm old-client usage before retiring version 1.”

## Sources

- [HTTP semantics](https://github.com/httpwg/http-core/blob/main/rfc9110.xml#L8558-L8599) distinguishes a resource that has been created from a request accepted for processing.
- [OpenAPI 3.1.1](https://github.com/OAI/OpenAPI-Specification/blob/main/versions/3.1.1.md) maps response codes to expected success and error descriptions.

---

[Integrations](../../topics/INT.md) · [Pagination, rate limits and retry budgets →](../INT-02/README.md)
