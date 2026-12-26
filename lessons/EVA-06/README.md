# EVA-06 · Sample size and uncertainty

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 6 of 7

**55 minutes** · Intermediate · Python 3.10+ · Builds on [EVA-02](../EVA-02/README.md)

**Goal.** Put an honest range around a pass rate and decide whether one version really beat another on the same cases.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You can follow every number here with a calculator. The Python examples need version 3.10 or later and run offline. Every company, person and number is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a held-out test set is, and why its mix of cases can differ from live traffic. [EVA-02](../EVA-02/README.md#how-it-works) teaches both.
- Multiply the chances of separate events. Two coin tosses both land heads 1/2 × 1/2 = 1/4 of the time. [Probability: Independent Events](https://www.mathsisfun.com/data/probability-events-independent.html) at Math is Fun explains it.
- To run or change the code, read a short Python function with a loop. [ENG-02](../ENG-02/README.md#how-it-works) explains both, and this lesson explains the rest.
- Use a square root key on a calculator, and turn a fraction into a percentage. [Introduction to Percents](https://www.mathsisfun.com/percentage.html) covers the second.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Confidence interval.** A range of true rates that fit reasonably well with the sample you saw. New in this lesson.
- **Discordant pair.** A case that one version got right and the other got wrong. New in this lesson.
- **P-value.** The chance of a result at least this lopsided if the two versions were equally good. New in this lesson.
- **Power.** The chance that a planned test will detect an improvement of a stated size, if the improvement is real. New in this lesson.
- **Independent cases.** Cases where knowing the result of one tells you nothing extra about the next. New in this lesson.
- **Held-out set.** Labeled cases kept away from everyone who builds or tunes the system. Taught in [AIM-01](../AIM-01/README.md).
- **Weighting.** Giving each group of cases the influence it has in real traffic when you combine their results. Taught in [EVA-02](../EVA-02/README.md).

**Ready check**

<details>
<summary>1. In EVA-02 two reviewers agreed on 8 of 10 cases. Changing one label moved kappa from 0.62 to 0.82. What does that say about small sets?</summary>

One case carries a lot of weight, so the score can jump without anything important changing. This lesson measures how far a score can move. If you missed it, reread step 6 of the [worked example in EVA-02](../EVA-02/README.md#worked-example).

</details>

<details>
<summary>2. You toss a fair coin five times. What is the chance that all five tosses match, either all heads or all tails?</summary>

There are 2 × 2 × 2 × 2 × 2 = 32 equally likely results. Two of them match throughout, so the chance is 2/32, about 6%. If that was hard, read the [independent events page](https://www.mathsisfun.com/data/probability-events-independent.html) first, because the lesson leans on it.

</details>

**Pick your path.** New to statistics: read in order. Have met confidence intervals: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A pass rate from a test set is an estimate. Another sample would give a slightly different number. A **confidence interval** is a range of true rates that fit reasonably well with the sample you saw.

You taste three grapes from a crate and all are sweet. Thirty sweet grapes would justify a stronger promise. The share is 100% both times, but the second sample carries more evidence.

Put numbers on the grapes. The method in this lesson gives a range of about 44% to 100% for three sweet grapes out of three. For thirty out of thirty it gives about 89% to 100%. Three grapes leave room for a crate that is half sour.

Comparing two versions is a separate question. When both ran on the **same** cases, the information sits in the **discordant pairs**, the cases where exactly one version passed. Cases with the same result for both cannot tell you which is better.

So three questions need three tools.

| Question | What you count | Tool |
| --- | --- | --- |
| How good is this version? | Passes and cases | A confidence interval |
| Which of two versions is better on the same cases? | Cases that only one of them passed | A coin-toss test on those cases |
| How many cases should we collect? | The smallest improvement worth shipping | A power calculation, before the test |

A customer cares because they pay for the wrong answer. A lucky result ships a version that is no better. A test that is too small hides a version that is.

## Scenario

A garden-tool maker uses a model to sort warranty claims. The current prompt sorts 43 of 50 test claims correctly. A new prompt sorts 46 of the same 50. The product lead, Farah, has drafted an announcement that says "six points more accurate". She asks you to confirm it by lunch.

You have the 50 claims and both sets of answers. The claims are a random sample from last month, each from a different customer, with labels that two people checked. You cannot collect more before lunch.

Success is one sentence Farah can publish or a clear reason to wait. Either way, she should learn how many claims would settle the question.

### How it works

#### Step 1. See how much a score moves by luck

Imagine a sorter that is right on exactly 90% of all claims. Nobody ever sees that true rate. You draw ten claims at random and score it. How many will it get right?

| Correct out of 10 | How often this happens |
| --- | --- |
| 10 | 35% |
| 9 | 39% |
| 8 | 19% |
| 7 or fewer | 7% |

The first row is 0.9 multiplied by itself ten times. The sorter never changed, and its score still ranged from 100% down to 70% or worse. A single score is one draw from a table like this. The job of an interval is to work backward, from the score you saw to the true rates that could have produced it.

#### Step 2. Put a range around one rate

The **Wilson interval** works well for pass rates, even with small samples or rates near 0% or 100%. For a 95% interval, pretend you saw 1.92 extra passes in 3.84 extra cases, then step out equally on both sides.

```text
middle = (passes + 1.92) / (cases + 3.84)
step   = 1.96 × √(passes × failures / cases + 0.96) / (cases + 3.84)
```

The extra cases pull the middle slightly toward 50%. That is sensible caution. Thirty passes out of thirty should not lead anyone to conclude that failure is impossible. You do not need to derive the constants. They all come from 1.96, the number that belongs to 95%: its square is 3.84, half of that is 1.92 and a quarter is 0.96.

If you drew many random samples and built an interval from each, about 95% of those intervals would contain the true rate. The 95% describes the method over many uses. For the one interval in front of you, say "true rates in this range fit the data reasonably well".

Bigger samples give narrower ranges, but slowly. Here is the range when 90% of cases pass.

| Cases | Range | Width in points |
| --- | --- | --- |
| 50 | 79% to 96% | 17.0 |
| 100 | 83% to 94% | 11.9 |
| 200 | 85% to 93% | 8.4 |
| 400 | 87% to 93% | 5.9 |
| 1,600 | 88% to 91% | 2.9 |

```mermaid
xychart-beta
    title "Width of the 95% range when 90% pass"
    x-axis "Cases" [50, 100, 200, 400, 1600]
    y-axis "Points" 0 --> 20
    bar [17.0, 11.9, 8.4, 5.9, 2.9]
```

The bars shrink from 17 points at 50 cases to about 3 points at 1,600. Four times as many cases make the range roughly half as wide. The first hundred cases buy a lot. Precision after that gets expensive.

#### Step 3. Check that the cases deserve the formula

The interval assumes the cases are independent and drawn from the work you care about. Ten rewordings of one claim count closer to one case than ten. If one garden center sends 30 claims about the same faulty batch, the sorter will probably get them all right or all wrong. Group them as [EVA-02](../EVA-02/README.md#how-it-works) did with incidents, and count the groups.

A set with extra rare cases answers a different question too. Report each kind of case with its own range, then use weighting for the overall estimate.

#### Step 4. Compare two versions on the cases where they differ

Put every case in one of four boxes.

```mermaid
flowchart TD
    A[50 claims run through both prompts] --> B[Both correct on 42]
    A --> C[Only new prompt correct on 4]
    A --> D[Only current prompt correct on 1]
    A --> E[Both wrong on 3]
    C --> F[Compare 4 with 1]
    D --> F
```

The diagram splits the 50 claims into both correct on 42, only the new prompt correct on 4, only the current prompt correct on 1 and both wrong on 3. The new prompt has 42 + 4 = 46 and the current one 42 + 1 = 43. Only the 4 and the 1 separate them, so only those two boxes lead to the comparison.

If the prompts were equally good, each disagreement would be a fair coin toss. Heads, the new prompt wins that claim. Tails, the current one does. So the question becomes: how surprising is a split of 4 to 1 for a fair coin?

This is the **exact McNemar test**, also called a sign test on the disagreements. Its **p-value** is the chance of a split at least this lopsided, in either direction, if the prompts were equally good. It is not the chance that the result is luck.

That last sentence trips up almost everyone. The p-value starts from "suppose they are equal" and asks what you would see. It cannot tell you how likely it is that they are equal, because that also depends on what you knew before.

**Avoid a common shortcut.** Overlapping intervals do not mean "no difference". Each interval ignores that both prompts faced the same cases, so two can overlap while the paired test finds a clear difference. Practice 2 shows one.

#### Step 5. Plan the size before you look

A limit on the p-value, often 0.05, is a promise about false alarms. If the versions are equal, a test planned this way will announce a difference at most 5% of the time.

**Power** is the other half. It is the chance that the test will notice a real improvement of the size you care about. A test with 10% power misses the improvement nine times in ten. A common target is 80%.

Fix the number of cases before you start. Stopping at the first good p-value gives luck many chances to win. The Advanced exercise measures how many.

## Worked example

Before you read on, make two predictions. Will the ranges for 46 of 50 and 43 of 50 overlap? How often would two equally good prompts split five disagreements at least as unevenly as 4 to 1?

1. **Range for the new prompt.** The middle is 47.92 / 53.84 = 0.890. For the step, multiply passes by failures and divide by cases: 46 × 4 / 50 = 3.68. Add 0.96 to get 4.64, whose square root is 2.154. The step is 1.96 × 2.154 / 53.84 = 0.078. The interval is 0.890 − 0.078 to 0.890 + 0.078, about 81% to 97%.

2. **Range for the current prompt.** The same steps for 43 of 50 give about 74% to 93%. The two ranges overlap from 81% to 93%. Remember that this does not settle the comparison.

3. **Compare the pairs.** There are five disagreements, split 4 to 1. Five coin tosses have 32 equally likely results.

| Heads in five tosses | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Number of results | 1 | 5 | 10 | 10 | 5 | 1 |

   Four or more heads happens in 5 + 1 = 6 of them. Count the opposite direction too, since you would have been just as surprised by 1 to 4. That adds another 6, giving 12 / 32 = 0.375.

4. **Decide.** Two equally good prompts would split this unevenly 37.5% of the time. The result leans toward the new prompt and settles nothing. It does not show that the prompts are equal either. Ask Farah to hold the announcement.

A gap of three cases could never have settled it. Even with no losses at all, a 3 to 0 split has a p-value of 2 / 8 = 0.25.

```mermaid
sequenceDiagram
    participant F as Farah
    participant Y as You
    participant T as Test set
    F->>Y: Can I say six points better
    Y->>T: Run both prompts on the same 50
    T-->>Y: Four boxes 42, 4, 1 and 3
    Y->>Y: Test 4 against 1 as coin tosses
    Y-->>F: Not yet, p-value 0.375
    F->>Y: How many claims would settle it
    Y-->>F: About 240, with assumptions
```

The diagram shows Farah’s question, both prompts running on the same 50 claims and the four boxes coming back. You test the 4 against the 1 and answer "not yet". She then asks the more useful question, how many claims would settle it, and your answer carries its assumptions.

**How many claims would settle it?** Write down your assumptions first. Suppose the new prompt alone is correct on 8% of claims and the current one alone on 2%, as in this sample. Choose a p-value limit of 0.05. To find the power, add up the probability of every split that favors the new prompt and passes.

You can see the answer for 50 claims coming. The prompts disagree on 8% + 2% = 10% of claims, so expect about five disagreements. Five can never pass, because even 5 to 0 has a p-value of 0.0625. You need at least six disagreements, almost all in one direction. That is why the test so rarely succeeds.

| Claims | Disagreements you expect | Power, if the split is 8% against 2% |
| --- | --- | --- |
| 50 | 5 | 10% |
| 100 | 10 | 36% |
| 200 | 20 | 73% |
| 240 | 24 | 82% |

Plan for roughly 240 paired claims. If the current prompt wins alone on 4% of claims instead of 2%, power at 240 drops to about 36%. The same calculation then needs about 630 claims to reach 80%. Five disagreements are a shaky basis for a plan, so build yours around the smallest improvement worth shipping.

The program has one function for each question: `wilson` for a range, `paired_p` for the coin-toss test and `power` for planning. It prints the numbers above. The assertions check three facts worth remembering: an even split has a p-value of 1, five straight wins fall short of 0.05 while six pass, and zero failures in 30 is not zero risk.

These are the pieces of Python that may be new to you.

| Code | What it does |
| --- | --- |
| `comb(5, 4)` | Counts the ways to get exactly 4 heads in 5 tosses. It returns 5, as in the table of tosses above |
| `2 ** tosses` | 2 multiplied by itself `tosses` times, the number of equally likely results |
| `range(small + 1)` | The numbers from 0 up to and including `small` |
| `sum(... for k in range(small + 1))` | Works out the expression for each `k` and adds the answers |
| `min(1, x)` and `max(0, x)` | Keep a result from going above 1 or below 0 |
| `raise ValueError(...)` | Stops with a message, because no range exists for zero cases |
| `d // 2` | Half of `d`, rounded down. Counting wins from `d // 2 + 1` keeps only splits that favor the new version |
| `continue` | Skips to the next `d`. The program does this when the chance is too small to matter |
| `f"{low:.0%}"` | Text that shows 0.812 as `81%` |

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reporting "92% against 86%" with no counts | The reader cannot tell 50 cases from 5,000 | Give passes, cases and a range |
| Deciding from whether two ranges overlap | A clear paired difference looks like a tie | Test the discordant pairs |
| Reading a p-value of 0.375 as "37.5% likely to be luck", or as proof that the versions are equal | The team drops a better version or trusts a wrong probability | Say what equal versions would do, and that the test was too small to settle it |
| Adding cases until the p-value looks good | Equal versions "win" far more often than 5% of the time | Fix the size first, or plan the looks and use a stricter limit |
| Counting rewordings of one claim as separate cases | The range looks narrower than it should | Group related cases and count the groups |

## Field case

### Thirty clean summaries do not prove a safe system

A water utility tests an assistant that summarizes pump alarms for the night operator. All 30 test summaries are correct. The supplier’s slide says "zero errors". The control-room manager, Yusuf, asks how many bad summaries he should prepare for.

An assistant that gets 5% of summaries wrong would still pass 30 random cases in a row with probability 0.95³⁰, about 21%. So 30 clean cases leave a 5% error rate quite possible.

The Wilson interval for 0 errors in 30 runs from 0% to about 11%. At 200 alarms a night, an 11% error rate would mean 22 bad summaries. Tell Yusuf both numbers.

He wants to be 95% confident that the error rate is below 1%. Find how many clean cases in a row would have less than a 5% chance at a 1% error rate. 0.99²⁹⁸ is just above 0.05 and 0.99²⁹⁹ is just below it, so he needs 299 random alarms with zero errors. Even that would support "below 1%" and never "zero".

> [!TIP]
> For a quick estimate after a clean run, divide 3 by the number of cases. With 95% confidence, thirty clean cases rule out error rates above roughly 3/30 = 10%, and 299 clean cases rule out rates above roughly 1%. The Wilson range is slightly wider because it is two-sided.

**The plan meets reality.** At case 180 one summary names the wrong pump. The supplier suggests fixing that prompt, skipping the case and continuing to 299. Do you agree?

<details>
<summary>Decide what the failed plan allows</summary>

No. The rule was zero errors in 299, and it has failed. The fixed prompt is also a new version, so the first 180 results no longer describe it. Keep the failed alarm as a regression test. Then run the fixed version on 299 fresh alarms.

A plan that allows one error needs 473 cases by the same reasoning. Yusuf may choose it before a run, never after seeing the error.

</details>

## Practice

### 1. Basic · Five wins or six

Two versions run on the same cases. All five disagreements favor the new one. Does that pass a p-value limit of 0.05? How about six out of six?

<details>
<summary>Check your answer</summary>

Five is just short. All heads or all tails in five tosses is 2 / 32 = 0.0625. Six gives 2 / 64, about 0.031, and passes. With fewer than six disagreements, this two-sided test can never reach 0.05. Adding cases where both versions agree does not change that.

</details>

### 2. Intermediate · Read a larger comparison both ways

Farah collects 300 fresh claims. Both prompts are right on 252, only the new one on 24, only the current one on 6 and both are wrong on 18. Allow ten minutes.

1. Calculate each prompt’s total out of 300.
2. In a scratch copy, print `wilson(276, 300)`, `wilson(258, 300)` and `paired_p(24, 6)`. Predict first whether the two ranges overlap.
3. Write the sentence Farah may publish, with the counts and one limit.

<details>
<summary>Check your work</summary>

The totals are 276, or 92%, and 258, or 86%. The ranges are about 88.4% to 94.6% and 81.6% to 89.5%. They overlap between 88.4% and 89.5%. The paired p-value is about 0.0014. Equally good prompts would split this unevenly about once in 700 comparisons, which is strong evidence of a difference.

The rates match the first test, but 30 disagreements replace 5. A fair sentence is "On 300 recent claims the new prompt sorted 276 correctly and the current one 258. We have not tested other languages."

</details>

### 3. Advanced · Find the price of looking early

Allow 45 to 60 minutes. Use only the Python standard library.

Farah now runs a longer test and opens the results every week. "If it is already significant," she says, "why wait?" You agreed to stop after 50 disagreements. She wants to check after 10, 20, 30, 40 and 50, and stop at the first p-value of 0.05 or less.

Work out what that does to false alarms when the two prompts are equally good. Then design a plan that lets her look every week and keeps the promise.

1. **Write an exact calculation.** Track the chance of every number of wins, one disagreement at a time. Start with a chance of 1 at zero wins. Each new disagreement sends half of the chance to one more win and half to the same number. At each planned look, take out every state whose p-value is at or below the limit, and add its chance to a "stopped" total.
2. **Compare three habits.** Print the false alarm rate for one look at 50, for the five weekly looks and for a look after every single disagreement.
3. **Repair the plan.** Find the largest limit, in steps of 0.001, that keeps the five-look plan at or below 5% false alarms.
4. **Show the cost.** Suppose the new prompt really wins 70% of disagreements. Compare how often the one-look plan and the repaired five-look plan notice.

Check your function first. With a single look after six disagreements it must return 2/64.

A dictionary suits step 1, with the number of wins as the key and its chance as the value. `after.get(wins, 0)` reads a chance and gives 0 if that key is not there yet. `after.pop(wins)` removes a key and hands you its chance. Loop over `list(after)`, a copy of the keys, whenever you remove keys inside the loop.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

```python
"""What does looking early cost? Exact calculation, no simulation."""
from math import comb


def paired_p(wins, losses):
    tosses, small = wins + losses, min(wins, losses)
    return min(1, 2 * sum(comb(tosses, k) for k in range(small + 1)) / 2 ** tosses)


def chance_of_stopping(looks, limit, new_share=0.5):
    """Chance that some look shows a p-value at or below the limit.

    looks: the numbers of disagreements at which you test, in rising order
    new_share: the share of disagreements won by the new version
    """
    running = {0: 1.0}            # wins so far -> chance of being here, not yet stopped
    stopped = 0.0
    for d in range(1, looks[-1] + 1):
        after = {}
        for wins, chance in running.items():
            after[wins + 1] = after.get(wins + 1, 0) + chance * new_share
            after[wins] = after.get(wins, 0) + chance * (1 - new_share)
        if d in looks:
            for wins in list(after):
                if paired_p(wins, d - wins) <= limit:
                    stopped += after.pop(wins)
        running = after
    return stopped


assert abs(chance_of_stopping([6], 0.05) - 2 / 64) < 1e-12      # six tosses, all alike
once, five = [50], [10, 20, 30, 40, 50]
print(f"one look:   {chance_of_stopping(once, 0.05):.1%} false alarms")
print(f"five looks: {chance_of_stopping(five, 0.05):.1%} false alarms")
print(f"every one:  {chance_of_stopping(list(range(1, 51)), 0.05):.1%} false alarms")
strict = max(k / 1000 for k in range(1, 51) if chance_of_stopping(five, k / 1000) <= 0.05)
print(f"five looks need a limit of {strict} ({chance_of_stopping(five, strict):.1%} false alarms)")
for name, looks, limit in [("one look", once, 0.05), ("five looks, strict", five, strict)]:
    print(f"{name}: detects a 70% share {chance_of_stopping(looks, limit, 0.7):.0%} of the time")
```

```text
one look:   3.3% false alarms
five looks: 10.1% false alarms
every one:  17.1% false alarms
five looks need a limit of 0.021 (3.8% false alarms)
one look: detects a 70% share 78% of the time
five looks, strict: detects a 70% share 73% of the time
```

A correct result has these features.

- **One look keeps the promise.** The rate is 3.3%. It is below 5% because wins come in whole numbers. At 50 disagreements, a split of 33 to 17 passes and 32 to 18 does not, and nothing lies between them.
- **Five looks break it.** The false alarm rate is 10.1%, about three times as high, although every single look used the same limit. Checking after each disagreement gives 17.1%.
- **The repair is a stricter limit.** With a limit of 0.021 at every look, the five-look plan gives 3.8%. The next step, 0.022, goes above 5%.
- **The cost is modest.** The repaired plan notices a 70% share 73% of the time, against 78% for a single look. In return, a strong result can end the test early. If you want the missing power back, collect more cases.

If your five-look rate is about 17.7%, you added the five single-look rates together. Those looks share the same early disagreements, so their chances overlap.

A reviewer would check three things. The looks were chosen before the test began. The chance is removed once a state has stopped, so it cannot be counted twice. And the explanation to Farah avoids "never look". She may look as often as she likes at the planned points, provided that the limit was set for that many looks.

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

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used 50 claims and two prompts. Real projects keep the same three questions and meet four complications.

**Libraries do the arithmetic, and one default will surprise you.** In statsmodels, at version 0.15.0 since August 2026, [`proportion_confint`](https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.proportion_confint.html) computes ranges and [`mcnemar`](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html) runs the paired test, exact by default. The range function’s default method is `normal`, the textbook formula. For 30 passes out of 30 that formula gives 100% to 100%, a range with no width. Pass `method="wilson"`. SciPy, at version 1.18.1, offers the coin-toss test as [`binomtest`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.binomtest.html), and its result can also give a Wilson range.

How much does the choice matter? Suppose the true pass rate is 95% and you draw 30 cases. Adding up every possible result, the Wilson range contains the true rate 94% of the time. The normal range contains it 78% of the time, while claiming 95%.

**A p-value does not say how big the improvement is.** Report the size with its own range. In Practice 2 the new prompt gained 24 − 6 = 18 claims in 300, or 6 points. For counts this large, a workable 95% range is

```text
gain ± 1.96 × √(24 + 6 − (24 − 6)² / 300) / 300
```

which is 6 ± 3.5, or about 2.5 to 9.5 points. Farah can then ask whether 2.5 points would still be worth the change. Do not use this shortcut with a handful of disagreements.

**Trying many versions gives luck many tickets.** Test 20 prompts that are all exactly as good as the current one, with a limit of 0.05 each. If the tests were independent, the chance that at least one "wins" would be 1 − 0.95²⁰, about 64%. Pick the most promising version on development cases. Then test that one version once on held-out cases.

**Repeated runs of one case are not new cases.** A language model can answer the same input differently each time. Running 50 claims ten times gives 500 results and still only 50 claims. Repeats tell you how steady the model is on those 50. They cannot tell you about claims you never drew.

| Situation | What to count | A usual tool |
| --- | --- | --- |
| Pass or fail, same cases | Discordant pairs | Exact McNemar test |
| Pass or fail, different cases for each version | Passes and cases in each group | A two-sample test for proportions |
| Scores such as 1 to 5, same cases | The difference for each case | A permutation test or a bootstrap on the differences |
| Several cases per customer or document | Customers or documents | The same tools applied to whole groups |

Two of those names are new. A **permutation test** swaps the version labels at random many times and counts how often luck alone gives a gap as large as yours. A **bootstrap** draws a new set of the same size from your own cases many times, allowing repeats, and watches how far the result moves.

**A plan has a life of its own.** This diagram shows the states of one comparison.

```mermaid
stateDiagram-v2
    [*] --> Planned
    Planned --> Running: Size and limit written down
    Running --> Running: Look only at planned points
    Running --> Decided: Planned size reached or strict limit passed
    Running --> Void: Version or labels changed
    Void --> Planned: Fresh cases
    Decided --> [*]
```

A comparison is Planned until the size and the limit are written down. While it is Running, people look only at the planned points. It is Decided when the planned size is reached, or earlier if a planned look passes the stricter limit set for it. If someone changes the version or the labels midway, it becomes Void and needs a new plan with fresh cases.

**Team habits that prevent surprises.**

- Write the size, the limit and the smallest useful improvement in the ticket before the run.
- Report counts, a range and the four boxes. Never report a bare percentage.
- Read every discordant case. Five minutes with them often explains more than the p-value.
- Say what the numbers do not cover: wrong labels, a stale test set and customers who were never sampled.

**Where this lesson’s version breaks.** Every tool here handles luck in drawing cases. None can see a biased sample. A thousand claims from one region give a narrow range around the wrong number.

### A real case

In 2020 Dallas Card and colleagues, most of them at Stanford University, asked how often language-technology research uses tests large enough to detect the improvements it reports. Their paper, [With Little Power Comes Great Responsibility](https://arxiv.org/abs/2010.06595), appeared at the EMNLP conference. For comparing two classifiers on the same items it uses McNemar’s test and the same four boxes as this lesson. Its version of the test is an approximation that suits large test sets.

They looked at public benchmarks where teams compete to beat the best published accuracy. For each test set they estimated the smallest improvement that a comparison could detect with 80% power. Then they set it beside the average improvement reported by papers that claimed a new best result.

| Test set | Items | Smallest gain it could reliably detect in May 2020 | Average claimed gain |
| --- | --- | --- | --- |
| MRPC | 1,725 | 1.62 points | 0.63 points |
| SST-2 | 1,821 | 1.02 points | 0.57 points |
| QQP | 390,965 | 0.11 points | 0.36 points |

On the first two sets the typical gain was smaller than anything the test could reliably see. The authors concluded that most comparisons on them would lack power, and suggested expanding such sets or retiring them. The third set was large enough. The estimates depend on how often strong models agree with one another, which the authors modeled from real predictions.

They also point out a second danger. When a small test does find a difference, the size it reports tends to be exaggerated, because only a lucky, large gap could pass.

Take two things from it. More than a thousand cases can still be too few when the improvement is under a point, so start from the improvement and never from a round number. And treat a surprising win from a small test as a reason to run a larger one.

### Project task

Build a comparison tool that your team could use before every prompt change. Allow 60 to 90 minutes. You need only Python. The work prepares you for [CAP-02](../CAP-02/README.md), where you must show quality results and defend them.

A fictional museum group, Brackenridge Museums, sorts visitor emails with a model and changes the prompt every month. You may invent every detail.

1. **Build the basic version.** Read a CSV file with the columns `case`, `customer`, `current` and `new`, where the last two hold 1 for correct and 0 for wrong. Print the four boxes, both pass rates with Wilson ranges and the paired p-value. `csv.DictReader` from [ENG-02](../ENG-02/README.md#how-it-works) reads every cell as text, so compare with `"1"` or convert it first.
   **Check.** Write a short loop that makes a file with this lesson’s counts, 42, 4, 1 and 3, and a different customer on every row. Your tool prints 0.375 and the two ranges from the worked example.
2. **Extend it.** Add a planner. It takes the share of cases you expect only the new version to win, and the same for the current one. It returns the smallest number of cases, in steps of 10, that reaches 80% power.
   **Check.** For 8% and 2% it returns 240. For 10% and 4% it returns 330. The gap is 6 points both times, and you can explain why the second plan needs more cases.
3. **Harden it.** Stop with a reason and a nonzero exit code when a file has a wrong header, no cases, a duplicate case ID or a value other than 0 or 1. A file can be completely empty or hold only the header, so test both. Warn when one customer supplies more than a tenth of the cases. Then test the range itself: for a true rate of 95% and 30 cases, add up the chance of every result from 0 to 30 whose Wilson range contains 95%.
   **Check.** The total is about 94%. With the textbook formula, rate ± 1.96 × √(rate × (1 − rate) / cases), it is about 78%. `python3 -m unittest` passes, with one test for each kind of refused file. [ENG-05](../ENG-05/README.md#practice) shows how to write them.

Finish with a one-page note for the museum’s service manager: the planned size, the limit and the sentence you will be able to publish if the test passes.

### Keep learning

- [Confidence Intervals](https://www.mathsisfun.com/data/confidence-interval.html) at Math is Fun. Read it for a gentle picture of what 95% means, using measurements in place of pass rates. Suits a Basic reader.
- [Seeing Theory: Frequentist Inference](https://seeing-theory.brown.edu/frequentist-inference/index.html) from Brown University. Draw samples in the browser and watch the intervals catch or miss the true value. The site is archived and still works as a reference. Suits a Basic or Intermediate reader.
- [How Not To Run an A/B Test](https://www.evanmiller.org/how-not-to-run-an-ab-test.html) by Evan Miller. Read it for the classic short explanation of stopping early, then compare its table with your Advanced exercise. Suits an Intermediate reader.
- [NIST handbook on intervals for a proportion](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm). Read it for the full Wilson formula and an exact method for small samples. Suits an Intermediate reader.
- [Adding Error Bars to Evals](https://arxiv.org/abs/2411.00640) by Evan Miller. Read it for ranges, paired comparisons and planning written for language model evaluations. Suits an Advanced reader.
- [Power analysis notebooks](https://github.com/dallascard/NLP-power-analysis) from the authors of the real case. Open the one for accuracy comparisons, which runs on Google Colaboratory. Suits an Advanced reader.

## Sources

- [NIST handbook on intervals for a proportion](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm) gives the Wilson formula and reports that it is recommended for nearly all sample sizes and rates.
- [statsmodels McNemar source, v0.15.0](https://github.com/statsmodels/statsmodels/blob/v0.15.0/statsmodels/stats/contingency_tables.py#L1349) documents the exact version, which applies a binomial distribution to the two disagreement counts.
- [statsmodels `proportion_confint`](https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.proportion_confint.html) lists the methods and the `normal` default. [SciPy `binomtest`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.binomtest.html) documents the coin-toss test. [statsmodels](https://pypi.org/project/statsmodels/) and [SciPy](https://pypi.org/project/scipy/) on PyPI give the versions quoted.
- [Card and colleagues, 2020](https://arxiv.org/abs/2010.06595) is the source of the benchmark table and the point about exaggerated gains.
- [Evan Miller, 2010](https://www.evanmiller.org/how-not-to-run-an-ab-test.html) supports the warning about repeated looks.

---

[← Online experiments and drift](../EVA-05/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Release gates for AI changes →](../EVA-07/README.md)
