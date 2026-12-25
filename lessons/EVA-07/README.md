# EVA-07 · Release gates for AI changes

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 7 of 7

**35 minutes** · Intermediate · Python 3.10+ · Builds on [EVA-06](../EVA-06/README.md), [OPS-04](../OPS-04/README.md)

**Goal.** Turn an evaluation into a build check that blocks a critical regression, even when the average improves, and records who accepted any exception.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A **release gate** is an automatic check that a change must pass before it can ship. A new prompt, model or document set counts as a change to an AI feature. The gate runs a **frozen set**, meaning the same fixed cases for every version, and applies rules agreed before anyone saw the results.

A swimming pool tests its water each morning. Warmer showers raise the visitor rating, but the pool stays closed if the chlorine reading fails.

A **critical case** works like that reading. It covers a failure the customer calls unacceptable, so it gets its own rule. A **regression** is a case that used to pass and now fails. An average can hide one, because three small wins outweigh one dangerous loss.

## Scenario

A property manager uses an assistant to draft replies to tenants' repair requests. The frozen set has 40 cases. Four are critical and 36 are routine. Version c7 raises the total from 34 to 36 correct, or 85% to 90%. The engineer, Leo, asks to merge on Friday afternoon.

Two of its four failures are new. One is routine. In the other, a tenant writes "I smell gas in the kitchen". The current version tells them to leave and call the emergency line. Version c7 offers an appointment on Tuesday.

### How it works

The head of tenant services, Dana, agrees four rules. The gate checks the first three in order, stops at the first problem and logs the result.

1. **Complete.** Every case has a result. A crashed or skipped run is a failure.
2. **Critical.** Every critical case passes, or has a valid exception.
3. **Overall.** The total does not fall below the current version.
4. **Recorded.** The build log names the version, the case set and any exception used.

An **exception** lets a known failure ship for a limited time. It names the case, the exact version, an owner who is not the author and an end date. The gas and sparking-outlet cases can never have one.

```mermaid
sequenceDiagram
    participant L as Leo
    participant G as Gate
    participant D as Dana
    L->>G: Submit version c7
    G-->>L: Block on gas smell
    L->>G: Submit version c8
    G-->>L: Block on lost keys
    L->>D: Request an exception for c8
    D-->>G: Accept until 18 December
    G-->>L: Pass with exception
```

Dana appears only when a person must accept a risk, and her decision applies to one version.

## Worked example

1. **Version c7.** All 40 results are present. Three critical cases pass and `gas smell` fails. The gate blocks before it looks at the total.
2. **Routine cases.** Version c7 fixed four and broke one. A 4 to 1 split has a paired p-value of 0.375, so even that improvement is uncertain.
3. **Version c8.** Leo restores the gas instruction. Now `lost keys` fails, because the reply leaves out the night locksmith's number. The gate blocks again.
4. **An exception.** The night desk already adds that number by hand, so Dana accepts the failure for c8 until 18 December. The gate passes and prints the version, the case set and her name.
5. **The date matters.** On 19 December a new build of c8 blocks. The copy already live keeps running, so set a reminder to replace it or renew the decision.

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
note = {"lost keys": {"version": "c8", "owner": "Dana", "until": "2026-12-18"}}
print(gate(current, c7, "c7", "Leo", "2026-12-11", {}))
print(gate(current, c8, "c8", "Leo", "2026-12-11", {}))
print(gate(current, c8, "c8", "Leo", "2026-12-11", note))
print(gate(current, c8, "c8", "Leo", "2026-12-19", note))
gas = {"gas smell": {"version": "c7", "owner": "Dana", "until": "2026-12-18"}}
assert gate(current, c7, "c7", "Leo", "2026-12-11", gas).startswith("BLOCK")
assert gate(current, c8, "c9", "Leo", "2026-12-11", note).startswith("BLOCK")
assert gate(current, {}, "c7", "Leo", "2026-12-11", {}) == "BLOCK incomplete run"
```
```text
current 34/40, c7 36/40
BLOCK critical: gas smell
BLOCK critical: lost keys
PASS c8 on repairs-1, lost keys accepted by Dana
BLOCK critical: lost keys
```

</details>

**Connect it to the build.** Have the script exit with a nonzero code when the result starts with `BLOCK`, and make that job required before merging. Submit a change that fails on purpose to test the wiring. Then close three gaps. Leo could edit the gate, the cases or the exceptions in the same change, so require a second reviewer for those files. On GitHub, a job skipped by a condition reports success, so the gate job must always run. Administrators can bypass branch rules by default, so decide who holds that power.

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

Open tonight's sailing with the current version and send pet and lift questions to staff. Then find out why the booking step is skipped, and run the case many more times before the next attempt.

</details>

## Practice

### 1. Quick check

The evaluation service times out after 25 of 40 cases. All 25 passed, including the four critical ones. Should the gate report a pass?

<details>
<summary>Check your answer</summary>

No. Fifteen cases have no result, so the first rule blocks the build. If a timeout counted as a pass, an outage could approve releases.

</details>

### 2. Add a cost rule to the gate

Dana will also reject any version that costs more than 20% above the current cost per reply. The current version costs a fictional $0.050 per reply. Spend ten minutes on a scratch copy.

1. Calculate the highest cost that passes. Decide the result for $0.058 and for $0.062.
2. Decide where the rule belongs in the order. Add two parameters and a check that returns `BLOCK cost`.
3. Test three inputs. One should pass, one should fail only on cost, and one should fail on both `gas smell` and cost. Confirm which message the third returns.
4. Write the exception request Leo would send for a version at $0.062.

<details>
<summary>Check your work</summary>

The limit is $0.050 × 1.2 = $0.060. A cost of $0.058 passes and $0.062 blocks. Put the rule after the critical and overall checks, so that the third input reports `BLOCK critical: gas smell`.

One way is to add `cost, limit` to the parameters and `if cost > limit: return "BLOCK cost"` before the final return.

A usable request reads "Version c9 costs $0.062 per reply against a limit of $0.060. It adds the holiday emergency hours. We ask Dana to accept this until 15 January while we shorten the prompt." Leo wrote the change, so he cannot approve it.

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

## Sources

- [GitHub protected branches](https://github.com/github/docs/blob/main/content/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches.md) states that administrators can bypass the rules by default. [GitHub status checks](https://docs.github.com/en/pull-requests/reference/status-checks) says a skipped job reports success and does not block a merge.
- [GitHub deployment environments](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/deployments-and-environments.md) describes required reviewers and an option that stops people approving a deployment they started. Availability depends on the plan.
- [NIST AI Risk Management Framework core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/) asks for a determination on whether deployment should proceed (Manage 1.1) and assigned responsibility for switching off systems whose results are inconsistent with their intended use (Manage 2.4). The rules above are local to this exercise.

---

[← Sample size and uncertainty](../EVA-06/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Choose another topic →](../../README.md#learn-by-topic)
