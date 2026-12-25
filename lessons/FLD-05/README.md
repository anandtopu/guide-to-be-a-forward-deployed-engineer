# FLD-05 · Product feedback and reusable patterns

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **30 minutes** · Builds on [FLD-02](../FLD-02/README.md)

## Scenario

One depot wants to flag unassigned repairs after 15 minutes. A second wants a 30-minute reminder. A third wants automatic reassignment. Which requests belong in one product change?

Separate the repeated **behavior** from customer **configuration**. Flagging overdue work is shared. Each depot controls its own time limit. Changing ownership is a separate action with different permissions.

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

Run the example from the guide root with `python3 tools/example.py FLD-05`.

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

## Practice

Draft a product proposal without customer names. Two pilots each report eight manual checks per shift. The shared change costs six engineer-days plus half a day per month. Two custom changes cost two days each plus half a day each per month. Compare effort after six months. Address reassignment explicitly.

<details>
<summary>Check your work</summary>

Shared effort is 6 + 3 = 9 days. Separate changes cost 4 + 6 = 10 days. They tie at four months. Propose a reminder with per-account limits and a disable switch. Measure manual checks and missed deadlines. Baseline checks are opportunities, not guaranteed savings. Exclude automatic reassignment pending an authorization and audit design. If the second site means business minutes, revisit the common clock before estimating.

</details>

## Interview

Use two minutes to sell or decline the change. Award one point each for customer evidence, the reusable boundary, maintenance math and a reason to keep an exception separate.

**Handoff.** Send product the redacted request, adoption assumptions, estimated effort and an owner for reviewing the first month of support cases.

## Sources

- [Play 6](https://github.com/usds/playbook/blob/gh-pages/_plays/06.md) explains who prioritizes product work and accepts outcomes.
- [Problem statement](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/problem-statement.md) ties the affected user to a measurable consequence.
