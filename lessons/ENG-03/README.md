# ENG-03 · Collections, algorithms and complexity

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 3 of 8

**45 minutes** · Basic · Builds on [ENG-02](../ENG-02/README.md)

**Goal.** Rank the busiest queues for each account and prove the result stays the same when the order of events changes.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is your second Python lesson. It uses lists and dictionaries with Python 3.10 or later, offline. The input has already passed the validation you built in ENG-02. All accounts, queues and numbers here are fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Read a short Python program that has a function, a loop, a list and a dictionary. The table [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02 explains each of them.
- Run a Python file from a terminal, as in the [worked example in ENG-01](../ENG-01/README.md#worked-example). On Windows, type `py -3` in place of `python3`.
- Compare negative numbers. −2 is smaller than −1.
- Put words in alphabetical order.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **List.** An ordered collection that keeps every item you add, repeats included. Taught in [ENG-02](../ENG-02/README.md).
- **Dictionary.** A Python value that stores named items. You look up an item by its name, called a key. Taught in [ENG-02](../ENG-02/README.md).
- **Counter.** A dictionary made for counting. Each key is a thing you saw and its value is how many times you saw it. New in this lesson.
- **Tuple.** A small fixed group of values written in parentheses, such as `(-2, "lift")`. Python compares two tuples item by item from the left. New in this lesson.
- **Sort key.** The value a sort compares in place of the item itself. You choose it to say what “first” means. New in this lesson.
- **Tie rule.** The agreed way to order two items that have the same count, such as alphabetically by name. New in this lesson.
- **Heap.** A structure that always knows its smallest item, which makes it cheap to keep only the best few of many. New in this lesson.
- **Big O.** A short way to say how work or memory grows as the input grows. O(n) means that doubling the input roughly doubles the work. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. A dictionary named row holds {"id": "8"}. What do row["id"] and row.get("at") give you?</summary>

`row["id"]` gives the string `"8"`. `row.get("at")` gives `None`, because the dictionary has no key named `at`. If that was unfamiliar, reread [The Python you need to read the example](../ENG-02/README.md#the-python-you-need-to-read-the-example) in ENG-02.

</details>

<details>
<summary>2. Put −1, −2 and 3 in order, smallest first. Then put desk, mail and gate in alphabetical order.</summary>

−2, −1, 3. On a number line, −2 sits to the left of −1, so it is smaller. Alphabetically the words run desk, gate, mail. This lesson sorts by a negative count first and a name second, so both orderings matter.

</details>

**Pick your path.** New to sorting and counting in code: read in order. Know what a sort key and a dictionary are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A library wants the two most borrowed books. Blue has nine loans, Amber seven and Green seven. Counting tells us Blue wins. It leaves two candidates for the second place. If the library agrees to sort ties alphabetically, Amber wins even when Green was scanned first.

The choice of what to count and how to break ties belongs in the report specification. The choice of how to compute it can change as data grows.

A **list** keeps one item per loan in order. A **dictionary** looks up a value by a key, such as a title. A **counter** is a dictionary designed for counting. Start with an empty counter and read Blue, Amber, Blue. The first Blue creates a count of one. The second Blue updates that same entry to two. Three events now occupy two entries. You can answer “how many?” from those counts, but you have lost the order of the loans.

| Collection | What it keeps | Good for | After reading Blue, Amber, Blue |
| --- | --- | --- | --- |
| List | Every item, in the order it arrived | Replaying events in sequence | `["Blue", "Amber", "Blue"]` |
| Dictionary | One value for each key | Looking something up by name | `{"Blue": "shelf 4", "Amber": "shelf 9"}` |
| Counter | One count for each key | Answering “how many?” | `Counter({"Blue": 2, "Amber": 1})` |

A customer cares because people act on a ranking. A supervisor moves staff to the top three queues. If the same day’s data gives a different top three each time the report runs, the supervisor stops trusting it, and you cannot tell them which answer was right.

## Scenario

Dispatch can staff only three queues per customer. Each incoming event counts as one unit of work. A previous report changed winners whenever two queues tied and the input file arrived in a different order.

The dispatch lead says: “Give me the three busiest queues for each account. I ran last week’s file twice and got two different lists. I need the same answer every time, and I need to know the rule when two queues are level.” You succeed when the report gives the same shortlist for the events in their original order and in reverse, and when you can state the tie rule in one sentence.

The events arrive as pairs of account and queue. There are six.

| Order | Account | Queue |
| --- | --- | --- |
| 1 | A | lift |
| 2 | A | gate |
| 3 | A | lift |
| 4 | A | desk |
| 5 | A | mail |
| 6 | B | mail |

### How it works

```mermaid
flowchart LR
    A[Events] --> B[Group by account]
    B --> C[Count per queue]
    C --> D[Rank within account]
    D --> E[Take three]
```

The diagram shows the four steps. Events are grouped by account. Inside each account, events are counted per queue. The queues are ranked within their account. The first three of each ranking are kept.

#### Step 1. Group by account and count per queue

A dictionary separates accounts. A counter per account turns repeated queue names into one count each. Watch account A’s counter grow as its five events are read.

| Event read | Account A’s counter afterward |
| --- | --- |
| lift | lift 1 |
| gate | lift 1, gate 1 |
| lift | lift 2, gate 1 |
| desk | lift 2, gate 1, desk 1 |
| mail | lift 2, gate 1, desk 1, mail 1 |

Five events became four entries. When all six events are read, the whole structure looks like this. The outer dictionary has one key per account, and each value is that account’s counter.

```python
{"A": Counter({"lift": 2, "gate": 1, "desk": 1, "mail": 1}),
 "B": Counter({"mail": 1})}
```

Account B’s mail event never touches account A’s mail count. Keeping accounts apart is the reason for the outer dictionary.

#### Step 2. Rank with a sort key

Sorting puts items in order, smallest first. A **sort key** tells the sort what to compare. Without one, Python would compare the queue names and ignore the counts.

Rank by **descending count, then ascending queue name**. That one line is the tie rule. A Python tuple compares its first field first, so using a negative count makes the busiest queue sort first. If the first fields are equal, Python compares the second fields. Assume lowercase queue codes.

| Queue | Count | Sort key | Position after sorting |
| --- | --- | --- | --- |
| lift | 2 | `(-2, "lift")` | 1 |
| gate | 1 | `(-1, "gate")` | 3 |
| desk | 1 | `(-1, "desk")` | 2 |
| mail | 1 | `(-1, "mail")` | 4 |

Lift comes first because −2 is smaller than −1. Desk, gate and mail all have −1, so their names decide, and desk comes before gate, which comes before mail.

The negative sign looks odd, so consider the alternative. You could sort on `(count, name)` and then reverse the whole result to put the largest count first. Reversing flips the names as well, and the tie would go to mail, gate, desk. Negating only the count turns the numbers around and leaves the names in alphabetical order.

#### Step 3. Keep the top few

Once the queues are sorted, taking the first three is one step. Sorting everything is wasteful when an account has thousands of queues and you want three.

Picture judges at a tryout who must name the best three of 500 runners. Lining up all 500 by time would be slow. The judges keep a whiteboard with three names instead. Each new runner is compared with the slowest name on the board. A faster runner replaces that name. A slower one is forgotten. At the end the board holds the best three.

A **heap** is the structure that makes “find the weakest on the board” fast. Python’s `heapq.nsmallest(3, items, key=rank)` runs the whiteboard method and returns the same result as sorting everything and keeping the first three.

```mermaid
flowchart TD
    A[Counts are ready] --> B{How many results do you need}
    B -->|Only one| C[Use min with the sort key]
    B -->|A few out of many| D[Use a heap with nsmallest]
    B -->|Most or all| E[Sort everything then slice]
```

The diagram is a choice between three tools. If you need one result, `min` with the sort key is enough. If you need a few out of many, use a heap through `nsmallest`. If you need most or all of the items in order, sort everything and slice. Python’s own `nsmallest` makes the first and third choices for you when it can.

#### Step 4. Describe the cost with Big O

**Big O** describes how work or memory grows with input size. It ignores the speed of your machine and asks one question: if the input doubles, what happens to the work?

| Name | Written | If the input doubles | Where it appears in this lesson |
| --- | --- | --- | --- |
| Constant | O(1) | The work stays the same | Looking up one key in a dictionary |
| Linear | O(n) | The work doubles | Reading n events once to count them |
| n log n | O(n log n) | The work a little more than doubles | Sorting n items |
| Quadratic | O(n²) | The work becomes four times as large | For every event, scanning a list of everything seen so far |

The symbol `n` is the number of events, `q` is the number of distinct queues in one account and `k` is the requested number of results. A dictionary finds a key in constant time in normal use, and that is why a counter can process each event in one step.

The chart below compares full sorting with a heap for picking the top three. The numbers are estimates from the formulas q × log₂ q and q × log₂ 3. Nobody measured them.

```mermaid
xychart-beta
    title "Estimated steps to pick the top three queues"
    x-axis "Distinct queues in one account" [100, 200, 400, 800, 1600]
    y-axis "Estimated comparison steps" 0 --> 18000
    line "Full sort" [664, 1529, 3458, 7715, 17030]
    line "Heap" [158, 317, 634, 1268, 2536]
```

The chart has two lines. The upper line is a full sort, which climbs from about 664 steps at 100 queues to about 17,030 at 1,600. The lower line is the heap, which climbs from about 158 to about 2,536. Both grow as queues are added. The gap widens because the sort’s cost depends on how many queues there are, while the heap’s extra factor depends only on the three places on the whiteboard.

At 100 queues the difference is a few hundred steps, which no person would notice. Choose the simple sort until the numbers say otherwise.

#### The new Python in this example

ENG-02 explained functions, loops, lists, dictionaries and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `from collections import Counter, defaultdict` | Load two ready-made kinds of dictionary |
| `"lift gate lift desk mail".split()` | Cut the text at each space, giving a list of five words |
| `[("A", q) for q in ...]` | Build a list with one tuple `("A", queue)` for each word |
| `events += [("B", "mail")]` | Add one more event to the end of the list |
| `defaultdict(Counter)` | A dictionary that creates an empty counter the first time you use a new key |
| `for account, queue in rows:` | Each row is a pair. This names its two parts as the loop reads it |
| `counts[account][queue] += 1` | Find the account’s counter, then add one to that queue’s count. A counter starts every new key at zero |
| `def rank(item):` inside `report` | A small function defined inside another. Only `report` uses it |
| `queue, count = item` | Split a pair into its two parts and name them |
| `return -count, queue` | Hand back the sort key as a tuple |
| `result = {}` and `result[account] = ...` | Create an empty dictionary, then store a value under the key `account` |
| `if use_heap:` and `else:` | Run the first block when `use_heap` is `True` and the second when it is `False` |
| `queues.items()` | The counter’s contents as pairs of queue and count |
| `sorted(pairs, key=rank)[:k]` | Sort the pairs by their keys, then keep the first `k` |
| `nsmallest(k, pairs, key=rank)` | Keep the `k` pairs with the smallest keys, using a heap |
| `reversed(events)` | The same events read from last to first |

## Worked example

Account A sends five events in order, for lift, gate, lift, desk and mail. Account B sends one mail event.

1. Count separately. A has two lift events and one each for gate, desk and mail. B has one mail event.
2. Rank by count, then alphabetically for ties. Lift wins first place for A. Desk and gate take the two remaining places ahead of mail.
3. Repeat with the events reversed. A still gets lift, desk and gate. B still gets mail.

The first implementation sorts all counts. The second uses a **heap**, a structure that can keep just the best few entries during selection. Both must produce those same shortlists.

Write out two of A’s ranking keys. Lift gets `(-2, "lift")` and desk gets `(-1, "desk")`. The first number decides this comparison because −2 is smaller than −1. Comparing desk and gate reaches the second part of the key because both have −1. Here desk wins alphabetically. Reversing an ordinary sort on `(count, name)` would reverse the names too.

Now follow the heap through account A’s four counts, with three places on the whiteboard.

| Entry considered | Its key | Whiteboard afterward, best first |
| --- | --- | --- |
| lift 2 | `(-2, "lift")` | lift |
| gate 1 | `(-1, "gate")` | lift, gate |
| desk 1 | `(-1, "desk")` | lift, desk, gate |
| mail 1 | `(-1, "mail")` | lift, desk, gate. Mail’s key is larger than gate’s, the weakest on the board, so mail is dropped |

The whiteboard ends with lift, desk and gate, the same three the full sort put first.

Reversing the events changes the order in which the counters are filled. It does not change any count. The keys depend only on counts and names, so the ranking cannot change. That is the proof the dispatch lead asked for, and the second `assert` in the program checks it.

The program prints one line: the shortlist for each account. Before that line it runs three checks. The sorted version matches the expected answer. The heap version, fed the events in reverse, matches the same answer. An empty input gives an empty report.

To try a variation, expand the example, save the Python block as `demo.py` in an empty scratch directory and run `python3 demo.py` there. On Windows, run `py -3 demo.py`.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-03`. On Windows, run `py -3 tools/example.py ENG-03`.

<!-- run-example -->
```python
from collections import Counter, defaultdict
from heapq import nsmallest

events = [("A", q) for q in "lift gate lift desk mail".split()]
events += [("B", "mail")]

def report(rows, k, use_heap):
    counts = defaultdict(Counter)
    for account, queue in rows:
        counts[account][queue] += 1

    def rank(item):
        queue, count = item
        return -count, queue

    result = {}
    for account, queues in counts.items():
        if use_heap:
            result[account] = nsmallest(k, queues.items(), key=rank)
        else:
            result[account] = sorted(queues.items(), key=rank)[:k]
    return result

expected = {"A": [("lift", 2), ("desk", 1), ("gate", 1)], "B": [("mail", 1)]}
assert report(events, 3, False) == expected
assert report(reversed(events), 3, True) == expected
assert report([], 3, True) == {}
print(report(events, 3, True))
```

```text
{'A': [('lift', 2), ('desk', 1), ('gate', 1)], 'B': [('mail', 1)]}
```

</details>

For one account with `n` events and `q` queues, counting costs expected O(n) time and O(q) memory. Sorting takes O(q log q) time. A heap with small fixed `k` uses O(q log k) selection time for `k ≥ 2` and O(k) extra entries. Both retain the counters.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Sorting on `(count, name)` with `reverse=True` | The counts come out largest first, and tied names come out in reverse alphabetical order | Negate the count in the key and sort ascending |
| Ranking by count alone | Tied queues keep whatever order the input gave them, so the shortlist changes when the file is reordered | Put the tie rule in the key, and test with the events reversed |
| Using one counter for all accounts | Account B’s mail event raises account A’s mail count | Keep one counter per account inside a dictionary |
| Counting by searching a list for each event | The work grows with the square of the input and a large file takes minutes | Use a counter, which finds each key in one step |
| Padding a short list from another account | A supervisor sees queues that belong to a different customer | Return fewer than `k` results when an account has fewer than `k` queues |

## Field case

### Combining two shifts changes the winner

A team wants the single busiest queue across the day. Both shifts count events independently for the same customer. Sending only each shift’s winner would cut the size of the handoff. Will it give the right answer?

| Queue | Morning | Evening | Daily count |
| --- | ---: | ---: | ---: |
| Gate | 11 | 1 | 12 |
| Lift | 10 | 10 | 20 |
| Desk | 1 | 12 | 13 |

The morning winner is Gate and the evening winner is Desk. Lift never appears in either shortlist, yet it accounts for 20 of 45 events. No tie rule can recover an omitted candidate.

Ask the two shifts to send a count for each queue. Sum matching keys across shifts before ranking. Check that the morning total of 22 plus the evening total of 23 equals the sum of the merged counts. This check can catch a missing batch, though it cannot prove every event went to the correct queue.

For a million events spread across 50 queues, sending 50 counts per shift still saves substantial transfer. A heap helps select winners after all contributions arrive.

**Change the workload.** Each queue now belongs to exactly one shift for the entire day. Is one winner per shift sufficient?

<details>
<summary>Test the new assumption</summary>

Yes, for one daily winner using the same tie rule everywhere. Each local count is now a complete daily count. A queue beaten within its shift already has a competitor ahead of it in the daily ranking.

</details>

## Practice

### 1. Basic · Fewer queues than places

If B has only one queue and the report asks for three, which queues should B’s supervisor see?

<details>
<summary>Check your answer</summary>

Only B’s mail queue qualifies. Three is the maximum for each account. Filling empty slots from A would mix customers’ work.

</details>

### 2. Intermediate · Test both ranking methods under a tie

Allow 6 minutes.

1. Add `events.append(("A", "mail"))` below the existing B event. Count each queue on paper and write the new top three in order.
2. Update A’s list in `expected` and run the script. Both assertions use that same expected ranking.
3. Change `return -count, queue` to `return -count`. Above the assertions, add `print(report(events, 3, False))` and `print(report(reversed(events), 3, True))`, then run again. The first assertion now stops the program, which is what a missing tie rule should do. Compare all three positions in the two printed reports. Restore the tie rule.

<details>
<summary>Check your work</summary>

A gets lift 2, mail 2, desk 1. B stays unchanged. Without a tie rule, first appearance can decide which one-event queue wins. Compare both input orders. For A the forward order becomes lift, mail, gate. The reversed input produces mail, lift, desk. Comparing just the counts can hide this difference.

</details>

### 3. Advanced · Merge three shifts and put a price on a slow count

Allow 45 to 60 minutes. Use only the Python standard library.

Three shifts each send a summary: a dictionary from an account and queue pair to a count. The night shift’s software writes queue codes carelessly, so `Gate` and `lift ` with a trailing space appear beside `gate` and `lift`. Copy this data into a new file.

```python
MORNING = {("A", "gate"): 11, ("A", "lift"): 10, ("A", "desk"): 1,
           ("B", "mail"): 4, ("B", "dock"): 4}
EVENING = {("A", "Gate"): 1, ("A", "lift "): 10, ("A", "desk"): 12,
           ("B", "mail"): 1, ("B", "yard"): 5}
NIGHT = {("A", "lift"): 2, ("B", "dock"): 1, ("B", "bay"): 5, ("C", "gate"): 3}
```

Build these six parts.

1. **Merge.** Write `merge(shifts)`. It adds the counts for each account and queue across all shifts. Trim spaces and lowercase each queue code before adding.
2. **Rank.** Write `top(daily, k=3)`. It returns the top `k` queues for each account using this lesson’s tie rule, with the accounts in alphabetical order.
3. **Reconcile.** Print the number of events the shifts sent and the number in the merged counts. Stop with an error if they differ.
4. **Test the shortcut.** Suppose each shift sent only its busiest queue for account A. Merge those three entries and print the winner beside the winner from the full counts.
5. **Prove that order does not matter.** Shuffle the order of the shifts and the order of the entries inside each shift 100 times, using `random.Random(7)` so the run is repeatable. The report must be identical every time.
6. **Price a slow count.** Generate 200,000 queue names drawn at random from 2,000 possible names. Count them twice: once with `Counter`, and once with a list of `[name, count]` pairs that you search from the start for every event. Check that the two results agree and print both times.

Hand in the program, its output and two sentences: why the shifts must send counts, and at what size the slow count would stop being acceptable to a person waiting for the report.

You need a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `for (account, queue), count in shift.items():` | Each key is itself a pair, so this names three values as the loop runs |
| `sum(shift.values())` | Add up all the counts in a dictionary |
| `min(own, key=lambda key: ...)` | The key of `own` with the smallest sort key. A `lambda` is a small function written on one line without a name |
| `rng = Random(7)` | A generator of random choices that gives the same choices on every run. Load it with `from random import Random` |
| `rng.shuffle(items)` and `rng.sample(shifts, 3)` | Shuffle a list in place, or return three items of a list in random order |
| `rng.randrange(2000)` | A random whole number from 0 to 1,999 |
| `f"q{number:04d}"` | The text `q` followed by the number, padded with zeros to four digits |
| `perf_counter()` | A stopwatch reading in seconds. Take one before and one after, then subtract. Load it with `from time import perf_counter` |

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and 3.14. Put it below the data. In the slow count, `break` leaves the inner loop when the name is found, and the `else` under that `for` runs only when the loop finished without a `break`.

```python
from collections import Counter, defaultdict
from heapq import nsmallest
from random import Random
from time import perf_counter


def merge(shifts):
    """Add the shifts' counts per account and queue. Clean each queue code first."""
    daily = defaultdict(Counter)
    for shift in shifts:
        for (account, queue), count in shift.items():
            daily[account][queue.strip().lower()] += count
    return daily


def top(daily, k=3):
    def rank(item):
        queue, count = item
        return -count, queue

    return {account: nsmallest(k, queues.items(), key=rank)
            for account, queues in sorted(daily.items())}


shifts = [MORNING, EVENING, NIGHT]
daily = merge(shifts)
report = top(daily)
for account, queues in report.items():
    print(account, queues)

sent = sum(sum(shift.values()) for shift in shifts)
merged = sum(sum(queues.values()) for queues in daily.values())
print("events sent", sent, "events merged", merged)
assert sent == merged


# The shortcut from the field case: each shift sends only its busiest queue for account A.
def winner_only(shift, account):
    own = {key: count for key, count in shift.items() if key[0] == account}
    best = min(own, key=lambda key: (-own[key], key[1]))
    return {best: own[best]}


shortcut = top(merge(winner_only(shift, "A") for shift in shifts), 1)["A"]
print("winners only", shortcut, "| full counts", report["A"][:1])

# Order must not matter: shuffle the shifts and the entries inside each one.
rng = Random(7)
for _ in range(100):
    mixed = []
    for shift in rng.sample(shifts, len(shifts)):
        items = list(shift.items())
        rng.shuffle(items)
        mixed.append(dict(items))
    assert top(merge(mixed)) == report
print("100 shuffles gave the same report")

# Scale: count 200,000 events over 2,000 queues in two ways.
events = [f"q{rng.randrange(2000):04d}" for _ in range(200_000)]
start = perf_counter()
fast = Counter(events)
fast_seconds = perf_counter() - start
start = perf_counter()
pairs = []                       # a list of [queue, count] pairs, scanned every time
for queue in events:
    for pair in pairs:
        if pair[0] == queue:
            pair[1] += 1
            break
    else:
        pairs.append([queue, 1])
slow_seconds = perf_counter() - start
assert dict(pairs) == fast
print(f"dictionary {fast_seconds:.3f} s, list scan {slow_seconds:.3f} s, "
      f"about {slow_seconds / fast_seconds:.0f} times slower")
```

```text
A [('lift', 22), ('desk', 13), ('gate', 12)]
B [('bay', 5), ('dock', 5), ('mail', 5)]
C [('gate', 3)]
events sent 70 events merged 70
winners only [('desk', 12)] | full counts [('lift', 22)]
100 shuffles gave the same report
dictionary 0.007 s, list scan 6.041 s, about 855 times slower
```

A correct result has these features.

- **Account A.** Lift has 10 + 10 + 2 = 22, desk has 1 + 12 = 13 and gate has 11 + 1 = 12. If you print gate 11 and a separate `Gate` 1, the cleaning step is missing.
- **Account B.** Mail, dock, yard and bay all reach 5. The tie rule keeps bay, dock and mail and leaves yard out. This is the case to show the dispatch lead, because yard is as busy as the three that made the list.
- **Account C.** One queue, so one entry.
- **Totals.** The shifts sent 30 + 29 + 11 = 70 events and the merged counts hold 70.
- **The shortcut is wrong.** With winners only, account A’s busiest queue appears to be desk with 12. The full counts say lift with 22. Lift was never the busiest queue in the morning or the evening, so those shifts did not send it.
- **Shuffling changes nothing.** All 100 runs match. If one fails, a tie is being settled by input order somewhere.
- **The slow count agrees and costs far more.** Your times will differ from these. The gap should be large. Once all 2,000 names have been seen, each event scans about 1,000 pairs on average, so the list version makes roughly 200 million comparisons where the counter makes 200,000 updates.

A reviewer would ask two things. Where is the rule that says `Gate` and `gate` are the same queue, and who agreed it? And what should the report say when a tie cuts off a queue that is level with the third place? One honest answer is to print a note beside the list.

</details>

## Quiz

1. North reports gate 9 and lift 8. South reports desk 10 and lift 8 for the same account. Which daily winner should dispatch see?
   - A. Desk with 10, the largest single report
   - B. Gate with 9, the first local winner
   - C. Lift with 16, after grouping matching queue names

2. Why can `nsmallest` find the busiest queues here?
   - A. It uses the last field of the ranking key first
   - B. A larger count produces a smaller negative number
   - C. It switches to descending order for tuples

3. What extra memory is still needed when the result contains only three queues?
   - A. Only three independent counters per account
   - B. One copy of every raw input row
   - C. A counter for every distinct queue in each account

<details>
<summary>Answers and explanations</summary>

1. **C** — Both shifts contribute to Lift. Choosing a winner before adding the contributions drops the busiest queue.
2. **B** — A count of 8 maps to −8, which sorts before −3.
3. **C** — The heap limits selection space, while the exact counts here are built first for every queue.

</details>

## Interview

Take three minutes. Score one point each for explaining account separation, naming a deterministic tie rule and choosing a full sort when nearly every queue must be returned.

## Handoff

“Dispatch gets a repeatable shortlist. The lead should confirm that event volume reflects workload before allocating shifts.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson counted six events in a Python loop. On a real project the same four steps run somewhere else and at a different size.

| | In this lesson | On a real project |
| --- | --- | --- |
| Where the counting runs | A Python loop | Usually inside the database, close to the data |
| Volume | Six events | Millions a day, still arriving while you count |
| Distinct keys | Four queues | Sometimes millions, so memory per key decides the design |
| Tie rule | A line of code | A sentence in the report specification, agreed by the person who staffs from it |
| Proof of repeatability | One reversed input | Automated tests with shuffled input and reconciled totals |

**The database version.** SQL groups and counts with `GROUP BY` and ranks inside each account with a window function. This query gives the lesson’s report. It was run on the six events with SQLite, through Python’s built-in `sqlite3` module.

```sql
SELECT account, queue, n FROM (
  SELECT account, queue, COUNT(*) AS n,
         ROW_NUMBER() OVER (PARTITION BY account
                            ORDER BY COUNT(*) DESC, queue) AS place
  FROM events GROUP BY account, queue)
WHERE place <= 3 ORDER BY account, place;
```

It returns lift 2, desk 1 and gate 1 for account A and mail 1 for account B. The tie rule is the `ORDER BY COUNT(*) DESC, queue` inside the window. Leave `queue` out and the database is free to return tied rows in any order. [DAT-02](../DAT-02/README.md) teaches grouping and [DAT-04](../DAT-04/README.md) teaches window functions and deterministic ties.

**Python details that cause the scenario’s bug.**

- `Counter.most_common(3)` looks like the whole lesson in one call. The [collections documentation](https://docs.python.org/3/library/collections.html) says elements with equal counts are ordered by which was encountered first. That makes the result depend on input order, which is the fault the dispatch lead reported.
- Python’s sorts are stable. The [Sorting Techniques guide](https://docs.python.org/3/howto/sorting.html) explains that records with equal keys keep their original order. A key without a tie rule therefore passes input order straight through.
- Dictionaries keep insertion order, a guarantee since Python 3.7. A report built by looping over a dictionary lists accounts in the order they first appeared, unless you sort them.

**When exact counts do not fit.** A counter holds one entry per distinct key. For a stream with millions of distinct keys, teams use approximate structures. Redis, a widely used in-memory data store, offers a [Top-K type](https://redis.io/docs/latest/develop/data-types/probabilistic/top-k/) that its documentation describes as a probabilistic data structure for finding the most frequent items in a data stream. The answer is an estimate, and the report has to say so.

**Team habits that prevent surprises.**

- Write the tie rule and the counting unit into the report’s specification before writing code.
- Test with shuffled input. It is the cheapest way to catch a hidden dependence on order.
- Combine counts from separate sources. Never combine their winners.
- Reconcile totals at every merge.
- Measure before you optimize. A full sort of 50 queues is instant.

**Where this lesson’s version breaks.**

- **One event is not always one unit of work.** A jammed lift may take an hour and a mail query two minutes. Ask whether to count events or minutes.
- **Queue names drift.** `Gate`, `gate` and `gate 2` may or may not be the same queue. Someone must own that mapping.
- **Late events.** Yesterday’s ranking changes when a delayed batch arrives. [DAT-07](../DAT-07/README.md) covers backfills.
- **Skew.** One account with ten million events needs different handling from a thousand accounts with ten each.

### A real case

In February 2021 a player who goes by t0st published an investigation into why the online mode of the game Grand Theft Auto V took about six minutes to load. They sampled the running game with a profiler and found that a single processor thread was the bottleneck. The time was going into two pieces of ordinary code.

The game was reading a 10 megabyte JSON file that listed about 63,000 purchasable items. The first problem was the parser, which measured the length of the remaining text again for every value it read. The second problem is this lesson’s subject. After reading each item, the game checked whether it was already stored by comparing it with every item in an array, one by one. For 63,000 items that is (63,000² + 63,000) ÷ 2, about 1.98 billion checks. The items were unique, so every check was wasted. A hash map, the structure behind a Python dictionary, would have answered each lookup in one step.

They patched both problems in their own copy and measured again. Loading fell from about six minutes to one minute fifty seconds, an improvement of 69.4%. Their [write-up](https://nee.lv/2021/02/28/How-I-cut-GTA-Online-loading-times-by-70/) records each measurement. The game’s publisher, Rockstar Games, [confirmed the findings to PC Gamer](https://www.pcgamer.com/rockstar-thanks-gta-online-player-who-fixed-poor-load-times-official-update-coming/), released an official fix on 16 March 2021 and paid them 10,000 US dollars through its bug bounty program.

Take three things from it. Searching a list for every new item is quadratic, and quadratic code that is fine for a hundred items fails at tens of thousands. Nothing fails loudly when a list grows. The code keeps working and gets slower, so nobody looks. And the fix began with a measurement, which pointed at two functions out of a very large program.

### Project task

Build a ranking report for a fictional parcel company’s support desk and prove it is repeatable. Allow 60 to 90 minutes. You need Python and a text editor. The work prepares you for [CAP-01](../CAP-01/README.md), where a routing decision has to be defended with row counts.

1. **Build the basic version.** Write a script that generates 50,000 events with `random.Random(11)`. Each event has one of 20 accounts and one of 40 queue codes. Make a few queues much busier than the rest. Save the events to a CSV file, one per line, with no header line so that you can shuffle every line. Write a second script that reads the file and prints the top three queues for each account with this lesson’s tie rule.
   *Acceptance check:* shuffle the lines of the file and run the report again. The output is identical, character for character. The counts in the report for one account add up to no more than that account’s number of events.
2. **Extend it to shifts.** Split the file into four shift files. Produce a summary of counts for each shift, then merge the four summaries and rank. Print the number of events in the original file and the number in the merged counts, and stop with an error if they differ.
   *Acceptance check:* the merged report equals the report from step 1. The two totals match. Deleting one shift file makes the reconciliation fail loudly.
3. **Harden it.** Add tests with `assert` for an empty file, an account with one queue, and an account whose queues all tie. Time three ways of picking the top three on ten times the data: a full sort, `nsmallest`, and a count that searches a list. Write five lines on which you would ship and why, quoting your own timings. Commit everything with a `SETUP.md`.
   *Acceptance check:* a fresh clone runs the tests and the report with the commands in `SETUP.md`. In the test account whose queues all tie, some queues level with third place are cut off. Your note names one and says how the report tells the reader.

### Keep learning

- [Sorting Techniques](https://docs.python.org/3/howto/sorting.html) in the Python documentation. Read “Key Functions” and the section on sort stability. Short, with runnable examples. Suits a Basic reader.
- [collections.Counter](https://docs.python.org/3/library/collections.html) in the Python documentation. Read the examples of counting, adding counters together and `most_common`. Suits a Basic reader.
- [Algorithm Analysis](https://runestone.academy/ns/books/published/pythonds3/index.html), chapter 2 of Problem Solving with Algorithms and Data Structures using Python. A free online textbook. The chapter introduces Big O and then measures Python’s own lists and dictionaries. Suits a Basic or Intermediate reader.
- [How I cut GTA Online loading times by 70%](https://nee.lv/2021/02/28/How-I-cut-GTA-Online-loading-times-by-70/). The real case in full. Read it for the method: measure, find the hot spot, check the data structure. Suits an Intermediate reader.
- [heapq](https://docs.python.org/3/library/heapq.html) in the Python documentation. Read the notes under `nlargest` and `nsmallest` on when a sort is the better choice. Suits an Intermediate reader.
- [Introduction to Algorithms](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/), MIT course 6.006 from spring 2020, free on OpenCourseWare. A full university course on data structures and how to analyze them. Suits an Advanced reader.

## Sources

- [Python collections](https://github.com/python/cpython/blob/3.12/Doc/library/collections.rst) shows how Counter counts repeated values.
- [Python heapq](https://github.com/python/cpython/blob/3.12/Doc/library/heapq.rst#L122-L143) compares small selections with full sorting.
- [heapq source](https://github.com/python/cpython/blob/3.12/Lib/heapq.py) shows `nsmallest` using `min` for one result and `sorted` when the request covers the whole input.
- [Sorting Techniques](https://docs.python.org/3/howto/sorting.html) states that Python’s sorts are stable. [Built-in types](https://docs.python.org/3/builtins/stdtypes.html) records that dictionary order is insertion order from Python 3.7.
- [Design and History FAQ](https://docs.python.org/3/faq/design.html) explains that dictionaries are hash tables with constant-time lookup in normal use.
- [Redis Top-K](https://redis.io/docs/latest/develop/data-types/probabilistic/top-k/) documents the probabilistic structure for frequent items.
- [How I cut GTA Online loading times by 70%](https://nee.lv/2021/02/28/How-I-cut-GTA-Online-loading-times-by-70/) and [PC Gamer’s report](https://www.pcgamer.com/rockstar-thanks-gta-online-player-who-fixed-poor-load-times-official-update-coming/) give the figures and the publisher’s confirmation in the real case.

---

[← Python, files and data validation](../ENG-02/README.md) · [Software engineering](../../topics/ENG.md) · [Graphs, intervals and state →](../ENG-04/README.md)
