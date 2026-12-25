# RET-07 · Replacing an embedding model

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 7 of 7

**35 minutes** · Intermediate · Builds on [RET-05](../RET-05/README.md), [RET-03](../RET-03/README.md)

**Goal.** Build a second index beside the first, compare both on labeled questions and switch readers with a tested way back.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know vector search, recall and how an index goes stale. Use Python 3.10+ offline.

## Key idea

An **embedding model** turns text into a list of numbers. Search works by comparing the numbers for a question with the numbers for each passage. Two models give the same text different numbers, so a question from one model cannot be compared with passages from another unless their maker says the two are compatible.

Imagine two libraries with their own shelf codes. Code 210 means gardening in one and tax law in the other. Take a code from the first library to the second and you reach a real shelf with the wrong books. Nothing warns you.

## Scenario

Tomas looks after search for a group of veterinary clinics. The current model often misses casual wording such as “puppy jabs”. A newer model looks promising.

One question matters most. A cat that has chewed a lily needs urgent care, and the nurse must see the poisoning guide first. Search cannot go offline, and guides change every day.

### How it works

Keep the old index serving while you build the new one. This is often called a **blue-green** switch.

1. **Send every change to both.** Each new, edited or deleted guide updates the old and the new index.
2. **Backfill.** Encode the existing guides with the new model. Never overwrite a newer version. Keep a list of deletions and apply it again at the end, so the backfill cannot bring back a guide removed an hour ago.
3. **Compare.** Run the same labeled questions against both and read the individual failures.
4. **Switch once.** Readers use a stable name, called an **alias**, that points to one index. Moving the alias does not change the model that encodes questions. Store the model name with each index. For every request, look up the alias once and use that index with its own model.
5. **Keep the way back.** Continue updating the old index for an agreed period, confirm the old model stays available and rehearse the return.

```mermaid
stateDiagram-v2
    [*] --> OldOnly
    OldOnly --> BothWritten: send changes to both
    BothWritten --> Compared: backfill complete
    Compared --> BothWritten: fix and rebuild
    Compared --> NewLive: checks pass
    NewLive --> Compared: roll back
    NewLive --> OldRetired: agreed period ends
    OldRetired --> [*]
```

Readers stay on the old index until the checks pass, then move once. They can go back until the old index is retired. After that, going back means rebuilding it, or restoring a saved copy and replaying the missed changes.

## Worked example

Five guides cover A tooth care, B vaccines, C rabbit diet, D wounds and E poisoning. Tomas writes one labeled question for each. A real comparison needs many more.

Each toy embedding is a single direction in degrees. The guide with the closest direction wins.

1. Test the old index. It finds the right guide for tooth, rabbit and lily, which is 3 of 5. It misses the vaccine and wound questions.
2. Test the first new build. It finds 4 of 5, yet the lily question now returns B, the vaccine guide.
3. Stop there. Before he saw any results, Tomas set the rule. The new index must beat the old total, and lily is marked **must pass**. A better total cannot excuse it.
4. Find the cause. The new import dropped the heading “Poisoning”. He fixes the import and encodes the passage again. Guide E moves from 125 degrees to 112, close to the question at 108.
5. Test the second build. All 5 pass, so he moves the alias.
6. Check the way back. With the alias on the old index and questions encoded by the old model, lily still finds E.

He also tries an easy mistake. New-model questions sent to the old index find 0 of 5, and nothing crashes. The search code therefore compares model names and refuses a mismatch.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py RET-07`.

<!-- run-example -->
```python
# question: (right guide, direction by model)
cases = {
    "tooth": ("A", {"m1": 15, "m2": 152}), "jabs": ("B", {"m1": 75, "m2": 98}),
    "rabbit": ("C", {"m1": 88, "m2": 25}), "paw": ("D", {"m1": 105, "m2": 62}),
    "lily": ("E", {"m1": 165, "m2": 108}),
}
first = {"A": 150, "B": 100, "C": 20, "D": 60, "E": 125}
indexes = {
    "old": ("m1", {"A": 10, "B": 50, "C": 90, "D": 130, "E": 170}),
    "new1": ("m2", first),
    "new2": ("m2", first | {"E": 112}),  # heading restored
}

def nearest(guides, angle):
    return min(guides, key=lambda g: abs(guides[g] - angle))

def search(index, model, question):
    built_with, guides = indexes[index]
    if built_with != model:
        raise ValueError("index and question use different models")
    return nearest(guides, cases[question][1][model])

def passed(index):
    model = indexes[index][0]
    return {q for q in cases if search(index, model, q) == cases[q][0]}

def ready(index):
    return "lily" in passed(index) and len(passed(index)) > len(passed("old"))

for name in indexes:
    print(name, len(passed(name)), "of 5, lily", "lily" in passed(name))
mixed = sum(nearest(indexes["old"][1], v["m2"]) == g for g, v in cases.values())
print("mixed models", mixed, "of 5")

alias = "new2" if ready("new2") else "old"
assert alias == "new2" and not ready("new1")
alias = "old"  # roll back
assert search(alias, indexes[alias][0], "lily") == "E"
try:
    search("old", "m2", "lily")
    raise AssertionError("mismatch was accepted")
