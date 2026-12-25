# SYS-07 · Tenancy models and noisy neighbors

[Home](../../README.md) / [Systems design](../../topics/SYS.md) / Lesson 7 of 8

**30 minutes** · Intermediate · Python 3.10+ · Builds on [SYS-05](../SYS-05/README.md), [SYS-06](../SYS-06/README.md)

**Goal.** Choose a shared, pooled or dedicated tenancy model and enforce a fair share so one account cannot starve another.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A laundromat has ten machines. One customer arrives with sixty bags and fills every machine for the morning. The next customer has a single bag and waits behind all sixty. The machines are working perfectly. The sharing rule is the problem.

A **tenant** is one customer account on a system that serves several. A **noisy neighbor** is a tenant whose load slows the others down. You can move tenants apart, which costs money, or keep them together and control how they take turns.

## Scenario

A software firm processes X-rays for four veterinary clinic groups. On Monday at 09:00 Oak uploads 600 old images from its archive. One second later Fern uploads five images for a dog already on the operating table. Fern's vet waits a full minute. Every dashboard shows healthy workers.

Fern's manager asks for “our own servers”. The firm needs to know what that buys, what it costs and whether a cheaper fix keeps the promise of results within ten seconds.

### How it works

Vendors use these names differently, so define them by what is shared. In this lesson:

- **Shared** means every tenant uses the same workers.
- **Pooled** means tenants are split into groups, and each group has its own workers.
- **Dedicated** means one tenant has workers nobody else can use.

```mermaid
flowchart LR
    O[Oak archive] --> S[Shared workers]
    O --> P[Pool 1 workers]
    O --> D[Oak only workers]
    S --> A[Fern, Moss and Reed wait]
    P --> B[Fern waits]
    D --> C[Nobody else waits]
```

The diagram follows Oak's archive through each model. Shared workers make all three other clinics wait. If Oak and Fern form pool 1, only Fern waits. With dedicated workers, nobody else does. The set of tenants one problem can reach is called the **blast radius**.

The choice can differ by layer. Workers can be shared while each tenant keeps a separate database.

## Worked example

**First, price the models.** These figures are fictional. A worker costs $100 a month. Each separate deployment adds $300 for its database and monitoring. A clinic needs four workers at its peak and one when quiet. At most two clinics peak together, and the pools pair a morning clinic with an evening one.

| Model | Workers | Deployments | Monthly cost | Clinics Oak can slow |
| --- | ---: | ---: | ---: | ---: |
| Shared | 4 + 4 + 1 + 1 = 10 | 1 | $1,300 | 3 |
| Pooled | 2 × (4 + 1) = 10 | 2 | $1,600 | 1 |
| Dedicated | 4 × 4 = 16 | 4 | $2,800 | 0 |

Dedicated costs $1,500 more than shared. Three extra deployments account for $900. The other $600 pays for six workers, because quiet clinics can no longer lend theirs to busy ones.

**Then try a better sharing rule.** Keep the shared model and assume its workers finish ten X-rays per second in total.

1. With one first-come line, Oak's 600 images take 60 seconds. Fern arrived at second 1 and finishes at second 61. It waited 60 seconds for five images.
2. Now give each clinic its own line and take one image from each line in turn. During Fern's first second, the ten slots split five and five. Fern finishes at second 2.
3. Look at Oak. It finishes at second 61 instead of 60. When Fern's line is empty, Oak uses all ten slots again.

This rule is called **fair queuing**. Each clinic gets an equal turn while others are waiting. A fixed cap would hold Oak to its limit even when workers are idle.

```mermaid
sequenceDiagram
    participant O as Oak line
    participant W as Workers
    participant F as Fern line
    W->>O: Take one image
    W->>F: Take one image
    W->>O: Take one image
    W->>F: Take the last image
    Note over F: Line is empty
    W->>O: Take every slot
```

The workers alternate until Fern's line is empty, then give every slot to Oak.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SYS-07`.

<!-- run-example -->
```python
SLOTS = 10                                 # X-rays finished per second
arrivals = {0: ("Oak", 600), 1: ("Fern", 5)}

def run(fair):
    lines, finished, second = {}, {}, 0    # one waiting line per clinic
    while lines or second <= max(arrivals):
        if second in arrivals:
            clinic, jobs = arrivals[second]
            lines[clinic] = jobs
        for _ in range(SLOTS):
            if not lines:
                break
            clinic = next(iter(lines))     # clinic at the front
            left = lines.pop(clinic) - 1
            if not left:
                finished[clinic] = second + 1
            elif fair:
                lines[clinic] = left       # rejoin at the back
            else:
                lines = {clinic: left, **lines}
        second += 1
    return finished

first_come, take_turns = run(fair=False), run(fair=True)
assert first_come["Fern"] - 1 > 10         # the ten-second promise breaks
assert take_turns["Fern"] - 1 <= 10
assert take_turns["Oak"] - first_come["Oak"] == 1
print("first come", first_come)
print("take turns", take_turns)
```

```text
first come {'Oak': 60, 'Fern': 61}
take turns {'Fern': 2, 'Oak': 61}
```

</details>

## Field case

### Twenty requests use more capacity than a hundred

