# DSC-03 · Workflow observation and decomposition

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Beginner · 25 minutes · Paper or optional Python 3.10+** · Builds on [DSC-01](../DSC-01/README.md).

## Scenario

The [support lead](../DSC-01/README.md) wants a faster way to read tickets. Watch an operator handle an ordinary request and one that needs a supervisor. A **workflow** is the route a request takes through people and systems. Decompose it into intervals with one clear start and end each.

## Follow the clock

Here are two fictional traces. Times are minutes since arrival. The operator stops working on the exception while waiting for a supervisor.

| Case | Open | Finish reading | Approval arrives | Finish assignment |
| --- | ---: | ---: | ---: | ---: |
| Ordinary | 3 | 5 | 5 | 6 |
| Exception | 4 | 6 | 17 | 18 |

```mermaid
flowchart TD
    A[Arrival] --> B[Inbox wait]
    B --> C[Read]
    C -->|Ordinary| D[Assign]
    C -->|Exception| E[Wait for approval]
    E --> D
```

Both routes include reading and assignment. Only the exception waits for approval. An ordinary request can go straight from reading to assignment, so its approval interval has length zero.

1. Draw a line from zero to the finish time for each case. Shade reading and assignment.
2. Sum the shaded minutes. Both have two minutes of reading and one of assignment.
3. Add the unshaded intervals. The exception waits four minutes in the inbox and eleven for approval. Check that waiting plus working equals total time.

The pair below represents waiting minutes followed by working minutes. The guard rejects clocks that run backward.

Run the example from the guide root with `python3 tools/example.py DSC-03`.

<!-- run-example -->
```python
def split(opened, read, approved, done):
    if not 0 <= opened <= read <= approved <= done:
        return "check timestamps"
    work = (read - opened) + (done - approved)
    return done - work, work

assert split(3, 5, 5, 6) == (3, 3)
assert split(4, 6, 2, 18) == "check timestamps"
print("wait, work:", split(4, 6, 17, 18))
```
```text
wait, work: (15, 3)
```

## Practice

Take five minutes. A backup reviewer promises to cut the exception’s approval wait to three minutes. Keep the other intervals fixed. Draw the revised timeline and test the ten-minute first-owner target.

<details>
<summary>Check your timeline</summary>

Approval arrives at minute nine. Assignment takes one more minute. Total time is ten, including seven waiting. It meets the inclusive target. If your answer is eighteen, move the downstream assignment with the approval. Verify whether a backup really has capacity before forecasting this saving.

</details>

## Interview

In two minutes, explain where to experiment. Award one point each for separating waits from work, quantifying the longest delay, keeping review intact and requesting more observations before generalizing.

**Handoff.** Ask the shift lead to log approval times across busy and quiet shifts. Keep the review rule unchanged until the team tests coverage.

## Sources

- [Digital Services Playbook, Play 2](https://github.com/usds/playbook/blob/gh-pages/_plays/02.md) covers offline steps and measurements across a service.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md) connects observed performance to user feedback when deciding what to improve.
