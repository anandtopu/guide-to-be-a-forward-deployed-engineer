# SYS-03 · DNS, TCP, TLS and load balancing

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 3 of 8

**25 minutes** · Intermediate · Python 3.10+ · Builds on [INT-01](../INT-01/README.md)

**Goal.** Read a failed web request one stage at a time and choose a next check supported by the evidence.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A network request crosses several boundaries. Finding the last stage that definitely succeeded helps you decide which team to call and what information to give them.

Imagine sending a parcel. If the courier cannot find the street, checking the recipient’s office hours is premature. If a receptionist signed for delivery, you can focus on the handoff inside the building. A gateway plays a similar role when forwarding web requests.

For a fresh HTTPS request over TCP, **DNS** maps the host name to an address. **TCP** establishes a reliable byte stream. **TLS** authenticates the server and protects the exchange. **HTTP** carries the application request and response. A load balancer can terminate the client's connection and open a separate one to a backend. A successful handshake with the balancer proves little about that second connection. Reused connections and HTTP/3 follow different timing paths.

## Scenario

A warehouse can open its dashboard but cannot submit a stock adjustment. The mobile team says “the API is down.” Trace the adjustment request using the records below. A working dashboard may use a different hostname, certificate or backend.

### Find the last confirmed step

Assume a fresh HTTPS connection using HTTP/1.1 over TCP. A load balancer accepts the secure connection on behalf of the service and routes requests to healthy workers. A worker is a program that handles the request. This exercise uses invented client and gateway logs.

```mermaid
flowchart TD
    A[Resolve hostname using DNS] --> B[Connect with TCP]
    B --> C[Verify server identity with TLS]
    C --> D[Send HTTP request to gateway]
    D --> E[Select healthy worker]
```

The Domain Name System (DNS) looks up an address. Transmission Control Protocol (TCP) establishes a connection. Transport Layer Security (TLS) verifies the server’s identity and protects the exchange. Only after these succeed does this client send its application request. A gateway can generate an HTTP response even when it never reaches a worker.

## Worked example

| Evidence | First check |
| --- | --- |
| Resolver returns NXDOMAIN | Verify the name and customer DNS view |
| Name resolves, TCP connect times out | Check route, allowed port and listener with network operations |
| TLS certificate name mismatch | Compare the requested hostname with the configured certificate |
| Gateway returns HTTP 503 | Inspect backend health and deployment events |

Copy the full Python block into `stages.py` and run `python3 stages.py`. The lookup deliberately preserves uncertainty for a generic timeout.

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

### 1. Quick check

A fresh HTTPS request received an HTTP 503 reply. Did the client complete the secure connection to the gateway?

<details>
<summary>Check your reasoning</summary>

Yes, under this exercise’s assumptions. A readable HTTP error came back through that connection. It does not establish that the gateway reached a worker.

</details>

### 2. Hands-on task

Write a two-site diagnostic note in eight minutes.

1. Yesterday both locations succeeded. Today one reports a certificate name mismatch and the other receives HTTP 503. Record the last successful stage at each site.
2. Use the table to choose one independent check for each. Add `print(stage("timeout"))` to the end of your copy and note why a generic timeout needs more evidence.
3. List a conclusion neither report establishes and how to avoid duplicating a stock adjustment while investigating.

<details>
<summary>Diagnostic notes</summary>

Compare the first site’s resolved gateway and certificate names with the intended environment. Keep verification enabled. For the second, use a request ID to check gateway routing and worker health. Neither report proves a particular worker crashed. Repeating a write blindly could duplicate a successful adjustment.

At the first site, TCP succeeded but TLS verification failed. At the second, HTTP succeeded in returning an error. The generic timeout result is `need phase timings`.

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

**Handoff.** Give network operations the failing site, hostname, timestamp and last confirmed stage. Keep adjustment data out of the report.

## Sources

- [MDN on web requests](https://github.com/mdn/content/blob/main/files/en-us/learn_web_development/getting_started/web_standards/how_the_web_works/index.md) connects DNS resolution with HTTP.
- [libcurl error reference](https://github.com/curl/curl/blob/master/docs/libcurl/libcurl-errors.md) distinguishes connection, timeout and verification errors.
- [MDN on 503](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/status/503/index.md) explains temporary service unavailability.
- [curl write-out timing variables](https://github.com/curl/curl/blob/master/docs/cmdline-opts/write-out.md) defines the start point for time_connect, time_appconnect and time_starttransfer.

---

[← Service boundaries and storage choices](../SYS-02/README.md) · [Systems design](../../topics/SYS.md) · [Caching and consistency →](../SYS-04/README.md)
