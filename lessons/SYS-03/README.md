# SYS-03 · DNS, TCP, TLS and load balancing

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 3 of 8

**45 minutes** · Basic · Python 3.10+ · Builds on [INT-01](../INT-01/README.md)

**Goal.** Read a failed web request one stage at a time and choose a next check supported by the evidence.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson assumes no networking knowledge. Every person, company, host name and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what an HTTP request, a response and a status code are. [INT-01](../INT-01/README.md#key-idea) teaches all three.
- Subtract one time from another in milliseconds. From 40 ms to 95 ms is 55 ms.
- Optional. Read a short Python function and run it in a terminal. [ENG-02](../ENG-02/README.md) and [ENG-01](../ENG-01/README.md) teach that. The core lesson works without code.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **IP address.** The number that identifies one machine on a network, such as 203.0.113.10. Networks deliver data to numbers, never to names. New in this lesson.
- **DNS.** The Domain Name System. It is the lookup service that turns a name such as `api.warehouse.example` into an IP address. New in this lesson.
- **Port.** A number from 0 to 65535 that says which program on a machine should receive the data. Secure web traffic normally uses port 443. New in this lesson.
- **TCP.** The Transmission Control Protocol. It opens a connection between two programs and delivers their data complete and in order. New in this lesson.
- **TLS.** Transport Layer Security. It proves which server you reached and keeps the conversation private. New in this lesson.
- **Certificate.** A file a server presents to prove its name. A trusted organization has signed it, and it carries an expiry date. New in this lesson.
- **Load balancer.** A program that receives every incoming request for a service and passes each one to a machine that is able to handle it. Some teams call it a gateway. New in this lesson.
- **Status code.** The three-digit number in an HTTP response that says how the request went, such as 201 for created. Taught in [INT-01](../INT-01/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. In INT-01 an app sent a request and got status 400 back. Did the request reach the server?</summary>

Yes. Only something that received the request can send a response. This lesson leans on that idea: any HTTP status, even an error, proves the earlier steps worked. If that felt unfamiliar, reread the [key idea in INT-01](../INT-01/README.md#key-idea).

</details>

<details>
<summary>2. A stopwatch starts at zero. It reads 40 ms when step one ends and 95 ms when step two ends. How long did step two take?</summary>

It took 55 ms. Both readings count from the same start, so you subtract: 95 − 40 = 55. Adding them would count step one twice.

</details>

**Pick your path.** New to networking: read in order. Know what DNS, TCP and TLS do: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A network request crosses several boundaries. Finding the last stage that definitely succeeded helps you decide which team to call and what information to give them.

Imagine sending a parcel. If the courier cannot find the street, checking the recipient’s office hours is premature. If a receptionist signed for delivery, you can focus on the handoff inside the building. A gateway plays a similar role when forwarding web requests.

When an app says “cannot connect”, it has told you almost nothing. A request has to get through five stages in a fixed order, and each one can fail on its own. Each stage also has an everyday picture that makes it easy to remember.

| Order | Stage | Everyday picture | What it settles |
| --- | --- | --- | --- |
| 1 | **DNS** | Looking up a company in an address book | Which IP address belongs to this name |
| 2 | **TCP** | Dialling a phone number and hearing “hello” | That a program at that address and port is answering |
| 3 | **TLS** | Checking a visitor’s ID badge, then talking in private | That the server is who the name says, and that nobody can listen in |
| 4 | **HTTP** | Handing a form across the counter and getting it stamped | What you asked for and what the answer was |
| 5 | **Load balancer to worker** | A receptionist walking your form to a free clerk | Which machine does the work |

Here is the same list in an engineer’s words. A **host name** is the name part of a web address, such as `api.warehouse.example`. HTTPS is HTTP sent over a connection that TLS protects. For a new HTTPS request over TCP, **DNS** maps the host name to an address. **TCP** establishes a reliable connection that delivers bytes in order. **TLS** authenticates the server, which means it proves the server’s identity, and protects the exchange. **HTTP** carries the application request and response. A load balancer can end the client’s connection at itself and open a separate one to a **backend**, which is any machine that does the work behind it. The opening exchange of a connection is called a handshake. A successful handshake with the load balancer proves little about that second connection. A request that reuses an open connection skips the first three stages, and a newer version of HTTP called HTTP/3 does not use TCP, so both show different timings.

A customer cares because each stage usually has a different owner. One team manages the DNS records. Another manages the network and its firewalls, the filters that decide which traffic may pass. Someone else renews certificates. The application team owns the workers. A report that says “the API is down” often goes to the wrong team. A report that says “the name resolves, the connection opens, and the certificate is for a different name” reaches the right person on the first call.

## Scenario

A warehouse can open its dashboard but cannot submit a stock adjustment. The mobile team says “the API is down.” Trace the adjustment request using the records below. A working dashboard may use a different hostname, certificate or backend.

The warehouse supervisor puts it this way: “The dashboard loads fine on the same tablet. It is only the adjust button that fails. Four sites have reported it since this morning, and my team is counting stock on paper.” You succeed when you can say, for each site, which stage was the last one confirmed, which single check comes next and which team should run it.

The dashboard lives at `dash.warehouse.example`. Adjustments go to `api.warehouse.example`. Those are two names, so they can lead to two addresses, two certificates and two sets of machines. A healthy dashboard tells you nothing about the path to the API.

### How it works

Assume the app opens a new HTTPS connection for this request and uses HTTP/1.1, the long-established version of HTTP that runs over TCP. A load balancer accepts the secure connection on behalf of the service and routes requests to healthy workers. A worker is a program that handles the request, and it is one kind of backend. This exercise uses invented client and gateway logs.

The six parts below take the pieces one at a time. Think of the whole trip as visiting an office to hand in a form.

#### 1. IP address: the street address

Every machine on a network has an **IP address**. The common form is four numbers separated by dots, such as 203.0.113.10. A newer, longer form uses letters, digits and colons. Networks move data by address, the way a courier delivers to a street address and has no use for the name on the door.

You rarely type an IP address. The number can change when a company moves its service to another machine.

#### 2. DNS: the address book

People and apps use names. **DNS**, the Domain Name System, is the address book that turns a name into the current IP address. It works like the contacts list on a phone: you tap a name and the phone finds the number.

Your device does not hold the whole address book. It asks a **resolver**, a lookup service usually run by the internet provider or by the company whose network you are on. The device remembers each answer for a while, so it does not have to ask again for every request.

Two things follow from this. First, when a name is not in the address book, the resolver answers **NXDOMAIN**, which means “no such name”, and nothing else can happen. Second, the address book you get depends on which network you are on. Inside a customer’s building, the resolver may know private names that the public internet has never heard of, or give a different answer for the same name. That is why the first check for a DNS failure is the exact name and the network the device was on.

**What a person sees when DNS fails.** The page or app fails almost at once and says the site cannot be found.

#### 3. Port: the numbered door

One machine can run many programs at the same time. A **port** is a number from 0 to 65535 that says which program the data is for. The address finds the building, and the port is the numbered door inside it. By convention, secure web traffic goes to door 443.

A program that is waiting for visitors at a port is called a **listener**. If no program is listening, the machine usually refuses the visitor straight away. If a firewall between you and the machine silently drops the traffic, nothing comes back at all, and your app waits until it gives up.

#### 4. TCP connection: the phone call

Before any request is sent, the two programs open a **TCP connection**. It begins with a three-step greeting. Your device says hello, the server says hello back, and your device confirms it heard. Engineers call this the handshake. It costs one trip there and back across the network before any real data moves.

After the handshake, TCP behaves like a good phone line. Everything you send arrives complete and in the order you sent it. If a piece goes missing on the way, TCP sends it again without the app noticing.

**What a person sees when TCP fails.** There are two versions. A refusal comes back fast. A timeout is a long wait, often many seconds, followed by a message that the site took too long to respond.

#### 5. TLS and the certificate: the ID badge and the closed door

A TCP connection proves that some program answered. It does not prove whose program it is, and anyone carrying the traffic can read it. **TLS**, Transport Layer Security, fixes both. It is the S in HTTPS.

The server starts by presenting a **certificate**. Picture an ID badge. It states a name, such as `api.warehouse.example`. It has an expiry date. It was issued by an organization called a certificate authority, and your device already keeps a list of authorities it trusts. Your device makes three checks, the same three a security guard makes on a badge.

| Check | Question | If it fails |
| --- | --- | --- |
| Name | Does the badge carry the name I asked for? | Name mismatch. You may have reached the wrong server |
| Date | Is the badge still valid today? | Expired. Someone forgot to renew it, or the device clock is wrong |
| Issuer | Was it issued by an authority I trust? | Untrusted issuer. Common with private certificates inside a company |

If all three pass, the two sides agree on a secret code and scramble everything that follows. That gives three protections: nobody can read the conversation, nobody can change it without being noticed, and you know who you are talking to.

**What a person sees when TLS fails.** A browser shows a full-page warning that the connection is not private. An app usually shows a generic connection error, and the real reason is in its log.

> [!WARNING]
> Never switch off certificate checking to get past a TLS error, even for a minute. The error may be telling you that the request is going to the wrong server. Report it and keep verification on.

#### 6. Load balancer: the front desk

A busy service runs the same program on many machines, called **workers**. Visitors should not have to know which worker is free, so a **load balancer** sits in front of them like a receptionist. It accepts your connection, picks a worker, passes your request on and brings the answer back.

The load balancer also keeps an eye on the workers. At regular intervals it sends each one a small test request called a **health check**, and it stops sending work to any that fail.

There are two separate connections: yours to the load balancer, and the load balancer’s to a worker. Your TCP handshake and your TLS check were both with the front desk. They say nothing about the corridor behind it. The front desk can also answer you on its own. When it has no healthy worker to give your request to, it writes the reply itself, commonly a 503.

```mermaid
sequenceDiagram
    participant A as App
    participant D as DNS resolver
    participant L as Load balancer
    participant W as Worker
    A->>D: Address of api.warehouse.example
    D-->>A: 203.0.113.10
    A->>L: TCP hello on port 443
    L-->>A: TCP hello back
    A->>L: TLS hello for this name
    L-->>A: Certificate
    A->>L: POST stock adjustment
    L->>W: Forward to a healthy worker
    W-->>L: 201 Created
    L-->>A: 201 Created
```

The diagram shows one successful request from top to bottom. The app asks the DNS resolver for the address of `api.warehouse.example` and gets 203.0.113.10. It opens a TCP connection to the load balancer on port 443 and the load balancer answers. It starts TLS for that name and receives the certificate. Only then does it send the HTTP request. The load balancer forwards the request to a healthy worker, the worker answers 201 Created, and the load balancer passes the answer back. The app never talks to the worker directly.

#### What each failure looks like

The table puts the stages side by side. The Chrome column gives the code that the Chrome browser’s own error list uses for that failure. Other browsers and apps word it differently, so copy whatever code you are shown into your report.

| Stage that failed | What the person experiences | Chrome’s code | What is already confirmed |
| --- | --- | --- | --- |
| DNS | Fails almost at once. The site cannot be found | `ERR_NAME_NOT_RESOLVED` | Nothing |
| TCP, refused | Fails fast. The site refused to connect | `ERR_CONNECTION_REFUSED` | The name resolved to an address |
| TCP, timed out | A long wait, then a message that it took too long | `ERR_CONNECTION_TIMED_OUT` | The name resolved to an address |
| TLS, wrong name | A warning that the connection is not private | `ERR_CERT_COMMON_NAME_INVALID` | DNS and TCP |
| TLS, expired | The same warning with a date problem | `ERR_CERT_DATE_INVALID` | DNS and TCP |
| TLS, untrusted issuer | The same warning with an issuer problem | `ERR_CERT_AUTHORITY_INVALID` | DNS and TCP |
| Load balancer has no worker to use | An error page or an app error showing 503 | None. It is an HTTP status | DNS, TCP, TLS and HTTP to the load balancer |
| Worker did not answer in time | A long wait, then 504 | None. It is an HTTP status | DNS, TCP, TLS and HTTP to the load balancer |

Read the last column carefully. Find your row, read off what is confirmed, and aim the next check at the first thing that is not.

```mermaid
flowchart TD
    S[Read the error] --> A{Name resolved}
    A -->|No| A1[DNS. Check name and network]
    A -->|Yes| B{TCP connection opened}
    B -->|No| B1[TCP. Check route, port, listener]
    B -->|Yes| C{Certificate passed}
    C -->|No| C1[TLS. Compare name and certificate]
    C -->|Yes| D{HTTP status came back}
    D -->|No| D1[Ask for phase timings]
    D -->|Yes| E[Read the status]
```

The flowchart asks four questions in order. If the name did not resolve, you check the name and the network’s view of it. If the TCP connection did not open, you check the route, the port and the listener. If the certificate did not pass, you compare the name with the certificate. If no HTTP status came back, you ask for timings of each phase. If a status did come back, you read it. A 502, 503 or 504 points to the gateway or to the workers behind it.

## Worked example

The mobile team collected one log line from each of the four sites that reported the problem. Before you read on, predict which site’s problem is furthest along the path, meaning the most stages succeeded before the failure.

| Site | Line in the app’s log |
| --- | --- |
| North | `NXDOMAIN` |
| East | `connect timed out` |
| South | `certificate name mismatch` |
| West | `HTTP 503` |

**Step 1. North.** The resolver said there is no such name. No address was found, so no connection was attempted and no certificate was seen. Nothing is confirmed. The next check is the exact host name the app used and the address book that site’s network uses. A single mistyped letter in a configuration file produces this result.

**Step 2. East.** The name resolved, because the app went on to try a connection. The connection never opened. The app waited and gave up, which suggests that something on the way dropped the traffic without replying. DNS is confirmed. The next check belongs to network operations: the route from that site, whether port 443 is allowed out, and whether a listener is running at the address.

**Step 3. South.** A certificate arrived, so DNS and TCP both worked. The name on it did not match the name the app asked for. The next check is to compare the requested host name with the names on the certificate at that address. Two ordinary causes are a certificate that was issued for a different name, and a DNS answer that sent the app to a different server.

**Step 4. West.** A status code came back. In the ready check you saw that any HTTP status proves the request arrived somewhere. DNS, TCP, TLS and HTTP to the load balancer are all confirmed. The 503 says the front desk could not hand the request to a worker. The next check is the health of the workers and what was deployed recently. West got furthest.

| Evidence | First check |
| --- | --- |
| Resolver returns NXDOMAIN | Verify the name and customer DNS view |
| Name resolves, TCP connect times out | Check route, allowed port and listener with network operations |
| TLS certificate name mismatch | Compare the requested hostname with the configured certificate |
| Gateway returns HTTP 503 | Inspect backend health and deployment events |

**Step 5. A fifth site sends only the word “timeout”.** This is the trap. A timeout can happen while waiting for the TCP handshake, during TLS, or while waiting for the worker’s answer. The word alone does not say which. The honest answer is that you need timings for each phase.

Here is what phase timings look like for a healthy request to the dashboard. The tool reports each milestone as time since the start, as the stopwatch did in the ready check.

| Milestone | Time since start | Time this stage took |
| --- | --- | --- |
| Name resolved | 15 ms | 15 ms |
| TCP connected | 45 ms | 45 − 15 = 30 ms |
| TLS finished | 120 ms | 120 − 45 = 75 ms |
| First byte of the answer | 300 ms | 300 − 120 = 180 ms |
| Last byte of the answer | 310 ms | 310 − 300 = 10 ms |

If the fifth site’s record stops after “Name resolved”, the timeout is a TCP problem like East’s. If it stops after “TLS finished”, the secure connection to the load balancer was complete, and the wait was at the load balancer or behind it. The same word leads to two different teams.

The Python example turns the table above into a lookup. It maps the four known log lines to a stage and returns `need phase timings` for anything else. Copy the full Python block into `stages.py` and run `python3 stages.py`. The lookup deliberately preserves uncertainty for a generic timeout.

[ENG-02](../ENG-02/README.md) explains functions, dictionaries and `assert`. One line may be new.

| Code | What it means |
| --- | --- |
| `return {...}.get(log, "need phase timings")` | The braces hold a dictionary from log line to stage. `get` looks up `log` in it. The second value is the answer when the log line is not there |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-03`.

<!-- run-example -->
```python
def stage(log):
    return {
        "NXDOMAIN": "DNS",
        "connect timed out": "TCP",
        "certificate name mismatch": "TLS",
        "HTTP 503": "HTTP",
    }.get(log, "need phase timings")

assert stage("HTTP 503") == "HTTP"
assert stage("timeout") == "need phase timings"
for line in ("NXDOMAIN", "connect timed out", "certificate name mismatch", "HTTP 503"):
    print(stage(line))
```
```text
DNS
TCP
TLS
HTTP
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reporting “the API is down” from one symptom | The ticket goes to the application team, who find their workers healthy, and hours pass | Report the last confirmed stage, the host name, the site and the time |
| Reading a 503 as proof that a worker crashed | The team restarts workers that were fine. The load balancer may simply have had none registered | Say that the gateway answered and could not use a worker. Ask for the gateway’s health records |
| Switching off certificate checks to get past the error | The app now talks happily to whatever server answers, including the wrong one | Keep verification on and compare the requested name with the certificate |
| Adding the timing milestones together | Stages are counted twice, and a 310 ms request looks like 790 ms | Subtract each milestone from the next one |
| Pressing the adjust button again to see if it works now | A request that succeeded the first time is applied twice, and the stock count is wrong | Test with a read-only request. [INT-03](../INT-03/README.md) teaches how to make a write safe to repeat |

## Field case

### Read a slow request without double-counting the handshake

A branch manager says that opening a freight quote takes a second. An engineer blames the private network. Here is one simulated HTTPS request to the load balancer, using a fresh TCP connection without redirects or a proxy. The client reports **elapsed time since the start** at each milestone.

| Client timing | Elapsed | Additional time |
| --- | --- | --- |
| Name resolved | 12 ms | 12 ms |
| TCP connected | 52 ms | 40 ms |
| TLS handshake complete | 110 ms | 58 ms |
| First byte received | 930 ms | 820 ms |
| Last byte received | 960 ms | 30 ms |

The 820 ms gap includes sending the request, waiting for a backend and receiving the first response byte. The client cannot split those apart. Ask for the load balancer log for this request ID. It reports **710 ms waiting for an available backend** and **86 ms processing**. That leaves 24 ms in this interval unaccounted for. Start with the pool of healthy backends and their workload. Increasing download bandwidth targets just 30 ms here.

**Compare another branch.** The TCP milestone is 52 ms, TLS completes at 830 ms and the first byte arrives at 900 ms. Should you start with the same queue?

<details>
<summary>Identify the interval that moved</summary>

The handshake took 778 ms. Only 70 ms elapsed from the end of TLS to the first byte. Compare repeated fresh connections to the same endpoint and inspect approved gateway timing. These measurements locate a delay but cannot identify its cause on their own.

</details>

## Practice

### 1. Basic · What a 503 proves

A fresh HTTPS request received an HTTP 503 reply. Did the client complete the secure connection to the gateway?

<details>
<summary>Check your reasoning</summary>

Yes, under this exercise’s assumptions. A readable HTTP error came back through that connection. It does not establish that the gateway reached a worker.

</details>

### 2. Intermediate · Write a two-site diagnostic note

Write a two-site diagnostic note in eight minutes.

1. Yesterday both locations succeeded. Today one reports a certificate name mismatch and the other receives HTTP 503. Record the last successful stage at each site.
2. Use the table to choose one independent check for each. Add `print(stage("timeout"))` to the end of your copy and note why a generic timeout needs more evidence.
3. List a conclusion neither report establishes and how to avoid duplicating a stock adjustment while investigating.

<details>
<summary>Diagnostic notes</summary>

Compare the first site’s resolved gateway and certificate names with the intended environment. Keep verification enabled. For the second, use a request ID to check gateway routing and worker health. Neither report proves a particular worker crashed. Repeating a write blindly could duplicate a successful adjustment.

At the first site, TCP succeeded but TLS verification failed. At the second, HTTP succeeded in returning an error. The generic timeout result is `need phase timings`.

</details>

### 3. Advanced · Build a probe that stops at the first failed stage

Allow 45 to 60 minutes. Use only the Python standard library. Steps 1 to 3 need no internet connection.

The lookup in the worked example reads a log line that someone else wrote. On a real project you often have to produce the evidence yourself, from a machine at the customer’s site. Write a small probe that tries the four stages in order for one host and port, and reports the last stage confirmed.

Your probe must respect three production rules. It never waits forever, so every step has a time limit. It is read-only, so it sends a `GET` and never repeats the customer’s write. It leaves certificate checking on.

1. **Write `probe(host, port, path, use_tls, timeout)`.** Resolve the name with `socket.getaddrinfo`. Open a TCP connection with a socket whose timeout is set. If `use_tls` is true, wrap the socket with a context from `ssl.create_default_context()`. Send one `GET` request and read the first line of the answer. Return the list of confirmed stages, the stage that failed or `None`, and a detail string.
2. **Build a place to test it.** Start a small HTTP server on `127.0.0.1` in a background thread. Make it answer 503 for the path `/busy`, wait two seconds before answering `/hang`, and answer 200 for anything else. Find a port with nothing listening by binding a socket to port 0, reading its port number and closing it.
3. **Run six probes and assert the stage for each.** An unknown name. The closed port. TLS to your plain HTTP server. `/busy`. `/hang` with a timeout of half a second. A healthy path. For the unknown name use `no-such-host.invalid`, because names ending in `.invalid` are reserved so that they never resolve.
4. **Optional, with an internet connection.** Point the probe at port 443 of `wrong.host.badssl.com` and `expired.badssl.com`. They belong to badssl.com, a public test site whose hosts serve deliberately broken certificates.

Hand in the program, its output and two sentences on what the probe cannot tell you.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 on Windows.

It uses several more pieces of Python.

| Code | What it means |
| --- | --- |
| `def failed(stage, error):` inside `probe` | A small function that lives inside another one and can use its values, here `confirmed` |
| `f"{type(error).__name__}: {error}"` | Text with values filled in where the braces are: the name of the error’s type, then its message |
| `family, _, _, _, address = socket.getaddrinfo(...)[0]` | Take the first answer, which has five parts. Keep two and ignore the three named `_` |
| `socket.gaierror` and `OSError` | The error for a failed name lookup, and the wider family that covers refused and timed-out connections |
| `request.encode("ascii")` and `.decode(...)` | Networks carry bytes. `encode` turns text into bytes and `decode` turns them back. `b"..."` is a value written directly as bytes |
| `sock.recv(200).split(b"\r\n")[0]` | Read up to 200 bytes and keep what comes before the first line ending. HTTP ends each line with `\r\n` |
| `finally:` | These lines run whether the steps worked or failed, so the socket is always closed |
| `", ".join(confirmed) or "nothing"` | Join the stages with commas. If the result is empty, use `nothing` |
| `class Worker(BaseHTTPRequestHandler):` | A **class** describes a kind of object. This one starts from Python’s ready-made request handler and adds to it. `self` is the request being handled |
| `def do_GET(self):` | The server runs this for each `GET` request |
| `503 if self.path == "/busy" else 200` | Choose between two values on one line |
| `def log_message(self, *args): pass` | Replace the handler’s own logging with nothing. `*args` accepts any number of values |
| `threading.Thread(target=server.serve_forever, daemon=True).start()` | Run the server in the background. `daemon=True` lets the program end without waiting for it |
| `if __name__ == "__main__":` | Run what follows only when this file is started directly |

```python
import socket
import ssl
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def probe(host, port, path="/", use_tls=True, timeout=3.0):
    """Try one read-only request. Return (confirmed stages, failed stage, detail)."""
    confirmed = []

    def failed(stage, error):
        return confirmed, stage, f"{type(error).__name__}: {error}"

    try:                                            # 1. DNS: name to address
        family, _, _, _, address = socket.getaddrinfo(
            host, port, type=socket.SOCK_STREAM)[0]
    except socket.gaierror as error:
        return failed("DNS", error)
    confirmed.append("DNS")

    sock = socket.socket(family, socket.SOCK_STREAM)
    sock.settimeout(timeout)                        # never wait forever
    try:
        try:                                        # 2. TCP: open the connection
            sock.connect(address)
        except OSError as error:                    # refused, timed out or unreachable
            return failed("TCP", error)
        confirmed.append("TCP")

        if use_tls:                                 # 3. TLS: check the certificate
            context = ssl.create_default_context()  # verification stays on
            try:
                sock = context.wrap_socket(sock, server_hostname=host)
            except (ssl.SSLError, OSError) as error:
                return failed("TLS", error)
            confirmed.append("TLS")

        request = f"GET {path} HTTP/1.1\r\nHost: {host}\r\nConnection: close\r\n\r\n"
        try:                                        # 4. HTTP: ask, then read one line
            sock.sendall(request.encode("ascii"))
            status_line = sock.recv(200).split(b"\r\n")[0].decode("ascii", "replace")
        except OSError as error:
            return failed("HTTP", error)
        if not status_line.startswith("HTTP/"):
            return failed("HTTP", ValueError("no HTTP status line"))
        confirmed.append("HTTP")
        return confirmed, None, status_line
    finally:
        sock.close()


def report(label, result):
    confirmed, stage, detail = result
    reached = ", ".join(confirmed) or "nothing"
    if stage:
        print(f"{label}: failed at {stage}; confirmed {reached}")
    else:
        print(f"{label}: {detail}; confirmed {reached}")
    return result


class Worker(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/hang":
            time.sleep(2)                           # longer than the probe will wait
        self.send_response(503 if self.path == "/busy" else 200)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 0), Worker)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    open_port = server.server_address[1]

    spare = socket.socket()
    spare.bind(("127.0.0.1", 0))
    closed_port = spare.getsockname()[1]
    spare.close()                                   # nothing listens here now

    local = "127.0.0.1"
    a = report("unknown name", probe("no-such-host.invalid", 443))
    b = report("closed port", probe(local, closed_port))
    c = report("TLS to a plain server", probe(local, open_port))
    d = report("busy worker", probe(local, open_port, "/busy", use_tls=False))
    e = report("silent worker", probe(local, open_port, "/hang", use_tls=False, timeout=0.5))
    f = report("healthy worker", probe(local, open_port, use_tls=False))
    server.shutdown()

    assert [r[1] for r in (a, b, c, d, e, f)] == ["DNS", "TCP", "TLS", None, "HTTP", None]
    assert d[2].split()[1] == "503" and f[2].split()[1] == "200"
    assert e[0] == ["DNS", "TCP"]
```

```text
unknown name: failed at DNS; confirmed nothing
closed port: failed at TCP; confirmed DNS
TLS to a plain server: failed at TLS; confirmed DNS, TCP
busy worker: HTTP/1.0 503 Service Unavailable; confirmed DNS, TCP, HTTP
silent worker: failed at HTTP; confirmed DNS, TCP
healthy worker: HTTP/1.0 200 OK; confirmed DNS, TCP, HTTP
```

A correct result has these features.

- **Each line names one stage, and the confirmed list grows by one stage per line** for the first three probes. If your closed-port probe reports DNS as failed, you are catching every error in one place.
- **The busy worker is not a failure of the probe.** A 503 came back, so DNS, TCP and HTTP are all confirmed. The probe reports the status and leaves the judgment to you.
- **The silent worker fails at HTTP with a timeout.** TCP is confirmed, because the connection opened. This is the fifth site from the worked example, and now you know which side of the handshake the wait was on.
- **The run finishes in a few seconds.** If it hangs, a step is missing its timeout.
- **With an internet connection,** `wrong.host.badssl.com` and `expired.badssl.com` both fail at TLS with DNS and TCP confirmed. The detail string says `Hostname mismatch` for the first and `certificate has expired` for the second. Those are two of the three badge checks from part 5.

The probe cannot tell you everything. It runs from one machine on one network, so it says nothing about what another site sees. It reports that the HTTP stage went silent and cannot say whether the wait was in the load balancer’s queue or inside a worker. For that you need the gateway’s own log, as in the field case. A reviewer would also check that your probe never sends anything except a `GET`.

</details>

## Quiz

1. From one common start, a fresh connection resolves at 20 ms, completes TCP at 80 ms, completes TLS at 150 ms and gets its first byte at 410 ms. How long passed after TLS until the first byte?
   - A. 410 ms
   - B. 260 ms
   - C. 330 ms

2. A client reaches an endpoint but rejects the certificate name. What should you compare?
   - A. The requested hostname and certificate names at that endpoint
   - B. The gateway’s worker queue and daily throughput
   - C. The request payload and database schema

3. A connection times out before TCP completes. What is the most useful next check?
   - A. Retry the stock update with a new ID
   - B. Verify the destination address, route, permitted port and listener
   - C. Inspect the application’s SQL query

<details>
<summary>Answers and explanations</summary>

1. **B** — Subtract 150 from 410. This interval includes request travel and server work. A backend trace is needed to separate them.
2. **A** — TLS verifies the endpoint for the name the client requested.
3. **B** — The client has yet to establish the connection needed to send this HTTP request.

</details>

## Interview

In 90 seconds, award one point each for tracing the layers, identifying missing evidence, distinguishing gateway from worker and proposing a safe read-only check.

A good prompt to practise with is “A customer says your API is down, but your dashboards are green. What do you ask first?” Repeat until you can score four without notes.

## Handoff

Give network operations the failing site, hostname, timestamp and last confirmed stage. Keep adjustment data out of the report.

A good handoff gives an outcome, a limitation, a next action and an owner. Here is one for the East site.

> “East warehouse cannot submit stock adjustments since 07:40 today. From the tablet, `api.warehouse.example` resolves to an address, and the connection to port 443 times out after 10 seconds. The dashboard on `dash.warehouse.example` works from the same tablet. We have one site’s evidence and no timings from the network side, so we cannot yet say where the traffic is dropped. Could network operations check the route and the outbound rule for port 443 from East? We have asked the site to stop retrying adjustments and to keep counts on paper until you confirm.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used one log line per site. On a real project you gather the evidence yourself, and the path has more parts.

**Tools that show one stage each.** These are on most machines or free to install.

| Stage | Tool | What it tells you |
| --- | --- | --- |
| DNS | `nslookup` on Windows, `dig` on Linux and macOS | Which address a name resolves to from this machine |
| TCP | `Test-NetConnection` with `-Port` in Windows PowerShell | Whether a TCP connection to a port opens |
| All stages, with timings | `curl` with `--write-out` | Time since the start at name lookup, TCP connect, TLS handshake and first byte |
| One stage in isolation | `curl` with `--resolve` | The same request sent to an address you choose, which skips the address book |

The four `curl` timings are `time_namelookup`, `time_connect`, `time_appconnect` and `time_starttransfer`. The curl documentation defines each one as the time from the start, so you subtract neighbours exactly as in the worked example. The `--resolve` option is the safe way to ask “would this work if DNS gave a different answer?” without changing any real record.

**The customer’s network changes the picture.** Three things appear on real sites that this lesson left out.

- **A private address book.** Inside a company network a name can resolve to a private address, or fail to resolve at all, while the same name works from your laptop at home. Always record which network a test ran from.
- **Answers that are remembered.** Devices and resolvers keep DNS answers for a while. After a record changes, two sites can hold different answers for a short time, so one works and one fails.
- **A proxy and private certificates.** Many companies route outbound traffic through a proxy that presents its own certificate, issued by a private authority. Devices set up by that company trust it. Your tool may not, and it reports an untrusted issuer. [ENV-03](../ENV-03/README.md) covers this case.

**What the front desk says when it answers for itself.** Amazon’s documentation for its Application Load Balancer lists the causes of the errors that the load balancer generates on its own. They map well onto any gateway.

| Status | Meaning in the HTTP standard | A cause AWS lists for its load balancer |
| --- | --- | --- |
| 502 | The gateway got an invalid response from the server behind it | The target closed the connection while a request was outstanding |
| 503 | The server cannot handle the request at the moment | The target group has no registered targets |
| 504 | The gateway got no timely response from the server behind it | The target did not respond before the idle timeout elapsed |

The same page notes that a target is not in service until it passes a health check. So a deployment that breaks the health check path can leave a gateway with no worker it is willing to use, even though every worker is running.

**Certificate lifetimes are getting shorter.** Let’s Encrypt, a certificate authority, announced in December 2025 that the certificates it issues by default will be valid for 64 days instead of 90 from 10 February 2027, and for 45 days from 16 February 2028. It says the change follows industry rules that apply to all publicly trusted authorities. With lifetimes that short, renewal has to be automatic. When a customer reports a sudden TLS failure at every site at once, check the expiry date first.

**Where this lesson’s version breaks.** It assumed a fresh connection each time. Real clients keep connections open and reuse them, so most requests skip DNS, TCP and TLS. It assumed one load balancer, where real paths often have several gateways in a row, each able to answer for itself. The method still holds: find the last stage you can prove, and test the next one.

### A real case

On 19 and 20 October 2025, Amazon Web Services had a long disruption in its Northern Virginia region, and it began with a DNS record. AWS published a [post-event summary](https://aws.amazon.com/message/101925/) that is worth reading in full. [OPS-03](../OPS-03/README.md#go-deeper) uses the same outage to look at out-of-date plans in automation.

DynamoDB, a database service, keeps its DNS records up to date with an automated system. AWS describes two parts: a planner that works out which load balancers each name should point to, and enactors that apply those plans to the DNS service. AWS traced the outage to a latent race condition between two enactors. One, running unusually late, applied an old plan over a newer one. A clean-up step then deleted that old plan. The result was an empty DNS record for the service’s regional endpoint, `dynamodb.us-east-1.amazonaws.com`. Every address for that name was removed at once, and the automation could not repair the state without an operator.

From 11:48 PM Pacific time on 19 October, anything that looked up that name got no address and could not connect. The database machines were still there. AWS restored the DNS information by 2:25 AM, and DynamoDB’s error rates returned to normal by 2:40 AM.

The trouble did not end there. Other AWS services depend on DynamoDB. After DNS was restored, launches of new EC2 virtual machines still failed until 10:36 AM. Network Load Balancers saw health checks fail and recover in turn, which removed working capacity from service, and their connection errors lasted until 2:09 PM. AWS says it disabled the DNS automation worldwide until the race condition is fixed, and that it will limit how much capacity a load balancer can remove when health checks fail.

Take three things from it. A DNS failure makes a healthy service unreachable, and to a user it looks exactly like the service being down. The stage-by-stage method finds it quickly, because the very first stage fails and nothing after it is attempted. And health checks, which exist to protect users, can remove good capacity when the checks themselves are unreliable.

### Project task

Trace real requests from your own machine, then build a tiny front desk and break it. Allow 60 to 90 minutes. You need Python and `curl`. Run `curl --version` to check that it is installed. In Windows PowerShell type `curl.exe` each time, because there `curl` alone can be an alias for a different command. Probe only hosts you own or hosts intended for testing.

1. **Build the basic version.** Use `curl` with `--write-out` to print `time_namelookup`, `time_connect`, `time_appconnect`, `time_starttransfer` and `time_total` for `https://example.com/`. Run it five times and record the results in a table. Add a column for the time each stage took.
   **Check.** Your stage times are differences between neighbouring milestones, and for every run they add up to `time_total`. You can name the stage that took longest.
2. **Extend it.** Produce one failure at each stage on purpose and record what your tool printed. Use a name ending in `.invalid` for DNS, a closed port on `127.0.0.1` for TCP, and `https://wrong.host.badssl.com/` and `https://expired.badssl.com/` for TLS. You can use `curl` or the probe from the Advanced exercise.
   **Check.** You have four rows, each with the exact error text, the last confirmed stage and the team you would call. For the two TLS rows you can say which of the three badge checks failed.
3. **Harden it.** Write a front desk in Python. Start two worker servers on two local ports. Write a third server that receives each request, forwards it to the workers in turn and relays the answer. Give it a health check that asks each worker for `/health` every second and skips any worker that fails. Then break things: stop one worker, stop both, and make one worker sleep longer than the front desk is willing to wait.
   **Check.** With one worker stopped, every request still succeeds. With both stopped, your front desk itself returns 503. With a slow worker, it returns 504 after its time limit and does not hang. In all three cases the client’s DNS, TCP and HTTP stages to the front desk succeed, which you can show with your probe.

Keep the table and the front desk. Reading an outage one stage at a time is the skill behind the outage timeline in the portfolio project [CAP-03](../CAP-03/README.md), and [OPS-01](../OPS-01/README.md) continues from here with diagnosis on the server itself.

### Keep learning

- [How the web works](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works) on MDN. A short beginner’s account that pictures the internet as a road between your house and a shop. Read it if the six parts above went by too fast. Suits a Basic reader.
- [How DNS Works](https://dnsimple.com/comics/how-dns-works/), a comic by DNSimple. It follows one name lookup through the servers that answer it, which this lesson treated as a single address book. Suits a Basic reader.
- [High Performance Browser Networking](https://hpbn.co/building-blocks-of-tcp/) by Ilya Grigorik, free to read online. Chapter 2 explains the TCP handshake and why each new connection costs a round trip. [Chapter 4](https://hpbn.co/transport-layer-security-tls/) does the same for TLS. Suits an Intermediate reader.
- [curl write-out variables](https://github.com/curl/curl/blob/master/docs/cmdline-opts/write-out.md). The reference for the timing variables in the project task. Read the definitions of the five `time_` variables you used. Suits an Intermediate reader.
- [Troubleshoot your Application Load Balancers](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html) in the AWS documentation. A real vendor’s list of what causes each gateway error, including the certificate name error from this lesson. Suits an Intermediate or Advanced reader.

## Sources

- [MDN on web requests](https://github.com/mdn/content/blob/main/files/en-us/learn_web_development/getting_started/web_standards/how_the_web_works/index.md) connects DNS resolution with HTTP.
- [libcurl error reference](https://github.com/curl/curl/blob/master/docs/libcurl/libcurl-errors.md) distinguishes connection, timeout and verification errors.
- [MDN on 503](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/status/503/index.md) explains temporary service unavailability.
- [curl write-out timing variables](https://github.com/curl/curl/blob/master/docs/cmdline-opts/write-out.md) defines the start point for time_connect, time_appconnect and time_starttransfer.
- [Chromium network error list](https://chromium.googlesource.com/chromium/src/+/main/net/base/net_error_list.h) defines the names behind the Chrome codes in the failure table.
- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6) defines status codes 502, 503 and 504.
- [High Performance Browser Networking, chapter 2](https://hpbn.co/building-blocks-of-tcp/) supports the three-step TCP handshake and its cost. [Chapter 4](https://hpbn.co/transport-layer-security-tls/) supports the three protections of TLS.
- [AWS, Troubleshoot your Application Load Balancers](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html) lists the causes of 502, 503 and 504, the health check rule and the use of `dig` and `nslookup`.
- [AWS, Summary of the Amazon DynamoDB Service Disruption in the Northern Virginia (US-EAST-1) Region](https://aws.amazon.com/message/101925/) gives the timeline, the race condition and the follow-up changes.
- [Let’s Encrypt, From 90 to 45](https://letsencrypt.org/2025/12/02/from-90-to-45) gives the dates on which certificate lifetimes shorten.
- [RFC 6761, Special-Use Domain Names](https://www.rfc-editor.org/rfc/rfc6761.html) reserves names ending in `.invalid`. The [badssl.com](https://badssl.com/) site lists the test hosts with broken certificates.
- [Python ssl module](https://docs.python.org/3/library/ssl.html) documents `create_default_context` and `SSLCertVerificationError`. [Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection) and [curl --resolve](https://github.com/curl/curl/blob/master/docs/cmdline-opts/resolve.md) document the tools in the table.

---

[← Service boundaries and storage choices](../SYS-02/README.md) · [Systems design](../../topics/SYS.md) · [Caching and consistency →](../SYS-04/README.md)
