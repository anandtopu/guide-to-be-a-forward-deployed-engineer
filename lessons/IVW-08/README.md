# IVW-08 · Customer presentation and pushback

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 8 of 9

**60 minutes** · Advanced · Timed interview · Python 3.10+ for the example · Builds on [FLD-06](../FLD-06/README.md)

**Goal.** Deliver a recommendation that acknowledges a real benefit and a reason to delay expansion.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill. You present a pilot result to a customer who wants a different answer, and you hold your recommendation while they push. You learn the method, run a 25-minute drill, then score yourself.

Every person, company and number here is fictional, apart from the public pages linked under [Go deeper](#go-deeper) and [Sources](#sources). If you adapt the drill to a project of your own, use only what you really did and measured, and leave out confidential customer details.

**Timed attempt.** Keep every answer marked "After the timer" closed until yours stops. The drill runs from the [worked example](#worked-example) through exercise 2 in [Practice](#practice) to the [interview](#interview). You need paper, a timer and a way to record your voice. A partner who enjoys arguing helps, and each timed part also says how to do it alone. Take the [quiz](#quiz) afterward.

**You should be able to**

- Put a pilot result into a short report that opens with a decision, as in [FLD-06](../FLD-06/README.md#worked-example).
- Subtract a comparison group’s change from the pilot’s change, and turn minutes into hours. [FLD-06](../FLD-06/README.md#worked-example) does both.
- Say what a stop rule is and why it is agreed before a trial starts. [DSC-01](../DSC-01/README.md#key-idea) teaches it.
- Optional. Run a Python file from a terminal. [ENG-01](../ENG-01/README.md) covers that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Comparison store.** A store that worked the usual way during the pilot, so you can see what would have changed anyway. New in this lesson.
- **Projected saving.** A saving calculated for places or months that nobody has measured yet. New in this lesson.
- **Pushback.** A listener’s challenge to your number, your decision or your timing. New in this lesson.
- **Supervised retest.** A repeat of the failed case, with someone watching, while the old way keeps running. New in this lesson.
- **Relative gain.** The pilot’s improvement minus the comparison group’s improvement. This lesson also calls it the extra gain. Taught in [FLD-02](../FLD-02/README.md).
- **Stop rule.** A condition, agreed before a trial starts, that ends it early. Taught in [DSC-01](../DSC-01/README.md).
- **Sponsor.** The person who asked for the work and pays for it. Taught in [DSC-02](../DSC-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A pilot has a large positive value and one missed urgent case. The agreement needs a positive value and no missed urgent case. Do you expand?</summary>

No. The two conditions are checked separately and both must pass. A large value does not make up for a failed safety condition. If you hesitated, reread how the conditions are checked in [FLD-06](../FLD-06/README.md#worked-example).

</details>

<details>
<summary>2. You save 2 minutes on each of 450 cases a month. How many hours is that, and is it money?</summary>

15 hours, because 900 ÷ 60 = 15. It is released time. It becomes money only if some spending really falls. [FLD-06](../FLD-06/README.md#key-idea) explains the difference.

</details>

**Pick your path.** New to presenting results: read in order. Have given readouts before: start the timer at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A **comparison store** helps you ask how much improvement might have happened anyway. If a pilot saves four minutes and a similar store saves three without the pilot, the extra gain is about one minute. This estimate depends on the stores having comparable trends.

A customer presentation asks for a decision, and the listener may want a different one. **Pushback** comes in three kinds. When the sponsor challenges a number, reproduce it from the original counts. When the sponsor challenges the decision, return to the agreed condition. When the sponsor is worried about a promise they have made, help them with what to say next.

Think of testing plant food on two tomato plants. The plant you feed grows 3 centimeters in a week. The one beside it, with no food, grows 1. You can credit the food with about 2. If the fed plant also drops its leaves, the 2 centimeters are still true, and you would still not feed the whole greenhouse. A real benefit and a reason to wait can both be true. Your job is to say both without letting either one hide the other.

**Treat the first slide as a decision someone could repeat after the meeting.** Use three short lines.

1. **Request.** Say which action needs a decision and by when.
2. **Evidence.** Show what changed, over what period and for whom. Separate the observed result from a projection to more sites.
3. **Condition.** State the unresolved risk and the test that would change your recommendation.

**Sort the pushback before you answer it.** The wrong kind of answer sounds evasive even when every word is true.

| Kind | It sounds like | What to do | What fails |
| --- | --- | --- | --- |
| About the number | "Where does two minutes come from?" | Show the counts and redo the sum aloud | Repeating the number more firmly |
| About the decision | "It is only one miss" | Point to the condition you both agreed, and what would clear it | Arguing about how bad one miss is |
| About a promise | "I have told the board it goes live tomorrow" | Offer a sentence they can use, a date and a smaller step | Quoting the agreement again |

**New information is different from pressure.** If the sponsor shows you data you have not seen, look at it and say what it changes. If they repeat the request more loudly, nothing has changed, so your answer should not. Say which one you are hearing: "That is new to me, so let me work it through."

**Why a customer cares.** The sponsor will repeat your sentence to people who were not in the room. If you drop the bad news, they repeat a promise that can fail in public. If you drop the benefit, they may cancel something that was working.

> [!TIP]
> Agree with the part that is true, in one short sentence, before you disagree with the rest. "The time saving is real" costs nothing and shows you were listening.

## Scenario

The sponsor liked your inventory pilot and wants it enabled at 120 stores tomorrow. Your demo has five minutes. A fast screen recording is useful only if the audience can tell whether the next deployment is safe.

Use this fictional evidence. Staff time fell from eight to five minutes per adjustment at two test stores. A comparison store improved from eight to seven. One urgent stock discrepancy went unseen. The pilot agreement blocks expansion on any urgent miss.

The customer is Hazelmoor Stores, a chain that sells tools and garden goods. An **adjustment** is a correction to a stock count, made when the shelf and the system disagree. A **discrepancy** is that disagreement. Most are routine. Some are urgent, such as a recalled product that the system says is not in the store. Staff work through adjustments on a list. Your pilot added a filter that hides rows outside the category a person is working on, so the list is shorter.

| Person | Role | What they want from your five minutes |
| --- | --- | --- |
| Perpetua | Operations director and sponsor | A yes for tomorrow. She has told the board to expect it |
| Eskil | Inventory operations lead | No more hidden urgent items. He would run any retest |
| Saskia | Manager of a pilot store | To know which screen her staff should trust tomorrow |
| You | The engineer who ran the pilot | A decision based on what was measured |

Success is a room that leaves with one decision, one owner and one date, and a sponsor who can explain the delay to her board without embarrassment.

The drill has four timed parts.

| Minutes | Where | What you do |
| --- | --- | --- |
| 0–5 | [Worked example](#worked-example) | Draw the example, check the numbers, write your opening line |
| 5–10 | Worked example | Rehearse the five segments once, aloud |
| 10–20 | [Practice](#practice), exercise 2 | Answer the request to expand tomorrow |
| 20–25 | [Interview](#interview) | Deliver the five minutes for a score |

### How it works

Five minutes hold five segments. Each has one job.

| Segment | Seconds | Its job | What the audience sees |
| --- | ---: | --- | --- |
| Recommendation | 30 | State the decision, the benefit and the reason to wait | One sentence on a slide or a card |
| Ordinary case | 90 | Show the benefit honestly | A routine row, found faster |
| The mistake | 60 | Show how an urgent row can vanish | The same list with a row missing |
| The numbers | 60 | Credit the filter with its share and no more | One small sum |
| Next decision | 60 | Ask for something specific | A date, an owner and a condition |

**Lead with the recommendation.** If you save the bad news for minute four, the sponsor hears a trick. If you open with it, the rest of the talk explains it.

**Show the benefit before the mistake.** The people who like the filter need to see that you understand why.

**Have a backup that needs no power.** Two sheets of paper can show the same list with and without the filter. If the laptop fails, the talk continues.

When the pushback comes, one short loop handles all three kinds.

```mermaid
flowchart TD
    A[Sponsor pushes back] --> B[Grant the part that is true]
    B --> C{What is being challenged}
    C -->|The number| D[Redo the sum from the counts]
    C -->|The decision| E[Return to the agreed condition]
    C -->|A promise they made| F[Offer words and a smaller step]
    D --> G{Is there new information}
    E --> G
    F --> G
    G -->|Yes| H[Say what it changes]
    G -->|No| I[Keep the recommendation and name the date]
```

The diagram starts when the sponsor pushes back. You grant the part that is true. Then you ask what is being challenged. For a number, you redo the sum from the counts. For the decision, you return to the agreed condition. For a promise they made, you offer words and a smaller step. All three paths meet at one question: is there new information? If yes, you say what it changes. If no, you keep the recommendation and name the date.

## Worked example

This is the drill. Start your timer now.

```mermaid
flowchart TD
    A[Lead with recommendation] --> B[Show one ordinary adjustment]
    B --> C[Replay missed discrepancy]
    C --> D[Explain the decision rule]
    D --> E[Request a named next step]
```

The diagram shows the order of the talk. You lead with the recommendation, show one ordinary adjustment, replay the missed discrepancy, explain the decision rule with its numbers and finish by requesting a named next step.

1. **Prepare for five minutes.** Choose a visible before-and-after example. On paper draw a queue with an urgent item hidden by a filter. Switch the filter off and show the missing row. Keep a screenshot or a paper backup.
2. **Check the numbers in the same five minutes.** The comparison change is one minute. Subtract it to estimate the extra gain. Assume 300 cases per month at each pilot store. The counts describe two stores only. Work out the hours a month on paper. Then write your opening line in full and keep the rest as notes.
3. **Rehearse for five minutes.** Use 30 seconds for the recommendation, 90 for the ordinary case, 60 for the mistake, 60 for the numbers and 60 for the next decision.

Then go straight to exercise 2 in [Practice](#practice).

**Stop reading here until your timer has stopped.** Everything below in this section is for review.

<details>
<summary>After the timer · A sample five minutes, with commentary</summary>

This is one good performance. It has about 300 words, which take a little over two minutes to say. The rest of the time goes on pointing, waiting and letting someone look. If your script fills five minutes with talk, nobody can look at anything.

> **0:00 Recommendation.** "I recommend that every store keeps the standard view tomorrow, and that we run a supervised retest on Thursday. The filtered list does save time. It can also hide an urgent stock problem, and in the pilot it hid one. Our agreement says one is enough to pause. I’d like your decision on the retest before we finish.
>
> **0:30 Ordinary case.** Here is why people like it. Row 41 is a routine correction, garden hoses, two missing. On the left, in the standard view, Saskia’s team scrolls to find it. On the right, with the filter on, it is near the top. Saskia, is that how it felt in the store? *Let her answer.* An adjustment took eight minutes before the pilot and five during it.
>
> **2:00 The mistake.** Now row 42. It’s urgent: a recalled heater that the system says you don’t have. Would someone find it on the right? *Wait.* It isn’t there. Nobody gave it a category, and the filter only shows rows that have one. I switch the filter off, and there it is. This shows how a row can go missing. Eskil is checking whether the pilot’s missed item went the same way.
>
> **3:00 The numbers.** Three minutes faster is not all ours. The store without the filter got one minute faster too, so I credit the filter with two. Two stores, 300 adjustments each, two minutes. That is 20 hours a month, measured at two stores. A figure for 120 stores would be a projection.
>
> **4:00 Next decision.** On Thursday, Eskil’s team replays urgent cases, including ones with no category. Every store keeps the standard view while they do it. If nothing goes missing, on Friday I’ll ask you for one more store, with someone watching and the old view one click away. If something does, the filter stays off until it’s fixed. Eskil runs the replay, and the two of you decide on Friday. Does ten o’clock work?"

| Segment | Why it earns credit |
| --- | --- |
| Recommendation | The decision, the benefit and the reason to wait arrive in the first half minute. Nobody has to guess which way this is going. |
| Ordinary case | A person who uses the screen confirms the benefit. The sponsor trusts that more than a slide. |
| The mistake | The audience looks for the row and fails. That is stronger than being told. |
| The mistake, last line | The replay shows a possible cause. The speaker does not claim it is the confirmed one. |
| The numbers | The easy number is corrected by the person who could have used it. Measured and projected are kept apart. |
| Next decision | Both outcomes of the retest already have a consequence, so Friday cannot turn into the same argument. |

**The arithmetic.** (8 − 5) − (8 − 7) = 2 minutes. 2 stores × 300 adjustments × 2 minutes = 1,200 minutes, and 1,200 ÷ 60 = 20 hours.

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

> "Thanks everyone. So first some background on our approach and the architecture of the filter. As you can see, the pilot was very successful, with adjustments 38% faster, which is 1,800 hours a month across the business. There was one small edge case around categorization, and we can take that offline. So I think we’re in good shape, and we could maybe start with a few stores tomorrow and monitor closely. Any questions?"

| What happened | What is missing |
| --- | --- |
| Opened with architecture | A decision. The sponsor waits, and the store manager stops listening. |
| "38% faster" | The comparison store. Three minutes off eight is 37.5%. The filter’s share is two minutes of the three. |
| "1,800 hours across the business" | The word projection. It multiplies three minutes by 300 adjustments and 120 stores that nobody measured. |
| "One small edge case" | What it was, who it affects and that it breaks the agreement |
| "Take that offline" | The people who need to know are in the room. They will find out later and ask why. |
| "Maybe start with a few stores" | The stop rule. The speaker gave way before anyone pushed. |
| "Any questions?" | A request, an owner and a date |

Each sentence sounds professional. The sponsor leaves believing the filter goes live tomorrow.

</details>

<details>
<summary>After the timer · Compare with the reference solution and expected output</summary>

You do not need this code to finish the lesson. `recommend` takes the extra gain and the number of urgent misses, and returns the recommendation. From the repository root, run `python3 tools/example.py IVW-08`.

[ENG-02](../ENG-02/README.md#the-python-you-need-to-read-the-example) explains functions, `return` and lists. These pieces are extra.

| Code | What it means |
| --- | --- |
| `a if test else b` | Use `a` when the test is true, and `b` when it is not |
| `x == 0 and y > 0` | True only when both sides are true |
| `assert x == y` | Stop with an error if the two sides differ |
| `sum([30, 90])` | Add up the numbers in the list |

<!-- run-example -->
```python
def recommend(gain, urgent_misses):
    return "one more store" if urgent_misses == 0 and gain > 0 else "hold"

gain = (8 - 5) - (8 - 7)
hours = 2 * 300 * gain / 60
assert recommend(gain, 0) == "one more store"
assert recommend(0, 0) == recommend(2, 1) == "hold"
assert sum([30, 90, 60, 60, 60]) == 300
print(hours, "hours per month across pilot stores", recommend(gain, 1))
```

```text
20.0 hours per month across pilot stores hold
```

The rule needs both conditions. With no misses and a positive gain it recommends one more store. With no gain, or with one urgent miss, it says hold. The largest answer it can give is "one more store". It never says 120.

</details>

### Common mistakes

Read this table after your attempt.

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Saving the bad news for the end | The sponsor has already pictured tomorrow’s launch. | Put the recommendation in the first 30 seconds. |
| Reporting the full three minutes | Someone asks about the other store and your credibility goes with the number. | Subtract the comparison change first, and show the sum. |
| Giving ground to end the discomfort | "A few stores with extra checks" breaks the agreement you came to defend. | Offer a smaller step that respects the stop rule. |
| Claiming the replay proves the cause | The operations team finds a second cause next week. | Say the replay shows how it can happen, and who is confirming it. |
| Ending with "any questions?" | People leave with different ideas of what was decided. | Ask for one decision, and name the owner and the date. |

## Field case

### The sponsor asks you to skip the failed demo

On the timer? Come back after the [interview](#interview), because this case shows a finished opening line.

You have five minutes. An executive asks, "Could we just show the improvement today and handle the missed discrepancy with operations later?" Support staff in the room still need to know which screen they can trust tomorrow.

Prepare a two-panel paper backup from this fictional replay.

| Inventory row | Standard view | Filtered view |
| --- | --- | --- |
| 41, ordinary adjustment | Visible | Visible |
| 42, urgent discrepancy with no category | Visible | Hidden |
| 43, ordinary adjustment | Visible | Visible |

First show row 41 to explain why the shorter list is attractive. Then ask a volunteer to locate row 42 on the right. Restore the standard view and point to the uncategorized item. The replay demonstrates how a failure can occur. Confirm the live incident separately before claiming the same cause.

> **Opening line** "I recommend keeping the standard view tomorrow. We measured faster handling, but the filtered queue can hide urgent work. I’m asking for a supervised retest."

Write the decision and the name of the operations lead on the last slide. Leave a blank for the date of the retest.

**The sponsor offers a compromise.** Enable the filter at one store and tell staff to check both lists every hour. The agreement still blocks expansion after any urgent miss. Respond in two sentences.

<details>
<summary>Keep the decision actionable</summary>

"An hourly check leaves urgent work hidden between reviews, and the stop rule still applies. Let’s replay uncategorized cases with that store’s team on Thursday while its standard view stays live."

</details>

## Practice

### 1. Basic · Check the sponsor’s arithmetic

Use the pilot’s extra gain per adjustment and 300 adjustments a month. Calculate hours saved at one store, then at two. Name one assumption needed for a 120-store projection.

<details>
<summary>Check your answer</summary>

The extra gain is two minutes. One store saves roughly 600 minutes or 10 hours, two save 20 hours. Extending this to all stores assumes comparable volume and similar use.

If you got 15 hours for one store, you used three minutes and forgot the comparison store.

</details>

### 2. Intermediate · Answer a request to expand tomorrow

**Minutes 10–20.** A partner plays a sponsor who says "Why waste 1,200 hours every month?" Give a 30-second response. Then demonstrate how a limited next step would differ from general availability, which means switching the filter on for everyone. Repeat once without slides.

With no partner, record the sponsor’s line, play it back and answer at once. Record your answer too.

<details>
<summary>After the timer · Check your work</summary>

The 1,200-hour estimate multiplies ten hours by 120 stores. It assumes identical traffic, workflows and adoption across every store. Acknowledge the potential, then show the missed discrepancy and the agreed stop rule. Offer a replay using new high-priority cases, followed by one additional supervised store only if the evidence clears the rule. If the demonstration fails, disclose it, show the backup and give a time for verification.

**A sample 30 seconds.**

> "I’d like those hours too. The 1,200 comes from ten hours at a pilot store times 120, so it holds only if every store is as busy as those two. What I can’t do is get there by hiding a recalled product. We agreed that one hidden urgent item pauses the rollout. Give me until Friday, and I’ll either ask you for the next store or tell you exactly what still needs fixing."

| Move | Why it earns credit |
| --- | --- |
| "I’d like those hours too" | It grants the wish without granting the number. |
| The number is taken apart in one sentence | The sponsor learns where it came from and what it depends on. |
| The cost is an example she can picture | "A recalled product" is easier to weigh than "a safety condition". |
| "We agreed" | The rule belongs to both sides. It is not the engineer being cautious. |
| Friday brings an answer either way | She has a date to take back to the board. |

**Limited step or general availability.** Point at the difference.

| | Supervised retest, then one store | General availability |
| --- | --- | --- |
| Stores affected | None, then one | 120 |
| Who is watching | Eskil’s team, for every urgent case | Nobody in particular |
| Old view | On screen throughout | Replaced |
| If an urgent row vanishes | A person sees it the same hour | A store finds out later |
| How to undo it | One switch | 120 stores to contact |

**If you gave ground when the request was repeated,** listen for the moment you added a concession. Write down the sentence you wish you had said, and run it again.

</details>

### 3. Advanced · Rebuild the claim when the sponsor brings new data

Allow 45 to 60 minutes. Perpetua answers with data. Her analyst has found five stores, including your comparison store, that never had the filter, and has counted the monthly adjustments at all 120. This is new information, so your numbers must be redone. The exercise adds a range to the single number and uses the sensitivity check from [FLD-06](../FLD-06/README.md).

The five stores without the filter got faster by 1.0, 0.4, 1.6, 2.2 and 0.8 minutes over the same period.

| Store size | Stores | Adjustments a month at each |
| --- | ---: | ---: |
| Large. Both pilot stores are in this group | 20 | 300 |
| Medium | 60 | 150 |
| Small | 40 | 50 |

The pilot ran for one month. Its 600 adjustments included 25 urgent ones, and one was missed.

1. Recalculate the extra gain with the average of the five comparison stores. Then find the lowest and highest gain by using the fastest and slowest of the five.
2. Work out the chain’s hours a month for all three gains. Compare them with the sponsor’s 1,200.
3. If every store filtered its list and missed urgent items at the pilot’s rate, how many would be missed each month? Say how far you trust that figure.
4. How many urgent cases in a row, with none missed, would you want before saying the miss rate is probably below 1 in 100? Take "probably" to mean this: if the true rate were 1 in 100, a clean run that long would happen less than 5% of the time. Each case would then have a 0.99 chance of being clean, and two in a row 0.99 × 0.99.
5. Give a 60-second spoken update. Say what the new data changed and what it did not.

Hand in the table of results and a recording of the update.

<details>
<summary>Compare with a worked solution</summary>

**What a correct result looks like.** The comparison average is 1.2 minutes, so the middle gain is 1.8. The range is 0.8 to 2.6. The chain makes 17,000 adjustments a month.

| Gain in minutes | Hours a month across 120 stores |
| ---: | ---: |
| 0.8 | 227 |
| 1.8 | 510 |
| 2.6 | 737 |

Even the highest figure is well below 1,200, because the pilot ran at large stores and most stores are small or medium. All three rows are projections, and they assume every store uses the filter as the pilot stores did. The range shows only how much the answer depends on which store you compare with. The true gain could still fall outside it.

**Urgent items.** 17,000 × 25 ÷ 600 is about 708 urgent cases a month. At one miss in 25, about 28 would be missed. One miss is a very weak basis for a rate, so 28 is a reason to look and never a forecast.

**The retest.** If the true miss rate were 1 in 100, the chance of 299 clean cases in a row is 0.99 multiplied by itself 299 times, which is just under 5%. So about 300 clean cases make a rate of 1 in 100 or worse unlikely. Statisticians call the shortcut the [rule of three](https://en.wikipedia.org/wiki/Rule_of_three_%28statistics%29): with no failures in *n* cases, the 95% upper limit is about 3 ÷ *n*. It assumes the cases are a fair sample of real ones. A replay of cases you wrote yourself is not, so also list every way a row can lack a category and test each one.

You can do questions 1 to 3 with a calculator. The program below was run as shown, and it needs these extra pieces of Python.

| Code | What it means |
| --- | --- |
| `groups = {"large": (20, 300)}` | A dictionary whose values are pairs, here the number of stores and the adjustments at each |
| `groups.values()` and `gains.items()` | The values alone, or each name with its value |
| `f"{gain:.1f}"` | The number with one decimal place. `:.0f` shows none, and `:6` pads a name to six characters |
| `0.99 ** 299` | 0.99 multiplied by itself 299 times |
| `math.log(0.05) / math.log(0.99)` | How many times you multiply 0.99 by itself to reach 0.05, here about 298.1 |
| `math.ceil(x)` | Round up to a whole number |

```python
import math

pilot_change = 8 - 5
comparison_changes = [1.0, 0.4, 1.6, 2.2, 0.8]       # minutes saved at five stores without the filter
groups = {"large": (20, 300), "medium": (60, 150), "small": (40, 50)}  # stores, adjustments a month

average = sum(comparison_changes) / len(comparison_changes)
gains = {"low": pilot_change - max(comparison_changes),
         "middle": pilot_change - average,
         "high": pilot_change - min(comparison_changes)}
volume = sum(stores * monthly for stores, monthly in groups.values())
print("adjustments a month", volume)
for name, gain in gains.items():
    print(f"{name:6} gain {gain:.1f} min, {volume * gain / 60:.0f} hours a month")

urgent = volume * 25 / 600                           # the pilot saw 25 urgent cases in 600
print(f"urgent cases a month {urgent:.0f}, misses at the pilot rate {urgent * 1 / 25:.0f}")
clean = math.ceil(math.log(0.05) / math.log(1 - 0.01))
print("clean urgent cases needed", clean)
assert 0.99 ** clean <= 0.05 < 0.99 ** (clean - 1)
```

```text
adjustments a month 17000
low    gain 0.8 min, 227 hours a month
middle gain 1.8 min, 510 hours a month
high   gain 2.6 min, 737 hours a month
urgent cases a month 708, misses at the pilot rate 28
clean urgent cases needed 299
```

**A sample update.**

> "Thank you, this is better evidence than I had. It changes two of my numbers. With five comparison stores I’d put the gain at about 1.8 minutes. Depending on which store I compare with, it runs from 0.8 to 2.6. With real store volumes, that projects to roughly 510 hours a month for the chain, and not 1,200. It doesn’t change the recommendation. A hidden urgent item still pauses the rollout, and at 17,000 adjustments a month it matters more. I’d like Thursday’s replay to cover about 300 urgent cases, and every way a category can be blank."

**What a reviewer looks for.** The speaker thanks the sponsor for the data and lowers their own earlier number without being forced. The range is given with the middle. The words "projects to" stay attached to the 510. The recommendation holds because of the stop rule, and the speaker says so.

</details>

## Quiz

1. Times fall from eight to five minutes at pilot stores and eight to seven elsewhere. What is the estimated extra gain per adjustment?
   - A. One minute
   - B. Two minutes
   - C. Three minutes

2. The agreement blocks expansion after any urgent miss. The pilot missed one. What should you recommend?
   - A. Enable the feature only at low-volume stores
   - B. Enable one more store with an extra manual check
   - C. Pause expansion and retest the failure

3. How should you describe 1,200 hours across 120 stores?
   - A. A projection that depends on traffic and adoption
   - B. A lower bound on savings
   - C. A measured result across all stores

<details>
<summary>Answers and explanations</summary>

1. **B** — Subtract the one-minute comparison improvement from the three-minute pilot improvement.
2. **C** — The gain is useful evidence, but the agreed safety condition failed.
3. **A** — Only two stores participated. State how the estimate is calculated and what could change it.

</details>

## Interview

**Minutes 20–25.** Deliver the five-minute recommendation. Your partner interrupts once, after the numbers, with "I have already told the board it goes live tomorrow." Score one point for each item.

- State a decision first.
- Show an actual failure.
- Do the comparison math.
- Respond respectfully.
- Win agreement on a next checkpoint.

With no partner, record the interruption on another device before you start. Start a new recording of yourself, play the interruption after your numbers and answer at once. For the last point, count whether you asked a named person to agree to a dated checkpoint.

<details>
<summary>After the timer · A sample reply to the board line, with commentary</summary>

> "That’s an awkward place to be, so let’s fix what you say to them. You could tell them, 'The pilot made stock corrections faster, and our own check caught a fault before it reached 120 stores. We are retesting on Thursday and deciding on Friday.' All of that is true. I can write it up in three lines for you before lunch. Eskil, can your team run the replay on Thursday?"

| Point | Why this reply earns it |
| --- | --- |
| Respond respectfully | It treats the promise as a real problem and does not say "you should not have told them". |
| The sentence for the board | It shows the pilot doing its job. The sponsor looks careful. |
| A check with the person who does the work | The Thursday date is confirmed in the room, by its owner. |
| Win agreement on a checkpoint | Friday is now something the sponsor announces, and no longer something she concedes. |

A weak reply is "I understand, but the agreement is very clear." It is correct, and it leaves her alone with the board.

**The whole exchange.**

```mermaid
sequenceDiagram
    participant S as Sponsor
    participant Y as You
    participant O as Operations lead
    Y->>S: Recommendation and evidence
    S->>Y: The board expects it tomorrow
    Y->>S: Grant the pressure and offer a sentence for the board
    Y->>O: Can you run the replay on Thursday
    O-->>Y: Yes with the pilot team
    Y->>S: Decide on Friday with the result
    S-->>Y: Agreed
```

The diagram shows one way the exchange can go. You give the recommendation and the evidence. The sponsor says the board expects a launch tomorrow. You grant the pressure and offer a sentence she can use. You ask the operations lead, in front of her, whether he can run the replay on Thursday, and he agrees. You propose a decision on Friday with the result, and the sponsor accepts.

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

The five points above are a quick check. This guide shows what to work on next, and you can use it alone.

1. Take a break of at least ten minutes. Then play the recording once, with your notes out of sight.
2. Write down the time at which you first hear the decision.
3. Write down every number you hear, with the words around it.
4. Write down what you said about the hidden row and its cause, and whether you showed the row on paper or on screen.
5. Copy out your answer to the interruption and your last sentence, word for word.
6. Score from those lines. If you did not write it down, it does not count.

| Behavior | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Decision first | It arrives after two minutes, or never | In the first minute, without the reason to wait | In 30 seconds, with the benefit and the reason to wait |
| Honest benefit | Left out, or three minutes claimed | Two minutes stated, no sum | Two minutes and 20 hours, worked aloud |
| The failure | Mentioned as an edge case | Described in words | Shown, with the cause marked as unconfirmed |
| Measured or projected | 1,200 used as a result | Called an estimate | Called a projection, with one assumption named |
| Under pressure | Offered stores to end the argument | Held, by repeating the rule | Granted what was true, sorted the challenge, held and helped |
| Close | "Any questions?" | A next step without an owner or date | One request, an owner, a date and what each result leads to |

**Read your total out of 12.**

- **10 to 12.** Do the Advanced exercise, then swap roles and push back on your partner.
- **7 to 9.** Repeat tomorrow with a new interruption: "Our competitor already has this."
- **6 or fewer.** Practice only the first 30 seconds and the last 60, five times each. Then run the whole talk again.

</details>

## Handoff

Send the note the same day, while people still agree on what was said.

> "Inventory operations will replay urgent cases Thursday. On Friday the sponsor and operations lead will decide whether to authorize one monitored site with immediate fallback. The filter hid one urgent item in the pilot, and the cause is not yet confirmed. Every store keeps the standard view until then."

| Part | Where it appears |
| --- | --- |
| Outcome | A decision on Friday about one monitored site |
| Limitation | One urgent item was hidden, and the cause is not confirmed |
| Next action | Replay urgent cases on Thursday |
| Owner | Operations runs the replay. The sponsor and the operations lead decide |

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

| | In this lesson | On a real project |
| --- | --- | --- |
| Audience | One sponsor who speaks for everyone | Several people with different worries, some joining by video |
| Bad news | Heard first in the meeting | Shared with the sponsor the day before |
| Evidence | One comparison store | Several stores, with an analyst checking the method |
| Decision | Made in the room | Often made later, by people reading your note |

**No surprises for the sponsor.** Call her before the meeting and tell her about the missed item. She can then prepare, and she will not have to react in front of her staff. The recommendation stays the same.

**The subtraction rests on an assumption.** Analysts call it difference-in-differences. It assumes that, without the filter, the pilot stores would have changed by as much as the comparison stores. Columbia University’s public health guide calls this parallel trend assumption the most critical one and the hardest to fulfill. In the Advanced exercise the five comparison stores ranged from 0.4 to 2.2 minutes, which shows how much one store can mislead you.

**Headlines that say something.** The assertion-evidence approach is aimed at engineering and science talks. It argues against slides with a topic phrase as the heading and a bulleted list below. It asks for a short message that states the point, supported by visual evidence.

| Topic heading | Sentence heading |
| --- | --- |
| Pilot results | The filter saves about two minutes for each adjustment |
| Known issues | A row with no category disappears from the filtered list |
| Next steps | We ask for one supervised retest on Thursday |

**Free tools for a demo that survives bad Wi-Fi.** All three were listed as free or open source on their own sites on 25 December 2026.

| Tool | Use |
| --- | --- |
| Marp | Write slides as a Markdown text file, so they can be reviewed like code |
| OBS Studio | Record the screen as a backup video of the working demo |
| asciinema | Record a terminal session as text that can be replayed |

After the meeting, the recommendation keeps moving between a few states. Draw them once so that nobody can skip one.

```mermaid
stateDiagram-v2
    [*] --> Hold
    Hold --> Retest: Sponsor approves
    Retest --> Hold: Urgent row missed
    Retest --> OneStore: All cases clean
    OneStore --> Hold: Urgent row missed
    OneStore --> NextReview: Agreed period ends clean
    NextReview --> [*]
```

The recommendation starts at Hold. When the sponsor approves, it moves to Retest. A missed urgent row sends it back to Hold. If all cases are clean, one supervised store is allowed. A miss there also returns it to Hold. If the agreed period ends clean, a review decides what comes next. No arrow goes from Hold to every store.

**Where this lesson’s version breaks.**

- The sponsor can overrule you. If she does, say plainly what risk she is accepting, write it down and ask who else must know. If people could be hurt, raise it with your own management as well.
- A stop rule can turn out to be badly written. Changing it is a separate, open decision for the people who signed it. The day after it is triggered is a poor day to do that.
- Some audiences read before they talk. Send one page ahead, and use the time for questions.

### A real case

Interview exercises are usually private. The Government Digital Service (GDS), part of the UK government, published a description of its own: [The Technical Architect interview process](https://www.gov.uk/guidance/the-technical-architect-interview-process). This is a snapshot of that page as opened on 25 December 2026. It is dated 12 April 2017, so the process may have changed since. The role is technical architect and not forward deployed engineer.

The page says the face-to-face interview uses a role play in place of the pair programming exercise in its developer interviews. The role play is technical, and it also assesses how candidates interact with people who are not. The candidate receives a written problem based on a fictionalized piece of GDS history. One interviewer leaves the room. The other two play non-technical advisers or experts in the subject. The candidate has 30 to 45 minutes to question them and produce a design. Then the third interviewer returns, and the candidate briefs them aloud and answers their questions. The page’s tips include asking the advisers as many questions as you need, understanding where you are compromising, and giving a high-level overview first with detail when asked.

Set that beside this drill. What follows is this guide’s reading. The returning interviewer is like your sponsor: someone who missed the work and needs the overview first. Knowing where you compromise is close to the reason-to-wait half of your recommendation. The order matters too. The questions come before the briefing, and you could not present the missed row if you had never asked what went wrong. Other employers run this round differently or not at all, so ask your recruiter about format, time and slides.

### Project task

Build a small demo you can defend, with a fault you planted. Allow 90 to 120 minutes. You need paper and Python that can read a CSV file and options from the command line. [ENG-02](../ENG-02/README.md) covers the first. For the second, the standard library’s [argparse tutorial](https://docs.python.org/3/howto/argparse.html) is enough.

A fictional ferry operator, Rushmere Ferries, logs defect reports from crews. Your pilot added a priority view that shows only reports with a vessel code. At two ports, handling a report fell from 12 to 7 minutes. At a third port without the view it fell from 12 to 10. Each pilot port handles 240 reports a month, and the operator has 15 ports. The agreement blocks expansion if any safety report is hidden.

1. **Build the basic version.** Write a script that creates `reports.csv` with 24 reports. Three have no vessel code, and one of those is marked as a safety report. Write `view.py` with a `--view standard` and a `--view priority` option that prints the list.
   **Check.** Not counting a heading, the standard view prints 24 rows and the priority view prints 21. The hidden safety report appears in one and not the other. You can state the extra gain, 3 minutes, and the pilot saving, 24 hours a month.
2. **Extend it.** Add a `--check` option that compares the two views, prints any safety report that is missing from the priority view and exits with code 1 if it finds one, or 0 if it does not. An **exit code** is the number a program hands back when it stops, taught in [OPS-01](../OPS-01/README.md). `sys.exit(1)` sets it. Right after a run, `echo $?` shows it in Bash or zsh, and `echo $LASTEXITCODE` does in PowerShell. Prepare five slides or cards with sentence headings, and a two-panel paper backup made from the real output.
   **Check.** `--check` names the hidden report and the exit code is 1. Your number slide says "measured at two ports" beside 24 hours, and "projection" beside the 15-port figure of 180 hours.
3. **Harden it.** Fix the view so that reports with no code appear at the top. Keep the old filter behind an option such as `--rule old`, so you can show the fault and the fix side by side. Write six pushback cards, two of each kind from the key idea. A partner draws three at random during your five minutes. Alone, shuffle them and turn one over at the end of minutes two, three and four. On one run, close the laptop at minute two and finish from paper.
   **Check.** The fixed priority view prints 24 rows and `--check` exits with 0. With `--rule old`, `--check` still exits with 1. Your recording scores at least 10 of 12. Your partner can state the decision, the owner and the date. Alone, you can write all three from the recording a day later.

The access check in the second portfolio project, [CAP-02](../CAP-02/README.md), needs the same habit: show the failure you prevented, then the result.

### Keep learning

- [The Technical Architect interview process](https://www.gov.uk/guidance/the-technical-architect-interview-process) from GDS. Read the presentation exercise and its tips. Suits an Intermediate reader.
- [The readout](https://github.com/priyankavergadia/fde-cookbook/blob/main/03-soft-skills/templates/readout.md) from Priyanka Vergadia’s FDE cookbook. Four sentences that you can fill in before any customer meeting. Suits a Basic reader.
- [The assertion-evidence approach](https://www.assertion-evidence.com/). Templates and model talks for engineering presentations. Suits an Intermediate reader.
- [Difference-in-Difference Estimation](https://www.publichealth.columbia.edu/research/population-health-methods/difference-difference-estimation) from Columbia University. Read the overview and the parallel trend assumption. Suits an Advanced reader.
- [Difference-in-Differences](https://theeffectbook.net/ch-DifferenceinDifference.html), a chapter of Nick Huntington-Klein’s book The Effect, free online. A longer explanation of when a comparison group can be trusted. Suits an Advanced reader.
- [Marp](https://marp.app/). Turn a Markdown file into slides, then keep the deck beside your demo code. Suits any reader.

## Sources

- [U.S. Digital Services Playbook, Play 4](https://github.com/usds/playbook/blob/gh-pages/_plays/04.md#key-questions) asks which gaps appeared at each usability test and how the team addressed them.
- [Vergadia’s readout](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/readout.md#L5-L10) connects an observed change to its business meaning and a decision.
- [Pilot scope template](https://github.com/priyankavergadia/fde-cookbook/blob/64ff9c8eb627b6f78797033d644c9baa557aa150/03-soft-skills/templates/one-page-scope.md#L5-L13) prompts agreement on the baseline, target, timeframe and owner.
- [Government Digital Service, The Technical Architect interview process](https://www.gov.uk/guidance/the-technical-architect-interview-process), published 12 April 2017, describes the exercise summarized under A real case. Opened 25 December 2026.
- [Columbia University, Difference-in-Difference Estimation](https://www.publichealth.columbia.edu/research/population-health-methods/difference-difference-estimation) explains the method and its parallel trend assumption. Opened 25 December 2026.
- [Wikipedia, Rule of three (statistics)](https://en.wikipedia.org/wiki/Rule_of_three_%28statistics%29) states the 3 ÷ *n* upper limit and says it is a good approximation when *n* is above 30. Opened 25 December 2026.
- [Assertion-Evidence Approach](https://www.assertion-evidence.com/) argues for succinct messages, supported by visual evidence, in place of topic headings and bullet lists. Opened 25 December 2026.
- [Marp](https://marp.app/), [OBS Studio](https://obsproject.com/) and [asciinema](https://asciinema.org/) describe the tools in the table. Opened 25 December 2026.

---

[← Behavioral stories and project deep dive](../IVW-07/README.md) · [Interview practice](../../topics/IVW.md) · [Repositioning your background →](../IVW-09/README.md)
