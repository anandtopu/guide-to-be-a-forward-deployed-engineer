# SPC-01 · Inference performance and GPU sizing

[Home](../../README.md) · [Catalog](../../CATALOG.md) · **40 minutes** · Builds on [AIM-06](../AIM-06/README.md), [OPS-05](../OPS-05/README.md)

## Scenario

A support team wants 50 requests per second, at least 95 correct answers out of 100, and a 95th percentile time to first token below 600 ms. The candidate GPU has 24 GiB. Compare memory, quality and speed before committing to hardware.

**Time to first token** includes waiting and processing the prompt. **Decoding** generates later tokens. At 400 ms to the first token and 20 ms for each of 49 remaining tokens, a 50-token reply takes about 1,380 ms.

```mermaid
flowchart TD
    A[Estimate weights and live cache] --> B[Exclude settings over memory]
    B --> C[Replay representative prompts]
    C --> D[Check quality and tail latency]
    D --> E[Check sustained throughput]
```

1. An eight-billion-parameter model needs about 16 billion bytes for 16-bit weights alone. A GiB is 2 to the power of 30 bytes.
2. Assume 128 KiB of attention cache per active token and 4,096 tokens per live sequence, or half a GiB each. Reserve four GiB for everything else. Real cache sizes depend on architecture.
3. **Batching** serves several sequences together. **Quantization** stores weights at lower precision. Test both against these invented measurements. Each row supplies bits, concurrent sequences, correct answers, requests per second and p95 first-token delay in ms.

Run the example from the guide root with `python3 tools/example.py SPC-01`.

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

## Practice

Double the live length to 8,192 tokens. Recompute the 8-bit estimate for 12 and 14 live sequences. Choose what to benchmark first. Explain why the 16-bit, 12-sequence timing would need a different machine.

<details>
<summary>Check your work</summary>

Each sequence now costs one GiB of cache. Twelve need about 23.45 GiB total, fourteen about 25.45. Twelve barely fit the estimate. Start lower to allow for allocator and runtime overhead, then measure peak memory and tail latency under sustained load. The 24.9 GiB configuration already exceeds this device. The sample numbers are comparisons from a hypothetical larger test rig.

</details>

## Interview

In three minutes defend your test plan. Score one point each for unit conversion, cache growth, separating first-token and total latency, and rejecting the fastest low-quality option.

**Handoff.** Tell platform engineering to replay the customer’s prompt-length distribution before quoting capacity.

## Sources

- [vLLM scaling guide](https://github.com/vllm-project/vllm/blob/main/docs/serving/parallelism_scaling.md) connects cache capacity, concurrency and benchmarking.
- [Transformers cache guide](https://github.com/huggingface/transformers/blob/main/docs/source/en/kv_cache.md) explains the memory and speed trade-offs.
- [Bitsandbytes integration](https://github.com/huggingface/transformers/blob/main/docs/source/en/quantization/bitsandbytes.md) describes lower-precision weights.
