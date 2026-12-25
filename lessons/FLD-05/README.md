# FLD-05 · Product feedback and reusable patterns

[Home](../../README.md) / [Customer delivery](../../topics/FLD.md) / Lesson 5 of 6

**30 minutes** · Field exercise · Python 3.10+ for the example · Builds on [FLD-02](../FLD-02/README.md)

**Goal.** Separate a shared product feature from customer settings and justify the engineering effort.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A reusable feature should keep its meaning across customers. Settings can vary when everyone agrees on the underlying action.

A reminder after ten or twenty minutes can share one timer. A reminder after ten **business** minutes needs a work calendar. The difference changes how you count time. Ask about weekends before agreeing to a common implementation.

## Scenario

One depot wants to flag unassigned repairs after 15 minutes. A second wants a 30-minute reminder. A third wants automatic reassignment. Which requests belong in one product change?

Separate the repeated **behavior** from customer **configuration**. Flagging overdue work is shared. Each depot controls its own time limit. Changing ownership is a separate action with different permissions.

## Worked example

```mermaid
flowchart TD
    A[Ticket and trusted account] --> B[Look up account limit]
    B --> C{Unassigned and old enough?}
    C -->|Yes| D[Show reminder]
    C -->|No| E[Leave queue unchanged]
```

1. Ask each operator about exceptions. Here both depots use elapsed minutes, include the exact deadline and suppress reminders after assignment.
2. Define the shared input and output. The caller already checked access and supplied a trusted account identifier. Unknown settings stop processing for review.
3. Test the same age for both depots. A global default could silently apply one customer’s policy to another.

At 20 minutes, an unassigned repair is five minutes overdue for depot 1. Depot 2 still has ten minutes left. The same rule can return “flag” and “skip” using the two configured limits. Reassigning a repair would change the owner and needs a separate permission.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py FLD-05`.

<!-- run-example -->
```python
limits = {"depot-1": 15, "depot-2": 30}

def reminder(account, minutes, assigned):
    if account not in limits or minutes < 0:
        return "check settings"
    return "flag" if not assigned and minutes >= limits[account] else "skip"

assert reminder("depot-1", 15, False) == "flag"
assert reminder("depot-2", 30, True) == "skip"
assert reminder("unknown", 45, False) == "check settings"
print([reminder(key, 20, False) for key in limits])
```

```text
['flag', 'skip']
```

</details>

## Practice

### 1. Sort three requests

A new account asks for a five-minute reminder, a pause on holidays and a button that assigns work to a supervisor. Label each as an existing setting, a rule change or a new action.

<details>
<summary>Check your answer</summary>

Five minutes fits the existing setting. Holiday pauses require a calendar rule. Assignment changes ownership, so it needs its own action and permissions.

</details>

### 2. Write a product proposal

Two pilots each report eight manual checks per shift. A shared feature costs six engineer-days plus half a day per month. Separate versions cost two days each plus half a day each per month.

1. Compare total engineering effort after six months.
2. Write a short proposal with the common rule, account-specific setting and one success measure. Remove customer names.
3. State what you will do about automatic reassignment and why.

<details>
<summary>Check your work</summary>

Shared effort is 6 + 3 = 9 days. Separate changes cost 4 + 6 = 10 days. They tie at four months. Propose a reminder with per-account limits and a disable switch. Measure manual checks and missed deadlines. Baseline checks are opportunities, not guaranteed savings. Exclude automatic reassignment pending an authorization and audit design. If the second site means business minutes, revisit the common clock before estimating.

</details>

## Quiz

1. A new customer wants a reminder after 45 minutes of elapsed time. What can the shared design reuse?
   - A. The existing rule with a new account limit
   - B. A global change to every account’s limit
   - C. A new codebase for that customer

2. Shared work costs six days up front plus half a day monthly. Separate work costs four days up front plus one day monthly. When do costs tie?
   - A. Six months
   - B. Four months
   - C. Two months

3. Why should automatic reassignment be reviewed separately from reminders?
   - A. It needs fewer clicks
   - B. It changes ownership and needs explicit permissions
   - C. It runs on a different timer

<details>
<summary>Answers and explanations</summary>

1. **A** — The meaning of the rule stays the same. Only the account’s time limit changes.
2. **B** — After four months each option has cost eight engineer-days.
3. **B** — A reminder displays information. Reassigning work changes a record and can affect who is accountable.

</details>

## Interview

Use two minutes to sell or decline the change. Award one point each for customer evidence, the reusable boundary, maintenance math and a reason to keep an exception separate.

**Handoff.** Send product the redacted request, adoption assumptions, estimated effort and an owner for reviewing the first month of support cases.

## Sources

- [Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md) explains who prioritizes product work and accepts outcomes.
- [Problem statement](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/problem-statement.md) ties the affected user to a measurable consequence.

---

[← Runbooks and technical handoff](../FLD-04/README.md) · [Customer delivery](../../topics/FLD.md) · [Executive readout and expansion →](../FLD-06/README.md)
