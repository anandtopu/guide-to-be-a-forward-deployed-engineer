# IVW-01 · Customer discovery and decomposition

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 1 of 8

**15 minutes** · Beginner · Builds on [DSC-03](../DSC-03/README.md)

**Goal.** Turn a vague request into a measurable experiment and explain what a smaller effect would mean.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how to observe a workflow. Use paper for the interview and check arithmetic afterward. Use Python 3.10+ offline.

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

Picture a waiting room with 20 people. Six arrive and four leave. At closing time there are 22 people, even if the receptionist works faster. To shrink a queue you must remove more work than arrives. To explain who is suffering, you also need to ask how long each person has waited.

## Scenario

“Fix our backlog.” A repair director has asked for an AI assistant. Your task is to recommend a reversible change. Start a 15-minute timer and hide the worked answer. A partner can reveal each fact only when you ask.

### How it works

A backlog is a stock of unresolved work. Its daily change equals incoming items minus completed items, assuming a consistent definition and no other transfers. Delivery speed and record count can tell different stories.

```mermaid
flowchart LR
    A[New requests] --> B[Validate at intake]
    B --> C[Waiting for technician]
    C --> D[Completed repair]
    B --> E[Duplicate review]
```

Trace a request from intake to service. A second submission can inflate demand. A shortage of technicians can slow completion. Ask which stage contributes to the delay before choosing a remedy.

## Worked example

1. **Minutes 0–3.** Ask who waits, which records count as open and what outcome matters. The director cares about customers waiting over two days. There are 200 open records.
2. **Minutes 3–7.** Request arrival and closure counts, ages and samples. Records arrive at 110 a day and close at 100. Staff suspect 15 duplicate submissions daily. You have no age breakdown.
3. **Minutes 7–10.** Compare preventing 15 duplicates with adding 20 completions daily. Assume constant rates and seven operating days. Predict whether either intervention clears the queue.

<details>
<summary>Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-01`.

<!-- run-example -->
```python
def forecast(prevented, extra):
    open_count = 200
    for day in range(7):
        open_count = max(0, open_count + 110 - prevented - 100 - extra)
    return open_count

for plan in [(0, 0), (15, 0), (0, 20)]:
    print(plan, forecast(*plan))
assert forecast(0, 0) == 270
assert forecast(10, 0) == 200
assert forecast(0, 200) == 0
```
```text
(0, 0) 270
(15, 0) 165
(0, 20) 130
```

</details>

## Practice

### 1. Estimate a break-even point

There are 110 arrivals and 100 completions per day. How many arrivals would you have to prevent daily to keep the queue flat? To reduce it by one per day?

<details>
<summary>Check your answer</summary>

Prevent ten for a flat queue, eleven for a drop of one. This assumes the same completion rate and no transfers.

</details>

### 2. Revise the proposal when the evidence changes

**Minutes 10–13.** Hiring and overtime are frozen. An audit confirms only eight duplicates per day. Revise the estimate. Draft a one-site pilot with one adoption measure, one outcome and a stop rule.

<details>
<summary>Check your work</summary>

Eight prevented daily leaves 214 open records. Intake alone cannot shrink the backlog. Test a confirmation prompt that lets the customer resume an existing request. Track prompt use and unique customers waiting over two days. Disable it immediately if a genuine new request disappears. Investigate time spent awaiting technician assignment.

If your estimate is below 200, compare prevention with the original daily increase of ten.

</details>

## Quiz

1. With 200 open items, 110 arrivals and 100 closures each day, how many are open after seven days?
   - A. 270
   - B. 210
   - C. 130

2. Eight duplicate arrivals are prevented daily. What happens if 100 items still close each day?
   - A. Two more items remain per day
   - B. Eight fewer items remain per day
   - C. The backlog stays flat

3. Which measure directly checks the director’s concern about long waits?
   - A. Number of logins
   - B. Average time to type a reply
   - C. Count of customers waiting over two days

<details>
<summary>Answers and explanations</summary>

1. **A** — Ten items accumulate every day. Add 70 to the original 200.
2. **A** — 102 items still enter and only 100 leave.
3. **C** — A queue can shrink while its oldest customers keep waiting.

</details>

## Interview

**Minutes 13–15.** Deliver your recommendation. The director asks for a guaranteed reduction. Score one point for each item.

- Name the missing age data.
- Compare both numerical forecasts.
- Revise the plan after the audit.
- State a measurable safety stop.

## Handoff

Have the site lead review exceptions daily and compare waiting times with a similar site. Do not promise a reduction from record counts alone.

## Sources

- [Community decomposition rubric](https://github.com/pingananth/fde-decomp-interview-guide/blob/main/README.md) emphasizes clarifying before solving and comparing options.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md) suggest timed practice with ambiguous customer requests. This drill is original.

---

[Interview practice](../../topics/IVW.md) · [Practical coding and SQL →](../IVW-02/README.md)
