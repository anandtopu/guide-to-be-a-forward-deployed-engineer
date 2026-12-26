# ENV-05 · Versions, upgrades and compatibility

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 5 of 6

**50 minutes** · Advanced · Python 3.10+ for the example · Builds on [OPS-04](../OPS-04/README.md), [DAT-09](../DAT-09/README.md)

**Goal.** Plan a supported upgrade path for customers on different versions and name the last moment each one can safely go back.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is marked Advanced because it joins releases, data changes and time limits in one plan. Every new term is still explained from the beginning. The customers, releases and timings are fictional, apart from the public case and the products and links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Explain why returning to an old program does not undo the data that the new one saved. [OPS-04](../OPS-04/README.md#key-idea) teaches this.
- Name the last safe point to go back during a change to a database. [DAT-09](../DAT-09/README.md#worked-example) teaches this.
- Read a Python dictionary, a loop and a function. [ENG-02](../ENG-02/README.md) covers them.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Upgrade path.** The ordered list of releases a site must install to reach the one it wants. New in this lesson.
- **Required stop.** A release on that path that nobody may skip. New in this lesson.
- **Version skew.** The difference in version between two parts of one system that run side by side. New in this lesson.
- **Preflight check.** A test that runs before a change and stops it if something is missing. New in this lesson.
- **Fix forward.** To repair the new version in place because going back would cost too much. New in this lesson.
- **Rollback (release).** Returning a service to a behavior that is known to work. Taught in [OPS-04](../OPS-04/README.md).
- **Change window.** An agreed time when the customer allows changes to live systems. Also called a maintenance window. Taught in [ENV-02](../ENV-02/README.md).
- **Restore.** To build a working system again from a backup. Taught in [OPS-07](../OPS-07/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A new release writes prices in cents. You put the old program back, and it reads whole dollars. What does it do with the prices saved an hour ago?</summary>

It reads them wrongly or fails. Going back changed the program and left the data as it was. A plan for going back must say what happens to the data too. If that was new, reread the [key idea in OPS-04](../OPS-04/README.md#key-idea).

</details>

<details>
<summary>2. A table has an old and a new column, and copying between them stopped yesterday. The old column is still there. Can the team safely return to the old program?</summary>

No. Changes made since yesterday are missing from the old column, so the old program would show outdated values without any error. The safe way back closed when the copying stopped. If you said yes, reread the [worked example in DAT-09](../DAT-09/README.md#worked-example).

</details>

**Pick your path.** New to planning upgrades: read in order. Know what a required stop is: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

When customers run your software themselves, they upgrade on their own calendar. An **upgrade path** is the ordered list of releases a site must install to reach the target. A **required stop** is a release on that path that cannot be skipped, usually because later releases expect the data change it makes.

A bakery rewrites its recipe cards twice. The first rewrite turns cups into grams. The second doubles every gram weight. A shop that jumps straight to the second applies it to cards that still say cups. Nothing crashes. The bread is wrong.

**Rollback** means returning to the previous working state. It gets harder once the data has changed shape, and harder again once people have entered new work.

So an upgrade plan answers two questions. The first is "which releases, in which order?" The second is "until what time can we still go back, and what would it cost?" Most plans answer the first. Customers remember the ones that answered the second.

**Why a customer cares.** They will be the ones at the keyboard when it goes wrong at 23:40. A plan that says "decide by 23:30, and Marta decides" lets a tired person act correctly. A plan that says "roll back if there are problems" leaves them to discover that the way back closed an hour ago.

## Scenario

You support a sample tracker that three hospital laboratories run on their own servers. Ashdown is on 3.4, Birchwood is on 3.10 and Calder is on 4.0. Security wants everyone on 4.4 this month. Each lab allows one maintenance window a night, from 22:00 to 00:00.

Release 4.0 merges two label columns into one, so 3.10 cannot read the result. A colleague suggests sending all three labs the 4.4 installer. Decide who can use it, how many nights each lab needs and when each loses its way back.

You succeed when each lab has a list of nights, a latest time to begin going back and the name of the person who makes that decision.

### How it works

#### 1. Read a version number part by part

A version such as 3.10.2 is three whole numbers with dots between them. It is not a decimal number.

| Part | In 3.10.2 | What a change usually signals |
| --- | --- | --- |
| Major | 3 | Something may stop working for programs that depend on it |
| Minor | 10 | New features, and older uses still work |
| Patch | 2 | Repairs only |

Many products follow this convention, which is called [Semantic Versioning](https://semver.org/). It is a promise made by the authors, and some products use their numbers differently. Treat the number as a hint and the published upgrade notes as the rule.

Compare versions part by part, from the left. 3.10 comes after 3.4, because the first parts are equal and ten is greater than four.

#### 2. Ask three questions before any upgrade

| Question | Example of a rule | What breaks if you skip it |
| --- | --- | --- |
| Which versions can this release start from? | 4.0 starts from 3.10 or later | A data change runs on the wrong shape |
| Which neighboring versions can run beside it? | Agents may be older than the server, never newer | Parts of one system stop understanding each other |
| Which older program can read the data afterward? | 3.10 cannot read data changed by 4.0 | The old program starts and fails |

The second question needs a word of explanation. Many products have one central **server** and small helper programs called **agents**, one on each machine they look after. They are rarely upgraded in the same minute, so for a while they run at different versions. That difference is **version skew**. A newer server is usually built to understand older agents. A newer agent may ask for something an older server has never heard of.

Real products publish these rules. GitLab, a code hosting product, lists required stops and tells administrators to let background data changes finish at each one. Kubernetes, which runs programs across many machines, says the agent on each machine must not be newer than the central API server. Look up the rule for your exact versions.

#### 3. Watch the way back change as the night goes on

```mermaid
stateDiagram-v2
    [*] --> Old_running
    Old_running --> Backed_up: stop app and back up
    Backed_up --> Old_running: restart old program
    Backed_up --> Data_changed: run data change
    Data_changed --> Old_running: restore backup
    Data_changed --> New_in_use: checks pass and staff return
    New_in_use --> New_in_use: fix forward
```

Follow the arrows back to the old program. After the backup you only restart it. After the data change you must restore first. Once staff use the new version no arrow leads back, because a restore would discard their entries. **Fix forward** means repairing the new version in place.

| Moment | How to go back | What it costs |
| --- | --- | --- |
| Backup finished, nothing changed | Restart the old program | A few minutes |
| Data changed, staff still out | Restore the backup, then start the old program | The restore time |
| Staff have entered work | Restore, and lose everything entered since the backup | Somebody’s morning, or a sample with no record |

The last row is a decision for the customer. You can tell them the price. Only they can say whether to pay it.

#### 4. Reserve the time to go back

A window has to hold the upgrade and a complete restore. Subtract the restore time from the end of the window and you have the latest moment to begin going back. After it, the lab opens late whatever you choose.

## Worked example

These timings are invented. Each one includes the backup and the final checks. In real work, measure them on a copy of each lab’s data.

| Release | Can start from | Minutes |
| --- | --- | --- |
| 3.10 | 3.4 or later | 40 |
| 4.0 | 3.10 or later | 70 |
| 4.4 | 4.0 or later | 25 |

A restore takes 30 minutes. Before you read on, write down the path for each lab and guess the number of nights.

1. **Read versions as numbers.** Release 3.10 is newer than 3.4 because ten is greater than four. As plain text the order flips, since the character 4 sorts after 1, and Ashdown could jump from 3.4 straight to 4.0.
2. **Build each path.** Ashdown needs 3.10, 4.0 and 4.4. Birchwood needs 4.0 and 4.4. Only Calder can use the 4.4 installer directly.
3. **Reserve time to go back.** A restore takes 30 minutes, so a night fits only if its upgrades plus 30 stay within 120.

| Lab and steps in one night | Upgrades | Plus restore | Fits in 120? |
| --- | --- | --- | --- |
| Ashdown, 3.10 and 4.0 | 40 + 70 = 110 | 140 | No |
| Birchwood, 4.0 and 4.4 | 70 + 25 = 95 | 125 | No |
| Any lab, 4.0 alone | 70 | 100 | Yes |
| Calder, 4.4 alone | 25 | 55 | Yes |

For Ashdown and Birchwood each release gets its own night. Ashdown needs three nights, Birchwood two and Calder one.

Birchwood shows why the reserve matters. Both steps would finish at 23:35, inside the window. If the final check then fails, a restore ends at 00:05 and the lab opens late. The last safe time to begin a restore is 23:30. Write it on the plan next to the name of the person who makes the call.

### One night, step by step

This is Birchwood’s first night, with release 4.0 alone.

```mermaid
sequenceDiagram
    participant M as Lab manager
    participant E as Engineer
    participant S as Tracker server
    M->>E: Staff are out at 22.00
    E->>S: Stop app and back up
    E->>S: Run data change for 4.0
    S-->>E: Checks finish by 23.10
    E->>M: Report results before 23.30
    M-->>E: Go or restore
    E->>S: Open 4.0 to staff at midnight
```

The diagram shows three participants. The lab manager confirms that staff are out. The engineer stops the application, takes the backup and runs the data change. The checks finish by 23:10. The engineer reports the results before 23:30, and the manager answers go or restore. The new version opens to staff at midnight.

The plan that hangs on the wall says the same in six lines.

| Birchwood, night 1 | |
| --- | --- |
| From and to | 3.10 to 4.0 |
| Before 22:00 | Preflight passes: version is 3.10, disk has room, last rehearsed restore took 30 minutes |
| Expected finish | 23:10, which leaves 20 minutes to look at a problem |
| Latest time to begin a restore | 23:30 |
| Who decides | Marta, the lab manager. If she cannot be reached by 23:25, restore |
| When the way back closes | At midnight, when staff begin to enter samples in 4.0 |

The next night starts with a fresh backup. Otherwise a failure on night 2 would send the lab back to the data of night 1 and lose a day of samples.

### The program

[ENG-02](../ENG-02/README.md#how-it-works) explains functions, loops, lists, dictionaries, `raise` and `except`. These are the additions.

| Code | What it means |
| --- | --- |
| `tuple(int(part) for part in text.split("."))` | Cut the text at each dot, turn every piece into a whole number and group them. `v("3.10")` gives the **tuple** `(3, 10)` |
| `v(a) <= v(b) < v(c)` | True when both comparisons hold. Python compares tuples item by item from the left |
| `WINDOW, RESTORE = 120, 30` | Name two values in one line |
| `while v(current) < v(target):` | Repeat the indented lines for as long as the condition is true |
| `[r for r in RELEASES if ...]` | The releases that pass a test. Here the test is "may I start from the version I have, and does it stay at or below the target?" |
| `max(options, key=v)` | The highest of them, compared by version, so the plan makes as few stops as the rules allow |
| `raise ValueError(f"...")` | Stop the plan with a message. The program refuses to guess. The `f` lets Python fill in the parts in braces |
| `plan, used = [], WINDOW` | Start with no nights and a window that counts as full. The first step then always opens a new night |
| `plan[-1].append(step)` | Add the step to the last night in the plan. `-1` means the last item |
| `used += minutes` | Add the minutes to what is already used |
| `else:` after `except` | These lines run only if nothing went wrong. Here that would be the mistake, because 3.2 must be refused |
| `" ".join(n)` | Join the items of a list into one text, with a space between them |

In the output, a bar separates one night from the next.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-05`. On Windows, type `python` or `py` where a command here says `python3`.

<!-- run-example -->
```python
def v(text):
    return tuple(int(part) for part in text.split("."))

# release: (oldest version it can start from, minutes to install)
RELEASES = {"3.10": ("3.4", 40), "4.0": ("3.10", 70), "4.4": ("4.0", 25)}
WINDOW, RESTORE = 120, 30

def allowed(current, release):
    return v(RELEASES[release][0]) <= v(current) < v(release)

def path(current, target):
    steps = []
    while v(current) < v(target):
        options = [r for r in RELEASES if allowed(current, r) and v(r) <= v(target)]
        if not options:
            raise ValueError(f"no supported path from {current}")
        current = max(options, key=v)
        steps.append(current)
    return steps

def nights(steps):
    plan, used = [], WINDOW
    for step in steps:
        minutes = RELEASES[step][1]
        if minutes + RESTORE > WINDOW:
            raise ValueError(f"{step} cannot be undone inside the window")
        if used + minutes + RESTORE > WINDOW:
            plan.append([])
            used = 0
        plan[-1].append(step)
        used += minutes
    return plan

assert "3.4" >= "3.10" and not v("3.4") >= v("3.10")
assert not allowed("3.4", "4.0")
try:
    path("3.2", "4.4")
except ValueError as error:
    print("Stop:", error)
else:
    raise AssertionError("unsupported start accepted")

for site, version in [("Ashdown", "3.4"), ("Birchwood", "3.10"), ("Calder", "4.0")]:
    plan = nights(path(version, "4.4"))
    print(site, version, "->", " | ".join(" ".join(n) for n in plan))
```

```text
Stop: no supported path from 3.2
Ashdown 3.4 -> 3.10 | 4.0 | 4.4
Birchwood 3.10 -> 4.0 | 4.4
Calder 4.0 -> 4.4
```

</details>

A site on 3.2 is stopped before anything changes. That is a **preflight check**.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Comparing versions as text | 3.4 looks newer than 3.10 and an unsupported jump goes through | Split at the dots and compare whole numbers |
| Counting only the upgrade in the window | The upgrade fits, and a failure at the end makes the site open late | Add the measured restore time before you agree the night |
| Taking one backup for several nights | Going back on night 3 loses two days of work | Take and check a fresh backup each night |
| Upgrading the agents first | They may ask an older server for things it does not know | Follow the product’s order. Usually the server goes first |
| Writing "roll back if needed" | Nobody knows when the way back closed | Write a time, a cost and a name |

## Field case

### The old database is still on disk but no longer safe

A water utility upgrades the PostgreSQL server behind its meter readings. Disk space is short, so the team runs `pg_upgrade` with the `--link` option, which lets the old and new servers share data files. The window closes at 23:30. A rehearsed restore from backup takes 90 minutes.

| Time | Event | Way back at that moment |
| --- | --- | --- |
| 21:10 | Meter imports stopped, backup finished and verified | Restart the old server |
| 21:20 | `pg_upgrade --check` passes | Restart the old server |
| 21:30 | Linked upgrade completes, new server still off | Undo one renamed control file, then restart the old server |
| 21:35 | New server starts for a quick test | Restore the backup |
| 21:40 | Import job fails, its database driver is too old for the new server | Restore the backup |

An operator offers to start the old server, whose data directory is still there. PostgreSQL’s documentation says this is unsafe, because the new server has written to the shared files. The check at 21:20 examined the two servers and could not see the import job’s driver.

Copying the files would have left the old server intact, at the cost of disk space and time. A rehearsal that ran the import job would have found the old driver a week earlier.

**A fix is on its way.** A newer driver will arrive at 21:55 and needs ten minutes to install and test. What do you agree with the utility at 21:40?

<details>
<summary>Compare the fix with the last restore time</summary>

A 90-minute restore must begin by 22:00 to finish at 23:30. The fix would be proven at 22:05, five minutes too late to fall back if it fails. Ask the service owner now whether the window can extend to at least 23:35. With a yes, install the driver and restore at 22:05 if the test fails. With a no, begin the restore by 22:00 and book another night.

</details>

## Practice

### 1. Basic · A lab with no path

A fourth lab runs 3.2 and asks for 4.4. Which part of the release table stops you, and what do you tell them?

<details>
<summary>Check your answer</summary>

Release 3.10 starts from 3.4 or later and no listed release accepts 3.2. Say that no supported path exists yet. Ask the product team for a tested route, such as an older bridging release or an export into a fresh install.

</details>

### 2. Intermediate · Replan for a different window

The labs offer a single longer window of 150 minutes per night. Restore time stays at 30.

1. Work out the nights for Ashdown and Birchwood on paper.
2. Save the example as `plan.py` in an empty folder, set `WINDOW` to 150 and compare.
3. Set `WINDOW` to 90 and predict what happens before you run it. Write one sentence to the labs explaining the result.

<details>
<summary>Check your work</summary>

At 150 minutes, Ashdown can install 3.10 and 4.0 together because 40 + 70 + 30 = 140. Adding 4.4 would need 165, so it takes a second night. Birchwood needs 125 and finishes in one night.

At 90 minutes the program raises an error for 4.0, which needs 100 minutes with its restore. Tell the labs "Release 4.0 cannot be safely undone in 90 minutes. We need at least 100, or a faster tested restore."

</details>

### 3. Advanced · Upgrade a server and its agents in a safe order

Allow 45 to 60 minutes. Use only the Python standard library.

The tracker has a part you have not met yet. Each lab also runs agents on its instruments, and they send results to the server. Agents may be older than the server within a limit, and never newer. The limits are in `AGENT_MIN`. Two more labs, Ellerby and Hollin, have joined the list. Write a planner that never passes through an unsupported pair, and a way-back list that undoes things in the right order.

Save this data as `fleet.py`.

```python
START = {"3.10": "3.4", "4.0": "3.10", "4.4": "4.0"}       # oldest version it starts from
AGENT_MIN = {"3.4": "3.4", "3.10": "3.4", "4.0": "3.10", "4.4": "4.0"}
DATA_CHANGE = {"4.0"}                # the previous server cannot read the data afterward
SITES = {   # name: (server, agents, data in GB, free disk in GB, restore rehearsed)
    "Ashdown": ("3.4", "3.4", 20, 60, True),
    "Ellerby": ("4.0", "3.4", 15, 90, True),
    "Hollin": ("3.10", "3.10", 40, 50, False),
}
```

1. Write `pair_ok(server, agent)` for the skew rule.
2. Write `preflight(...)`, which returns every reason to stop: an unsupported pair, less free disk than twice the data (one copy for the backup and one for the change), or a restore that nobody has rehearsed.
3. Write `plan(server, agent, target)`. It returns each step with the pair of versions that runs after it. Upgrade agents only when the next server release would refuse them, and once more at the end.
4. Write `first_broken(history)`, a separate check that finds the first unsupported pair. Run it on your plan. Then run it on the plan your colleague prefers, which takes the server all the way to 4.4 and the agents last.
5. Write `way_back(history, position)`, which lists the undo steps, newest first. Going below release 4.0 needs the backup.

Hand in the output, and two sentences for Hollin’s manager about what must happen before a date can be set.

Start from `v` in the worked example. You also need these pieces of Python.

| Code | What it means |
| --- | --- |
| `{"4.0"}` | A **set**, a collection that holds each value once. `server in DATA_CHANGE` asks whether a value is in it |
| `preflight(*site)` | Hand the five values of one site to the function as five separate arguments |
| `history[-1]`, `history[2:]` and `history[2:-1]` | The last item, everything from position 2 on, and the same without the last item. Positions start at 0 |
| `reversed(items)` | Walk through a list from the end to the start |
| `zip(a, b)` | Walk through two lists together, one item from each |
| `next((x for x in items if test), None)` | The first item that passes the test, or `None` when there is none |
| `step.startswith("agents")` | True when the text begins with that word |
| `f"{step:<15}"` | The text, filled up with spaces to 15 characters, so that columns line up |

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and 3.14. Put it below the data. In `way_back`, `zip` pairs each state with the one before it. The name `_` stands for a value that the program does not need.

```python
def v(text):
    return tuple(int(part) for part in text.split("."))


def pair_ok(server, agent):
    """Agents may be older than the server, within its limit, and never newer."""
    return v(AGENT_MIN[server]) <= v(agent) <= v(server)


def preflight(server, agent, data, free, rehearsed):
    problems = []
    if not pair_ok(server, agent):
        problems.append(f"agents {agent} are not supported beside server {server}")
    if free < 2 * data:
        problems.append(f"needs {2 * data} GB free, has {free}")
    if not rehearsed:
        problems.append("restore never rehearsed")
    return problems


def plan(server, agent, target):
    """Return every state from now to the target as (step, server, agents)."""
    history = [("start", server, agent)]
    while server != target:
        options = [r for r in START
                   if v(START[r]) <= v(server) < v(r) and v(r) <= v(target)]
        if not options:
            raise ValueError(f"no supported path from {server}")
        following = max(options, key=v)
        if not pair_ok(following, agent):      # bring the agents up first
            agent = server
            history.append((f"agents to {agent}", server, agent))
        server = following
        history.append((f"server to {server}", server, agent))
    if agent != target:
        history.append((f"agents to {target}", server, target))
    return history


def first_broken(history):
    return next((step for step, server, agent in history if not pair_ok(server, agent)), None)


def way_back(history, position):
    """Undo steps from the end to the given position, newest first."""
    actions = []
    for (step, server, _), (_, old_server, old_agent) in zip(
            reversed(history[position + 1:]), reversed(history[position:-1])):
        if step.startswith("agents"):
            actions.append(f"agents back to {old_agent}")
        elif server in DATA_CHANGE:
            actions.append(f"restore backup, then server {old_server}")
        else:
            actions.append(f"server back to {old_server}")
    return actions


for name, site in SITES.items():
    problems = preflight(*site)
    print(name, "BLOCKED: " + "; ".join(problems) if problems else "ready")
history = plan("3.4", "3.4", "4.4")
for step, server, agent in history[1:]:
    print(f"  {step:<15} server {server:<5} agents {agent}")
naive = [("start", "3.4", "3.4"), ("server to 3.10", "3.10", "3.4"),
         ("server to 4.0", "4.0", "3.4"), ("server to 4.4", "4.4", "3.4")]
print("plan breaks at:", first_broken(history), "| server-first breaks at:", first_broken(naive))
print("back from agents 4.0 to server 3.10:", way_back(history[:5], 2))
```

```text
Ashdown ready
Ellerby BLOCKED: agents 3.4 are not supported beside server 4.0
Hollin BLOCKED: needs 80 GB free, has 50; restore never rehearsed
  server to 3.10  server 3.10  agents 3.4
  agents to 3.10  server 3.10  agents 3.10
  server to 4.0   server 4.0   agents 3.10
  agents to 4.0   server 4.0   agents 4.0
  server to 4.4   server 4.4   agents 4.0
  agents to 4.4   server 4.4   agents 4.4
plan breaks at: None | server-first breaks at: server to 4.0
back from agents 4.0 to server 3.10: ['agents back to 3.10', 'restore backup, then server 3.10']
```

A correct result has these features.

- **Server and agents climb like a ladder.** Six steps, and every line is a supported pair. The planner leaves the agents at 3.4 beside server 3.10, because that pair is allowed.
- **The server-first plan breaks at 4.0.** Agents at 3.4 are below its limit of 3.10. Each release of the server was a legal step, and the system as a whole was not legal.
- **The way back runs in reverse.** Agents at 4.0 would be newer than server 3.10, so they go back first. Someone who restores the server first creates the one pair that is never allowed.
- **Ellerby is already broken.** Its agents are too old for the server it runs today. Repair that before planning anything, and ask how it came about.
- **Hollin gets both reasons at once.** One message a week with one reason each would waste a month.

A reviewer would ask when to move the agents. Do it after the lab has accepted the new server. While the agents still run the old version, going back has one step fewer.

A fair message to Hollin reads: "We cannot set a date yet. Please free 30 GB on the tracker server, and let us rehearse one restore together, so that we both know how long going back would take."

</details>

## Quiz

1. An installer compares version numbers as plain text. A release requires 3.10 or later and the site runs 3.4. What does the check do?
   - A. It accepts 3.4, because the character 4 sorts after 1
   - B. It rejects 3.4, because the number ten is greater than four
   - C. It stops with an error, because the two texts differ in length

2. Two upgrade steps take 30 and 40 minutes. A restore takes 35 minutes and the window is 100. How should you schedule them?
   - A. Together, because 70 minutes of upgrades fits inside the window
   - B. Together, because a restore is needed only for the second step
   - C. On separate nights, because 105 minutes exceeds the window

3. Staff have used the new version for a day when a fault appears. The old program cannot read the changed data. What does restoring the backup cost?
   - A. Only the minutes needed to copy the backup into place
   - B. Everything staff entered since the backup was taken
   - C. Nothing, provided the backup was verified before the upgrade

<details>
<summary>Answers and explanations</summary>

1. **A** — Text comparison works character by character. After “3.” it compares 4 with 1, so 3.4 looks newer and an unsupported jump goes through.
2. **C** — 30 + 40 + 35 is 105 minutes. The upgrades alone fit, with too little time left to go back.
3. **B** — The backup holds the data as it was before the upgrade. Verifying it cannot add later entries.

</details>

## Interview

Take three minutes. A customer three releases behind wants to reach the latest version tonight. How do you answer? Score one point each for checking the supported starting version, listing the stops, adding restore time to the window, naming the point where rollback starts to lose data and offering a safe first step for tonight.

## Handoff

Give each lab a one-page plan with its path, its nights, the last restore time and the person who decides. The lab manager owns the go or no-go call. Record the installed version after every night.

State the limit. The timings come from a rehearsal on a copy, and a real night can be slower. If a night passes its latest restore time without a decision, the plan says restore. Security gets a separate line with the date on which each lab reaches 4.4, because Ashdown needs three nights and will be last.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**Four products, four rules.** These were read in the official documentation on 25 December 2026. They change with every release, so open the page again before you plan.

| Product | Rule about the path | What it teaches |
| --- | --- | --- |
| [GitLab](https://docs.gitlab.com/update/upgrade_paths/) | Since 17.5, required stops fall on minor versions 2, 5, 8 and 11 of each major version. Background migrations, the data changes that carry on after an install, must finish at each stop | A regular pattern lets customers plan a year ahead |
| [Kubernetes](https://kubernetes.io/releases/version-skew-policy/) | A cluster moves one minor version at a time. The agent on each machine, called the kubelet, may be up to three minor versions older than the API server and never newer | The parts can move at different speeds inside a stated limit |
| [PostgreSQL](https://www.postgresql.org/support/versioning/) | A minor release only replaces the programs. A major release needs the data converted, and you may skip major versions | Skipping is allowed when one tool handles the whole jump |
| [Elasticsearch](https://www.elastic.co/docs/deploy-manage/upgrade) | To go from version 8 to 9.1 or later, start from 8.19. The target must also have been released after the version you run. So 9.0.5 cannot go to 9.1.0, which came out earlier | A higher number is not always a newer release |

The last row deserves a second look. This lesson’s program compares numbers, and it would allow the jump from 9.0.5 to 9.1.0. Real installers often need release dates or an explicit list as well.

**Keep a register of what is installed where.** You cannot plan for a fleet from memory. Teams record the version, the size of the data, the last rehearsed restore and the window for each site. They add the date on which support for that version ends. A customer who sees that date a year ahead can budget for it.

**Test from the versions your customers really run.** A release tested only from the one before it has never met Ashdown’s data. Build a small copy of each starting version in use, and run every upgrade through all of them.

**Where this lesson’s version breaks.**

- **Some data changes continue after the upgrade.** A large product may convert old records in the background for hours. "Installed" and "finished" are then two different times, and the next stop must wait for the second.
- **A restore can take longer than any window.** For a very large database, teams keep a second copy running on the old version and switch between them. The real case below did this.
- **Some effects leave the building.** Labels printed and results sent by the new version stay sent after a restore. List them in the plan.
- **File-sharing tricks shorten the upgrade and the way back.** The field case showed it for `--link`. PostgreSQL also has a clone mode, which is as fast and leaves the old server usable, on file systems that support it.

### A real case

GitHub stores much of its data in MySQL, a widely used database. In December 2023 its engineers [described how they moved](https://github.blog/engineering/infrastructure/upgrading-github-com-to-mysql-8-0/) more than 50 groups of database servers from version 5.7 to 8.0. The work took over a year. From the start they required a way back to 5.7 without interrupting service, because they knew that testing would not find everything.

They upgraded copies first. A database like this has one **primary**, which accepts changes, and several **replicas**, which receive those changes and answer questions. New 8.0 replicas took over reading a few at a time. Then an 8.0 server became the primary. Behind it the team kept a set of 5.7 replicas that served nobody and received every change. If 8.0 had failed, the team could have moved back to them without losing data. The way back stayed open after users had entered new work.

That was hard to keep up. MySQL supports sending changes from one release to the next higher one, and does not explicitly support the reverse. In a rehearsal the copying to the 5.7 servers broke. One reason was a new default way of comparing text that 5.7 did not know. The team set the defaults on 8.0 to text rules that 5.7 also knew. In some groups, with many kinds of client programs, the copying still broke within hours, which shortened the time in which they could go back. The team reports that it never broke before a rollback was needed.

They removed the old servers only after at least one full day of traffic had passed without trouble. Take two things from this. A way back is something you build and test, and it has a lifetime. And the new version may have to hold back some new features while the old one still has to read the data. [DAT-09](../DAT-09/README.md) teaches the same idea as expand and contract.

### Project task

Build an upgrade tool for a small database and try to break it. Allow 90 to 120 minutes. You need Python and the SQLite that ships with it. The customer is Dunlin Pottery, which records every kiln firing. The result prepares you for [CAP-04](../CAP-04/README.md), where a customer upgrades your release with nobody to phone.

Make a database file `kiln.db` with a table `firings` that has an ID, a kiln name and a peak temperature in Fahrenheit. Add 200 rows. SQLite keeps a spare number in every file, `PRAGMA user_version`, which is a good place for the data version. Set it to 1. Version 2 adds a note column. Version 3 adds the peak in Celsius as a whole number. Version 4 adds an index on the kiln name. Each starts only from the one before it. To go from Fahrenheit to Celsius, subtract 32, multiply by 5 and divide by 9.

These pieces of Python and SQL are new. [INT-03](../INT-03/README.md#worked-example) introduces SQL.

| Code | What it means |
| --- | --- |
| `db = sqlite3.connect(path, isolation_level=None)` | Open the database file. The second part tells Python to leave `BEGIN` and `COMMIT` to you |
| `db.execute("PRAGMA user_version").fetchone()[0]` | Read the data version from the file |
| `db.execute(f"PRAGMA user_version = {number}")` | Write it. SQLite does not accept a `?` in this statement, so put in a whole number from your own code and never text that a user typed |
| `ALTER TABLE firings ADD COLUMN note TEXT` | SQL that adds a column. `CREATE INDEX by_kiln ON firings (kiln)` adds an index, which helps the database find rows by kiln |
| `BEGIN`, `COMMIT` and `ROLLBACK` | Start a group of changes, save the whole group, or drop the whole group |
| `except sqlite3.Error as error:` | Catch a failed statement. Run `ROLLBACK` here, before you restore anything |
| `source.backup(copy)` | Copy one open database into another. Swap the two to restore |
| `time.perf_counter()` | A stopwatch reading in seconds. Subtract two readings to get the time between them |
| `sys.argv` | The words typed after `python3`, starting with the program’s name |

1. **Build the basic version.** Write `upgrade.py DB upgrade 4`. It works out the path from the version in the file, prints it and applies each step. Put each step and its new `user_version` between `BEGIN` and `COMMIT`, so that both are saved or neither is.
   **Check.** Version 1 goes through 2, 3 and 4 and still has 200 rows. Set `user_version` to 0 in a fresh file and run it again. The tool refuses, names the version and leaves the file unchanged. Compare the file’s digest, a fingerprint of all its bytes, before and after with `sha256sum FILE`, or `Get-FileHash FILE` in PowerShell.
2. **Extend it with a tested way back.** Before the first step, copy the database with the `backup` method of a `sqlite3` connection. Restore that copy to a second file, compare the version and the row count, and print how long both took. If a step fails, restore the backup.
   **Check.** In a fresh file, add a statement to the change for version 3 that writes to a table that does not exist. The tool reports the failure at version 3. The file ends with version 1, 200 rows and the original columns, although the change for version 2 had already succeeded.
3. **Harden it against a late change of mind.** Add a `rollback` command that counts the rows entered since the upgrade. These are the rows whose ID is higher than the highest one in the backup. It refuses if there are any, and says how many would be lost. Accept `--lose N` only when N equals that count. Then write a tiny old program that knows data version 1 and stops with a clear message if the file is newer.
   **Check.** Add three firings after the upgrade. `rollback` refuses and says 3. `rollback --lose 3` returns to version 1 with 200 rows. Before that rollback the old program refuses to open the file, and afterward it accepts it. Write the one-page plan for Dunlin, with the time at which going back begins to cost something. Say in it what your count cannot see: an old row that somebody edited after the upgrade.

The task was run on Windows 11 and on Linux. It has not been tried on a Mac.

### Keep learning

- [Semantic Versioning](https://semver.org/). Read the summary and the questions at the end. Ten minutes on what a version number promises. Suits a Basic reader.
- [Plan a GitLab upgrade](https://docs.gitlab.com/update/plan_your_upgrade/). A real product’s checklist, with a rollback plan to be tested before it is needed. Copy its structure for your own product. Suits an Intermediate reader.
- [Kubernetes version skew policy](https://kubernetes.io/releases/version-skew-policy/). Work through the examples with your finger on the numbers. It is the clearest published answer to "which parts may run together". Suits an Advanced reader.
- [endoflife.date](https://endoflife.date/). A community site that lists when support ends for many products. Use it to find questions, and confirm each date with the vendor. Suits a Basic or Intermediate reader.
- [Python packaging version specifiers](https://packaging.python.org/en/latest/specifications/version-specifiers/). How one large community defines version order, including test releases such as 4.0rc1, which this lesson’s `v` cannot read. Suits an Advanced reader.

## Sources

- [GitLab upgrade paths](https://docs.gitlab.com/update/upgrade_paths/) define required upgrade stops and say to let background migrations finish before moving on.
- [Kubernetes version skew policy](https://kubernetes.io/releases/version-skew-policy/) states which component versions may run beside each other, including the node agent rule. The [kubeadm upgrade page](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/) says that skipping minor versions is unsupported.
- [PostgreSQL pg_upgrade](https://www.postgresql.org/docs/current/pgupgrade.html) explains, under reverting to the old cluster, how the way back depends on the link option and on whether the new server has started. It also describes clone mode. The utility and its timings are fictional.
- [PostgreSQL versioning policy](https://www.postgresql.org/support/versioning/) covers minor and major releases and skipping major versions.
- [Elastic on upgrading](https://www.elastic.co/docs/deploy-manage/upgrade) gives the starting versions and the rule about release dates.
- [Semantic Versioning 2.0.0](https://semver.org/) defines major, minor and patch.
- [Upgrading GitHub.com to MySQL 8.0](https://github.blog/engineering/infrastructure/upgrading-github-com-to-mysql-8-0/) is the source for the real case.
- [SQLite user_version](https://www.sqlite.org/pragma.html#pragma_user_version) and [Python’s backup method](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.backup) support the project task.

---

[← Diagnosing a system you cannot reach](../ENV-04/README.md) · [Customer environments](../../topics/ENV.md) · [Delivering to a disconnected network →](../ENV-06/README.md)
