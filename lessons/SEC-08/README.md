# SEC-08 · User provisioning and offboarding

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 8 of 8

**35 minutes** · Intermediate · Python 3.10+ for the example · Builds on [SEC-03](../SEC-03/README.md), [INT-05](../INT-05/README.md)

**Goal.** Apply a directory change so a leaver loses access, sessions and tokens on time, while an export that fails its checks changes nothing.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

**Provisioning** means creating and updating accounts in an application from a list the customer already keeps, called the **directory**. **Offboarding** is the other half. When someone leaves, the application must take their access away.

Think of a gym that cancels a membership. The front desk stops the card, but the person may still be inside with a locker key. To finish the job you ask them to leave and collect the key. You keep the record of what they paid.

Now suppose the membership printout comes out blank because the printer jammed. Nobody would cancel every member. Software will, unless you teach it to doubt a blank list.

## Scenario

Hazel Lane Vets has 60 staff in 8 clinics. They use your app to sign prescriptions. The group’s policy says a leaver must lose all access within 15 minutes of being marked as gone.

Tomas leaves at 17:00. The directory sends changes to your app every 10 minutes. His phone is still signed in. All names and figures are fictional.

```mermaid
sequenceDiagram
    participant D as Directory
    participant A as Your app
    participant P as Phone of Tomas
    D->>D: 17:00 Tomas marked as gone
    D->>A: 17:10 Set active to false
    A->>A: End sessions and revoke refresh tokens
    P->>A: 17:11 Request with old access token
    A-->>P: Accepted until the token expires
    P->>A: Ask for a new token
    A-->>P: Refused
```

The message at 17:10 follows a common standard called **SCIM**, the System for Cross-domain Identity Management. It defines a user record and the web requests that change it. Setting `active` to false typically suspends the account, but each application decides exactly what happens. Ending open sessions is your job.

## Worked example

1. **List what Tomas still holds.** Blocking his next sign-in covers the first row only.

| What he holds | What to do |
| --- | --- |
| Permission to sign in | Refuse it |
| A **session**, which keeps him signed in | End it |
| A **refresh token**, which fetches new access tokens | Revoke it |
| An **access token**, which the app accepts until it expires | Keep its life short |
| A personal key used by a nightly report | Revoke it and move the report to a named colleague |
| 340 prescriptions he signed | Keep them under his name |

2. **Add up the worst case.** The directory can take 10 minutes to tell you. Your app accepts an access token without asking whether the account is still active, so it works until it expires after 30 minutes. That makes 10 + 30 = 40 minutes against a limit of 15.
3. **Shorten the longest part.** With 3-minute access tokens the worst case is 10 + 3 = 13 minutes if the sync runs on time. A 5-minute token would leave nothing for a slow network. For a serious action such as signing a prescription, also look up the account each time. That removes the token delay at the cost of a lookup.
4. **Deactivate the account and keep the record.** The prescriptions must still show who signed them. The compliance lead decides how long to keep them.
5. **Decide what makes you stop.** Once a night the app compares its accounts with a full directory export. Anyone missing is treated as a leaver. Now three bad exports arrive.

| Export | What it would do | What the app does |
| --- | --- | --- |
| Empty | Remove everyone | Hold |
| Says 5 people, contains 2 | Remove 3 people by mistake | Hold |
| Complete, but filtered to one clinic by accident | Remove 4 people | Hold, since the limit is 2 a night |

The first two fail a simple count. The third has a correct count, so only the nightly limit catches it. When the app holds, it changes nothing and tells a person.

The limit has a gap. A bad export that hides one or two people looks like a normal night and goes through. So the app also sends HR the names it removed, and they can be reactivated.

The program uses six accounts. One change removes Tomas, who is `d-01`. Then come the three bad exports and a good one.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-08`.

<!-- run-example -->
```python
from copy import deepcopy

accounts = {f"d-0{n}": {"active": True, "sessions": 2, "tokens": 1, "signed": 340}
            for n in range(1, 7)}

def deactivate(user):
    user.update(active=False, sessions=0, tokens=0)  # signed records stay

def apply_change(change):
    if change["active"] is False:
        deactivate(accounts[change["externalId"]])

def nightly(export, limit=2):
    present = set(export["ids"])
    if not present or len(present) != export["totalResults"]:
        return "held, export incomplete"
    leavers = [i for i, u in accounts.items() if u["active"] and i not in present]
    if len(leavers) > limit:
        return f"held, {len(leavers)} leavers need approval"
    for i in leavers:
        deactivate(accounts[i])
    return f"applied, leavers removed: {len(leavers)}"

def active():
    return sum(u["active"] for u in accounts.values())

apply_change({"externalId": "d-01", "active": False})
assert accounts["d-01"] == {"active": False, "sessions": 0, "tokens": 0, "signed": 340}
print("after Tomas:", active(), "active")

bad = {"empty": {"totalResults": 0, "ids": []},
       "cut short": {"totalResults": 5, "ids": ["d-02", "d-03"]},
       "one clinic": {"totalResults": 1, "ids": ["d-02"]}}
before = deepcopy(accounts)
for name, export in bad.items():
    print(f"{name}: {nightly(export)}")
    assert accounts == before  # Nothing changed.