except ValueError as error:
    print("refused:", error)
```
```text
old 3 of 5, lily True
new1 4 of 5, lily False
new2 5 of 5, lily True
mixed models 0 of 5
refused: index and question use different models
```

</details>

## Field case

### The way back leads to last Monday

A water utility moves its public help search to a new model on Monday at 09:00. It stops writing to the old index at the same moment but keeps it “in case we need it”.

On Wednesday at 14:00 callers report that search ignores street names. The support lead asks for an immediate rollback. Read this fictional change log first.

| Change since Monday 09:00 | Count | Present in old index |
| --- | --- | --- |
| Pages edited | 33 | No, still the earlier text |
| New pages | 4 | No |
| Pages withdrawn | 6 | Yes, still searchable |

One withdrawn page tells a neighborhood its water is safe without boiling. That advice ended on Tuesday. Moving the alias back now would restore that page.

The old index is missing 43 changes. First send new changes to both indexes again, so the gap stops growing. If replaying each missed change takes about two seconds, the gap closes in 86 seconds. Replay them in order, confirm that the withdrawn pages are gone, then switch the alias and the question model together. Two more minutes of poor street search is the smaller risk.

**The next migration.** The utility wants to retire the old index as soon as possible because it doubles storage. The manager offers 24 hours. Complaints about search usually take up to three days to reach the team. What do you propose?

<details>
<summary>Choose how long to keep the way back</summary>

Keep writing to both indexes for longer than problems take to surface. Here that means at least three days, plus time to decide. If storage is truly too expensive, agree in writing that after 24 hours the return is a rebuild, and give its measured duration.

</details>

## Practice

### 1. Quick check

A new model gives vectors of the same length as the old one. A developer suggests encoding only new guides with it and leaving existing guides alone. What goes wrong?

<details>
<summary>Check your reasoning</summary>

Equal length lets the database accept both, but the numbers have different meanings. A question from either model compares sensibly with only part of the index, and no error shows it.

</details>

### 2. Find another regression in ten minutes

1. In a scratch copy, change guide D in `first` from 60 to 40. Predict whether any answer changes before you run anything.
2. Print `passed("new2")` and compare its size with the old index. Would `ready` still approve the switch?
3. Move guide D to 5 instead and run it again. Decide whether the rule is strict enough.

<details>
<summary>Check your work</summary>

The paw question sits at 62. Guide D at 40 is 22 away and guide B at 100 is 38 away, so D still wins. The rabbit question at 25 stays with C, which is 5 away. Nothing changes and all 5 pass.

With D at 5, the paw question is 57 from D, 42 from C and 38 from B, so it returns the vaccine guide. The score is 4 of 5 with lily correct, and `ready` approves. The old index also missed paw, so this is no worse than today, but nurses still see the wrong guide for a wound. Adding paw to the must-pass list would block the switch. The clinical lead should agree which questions belong there.

</details>

## Quiz

1. A new index scores 91% on labeled questions and the old one scores 88%. A question marked must pass fails only on the new index. What should you do?
   - A. Switch now, because the average improved and one failure proves little.
   - B. Hold the switch, find the cause and rebuild before testing again.
   - C. Remove the question, because it disagrees with the average.

2. Two models produce vectors of the same length. You move the alias to the new index but the application still encodes questions with the old model. What is the most dangerous outcome?
   - A. Results look normal but are wrong, and no error appears.
   - B. The alias rejects the request and points back to the old index.
   - C. Search slows down until the application learns the new numbers.

3. When should changes start going to both indexes?
   - A. After readers have moved to the new index.
   - B. After the backfill has finished and passed its checks.
   - C. Before the backfill of existing documents begins.

<details>
<summary>Answers and explanations</summary>

1. **B** — The critical question was agreed in advance. An average cannot offset it.
2. **A** — The vector lengths match, so the comparison still runs. Store the model name with the index and refuse a mismatch.
3. **C** — Otherwise edits made during the backfill reach only the old index and the new one starts out stale.

</details>

## Interview

**Two minutes.** Search quality fell after a model change. How do you decide whether to go back? Score one point for each item.

- Check that questions and passages use the same model.
- Ask which changes the old index has missed.
- Name the labeled questions that decide the outcome.

## Handoff

Give the search owner the labeled questions, the must-pass list, the alias command in both directions and the date the old index retires. Clear saved answers when the index changes, because old answers can outlive the switch.

## Sources

- [Qdrant model migration tutorial](https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/) covers double writes, backfilling without overwriting, deletions during a backfill, labeled comparison, the alias switch and why rollback loses changes once double writes stop.
- [Elasticsearch aliases](https://www.elastic.co/docs/manage-data/data-store/aliases) documents swapping an alias in one atomic operation, so it never points to both targets at once. It also shows how to make the whole request fail if the old alias is missing.

---

[← Natural language to SQL](../RET-06/README.md) · [Search and retrieval](../../topics/RET.md) · [Choose another topic →](../../README.md#learn-by-topic)
