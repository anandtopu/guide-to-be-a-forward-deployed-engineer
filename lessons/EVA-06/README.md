# EVA-06 · Sample size and uncertainty

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 6 of 7

**40 minutes** · Intermediate · Python 3.10+ · Builds on [EVA-02](../EVA-02/README.md)

**Goal.** Put an honest range around a pass rate and decide whether one version really beat another on the same cases.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A pass rate from a test set is an estimate. Another sample would give a slightly different number. A **confidence interval** is a range of true rates that fit reasonably well with the sample you saw.

You taste three grapes from a crate and all are sweet. Thirty sweet grapes would justify a stronger promise. The share is 100% both times, but the second sample carries more evidence.

Comparing two versions is a separate question. When both ran on the **same** cases, the information sits in the **discordant pairs**, the cases where exactly one version passed. Cases with the same result for both cannot tell you which is better.

## Scenario

A garden-tool maker uses a model to sort warranty claims. The current prompt sorts 43 of 50 test claims correctly. A new prompt sorts 46 of the same 50. The product lead, Farah, has drafted an announcement that says "six points more accurate". She asks you to confirm it by lunch.

### How it works

**One rate.** The **Wilson interval** works well for pass rates, even with small samples or rates near 0% or 100%. For a 95% interval, pretend you saw 1.92 extra passes in 3.84 extra cases, then step out equally on both sides.

```text
middle = (passes + 1.92) / (cases + 3.84)
step   = 1.96 × √(passes × failures / cases + 0.96) / (cases + 3.84)
```

If you drew many random samples and built an interval from each, about 95% of those intervals would contain the true rate. That assumes the cases are independent and drawn from the work you care about. Ten rewordings of one claim count closer to one case than ten.

**Two versions, same cases.** Put every case in one of four boxes.

```mermaid
flowchart TD
    A[50 claims run through both prompts] --> B[Both correct on 42]
    A --> C[Only new prompt correct on 4]
    A --> D[Only current prompt correct on 1]
    A --> E[Both wrong on 3]
    C --> F[Compare 4 with 1]
    D --> F
```

The new prompt has 42 + 4 = 46 and the current one 42 + 1 = 43. Only the 4 and the 1 separate them. If the prompts were equally good, each disagreement would be a fair coin toss. This is the **exact McNemar test**, also called a sign test on the disagreements. Its **p-value** is the chance of a split at least this lopsided, in either direction, if the prompts were equally good. It is not the chance that the result is luck.

**Avoid a common shortcut.** Overlapping intervals do not mean "no difference". Each interval ignores that both prompts faced the same cases, so two can overlap while the paired test finds a clear difference. Practice 2 shows one.

## Worked example

1. **Range for the new prompt.** The middle is 47.92 / 53.84 = 0.890. The step is 1.96 × √(46 × 4 / 50 + 0.96) / 53.84 = 0.078. The interval is about 81% to 97%.
2. **Range for the current prompt.** The same steps for 43 of 50 give about 74% to 93%.
3. **Compare the pairs.** There are five disagreements, split 4 to 1. Five coin tosses have 32 equally likely results. Four or more heads happens in 5 + 1 = 6 of them. Count the opposite direction too, giving 12 / 32 = 0.375.
4. **Decide.** Two equally good prompts would split this unevenly 37.5% of the time. The result leans toward the new prompt and settles nothing. It does not show that the prompts are equal either. Ask Farah to hold the announcement.

A gap of three cases could never have settled it. Even with no losses at all, a 3 to 0 split has a p-value of 2 / 8 = 0.25.

**How many claims would settle it?** Write down your assumptions first. Suppose the new prompt alone is correct on 8% of claims and the current one alone on 2%, as in this sample. Choose a p-value limit of 0.05. **Power** is the chance that the test then detects this difference. To find it, add up the probability of every split that favors the new prompt and passes.

