# IVW-01 · Customer discovery and decomposition

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 15 minutes · DSC-03**. Know how to observe a workflow. Use paper for the interview and check arithmetic afterward. Use Python 3.10+ offline.

## Scenario

“Fix our backlog.” A repair director has asked for an AI assistant. Your task is to recommend a reversible change. Start a 15-minute timer and hide the worked answer. A partner can reveal each fact only when you ask.

## How it works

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

Run the example from the guide root with `python3 tools/example.py IVW-01`.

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

## Practice

**Minutes 10–13.** Hiring and overtime are frozen. An audit confirms only eight duplicates per day. Revise the estimate. Draft a one-site pilot with one adoption measure, one outcome and a stop rule.

<details>
<summary>Check your work</summary>

Eight prevented daily leaves 214 open records. Intake alone cannot shrink the backlog. Test a confirmation prompt that lets the customer resume an existing request. Track prompt use and unique customers waiting over two days. Disable it immediately if a genuine new request disappears. Investigate time spent awaiting technician assignment.

If your estimate is below 200, compare prevention with the original daily increase of ten.

</details>

## Interview

**Two minutes.** **Minutes 13–15.** Deliver your recommendation. The director asks for a guaranteed reduction. Score one point for each item.

- Name the missing age data.
- Compare both numerical forecasts.
- Revise the plan after the audit.
- State a measurable safety stop.

## Handoff

Have the site lead review exceptions daily and compare waiting times with a similar site. Do not promise a reduction from record counts alone.

## Sources

- [Community decomposition rubric](https://github.com/pingananth/fde-decomp-interview-guide/blob/main/README.md) emphasizes clarifying before solving and comparing options.
- [Vergadia’s interview notes](https://github.com/priyankavergadia/fde-cookbook/blob/main/04-interview-prep/README.md) suggest timed practice with ambiguous customer requests. This drill is original.
