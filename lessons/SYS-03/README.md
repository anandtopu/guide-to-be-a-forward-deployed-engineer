# SYS-03 · DNS, TCP, TLS and load balancing

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 25 minutes · Python 3.10+** · Builds on [INT-01](../INT-01/README.md).

## Scenario

A warehouse can open its dashboard but cannot submit a stock adjustment. The mobile team says “the API is down.” Trace the adjustment request using the records below. A working dashboard may use a different hostname, certificate or backend.

## Find the last confirmed step

Assume a fresh HTTPS connection using HTTP/1.1 over TCP. A load balancer terminates TLS and routes traffic to healthy workers. This exercise uses invented client and gateway logs.

```mermaid
flowchart TD
    A[Resolve hostname using DNS] --> B[Connect with TCP]
    B --> C[Verify server identity with TLS]
    C --> D[Send HTTP request to gateway]
    D --> E[Select healthy worker]
```

DNS supplies an address. TCP establishes a connection. TLS checks the peer identity and protects the exchange. Only after these succeed does this client send its application request. A gateway can generate an HTTP response even when it never reaches a worker.

| Evidence | First check |
| --- | --- |
| Resolver returns NXDOMAIN | Verify the name and customer DNS view |
| Name resolves, TCP connect times out | Check route, allowed port and listener with network operations |
| TLS certificate name mismatch | Compare the requested hostname with the configured certificate |
| Gateway returns HTTP 503 | Inspect backend health and deployment events |

Copy the four log summaries into `stages.py` and run `python3 stages.py`. The lookup deliberately preserves uncertainty for a generic timeout.

Run the example from the guide root with `python3 tools/example.py SYS-03`.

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

## Practice

Take eight minutes. Yesterday all locations succeeded. Today one site reports a name mismatch while another receives 503. Write two independent next checks and explain what neither report establishes.

<details>
<summary>Diagnostic notes</summary>

Compare the first site’s resolved gateway and certificate names with the intended environment. Keep verification enabled. For the second, use a request ID to check gateway routing and worker health. Neither report proves a particular worker crashed. Repeating a write blindly could duplicate a successful adjustment.

</details>

## Interview

In 90 seconds, award one point each for tracing the layers, identifying missing evidence, distinguishing gateway from worker and proposing a safe read-only check.

**Handoff.** Give network operations the failing site, hostname, timestamp and last confirmed stage. Keep adjustment data out of the report.

## Sources

- [MDN on web requests](https://github.com/mdn/content/blob/main/files/en-us/learn_web_development/getting_started/web_standards/how_the_web_works/index.md) connects DNS resolution with HTTP.
- [libcurl error reference](https://github.com/curl/curl/blob/master/docs/libcurl/libcurl-errors.md) distinguishes connection, timeout and verification errors.
- [MDN on 503](https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/status/503/index.md) explains temporary service unavailability.
