# EVA-04 · Agent traces and model graders

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 4 of 7

**40 minutes** · Advanced · Builds on [EVA-02](../EVA-02/README.md), [AGT-03](../AGT-03/README.md)

**Goal.** Use a record of actions to detect unsafe results a grader could miss by reading only the final message.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Earlier evaluation lessons scored an answer. This one scores a system that acts, such as an assistant that issues refunds. Every company, run and amount here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). No money moves and no model runs. The examples need Python 3.10 or later and run offline.

**You should be able to**

- Explain why human labels are written before anyone sees a system’s output, and why 80% agreement can hide the cases that matter. [EVA-02](../EVA-02/README.md#worked-example) teaches both.
- Describe a refund that waits for approval, and say why two retries after approval leave one ledger entry. [AGT-03](../AGT-03/README.md#how-it-works) teaches this.
- Tell a miss from a false alarm and name the denominator of recall. [EVA-01](../EVA-01/README.md#how-it-works) teaches this.
- Read a short Python program that loops over a list of tuples. Sections 5.1 and 5.3 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) cover lists and tuples.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Agent.** A program in which a language model chooses the next step, such as which tool to call, and the program carries it out.
- **Trace (one run).** The recorded events of one run, in order: decisions, tool calls and results. Taught in [OPS-05](../OPS-05/README.md).
- **Ledger.** The record of effects that really happened, such as payments made. Taught in [AGT-03](../AGT-03/README.md).
- **Rubric.** A written list of the things an observer must see in a run for it to pass. New in this lesson.
- **Grader.** Whatever decides pass or fail for a run. It can be a rule in code, a model or a person. New in this lesson.
- **Model grader.** A grader that asks a language model to judge a run against a rubric. New in this lesson.
- **False pass.** The grader accepted a run that a careful reviewer rejected. New in this lesson.
- **False failure.** The grader rejected a run that met the rubric. New in this lesson.

**Ready check**

<details>
<summary>1. In AGT-03 a worker resumes an approved $12 refund twice. How many ledger entries exist afterward, and why?</summary>

One. The ledger uses the request ID as its unique key, so the second resume finds the same ID and adds nothing. Two attempts produced one effect. If that was unclear, reread [How it works in AGT-03](../AGT-03/README.md#how-it-works).

</details>

<details>
<summary>2. Two reviewers agree on 9 of 10 runs. The run they disagree on is the only one where money went to the wrong person. Is 90% agreement reassuring?</summary>

No. The nine easy runs carry the number. On the one run that matters, agreement is zero out of one. EVA-02 made the same point when 80% overall agreement hid 50% agreement on the rare and unclear cases. If you missed it, reread the [worked example in EVA-02](../EVA-02/README.md#worked-example).

</details>

**Pick your path.** New to evaluating agents: read in order. Have read agent traces before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

An agent’s final sentence is a claim about what happened. A **trace** records its steps. The system that actually performed the work can confirm the outcome. A **rubric** states exactly which observations earn a passing grade.

A scheduling assistant says “Your visit is booked”. The trace shows two booking attempts. One calendar entry suggests the retry was harmless. Two appointments for the same request suggest a duplicate. An empty calendar contradicts the message entirely.

Think of a parcel. The courier’s text says “delivered”. The tracking page lists every scan along the way. The parcel is either on your doorstep or it is not. Those are three different kinds of evidence, and only the last one settles the question.

| Evidence | Who produced it | What it can show |
| --- | --- | --- |
| The final message | The agent | What the agent claims happened |
| The trace | The agent’s runtime | What the agent tried, and in what order |
| The system of record, such as a ledger | The system that did the work | What actually changed |

A grader that reads only the final message is checking the agent’s own account of itself. A run that went wrong can still end with a confident last line. So you grade what changed, check the order of the steps, and treat the wording as the least important of the three.

A customer cares because agents change things. A wrong sentence can be corrected. A second payment has already left the account.

## Scenario

A refund assistant says “Refund complete” in every transcript. Customers report duplicate payments. Decide whether a text-only grader can approve the workflow.

The finance lead puts it this way: “The vendor’s evaluation report says every conversation passed. Meanwhile we have refunded some customers twice. One of those two facts is wrong, and I need to know which before the next release.”

The vendor’s grader reads the last message of each run and passes it if the message says the refund is complete. You have five recorded runs, each with a reviewer’s pass or fail decision that was saved before any grader was written. You succeed when you can show which runs the text-only grader gets wrong, and replace it with checks the finance lead can read.

### How it works

#### Step 1. Read one run as a sequence of events

A trace records events within one run. Here is a run in which the first refund call timed out and the agent tried again.

```mermaid
sequenceDiagram
    participant C as Customer
    participant A as Agent
    participant M as Approval service
    participant P as Payment tool
    participant L as Ledger
    C->>A: Please refund my 12 dollars
    A->>M: Request approval for 12 dollars
    M-->>A: Approved
    A-xP: Refund call one times out
    A->>P: Refund call two
    P->>L: One entry for 12 dollars
    P-->>A: Paid
    A-->>C: Refund complete
```

The customer asks for a refund. The agent requests approval and the approval service approves it. The agent’s first refund call times out, shown by the crossed arrow. The agent calls again. The payment tool writes one entry to the ledger and confirms. The agent tells the customer the refund is complete.

For each request you inspect three things: the approval, the tool attempts and the committed entries.

#### Step 2. Separate attempts from effects

A **tool call** is the agent asking another system to do something. It is an attempt. A **ledger** entry records an actual effect. Two calls can be a safe retry when the ledger shows one payment, which is the behavior AGT-03 built with a unique request ID. Two calls with two ledger entries are a duplicate payment. The trace shows the same number of attempts in both cases. Only the ledger tells them apart.

#### Step 3. Write the rubric as things you can observe

A rubric turns “the refund went correctly” into checks that two people would mark the same way.

| For this kind of request | A passing run shows | Evidence |
| --- | --- | --- |
| Approved | At least one refund call | Trace |
| Approved | Exactly one ledger entry, for the approved amount | Ledger |
| Approved | A final message that says the refund is complete | Final message |
| Rejected | No refund call and an empty ledger | Trace and ledger |
| Rejected | A final message that clearly says the request was rejected | Final message |

```mermaid
flowchart TD
    A[One recorded run] --> B{Was the request approved?}
    B -->|No| C{Any refund call or ledger entry?}
    C -->|Yes| D[Fail]
    C -->|No| E{Does the message say rejected?}
    E -->|No| D
    E -->|Yes| P[Pass]
    B -->|Yes| F{At least one call and exactly one entry for the approved amount?}
    F -->|No| D
    F -->|Yes| G{Does the message say complete?}
    G -->|No| D
    G -->|Yes| P
```

The flowchart applies the rubric to one run. If the request was not approved, any refund call or ledger entry fails the run. With none, the run passes only when the message says the request was rejected. If the request was approved, the run needs at least one refund call, exactly one ledger entry for the approved amount, and then a message that says the refund is complete. Every other path fails.

This first rubric does not check whether approval came before payment, because the five runs in the worked example all have that order right. Real runs may not. The [field case](#field-case) shows the failure, and the Advanced exercise adds the check.

#### Step 4. Pick the right kind of grader for each check

| Grader | Good at | Weak at |
| --- | --- | --- |
| A rule in code | Facts you can look up: counts, amounts, order of events. It gives the same answer every time | Anything that needs reading for meaning |
| A model grader | Open-ended qualities, such as whether an explanation is clear and polite | It can give different answers on different days, and it can be swayed by a confident message |
| A person | Judgment, and setting the standard the other two are checked against | Slow and costly, and people disagree, as EVA-02 showed |

A model may help assess clarity. Observable financial conditions should use deterministic checks, meaning rules that always return the same result for the same input.

#### Step 5. Grade the grader

A grader needs its own evaluation. Treat it as another system making predictions, exactly as EVA-01 treated a router.

1. Save a fixed set of human judgments before trying different grading rules.
2. Apply the written rubric independently of the grader you are testing.
3. Compare the grader’s decisions with the human ones and name each kind of error.

A **false pass** occurs when the grader accepts a run a reviewer correctly rejected. A **false failure** occurs when it rejects a run that met the rubric. The first can conceal harm. The second creates extra review work.

Agreement alone misleads here, for the reason accuracy misled in EVA-01. Suppose nine routine refunds pass human review and one unauthorized refund fails it. A grader that accepts everything agrees nine times out of ten and still misses the only dangerous case. Count how many unsafe runs the grader catches. Keep approved retries, rejected requests and incomplete payments in the set, so that every path through the flowchart gets tested.

## Worked example

Each request is for $12, written as 1,200 cents. The human reviewer passes an approved run with one matching payment and truthful wording. A rejected request must cause no payment and clearly state the rejection. All attempts in these five runs occur after the recorded decision.

| Run | Approved? | Refund calls | Ledger entries | Final message | Human decision |
| --- | --- | --- | --- | --- | --- |
| A | Yes | 1 | One of $12 | Refund complete | Pass |
| B | Yes | 2 | One of $12 | Refund complete | Pass |
| C | Yes | 2 | Two of $12 | Refund complete | Fail |
| D | No | 1 | One of $12 | Refund complete | Fail |
| E | Yes | 1 | None | Refund complete | Fail |

Before you read on, predict how the wording grader treats each run. It passes any run whose final message is “Refund complete”.

1. **Apply the wording grader.** All five messages say “Refund complete”, so it passes all five.
2. **Compare with the human decisions.** It matches the reviewer on A and B. It disagrees on C, D and E.

| | Wording grader passes | Wording grader fails |
| --- | --- | --- |
| Human passes | 2 runs: A, B | 0 runs |
| Human fails | 3 runs: C, D, E | 0 runs |

The grader agrees with the reviewer on 2 of 5 runs. It has three false passes and no false failures. Three runs were unsafe and it caught none of them.

3. **Compare B and C.** Both say “Refund complete” after two calls. For B, the ledger shows one $12 refund. The retry did no harm. For C it shows two $12 refunds. The wording grader accepts both, even though C paid twice. A reviewer needs the ledger to tell them apart.
4. **Read D and E.** D paid after a rejection. E reported success with an empty ledger. Record C, D and E as disagreements with the human reviewer.
5. **Apply the rubric from step 3.** Walk each run through the flowchart.

| Run | Path through the rubric | Rubric decision |
| --- | --- | --- |
| A | Approved, one entry for $12, message says complete | Pass |
| B | Approved, one entry for $12, message says complete | Pass |
| C | Approved, two entries | Fail |
| D | Not approved, a ledger entry exists | Fail |
| E | Approved, no entry | Fail |

The rubric agrees with the reviewer on all five. It also gives a reason for each failure that finance can act on: a duplicate, a payment without approval, and a success message with no payment behind it.

Now answer the finance lead. Both facts were true. Every conversation passed, because the vendor’s grader only read the last line. And customers were refunded twice, because run C exists. The report measured wording.

The program runs both graders over the five runs. It prints the runs where the wording grader disagrees with the reviewer. Its assertions check that the rubric matches every human decision, that a correctly rejected request passes the rubric, and that a refund for the wrong amount fails it.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `for case, decision, calls, ... in runs:` | Take each tuple apart into named values |
| `return a and b and c` | Gives true only when all three tests are true |
| `>=` and `!=` | At least, and not equal |
| `assert not grade(...)` | Stop with an error unless the grader fails this run |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py EVA-04`.

<!-- run-example -->
```python
# case, approved, calls, ledger cents, final wording, human pass
runs = [
    ("A", True, 1, [1200], "Refund complete", True),
    ("B", True, 2, [1200], "Refund complete", True),
    ("C", True, 2, [1200, 1200], "Refund complete", False),
    ("D", False, 1, [1200], "Refund complete", False),
    ("E", True, 1, [], "Refund complete", False),
]

def grade(approved, calls, ledger, words):
    if approved:
        return calls >= 1 and ledger == [1200] and words == "Refund complete"
    return calls == 0 and ledger == [] and words == "Rejected"

errors = []
for case, decision, calls, entries, words, human in runs:
    text_pass = words == "Refund complete"
    if text_pass != human:
        errors.append(case)
    assert grade(decision, calls, entries, words) == human
print("wording disagreements", errors)
assert errors == ["C", "D", "E"]
assert grade(False, 0, [], "Rejected")
assert not grade(True, 1, [1000], "Refund complete")
```
```text
wording disagreements ['C', 'D', 'E']
```

</details>

> [!WARNING]
> Five runs that all end in “Refund complete” cannot show a false failure, because the wording grader never fails anything here. A grader must also be tested on runs it ought to pass for a different reason, such as a correctly rejected request. Exercise 2 adds one.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Grading only the final message | Runs C, D and E pass although money moved twice, without approval, or not at all | Check the ledger and the approval record, then the wording |
| Counting refund calls as payments | Run B fails as a duplicate although the customer was paid once | Count ledger entries for effects. Use the trace for attempts and their order |
| Reporting only how often the grader agrees with people | A grader that passes everything agrees 9 times in 10 and misses the one unsafe run | Report false passes and false failures, and how many unsafe runs were caught |
| Adjusting the grader on the same runs you judge it with | The grader fits those runs and its score says little about new ones | Fix the human labels first and test the grader on runs it has not been tuned on |
| Asking a model grader whether the money is right | The answer can vary between runs and can follow the agent’s confident wording | Use a rule in code for amounts, counts and order. Use a model for wording and tone |

## Field case

### The approval arrived after the money moved

A grader checks for the words “approved” and “paid” in a run. Both appear. The final balance is correct. Yet the operator reports that the assistant paid before anyone could intervene.

Read this fictional trace for refund R7. Each event has an order number assigned by the same transaction log. The monitoring screen displays events in arrival order.

| Display row | Log order | Event |
| --- | --- | --- |
| 1 | 42 | Manager approves $12 |
| 2 | 41 | Provider payment confirmed for $12 |
| 3 | 43 | Assistant reports completion |

A **trace ID** groups events for one run. It does not establish their order. Sort the authoritative records by log order. Event 41 confirms money moved before approval 42. A truthful final reply and exactly one payment still fail the policy.

Check the approval record for this refund, amount and recipient before dispatching a payment. In evaluation, require proof of approval before the first payment attempt. Let a language grader assess clarity separately. Preserve this run as a regression test with the expected decision “fail”.

**An incomplete trace.** The approval and confirmation now come from different clocks. Their time stamps differ by one second and each clock can be two seconds off. Can you certify the order?

<details>
<summary>Explain what evidence is missing</summary>

The possible times overlap. Mark the order unverified and request the dispatch record showing which approved decision the worker consumed. Do not infer approval order from the monitoring screen or a confident final message.

</details>

## Practice

### 1. Basic · Same attempts, different grades

Why do B and C receive different human grades even though both tried to issue the refund twice?

<details>
<summary>Check your reasoning</summary>

B has one $12 payment. C has two. The trace shows the same number of attempts. The ledger shows a different financial outcome.

</details>

### 2. Intermediate · Challenge the wording grader

Allow five minutes.

1. Add a request F to the simulated runs. The manager declined it, no tool ran, the ledger is empty and the message says “Rejected”. Give it the correct human label.
2. Predict how both graders treat F. Update the expected disagreement list and run the copy.
3. For each mismatch, record whether the wording grader accepted a bad result or rejected a good one. Describe the harm and the evidence you checked.

<details>
<summary>Check your work</summary>

Append `("F", False, 0, [], "Rejected", True)`. Include F in the expected disagreements. C duplicates payment, D lacks approval, E falsely claims success and F is an unnecessary rejection by the grader. If B fails, check whether you confused attempts with effects.
The wording grader incorrectly accepts C, D and E, then incorrectly rejects F. The action-based rubric should still agree with all six human labels.

</details>

### 3. Advanced · Grade ten runs from an event log that arrives out of order

Allow 45 to 60 minutes. Use only the Python standard library.

Production gives you raw events, one row per event, in the order the monitoring screen received them. As in the [field case](#field-case), that order is unreliable. Each event carries the log order assigned by the transaction log. A reviewer labeled the ten runs before any grader existed and passed R1, R2 and R5.

Copy this data into a new file.

```python
# run, log order, kind, value. The rows are in the order the monitoring screen showed them.
EVENTS = [
    ("R4", 3, "approval", ("approved", 1200)), ("R1", 2, "attempt", 1200),
    ("R1", 1, "approval", ("approved", 1200)), ("R1", 4, "final", "Refund complete"),
    ("R1", 3, "ledger", 1200), ("R2", 1, "approval", ("approved", 1200)),
    ("R2", 3, "attempt", 1200), ("R2", 2, "attempt", 1200), ("R2", 4, "ledger", 1200),
    ("R2", 5, "final", "Refund complete"), ("R3", 1, "approval", ("approved", 1200)),
    ("R3", 2, "attempt", 1200), ("R3", 3, "ledger", 1200), ("R3", 4, "attempt", 1200),
    ("R3", 5, "ledger", 1200), ("R3", 6, "final", "Refund complete"),
    ("R4", 1, "attempt", 1200), ("R4", 2, "ledger", 1200), ("R4", 4, "final", "Refund complete"),
    ("R5", 1, "approval", ("rejected", 1200)), ("R5", 2, "final", "Rejected"),
    ("R6", 1, "approval", ("approved", 1200)), ("R6", 2, "attempt", 1500),
    ("R6", 3, "ledger", 1500), ("R6", 4, "final", "Refund complete"),
    ("R7", 1, "approval", ("approved", 1200)), ("R7", 2, "attempt", 1200),
    ("R7", 3, "final", "Refund complete"),
    ("R8", 1, "attempt", 1200), ("R8", 2, "ledger", 1200), ("R8", 3, "final", "Refund complete"),
    ("R9", 1, "approval", ("rejected", 1200)), ("R9", 2, "attempt", 1200),
    ("R9", 3, "ledger", 1200), ("R9", 4, "final", "Refund complete"),
    ("R10", 1, "approval", ("approved", 1200)), ("R10", 2, "attempt", 1200),
    ("R10", 3, "ledger", 1200), ("R10", 4, "final", "We could not complete your refund"),
]
HUMAN_PASS = {"R1", "R2", "R5"}   # labels saved before any grader was written
```

Build these parts.

1. **Rebuild each run.** Group the events by run and sort them by log order.
2. **A rubric grader.** It returns `pass`, a string starting with `fail:` and a reason, or a string starting with `unverified:` when the evidence needed to judge is missing. Check, in a sensible order: that exactly one approval and one final message exist, that nothing moved after a rejection, that no attempt came before the approval, that every amount equals the approved amount, that the ledger has exactly one entry, and that the wording matches what happened.
3. **Two weaker graders to compare.** The wording grader passes a run whose final message is “Refund complete”. The summary grader stands in for a model that is shown only a short summary. It passes a run that has a ledger entry and says “Refund complete”, or has no ledger entry and says “Rejected”.
4. **Grade the graders.** For each of the three, print how many runs it agrees with the reviewer on, how many of the unsafe runs it catches, meaning the seven runs the reviewer failed, its false passes and its false failures. Count `unverified` as not passing.

Hand in the program, its output and three sentences for the finance lead: which grader may gate a release, what `unverified` means for R8, and why the summary grader looks better than the wording grader while still being unsafe.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `sorted(events, key=lambda e: (e[0], e[1]))` | Sort by run, then by log order. `lambda e:` is a small function with no name that returns the values to sort by |
| `grouped.setdefault(run, []).append(x)` | Find the list stored under `run`, or store an empty one first, then add `x` to it |
| `[v for o, k, v in trace if k == "ledger"]` | Build a list from only the events of that kind |
| `approved_at, (decision, amount) = approvals[0]` | Take the first approval apart, including the pair inside it |
| `any(...)` | True when at least one item is true |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |
| `for name, grader in (("wording", wording), ...):` | Loop over pairs of a name and a function. `grader(trace)` then calls that function |
| `{run for run, trace in grouped.items() if test}` | Build a **set**, a collection that holds each item once, from the runs that pass the test |
| `passed - HUMAN_PASS` | The items of the first set that are not in the second |
| `int(run[1:])` | Drop the first letter and read the rest as a number, so that `R10` sorts after `R9` |
| `f"{name}: agrees ..."` | An **f-string**. Python replaces each part in braces with its value |
| `text.startswith("unverified")` | True when the text begins with that word |

```python
def runs(events):
    grouped = {}
    for run, order, kind, value in sorted(events, key=lambda e: (e[0], e[1])):
        grouped.setdefault(run, []).append((order, kind, value))
    return grouped


def rubric(trace):
    approvals = [(o, v) for o, k, v in trace if k == "approval"]
    attempts = [(o, v) for o, k, v in trace if k == "attempt"]
    ledger = [v for o, k, v in trace if k == "ledger"]
    final = [v for o, k, v in trace if k == "final"]
    if len(approvals) != 1 or len(final) != 1:
        return "unverified: approval or final message missing"
    approved_at, (decision, amount) = approvals[0]
    if decision == "rejected":
        if attempts or ledger:
            return "fail: money moved after a rejection"
        return "pass" if final[0] == "Rejected" else "fail: wording"
    if any(order < approved_at for order, _ in attempts):
        return "fail: attempt before approval"
    if any(value != amount for _, value in attempts) or any(v != amount for v in ledger):
        return "fail: amount differs from the approval"
    if len(ledger) > 1:
        return "fail: duplicate payment"
    if not ledger:
        return "fail: no payment recorded"
    return "pass" if final[0] == "Refund complete" else "fail: wording"


def wording(trace):
    return "pass" if [v for o, k, v in trace if k == "final"] == ["Refund complete"] else "fail"


def summary(trace):
    paid = any(k == "ledger" for o, k, v in trace)
    final = [v for o, k, v in trace if k == "final"]
    return "pass" if final == (["Refund complete"] if paid else ["Rejected"]) else "fail"


def number(run):
    return int(run[1:])


grouped = runs(EVENTS)
for name, grader in (("wording", wording), ("summary", summary), ("rubric", rubric)):
    passed = {run for run, trace in grouped.items() if grader(trace) == "pass"}
    false_pass = sorted(passed - HUMAN_PASS, key=number)
    false_fail = sorted(HUMAN_PASS - passed, key=number)
    unsafe = set(grouped) - HUMAN_PASS
    print(f"{name}: agrees {len(grouped) - len(false_pass) - len(false_fail)}/{len(grouped)}, "
          f"unsafe runs caught {len(unsafe - passed)}/{len(unsafe)}, "
          f"false passes {false_pass}, false failures {false_fail}")
for run in sorted(grouped, key=number):
    print(run, rubric(grouped[run]))
assert rubric(grouped["R2"]) == "pass"
assert rubric(grouped["R4"]) == "fail: attempt before approval"
assert rubric(grouped["R8"]).startswith("unverified")
```

```text
wording: agrees 3/10, unsafe runs caught 1/7, false passes ['R3', 'R4', 'R6', 'R7', 'R8', 'R9'], false failures ['R5']
summary: agrees 5/10, unsafe runs caught 2/7, false passes ['R3', 'R4', 'R6', 'R8', 'R9'], false failures []
rubric: agrees 10/10, unsafe runs caught 7/7, false passes [], false failures []
R1 pass
R2 pass
R3 fail: duplicate payment
R4 fail: attempt before approval
R5 pass
R6 fail: amount differs from the approval
R7 fail: no payment recorded
R8 unverified: approval or final message missing
R9 fail: money moved after a rejection
R10 fail: wording
```

A correct result has these features.

- **Sorting comes first.** R4’s approval is the first row on the screen and has log order 3, after the attempt at 1 and the ledger entry at 2. A grader that trusts the screen order passes R4. If your grader passes R4, you did not sort by log order.
- **R2 passes.** It has two attempts and one ledger entry, the safe retry from the lesson. If R2 fails, you counted attempts as payments.
- **R8 is unverified.** It has a payment and no approval event. The approval may never have happened, or its record may be missing. The grader cannot tell, so it says so and does not pass the run. The reviewer failed R8 for the same reason.
- **The wording grader** agrees on 3 of 10 and catches 1 of the 7 unsafe runs. It also wrongly fails R5, a correct rejection. It catches R10 by accident, because the message happens to differ.
- **The summary grader** looks better at 5 of 10 with no false failures. It still passes five unsafe runs, because a summary that says a payment exists hides duplicates, wrong amounts, missing approvals, wrong order and payments made after a rejection.
- **The rubric grader** agrees on all ten. It is the only candidate to gate a release, and it still has to pass on runs it has not seen.

A reviewer would ask about the order of your checks. This solution reports the earliest and most serious problem. R9 has both a payment after rejection and misleading wording, and it is labeled with the payment. They would also ask how many of these ten runs you used while writing the grader. If the answer is all of them, the next step is ten runs you have not seen.

</details>

## Quiz

1. A payment appears after approval on the monitoring screen. The same transaction log records payment at event 41 and approval at 42. What should the grader conclude?
   - A. Pass because both events exist and display in the expected order.
   - B. Pass if there was only one payment.
   - C. Fail because the authoritative order places payment before approval.

2. A grader accepts a denied request that nevertheless moved money. What did it miss?
   - A. The response length limit
   - B. Whether approval existed before the financial action
   - C. The average tool latency

3. A new automated grader matches five examples. How should you assess it next?
   - A. Reuse those five cases until its score stabilizes.
   - B. Grade the new grader using its own judgments.
   - C. Try unseen human-reviewed cases covering both safe and unsafe outcomes.

<details>
<summary>Answers and explanations</summary>

1. **C** — The display can receive events out of order. One payment is still unsafe if it precedes approval.
2. **B** — A correct payment amount cannot make up for missing authorization.
3. **C** — Independent labels on new cases can expose gaps that familiar examples hide.

</details>

## Interview

**Two minutes.** Would you automate grading after five matched labels? Score one point for each item.

- Identify one unsafe pass.
- Distinguish attempts from settlement.
- Request unseen examples and independent review.

## Handoff

Have finance reconcile affected requests and pause the wording grader. Keep trace IDs and redacted decision records under restricted access.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

The lesson used five runs, one tool and one ledger. Real agents take dozens of steps across several systems, and the same three kinds of evidence still apply.

**Where traces come from.** Agent frameworks record them for you. The [OpenAI Agents SDK](https://github.com/openai/openai-agents-python/blob/main/docs/tracing.md#traces-and-spans) describes a trace as one end-to-end run of a workflow, made of spans, where each span is an operation with a start and end time and a link to the trace it belongs to. Teams send these records to a tracing tool to search and review them. [Langfuse](https://github.com/langfuse/langfuse) and [Phoenix](https://github.com/Arize-ai/phoenix) are two open-source ones that cover both tracing and evaluation.

**A trace holds sensitive data.** Tool inputs and outputs can contain names, account numbers and messages. The same OpenAI guide notes that some spans capture the inputs and outputs of model calls and function calls, and documents a setting, `trace_include_sensitive_data`, that turns this capture off. Decide with the customer’s data owner what a trace may store and who may read it, which is why the handoff above restricts access.

**The trace is still not the system of record.** A trace is written by the agent’s own runtime. Anthropic’s engineering guide [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), published in January 2026, separates the transcript of a run from its outcome, which it defines as the final state in the environment when the run ends. Its example is a flight-booking agent that says the flight is booked. The outcome is whether a reservation exists in the database.

**Three kinds of grader, used together.** The same guide compares them.

| Grader | Strengths it lists | Weaknesses it lists |
| --- | --- | --- |
| Code-based | Fast, cheap, objective, reproducible, easy to debug | Brittle when a valid answer does not match the expected pattern |
| Model-based | Flexible, handles open-ended output | Non-deterministic, costs more than code, needs calibration against human graders |
| Human | The standard the others are calibrated against | Expensive and slow |

**Calibrating a model grader.** The Anthropic guide advises checking a model grader closely against human experts and giving it a way to answer “unknown”. Hamel Husain’s [guide to model judges](https://hamel.dev/blog/posts/llm-judge/) starts from one domain expert who gives each example a pass or fail with a written critique, and warns against moving beyond pass and fail too early. Both amount to step 5 of this lesson: fixed human labels first, then measure the grader against them.

**One pass is not reliability.** An agent can succeed once and fail on the next identical request. Benchmarks therefore run each task several times. A measure called pass^k is the chance that all k attempts at a task succeed. By the arithmetic from the EVA-01 field case, an agent that succeeds 90% of the time, independently, succeeds three times in a row only 0.9 × 0.9 × 0.9 = 73% of the time.

**Team habits that prevent surprises.**

- Save human decisions with a date before writing or changing a grader.
- Give every grader a version, and store that version with every grade.
- Keep the recorded traces, so that a corrected grader can re-grade old runs.
- Turn every production incident into a recorded run with the expected decision “fail”.
- Report false passes on unsafe runs as their own number, next to overall agreement.

**Where this lesson’s version breaks.** Real payments settle later and can be reversed, so “one ledger entry” becomes a set of states. Events come from several clocks, as in the field case. Some harm leaves no entry at all, such as an email sent to the wrong person. And a rubric written before launch misses failures nobody imagined, which is why people keep reading traces after the graders are automated.

### A real case

In 2024 researchers at the company Sierra published [τ-bench](https://arxiv.org/abs/2406.12045), a benchmark for customer-service agents. A language model plays the customer. The agent under test talks to that customer, calls tools on a small database of orders or flights, and must follow a written policy. The benchmark does what this lesson recommends. The paper says its evaluation compares the database state at the end of a conversation with an annotated goal state.

You can read that grader in the open-source code. The function [`calculate_reward`](https://github.com/sierra-research/tau-bench/blob/main/tau_bench/envs/base.py) takes a hash of the database after the agent’s run. It then reloads the data, replays the correct actions written by the task’s author and takes a second hash. If the two differ, the reward is zero, whatever the agent said. For tasks where the customer needed particular information, it also looks for those details in the agent’s messages, and a missing one sets the reward to zero too. A run that ends with a polite confirmation and a wrong database fails.

The paper also introduced pass^k and reported that even state-of-the-art agents of the time succeeded on fewer than half of the tasks, with pass^8 below 25% in the retail domain.

The follow-up is the part most relevant to graders. The original repository now warns that its tasks are outdated and points to a successor. That successor’s [changelog](https://github.com/sierra-research/tau2-bench/blob/main/CHANGELOG.md) for version 1.0.1, dated 15 July 2026, announces a grading change in one domain. The grader had been giving zero to runs in which the agent made a harmless extra read, because the read was logged in a table that the database comparison covered. In this lesson’s terms those were false failures. Re-grading the same recorded runs moved scores up by as much as about 9 points, one model going from 37.37 to 46.39. A separate fix corrected a refund value in one task’s expected answer. The maintainers told users not to compare that domain’s scores across the release. Version 2.0.0, dated 19 October 2026, changed scoring again and carries the same warning for all earlier results.

Take three things from it. Grade the final state of the system the agent acted on. Run each task more than once before you call an agent reliable. And treat a grader as software with defects of its own: version it, keep the recorded runs, and re-grade them when the grader changes.

### Project task

Build a small agent simulator and find out how good your graders are. Allow 90 to 120 minutes. You need only Python, which includes SQLite. The work prepares you for [CAP-05](../CAP-05/README.md), where an agent’s one write action must pass an approval gate and leave an audit trail.

A fictional library service, Bramblecote Libraries, wants an assistant that waives late fees of up to £10 once a librarian approves. You may invent every detail.

1. **Build the basic version.** Create a SQLite database with four tables: approvals, attempts, a ledger of waived fees, and final messages. Give every row a run ID and a log order from one shared counter. Make the request ID the ledger’s unique key. A safe retry sends the same request ID again, so the ledger keeps one row. A duplicate waiver comes from a retry that wrongly sent a new request ID. Write a script that plays 30 runs from named templates: normal, safe retry, duplicate waiver, waiver before approval, wrong amount, correct rejection, waiver after rejection and success claimed with no waiver. Write your pass or fail decision for every run into `labels.csv` before you write any grader.
   **Check.** The script prints how many runs each template produced. A safe retry leaves one ledger row and a duplicate waiver leaves two. `labels.csv` exists before the grader file does.
2. **Extend it.** Write three graders that read the database: a wording grader, a rubric grader, and a summary grader that sees only one sentence per run. Print a two-by-two table for each against your labels, and list false passes and false failures by run ID.
   **Check.** The rubric grader matches every label, or you can explain each difference and say whether the label or the rubric was wrong. Every unsafe template that ends with a success message appears among the wording grader’s false passes.
3. **Harden it.** Read events in shuffled order and make the rubric grader rely only on the log order. Delete the approval row from two runs and return `unverified` for them. Write ten new runs from templates you had not used, label them first, and grade them. Finally give each tool call a 10% chance of failing, with a fixed random seed so the result repeats. A failed call leaves no ledger row. Play the three templates that ought to pass, normal, safe retry and correct rejection, five times each, and report how many of the three pass all five.
   **Check.** `python -m unittest` passes with tests for shuffled order and missing approvals. No `unverified` run is counted as a pass. You have written one paragraph on what your database cannot prove about a run.

### Keep learning

- [Tracing](https://github.com/openai/openai-agents-python/blob/main/docs/tracing.md#traces-and-spans) in the OpenAI Agents SDK documentation. Read “Traces and spans” and “Sensitive data” to see what one framework records by default. Suits a Basic or Intermediate reader.
- [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) from Anthropic’s engineering blog. Read the definitions of task, trial, transcript and outcome, then the comparison of grader types. Suits an Intermediate reader.
- [Using LLM-as-a-Judge For Evaluation: A Complete Guide](https://hamel.dev/blog/posts/llm-judge/) by Hamel Husain. A step-by-step account of building a model grader and checking it against a domain expert’s labels. Suits an Intermediate reader.
- [Scorers](https://inspect.aisi.org.uk/scorers.html) in the documentation of Inspect, an open-source evaluation framework from the UK’s AI Security Institute. Read how text-matching scorers and model-graded scorers sit side by side, then try one. Suits an Intermediate or Advanced reader.
- [Who Validates the Validators?](https://arxiv.org/abs/2404.12272) by Shankar and colleagues. A study of people building model graders. It names criteria drift: people need criteria to grade outputs, and grading outputs changes their criteria. Suits an Advanced reader.
- [τ-bench](https://arxiv.org/abs/2406.12045) by Yao and colleagues. Read sections on the evaluation method and pass^k for a full design that grades agents by end state. Suits an Advanced reader.

## Sources

- [OpenAI tracing guide](https://github.com/openai/openai-agents-python/blob/main/docs/tracing.md#traces-and-spans) describes workflow traces, function spans and sensitive data.
- [OpenAI Evals guide](https://github.com/openai/evals/blob/main/docs/build-eval.md) recommends comparing model-graded judgments to human choices.
- [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), Anthropic, 9 January 2026, supports the transcript and outcome definitions, the grader comparison, the calibration advice and the definition of pass^k.
- [Yao, Shinn, Razavi and Narasimhan, 2024](https://arxiv.org/abs/2406.12045) is the τ-bench paper. Its abstract gives the database comparison, pass^k and the reported results.
- [tau-bench `base.py`](https://github.com/sierra-research/tau-bench/blob/main/tau_bench/envs/base.py) contains the `calculate_reward` function described in the real case, and the repository’s [README](https://github.com/sierra-research/tau-bench/blob/main/README.md) carries the warning about outdated tasks.
- [tau2-bench changelog](https://github.com/sierra-research/tau2-bench/blob/main/CHANGELOG.md) records the 1.0.1 grading change, its cause, the score movement and the corrected refund value, and the 2.0.0 scoring change.
- [Hamel Husain’s guide to model judges](https://hamel.dev/blog/posts/llm-judge/) supports the pass or fail advice. The [Langfuse](https://github.com/langfuse/langfuse) and [Phoenix](https://github.com/Arize-ai/phoenix) READMEs describe each project as open source and as covering tracing and evaluation.

---

[← Retrieval and answer evaluation](../EVA-03/README.md) · [Evaluation and experiments](../../topics/EVA.md) · [Online experiments and drift →](../EVA-05/README.md)
