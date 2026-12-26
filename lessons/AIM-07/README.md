# AIM-07 · Prompt caching and batch work

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 7 of 7

**60 minutes** · Advanced · Builds on [AIM-06](../AIM-06/README.md), [AIM-05](../AIM-05/README.md)

**Goal.** Order a prompt so its stable part can be reused, calculate how many reuses pay for it and move patient work to a batch.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Several ideas interact here: prompt order, timing, prices and deadlines. Each one is explained from the beginning, with simple arithmetic. The examples need Python 3.10 or later and no network.

Every company, price, lifetime and log here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). Real prices and rules differ by model and change often.

**You should be able to**

- Price a request from its tokens and a rate card, and say why a retry adds cost without adding a case. The [worked example in AIM-06](../AIM-06/README.md#worked-example) teaches this.
- Explain why an application sends the conversation history again with every request, and what trimming it does. [AIM-05](../AIM-05/README.md#key-idea) teaches this.
- Find a break-even point, as in the [worked example in DSC-04](../DSC-04/README.md#worked-example).
- Read a short Python program, as in [ENG-02](../ENG-02/README.md).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Rate card.** A provider’s list of prices, usually with one price for input tokens and another for output tokens. Taught in [AIM-06](../AIM-06/README.md).
- **Prefix.** The run of tokens from the very start of a request up to a chosen point. New in this lesson.
- **Prompt caching.** Keeping the model’s work on a prefix so that a later request with the same prefix can reuse it. New in this lesson.
- **Breakpoint.** A marker that says where the reusable prefix ends. New in this lesson.
- **Cache write and cache read.** A write processes a prefix and saves the result. A read reuses a saved result, usually at a much lower price. New in this lesson.
- **Batch.** A set of requests you submit together and collect later, usually at a discount. New in this lesson.
- **Hit and miss.** A hit finds a usable copy in the cache. A miss finds none and does the full work. Taught in [SYS-04](../SYS-04/README.md).
- **Time to live.** How long a saved copy may be used before it expires. Taught in [SYS-04](../SYS-04/README.md).

**Ready check**

<details>
<summary>1. A request has 8,000 input tokens. Input costs 1 credit per 1,000 tokens. What does the input cost for five such requests?</summary>

Forty credits. One request costs 8, and 5 × 8 = 40. You will see both numbers again in the worked example. If the first step was not obvious, reread [How it works in AIM-06](../AIM-06/README.md#how-it-works).

</details>

<details>
<summary>2. A chat assistant drops its oldest turn before each request to save space. Does the text after the rules start the same way on every request?</summary>

No. Once turns are dropped, the first remaining turn is a different one each time. Keep that in mind, because this lesson shows what it does to the bill. If you were unsure why the history is sent at all, reread the [key idea in AIM-05](../AIM-05/README.md#key-idea).

</details>

**Pick your path.** New to caching: read in order. Know what a cache hit is and have priced a request: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Many requests start with the same long instructions. **Prompt caching** lets the provider keep its work on that opening and charge less to use it again. A **batch** is a set of requests you submit together and collect later, usually at a discount.

A copy shop charges extra to set up a printing plate, then little for each print. The plate pays off only if you print enough before it is thrown away. A job that can wait goes in a separate tray at a lower rate.

Those are two different savings, and they come from two different facts about your work.

| | Prompt caching | Batch |
| --- | --- | --- |
| The fact it uses | Many requests begin with the same text | Nobody is waiting for the answer |
| What you change | The order of the prompt | When and how you send the work |
| What you risk | Paying to save text that nobody reuses | A result that arrives after you need it |
| The question to ask | Will the same opening come back before it expires? | Can this wait for the longest time promised? |

What exactly is being saved? Before a model writes its first word, it has to process your whole input. Recall attention from AIM-02: each token is compared with the ones before it, which produces a large set of numbers. Those numbers are the model’s working notes on your text. Prompt caching stores the notes. If the next request opens with the same text, the model picks up its notes and starts reading at the first new token.

The notes for one token depend on every token before it. Change an early word and all the later notes are wrong. That single fact explains most of this lesson.

A customer cares because long shared instructions are often most of the input bill. Reading them from a cache can also make the reply start sooner. The same feature, used in the wrong place, makes the bill go up.

## Scenario

Lena runs support systems for a furniture retailer. Each store has its own warranty assistant, which sends that store’s 8,000-token handbook followed by a short customer question. Each evening the same team tags 300 product reviews by topic.

Lena wants to turn on caching everywhere. Her busiest store sends a question every few minutes. Her quietest sends one every quarter of an hour.

She asks, "It is a discount. Why would we not switch it on for every store?" You succeed when you can tell her which stores should use it, how you know, and what to do with the evening reviews.

### How it works

There are five steps: order the prompt, mark where the reusable part ends, check the timing, find the break-even, and move patient work to a batch.

#### Step 1. Put the stable text first

The **prefix** is the run of tokens from the start of the request up to a chosen point. A cache compares prefixes from the first token. One early difference stops the match, even if the next 8,000 tokens are identical. Put tools, rules and shared documents first. Put the date, the customer and the question last.

| Order of the prompt | First difference between two requests | Reusable tokens |
| --- | --- | --- |
| Handbook, then question | At the question | 8,000 |
| Time of day, handbook, question | At the first token or two | None |

A useful picture is two people reading aloud from the same book in step. The moment they read different words, they stop, and it does not help that the next chapter is the same.

#### Step 2. Mark where the reusable part ends

The reusable part ends at a **breakpoint**, a marker placed by you or the provider. It belongs right after the last shared block. If it sits after the question, every request can pay to save text that nobody sends again. Very short prefixes may never be cached.

#### Step 3. Compare the gaps with the lifetime

A cache entry also expires. The first request pays a **write** price, often higher than normal input. Later requests that match before expiry pay a lower **read** price. Some caches restart the clock on each use and others do not. The model still writes a fresh answer every time.

```mermaid
sequenceDiagram
    participant S as Support app
    participant P as Provider
    participant C as Prefix cache
    S->>P: Handbook then question 1
    P->>C: No match so write handbook
    P-->>S: Answer 1
    S->>P: Handbook then question 2
    C-->>P: Match so read handbook
    P-->>S: Answer 2
    Note over C: Unused entry expires
    S->>P: Handbook then question 3
    P->>C: Write handbook again
```

The diagram shows three questions with the same handbook. The first finds no match and pays to write. The second question arrives in time and pays the read price. The third arrives after expiry, so the handbook is written again.

#### Step 4. Find the break-even

Use this **fictional rate card** for the whole lesson. For a real bill, look up your provider’s current one.

| Item | Fictional rate |
| --- | --- |
| Normal input | 1 credit per 1,000 tokens |
| Cache write | 2.5 times normal input |
| Cache read | 0.25 times normal input |
| Cache lifetime | 10 minutes, restarted by each use |
| Batch | 40% off, results within 24 hours |

The write costs more than sending the text normally, so the first request puts you behind. Each read puts you a little ahead. The break-even is the number of reads that pays back the extra cost of the write. If the entry expires first, you never get there.

#### Step 5. Send patient work as a batch

Some work has no one waiting: tagging old reviews, scoring last month’s answers, preparing summaries for tomorrow. A provider can run it when it has spare capacity, and charges less. In return you accept a long promise, such as "within 24 hours". Plan with the promise, even if most batches finish sooner.

A batch can also finish in part. So every request in it needs its own ID, and you need a plan for the ones that did not finish.

```mermaid
flowchart TD
    A[A kind of request] --> B{Can it wait for the full promise}
    B -->|Yes| C[Send as a batch]
    B -->|No| D{Same opening used by many requests}
    D -->|No| E[Send normally]
    D -->|Yes| F{Enough reads before expiry}
    F -->|No| E
    F -->|Yes| G[Cache the shared opening]
```

The diagram asks up to three questions about one kind of request. If it can wait for the full promised time, send it as a batch. If it cannot wait, ask whether many requests share the same opening. If they do not, send it normally. If they do, ask whether enough reads will arrive before the entry expires. Cache the opening only when the answer is yes.

## Worked example

Lena’s handbook has 8,000 tokens. Before you read on, predict which of her two stores should use caching, and guess how many questions it takes to pay for one write.

1. **Price the handbook.** Normal input costs 8 credits. A write costs 8 × 2.5 = 20. A read costs 8 × 0.25 = 2.
2. **Find the break-even.** Writing costs 12 credits more than normal. Each read saves 6. Two reuses recover the 12 exactly. The third puts Lena ahead.
3. **Check the busy store.** Questions arrive at minutes 0, 3, 7, 12 and 15. No gap reaches ten minutes, so one write and four reads cost 20 + 8 = 28 credits. Without caching the handbook costs 40.
4. **Check the quiet store.** Questions arrive at minutes 0, 15, 30, 45 and 60. Every entry has expired by the next question. Five writes cost 100 against the same 40.
5. **Decide.** Turn caching on for the busy store only. If both shared one handbook and one cache, the quiet store could read the busy store’s copy, so you would price them together.
6. **Price the reviews.** Nobody waits for them, so send a batch. At 10 credits each, 300 reviews cost 3,000 normally and 1,800 in a batch.
7. **Plan for a partial batch.** Suppose 288 finish and 12 expire without charge. The finished ones cost 1,728. Rerunning 12 at the normal rate adds 120, for 1,848 in total.

Here is step 2 as a running total, when every question arrives in time.

| Questions so far | Handbook without caching | Handbook with caching | Ahead or behind |
| --- | --- | --- | --- |
| 1 | 8 | 20 | Behind by 12 |
| 2 | 16 | 22 | Behind by 6 |
| 3 | 24 | 24 | Level |
| 4 | 32 | 26 | Ahead by 6 |
| 5 | 40 | 28 | Ahead by 12 |

```mermaid
xychart-beta
    title "Handbook cost in credits"
    x-axis "Questions so far" [1, 2, 3, 4, 5]
    y-axis "Credits" 0 --> 45
    line "Without caching" [8, 16, 24, 32, 40]
    line "With caching" [20, 22, 24, 26, 28]
```

The chart draws the two middle columns of the table. The line without caching starts at 8 and climbs steeply to 40. The line with caching starts higher, at 20, and climbs gently to 28. They cross at the third question. A store whose entries keep expiring never moves along the gentle line. It goes back to paying 20 each time.

Prompt order decides whether any of this works. With the time of day above the handbook, two prompts part ways before the handbook starts and every request pays to write.

The program checks all three ideas: the shared prefix, the two stores and the partial batch.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, tuples, loops and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `WRITE, READ, LIFETIME, BATCH = ...` | Give four values their names in one line |
| `zip(first, second)` | Walk two lists side by side, one pair at a time |
| `a != b` and `break` | `!=` is true when two values differ. `break` leaves the loop at once |
| `tokens += a[1]` | Add the block’s size to `tokens`. Position 1 is the second item |
| `last is not None and now - last < LIFETIME` | The part after `and` runs only if the first part is true, so nothing is subtracted before there is an earlier question |
| `READ if hit else WRITE` | One value or the other, depending on whether `hit` is true |
| `for name, times in (("busy", busy), ...)` | Each item is a pair. Give its two values a name on every pass |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AIM-07`.

<!-- run-example -->
```python
WRITE, READ, LIFETIME, BATCH = 2.5, 0.25, 10, 0.6  # fictional rate card
HANDBOOK = 8  # credits at the normal input rate

def shared(first, second):
    tokens = 0
    for a, b in zip(first, second):
        if a != b:
            break
        tokens += a[1]
    return tokens

def cached(minutes):
    total, last = 0, None
    for now in minutes:
        hit = last is not None and now - last < LIFETIME
        total += HANDBOOK * (READ if hit else WRITE)
        last = now
    return total

book = ("handbook v7", 8000)
stable = shared([book, ("sofa leg?", 5)], [book, ("lamp?", 3)])
clock = shared([("10:01", 4), book], [("10:03", 4), book])
print("shared tokens", stable, "or", clock, "with the clock first")

busy, quiet = [0, 3, 7, 12, 15], [0, 15, 30, 45, 60]
for name, times in (("busy", busy), ("quiet", quiet)):
    print(name, "cached", cached(times), "normal", HANDBOOK * len(times))
print("batch", 288 * 10 * BATCH + 12 * 10, "normal", 300 * 10)

assert cached([0, 1, 2]) == HANDBOOK * 3      # two reuses only tie
assert cached([0, 1, 2, 3]) < HANDBOOK * 4    # the third one saves
assert cached(quiet) > HANDBOOK * len(quiet)  # expired entries cost more
```
```text
shared tokens 8000 or 0 with the clock first
busy cached 28.0 normal 40
quiet cached 100.0 normal 40
batch 1848.0 normal 3000
```

</details>

`shared` walks two prompts block by block and stops at the first difference. `cached` walks a list of arrival times and restarts the clock on each use, as the fictional rate card says. The answers and questions are left out because caching does not change their price here.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Putting the date or customer name at the top | Nothing after it can match, and every request pays to write | Put changing text last, next to the question |
| Turning caching on everywhere | Quiet workloads pay the write price again and again | Compare the gaps between requests with the lifetime, per workload |
| Placing the breakpoint after the question | You pay to save text that nobody sends twice | Mark the end of the last shared block |
| Planning around how fast batches usually finish | One slow day misses the deadline | Plan with the promised time and decide who reruns the rest |
| Matching batch results by their position in the file | Tags land on the wrong reviews | Give each request its own ID and match on that |

## Field case

### The bill rises after someone adds today’s date

A theater box office answers seating questions with a 6,000-token venue guide. On Tuesday a developer fixes a complaint about wrong show dates by adding the current time to the top of the prompt. Answers improve. By Friday finance asks why input charges have jumped.

Read this fictional usage log. **Fresh** tokens were neither written nor read.

| Request | Written | Read | Fresh |
| --- | --- | --- | --- |
| Monday 14:02 | 0 | 6,000 | 90 |
| Monday 14:05 | 0 | 6,000 | 110 |
| Wednesday 14:02 | 6,000 | 0 | 100 |
| Wednesday 14:05 | 6,000 | 0 | 95 |

On Wednesday every request writes and none reads, because nothing after the changing time can match.

With the lesson’s rate card, the guide cost 1.5 credits per request on Monday and 15 on Wednesday. Turning caching off would cost 6. No error appeared.

Move the time below the guide, next to the question. Then alert on the share of input tokens that were read, because a change near the top can stop reuse without failing any test of the answers.

**The theater group grows.** Five venues will share the guide. Each adds 500 tokens of its own rules. A developer suggests putting the venue rules at the top because they matter most. Where should they go?

<details>
<summary>Compare the two orders</summary>

Put the shared guide first, the venue rules second and the question last. With a breakpoint right after the guide, all five venues can match the same 6,000 tokens. With venue rules on top, each venue must write its own copy, and a quiet venue might never reach three reuses. Test the answers after the move, since order can affect how a model follows rules.

</details>

## Practice

### 1. Basic · Price a store with one late question

A store sends questions at minutes 0, 4 and 16. Using the fictional rate card, what does the 8,000-token handbook cost with caching, and is that better than 24 credits?

<details>
<summary>Check your reasoning</summary>

Minute 0 writes for 20. Minute 4 reads for 2. The entry then expires at minute 14, so minute 16 writes again for 20. The total is 42 credits, which is worse than 24.

</details>

### 2. Intermediate · Change the rate card in ten minutes

1. In a scratch copy, set `WRITE` to 1.5. Predict the new break-even and the busy-store cost, then run it.
2. One assertion now fails. Say which one and why, then correct it.
3. Lena must have the review tags by 07:00 and submits at 18:00. The provider promises results within 24 hours and usually finishes in one hour. Write a rule for the team.

<details>
<summary>Check your work</summary>

A write now costs 12 credits, 4 more than normal. One read saves 6, so a single reuse already wins. The busy store costs 12 + 8 = 20. The first assertion fails because two reuses no longer tie. They cost 16 against 24. Change `==` to `<`.

The 13 hours from 18:00 to 07:00 are shorter than the promise. Submit a day earlier. Otherwise check at 05:00, cancel the batch, wait for the cancellation to finish and send only the missing reviews at the normal rate. Without the cancellation you could pay for a review twice. Give each request its own ID so you can tell which are missing.

</details>

### 3. Advanced · Find the layout that quietly doubles the bill

Allow 60 to 75 minutes. Use only the Python standard library.

Lena’s assistant now holds conversations. Each request sends the rules, the handbook and the history from AIM-05. Four developers propose four layouts, and each says theirs is the cheapest. You will build a small cache simulator and settle it.

The simulator follows these rules. They are a simplified, fictional provider.

- A prompt is a list of blocks, each with a name and a size. A prefix matches only if every block in it is identical.
- `marks` holds the breakpoints, given as a number of leading blocks. An entry is written only at a breakpoint.
- A request reads the longest live entry that matches. Tokens between that point and the last breakpoint are written. Tokens after the last breakpoint are fresh and cost the normal rate.
- An entry lives for 10 minutes and restarts on each use. A prefix under 1,000 tokens is never saved, and no error is reported.

Copy the data into a new file. Six requests arrive at the minutes shown. Request `n` includes the conversation up to turn `n`.

In the data, `[(f"turn {n}", 600) for n in range(1, 7)]` builds a list with a loop. `range(1, 7)` gives 1 to 6, and the **f-string** `f"turn {n}"` puts each number into the text. In step 4, `{n:03}` writes the number with three digits, as in `001`.

```python
# Fictional rate card, as multiples of normal input
WRITE, READ, LIFETIME, MINIMUM = 2.5, 0.25, 10, 1000

RULES = ("rules v3", 2000)
GUIDE = ("handbook v7", 6000)
TURNS = [(f"turn {n}", 600) for n in range(1, 7)]
MINUTES = [0, 2, 5, 9, 12, 14]
```

Build these four parts.

1. **Simulate.** Write a `PrefixCache` class with `serve(now, blocks, marks)`. It returns the tokens read, written and fresh.
2. **Compare four layouts.**
   - `clock_first`: the clock, rules, handbook and all turns, marked at the end.
   - `append_only`: rules, handbook and all turns, marked at the end.
   - `trim_one_mark`: rules, handbook and only the last two turns, marked at the end.
   - `trim_guide_mark`: the same as the third, marked right after the handbook.
3. **Alert.** Leave out the first request, which has to write. Print the share of the remaining input tokens that were read, and an alert below 50%.
4. **Reconcile a batch.** Eight reviews were submitted. Seven results came back in a different order, with the statuses below. Return three lists: done, rerun and inspect. An expired request can be rerun as it is. An errored or missing one needs a person to look first. Every ID must land in exactly one list.

```python
WANTED = [f"review-{n:03}" for n in range(1, 9)]
RESULTS = [("review-004", "succeeded"), ("review-001", "succeeded"),
           ("review-006", "expired"), ("review-002", "succeeded"),
           ("review-003", "errored"), ("review-008", "succeeded"),
           ("review-005", "succeeded")]
```

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the first block of data. It repeats the batch data so that it runs as one file.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `class PrefixCache:` | A **class** is a pattern for objects that keep their own data |
| `def __init__(self):` | Runs when an object is made. `self` is that object, and `self.entries` is a value it keeps |
| `tuple(blocks[:n])` | The first `n` blocks as a tuple. A dictionary key can be a tuple and cannot be a list |
| `self.entries.get(key, -10**9)` | The minute stored under the key, or a time so long ago that it has surely expired |
| `max(numbers, default=0)` | The largest number, or 0 when there are none |
| `{hit, *marks} - {0}` | A set holding `hit` and every item of `marks`, without the number 0 |
| `[RULES, GUIDE, *TURNS[:n + 1]]` | The star places the items of one list inside another |
| `cache.serve(now, *layout(n))` | `layout` holds a function. Run it and hand over the two values it returns as separate inputs |
| `for r, w, f in log` | Name the three numbers in each entry: read, written and fresh |
| `sum(map(sum, log))` | Add up each entry, then add those totals |
| `layout.__name__` | The name of the function, as text |
| `{share_read(log):.0%}` | Inside an f-string, show a share as a whole percentage |
| `dict(results)` | Turn a list of pairs into a dictionary. A repeated ID leaves one entry, so the lengths differ |
| `status.get(i, "missing")` | The status, or the word `missing` when the ID has none |

```python
def size(blocks):
    return sum(tokens for _, tokens in blocks)


class PrefixCache:
    def __init__(self):
        self.entries = {}                       # prefix -> minute last used

    def serve(self, now, blocks, marks):
        """marks: how many leading blocks end at each breakpoint."""
        live = [n for n in range(1, len(blocks) + 1)
                if now - self.entries.get(tuple(blocks[:n]), -10**9) < LIFETIME]
        hit = max((n for n in live if n <= max(marks)), default=0)
        for n in {hit, *marks} - {0}:
            if size(blocks[:n]) >= MINIMUM:
                self.entries[tuple(blocks[:n])] = now
        top = max(marks) if size(blocks[:max(marks)]) >= MINIMUM else 0
        read = size(blocks[:hit])
        written = max(size(blocks[:top]) - read, 0)
        return read, written, size(blocks) - read - written


def clock_first(n):
    blocks = [(f"clock {MINUTES[n]}", 10), RULES, GUIDE, *TURNS[:n + 1]]
    return blocks, {len(blocks)}

def append_only(n):
    blocks = [RULES, GUIDE, *TURNS[:n + 1]]
    return blocks, {len(blocks)}

def trim_one_mark(n):
    blocks = [RULES, GUIDE, *TURNS[max(0, n - 1):n + 1]]
    return blocks, {len(blocks)}

def trim_guide_mark(n):
    blocks = [RULES, GUIDE, *TURNS[max(0, n - 1):n + 1]]
    return blocks, {2}


def run(layout):
    cache, log = PrefixCache(), []
    for n, now in enumerate(MINUTES):
        log.append(cache.serve(now, *layout(n)))
    return log


def credits(log):
    return sum(r * READ + w * WRITE + f for r, w, f in log) / 1000

def share_read(log):
    later = log[1:]                             # the first request must write
    return sum(r for r, _, _ in later) / sum(map(sum, later))


for layout in (clock_first, append_only, trim_one_mark, trim_guide_mark):
    log = run(layout)
    plain = sum(map(sum, log)) / 1000
    flag = "ALERT" if share_read(log) < 0.5 else "ok"
    print(f"{layout.__name__}: cached {credits(log):.2f}, plain {plain:.2f}, "
          f"read share {share_read(log):.0%} {flag}")
print("append_only log", run(append_only))
print("trim_one_mark log", run(trim_one_mark))

# Batch results arrive in any order: (custom id, status)
WANTED = [f"review-{n:03}" for n in range(1, 9)]
RESULTS = [("review-004", "succeeded"), ("review-001", "succeeded"),
           ("review-006", "expired"), ("review-002", "succeeded"),
           ("review-003", "errored"), ("review-008", "succeeded"),
           ("review-005", "succeeded")]


def reconcile(wanted, results):
    status = dict(results)
    assert len(status) == len(results), "an id came back twice"
    done = [i for i in wanted if status.get(i) == "succeeded"]
    rerun = [i for i in wanted if status.get(i) == "expired"]
    inspect = [i for i in wanted if status.get(i, "missing") in ("errored", "missing")]
    return done, rerun, inspect


done, rerun, inspect = reconcile(WANTED, RESULTS)
print("done", len(done), "rerun", rerun, "inspect", inspect)

assert sorted(done + rerun + inspect) == WANTED
assert run(clock_first)[-1][0] == 0
assert credits(run(trim_guide_mark)) < credits(run(append_only)) < credits(run(trim_one_mark))
tiny = PrefixCache()
assert tiny.serve(0, [("short", 900)], {1}) == (0, 0, 900)
assert tiny.serve(1, [("short", 900)], {1}) == (0, 0, 900)
```

```text
clock_first: cached 151.65, plain 60.66, read share 0% ALERT
append_only: cached 41.25, plain 60.60, read share 94% ok
trim_one_mark: cached 117.15, plain 54.60, read share 19% ALERT
trim_guide_mark: cached 36.60, plain 54.60, read share 87% ok
append_only log [(0, 8600, 0), (8600, 600, 0), (9200, 600, 0), (9800, 600, 0), (10400, 600, 0), (11000, 600, 0)]
trim_one_mark log [(0, 8600, 0), (8600, 600, 0), (0, 9200, 0), (0, 9200, 0), (0, 9200, 0), (0, 9200, 0)]
done 5 rerun ['review-006'] inspect ['review-003', 'review-007']
```

A correct result has these features.

- **The clock costs two and a half times the uncached price.** It pays 151.65 credits against 60.66, because every request writes and none reads. This is the field case with a growing history.
- **Appending works.** Each request reads everything saved so far and writes one new turn of 600 tokens. The total is 41.25 against 60.60.
- **Trimming with one mark is the surprise.** The prompts are shorter, and the bill is almost three times the append-only bill. From the third request on, the oldest kept turn is different each time. The only saved entries end after a history that never comes back, so nothing matches, although the rules and handbook did not change.
- **Moving the mark repairs it.** With the breakpoint right after the handbook, the 8,000 stable tokens are read every time. This is the cheapest layout, at 36.60.
- **Cheapest does not settle it.** `trim_guide_mark` saves 4.65 credits over `append_only` and forgets four turns by the end. Pin the facts that must survive, as in AIM-05, before you choose it.
- **The alert catches both bad layouts.** They read 0% and 19%. The answers may look perfect in both cases, so no quality test would tell you.
- **The batch splits into 5, 1 and 2.** `review-007` is missing from the results. A loop over the results alone would never notice it, which is why you loop over what you asked for.

A reviewer would ask for a third option: two breakpoints, one after the handbook and one after the history. Try it with `append_only`. It costs the same here, and it protects the handbook on the day someone starts trimming.

</details>

## Quiz

1. A cache write costs 10 credits more than normal input. Each read saves 4 credits. How many reads within the lifetime give a strict saving?
   - A. Two
   - B. Three
   - C. Four

2. Two requests contain the same 5,000-token policy. The first line of each holds a different customer name. What will a prefix cache reuse?
   - A. Nothing, because the requests differ before the policy begins.
   - B. The policy, because its 5,000 tokens are identical in both.
   - C. The policy and the answer, because the instructions are the same.

3. Which job is the best fit for a batch that may take up to 24 hours?
   - A. Drafting a reply while a customer waits on the phone.
   - B. Checking an online order for fraud before it ships in an hour.
   - C. Relabeling last month’s closed tickets for a report next week.

<details>
<summary>Answers and explanations</summary>

1. **B** — Two reads save 8, which is less than 10. Three save 12.
2. **A** — Matching starts at the first token.
3. **C** — The report can absorb the full promised wait.

</details>

## Interview

**Two minutes.** A customer says caching made their bill go up. What do you check? Score one point for each item.

- Compare written and read tokens per request.
- Look for changing text near the start of the prompt.
- Compare the gaps between requests with the cache lifetime and the break-even count.

## Handoff

Give finance the current rate card with the date you read it. Give the application owner the break-even count and the cache alert. Name who reruns unfinished batch items and by what time.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The mechanism is shared, and the rules differ.** These points come from the documentation of [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) and [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching), read on 25 December 2026. Rules also vary between models from one provider, so check the row for yours.

| Question | What both providers describe | Why you must check |
| --- | --- | --- |
| Where does the prefix end? | Breakpoints you place, or ones the service places | On some models you cannot place your own |
| Is there a minimum size? | Yes, and shorter prefixes are not cached | It differs by model, and Anthropic’s page says no error is returned |
| How long does an entry live? | A shorter and a longer option on current models | The longer one costs more to write |
| How do you see it working? | Usage fields that count tokens read and written | The field names differ, and so does what "input tokens" includes |

**Settings are part of the prefix.** Changing tool definitions can stop a match, as changing text does. Both providers list the settings that matter. Both also offer a diagnostics feature that compares two requests and reports what changed. Use it before you guess.

**Parallel requests can all miss.** Anthropic’s page says an entry becomes available only once the first response has started. If fifty requests leave at the same moment, none can read what another is still writing. Send one, wait for its reply to begin, then send the rest.

**A cache hit can reveal something.** If two customers share a cache, a fast or cheap reply hints that someone already sent that text. OpenAI’s guide describes this kind of probing and says that a separate cache key for each customer or user helps prevent it. Ask who shares a cache before you put one customer’s document in it. [SEC-03](../SEC-03/README.md) teaches keeping customers apart.

**You can run this yourself.** The open-source server vLLM has [automatic prefix caching](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/features/automatic_prefix_caching.md). It works on fixed blocks of tokens. Each block’s label covers all the text before it, so one changed token affects that block and every later one. On your own hardware there is no write price. The saving is time, and the cost is memory.

**Batches have fine print.** [Anthropic](https://platform.claude.com/docs/en/build-with-claude/batch-processing) and [OpenAI](https://developers.openai.com/api/docs/guides/batch) both document a 24-hour window, results in any order and a custom ID for each request. Anthropic says caching inside a batch is best effort, because the requests run at the same time. Results can be downloaded only for a set period, so copy them out.

**Team habits that prevent surprises.**

- Build prompts in one function, with stable blocks first and a test that compares two consecutive prompts.
- Chart the share of input tokens that were read, per workload, and alert when it drops.
- Give the handbook a version, and expect one round of writes after each change.
- Store batch IDs and their status in a table, so a restarted job continues where it stopped.

**Where this lesson’s version breaks.** Arrival times were known in advance. Real traffic bunches up at noon and dries up at night, so a workload may deserve caching only for part of the day. Replay a week of real timestamps before you decide.

### A real case

Anthropic published [a postmortem on 23 April 2026](https://www.anthropic.com/engineering/april-23-postmortem) about problems in its coding tool, Claude Code. One of the three causes sat exactly where this lesson and AIM-05 meet.

Claude Code sends a growing history with each request and uses prompt caching to make that affordable. The team wanted to help people who returned to a session after more than an hour. The cache entry would have expired by then, so the next request would pay full price anyway. That made it a good moment to drop old reasoning from the history and send less. The plan was to do it once.

A bug made it happen on every turn for the rest of the session. Users saw a tool that seemed forgetful and repeated itself, because the reasons for its earlier steps kept disappearing. Each removal also changed the history that the next request had to match, so those requests missed the cache. The company believes this explains separate reports that usage limits were draining faster than expected.

The change had passed code reviews, automated tests and internal use. It appeared only in sessions that had been idle, and finding the cause took over a week. The fix was released on 10 April, and the company reset usage limits for all subscribers.

Take three things from it. Shortening a history and caching it are one design decision, because every cut changes the prefix. A caching fault can show up as a quality complaint or a billing complaint, and the two may reach different teams. And the read share per request, the alert from the field case, is a number that could connect them.

### Project task

Build a small laboratory for prompt order, timing and batches. It takes 60 to 90 minutes and needs only Python. The restartable batch in step 3 is the kind of repeatable run that [EVA-07](../EVA-07/README.md) relies on for release gates.

1. **Build the basic version.** Write a function that builds a prompt as a list of named blocks from a rules text, a document, a history and a question. Write a second function that compares two prompts and reports the name of the first block that differs, and the tokens before it.
   *Acceptance check:* two requests with different questions differ first at the question. Adding the date at the top changes the report to name the date and zero shared tokens. A test fails if anyone moves a changing block above a stable one.
2. **Extend it with real timing.** Generate 200 arrival times from a random seed. In Python, `random.expovariate(1 / 6)` gives uneven gaps that average 6 minutes. Put a rate card in its own JSON file with a source and a date. Start with this lesson’s fictional card. Price the handbook with and without caching for average gaps of 2, 6 and 20 minutes.
   *Acceptance check:* your report names the gaps at which caching pays. With this lesson’s card it pays at 2 and 6 minutes and loses at 20. Change the lifetime in the file from 10 minutes to 5, and the 6-minute workload switches to a loss without a code edit.
3. **Harden the patient work.** Put 50 fictional reviews through a pretend batch that saves each result, with its ID, in SQLite, using Python’s built-in `sqlite3` module. Let a pretend clock move one minute per review, and add a row to a second table each time a review is processed. Stop after 20 reviews and start the program again. Then add a deadline on the pretend clock, after which unfinished items go to a list for normal processing.
   *Acceptance check:* after the restart there are 50 results with 50 distinct IDs, and the second table also has exactly 50 rows, so nothing was processed twice. In a fresh run with a deadline at minute 30, the result table holds 30 IDs, the list holds the other 20, and no ID is in both.

### Keep learning

- [How prompt caching works](https://sankalp.bearblog.dev/how-prompt-caching-works/) by Sankalp, 2025. An independent, illustrated explanation that goes from practical tips to what is stored. Suits an Intermediate reader.
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) in Anthropic’s documentation. Read the section on tracking cache performance, then the table of what invalidates a cache. Suits an Intermediate reader.
- [Cache diagnostics](https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics) in Anthropic’s documentation. It shows how two requests are compared to find the first difference. Suits an Intermediate reader doing the project task.
- [Context Engineering for AI Agents](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus) from the Manus team, 2025. Read the first section, on designing an agent around its cache hit rate. Suits an Advanced reader.
- [vLLM’s prefix caching design](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/design/prefix_caching.md). How an open-source server labels, stores and removes blocks. Suits an Advanced reader.

## Sources

- [Claude prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) describes exact prefix matching, where to place a breakpoint, expiry that restarts on use and separate write and read token counts.
- [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) advises placing stable content first and dynamic content such as timestamps last. Write charges, lifetimes and whether a read restarts the clock vary by model and setting.
- [Claude batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) explains the 24-hour limit, uncharged expired requests and matching results by a custom ID.
- [OpenAI batch guide](https://developers.openai.com/api/docs/guides/batch) documents the completion window, charges for completed requests only and partial results after a cancellation.
- [Anthropic’s April 2026 postmortem](https://www.anthropic.com/engineering/april-23-postmortem) describes the repeated clearing of history and the cache misses in the real case.
- [vLLM automatic prefix caching](https://github.com/vllm-project/vllm/blob/v0.36.0/docs/features/automatic_prefix_caching.md), version 0.36.0, describes block-level matching.

---

[← AI serving costs and routing](../AIM-06/README.md) · [Models and prompts](../../topics/AIM.md) · [Choose another topic →](../../README.md#learn-by-topic)
