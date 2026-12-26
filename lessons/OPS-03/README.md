# OPS-03 · Cloud, private networks and infrastructure as code

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 3 of 10

**45 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-03](../SYS-03/README.md), [SEC-04](../SEC-04/README.md)

**Goal.** Review a proposed network change for both unintended exposure and lost access to required services.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no cloud account and you will spend no money. The core lesson uses paper and a few lines of Python. Every company, address and plan here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Follow a web request through DNS, TCP, TLS and HTTP, and say which stage a refused or timed-out connection belongs to. [SYS-03](../SYS-03/README.md#key-idea) teaches this.
- Explain what a service identity is and what least privilege means. [SEC-04](../SEC-04/README.md#key-idea) uses both, and [SEC-02](../SEC-02/README.md) introduces service identity.
- Read a Python set and the result of subtracting one set from another. Section 5.4 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html#sets) is enough.
- Helpful: know what a port and a listener are from [OPS-01](../OPS-01/README.md#how-it-works).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Cloud.** Computers, storage and networks that you rent from a provider and control through its website or its programming interface, instead of buying and housing them yourself. New in this lesson.
- **Private network.** A network whose addresses work only inside it. Machines on the public internet cannot connect to those addresses directly. New in this lesson.
- **Subnet.** A named slice of a private network’s addresses, used to group machines that should follow the same rules. New in this lesson.
- **Address range.** A block of neighboring network addresses written in a short form such as `10.20.3.0/24`. New in this lesson.
- **Infrastructure as code.** Keeping the description of your servers, networks and rules in text files under version control, and letting a tool make the real environment match. New in this lesson.
- **Plan.** The tool’s preview of what it would create, change and delete. Nothing changes until someone applies it. New in this lesson.
- **Drift.** A difference between what the files describe and what really exists, usually because someone changed the environment by hand. New in this lesson.
- **Service identity.** An account that belongs to a program, so a system can tell which program is calling it. Taught in [SEC-02](../SEC-02/README.md).

**Ready check**

<details>
<summary>1. A reporting program resolves the database’s hostname, then its TCP connection to port 5432 times out. Which stage failed, and what would you check?</summary>

The TCP stage failed. DNS worked, and nothing after TCP was attempted. SYS-03 says to check the route, the allowed port and the listener. If the stages were hazy, reread the [key idea in SYS-03](../SYS-03/README.md#key-idea).

</details>

<details>
<summary>2. A worker can open a connection to an API. Is that enough for it to read every customer’s data?</summary>

No. A connection only shows the API can be reached. The API still has to check the worker’s service identity and give it only the permissions its job needs. That is least privilege, from the [key idea in SEC-04](../SEC-04/README.md#key-idea).

</details>

**Pick your path.** New to cloud networks: read in order. Know what a subnet, an address range and a plan are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A network rule describes who may connect to which destination and on which port. A plan previews proposed infrastructure changes before anything is changed. To review a plan, ask two questions: which paths does it open, and which working paths does it remove?

An office visitor needs directions to reception. Unlocking the records room gives them more access than they asked for. Closing the staff entrance at the same time would interrupt people who are already working. A review must catch both mistakes.

Keep three things distinct when you read infrastructure code.

| Thing | What it is | Where it lives |
| --- | --- | --- |
| **Configuration** | What the team wants to exist | Text files in version control |
| **State** | The tool’s record of which real resources it manages | A file the tool maintains |
| **Live environment** | What actually exists right now | The cloud provider |

A plan uses all three to predict changes. Inspect replacements and deletions as carefully as additions. A private service can become unavailable even when every new access rule is correctly restricted.

A customer cares because both mistakes are expensive in different ways. An exposed database can become a reportable security incident. A removed path stops orders at once, usually at the moment the change is applied. A reviewer who looks only for exposure will approve the outage.

## Scenario

Ambrell Outfitters, a clothing retailer, runs order intake in the cloud but keeps its warehouse database on premises, inside its own facilities. A new reporting worker needs order totals. A proposed infrastructure change opens the database to a broad source range.

Priya, the platform owner, asks you to review the change before Thursday’s release window. You may not deploy anything or spend money. You succeed when you can list every connection the change adds and removes, say which ones the approved design allows and give Priya a decision she can act on.

### How it works

#### 1. The cloud is rented infrastructure

A company used to buy servers and put them in a room it owned. Running things that way is called **on premises**. The **cloud** is the alternative. A provider such as Amazon Web Services, Microsoft Azure or Google Cloud owns the buildings and machines. You pay for what you use and control it through a website or through commands sent to the provider’s **API**, its programming interface.

Ambrell uses both. Order intake is rented. The warehouse database stays in the warehouse. A **private link** joins the two, so the cloud side can reach the database without crossing the public internet.

#### 2. A private network is your own set of addresses

Every machine on a network has an **IP address**, four numbers from 0 to 255 separated by dots, such as `10.20.3.14`. Some address blocks are set aside for private use. Anyone may use them inside their own network, and routers on the public internet do not carry them. The three private blocks start at `10.0.0.0`, `172.16.0.0` and `192.168.0.0`.

A cloud **private network** is a space you carve out of those blocks. Amazon calls it a virtual private cloud, or VPC, and describes it as a logically isolated virtual network that you define. Machines inside it talk to each other by private address. Nothing outside can connect unless you build a way in.

#### 3. An address range is written with a slash

You rarely name machines one by one. You name a block. The notation `10.20.3.0/24` means “the addresses that share their first 24 bits with `10.20.3.0`”. Inside a computer an address is a row of 32 ones and zeros, called bits. If 24 are fixed, 8 are left to vary, and 8 bits give 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 256 addresses. A smaller number after the slash means a bigger block.

| Range | Addresses in it | Reads as |
| --- | --- | --- |
| `10.20.3.14/32` | 1 | One machine |
| `10.20.3.0/24` | 256 | `10.20.3.0` to `10.20.3.255` |
| `10.20.0.0/16` | 65,536 | Everything that starts with `10.20.` |
| `10.0.0.0/8` | 16,777,216 | Everything that starts with `10.` |
| `0.0.0.0/0` | Every address | The whole internet |

The last row matters most. A rule whose source is `0.0.0.0/0` allows anyone, anywhere.

#### 4. A subnet is a slice with one job

A **subnet** is one range inside the private network. Teams put machines with the same job in the same subnet so that one set of rules covers them.

Whether a subnet is public or private depends on its routes. Amazon’s definition is short. A public subnet has a direct route to an internet gateway. A private subnet does not. Here is the layout Ambrell approved.

| Part | Where it runs | Address range |
| --- | --- | --- |
| Public gateway | Public subnet | `10.20.1.0/24` |
| Order API | Private application subnet | `10.20.2.0/24` |
| Reporting worker | Private reporting subnet | `10.20.3.0/24` |
| Warehouse database | On premises, reached over the private link | `192.168.50.0/24` |

#### 5. A rule names a source, a destination and a port

A network rule is a sentence with three blanks: this **source** may connect to this **destination** on this **port**. On Amazon’s cloud a new set of rules, called a security group, starts with no inbound rules at all, so nothing can connect until you add a rule. Its rules can only allow. You cannot write one that denies. The safe habit is to add the narrowest rule that works.

The approved design has five connections. Four carry requests, and one carries backups.

```mermaid
flowchart TD
    A[Store browser] -->|HTTPS 443| B[Public gateway]
    B -->|Private 8443| C[Private order API]
    C -->|Private link 5432| D[On-premises database]
    E[Reporting worker] -->|Private 8443| C
    D -->|Backup identity| F[Restricted regional vault]
```

Trace each arrow. A store browser reaches the public gateway over HTTPS on port 443. The gateway calls the private order API on port 8443. The API reaches the on-premises database over the private link on port 5432. The reporting worker also calls the API on port 8443. The database sends backups to a restricted vault under a backup identity. No arrow runs from the reporting worker to the database, and none runs from the internet to anything except the gateway.

#### 6. Reaching is not the same as being allowed

A rule that lets the reporting worker connect to the API says nothing about what the worker may do there. The gateway authenticates stores, and the API limits each store to its own orders. A reporting identity may call the totals endpoint. It has no database credentials. Only the backup job writes snapshots, which are saved copies of the database, to the approved regional vault. Keep restore access separate.

A network path gives connectivity. Application permissions still decide what a caller can do.

#### 7. Infrastructure as code turns the drawing into files

Clicking through a provider’s website to add a rule leaves no record of who changed what, or why. **Infrastructure as code** keeps the desired settings in text files in the same version control you met in ENG-01. A tool reads the files and makes the cloud match. Terraform and OpenTofu are two widely used tools of this kind, and they share nearly the same language.

The tool works in two steps so that a person can look before anything changes.

```mermaid
flowchart TD
    C[Configuration files] --> P[Plan]
    S[State file] --> P
    L[Live environment] --> P
    P --> R{Review passes?}
    R -->|No| F[Fix the configuration]
    F --> P
    R -->|Yes| A[Apply]
    A --> L
    A --> S
```

The diagram shows the plan step reading three inputs: the configuration files, the state file and the live environment. The plan goes to a review. If the review fails, someone fixes the configuration and a new plan is made. If it passes, the apply step changes the live environment and updates the state file.

Here is a real plan, trimmed, from OpenTofu 1.12 for two of this lesson’s rules. Each rule is recorded as a plain data resource so that the command runs without a cloud account.

```text
OpenTofu will perform the following actions:

  # terraform_data.report_db will be created
  + resource "terraform_data" "report_db" {
      + input  = {
          + destination = "database"
          + port        = 5432
          + source      = "0.0.0.0/0"
        }
    }

  # terraform_data.report_to_api will be created
  + resource "terraform_data" "report_to_api" {
      + input  = {
          + destination = "api"
          + port        = 8443
          + source      = "10.20.3.0/24"
        }
    }

Plan: 2 to add, 0 to change, 0 to destroy.
```

Read the symbol at the start of each block and the summary line at the end.

| Symbol | Meaning | What to ask |
| --- | --- | --- |
| `+` | Create | Is this connection on the approved list? |
| `~` | Update in place | What was the old value, and is the new one wider? |
| `-` | Destroy | Does anything still depend on this? |
| `-/+` | Destroy and then create a replacement | Is there downtime in between, and does the new one keep its address? |

The second rule in the plan is what the worker needs. The first lets the whole internet connect to the database port. The summary line counts both as “2 to add” and does not tell them apart. That is your job.

> [!WARNING]
> A plan file and a state file can contain passwords and other secrets in readable form. Keep both in restricted storage. Do not paste them into a ticket or a chat.

**Drift** is the last idea. If someone changes the live environment by hand, the configuration files no longer describe it. The next plan will propose to put things back the way the files say. That can undo a repair that was made for a good reason. The field case shows one.

## Worked example

Compare the old and proposed plans by hand before you run any code. Each connection is written as source, destination and port.

Before you read on, predict how many new connections the proposal adds and how many of them you would reject.

1. **Write down the approved connections.** These are the three private request paths from the drawing in the scenario. The browser-to-gateway path and the backup path do not change, so this review leaves them out.

   | Source | Destination | Port |
   | --- | --- | --- |
   | gateway | api | 8443 |
   | api | database | 5432 |
   | report | api | 8443 |

2. **Write down what exists before the change.** The reporting worker is new, so its connection does not exist yet. Two connections exist: gateway to api on 8443, and api to database on 5432.

3. **Write down what would exist after the change.** The proposal keeps both existing connections and adds two more.

   | Source | Destination | Port | Status |
   | --- | --- | --- | --- |
   | gateway | api | 8443 | Existing |
   | api | database | 5432 | Existing |
   | report | api | 8443 | New |
   | internet | database | 5432 | New |

4. **Find what was added.** Take the after list and cross out everything in the before list. Two connections remain: report to api on 8443, and internet to database on 5432.

5. **Check each addition against the approved list.** Report to api on 8443 is the third approved row, so that change passes. Internet to database on 5432 is not on the list. Only the private API has permission for that connection. The review reports `reject internet database 5432`.

Each change in a plan goes through the same decision.

```mermaid
flowchart TD
    A[One change in the plan] --> B{Adds a connection?}
    B -->|Yes| C{On the approved list?}
    C -->|No| D[Reject as exposure]
    C -->|Yes| E[Accept]
    B -->|No| F{Removes a connection?}
    F -->|Yes| G{Still required?}
    G -->|Yes| H[Reject as lost access]
    G -->|No| E
    F -->|No| I[Check replacements and other settings]
```

The diagram shows one change entering the review. If it adds a connection that is not on the approved list, it is rejected as exposure. If it removes a connection that is still required, it is rejected as lost access. Approved additions and harmless removals are accepted. Anything else, such as a replacement, gets its own check.

Steps 4 and 5 walked the part of that diagram about added connections. The part about removed connections is the second exercise, so it is left for you.

The program does steps 1 to 5 with Python sets. Subtracting one set from another keeps the items that are only in the first. Save the block as `plan.py` and run `python3 plan.py`. These fictional rules stand in for a reviewed plan.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains tuples, loops and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `{("gateway", "api", 8443), ...}` | A set whose items are tuples. Each tuple is one connection |
| `before \| {...}` | A new set with everything that is in either one |
| `x in added` and `x not in denied` | Ask whether a set holds an item |
| `for src, dst, port in sorted(denied):` | Go through the set in a fixed order and give the three values in each tuple a name |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-03`.

<!-- run-example -->
```python
approved = {("gateway", "api", 8443), ("api", "database", 5432),
            ("report", "api", 8443)}
before = approved - {("report", "api", 8443)}
after = before | {("report", "api", 8443), ("internet", "database", 5432)}
added = after - before
denied = added - approved
assert ("report", "api", 8443) in added
assert ("report", "api", 8443) not in denied
assert denied == {("internet", "database", 5432)}
for src, dst, port in sorted(denied):
    print("reject", src, dst, port)
```
```text
reject internet database 5432
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reviewing only what a plan adds | A deleted route or rule passes the review, and a working service stops when the change is applied | Compare the required connections with the result as well as the additions with the approved list |
| Trusting a range because it starts with 10 | `10.0.0.0/8` holds more than 16 million addresses. Every machine in the company network can reach the database port | Compare the range with the approved range. A wider range is a new permission |
| Treating a reachable service as an authorized one | The worker can connect, so someone gives it database credentials “to save a hop” | Keep the identity check. The worker calls the API with its own identity and never holds database credentials |
| Applying a plan made before the environment changed | The apply undoes a repair made by hand, or the tool refuses because the plan is out of date | Make a fresh plan against the current state and review it again |
| Pasting plan or state output into a ticket | Secrets in the output spread to everyone who can read the ticket | Store plan and state files in restricted storage and share a summary |

## Field case

### The approved infrastructure plan is a day old

A payment operations team wants to resize a private reporting worker before month end. The engineer shows a plan from yesterday that changes only CPU capacity. Overnight, the network team moved the worker to a replacement private subnet during an incident. The reporting application now depends on that change.

**Drift** occurs when deployed infrastructure differs from what the versioned configuration describes. Compare all three records before deciding whether to proceed.

| Setting | Configuration | Current environment | Customer needs |
| --- | --- | --- | --- |
| Worker CPU units | 4 | 2 | 4 |
| Subnet | Private A | Private B | Private B |
| Database route | Via A | Via B | Via B |

An updated plan could undo the network repair or replace the worker. Ask the network owner to confirm that B should persist. Bring the desired configuration into agreement, then generate a fresh plan against current state. Review replacement actions, route dependencies and downtime before applying the approved artifact. Keep plan files in restricted storage because they can contain sensitive values.

**Review a shortcut.** A colleague suggests skipping the refresh to make the change appear smaller. Which question would remain unanswered?

<details>
<summary>Compare the intended and actual paths</summary>

You would lose evidence that the plan accounted for the overnight change. Require an updated preview and a test from a representative reporting worker to the approved endpoint. Confirm that the existing payment service keeps its route too. No cloud deployment is needed for this paper review.

</details>

## Practice

### 1. Basic · Separate reaching from reading

The reporting worker can reach the private API. Does that alone let it read every customer’s order?

<details>
<summary>Check your reasoning</summary>

No. A successful network connection says the service is reachable. The API still needs to verify the worker’s identity, allowed operations and customer scope.

</details>

### 2. Intermediate · Test both directions of the change

Test both directions of the proposed change in ten minutes.

1. Run `plan.py` once to see the unexpected path. Keep the original checks and append your experiment at the end.
2. Create `corrected` by subtracting the denied rules from `after`. Make a second set named `revised` that also removes the API-to-database rule.
3. Compare new additions against the approved set and compare required connections against `revised`. Print both results and decide whether to release.

<details>
<summary>Check your review</summary>

The additions check misses removed access. Compare `approved - revised` for required missing paths too. Review routes, direction, identity policies and storage changes separately. A clean tuple comparison cannot establish that the private link works or that backups remain protected.

If `revised = corrected - {("api", "database", 5432)}`, then `(revised - before) - approved` is empty, yet `approved - revised` contains the missing API connection. Hold the release until the required path is restored.

</details>

### 3. Advanced · Review a plan file with real address ranges

Allow 45 to 60 minutes. Use only the Python standard library.

Names such as “internet” and “report” were enough for the worked example. A real plan contains address ranges, and a real pipeline needs a program that stops the release by itself. You will write that program. It reads a plan as JSON, checks every rule against the approved ranges and exits with a code that a pipeline can act on, as in [OPS-01](../OPS-01/README.md#how-it-works).

Save this as `plan.json`. The outer shape, with `resource_changes`, `actions`, `before` and `after`, follows the documented JSON output of Terraform and OpenTofu plans. The file is trimmed to the fields you need.

```json
{
  "format_version": "1.2",
  "resource_changes": [
    {"address": "terraform_data.gateway_public",
     "change": {"actions": ["no-op"],
                "before": {"input": {"source": "0.0.0.0/0", "destination": "gateway", "port": 443}},
                "after": {"input": {"source": "0.0.0.0/0", "destination": "gateway", "port": 443}}}},
    {"address": "terraform_data.gateway_to_api",
     "change": {"actions": ["update"],
                "before": {"input": {"source": "10.20.1.0/24", "destination": "api", "port": 8443}},
                "after": {"input": {"source": "10.20.0.0/16", "destination": "api", "port": 8443}}}},
    {"address": "terraform_data.api_to_database",
     "change": {"actions": ["delete"],
                "before": {"input": {"source": "10.20.2.0/24", "destination": "database", "port": 5432}},
                "after": null}},
    {"address": "terraform_data.report_to_api",
     "change": {"actions": ["create"],
                "before": null,
                "after": {"input": {"source": "10.20.3.0/24", "destination": "api", "port": 8443}}}},
    {"address": "terraform_data.report_db",
     "change": {"actions": ["create"],
                "before": null,
                "after": {"input": {"source": "0.0.0.0/0", "destination": "database", "port": 5432}}}}
  ]
}
```

The customer approved these source ranges, and these three paths must keep working.

| Destination and port | Approved sources | Path that must keep working |
| --- | --- | --- |
| gateway 443 | `0.0.0.0/0` | Not listed as required for this review |
| api 8443 | `10.20.1.0/24` and `10.20.3.0/24` | From `10.20.1.0/24` and from `10.20.3.0/24` |
| database 5432 | `10.20.2.0/24` | From `10.20.2.0/24` |

Write `review.py` to meet these requirements.

1. **Exposure.** For every rule that will exist after the change, the source range must sit inside one of the approved ranges for that destination and port. Use `ipaddress.ip_network` and its `subnet_of` method. Report each rule that fails.
2. **Lost access.** After the change, every required path must still be covered by a rule that passed the exposure check. Report each path that is not.
3. **Deletions.** Report every change whose actions include `delete`, so that an owner signs off on it.
4. **A decision a machine can read.** Print the findings in sorted order and a last line that says `BLOCK` or `PASS`. Exit with code 1 when there is any finding and 0 when there is none.

Run it on `plan.json`. Then write `corrected.json`, the plan Priya should have sent, and run it again.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `ip_network("10.20.1.0/24")` | Turn the text into an address range that Python can compare |
| `a.subnet_of(b)` | True when every address in range `a` is also in range `b` |
| `APPROVED.get((destination, port), [])` | Look up a pair of values. The result is an empty list when the pair is missing |
| `any(test for a in allowed)` | True when at least one item passes the test. An `if` at the end limits which items are tried |
| `continue` | Skip the rest of the loop for this change and go to the next one |
| `allowed or 'nothing'` | The list, or the word `nothing` when the list is empty |
| `f"EXPOSES {address}: ..."` | An f-string. Python replaces each part in braces with its value. Two strings side by side are joined |
| `with open(sys.argv[1], encoding="utf-8") as handle:` | Open the file named on the command line and close it after the indented lines |
| `sys.exit(1 if findings else 0)` | Exit with code 1 when the list has any item, and 0 when it is empty |

```python
"""Review a plan for exposure, lost access and deletions. Fictional data."""
import json
import sys
from ipaddress import ip_network

# (destination, port) -> the source ranges the customer approved
APPROVED = {
    ("gateway", 443): ["0.0.0.0/0"],
    ("api", 8443): ["10.20.1.0/24", "10.20.3.0/24"],
    ("database", 5432): ["10.20.2.0/24"],
}
# paths that must still work after the change
REQUIRED = [
    ("10.20.1.0/24", "api", 8443),
    ("10.20.2.0/24", "database", 5432),
    ("10.20.3.0/24", "api", 8443),
]


def rule(value):
    if value is None:
        return None
    item = value["input"]
    return ip_network(item["source"]), item["destination"], item["port"]


def review(plan):
    findings, final = [], []
    for change in plan["resource_changes"]:
        address = change["address"]
        actions = change["change"]["actions"]
        after = rule(change["change"]["after"])
        if "delete" in actions:
            findings.append(f"DELETES {address}: needs the owner's sign-off")
        if after is None:
            continue
        source, destination, port = after
        allowed = APPROVED.get((destination, port), [])
        if any(source.subnet_of(ip_network(a)) for a in allowed):
            final.append(after)   # only an approved rule counts as cover
        else:
            findings.append(f"EXPOSES {address}: {source} may reach {destination} "
                            f"{port}, approved {allowed or 'nothing'}")
    for needed, destination, port in REQUIRED:
        covered = any(ip_network(needed).subnet_of(source)
                      for source, d, p in final if (d, p) == (destination, port))
        if not covered:
            findings.append(f"REMOVES {needed} to {destination} {port}: "
                            "a required path is gone")
    return sorted(findings)


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as handle:
        findings = review(json.load(handle))
    for line in findings:
        print(line)
    print(f"{len(findings)} findings:", "BLOCK" if findings else "PASS")
    sys.exit(1 if findings else 0)
```

`python3 review.py plan.json` prints this and exits with code 1.

```text
DELETES terraform_data.api_to_database: needs the owner's sign-off
EXPOSES terraform_data.gateway_to_api: 10.20.0.0/16 may reach api 8443, approved ['10.20.1.0/24', '10.20.3.0/24']
EXPOSES terraform_data.report_db: 0.0.0.0/0 may reach database 5432, approved ['10.20.2.0/24']
REMOVES 10.20.1.0/24 to api 8443: a required path is gone
REMOVES 10.20.2.0/24 to database 5432: a required path is gone
5 findings: BLOCK
```

A correct result has these features.

- **Three bad changes produce five findings.** The deleted API-to-database rule appears as a deletion and as a lost path. The widened gateway rule appears as exposure and as a lost path, because once you reject it the gateway has no approved rule left. The right fix for that one is to narrow it back to `10.20.1.0/24`. Deleting it would cause the outage.
- **The quiet finding is the `/16`.** It starts with 10 and looks private. It holds 65,536 addresses where 256 were approved, so every subnet in the private network could call the API.
- **The trap is in requirement 2.** If any rule counts as cover, `report_db` with source `0.0.0.0/0` covers the deleted API-to-database path, and the lost path disappears from the report. You would then remove the internet rule as the obvious fix and take the API’s database access down with it. A rule you are about to reject must not count as cover.
- **The corrected plan passes.** Leave `gateway_to_api` and `api_to_database` unchanged with the action `no-op`, keep `report_to_api` and remove `report_db`. The program prints `0 findings: PASS` and exits with code 0. Check the exit code with `echo $?`, or with `$LASTEXITCODE` in PowerShell.

A reviewer would also ask what the program cannot see. It checks sources, destinations and ports. It knows nothing about routes, the private link, identities or the backup vault. A `PASS` means no rule broke the approved list. It does not mean the design is safe.

</details>

## Quiz

1. An approved plan changes CPU. The live subnet changed overnight during an incident. What evidence is needed before proceeding?
   - A. Yesterday’s CPU diff alone
   - B. A plan that skips reading remote changes
   - C. A fresh comparison with the intended subnet and current resources

2. The plan contains no unexpected additions. Which failure could remain?
   - A. A required route was removed
   - B. Every declared path works in production
   - C. The reviewer necessarily tested every application

3. A restored service can reach the backup vault. What else matters before restoring data?
   - A. Whether the report worker can bypass the API
   - B. Whether the restore identity is permitted to read that backup
   - C. The number of public gateway addresses

<details>
<summary>Answers and explanations</summary>

1. **C** — The desired configuration may undo the emergency repair. Confirm the intended state and review changes to connectivity and replacement actions.
2. **A** — The original check compares only newly introduced connections.
3. **B** — Reachability does not authorize access to protected snapshots.

</details>

## Interview

**Two minutes.** A colleague shows you a plan that lets a new reporting worker reach an on-premises database and says it only adds things. Nothing may be deployed during the review. Say what you would check. Earn one point for each item.

- The public boundary: which single component may be reached from the internet.
- The minimum access the worker needs: the API’s totals endpoint, with its own identity and no database credentials.
- A dangerous addition: a database rule with a source wider than the API’s subnet.
- A dangerous removal: a required rule or route that the plan deletes or replaces.

## Handoff

Tell Priya the decision in one line: “Hold the change. It lets any address reach the database port, and the worker does not need the database at all.” Ask the platform owner for a corrected plan that adds only the worker-to-API rule.

State the limit. You reviewed a plan on paper, and no traffic was tested. Verify a totals request and denied direct database access in an authorized test environment before release. Priya owns the corrected plan. The network owner confirms that the private link and the backup path are untouched. You own the written review that lists what was added, what was removed and what you could not check.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The tools, and who owns them.** Licenses changed in this area, so check before you recommend one. This table was checked on 25 December 2026.

| Tool | You write | License and owner |
| --- | --- | --- |
| Terraform | Its own configuration language | Business Source License 1.1 for version 1.6.0 and later. The source is public. The license does not allow offering Terraform to others as a paid hosted or embedded product that competes with the owner’s. It says that use inside your own organization does not count as competing. Each version changes to the Mozilla Public License 2.0 four years after it is published. The licensor named in the license file is IBM, which completed its purchase of HashiCorp on 27 February 2025 |
| OpenTofu | Nearly the same language | Mozilla Public License 2.0. A fork of Terraform that the Linux Foundation announced on 20 September 2023, after Terraform’s license changed |
| Pulumi | A general programming language such as Python or TypeScript | Apache License 2.0 |

A customer’s legal team decides whether a license suits their use. Your part is to know which tool and version they run, because commands and files are close but not identical.

**What a real cloud adds to the picture.**

- A subnet loses a few addresses to the provider. On Amazon’s cloud the first four addresses and the last one in every subnet are reserved, so a `/24` gives you 251 usable addresses.
- Amazon’s security groups remember connections. If a request is allowed in, its reply is allowed out without a second rule.
- A rule’s source can be another group of machines as well as an address range. “Allow the web servers’ group” survives when their addresses change.
- A link to an on-premises site is its own resource with its own routes. A rule that allows a connection is useless if no route carries it.

**Team habits that prevent surprises.**

- Run a plan automatically for every proposed change, and attach a summary to the review.
- Save the reviewed plan to a file and apply that exact file. A saved plan is applied without another prompt, so what was reviewed is what runs.
- Keep state in shared, locked, access-controlled storage. Two people applying at once from their own copies can overwrite each other’s changes.
- Make emergency changes by hand only when you must, and bring the configuration into line the same day.
- Add an automated reviewer like the one in the Advanced exercise to the pipeline. People still review. The program catches the wide range at three in the morning.

**Where this lesson’s version breaks.** Three-part rules ignore direction, protocol, routes and name resolution. Real environments have hundreds of rules across several accounts. A reviewer cannot hold them in their head, which is why teams test reachability with the provider’s own analysis tools and with a real request from a real worker.

### A real case

On 19 and 20 October 2025, Amazon’s DynamoDB database service became unreachable in the Northern Virginia region, and many other AWS services failed with it. AWS published a [summary of the event](https://aws.amazon.com/message/101925/). [SYS-03](../SYS-03/README.md#go-deeper) uses the same outage to show what a missing DNS record does. Here the subject is the automation that removed it.

DynamoDB keeps its network names up to date with an automated system in two parts. A planner produces numbered plans that say which addresses each name should point to. Several independent enactors apply plans. One enactor ran unusually slowly and was still working through an old plan. Meanwhile a second enactor applied the newest plan and then began cleaning up plans that were much older. The slow enactor finished at that moment and wrote its old plan over the new one. Its check that the plan was still current had been made earlier and was out of date by then. The clean-up then deleted that old plan as stale. Every address for the regional endpoint disappeared, and the system was left in a state that the automation could not repair.

Engineers traced the fault to the address records within an hour and restored them by hand by 02:25 Pacific time, about two and a half hours after the start. Services that depend on DynamoDB were not fully recovered until 14:20 that afternoon. AWS switched the planner and enactor off worldwide until the fault was fixed.

This is the field case at a very large scale. A plan that was correct when it was made was applied after the world had moved on, and it removed something that everything else needed. Take two things from it. Check that a plan is still current at the moment you apply it, not only when you approve it. Terraform and OpenTofu do a version of this and refuse a saved plan when the state has changed since the plan was made. And treat deletion as the dangerous half of any automated change. The harm here began when something was removed.

### Project task

Run the plan, review and apply cycle on your own machine. Allow 60 to 90 minutes. You need Python and either [OpenTofu](https://opentofu.org/docs/intro/) or Terraform installed. No cloud account is needed and nothing is created outside your folder. The steps use `tofu`. Type `terraform` instead if that is what you have. The work prepares you for [OPS-04](../OPS-04/README.md), where a pipeline runs these checks for you.

Use the built-in `terraform_data` resource, as the plan excerpt in this lesson does. It stores values in the state file and needs no download.

1. **Build the basic version.** In a new folder, write `main.tf` with three `terraform_data` resources for the connections that exist before the change: internet to gateway on 443, gateway to API on 8443 and API to database on 5432. Give each an `input` with `source`, `destination` and `port`. Use the same ranges as the approved table in the Advanced exercise, so that your reviewer can recognize them. Run `tofu init`, then `tofu plan`, then `tofu apply`.
   *Acceptance check:* the plan’s summary line says 3 to add. After the apply, a second `tofu plan` reports no changes. A file named `terraform.tfstate` exists and contains your three resource names. Open it and note that every value is stored as readable text.
2. **Extend it with an automated review.** Add two resources: the worker-to-API rule and the internet-to-database rule from the worked example. Run `tofu plan -out=change.tfplan`, then `tofu show -json change.tfplan > plan.json`. Run your `review.py` from the Advanced exercise on that file. On Windows, wrap the second command as `cmd /c "tofu show -json change.tfplan > plan.json"`, because Windows PowerShell 5.1 saves redirected text in an encoding that `review.py` cannot read.
   *Acceptance check:* the plan says 2 to add. The reviewer names the internet-to-database rule and exits with code 1. After you delete that resource from `main.tf` and repeat the two commands, it exits with code 0. Then apply the saved plan with `tofu apply change.tfplan`, so that four connections exist.
3. **Harden it against a stale plan and a removal.** Change one port in `main.tf` and save a plan to `old.tfplan`. Without applying it, change a different rule and run a plain `tofu apply`. Now try `tofu apply old.tfplan`. Next, put both values back in `main.tf` and run `tofu apply` once more. Then delete the API-to-database resource from `main.tf`, save a new plan and run the reviewer on it.
   *Acceptance check:* the tool refuses the old plan with a message that the saved plan is stale. The reviewer prints exactly two findings, the deletion and the lost path, and exits with code 1. If you see an exposure as well, one of the values was not put back. You can explain in two sentences why a refusal was the safe outcome.

Optional stretch, for drift. Repeat step 1 with a `local_file` resource from the `hashicorp/local` provider, which `tofu init` downloads. Edit the file by hand and plan again. The plan proposes to create the file again, because the provider treats a file whose contents changed as missing.

### Keep learning

- [What is Amazon VPC?](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html) and [Subnets for your VPC](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html) in the AWS documentation. Read the feature list and the four subnet types. The ideas carry over to other providers. Suits a Basic reader.
- [An introduction to the ipaddress module](https://docs.python.org/3/howto/ipaddress.html) in the Python documentation. A short hands-on guide to addresses, networks and the slash notation. Read it before the Advanced exercise if ranges are new. Suits a Basic reader.
- [What is OpenTofu?](https://opentofu.org/docs/intro/) in the OpenTofu documentation. One page on configuration, plan, apply and state, with a link to the install guide. Suits an Intermediate reader.
- [RFC 1918, Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918.txt). The short standard that sets aside the three private address blocks. Read section 3. Suits an Intermediate reader.
- [Fundamentals of DevOps and Software Delivery](https://www.fundamentals-of-devops.com/) by Yevgeniy Brikman. A paid book with a free companion site. The pages for chapter 2 on infrastructure as code and chapter 7 on networking list related tools and further reading, and the book’s code examples are free on GitHub. Suits an Intermediate reader.
- [JSON output format](https://github.com/hashicorp/terraform/blob/v1.10.0/website/docs/internals/json-format.mdx) in the Terraform documentation. The full description of the plan file you parsed, including the list of valid actions. Suits an Advanced reader.

## Sources

- [Terraform plan reference](https://github.com/hashicorp/terraform/blob/v1.10.0/website/docs/cli/commands/plan.mdx) explains previewing changes before applying them, saved plans, refresh-only mode and the warning that a saved plan can contain sensitive data.
- [Kubernetes network policies](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/services-networking/network-policies.md) distinguish inbound and outbound rules for workloads.
- [Terraform JSON output format](https://github.com/hashicorp/terraform/blob/v1.10.0/website/docs/internals/json-format.mdx) defines `resource_changes` and the valid `actions` values. [Sensitive data in state](https://github.com/hashicorp/terraform/blob/v1.10.0/website/docs/language/state/sensitive-data.mdx) says local state is stored as plain-text JSON.
- The license files of [Terraform](https://github.com/hashicorp/terraform/blob/main/LICENSE), [OpenTofu](https://github.com/opentofu/opentofu/blob/main/LICENSE) and [Pulumi](https://github.com/pulumi/pulumi/blob/master/LICENSE) give the terms. [IBM’s announcement](https://newsroom.ibm.com/2025-02-27-IBM-Completes-Acquisition-of-HashiCorp,-Creates-Comprehensive,-End-to-End-Hybrid-Cloud-Platform) and the [Linux Foundation’s announcement of OpenTofu](https://www.linuxfoundation.org/press/announcing-opentofu) give the dates.
- [OpenTofu apply command](https://opentofu.org/docs/cli/commands/apply/) says a saved plan runs without asking for confirmation, and the [apply code](https://github.com/opentofu/opentofu/blob/v1.12.7/internal/backend/local/backend_local.go) contains the check that rejects a stale plan.
- [Amazon VPC user guide](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html) defines the virtual private cloud. Its pages on [subnets](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html), [subnet sizing](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html) and [security group rules](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html) support the subnet types, the five reserved addresses and the default of no inbound rules.
- [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918.txt) lists the three private address blocks.
- [Summary of the Amazon DynamoDB service disruption in the Northern Virginia region](https://aws.amazon.com/message/101925/) is the public account used in the real case.

---

[← Containers and repeatable environments](../OPS-02/README.md) · [Deployment and operations](../../topics/OPS.md) · [Delivery pipelines and rollback →](../OPS-04/README.md)
