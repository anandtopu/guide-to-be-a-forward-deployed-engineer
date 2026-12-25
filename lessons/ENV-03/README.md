# ENV-03 · Corporate proxies and private certificates

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 3 of 6

**35 minutes** · Intermediate · Python 3.10+ for the example · Builds on [SYS-03](../SYS-03/README.md), [OPS-01](../OPS-01/README.md)

**Goal.** Repair the proxy route and certificate trust of a service that fails only on the customer’s server, with verification left on.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

When a service works on a laptop and fails on a server, ask two questions. Which route did the connection take? Who signed the certificate that came back?

Picture an office mailroom that opens every parcel, checks it and reseals it with the company’s own seal. A new colleague who was never shown that seal sends every parcel back. Showing it to them fixes the problem. Telling them to accept any seal would let a stranger’s parcel through.

A **proxy** makes outside connections on behalf of machines inside a company. A **certificate** is a signed statement of who a server is. A **certificate authority**, or CA, signs certificates. A **trust store** is the list of authorities that a program accepts. IT usually adds the company’s private CA to staff laptops. A fresh server or container may have only the public list.

## Scenario

Larkfield Dental installs your claims checker on its own server. The checker calls two addresses. One is a public claims service at `api.claims.example`. The other is an internal ledger at `ledger.larkfield.example`. Both work from the laptop Larkfield issued to you.

On the server both fail. The ledger call returns an HTTP 403 written by the proxy. The claims call stops with `CERTIFICATE_VERIFY_FAILED` and the words “unable to get local issuer certificate.” A colleague suggests turning certificate checks off until launch.

### How it works

An ordinary proxy opens a tunnel for HTTPS and passes the encrypted bytes along unread. An **inspecting proxy** ends the encrypted connection, checks the content and opens a second connection to the real site. It shows your service a certificate signed by the company’s CA.

```mermaid
sequenceDiagram
    participant S as Claims checker
    participant P as Inspecting proxy
    participant C as Public claims service
    S->>P: CONNECT to claims service port 443
    P->>C: Start TLS
    C-->>P: Certificate signed by public CA
    P-->>S: Certificate signed by company CA
    S->>S: Look for company CA in trust store
    S--xP: Stop if it is missing
```

The checker asks the proxy for the claims service. The proxy receives the real certificate, then sends its own version signed by the company. The checker stops because that signer is missing from its trust store. Stopping is correct. An approved proxy and an attacker look the same until someone tells the checker which signer to trust.

## Worked example

Read each symptom before you change a setting.

| Symptom | What it tells you | First check |
| --- | --- | --- |
| Direct connection to a public site times out | The service may be ignoring the proxy | Proxy variables in the running process |
| HTTP 407 | The proxy wants the caller to identify itself | Approved proxy identity |
| Proxy refuses an internal name | An internal call went to the proxy | The `NO_PROXY` list |
| Unknown issuer | The route works and trust fails | Chain and trust store |

1. **Fix the route.** `NO_PROXY` lists destinations that skip the proxy. The server has `localhost` only, so the ledger call goes to the proxy. Add `larkfield.example`. It matches that name and every name below it. The name `notlarkfield.example` must still use the proxy.
2. **Walk the chain.** On the server, list the certificates that arrive through the proxy. The command `openssl s_client -showcerts` with its `-proxy` and `-connect` options prints them. The certificate for `api.claims.example` was issued by Larkfield Inspection CA. That authority was issued by Larkfield Root. The laptop trusts Larkfield Root, so its walk succeeds. The server trusts only Public Root, so its walk stops at Larkfield Root.
3. **Fix the trust.** Ask the security team for the Larkfield Root certificate through its official channel. Confirm the **fingerprint**, a short value computed from the certificate, by phone or in person. Build a bundle that holds the usual public authorities plus Larkfield Root.
4. **Point the program at the bundle.** The setting depends on the client. Python’s Requests library reads `REQUESTS_CA_BUNDLE`. The curl tool documents `CURL_CA_BUNDLE`. Such a setting can replace the default list, so a file with only the company root would break any site the proxy does not inspect.
5. **Prove both directions.** As the service account, both calls must succeed. A call to a test host with an unknown signer must still fail.

With verification off, that unknown signer would be accepted too. Anyone able to intercept the connection could read the claims data.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-03`. The model follows names only. A real client also checks signatures, dates and the host name.

<!-- run-example -->
```python
def route(host, no_proxy):
    for rule in no_proxy.split(","):
        rule = rule.strip().lstrip(".")
        if rule and (host == rule or host.endswith("." + rule)):
            return "direct"
    return "proxy"

def walk(name, issued_by, trusted):
    while name not in trusted:
        issuer = issued_by.get(name)
        if issuer in (None, name):  # next link missing or self-signed
            return "stopped at " + name
        name = issuer
    return "trusted through " + name

HOST, INSPECT, ROOT = "api.claims.example", "Larkfield Inspection CA", "Larkfield Root"
chain = {HOST: INSPECT, INSPECT: ROOT}
server, laptop = {"Public Root"}, {"Public Root", ROOT}

assert route("notlarkfield.example", "larkfield.example") == "proxy"
assert walk(HOST, {HOST: INSPECT}, laptop) == "stopped at " + INSPECT
for rules in ("localhost", "localhost,larkfield.example"):
    print("ledger:", route("ledger.larkfield.example", rules))
