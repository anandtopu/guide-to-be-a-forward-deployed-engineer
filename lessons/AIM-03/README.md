# AIM-03 · Model choice and hosting

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 3 of 7

**45 minutes** · Intermediate · Builds on [AIM-02](../AIM-02/README.md), [SEC-01](../SEC-01/README.md)

**Goal.** Select a hosting option that meets every customer requirement and explain why a cheaper option can fail.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is about a purchasing decision, so it has more tables than code. The examples need Python 3.10 or later and no network.

Every company, option, price and measurement here is fictional and simulated, apart from the public case and the links under [Go deeper](#go-deeper). Nothing here is legal advice. The customer’s legal and compliance teams decide what a license or a data rule requires.

**You should be able to**

- Explain why the same prompt can produce different replies, and what a context window holds. [AIM-02](../AIM-02/README.md#how-it-works) teaches both.
- Trace a piece of customer data into every copy and name the point where control changes hands. [SEC-01](../SEC-01/README.md#worked-example) teaches this.
- Read a short Python function, as in the [worked example in ENG-02](../ENG-02/README.md#worked-example), and add up times in milliseconds. One second is 1,000 milliseconds.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Hosting.** Where a piece of software runs and who keeps it running. New in this lesson.
- **Managed endpoint.** A model that a provider runs for you. You send it a request over the network and get a reply, and you never touch the machine. New in this lesson.
- **Weights.** The numbers a model learned during training. Together they are the model, stored as a large file. New in this lesson.
- **Open-weight model.** A model whose weights the maker lets you download, under a license that says what you may do with them. New in this lesson.
- **Inference.** Running a trained model on a new input to get an output. New in this lesson.
- **Data residency.** A rule about which country or region data may be stored and processed in. New in this lesson.
- **Retention (data).** How long a copy is kept before it is deleted. Taught in [SYS-01](../SYS-01/README.md).
- **Latency.** The time between sending a request and receiving the reply.

**Ready check**

<details>
<summary>1. You run the same prompt twice on one model and get two different replies. Why does that matter when you compare two hosts?</summary>

Replies vary because the model picks each token with a random draw. If you run each host once, a difference may come from the draw and have nothing to do with the host. Record the settings, use the same cases on every host and repeat the run. If sampling was unfamiliar, reread [How it works in AIM-02](../AIM-02/README.md#how-it-works).

</details>

<details>
<summary>2. A claims application sends claim text to a model service and writes each request to a log. How many places must a data review cover?</summary>

At least three: the application, the model service and the log. Each copy has its own location, readers and retention. If that was new, work through the [worked example in SEC-01](../SEC-01/README.md#worked-example).

</details>

**Pick your path.** New to hosting choices: read in order. Know the difference between a managed endpoint and an open-weight model: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Choosing a model for a customer is two decisions that look like one. The first is which model. The second is **hosting**: where the model runs and who looks after it. A **managed endpoint** is a service you call while a provider operates it. A model **license** describes what you are permitted to do with the model. Each of these needs its own review.

A school may approve a server in its building but download a model licensed only for research. A paid tutoring service still needs permission for commercial use. A server’s location cannot answer that licensing question.

Three hosting options cover most projects.

| | Managed endpoint | Open-weight model on rented private hardware | Small open-weight model on a laptop or office machine |
| --- | --- | --- | --- |
| Who runs it | The provider | You or the customer | You or the customer |
| Where the text goes | Over the network to the provider | To machines you control in a data center | It can stay on the device |
| What you pay | A price per token | A price per hour, used or idle | The device, and the time of whoever maintains it |
| What you must check | The provider’s data terms, regions and logging | The model’s license, and your own operations | The model’s license, and whether a small model is good enough |
| Usual strength | No machines to manage, often the most capable models | Control over location and versions | Data can stay on site, works offline |
| Usual weakness | Data leaves the customer’s systems | You carry the pager | Limited model size and speed |

The customer’s requirements pick the winner. Some requirements are **gates**: an option either passes or it is out. Think of renting a flat when you own a dog. A cheaper flat that bans pets never makes your list. Price only matters among the flats you can live in.

A customer cares because the cheapest option often fails a gate that nobody wrote down. Finding that out after the contract is signed costs far more than the price difference.

## Scenario

An insurer wants to sort incoming claims into two piles: claims an adjuster must review and claims that can be handled routinely. Policy text must stay on approved infrastructure. Procurement needs a shortlist by Friday.

Three options are on the table: a managed endpoint, a small model on a laptop and a larger model on rented private hardware. The procurement lead says, “Give me the cheapest one that works.” The security reviewer asks, “Where does the claim text go, and who can read it?” You succeed when every option is either eligible or held with a named blocker, and the eligible ones are ranked by cost.

All entries below are simulated. No benchmark or vendor quote is implied. The managed option lacks residency approval, meaning the customer has yet to approve where its data would be processed or stored. The other two have hypothetical local approvals. Only the laptop and managed licenses have cleared review. Dollar costs include an assumed share of hosting and staff time for ten requests.

### How it works

There are five steps. The first two tell you what you are comparing. The last three compare it fairly.

#### Step 1. Separate the model, the license and the place it runs

Three words get mixed up constantly, so pin them down.

**Weights** are the numbers learned during training. They are the model, stored as a file. An **open-weight** model makes those numbers available for download under its license. **Local** describes where computation runs: on a machine you control. A model can be both open-weight and local. It can also be open-weight and run by someone else on your behalf.

Each word answers a different question.

| Question | The word that answers it | Who usually decides |
| --- | --- | --- |
| May we use this model for this purpose? | License | The customer’s legal or procurement team |
| Where is the text processed and stored? | Hosting and data residency | The customer’s security or compliance team |
| Who else keeps a copy, and for how long? | Retention and logging | The same team, with the provider’s terms in hand |
| Is it good and fast enough? | Quality and latency | The business owner and operations, using your measurements |

Check the actual license for commercial use. Review retention, logging and network paths separately. Passing one review says nothing about the others.

#### Step 2. Trace one request and count the copies

Running a trained model on a new claim is called **inference**. Trace one inference from the adjuster’s screen to the answer.

```mermaid
sequenceDiagram
    participant A as Adjuster screen
    participant G as Claims application
    participant H as Model host
    participant L as Log store
    A->>G: Claim text
    G->>H: Prompt containing the claim text
    H-->>G: Review or routine
    G->>L: Record of the request
    G-->>A: Decision shown to the adjuster
```

The diagram shows four participants. The adjuster’s screen sends the claim text to the claims application. The application sends a prompt containing that text to the model host. The host waits for free capacity, runs the model and returns a prediction. The application writes a record of the request to a log store and shows the decision to the adjuster.

The claim text now exists in up to three places besides the screen: the application, the model host and the log. A logging service might keep another copy of the text. Include that service when checking where data travels. This is the map from SEC-01 applied to a model. For a managed endpoint the model host belongs to the provider. For the laptop it is the same machine as the application.

#### Step 3. Turn requirements into gates

Write each must-have as a question with a yes or no answer and a number where one applies. This scenario has four.

```mermaid
flowchart TD
    A[One hosting option] --> B{Data location approved}
    B -->|No| X[Hold and name the blocker]
    B -->|Yes| C{License cleared for this use}
    C -->|No| X
    C -->|Yes| D{At least 9 of 10 correct}
    D -->|No| X
    D -->|Yes| E{Slowest reply within 800 ms}
    E -->|No| X
    E -->|Yes| F[Eligible so compare cost]
```

The diagram shows one option passing through four questions in turn. Is the data location approved? Is the license cleared for this use? Did it get at least 9 of 10 test cases right? Was its slowest reply within 800 milliseconds? A no at any question sends the option to a hold with the blocker named. Only an option that answers yes four times becomes eligible, and only eligible options are compared on cost.

A gate cannot be traded against another gate. Ten out of ten correct does not buy back a missing approval. A held option stays on the list. It waits for a named person to clear a named blocker.

#### Step 4. Run a fair trial

Use the same test cases for every option, in the same order, with labels a person has checked. That is the held-out test set from AIM-01.

Record the exact model version, input format and generation settings for each trial. If the laptop uses a smaller model, a quality difference could come from the model itself. To isolate the effect of hosting, run the same model and settings on each eligible host.

Measure latency the way the user will feel it: from the moment the request leaves the adjuster’s application to the moment the reply arrives. Record the slowest reply as well as the typical one, because the slowest one is what breaks a promise.

> [!NOTE]
> Ten cases are enough to practice the method and far too few to choose a production system. A real trial uses hundreds of the customer’s own cases and repeats each one.

#### Step 5. Compare cost among the eligible options only

Cost comes last. Add up everything the option needs to answer the requests: the provider’s charges or the hardware, and the staff time to run it. Then rank the options that passed every gate.

> [!WARNING]
> A price per request for a managed endpoint and a price per hour for your own hardware are different shapes of cost. The first grows with volume. The second is paid whether the machine is busy or idle. Compare them at the customer’s real volume, as the Advanced exercise does.

## Worked example

Before you read the steps, predict one thing. The managed option is the cheapest and gets every case right. Will it be on the shortlist?

Use the same ten claims for every option. The reference labels are `1100101010`, where 1 means an adjuster must review the claim and 0 means routine handling.

**Step 1. Score the laptop.** The laptop predicts `1100101011`. Line the two strings up and compare position by position.

| Claim | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Reference | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 | 1 | 0 |
| Laptop | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 | 1 | 1 |
| Match | yes | yes | yes | yes | yes | yes | yes | yes | yes | no |

Only the last decision differs, so it gets nine right. The miss is a routine claim sent for review. That costs an adjuster a few minutes. A miss the other way, a claim that needed review marked routine, would be more serious. Ten cases cannot tell you how often that happens.

The order matters. If the predictions were sorted or shuffled, each one would be compared with the wrong claim’s label and the score would mean nothing.

**Step 2. Apply the gates.** Require at least nine correct answers, a maximum observed delay of 800 ms and both approvals.

| Option | Residency approved | License cleared | Correct | Slowest reply | Blocker |
| --- | --- | --- | --- | --- | --- |
| Managed | No | Yes | 10 | 350 ms | Residency |
| Laptop | Yes | Yes | 9 | 720 ms | None |
| Private | Yes | No | 10 | 500 ms | License |

**Step 3. Compare cost among what is left.**

| Option | Correct | Slowest reply | Cost per ten | Decision |
| --- | --- | --- | --- | --- |
| Managed | 10 | 350 ms | $0.12 | Hold for residency approval |
| Laptop | 9 | 720 ms | $0.18 | Eligible for pilot |
| Private | 10 | 500 ms | $0.31 | Hold for license approval |

Only the laptop meets every condition. The managed option costs less, but the customer has yet to approve where its data would go.

**Step 4. Say what would change the answer.** The two held options are both more accurate than the laptop. If the security reviewer approves a region for the managed endpoint, it becomes eligible and is the cheapest at $0.12. Put that in the handoff with the reviewer’s name next to it. A shortlist is a snapshot of the approvals on the day you wrote it.

The program prints six lines. The first three show each option’s name, its number correct, whether it is eligible and its cost. The next two name the blocker for each held option. The last line is the cheapest eligible option.

[ENG-02](../ENG-02/README.md) explains functions, lists, dictionaries and tuples. These pieces may be new.

| Code | What it means |
| --- | --- |
| `zip(pred, truth, strict=True)` | Pair the first character of one text with the first of the other, and so on. `strict=True` stops with an error if the lengths differ |
| `sum(a == b for a, b in ...)` | Count the pairs that match. Python counts `True` as 1 and `False` as 0 |
| `resident and licensed and correct >= 9 and ms <= 800` | True only when all four conditions are true |
| `for name, row in options.items():` | Loop over a dictionary, taking each key with its value |
| `assess(*row)` | The star hands over the five items of the row one at a time |
| `[name for name, passed in gates.items() if not passed]` | A list of the gates that failed |
| `", ".join(...)` | Join the names with a comma and a space between them |
| `{name: row[4] for name, row in options.items() if assess(*row)[1]}` | Build a dictionary of name and cost from the eligible options only |
| `min(eligible, key=eligible.get)` | The name with the lowest cost |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-03`.

<!-- run-example -->
```python
truth = "1100101010"
# predictions, residency, license, worst ms, dollars per ten
options = {
    "managed": ("1100101010", False, True, 350, 0.12),
    "laptop":  ("1100101011", True, True, 720, 0.18),
    "private": ("1100101010", True, False, 500, 0.31),
}

def assess(pred, resident, licensed, ms, cost):
    correct = sum(a == b for a, b in zip(pred, truth, strict=True))
    allowed = resident and licensed and correct >= 9 and ms <= 800
    return correct, allowed, cost

def blockers(pred, resident, licensed, ms, cost):
    correct = assess(pred, resident, licensed, ms, cost)[0]
    gates = {"residency": resident, "license": licensed,
             "quality": correct >= 9, "latency": ms <= 800}
    return [name for name, passed in gates.items() if not passed]

for name, row in options.items():
    print(name, *assess(*row))
assert assess(*options["laptop"])[1]
assert not assess(*options["private"])[1]
for name, row in options.items():
    if blockers(*row):
        print(name, "blocked by", ", ".join(blockers(*row)))
eligible = {name: row[4] for name, row in options.items() if assess(*row)[1]}
print("pilot", min(eligible, key=eligible.get))
```
```text
managed 10 False 0.12
laptop 9 True 0.18
private 10 False 0.31
managed blocked by residency
private blocked by license
pilot laptop
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Ranking by cost or accuracy before checking the gates | The managed option tops the list and the security review stops the project in week three | Apply every pass or fail requirement first. Rank only what survives |
| Treating “we run it ourselves” as a license | The private option runs on approved hardware under a license that does not cover this use | Read the license of the exact model version. Have the customer’s legal team confirm it |
| Comparing a small model on one host with a large model on another | You cannot tell whether the model or the host caused the difference | Run the same model, version and settings on each host you compare |
| Reporting the average reply time | A burst of requests makes the slowest reply miss the limit while the average looks fine | Report the slowest reply under realistic load, measured from the user’s side |
| Dropping a held option from the report | Nobody chases the approval, and a better option is forgotten | Keep it on the list with its blocker and the person who can clear it |

## Field case

### A fast laptop meets the morning queue

An insurer gives you a fictional arrival log. Three claims arrive at the same instant when a branch opens. Each takes 320 ms of compute on a warm laptop. A **worker** here is an independent slot that handles one request at a time. Every reply must arrive within 800 ms of submission.

With one slot and no other overhead, draw the queue.

| Claim | Waiting time | Processing time | Reply after submission |
| --- | --- | --- | --- |
| A | 0 ms | 320 ms | 320 ms |
| B | 320 ms | 320 ms | 640 ms |
| C | 640 ms | 320 ms | 960 ms |

```mermaid
xychart-beta
    title "Reply time with one worker"
    x-axis "Claim" [A, B, C]
    y-axis "Milliseconds after submission" 0 --> 1000
    bar "Reply time" [320, 640, 960]
    line "800 ms limit" [800, 800, 800]
```

The chart shows one bar per claim and a flat line at the 800 ms limit. Claim A’s bar reaches 320 and claim B’s reaches 640, both under the line. Claim C’s bar reaches 960 and crosses it.

The third claim fails even though the model itself never takes more than 320 ms. Two independent slots could finish A and B together, then C at 640 ms. Two processes sharing one processor may slow each other down. Replay the burst on approved hardware and measure from the branch client before pricing a second device.

**A new network path.** An approved remote host has two independent slots at the same speed. Each request also spends 100 ms traveling each way, outside the worker. Does the burst fit? Find the largest round-trip delay that would work.

<details>
<summary>Trace the final reply</summary>

C arrives at the host at 100 ms, starts at 420 ms, finishes at 740 ms and reaches the branch at 840 ms. The round trip can consume at most 800 − 640 = 160 ms.

</details>

## Practice

### 1. Basic · Explain a failed gate

The private option gets all ten answers right in the original table. Why does it fail?

<details>
<summary>Check your reasoning</summary>

Its commercial license has not cleared review. The eligibility calculation requires every condition to hold.

</details>

### 2. Intermediate · Revisit the shortlist in five minutes

1. Give the private option license approval and change the laptop’s worst delay from 720 to 900 ms in a copy of `options`.
2. Predict which eligibility flags will change. Adjust the two assertions to check the revised decision, then run the copy.
3. Recommend one option and name a performance measurement you still need before purchase.

<details>
<summary>Check your work</summary>

Only private hosting passes, at $0.31 per batch. A ranking by accuracy alone would still admit the unapproved endpoint. Investigate slower laptop runs by separating initial loading from repeated requests. Retest with realistic concurrency and input lengths.
The laptop assertion should now check `not assess(*options["laptop"])[1]`. The private assertion should check `assess(*options["private"])[1]`.

The last three lines of output become `managed blocked by residency`, `laptop blocked by latency` and `pilot private`.

</details>

### 3. Advanced · Shortlist under a morning burst and price it at two volumes

Allow 45 to 60 minutes. Use only the Python standard library.

Three weeks later the approvals have moved. The security reviewer has approved a region for the managed endpoint, and legal has cleared the private model’s license. The insurer drops the laptop idea in favor of office workstations. The decision now turns on load and volume.

You are given a replay log of twelve claims submitted in the three seconds after the office opens, and five configurations. Copy the data into a new file.

```python
# Milliseconds after the office opens at which each claim is submitted.
ARRIVALS = [0, 0, 0, 40, 400, 400, 900, 1500, 1500, 1500, 1500, 2600]
LIMIT_MS = 800
QUALITY_FLOOR = 9

# name: (workers, service ms, round trip ms, cold start ms, correct of 10,
#        fixed dollars per month, dollars per 1,000 claims)
OPTIONS = {
    "managed":               (4, 300, 120, 0, 10, 0, 12.00),
    "one workstation":       (1, 320, 0, 0, 9, 450, 0),
    "two workstations":      (2, 320, 0, 0, 9, 900, 0),
    "two workstations cold": (2, 320, 0, 2500, 9, 900, 0),
    "private":               (2, 250, 60, 0, 10, 1100, 0),
}
```

A worker handles one claim at a time, and waiting claims are served in the order they were submitted. Half of the round trip is spent on the way to the host and half on the way back. A cold start is extra time a worker needs on its very first claim, because it has to load the model into memory. The managed endpoint lets this customer run four requests at once.

Build these four parts.

1. **Replay.** Write `replay(arrivals, workers, service_ms, round_trip_ms, cold_ms=0)` that returns each claim’s reply time, measured from its own submission. Check it against the field case: three claims at time 0 on one worker with 320 ms of service must give 320, 640 and 960.
2. **Gate.** For each configuration print the slowest reply, the number of replies over 800 ms, and either `eligible` or the blockers. The gates are quality of at least 9 out of 10 and no reply over 800 ms.
3. **Price.** For 30,000 and for 100,000 claims a month, print the monthly cost of each eligible configuration and the cheapest one.
4. **Break even.** Print the monthly volume above which the managed endpoint costs more than two workstations. Then write two sentences: your recommendation at each volume, and one operating rule the workstations need.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `cold_ms=0` in the `def` line | A default. A call that leaves this value out gets 0 |
| `[0.0] * workers` | A list with one 0.0 for each worker |
| `min(range(workers), key=lambda i: free[i])` | The number of the worker that is free first. A `lambda` is a small function without a name, and here it gives the value to compare |
| `max(at_host, free[w])` | The later of the two times |
| `0 if used[w] else cold_ms` | Choose between two values on one line |
| `free[w], used[w] = ..., True` | Change two stored values at once |
| `not failed` | True when the list `failed` is empty |
| `{name:<22}` and `{max(replies):>5.0f}` | Inside f-string braces, pad text on the right to 22 characters, or pad a number on the left to 5 and show no decimals |
| `{claims:,}` and `30_000` | Print a number with commas between thousands. The underscore in `30_000` does the same job for people reading the code |

```python
def replay(arrivals, workers, service_ms, round_trip_ms, cold_ms=0):
    """Return the reply time of each claim, measured from its submission."""
    free = [0.0] * workers          # when each worker is next free
    used = [False] * workers        # whether the worker has served a claim yet
    replies = []
    for submitted in sorted(arrivals):
        at_host = submitted + round_trip_ms / 2
        w = min(range(workers), key=lambda i: free[i])
        start = max(at_host, free[w])
        extra = 0 if used[w] else cold_ms
        free[w], used[w] = start + service_ms + extra, True
        replies.append(free[w] + round_trip_ms / 2 - submitted)
    return replies


def monthly_cost(fixed, per_thousand, claims):
    return fixed + per_thousand * claims / 1000


results = {}
for name, (workers, service, trip, cold, correct, fixed, per_k) in OPTIONS.items():
    replies = replay(ARRIVALS, workers, service, trip, cold)
    late = sum(r > LIMIT_MS for r in replies)
    gates = {"quality": correct >= QUALITY_FLOOR, "latency": late == 0}
    failed = [g for g, ok in gates.items() if not ok]
    results[name] = (not failed, fixed, per_k)
    verdict = "eligible" if not failed else "blocked by " + ", ".join(failed)
    print(f"{name:<22} slowest {max(replies):>5.0f} ms  late {late:>2}  {verdict}")

for claims in (30_000, 100_000):
    costs = {name: monthly_cost(fixed, per_k, claims)
             for name, (ok, fixed, per_k) in results.items() if ok}
    line = "  ".join(f"{name} ${cost:,.0f}" for name, cost in costs.items())
    print(f"{claims:,} claims: {line}  -> {min(costs, key=costs.get)}")

fixed, per_k = OPTIONS["two workstations"][5], OPTIONS["managed"][6]
print(f"managed costs more than two workstations above {fixed / per_k * 1000:,.0f} claims a month")

assert replay([0, 0, 0], 1, 320, 0) == [320, 640, 960]
assert replay([0, 0, 0], 2, 320, 200) == [520, 520, 840]
assert max(replay(ARRIVALS, 2, 320, 0)) <= LIMIT_MS
```

```text
managed                slowest   420 ms  late  0  eligible
one workstation        slowest  2020 ms  late 10  blocked by latency
two workstations       slowest   640 ms  late  0  eligible
two workstations cold  slowest  3140 ms  late 12  blocked by latency
private                slowest   560 ms  late  0  eligible
30,000 claims: managed $360  two workstations $900  private $1,100  -> managed
100,000 claims: managed $1,200  two workstations $900  private $1,100  -> two workstations
managed costs more than two workstations above 75,000 claims a month
```

A correct result has these features.

- **Replay.** Your function reproduces both field-case traces. One worker gives 320, 640 and 960. Two workers with a 200 ms round trip give 520, 520 and 840. If either fails, check that a claim cannot start before it reaches the host.
- **One workstation.** Its model answers in 320 ms and it is still late on 10 of 12 claims, because each claim waits for all the ones before it. The slowest reply takes 2,020 ms. A single-request speed test would have passed it.
- **Managed.** Every reply takes 420 ms: 60 ms out, 300 ms of work and 60 ms back. Four requests at once is enough for the largest group in the log, the four claims at 1,500 ms.
- **Cold start.** Two workstations pass when warm and fail on all 12 claims when cold. Each worker spends 2,820 ms on its first claim and everything queues behind it. The operating rule is to send a warm-up request to each worker before the office opens, and to alert if one is cold.
- **Price.** The managed cost grows with volume, 12 dollars per 1,000 claims. The workstation cost is flat. At 30,000 claims the managed endpoint is cheapest at 360 dollars. At 100,000 it is the most expensive at 1,200 dollars. The lines cross at 900 ÷ 12 × 1,000 = 75,000 claims a month.
- **Recommendation.** At 30,000 claims a month choose the managed endpoint. At 100,000 choose two workstations with a warm-up rule, and note that they scored 9 of 10 where the other two scored 10.

A reviewer would also ask what the log leaves out. Three seconds on one morning is not a load test. Claims vary in length, so service time varies. If someone later puts both workers on one machine, they may slow each other. Measure on the real hardware before anyone signs.

</details>

## Quiz

1. A managed model costs half as much but lacks required residency approval. How should you classify it?
   - A. Pending approval and ineligible for this pilot
   - B. Eligible if ten cases pass
   - C. Eligible if responses are fast

2. Why should prediction lists follow the same case order as the labels?
   - A. The fastest responses should appear first.
   - B. Sorting predictions by label removes duplicate cases.
   - C. Each comparison must pair the prediction with its own case.

3. Three claims arrive together. Two independent workers each take 300 ms per claim. Ignoring other overhead, when does the last claim finish?
   - A. 300 ms
   - B. 600 ms
   - C. 900 ms

<details>
<summary>Answers and explanations</summary>

1. **A** — The customer made data location a condition of use.
2. **C** — Misaligned rows can reward incorrect answers and punish correct ones.
3. **B** — The first two requests finish together after 300 ms. The third then needs another 300 ms.

</details>

## Interview

**Two minutes.** An executive wants the cheapest provider. The security reviewer asks where prompts are logged. Respond to both. Score one point for each item.

- State a measurable quality floor.
- Keep the two approval checks separate.
- Name missing operational evidence.

## Handoff

Recommend a controlled laptop pilot under the original assumptions. Have procurement verify terms and operations measure real response times and utilization before purchase.

List the two held options with their blockers. The security reviewer owns the residency decision for the managed endpoint. Legal owns the license review for the private model. Say plainly that ten simulated cases show the method and do not predict production quality. Rerun the shortlist when either approval changes.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**“Managed” has more than one meaning.** A customer can call the model maker’s own API, or reach the same model through a cloud platform it already uses. The data terms differ, so read the ones for the route you will actually take. Amazon Bedrock’s [data protection page](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html) states that model providers have no access to customer prompts and completions there. The same page warns that when a routing or failover rule sends a request to a third-party endpoint, the data leaves AWS and that provider’s terms apply.

**Residency can hang on one setting.** Bedrock’s [cross-Region inference guide](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html) describes two kinds of routing profile. A geographic profile keeps processing inside a geography such as the US or the EU. A global profile may use any supported commercial Region. The guide recommends the geographic kind for compliance requirements. An approval that says “EU only” is therefore an approval of a configuration, and someone has to check that the configuration is the one deployed.

**The runtime and the model have separate licenses.** Teams that self-host usually reach for one of three open-source runtimes.

| Runtime | What its README says it is | Typical use |
| --- | --- | --- |
| [Ollama](https://github.com/ollama/ollama/blob/main/README.md) | A way to run open models locally or in its cloud, with a REST API for running and managing them | A laptop or a single office machine |
| [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/README.md) | LLM inference in C and C++ with minimal setup on a wide range of hardware | Machines without a large graphics card, and embedded use |
| [vLLM](https://github.com/vllm-project/vllm/blob/main/README.md) | A library for LLM inference and serving, with batching of incoming requests and an OpenAI-compatible server | A shared server that handles many requests at once |

Ollama’s README offers cloud access as well as local, so confirm that the model you chose runs on your machine before you call it local. llama.cpp is published under the MIT license. That covers the runtime. The model file you load into it carries its own license, shown on its model card. The Hugging Face Hub records a license in each repository’s card metadata, as its [licenses page](https://huggingface.co/docs/hub/repositories-licenses) explains. Read the full text behind the label.

**Self-hosted models are often compressed.** To fit a laptop, teams run a smaller or compressed copy of a model. It is a different file and can give different answers from the original. Test the exact file you will deploy.

**Versions end.** Anthropic’s [model deprecations page](https://platform.claude.com/docs/en/about-claude/model-deprecations) says older models are retired on published dates and that requests to a retired model fail. A managed endpoint moves under you on the provider’s schedule. A downloaded weights file stays as it is until you change it. Record the exact version in every test result.

**Quality is measured on the customer’s cases.** Public leaderboards rank models on other people’s tasks. Anthropic’s [guide to choosing a model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) gives the same advice as AIM-01: build tests for your own use case and run them with your real prompts and data.

**Team habits that prevent surprises.**

- Keep a one-page decision record: each gate, who owns it, the evidence and the date.
- Load-test with a replay of real arrival times. [Locust](https://docs.locust.io/en/stable/what-is-locust.html) is a common open-source tool for it.
- Measure cold and warm replies separately.
- Re-check approvals when the provider, the region setting or the model version changes.
- Price at the expected volume and at three times that volume.

**Where this lesson’s version breaks.** It has ten cases, one latency number per option and a cost someone assumed. Real choices also weigh rate limits, how long the provider keeps prompts, support terms, and whether the customer has staff who can run a server at three in the morning.

### A real case

Meta publishes the weights of its Llama models for download, and many teams run them on their own hardware. Each release comes with a license and an acceptable use policy.

The [acceptable use policy for Llama 3.2](https://www.llama.com/llama3_2/use-policy/) contains a clause about the multimodal models in that release, the ones that accept images as well as text. It says the rights in Section 1(a) of the Llama 3.2 license, the part that lets you use the model, are not granted to an individual domiciled in the European Union, or to a company whose principal place of business is there. It covers only the multimodal models, and the text-only models in the same release are outside it. It adds that the restriction does not apply to end users of a product or service that includes those models.

Put this lesson’s insurer in that position. Suppose it were headquartered in the EU and wanted one of those models to read photos of damaged cars. A server in its own building would satisfy every residency rule. The clause would still raise a question that no test of accuracy or speed can answer: does this company have the right to run the model at all? That is a question for its lawyers, and it needs asking before the trial.

Take three things from it. The location of the hardware and the permission to use the model are separate questions with separate owners. A license can depend on who you are and where you are based, as well as on what you do. And terms are attached to a specific release, so the answer for one version may not hold for the next. The customer’s legal team decides whether a clause applies to them. Your part is to put the exact text in front of them before the trial starts. The Open Source Initiative’s page on [open weights](https://opensource.org/ai/open-weights) makes a related point: published weights are not the same thing as open source.

### Project task

Run a real open-weight model on your own machine and put it through this lesson’s gates. It takes 60 to 90 minutes once the model has downloaded. You need Python and [Ollama](https://github.com/ollama/ollama/blob/main/README.md), which is free and runs locally. The decision record you write is the kind of evidence a customer-hosted release needs in [CAP-04](../CAP-04/README.md), and the cost reasoning continues in [AIM-06](../AIM-06/README.md).

1. **Build the basic version.** Install Ollama and pull one small model that fits your machine’s memory. Pick one that runs locally, since Ollama also offers models hosted in its cloud. Write ten short fictional insurance claims and label each one review or routine yourself. Write a Python script that sends each claim to the local API at `http://localhost:11434/api/chat` with one fixed instruction, and saves the claim number, the model name and tag, the reply and the elapsed milliseconds to a CSV file. Set `"stream": false` in the request, or the reply arrives in many small pieces.
   *Acceptance check:* the file has ten rows. You can state the number correct out of ten and the slowest reply. Running the script again produces ten new rows without editing anything.
2. **Extend it with a second option.** Pull a second model of a different size and run the same ten claims with the same instruction. For each model, open its page in the Ollama library, find its license and write down the license name and the sentence that covers commercial use. Apply three gates: a quality floor you choose, a latency limit you choose, and license cleared for commercial use.
   *Acceptance check:* a table with one row per model shows correct, slowest reply, license name and either `eligible` or a named blocker. You chose the floor and the limit before you ran the second model.
3. **Harden it.** Unload the model with `ollama stop` and its name, so that it must load again. Then time the first reply and the fifth. Next, send three claims at the same moment from three threads and record the slowest reply. Write a one-page decision record: the gates, the results, what you did not test and who would own each open question at a real customer.
   *Acceptance check:* your record shows a cold and a warm reply time and the slowest reply in the burst. It names at least two things the trial cannot show, such as behavior on real claims or under a full day’s load. A friend can read it and tell you which model you would pilot and why.

### Keep learning

- [Open Weights: not quite what you’ve been told](https://opensource.org/ai/open-weights) from the Open Source Initiative. A short explanation of what a weights release includes and leaves out. Suits a Basic reader.
- [Choosing the right model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) in Anthropic’s documentation. One provider’s advice on balancing capability, speed and cost, and on testing with your own cases. Suits a Basic or Intermediate reader.
- [Ollama README](https://github.com/ollama/ollama/blob/main/README.md). The quickest way to run an open-weight model on a laptop and call it over a local API. Suits a Basic reader doing the project task.
- [Cross-Region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html) in the Amazon Bedrock user guide. Read the comparison of geographic and global profiles to see how a routing setting becomes a residency decision. Suits an Intermediate reader.
- [What is Locust?](https://docs.locust.io/en/stable/what-is-locust.html) in the Locust documentation. An open-source load testing tool you script in Python. Use it to replay a burst against a real endpoint. Suits an Intermediate reader.
- [vLLM README](https://github.com/vllm-project/vllm/blob/main/README.md). Read the feature list to see what a production serving engine adds on top of running one request at a time. Suits an Advanced reader.

## Sources

- [Microsoft model comparison](https://github.com/microsoft/generative-ai-for-beginners/blob/899f0de456385848e639b37ec639ad6ea097f97a/02-exploring-and-comparing-different-llms/README.md#L64-L70) distinguishes provider terms, artifact availability and deployment control.
- [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/README.md) illustrates how a single inference runtime can support local and cloud hardware.
- [Azure load testing](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/productionizing.md#load-testing) shows how to test a running application under concurrent demand.
- [Llama 3.2 acceptable use policy](https://www.llama.com/llama3_2/use-policy/) contains the clause about multimodal models and the European Union described in the real case.
- [Amazon Bedrock data protection](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html) and [cross-Region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html) support the notes on provider access, third-party routing and geographic profiles.
- [Anthropic model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations) states that retired models stop answering requests.
- [Open Source Initiative on open weights](https://opensource.org/ai/open-weights) supports the distinction between published weights and open source.

---

[← Tokens, attention and generation](../AIM-02/README.md) · [Models and prompts](../../topics/AIM.md) · [Prompt design and structured responses →](../AIM-04/README.md)
