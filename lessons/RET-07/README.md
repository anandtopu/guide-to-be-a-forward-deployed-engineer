# RET-07 · Replacing an embedding model

[Home](../../README.md) / [Search and retrieval](../../topics/RET.md) / Lesson 7 of 7

**55 minutes** · Advanced · Builds on [RET-05](../RET-05/README.md), [RET-03](../RET-03/README.md)

**Goal.** Build a second index beside the first, compare both on labeled questions and switch readers with a tested way back.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Sooner or later someone will ask you to swap the model behind a search. This lesson does it without taking search offline and without losing the way back. Every clinic, guide and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). No real embedding model runs. The examples need Python 3.10 or later and no network.

**You should be able to**

- Explain how vector search compares a question with stored passages by direction. [RET-02](../RET-02/README.md#how-it-works) teaches this, and RET-03 builds on it.
- Work out recall for a question from a list of the pages it needs. [RET-03](../RET-03/README.md#how-it-works) teaches this in step 4.
- Say why a withdrawn page needs a deletion marker, and why every read is checked against the source. [RET-05](../RET-05/README.md#key-idea) and its field case teach both.
- Read a short Python program with functions, dictionaries and tuples. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains them. Other Python is explained here before you meet it.
- Subtract angles in degrees and pick the smallest difference. [Degrees](https://www.mathsisfun.com/geometry/degrees.html) at Math is Fun is enough.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Embedding model.** A model that turns a piece of text into a list of numbers, so that texts with similar meaning get similar numbers. Taught in [RET-02](../RET-02/README.md).
- **Vector.** An ordered list of numbers. You can picture it as an arrow. Taught in [RET-02](../RET-02/README.md).
- **Backfill.** Loading historical data again, or for the first time, after the live flow has started. Taught in [DAT-07](../DAT-07/README.md).
- **Double write.** Sending every change to both the old and the new index. New in this lesson.
- **Alias.** A stable name that points to one index and can be moved to another. New in this lesson.
- **Blue-green switch.** Running the old and new versions side by side, then moving all readers at once. New in this lesson.
- **Must-pass question.** A test question agreed in advance that the new version has to get right, whatever the average says. New in this lesson.
- **Rollback (release).** Returning a service to a behavior that is known to work. Taught in [OPS-04](../OPS-04/README.md).

**Ready check**

<details>
<summary>1. A question needs pages A and B. Search returns C, A and D as its top three. What is recall at three?</summary>

One of the two needed pages is there, so recall at three is 1/2. If you divided by three, reread step 4 under [How it works in RET-03](../RET-03/README.md#how-it-works). This lesson compares two indexes with the same measure.

</details>

<details>
<summary>2. A page is withdrawn, and the search index takes 45 seconds to remove it. What keeps readers from seeing it during those 45 seconds?</summary>

A read check. The service asks the authoritative record whether this version is still current before it shows the page. If you relied on the 45 seconds passing quickly, reread the [key idea in RET-05](../RET-05/README.md#key-idea). In this lesson two indexes have to be cleaned for every withdrawal.

</details>

**Pick your path.** New to index migrations: read in order. Know why two models cannot share an index: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

An **embedding model** turns text into a list of numbers. Search works by comparing the numbers for a question with the numbers for each passage. Two models give the same text different numbers, so a question from one model cannot be compared with passages from another unless their maker says the two are compatible.

Imagine two libraries with their own shelf codes. Code 210 means gardening in one and tax law in the other. Take a code from the first library to the second and you reach a real shelf with the wrong books. Nothing warns you.

So a new model means new numbers for every passage. You cannot translate the old ones. You need the original text of each passage, and you run all of it through the new model. That takes time, and people keep searching and editing while it happens.

Picture a shop that replaces its shelf codes. Closing for a week is not possible. Instead the owner sets up a second room with the new codes and copies the stock across. Every delivery during that time goes to both rooms. Before opening the second room she sends a few trusted customers in to find things. Then she turns the sign on the door. The old room stays stocked for a while, in case she has to turn the sign back.

| In the shop | In search |
| --- | --- |
| The second room | A new index, built with the new model |
| Copying the stock | The backfill |
| Deliveries to both rooms | Double writes |
| Trusted customers | Labeled questions |
| The sign on the door | The alias |
| Keeping the old room stocked | The way back |

A customer cares because a bad swap is silent. Search still answers, quickly and with confidence, and the answers are worse. The first sign is often a complaint days later.

## Scenario

Tomas looks after search for a group of veterinary clinics. The current model often misses casual wording such as “puppy jabs”. A newer model looks promising.

One question matters most. A cat that has chewed a lily needs urgent care, and the nurse must see the poisoning guide first. Search cannot go offline, and guides change every day.

The clinical lead tells him: "I would love it to understand how owners talk. But if the lily question ever stops working, I don’t care how clever the rest is." You succeed when the new index beats the old one on agreed questions, the lily question passes, nobody notices the switch and you have shown that you can go back.

### How it works

Keep the old index serving while you build the new one. This is often called a **blue-green** switch.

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

The diagram shows the states of a migration. It starts with the old index only. Changes then go to both. When the backfill is complete, the two are compared. A failed comparison leads back to fixing and rebuilding. A passed one makes the new index live. Readers stay on the old index until the checks pass, then move once. They can go back until the old index is retired. After that, going back means rebuilding it, or restoring a saved copy and replaying the missed changes.

#### Step 1. Send every change to both

Each new, edited or deleted guide updates the old and the new index. Start this before anything else. If you copied first and began double writes later, every change made during the copy would be missing from the new index.

#### Step 2. Backfill without undoing newer work

Encode the existing guides with the new model. Never overwrite a newer version. Keep a list of deletions and apply it again at the end, so the backfill cannot bring back a guide removed an hour ago.

Trace a small one. Three guides exist: A, B and C, all at version 1. At 09:00 the backfill reads all three texts into its queue. It writes one each hour.

| Time | What happens | New index, careless backfill | New index, careful backfill |
| --- | --- | --- | --- |
| 10:00 | Backfill writes A | A1 | A1 |
| 10:30 | B is edited. The double write saves B2 | A1, B2 | A1, B2 |
| 10:45 | C is withdrawn. The double write deletes it | A1, B2 | A1, B2, marker for C |
| 11:00 | Backfill reaches B with the old text | A1, **B1** | A1, B2, marker for C |
| 12:00 | Backfill reaches C with the old text | A1, B1, **C1** | A1, B2, marker for C |

The careless version ends with an old text and a withdrawn guide. Both came from the queue, which was read at 09:00. The careful version compares versions before it writes and keeps a deletion marker for C, exactly as in RET-05. A marker does the same job as a list of deletions applied at the end.

```mermaid
sequenceDiagram
    participant E as Editor
    participant N as New index
    participant B as Backfill
    B->>B: Read texts of A, B and C at 09.00
    E->>N: Withdraw C at 10.45
    N-->>E: Marker saved for C
    B->>N: Write C version 1 at 12.00
    N-->>B: Refused, a newer marker is stored
```

The diagram follows guide C. The backfill has already read its text when an editor withdraws it. The new index saves a marker. When the backfill arrives with version 1, the marker is newer, so the write is refused.

#### Step 3. Compare on the same questions

Run the same labeled questions against both and read the individual failures. A labeled question is a question with the guide that a knowledgeable person says should come first. Encode each question with the model that built the index you are asking.

Write down the rule for switching **before** you see any result. Afterward it is too easy to argue that a failure does not count. A good rule has two parts: the new index must beat the old total, and every **must-pass** question must be right.

Then sort the questions into four groups.

| | New index right | New index wrong |
| --- | --- | --- |
| **Old index right** | No change | **Got worse. Read every one** |
| **Old index wrong** | Got better | Still wrong |

The average hides the top right box. Six better and five worse looks like progress by one, and five people have lost an answer they used to get.

#### Step 4. Switch once

Readers use a stable name, called an **alias**, that points to one index. Moving the alias does not change the model that encodes questions. Store the model name with each index. For every request, look up the alias once and use that index with its own model.

"Once" matters. Suppose a request looks up the alias, encodes the question with the old model, and then looks up the alias again to search. If the switch happens between the two lookups, an old-model question meets the new index. One lookup, kept for the whole request, removes that gap.

#### Step 5. Keep the way back

Continue updating the old index for an agreed period, confirm the old model stays available and rehearse the return. An index that stopped receiving changes is a photograph of the past. The [field case](#field-case) shows what that costs.

Clear or separate saved answers too. An answer cached before the switch came from the old index. RET-05 calls that a copy, and it needs invalidating like any other.

## Worked example

Five guides cover A tooth care, B vaccines, C rabbit diet, D wounds and E poisoning. Tomas writes one labeled question for each. A real comparison needs many more.

Each toy embedding is a single direction in degrees. The guide with the closest direction wins. Picture a compass: a question points at 88 degrees and a guide at 90, so they almost agree. All the directions here lie between 0 and 180, so you never have to count around the circle. Real embeddings have hundreds of numbers, but the idea of "closest direction" is the same.

Here are the directions. The two models place the same guides in different spots, just as the two libraries use code 210 for different shelves.

| Guide | Old model | New model, first build | Question | Old model | New model |
| --- | --- | --- | --- | --- | --- |
| A tooth care | 10 | 150 | tooth | 15 | 152 |
| B vaccines | 50 | 100 | jabs | 75 | 98 |
| C rabbit diet | 90 | 20 | rabbit | 88 | 25 |
| D wounds | 130 | 60 | paw | 105 | 62 |
| E poisoning | 170 | 125 | lily | 165 | 108 |

Before you read on, use the table to answer two questions. Which guide does the old index return for "jabs"? Which guide does the first new build return for "lily"?

1. **Test the old index.** "Jabs" sits at 75. It is 25 away from B and 15 away from C, so the rabbit diet wins, which is wrong. "Paw" at 105 is 15 from C and 25 from D, so it is wrong too. Tooth, rabbit and lily find the right guide. The score is 3 of 5.
2. **Test the first new build.** "Jabs" at 98 is 2 away from B. "Paw" at 62 is 2 away from D. Both are fixed, and the score is 4 of 5. Yet "lily" at 108 is 8 away from B and 17 away from E, so the nurse sees the vaccine guide.
3. **Stop there.** Before he saw any results, Tomas set the rule. The new index must beat the old total, and lily is marked **must pass**. A better total cannot excuse it.
4. **Find the cause.** The new import dropped the heading "Poisoning". He fixes the import and encodes the passage again. Guide E moves from 125 degrees to 112, close to the question at 108.
5. **Test the second build.** Lily is now 4 away from E and 8 away from B. All 5 pass, so he moves the alias.
6. **Check the way back.** With the alias on the old index and questions encoded by the old model, lily still finds E.

| Question | Old index | First new build | Second new build |
| --- | --- | --- | --- |
| tooth | right | right | right |
| jabs | wrong, C | right | right |
| rabbit | right | right | right |
| paw | wrong, C | right | right |
| lily, must pass | right | **wrong, B** | right |
| Total | 3 of 5 | 4 of 5 | 5 of 5 |

He also tries an easy mistake. New-model questions sent to the old index find 0 of 5, and nothing crashes. "Tooth" arrives at 152 degrees and lands 18 away from the poisoning guide. The search code therefore compares model names and refuses a mismatch.

These pieces of Python carry the example.

| Code | What it means |
| --- | --- |
| `min(guides, key=lambda g: abs(guides[g] - angle))` | The guide whose distance to the question is smallest. `lambda` is a small function without a name |
| `first \| {"E": 112}` | A copy of the dictionary `first` with E replaced |
| `built_with, guides = indexes[index]` | Each index stores its model’s name beside its data. This line unpacks the two |
| `{q for q in cases if search(...) == cases[q][0]}` | A set of the questions that found their right guide. `cases[q][0]` is the right guide and `cases[q][1]` holds the two directions |
| `sum(... == g for g, v in cases.values())` | Count the matches. Python counts a true test as 1 and a false one as 0 |
| `raise ValueError(...)` | Refuse, with a message. The `except` line at the end of the program catches the refusal and prints it |

The program prints the score of each index, the score with mixed models and the refusal.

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Encoding only new guides with the new model | Old and new numbers sit in one index, and part of it can never be found properly | Build a complete second index |
| Moving the alias and leaving the question model alone | Search returns confident nonsense with no error | Store the model name with the index and refuse a mismatch |
| Starting double writes after the backfill | Edits made during the copy are missing from the new index | Start double writes first |
| Judging by the average alone | The lily question breaks and the total still improves | Agree on must-pass questions and read every question that got worse |
| Stopping writes to the old index on switch day | Rolling back restores old text and withdrawn pages | Keep both current for longer than problems take to surface |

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

### 1. Basic · Spot a mixed index

A new model gives vectors of the same length as the old one. A developer suggests encoding only new guides with it and leaving existing guides alone. What goes wrong?

<details>
<summary>Check your reasoning</summary>

Equal length lets the database accept both, but the numbers have different meanings. A question from either model compares sensibly with only part of the index, and no error shows it.

</details>

### 2. Intermediate · Find another regression

Allow ten minutes.

1. In a scratch copy, change guide D in `first` from 60 to 40. Predict whether any answer changes before you run anything.
2. Print `passed("new2")` and compare its size with the old index. Would `ready` still approve the switch?
3. Move guide D to 5 instead and run it again. Decide whether the rule is strict enough.

<details>
<summary>Check your work</summary>

The paw question sits at 62. Guide D at 40 is 22 away and guide B at 100 is 38 away, so D still wins. The rabbit question at 25 stays with C, which is 5 away. Nothing changes and all 5 pass.

With D at 5, the paw question is 57 from D, 42 from C and 38 from B, so it returns the vaccine guide. The score is 4 of 5 with lily correct, and `ready` approves. The old index also missed paw, so this is no worse than today, but nurses still see the wrong guide for a wound. Adding paw to the must-pass list would block the switch. The clinical lead should agree which questions belong there.

</details>

### 3. Advanced · Migrate while the guides keep changing

Allow 60 minutes. Use only the Python standard library. This exercise joins the revisions of RET-05 to the comparison in this lesson.

The two toy models below count words from five groups, so a vector is five counts. The groups come in a different order in each model, and `m2` knows more of the words that owners use. Three changes arrive while the backfill runs.

```python
from math import hypot

# Guides at the start: ID -> (revision, text)
START = {
    "G1": (1, "brush the teeth of a dog each week"),
    "G2": (1, "vaccine plan for a young dog"),
    "G3": (1, "hay and diet for a rabbit"),
    "G4": (1, "clean a wound and change the bandage"),
    "G5": (1, "lily poison in a cat is urgent"),
    "G6": (1, "book a visit or cancel a visit"),
}
# Changes made while the backfill runs: tick -> (ID, revision, text or None)
CHANGES = {
    1: ("G4", 2, "clean a wound and change the bandage daily"),
    2: ("G6", 2, None),
    4: ("G7", 1, "booster vaccine for a rabbit"),
}
# Each toy model counts words from five groups. A vector is the five counts.
MODELS = {
    "m1": ["teeth brush", "vaccine", "rabbit hay diet", "wound bandage",
           "lily poison"],
    "m2": ["lily poison chewed plant", "rabbit hay diet bunny food",
           "teeth brush tooth", "wound bandage paw bleeding cut",
           "vaccine booster jabs puppy"],
}
LABELED = [
    ("rabbit food", {"G3"}), ("tooth brush", {"G1"}), ("puppy jabs", {"G2"}),
    ("paw is bleeding", {"G4"}), ("cat chewed a lily", {"G5"}),
    ("booster for my bunny", {"G7"}),
]
MUST_PASS = {"cat chewed a lily"}
```

Build these five parts.

1. **Encode and search.** Turn a text into its five counts. Rank guides by cosine similarity as in RET-02, skip any guide that scores 0 and refuse a question from the wrong model.
2. **Migrate carelessly.** Put `START` into the old index. Read `START` into a queue for the new one. At each tick from 1 to 5, first apply that tick’s change to both indexes, then backfill the next two guides from the queue. Write without comparing revisions, and delete withdrawn guides outright.
3. **Find the differences.** Write a function that compares an index with the source and lists every guide that is missing, extra or at the wrong revision. Then migrate again with a revision check and deletion markers.
4. **Decide.** Print how many of the six questions each index gets right at first place, and which it missed. Approve the switch only if there are no differences, every must-pass question is right and the total improved.
5. **Rehearse the way back.** After the switch, withdraw guide G3 in both indexes. Move back to the old index and check it against the source again.

Hand in the program, its output and one sentence that says how the careless run could have passed the question test.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data. RET-02 explains `hypot`, `zip` and sorting with `lambda`. Three more pieces may be new.

| Code | What it means |
| --- | --- |
| `sum(w in group.split() for w in words)` | Count the words of the text that belong to this group |
| `want.keys() \| have.keys()` | Every guide that is in the source, in the index or in both |
| `MUST_PASS <= after` | True when every must-pass question is in the set `after` |

```python
BATCH = 2


def encode(model, text):
    words = text.split()
    return [sum(w in group.split() for w in words) for group in MODELS[model]]


def new_index(model):
    return {"model": model, "rows": {}}  # ID -> (revision, vector or None)


def save(index, guide, rev, text):
    """Keep the newest revision. A withdrawn guide leaves a marker, None."""
    if rev > index["rows"].get(guide, (0, None))[0]:
        vector = None if text is None else encode(index["model"], text)
        index["rows"][guide] = (rev, vector)


def careless_save(index, guide, rev, text):
    if text is None:
        index["rows"].pop(guide, None)
    else:
        index["rows"][guide] = (rev, encode(index["model"], text))


def search(index, model, question, k=1):
    if model != index["model"]:
        raise ValueError("index and question use different models")
    q, scores = encode(model, question), {}
    for guide, (_, v) in index["rows"].items():
        dot = sum(a * b for a, b in zip(q, v or []))
        if dot:
            scores[guide] = dot / (hypot(*q) * hypot(*v))
    return sorted(scores, key=lambda g: (-scores[g], g))[:k]


def migrate(write):
    """Backfill the new index while changes keep arriving in both."""
    source = dict(START)
    old, new = new_index("m1"), new_index("m2")
    for guide, (rev, text) in START.items():
        save(old, guide, rev, text)
    queue = list(START.items())  # the backfill works from this earlier copy
    for tick in range(1, 6):
        if tick in CHANGES:
            guide, rev, text = CHANGES[tick]
            source[guide] = (rev, text)
            write(old, guide, rev, text)
            write(new, guide, rev, text)
        batch, queue = queue[:BATCH], queue[BATCH:]
        for guide, (rev, text) in batch:
            write(new, guide, rev, text)
    return source, old, new


def differences(index, source):
    """Guides whose live revision in the index is not the one in the source."""
    want = {g: rev for g, (rev, text) in source.items() if text is not None}
    have = {g: rev for g, (rev, v) in index["rows"].items() if v is not None}
    return sorted(g for g in want.keys() | have.keys() if want.get(g) != have.get(g))


def passed(index):
    return {q for q, right in LABELED
            if set(search(index, index["model"], q)) == right}


def ready(old, new, source):
    before, after = passed(old), passed(new)
    return (not differences(new, source) and MUST_PASS <= after
            and len(after) > len(before))


source, _, careless = migrate(careless_save)
print("careless backfill differs on", differences(careless, source))
source, old, new = migrate(save)
print("careful backfill differs on", differences(new, source))
for index in (old, new):
    print(index["model"], len(passed(index)), "of", len(LABELED),
          "missed", sorted({q for q, _ in LABELED} - passed(index)))

live = new if ready(old, new, source) else old
print("live model", live["model"])
for index in (old, new):  # a change after the switch still goes to both
    save(index, "G3", 2, None)
source["G3"] = (2, None)
live = old  # rehearse the way back
print("back on", live["model"], "differences", differences(live, source),
      "rabbit food ->", search(live, live["model"], "rabbit food"))
```

```text
careless backfill differs on ['G4', 'G6']
careful backfill differs on []
m1 3 of 6 missed ['booster for my bunny', 'paw is bleeding', 'puppy jabs']
m2 6 of 6 missed []
live model m2
back on m1 differences [] rabbit food -> ['G7']
```

A correct result has these features.

- **Careless run.** Two guides differ. G4 was edited at tick 1, and the backfill put the old text back at tick 2. G6 was withdrawn at tick 2, and the backfill added it again at tick 3. G7 arrived after the queue was read and is fine, because the double write carried it.
- **How it hides.** The old text of G4 still wins the paw question, and no labeled question asks about visits. A question test can pass on an index that holds a withdrawn page. You need both checks.
- **Comparison.** The old model misses the three questions in owners' words. The new one gets all six. A perfect score on six invented questions says that the plumbing works. It says nothing about a real model.
- **The way back.** The old index has no differences after the switch, because it kept receiving changes. "Rabbit food" now returns G7, the guide on rabbit vaccines, because G3 is withdrawn. That is the current truth, and the old index knows it.

Try one more thing. Save the withdrawal of G3 in the new index only, and watch the check on the old index report G3.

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

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**Do the sums before you promise a date.** Take a fictional collection of 500,000 passages and a model that returns 1,024 numbers per passage. Each number commonly takes 4 bytes.

| Question | Working | Answer |
| --- | --- | --- |
| How long is the backfill? | 500,000 passages ÷ 100 per second | 5,000 seconds, about 83 minutes |
| How much space do the new vectors need? | 500,000 × 1,024 × 4 bytes | About 2 GB, before the index around them |
| How long at 5 per second, if the provider limits you? | 500,000 ÷ 5 | 100,000 seconds, about 28 hours |

The rate is the number to measure first. It decides whether this is a lunch break or a weekend. A test run of a thousand passages gives you the rate and the cost.

**Search products support the switch.** The names differ and the idea is the same.

| Product | What it offers |
| --- | --- |
| Elasticsearch | [Aliases](https://www.elastic.co/docs/manage-data/data-store/aliases). Removing the old target and adding the new one happens in one operation |
| Qdrant | Aliases and a [migration tutorial](https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/). Its **named vectors** store several vectors for each passage. In recent versions, a collection built with them can hold both models' vectors, so no second collection is needed |
| Weaviate | [Collection aliases](https://docs.weaviate.io/weaviate/manage-collections/collection-aliases), described as a way to migrate without downtime |
| Milvus | [Aliases](https://milvus.io/docs/manage-aliases.md) that can be reassigned to another collection |

None of these aliases knows which model encodes your questions. That pairing stays your job.

**Public rankings are a starting point.** [MTEB](https://github.com/embeddings-benchmark/mteb) tests embedding models on many tasks and publishes a leaderboard. Its [2022 paper](https://arxiv.org/abs/2210.07316) found that no single model was best at every task. Use the board to choose two or three candidates. Then test them on the customer’s own questions.

```mermaid
flowchart TD
    A[New index complete] --> B{Matches the source}
    B -->|No| F[Fix and rebuild]
    B -->|Yes| C{Every must-pass question right}
    C -->|No| F
    C -->|Yes| D{Total beats the old index}
    D -->|No| K[Keep the old model]
    D -->|Yes| E{Speed and cost acceptable}
    E -->|No| K
    E -->|Yes| S[Switch and keep both current]
```

The diagram shows the order of checks before a switch. A new index that differs from the source, or fails a must-pass question, goes back to be fixed. One that does not beat the old total, or is too slow or expensive, is not adopted. "Keep the old model" is a respectable result, and it costs you only the second index. An index that passes all four goes live while both are kept current.

**Team habits that prevent surprises.**

- Keep the original text of every passage. Without it you cannot encode it again.
- Record the model name, its version and the text preparation with each index. A changed heading rule alters the vectors as surely as a new model does.
- Rebuild the index from scratch once a quarter, even with the same model. A team that has done it knows how long it takes.
- Watch the provider’s list of retired models, and put each date in the team calendar.
- After the switch, watch the share of searches with no click and the share of "not found" replies, split by index.

**Where this lesson’s version breaks.** A single direction cannot stand for a passage. Five questions cannot show a small improvement. A search that also matches words, as in RET-03, needs its fused result compared too, because fusion can hide or magnify what the new model changed. Any cutoff on the similarity score must be set again, since the new model’s scores have a different spread.

### A real case

Sometimes the date is chosen for you. On 6 July 2023 OpenAI [announced](https://openai.com/index/gpt-4-api-general-availability/) that it would shut down its first-generation embedding models on 4 January 2024. Sixteen models were on the list. Users of any of them had to move to a newer model. The company wrote that this newer model already handled 99.9% of its embedding traffic, and it offered to pay the cost of encoding content again.

That offer makes sense only because stored vectors cannot be converted. Anyone still on an old model had six months to run every passage through the new one, or lose the ability to encode a question for the index they had. An index whose model is gone is a room full of shelf codes that nobody can read.

On 25 December 2026 OpenAI’s [list of retired models](https://developers.openai.com/api/docs/deprecations) still showed those sixteen. The recommended replacement beside them had changed to a later model, so the first move may not be the last. On the same day Google’s guide made the compatibility point about two of its own models in plain words: the vectors of `gemini-embedding-001` and `gemini-embedding-2` are [incompatible](https://ai.google.dev/gemini-api/docs/embeddings), and an upgrade means encoding all existing data again.

Take two things from this. Keeping the old index is only half of a way back. The old model must still answer, so check its retirement date before you promise a rollback. And build the double write, the comparison and the alias as tools you keep, because you will use them again.

### Project task

Replace the ranking method behind a search of this guide’s own lessons. Allow 90 to 120 minutes. You need only Python and SQLite. The work prepares you for [CAP-02](../CAP-02/README.md), which compares two ways of finding answers.

Split every `lessons/*/README.md` at its `## ` headings, as in RET-02’s project task, and copy the passages into your own SQLite file. Work on the copy, so that you can edit and withdraw passages freely. Two methods stand in for two models. Both turn a passage into numbers, one per word, and rank by cosine similarity. Method one uses plain word counts. Method two gives each word a weight that is higher for rare words, `count × log(passages ÷ passages containing the word)`. Its table of weights is part of the model, so save the table with the index and reuse it for questions and later edits. Skip a word that is not in the table. This has a cost you can test: an edit made only of new words cannot be found until you rebuild the table.

1. **Build both indexes.** Store the method’s name with each index. Refuse a question encoded by the other method.
   *Acceptance check:* both indexes hold the same passage IDs, more than one thousand of them. A mismatched search raises an error, and a test proves it.
2. **Compare them.** Write 15 questions in your own words, each with the lesson that answers it. Mark two as must pass. Write down your switching rule. For each index, count the questions whose lesson appears in the top five, and list the questions that got better and those that got worse.
   *Acceptance check:* the two lists and the unchanged questions add up to 15, and your rule gives a clear yes or no. No particular score is expected. The lessons you are searching keep changing, so the same questions can score differently next month. In two trial runs in December 2026, with different questions, plain counts found 6 and 8 of 15 lessons and weighted counts found 12 and 11. If both methods score nearly the same, check that common words such as "the" really do get a low weight.
3. **Harden it.** Keep the alias as one row in a database table with both the index and the method name. Backfill the second index again while you edit one passage and withdraw another. Then run a reader in a second **thread**, a second line of work inside the same program, that looks up the alias row over and over while you switch it 40 times. [AGT-04](../AGT-04/README.md#practice) shows `threading.Thread`. Open a separate SQLite connection inside the thread, and pause for a hundredth of a second after each switch. Finally roll back after withdrawing one more passage.
   *Acceptance check:* after the backfill, the new index matches the source, with the edit present and the withdrawn passage absent. The reader sees both indexes, and never one paired with the wrong method. After the rollback, no withdrawn passage appears.

As a stretch, replace method two with a real embedding model by following the [Sentence Transformers quickstart](https://sbert.net/docs/quickstart.html). It needs an install and a model download. Your comparison, alias and tests should not need to change.

### Keep learning

- [Migrate to a new embedding model](https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/) from Qdrant. Read the blue-green option and the section on checking quality before you switch. It is the closest match to this lesson in a real product. Suits an Intermediate reader.
- [Aliases](https://www.elastic.co/docs/manage-data/data-store/aliases) in the Elasticsearch documentation. Read "Multiple actions" and the part on making the whole request fail together. Suits an Intermediate reader.
- [Embeddings](https://ai.google.dev/gemini-api/docs/embeddings) in Google’s Gemini documentation. Read the migration section for a provider’s own list of what changes between two models. Suits an Intermediate reader.
- [MTEB: Massive Text Embedding Benchmark](https://arxiv.org/abs/2210.07316). Read the introduction and the results to learn what a leaderboard score covers. Suits an Advanced reader.
- [MTEB on GitHub](https://github.com/embeddings-benchmark/mteb). A tool for running the same tests on a model yourself. Suits an Advanced reader.

## Sources

- [Qdrant model migration tutorial](https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/) covers double writes, backfilling without overwriting, deletions during a backfill, labeled comparison, the alias switch and why rollback loses changes once double writes stop.
- [Elasticsearch aliases](https://www.elastic.co/docs/manage-data/data-store/aliases) documents swapping an alias in one atomic operation, so it never points to both targets at once. It also shows how to make the whole request fail if the old alias is missing.
- [Weaviate collection aliases](https://docs.weaviate.io/weaviate/manage-collections/collection-aliases) and [Milvus aliases](https://milvus.io/docs/manage-aliases.md) support the product table.
- [OpenAI, 6 July 2023](https://openai.com/index/gpt-4-api-general-availability/) and the [OpenAI deprecations page](https://developers.openai.com/api/docs/deprecations) are the basis of the real case.
- [Gemini embeddings guide](https://ai.google.dev/gemini-api/docs/embeddings) states that two of Google’s models are incompatible and that existing data must be encoded again.
- [MTEB paper](https://arxiv.org/abs/2210.07316) reports that no single method led on every task.

---

[← Natural language to SQL](../RET-06/README.md) · [Search and retrieval](../../topics/RET.md) · [Choose another topic →](../../README.md#learn-by-topic)
