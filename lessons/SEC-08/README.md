# SEC-08 · User provisioning and offboarding

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 8 of 8

**50 minutes** · Advanced · Python 3.10+ for the example · Builds on [SEC-03](../SEC-03/README.md), [INT-05](../INT-05/README.md)

**Goal.** Apply a directory change so a leaver loses access, sessions and tokens on time, while an export that fails its checks changes nothing.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is marked Advanced because it joins access rules, tokens and synchronization. Each step is still explained from the beginning. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Decide access from a person’s current role and customer, and check it again when work finishes later. [SEC-03](../SEC-03/README.md#key-idea) teaches this.
- Compare two copies of a list and say why a missing entry means something only when the list is complete. [INT-05](../INT-05/README.md#key-idea) teaches this.
- Read a short Python program that uses dictionaries, sets and a `for` loop. Chapter 5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) covers them.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Company directory.** The customer’s own list of its people, with an identifier and a status for each. New in this lesson.
- **Provisioning.** Creating and updating accounts in an application from that list. New in this lesson.
- **Offboarding.** Taking away everything a person could still use when they leave. New in this lesson.
- **SCIM.** A common standard for sending account changes from a directory to an application over the web. New in this lesson.
- **Session.** The record an application keeps after sign-in, so it knows who is making each later request. Taught in [APP-02](../APP-02/README.md).
- **Access token.** A short piece of signed data that an app shows with each request, in place of a password. It stops working when it expires. Taught in [SEC-02](../SEC-02/README.md).
- **Refresh token.** A credential that an app uses to fetch new access tokens without asking the person to sign in again. New in this lesson.
- **Reconciliation.** Comparing two stores that should agree, and repairing the differences. Taught in [INT-05](../INT-05/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A manager requests a report at 09:00, changes team at 09:05 and opens the finished report at 09:12. When should the service check access?</summary>

When she asks, and again when the report is handed over. The first check says nothing about 09:12. If this felt new, reread the [field case in SEC-03](../SEC-03/README.md#field-case). Leaving a company is the same problem with higher stakes.

</details>

<details>
<summary>2. A nightly export should list every open ticket. Tonight ticket 7 is missing. Was it closed?</summary>

You can say so only if you know the export is complete. A cut-off file is also missing tickets. If you missed this, reread the [key idea in INT-05](../INT-05/README.md#key-idea) and its scenario.

</details>

**Pick your path.** New to account management: read in order. Know sessions and tokens: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

**Provisioning** means creating and updating accounts in an application from a list the customer already keeps, called the **directory**. **Offboarding** is the other half. When someone leaves, the application must take their access away.

Think of a gym that cancels a membership. The front desk stops the card, but the person may still be inside with a locker key. To finish the job you ask them to leave and collect the key. You keep the record of what they paid.

Now suppose the membership printout comes out blank because the printer jammed. Nobody would cancel every member. Software will, unless you teach it to doubt a blank list.

So the work has two halves that pull against each other. Remove a leaver quickly and completely. Refuse to remove people when the instruction looks wrong. An application that does only the first can lock out a whole company in one night. An application that does only the second leaves the door open.

| In the gym | In the application | If you forget it |
| --- | --- | --- |
| Stop the card | Refuse new sign-ins | The leaver signs in tomorrow |
| Ask them to leave the building | End open sessions and stop tokens | The leaver keeps working on a phone that is already signed in |
| Collect the locker key | Revoke personal keys used by scripts | A script keeps running in the leaver’s name |
| Keep the payment records | Keep the history of what they did | Nobody can show who approved an order |
| Doubt a blank list | Hold a suspicious export | Everyone loses access at once |

**Why a customer cares.** Former employees with working accounts are a well-known way into a company, and auditors ask about them early. The customer will want one number from you, in minutes, and proof. The people who run the customer’s directory also want to know that one mistake on their side will not stop the business.

## Scenario

Hazel Lane Vets has 60 staff in 8 clinics. They use your app to sign prescriptions. The group’s policy says a leaver must lose all access within 15 minutes of being marked as gone.

Tomas leaves at 17:00. The directory sends changes to your app every 10 minutes. His phone is still signed in. All names and figures are fictional.

The clinic group’s IT lead owns the directory. An HR contact marks people as gone. A compliance lead cares about the prescriptions, because each one must show who signed it for years to come. You succeed when you can tell them the longest time a leaver can keep access, and when a broken export at two in the morning changes nothing.

### How it works

#### Step 1. Follow one leaver through the system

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

The diagram shows the directory, your app and Tomas’s phone. At 17:00 the directory marks Tomas as gone. At 17:10 the next sync tells your app to set his account to inactive. The app ends his sessions and revokes his refresh tokens. At 17:11 the phone sends a request with an access token it already holds, and the app accepts it until the token expires. When the phone asks for a new token, it is refused.

The surprise is the request at 17:11. An access token works like a day ticket for a train. The inspector looks at the date and never phones the office. A **refresh token** is the coupon that gets you tomorrow’s ticket. Cancel the coupon and no new tickets are issued, but today’s ticket still works until it runs out.

#### Step 2. Know the message

The message at 17:10 follows a common standard called **SCIM**, the System for Cross-domain Identity Management. It defines a user record and the web requests that change it. Setting `active` to false typically suspends the account, but each application decides exactly what happens. Ending open sessions is your job.

A typical change looks like this.

```json
{
  "schemas": ["urn:ietf:params:scim:api:messages:2.0:PatchOp"],
  "Operations": [{ "op": "replace", "path": "active", "value": false }]
}
```

The first line names the kind of message. The second says to replace one value, `active`, with false. The web address of the request names the account, by the `id` your app issued when the account was created. The directory’s own identifier travels in another field, `externalId`. The programs in this lesson look people up by the directory’s identifier, to stay short.

#### Step 3. Give every account a state

```mermaid
stateDiagram-v2
    [*] --> Active: directory creates the account
    Active --> Inactive: marked as gone
    Active --> Held: export looks wrong
    Held --> Active: list was wrong
    Held --> Inactive: a person approves
    Inactive --> Active: same person returns
    Inactive --> [*]: retention period ends
```

The diagram shows the life of one account. The directory creates it and it is active. When the person is marked as gone, it becomes inactive. When a suspicious export would remove the account, it is held, which means that it stays usable while a person decides. If the list was wrong, it is simply active again. If a person approves the removal, it becomes inactive. The same person may return later. An inactive account is finally removed when the customer’s retention period ends.

Inactive and deleted are different on purpose. An inactive account cannot do anything, and its history stays readable.

#### Step 4. Use two routes, and trust each for one thing

| Route | How it works | Good at | Weak at |
| --- | --- | --- | --- |
| Single change | The directory sends one message about one person | Speed | A lost message is never noticed |
| Nightly comparison | Your app compares all its accounts with a full export | Finding what was missed | A bad export can look like a mass departure |

The nightly comparison is reconciliation from INT-05, applied to people. Absence from the export means "left" only if the export is complete. So the app checks the export before it believes it.

```mermaid
flowchart TD
    A[Full export arrives] --> B{Empty or count wrong?}
    B -->|Yes| H[Hold and tell a person]
    B -->|No| C{More leavers than the limit?}
    C -->|Yes| H
    C -->|No| D[Deactivate the missing accounts]
    D --> E[Send HR the names removed]
```

The diagram shows two questions asked of every full export. If it is empty, or if it contains a different number of people than it claims, the app holds and tells a person. If the count is right but too many people would be removed, the app also holds. Only then does it deactivate the missing accounts, and it sends HR the names.

## Worked example

**1. List what Tomas still holds.** Blocking his next sign-in covers the first row only.

| What he holds | What to do |
| --- | --- |
| Permission to sign in | Refuse it |
| A **session**, which keeps him signed in | End it |
| A **refresh token**, which fetches new access tokens | Revoke it |
| An **access token**, which the app accepts until it expires | Keep its life short |
| A personal key, a long secret code that lets a script act as him, used by a nightly report | Revoke it and move the report to a named colleague |
| 340 prescriptions he signed | Keep them under his name |

**2. Add up the worst case.** The directory can take 10 minutes to tell you. Your app accepts an access token without asking whether the account is still active, so it works until it expires after 30 minutes. That makes 10 + 30 = 40 minutes against a limit of 15.

On the clock it looks like this. Tomas is marked as gone just after the 17:00 sync, so the news arrives at 17:10. If his phone fetched a new token at that very moment, the token lasts until 17:40.

**3. Shorten the longest part.** With 3-minute access tokens the worst case is 10 + 3 = 13 minutes if the sync runs on time. A 5-minute token would leave nothing for a slow network. For a serious action such as signing a prescription, also look up the account each time. That removes the token delay at the cost of a lookup.

| Design | Wait for the sync | Wait for the token | Worst case | Within 15? |
| --- | --- | --- | --- | --- |
| 30-minute token | 10 | 30 | 40 | No |
| 5-minute token | 10 | 5 | 15 | Exactly, with nothing to spare |
| 3-minute token | 10 | 3 | 13 | Yes |
| Look up the account on every request | 10 | 0 | 10 | Yes |

**4. Deactivate the account and keep the record.** The prescriptions must still show who signed them. The compliance lead decides how long to keep them.

**5. Decide what makes you stop.** Once a night the app compares its accounts with a full directory export. Anyone missing is treated as a leaver. Now three bad exports arrive. The example uses six accounts, `d-01` to `d-06`. Tomas is `d-01` and has already gone, so five are active.

| Export | What it would do | What the app does |
| --- | --- | --- |
| Empty | Remove everyone | Hold |
| Says 5 people, contains 2 | Remove 3 people by mistake | Hold |
| Complete, but filtered to one clinic by accident | Remove 4 people | Hold, since the limit is 2 a night |

The first two fail a simple count. The third has a correct count, so only the nightly limit catches it. When the app holds, it changes nothing and tells a person.

Then a good export arrives. It says 4 people and contains `d-02` to `d-05`. The count is right. One active account, `d-06`, is missing, and one is within the limit of two. The app deactivates `d-06` and four accounts remain active.

The limit has a gap. A bad export that hides one or two people looks like a normal night and goes through. So the app also sends HR the names it removed, and they can be reactivated.

In the program, `apply_change` handles the single message and `nightly` handles the full export. `deepcopy` saves a picture of all accounts before the bad exports, so the program can prove that nothing changed.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, dictionaries, loops and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `{f"d-0{n}": {...} for n in range(1, 7)}` | Build a dictionary with a loop. `range(1, 7)` gives 1 to 6, and the **f-string** puts each number into the key, so the keys are `d-01` to `d-06` |
| `user.update(active=False, sessions=0, tokens=0)` | Change three fields of the dictionary and leave the others alone |
| `def nightly(export, limit=2):` | `limit` is 2 unless the caller gives another number |
| `set(export["ids"])` | A **set**, a collection that holds each value once. `not present` is true when it is empty |
| `!=` | True when two values differ |
| `change["active"] is False` | True only when the value is exactly `False` |
| `[i for i, u in accounts.items() if ...]` | Take each ID with its account and keep the IDs that pass the test |
| `sum(u["active"] for u in accounts.values())` | Count the active accounts. `True` adds 1 and `False` adds 0 |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Blocking the password and stopping there | Open sessions, tokens and personal keys keep working | List everything the person holds, and test each one |
| Promising "immediately" | The sync interval and the token life add up to minutes or hours | Add the delays and state the worst case |
| Treating a missing name as a leaver without checking the export | One broken file locks out the company | Check the count, set a limit, and hold |
| Deleting the account | Past approvals lose their author, and a mistake cannot be undone | Deactivate it. Delete when the retention rule says so |
| Matching people by email address | A new employee inherits a leaver’s account | Match on the directory’s own identifier |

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

### 1. Basic · A customer with a 20-minute limit

Another customer allows 20 minutes. Its directory sends changes every 5 minutes. Your access tokens last 30 minutes, and your app revokes refresh tokens at once. Do you meet the limit? What is the longest token life that would?

<details>
<summary>Check your reasoning</summary>

No. The worst case is 5 + 30 = 35 minutes. Tokens may last at most 20 − 5 = 15 minutes, and that leaves no room for delay, so choose something shorter such as 10. Revoking the refresh token does not reach an access token already in use.

</details>

### 2. Intermediate · Close a clinic on purpose

Hazel Lane closes a clinic, and three people really do leave that day. Start from the end of the example, with `d-02` to `d-05` active.

1. Predict the result of `nightly({"totalResults": 1, "ids": ["d-02"]})`. Add it to the end of a scratch copy and check.
2. Write the message your app should send. Say who receives it, what they confirm and what happens meanwhile.
3. Apply the approved change without raising the limit for every later night. Check that one account is active at the end.

<details>
<summary>Check your work</summary>

The result is `held, 3 leavers need approval`. A useful message to the HR contact reads "Three people are missing from tonight’s list and still have access. Please confirm these names by 18:00, or tell us the list is wrong."

After the reply, run `nightly({"totalResults": 1, "ids": ["d-02"]}, limit=3)` once and leave the default at 2. `active()` then returns 1. Use the same saved export that HR checked, because a newer one could name three different people.

Three leavers keep access while you wait. If one must be out at once, have the directory send a single change, as it did for Tomas.

</details>

### 3. Advanced · Prove the 15-minute promise, including a bad day

Allow 45 to 60 minutes. Use only the Python standard library. The worked example added two delays and trusted the sync to run on time. The auditor asks two harder questions. Does the sum hold for every possible moment? What happens on a day when a sync fails?

You will test every case instead of arguing about it. Minutes are whole numbers, and time never needs a real clock.

Copy this starter code into a new file.

`skip=()` means that no sync is skipped unless the caller says so. `raise NotImplementedError` stops the program with an error until you replace that line with your own code.

```python
LIMIT = 15                          # minutes allowed after the person is marked as gone


def access_ends(leave, sync_every, token_life, issued, skip=(), check_account=False):
    """Return the minute at which the leaver's app is first refused.

    leave          minute the directory marks the person as gone, just after that minute's sync
    sync_every     minutes between syncs, which run at 0, sync_every, 2 * sync_every ...
    token_life     minutes from issue until an access token is refused
    issued         one minute at which the app fetched a token. It renews every token_life
                   until the sync, and a renewal in the sync's own minute still succeeds
    skip           sync minutes that did not run
    check_account  True if every request also looks up the account
    """
    raise NotImplementedError
```

**Build this.**

1. Write `access_ends`. Work out the minute of the first sync after the person leaves, moving on if that sync is in `skip`. Then find the last token renewal at or before that sync, and when that token expires. If every request looks up the account, access ends at the sync itself.
2. Check it by hand with two cases. Someone leaves at minute 600 with 10-minute syncs and 30-minute tokens issued at minute 10, 40, 70 and so on. Then someone leaves at minute 609 with tokens issued at minute 11, 41, 71 and so on.
3. Write `worst`, which tries every leaving minute between two syncs and every possible token rhythm, and returns the longest wait. Let it take a number of missed syncs.
4. Print the worst case for four designs, with 0, 1 and 2 missed syncs: 10-minute sync with 30-minute tokens, 10-minute sync with 3-minute tokens, 10-minute sync with an account lookup, and 5-minute sync with 3-minute tokens.
5. Decide which design you would offer Hazel Lane, and which alert it needs.

Hand in the program, its output, the design you chose and one sentence that the auditor may quote.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Replace the last function of the starter code with it.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `leave // sync_every` | Divide and drop the remainder. `609 // 10` is 60 |
| `(sync - issued) % token_life` | The remainder after dividing. Here it is the number of minutes since the last renewal |
| `while sync in skip:` | Repeat the indented lines for as long as the condition is true |
| `sync += sync_every` | Add to `sync` and keep the result in `sync` |
| `{first + n * sync_every for n in range(missed)}` | A set of the sync minutes that were missed. `range(2)` gives 0 and 1 |
| `max(longest, end - leave)` | The larger of the two numbers |
| `{name:<24}` and `{w:>3}` | Inside an f-string, pad the text to 24 characters on the right, or the number to 3 on the left, so that columns line up |
| `'ok  ' if w <= LIMIT else 'late'` | One word or the other, depending on the condition |
| `print(name, *(... for w in waits))` | The star hands over the pieces one at a time, so they print side by side |

```python
def access_ends(leave, sync_every, token_life, issued, skip=(), check_account=False):
    sync = (leave // sync_every + 1) * sync_every        # the first sync after leaving
    while sync in skip:
        sync += sync_every
    if check_account:
        return sync                                      # the lookup sees the inactive account
    last_renewal = sync - (sync - issued) % token_life   # the last renewal at or before the sync
    return last_renewal + token_life


def worst(sync_every, token_life, missed=0, check_account=False):
    """Try every leaving minute and every token rhythm. Return the longest wait."""
    longest = 0
    for leave in range(600, 600 + sync_every):
        first = (leave // sync_every + 1) * sync_every
        skip = {first + n * sync_every for n in range(missed)}
        for issued in range(token_life):
            end = access_ends(leave, sync_every, token_life, issued, skip, check_account)
            longest = max(longest, end - leave)
    return longest


assert access_ends(600, 10, 30, issued=10) == 640        # 10 minutes to the sync, then 30
assert access_ends(609, 10, 30, issued=11) == 611        # a lucky leaver: 2 minutes
designs = [("sync 10, token 30", 10, 30, False), ("sync 10, token 3", 10, 3, False),
           ("sync 10, account lookup", 10, 30, True), ("sync 5, token 3", 5, 3, False)]
for name, sync, life, lookup in designs:
    waits = [worst(sync, life, missed, lookup) for missed in (0, 1, 2)]
    print(f"{name:<24}", *(f"{w:>3} {'ok  ' if w <= LIMIT else 'late'}" for w in waits))
```

```text
sync 10, token 30         40 late  50 late  60 late
sync 10, token 3          13 ok    23 late  33 late
sync 10, account lookup   10 ok    20 late  30 late
sync 5, token 3            8 ok    13 ok    18 late
```

The three numbers on each line are the worst cases in minutes with 0, 1 and 2 missed syncs.

- **The first column confirms the sums from the lesson.** 10 + 30 = 40, 10 + 3 = 13, and 10 with a lookup.
- **A lucky leaver hides the problem.** The person who leaves at minute 609 is out after 2 minutes. A single test on a good day would have reported 2 and missed the 40.
- **One missed sync breaks both 10-minute designs.** 13 becomes 23, and the lookup’s 10 becomes 20. A lookup is only as fresh as the last sync that reached you.
- **The 5-minute sync survives one missed run.** 5 + 5 + 3 = 13. Two missed runs give 18, which is too long.

Many answers can be defended. A strong one offers the 5-minute sync with 3-minute tokens, adds the account lookup for signing a prescription, and raises an alert as soon as one sync is missed, because the next miss breaks the promise. It also names a manual route, in which the IT lead deactivates one person in your app directly.

A sentence for the auditor: "A leaver loses access within 8 minutes when the sync runs on time and within 13 if one run is missed. A missed run alerts our support team." Check that your sentence states its condition. "Within 8 minutes" alone is a promise you will break.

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

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**What a real directory sends.** Directory services such as Microsoft Entra ID can send SCIM messages to your application. You build the receiving side. Expect these details.

| Detail | What to expect | What to do |
| --- | --- | --- |
| Leaving comes in stages | Microsoft documents that a disabled or removed user is first sent as an update with `active` set to false. A permanent deletion in its directory, 30 days after the first one, is sent as a delete request | Support both. Decide with the customer what a delete request does to history that must be kept |
| Repeated messages | The same change can arrive twice | Make the second one harmless |
| Long lists | A query may return one page at a time, and `totalResults` counts all matches, not the page | Read every page before you compare anything |
| Groups | Roles often follow membership in directory groups | Map groups to roles in one reviewed table, and give an unknown group nothing |
| Timing | The interval belongs to the directory’s side and differs between products | Ask for it, measure it and put the measured value in your sum |

**A brake on the sender’s side too.** Microsoft Entra offers a setting that stops a sync when more deletions arrive than a chosen threshold and waits for an administrator to allow or reject them. Turn it on where it exists, and keep your own limit as well. The two protect against different mistakes.

**Closing the token gap.** Teams choose between three approaches, and often combine them.

| Approach | How it works | Cost |
| --- | --- | --- |
| Short tokens | The token expires within minutes | More renewals |
| Account lookup | The app checks the current status for serious actions | One lookup for each such request |
| Shared signals | The identity provider sends an event, such as "session revoked", as soon as something changes | Both sides must support it |

The third has an open standard. The OpenID Foundation approved the Shared Signals Framework and CAEP, the profile that defines events such as a revoked session, as final specifications in 2025. Support differs between products, so ask before you plan around it.

**Accounts that no directory knows.** Every application collects them: the administrator created on the first day, a contractor invited by email, a shared mailbox, a service identity ([SEC-04](../SEC-04/README.md)). The nightly comparison should list accounts with no directory entry as well as directory entries with no account. Each needs a named owner and a review date.

**Where this lesson’s version breaks.**

- **People change jobs more often than they leave.** A person who moves from the clinic to finance needs the old role removed as well as the new one added. Test the change of role as carefully as the departure.
- **The leaver owns things.** Scheduled reports, shared folders and approval steps stop working when their owner is deactivated. Hand them over first, or the pressure to switch the account back on will be hard to resist.
- **Some departures are urgent.** When someone is dismissed for misconduct, 13 minutes may be too long. Agree on a direct route that takes effect at once, and rehearse it.

### A real case

In February 2024 two United States cybersecurity bodies, CISA and MS-ISAC, published [advisory AA24-046A](https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-046a). It describes an intrusion at a state government organization, which the advisory does not name. Documents with information about its computers and users had been offered on a criminal marketplace.

The way in was the administrator account of a former employee. The account had not been disabled when the person left, and the intruder probably found its password in an unrelated data leak. The account opened the organization’s remote access service. It could reach two servers, and the password of a second, more powerful administrator was stored on one of them. Neither administrator account required a second proof of identity at sign-in.

The investigators found no sign that the intruder moved on into the organization’s cloud systems. The response included disabling the former employee’s account, changing the second password and removing administrator rights that were not needed. The advisory recommends a continuous process that removes the accounts of people who leave, and regular reviews of administrator accounts.

Take three things from this. Nobody had switched the account off, and it still worked for a stranger. A nightly comparison between the directory and the staff list is dull work, and it is the kind of check that names such an account. And offboarding covers more than one application, so ask the customer who holds the list of every system a person can reach.

### Project task

Build the receiving side of provisioning for a fictional tool library called Windrush Tools, with the safeguards from this lesson. Allow 90 to 120 minutes. You need Python and the SQLite that ships with it. The work prepares you for [CAP-02](../CAP-02/README.md), where an answer depends on what each person may see today.

1. **Build the basic version.** Create tables for users, sessions, personal keys and loan approvals. Use the directory’s identifier as the primary key of users, and give each user a role and an email address. Write a function that takes an identifier and the SCIM message shown in step 2 of How it works. The identifier is a separate argument, because the message does not contain it. Deactivation ends sessions, revokes keys, removes the role and keeps the approvals.
   **Check.** After one message the user is inactive with no sessions, no keys and an unchanged number of approvals. Sending the same message again changes nothing. A message for an unknown identifier is refused with a clear reason, and every table is the same before and after.
2. **Extend it with a nightly comparison.** Read a saved export in the format of the worked example, with `totalResults` and `ids`. Check its count and apply a limit. When too many people would leave, hold the night and save a digest of that exact file with the names. ([OPS-02](../OPS-02/README.md) introduces digests.) An approval names the digest and is marked as used once it has been applied. An empty or short export can never be approved, because its list is wrong.
   **Check.** Compare all your tables before and after. An empty export, a short one and one with too many leavers leave users, sessions, keys and approvals unchanged. An approval for one export does not release a different one. The approved export goes through once. Reactivate the same people, send the same file again, and it is held.
3. **Harden it with evidence.** Add a returning employee and a new employee who receives a leaver’s old email address. If your table requires unique addresses, free the old one first. Write an audit line for every change, with a reason and no email address. Then run a timed test with a made-up leaver, using a clock you control.
   **Check.** The returning person gets their old approvals back and no old role. The new person has an account of their own with no approvals. Your timed test prints the longest wait and compares it with a limit you set.

### Keep learning

- [How application provisioning works in Microsoft Entra ID](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/how-provisioning-works). Read the parts on cycles and on deprovisioning to see the messages your app will receive. Suits an Intermediate reader.
- [RFC 7644, the SCIM protocol](https://www.rfc-editor.org/rfc/rfc7644.html). Read section 3.5.2 on changing a record and 3.4.2 on queries. Suits an Advanced reader.
- [RFC 9865](https://www.rfc-editor.org/rfc/rfc9865.html). A 2025 update to SCIM that adds another way to read long lists page by page. Suits an Advanced reader.
- [OpenID CAEP 1.0](https://openid.net/specs/openid-caep-1_0-final.html). Read the "Session Revoked" event and its example. Suits an Advanced reader.
- [Continuous access evaluation](https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-continuous-access-evaluation). How one large provider tells its services that an account was disabled. Suits an Advanced reader.

## Sources

- [RFC 7643](https://www.rfc-editor.org/rfc/rfc7643.html) defines the SCIM user record. It leaves the exact meaning of `active` to the application, makes `externalId` optional and leaves its uniqueness to the client.
- [RFC 7644](https://www.rfc-editor.org/rfc/rfc7644.html) defines `totalResults` as the matches for a query, so a wrong filter still gives a consistent count.
- [RFC 7009](https://www.rfc-editor.org/rfc/rfc7009.html#section-3) explains why a self-contained access token is hard to revoke at once and offers short lifetimes as one answer.
- [Microsoft Entra accidental deletion prevention](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/accidental-deletions) shows a real limit that holds a sync until an administrator allows or rejects it.
- [Microsoft’s SCIM guide](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups) shows `externalId` matched to a mail nickname and warns that the value may not be unique.
- [How application provisioning works](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/how-provisioning-works) documents when a disable or a delete request is sent.
- [CISA and MS-ISAC advisory AA24-046A](https://www.cisa.gov/news-events/cybersecurity-advisories/aa24-046a), 15 February 2024, is the source for the real case.
- [OpenID Foundation, Three Shared Signals Final Specifications Approved](https://openid.net/three-shared-signals-final-specifications-approved/), September 2025, confirms the status of the Shared Signals Framework and CAEP.

The 15-minute policy, the nightly limit and the export format are teaching examples.

---

[← Software supply chain evidence](../SEC-07/README.md) · [Security and governance](../../topics/SEC.md) · [Choose another topic →](../../README.md#learn-by-topic)
