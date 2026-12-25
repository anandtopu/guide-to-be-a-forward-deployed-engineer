# ENV-05 · Versions, upgrades and compatibility

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 5 of 6

**35 minutes** · Intermediate · Python 3.10+ for the example · Builds on [OPS-04](../OPS-04/README.md), [DAT-09](../DAT-09/README.md)

**Goal.** Plan a supported upgrade path for customers on different versions and name the last moment each one can safely go back.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

When customers run your software themselves, they upgrade on their own calendar. An **upgrade path** is the ordered list of releases a site must install to reach the target. A **required stop** is a release on that path that cannot be skipped, usually because later releases expect the data change it makes.

A bakery rewrites its recipe cards twice. The first rewrite turns cups into grams. The second doubles every gram weight. A shop that jumps straight to the second applies it to cards that still say cups. Nothing crashes. The bread is wrong.

**Rollback** means returning to the previous working state. It gets harder once the data has changed shape, and harder again once people have entered new work.

## Scenario

You support a sample tracker that three hospital laboratories run on their own servers. Ashdown is on 3.4, Birchwood is on 3.10 and Calder is on 4.0. Security wants everyone on 4.4 this month. Each lab allows one maintenance window a night, from 22:00 to 00:00.

Release 4.0 merges two label columns into one, so 3.10 cannot read the result. A colleague suggests sending all three labs the 4.4 installer. Decide who can use it, how many nights each lab needs and when each loses its way back.

### How it works

Ask three questions before any upgrade.

| Question | Example of a rule | What breaks if you skip it |
| --- | --- | --- |
| Which versions can this release start from? | 4.0 starts from 3.10 or later | A data change runs on the wrong shape |
| Which neighboring versions can run beside it? | Agents may be older than the server, never newer | Parts of one system stop understanding each other |
| Which older program can read the data afterward? | 3.10 cannot read data changed by 4.0 | The old program starts and fails |

Real products publish these rules. GitLab, a code hosting product, lists required stops and tells administrators to let background data changes finish at each one. Kubernetes, which runs programs across many machines, says the agent on each machine must not be newer than the central API server. Look up the rule for your exact versions.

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

## Worked example

These timings are invented. In real work, measure them on a copy of each lab's data and include the backup and final checks.

| Release | Can start from | Minutes |
| --- | --- | --- |
| 3.10 | 3.4 or later | 40 |
| 4.0 | 3.10 or later | 70 |
| 4.4 | 4.0 or later | 25 |

1. **Read versions as numbers.** Release 3.10 is newer than 3.4 because ten is greater than four. As plain text the order flips, since the character 4 sorts after 1, and Ashdown could jump from 3.4 straight to 4.0.
2. **Build each path.** Ashdown needs 3.10, 4.0 and 4.4. Birchwood needs 4.0 and 4.4. Only Calder can use the 4.4 installer directly.
3. **Reserve time to go back.** A restore takes 30 minutes, so a night fits only if its upgrades plus 30 stay within 120. Ashdown's first two steps need 40 + 70 + 30 = 140. Birchwood's two steps need 70 + 25 + 30 = 125. Both exceed the window, so for these two labs each release gets its own night.

Birchwood shows why the reserve matters. Both steps would finish at 23:35, inside the window. If the final check then fails, a restore ends at 00:05 and the lab opens late. The last safe time to begin a restore is 23:30. Write it on the plan next to the name of the person who makes the call.

In the output, a bar separates one night from the next.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-05`.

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

An operator offers to start the old server, whose data directory is still there. PostgreSQL's documentation says this is unsafe, because the new server has written to the shared files. The check at 21:20 examined the two servers and could not see the import job's driver.

Copying the files would have left the old server intact, at the cost of disk space and time. A rehearsal that ran the import job would have found the old driver a week earlier.

**A fix is on its way.** A newer driver will arrive at 21:55 and needs ten minutes to install and test. What do you agree with the utility at 21:40?

<details>
<summary>Compare the fix with the last restore time</summary>

A 90-minute restore must begin by 22:00 to finish at 23:30. The fix would be proven at 22:05, five minutes too late to fall back if it fails. Ask the service owner now whether the window can extend to at least 23:35. With a yes, install the driver and restore at 22:05 if the test fails. With a no, begin the restore by 22:00 and book another night.

</details>

## Practice

### 1. Quick check

A fourth lab runs 3.2 and asks for 4.4. Which part of the release table stops you, and what do you tell them?

<details>
<summary>Check your answer</summary>

Release 3.10 starts from 3.4 or later and no listed release accepts 3.2. Say that no supported path exists yet. Ask the product team for a tested route, such as an older bridging release or an export into a fresh install.

</details>

### 2. Replan for a longer window

The labs offer a single longer window of 150 minutes per night. Restore time stays at 30.

1. Work out the nights for Ashdown and Birchwood on paper.
2. Save the example as `plan.py` in an empty folder, set `WINDOW` to 150 and compare.
3. Set `WINDOW` to 90 and predict what happens before you run it. Write one sentence to the labs explaining the result.

<details>
<summary>Check your work</summary>

At 150 minutes, Ashdown can install 3.10 and 4.0 together because 40 + 70 + 30 = 140. Adding 4.4 would need 165, so it takes a second night. Birchwood needs 125 and finishes in one night.

At 90 minutes the program raises an error for 4.0, which needs 100 minutes with its restore. Tell the labs “Release 4.0 cannot be safely undone in 90 minutes. We need at least 100, or a faster tested restore.”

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

## Sources

- [GitLab upgrade paths](https://docs.gitlab.com/update/upgrade_paths/) define required upgrade stops and say to let background migrations finish before moving on.
- [Kubernetes version skew policy](https://kubernetes.io/releases/version-skew-policy/) states which component versions may run beside each other, including the node agent rule.
- [PostgreSQL pg_upgrade](https://www.postgresql.org/docs/current/pgupgrade.html) explains, under reverting to the old cluster, how the way back depends on the link option and on whether the new server has started. The utility and its timings are fictional.

---

[← Diagnosing a system you cannot reach](../ENV-04/README.md) · [Customer environments](../../topics/ENV.md) · [Delivering to a disconnected network →](../ENV-06/README.md)
