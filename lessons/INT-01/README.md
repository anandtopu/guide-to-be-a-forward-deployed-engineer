# INT-01 · HTTP, REST and API contracts

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 25 minutes · Prerequisites ENG-02**. Use Python 3.10+ strings, dictionaries and JSON. Simulate a service boundary without opening a port.

## Scenario

A mobile team wants to create support tickets. Its app must highlight missing fields even if the server team rewrites every English error message. Older devices will continue using version 1 during rollout.

## How it works

```mermaid
flowchart LR
    Post[POST JSON] --> Route{Known version?}
    Route -->|No| Missing[404]
    Route -->|Yes| Validate{Valid title?}
    Validate -->|No| Invalid[400]
    Validate -->|Yes| Create[201 with ID]
```

An HTTP contract pairs a method, path and request format with a status and response shape. The app sends `POST /v1/tickets` with `Content-Type: application/json`. Require one nonblank string called `title`. Return a new integer ID on creation. Clients branch on the status and machine-readable error code. Version 2 explicitly renames the input to `subject`.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. Predict what happens when a version 1 payload reaches version 2. Assume the gateway has already verified the method and media type.

Run the example from the guide root with `python3 tools/example.py INT-01`.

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

The tuples represent status and the response before JSON serialization. This temporary list forgets records on exit.

## Practice

In five minutes test a whitespace-only title and an unknown route. Write the exact codes before running.

<details>
<summary>Check your work</summary>

Expect 400 with `required_text` and 404 with `unknown_route`. Neither call should grow the list. A third stored ticket suggests validation ran too late.

</details>

## Interview

Take three minutes. Score one each for specifying field types, separating client-readable errors from stable codes and explaining how old devices remain supported.

## Handoff

“Both versions pass the local examples. The mobile owner should confirm old-client usage before retiring version 1.”

## Sources

- [HTTP semantics](https://github.com/httpwg/http-core/blob/main/rfc9110.xml) defines creation and client-error status codes.
- [OpenAPI 3.1.1](https://github.com/OAI/OpenAPI-Specification/blob/main/versions/3.1.1.md) maps response codes to expected success and error descriptions.
