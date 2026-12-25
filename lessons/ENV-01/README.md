# ENV-01 · Choosing a deployment model

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 1 of 6

**30 minutes** · Intermediate · Python 3.10+ for the example · Builds on [SYS-02](../SYS-02/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Match a deployment model to a customer’s fixed limits and name who patches, monitors and pays for it.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **deployment model** says where the software runs and who operates each part of it. Start with the limits the customer cannot change. Then check who has the time and access to fix a fault.

Think about a broken boiler. In a hotel you call reception. In a rented flat you call the landlord and wait in. In your own house you pay a plumber. In a remote cabin you also carry the part up the hill. Each step brings more control and more work.

| Model | Where it runs | What usually surprises people |
| --- | --- | --- |
| **Shared cloud** | The vendor’s account, with many customers kept separate | Customer data sits in a system the vendor controls |
| **Customer account** | The customer’s own cloud account | The customer’s quotas, policies and approvals now apply to you |
| **On-premises** | Hardware in the customer’s building | Someone there must patch servers and replace disks |
| **Disconnected** | A network with no outside link | A person carries every update in and every diagnostic out |

## Scenario

Brenner Valley Water wants your leak alert software. It reads hourly meter data with household addresses. By policy, a vendor may see version numbers and error codes. Household records must stay in systems the utility controls.

Two people run its cloud account and small server room. They can give this product 12 hours a month. A critical security fix must be installed within 14 days. All figures here are fictional.

```mermaid
flowchart TD
    A{May the vendor hold the records?} -->|Yes| B[Consider shared cloud]
    A -->|No| C{Customer runs a cloud account?}
    C -->|Yes| D[Consider customer account]
    C -->|No| E{Outside link allowed?}
    E -->|Yes| F[Consider on-premises]
    E -->|No| G[Consider disconnected]
```

If the vendor may not hold the records, look for a customer cloud account, then for a permitted outside link. The answer is only a first candidate. Test it against staff time and fix time.

## Worked example

1. Write the limits as tests. Records stay with the customer. A critical fix is installed within 14 days. Customer staff spend at most 12 hours a month.
2. Estimate each model with the people who would do the work.

| Model | Records held by | Days to install a fix | Customer hours a month |
| --- | --- | --- | --- |
| Shared cloud | Vendor | 1 | 1 |
| Customer account | Customer | 5 | 8 |
| On-premises | Customer | 21 | 30 |
| Disconnected | Customer | 45 | 40 |

3. Test every row. Shared cloud is fastest but breaks the records rule. On-premises and disconnected miss both other limits. Only the customer account passes all three.
4. Trace the five days.

```mermaid
sequenceDiagram
    participant V as Vendor release team
    participant C as Utility change lead
    participant A as Customer account
    V->>C: Day 1 fix built and sent
    C->>C: Days 2 to 4 review
    C->>A: Day 5 approve and install
    A-->>V: Version number and status only
```

The build takes one day, the review three and the install one. The utility does the review and the install, so the vendor controls only one of the five days. The reply carries no household data.

5. Name an owner for every job. A blank row becomes an argument at 02:00.

| Job | Owner in the customer account |
| --- | --- |
| Physical hosts and buildings | Cloud provider |
| Operating system on virtual machines | Utility cloud team |
| Leak alert application and its libraries | Vendor supplies, utility approves and installs |
| Alerts on application errors | Vendor, using approved status codes |
| Alerts on the account and its costs | Utility cloud team |
| Cloud bill | Utility |

Some vendors split the product into two parts. A **control plane** handles settings and coordination in the vendor’s account. A **data plane** processes the records in the customer’s account. Ask exactly which fields travel between the two.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-01`.

<!-- run-example -->
```python
models = {
    "shared cloud": ("vendor", 1, 1),
    "customer account": ("customer", 5, 8),
    "on-premises": ("customer", 21, 30),
    "disconnected": ("customer", 45, 40),
}

def problems(model, fix_limit=14, hour_limit=12):
    records, fix_days, hours = model
    found = []
    if records != "customer":
        found.append("records leave")
    if fix_days > fix_limit:
        found.append("fix too slow")
    if hours > hour_limit:
        found.append("too few staff hours")
    return found

def fits(**limits):
    return [name for name, m in models.items() if not problems(m, **limits)]

assert fits() == ["customer account"]
assert fits(fix_limit=4) == []
for name, model in models.items():
    print(f"{name}: {', '.join(problems(model)) or 'fits'}")
```

```text
shared cloud: records leave
customer account: fits
on-premises: fix too slow, too few staff hours
disconnected: fix too slow, too few staff hours
```

</details>

## Field case

### A blood bank says it must be on-premises

Tarn Blood Service asks for on-premises software to track donated units. Buying and installing two servers would take ten weeks. The service already runs a cloud account that could be ready in two. Before arguing for either, ask to read the rule behind the request.

> “Donor records stay in systems administered by our own staff.”

The sentence never mentions a building, so the existing cloud account might satisfy it. Bring the wording and a diagram to the service’s data protection lead. She decides with the legal team what the policy means and which laws apply.

She confirms that the account qualifies if vendor engineers have no standing access. **Standing access** is access that stays switched on between jobs. On paper the plan saves eight weeks.

**Then a ward manager adds a constraint.** Winter storms cut the site’s internet for up to eight hours. Staff must still issue blood during an outage. Does the customer account still work?

<details>
<summary>Split the work by what must survive</summary>

Not by itself. Issuing a unit has to run inside the building. Reports and planning can wait. One defensible design keeps a small issuing service on-premises, with the stock and safety data it needs to issue a unit. It queues new records during an outage and copies them to the customer account when the link returns.

State the cost too. There are two places to patch and records to reconcile after each outage. The ten-week hardware wait is back for the issuing part. Rehearse by disconnecting the link and issuing a test unit.

</details>

## Practice

### 1. Quick check

The utility chooses the customer account and runs the product on virtual machines. A serious flaw appears in the operating system on those machines. A colleague says the cloud provider will patch it. Who needs to act?

<details>
<summary>Check your reasoning</summary>

The utility cloud team, according to the owner table. The provider looks after the hosts underneath the virtual machines. The vendor should confirm that the product runs on the patched version.

</details>

### 2. Tighten one limit

After an audit, the utility cuts the fix limit from 14 days to 4.

1. Predict which models pass. In a scratch copy, add `print(fits(fix_limit=4))` and check.
2. Look at the sequence diagram. Find a change that brings the customer account back under the limit without moving any records.
3. Write two sentences to the utility that state the trade-off and who must agree.

<details>
<summary>Check your work</summary>

The list is empty. Shared cloud still breaks the records rule, and the customer account needs five days.

The three-day review is the largest part. If the utility agrees in advance to a one-day review for critical fixes, the total becomes 1 + 1 + 1 = 3 days. A sample note reads “We can meet four days if your change lead approves a one-day review for critical fixes. You keep the right to refuse any single fix.”

A common mistake is to pick the closest model and stay quiet about the miss.

</details>

## Quiz

1. A customer’s rule says records must stay in systems its staff administer. It already runs a cloud account. What should you do first?
   - A. Order servers, since the rule rules out any cloud
   - B. Offer shared cloud with a separate database for them
   - C. Ask the policy owner whether that account qualifies

2. A critical fix takes one day to build, six days for customer approval and two days to install. The limit is seven days. Which change alone meets it?
   - A. Cutting the approval from six days to four
   - B. Cutting the install from two days to one
   - C. Cutting the build from one day to half a day

3. Vendor software runs on virtual machines in the customer’s cloud account. Who patches the guest operating system unless a contract says otherwise?
   - A. The cloud provider, because it owns the hardware
   - B. The customer, because the guest system is theirs to manage
   - C. The vendor, because its application runs there

<details>
<summary>Answers and explanations</summary>

1. **C** — The rule is about who administers the system. The policy owner can say whether the existing account meets it.
2. **A** — The total is nine days. Two days off approval gives 1 + 4 + 2 = 7. The other changes leave eight and eight and a half.
3. **B** — On virtual machines the provider secures the layers underneath and the customer manages the guest system.

</details>

## Interview

Take two minutes. A customer says “It has to be on-premises.” Score one point each for asking what the rule protects, testing fix time and staff hours, naming an owner for patches and alerts, and saying what you would do if no model fits.

**Handoff.** Give the customer the limits table, the owner table and the one limit most likely to change. Name the person who can change it.

## Sources

- [AWS shared responsibility model](https://aws.amazon.com/compliance/shared-responsibility-model/) states that AWS runs the host layer and that customers patch the guest operating system on their virtual machines.
- [Databricks architecture on AWS](https://docs.databricks.com/aws/en/getting-started/high-level-architecture) shows a real product with a vendor control plane and a classic compute plane in the customer’s account.
- [NIST glossary on air gaps](https://csrc.nist.gov/glossary/term/air_gap) defines a separation with no physical connection, where data crosses only by hand under human control.

---

[Customer environments](../../topics/ENV.md) · [Access requests and the first week onsite →](../ENV-02/README.md)
