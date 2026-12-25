# APP-01 · Backend service and persistence

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Prerequisites INT-01, DAT-03**. Use Python 3.10+ and SQLite. You know HTTP responses and database commits. The service runs in process, with no network listener.

## Scenario

Field technicians log repairs from a kiosk. Tickets disappear whenever the service restarts. A technician needs to create a ticket, keep its ID and read the same record after a restart.

## How it works

```mermaid
flowchart LR
    Post[POST tickets] --> Service
    Get[GET by ID] --> Service
    Service --> File[(SQLite file)]
    Restart[Fresh service] --> File
```

A request handler can be replaced while the database survives. Use a file on persistent storage, commit before reporting success and return a stable ID. Python's WSGI interface lets a test supply a request dictionary and collect a status and response bytes without opening a socket.

## Worked example

For practice, save the Python block as `demo.py` in a fresh scratch directory and run `python3 demo.py` there. The test gateway sends complete, small JSON bodies. A temporary file survives two service instances and disappears after the example.

Run the example from the guide root with `python3 tools/example.py APP-01`.

<!-- run-example -->
```python
import io, json, sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
from wsgiref.util import setup_testing_defaults

def service(path):
    def app(env, start):
        route = env["PATH_INFO"].split("/")
        method = env["REQUEST_METHOD"]
        status, data = "404 Not Found", {"error": "missing"}
        with closing(sqlite3.connect(path)) as db:
            db.execute("CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY, title TEXT)")
            if method == "POST" and route == ["", "tickets"]:
                try:
                    body = json.loads(env["wsgi.input"].read(int(env["CONTENT_LENGTH"])))
                    title = body.get("title") if isinstance(body, dict) else None
                except ValueError:
                    title = None
                if isinstance(title, str) and title.strip():
                    with db:
                        row = db.execute("INSERT INTO tickets(title) VALUES (?)", (title.strip(),))
                    status, data = "201 Created", {"id": row.lastrowid}
                else:
                    status, data = "400 Bad Request", {"error": "title"}
            elif method == "GET" and route[:2] == ["", "tickets"] and len(route) == 3:
                row = db.execute("SELECT id,title FROM tickets WHERE id=?", (route[2],)).fetchone()
                if row:
                    status, data = "200 OK", {"id": row[0], "title": row[1]}
        start(status, [("Content-Type", "application/json")])
        return [json.dumps(data).encode()]
    return app

def call(app, method, path, data=None):
    raw = json.dumps(data).encode()
    env = {"PATH_INFO": path, "REQUEST_METHOD": method, "wsgi.input": io.BytesIO(raw),
           "CONTENT_LENGTH": str(len(raw)), "CONTENT_TYPE": "application/json"}
    setup_testing_defaults(env)
    statuses = []
    result = app(env, lambda status, headers: statuses.append(status))
    return statuses[0], json.loads(b"".join(result))

with TemporaryDirectory() as tmp:
    path = Path(tmp) / "jobs.db"
    app = service(path)
    assert call(app, "POST", "/tickets", {})[0] == "400 Bad Request"
    created = call(app, "POST", "/tickets", {"title": "Door"})
    assert created == ("201 Created", {"id": 1})
    app = service(path)
    found = call(app, "GET", "/tickets/1")
    assert found == ("200 OK", {"id": 1, "title": "Door"})
    assert call(app, "GET", "/tickets/2")[0] == "404 Not Found"
    print(found)
```

```text
('200 OK', {'id': 1, 'title': 'Door'})
```

## Practice

Take five minutes. Point the second service at `Path(tmp) / "empty.db"`. Predict the response, update the expected result in the assertion, then restore the original path and assertion.

<details>
<summary>Check your work</summary>

Expect 404. Verify the configured storage location before declaring data loss. Reopening the original file restores the ticket.

</details>

## Interview

Take three minutes. Score one each for identifying the commit boundary, testing a fresh instance and naming a missing production control such as authenticated account scoping.

## Handoff

“The same file preserved ticket 1. Platform operations should test volume retention during an actual host replacement.”

## Sources

- [PEP 3333](https://github.com/python/peps/blob/main/peps/pep-3333.rst) defines the WSGI application interface.
- [Python wsgiref](https://github.com/python/cpython/blob/3.12/Doc/library/wsgiref.rst) documents default values for test requests.
- [Python SQLite](https://github.com/python/cpython/blob/3.12/Doc/library/sqlite3.rst) covers file-backed connections and transaction handling.
