# DSC-03 · Workflow observation and decomposition

[Home](../../README.md) / [Discovery and scope](../../topics/DSC.md) / Lesson 3 of 5

**25 minutes** · Beginner · Paper or optional Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Separate waiting time from hands-on work and pick the first delay to investigate.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Imagine a parcel spends 45 minutes on a shelf, then takes 60 seconds to scan. A scanner that works twice as fast saves 30 seconds. Picking up the parcel ten minutes earlier saves ten minutes.

Use the same idea when you study software. Write down **when** each step starts and ends. Mark who is actively working and when the item is waiting. A long wait points to a question for the team, not necessarily a step you can remove.

A **handoff** occurs when responsibility moves from one person or system to another. Record both sides. If a clerk sends a form at minute 4, the supervisor opens it at 12 and signs at 13, the nine-minute approval step contains eight minutes of waiting and one minute of review. A faster signature can save at most one minute. Ask what alerted the supervisor and when they were available before recommending another notification.

## Scenario

The [support lead](../DSC-01/README.md) wants a faster way to read tickets. Watch an operator handle an ordinary request and one that needs a supervisor. A **workflow** is the route a request takes through people and systems. Decompose it into intervals with one clear start and end each.

## Worked example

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

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py DSC-03`.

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

</details>

## Field case

### Two people work while one customer waits

You shadow a failed pickup. A floor worker looks for a parcel while a supervisor checks its release code. Each person reports several minutes of work. The customer says the whole visit lasted just twelve minutes.

Draw these intervals from the observation sheet. Minute zero is arrival. An activity ending at minute 9 leaves minute 9 free for the next one.

| Activity | Start | End | Person |
| --- | ---: | ---: | --- |
| Wait for counter | 0 | 2 | Customer |
| Find parcel | 2 | 9 | Floor worker |
| Check code | 3 | 8 | Supervisor |
| Release parcel | 9 | 12 | Floor worker |

Release needs both checks. The later finish, minute 9, controls when it can begin. Staff spend 7 + 5 + 3 = 15 minutes of labor during twelve minutes of customer time. Adding both work intervals to the initial wait would count five overlapping minutes twice.

A faster code lookup cuts the supervisor’s work to two minutes. Release still starts at minute 9. That change frees the supervisor to help another customer, but this customer still leaves at minute 12.

**Try a staffing change.** The supervisor can now start only at minute 7. Keep the original five-minute check. Test the faster lookup again.

<details>
<summary>Redraw the finish times</summary>

The original check ends at 12 and release ends at 15. The faster check ends at 9, alongside the parcel search, so release ends at 12. The same improvement now saves the customer three minutes.

</details>

## Practice

### 1. Draw a second timeline

A ticket arrives at 0, opens at 2, finishes reading at 5, receives approval at 9 and gets an owner at 11. Draw a line for each interval and label it wait or work. Check the total.

<details>
<summary>Check your answer</summary>

Waiting takes 2 + 4 = 6 minutes. Work takes 3 + 2 = 5 minutes. The sum is 11. The longest individual interval is approval wait, from minute 5 through minute 9.

</details>

### 2. Test a faster approval path

A backup reviewer says they can cut the exception’s approval wait to three minutes. Keep the other intervals fixed.

1. Start with the exception in the table. Keep the time reading ends.
2. Add the new approval wait and the original assignment time.
3. Draw the new timeline. Does it reach an owner within ten minutes? State one assumption you need to verify.

<details>
<summary>Check your timeline</summary>

Approval arrives at minute nine. Assignment takes one more minute. Total time is ten, including seven waiting. It meets the inclusive target. If your answer is eighteen, move the downstream assignment with the approval. Verify whether a backup really has capacity before forecasting this saving.

</details>

## Quiz

1. A ticket sits untouched for 12 minutes and needs three minutes of typing. Typing gets twice as fast. How much total time is saved?
   - A. One and a half minutes
   - B. Seven and a half minutes
   - C. Six minutes

2. Approval is logged at minute 7, before the request at minute 9. What should you do first?
   - A. Replace the negative interval with zero
   - B. Count a two-minute improvement
   - C. Check time zones, clocks and event definitions

3. The ordinary case takes six minutes and the exception takes eighteen. What can you conclude from those two cases?
   - A. Approval delay is worth measuring across more exceptions
   - B. The typical approval wait across all tickets is eleven minutes
   - C. Adding a reviewer will save eleven minutes per exception

<details>
<summary>Answers and explanations</summary>

1. **A** — Only the three active minutes change. Half of three is 1.5.
2. **C** — Impossible ordering can signal a logging issue. Repair the measurement before estimating savings.
3. **A** — The traces point to a hypothesis. They do not show how common it is.

</details>

## Interview

In two minutes, explain where to experiment. Award one point each for separating waits from work, quantifying the longest delay, keeping review intact and requesting more observations before generalizing.

**Handoff.** Ask the shift lead to log approval times across busy and quiet shifts. Keep the review rule unchanged until the team tests coverage.

## Sources

- [Digital Services Playbook, Play 2](https://github.com/usds/playbook/blob/gh-pages/_plays/02.md#checklist) covers offline steps and measurements across a service.
- [Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) connects observed performance to user feedback when deciding what to improve.

---

[← Stakeholders and decision rights](../DSC-02/README.md) · [Discovery and scope](../../topics/DSC.md) · [Value, feasibility and uncertainty →](../DSC-04/README.md)
