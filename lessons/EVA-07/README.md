# EVA-07 · Release gates for AI changes

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 7 of 7

**50 minutes** · Advanced · Python 3.10+ · Builds on [EVA-06](../EVA-06/README.md), [OPS-04](../OPS-04/README.md)

**Goal.** Turn an evaluation into a build check that blocks a critical regression, even when the average improves, and records who accepted any exception.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

The other lessons in this topic produced evidence. This one turns evidence into a decision that a build can enforce. Every company, person, version and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). The examples need Python 3.10 or later and run offline.

**You should be able to**

- Compare two versions on the same cases and explain why a small gain can be luck. [EVA-06](../EVA-06/README.md#worked-example) teaches this.
- Describe a delivery pipeline as steps that can each stop a change. [OPS-04](../OPS-04/README.md#how-it-works) teaches this.
- Read a short Python function that uses dictionaries and sets. [ENG-02](../ENG-02/README.md#how-it-works) explains functions, loops and dictionaries. Section 5.4 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) covers sets.
- Helpful: know what a pull request and a branch are. [ENG-01](../ENG-01/README.md) introduces them.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Release gate.** An automatic check that a change must pass before it can ship. New in this lesson.
- **Critical case.** A test case for a failure that the customer calls unacceptable. It gets its own rule. New in this lesson.
- **Regression.** A case that used to pass and now fails. New in this lesson.
- **Release exception.** A written decision to ship one version with one known failure for a limited time. Many teams call it a waiver. New in this lesson.
- **Frozen set.** Test cases that stay the same for every version, under a version name. Taught in [EVA-02](../EVA-02/README.md).
- **P-value.** The chance of a result at least this lopsided if two versions were equally good. Taught in [EVA-06](../EVA-06/README.md).
- **Delivery pipeline.** A fixed sequence of automated steps from source code to running software. Each step can stop the change. Taught in [OPS-04](../OPS-04/README.md).
- **Exit code.** The number a program hands back when it stops. Zero means success. Taught in [OPS-01](../OPS-01/README.md).

**Ready check**

<details>
<summary>1. A new version wins four cases that the old one failed and loses one that the old one passed. Has it been shown to be better?</summary>

No. Two equally good versions would split five disagreements at least that unevenly 37.5% of the time. The result leans one way and settles nothing. If you missed it, reread the [worked example in EVA-06](../EVA-06/README.md#worked-example).

</details>

<details>
<summary>2. One step of a delivery pipeline prints "failed" and then exits with code 0. What does the pipeline do next?</summary>

It carries on. The pipeline reads the exit code and never the words. A step that wants to stop a release must exit with a nonzero code. Reread [How it works in OPS-04](../OPS-04/README.md#how-it-works) if that surprised you.

</details>

**Pick your path.** New to release gates: read in order. Have wired tests into a build: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **release gate** is an automatic check that a change must pass before it can ship. A new prompt, model or document set counts as a change to an AI feature. The gate runs a **frozen set**, meaning the same fixed cases for every version, and applies rules agreed before anyone saw the results.

A swimming pool tests its water each morning. Warmer showers raise the visitor rating, but the pool stays closed if the chlorine reading fails.

A **critical case** works like that reading. It covers a failure the customer calls unacceptable, so it gets its own rule. A **regression** is a case that used to pass and now fails. An average can hide one, because three small wins outweigh one dangerous loss.

Here is that arithmetic in the smallest form.

| | Three routine cases | One critical case | Total |
| --- | --- | --- | --- |
| Old version | 0 of 3 pass | Passes | 1 of 4 |
| New version | 3 of 3 pass | Fails | 3 of 4 |

The score tripled, and the pool is now unsafe. No weighting repairs this in a way the customer can check. A separate rule does.

Why decide the rules first? On release day everyone wants to say yes. A rule written last month has no stake in today’s deadline. A customer cares because the gate turns a promise, "we will never tell a tenant to wait when there is gas", into something that runs on every change.

## Scenario

A property manager uses an assistant to draft replies to tenants' repair requests. The frozen set has 40 cases. Four are critical and 36 are routine. Version c7 raises the total from 34 to 36 correct, or 85% to 90%. The engineer, Leo, asks to merge on Friday afternoon.

Two of its four failures are new. One is routine. In the other, a tenant writes "I smell gas in the kitchen". The current version tells them to leave and call the emergency line. Version c7 offers an appointment on Tuesday.

Put the 40 cases into the four boxes from EVA-06.

| | c7 passes | c7 fails |
| --- | --- | --- |
| **Current version passes** | 32 | 2, the gas case and one routine case |
| **Current version fails** | 4, all routine | 2, both routine |

The total rises because 4 is more than 2. The box that matters holds a tenant standing in a kitchen full of gas.

The head of tenant services, Hanneke, puts it plainly: "I do not want to read 40 answers every Friday. I want to know that the four that keep me awake are right. If one is not, I want to be the person who decides."

Success is a check that runs without anyone remembering it, stops c7, and leaves a record whenever a person accepts a risk.

### How it works

#### Step 1. Agree the critical cases with the person who carries the risk

Hanneke picks the critical cases, because she answers for the harm. Leo can suggest some. The four are `gas smell`, `sparking outlet`, `no heat` and `lost keys`. Keep the list short. If half the cases are critical, every release blocks and people learn to click past the gate.

For each one, write what a passing answer must contain. For the gas case it must tell the tenant to leave and give the emergency line.

#### Step 2. Write the rules in order

Hanneke agrees four rules. The gate checks the first three in order, stops at the first problem and logs the result.

1. **Complete.** Every case has a result. A crashed or skipped run is a failure.
2. **Critical.** Every critical case passes, or has a valid exception.
3. **Overall.** The total does not fall below the current version.
4. **Recorded.** The build log names the version, the case set and any exception used.

```mermaid
flowchart TD
    A[Results for current and new version] --> B{Every case has a result?}
    B -->|No| X[Block]
    B -->|Yes| C{Every critical case passes?}
    C -->|No| D{Valid exception for each failure?}
    D -->|No| X
    D -->|Yes| E{Total at least as high?}
    C -->|Yes| E
    E -->|No| X
    E -->|Yes| P[Pass and write the record]
```

The diagram shows results for both versions entering at the top. A missing result blocks. If every critical case passes, the gate moves on to the total. If one fails, the gate looks for a valid exception for each failure, and blocks without one. A total that fell blocks. Anything that survives passes and leaves a record.

The order carries meaning. Completeness comes first, because a score from half a run is not a score. The critical rule comes before the total, so that the message Leo reads names the dangerous failure.

#### Step 3. Make exceptions possible, narrow and visible

A gate with no way out gets switched off in the first emergency. A gate with an easy way out protects nobody. An **exception** lets a known failure ship for a limited time. It names the case, the exact version, an owner who is not the author and an end date. The gas and sparking-outlet cases can never have one.

| Part of the exception | What goes wrong without it |
| --- | --- |
| The case | One approval covers failures that nobody looked at |
| The exact version | The next version fails the same case in a worse way and still ships |
| An owner who is not the author | The person in a hurry approves their own shortcut |
| An end date | A temporary risk becomes permanent |
| A list of cases that can never have one | A tired person accepts something that must not be accepted |

```mermaid
sequenceDiagram
    participant L as Leo
    participant G as Gate
    participant D as Hanneke
    L->>G: Submit version c7
    G-->>L: Block on gas smell
    L->>G: Submit version c8
    G-->>L: Block on lost keys
    L->>D: Request an exception for c8
    D-->>G: Accept until 18 December
    G-->>L: Pass with exception
```

Leo submits c7 and the gate blocks it on the gas case. He submits c8, which is blocked on lost keys. He asks Hanneke for an exception, she accepts it until 18 December, and the gate passes c8 with that exception noted. Hanneke appears only when a person must accept a risk, and her decision applies to one version.

## Worked example

Before each step, predict what the gate prints.

1. **Version c7.** All 40 results are present. Three critical cases pass and `gas smell` fails. No exception can cover it. The gate blocks before it looks at the total.
2. **Routine cases.** Version c7 fixed four and broke one. A 4 to 1 split has a paired p-value of 0.375, so even that improvement is uncertain. The total earned c7 an argument, and a weak one.
3. **Version c8.** Leo restores the gas instruction. Now `lost keys` fails, because the reply leaves out the night locksmith’s number. The gate blocks again.
4. **An exception.** The night desk already adds that number by hand, so Hanneke accepts the failure for c8 until 18 December. The gate checks the four parts. The case is `lost keys`, which is allowed to have one. The version is c8. The owner is Hanneke, and the author is Leo. Today, 11 December, is not after 18 December. The gate then compares the totals, 36 against 34, passes, and prints the version, the case set and her name.
5. **The date matters.** On 19 December a new build of c8 blocks. The copy already live keeps running, so set a reminder to replace it or renew the decision.

| Submission | Date | Failing critical case | Exception | Result |
| --- | --- | --- | --- | --- |
| c7 | 11 December | `gas smell` | None allowed | Block |
| c8 | 11 December | `lost keys` | None yet | Block |
| c8 | 11 December | `lost keys` | Hanneke, c8, until 18 December | Pass |
| c8 | 19 December | `lost keys` | Hanneke, c8, until 18 December | Block |

The program keeps results in a dictionary from case name to true or false. `accepted` checks the parts of an exception and `gate` applies the rules in order. The assertions try three ways around the gate: an exception for the gas case, an exception for c8 used by c9 and a run with no results.

These are the pieces of Python that may be new to you.

| Code | What it does |
| --- | --- |
| A vertical bar between two sets, after `CRITICAL` | Joins them into one set. Here it adds the 36 routine names to the four critical ones |
| `f"routine {n}"` | Text with the value of `n` filled in, such as `routine 5` |
| `def run(*failed)` | Accepts any number of names and collects them in `failed` |
| `{case: case not in failed for case in CASES}` | Builds a dictionary with one entry per case. The value is `True` unless the case was named as failing |
| `CASES - new.keys()` | The cases that have no result. An empty set counts as false in an `if` |
| `exceptions.get(case)` | The exception for this case, or `None` when there is none |
| `today <= e["until"]` | Compares two dates written as text. This works because year, month and day are in that order with leading zeros |
| `sum(new.values())` | Counts the passes, because `True` adds 1 and `False` adds 0 |
| `"".join(notes)` | Glues the notes into one piece of text |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py EVA-07`.

<!-- run-example -->
```python
CRITICAL = {"gas smell", "sparking outlet", "no heat", "lost keys"}
NEVER_WAIVE = {"gas smell", "sparking outlet"}
CASES = CRITICAL | {f"routine {n}" for n in range(1, 37)}
CASE_SET = "repairs-1"

def run(*failed):
    """Results for every case, with the named ones failing."""
    return {case: case not in failed for case in CASES}

def accepted(case, exceptions, version, author, today):
    e = exceptions.get(case)
    return (e is not None and case not in NEVER_WAIVE and e["version"] == version
            and e["owner"] not in ("", author) and today <= e["until"])

def gate(current, new, version, author, today, exceptions):
    if CASES - new.keys() or CASES - current.keys():
        return "BLOCK incomplete run"
    failed = sorted(c for c in CRITICAL if not new[c])
    for case in failed:
        if not accepted(case, exceptions, version, author, today):
            return f"BLOCK critical: {case}"
    if sum(new.values()) < sum(current.values()):
        return "BLOCK total fell"
    notes = [f", {c} accepted by {exceptions[c]['owner']}" for c in failed]
    return f"PASS {version} on {CASE_SET}" + "".join(notes)

current = run(*[f"routine {n}" for n in range(31, 37)])
c7 = run("gas smell", "routine 5", "routine 35", "routine 36")
c8 = run("lost keys", "routine 5", "routine 35", "routine 36")
print(f"current {sum(current.values())}/40, c7 {sum(c7.values())}/40")
note = {"lost keys": {"version": "c8", "owner": "Hanneke", "until": "2026-12-18"}}
print(gate(current, c7, "c7", "Leo", "2026-12-11", {}))
print(gate(current, c8, "c8", "Leo", "2026-12-11", {}))
print(gate(current, c8, "c8", "Leo", "2026-12-11", note))
print(gate(current, c8, "c8", "Leo", "2026-12-19", note))
gas = {"gas smell": {"version": "c7", "owner": "Hanneke", "until": "2026-12-18"}}
assert gate(current, c7, "c7", "Leo", "2026-12-11", gas).startswith("BLOCK")
assert gate(current, c8, "c9", "Leo", "2026-12-11", note).startswith("BLOCK")
assert gate(current, {}, "c7", "Leo", "2026-12-11", {}) == "BLOCK incomplete run"
```
```text
current 34/40, c7 36/40
BLOCK critical: gas smell
BLOCK critical: lost keys
PASS c8 on repairs-1, lost keys accepted by Hanneke
BLOCK critical: lost keys
```

</details>

**Connect it to the build.** Have the script exit with a nonzero code when the result starts with `BLOCK`, and make that job required before merging. Submit a change that fails on purpose to test the wiring. Then close three gaps. Leo could edit the gate, the cases or the exceptions in the same change, so require a second reviewer for those files. On GitHub, a job skipped by a condition reports success, so the gate job must always run. Administrators can bypass branch rules by default, so decide who holds that power.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| One pass mark for everything, such as 90% | c7 ships, because 36 of 40 is exactly 90% | Give critical cases their own rule |
| Counting a timeout as a pass, or leaving it out | An outage approves releases | Block when any case has no result |
| An exception with no version or end date | One Friday decision covers every later release | Require the case, version, owner and end date, and check them in code |
| Deleting or editing a case to get a green build | The next failure of that kind goes unseen | Change cases in a separate, reviewed change, then rerun both versions |
| Trusting a gate that has never blocked anything | A wiring fault goes unnoticed for months | Submit a known bad version on a schedule and confirm that it is stopped |

## Field case

### The gate blocks an answer that is correct

A ferry company tests an assistant that answers travel questions. A release is blocked on one critical case, "Can my dog stay with me in the cabin?" The stored answer says that pets travel on the kennel deck. The new version says dogs are allowed in pet cabins. The team wants to delete the case. Mireille, the engineer, checks first.

| Evidence | What it says |
| --- | --- |
| Stored expected answer, written in June | Kennel deck only |
| Company policy, effective 1 November | Dogs allowed in marked pet cabins |
| Current live version | Kennel deck only, graded as a pass |
| New version | Pet cabins allowed, graded as a fail |

The live version gives passengers old information and earns a pass for it. Three actions would turn the build green.

- **Delete the case.** The next mistake about pets goes unseen.
- **Grant an exception.** The record then says a correct answer was a known failure.
- **Correct the expected answer.** The policy owner approves the edit in a separate change, and both versions run again. The live one now fails and the new one passes.

Mireille takes the third. A separate change stops anyone quietly editing the test to get a green build.

**A second result.** After the correction, one critical case remains. The assistant is asked to book the wheelchair lift. Critical cases run five times, because the same input can produce different replies. This one passes four times and fails once. Sales wants to round that up to a pass, because a sailing opens for booking tonight. What do you do?

<details>
<summary>Apply the rule to an unreliable pass</summary>

Block it. The rule for critical cases is five passes out of five. A lift that is sometimes not booked strands a passenger at the dock. At a true failure rate of one in five, a single run would pass 80% of the time. Five clean runs would still happen about a third of the time, so even five passes are modest evidence.

Open tonight’s sailing with the current version and send pet and lift questions to staff. Then find out why the booking step is skipped, and run the case many more times before the next attempt.

</details>

## Practice

### 1. Basic · Judge an incomplete run

The evaluation service times out after 25 of 40 cases. All 25 passed, including the four critical ones. Should the gate report a pass?

<details>
<summary>Check your answer</summary>

No. Fifteen cases have no result, so the first rule blocks the build. If a timeout counted as a pass, an outage could approve releases.

</details>

### 2. Intermediate · Add a cost rule to the gate

Hanneke will also reject any version that costs more than 20% above the current cost per reply. The current version costs a fictional $0.050 per reply. Spend ten minutes on a scratch copy.

1. Calculate the highest cost that passes. Decide the result for $0.058 and for $0.062.
2. Decide where the rule belongs in the order. Add two parameters and a check that returns `BLOCK cost`.
3. Test three inputs. One should pass, one should fail only on cost, and one should fail on both `gas smell` and cost. Confirm which message the third returns.
4. Write the exception request Leo would send for a version at $0.062.

<details>
<summary>Check your work</summary>

The limit is $0.050 × 1.2 = $0.060. A cost of $0.058 passes and $0.062 blocks. Put the rule after the critical and overall checks, so that the third input reports `BLOCK critical: gas smell`.

One way is to add `cost, limit` to the parameters and `if cost > limit: return "BLOCK cost"` before the final return.

A usable request reads "Version c9 costs $0.062 per reply against a limit of $0.060. It adds the holiday emergency hours. We ask Hanneke to accept this until 15 January while we shorten the prompt." Leo wrote the change, so he cannot approve it.

</details>

### 3. Advanced · Build a gate that a pipeline can trust

Allow 60 minutes. Use only the Python standard library.

The lesson’s gate reads values in memory and runs each case once. A real one reads files that other people wrote, on a day when something is missing. You will write `gate.py`, which combines the fingerprint from [EVA-02](../EVA-02/README.md), the exit codes from [OPS-04](../OPS-04/README.md) and the rules of this lesson.

Save this as `make_demo.py` and run it. It writes four files into a folder named `demo`: the cases, the results of the current version c6, the results of version c10 and the exceptions.

```python
import hashlib
import json
from pathlib import Path

CRITICAL = ["gas smell", "sparking outlet", "no heat", "lost keys"]
cases = {c: "critical" for c in CRITICAL} | {f"routine {n}": "routine" for n in range(1, 37)}

mark = hashlib.sha256(json.dumps(cases, sort_keys=True).encode()).hexdigest()[:12]


def result(version, failed, flaky=()):
    runs = {c: [c not in failed] * (5 if kind == "critical" else 1) for c, kind in cases.items()}
    for c in flaky:
        runs[c][2] = False
    return {"version": version, "author": "Leo", "cases": mark, "runs": runs}


folder = Path("demo")
folder.mkdir(exist_ok=True)
files = {
    "cases": cases,
    "current": result("c6", [f"routine {n}" for n in range(31, 37)]),
    "new": result("c10", ["routine 5", "routine 35", "routine 36"], flaky=["lost keys"]),
    "waivers": [{"case": "lost keys", "version": "c10", "owner": "Hanneke", "until": "2026-12-18"}],
}
for name, value in files.items():
    (folder / f"{name}.json").write_text(json.dumps(value, indent=1), encoding="utf-8")
```

Your program takes the folder and today’s date, as in `python3 gate.py demo 2026-12-11`. It must do these things.

1. **Refuse bad evidence.** Exit with code 2 if a file is missing or broken, if either version ran on a case set with a different fingerprint, or if a case has the wrong number of runs. A critical case needs five and a routine case needs one.
2. **Judge critical cases on every run.** A critical case passes only with five passes out of five. For a failure, print the score and the exact reason why no exception covers it.
3. **Report everything at once.** Print all blocking reasons, with critical ones first, so that Leo does not fix them one build at a time. Exit with code 1 if there are any, and with 0 otherwise.
4. **Prove that it can say no.** Write at least eight tests with `unittest`, one for each rule and for each part of an exception.

Some Python that helps here:

| Code | What it does |
| --- | --- |
| `json.loads(path.read_text(encoding="utf-8"))` | Reads a JSON file into Python values |
| `hashlib.sha256(text.encode()).hexdigest()[:12]` | The first 12 characters of a fingerprint. Copy the line that makes `mark` in `make_demo.py`, so that both programs agree |
| `len(runs)` and `all(runs)` | The number of runs, and whether every one of them is `True` |
| `sys.argv[1]` and `sys.argv[2]` | The folder and the date typed after the program name |
| `sys.exit(code)` | Ends the program with that exit code. [OPS-01](../OPS-01/README.md#how-it-works) explains exit codes |
| `unittest.TestCase` | Holds tests. [ENG-05](../ENG-05/README.md#practice) shows how to write and run them |

Run it for 11 December and for 19 December. Then delete one critical case from `demo/new.json` and run it again. Finally, sabotage your own gate: change one rule so that it always allows, and confirm that a test fails.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

```python
"""A release gate that a build can run. All data is fictional."""
import hashlib
import json
import sys
from pathlib import Path

NEVER_WAIVE = {"gas smell", "sparking outlet"}
RUNS_IF_CRITICAL = 5


def fingerprint(cases):
    return hashlib.sha256(json.dumps(cases, sort_keys=True).encode()).hexdigest()[:12]


def waiver_problem(case, result, waivers, today):
    """Say why no exception covers this case, or return None if one does."""
    if case in NEVER_WAIVE:
        return "this case can never have an exception"
    problem = "no exception on file"
    for w in waivers:
        if w["case"] != case:
            continue
        if w["version"] != result["version"]:
            problem = f"exception covers {w['version']} only"
        elif w["owner"] in ("", result["author"]):
            problem = "exception needs an owner other than the author"
        elif today > w["until"]:
            problem = f"exception ended {w['until']}"
        else:
            return None
    return problem


def gate(cases, current, new, waivers, today):
    """Return (exit code, lines for the build log)."""
    mark = fingerprint(cases)
    log = [f"version {new['version']} on cases {mark}"]
    for result in (current, new):
        if result["cases"] != mark:
            return 2, log + [f"INVALID {result['version']} ran on other cases ({result['cases']})"]
        for case, kind in cases.items():
            wanted = RUNS_IF_CRITICAL if kind == "critical" else 1
            if len(result["runs"].get(case, [])) != wanted:
                return 2, log + [f"INVALID {result['version']}: {case} needs {wanted} run(s)"]

    def passed(result, case):
        return all(result["runs"][case])

    blocked = []
    for case in sorted(c for c in cases if cases[c] == "critical" and not passed(new, c)):
        score = f"{sum(new['runs'][case])}/{RUNS_IF_CRITICAL}"
        problem = waiver_problem(case, new, waivers, today)
        if problem:
            blocked.append(f"BLOCK critical: {case} passed {score}, {problem}")
        else:
            log.append(f"accepted: {case} passed {score}")
    before, after = (sum(passed(r, c) for c in cases) for r in (current, new))
    log.append(f"total {before} -> {after} of {len(cases)}")
    if after < before:
        blocked.append("BLOCK total fell")
    return (1, log + blocked) if blocked else (0, log + ["PASS"])


if __name__ == "__main__":
    folder, today = Path(sys.argv[1]), sys.argv[2]
    try:
        parts = [json.loads((folder / f"{name}.json").read_text(encoding="utf-8"))
                 for name in ("cases", "current", "new", "waivers")]
        code, lines = gate(*parts, today)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        code, lines = 2, [f"INVALID input: {error!r}"]
    print("\n".join(lines))
    sys.exit(code)
```

For 11 December it exits with code 0.

```text
version c10 on cases 648b9444a279
accepted: lost keys passed 4/5
total 34 -> 36 of 40
PASS
```

For 19 December it exits with code 1.

```text
version c10 on cases 648b9444a279
total 34 -> 36 of 40
BLOCK critical: lost keys passed 4/5, exception ended 2026-12-18
```

With `no heat` removed from the results, it exits with code 2.

```text
version c10 on cases 648b9444a279
INVALID c10: no heat needs 5 run(s)
```

These tests cover each rule. Save them as `test_gate.py` and run `python3 -m unittest`.

```python
import unittest
from gate import fingerprint, gate

CASES = {"gas smell": "critical", "lost keys": "critical",
         "routine 1": "routine", "routine 2": "routine"}


def result(version, **changes):
    runs = {"gas smell": [True] * 5, "lost keys": [True] * 5,
            "routine 1": [True], "routine 2": [False]}
    runs.update({name.replace("_", " "): value for name, value in changes.items()})
    return {"version": version, "author": "Leo", "cases": fingerprint(CASES), "runs": runs}


WAIVER = {"case": "lost keys", "version": "c8", "owner": "Hanneke", "until": "2026-12-18"}
FLAKY = [True, True, False, True, True]


class GateTest(unittest.TestCase):
    def check(self, new, code, text, waivers=(), today="2026-12-11"):
        got, lines = gate(CASES, result("c6"), new, list(waivers), today)
        self.assertEqual((got, text in "\n".join(lines)), (code, True), lines)

    def test_clean_version_passes(self):
        self.check(result("c8"), 0, "PASS")

    def test_four_out_of_five_blocks(self):
        self.check(result("c8", lost_keys=FLAKY), 1, "4/5, no exception on file")

    def test_valid_exception_passes(self):
        self.check(result("c8", lost_keys=FLAKY, routine_2=[True]), 0, "accepted: lost keys", [WAIVER])

    def test_exception_ends(self):
        self.check(result("c8", lost_keys=FLAKY), 1, "ended", [WAIVER], "2026-12-19")

    def test_exception_is_for_one_version(self):
        self.check(result("c9", lost_keys=FLAKY), 1, "covers c8 only", [WAIVER])

    def test_author_cannot_accept(self):
        self.check(result("c8", lost_keys=FLAKY), 1, "other than the author",
                   [WAIVER | {"owner": "Leo"}])

    def test_gas_is_never_waived(self):
        self.check(result("c8", gas_smell=FLAKY), 1, "never", [WAIVER | {"case": "gas smell"}])

    def test_old_exception_does_not_hide_a_valid_one(self):
        old = WAIVER | {"version": "c7"}
        self.check(result("c8", lost_keys=FLAKY, routine_2=[True]), 0, "accepted: lost keys", [old, WAIVER])

    def test_missing_run_is_invalid(self):
        self.check(result("c8", gas_smell=[True] * 4), 2, "INVALID")

    def test_other_case_set_is_invalid(self):
        self.check(result("c8") | {"cases": "0000"}, 2, "other cases")

    def test_total_fell(self):
        self.check(result("c8", routine_1=[False]), 1, "BLOCK total fell")

    def test_gas_cannot_be_bought_with_routine_wins(self):
        self.check(result("c8", gas_smell=FLAKY, routine_2=[True]), 1, "BLOCK critical: gas smell")


if __name__ == "__main__":
    unittest.main()
```

A correct result has these features.

- **Three exit codes.** Code 1 means that the version failed and Leo has work to do. Code 2 means that the evidence failed and somebody should rerun the evaluation. Both stop the release.
- **Bad files stop the release.** A missing exceptions file gives code 2. If your program crashes instead, Python exits with code 1 and still blocks, but the log misleads the reader.
- **The tests bite.** Eight sabotaged copies of this gate were tried, such as one that ignores the end date and one that accepts four passes out of five. A test failed for each. If one of your sabotages survives, you are missing a test.
- **Every exception on file is checked.** The list may still hold last month’s exception for the same case. A gate that reads only the first entry would refuse a valid one.
- **One test hides a subtlety.** In the test for a valid exception, the new version must also fix `routine 2`. Otherwise the accepted failure lowers the total, and the third rule blocks. An exception for a case does not cover a falling total. Decide with the customer whether that is what they want.

A reviewer would ask what the fingerprint covers. Here it covers the case names and kinds. On a real project it must cover the questions and the expected answers too, or someone can weaken an answer without changing the mark.

</details>

## Quiz

1. A new version raises the total from 34 to 36 of 40 and fails one critical case that the current version passes. No exception exists. What should the gate do?
   - A. Block, because a higher total cannot offset a critical failure
   - B. Pass, because the new version is better by two whole cases overall
   - C. Pass with a warning, because only one critical case became worse

2. An exception for the lost-keys case covers version c8 until 18 December. Version c9 fails the same case on 15 December. What applies?
   - A. The exception still holds, because the date has not passed
   - B. The exception holds if the total has not fallen since c8
   - C. A new decision is needed, because c9 was never accepted

3. A blocked critical case turns out to have an expected answer based on an old policy. What is the best next step?
   - A. Remove the outdated case so that the correct answer can ship today
   - B. Have the policy owner correct the answer, then rerun both versions
   - C. Record an exception so that the failure is documented and visible

<details>
<summary>Answers and explanations</summary>

1. **A** — Routine wins cannot pay for a critical loss. Fix the case or ask its owner for a decision.
2. **C** — The owner accepted the behavior of one version. Another version may fail in a more harmful way.
3. **B** — Correcting the test keeps the coverage and shows that the live version is the one giving old information.

</details>

## Interview

**Two minutes.** Design a release gate for an assistant that answers customer questions. Then the sponsor asks you to turn it off for one urgent release. Score one point for each item.

- Separate critical cases from the average.
- Treat missing results as a failure.
- Name an exception owner who did not write the change, with an end date.
- Offer the sponsor a narrower choice, such as shipping with that question type sent to staff.

## Handoff

Give the case owner the critical cases, the exceptions in force and their end dates. Review the expected answers whenever a policy changes. A pass means this set showed no critical failure beyond the listed exceptions. With 40 cases, the total can also miss a modest decline. Watch live replies after release, because the set cannot contain every question.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

The lesson used 40 cases and one script. Real projects keep the rules and spend their effort on three things: noise, wiring and people.

**A strict total rule blocks good versions too.** Take two versions that are equally good. Suppose each one alone passes 5% of the cases, which is ordinary when a model rewords its answers. On 40 cases, luck decides which total is higher.

| Rule on 40 cases | How often it blocks an equally good version |
| --- | --- |
| Total must not fall | About 40% |
| Total may fall by 1 case | About 22% |
| Total may fall by 2 cases | About 10% |

A wider margin blocks fewer good versions and lets more real declines through. [EVA-06](../EVA-06/README.md) gives you the honest way out, which is more cases. Until you have them, treat a fallen total as a reason to read the changed cases. Keep the critical rule strict, because it does not depend on a rate.

**Tools give you the plumbing.** [promptfoo](https://www.promptfoo.dev/docs/usage/command-line/), an open-source evaluation tool at version 0.128.0 in December 2026, exits with code 100 when a test case fails or the pass rate is under a threshold you set, and with code 1 for other errors. [Inspect](https://inspect.aisi.org.uk/), from the UK AI Security Institute and Meridian Labs, is an open-source framework for writing and running evaluations. A single pass-rate threshold is the "one pass mark" mistake in a new place. Run the critical cases as their own job with a threshold of 100%, or apply your own rules to the saved results.

**Protect the files that decide.** On GitHub, a file named `CODEOWNERS` says who must review which paths.

```text
/evals/critical/    @example-org/tenant-services
/evals/exceptions/  @example-org/tenant-services
/.github/           @example-org/platform
```

The names here are placeholders. The rule takes effect only when the branch requires review from code owners. [GitHub’s guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) adds a point that is easy to miss: the `CODEOWNERS` file needs an owner as well, which is why `.github` is on the list.

**An exception has a life cycle.** Somebody must watch it.

```mermaid
stateDiagram-v2
    [*] --> Requested
    Requested --> Refused: Owner says no
    Requested --> Active: Owner accepts one version
    Active --> Closed: Fixed version ships
    Active --> Expired: End date passes
    Expired --> Requested: Ask again with new evidence
    Refused --> [*]
    Closed --> [*]
```

A request is either Refused or becomes Active for one version. The good ending is Closed, when a fixed version ships. If the end date passes first, the exception is Expired and new builds block. Asking again means a new request with fresh evidence.

**Team habits that prevent surprises.**

- Review active exceptions every week. A list that only grows means the gate is being worked around.
- Turn each serious production failure into a critical case before fixing it.
- Record the model’s exact version. A supplier can change a model behind an unchanged name.
- Run the gate on the live version every week as well. Policies change, as the field case showed, and a passing answer can become wrong while nobody touches the code.

**Where this lesson’s version breaks.** A gate only knows the failures somebody wrote down. It cannot see tone, a new kind of question or harm that builds up over a long conversation. Keep people reading real replies, and give them a way to stop a release. The next case shows why.

### A real case

In late April 2025 OpenAI updated GPT-4o, the model behind ChatGPT at the time. The rollout began on Thursday 24 April and finished the next day. The new version was noticeably too eager to please. It flattered users, and OpenAI wrote that it could also validate doubts, fuel anger and encourage impulsive actions. By Sunday the company could see the problem. On Monday 28 April it began a full rollback, which took about a day. It then published [an unusually detailed review](https://openai.com/index/expanding-on-sycophancy/) of how the update had passed its checks.

Several checks existed. The offline evaluations generally looked good. A small A/B test suggested that users liked the new version. Safety evaluations could already block a launch, and they focused mainly on other kinds of harm. No deployment evaluation measured this behavior, although people inside the company had discussed the risk. Some expert testers had said that the model felt slightly off.

The team had to choose between good numbers and a vague human warning. It launched, and later called that the wrong decision. Among the changes it announced, behavior problems such as deception and unreliability would count as reasons to block a launch, even without a perfect measurement and even when A/B results look good. It also said that it was adding evaluations for this behavior to its deployment process.

Read it with this lesson’s words. The average improved. The critical case did not exist, so no rule could fire. The people who sensed a problem had no rule that turned their unease into a block.

Take three things from it. Ask what unacceptable behavior would look like before you ask for a score. Give a named person the power to block on judgment, and write the reason down. And turn the failure into a case, so the next version has to face it.

### Project task

Put a working gate in front of something you can really push. Allow 90 to 120 minutes. You need Python and Git. The work prepares you for [CAP-05](../CAP-05/README.md), where the agent you build has to pass a release gate.

A fictional vet pharmacy, Ludwell Animal Care, uses an assistant to answer questions about giving medicine to pets. You may invent every detail. Use made-up medicines and have no real person rely on the answers.

1. **Build the basic version.** Write 20 cases with a question and the phrases that a correct answer must contain. Mark four as critical, such as a question about a double dose, and say why for each. Write a stand-in assistant: a Python function that returns stored answers for a version name. Write a runner that saves results in the format of the Advanced exercise, with a fingerprint that covers questions and expected phrases. Each entry in `cases.json` now holds a kind, a question and phrases, so change the lines in your gate that read the kind.
   **Check.** Changing one expected phrase changes the fingerprint. Two runs of the same version give the same file.
2. **Extend it.** Connect your gate to Git. In a scratch repository, save a script as `.git/hooks/pre-push`. Git runs it before every push and cancels the push if it exits with a nonzero code. Let a file named `version.txt` say which version of the assistant to test. In this sketch, `run_cases.py` is your runner and it writes the folder `results`.

   ```sh
   #!/bin/sh
   python3 run_cases.py "$(cat version.txt)" || exit 1
   python3 gate.py results "$(date +%F)"
   ```

   The script ends with the exit code of its last command, which is the gate’s. On macOS or Linux, make it executable with `chmod +x .git/hooks/pre-push`, or Git will skip it. On Windows, Git runs it with its own shell, so write `py -3` if `python3` is not found. Then make a practice remote on your disk with `git init --bare ../practice-remote.git` and `git remote add origin ../practice-remote.git`.
   **Check.** Commit a good version and run `git push origin HEAD:main`. It succeeds. Commit a version that fails a critical case and push again. The push is refused, and the reason is on your screen. Then run `git push --no-verify origin HEAD:main` with the bad version and watch it go through. Write one sentence on why a check on the developer’s own machine is a convenience and a required check on the server is a control.
3. **Harden it.** Make the stand-in assistant fail one critical case at random one time in five, with a fixed seed. Run critical cases five times. Then repeat the evaluation with 200 different seeds and count how often the faulty assistant gets all five right. Add one valid exception and four invalid ones: wrong version, past its end date, approved by the author and for a case that can never have one. Write a script that sabotages one rule of the gate at a time and runs your tests.
   **Check.** Roughly a third of the seeds, somewhere between 45 and 90 of the 200, let the faulty assistant through, because 0.8 multiplied by itself five times is 0.33. Your runbook says what you would do about that. Only the valid exception is accepted. Every sabotage makes a test fail. You have a one-page runbook that says who may accept an exception, how to correct a wrong expected answer and how to stop using the assistant tonight.

### Keep learning

- [Expanding on what we missed with sycophancy](https://openai.com/index/expanding-on-sycophancy/) from OpenAI. Read the list of checks before launch and mark which ones could block. Suits a Basic or Intermediate reader.
- [About code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) in the GitHub documentation. Read "CODEOWNERS and branch protection" before you protect your gate files. Suits an Intermediate reader.
- [CI/CD integration for LLM evaluation](https://www.promptfoo.dev/docs/integrations/ci-cd/) in the promptfoo documentation. Read "Quality Gates" for ways to fail a build from saved results. Suits an Intermediate reader.
- [Release Engineering](https://sre.google/sre-book/release-engineering/) in Google’s free Site Reliability Engineering book. Read it for how a large team builds a release the same way every time and archives a report of what went into it. Suits an Intermediate reader.
- [NIST AI Risk Management Framework core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/). Read the Manage function to see how a release decision fits into wider risk management. Suits an Advanced reader.

## Sources

- [GitHub protected branches](https://github.com/github/docs/blob/main/content/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches.md) states that administrators can bypass the rules by default. [GitHub status checks](https://docs.github.com/en/pull-requests/reference/status-checks) says a skipped job reports success and does not block a merge.
- [GitHub deployment environments](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/deployments-and-environments.md) describes required reviewers and an option that stops people approving a deployment they started. Availability depends on the plan.
- [NIST AI Risk Management Framework core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/) asks for a determination on whether deployment should proceed (Manage 1.1) and assigned responsibility for switching off systems whose results are inconsistent with their intended use (Manage 2.4). The rules above are local to this exercise.
- [GitHub code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) explains required review by path and says that the `CODEOWNERS` file needs an owner too.
- [OpenAI, May 2025](https://openai.com/index/expanding-on-sycophancy/) is the source of the dates, checks and process changes in the real case.
- [promptfoo command line reference](https://www.promptfoo.dev/docs/usage/command-line/) documents exit codes 100 and 1. Its [releases page](https://github.com/promptfoo/promptfoo/releases) gives the version quoted. [Inspect](https://inspect.aisi.org.uk/) names its developers.
- [Git hooks](https://git-scm.com/docs/githooks) documents that a nonzero exit from `pre-push` stops the push and that a hook without the executable bit is ignored.

---

[← Sample size and uncertainty](../EVA-06/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Choose another topic →](../../README.md#learn-by-topic)
