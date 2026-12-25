# ENV-02 · Access requests and the first week onsite

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 2 of 6

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [DSC-02](../DSC-02/README.md), [SEC-04](../SEC-04/README.md)

**Goal.** Order every access request by dependency and lead time, then name the chain that sets the first working day.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A project starts on the day you can do useful work. **Lead time** is how long a request takes from asking to having something you can use. Some requests run side by side. Others wait for an earlier one.

Suppose you need a passport, a visa and a hotel room. The visa cannot start until the passport arrives, so asking for the passport a week late moves the whole trip by a week. The hotel can wait.

The **critical path** is the longest chain of requests that depend on each other. A one-day delay on that chain delays the start by one day. A request off the chain has **spare days**, the amount it can slip before the start moves.

A ticket can say “approved” while the login still fails. Count a request as done when you have used it for one small, harmless action.

## Scenario

Halden Grocers hires you to build a job that reads nightly sales and suggests store orders. The sponsor books your flight for day 10 and says “IT will sort out the logins.” The database holds staff names, so a data owner must approve each reader.

You ask each team how long its request takes and what it waits for. Day 0 is the day the first form goes in. All durations are fictional.

| Request | Working days | Waits for |
| --- | --- | --- |
| Confidentiality agreement | 2 | Nothing |
| Background check | 8 | Agreement |
| Company laptop | 5 | Agreement |
| Data approval | 6 | Agreement |
| Firewall rule to the database | 9 | Agreement |
| Staff account | 3 | Background check |
| Remote network access | 2 | Account and laptop |
| Read-only database role | 3 | Account and data approval |
| First test read | 1 | Network access, role and firewall rule |

```mermaid
flowchart LR
    N[Agreement 2] --> B[Background check 8]
    N --> L[Laptop 5]
    N --> D[Data approval 6]
    N --> F[Firewall rule 9]
    B --> A[Account 3]
    A --> V[Network access 2]
    L --> V
    A --> R[Database role 3]
    D --> R
    V --> T[Test read 1]
    R --> T
    F --> T
```

Four requests can start together once the agreement is done. Three branches meet at the test read.

## Worked example

Predict the start day before you read on. The firewall rule has the longest single wait, nine days, which makes it a tempting guess.

1. Give each request a finish day. Take the latest finish it waits for, then add its own lead time.
2. The agreement finishes on day 2. The background check finishes on day 10, the laptop on 7, the data approval on 8 and the firewall rule on 11.
3. The account finishes on 10 + 3 = 13. Network access needs the account and the laptop, so it finishes on 13 + 2 = 15. The database role finishes on 13 + 3 = 16.
4. The test read waits for days 15, 16 and 11. The latest is 16, so the first useful read lands on day 17.
5. Walk backward through whichever request finished last. The chain is agreement, background check, account, role, read. The firewall rule has 16 − 11 = 5 spare days.

A flight on day 10 buys seven idle days. Making one request at a time would take 39 days, the sum of all the lead times.

**What you send the sponsor** could read “First data access is day 17 if the agreement request goes in today. The background check controls that date. Please move the visit to day 17, or ask security whether the check can be shortened.”

Write each request so that the approver can decide without a meeting. This one is for the database role.

| Field | Entry |
| --- | --- |
| Who | Your named staff account. The nightly job gets its own identity later. |
| What | Read two sales views. No writes and no staff table. |
| Why | Build nightly order suggestions. The data owner’s approval is attached. |
| Until | End of the pilot, with a named person to remove it |
| Test | Read one row from each view. A read of the staff table must fail. |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-02`.

<!-- run-example -->
```python
from graphlib import CycleError, TopologicalSorter

days = dict(agreement=2, check=8, laptop=5, data=6, firewall=9,
            account=3, network=2, role=3, read=1)
waits = dict(check=["agreement"], laptop=["agreement"], data=["agreement"],
             firewall=["agreement"], account=["check"],
             network=["account", "laptop"], role=["account", "data"],
             read=["network", "role", "firewall"])

def plan(days, waits):
    finish, last = {}, {}
    for name in TopologicalSorter(waits).static_order():
        before = waits.get(name, [])
        last[name] = max(before, key=finish.get, default=None)
        finish[name] = finish.get(last[name], 0) + days[name]
    return finish, last

finish, last = plan(days, waits)
path = ["read"]
while last[path[0]]:
    path.insert(0, last[path[0]])
start_read = finish["read"] - days["read"]
assert sum(days.values()) == 39 and start_read == 16
try:  # The account form needs the network, which needs the account.
    plan(days, {**waits, "account": ["check", "network"]})
    raise SystemExit("missed a circular request")
except CycleError:
    pass
