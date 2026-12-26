# ENV-02 · Access requests and the first week onsite

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 2 of 6

**50 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [DSC-02](../DSC-02/README.md), [SEC-04](../SEC-04/README.md)

**Goal.** Order every access request by dependency and lead time, then name the chain that sets the first working day.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every customer, person and number here is fictional, apart from the public case and the products and links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Say who can approve access to data, and write that approval as a full sentence. [DSC-02](../DSC-02/README.md#key-idea) teaches this.
- Ask for the smallest permission that still lets the job succeed. [SEC-04](../SEC-04/README.md#key-idea) teaches this.
- Say what an IP address and a port are. [SYS-03](../SYS-03/README.md#key-idea) explains both with everyday pictures.
- Add and compare whole numbers. The optional example also needs a little Python, which [ENG-02](../ENG-02/README.md) covers.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Lead time.** How long a request takes, from asking to having something you can use. New in this lesson.
- **Critical path.** The longest chain of steps that wait for each other. It sets the earliest finish. New in this lesson.
- **VPN.** Short for virtual private network. An encrypted route over the internet that puts your laptop on the customer’s internal network. New in this lesson.
- **Bastion.** One guarded computer that everyone must pass through to reach the machines behind it. Also called a jump host. New in this lesson.
- **Change window.** An agreed time when the customer allows changes to live systems. New in this lesson.
- **Allowlist.** A list of what is permitted. Anything missing from it is refused. Taught in [SEC-05](../SEC-05/README.md).
- **Least privilege.** Giving an identity only the permissions its job needs. Taught in [SEC-04](../SEC-04/README.md).
- **Data owner.** The person who decides who may see or copy a set of records. Taught in [DSC-02](../DSC-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. The sponsor says "your access is approved". What do you still need to know before you read a customer table?</summary>

Who approved it, who may act, which records, what they may do and until when. A sponsor can approve the money. The data owner approves the records. If those five parts felt unfamiliar, reread the [key idea in DSC-02](../DSC-02/README.md#key-idea).

</details>

<details>
<summary>2. A job reads two views in a database each night. Someone offers it an administrator login "to save time". What is wrong with that?</summary>

The job needs to read two views and nothing else. An administrator login could change or delete everything, so a mistake or a leaked password does far more damage. Ask for read access to those two views. A view is a saved query that shows chosen columns. If this was new, reread the [key idea in SEC-04](../SEC-04/README.md#key-idea).

</details>

**Pick your path.** New to customer sites: read in order. Know what a VPN, a bastion and a critical path are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A project starts on the day you can do useful work. **Lead time** is how long a request takes from asking to having something you can use. Some requests run side by side. Others wait for an earlier one.

Suppose you need a passport, a visa and a hotel room. The visa cannot start until the passport arrives, so asking for the passport a week late moves the whole trip by a week. The hotel can wait.

The **critical path** is the longest chain of requests that depend on each other. A one-day delay on that chain delays the start by one day. A request off the chain has **spare days**, the amount it can slip before the start moves.

A ticket can say “approved” while the login still fails. Count a request as done when you have used it for one small, harmless action.

**Why there are so many requests.** Picture visiting a records office in a secure building. You show a signed letter at the gate and get a visitor badge. A covered walkway brings you in from the street. A guard at a single desk checks your name on a list and writes down when you came. Then a clerk hands you the key to one cabinet. No single person can let you all the way in, and that is deliberate.

A customer’s network is guarded the same way, and each guard is often a different team.

| In the building | In the customer’s network | What it settles | Who usually grants it |
| --- | --- | --- | --- |
| Signed letter | Confidentiality agreement and background check | You are allowed to be here at all | Legal, human resources or security |
| Visitor badge | Staff or vendor account | Who you are | The identity team |
| Covered walkway | **VPN** | Your laptop can reach the inside network | The network team |
| Guard at the single desk | **Bastion**, or jump host | You enter by one watched door, and your visit is recorded | The security or infrastructure team |
| Name on the guest list | **Allowlist** and firewall rule | This machine may talk to that machine on this port | The network team |
| Key to one cabinet | A role in the database | What you may do once you arrive | The data owner approves and the database team grants |

A **firewall** is a filter that decides which network traffic may pass. A **firewall rule** is one line in it: from here, to there, on this port. A **role** is a named set of permissions.

**Why a customer cares.** These steps protect their business from mistakes, and from anyone who steals your laptop. If you treat them as obstacles, you will be slow and unwelcome. If you arrive with a clear list, short requests and a date, the people who grant access can say yes quickly.

## Scenario

Halden Grocers hires you to build a job that reads nightly sales and suggests store orders. The sponsor books your flight for day 10 and says “IT will sort out the logins.” The database holds staff names, so a data owner must approve each reader.

You ask each team how long its request takes and what it waits for. Day 0 is the day the first form goes in. All durations are fictional.

| Request | Working days | Waits for |
| --- | ---: | --- |
| Confidentiality agreement | 2 | Nothing |
| Background check | 8 | Agreement |
| Company laptop | 5 | Agreement |
| Data approval | 6 | Agreement |
| Firewall rule to the database | 9 | Agreement |
| Staff account | 3 | Background check |
| Remote network access | 2 | Account and laptop |
| Read-only database role | 3 | Account and data approval |
| First test read | 1 | Network access, role and firewall rule |

You succeed when you can tell the sponsor the first useful day, the chain that sets it and the one thing she could do to bring it forward.

### How it works

You turn a pile of requests into a date in five steps.

#### 1. Trace the route you will use

Start from the last thing you need, one successful read, and walk back to your laptop. Every guard you pass is a request.

```mermaid
sequenceDiagram
    participant L as Your laptop
    participant V as VPN
    participant B as Bastion
    participant D as Sales database
    L->>V: Sign in with staff account
    V-->>L: You are on the inside network
    L->>B: Connect to the jump host
    B->>B: Check account and record the session
    B->>D: Open the database port
    D->>D: Check the role
    D-->>L: Rows from two views
```

The diagram shows one read. Your laptop signs in to the VPN and joins the inside network. It connects to the bastion, which checks your account and records the session. The bastion opens the database port, which works only if a firewall rule allows that machine and that port. The database checks your role and returns rows from two views, by way of the bastion and the VPN. A missing account stops you at the first arrow. A missing rule stops you at the database port. A missing role stops you one step later, with a different message.

At Halden, the request called "remote network access" covers the VPN and the bastion together.

#### 2. Ask each team two questions

"How many working days does this usually take?" and "What do you need before you can start?" Ask the person who does the work. The sponsor’s guess is a hope.

#### 3. Draw what waits for what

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

Each box is a request and its working days. An arrow means the second box waits for the first. Four requests can start together once the agreement is done: the background check, the laptop, the data approval and the firewall rule. Three branches meet at the test read, so the slowest of the three decides when it can happen.

#### 4. Work out finish days

A request finishes on the latest finish day among the things it waits for, plus its own lead time. You do this for every box, starting from the agreement and following the arrows.

#### 5. Test each one before you call it done

A request passes through more states than a tracker shows.

```mermaid
stateDiagram-v2
    [*] --> Requested
    Requested --> Approved: approver says yes
    Requested --> Refused: approver says no
    Refused --> Requested: ask for less
    Approved --> Granted: someone sets it up
    Granted --> Tested: one small action works
    Granted --> Approved: test fails
    Tested --> Removed: end date reached
    Removed --> [*]
```

A request starts as Requested. An approver accepts or refuses it. A refused request can come back smaller. Approved means someone said yes. Granted means someone set it up. Tested means you did one small action with it. If the test fails, the request goes back to Approved, because the setup is unfinished. At the end date it is Removed. Only Tested lets you plan work. Many trackers turn green at Approved, two states too early.

> [!WARNING]
> Never borrow a colleague’s login to pass a guard that has not let you in yet. The records would show them doing your work, and you may reach data nobody approved for you.

## Worked example

Predict the start day before you read on. The firewall rule has the longest single wait, nine days, which makes it a tempting guess.

1. **Give each request a finish day.** Take the latest finish it waits for, then add its own lead time.
2. **Work from the left.** The agreement finishes on day 2. The background check finishes on day 10, the laptop on 7, the data approval on 8 and the firewall rule on 11.
3. **Take the ones that wait for two things.** The account finishes on 10 + 3 = 13. Network access needs the account and the laptop, so it finishes on 13 + 2 = 15. The database role finishes on 13 + 3 = 16.
4. **Find where the branches meet.** The test read waits for days 15, 16 and 11. The latest is 16, so the first useful read lands on day 17.
5. **Walk backward** through whichever request finished last. The chain is agreement, background check, account, role, read. The firewall rule has 16 − 11 = 5 spare days.

Here is the whole calculation in one place.

| Request | Waits until day | Own days | Finish day | On the critical path |
| --- | --- | ---: | ---: | --- |
| Agreement | 0 | 2 | 2 | Yes |
| Background check | 2 | 8 | 10 | Yes |
| Laptop | 2 | 5 | 7 | No |
| Data approval | 2 | 6 | 8 | No |
| Firewall rule | 2 | 9 | 11 | No |
| Account | 10 | 3 | 13 | Yes |
| Network access | 13, the later of 13 and 7 | 2 | 15 | No |
| Database role | 13, the later of 13 and 8 | 3 | 16 | Yes |
| Test read | 16, the latest of 15, 16 and 11 | 1 | 17 | Yes |

A flight on day 10 buys seven idle days. Making one request at a time would take 39 days, the sum of all the lead times.

**What you send the sponsor** could read “First data access is day 17 if the agreement request goes in today. The background check controls that date. Please move the visit to day 17, or ask security whether the check can be shortened.”

### Write a request someone can approve

An approver who has to phone you for details will do it tomorrow. Write each request so that the approver can decide without a meeting. Compare two versions of the same request.

| Field | Weak | Filled in well |
| --- | --- | --- |
| Who | The project team | Your named staff account. The nightly job gets its own identity later. |
| What | Database access | Read two sales views, `nightly_sales` and `store_totals`. No writes and no staff table. |
| Why | Needed for the project | Build nightly order suggestions. The data owner’s approval is attached. |
| Where from | Not stated | The bastion only, on the database port. No direct access from a laptop. |
| Until | Ongoing | End of the pilot, with a named person to remove it. |
| Test | Not stated | Read one row from each view. A read of the staff table must fail. |

The weak version asks for trust. The good one asks for two views, for a short time, and says how anyone can check it. Notice the last field. It has two halves: something that must work, and something that must be refused. The second half proves the permission is as small as you asked for.

> [!TIP]
> Send every request as soon as it can start, including the ones with spare days. Spare days are for surprises.

#### The new Python in this example

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, loops, lists, dictionaries and `try`. These are the additions.

| Code | What it means |
| --- | --- |
| `dict(agreement=2, check=8)` | Another way to write the dictionary `{"agreement": 2, "check": 8}` |
| `from graphlib import CycleError, TopologicalSorter` | Load Python’s tool for putting jobs in a workable order, and the error it raises when jobs wait for each other in a circle |
| `TopologicalSorter(waits).static_order()` | The requests in an order where nothing comes before the things it waits for |
| `waits.get(name, [])` | The list of things this request waits for, or an empty list when it waits for nothing |
| `max(before, key=finish.get, default=None)` | The request in `before` with the latest finish day. If the list is empty, the answer is `None` |
| `finish.get(last[name], 0) + days[name]` | That finish day, or 0 when there is none, plus this request’s own days |
| `while last[path[0]]:` and `path.insert(0, ...)` | Keep adding the request before to the front of the list, until one waits for nothing. This is the backward walk |
| `{**waits, "account": [...]}` | A copy of the dictionary with one entry replaced. The original stays as it was |
| `sum(days.values())` | Add up all the lead times |
| `pass` | Do nothing. Here it means the error was expected |

<details>
<summary>View the Python example and expected output</summary>

The program does the forward walk and the backward walk from the steps above. From the repository root, run `python3 tools/example.py ENV-02`. On Windows, run `py -3 tools/example.py ENV-02`.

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Making requests one after another as you think of them | Work that could overlap runs in a line. At Halden that is 39 days in place of 17 | List every guard on the route first. Send everything that can start |
| Chasing the longest single request | You spend your one favor on the firewall rule, which had five spare days | Find the chain first, then ask for help on that chain |
| Trusting a green "approved" | You fly in and the login fails | Test each request with one small action and write down the date |
| Asking for broad access "to be safe" | The approver needs a meeting, or refuses | Ask for the exact views, ports and dates the job needs |
| Forgetting the end | Your access is still live a year later, and an auditor finds it | Put an end date and a named remover in every request |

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

### Plan the first five days

A first week with no plan turns into five days of waiting for logins. This is a filled-in plan for Halden. Each day ends with something you can show.

| Day | Do | Finish the day with |
| --- | --- | --- |
| 1 | Repeat every access test yourself, from the place and account you will really use | A table of pass and fail, with an owner beside each fail |
| 2 | Sit with the person who places store orders today | One traced order, with times |
| 3 | Learn the house rules: change windows, who is on call, where to raise a ticket | A short list the customer has corrected |
| 4 | Read one night’s sales through the approved views | Three questions about the data |
| 5 | Show the sponsor what works, what is blocked and what you suggest first | One page and the date of the next decision |

A **change window** is an agreed time when changes to live systems are allowed, such as Thursday from 20:00 to 22:00. A **change freeze** is the opposite: a period when nobody may change anything, often at the busiest time of the customer’s year. Ask about both on day 3 at the latest. They decide when your work can go live.

## Practice

### 1. Basic · One slow firewall rule

In the Halden plan the network team says the firewall rule will take 13 days, up from 9. Does the first read move? What if it takes 15?

<details>
<summary>Check your reasoning</summary>

At 13 days the rule finishes on day 15, before the role on day 16. The read stays on day 17. At 15 days the rule finishes on day 17 and the read moves to day 18. The rule had five spare days and slipped six.

</details>

### 2. Intermediate · Spend one favor

The sponsor will ask one team to hurry. Security could cut the background check from 8 days to 4. The network team could cut the firewall rule from 9 days to 5.

1. Predict the new first read for each choice, then recompute the finish days by hand.
2. Copy the Python example into a file named `plan.py` in an empty folder. Add `print(plan({**days, "check": 4}, waits)[0]["read"])` at the end and run `python3 plan.py`, or `py -3 plan.py` on Windows. The function returns two dictionaries, and `[0]` picks the first, the finish days. Run it again with `"firewall": 5` in place of the check.
3. Now suppose security could cut the check to 2 days. Explain why the start improves by fewer than six days.

<details>
<summary>Check your work</summary>

The shorter check gives day 13. The shorter firewall rule leaves day 17. Spend the favor on the check.

With a 2-day check the account finishes on day 7. The role now waits for the data approval on day 8 and finishes on day 11, the same day as the firewall rule. The read lands on day 12. Six days saved move the start by five, because other branches now control it.

</details>

### 3. Advanced · Add the customer’s calendar

Allow 45 to 60 minutes. Start from the lesson’s program.

Real teams do not work every day on your request. Halden tells you two new facts. Day 0 is a Monday, and only working days are counted, so days 2, 7, 12 and 17 are Wednesdays.

- **The change board** is a group that approves changes to live systems. It meets on Wednesdays, and the firewall rule must be approved there first. The agreement must be finished before the day of the meeting, so one that finishes on a Wednesday waits for the next. After the meeting the network team needs 4 working days.
- **A change freeze** covers days 10 to 14 for a holiday sale. Nobody may work on the firewall rule or the database role on those days. Other requests carry on.

Everything else keeps its old lead time.

1. Work out by hand the finish day of the firewall rule.
2. Extend the program with the board and the freeze. Print the finish days of the firewall rule, the role, network access and the first read.
3. The sponsor can call in three favors: (a) the agreement signed in 1 day, (b) the background check in 4 days, (c) the read-only role treated as a routine change that is allowed during the freeze. Compute the first read for each of the eight combinations.
4. Hand in the table, a recommendation and a filled-in request for the firewall rule using the six fields from the worked example.

Two hints for the code. `day % 5` is the remainder after dividing by 5. Day 0 is a Monday, so Mondays give 0 and Wednesdays give 2. `range(10, 15)` holds the days 10, 11, 12, 13 and 14, because a Python range stops before its last number.

<details>
<summary>Compare with a worked solution</summary>

By hand: the agreement finishes on day 2, a Wednesday, so the board decides on day 7. The team works on days 8 and 9, stops for the freeze and works on days 15 and 16. The rule finishes on day 16, five days later than before.

```python
from graphlib import TopologicalSorter
from itertools import product

DAYS = dict(agreement=2, check=8, laptop=5, data=6, firewall=4,
            account=3, network=2, role=3, read=1)
WAITS = dict(check=["agreement"], laptop=["agreement"], data=["agreement"],
             firewall=["agreement"], account=["check"],
             network=["account", "laptop"], role=["account", "data"],
             read=["network", "role", "firewall"])
FREEZE = range(10, 15)

def finish_day(start, work, frozen):
    day = start
    while work:
        day += 1
        if not (frozen and day in FREEZE):
            work -= 1
    return day

def plan(days, changes):
    finish = {}
    for name in TopologicalSorter(WAITS).static_order():
        start = max((finish[w] for w in WAITS.get(name, [])), default=0)
        if name == "firewall":      # the next Wednesday after the agreement
            start += 1
            while start % 5 != 2:
                start += 1
        finish[name] = finish_day(start, days[name], name in changes)
    return finish

for a, b, c in product([False, True], repeat=3):
    days = {**DAYS, "agreement": 1 if a else 2, "check": 4 if b else 8}
    f = plan(days, {"firewall"} if c else {"firewall", "role"})
    print("a" if a else "-", "b" if b else "-", "c" if c else "-",
          "firewall", f["firewall"], "role", f["role"],
          "network", f["network"], "read", f["read"])
```

| Favors | Firewall rule | Role | Network access | First read |
| --- | ---: | ---: | ---: | ---: |
| None | 16 | 17 | 15 | 18 |
| c | 16 | 16 | 15 | 17 |
| b | 16 | 17 | 11 | 18 |
| b and c | 16 | 12 | 11 | 17 |
| a | 6 | 17 | 14 | 18 |
| a and c | 6 | 15 | 14 | 16 |
| a and b | 6 | 16 | 10 | 17 |
| a, b and c | 6 | 11 | 10 | 12 |

The calendar moves the first read from day 17 to day 18. Favors a and b save nothing alone. Favor c saves one day alone. All three together save six, because each one removes a different obstacle: the missed Wednesday, the long check and the freeze.

A good recommendation asks for all three and says plainly what each pair is worth, because two of the three save at most two days. If the sponsor will spend only two, choose a and c, which give day 16.

A filled-in firewall request could read: for the project, requested by you with the network lead as owner. From the bastion, to the sales database, on the database port only. Needed to read two approved views each night. Until the end of the pilot, removed by the named network lead. Test: the bastion connects on that port, and a connection straight from a laptop is refused.

A reviewer checks three things. Your hand calculation matches the program. The freeze pauses the work, and the days already done still count. Your message to the sponsor names people and dates and can be read without a diagram.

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

A strong answer gives the sponsor a choice. "I can come on Monday and spend three days watching the ordering process, which needs no login. Data access depends on the background check, so I’d plan the build from the day my test read succeeds."

## Handoff

Give the sponsor the start date, the chain behind it, the owner of each open request and the day you will retest.

For Halden that could read: "First data access is day 17. It depends on the agreement, the background check, my account and the database role, in that order. Security owns the check. I will retest every login that is ready on day 16 and tell you the result by noon."

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

The route in this lesson has a VPN, a bastion and a role. Large customers use the same idea with different products. Each one here was checked against its documentation on 25 December 2026.

| Idea in this lesson | What you may meet | What it changes for you |
| --- | --- | --- |
| Bastion | SSH is the usual way to open a terminal on another machine. Its `-J` option connects through a jump host in one command. Azure Bastion offers the same idea as a managed service | You have two things to test: the way in and the machine behind it |
| No bastion at all | AWS Systems Manager Session Manager opens a session without an open inbound port | You ask for a cloud permission in place of a network rule |
| Standing role | Microsoft Entra Privileged Identity Management gives a role for a limited time after a request, with approval if the customer wants it | You ask each time, so plan for the approver’s working hours |
| Vendor login | An AWS role that your company’s account may assume, with an external ID agreed between you | The customer never sends you a password or a key |

**The network is losing its special status.** Being on the VPN once meant you were trusted. The U.S. standards body NIST describes **zero trust** as giving no automatic trust to a person or device because of where it sits on the network. In practice each application checks who you are again. Expect more, smaller requests, and test each one.

**Boards and freezes are common, and so is the argument about them.** Many IT teams sort changes into three kinds: standard changes that are approved in advance, normal changes that wait for review and emergency changes. DORA, a research program on software teams, reports that approval by an outside board slows delivery, and that it found no evidence of fewer failed changes. You will not win that argument in week one. You can ask which of your changes could be a standard change.

**Keep one register.** On a real project you may have 30 requests across several teams. Keep a single table with the request, the owner, the state, the date of the last test, the end date and the remover. Send it to the sponsor every week with the critical path at the top.

The simple version in this lesson breaks in three places.

- **Lead times are ranges.** "Eight days" might be 5 or 20. Ask for the usual time and the worst recent one, and give the sponsor both dates.
- **People are the bottleneck.** Two requests that look parallel may sit on one person’s desk.
- **Access decays.** Passwords expire, certificates lapse and people change teams. Retest before every visit.

### A real case

Before a United States government agency uses a new system, someone with authority must sign an Authority to Operate, or ATO. The signature says the security work has been done and the remaining risk is accepted. In 2018 a team called 18F, part of the General Services Administration, [described how long that took](https://blog.18f.org/2018/07/19/taking-the-ato-process-from-6-months-to-30-days/). Every system in its division needed more than six months, and a year earlier 25 to 30 systems had needed new authorizations. Software could be finished and still wait on one approval.

The team brought the security assessors and the project team together in one virtual room and took one system at a time. They used the same tools and documents for every system, so assessors had less to learn each time. They built on a hosting platform that was already authorized, so many questions were already answered. The turnaround fell to under a month. The post says the method was as much about cutting the time when nobody was working on an approval as about the work itself. It also admits that measuring the improvement was hard, because the dates had to be dug out of old chats, emails and signed letters.

This was one division, and the post, now kept in an archive of 18F’s blog, is its own account. The habit travels well, though. Bring the approver and the asker together, ask for something they have approved before, and write down the start date of every request.

### Project task

Build an access register that refuses to call anything done without proof. Allow 60 to 120 minutes. You need Python, which includes SQLite, a small database that lives in one file or in memory. Step 2 uses a little SQL, the language for asking a database questions. [DAT-02](../DAT-02/README.md) teaches it.

Whinfell Museums, a fictional group of three museums, wants a nightly report on ticket sales. You need read access to two views and must never see the staff table.

1. **Build the basic version.** Write `requests.csv` with at least eight requests. Start with the header line `name,owner,days,waits_for,state,end_date,remover`. When a request waits for two others, put a semicolon between them, as in `account;laptop`. Write a script that prints the finish day of each request and the critical path. You can reuse `plan` from the lesson. Read the file with `csv.DictReader`, turn `days` into a number with `int`, and use `[w for w in row["waits_for"].split(";") if w]` to get the list of things it waits for.
   **Check.** Your result matches a calculation by hand. A circular request stops the script with a clear message.
2. **Extend it.** Make a real permission to test. Save the starter below as `role.py`. SQLite has no user accounts, so a function plays the database role. After `set_authorizer`, SQLite calls that function before each thing a query does and obeys the answer. Add a test that tries `SELECT *` on both views, `SELECT * FROM staff`, `SELECT seller FROM sales` and `DELETE FROM sales`. A refused query raises `sqlite3.DatabaseError`.
   **Check.** The two views return rows. The other three attempts are refused. Now change the rule for a moment so that it also allows reads where `table == "sales"`. Your test must fail, because the seller’s name comes back. Change it back.
3. **Harden it.** Add four columns to the register: `tested_on`, `identity`, `allowed` and `refused`. Accept the state "tested" only when all four are filled in. The last two hold one action that worked and one that was turned away. Add a report of every request in the state "granted" or "tested" whose end date has passed, with the name in the `remover` column. Give today’s date to the script as an input, so you can test it with any date. `date.fromisoformat("2027-03-31")` from Python’s `datetime` module turns text into a date you can compare.
   **Check.** A row that says "approved" is never counted as ready. A row marked "tested" without a refused result is rejected. An expired row appears in the report until you change its state to "removed".

```python
import sqlite3

VIEWS = {"nightly_tickets", "museum_totals"}

def role(action, table, column, database, source):
    # source is the view a read came through, or None when there is none
    if action == sqlite3.SQLITE_SELECT:
        return sqlite3.SQLITE_OK            # a query may start
    if action == sqlite3.SQLITE_READ and (table in VIEWS or source in VIEWS):
        return sqlite3.SQLITE_OK            # read a view, or a table through it
    if action == sqlite3.SQLITE_FUNCTION and source in VIEWS:
        return sqlite3.SQLITE_OK            # a view may use sum()
    return sqlite3.SQLITE_DENY              # everything else

db = sqlite3.connect(":memory:")            # a database that vanishes at the end
db.executescript('''
CREATE TABLE sales (day TEXT, museum TEXT, seller TEXT, amount INTEGER);
CREATE TABLE staff (name TEXT, salary INTEGER);
INSERT INTO sales VALUES ('2026-12-01', 'North', 'Seller A', 12), ('2026-12-01', 'South', 'Seller B', 9);
INSERT INTO staff VALUES ('Seller A', 100);
CREATE VIEW nightly_tickets AS SELECT day, museum, amount FROM sales;
CREATE VIEW museum_totals AS SELECT museum, sum(amount) AS total FROM sales GROUP BY museum;
''')
db.set_authorizer(role)                     # last, so the setup above is allowed
print(db.execute("SELECT * FROM museum_totals").fetchall())
```

The starter prints `[('North', 12), ('South', 9)]`. A view needs two kinds of read permission here. SQLite asks once for the view itself and once for the table underneath, and names the view as the source. That second question is what keeps a direct read of `sales` out.

Keep the register. It is the kind of evidence a reviewer asks for in [CAP-04](../CAP-04/README.md), where a customer runs your release inside its own walls.

### Keep learning

- [What is a VPN?](https://www.cloudflare.com/learning/access-management/what-is-a-vpn/) at Cloudflare’s Learning Center. Read "How does a VPN work?" for the idea of an encrypted tunnel. Suits a Basic reader.
- [SSH through a bastion with ProxyJump](https://www.redhat.com/en/blog/ssh-proxy-bastion-proxyjump) on the Red Hat blog. A two-minute read on connecting through a jump host with one command. Suits an Intermediate reader.
- [IT change management](https://www.atlassian.com/itsm/change-management) from Atlassian. Read "Types of changes" to learn the words a customer’s change team uses. Suits an Intermediate reader.
- [Streamlining change approval](https://dora.dev/capabilities/streamlining-change-approval/) from DORA. The evidence on approval boards, with alternatives to suggest once you have earned some trust. Suits an Advanced reader.
- [Design for least privilege](https://google.github.io/building-secure-and-reliable-systems/raw/ch05.html), chapter 5 of a free book by Google engineers. Read it for how a large company limits and records access by its own staff. Suits an Advanced reader.

## Sources

- [Python graphlib](https://docs.python.org/3/library/graphlib.html) documents dependency ordering and the error raised when requests form a cycle.
- [AWS on third-party access](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_common-scenarios_third-party.html) describes giving a vendor access through a role so that the customer shares no credentials.
- [Microsoft Entra admin consent workflow](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-admin-consent-workflow) explains that naming someone as a reviewer does not give them permission to approve, and that requests can expire.
- [Microsoft Entra Privileged Identity Management](https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure) documents time-limited roles with approval.
- [Azure Bastion](https://learn.microsoft.com/en-us/azure/bastion/bastion-overview) and [AWS Session Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html) document two managed ways to reach a private machine.
- [NIST SP 800-207](https://csrc.nist.gov/pubs/sp/800/207/final) defines zero trust architecture.
- [Python sqlite3](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.set_authorizer) documents `set_authorizer`, used in the project task.
- [18F, Taking the ATO process from 6 months to 30 days](https://blog.18f.org/2018/07/19/taking-the-ato-process-from-6-months-to-30-days/), published 19 July 2018 and now archived, supports the real case. It is the team’s own account.

---

[← Choosing a deployment model](../ENV-01/README.md) · [Customer environments](../../topics/ENV.md) · [Corporate proxies and private certificates →](../ENV-03/README.md)
