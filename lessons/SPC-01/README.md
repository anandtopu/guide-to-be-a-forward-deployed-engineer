# SPC-01 · Inference performance and GPU sizing

[Home](../../README.md) / [Specialist systems](../../topics/SPC.md) / Lesson 1 of 5

**40 minutes** · Advanced · Python 3.10+ for the example · Builds on [AIM-06](../AIM-06/README.md), [OPS-05](../OPS-05/README.md)

**Goal.** Estimate whether a model fits on a GPU and decide which settings merit a real performance test.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A graphics processing unit (GPU) holds the model's learned numbers, called **weights**, and temporary data for active requests. The server must leave enough memory for both. **Throughput** counts completed requests per second. **Latency** measures how long a request waits for a result.

Imagine a device with 10 GiB of memory. Model weights and runtime overhead occupy 8 GiB. If each active request uses half a GiB, four simultaneous requests fill the remaining space. A fifth would require waiting or reducing memory usage.

## Scenario

A support team wants 50 requests per second, at least 95 correct answers out of 100, and a 95th percentile time to first token below 600 ms. The candidate GPU has 24 GiB. A 95th percentile (p95) target describes the delay that about 95% of requests meet or beat. A few slow responses can remain above that delay. Compare memory, quality and speed before committing to hardware.

**Time to first token** includes waiting and processing the prompt. **Decoding** generates later tokens. At 400 ms to the first token and 20 ms for each of 49 remaining tokens, a 50-token reply takes about 1,380 ms.

```mermaid
flowchart TD
    A[Estimate weights and live cache] --> B[Exclude settings over memory]
    B --> C[Replay representative prompts]
    C --> D[Check quality and tail latency]
    D --> E[Check sustained throughput]
```

## Worked example

1. An eight-billion-parameter model needs about 16 billion bytes for 16-bit weights alone. A GiB is 2 to the power of 30 bytes.
2. The attention cache saves earlier calculations for each active sequence. Assume 128 KiB of cache per active token and 4,096 tokens per live sequence, or half a GiB each. Reserve four GiB for everything else. Real cache sizes depend on architecture.
3. **Batching** serves several sequences together. **Quantization** stores weights at lower precision. At 8 bits per weight, the weights take about 7.45 GiB. Twelve live sequences take another 6 GiB. Adding the reserve gives about 17.45 GiB, within the 24 GiB limit.

This 8-bit run also passes the other targets with 96 correct answers out of 100, 56 requests per second and a p95 first-token delay of 490 ms. The 4-bit run reaches 65 requests per second but gets only 90 answers right. Each simulated row lists bits, concurrent sequences, correct answers, requests per second and p95 first-token delay in ms.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SPC-01`.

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

## Practice

### 1. Quick check

Why does the 4-bit setting fail even though it handles 65 requests per second?

<details>
<summary>Check your reasoning</summary>

Only 90 of the 100 answers are correct. The customer requires at least 95. Fast answers cannot make up for the failed quality condition.

</details>

### 2. Size longer requests in eight minutes

1. Double the sequence length to 8,192 tokens. Work out the memory per request if the cache still uses 128 KiB per token.
2. In a separate copy of `gib`, update the live cache term. Calculate memory for 8-bit weights with 12 and 14 simultaneous requests. Compare each result with 24 GiB.
3. Choose a starting load for a benchmark. Explain why the original 16-bit, 12-request timing would need different hardware and which customer measurements still matter.

<details>
<summary>Check your work</summary>

Each sequence now costs one GiB of cache. Twelve need about 23.45 GiB total, fourteen about 25.45. Twelve barely fit the estimate. Start lower to allow for allocator and runtime overhead, then measure peak memory and tail latency under sustained load. The 24.9 GiB configuration already exceeds this device. The sample numbers are comparisons from a hypothetical larger test rig.
If you change the function inside the full example, the old printed memory values will change too. Measure the 95th percentile delay, throughput and correct answers at the longer input lengths before relying on an estimate.

</details>

## Quiz

1. A 21-token reply begins at 300 ms and each subsequent token takes 10 ms. When does it finish?
   - A. 500 ms
   - B. 510 ms
   - C. 210 ms

2. Which memory component grows with each additional live request in this estimate?
   - A. The attention cache
   - B. The fixed runtime reserve
   - C. The number of stored model weights

3. The observed first-token delay at the 95th percentile is exactly 600 ms. How does it compare to the stated target?
   - A. It passes whenever throughput exceeds 50 requests per second.
   - B. It passes at the boundary.
   - C. It fails because the requirement is below 600 ms.

<details>
<summary>Answers and explanations</summary>

1. **A** — The first token is already present at 300 ms. Twenty more take 200 ms.
2. **A** — Each concurrent request retains its own data for earlier tokens.
3. **C** — The target is a strict upper bound. All requirements apply together.

</details>

## Interview

In three minutes defend your test plan. Score one point each for unit conversion, cache growth, separating first-token and total latency, and rejecting the fastest low-quality option.

**Handoff.** Tell platform engineering to replay the customer’s prompt-length distribution before quoting capacity.

## Sources

- [vLLM scaling guide](https://github.com/vllm-project/vllm/blob/main/docs/serving/parallelism_scaling.md) connects cache capacity, concurrency and benchmarking.
- [Transformers cache guide](https://github.com/huggingface/transformers/blob/main/docs/source/en/kv_cache.md) explains the memory and speed trade-offs.
- [Bitsandbytes integration](https://github.com/huggingface/transformers/blob/main/docs/source/en/quantization/bitsandbytes.md) describes lower-precision weights.

---

[Specialist systems](../../topics/SPC.md) · [Model adaptation and fine-tuning →](../SPC-02/README.md)