print("First useful read: day", finish["read"])
print("Path:", " > ".join(path))
print("Firewall spare days:", start_read - finish["firewall"])
```

```text
First useful read: day 17
Path: agreement > check > account > role > read
Firewall spare days: 5
```

</details>

The code also catches a circular request. If the account form opens only on the company network, and the network needs the account, neither can finish. Ask IT for another way in.

## Field case

### The badge is approved and the door stays shut

Corrin Airport wants help with late baggage alerts. Your visit starts on day 12. On day 8 the project tracker shows three green rows. You ask the coordinator to test each one.

| Request | Tracker says | Test result on day 8 |
| --- | --- | --- |
| Visitor badge | Approved | Opens the office. The baggage hall door stays locked. |
| Vendor sign-in | Approved | Still pending. The named reviewer lacks permission to grant it. |
| Network port | Approved | Works from the office subnet. The hall uses another one. |

None of the three supports the job yet. Send the badge to the hall supervisor, the sign-in to an administrator who can grant it and the port to the network team.

Plan the first week around evidence too. On the first day, repeat every access test yourself. Then watch a shift before you suggest a change. Finish with a list of what works, what is blocked and who owns each item.

**On day 11 the sign-in is still pending.** A friendly shift lead offers you his own login “just for this week.” The flight leaves tomorrow. What do you do?

<details>
<summary>Keep the visit useful without borrowing an identity</summary>

Decline the login. Audit records would show him doing your work, and he may hold permissions that nobody approved for you.

Offer the sponsor two choices. Move the visit until the sign-in passes its test, or travel for work that needs no login, such as watching two shifts and agreeing on alert rules. If a query is essential, an authorized employee can run it while you watch, provided the data owner agrees.

</details>

## Practice

### 1. Quick check

In the Halden plan the network team says the firewall rule will take 13 days, up from 9. Does the first read move? What if it takes 15?

<details>
<summary>Check your reasoning</summary>

At 13 days the rule finishes on day 15, before the role on day 16. The read stays on day 17. At 15 days the rule finishes on day 17 and the read moves to day 18. The rule had five spare days and slipped six.

</details>

### 2. Spend one favor

The sponsor will ask one team to hurry. Security could cut the background check from 8 days to 4. The network team could cut the firewall rule from 9 days to 5.

1. Predict the new first read for each choice, then recompute the finish days by hand.
2. In a scratch copy, add `print(plan({**days, "check": 4}, waits)[0]["read"])` at the end. Run it again with `"firewall": 5` in place of the check.
3. Now suppose security could cut the check to 2 days. Explain why the start improves by fewer than six days.

<details>
<summary>Check your work</summary>

The shorter check gives day 13. The shorter firewall rule leaves day 17. Spend the favor on the check.

With a 2-day check the account finishes on day 7. The role now waits for the data approval on day 8 and finishes on day 11, the same day as the firewall rule. The read lands on day 12. Six days saved move the start by five, because other branches now control it.

</details>

## Quiz

1. A role finishes on day 9 and a network rule on day 12. The first test needs both and takes one day. The rule slips by two days. When does the test finish?
   - A. Day 13, because the role had three spare days
   - B. Day 15, because the rule is the latest input
   - C. Day 24, because the waits are added together

2. A ticket for a database login shows “approved.” What is the best evidence that the request is finished?
   - A. The approver has replied to the ticket in writing
   - B. The requested end date has been entered in the tracker
   - C. The intended identity completes one small permitted read

3. A shared login would let you start today. Your own account needs three more days. Why wait?
   - A. Your actions stay traceable and limited to what was approved
   - B. A shared login always has fewer permissions than you need
   - C. A shared login would make the critical path longer

<details>
<summary>Answers and explanations</summary>

1. **B** — The rule now finishes on day 14. The test waits for the latest input and adds one day.
2. **C** — A successful action by the right identity shows that the access exists and works.
3. **A** — Borrowed identities hide who acted and can carry permissions that nobody granted to you.

</details>

## Interview

Take two minutes. A sponsor wants you onsite on Monday, and nobody has requested access. Score one point each for asking about lead times and dependencies, naming the controlling chain, defining a test for each request and offering useful work that needs no access.

**Handoff.** Give the sponsor the start date, the chain behind it, the owner of each open request and the day you will retest.

## Sources

- [Python graphlib](https://docs.python.org/3/library/graphlib.html) documents dependency ordering and the error raised when requests form a cycle.
- [AWS on third-party access](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_common-scenarios_third-party.html) describes giving a vendor access through a role so that the customer shares no credentials.
- [Microsoft Entra admin consent workflow](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-admin-consent-workflow) explains that naming someone as a reviewer does not give them permission to approve, and that requests can expire.

---

[← Choosing a deployment model](../ENV-01/README.md) · [Customer environments](../../topics/ENV.md) · [Corporate proxies and private certificates →](../ENV-03/README.md)
