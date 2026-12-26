# ENV-03 · Corporate proxies and private certificates

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 3 of 6

**55 minutes** · Intermediate · Python 3.10+ for the example · Builds on [SYS-03](../SYS-03/README.md), [OPS-01](../OPS-01/README.md)

**Goal.** Repair the proxy route and certificate trust of a service that fails only on the customer’s server, with verification left on.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every customer, host name and number here is fictional, apart from the public cases and the products and links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Name the stages of a web request in order, and say what a certificate proves. [SYS-03](../SYS-03/README.md#key-idea) teaches both.
- Read one environment variable, and explain why a running program does not notice when you change it. [OPS-01](../OPS-01/README.md#key-idea) teaches this.
- Run a command in a terminal. [ENG-01](../ENG-01/README.md#worked-example) teaches this. The commands here are for Linux, where most customer servers run, with a Windows form where it differs. You can follow the lesson without typing them.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Proxy.** A computer that makes outside connections on behalf of the machines inside a company. New in this lesson.
- **Inspecting proxy.** A proxy that opens encrypted traffic, checks it and encrypts it again before passing it on. New in this lesson.
- **Certificate authority.** An organization, or a program run by a company, that signs certificates. Often shortened to CA. New in this lesson.
- **Trust store.** The list of certificate authorities that a program accepts. New in this lesson.
- **Certificate chain.** The links from a server’s certificate, through the authority that signed it, up to one that signed itself. New in this lesson.
- **Fingerprint.** A short value computed from a certificate, used to check that two copies are the same. New in this lesson.
- **Certificate.** A file a server presents to prove its name. Taught in [SYS-03](../SYS-03/README.md).
- **Environment variable.** A named setting that a program receives when it starts. Taught in [OPS-01](../OPS-01/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A program reaches a server, and the certificate has the right name and a valid date. The program still refuses it. Which check failed?</summary>

The issuer check. The certificate was signed by an authority the program does not know. A certificate must pass three checks: name, date and issuer. If that was new, reread [the certificate section of SYS-03](../SYS-03/README.md#how-it-works).

</details>

<details>
<summary>2. You set a variable in your terminal, and the service that has been running since Monday ignores it. Why?</summary>

A program gets a copy of its environment variables when it starts. The service still has Monday’s copy, and your terminal is a different program. The service needs the setting in its own configuration, followed by a restart. If that was new, reread [how environment variables work in OPS-01](../OPS-01/README.md#how-it-works).

</details>

**Pick your path.** New to company networks: read in order. Know what a proxy and a trust store are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

When a service works on a laptop and fails on a server, ask two questions. Which route did the connection take? Who signed the certificate that came back?

Picture an office mailroom that opens every parcel, checks it and reseals it with the company’s own seal. A new colleague who was never shown that seal sends every parcel back. Showing it to them fixes the problem. Telling them to accept any seal would let a stranger’s parcel through.

A **proxy** is the mailroom. It makes outside connections on behalf of machines inside a company. Companies use one so that every outside connection leaves by one door, where it can be allowed, refused and recorded.

A **certificate** is the seal’s paperwork, a signed statement of who a server is. A **certificate authority**, or CA, signs certificates. A **trust store** is the list of authorities that a program accepts, like a page of seals pinned above a desk.

There are two kinds of authority. Public ones are known to browsers and operating systems everywhere. A private one belongs to a single company and is known only where someone installed it. IT usually adds the company’s private CA to staff laptops. A fresh server or container may have only the public list. That difference explains most cases of "works on the laptop, fails on the server".

| Question | On the laptop | On a fresh server |
| --- | --- | --- |
| Does it know about the proxy? | Yes, IT set it up | Only if someone set it for this service |
| Does it know which names skip the proxy? | Yes | Only if someone listed them |
| Does it trust the company’s private CA? | Yes, IT installed it | Often no |

**Why a customer cares.** Someone will suggest turning certificate checks off, because it makes the error go away in a minute. It also removes the only proof that you are talking to the right server. A customer’s security team will find that setting, and you will have lost their trust along with the check.

## Scenario

Pellworth Dental installs your claims checker on its own server. The checker calls two addresses. One is a public claims service at `api.claims.example`. The other is an internal ledger at `ledger.pellworth.example`. Both work from the laptop Pellworth issued to you.

On the server both fail. The ledger call returns an HTTP 403 written by the proxy. The claims call stops with `CERTIFICATE_VERIFY_FAILED` and the words “unable to get local issuer certificate.” A colleague suggests turning certificate checks off until launch.

You succeed when both calls work from the server, as the account that runs the service, and a certificate from an unknown signer is still refused.

### How it works

#### 1. An ordinary proxy carries sealed traffic

For a secure site, your program sends the proxy a short request called `CONNECT`, with the name and port it wants. The proxy opens a connection to that place and passes the encrypted bytes along unread. This is called a tunnel. Your program still checks the real site’s certificate, and nothing about trust changes.

#### 2. An inspecting proxy opens the traffic

An **inspecting proxy** ends the encrypted connection, checks the content and opens a second connection to the real site. It shows your service a certificate signed by the company’s CA.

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

#### 3. A program learns its route from its settings

Many programs read three environment variables. `HTTP_PROXY` and `HTTPS_PROXY` hold the address of the proxy. `NO_PROXY` lists destinations that should skip it. An internal name usually belongs on that list, because many proxies are set up only for outside traffic and refuse inside names.

In this lesson one rule decides a match. A rule such as `pellworth.example` covers that exact name and every name below it, such as `ledger.pellworth.example`. It does not cover `notpellworth.example`, which only ends in the same letters.

#### 4. A program walks the chain to someone it trusts

Certificates are signed in a chain. The server’s certificate was issued by a signer, that signer was issued by another, and at the top sits a **root**, an authority that signed itself. An authority in the middle is called an **intermediate**. A program starts at the server’s certificate and asks "who issued this?" until it meets a name in its trust store. If it runs out of links first, it stops with an error.

It works like checking a letter of introduction. You do not know the visitor. The letter is signed by a manager you do not know either. That manager’s appointment is signed by a director you do know, so you let the visitor in.

> [!WARNING]
> A program that skips verification accepts any seal. Anyone able to intercept the connection could then read or change the data, and nothing would look wrong.

## Worked example

Read each symptom before you change a setting.

| Symptom | What it tells you | First check |
| --- | --- | --- |
| Direct connection to a public site times out | The service may be ignoring the proxy | Proxy variables in the running process |
| HTTP 407 | The proxy wants the caller to identify itself | Approved proxy identity |
| Proxy refuses an internal name | An internal call went to the proxy | The `NO_PROXY` list |
| Unknown issuer | The route works and trust fails | Chain and trust store |

The two failures at Pellworth are the third row and the fourth. They look like one broken server and they need two different repairs.

```mermaid
flowchart TD
    A[Call fails on the server only] --> B{HTTP reply}
    B -->|From the proxy| D[Check NO_PROXY and proxy sign-in]
    B -->|From the service| E[Read the service error]
    B -->|None| F{Certificate error}
    F -->|Yes| G[Walk the chain]
    F -->|No| H[Check name, port and proxy address]
```

The diagram starts with a call that fails only on the server. First ask whether an HTTP reply came back, and who wrote it. If the proxy wrote it, you have a route problem, so check the exception list and the proxy sign-in. If the service wrote it, route and trust both work and the fault is further in. If no reply came back, ask whether you got a certificate error. If so, you have a trust problem, so walk the chain. If not, check the name, the port and the proxy’s address.

Predict the two repairs, then follow the steps.

1. **Fix the route.** `NO_PROXY` lists destinations that skip the proxy. The server has `localhost` only, so the ledger call goes to the proxy. Add `pellworth.example`. It matches that name and every name below it. The name `notpellworth.example` must still use the proxy.

| Host | With `localhost` | With `localhost,pellworth.example` |
| --- | --- | --- |
| `ledger.pellworth.example` | Proxy, which refuses it | Direct |
| `api.claims.example` | Proxy | Proxy |
| `notpellworth.example` | Proxy | Proxy |

2. **Walk the chain.** On the server, list the certificates that arrive through the proxy. `openssl` is a command line tool for certificates and encrypted connections. Its `s_client` command connects to a server and shows what comes back.

```bash
openssl s_client -proxy proxy.pellworth.example:8080 -connect api.claims.example:443 -servername api.claims.example -showcerts
```

| Part | What it does |
| --- | --- |
| `-proxy` | Go through this proxy, given as a name and port |
| `-connect` | The place you want to reach through it |
| `-servername` | The name to ask for, because one address can serve many sites |
| `-showcerts` | Print every certificate that was sent |

Near the top of the output is a list headed `Certificate chain`. In each entry, `s:` is the name on the certificate and `i:` is its issuer. The command then waits for you to type, so press Ctrl+C when you have read it. On Windows the same line works in Git Bash, which comes with Git for Windows and includes `openssl`. This is what the walk finds.

| Link | Certificate | Issued by | In the laptop’s trust store | In the server’s trust store |
| --- | --- | --- | --- | --- |
| 1 | `api.claims.example` | Pellworth Inspection CA | No, so keep walking | No, so keep walking |
| 2 | Pellworth Inspection CA | Pellworth Root | No, so keep walking | No, so keep walking |
| 3 | Pellworth Root | Itself | Yes. Trusted | No. Nothing left to ask, so stop |

The laptop trusts Pellworth Root, so its walk succeeds. The server trusts only Public Root, so its walk stops at Pellworth Root.

3. **Fix the trust.** Ask the security team for the Pellworth Root certificate through its official channel. Confirm the **fingerprint**, a short value computed from the certificate, by phone or in person. `openssl x509 -in pellworth-root.pem -noout -fingerprint -sha256` prints it. A `.pem` file is a text file that holds a certificate. Never install a root that you copied out of the failing connection, because an attacker’s proxy would hand you its own. Build a **bundle**, one file with several certificates in it, that holds the usual public authorities plus Pellworth Root. On Debian and Ubuntu servers the public list is `/etc/ssl/certs/ca-certificates.crt`. Joining the two files is enough. `public.pem` stands for your copy of the public list.

| System | Command |
| --- | --- |
| Linux | `cat public.pem pellworth-root.pem > pellworth-bundle.pem` |
| Windows PowerShell | `Get-Content public.pem, pellworth-root.pem \| Set-Content pellworth-bundle.pem` |

On Linux, check that `public.pem` ends with a line break. Without one, two certificates run together on one line and the file cannot be read.

4. **Point the program at the bundle.** The setting depends on the client. Python’s Requests library reads `REQUESTS_CA_BUNDLE`. The curl tool documents `CURL_CA_BUNDLE`. Such a setting can replace the default list, so a file with only the company root would break any site the proxy does not inspect. Restart the service so that it reads the new settings.
5. **Prove both directions.** As the service account, both calls must succeed. A call to a test host with an unknown signer must still fail.

With verification off, that unknown signer would be accepted too. Anyone able to intercept the connection could read the claims data.

### A connectivity checklist, filled in

Fill in a list like this before you change anything, and again afterward. Run every line on the server, as the service account. Your own laptop proves nothing here. On a Windows server, use `Resolve-DnsName proxy.pellworth.example` in PowerShell for row 1 and run the `openssl` lines in Git Bash.

| # | Question | How to check | First run | After the repair |
| --- | --- | --- | --- | --- |
| 1 | Does the proxy’s name resolve? | `getent hosts proxy.pellworth.example` | Pass | Pass |
| 2 | Which proxy settings does the service itself have? | Ask for the three proxy variables by name in the service’s settings | `NO_PROXY` holds `localhost` only | `localhost,pellworth.example` |
| 3 | Does the internal call skip the proxy? | Call the ledger with the service’s own client | Fail, 403 from the proxy | Pass |
| 4 | Does the outside call reach the proxy? | The `openssl s_client` command from step 2 | Pass, chain printed | Pass |
| 5 | Who issued the last certificate shown? | Read the final `i:` line of check 4 | Pellworth Root | Pellworth Root |
| 6 | Does the service trust that issuer? | Call the claims service with the service’s own client | Fail, unknown issuer | Pass |
| 7 | Is an unknown signer still refused? | Call a test host whose certificate nobody approved | Refused | Refused |
| 8 | When does the company root expire, and who renews it? | `openssl x509 -in pellworth-root.pem -noout -enddate` | Not asked yet | Date and owner recorded |

Row 7 passes before and after. That is its job. If it ever changes to "accepted", someone turned verification off. A proxy address can contain a user name and password, so remove those before you paste row 2 into a ticket.

### The change ticket, filled in

Pellworth’s change team will not touch a live server on the strength of a chat message. This is the ticket they can approve.

| Field | Entry |
| --- | --- |
| Title | Allow the claims checker to reach the ledger and the claims service |
| Reason | Both calls fail from the server. Checklist rows 3 and 6 are attached |
| Change 1 | Add `pellworth.example` to the service’s `NO_PROXY` setting |
| Change 2 | Install a CA bundle with the public list plus Pellworth Root, and point the service at it |
| Proof of the root | Fingerprint read out by the security lead over the phone and compared, with the date |
| Not changed | Certificate verification stays on. No other service on this server is touched |
| When | Thursday change window, 20:00 to 20:30, with one restart of the claims checker |
| Test | All eight checklist rows, run as the service account |
| Way back | Restore the two saved settings and restart. About five minutes |
| Owners | You make the change. The proxy team watches its log. The security lead owns the root |

A good ticket says what stays the same and how to go back. Those two rows are what an approver reads first.

#### The new Python in this example

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, loops, strings and dictionaries. These are the additions.

| Code | What it means |
| --- | --- |
| `no_proxy.split(",")` | Cut the text at each comma, giving a list of rules |
| `rule.strip().lstrip(".")` | Drop spaces at both ends, then any dots at the start |
| `host.endswith("." + rule)` | True when the name ends with a dot and the rule. The dot is what keeps `notpellworth.example` out |
| `{"Public Root", ROOT}` | A **set**, a collection with no order and no repeats. Here it is a trust store |
| `while name not in trusted:` | Repeat until the name is in the trust store |
| `issued_by.get(name)` | Who issued this certificate, or `None` if nobody sent that link |
| `if issuer in (None, name):` | True when the next link is missing, or the certificate signed itself |
| `server \| {ROOT}` | A new set with the root added |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-03`. On Windows, run `py -3 tools/example.py ENV-03`. The model follows names only. A real client also checks signatures, dates and the host name.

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

HOST, INSPECT, ROOT = "api.claims.example", "Pellworth Inspection CA", "Pellworth Root"
chain = {HOST: INSPECT, INSPECT: ROOT}
server, laptop = {"Public Root"}, {"Public Root", ROOT}

assert route("notpellworth.example", "pellworth.example") == "proxy"
assert walk(HOST, {HOST: INSPECT}, laptop) == "stopped at " + INSPECT
for rules in ("localhost", "localhost,pellworth.example"):
    print("ledger:", route("ledger.pellworth.example", rules))
print("laptop:", walk(HOST, chain, laptop))
print("server:", walk(HOST, chain, server))
print("server fixed:", walk(HOST, chain, server | {ROOT}))
```

```text
ledger: proxy
ledger: direct
laptop: trusted through Pellworth Root
server: stopped at Pellworth Root
server fixed: trusted through Pellworth Root
```

</details>

The error text can be the same for different gaps, so use the place where the walk stops. If it stops at the company root, add that confirmed root to your trust store. If it stops at the inspection CA because the proxy never sent that certificate, ask the proxy team to send the full chain.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Turning verification off "until launch" | It stays off, and any signer is accepted | Add the confirmed root. It takes one file and one setting |
| Testing from your laptop | The laptop has the proxy settings and the company root already | Test on the server, as the service account, with the same client |
| Setting the variable in your terminal | The running service never sees it | Put it in the service’s own configuration and restart |
| Pointing the client at a file with only the company root | Sites the proxy does not inspect start to fail | Combine the public list and the company root in one bundle |
| Trusting the root you captured from the connection | You may be trusting an attacker’s proxy | Get it from the security team and compare the fingerprint |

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

### 1. Basic · Where does the walk stop?

A service trusts Public Root and Pellworth Root. A certificate for `files.example` was issued by Branch CA. The server sends nothing about who issued Branch CA. Where does the walk stop? Should you add Branch CA to your trust store?

<details>
<summary>Check your reasoning</summary>

It stops at Branch CA. Hold off on adding it. Ask the owner of `files.example` who issued Branch CA. If the answer is Pellworth Root, the server should send the missing certificate. If nobody recognizes it, the refusal has done its job.

</details>

### 2. Intermediate · Write the change request

Pellworth is adding a report service at `reports.pellworth.example`. The proxy team is also replacing Pellworth Root with Pellworth Root 2 next month.

1. Predict the route for `reports.pellworth.example` and for `pellworth.example.com` using the repaired list. To check, copy the Python example into a file named `trust.py` in an empty folder, add lines such as `print(route("reports.pellworth.example", "localhost,pellworth.example"))` at the end and run it with `python3 trust.py`, or `py -3 trust.py` on Windows.
2. Model the new root. Change the chain so Pellworth Inspection CA is issued by Pellworth Root 2. Run `walk` with the repaired server trust store.
3. Write a plan that avoids an outage. Name what the server must trust before, during and after the switch.

<details>
<summary>Check your work</summary>

The report service goes direct. The name `pellworth.example.com` is a different domain and goes through the proxy.

With `chain = {HOST: INSPECT, INSPECT: "Pellworth Root 2"}` the walk returns `stopped at Pellworth Root 2`. Before the switch, confirm the new root’s fingerprint, add it next to the old one and test it. Keep both during the switch. Remove the old root once the proxy team confirms that nothing uses it.

</details>

### 3. Advanced · Write a probe that names the broken part

Allow 45 to 60 minutes. Use only the Python standard library. Everything runs on your own computer.

The customer’s operator will run your check, and you will see only its output. It must say which route the call took and what went wrong. Start with these two small servers. One plays the internal ledger. The other plays a proxy that answers every request itself, and adds a `Via` header, which is how a proxy can mark a reply it handled.

```python
import os, threading, urllib.error, urllib.request
from urllib.parse import urlsplit
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

class Quiet(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def reply(self, code, text, **headers):
        self.send_response(code)
        for name, value in headers.items():
            self.send_header(name, value)
        self.send_header("Content-Length", str(len(text)))
        self.end_headers()
        self.wfile.write(text.encode())

class Ledger(Quiet):
    def do_GET(self):
        self.reply(200, "ledger ok")

class Proxy(Quiet):
    code = 403
    def do_GET(self):
        self.reply(self.code, "written by the proxy", Via="1.1 stub-proxy")

def start(handler):
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"
```

You do not have to follow every line of the servers. `start` runs one in the background and returns it with its address. Port 0 means "any free port". These are the pieces you need for your own part.

| Code | What it does |
| --- | --- |
| `os.environ["no_proxy"] = "localhost"` | Set an environment variable for this program |
| `urllib.request.build_opener().open(url, timeout=5)` | Read the proxy settings now, call the URL and wait at most five seconds |
| `answer.status` and `answer.headers.get("Via")` | The status code, and the value of a header or `None` |
| `except urllib.error.HTTPError as error:` | A reply arrived with a status such as 403 or 407. `error` has the same `status` and `headers`. Catch this one first |
| `except urllib.error.URLError as error:` | No reply arrived. `error.reason` says why |
| `urlsplit(url).hostname` | Only the host name or address from the URL |
| `urllib.request.proxy_bypass(host)` | True when `urllib` would skip the proxy for this host |
| `server.shutdown()` and `server.server_close()` | Stop a server and free its port |

1. Write `probe(url, proxy, no_proxy)`. Set `http_proxy` and `no_proxy` in `os.environ`, call the URL with `urllib` and return one line that gives the route, `proxy` or `direct`, and the meaning of the result.
2. Predict the line for each case, then run them.

| Case | `no_proxy` | What else changes |
| --- | --- | --- |
| 1 | `localhost` | Nothing |
| 2 | `localhost,127.0.0.1` | Nothing |
| 3 | `localhost,127.0.0.0/8` | Nothing |
| 4 | `localhost` | The proxy answers 407 |
| 5 | `localhost` | The proxy is stopped |
| 6 | `localhost,127.0.0.1` | The ledger is stopped |

3. Hand in the output and one sentence for each case that names the team to call.

<details>
<summary>Compare with a worked solution</summary>

```python
def probe(url, proxy, no_proxy):
    os.environ.update(http_proxy=proxy, no_proxy=no_proxy)
    try:
        answer = urllib.request.build_opener().open(url, timeout=5)
    except urllib.error.HTTPError as error:
        answer = error              # a 403 or 407 is still an answer
    except urllib.error.URLError as error:
        host = urlsplit(url).hostname
        way = "direct" if urllib.request.proxy_bypass(host) else "proxy"
        return f"{way}: no connection ({type(error.reason).__name__})"
    if not answer.headers.get("Via"):
        return f"direct: {answer.status} from the service"
    meaning = {403: "proxy refused this destination",
               407: "proxy wants the caller to identify itself"}
    return f"proxy: {answer.status} {meaning.get(answer.status, 'relayed')}"

ledger, LEDGER = start(Ledger)
proxy, PROXY = start(Proxy)
print(1, probe(LEDGER, PROXY, "localhost"))
print(2, probe(LEDGER, PROXY, "localhost,127.0.0.1"))
print(3, probe(LEDGER, PROXY, "localhost,127.0.0.0/8"))
Proxy.code = 407
print(4, probe(LEDGER, PROXY, "localhost"))
proxy.shutdown(); proxy.server_close()
print(5, probe(LEDGER, PROXY, "localhost"))
ledger.shutdown(); ledger.server_close()
print(6, probe(LEDGER, PROXY, "localhost,127.0.0.1"))
```

```text
1 proxy: 403 proxy refused this destination
2 direct: 200 from the service
3 proxy: 403 proxy refused this destination
4 proxy: 407 proxy wants the caller to identify itself
5 proxy: no connection (ConnectionRefusedError)
6 direct: no connection (ConnectionRefusedError)
```

Case 3 is the field case, running on your own machine. `urllib` compares names and does not understand the address range, so the call still goes to the proxy. Cases 5 and 6 show the same error text for two different machines. Only the route tells you that case 5 belongs to the proxy team and case 6 to the ledger’s owner. Cases 1 and 3 belong to whoever owns the service’s settings. Case 4 needs an approved identity from the proxy team.

A reviewer looks for three things. The probe uses the same client as the service. It never prints the proxy address, which may hold a password. And it reports a refusal as a finding and keeps running. On a real site the `Via` header is a hint, because a proxy may leave it out, so confirm with the proxy’s own log.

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

A strong answer offers something quicker than the shortcut. "The check is telling us that your proxy re-signs traffic and this server hasn’t been told about your root. If security sends me the root and reads me the fingerprint, I can add it in one change window, and we keep the protection."

## Handoff

Give the customer’s network team the two settings, the bundle’s owner, the root’s expiry date and the command that retests both calls as the service account.

For Pellworth that could read: "The claims checker now reaches both systems, with certificate checks on. It depends on two settings, listed below. When your root is replaced, add the new one to this bundle before the switch, or the claims call will stop. The security lead owns that date. Run the attached checklist after any proxy change."

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

The scenario had one program and one setting. A real server runs several, and each finds its trust store in its own way. Check the documentation for the exact version you have. This table was checked on 25 December 2026.

| Client | How to give it a company root | Watch out for |
| --- | --- | --- |
| curl | `CURL_CA_BUNDLE`, or `--cacert` for one call | Builds that use the Windows system store behave differently |
| Python Requests | `REQUESTS_CA_BUNDLE` | It replaces the default list. If it is not set, `CURL_CA_BUNDLE` is used |
| Python `ssl` module | `SSL_CERT_FILE`, which OpenSSL reads | Since Python 3.13 the default context applies stricter rules, so an old or badly made company root can be refused |
| pip | The system store, by default since version 24.2 | Older versions use their own list |
| Node.js | `NODE_EXTRA_CA_CERTS` | It adds to the built-in list, and it is read only when the program starts |
| Programs in Kubernetes | trust-manager, a free tool that distributes a bundle across a cluster | Each program must still be told to read the file |

**Containers forget.** An image built from a public base holds only public authorities. Installing the root on the host does nothing for the container. Add it when you build the image, or mount the bundle when you start it. Mounting is easier to update when the root changes.

**Inspection has a cost.** A [2017 study of HTTPS interception](https://jhalderm.com/pub/papers/interception-ndss17.pdf) by researchers from several universities and companies tested popular inspection products. It found that nearly all of them reduced the security of the connection. You will rarely be asked for an opinion on this. You may be asked for an exception for a service that breaks under inspection, so know that customers can choose to pass some destinations through unopened. The security team decides.

**The proxy’s certificates expire too.** The U.S. Government Accountability Office [reported on the 2017 Equifax breach](https://www.gao.gov/assets/gao-18-559.pdf). Page 14 tells this part, from what Equifax officials said. Equifax had a device to inspect network traffic. A digital certificate had expired about ten months before the breach, so encrypted traffic passed uninspected for all that time. When the certificate was replaced and inspection restarted, an administrator saw signs of the intruder. That is why row 8 of the checklist asks for a date and an owner.

The simple version in this lesson breaks in three places.

- **Upper and lower case can disagree.** Some programs read `NO_PROXY` first and some read `no_proxy` first. Set both to the same value. curl ignores `HTTP_PROXY` in capitals and reads only `http_proxy`.
- **Addresses and ranges are unreliable.** Some clients understand them and some do not. Prefer names.
- **Roots are replaced.** Plan for a period in which both the old and the new root are trusted, as you did in exercise 2.

### A real case

GitLab, a company that makes a code hosting product, [wrote up a customer problem](https://about.gitlab.com/blog/we-need-to-talk-no-proxy/) in January 2021 that took a weekend to find. The customer ran GitLab behind a proxy. Sending code from the command line worked. Making the same kind of change in the web page failed.

The settings held two exception lists. `NO_PROXY` had the right company domain. An older lowercase `no_proxy`, left over from an earlier configuration, had a wrong one. GitLab has parts written in Go and parts written in Ruby. Go read the uppercase name first and got the right list. Ruby read the lowercase name first and got the stale one. So the Go part connected directly, and the Ruby part sent an internal call to the proxy, which rejected it. Removing the stale value fixed it.

The author then compared how several tools and languages read these variables and found that no standard exists. Some behavior has changed since. For example, curl gained address ranges in version 7.86.0, after the post was written. The advice still holds: use the lowercase form, give both forms the same value, prefer host names and avoid address ranges.

Take one habit from it. When one feature works and another fails on the same server, ask which program makes each call, and test with that program.

### Project task

Build a private certificate authority on your own computer and break it on purpose. Allow 90 to 120 minutes. You need Python and the `openssl` command. On Windows, work in Git Bash, which includes `openssl`, and type `py -3` for `python3`. On Linux, install the package named `openssl` if the command is missing. This lab was run on Windows 11 and on Linux. It has not been tried on a Mac.

> [!WARNING]
> The lab writes private keys, in files ending in `.key`. Work in an empty folder outside any Git repository, never commit these files and delete the folder when you finish. Never install these certificates in your browser or operating system.

Save this as `lab.py` and run it with `python3 lab.py`. It makes a root, an inspection CA and a certificate for `api.claims.example`. You do not need to follow every line. `make` asks `openssl` for a private key and a certificate. It signs the certificate with the `signer` you name, or with itself when you name none. `join` puts several certificates in one file.

```python
import pathlib, subprocess

def run(*args):
    subprocess.run(["openssl", *args], check=True, capture_output=True)

def make(name, common_name, signer=None, host=None, days=30):
    if host:
        ext = f"subjectAltName = DNS:{host}\nbasicConstraints = critical,CA:FALSE\n"
    else:
        ext = "basicConstraints = critical,CA:TRUE\nkeyUsage = critical,keyCertSign,cRLSign\n"
    ext += "subjectKeyIdentifier = hash\n"
    if signer:
        ext += "authorityKeyIdentifier = keyid\n"
    pathlib.Path(f"{name}.cnf").write_text(
        f"[req]\nprompt = no\ndistinguished_name = dn\n[dn]\nCN = {common_name}\n[ext]\n{ext}")
    run("genrsa", "-out", f"{name}.key", "2048")
    if signer is None:
        run("req", "-x509", "-new", "-key", f"{name}.key", "-days", str(days),
            "-config", f"{name}.cnf", "-extensions", "ext", "-out", f"{name}.pem")
        return
    run("req", "-new", "-key", f"{name}.key", "-config", f"{name}.cnf", "-out", f"{name}.csr")
    run("x509", "-req", "-in", f"{name}.csr", "-CA", f"{signer}.pem", "-CAkey", f"{signer}.key",
        "-CAcreateserial", "-days", str(days), "-extfile", f"{name}.cnf",
        "-extensions", "ext", "-out", f"{name}.pem")

def join(target, *names):
    pathlib.Path(target).write_text(
        "".join(pathlib.Path(f"{n}.pem").read_text() for n in names))

if __name__ == "__main__":
    make("root", "Lab Root")
    make("inspect", "Lab Inspection CA", signer="root")
    make("claims", "api.claims.example", signer="inspect", host="api.claims.example")
    join("claims-full.pem", "claims", "inspect")
```

Save this as `server.py`. TLS is the encryption behind `https`. `serve` starts a small TLS server in the background, shows the certificates in `chain_file` to every caller and returns its port.

```python
import socket, ssl, threading

def serve(chain_file, key_file):
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.load_cert_chain(chain_file, key_file)
    listener = socket.create_server(("127.0.0.1", 0))

    def answer():
        while True:
            raw, _ = listener.accept()
            try:
                with context.wrap_socket(raw, server_side=True) as secure:
                    secure.sendall(b"claims ok")
            except OSError:
                pass            # the caller refused the certificate and hung up

    threading.Thread(target=answer, daemon=True).start()
    return listener.getsockname()[1]
```

Your client goes in a third file, which imports `serve` and `make`. It needs five calls.

| Code | What it does |
| --- | --- |
| `context = ssl.create_default_context()` | Start with the default trust store and every check on |
| `context.load_verify_locations("root.pem")` | Add the authorities in a file to that trust store |
| `raw = socket.create_connection(("127.0.0.1", port), timeout=5)` | Open an ordinary connection |
| `context.wrap_socket(raw, server_hostname="api.claims.example")` | Start TLS, and check the certificate against this name |
| `except ssl.SSLCertVerificationError as error:` | The certificate was refused. `error.verify_message` says why |

1. **Build the basic version.** Write a client that starts a server with `claims-full.pem` and `claims.key`, connects to it and reports trusted or refused with the reason. Call it first with the default trust store, then with `root.pem` added.
   **Check.** The first call is refused with "unable to get local issuer certificate". The second is trusted. You changed no verification setting.
2. **Extend it.** Add three failures: a server that presents `claims.pem` without the inspection CA, a call that asks for a different host name, and a certificate for the same name signed by a stranger’s root. A server sends its own certificate and any intermediate, and leaves the root out. Do the same for the stranger.
   **Check.** All three are refused with your root in place. The missing link and the stranger give the same words, and the wrong name gives different ones. Write down how you would tell the first two apart from the certificates each server sent. If the stranger’s server sends its root as well, the words change to "self-signed certificate in certificate chain".
3. **Harden it.** Make a second root, a second inspection CA and a new claims certificate. Test the old and new servers against three bundles: the old root, both roots and the new root. Then write a report that lists every root in a bundle with its days left, and warns below 45. After `load_verify_locations`, `context.get_ca_certs()` lists the authorities. Start from `ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)`, which trusts nobody at first, so that only your bundle is listed. `ssl.cert_time_to_seconds` turns the `notAfter` text into seconds you can compare with `time.time()`.
   **Check.** Only the bundle with both roots trusts both servers. The report warns about your lab roots, which last 30 days. Finish with a change ticket for the switch, in the format above.

This lab prepares you for [CAP-04](../CAP-04/README.md), where your release must install on a server you have never touched.

### Keep learning

- [Proxy servers and tunneling](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Proxy_servers_and_tunneling) on MDN. Read "Forward proxies" and "HTTP tunneling". Suits a Basic reader.
- [Proxy environment variables](https://everything.curl.dev/usingcurl/proxies/env.html) in Everything curl, the free book by curl’s author. One page on what each variable does in curl. Suits an Intermediate reader.
- [Chains of trust](https://letsencrypt.org/certificates/) at Let’s Encrypt. See a real public authority’s roots and intermediates, and the chains between them. Suits an Intermediate reader.
- [Transport Layer Security](https://hpbn.co/transport-layer-security-tls/), chapter 4 of High Performance Browser Networking, free online. Read "Chain of Trust and Certificate Authorities". Suits an Advanced reader.
- [mitmproxy](https://docs.mitmproxy.org/stable/concepts/how-mitmproxy-works/), a free inspecting proxy to try on your own traffic. The page explains step by step how it signs certificates. Use it only on systems you own. Suits an Advanced reader.

## Sources

- [RFC 9110 on CONNECT](https://www.rfc-editor.org/rfc/rfc9110.html#name-connect) describes an ordinary proxy tunnel that forwards data blindly. It also defines status 407 and the `Via` header.
- [How mitmproxy works](https://github.com/mitmproxy/mitmproxy/blob/v12.1.2/docs/src/content/concepts/how-mitmproxy-works.md) shows how an inspecting proxy ends TLS and signs its own certificates.
- [RFC 5280 path validation](https://www.rfc-editor.org/rfc/rfc5280.html#section-6.1) defines the issuer-to-subject chain from a trust anchor to the target certificate.
- [curl on NO_PROXY](https://github.com/curl/curl/blob/master/docs/libcurl/opts/CURLOPT_NOPROXY.md) gives the domain matching rule and dates address ranges to 7.86.0. [Python urllib](https://docs.python.org/3/library/urllib.request.html) documents host name suffixes.
- [Requests on CA bundles](https://requests.readthedocs.io/en/latest/user/advanced/#ssl-cert-verification) explains that `REQUESTS_CA_BUNDLE` overrides the default list. [curl on certificates](https://github.com/curl/curl/blob/master/docs/SSLCERTS.md) covers `CURL_CA_BUNDLE`.
- [Python ssl](https://docs.python.org/3/library/ssl.html#ssl.create_default_context), [pip on certificates](https://pip.pypa.io/en/stable/topics/https-certificates/), [Node.js on NODE_EXTRA_CA_CERTS](https://nodejs.org/api/cli.html#node_extra_ca_certsfile) and [trust-manager](https://cert-manager.io/docs/trust/trust-manager/) support the client table.
- [openssl s_client](https://docs.openssl.org/master/man1/openssl-s_client/) documents the `-proxy`, `-connect`, `-servername` and `-showcerts` options. [openssl x509](https://docs.openssl.org/master/man1/openssl-x509/) documents `-fingerprint` and `-enddate`. The [Debian manual](https://manpages.debian.org/bookworm/ca-certificates/update-ca-certificates.8.en.html) names the file that holds the public list.
- [GitLab, We need to talk: can we standardize NO_PROXY?](https://about.gitlab.com/blog/we-need-to-talk-no-proxy/), published in January 2021, supports the real case.

---

[← Access requests and the first week onsite](../ENV-02/README.md) · [Customer environments](../../topics/ENV.md) · [Diagnosing a system you cannot reach →](../ENV-04/README.md)
