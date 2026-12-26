# ENV-01 · Choosing a deployment model

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 1 of 6

**45 minutes** · Intermediate · Python 3.10+ for the example · Builds on [SYS-02](../SYS-02/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Match a deployment model to a customer’s fixed limits and name who patches, monitors and pays for it.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every customer, person and number here is fictional, apart from the public case and the products and links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Say who can see a piece of data after it moves to another company. [SEC-01](../SEC-01/README.md#key-idea) teaches this.
- Explain why work that must survive a crash is saved before anyone says "done". [SYS-02](../SYS-02/README.md#key-idea) teaches this.
- Say in one sentence what the cloud is. [What is the cloud?](https://www.cloudflare.com/learning/cloud/what-is-the-cloud/) at Cloudflare’s Learning Center is a short free primer.
- Run a short Python program, if you want to try the example. [ENG-02](../ENG-02/README.md) covers the Python you need.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Deployment model.** The answer to two questions about a piece of software: where does it run, and who looks after each part? New in this lesson.
- **On-premises.** Running on computers in the customer’s own building. People often shorten it to "on-prem". New in this lesson.
- **Air gap.** A deliberate break between a network and the outside world. Data crosses it only when a person carries it over. New in this lesson.
- **Virtual machine.** A computer made of software. One large physical computer can run many of them, each with its own operating system. New in this lesson.
- **Standing access.** Permission to get in that stays switched on between jobs. New in this lesson.
- **Trust boundary.** A point where control over information changes hands. Taught in [SEC-01](../SEC-01/README.md).
- **Patch.** A small update that fixes a fault, often a security fault.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A shop’s records move from its own database to a vendor’s monitoring tool. What changes, even if both run in the same city?</summary>

The readers change. The vendor’s staff can now see a copy, under the vendor’s rules, so the records crossed a trust boundary. The city tells you nothing about who can read them. If that felt unfamiliar, reread the [key idea in SEC-01](../SEC-01/README.md#key-idea).

</details>

<details>
<summary>2. A service saves a job to disk, replies "accepted" and does the slow part later. The link to the outside drops for an hour. What happens to the job?</summary>

It waits on disk and runs when the link returns. It was saved somewhere that survives, so nothing is lost. This lesson uses the same idea to keep a site working through an outage. If it was new, reread the [key idea in SYS-02](../SYS-02/README.md#key-idea).

</details>

**Pick your path.** New to customer environments: read in order. Know what on-premises and a customer cloud account are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **deployment model** says where the software runs and who operates each part of it. Start with the limits the customer cannot change. Then check who has the time and access to fix a fault.

Think about a broken boiler. In a hotel you call reception. In a rented flat you call the landlord and wait in. In your own house you pay a plumber. In a remote cabin you also carry the part up the hill. Each step brings more control and more work.

Software has the same four homes.

| Home | Model | Where it runs | What usually surprises people |
| --- | --- | --- | --- |
| Hotel | **Shared cloud** | The vendor’s account, with many customers kept separate | Customer data sits in a system the vendor controls |
| Rented flat | **Customer account** | The customer’s own account with a cloud provider | The customer’s quotas, policies and approvals now apply to you |
| Own house | **On-premises** | Hardware in the customer’s building | Someone there must patch servers and replace disks |
| Remote cabin | **Disconnected** | A network with no outside link, also called air-gapped | A person carries every update in and every diagnostic out |

A **vendor** is the company that makes the software. That is you. A **cloud provider** is the company that rents out computers, such as Amazon or Microsoft. In the customer account model there are three parties: the vendor writes the software, the customer owns the account and the provider owns the building it runs in.

Two questions pick the model, and people tend to ask only the first.

1. **Where may the data be?** This comes from a policy, a contract or a law.
2. **Who will do the work?** Somebody installs each fix, answers each alert at night and pays each bill.

**Why a customer cares.** A model that satisfies the data rule and ignores the work fails slowly. The software goes in, nobody has time to patch it, and a year later it runs a version with a known hole. A model that ignores the data rule fails on the day the security team reads the design. You want one that passes both tests, written down, with a name beside every job.

> [!TIP]
> When a customer says "it has to be on-premises", ask to read the sentence behind it. People often repeat a rule in words that are stricter, or looser, than the rule itself.

## Scenario

Brenner Valley Water wants your leak alert software. It reads hourly meter data with household addresses. By policy, a vendor may see version numbers and error codes. Household records must stay in systems the utility controls.

Two people run its cloud account and small server room. They can give this product 12 hours a month. A critical security fix must be installed within 14 days. The operations manager puts it like this: "Tell us where it should run, and tell us what my two people will be doing at two in the morning."

You succeed when you can recommend one model, show why the others fail and hand over a table with an owner for every job.

### How it works

You get to a recommendation in five steps.

| Step | What you do | What you end up with |
| --- | --- | --- |
| 1 | Collect the limits that cannot move | A short list, each with the person who set it |
| 2 | Rewrite each limit as a test that passes or fails | Tests with a number or a yes or no |
| 3 | Follow the questions in the diagram | One candidate model |
| 4 | Test every model against every limit | A table that shows why each one passes or fails |
| 5 | Name an owner for every job | An owner table with no blank rows |

**Step 1 separates limits from preferences.** "Records stay in systems we control" is a limit, because a policy says so. "We would rather not manage servers" is a preference. Write both down and mark which is which. A limit has an owner who can explain it and, sometimes, change it.

**Step 2 makes limits testable.** "Fixes must be quick" cannot fail. "A critical fix is installed within 14 days" can.

**Step 3 gives you somewhere to start.**

```mermaid
flowchart TD
    A{May the vendor hold the records} -->|Yes| B[Consider shared cloud]
    A -->|No| C{Customer runs a cloud account}
    C -->|Yes| D[Consider customer account]
    C -->|No| E{Outside link allowed}
    E -->|Yes| F[Consider on-premises]
    E -->|No| G[Consider disconnected]
```

The diagram asks up to three questions. If the vendor may hold the records, consider shared cloud. If not, look for a cloud account the customer already runs, and consider that. If there is none, ask whether the site may have a link to the outside. With a link, consider on-premises. Without one, consider disconnected. The answer is only a first candidate, because the diagram asks nothing about people.

**Step 4 brings the people in.** Estimate how long a fix takes to reach the running system and how many hours the customer’s staff spend each month. Ask the people who would do the work. Their guess beats yours.

**Step 5 prevents the 02:00 argument.** Moving software from one home to another moves jobs between people. This table shows who usually holds each one.

| Job | Shared cloud | Customer account | On-premises or disconnected |
| --- | --- | --- | --- |
| Building, power, physical machines | Vendor’s cloud provider | Customer’s cloud provider | Customer |
| Operating system on virtual machines | Vendor | Customer | Customer |
| Approving and installing a new version | Vendor | Customer, or vendor by agreement | Customer |
| Writing the fix | Vendor | Vendor | Vendor |
| Bill for computers | Vendor, inside the price | Customer | Customer |

Read one row across and watch the owner change. Only "writing the fix" stays put. Notice the second row too. A **virtual machine** has an operating system of its own, called the guest. The cloud provider patches the physical host underneath it. The guest belongs to whoever rents the virtual machine.

> [!NOTE]
> This table shows the usual split. The contract decides the real one. Some customers pay the vendor to operate software inside the customer’s account, and then several rows move.

## Worked example

Before you read on, predict which of the four models survives all three limits.

1. **Write the limits as tests.** Records stay with the customer. A critical fix is installed within 14 days. Customer staff spend at most 12 hours a month.
2. **Estimate each model** with the people who would do the work.

| Model | Records held by | Days to install a fix | Customer hours a month |
| --- | --- | ---: | ---: |
| Shared cloud | Vendor | 1 | 1 |
| Customer account | Customer | 5 | 8 |
| On-premises | Customer | 21 | 30 |
| Disconnected | Customer | 45 | 40 |

The utility’s cloud lead explains her 8 hours. She expects 3 for reviewing and installing releases, 3 for patching the operating system and 2 for watching alerts and costs. A number with its parts can be checked later. A bare 8 cannot.

3. **Test every row.** Take one model at a time and ask all three questions, even after the first failure.

| Model | Records stay with the customer | Fix within 14 days | At most 12 hours | Result |
| --- | --- | --- | --- | --- |
| Shared cloud | No | Yes, 1 | Yes, 1 | Fails on records |
| Customer account | Yes | Yes, 5 | Yes, 8 | Fits |
| On-premises | Yes | No, 21 | No, 30 | Fails on both others |
| Disconnected | Yes | No, 45 | No, 40 | Fails on both others |

Shared cloud is the fastest and needs the least work, and it breaks the one rule nobody in the room can change. On-premises feels the safest to many customers. Here it would leave a known hole open for 21 days, because two people cannot keep up. Only the customer account passes all three.

4. **Trace the five days.** A total hides where the time goes.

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

The diagram shows three parties. On day 1 the vendor builds the fix and sends it to the utility’s change lead. On days 2 to 4 she reviews it. On day 5 she approves it and installs it in the customer account. The account then reports a version number and a status to the vendor. The vendor controls one of the five days. The reply carries no household data.

5. **Name an owner for every job.** A blank row becomes an argument at 02:00.

| Job | Owner in the customer account |
| --- | --- |
| Physical hosts and buildings | Cloud provider |
| Operating system on virtual machines | Utility cloud team |
| Leak alert application and its libraries | Vendor supplies, utility approves and installs |
| Alerts on application errors | Vendor, using approved status codes |
| Alerts on the account and its costs | Utility cloud team |
| Cloud bill | Utility |

6. **Write the decision on one page.** This is what a good one looks like. Copy the shape.

| Field | Filled-in example |
| --- | --- |
| Recommendation | Run the leak alert software in the utility’s existing cloud account |
| Fixed limits | Household records stay in systems the utility controls (policy, data protection lead). Critical fix within 14 days (security lead). 12 staff hours a month (operations manager) |
| Why it fits | Records never leave the account. A fix takes about 5 days. The cloud lead estimates 8 hours |
| Why the others fail | Shared cloud: the vendor would hold records. On-premises: 21 days and 30 hours. Disconnected: 45 days and 40 hours |
| What leaves the account | Version number and status code. Nothing else |
| Weakest point | Three of the five days are one person’s review. If she is away, the fix waits |
| Look again when | The policy changes, staff hours change, or a fix takes more than 10 days |
| Agreed by | Data protection lead, security lead, operations manager, with dates |

**The usual compromise.** Some vendors split the product into two parts. A **control plane** handles settings and coordination in the vendor’s account. A **data plane** processes the records in the customer’s account. Picture a taxi company. The office takes bookings and assigns cars, and the conversation in the back seat stays in the car.

```mermaid
flowchart LR
    subgraph Vendor account
        CP[Control plane]
    end
    subgraph Customer account
        DP[Data plane]
        DB[Household records]
    end
    CP -->|settings and new versions| DP
    DP -->|version and status code| CP
    DB --> DP
```

The diagram has two areas. The vendor account holds the control plane. The customer account holds the data plane and the household records. Settings and new versions travel from the vendor to the customer. A version and a status code travel back. The records feed the data plane and never cross. The two arrows between the areas are the trust boundary, so ask exactly which fields travel on each one.

#### The new Python in this example

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, loops, lists and dictionaries. These are the additions.

| Code | What it means |
| --- | --- |
| `def problems(model, fix_limit=14, hour_limit=12):` | A function with two default values. Leave a limit out and the function uses the number shown |
| `records, fix_days, hours = model` | Split the three values of one model and name each part |
| `def fits(**limits):` | Collect any named values the caller gives, such as `fix_limit=4`, in a dictionary called `limits` |
| `problems(m, **limits)` | Pass those same named values on |
| `models.items()` | Each model’s name together with its three values |
| `[name for name, m in ... if not problems(m, **limits)]` | A list of the names whose list of problems is empty. Python treats an empty list as false |
| `f"{name}: ..."` | Text with values filled in where the braces are |
| `', '.join(found) or 'fits'` | Join the problems with commas. If there are none, use the word `fits` |

<details>
<summary>View the Python example and expected output</summary>

The program repeats step 3 with the same twelve values and names every limit a model breaks. From the repository root, run `python3 tools/example.py ENV-01`. On Windows, run `py -3 tools/example.py ENV-01`.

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Hearing "on-premises" and quoting for servers | You spend ten weeks buying hardware that the policy never asked for | Ask to read the rule. Take its wording to the person who owns it |
| Checking only where the data sits | The design passes the security review and nobody has hours to patch it | Test fix time and staff hours in the same table |
| Assuming the cloud provider patches everything in the cloud | The guest operating system stays unpatched, and each side thinks the other did it | Write one owner beside every job in the owner table |
| Sending "just some logs" to the vendor for support | A log line with an address breaks the records rule | List the fields that may leave. Refuse everything else |
| Picking the model that misses by a little and staying quiet | The miss is found in an audit instead of a meeting | Say which limit fails, by how much, and who could change it |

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

### 1. Basic · Who patches the virtual machine?

The utility chooses the customer account and runs the product on virtual machines. A serious flaw appears in the operating system on those machines. A colleague says the cloud provider will patch it. Who needs to act?

<details>
<summary>Check your reasoning</summary>

The utility cloud team, according to the owner table. The provider looks after the hosts underneath the virtual machines. The vendor should confirm that the product runs on the patched version.

</details>

### 2. Intermediate · Tighten one limit

After an audit, the utility cuts the fix limit from 14 days to 4.

1. Predict which models pass. To check, copy the Python example into a file named `models.py` in an empty folder and add `print(fits(fix_limit=4))` as the last line. Run `python3 models.py`, or `py -3 models.py` on Windows.
2. Look at the sequence diagram. Find a change that brings the customer account back under the limit without moving any records.
3. Write two sentences to the utility that state the trade-off and who must agree.

<details>
<summary>Check your work</summary>

The list is empty. Shared cloud still breaks the records rule, and the customer account needs five days.

The three-day review is the largest part. If the utility agrees in advance to a one-day review for critical fixes, the total becomes 1 + 1 + 1 = 3 days. A sample note reads “We can meet four days if your change lead approves a one-day review for critical fixes. You keep the right to refuse any single fix.”

A common mistake is to pick the closest model and stay quiet about the miss.

</details>

### 3. Advanced · Place each part on its own

Allow 45 to 60 minutes. Use only the Python standard library.

So far the whole product lived in one place. Real products have parts with different needs. Skerry Sound Ferries wants ticketing software with three parts.

| Part | Holds passenger records | Must keep working when the pier loses its internet link |
| --- | --- | --- |
| Gate check, which scans tickets as people board | Yes | Yes |
| Sales reports, which the office reads weekly | Yes | No |
| Release status, which shows the version installed | No | No |

Each part can go in one of three places.

| Place | Run by | Works during an outage | Days to install a fix | Staff hours a month to run the place | Extra hours for each part in it |
| --- | --- | --- | ---: | ---: | ---: |
| Shared cloud | Vendor | No | 1 | 0 | 1 |
| Customer account | Ferry company | No | 5 | 2 | 2 |
| On-premises | Ferry company | Yes | 9 | 5 | 6 |

The hours to run a place are paid once, if any part uses it. The limits are these. Passenger records stay in systems the ferry company runs. The gate check works through an outage. Every fix is installed within 10 days. Staff spend at most 16 hours a month in total.

1. Work out by hand the monthly hours for putting all three parts on-premises, and say whether it fits.
2. Write a program that tries all 27 ways to place three parts in three places. Print the plans that meet every limit, cheapest first, with their hours.
3. Run it again three times, changing one limit each time: a fix within 7 days, no outage rule, and 20 hours instead of 16.
4. Hand in the output and a four-sentence recommendation. Name the limit that costs the most staff time, and say what you would ask for if the fix limit really became 7 days.

Three pieces of Python make step 2 short.

| Code | What it gives you |
| --- | --- |
| `from itertools import product`, then `product(places, repeat=3)` | Every way to pick a place three times, once for each part. With three places that is 3 × 3 × 3 = 27 |
| `dict(zip(parts, choice))` | A dictionary that pairs the first part with the first place, the second with the second, and so on |
| `set(places_used)` | The places with repeats removed, so you add the cost of running each place once |

<details>
<summary>Compare with a worked solution</summary>

All three on-premises cost 5 + 6 + 6 + 6 = 23 hours. That is over 16, so it fails even though it meets every other limit.

```python
from itertools import product

PLACES = {
    "shared cloud":     dict(vendor=True,  outage=False, fix=1, base=0, each=1),
    "customer account": dict(vendor=False, outage=False, fix=5, base=2, each=2),
    "on-premises":      dict(vendor=False, outage=True,  fix=9, base=5, each=6),
}
PARTS = {
    "gate check":     dict(records=True,  offline=True),
    "sales reports":  dict(records=True,  offline=False),
    "release status": dict(records=False, offline=False),
}

def hours(plan):
    used = plan.values()
    return sum(PLACES[p]["each"] for p in used) + sum(PLACES[p]["base"] for p in set(used))

def broken(plan, fix_limit=10, hour_limit=16, offline=True):
    found = []
    for part, place in plan.items():
        need, have = PARTS[part], PLACES[place]
        if need["records"] and have["vendor"]:
            found.append(f"{part}: records leave")
        if offline and need["offline"] and not have["outage"]:
            found.append(f"{part}: stops in an outage")
        if have["fix"] > fix_limit:
            found.append(f"{part}: fix too slow")
    if hours(plan) > hour_limit:
        found.append(f"{hours(plan)} hours is over {hour_limit}")
    return found

def fits(**limits):
    plans = [dict(zip(PARTS, choice)) for choice in product(PLACES, repeat=len(PARTS))]
    return sorted((p for p in plans if not broken(p, **limits)), key=hours)

for label, limits in [("as written", {}), ("fix in 7 days", {"fix_limit": 7}),
                      ("no outage rule", {"offline": False}), ("20 hours", {"hour_limit": 20})]:
    good = fits(**limits)
    print(f"{label}: {len(good)} fit")
    for plan in good:
        print("  ", hours(plan), "h", " | ".join(plan.values()))
```

It prints this. Each plan lists the gate check, the sales reports and the release status in that order. Plans that tie on hours could come out in another order in your version.

```text
as written: 1 fit
   16 h on-premises | customer account | shared cloud
fix in 7 days: 0 fit
no outage rule: 4 fit
   7 h customer account | customer account | shared cloud
   8 h customer account | customer account | customer account
   16 h customer account | on-premises | shared cloud
   16 h on-premises | customer account | shared cloud
20 hours: 3 fit
   16 h on-premises | customer account | shared cloud
   17 h on-premises | customer account | customer account
   18 h on-premises | on-premises | shared cloud
```

Check the winning plan by hand. On-premises costs 5 + 6 = 11, the customer account 2 + 2 = 4 and shared cloud 0 + 1 = 1. The total is 16.

The outage rule is the expensive one. Without it the best plan costs 7 hours, so keeping the gate open through an outage costs 9 hours a month. That is a fact for the operations manager, who may still say it is worth paying.

With a 7-day limit nothing fits, because the gate check must be on-premises and a fix takes 9 days there. Ask for a faster approval for critical fixes at the gate, or for the 10-day limit to stay for that part alone. A reviewer looks for the price of each limit, for plans that sit exactly on a limit and for an honest "nothing fits". The plan that fits uses all 16 hours, so one bad month breaks it. Say so.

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

A strong answer starts with a question and ends with a table. "May I read the policy? I want to know if it is about the building, or about who can reach the records. Then I’ll test each option against your fix deadline and your team’s hours." If nothing fits, say which limit is closest and who could change it.

## Handoff

Give the customer the limits table, the owner table and the one limit most likely to change. Name the person who can change it.

For Brenner Valley Water that note could read: "We recommend your existing cloud account. A critical fix takes about five days, and three of those are your review. Your team patches the operating system and we supply the application. The limit most likely to move is the 12 hours a month, which your operations manager sets. Please confirm the owner table by Friday."

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

Product pages use their own words for these models. This table translates them. Each product was checked against its documentation on 25 December 2026.

| You will hear | What it means here | A product that documents it |
| --- | --- | --- |
| SaaS (software as a service), usually multi-tenant | Shared cloud. Customers share one running system | Most web products you sign up for |
| Single-tenant SaaS | The vendor still runs it, with a separate copy for each customer | GitLab Dedicated, hosted by GitLab in a cloud region the customer picks |
| Bring your own cloud, or BYOC | Customer account, with a vendor control plane | Redpanda, a data streaming product whose data plane runs in the customer’s private network |
| Self-managed, or self-hosted | The customer runs it, in its cloud account or its building | GitLab Self-Managed |
| Air-gapped | Disconnected | Zarf is a free, open source tool that packs software for such networks |

**Split products still need an outside line.** In Redpanda’s design an agent, a small helper program inside the customer’s account, stays in contact with the vendor’s control plane and pulls its instructions from it. The documentation says the customer’s clusters, the groups of machines that hold the data, stay available if that connection is lost. Ask any vendor the same question, including your own company: what still works when the control plane cannot be reached, and for how long?

**Vendor access becomes a process.** GitLab says its engineers have no direct access to Dedicated customer environments. In an emergency they request access through an approval process and take a temporary role. That is the opposite of standing access, and many customers will ask you for the same. [ENV-02](../ENV-02/README.md) shows how to write such a request.

**Every model you support has a price for you.** A vendor that offers all four builds, tests and supports four ways to install. A single customer’s "small exception" can become a product your team maintains for years. Before you agree to a new model, ask your own product team who will test releases on it.

The simple version in this lesson breaks in three places.

- **Hours are not flat.** Eight hours a month is an average. The month with an upgrade might take 25.
- **Limits conflict across teams.** Security wants a fix in days. The change team allows changes on Thursdays. Put both in the table before you promise a number.
- **Laws and contracts add rules you cannot read alone.** Where data may be stored can be a legal question. Bring the customer’s legal or compliance team the diagram of what moves where. They decide.

### A real case

On 2 March 2021 Microsoft [released emergency updates](https://techcommunity.microsoft.com/blog/exchange/released-march-2021-exchange-server-security-updates/2175901) for its Exchange email server, because attackers were already using the flaws. The flaws affected Exchange Server 2013, 2016 and 2019, the versions that customers run themselves. Exchange Online, the version Microsoft runs, was not affected. So one vendor had two groups of customers that day. One group had nothing to install. In the other, each organization had to find its servers, check the version and install the fix itself.

The fix also needed the right starting point. The first updates fitted only the more recent releases of each version, so a site that had fallen behind had an upgrade to do first. Microsoft later added updates for older releases, and a one-click tool to reduce the risk for customers who could not update straight away. On 25 March it [reported](https://www.microsoft.com/en-us/security/blog/2021/03/25/analyzing-attacks-taking-advantage-of-the-exchange-server-vulnerabilities/) that more than 92% of the known Exchange addresses worldwide were patched or had the mitigation. It also warned that some servers were broken into before they were patched, so owners had to look for signs of an intruder as well.

Take two things from it. "Days to install a fix" is a real number that depends on the customer’s people, and it matters most on a bad day. And customers who still kept one Exchange server on their own site while using the online service had to patch that server too. A split design has a patching job on each side.

### Project task

Build a tiny split product on your own computer and prove what crosses the boundary. Allow 60 to 120 minutes. You need Python and nothing else. Keep it in a folder of its own.

Yarrowdale Allotments, a fictional gardening club, reads a water meter on each plot. The file has the plot holder’s name, the plot and a reading. The club’s rule is that a vendor may see a site code, a version, a status code and a count.

Save this as `vendor.py`. It plays the vendor’s account: a tiny web server that adds each message it receives to a file.

```python
from http.server import BaseHTTPRequestHandler, HTTPServer

class Vendor(BaseHTTPRequestHandler):
    def do_POST(self):                      # runs once for each message
        size = int(self.headers["Content-Length"])
        body = self.rfile.read(size).decode("utf-8")
        with open("received.txt", "a", encoding="utf-8") as store:
            store.write(body + "\n")
        self.send_response(200)             # tell the sender it arrived
        self.end_headers()

HTTPServer(("127.0.0.1", 8071), Vendor).serve_forever()
```

The address `127.0.0.1` means this computer only. Start the server in one terminal with `python3 vendor.py`, or `py -3 vendor.py` on Windows, and stop it with Ctrl+C. Work in a second terminal. To send text from Python, use `urllib.request.urlopen("http://127.0.0.1:8071/", data=text.encode("utf-8"), timeout=5)`. It raises an `OSError` when the server is down. `json.dumps(message)` turns a dictionary into one line of text, and `json.loads(line)` turns it back.

1. **Build the basic version.** Write `club.py`, which reads `meters.csv`, counts the valid readings and sends one status message. Include one row with a broken reading. Do not name the file `site.py`, because Python has a module of its own called `site` and your test in step 3 would import that one.
   **Check.** The vendor’s file holds one message with a site code, a version, a status such as `E_BAD_ROW` and a count. Search it for any plot holder’s name. There are no matches.
2. **Extend it.** Give every message an ID with `str(uuid.uuid4())` from Python’s `uuid` module, and make the vendor ignore an ID it has already stored. Save unsent messages to a file on the club’s side, and send them first on the next run. To test it, delete `received.txt` and run `club.py` once with the vendor server running. Stop the server and run `club.py` twice. Copy the file of unsent messages. Start the server and run `club.py` again.
   **Check.** Meter readings are processed while the vendor is down. Afterward the vendor has four messages: one from before the outage, two saved during it and one from the last run. Put the copied file back and run once more. Only the new run’s message is added, so there are five.
3. **Harden it.** Add a check just before sending. It allows only the agreed field names, the club’s own site code and version, known status codes and a whole number for the count. Write a test that tries to send a field called `name`, a second that hides a name inside the status text and a third that hides one in the site code.
   **Check.** All three attempts are refused before anything leaves. A normal message still goes through. Finish with a one-page decision in the format above, including who owns each part.

The data plane and offline queue you build here prepare you for [CAP-04](../CAP-04/README.md), where a customer runs your release without you in the room.

### Keep learning

- [Shared responsibility in the cloud](https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility) from Microsoft. Read the diagram that compares on-premises with three cloud service types. Suits a Basic reader.
- [The NIST definition of cloud computing](https://csrc.nist.gov/pubs/sp/800/145/final). A short official document that defines service and deployment models. Read it to see where "private cloud" and "hybrid cloud" come from. Suits an Intermediate reader.
- [Silo, pool and bridge models](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/silo-pool-and-bridge-models.html) in the AWS SaaS Lens. One page on how much customers of a shared product really share. Suits an Intermediate reader.
- [BYOC architecture](https://docs.redpanda.com/cloud-data-platform/get-started/byoc-arch/) in the Redpanda documentation. Trace each arrow between the two planes and list what crosses. Suits an Advanced reader.
- [What is Zarf?](https://docs.zarf.dev/) A free tool to try when a customer has no outside link. Read it before [ENV-06](../ENV-06/README.md). Suits an Advanced reader.

## Sources

- [AWS shared responsibility model](https://aws.amazon.com/compliance/shared-responsibility-model/) states that AWS runs the host layer and that customers patch the guest operating system on their virtual machines.
- [Databricks architecture on AWS](https://docs.databricks.com/aws/en/getting-started/high-level-architecture) shows a real product with a vendor control plane and a classic compute plane in the customer’s account.
- [NIST glossary on air gaps](https://csrc.nist.gov/glossary/term/air_gap) defines a separation with no physical connection, where data crosses only by hand under human control.
- [GitLab Dedicated](https://docs.gitlab.com/subscriptions/gitlab_dedicated/) documents a single-tenant service and how GitLab engineers get approved, temporary access.
- [Microsoft’s Exchange resource center, March 2021](https://www.microsoft.com/en-us/msrc/blog/2021/03/multiple-security-updates-released-for-exchange-server) lists the affected versions and says customers with a mixed setup must patch the server on their own site.
- Microsoft’s [release post of 2 March 2021](https://techcommunity.microsoft.com/blog/exchange/released-march-2021-exchange-server-security-updates/2175901) and its [report of 25 March 2021](https://www.microsoft.com/en-us/security/blog/2021/03/25/analyzing-attacks-taking-advantage-of-the-exchange-server-vulnerabilities/) support the real case, including the later updates and the 92% figure.

---

[Customer environments](../../topics/ENV.md) · [Access requests and the first week onsite →](../ENV-02/README.md)