A company hosts property records for three county offices. Five workers give it 300 worker-seconds each minute. Every office may send 100 requests per minute, which looks fair. These figures are simulated.

| Office | Requests in one minute | Work per request | Total work |
| --- | ---: | ---: | ---: |
| North | 20 exports | 30 s | 600 worker-seconds |
| South | 100 lookups | 0.1 s | 10 worker-seconds |
| East | 100 lookups | 0.1 s | 10 worker-seconds |

North stays far below its request limit and still asks for two minutes of the whole system. South's lookups time out. Counting requests hides the cost of each one.

Budget the scarce thing instead. Give each office 100 worker-seconds per minute. North can then run three exports a minute, using 90 worker-seconds, and its 20 exports finish in the seventh minute. Let it borrow time the others leave idle to finish sooner. Also cap how many exports run at once. With borrowed time, five could start together and hold every worker for 30 seconds.

**A new contract term.** East's agreement says its records must sit in a database no other customer uses. The sales lead proposes a complete dedicated copy of the system. What would you ask before agreeing?

<details>
<summary>Decide layer by layer</summary>

Ask what the term covers. East's compliance team decides whether shared workers are acceptable, and whether the rule reaches backups, caches, logs and queues. If only the database must be separate, give East its own database and keep the workers shared. The time budget is still needed, because East's lookups would still run beside North's exports. To check the result, run North's 20 exports in a test and confirm that East's lookups meet their time limit.

</details>

## Practice

### 1. Quick check

Oak uploads 200 images at second 0 and Fern uploads five at second 1. The workers still finish ten per second in first-come order. When does Fern finish, and does it meet the ten-second promise?

<details>
<summary>Check your reasoning</summary>

Oak's images take 20 seconds. Fern's five finish by second 21, so Fern waited 20 seconds and the promise fails. A smaller archive shortens the wait without fixing the rule.

</details>

### 2. Add a third clinic in seven minutes

1. In a scratch copy, add `2: ("Moss", 5)` to `arrivals`. Predict when Moss finishes under each rule, then run it.
2. Suppose you replace turn-taking with a fixed cap of five slots per second for each clinic. Work out by hand when Oak would finish its 600 images.
3. Write one sentence telling Oak which rule you chose and what it costs them. Pass if it includes a number.

<details>
<summary>Check your work</summary>

First come, Moss finishes at second 61 along with Fern. Taking turns, it finishes at second 3, and Oak still finishes at 61. A fixed cap makes Oak wait until second 120 while half the workers sit idle for most of that time.

“Your archive upload may finish about a second later, and urgent images from any clinic no longer wait behind it.” If Moss is missing from your output, check that its arrival second is 2 and does not replace Fern's entry.

</details>

## Quiz

1. Eight tenants are split into four pools of two. One tenant floods its pool's workers. How many other tenants can it slow down?
   - A. One
   - B. Three
   - C. Seven

2. Two tenants have the same limit of 60 requests per minute. One sends reports that take 20 seconds each. The other sends lookups that take a tenth of a second. Which limit protects the lookups best?
   - A. A lower request limit applied equally to both tenants
   - B. A higher request limit for the tenant sending lookups
   - C. A limit on the worker time each tenant can use

3. A busy tenant and a quiet tenant share workers under fair queuing. The quiet tenant has nothing waiting. What should the busy tenant receive?
   - A. Half of the slots, with the rest kept free
   - B. All of the slots until the quiet tenant sends work
   - C. The slots it was given when the day started

<details>
<summary>Answers and explanations</summary>

1. **A** — The pool holds two tenants, so only its one other member shares the flooded workers.
2. **C** — Reports and lookups differ 200 times in cost. Counting requests treats them as equal, while worker time measures what is scarce.
3. **B** — Fair queuing divides capacity among tenants with work waiting. Holding slots empty describes a fixed cap.

</details>

## Interview

In three minutes, answer a customer who wants dedicated servers after one slow morning. Then add that they will pay at most 20% more. Score one point each for naming what is shared today, pricing the alternatives, proposing a fair share with a test, and saying which requirement would still justify dedicated infrastructure.

**Handoff.** Give support a chart of wait time per clinic, since an average across clinics hides the one that is starving. The operations lead owns the ten-second alert. The account manager tells Fern that ten images per second is an assumption and gives a date for a test with its own images.

## Sources

- [Azure Architecture Center on tenancy models](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models) describes the range from fully isolated to fully shared, the low cost efficiency of single-tenant deployments, and mixing shared and separate components.
- [Azure on the noisy neighbor problem](https://learn.microsoft.com/en-us/azure/architecture/antipatterns/noisy-neighbor/noisy-neighbor) recommends quotas and throttling that stop one tenant from reducing the capacity available to others.
- [Kubernetes API priority and fairness](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/cluster-administration/flow-control.md#seats-occupied-by-a-request) uses fair queuing to stop one flow starving another, and counts an expensive list request as more than one unit. The clinic and county figures are teaching assumptions.

---

[← Backpressure and graceful degradation](../SYS-06/README.md) · [Systems design](../../topics/SYS.md) · [Retry storms and overload recovery →](../SYS-08/README.md)
