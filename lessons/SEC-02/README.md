# SEC-02 · Authentication, SSO and delegation

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 2 of 8

**35 minutes** · Intermediate · Python 3.10+ · Builds on [INT-01](../INT-01/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Distinguish a sign-in problem from an access problem by checking who issued a token, who should accept it and what it permits.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

An identity provider is the service that verifies someone’s identity. A token is a credential a system can check. Its audience names the intended recipient. Its scope describes the permitted operations.

A university recognizes a student’s campus login. A library app might receive permission to read that student’s loans. The same grant cannot be used to change a course registration because it targets a different service and operation.

Separate three questions. Who signed in? Which application can call which service on that person's behalf? Which records can that person access today? The first belongs to authentication. The second concerns delegated access. The last depends on current business permissions. A read permission for the orders service is still too broad to determine whether a particular order belongs to the signed-in user's store.

## Scenario

A clerk signs in through the company portal. The order screen opens, but the shipment API refuses a lookup. The clerk assumes login is broken. Decide which component should verify identity and which should grant access.

### Trace two different checks

**Single sign-on** lets applications rely on an existing identity provider session. OpenID Connect (OIDC) describes how an application verifies the user’s identity. OAuth allows an application to receive limited access to another service.

```mermaid
sequenceDiagram
    participant U as Clerk
    participant C as Order app
    participant P as Identity provider
    participant S as Shipment API
    U->>C: Open order
    C->>P: Start authorization through browser
    P-->>C: Return code via browser
    C->>P: Exchange code with PKCE verifier
    P-->>C: ID token and scoped access token
    C->>S: Access token for shipment reads
```

1. The app uses a maintained OIDC library. It checks the ID token for this client and binds the login to the initiating session. Proof Key for Code Exchange (PKCE) lets the app prove it started the exchange when it redeems the code.
2. The API accepts an access token intended for the shipment service. Check the granted scope and then the clerk’s rights to this order.
3. A nightly reconciliation service uses a workload identity, an account for a program with its own permissions. Record the service as the actor for those jobs.

## Worked example

At second 100, consider a token for `shipments` that allows `read` and expires at second 101. All three checks pass. Keep the same permission and expiry but change the audience to `orders`. The shipment API must refuse that token because it was issued for another service. Restore the correct audience and set expiry to 100. Access now fails because the cutoff has arrived.

Save the Python example as `claims.py` and run `python3 claims.py`. These fictional records illustrate policy **after** a trusted verifier authenticates issuer, signature and token type. Never accept client-provided dictionaries as proof. This example assumes a single audience and uses a fixed time of 100 seconds.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-02`.

<!-- run-example -->
```python
def may_read(audience, expiry, scopes):
    return audience == "shipments" and 100 < expiry and "read" in scopes

assert may_read("shipments", 101, {"read"})
assert not may_read("orders", 101, {"read"})
assert not may_read("shipments", 99, {"read"})
assert not may_read("shipments", 101, {"write"})
print("at expiry:", may_read("shipments", 100, {"read"}))
```
```text
at expiry: False
```

</details>

## Field case

### Payroll sign-in works but delegated access expires

An accountant uses company sign-in to open an expense app. The app needs to read receipts from a separate API. At 11:00 the screen still shows the accountant’s name, yet a background refresh fails. Walk through the evidence before recommending a new login.

| Evidence at 11:00 | Meaning |
| --- | --- |
| App session valid until 16:00 | The app still recognizes the accountant |
| Receipts access token expired at 10:55 | That grant can no longer authorize API reads |
| User still assigned to cost center C2 | The application can consider C2 receipts after credential checks |

Single sign-on lets multiple applications rely on an identity provider. Delegation lets an application perform specific work on someone's behalf. These lifetimes can differ. Use the approved identity library to renew access when allowed. If user interaction is required, explain why and preserve the expense draft. Never send the app's sign-in token as a replacement API credential.

**Try the next request.** The library obtains a valid token for the receipts API with `receipts.read`. The user selects Approve on a C2 receipt. The API requires `receipts.approve` and an assigned reviewer. What should happen?

<details>
<summary>Separate the two decisions</summary>

The read grant cannot approve anything, even in C2. Keep the item pending. Route it to an authorized reviewer through the normal approval process. Repeatedly refreshing the same read grant cannot add the missing permission. Record a reason code without logging credentials.

</details>

## Practice

### 1. Quick check

The shipment API receives a token intended for the shipment service, with read access, exactly at expiry. Does this exercise allow the lookup?

<details>
<summary>Check your reasoning</summary>

No. Its clock must be strictly earlier than expiry. In this example a timestamp equal to 100 has already reached the cutoff.

</details>

### 2. Hands-on task

Isolate three reasons a shipment read can fail. Allow eight minutes.

1. On paper, make a table with columns for audience, expiry, scope and predicted result. Predict `may_read("orders", 210, {"read"})` at time 100.
2. Change the audience to `"shipments"`. Keep that audience and try two independent variations, first expiry 99 with read access, then expiry 210 with only write access.
3. Add `print(may_read("orders", 210, {"read"}))` to `claims.py` and repeat for the three variations. Run `python3 claims.py` and compare the four results with your predictions. Name the change the app should request from the provider for the original failure. Keep real credentials out of the exercise.

<details>
<summary>Check your diagnosis</summary>

The audience is wrong. Request a properly scoped shipment token through the provider. Another successful login could return the same wrong audience. Never forward an ID token as a substitute.

The order token fails. The shipment token with read access and expiry 210 passes. Moving expiry to 99 fails, and granting only write access also fails under this policy.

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

In two minutes, earn one point each for identity, intended recipient, scope and a distinct service identity.

**Handoff.** Ask the identity team to verify the configured audience using a request reference. Keep tokens out of support tickets.

## Sources

- [OWASP authentication guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authentication_Cheat_Sheet.md) describes OIDC client checks.
- [OWASP OAuth guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/OAuth2_Cheat_Sheet.md) covers PKCE and audience restriction.
- [PyJWT usage](https://github.com/jpadilla/pyjwt/blob/master/docs/usage.rst) illustrates library checks for expiry and audience.

---

[← Data classification and trust boundaries](../SEC-01/README.md) · [Security and governance](../../topics/SEC.md) · [Authorization and tenant isolation →](../SEC-03/README.md)
