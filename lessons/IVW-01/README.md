# IVW-01 · Customer discovery and decomposition

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 1 of 8

**15 minutes** · Beginner · Builds on [DSC-03](../DSC-03/README.md)

**Goal.** Turn a vague request into a measurable experiment and explain what a smaller effect would mean.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know how to observe a workflow. Use paper for the interview and check arithmetic afterward. Use Python 3.10+ offline.

**Timed attempt.** Keep the solution closed. Go from practice to the [interview](#interview) and take the [quiz](#quiz) after the timer stops.

## Key idea

Picture a waiting room with 20 people. Six arrive and four leave. At closing time there are 22 people, even if the receptionist works faster. To shrink a queue you must remove more work than arrives. To explain who is suffering, you also need to ask how long each person has waited.

Open a discovery interview by separating the **amount waiting** from the **rate of change**. The first is measured in requests at a particular moment. The second is measured in requests per day. With 80 requests waiting and a daily decrease of five, clearing the queue would take 16 working days if the rates held. If arrivals match completions each day, the queue never clears at that rate. Ask whether the customer wants a smaller queue, a shorter wait for urgent work or both before optimizing a rate.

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

## Field case

### The queue shrank. Why did complaints rise?

The interviewer interrupts your forecast. “Our dashboard dropped from 200 open repairs to 190 yesterday. The director still got more complaints. How can that happen?”

Ask whether the complaints concern customers with long waits and whether each record represents a different repair. For this follow-up, assume one repair per customer, no reopened records and a strict threshold of more than 48 hours. The interviewer hands you yesterday’s movements.

| Movement | All open repairs | Open longer than 48 hours |
| --- | ---: | ---: |
| Start of day | 200 | 35 |
| New arrivals | +90 | 0 |
| Existing repairs cross the threshold | 0 | +18 |
| Repairs completed | −100 | −8 |

The older group ends at 35 + 18 − 8 = 45. Crossing the age threshold moves a record between groups without creating a repair. Older cases rose from 35/200 to 45/190, roughly 18% to 24%. That supports investigating long waits. It cannot tell you which customers complained.

> **Candidate** “I’d review a sample of the 45 with dispatch. If missing parts explain the delay, a faster intake form won’t get those repairs finished.”

**New fact.** Ten of the 45 are awaiting customers. The director wants them removed from the report. Write the two figures you would show.

<details>
<summary>Preserve the original measure</summary>

Show 45 customers still waiting, with 10 awaiting customer action and 35 in other states. Assign follow-up separately. Recalculate yesterday’s baseline using the same rule before comparing a new measure of delays the team controls.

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

3. The director wants fewer customers waiting over two days. Which daily measure tests that goal directly?
   - A. Number of open repairs at closing time
   - B. Average wait among repairs completed that day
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

- [U.S. Digital Services Playbook, Play 12](https://github.com/usds/playbook/blob/gh-pages/_plays/12.md#key-questions) asks how response times vary and what fraction of work reaches completion.
- [Community decomposition rubric](https://github.com/pingananth/fde-decomp-interview-guide/blob/main/README.md#framework) emphasizes clarifying before solving and comparing options.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md#a-four-week-plan) suggest timed practice with ambiguous customer requests. This drill is original.

---

[Interview practice](../../topics/IVW.md) · [Practical coding and SQL →](../IVW-02/README.md)
