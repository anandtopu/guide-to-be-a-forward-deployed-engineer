# SEC-02 · Authentication, SSO and delegation

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 35 minutes · Python 3.10+** · Builds on [INT-01](../INT-01/README.md) and [SEC-01](../SEC-01/README.md).

## Scenario

A clerk signs in through the company portal. The order screen opens, but the shipment API refuses a lookup. The clerk assumes login is broken. Decide which component should verify identity and which should grant access.

## Trace two different checks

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

1. The app uses a maintained OIDC library. It checks the ID token for this client and binds the login to the initiating session. PKCE ties the code exchange to a verifier supplied by the client.
2. The API accepts an access token intended for the shipment service. Check the granted scope and then the clerk’s rights to this order.
3. A nightly reconciliation service uses its own workload identity and permissions. Record the service as the actor for those jobs.

## Test policy decisions

Save as `claims.py` and run `python3 claims.py`. These fictional records illustrate policy **after** a trusted verifier authenticates issuer, signature and token type. Never accept client-provided dictionaries as proof. This example assumes a single audience and uses a fixed time of 100 seconds.

Run the example from the guide root with `python3 tools/example.py SEC-02`.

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

## Practice

Take eight minutes. A valid access token for orders carries `read` and expires at 210. The shipment lookup fails. Write down which check fails and the next appropriate action.

<details>
<summary>Check your diagnosis</summary>

The audience is wrong. Request a properly scoped shipment token through the provider. Another successful login could return the same wrong audience. Never forward an ID token as a substitute.

</details>

## Interview

In two minutes, earn one point each for identity, intended recipient, scope and a distinct service identity.

**Handoff.** Ask the identity team to verify the configured audience using a request reference. Keep tokens out of support tickets.

## Sources

- [OWASP authentication guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authentication_Cheat_Sheet.md) describes OIDC client checks.
- [OWASP OAuth guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/OAuth2_Cheat_Sheet.md) covers PKCE and audience restriction.
- [PyJWT usage](https://github.com/jpadilla/pyjwt/blob/master/docs/usage.rst) illustrates library checks for expiry and audience.