good = {"totalResults": 4, "ids": ["d-02", "d-03", "d-04", "d-05"]}
print("good:", nightly(good), "->", active(), "active")
assert accounts["d-06"]["sessions"] == 0
```

```text
after Tomas: 5 active
empty: held, export incomplete
cut short: held, export incomplete
one clinic: held, 4 leavers need approval
good: applied, leavers removed: 1 -> 4 active
```

</details>

## Field case

### A new cook inherits a former manager’s approvals

Marlow Catering uses your app to approve purchases. Ines Park could approve orders up to £5,000. She left in January, and her account was deactivated on time. It kept her 212 past approvals.

In April Ivan Park joins as a cook and gets the free address `i.park@marlow.example`. Your app finds an account with that address and switches it back on. Now Ivan can approve £5,000, and the history says he approved 212 orders before he was hired.

The directory knows Ines as `d-118` and Ivan as `d-204`. Only the address is the same.

An email address can be handed to someone else. Match on an identifier that is never reused. SCIM offers an optional field, `externalId`, for the directory’s own identifier. The standard does not guarantee unique values, and some setups fill it from a mail name. Ask Marlow which field feeds it and whether values are ever reused.

You switch the old account off and free its address for Ivan’s new account, which gets only the role his group allows. Marlow reviews anything approved since he joined.

**Then Ines returns in June as a trainer.** The directory switches `d-118` back on. Ivan still uses the old address. What should your app do?

<details>
<summary>Separate the person from the permissions</summary>

Reopen the account for `d-118`, because it is the same person and the 212 approvals are hers. Take her new email address from the directory. Ivan’s account does not change.

Give her only what her current group allows. A trainer may not approve orders, so the £5,000 limit must not return. Old sessions and tokens stay dead. To check, ask her to approve a £1 test order. It should be refused.

</details>

## Practice

### 1. Quick check

Another customer allows 20 minutes. Its directory sends changes every 5 minutes. Your access tokens last 30 minutes, and your app revokes refresh tokens at once. Do you meet the limit? What is the longest token life that would?

<details>
<summary>Check your reasoning</summary>

No. The worst case is 5 + 30 = 35 minutes. Tokens may last at most 20 − 5 = 15 minutes, and that leaves no room for delay, so choose something shorter such as 10. Revoking the refresh token does not reach an access token already in use.

</details>

### 2. Close a clinic on purpose

Hazel Lane closes a clinic, and three people really do leave that day. Start from the end of the example, with `d-02` to `d-05` active.

1. Predict the result of `nightly({"totalResults": 1, "ids": ["d-02"]})`. Add it to the end of a scratch copy and check.
2. Write the message your app should send. Say who receives it, what they confirm and what happens meanwhile.
3. Apply the approved change without raising the limit for every later night. Check that one account is active at the end.

<details>
<summary>Check your work</summary>

The result is `held, 3 leavers need approval`. A useful message to the HR contact reads “Three people are missing from tonight’s list and still have access. Please confirm these names by 18:00, or tell us the list is wrong.”

After the reply, run `nightly({"totalResults": 1, "ids": ["d-02"]}, limit=3)` once and leave the default at 2. `active()` then returns 1. Use the same saved export that HR checked, because a newer one could name three different people.

Three leavers keep access while you wait. If one must be out at once, have the directory send a single change, as it did for Tomas.

</details>

## Quiz

1. An account is set to inactive at 17:10. The leaver’s phone holds an access token that the app accepts without checking for revocation. It expires at 17:35. When does access really end?
   - A. At 17:10, because the account is inactive
   - B. At the next nightly comparison with the directory
   - C. At 17:35, when the token expires

2. A full export says it contains 60 people and lists 12. What should the app do?
   - A. Keep every account as it is and alert a named person
   - B. Deactivate the 48 missing people, as the directory decides
   - C. Deactivate missing people up to the nightly limit

3. A new employee receives an email address that belonged to someone who left. How should the app avoid giving them the old account?
   - A. Search by the email address, then reset its password
   - B. Search by the directory’s own ID, then create a new account
   - C. Search by the full name, then ask the new employee to confirm

<details>
<summary>Answers and explanations</summary>

1. **C** — Turning off the account stops new sign-ins and new tokens. The token already issued works until it expires.
2. **A** — The count proves the list is incomplete, so a missing name means nothing.
3. **B** — Email addresses can be reused. A stable identifier finds no match, which shows that this is a different person.

</details>

## Interview

**Three minutes.** A customer’s auditor asks how fast a leaver loses access. Then the interviewer says last night’s directory export was empty. Score one point for each.

- Add up the delays and give a worst case in minutes.
- Name sessions and tokens as well as sign-in.
- Explain why an empty or short export changes nothing.
- Offer evidence from a timed test with a made-up leaver.

## Handoff

Tell Hazel Lane that a leaver should lose access within 13 minutes when the sync runs on time, and attach a timed test. A night with more than two leavers waits for a person, so the HR contact needs a deputy. The clinic group’s IT lead owns the directory. Your team owns the alert when a sync is late or held.

## Sources

- [RFC 7643](https://www.rfc-editor.org/rfc/rfc7643.html) defines the SCIM user record. It leaves the exact meaning of `active` to the application, makes `externalId` optional and leaves its uniqueness to the client.
- [RFC 7644](https://www.rfc-editor.org/rfc/rfc7644.html) defines `totalResults` as the matches for a query, so a wrong filter still gives a consistent count.
- [RFC 7009](https://www.rfc-editor.org/rfc/rfc7009.html#section-3) explains why a self-contained access token is hard to revoke at once and offers short lifetimes as one answer.
- [Microsoft Entra accidental deletion prevention](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/accidental-deletions) shows a real limit that holds a sync until an administrator allows or rejects it.
- [Microsoft’s SCIM guide](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups) shows `externalId` matched to a mail nickname and warns that the value may not be unique.

The 15-minute policy, the nightly limit and the export format are teaching examples.

---

[← Software supply chain evidence](../SEC-07/README.md) · [Security and governance](../../topics/SEC.md) · [Choose another topic →](../../README.md#learn-by-topic)