At 50 claims the power is about 10%. At 240 it is about 82%. Plan for roughly 240 paired claims. If the current prompt wins alone on 4% of claims instead of 2%, power at 240 drops to about 36%. The same calculation then needs about 630 claims to reach 80%. Five disagreements are a shaky basis for a plan, so build yours around the smallest improvement worth shipping.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py EVA-06`.

<!-- run-example -->
```python
from math import comb, sqrt

def wilson(passes, cases):
    if not 0 <= passes <= cases or cases == 0:
        raise ValueError("need 0 <= passes <= cases and at least one case")
    middle = (passes + 1.92) / (cases + 3.84)
    spread = passes * (cases - passes) / cases + 0.96
    step = 1.96 * sqrt(spread) / (cases + 3.84)
    return max(0, middle - step), min(1, middle + step)

def paired_p(only_new, only_old):
    """Two-sided exact test on the cases where the versions disagree."""
    tosses, small = only_new + only_old, min(only_new, only_old)
    one_side = sum(comb(tosses, k) for k in range(small + 1)) / 2 ** tosses
    return min(1, 2 * one_side)

def power(cases, new_rate, old_rate):
    """Chance that the new version wins with a p-value of 0.05 or less."""
    either, total = new_rate + old_rate, 0
    for d in range(cases + 1):              # d is the number of disagreements
        chance_d = comb(cases, d) * either ** d * (1 - either) ** (cases - d)
        if chance_d < 1e-12:
            continue
        for wins in range(d // 2 + 1, d + 1):
            if paired_p(wins, d - wins) <= 0.05:
                share = new_rate / either
                total += chance_d * comb(d, wins) * share ** wins * (1 - share) ** (d - wins)
    return total

for name, passes in [("new", 46), ("current", 43)]:
    low, high = wilson(passes, 50)
    print(f"{name} {passes}/50 = {passes / 50:.0%}, range {low:.0%} to {high:.0%}")
print("paired p-value", paired_p(4, 1), "best case for a gap of 3", paired_p(3, 0))
for cases, new_rate, old_rate in [(50, 0.08, 0.02), (240, 0.08, 0.02), (240, 0.08, 0.04)]:
    print(f"{cases} cases, {new_rate:.0%} against {old_rate:.0%}: power {power(cases, new_rate, old_rate):.0%}")
assert paired_p(5, 5) == 1
assert paired_p(5, 0) > 0.05 >= paired_p(6, 0)
assert wilson(0, 30)[1] > 0.11              # zero failures is not zero risk
```
```text
new 46/50 = 92%, range 81% to 97%
current 43/50 = 86%, range 74% to 93%
paired p-value 0.375 best case for a gap of 3 0.25
50 cases, 8% against 2%: power 10%
240 cases, 8% against 2%: power 82%
240 cases, 8% against 4%: power 36%
```

</details>

Fix the number of cases before you start. Stopping at the first good p-value gives luck many chances to win.

## Field case

### Thirty clean summaries do not prove a safe system

A water utility tests an assistant that summarizes pump alarms for the night operator. All 30 test summaries are correct. The supplier's slide says "zero errors". The control-room manager, Yusuf, asks how many bad summaries he should prepare for.

An assistant that gets 5% of summaries wrong would still pass 30 random cases in a row with probability 0.95³⁰, about 21%. So 30 clean cases leave a 5% error rate quite possible.

The Wilson interval for 0 errors in 30 runs from 0% to about 11%. At 200 alarms a night, an 11% error rate would mean 22 bad summaries. Tell Yusuf both numbers.

He wants to be 95% confident that the error rate is below 1%. Find how many clean cases in a row would have less than a 5% chance at a 1% error rate. 0.99²⁹⁸ is just above 0.05 and 0.99²⁹⁹ is just below it, so he needs 299 random alarms with zero errors. Even that would support "below 1%" and never "zero".

**The plan meets reality.** At case 180 one summary names the wrong pump. The supplier suggests fixing that prompt, skipping the case and continuing to 299. Do you agree?

<details>
<summary>Decide what the failed plan allows</summary>

No. The rule was zero errors in 299, and it has failed. The fixed prompt is also a new version, so the first 180 results no longer describe it. Keep the failed alarm as a regression test. Then run the fixed version on 299 fresh alarms.

A plan that allows one error needs 473 cases by the same reasoning. Yusuf may choose it before a run, never after seeing the error.

</details>

## Practice

### 1. Quick check

Two versions run on the same cases. All five disagreements favor the new one. Does that pass a p-value limit of 0.05? How about six out of six?

<details>
<summary>Check your answer</summary>

Five is just short. All heads or all tails in five tosses is 2 / 32 = 0.0625. Six gives 2 / 64, about 0.031, and passes. With fewer than six disagreements, this two-sided test can never reach 0.05. Adding cases where both versions agree does not change that.

</details>

### 2. Read a larger comparison both ways

Farah collects 300 fresh claims. Both prompts are right on 252, only the new one on 24, only the current one on 6 and both are wrong on 18. Allow ten minutes.

1. Calculate each prompt's total out of 300.
2. In a scratch copy, print `wilson(276, 300)`, `wilson(258, 300)` and `paired_p(24, 6)`. Predict first whether the two ranges overlap.
3. Write the sentence Farah may publish, with the counts and one limit.

<details>
<summary>Check your work</summary>

The totals are 276, or 92%, and 258, or 86%. The ranges are about 88.4% to 94.6% and 81.6% to 89.5%. They overlap between 88.4% and 89.5%. The paired p-value is about 0.0014. Equally good prompts would split this unevenly about once in 700 comparisons, which is strong evidence of a difference.

The rates match the first test, but 30 disagreements replace 5. A fair sentence is "On 300 recent claims the new prompt sorted 276 correctly and the current one 258. We have not tested other languages."

</details>

## Quiz

1. Two versions run on the same 50 cases. They disagree on three, and all three favor the new one. Three coin tosses all match 2 times in 8. What does this support?
   - A. A real improvement, because the new version never lost a case
   - B. No difference, because 47 of the 50 results came out identical
   - C. An open question, because equal versions do this 25% of the time

2. Both versions ran on the same 300 cases. Their separate intervals overlap slightly. Only the new one passed 24 cases and only the old one passed 6. Which result should drive the comparison?
   - A. The 24 to 6 split, tested as coin tosses
   - B. The overlap, which shows the versions are equal
   - C. The interval with the smaller width, which is more certain

3. An assistant makes no errors on 30 random cases. The 95% Wilson interval for its error rate runs from 0% to about 11%. Which statement can you defend?
   - A. The true error rate is zero until someone observes a failure
   - B. An error rate of several percent would still fit the data
   - C. About 11% of its future answers will turn out to be wrong

<details>
<summary>Answers and explanations</summary>

1. **C** — A result that equal versions produce one time in four is weak evidence. Matching cases do not prove equality either.
2. **A** — Separate intervals ignore that the same cases were used. The disagreements carry the comparison, and 24 to 6 is far from an even split.
3. **B** — Rates up to about 11% fit the sample reasonably well. That is a limit on what 30 cases can show and no forecast of 11% errors.

</details>

## Interview

**Two minutes.** "Our new model scored 46 out of 50 and the old one 43. Ship it?" Then they add that only 20 more cases can be labeled this week. Score one point for each item.

- Ask whether both ran on the same cases and request the four counts.
- State the uncertainty in plain words.
- Give a needed sample size together with its assumptions.
- Offer a decision for this week, such as a shadow run or keeping the current version.

## Handoff

Give the product lead the four counts, both ranges and the planned number of cases. State the improvement the plan was built to detect. These methods cover luck in choosing cases. They cannot detect wrong labels or a test set unlike live claims.

## Sources

- [NIST handbook on intervals for a proportion](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm) gives the Wilson formula and reports that it is recommended for nearly all sample sizes and rates.
- [statsmodels McNemar source](https://github.com/statsmodels/statsmodels/blob/main/statsmodels/stats/contingency_tables.py) documents the exact version, which applies a binomial distribution to the two disagreement counts.

---

[← Online experiments and drift](../EVA-05/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Release gates for AI changes →](../EVA-07/README.md)