print("laptop:", walk(HOST, chain, laptop))
print("server:", walk(HOST, chain, server))
print("server fixed:", walk(HOST, chain, server | {ROOT}))
```

```text
ledger: proxy
ledger: direct
laptop: trusted through Larkfield Root
server: stopped at Larkfield Root
server fixed: trusted through Larkfield Root
```

</details>

The error text can be the same for different gaps, so use the place where the walk stops. If it stops at the company root, add that confirmed root to your trust store. If it stops at the inspection CA because the proxy never sent that certificate, ask the proxy team to send the full chain.

## Field case

### The curl test passes and the nightly job still fails

A steel mill runs your quality report on a locked-down server. The report reads from a lab machine at `10.40.7.12`. The server’s list is `NO_PROXY=mill.example,10.40.0.0/16`. An administrator’s test with a recent curl gets data straight away. The nightly Python job uses the standard library’s `urllib` and gets an error page from the proxy. Both programs read the same variable and understand it differently.

| Client | What its documentation promises | Route to 10.40.7.12 |
| --- | --- | --- |
| curl | Host names, plus address ranges since version 7.86.0 | Direct |
| Python `urllib` | Host name suffixes with an optional port | Proxy |

The range means nothing to the Python job. Test with the same program, account and environment as the job that failed.

**Choose the repair.** The mill offers three edits. Add `10.40.7.12` to the list. Call the lab machine by its internal name, `lab.mill.example`. Or set `NO_PROXY=*`. The machine gets a new address next month. Which do you pick?

<details>
<summary>Compare what each edit changes later</summary>

Use the name. It matches `mill.example` in both clients and survives the move once it points at the new address. The single address fixes tonight’s run and fails again next month.

The star sends every request direct. Outside calls would skip the mill’s inspection or hit its firewall. Run the job under its own account and ask the proxy team to confirm that no lab request arrived.

</details>

## Practice

### 1. Quick check

A service trusts Public Root and Larkfield Root. A certificate for `files.example` was issued by Branch CA. The server sends nothing about who issued Branch CA. Where does the walk stop? Should you add Branch CA to your trust store?

<details>
<summary>Check your reasoning</summary>

It stops at Branch CA. Hold off on adding it. Ask the owner of `files.example` who issued Branch CA. If the answer is Larkfield Root, the server should send the missing certificate. If nobody recognizes it, the refusal has done its job.

</details>

### 2. Write the change request

Larkfield is adding a report service at `reports.larkfield.example`. The proxy team is also replacing Larkfield Root with Larkfield Root 2 next month.

1. Predict the route for `reports.larkfield.example` and for `larkfield.example.com` using the repaired list. Check both with `route` in a scratch copy.
2. Model the new root. Change the chain so Larkfield Inspection CA is issued by Larkfield Root 2. Run `walk` with the repaired server trust store.
3. Write a plan that avoids an outage. Name what the server must trust before, during and after the switch.

<details>
<summary>Check your work</summary>

The report service goes direct. The name `larkfield.example.com` is a different domain and goes through the proxy.

With `chain = {HOST: INSPECT, INSPECT: "Larkfield Root 2"}` the walk returns `stopped at Larkfield Root 2`. Before the switch, confirm the new root’s fingerprint, add it next to the old one and test it. Keep both during the switch. Remove the old root once the proxy team confirms that nothing uses it.

</details>

## Quiz

1. A server reports an unknown issuer for a public site. The certificate it received was signed by the customer’s own CA. What is the safest repair?
   - A. Skip verification for that one site until launch
   - B. Add the confirmed company root to the service’s trust store
   - C. Trust whichever certificate the site presents first

2. A list of proxy exceptions contains only corp.example. Which host skips the proxy under the matching rule in this lesson?
   - A. mycorp.example
   - B. corp.example.net
   - C. files.corp.example

3. An administrator’s curl test reaches an internal address, but the Python job on the same server goes to the proxy. What should you suspect first?
   - A. The two clients read the exception list differently
   - B. The internal machine refuses any request from Python
   - C. The company root has expired on the internal machine

<details>
<summary>Answers and explanations</summary>

1. **B** — The proxy re-signed the traffic. Adding a root that the security team confirmed keeps the check working for every other signer.
2. **C** — The rule covers the name itself and names below it. The other two only look similar.
3. **A** — The route differs between clients on one machine. Clients vary in whether they accept address ranges.

</details>

## Interview

Take two minutes. A customer’s engineer says “Just disable the certificate check. It’s an internal server.” Score one point each for explaining what the check protects, separating route from trust, naming the approved source of the root and describing a test that must still fail.

**Handoff.** Give the customer’s network team the two settings, the bundle’s owner, the root’s expiry date and the command that retests both calls as the service account.

## Sources

- [RFC 9110 on CONNECT](https://www.rfc-editor.org/rfc/rfc9110.html#name-connect) describes an ordinary proxy tunnel that forwards data blindly. It also defines status 407.
- [How mitmproxy works](https://github.com/mitmproxy/mitmproxy/blob/main/docs/src/content/concepts/how-mitmproxy-works.md) shows how an inspecting proxy ends TLS and signs its own certificates.
- [RFC 5280 path validation](https://www.rfc-editor.org/rfc/rfc5280.html#section-6.1) defines the issuer-to-subject chain from a trust anchor to the target certificate.
- [curl on NO_PROXY](https://github.com/curl/curl/blob/master/docs/libcurl/opts/CURLOPT_NOPROXY.md) gives the domain matching rule and dates address ranges to 7.86.0. [Python urllib](https://docs.python.org/3/library/urllib.request.html) documents host name suffixes.
- [Requests on CA bundles](https://github.com/psf/requests/blob/main/docs/user/advanced.rst) explains that `REQUESTS_CA_BUNDLE` overrides the default list. [curl on certificates](https://github.com/curl/curl/blob/master/docs/SSLCERTS.md) covers `CURL_CA_BUNDLE`.

---

[← Access requests and the first week onsite](../ENV-02/README.md) · [Customer environments](../../topics/ENV.md) · [Diagnosing a system you cannot reach →](../ENV-04/README.md)
