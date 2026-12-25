# AIM-07 · Prompt caching and batch work

[Home](../../README.md) / [Models and prompts](../../topics/AIM.md) / Lesson 7 of 7

**30 minutes** · Intermediate · Builds on [AIM-06](../AIM-06/README.md), [AIM-05](../AIM-05/README.md)

**Goal.** Order a prompt so its stable part can be reused, calculate how many reuses pay for it and move patient work to a batch.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know input tokens, attempts and cost per request. Use Python 3.10+ offline.

## Key idea

Many requests start with the same long instructions. **Prompt caching** lets the provider keep its work on that opening and charge less to use it again. A **batch** is a set of requests you submit together and collect later, usually at a discount.

A copy shop charges extra to set up a printing plate, then little for each print. The plate pays off only if you print enough before it is thrown away. A job that can wait goes in a separate tray at a lower rate.

## Scenario

Lena runs support systems for a furniture retailer. Each store has its own warranty assistant, which sends that store's 8,000-token handbook followed by a short customer question. Each evening the same team tags 300 product reviews by topic.

Lena wants to turn on caching everywhere. Her busiest store sends a question every few minutes. Her quietest sends one every quarter of an hour.

### How it works

The **prefix** is the run of tokens from the start of the request up to a chosen point. A cache compares prefixes from the first token. One early difference stops the match, even if the next 8,000 tokens are identical. Put tools, rules and shared documents first. Put the date, the customer and the question last.

The reusable part ends at a **breakpoint**, a marker placed by you or the provider. It belongs right after the last shared block. If it sits after the question, every request can pay to save text that nobody sends again. Very short prefixes may never be cached.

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

The second question arrives in time and pays the read price. The third arrives after expiry.

Use this **fictional rate card** for the whole lesson. For a real bill, look up your provider's current one.

| Item | Fictional rate |
| --- | --- |
| Normal input | 1 credit per 1,000 tokens |
| Cache write | 2.5 times normal input |
| Cache read | 0.25 times normal input |
| Cache lifetime | 10 minutes, restarted by each use |
| Batch | 40% off, results within 24 hours |

## Worked example

1. Price the handbook. Normal input costs 8 credits. A write costs 8 × 2.5 = 20. A read costs 8 × 0.25 = 2.
2. Find the break-even. Writing costs 12 credits more than normal. Each read saves 6. Two reuses recover the 12 exactly. The third puts Lena ahead.
3. Check the busy store. Questions arrive at minutes 0, 3, 7, 12 and 15. No gap reaches ten minutes, so one write and four reads cost 20 + 8 = 28 credits. Without caching the handbook costs 40.
4. Check the quiet store. Questions arrive at minutes 0, 15, 30, 45 and 60. Every entry has expired by the next question. Five writes cost 100 against the same 40.
5. Turn caching on for the busy store only. If both shared one handbook and one cache, the quiet store could read the busy store's copy, so you would price them together.
6. Price the reviews. Nobody waits for them, so send a batch. At 10 credits each, 300 reviews cost 3,000 normally and 1,800 in a batch.
7. Plan for a partial batch. Suppose 288 finish and 12 expire without charge. The finished ones cost 1,728. Rerunning 12 at the normal rate adds 120, for 1,848 in total.

Prompt order decides whether any of this works. With the time of day above the handbook, two prompts part ways before the handbook starts and every request pays to write.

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

## Field case

### The bill rises after someone adds today's date

A theater box office answers seating questions with a 6,000-token venue guide. On Tuesday a developer fixes a complaint about wrong show dates by adding the current time to the top of the prompt. Answers improve. By Friday finance asks why input charges have jumped.

Read this fictional usage log. **Fresh** tokens were neither written nor read.

| Request | Written | Read | Fresh |
| --- | --- | --- | --- |
| Monday 14:02 | 0 | 6,000 | 90 |
| Monday 14:05 | 0 | 6,000 | 110 |
| Wednesday 14:02 | 6,000 | 0 | 100 |
| Wednesday 14:05 | 6,000 | 0 | 95 |

On Wednesday every request writes and none reads, because nothing after the changing time can match.

With the lesson's rate card, the guide cost 1.5 credits per request on Monday and 15 on Wednesday. Turning caching off would cost 6. No error appeared.

Move the time below the guide, next to the question. Then alert on the share of input tokens that were read, because a change near the top can stop reuse without failing any test of the answers.

**The theater group grows.** Five venues will share the guide. Each adds 500 tokens of its own rules. A developer suggests putting the venue rules at the top because they matter most. Where should they go?

<details>
<summary>Compare the two orders</summary>

Put the shared guide first, the venue rules second and the question last. With a breakpoint right after the guide, all five venues can match the same 6,000 tokens. With venue rules on top, each venue must write its own copy, and a quiet venue might never reach three reuses. Test the answers after the move, since order can affect how a model follows rules.

</details>

## Practice

### 1. Quick check

A store sends questions at minutes 0, 4 and 16. Using the fictional rate card, what does the 8,000-token handbook cost with caching, and is that better than 24 credits?

<details>
<summary>Check your reasoning</summary>

Minute 0 writes for 20. Minute 4 reads for 2. The entry then expires at minute 14, so minute 16 writes again for 20. The total is 42 credits, which is worse than 24.

</details>

### 2. Change the rate card in ten minutes

1. In a scratch copy, set `WRITE` to 1.5. Predict the new break-even and the busy-store cost, then run it.
2. One assertion now fails. Say which one and why, then correct it.
3. Lena must have the review tags by 07:00 and submits at 18:00. The provider promises results within 24 hours and usually finishes in one hour. Write a rule for the team.

<details>
<summary>Check your work</summary>

A write now costs 12 credits, 4 more than normal. One read saves 6, so a single reuse already wins. The busy store costs 12 + 8 = 20. The first assertion fails because two reuses no longer tie. They cost 16 against 24. Change `==` to `<`.

The 13 hours from 18:00 to 07:00 are shorter than the promise. Submit a day earlier. Otherwise check at 05:00, cancel the batch, wait for the cancellation to finish and send only the missing reviews at the normal rate. Without the cancellation you could pay for a review twice. Give each request its own ID so you can tell which are missing.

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
   - C. Relabeling last month's closed tickets for a report next week.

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

## Sources

- [Claude prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) describes exact prefix matching, where to place a breakpoint, expiry that restarts on use and separate write and read token counts.
- [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) advises placing stable content first and dynamic content such as timestamps last. Write charges, lifetimes and whether a read restarts the clock vary by model and setting.
- [Claude batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing) explains the 24-hour limit, uncharged expired requests and matching results by a custom ID.
- [OpenAI batch guide](https://developers.openai.com/api/docs/guides/batch) documents the completion window, charges for completed requests only and partial results after a cancellation.

---

[← AI serving costs and routing](../AIM-06/README.md) · [Models and prompts](../../topics/AIM.md) · [Choose another topic →](../../README.md#learn-by-topic)
