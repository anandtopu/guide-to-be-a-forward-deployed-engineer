# SPC-01 · Inference performance and GPU sizing

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 1 of 5

**60 minutes** · Advanced · Python 3.10+ for the example · Builds on [AIM-06](../AIM-06/README.md), [OPS-05](../OPS-05/README.md)

**Goal.** Estimate whether a model fits on a GPU and decide which settings merit a real performance test.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You need no GPU and no model download. The lesson is careful arithmetic plus short Python programs that run offline.

**You should be able to**

- Say what a token is, and price a model call from its input and output tokens. [AIM-06](../AIM-06/README.md#how-it-works) teaches this.
- Split one request’s time into waiting and working. [OPS-05](../OPS-05/README.md#worked-example) teaches this.
- Read a 95th percentile, and work out how many requests are in progress at once. The [field case in SYS-01](../SYS-01/README.md#field-case) teaches the second.
- Read a short Python program with functions, loops and lists. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains them.
- Convert units step by step. The [unit conversion page at Math is Fun](https://www.mathsisfun.com/measure/unit-conversion-method.html) takes ten minutes.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **GPU.** A processor that does very many small calculations at once and has its own fast memory. New in this lesson.
- **Weights.** The numbers a model learned during training. Taught in [AIM-03](../AIM-03/README.md).
- **Throughput.** The amount of work finished in a period of time, such as requests per second. Taught in [SYS-01](../SYS-01/README.md).
- **Key and value cache.** The model’s working notes on the text it has read and written so far, kept separately for each request. New in this lesson.
- **Prefill.** The phase in which a model reads the whole prompt, before it can answer. New in this lesson.
- **Decoding.** The phase in which a model writes the answer one token at a time. New in this lesson.
- **Time to first token.** The wait from sending a request to receiving the first piece of the answer. New in this lesson.
- **Quantization.** Storing a model’s numbers with fewer bits, so they take less memory and lose some precision. New in this lesson.

**Ready check**

<details>
<summary>1. In OPS-05, a ticket joins a queue at 30 ms, reaches a worker at 830 ms and is finished at 900 ms. How much of that is waiting and how much is work?</summary>

It waited 800 ms and was worked on for 70 ms. This lesson splits the time to a first answer the same way. If you missed it, reread the [worked example in OPS-05](../OPS-05/README.md#worked-example).

</details>

<details>
<summary>2. A route costs less per call but gives wrong answers that staff must repair. Is it cheaper?</summary>

Only if the saving is larger than the repair work. AIM-06 divides the full cost by the cases really solved. Here, a fast setting that gives wrong answers fails for the same reason. Reread the [key idea in AIM-06](../AIM-06/README.md#key-idea) if this was unclear.

</details>

**Pick your path.** New to running models: read in order. Know what a key and value cache is: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Picture the counter in a small restaurant kitchen. The oven and the mixer take up the same space however many people are eating. Every open order also needs a tray on the counter until it is served. The kitchen is full when the machines and the trays cover the counter, even if the cooks could work faster.

A model runs on a graphics processing unit, or **GPU**, and its memory is that counter. The model’s learned numbers, called **weights**, are the machines. They take a fixed amount of space. Each request being answered needs a tray of its own for temporary data. Say a device has 10 GiB of memory, and weights and other software occupy 8 GiB. If each active request uses half a GiB, four requests fill the 2 GiB that is left. A fifth must wait, or you must make something smaller.

So the first sizing question is about space: how many requests fit at once? The second is about time. **Latency** is how long one request waits for its result. **Throughput** is how many requests finish per second. The two can move in opposite directions. Serving more people together usually raises throughput, and can make each person wait longer.

A language model spends its time in two phases.

| Phase | What the model does | In the kitchen | What makes it longer |
| --- | --- | --- | --- |
| **Prefill** | Reads the whole prompt | Reading the order slip | A longer prompt |
| **Decoding** | Writes the answer one token at a time | Plating one item after another | A longer answer |

A longer prompt can delay the first word. A longer answer keeps its tray on the counter for longer.

A customer cares because this decides what they buy. If you size for short chats and they send long contracts, the machine fills up in the first week. If you size for memory alone, the answers may arrive too late to be useful. An estimate rules out settings that cannot work. Only a test on their own kind of text shows which of the rest is good enough.

## Scenario

Hollowmere Broadband wants to run its own model to label incoming support messages. The reply is a short label of about eight tokens, such as "billing, urgent". The team wants 50 requests per second, at least 95 correct answers out of 100, and a 95th percentile time to first token below 600 ms. The candidate GPU has 24 GiB.

The platform lead says: "The model file is 16 gigabytes and the card has 24. That fits, so can we order it?" You succeed when you can show her what else has to fit, which settings are worth testing and which measurement could still stop the purchase. The company and every number here are fictional, apart from the linked sources and the case under [Go deeper](#go-deeper).

The **95th percentile**, or p95, is the delay that 95% of requests meet or beat. A few slow replies can still take longer.

### How it works

#### Step 1. Get the units straight

A **bit** is a single 0 or 1. A **byte** is 8 bits. Two units for large amounts look alike, and mixing them up causes real mistakes.

| Unit | Bytes | Where you meet it |
| --- | --- | --- |
| 1 GB, a gigabyte | 1,000,000,000 | File sizes, model descriptions |
| 1 GiB, a gibibyte | 2 multiplied by itself 30 times, or 1,073,741,824 | Many tools that report memory |

A GiB is about 7% larger than a GB. So "16 gigabytes" is 16,000,000,000 ÷ 1,073,741,824, or about 14.9 GiB. Convert everything to one unit before you subtract. This lesson uses GiB, and KiB for 1,024 bytes.

#### Step 2. Size the weights

A model with eight billion weights stores eight billion numbers. The memory depends on how many bits each number gets.

Work it out for 16 bits, one line at a time.

1. 16 bits ÷ 8 bits per byte = 2 bytes per weight.
2. 8,000,000,000 weights × 2 bytes = 16,000,000,000 bytes.
3. 16,000,000,000 ÷ 1,073,741,824 = 14.90 GiB.

**Quantization** stores each weight with fewer bits. Think of a price list rounded to the nearest dollar. It is shorter to write and slightly wrong on every line. With 8 bits a stored value can be one of 256 levels. With 4 bits there are only 16 levels, so the rounding is coarser.

| Bits per weight | Bytes per weight | Weights of this model |
| --- | --- | --- |
| 16 | 2 | 14.90 GiB |
| 8 | 1 | 7.45 GiB |
| 4 | 0.5 | 3.73 GiB |

Rounding can change answers, so a smaller model is a new candidate to test. It may or may not run faster. Smaller numbers are quicker to fetch from memory, and unpacking them adds work.

#### Step 3. Size the working notes for one request

In [AIM-02](../AIM-02/README.md#how-it-works) you met **attention**: for each new token, the model looks back at every earlier token. Redoing that work each time would be slow. So the server saves two lists of numbers for every token in every layer of the model, called a key and a value. A **layer** is one of the model’s repeated processing stages. The saved lists are the **key and value cache**, often written KV cache. These are the trays on the counter.

Here is the size for an invented model with 32 layers, where each list holds 1,024 numbers of 16 bits.

1. 2 lists × 32 layers = 64 lists per token.
2. 64 lists × 1,024 numbers = 65,536 numbers per token.
3. 65,536 numbers × 2 bytes = 131,072 bytes, which is 128 KiB per token.
4. Allow each request up to 4,096 tokens, counting prompt and answer. 4,096 × 128 KiB = 524,288 KiB, which is 0.5 GiB.

One token costs almost nothing. One long request costs half a GiB. Layer counts and list sizes differ between models, so read them from your model’s own configuration file. Some designs keep much less.

#### Step 4. Add it up

Reserve 4 GiB for everything else, such as the serving software and its temporary buffers. That figure is an assumption to check on the real machine. The total is a straight line that starts high.

`memory in GiB = weights + 0.5 × live requests + 4`

A **live request** is one that has a tray on the counter now. For 8-bit weights:

| Live requests | Weights | Working notes | Reserve | Total |
| --- | --- | --- | --- | --- |
| 0 | 7.45 | 0 | 4 | 11.45 GiB |
| 4 | 7.45 | 2 | 4 | 13.45 GiB |
| 8 | 7.45 | 4 | 4 | 15.45 GiB |
| 12 | 7.45 | 6 | 4 | 17.45 GiB |
| 16 | 7.45 | 8 | 4 | 19.45 GiB |
| 20 | 7.45 | 10 | 4 | 21.45 GiB |

```mermaid
xychart-beta
    title "Memory with 8-bit weights in GiB"
    x-axis "Live requests" [0, 4, 8, 12, 16, 20]
    y-axis "GiB" 0 --> 26
    line "Memory used" [11.45, 13.45, 15.45, 17.45, 19.45, 21.45]
    line "24 GiB limit" [24, 24, 24, 24, 24, 24]
```

The chart plots the last column of the table as a rising line, with the 24 GiB limit as a flat line above it. The rising line starts at 11.45 GiB before a single request arrives. Each extra request adds the same half GiB. The gap between the lines is the room you have left.

#### Step 5. Follow the time of one request

Suppose the same model writes a 50-token reply. The first token arrives after 400 ms: 120 ms waiting in a queue and 280 ms reading the prompt. That is the **time to first token**. The 49 remaining tokens take 20 ms each.

- 49 × 20 ms = 980 ms of decoding.
- 400 ms + 980 ms = 1,380 ms until the whole reply is there.

```mermaid
sequenceDiagram
    participant C as Caller
    participant Q as Queue
    participant G as GPU
    C->>Q: Request at 0 ms
    Q->>G: Admitted at 120 ms
    G->>G: Prefill reads the prompt
    G-->>C: First token at 400 ms
    G->>G: Decoding, 49 steps of 20 ms
    G-->>C: Last token at 1380 ms
    G->>G: Free the working notes
```

The diagram shows one request. It waits in the queue until 120 ms. The GPU reads the prompt and sends the first token at 400 ms. It then writes 49 more tokens and sends the last one at 1,380 ms. Only then can it free the working notes for someone else.

#### Step 6. Connect the time to the space

**Batching** means working on several requests in the same step, like plating five orders in one pass. It is how a GPU reaches high throughput. It also means many trays are out together. How many?

Use the rule from [SYS-01](../SYS-01/README.md#field-case). Average requests in progress equal the arrival rate multiplied by the average time each one stays. A request holds its notes from admission to its last token. For the 50-token reply that is 280 + 980 = 1,260 ms, or 1.26 seconds.

- Short labels: 50 per second × about 0.2 seconds = 10 live requests.
- 50-token replies: 50 per second × 1.26 seconds = 63 live requests.

The arrival rate is the same and the space needed is six times larger. A change in answer length can break a plan that nobody thought they had changed.

#### Step 7. Rule out, then measure

```mermaid
flowchart TD
    A[Estimate weights and live cache] --> B[Exclude settings over memory]
    B --> C[Replay representative prompts]
    C --> D[Check quality and tail latency]
    D --> E[Check sustained throughput]
    E --> F[Choose the setting to roll out]
```

The diagram reads from top to bottom. You estimate the weights and the live cache, and exclude settings that go over the memory limit. You replay prompts like the customer’s own through the rest. You check answer quality and the slowest replies, then whether the speed holds over time. Only a setting that passes everything is chosen.

> [!NOTE]
> Arithmetic can prove that a setting does not fit. It cannot prove that a setting is fast or accurate enough. Those two always need a test.

## Worked example

Hollowmere’s team tried four settings. The delays, rates and correct answers are simulated. Before you read on, guess which of the four passes every requirement.

| Weights | Live requests | Correct of 100 | Requests per second | p95 first token |
| --- | --- | --- | --- | --- |
| 16-bit | 4 | 98 | 32 | 320 ms |
| 16-bit | 12 | 98 | 58 | 710 ms |
| 8-bit | 12 | 96 | 56 | 490 ms |
| 4-bit | 12 | 90 | 65 | 430 ms |

1. **Size the weights.** An eight-billion-weight model needs about 16 billion bytes for 16-bit weights alone, or 14.90 GiB. That is the lead’s 16 gigabyte file.
2. **Size the notes.** Each live request takes half a GiB, from Step 3. Four take 2 GiB and twelve take 6 GiB.
3. **Add and compare with 24 GiB.**
   - 16-bit with 4 live: 14.90 + 2 + 4 = 20.90 GiB. It fits.
   - 16-bit with 12 live: 14.90 + 6 + 4 = 24.90 GiB. It does not fit.
   - 8-bit with 12 live: 7.45 + 6 + 4 = 17.45 GiB. It fits.
   - 4-bit with 12 live: 3.73 + 6 + 4 = 13.73 GiB. It fits.
4. **Apply the other three gates.** A setting must pass all four. One failure is enough to reject it.

| Setting | Memory | Quality | Rate | First token | Verdict |
| --- | --- | --- | --- | --- | --- |
| 16-bit, 4 live | Pass | Pass | **Fail**, 32 is under 50 | Pass | Reject |
| 16-bit, 12 live | **Fail** | Pass | Pass | **Fail**, 710 ms | Reject |
| 8-bit, 12 live | Pass | Pass | Pass | Pass | Test further |
| 4-bit, 12 live | Pass | **Fail**, 90 is under 95 | Pass | Pass | Reject |

5. **Check that the winner makes sense.** Twelve live requests finishing at 56 per second means each stays 12 ÷ 56, or about 0.21 seconds. That suits an eight-token label. It would be impossible for the 1.26-second reply in Step 5, so this result says nothing about drafting replies.
6. **Answer the lead.** The 16-bit file does fit on the card. With it loaded, there is room for too few requests to reach 50 per second. The 8-bit setting is the one to test on Hollowmere’s own messages.

The likely failure is to stop at step 1. A model that loads can still be useless under load.

The program repeats these checks. Each row lists bits, live requests, correct answers, requests per second and p95 first-token delay in ms. Each printed line shows the setting, its memory in GiB and whether every gate passed. The second assertion shows that a delay of exactly 600 ms fails, because the target says below 600.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SPC-01`.

It uses a few pieces of Python that ENG-02 does not cover.

| Code | What it means |
| --- | --- |
| `8_000_000_000` | Eight billion. Python ignores the underscores, which only help people read the number |
| `2**30` | 2 multiplied by itself 30 times, the bytes in one GiB |
| `a <= 24 and b >= 95` | True only when every part is true |
| `runs[2]` and `r[:2]` | The third row, because Python counts from 0, and the first two values of a row |
| `fits(*r)` | Hand the five values in the row to the function one by one |
| `assert not fits(...)` | Stop with an error unless the setting fails |
| `round(x, 1)` | Round to one decimal place |

<!-- run-example -->
```python
def gib(bits, live):
    return 8_000_000_000 * bits / 8 / 2**30 + live * 0.5 + 4

def fits(bits, live, correct, rate, delay):
    return gib(bits, live) <= 24 and correct >= 95 and rate >= 50 and delay < 600

runs = [(16, 4, 98, 32, 320), (16, 12, 98, 58, 710),
        (8, 12, 96, 56, 490), (4, 12, 90, 65, 430)]
assert fits(*runs[2]) and not fits(*runs[3])
assert not fits(8, 12, 96, 56, 600)
for r in runs:
    print(r[:2], round(gib(*r[:2]), 1), fits(*r))
```

```text
(16, 4) 20.9 False
(16, 12) 24.9 False
(8, 12) 17.5 True
(4, 12) 13.7 False
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Comparing the size of the model file with the size of the card | The model loads, then runs out of room when several people use it | Add working notes for every live request, plus a reserve |
| Mixing GB and GiB | The estimate is off by about 7%, enough to flip a close call | Convert everything to GiB first and write the unit on each line |
| Testing with short made-up prompts | Memory and first-token delay look fine until real documents arrive | Replay the customer’s own mix of prompt and answer lengths |
| Reporting average delay | The slowest people wait far longer than the report says | Report p95 for time to first token, and for the whole reply |
| Choosing the setting with the highest throughput | The 4-bit row wins on speed and gets ten answers in a hundred wrong | Reject any setting that fails quality before you compare speed |

## Field case

### Long contracts change how many users fit on a GPU

An insurer tests a model with short support chats and plans to use the same hardware for contracts. A test server reports **65,536 usable cache tokens** after loading weights. During generation the server retains intermediate attention data for earlier tokens, called the **key and value cache**. Long prompts can occupy much of it before the first answer token appears.

Estimate worst-case occupancy for one replica. Here one replica is one running copy of the model on one GPU. Assume each request grows to the stated limit, no two requests share the same opening text, and the service keeps the full context.

| Workload | Prompt tokens | Reserved answer | Total per active request |
| --- | --- | --- | --- |
| Support chat | 1,536 | 512 | 2,048 |
| Contract review | 15,360 | 1,024 | 16,384 |

The cache budget fits 32 chats or four contract reviews on paper. With three contracts active, `65,536 − 3 × 16,384 = 16,384` tokens remain for eight chats. Eleven users can consume the budget that appeared to support 32. Real allocations may round up in blocks.

**Set a policy.** Support needs room for twelve simultaneous chats. How many contract reviews can begin together? What measurement could still stop rollout?

<details>
<summary>Check memory and waiting time separately</summary>

Reserve 24,576 tokens. Two whole contracts fit in the remaining 40,960. Queue a third or route it elsewhere. Replay mixed arrivals and check time to first token for each group. Processing the long inputs can delay short chats even when memory is available.

</details>

## Practice

### 1. Basic · Reject the fastest option

Why does the 4-bit setting fail even though it handles 65 requests per second?

<details>
<summary>Check your reasoning</summary>

Only 90 of the 100 answers are correct. The customer requires at least 95. Fast answers cannot make up for the failed quality condition.

</details>

### 2. Intermediate · Size longer requests

Allow eight minutes.

1. Double the sequence length to 8,192 tokens. Work out the memory per request if the cache still uses 128 KiB per token.
2. In a separate copy of `gib`, update the live cache term. Calculate memory for 8-bit weights with 12 and 14 simultaneous requests. Compare each result with 24 GiB.
3. Choose a starting load for a benchmark. Explain why the original 16-bit, 12-request timing would need different hardware and which customer measurements still matter.

<details>
<summary>Check your work</summary>

Each request now costs one GiB of cache. Twelve need about 23.45 GiB total, fourteen about 25.45. Twelve barely fit the estimate. Start lower, because the serving software also uses some memory to manage the space. Then measure peak memory and the delay of the slowest requests under a load that lasts. The 24.9 GiB configuration already exceeds this device. The sample numbers are comparisons from a hypothetical larger test rig.

If you change the function inside the full example, the old printed memory values will change too. Measure the 95th percentile delay, throughput and correct answers at the longer input lengths before relying on an estimate.

</details>

### 3. Advanced · Find out why the chats are slow

Allow 60 minutes. Use only the Python standard library.

The insurer from the field case goes live. Memory never runs over, and chat users complain. Build a small simulation that shows where their time goes. It combines this lesson with the waiting and working split from OPS-05.

Use these invented inputs.

| | Chat | Contract |
| --- | --- | --- |
| Arrivals over 60 seconds | Every 250 ms from 0 ms | Every 2,500 ms from 100 ms |
| Prompt tokens | 1,536 | 15,360 |
| Tokens reserved, prompt plus answer limit | 2,048 | 16,384 |
| Tokens really written | 100 | 300 |
| Target for p95 time to first token | Under 600 ms | Under 5,000 ms |

Follow these rules.

- The cache holds 65,536 tokens. A request is admitted in arrival order when its reservation fits. If the next one in line does not fit, everyone behind it waits too.
- The GPU reads one prompt at a time, at 20 tokens per ms. The first token appears when the whole prompt has been read.
- Each later token takes 20 ms. All admitted requests write at the same time, and reading does not slow them down. That is kinder than real life.
- A request frees its reservation after its last token.

Then do the work.

1. Simulate the chats alone. Check one chat by hand first.
2. Add the contracts. Print p95 time to first token for each group and the peak number of reserved tokens.
3. Add two options. The first is a cap on how many contracts may be active, so a contract over the cap waits while chats pass it. The second reads prompts in pieces of 1,536 tokens, and an unfinished prompt goes to the back of the line after each piece. Try each alone and both together.
4. With both options on and a cap of two, find how far apart contracts must arrive before both targets are met. Try gaps of 2,500, 3,000, 3,500 and 4,000 ms.

Hand in the program, its output and three sentences for the insurer: what made the chats slow, what you would switch on, and how many contracts a minute this GPU can take with a cap of two.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `from math import ceil` | Load a function that rounds up to a whole number |
| `[(t, "chat") for t in range(0, 60_000, 250)]` | Build a list with one pair for each time from 0 up to 60,000 in steps of 250 |
| `sorted(values)[ceil(0.95 * len(values)) - 1]` | The nearest-rank p95 from SYS-01. The minus 1 is there because positions start at 0 |
| `contract_cap=None, piece=None` | Defaults. A call that leaves these out gets `None`, which here means the option is off |
| `pending.pop(0)` | Take the first item out of the list and hand it over |
| `for job in list(waiting):` | Loop over a copy, so that removing an item from the real list is safe |
| `sum(j[1] == "contract" for j in ...)` | Count the matches. A true comparison counts as 1 |
| `continue` and `break` | Skip to the next item, and leave the loop altogether |
| `min(left, piece or left)` | The smaller of the two. When `piece` is off, `piece or left` gives `left`, so the whole prompt is read |
| `simulate(jobs, **options)` | Hand over the entries of a dictionary as named options |
| `{name:<24}` and `{x:>5,.0f}` | Pad text to 24 characters, or pad a number to 5 with commas and no decimals |

```python
from math import ceil

BUDGET = 65_536            # cache tokens that fit on the GPU
PREFILL_RATE = 20          # prompt tokens read per ms
STEP_MS = 20               # ms for each token after the first
PROMPT = {"chat": 1_536, "contract": 15_360}
RESERVED = {"chat": 2_048, "contract": 16_384}   # prompt plus answer limit
ANSWER = {"chat": 100, "contract": 300}          # tokens really written

chats = [(t, "chat") for t in range(0, 60_000, 250)]
contracts = [(t, "contract") for t in range(100, 60_000, 2_500)]


def p95(values):
    return sorted(values)[ceil(0.95 * len(values)) - 1]


def simulate(jobs, contract_cap=None, piece=None):
    pending = sorted(jobs)
    waiting, reading, writing = [], [], []
    now = used = peak = 0
    delays = {"chat": [], "contract": []}
    while pending or waiting or reading or writing:
        while pending and pending[0][0] <= now:              # 1. arrivals
            waiting.append(pending.pop(0))
        for job in [j for j in writing if j[0] <= now]:      # 2. finished replies
            writing.remove(job)
            used -= RESERVED[job[1]]
        for job in list(waiting):                            # 3. admission
            kind = job[1]
            active = sum(j[1] == "contract" for j in reading + writing)
            if kind == "contract" and contract_cap is not None and active >= contract_cap:
                continue
            if used + RESERVED[kind] > BUDGET:
                break
            waiting.remove(job)
            reading.append([job[0], kind, PROMPT[kind]])
            used += RESERVED[kind]
            peak = max(peak, used)
        if reading:                                          # 4. one prefill piece
            arrived, kind, left = reading.pop(0)
            done = min(left, piece or left)
            now += done / PREFILL_RATE
            if left > done:
                reading.append([arrived, kind, left - done])
            else:
                delays[kind].append(now - arrived)
                writing.append((now + (ANSWER[kind] - 1) * STEP_MS, kind))
        elif pending or writing:                             # 5. nothing to read yet
            now = min([j[0] for j in pending[:1] + writing])
    return delays, peak


CASES = [("chats alone", chats, {}),
         ("mixed, whole prompts", chats + contracts, {}),
         ("mixed, cap 2", chats + contracts, {"contract_cap": 2}),
         ("mixed, pieces", chats + contracts, {"piece": 1_536}),
         ("mixed, pieces and cap 2", chats + contracts, {"piece": 1_536, "contract_cap": 2})]
for name, jobs, options in CASES:
    delays, peak = simulate(jobs, **options)
    contract = f"{p95(delays['contract']):,.0f}" if delays["contract"] else "-"
    print(f"{name:<24} chat p95 {p95(delays['chat']):>5,.0f} ms | "
          f"contract p95 {contract:>6} ms | peak {peak:>6,} tokens")

print("contract gap to p95 in ms, with pieces and cap 2:")
for gap in (2_500, 3_000, 3_500, 4_000):
    jobs = chats + [(t, "contract") for t in range(100, 60_000, gap)]
    delays, _ = simulate(jobs, contract_cap=2, piece=1_536)
    print(f"  every {gap:,} ms: {p95(delays['contract']):>6,.0f}, chat {p95(delays['chat']):,.0f}")

delays, _ = simulate(chats)
assert {round(d, 1) for d in delays["chat"]} == {76.8}
delays, peak = simulate(chats + contracts, contract_cap=2, piece=1_536)
assert len(delays["chat"]) == len(chats) and len(delays["contract"]) == len(contracts)
assert peak <= BUDGET
```

```text
chats alone              chat p95    77 ms | contract p95      - ms | peak 18,432 tokens
mixed, whole prompts     chat p95 8,491 ms | contract p95  9,202 ms | peak 65,536 tokens
mixed, cap 2             chat p95   683 ms | contract p95 19,996 ms | peak 55,296 tokens
mixed, pieces            chat p95   927 ms | contract p95  1,947 ms | peak 65,536 tokens
mixed, pieces and cap 2  chat p95   211 ms | contract p95 22,219 ms | peak 51,200 tokens
contract gap to p95 in ms, with pieces and cap 2:
  every 2,500 ms: 22,219, chat 211
  every 3,000 ms:  9,723, chat 211
  every 3,500 ms:    998, chat 214
  every 4,000 ms:    998, chat 214
```

- **One chat by hand.** 1,536 ÷ 20 = 76.8 ms. If your first line is different, fix it before going on.
- **Whole prompts.** One contract takes 15,360 ÷ 20 = 768 ms to read, and every chat behind it waits. Contracts also fill the cache, so chats queue for space. The peak never passes the limit, and the chats are still over 100 times slower.
- **Each option alone.** The cap fixes the space and leaves the 768 ms block, so chats miss by 83 ms. Pieces fix the block and leave the space, so chats miss too.
- **Both together.** Chats reach 211 ms and contracts wait 22 seconds. A contract stays for 768 + 299 × 20 = 6,748 ms. Two places turn over at most 2 ÷ 6.748 = 0.30 contracts per second, and 0.40 arrive. That line grows for as long as the rush lasts. With a cap of two, no reading order can fix it.
- **The limit.** At one contract every 3,500 ms both targets are met. That is about 17 a minute against the 24 the insurer sends. The rest need another GPU, a later time slot or shorter answers.
- **A cap of three.** It is worth a try. With pieces on, both targets are met at one contract every 2,750 ms, about 22 a minute. At 2,500 ms three contracts leave room for only eight chats, and chats miss their target again with 927 ms. No cap we tried handles the full 24.

Your numbers may differ by a little if you broke ties another way. The pattern should match.

A reviewer would ask for the real arrival times next, because evenly spaced arrivals hide bursts. We kept the average of one contract every 3,500 ms and let them arrive at random moments. They missed their target in 94 of 100 runs. So quote 17 a minute as a best case, never as a promise. The reviewer would also point out that on real hardware, reading a long prompt slows everyone who is writing.

</details>

## Quiz

1. A 21-token reply begins at 300 ms and each subsequent token takes 10 ms. When does it finish?
   - A. 500 ms
   - B. 510 ms
   - C. 210 ms

2. Which memory component grows with each additional live request in this estimate?
   - A. The fixed runtime reserve
   - B. The number of stored model weights
   - C. The attention cache

3. A server has 48,000 cache tokens available. Two long requests need 16,000 each. With no sharing or overhead, how many additional 4,000-token requests fit at once?
   - A. 12
   - B. 4
   - C. 8

<details>
<summary>Answers and explanations</summary>

1. **A** — The first token is already present at 300 ms. Twenty more take 200 ms.
2. **C** — Each concurrent request retains its own data for earlier tokens.
3. **B** — 32,000 tokens are reserved, leaving 16,000. Four requests fit in memory. This calculation cannot establish their response time.

</details>

## Interview

In three minutes defend your test plan. Score one point each for unit conversion, cache growth, separating first-token and total latency, and rejecting the fastest low-quality option.

## Handoff

Tell the platform lead what the estimate showed. The 16-bit model loads and leaves too little room to reach 50 requests per second. The 8-bit setting passes on simulated numbers and is the one to test. The estimate covers short labels only.

Tell platform engineering to replay the customer’s prompt-length distribution before quoting capacity. The support team owns the 100 labeled messages used to judge quality. Nobody orders hardware until that replay has a date and an owner.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**Servers hand out space in blocks.** This lesson reserved the full length for each request. A real server usually gives out the cache in small blocks as tokens arrive, so more requests fit when most stay short. The price is a new failure. If many requests grow at once, the space runs out in the middle of an answer. The [vLLM 0.36.0 tuning guide](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/configuration/optimization.md#preemption) calls the response **preemption**: the server drops one request’s notes, and computes them again when there is room. The user sees a pause. A rising preemption count is an early sign that you admitted too much.

**The settings you will be asked about.** Names differ between servers. These are from the vLLM 0.36.0 guides to [tuning](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/configuration/optimization.md) and [conserving memory](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/configuration/conserving_memory.md).

| Question | Setting in vLLM | What you trade |
| --- | --- | --- |
| How long may one request be? | `max_model_len` | Longer documents for fewer requests at once |
| How many may run together? | `max_num_seqs` | Throughput for memory, and for speed per request |
| How much prompt is read in one step? | `max_num_batched_tokens` | A quicker first token for smoother writing by everyone else |
| Will it fit across several GPUs? | `tensor_parallel_size` | More memory for more hardware |

**Definitions vary between tools.** NVIDIA’s [metrics guide](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html) warns that some tools include the first token when they average the time between tokens and others leave it out. Ask for the definition before you compare two reports.

**Tools teams use.** [vLLM](https://github.com/vllm-project/vllm), [SGLang](https://github.com/sgl-project/sglang) and [TensorRT-LLM](https://github.com/NVIDIA/TensorRT-LLM) serve many users at once. [llama.cpp](https://github.com/ggml-org/llama.cpp) runs smaller models on ordinary computers as well as GPUs. [AIPerf](https://github.com/ai-dynamo/aiperf) sends test traffic and reports the measures in this lesson. All five had new releases in November or December 2026. They change quickly, so read the documentation for the version you install.

**Team habits that prevent surprises.**

- Record the model, precision, server version, settings and prompt mix with every result. A number without them cannot be repeated.
- Watch cache use, queue length and p95 time to first token on one screen. vLLM publishes [metrics](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/design/metrics.md) for all three.
- Keep spare room. A plan that needs 98% of memory fails on the first unusual day.
- Repeat the quality test after every change of precision. Treat it as a release, as in [EVA-07](../EVA-07/README.md).

**Where this lesson’s version breaks.** It assumes one GPU, a fixed cost per cached token and a steady flow. Models that switch between specialist parts, shared prompt openings and models split over several GPUs all need their own arithmetic.

### A real case

A company called TNG hosts its own language models for more than 50 applications. In its [own report from June 2025](https://huggingface.co/blog/tngtech/llm-performance-blocked-by-long-prompts), one of its engineers described what long prompts did to everyone else. At the time their cluster had 24 GPUs, and took in more than 100 million tokens a day.

Reading one long prompt could keep a GPU fully busy. With the default behavior they described, prompts were read one after another while other answers were being written. A short request that arrived just after a long one waited for the whole long prompt first. The article explains why better ordering cannot solve this. The long prompt may start before the short one exists.

The team then measured a newer option that let several prompts be read side by side, with a limit on how many could be long. The article’s example allows four together, with only one above 10,000 tokens. Short requests got a fast lane, and their time to first token fell clearly. The total time to finish improved only a little, because reading a long prompt still slows everyone who is writing. The article calls that the more basic flaw. It weighs three answers: make long prompts wait, send them to a separate server, or read and write on different GPUs.

Take three things from this. Free memory did not protect the short requests. Time to first token and total time needed separate measurements, because one improved a lot and the other hardly moved. The mix of prompt lengths decided the result, which is why you ask the customer for it first.

### Project task

Build a capacity planner that you could use on a customer call. It takes 90 to 120 minutes and needs only Python. A finished planner makes a good appendix for [CAP-04](../CAP-04/README.md), where a customer runs your software on their own machine.

1. **Build the memory planner.** Write a function that takes the memory limit as text with its unit, such as `"24 GiB"`, the number of weights, the bits per weight, the reserve in GiB and the KiB of cache per token. Return how many tokens of cache fit, rounded down. Print a table for 16, 8 and 4 bits, with the number of 4,096-token requests that fit.
   *Acceptance check:* with 24 GiB, eight billion weights, a 4 GiB reserve and 128 KiB per token, the 8-bit row shows 102,804 tokens and 25 requests. The 16-bit row shows 10 requests and the 4-bit row shows 32. If you plan to use only 90% of the memory, the 8-bit row drops to 20.
2. **Add the customer’s traffic.** Make a list of 1,000 request lengths, prompt and answer together: 800 of 400 tokens, 150 of 1,500 and 50 of 6,000. Print the mean, p50, p95 and largest value, using the nearest-rank rule from [SYS-01](../SYS-01/README.md). Show how many requests fit at the mean, at p95 and at the largest value. Then add the rule from Step 6 to turn an arrival rate and a time per request into live requests.
   *Acceptance check:* the mean is 845, p50 is 400, p95 is 1,500 and the largest is 6,000. On the 8-bit row 121, 68 and 17 requests fit. Fifty requests per second at 1.26 seconds each gives 63 live requests. You can explain in two sentences why planning on the mean is risky. To see it, draw 121 lengths at random from your list 1,000 times. In our run the total went over the cache in 462 of the 1,000 draws. Yours should also land near half.
3. **Harden it with a replay and a verdict.** Connect the simulation from the Advanced exercise. Take targets for p95 time to first token and print YES or NO with the name of every gate that failed. Add tests for a model that is too big to load, for a limit given in GB, and for a limit with no unit.
   *Acceptance check:* with pieces and a cap of two, contracts every 2,500 ms give NO and name the contract target. Contracts every 3,500 ms give YES. A model whose weights and reserve exceed the limit reports zero requests, never a negative number. `"24 GB"` gives 21 requests on the 8-bit row where `"24 GiB"` gives 25. A bare `24` is refused with a message that asks for the unit.

*Optional stretch.* If you already have a small model file, run [`llama-bench`](https://github.com/ggml-org/llama.cpp/blob/v1.2.0/tools/llama-bench/README.md) from llama.cpp on your own computer. It reports prompt reading and token writing as separate speeds. Put your two numbers into the simulation in place of 20 tokens per ms and 20 ms per token.

### Keep learning

- [How caching works](https://github.com/huggingface/transformers/blob/v5.27.1/docs/source/en/cache_explanation.md) in the Transformers documentation. A short explanation of the key and value cache with the attention formula beside it. Suits an Intermediate reader.
- [Quantization concepts](https://github.com/huggingface/transformers/blob/v5.27.1/docs/source/en/quantization/concept_guide.md) from the same project. Read it for how rounding works, and for when smaller weights run faster. Suits an Advanced reader.
- [Prefill and decode for concurrent requests](https://huggingface.co/blog/tngtech/llm-performance-prefill-decode-concurrent-requests), the earlier part of the TNG series. Its timeline pictures show how batching changes each person’s wait. Suits an Intermediate reader.
- [How continuous batching enables higher throughput](https://www.anyscale.com/blog/continuous-batching-llm-inference) from Anyscale, 2023. It explains why letting new requests join a running batch beats waiting for the batch to finish. Read it for the idea. The benchmark numbers are old. Suits an Intermediate reader.
- [Efficient Memory Management for Large Language Model Serving with PagedAttention](https://arxiv.org/abs/2309.06180). The paper behind handing out the cache in blocks. Suits an Advanced reader.

## Sources

- [vLLM scaling guide](https://github.com/vllm-project/vllm/blob/main/docs/serving/parallelism_scaling.md) connects cache capacity, concurrency and benchmarking.
- [Transformers cache guide](https://github.com/huggingface/transformers/blob/main/docs/source/en/kv_cache.md) explains the memory and speed trade-offs. [How caching works](https://github.com/huggingface/transformers/blob/v5.27.1/docs/source/en/cache_explanation.md) supports the saved keys and values in every layer.
- [Bitsandbytes integration](https://github.com/huggingface/transformers/blob/main/docs/source/en/quantization/bitsandbytes.md) describes lower-precision weights. [Quantization concepts](https://github.com/huggingface/transformers/blob/v5.27.1/docs/source/en/quantization/concept_guide.md) supports the 256 and 16 levels and the mixed effect on speed.
- [NIST on binary prefixes](https://physics.nist.gov/cuu/Units/binary.html) defines the gibibyte and the kibibyte.
- [NVIDIA benchmarking metrics](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html) defines time to first token, including queue time, and warns that tools differ.
- [vLLM 0.36.0 optimization guide](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/configuration/optimization.md) documents preemption and reading prompts in chunks.
- [TNG on long prompts](https://huggingface.co/blog/tngtech/llm-performance-blocked-by-long-prompts) is the real case. Opened 25 December 2026.

---

[Specialist systems](../../topics/SPC.md) · [Model adaptation and fine-tuning →](../SPC-02/README.md)
