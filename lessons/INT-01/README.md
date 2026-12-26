# INT-01 · HTTP, REST and API contracts

[Home](../../README.md) / [Integrations](../../topics/INT.md) / Lesson 1 of 8

**45 minutes** · Basic · Builds on [ENG-02](../ENG-02/README.md)

**Goal.** Specify the request and response for creating a ticket, and test how two client versions behave on invalid input.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

**You should be able to**

- Run a short Python script from a terminal and read an `assert` line, as in the [worked example in ENG-02](../ENG-02/README.md#worked-example). You need Python 3.10 or later. On Windows, type `py -3` wherever this lesson says `python3`.
- Read a small JSON document and say which values are text and which are numbers. The [key idea in ENG-02](../ENG-02/README.md#key-idea) covers it. For more practice, read section 7.2.2 of the [Python tutorial](https://docs.python.org/3/tutorial/inputoutput.html#saving-structured-data-with-json).
- Explain the difference between parsing a file and validating its values. [How it works in ENG-02](../ENG-02/README.md#how-it-works) teaches this.

The core lesson uses no network. One script plays both phone and server.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **JSON.** A text format for data. Curly braces hold named fields and text sits inside double quotes. Taught in [ENG-02](../ENG-02/README.md).
- **API.** An agreed way for one program to ask another program to do something. New in this lesson.
- **HTTP.** The set of rules that web browsers and most APIs use to exchange messages. One side asks and the other side answers. New in this lesson.
- **Request.** The message a program sends to ask for something. The message that comes back is called the response. New in this lesson.
- **Method.** The first word of a request. It says what kind of action you want, such as GET to read or POST to hand over new data. New in this lesson.
- **Status code.** A three-digit number at the top of a response that says how the request went. New in this lesson.
- **Header.** A named line at the top of a request or response that describes the message, such as the format of the data it carries. New in this lesson.
- **API contract.** The written agreement between the two programs. It lists what to send, what comes back on success and how to recognize each failure. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A JSON document contains `"7"` in one field and `7` in another. Which one passes a rule that says the field must be text?</summary>

Only `"7"` passes. The double quotes make it text. The bare `7` is a number. This lesson’s server rejects a ticket title that arrives as a number. If that was new, reread the [key idea in ENG-02](../ENG-02/README.md#key-idea).

</details>

<details>
<summary>2. A program receives a file that holds only the character `{`. Does the parser or the validator reject it?</summary>

The parser rejects it. The text is not complete JSON, so the validator never runs. A file that holds `{}` is the opposite case. It parses, and the validator then finds a required field missing. This lesson gives those two failures different error codes. If you could not tell them apart, reread [How it works in ENG-02](../ENG-02/README.md#how-it-works).

</details>

**Pick your path.** New to HTTP and APIs: read in order. Already know what a method, a status code and a header are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

At a parcel counter, a complete form with a destination earns you a receipt number. An incomplete form earns you a request to fix one named box. If the office moved that box on tomorrow’s form, anyone still holding yesterday’s instructions would fill it in wrong.

Programs deal with each other in the same way. An **API**, short for application programming interface, is an agreed way for one program to ask another to do something. The written agreement is the **API contract**. It says what to send, what comes back on success and how to recognize each kind of failure. In this lesson you write that agreement for one action, creating a ticket, and you test it.

### One exchange, shown in full

Most APIs on customer projects use **HTTP**, the same set of rules a web browser uses to fetch a page. An HTTP exchange has exactly two messages. The **client** is the program that asks. Here it is a phone app. The **server** is the program that answers. The client sends one **request** and the server sends back one **response**. In this kind of exchange the server never speaks first.

Here is a complete request, written out in HTTP version 1.1, where a message is lines of plain text. On a real network HTTPS encrypts those lines on the way, and newer HTTP versions pack them more tightly. The parts and their meanings stay the same.

```http
POST /v1/tickets HTTP/1.1
Host: api.kestrelyard.example
Content-Type: application/json
Content-Length: 22

{"title":"Gate stuck"}
```

Read it one piece at a time.

| Piece | Name | What it says |
| --- | --- | --- |
| `POST` | Method | The kind of action. POST hands data to the server to process. In this API that means creating a ticket. |
| `/v1/tickets` | Path | Which thing on the server the action applies to. Here it is the list of tickets, in version 1 of the API. |
| `HTTP/1.1` | Protocol version | Which edition of the HTTP rules the message follows. |
| `Host: api.kestrelyard.example` | Header | The name of the server this request is meant for. |
| `Content-Type: application/json` | Header | The format of the data that follows. The server should read it as JSON. |
| `Content-Length: 22` | Header | The data that follows is 22 bytes long. A plain English letter or symbol takes one byte. |
| The empty line | | The headers have ended. |
| `{"title":"Gate stuck"}` | Body | The data itself. It is a JSON object with one field, `title`, holding the text `Gate stuck`. |

A **header** is a named line that describes the message. The **body** is the data the message carries. A request that only reads something usually has no body.

The server answers with one response.

```http
HTTP/1.1 201 Created
Content-Type: application/json
Location: /v1/tickets/1
Content-Length: 8

{"id":1}
```

The first line carries the **status code**, a three-digit number that says how the request went. 201 means the server did what was asked and created something new. The word `Created` after it is a label for people. Programs should read the number. The `Location` header gives the address of the new ticket. The body is a JSON object whose `id` field holds the number 1. Because there are no quotes around it, `1` is a number and not text.

```mermaid
sequenceDiagram
    participant P as Phone app
    participant S as Ticket server
    P->>S: POST /v1/tickets with title Gate stuck
    S-->>P: 201 Created with id 1
    P->>S: POST /v1/tickets with an empty object
    S-->>P: 400 with code required_text and field title
```

The diagram shows two exchanges between the phone app and the ticket server. In the first, the app posts a title and the server answers 201 with the new ID. In the second, the app posts an empty JSON object and the server answers 400 with an error code and the name of the missing field. Each exchange is one request followed by one response.

### Methods say what you want done

You will meet four methods most often.

| Method | Plain meaning | Example | If the same request is sent twice |
| --- | --- | --- | --- |
| GET | Read something | `GET /v1/tickets/1` | Nothing changes. Reading is harmless. |
| POST | Hand over data for the server to process, often to create something | `POST /v1/tickets` | You may get two tickets. |
| PUT | Create or replace the thing at this exact address | `PUT /v1/tickets/1` | The result is the same as sending it once. |
| DELETE | Remove the thing at this address | `DELETE /v1/tickets/1` | The result is the same as sending it once. |

The last column matters as soon as a network is involved. A reply can get lost, and the client then has to decide whether to send the request again. [INT-03](../INT-03/README.md) shows how to make a repeated POST harmless.

Many APIs follow a style called **REST**. For this lesson, REST means two habits. A path names a **resource**, which is one thing with its own address, such as ticket 17 at `/tickets/17`. A path can also name a **collection**, such as all tickets at `/tickets`. The method then says what to do with it. So `POST /tickets` adds to the collection and `GET /tickets/17` reads one ticket. The same JSON body can mean different things on different paths, so the path is part of the meaning.

### Status codes say how it went

The first digit of a status code tells you who has to act next.

| Range | Meaning | Codes in this lesson |
| --- | --- | --- |
| 2xx | The request was received, understood and accepted | 200 OK, 201 Created, 202 Accepted |
| 3xx | The client has to do something more, usually ask at another address | None |
| 4xx | The client appears to have made a mistake | 400 Bad Request, 404 Not Found |
| 5xx | The server failed, or cannot do the work right now | 500 Internal Server Error, 503 Service Unavailable |

After a 400 or a 404, sending the same request again fails again. The client has to change something first.

Three of the success codes need care. 200 means the request succeeded. 201 means it succeeded and something new now exists. 202 means the server has accepted the request for later processing and has not finished it. The work might still be refused. A client that treats every 2xx code as “done” will sooner or later promise a user something that never happens. The [field case](#field-case) shows that mistake.

### What a contract adds

HTTP gives you the envelope: methods, paths, headers, status codes and a body. It does not say which fields a ticket needs or what error a blank title produces. The **contract** fills that in. A useful contract for one action answers five questions.

| Question | Answer for creating a ticket |
| --- | --- |
| Which method and path? | `POST /v1/tickets` |
| What must the request carry? | A JSON object with `title`, a nonblank piece of text |
| What does success look like? | Status 201 and a body holding the new integer `id` |
| What does each failure look like? | A status code plus a fixed error code that a program can compare exactly |
| How will this change later? | A new version on a new path. Version 1 keeps working. |

A customer cares because the two programs are usually built by different teams and released on different days. A phone app can sit on thousands of devices that update whenever their owners get around to it. If the server team renames one field on a Tuesday, every phone that has not updated starts failing on Tuesday. A written contract and a test for it let each team change its own side without breaking the other.

## Scenario

Kestrel Yard Facilities looks after car parks and lifts. Its mobile team is building an app so that site staff can create a support ticket from a phone. A separate server team owns the ticket service. Imani leads the mobile team and Tomas leads the server team. The company, the people and every number in this lesson are fictional. Only the linked real case and the sources describe real systems.

Imani puts her need this way: “My app has to highlight the box the user forgot, even if Tomas’s team rewrites every English error message. And older phones will keep running version 1 of the app for months during the rollout. They have to keep working.” You succeed when both leads agree to one page that describes the request, the response and every failure, and a test shows that the old app and the new app each get the documented answer.

Tomas adds a constraint. His team wants to rename the input field from `title` to `subject` so that it matches the rest of their system.

### How it works

You build the contract in three steps. Then you fix the order in which the server checks a request.

#### Step 1. Write down the successful exchange

The app and the server agree to exchange JSON. The app sends `POST /v1/tickets` with the header `Content-Type: application/json`. The body is a JSON object. It must contain one field called `title`, and the value must be text with at least one character that is not a space. On success the server stores the ticket and answers 201 with a new integer ID, as in `{"id": 1}`.

Be exact about types. “A title” is not enough. The contract says the title is text, so the number `7` is refused even though a person could read it as a title. It says the ID is an integer, so the app can store it as a number.

#### Step 2. Give every failure a stable code

When something is wrong, the server answers with an error status and a small JSON body.

```json
{"error": {"code": "required_text", "field": "title"}}
```

The body has two parts that a program can act on. `code` is a fixed word from a short documented list. `field` names the input that needs fixing, or is `null`, JSON’s word for “no value”, when no single field is at fault. Values like these are called **machine-readable**, because a program can compare them exactly. An English sentence such as “Please enter a title” is for people. Its wording can change, and it can be translated. Imani’s app must never decide what to do by reading that sentence.

The contract lists three failures.

| What the app sent | Status | `code` | `field` | Who can fix it |
| --- | --- | --- | --- | --- |
| A body that is not valid JSON | 400 | `invalid_json` | `null` | The app’s developers. The app built the body wrongly. |
| Valid JSON with a missing, blank or non-text title | 400 | `required_text` | `title` | The user, by typing a title |
| A path the server does not know | 404 | `unknown_route` | `null` | The app’s developers. The app needs a supported path. |

The first two rows share the status 400 and still need different handling. That is why the status alone is not enough and the error code exists. The app highlights a box for `required_text`. For `invalid_json` there is no box to highlight, so the app should report a fault to its own developers.

#### Step 3. Decide how the contract will change

Tomas wants `subject` in place of `title`. If the server simply started demanding `subject`, every phone still sending `title` would get a 400. A change that makes a previously valid request fail is called a **breaking change**.

The contract avoids the break by adding a second version on a new path. `/v1/tickets` keeps checking `title`. `/v2/tickets` checks `subject`. New builds of the app call version 2. Old phones keep calling version 1 and never notice. The server team can retire version 1 only after the mobile team confirms that no phones still use it.

#### The order of the server’s checks

```mermaid
flowchart TD
    Post[POST with a body] --> Route{Known path?}
    Route -->|No| Missing[404 unknown_route]
    Route -->|Yes| Parse{Body is valid JSON?}
    Parse -->|No| Broken[400 invalid_json]
    Parse -->|Yes| Validate{Text field present and nonblank?}
    Validate -->|No| Invalid[400 required_text]
    Validate -->|Yes| Create[201 with a new ID]
```

The diagram shows the server’s three checks in order. It first looks up the path. An unknown path ends in 404. It then parses the body. A body that is not JSON ends in 400 with `invalid_json`. Last, it checks the one required text field for that version. A missing or blank value ends in 400 with `required_text`. Only a request that passes all three checks stores a ticket and gets 201.

The order matters. The server cannot know which field to check until it knows the version from the path. It cannot check a field until the body has been parsed. And it stores nothing until every check has passed, so a refused request leaves no half-made ticket behind.

## Worked example

The program below stands in for the network. The function `post(path, raw)` plays the server. `path` is the request path and `raw` is the body as text. It returns a pair: the status code and the response body as a Python dictionary. A front-door program called a gateway is assumed to have checked already that each request uses POST and carries JSON.

Before you read the steps, predict one thing. The document `{"title":"Gate stuck"}` is sent first to `/v1/tickets` and then, unchanged, to `/v2/tickets`. What comes back each time?

1. **A valid version 1 request.** The app sends `{"title":"Gate stuck"}` to `/v1/tickets`. The path is known, and for this path the field to check is `title`. The body parses. The value `Gate stuck` is text and is not blank. The server stores it as the first ticket and returns 201 with `{"id": 1}`.
2. **An empty object.** The app sends `{}` to `/v1/tickets`. The body parses, because `{}` is valid JSON. There is no `title`, so the server returns 400 with code `required_text` and field `title`. Nothing is stored.
3. **A number where text belongs.** The app sends `{"title":7}`. The body parses and `title` is present, but its value is a number. The server returns 400 with the same code and field. Nothing is stored.
4. **Broken JSON.** The app sends the single character `{`. Parsing fails, so the server returns 400 with code `invalid_json` and field `null`. The check for `title` never runs.
5. **The old document on the new path.** The app sends `{"title":"Gate stuck"}` to `/v2/tickets`. The path is known, and the field to check is now `subject`. The document has no `subject`, so the server returns 400 with code `required_text` and field `subject`. The extra `title` field is ignored.
6. **A valid version 2 request.** The app sends `{"subject":"Lift jam"}` to `/v2/tickets`. Every check passes. The server stores the second ticket and returns 201 with `{"id": 2}`.

Six requests add two records. Compare steps 2 and 4. Both return 400, yet they ask for different repairs. Step 4 calls for fixing how the app builds its requests. Step 2 can be fixed by a person filling in a form. Now compare steps 1 and 5. The same document succeeds on one path and fails on the other, so the answer to the prediction is 201 and then 400.

The program checks steps 1 to 4 with `assert` and prints the results of steps 5 and 6. To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `def error(status, code, field=None):` | A helper function inside `post`. `field=None` is a default, used when the caller leaves `field` out |
| `{"/v1/tickets": "title", ...}.get(path)` | Look up the path in a small dictionary. The result is `None` for a path that is not there |
| `except json.JSONDecodeError:` | Catch the error `json.loads` raises when the text is not valid JSON |
| `payload.get(field) if isinstance(payload, dict) else None` | Look up the field when the body is a dictionary, and use `None` when it is anything else |
| `post(...)[1]["error"]["field"]` | Take the second item of the result, then its `error`, then the `field` inside that |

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

The printed pairs show the HTTP status and the response object before it is turned into JSON text. In these Python examples, `None` becomes JSON `null`. The list of tickets lives only in memory, so it is forgotten when the script ends.

Three lines in the code carry the contract. The dictionary that maps each path to a field name is the version rule. `json.loads` inside `try` is the parsing check. The line that tests `isinstance(value, str)` and `value.strip()` is the validation check from ENG-02: check the type first, then check for blank text.

> [!NOTE]
> The simulation returns a status and a body and leaves headers out. A real server would also send `Content-Type: application/json` and, with a 201, a `Location` header that gives the address of the new ticket.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Deciding what to show by reading the English error message | The app stops highlighting the right box the day the wording changes or is translated | Branch on the status code and the documented `error.code`. Show the message only as text for the user. |
| Treating every 2xx status as “created” | A 202 makes the app announce a ticket that may never exist | Handle 201 and 202 separately. For 202, say “submitted” and check the status address later. |
| Renaming a field on the existing version | Every phone that has not updated gets a 400 from the moment the server is released | Add the new name on a new version. Retire the old version only after its usage reaches zero. |
| Sending the same request again after a 400 | The request fails again in the same way, and the user waits for nothing | Change the request before sending it again. Fix the field the error names. |
| Storing the ticket before validating it | A refused request leaves a record behind, and ticket numbers skip | Run every check first. Store only when all of them pass. |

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

### 1. Basic · Read a version mismatch

An older phone sends a valid title to the version 2 route. The request reaches the server, so why does it still fail? Which part of the response tells the phone where to look?

<details>
<summary>Check your answer</summary>

Version 2 expects `subject`. Its response includes `error.field` set to `subject` and `error.code` set to `required_text`. A retry with the same document would fail again.

</details>

### 2. Intermediate · Compare invalid input with a missing endpoint

Allow five minutes.

1. Write down the status, error code and field you expect for a whitespace-only title on version 1. Predict the same three values for an unknown version.
2. At the end of `demo.py`, print `post("/v1/tickets", '{"title":"   "}')` and `post("/v3/tickets", old)`.
3. Print `len(tickets)` before and after those calls. Explain what a mobile client should change in each case.

<details>
<summary>Check your work</summary>

Expect 400 with `required_text` and 404 with `unknown_route`. Neither call should grow the list. A third stored ticket suggests validation ran too late. The first error identifies `title`, so request text from the user. The unknown route has no field to edit. The client needs a supported path.

</details>

### 3. Advanced · Add a field and a read route without breaking old phones

Allow 40 to 50 minutes. Use only the Python standard library.

Kestrel Yard wants two additions. Staff should be able to mark a ticket’s priority, and the app should be able to read a ticket back. Tomas adds the production constraint: “Phones in the field cannot be updated this month. Every request they send today must get exactly the answer it gets today.”

Start from a copy of `demo.py`. Replace `post(path, raw)` with a function `handle(method, path, raw=None)` that meets these rules.

1. **Old behavior is frozen.** `POST /v1/tickets` and `POST /v2/tickets` return the same status and body as before for all six requests in the worked example.
2. **A new optional input.** A POST body may carry `priority`, which must be one of the texts `low`, `normal` or `high`. When it is missing, the ticket gets `normal`. Any other value returns 400 with code `invalid_choice` and field `priority`, and stores nothing. The 201 body stays `{"id": n}`.
3. **A new read route.** `GET /v1/tickets/{id}` returns 200 with the ticket’s `id`, `title` and `priority`. `GET /v2/tickets/{id}` returns the same ticket with the text under `subject`. An ID that does not exist returns 404 with code `unknown_ticket`. So does an ID with a leading zero such as `01`, because ENG-02 taught you not to treat `01` and `1` as the same identifier without a rule.
4. **Everything else** returns 404 with code `unknown_route`.
5. **A compatibility replay.** Put the six requests from the worked example in a list with the exact responses they got. Run the list through `handle` first and count the differences.

Hand in the program, its output and a short note that labels each of these as a breaking change or a safe addition: the optional `priority` input, the GET route, and a proposal to make `priority` required next month.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `except (json.JSONDecodeError, TypeError):` | Catch either kind of error. `json.loads(None)` raises the second |
| `payload.get("priority", "normal")` | Look up `priority`, and use `normal` when it is missing |
| `priority not in PRIORITIES` | True when the value is not one of the items |
| `raw_id.isascii()`, `raw_id.isdigit()` | True when the text has only plain characters, and when every character is a digit |
| `str(int(raw_id)) == raw_id` | Turn the text into a number and back. `01` comes back as `1`, so it fails the test |
| `1 <= n <= len(tickets)` | True when `n` lies between the two limits |
| `{field: ticket["text"]}` | With no quotes around `field`, the key is whatever that variable holds, `title` or `subject` |
| `path.strip("/").split("/")` | Remove slashes from both ends, then cut the text at the slashes that remain |
| `handle(*call[:3])` | The star hands over the first three items of `call` as three separate values |
| `[call for call in RECORDED if test]` | Build a list of only the items that pass the test. `!=` means not equal |

```python
import json

tickets = []  # each item: {"text": ..., "priority": ...}
FIELDS = {"v1": "title", "v2": "subject"}
PRIORITIES = ("low", "normal", "high")


def error(status, code, field=None):
    return status, {"error": {"code": code, "field": field}}


def create(field, raw):
    try:
        payload = json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return error(400, "invalid_json")
    value = payload.get(field) if isinstance(payload, dict) else None
    if not isinstance(value, str) or not value.strip():
        return error(400, "required_text", field)
    priority = payload.get("priority", "normal")
    if not isinstance(priority, str) or priority not in PRIORITIES:
        return error(400, "invalid_choice", "priority")
    tickets.append({"text": value.strip(), "priority": priority})
    return 201, {"id": len(tickets)}


def read(field, raw_id):
    known = raw_id.isascii() and raw_id.isdigit() and str(int(raw_id)) == raw_id
    if not known or not 1 <= int(raw_id) <= len(tickets):
        return error(404, "unknown_ticket")
    ticket = tickets[int(raw_id) - 1]
    return 200, {"id": int(raw_id), field: ticket["text"], "priority": ticket["priority"]}


def handle(method, path, raw=None):
    parts = path.strip("/").split("/")
    if len(parts) in (2, 3) and parts[0] in FIELDS and parts[1] == "tickets":
        field = FIELDS[parts[0]]
        if method == "POST" and len(parts) == 2:
            return create(field, raw)
        if method == "GET" and len(parts) == 3:
            return read(field, parts[2])
    return error(404, "unknown_route")


def missing(field):
    return 400, {"error": {"code": "required_text", "field": field}}


# What version 1 and version 2 phones sent before this change, and what they got back.
RECORDED = [
    ("POST", "/v1/tickets", '{"title":"Gate stuck"}', (201, {"id": 1})),
    ("POST", "/v1/tickets", "{}", missing("title")),
    ("POST", "/v1/tickets", '{"title":7}', missing("title")),
    ("POST", "/v1/tickets", "{", (400, {"error": {"code": "invalid_json", "field": None}})),
    ("POST", "/v2/tickets", '{"title":"Gate stuck"}', missing("subject")),
    ("POST", "/v2/tickets", '{"subject":"Lift jam"}', (201, {"id": 2})),
]
different = [call for call in RECORDED if handle(*call[:3]) != call[3]]
print("replayed", len(RECORDED), "recorded calls,", len(different), "different")
assert not different

print(handle("POST", "/v1/tickets", '{"title":"Door alarm","priority":"high"}'))
print(handle("POST", "/v1/tickets", '{"title":"Door alarm","priority":"urgent"}'))
print(handle("GET", "/v1/tickets/1"))
print(handle("GET", "/v2/tickets/3"))
print(handle("GET", "/v1/tickets/9"))
print(handle("GET", "/v1/tickets/01"))
print(handle("GET", "/v3/tickets/1"))
print("stored", len(tickets))
assert len(tickets) == 3
```

```text
replayed 6 recorded calls, 0 different
(201, {'id': 3})
(400, {'error': {'code': 'invalid_choice', 'field': 'priority'}})
(200, {'id': 1, 'title': 'Gate stuck', 'priority': 'normal'})
(200, {'id': 3, 'subject': 'Door alarm', 'priority': 'high'})
(404, {'error': {'code': 'unknown_ticket', 'field': None}})
(404, {'error': {'code': 'unknown_ticket', 'field': None}})
(404, {'error': {'code': 'unknown_route', 'field': None}})
stored 3
```

A correct result has these features.

- **The replay comes first and reports 0 different.** It proves the constraint. If your count is above 0, print the failing call and compare the two bodies field by field.
- **Three tickets are stored, not four.** The `urgent` request was refused before anything was saved.
- **Ticket 1 reads back with priority `normal`.** It was created by an old request that carried no priority, so the default applied.
- **The same ticket reads differently on each version.** Ticket 3 was created through version 1 and still appears under `subject` on version 2. The version decides the field names. It does not decide which tickets exist.
- **`/v1/tickets/01` is unknown.** Accepting it would give one ticket two addresses.

The note should say this. The optional `priority` input and the GET route are safe additions, because every recorded request still gets the same answer. Making `priority` required is a breaking change, because every old phone that omits it would start getting a 400. It needs a new version.

A reviewer would raise two more points. First, the old server ignored unknown fields. An old client that happened to send `priority` with some other value would now get a 400, so check the request logs for that field before release. Second, this simulation answers 404 when the path is right and the method is wrong. Real HTTP has a more exact answer for that case: status 405 with an `Allow` header that lists the supported methods.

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

**Three minutes.** A mobile team asks you to specify the endpoint that creates a ticket. Halfway through your answer, the server team says it wants to rename `title` to `subject`. Score one point for each item.

- Specify the field types for the request and the response.
- Separate the error text that people read from the stable codes that the client acts on.
- Explain how old devices remain supported after the rename.

## Handoff

“Both versions pass the local examples. The mobile owner should confirm old-client usage before retiring version 1.”

Add the limit when you send it. The examples ran inside one script, so they test the contract and nothing about the network, sign-in or load. Imani owns the count of phones still on version 1. Tomas owns the date on which version 1 is switched off, and he sets it only after that count reaches zero.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The contract becomes a file.** On a real project the one-page agreement is usually written in OpenAPI, a standard format for describing HTTP APIs. The file is written in JSON or in YAML, a text format that uses indentation where JSON uses braces. When this lesson was checked, the newest version on the [specification site](https://spec.openapis.org/oas/latest.html) was 3.2.1, dated 10 September 2026. Version 1 of the ticket endpoint looks like this in OpenAPI. The first line names the version of the format that the file follows, here 3.1.1. The `pattern` line says the title must contain at least one character that is not a space.

```yaml
openapi: 3.1.1
info:
  title: Ticket API
  version: "1"
paths:
  /v1/tickets:
    post:
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [title]
              properties:
                title:
                  type: string
                  pattern: "\\S"
      responses:
        "201":
          description: Ticket created. The body holds the new integer id.
        "400":
          description: The body is not JSON, or title is missing or blank.
```

The file is kept beside the code in version control, as [ENG-01](../ENG-01/README.md) teaches. Both teams review a change to it before either writes code.

**Tools teams use.** Each status below was checked on 25 December 2026.

| Tool | What it does for a contract | Status |
| --- | --- | --- |
| [curl](https://curl.se/docs/tutorial.html) | Sends one HTTP request from a terminal. The `-i` option prints the response status line and headers. | The curl project states that every installation of Windows 10 and Windows 11 [includes curl by default](https://curl.se/windows/microsoft.html). |
| [OpenAPI](https://learn.openapis.org/) | Describes paths, methods, fields and responses in one file that tools can read | An open standard. Version 3.2.1 is the newest. |
| [FastAPI](https://fastapi.tiangolo.com/tutorial/first-steps/) | A Python web framework that generates an OpenAPI description from the code | Open source. Its tutorial shows the generated file at `/openapi.json`. |
| [Schemathesis](https://github.com/schemathesis/schemathesis/blob/master/README.md) | Reads an OpenAPI file, generates many requests from it and reports where the server breaks its own contract | Open source. Its README covers OpenAPI, GraphQL and gRPC. |

**Errors have a standard shape too.** This lesson invented a small error body. A published standard exists for the same job: [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html), Problem Details for HTTP APIs, from July 2023. A server that follows it answers with the content type `application/problem+json`.

| RFC 9457 member | What it holds | Closest part of this lesson’s error |
| --- | --- | --- |
| `type` | An address that identifies the kind of problem. Programs compare it. | `error.code` |
| `title` | A short summary for people that stays the same for that kind of problem | The English message |
| `status` | The HTTP status code, repeated in the body | The status |
| `detail` | An explanation of this one occurrence, for people | None |
| `instance` | An address that identifies this one occurrence | None |

The standard allows extra members, so `"field": "title"` can travel in the same body. Ask early whether the customer already has an error format.

**Versions are chosen in more than one way.** The lesson put the version in the path, which is easy to see in logs and to test by hand. Some public APIs put it in a header instead, such as `X-GitHub-Api-Version: 2022-11-28`. Addresses then stay the same across versions, and a client that sends no header can be given a default. The version is invisible unless you log that header.

**Team habits that prevent surprises.**

- Agree the contract before either side writes code, and keep it under review like code.
- Within a version, only add. New optional inputs, new response fields and new paths are safe. Removing, renaming or changing a type needs a new version.
- Write clients that ignore response fields they do not know. Then the server can add fields without breaking them.
- Run contract tests on every change. [ENG-05](../ENG-05/README.md) shows how to test that both sides agree on names and types.
- Log which version each request used. That count is the evidence for retiring an old version.

**Where this lesson’s version breaks.** The simulation has no network, so a request can never time out or arrive twice. [INT-02](../INT-02/README.md) and [INT-03](../INT-03/README.md) deal with that. It has no sign-in, so anyone can create a ticket. [SEC-02](../SEC-02/README.md) covers who is calling. It keeps tickets in memory and forgets them on exit. [APP-01](../APP-01/README.md) adds storage.

### A real case

GitHub’s REST API is called by programs that GitHub does not control, so it publishes its change rules as part of its contract. The page [API versions](https://docs.github.com/en/rest/about-the-rest-api/api-versions) describes them. A client names the version it was built for in the `X-GitHub-Api-Version` header. Versions are named by date. When this lesson was checked, two were supported: `2022-11-28` and `2026-03-10`.

A request that sends no version header is treated as `2022-11-28`. That default lasts only as long as the version does. GitHub lists 10 March 2028 as the end of support for `2022-11-28`. After a version closes, requests without the header move to the next oldest supported version, and the page warns that their behavior may change. A request that names a version GitHub no longer supports gets status 410 Gone.

The page then lists what counts as a breaking change. The list includes removing an operation, removing or renaming a parameter or a response field, adding a required parameter, making an optional parameter required, changing a type and adding a new validation rule to an existing parameter. Breaking changes are released only in a new version. Additive changes go into every supported version. Those include new operations, new optional parameters and new response fields. When a new version is released, the previous one stays supported for at least 24 more months.

Compare that with this lesson. Renaming `title` to `subject` is on GitHub’s breaking list, which is why it needed version 2. The optional `priority` field from the Advanced exercise is on the additive list, and the proposal to make it required is on the breaking list. The 24-month promise is a published form of the rule in the handoff: an old version is retired on a known date, after its users have had time to move. Take one habit from this case. Write down what you will treat as breaking before the first change request arrives, so the question is settled by the contract and not in a meeting.

### Project task

Turn the simulation into a real service on your own computer. Allow 60 to 90 minutes. You need Python and curl. If curl is missing, send the same requests with `urllib.request` from the Python standard library. The work prepares you for [APP-01](../APP-01/README.md) and for the portfolio project [CAP-01](../CAP-01/README.md), which integrates a ticket feed.

The first step needs a class, which [ENG-02](../ENG-02/README.md) does not cover.

| Code | What it means |
| --- | --- |
| `class Handler(BaseHTTPRequestHandler):` | A **class** is a plan for objects that keep data and functions together. This one is a subclass: it starts from Python’s own request handler and adds to it |
| `def do_POST(self):` | A function inside the class. The server calls it for each POST. `self` is the object for this one request, and `self.path` is its path |
| `raw.decode()` and `text.encode()` | Turn the bytes you read into text, and turn text into the bytes you write |
| `HTTPServer(("127.0.0.1", 8000), Handler).serve_forever()` | Start the server and keep it running until you press Ctrl+C |

1. **Build the basic version.** Use `http.server` from the standard library. Subclass `BaseHTTPRequestHandler` and write `do_POST` so that `POST /v1/tickets` follows the version 1 contract. Read the body with `self.rfile.read(int(self.headers.get("Content-Length", 0)))`. Send the response with `send_response`, `send_header`, `end_headers` and `self.wfile.write`. Listen on `127.0.0.1` port 8000 so that only your own computer can reach it. Then run `curl -i -X POST http://127.0.0.1:8000/v1/tickets -H "Content-Type: application/json" -d "{\"title\":\"Gate stuck\"}"`. Shells quote JSON differently. If the server answers `invalid_json`, save the body in a file named `body.json` and send it with `-d "@body.json"`. In Windows PowerShell type `curl.exe`, because plain `curl` can run a different command there.
   *Acceptance check:* curl prints a status line with 201 (it starts with `HTTP/1.0`, the version `http.server` uses by default), a `Content-Type: application/json` header, a `Location: /v1/tickets/1` header and a JSON body with `id` 1. Sending `{}` prints a 400 status line and a body with code `required_text` and field `title`. Find the method, path, headers and body in what you typed, and the status, headers and body in what came back.
2. **Extend it.** Add version 2 with `subject`, and `GET` for one ticket on both versions, as in the Advanced exercise. Write the contract as a table in a `CONTRACT.md` file. Then write `check_contract.py`, which sends each row of the table to the running server and compares the status and body with the expected values.
   *Acceptance check:* the script runs at least eight cases, including the six from the worked example, and prints how many passed. Break the server on purpose by renaming `title` in version 1. The script must fail and name the case.
3. **Harden it.** A real server meets requests the contract did not plan for. Refuse a body larger than 10,000 bytes with 413. Refuse a POST whose `Content-Type` is not `application/json` with 415. Answer an unsupported method on a known path with 405 and an `Allow` header. Make sure every error leaves the server as JSON in your error shape. Before you write `do_GET`, send a GET and look at what `http.server` returns on its own. It is an HTML page with status 501, which your client could not parse. `http.server` builds that page in a method called `send_error`, and calls it for every method you did not write. Override `send_error` so that it sends your JSON shape. Read the body before you answer 413 too. If you leave it unread, the connection may be cut and the client may see a network error in place of your reply.
   *Acceptance check:* your contract table has a row for each new refusal and all rows pass. No response contains HTML or a Python error trace. After each refused request, a GET for ticket 1 still returns the same ticket. Write one sentence on why the Python documentation says `http.server` is [not recommended for production](https://docs.python.org/3/library/http.server.html).

### Keep learning

- [Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview) on MDN. Read “HTTP flow” and “HTTP Messages” for a second look at one request and one response. Suits a Basic reader.
- [The curl tutorial](https://curl.se/docs/tutorial.html). Work through the first sections on fetching a page and showing headers. It is the fastest way to see real exchanges. Suits a Basic reader.
- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html). Read section 9 on methods and section 15 on status codes. It is the standard that HTTP software follows, and each definition is one short paragraph. Suits an Intermediate reader.
- [Getting started with OpenAPI](https://learn.openapis.org/) from the OpenAPI Initiative. It explains the structure of a description file step by step. Read it before you write your first one. Suits an Intermediate reader.
- [Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/). One company’s full rulebook for API design, published openly. Read the section on compatibility to see how a large engineering team writes these rules down. Suits an Advanced reader.

## Sources

- [HTTP semantics](https://github.com/httpwg/http-core/blob/bde37f634681bd5462568b73aa722af9c9a3ef5e/rfc9110.xml#L8558-L8599) distinguishes a resource that has been created from a request accepted for processing.
- [OpenAPI 3.1.1](https://github.com/OAI/OpenAPI-Specification/blob/main/versions/3.1.1.md) maps response codes to expected success and error descriptions.
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html) defines the methods in section 9, including which ones give the same result when repeated, and the status codes in section 15, including 200, 201, 202, 400, 404, 405, 413 and 415.
- [GitHub REST API versions](https://docs.github.com/en/rest/about-the-rest-api/api-versions) gives the version header, the default version, the lists of breaking and additive changes and the 24-month support period.
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) defines the problem details members and the `application/problem+json` content type.
- [The OpenAPI Specification](https://spec.openapis.org/oas/latest.html) is the current version of the description format.

---

[Integrations](../../topics/INT.md) · [Pagination, rate limits and retry budgets →](../INT-02/README.md)
