# SEC-02 · Authentication, SSO and delegation

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 2 of 8

**55 minutes** · Intermediate · Python 3.10+ · Builds on [INT-01](../INT-01/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Distinguish a sign-in problem from an access problem by checking who issued a token, who should accept it and what it permits.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Sign-in has a lot of vocabulary. This lesson introduces one term at a time and keeps one small company in view throughout. Every person, company, address and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). No real password, key or token appears in the lesson.

**You should be able to**

- Read one HTTP exchange: a request, a response, a header and a status code such as 400 or 404. [INT-01](../INT-01/README.md#key-idea) teaches this.
- Say what a trust boundary is and why a log is a copy of data. [SEC-01](../SEC-01/README.md#key-idea) teaches both.
- Read a small JSON object made of names and values. [Working with JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON) at MDN covers it.
- Read and run a short Python function that uses `and`, a comparison and a set. Section 5.4 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) is enough.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Authentication.** Checking who someone is. Showing your passport at an airport is authentication. New in this lesson.
- **Authorization.** Deciding what an identified person or program may do. A boarding pass authorizes you to board one flight. New in this lesson.
- **Credential.** Anything presented to prove who you are or what you may do, such as a password, a key or a token. New in this lesson.
- **Identity provider.** The service that checks a person’s sign-in and tells other applications who that person is. A company usually runs one for all its staff. New in this lesson.
- **Token (sign-in).** A short piece of data that a sign-in service issues, so that nobody has to pass a password around. It works for a limited time and a limited purpose. New in this lesson.
- **Issuer.** The service that created and signed a token. New in this lesson.
- **Audience.** The service a token is meant for. Every other service must refuse it. New in this lesson.
- **Scope.** A named permission carried inside a token, such as permission to read shipments. New in this lesson.
- **Session.** The record an application keeps after sign-in, so it knows who is making each later request. Taught in [APP-02](../APP-02/README.md).
- **Service identity.** An account that belongs to a program instead of a person, with its own permissions. Also called a workload identity. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. In INT-01 a server answered a request with status 400. Which side has to change something, the caller or the server?</summary>

The caller. A status that starts with 4 says the request was the problem. This lesson uses two more statuses from that family, 401 and 403, and shows that they point to different repairs. If status codes felt unfamiliar, reread [How it works in INT-01](../INT-01/README.md#how-it-works).

</details>

<details>
<summary>2. An app starts sending its logs to an outside monitoring company in the same region. Has data crossed a trust boundary?</summary>

Yes. Another company now controls a copy, wherever its servers are. That matters here because a token written into a log can be used by anyone who can read that log. If you missed this, reread the [key idea in SEC-01](../SEC-01/README.md#key-idea).

</details>

**Pick your path.** New to sign-in systems: read in order. Know what OAuth and OpenID Connect are for: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Two questions hide inside “can this person get in?”. **Authentication** asks who you are. **Authorization** asks what you may do. At an airport the passport check authenticates you: an officer confirms that you are the person in the photo. The boarding pass authorizes you: it lets you onto one flight, from one gate, today. A valid passport does not get you onto a plane, and a boarding pass does not prove who you are.

Software splits the work the same way. An **identity provider** is the service that checks a person’s sign-in, like the passport desk. When the sign-in succeeds, it gives the application a **token**. A token is a short piece of data that the application can show in place of the person’s password, like a boarding pass.

A token carries a few facts, and three of them matter throughout this lesson. Its **issuer** is the identity provider that created and signed it. Its **audience** names the one service that should accept it. Its **scope** lists what the holder may do there. A boarding pass has the same three: the airline that printed it, the flight it is for and the cabin you may sit in.

One more word covers all of these. A **credential** is anything presented to prove who you are or what you may do, such as a password, a key or a token.

An app can also act for a person within limits. A university recognizes a student’s campus login. A library app might receive permission to read that student’s loans. That permission is called a **grant**, and lending limited access this way is called **delegation**. The app never learns the student’s password. The same grant cannot be used to change a course registration because it targets a different service and operation.

Delegation turns the two questions into three.

| Question | Its name | Who answers it | Evidence |
| --- | --- | --- | --- |
| Who signed in? | Authentication | The identity provider | A successful sign-in, which the identity provider reports to the app |
| Which app may call which service for that person? | Delegation | The identity provider, when it issues a token for that service | The audience and scope inside that token |
| Which records may that person see today? | Authorization of one record | The service that holds the records | The person’s current role, store or team in that service’s own data |

Do not stop at the second row. A permission to read orders is still too broad to say whether one particular order belongs to the signed-in user’s store.

**Why a customer cares.** When something is refused, people say “login is broken”. The ticket goes to the identity team, who find nothing wrong, and a day is lost. If you can tell which of the three questions failed, the ticket reaches the right team the first time.

## Scenario

A clerk signs in through the company portal. The order screen opens, but the shipment API refuses a lookup. The clerk assumes login is broken. Decide which component should verify identity and which should grant access.

The company sells garden furniture. Its staff use an order app in the browser. The order app shows orders from its own database and fetches delivery details from a separate service, the shipment API, which another team runs. All staff sign in through one identity provider.

| Part | What it does | Who runs it |
| --- | --- | --- |
| Clerk | Looks up where an order is | Works in one store |
| Order app | Shows orders and asks the shipment API for delivery details | The order team |
| Identity provider | Checks passwords and issues tokens | The identity team |
| Shipment API | Returns shipment records to callers it accepts | The shipment team |

Each team can fix only its own part. Success is a diagnosis that names the failed check and the team that owns it, without anyone pasting a token into a ticket.

### How it works

#### Step 1. A token is a signed note

When the clerk signs in, the identity provider hands the app a token. Think of it as a note with a tamper-proof seal. Many tokens are JSON Web Tokens, called JWTs. Decoded, the content of one looks like this.

```json
{
  "iss": "https://login.example.com",
  "sub": "clerk-481",
  "aud": "shipments-api",
  "scope": "shipments.read",
  "iat": 1798189200,
  "exp": 1798189500
}
```

Each name is a **claim**, a statement the issuer makes inside the token.

| Claim | Plain meaning | The question it answers |
| --- | --- | --- |
| `iss` | Issuer. Who created and signed this token | Do I trust this source? |
| `sub` | Subject. Who the token is about | Who is acting? |
| `aud` | Audience. Which service the token is for | Is this meant for me? |
| `scope` | What the holder may do there | Does it cover this action? |
| `iat` | Issued at | How old is it? |
| `exp` | Expiry | Is it still good? |

The two times are counted in seconds from the start of 1970, in UTC. The token above was issued at 09:00:00 UTC on 25 December 2026 and expires 300 seconds later, at 09:05:00.

The issuer adds a **signature**, computed from the content and a private key that only the issuer holds. A key here is a long number used in the calculation. The issuer also publishes a matching public key, which can check a signature and cannot create one. If one character of the content changes, the check fails. A signature does not hide anything. Anyone who holds a JWT can decode and read it.

Most tokens that an application sends to an API are **bearer tokens**. Whoever holds one can use it, the way anyone holding a cinema ticket can walk in. That is why a token never belongs in a log, a chat message or a support ticket.

#### Step 2. Four roles, one small company

**OAuth 2.0** is the standard for delegated access. It names four roles. Each one is already in the scenario.

| OAuth name | Plain meaning | In the scenario |
| --- | --- | --- |
| Resource owner | The person whose access is being lent | The clerk |
| Client | The app that wants to act for that person | The order app |
| Authorization server | The service that issues tokens | The identity provider |
| Resource server | The service that holds the data and checks tokens | The shipment API |

Before any of this can happen, someone registers the order app with the identity provider. The provider gives the app a **client ID**, a public name by which it recognizes that app.

OAuth gives the client an **access token**, which says what the app may do at the resource server. OAuth alone does not tell the app who the person is.

#### Step 3. OpenID Connect adds the answer to “who signed in?”

**OpenID Connect**, shortened to OIDC, is a thin layer on top of OAuth 2.0. It adds a second token, the **ID token**, which tells the app who signed in. The two tokens look alike and have different jobs.

| | ID token | Access token |
| --- | --- | --- |
| Defined by | OpenID Connect | OAuth 2.0 |
| Answers | Who signed in | What this app may do at one service |
| Audience | The app itself, by its client ID | The API |
| Read by | The app | The API |
| Sent to the API? | No. It is for the app | Yes, in a request header |
| Like | A receipt showing your passport was checked | The boarding pass |

Keep one rule from this table. The app reads the ID token and sends the access token. An API that receives an ID token must refuse it, because that token’s audience is the app.

#### Step 4. The sign-in, one message at a time

This is the most common flow, called the authorization code flow. It relies on **redirects**. A redirect is a response that tells the browser to go to another address.

```mermaid
sequenceDiagram
    participant U as Clerk browser
    participant C as Order app
    participant P as Identity provider
    participant S as Shipment API
    U->>C: 1 Open the order screen
    C-->>U: 2 Redirect to sign in with a code challenge
    U->>P: 3 Sign in with password
    P-->>U: 4 Redirect back with a one-time code
    U->>C: 5 Deliver the code
    C->>P: 6 Exchange the code and the code verifier
    P-->>C: 7 ID token and access token
    C->>S: 8 Request with the access token
    S-->>C: 9 Shipment data
```

The diagram shows nine messages between four parties: the clerk’s browser, the order app, the identity provider and the shipment API. The browser takes part in the first five. After that the app talks directly to the identity provider and then to the API. Here is each message in turn.

1. The clerk opens the order screen. The app has no record of who this is.
2. The app sends the browser to the identity provider. The address it sends carries the app’s client ID, the scopes it wants and a **code challenge**, explained below. For OIDC the scopes must include `openid`.
3. The clerk types a password on the identity provider’s own page. The order app never sees it.
4. The identity provider sends the browser back to the app with a **one-time code**, which the standard calls an authorization code. The code is a claim ticket that can be used once. It grants nothing by itself.
5. The browser delivers the code to the app.
6. The app sends the code to the identity provider directly, together with the **code verifier**, also explained below. An app that runs on a server usually proves its own identity here too, with a credential it received when it was registered.
7. The identity provider returns an ID token and an access token.
8. The app calls the shipment API and puts the access token in the `Authorization` header, as `Authorization: Bearer` followed by the token.
9. The API checks the token and answers.

After message 7 the app checks the ID token: the signature is valid, the issuer is the expected one, the audience is the app’s own client ID and the token has not expired. Then it starts a **session**, its own record that this browser belongs to this clerk, so that later clicks need no new sign-in.

**Why the code challenge and verifier exist.** The one-time code travels through the browser, where another program might see it. Two extra values make a stolen code useless.

- Before message 2 the app invents a long random secret, the code verifier, and keeps it.
- In message 2 it sends only a fingerprint of that secret, the code challenge. The fingerprint is a **hash**, a calculation that is easy to run forward and impractical to reverse, so the challenge does not give the verifier away.
- In message 6 the app reveals the verifier. The identity provider hashes it and compares the result with the challenge. A thief who has only the code cannot finish the exchange.

This mechanism is called **PKCE**, for Proof Key for Code Exchange, and is pronounced “pixy”.

OpenID Connect adds a related protection. In message 2 the app can send a random value called `nonce`. After message 7 it checks that the same value comes back inside the ID token, which ties the token to the sign-in that this browser session started.

Use a maintained OIDC library for all of this. Your job is to configure it and to know what it checks.

**Single sign-on**, or SSO, follows from message 3. The identity provider remembers that the clerk signed in. When the clerk opens a second app an hour later, that app redirects to the same identity provider, which recognizes the browser and skips the password page. The second app still gets its own tokens, with its own audience. One sign-in, many tokens.

#### Step 5. What the API checks, in order

The API runs five checks and stops at the first failure.

```mermaid
flowchart TD
    A[Request with a token] --> B{Signature and issuer are right}
    B -->|No| R1[401 token not accepted]
    B -->|Yes| C{Audience is this API}
    C -->|No| R1
    C -->|Yes| D{Time is before expiry}
    D -->|No| R1
    D -->|Yes| E{Scope covers the action}
    E -->|No| R2[403 scope missing]
    E -->|Yes| F{Clerk may see this order}
    F -->|No| R3[403 record not permitted]
    F -->|Yes| G[200 return the shipment]
```

The diagram is a ladder of five questions about the signature and issuer, the audience, the expiry, the scope and this clerk’s right to this order. A “no” to any of the first three ends in 401, which means the token itself was not accepted. A “no” to either of the last two ends in 403, which means the token was accepted and the action or the record was not permitted. The API answers the last question from its own records about the clerk’s store, because the token cannot. Only five “yes” answers return the shipment.

The two statuses point to different repairs.

| What the app sees | Which check failed | Who can fix it |
| --- | --- | --- |
| The sign-in page rejects the password | Authentication | The clerk, or the identity team |
| The clerk’s name is on screen, the API answers 401 | Issuer, audience or expiry of the access token | The order team, in how the app requests or renews its token |
| The API answers 403 for every shipment | Scope | Whoever registers the app with the identity provider |
| The API answers 403 for some orders only | The clerk’s rights to that record | The business owner who assigns clerks to stores |

#### Step 6. Programs sign in too

A nightly reconciliation service compares orders with shipments while nobody is at a keyboard. It must not borrow a person’s token. It uses a **service identity**, an account that belongs to a program instead of a person and has its own permissions. Some platforms call it a workload identity or a service account. The program proves itself to the identity provider with its own credential and receives an access token under its own name. No browser and no person take part. OAuth calls this the client credentials grant. The API records the service as the actor for those jobs. [SEC-04](../SEC-04/README.md) covers how such an identity keeps and replaces its credential.

## Worked example

The shipment API’s last three token checks can be traced by hand. Use a clock that reads second 100, and plain words for the claims: the audience is `shipments` or `orders`, and the scope is `read` or `write`.

Before you read on, predict the result for each token.

| Token | Audience | Expires at second | Scope |
| --- | --- | --- | --- |
| 1 | shipments | 101 | read |
| 2 | orders | 101 | read |
| 3 | shipments | 100 | read |
| 4 | shipments | 101 | write |

**Token 1.** At second 100, consider a token for `shipments` that allows `read` and expires at second 101. The audience matches. 100 is before 101. The scope includes `read`. All three checks pass.

**Token 2.** Keep the same permission and expiry but change the audience to `orders`. The shipment API must refuse that token because it was issued for another service. The answer is 401. Nothing about the clerk’s sign-in is wrong. The app asked for, or reused, a token for the wrong service.

**Token 3.** Restore the correct audience and set expiry to 100. Access now fails because the cutoff has arrived. The rule is strict: the current time must be before the expiry. Second 100 is not before second 100.

**Token 4.** With the right audience and a future expiry, a token that carries only `write` fails the scope check. The answer is 403, because the token was accepted and the action was not covered.

Now follow token 2 as the clerk experiences it.

```mermaid
sequenceDiagram
    participant C as Order app
    participant P as Identity provider
    participant S as Shipment API
    C->>S: Lookup with a token for orders
    S-->>C: 401 wrong audience
    C->>P: Ask for a token for shipments
    P-->>C: Access token for shipments
    C->>S: Lookup with the token for shipments
    S-->>C: 200 shipment data
```

The diagram shows the app sending a lookup with a token for the orders service, and the API answering 401. The app then asks the identity provider for a token for the shipment service, repeats the lookup with it and receives the data with a 200. The clerk typed no password at any point. The repair was in what the app asked for.

Save the Python example as `claims.py` and run `python3 claims.py`. These fictional records illustrate policy **after** a trusted verifier authenticates issuer, signature and token type. Never accept client-provided dictionaries as proof. This example assumes a single audience and uses a fixed time of 100 seconds. The first printed line is token 3. The other four lines name the first failing check for each token in the table.

[ENG-02](../ENG-02/README.md) explains functions, `if`, `not` and `assert`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `a and b and c` | True only when all three are true |
| `{"read"}` and `"read" in scopes` | A **set** that holds one item, and a question that is true when the item is in the set |
| `for audience, expiry, scopes in [...]:` | Loop over a list of tuples and give each of the three values its own name |
| `result.startswith("200")` | True when the text begins with those characters |
| `print(audience, expiry, *sorted(scopes), ...)` | Sort the scopes into a list. The star hands them to `print` one at a time |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-02`.

<!-- run-example -->
```python
NOW = 100  # a fixed clock, in seconds


def may_read(audience, expiry, scopes):
    return audience == "shipments" and NOW < expiry and "read" in scopes


def diagnose(audience, expiry, scopes):
    """Name the first check that fails, in the order the API runs them."""
    if audience != "shipments":
        return "401 wrong audience"
    if not NOW < expiry:
        return "401 expired"
    if "read" not in scopes:
        return "403 missing scope"
    return "200 allowed"


assert may_read("shipments", 101, {"read"})
assert not may_read("orders", 101, {"read"})
assert not may_read("shipments", 99, {"read"})
assert not may_read("shipments", 101, {"write"})
print("at expiry:", may_read("shipments", 100, {"read"}))

for audience, expiry, scopes in [("shipments", 101, {"read"}), ("orders", 101, {"read"}),
                                 ("shipments", 100, {"read"}), ("shipments", 101, {"write"})]:
    result = diagnose(audience, expiry, scopes)
    assert may_read(audience, expiry, scopes) == result.startswith("200")
    print(audience, expiry, *sorted(scopes), "->", result)
```
```text
at expiry: False
shipments 101 read -> 200 allowed
orders 101 read -> 401 wrong audience
shipments 100 read -> 401 expired
shipments 101 write -> 403 missing scope
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Telling the clerk to sign in again when the audience is wrong | The new sign-in returns a token with the same wrong audience, and the lookup fails again | Read the audience of the refused token. Fix what the app requests |
| Sending the ID token to the API | A careful API refuses it. A careless one accepts it, and then any app’s sign-in receipt opens that API | Request an access token whose audience is the API. Keep the ID token inside the app |
| Reading a token’s claims without verifying its signature | Anyone can type a JSON object that says `"scope": "admin"` | Verify with a maintained library that checks signature, issuer, audience and expiry together |
| Treating a valid scope as permission for every record | A clerk with `read` sees orders from other stores | After the token passes, check the clerk’s rights to this record. [SEC-03](../SEC-03/README.md) builds that check |
| Pasting a token into a ticket to show the error | Everyone who can read the ticket can use the token until it expires | Share a request reference, the status code and the audience and expiry values |

## Field case

### Payroll sign-in works but delegated access expires

An accountant uses company sign-in to open an expense app. The app needs to read receipts from a separate API. At 11:00 the screen still shows the accountant’s name, yet a background refresh fails. Walk through the evidence before recommending a new login.

| Evidence at 11:00 | Meaning |
| --- | --- |
| App session valid until 16:00 | The app still recognizes the accountant |
| Receipts access token expired at 10:55 | That grant can no longer authorize API reads |
| User still assigned to cost center C2 | The application can consider C2 receipts after credential checks |

Single sign-on lets multiple applications rely on an identity provider. Delegation lets an application perform specific work on someone’s behalf. These lifetimes can differ. Use the approved identity library to renew access when allowed. If user interaction is required, explain why and preserve the expense draft. Never send the app’s sign-in token as a replacement API credential.

**Try the next request.** The library obtains a valid token for the receipts API with `receipts.read`. The user selects Approve on a C2 receipt. The API requires `receipts.approve` and an assigned reviewer. What should happen?

<details>
<summary>Separate the two decisions</summary>

The read grant cannot approve anything, even in C2. Keep the item pending. Route it to an authorized reviewer through the normal approval process. Repeatedly refreshing the same read grant cannot add the missing permission. Record a reason code without logging credentials.

</details>

## Practice

### 1. Basic · A token at the exact second of expiry

The shipment API receives a token intended for the shipment service, with read access, exactly at expiry. Does this exercise allow the lookup?

<details>
<summary>Check your reasoning</summary>

No. Its clock must be strictly earlier than expiry. In this example a timestamp equal to 100 has already reached the cutoff.

</details>

### 2. Intermediate · Isolate three reasons a read can fail

Isolate three reasons a shipment read can fail. Allow eight minutes.

1. On paper, make a table with columns for audience, expiry, scope and predicted result. Predict `may_read("orders", 210, {"read"})` at time 100.
2. Change the audience to `"shipments"`. Keep that audience and try two independent variations, first expiry 99 with read access, then expiry 210 with only write access.
3. Add `print(may_read("orders", 210, {"read"}))` to `claims.py` and repeat for the three variations. Run `python3 claims.py` and compare the four results with your predictions. Name the change the app should request from the provider for the original failure. Keep real credentials out of the exercise.

<details>
<summary>Check your diagnosis</summary>

The audience is wrong. Request a properly scoped shipment token through the provider. Another successful login could return the same wrong audience. Never forward an ID token as a substitute.

The order token fails. The shipment token with read access and expiry 210 passes. Moving expiry to 99 fails, and granting only write access also fails under this policy.

</details>

### 3. Advanced · Build a token checker that names the failed check

Allow 45 to 60 minutes. Use only the Python standard library. You will build the part of the shipment API that the worked example skipped: checking the signature, the issuer and the token type before the audience, expiry and scope. Then you will add the record check that no token can answer.

Real services use a maintained library and the identity provider’s published keys. You are writing this by hand once, so that you know what the library does for you.

**Rules of the exercise.**

- Create the signing key when the program starts, with `secrets.token_bytes(32)`. No key is written in the file.
- A token is three parts joined by dots: a header, a payload and a signature. The header and payload are JSON, encoded with URL-safe base64 without padding. Base64 is a way to write any bytes using only letters, digits and two symbols, so they survive inside a header or an address. The signature is an HMAC-SHA256 of the first two parts, encoded the same way. HMAC is a standard way to compute a signature from a message and a secret key. Python’s `hmac` module provides it.
- The header holds `alg`, which must be `HS256`, and `typ`, which must be `at+jwt`. That type marks an access token.
- The expected issuer is `https://login.example.com` and the expected audience is `shipments-api`. The clock reads second 1,000.
- The API’s own records say that `clerk-481` works in `store-12`. Order 7 belongs to `store-12` and order 9 to `store-30`.

**Build this.**

1. `issue(claims)` returns a signed token. Give it optional arguments so a test can change the type or the algorithm name.
2. `check(token, now, scope, leeway=0)` returns a status, a reason code and the claims. Run the checks in this order and stop at the first failure: `malformed`, `algorithm_not_allowed`, `bad_signature`, `wrong_token_type`, `wrong_issuer`, `wrong_audience`, `expired` and `missing_scope`. The first seven return 401. `missing_scope` returns 403. The `leeway` is a number of seconds added to the expiry, to allow for clocks that disagree slightly.
3. `read_order(token, order_id, ref)` calls `check`, then compares the clerk’s store with the order’s store and returns 403 `not_your_store` on a mismatch. It appends one line to a log for every call. A log line holds the reference, the status, the reason and the subject. It never holds the token.
4. Write eleven test cases, so that every reason code appears at least once and two cases succeed. One success must depend on 30 seconds of leeway. Print one line for each case.

Hand in the program and its output.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

It uses several more pieces of Python.

| Code | What it means |
| --- | --- |
| `def issue(claims, typ="at+jwt", alg="HS256"):` | `typ` and `alg` have defaults. A call that leaves them out gets those values |
| `.encode()` and `.decode()` | Turn text into bytes, and bytes back into text. Signing and base64 work on bytes. `b"="` is a value written directly as bytes |
| `.rstrip(b"=")` and `"=" * (-len(text) % 4)` | Remove the `=` padding from the right end, then later put back as many as are needed to reach a multiple of four |
| `json.dumps(claims)` | Write a dictionary as JSON text |
| `hmac.new(KEY, message, hashlib.sha256).digest()` | Compute the signature of the message with the key, as bytes |
| `hmac.compare_digest(a, b)` | True when both are equal. It is built so that the time it takes does not help someone guess the right value |
| `head, body, signature = token.split(".")` | Cut the token at the dots and name the three parts. Any other number of parts raises `ValueError` |
| `except ValueError:` | Also catches broken base64 and broken JSON, because Python treats both errors as kinds of `ValueError` |
| `audience if isinstance(audience, list) else [audience]` | Choose on one line. A single audience is put in a list, so the check works for one or many |
| `{**good, "exp": NOW}` | A copy of the dictionary `good` with one value replaced |
| `f"{name:34}"` | Text with a value filled in where the braces are, padded with spaces to 34 characters |
| `sum(token in line for token in tokens for line in LOG)` | Check every token against every log line and count the matches. `True` counts as 1 |

```python
import base64
import hashlib
import hmac
import json
import secrets

KEY = secrets.token_bytes(32)        # made fresh on every run, so no key is written down
ISSUER = "https://login.example.com"
AUDIENCE = "shipments-api"
NOW = 1_000                          # a fixed clock, in seconds

STAFF = {"clerk-481": "store-12"}                              # the API's own records
ORDERS = {7: {"store": "store-12"}, 9: {"store": "store-30"}}


def b64(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def unb64(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def sign(message):
    return b64(hmac.new(KEY, message.encode(), hashlib.sha256).digest())


def issue(claims, typ="at+jwt", alg="HS256"):
    head = b64(json.dumps({"alg": alg, "typ": typ}).encode())
    body = b64(json.dumps(claims).encode())
    return f"{head}.{body}.{sign(head + '.' + body)}"


def check(token, now, scope, leeway=0):
    """Return (status, reason, claims). The claims are None unless every check passed."""
    try:
        head, body, signature = token.split(".")
        header, claims = json.loads(unb64(head)), json.loads(unb64(body))
    except ValueError:
        return 401, "malformed", None
    if not isinstance(header, dict) or not isinstance(claims, dict):
        return 401, "malformed", None
    if header.get("alg") != "HS256":
        return 401, "algorithm_not_allowed", None
    if not hmac.compare_digest(signature.encode(), sign(head + "." + body).encode()):
        return 401, "bad_signature", None
    if header.get("typ") != "at+jwt":
        return 401, "wrong_token_type", None
    if claims.get("iss") != ISSUER:
        return 401, "wrong_issuer", None
    audience = claims.get("aud")
    if AUDIENCE not in (audience if isinstance(audience, list) else [audience]):
        return 401, "wrong_audience", None
    expiry = claims.get("exp")
    if not isinstance(expiry, int) or not now < expiry + leeway:
        return 401, "expired", None
    if scope not in str(claims.get("scope", "")).split():
        return 403, "missing_scope", None
    return 200, "allowed", claims


LOG = []


def read_order(token, order_id, ref, now=NOW, leeway=0):
    status, reason, claims = check(token, now, "shipments.read", leeway)
    if status == 200 and STAFF.get(claims.get("sub")) != ORDERS[order_id]["store"]:
        status, reason = 403, "not_your_store"
    subject = claims.get("sub") if claims else "unverified"
    LOG.append(f"{ref} {status} {reason} sub={subject}")   # never the token
    return status, reason


good = {"iss": ISSUER, "sub": "clerk-481", "aud": AUDIENCE,
        "exp": NOW + 300, "scope": "shipments.read"}
valid = issue(good)
head, body, signature = valid.split(".")
edited = b64(json.dumps({**good, "scope": "shipments.read shipments.write"}).encode())

cases = [
    ("t01 valid token, own store", valid, 7, 0),
    ("t02 ID token sent by mistake", issue({**good, "aud": "order-app"}, typ="JWT"), 7, 0),
    ("t03 token for another API", issue({**good, "aud": "orders-api"}), 7, 0),
    ("t04 expires this second", issue({**good, "exp": NOW}), 7, 0),
    ("t05 expired 20 s ago, 30 s leeway", issue({**good, "exp": NOW - 20}), 7, 30),
    ("t06 write scope only", issue({**good, "scope": "shipments.write"}), 7, 0),
    ("t07 payload edited after signing", f"{head}.{edited}.{signature}", 7, 0),
    ("t08 our key, another issuer", issue({**good, "iss": "https://login.other.example"}), 7, 0),
    ("t09 header names no algorithm", issue(good, alg="none"), 7, 0),
    ("t10 not a token", "hello", 7, 0),
    ("t11 valid token, another store", valid, 9, 0),
]
tokens = set()
for name, token, order_id, leeway in cases:
    tokens.add(token)
    status, reason = read_order(token, order_id, name[:3], leeway=leeway)
    print(f"{name:34} -> {status} {reason}")

leaks = sum(token in line for token in tokens for line in LOG)
assert leaks == 0
print("log lines", len(LOG), "| tokens found in log", leaks)
print("sample log line:", LOG[0])
```

```text
t01 valid token, own store         -> 200 allowed
t02 ID token sent by mistake       -> 401 wrong_token_type
t03 token for another API          -> 401 wrong_audience
t04 expires this second            -> 401 expired
t05 expired 20 s ago, 30 s leeway  -> 200 allowed
t06 write scope only               -> 403 missing_scope
t07 payload edited after signing   -> 401 bad_signature
t08 our key, another issuer        -> 401 wrong_issuer
t09 header names no algorithm      -> 401 algorithm_not_allowed
t10 not a token                    -> 401 malformed
t11 valid token, another store     -> 403 not_your_store
log lines 11 | tokens found in log 0
sample log line: t01 200 allowed sub=clerk-481
```

A correct result has these features.

- **Two successes only.** Cases t01 and t05 return 200. Every other case is refused with its own reason.
- **401 against 403.** Seven cases return 401. Cases t06 and t11 return 403.
- **The mistaken ID token.** Case t02 fails on the token type before the audience is read.
- **A valid signature is not enough.** Case t08 is signed with the right key, names another issuer and is refused. The real case under Go deeper turned on this check.
- **Leeway is a decision.** Case t05 is 20 seconds past its expiry, and only the 30 seconds of leeway let it through. Keep leeway small, write down the value and say who chose it.
- **The record check uses the API’s own data.** Case t11 presents a perfect token. The refusal comes from the staff and order records.
- **The log holds no token.** The final `assert` compares every token with every log line.

A reviewer would also ask what this leaves out. HMAC uses one shared key, so any service that can check these tokens can also create them. The private and public keys of step 1 remove that weakness.

</details>

## Quiz

1. Which credential belongs in the authenticated shipment API request?
   - A. An ID token issued to the order app
   - B. An access token issued for the shipment API
   - C. The clerk’s portal password

2. The access token permits shipment reads. What remains to be checked?
   - A. Whether the app has displayed the order page
   - B. Whether the clerk may access the requested order
   - C. Whether the token has unrelated write access

3. An authenticated employee can read expenses. Approval requires both an approval grant and an assigned reviewer role. The employee has that role but only a read grant. What should happen?
   - A. Approve using the reviewer role alone
   - B. Approve after renewing the same read grant
   - C. Leave the expense pending until both conditions hold

<details>
<summary>Answers and explanations</summary>

1. **B** — The API checks an access token intended for its own service.
2. **B** — An operation-level grant does not establish rights to every record.
3. **C** — A valid sign-in and a reviewer role do not expand the set of operations granted to the application.

</details>

## Interview

**Two minutes.** “A clerk can sign in and sees their name on screen, but every shipment lookup fails. Walk me through how you find the cause.” The interviewer then adds that the nightly reconciliation job fails too.

In two minutes, earn one point each for identity, intended recipient, scope and a distinct service identity.

- **Identity.** You separate the sign-in, which worked, from the API call, which did not.
- **Intended recipient.** You ask for the audience of the refused token and compare it with the API.
- **Scope.** You tell a 401 from a 403 and say what each one sends you to check.
- **A distinct service identity.** You say the nightly job needs its own identity and token, and that the API should record the job as the actor.

## Handoff

Ask the identity team to verify the configured audience using a request reference. Keep tokens out of support tickets.

A handoff gives the customer an outcome, a limitation, a next action and an owner. One version for the order team’s lead:

> “The clerk’s sign-in is working. The shipment API refused the lookups with status 401 because the order app sent a token issued for the orders service. The status code and the audience value on request reference 7f3a show this. We did not copy any token. We have not yet checked the nightly job, which uses its own identity. Please ask the identity team to confirm which audience the order app may request. The order team owns the change.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**You will configure a provider that someone else built.** Customers run their staff sign-in on a product such as Microsoft Entra ID or Okta, or on open-source software such as Keycloak. Your work is to register the app, choose its scopes and audiences, and prove that the API refuses what it should.

**You will also meet SAML.** Many companies still run single sign-on over SAML 2.0, an older XML-based standard. It carries the sign-in result in a signed document called an assertion, which also names an issuer and an audience. Keycloak supports OpenID Connect, OAuth 2.0 and SAML 2.0 side by side.

**Use a library for every check.** In Python, PyJWT’s `jwt.decode` takes the expected `audience`, `issuer` and the list of allowed `algorithms`, and accepts a `leeway`. It raises `ExpiredSignatureError`, `InvalidAudienceError` or `InvalidIssuerError`, so the failed check has a name. These are the checks from the Advanced exercise, written and reviewed by other people.

**Follow the current security advice.** Internet standards are published as numbered documents called RFCs. RFC 9700, published in January 2025, is the current security advice for OAuth 2.0.

- Apps that cannot keep a secret, such as browser and mobile apps, must use PKCE. It is recommended for all others.
- Apps should not use the older implicit flow, which returns the access token through the browser.
- The flow in which an app collects the user’s password itself must not be used.
- An access token should be limited to one API, or to a small set when one is not feasible. That is the audience check in this lesson.

OAuth 2.1, which aims to gather such rules into one document, was still a draft in December 2026. Do not tell a customer that it is a finished standard.

**Know which claim names the person.** OpenID Connect defines `sub` as an identifier that is unique within one issuer and never reassigned. Store the pair of issuer and subject as the person’s key. Microsoft’s guidance for its own platform warns developers never to use claims such as `email` or `preferred_username` to decide access, because they are not unique and an administrator or sometimes the user can set them.

**Real tokens vary.** Access tokens are kept short-lived and renewed with a **refresh token**, a credential used only to obtain new access tokens. An access token is often a JWT, typed `at+jwt` under RFC 9068 so that an API can tell it from an ID token. It can also be an opaque string that only the provider can interpret. The provider replaces its signing keys from time to time, and a good library fetches the current public ones.

**Team habits that prevent incidents.**

- The API’s test suite includes refusals: another audience, another issuer, an expired token and an ID token.
- Tokens stay out of logs, tickets and chat. The OWASP Logging Cheat Sheet lists access tokens among the data to exclude from logs.
- Browser recordings are treated as secrets. A HAR file is a recording of a browser’s network traffic, and it can hold session tokens. In 2023 an attacker who read files in Okta’s support system found such tokens and used them to take over sessions at five customers.

**Where this lesson’s version breaks.** One audience per token is the simple case, and the JWT standard allows a list. A signed token keeps working until it expires, so a leaver’s access lasts that long unless the API also checks current status. [SEC-08](../SEC-08/README.md) deals with that. When one service calls another on a person’s behalf, each hop needs its own token with its own audience.

> [!WARNING]
> Do not paste a real token into a website that offers to decode it. Decoding needs no network. Do it locally, and only with test tokens.

### A real case

In 2023 an attacker that Microsoft calls Storm-0558 gained access to customers’ email by presenting forged tokens. Microsoft’s [investigation report of 6 September 2023](https://www.microsoft.com/en-us/msrc/blog/2023/09/results-of-major-technical-investigations-for-storm-0558-key-acquisition) explains that the attacker had obtained a signing key for consumer accounts and used it to forge tokens for Outlook on the web. A consumer key should never have been accepted for business email, which is served by different signing keys.

The report gives the reason the forged tokens worked. In September 2018 Microsoft had introduced one common address that published signing keys for both consumer and business accounts. Its library checked that a signature was valid. It did not check that the key was the right kind for the account, which the report calls key scope and which is a different thing from a token’s `scope` claim. The mail system moved to the common address in 2022. In the report’s words, its developers “incorrectly assumed libraries performed complete validation”, so the missing check was never added. Microsoft has since released libraries that perform it automatically.

How the attacker got the key is less certain. The 2023 report pointed to a crash dump, a file saved when a program fails. An addendum of 12 March 2024 says Microsoft has not found a crash dump that contains the key. Its leading hypothesis remains that operational errors let the key leave the secure signing environment, and that the attacker reached it through a compromised engineering account.

Take three things from it. A valid signature proves only that a known key signed the token. Whether that issuer may speak for this user at this service is a separate check. Read what your library verifies and what it leaves to you. Keep a test like case t08 of the Advanced exercise, in which a correctly signed token from the wrong issuer is refused.

### Project task

Build a pocket identity provider. Allow 60 to 120 minutes. You need Python and nothing else. The work prepares you for [CAP-02](../CAP-02/README.md), where two roles must get different answers.

Ferrowick Tool Library, a fictional club, lends power tools to members. A loans app lets members see what they have borrowed. A catalog API holds the tools. A separate payments API holds late fees.

1. **Build the basic version.** Start from the Advanced exercise. Give the provider a function that issues access tokens for a chosen audience and scope, and give each API a `check` that expects its own audience. Write six test tokens for the catalog API: one valid, one for the payments API, one expired, one with the wrong scope, one edited after signing and one from another issuer.
   **Check.** The six tokens produce six different results, and each refusal prints a reason code and the right status. No token appears in any output or log line.
2. **Extend it with the sign-in.** Model the nine messages from step 4 as function calls, with no network. The app creates a random verifier with `secrets.token_urlsafe` and a challenge from it with `hashlib.sha256`. The provider stores the challenge and returns a one-time code. The exchange function takes the code and the verifier and returns an ID token for the app and an access token for the catalog API.
   **Check.** The exchange fails with a wrong verifier. It fails when the same code is used twice. The catalog API refuses the ID token. The app refuses an ID token whose audience is another app.
3. **Harden it.** Add a nightly job with its own identity, whose token has its own subject and a narrower scope. Add a second issuer for a separate public sign-in and make the catalog API refuse its tokens. Log every decision as a reference, a status, a reason and a subject.
   **Check.** At least twelve tests pass, and at least eight of them are refusals. A token signed correctly by the second issuer is refused at the catalog API. The nightly job appears in the log under its own name. A search of the log finds no token.

**Optional stretch.** Run Keycloak on your own machine with its [Docker guide](https://www.keycloak.org/getting-started/getting-started-docker), sign in as a test user and compare its tokens’ claims with yours. The guide uses a default admin password, so keep that instance on your own machine.

### Keep learning

- [An Illustrated Guide to OAuth and OpenID Connect](https://developer.okta.com/blog/2019/10/21/illustrated-guide-to-oauth-and-oidc) by David Neal. A picture-led walk through the same flow as step 4. Suits a Basic reader who wants a second explanation.
- [OAuth 2.0 Simplified](https://www.oauth.com/) by Aaron Parecki. Read “Protecting Apps with PKCE”, “Access Tokens” and “OpenID Connect”. It is written for people who build and configure these systems. Suits an Intermediate reader.
- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html). Read section 2 on the ID token and section 3.1.3.7 on validating it. It is the source for the app-side checks in step 4. Suits an Advanced reader.
- [PyJWT usage examples](https://pyjwt.readthedocs.io/en/stable/usage.html). Read the parts on expiry, audience, issuer and required claims, then replace your hand-written `check` with it. Suits an Intermediate reader.

## Sources

- [OWASP authentication guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authentication_Cheat_Sheet.md) describes OIDC client checks.
- [OWASP OAuth guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/OAuth2_Cheat_Sheet.md) covers PKCE and audience restriction.
- [PyJWT usage](https://github.com/jpadilla/pyjwt/blob/master/docs/usage.rst) illustrates library checks for expiry and audience.
- [RFC 6749, The OAuth 2.0 Authorization Framework](https://www.rfc-editor.org/rfc/rfc6749.html) defines the four roles, the access and refresh tokens and the authorization code flow.
- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html) defines the ID token, the `openid` scope and the validation rules for issuer, audience, expiry and nonce.
- [RFC 7519, JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519.html) defines the `iss`, `sub`, `aud`, `exp` and `iat` claims, allows a small leeway for clocks and states the rule that the current time must be before the expiry.
- [RFC 7636, Proof Key for Code Exchange](https://www.rfc-editor.org/rfc/rfc7636.html) defines the code verifier and the code challenge.
- [RFC 6750, Bearer Token Usage](https://www.rfc-editor.org/rfc/rfc6750.html) defines the `Authorization: Bearer` header and the 401 and 403 error responses.
- [RFC 9068, JWT Profile for OAuth 2.0 Access Tokens](https://www.rfc-editor.org/rfc/rfc9068.html) defines the `at+jwt` type, places the `scope` claim in an access token and lists the checks a resource server must make.
- [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html), section 2, gives the current recommendations on PKCE, the implicit flow, the password flow and audience restriction. The [OAuth 2.1 draft](https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/) was at version 18, dated 11 December 2026.
- [Results of Major Technical Investigations for Storm-0558 Key Acquisition](https://www.microsoft.com/en-us/msrc/blog/2023/09/results-of-major-technical-investigations-for-storm-0558-key-acquisition), Microsoft, 6 September 2023 with an addendum of 12 March 2024, is the source for the real case.
- [Unauthorized Access to Okta’s Support Case Management System: Root Cause and Remediation](https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause), Okta, November 2023, describes the session tokens in HAR files.
- [Keycloak](https://www.keycloak.org/) states its supported protocols. The [SAML 2.0 technical overview](https://docs.oasis-open.org/security/saml/Post2.0/sstc-saml-tech-overview-2.0.html) from OASIS describes assertions. Microsoft’s [claims validation guidance](https://learn.microsoft.com/en-us/entra/identity-platform/claims-validation) warns against using `email` to decide access.

---

[← Data classification and trust boundaries](../SEC-01/README.md) · [Security and governance](../../topics/SEC.md) · [Authorization and tenant isolation →](../SEC-03/README.md)
