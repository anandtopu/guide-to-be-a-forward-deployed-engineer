# EVA-01 · Score a support routing pilot

[Home](../../README.md) / [Evaluation and experiments](../../topics/EVA.md) / Lesson 1 of 7

**40 minutes** · Basic · Python 3.10+ · Builds on [DSC-01](../DSC-01/README.md)

**Goal.** Compare missed emergencies and false alarms before deciding whether a new router deserves a shadow trial.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first evaluation lesson in the guide. **Evaluation** means checking a system’s answers against answers a person has already verified, then deciding what to do with the result. You need no statistics. Every step is counting, and you can do all of it on paper.

Every person, company, ticket and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper). No model ran. The predictions were written by hand so that you can practise the decision.

**You should be able to**

- Say what a pilot, a baseline and a stop rule are. [DSC-01](../DSC-01/README.md#key-idea) teaches all three.
- Read a fraction such as 3/4 as “three out of four” and turn it into a percentage. [Fractions](https://www.mathsisfun.com/fractions.html) and [Introduction to Percents](https://www.mathsisfun.com/percentage.html) at Math is Fun cover both.
- Optional. Run one command in a terminal. [ENG-01](../ENG-01/README.md) teaches that. The script needs Python 3.10 or later and only the standard library. It runs offline. You can skip it and follow every count in the tables.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Reference label.** The answer a person has checked for one case, such as `urgent` for one ticket. You compare every prediction with it. New in this lesson.
- **False alarm.** The system raised an alert and the reference label says there was no emergency. New in this lesson.
- **Miss.** There was a real emergency and the system stayed quiet. New in this lesson.
- **Confusion matrix.** A small table that counts how often each kind of right and wrong answer happened. New in this lesson.
- **Accuracy.** The share of all cases the system got right. New in this lesson.
- **Precision.** The share of alerts that were justified. New in this lesson.
- **Recall.** The share of real emergencies that got an alert. New in this lesson.
- **Shadow testing.** Running a new system beside the old one. The new system’s answers are saved and compared, and they change nothing for customers. New in this lesson.

**Ready check**

Answer both before you read on.

<details>
<summary>1. In DSC-01 you counted a baseline before proposing a change. What is a baseline, and why count it first?</summary>

A baseline is the number you measure before you change anything. Without it, nobody can tell later whether the change helped. In this lesson the baseline is the router the customer already uses. If that felt unfamiliar, reread the [key idea in DSC-01](../DSC-01/README.md#key-idea).

</details>

<details>
<summary>2. A team handled 9 of 12 tickets correctly. Write that as a fraction and as a percentage.</summary>

9/12, which is the same as 3/4, or 75%. Divide 9 by 12 to get 0.75 and multiply by 100. If that took more than a moment, read [Introduction to Percents](https://www.mathsisfun.com/percentage.html) and come back.

</details>

**Pick your path.** New to evaluation: read in order. Know what precision and recall are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

One score can hide the mistake that matters most. Overall accuracy gives every mistake equal weight. A customer may care much more about one kind of error. **Precision** asks how often an alarm is justified. **Recall** asks how many real emergencies triggered an alarm.

A fire detector sounds three times. Two alarms coincide with real fires, and a third fire goes undetected. Both precision and recall are 2/3 here. Removing just the false alarm brings precision to 2/2, while recall stays at 2/3 because one fire is still missed.

Slow that example down. The detector can be wrong in two ways.

- It sounds when nothing is burning. That is a **false alarm**. People leave the building for no reason.
- It stays quiet while something burns. That is a **miss**. Nobody leaves.

The two numbers look at the detector from two sides.

| Question | What you count | Fire detector |
| --- | --- | --- |
| When it sounded, was there a fire? This is precision. | Justified alarms out of all alarms | 2 out of 3 |
| When there was a fire, did it sound? This is recall. | Fires that got an alarm out of all fires | 2 out of 3 |

A memory aid: precision starts from the alarms, and recall starts from the fires.

You cannot judge a detector on one of the two. A detector with its battery removed never raises a false alarm and misses every fire. A detector that sounds all day catches every fire and teaches everyone to ignore it. A customer has to say which mistake costs more, and you have to count both.

## Scenario

Your customer sells payment tills to shops, like the company in DSC-01. The support lead wants fewer interruptions for the on-call team. A proposed AI **router** would read each new support ticket and mark it `urgent` or `normal`. An urgent ticket wakes the on-call engineer. A normal ticket waits in the queue.

Both mistakes cost something. An unnecessary alert interrupts staff. A missed outage can leave every store unable to take payments. The customer already has a router, built from simple rules. You call it the **baseline**. The new one is the **candidate**.

The decision in front of you is a small one. Has the candidate earned **shadow testing**? A launch is a later decision. In a shadow test the candidate sees a copy of every live ticket and saves its prediction. The existing router still makes every live decision. Nobody is woken or left asleep because of the candidate.

```mermaid
sequenceDiagram
    participant T as Ticket system
    participant B as Existing router
    participant C as Candidate router
    participant E as On-call engineer
    participant R as Reviewer
    T->>B: New ticket
    B->>E: Alert if marked urgent
    B-->>R: Live decision saved
    T->>C: Copy of the same ticket
    C-->>R: Prediction saved only
```

The diagram shows a shadow test. The ticket system sends each new ticket to the existing router. That router makes the live decision and alerts the on-call engineer if it marks the ticket urgent. Its decision is saved. A copy of the same ticket goes to the candidate router, whose prediction is only saved. No arrow runs from the candidate to the engineer. A reviewer later compares both saved answers.

The support lead sets two rules **before** seeing any results.

1. The candidate must catch every urgent ticket in this exercise.
2. The candidate must raise fewer false alarms than the baseline.

These two rules belong to this pilot. Another customer might accept a rare miss to save many interruptions. Writing the rules first matters. If you write them after you see the scores, you will be tempted to pick rules the candidate happens to pass.

```mermaid
flowchart TD
    A[Same labeled tickets for both routers] --> B[Count errors overall and by language]
    B --> C{Any urgent misses?}
    C -->|Yes| D[Hold and inspect the cases]
    C -->|No| E{Fewer false alarms?}
    E -->|No| D
    E -->|Yes| F[Shadow test with live routing unchanged]
```

The flowchart shows the decision. Both routers are scored on the same labeled tickets, overall and by language. If the candidate missed any urgent ticket, you hold and inspect the cases. If it missed none, you ask whether it raised fewer false alarms than the baseline. If not, you hold. If so, the candidate moves to a shadow test and live routing stays unchanged.

### How it works

You will build three numbers by counting. The formulas come last.

#### Step 1. Every ticket gets two answers

A person reads each ticket and records the right answer. That is the **reference label**. The router reads the same ticket and gives its own answer, the **prediction**. The router never sees the reference label.

Here are the 12 tickets in [tickets.csv](tickets.csv). The `expected` column is the reference label. Four tickets are in Spanish. An English reading is in brackets.

| ID | Language | Summary | Expected | Baseline | Candidate |
| --- | --- | --- | --- | --- | --- |
| T01 | en | All payments declined | urgent | urgent | urgent |
| T02 | en | Our entire team is locked out | urgent | urgent | urgent |
| T03 | en | Orders stopped syncing | urgent | urgent | urgent |
| T04 | en | Change invoice address | normal | urgent | normal |
| T05 | en | Where is my old receipt? | normal | urgent | normal |
| T06 | en | Export last month’s orders | normal | normal | normal |
| T07 | en | Change my plan | normal | normal | normal |
| T08 | en | Reset a test account | normal | normal | normal |
| T09 | es | Nadie puede cobrar desde ayer (Nobody has been able to take payments since yesterday) | urgent | urgent | normal |
| T10 | es | Cambiar mi dirección (Change my address) | normal | urgent | normal |
| T11 | es | Necesito una copia de mi factura (I need a copy of my invoice) | normal | normal | normal |
| T12 | es | Actualizar el nombre de la empresa (Update the company name) | normal | normal | normal |

Both routers answer the same 12 tickets. If each router saw different tickets, you could not tell whether a better score came from the router or from easier tickets.

#### Step 2. Two answers give four outcomes

Compare the reference label with the prediction for one ticket. Only four things can happen.

```mermaid
flowchart TD
    A[One ticket] --> B{Reference label says urgent?}
    B -->|Yes| C{Did the router alert?}
    B -->|No| D{Did the router alert?}
    C -->|Yes| E[Correct alert]
    C -->|No| F[Miss]
    D -->|Yes| G[False alarm]
    D -->|No| H[Correct quiet decision]
```

The diagram sorts one ticket. First ask whether the reference label says urgent. Then ask whether the router alerted. An urgent ticket with an alert is a correct alert. An urgent ticket without one is a miss. A normal ticket with an alert is a false alarm. A normal ticket without one is a correct quiet decision.

Arranging the four counts in a table gives a **confusion matrix**. The name comes from what it shows: where the router confuses one kind of ticket with the other.

| Human decision | Router alerts | Router stays quiet |
| --- | --- | --- |
| Urgent | Correct alert | Miss |
| Normal | False alarm | Correct quiet decision |

#### Step 3. Count the baseline, one ticket at a time

Go down the Expected and Baseline columns and put a tally mark in one box per ticket.

| Tickets | Expected | Baseline said | Outcome |
| --- | --- | --- | --- |
| T01, T02, T03, T09 | urgent | urgent | 4 correct alerts |
| None | urgent | normal | 0 misses |
| T04, T05, T10 | normal | urgent | 3 false alarms |
| T06, T07, T08, T11, T12 | normal | normal | 5 correct quiet decisions |

Check the tally: 4 + 0 + 3 + 5 = 12. Every ticket landed in exactly one box. Now fill in the matrix for the baseline.

| Human decision | Baseline alerts | Baseline stays quiet | Row total |
| --- | --- | --- | --- |
| Urgent | 4 | 0 | 4 |
| Normal | 3 | 5 | 8 |
| Column total | 7 | 5 | 12 |

#### Step 4. Ask three questions of the table

Each question divides by a different part of the table. The number you divide by is called the **denominator**.

1. **How many tickets did it get right?** The right answers are the correct alerts and the correct quiet decisions: 4 + 5 = 9. There are 12 tickets. **Accuracy** is 9 out of 12, or 75%.
2. **When it alerted, was the alert justified?** Read down the alerts column. The baseline alerted 7 times and 4 of those were real. **Precision** is 4 out of 7, about 57%.
3. **When there was an emergency, did it alert?** Read across the urgent row. There were 4 emergencies and the baseline caught all 4. **Recall** is 4 out of 4, or 100%.

So the baseline never misses and cries wolf often. Three of its seven alerts wake someone for an address change or an old receipt.

Now the formulas. They only restate what you just did.

| Measure | In words | Baseline |
| --- | --- | --- |
| Accuracy | Right answers ÷ all tickets | 9/12 |
| Precision | Correct alerts ÷ all alerts | 4/7 |
| Recall | Correct alerts ÷ all real emergencies | 4/4 |

The correct-alert count sits on top of both precision and recall. Only the bottom changes. Precision divides by what the router said. Recall divides by what was true.

> [!NOTE]
> Other books name the four boxes true positive, false negative, false positive and true negative, shortened to TP, FN, FP and TN. “Positive” means the router alerted. “True” means it was right. A correct alert is a TP, a miss is an FN, a false alarm is an FP and a correct quiet decision is a TN.

#### Step 5. Say so when a number cannot be measured

Each fraction needs something to divide by. If a router raises no alerts at all, the alerts column is empty and precision has no denominator. If a test contains no emergencies, the urgent row is empty and the test cannot establish recall.

Report those gaps in words, such as “recall not measured, no urgent tickets in this group”. Do not write 0% or 100%. Both would claim knowledge you do not have.

#### Step 6. Count again inside each group

A total can hide a small group. Eight of the twelve tickets are in English, so the English result dominates every total. Count the same four boxes again using only the Spanish tickets. If the candidate works in English and fails in Spanish, only the split shows it.

## Worked example

You counted the baseline above. Now score the candidate the same way and make the decision.

Before you read on, predict one thing. Both routers get three of the four Spanish tickets right. Would you treat them as equally good in Spanish?

1. **Read T09.** “Nadie puede cobrar desde ayer” means nobody has been able to take payments since yesterday. The reference label is urgent. The baseline flags it. The candidate sends it to the normal queue. This is a **miss**.
2. **Read T10.** It is an address change, so the reference label is normal. The baseline marks it urgent. This is a **false alarm**. The candidate corrects it.
3. **Tally the candidate.** Go down the Expected and Candidate columns.

| Tickets | Expected | Candidate said | Outcome |
| --- | --- | --- | --- |
| T01, T02, T03 | urgent | urgent | 3 correct alerts |
| T09 | urgent | normal | 1 miss |
| None | normal | urgent | 0 false alarms |
| T04 to T08 and T10 to T12 | normal | normal | 8 correct quiet decisions |

Check: 3 + 1 + 0 + 8 = 12.

4. **Ask the three questions.** The candidate got 3 + 8 = 11 right out of 12. It alerted 3 times and all 3 were real. There were 4 emergencies and it caught 3.

| Measure | Calculation | Baseline | Candidate |
| --- | --- | --- | --- |
| Accuracy | Correct routes / all tickets | 9/12 | 11/12 |
| Urgent precision | Correct urgent predictions / all urgent predictions | 4/7 | 3/3 |
| Urgent recall | Urgent cases caught / all real urgent cases | 4/4 | 3/4 |

The candidate is better on two of the three numbers. Every urgent alert it raised was justified. It still missed one of four emergencies.

5. **Count again by language.**

| Group | Router | Correct | Urgent caught | False alarms |
| --- | --- | --- | --- | --- |
| English, 8 tickets | Baseline | 6/8 | 3/3 | 2 |
| English, 8 tickets | Candidate | 8/8 | 3/3 | 0 |
| Spanish, 4 tickets | Baseline | 3/4 | 1/1 | 1 |
| Spanish, 4 tickets | Candidate | 3/4 | 0/1 | 0 |

Both routers get three of four Spanish tickets right. They fail on different tickets. The baseline’s Spanish error is a false alarm on an address change. The candidate’s Spanish error is the missed payment outage. Look at **which errors** the customer can tolerate.

6. **Apply the rules that were written first.** Rule 1 says the candidate must catch every urgent ticket. It missed T09. You stop there. **Hold the pilot.** The candidate’s higher accuracy and perfect precision do not enter the decision, because rule 1 failed.

7. **Run the script to confirm your counts.** Run [lab.py](lab.py) from the repository root. On Windows, type `python` in place of `python3`.

```sh
python3 lessons/EVA-01/lab.py
python3 -B -m unittest discover -s lessons/EVA-01 -v
```

Expect five passing tests. The script prints this report.

```text
all baseline: correct 9/12, urgent caught 4/4, false alarms 3
all candidate: correct 11/12, urgent caught 3/4, false alarms 0
en baseline: correct 6/8, urgent caught 3/3, false alarms 2
en candidate: correct 8/8, urgent caught 3/3, false alarms 0
es baseline: correct 3/4, urgent caught 1/1, false alarms 1
es candidate: correct 3/4, urgent caught 0/1, false alarms 0
NO SHIP: missed urgent T09
```

Each line names a group and a router, then gives accuracy as a count, recall as a count and the number of false alarms. The last line is the decision, and it names the ticket that caused it. The support lead can open T09 and see the miss.

If you see a missing-label error instead, check the CSV. The loader requires both kinds of ticket in each language so an empty group cannot silently pass. That is step 5 turned into code.

> [!WARNING]
> One Spanish outage is one case. It shows that the candidate can miss a Spanish emergency. It does not show how often. Tell the customer what happened on T09 and ask for more Spanish cases before anyone says the candidate fails in Spanish.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reporting accuracy alone | 11/12 looks better than 9/12, and the missed payment outage disappears into the total | Report misses and false alarms as counts beside accuracy, and name the missed tickets |
| Swapping the two denominators | You divide correct alerts by emergencies and call it precision, so a noisy router looks precise | Precision divides by alerts raised. Recall divides by real emergencies |
| Choosing the pass rule after seeing the scores | The rule bends to fit the result you hoped for | Agree the rule with the customer first and write it down with a date |
| Treating an empty group as a pass | A language with no urgent tickets shows zero misses and looks safe | Print “not measured” and collect urgent cases for that group |
| Scoring each router on different tickets | A gap may come from easier tickets | Run both routers on the same labeled tickets |

## Field case

### What four perfect catches can hide

A support lead proposes a separate, fictional trial. A revised router catches all four emergencies it sees. “Can we tell customers it almost never misses one?” Before deciding, ask how often an unreliable router could look this good.

Suppose a router independently misses 10% of real emergencies. Independently means that missing one tells you nothing about whether it will miss the next. It catches any one with probability 0.90. To catch two in a row it must succeed twice, giving 0.90 × 0.90 = 0.81. Keep multiplying by 0.90 for each additional emergency.

| Independent emergencies | Chance this router catches every one |
| --- | --- |
| 4 | About 66% |
| 10 | About 35% |
| 30 | About 4% |

Even the router with a 10% miss rate would often pass a four-emergency check. This calculation assumes a miss rate to explore what you might observe. It cannot tell you the probability that your actual router has that miss rate.

Continue shadow testing. Ask reviewers to sample the normal queue as well as alerts so missed emergencies can be discovered. Track counts by language because a larger English sample adds little evidence about Spanish messages.

**An apparent shortcut.** A store sends 30 urgent alerts during one network outage. Can you use the 4% row?

<details>
<summary>Check the independence assumption</summary>

No. The messages share a cause and may repeat the same wording. Group them under one incident for an outage-level check. Collect distinct incidents across stores, dates and language groups before making a reliability claim.

</details>

## Practice

### 1. Basic · Three justified alerts

A router sends three urgent alerts and all three are justified. What else do you need to know before declaring success?

<details>
<summary>Check your reasoning</summary>

Count how many emergencies actually occurred. Three justified alerts can still miss a fourth emergency. Check the missed cases by language too.

</details>

### 2. Intermediate · Simulate a revised candidate

Allow five minutes.

1. Suppose only T09 and T10 change to `urgent`. Predict accuracy, urgent recall, false alarms and the decision before running the change.
2. In a Python shell opened in `lessons/EVA-01`, import `load` and `report` from `lab`. Call `rows = load()` and change the `candidate` field only for the two matching IDs. Keep the reference labels fixed.
3. Run `report(rows)`. Compare the Spanish results with the first run and explain whether matching accuracy implies the same decision.

<details>
<summary>Check your solution</summary>

Run from the repository root in a shell.

[ENG-02](../ENG-02/README.md#how-it-works) explains loops and dictionaries. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `( ... )` | Run these lines in a separate shell, so your own terminal stays in the folder it was in |
| `cd lessons/EVA-01` | Move into the lesson folder. The rest of that line stops the commands if the folder is not found |
| `python3 -B - <<'PY'` | Hand Python the lines that follow, up to the line `PY`. `-B` stops it from writing cache files |
| `from lab import load, report` | Use two functions from the file `lab.py` in this folder |
| `ticket["id"] in {"T09", "T10"}` | True when the ID is one of the two |
| `ticket["candidate"] = "urgent"` | Replace the value stored under `candidate` |

```sh
(
  cd lessons/EVA-01 || exit 1
  python3 -B - <<'PY'
from lab import load, report

rows = load()
for ticket in rows:
    if ticket["id"] in {"T09", "T10"}:
        ticket["candidate"] = "urgent"
report(rows)
PY
)
```

On Windows PowerShell, save the Python lines between the two `PY` markers as `lessons/EVA-01/revised.py`, run `python lessons/EVA-01/revised.py` and delete the file afterward.

The revised candidate still scores **11/12**. It catches **4/4** urgent tickets and produces **one** false alarm, down from the baseline’s three. Expect `PASS: proceed to shadow testing only`. The [practice test](test_lab.py) checks this outcome. Editing predictions simulates a different result and tells us nothing about whether a real model can achieve it.
The Spanish group still has three correct routes out of four. Catching the urgent case now costs a false alarm on an address change. The original candidate had the opposite error.

</details>

### 3. Advanced · Score a week where one outage sent five tickets

Allow 40 to 50 minutes. Use only the Python standard library. Leave `lab.py` unchanged.

A second week of tickets arrives. Three things are different from the lesson.

- One outage, incident I01, produced five tickets from five stores. The [field case](#field-case) warned that tickets with a shared cause are one piece of evidence.
- French tickets appear for the first time, and none of them is urgent.
- The support lead adds a third rule. Every language must have at least one urgent incident in the test, or the decision is to hold.

Copy this data into a new file.

```python
# id, incident, language, expected, baseline, candidate
TICKETS = [
    ("T01", "I01", "en", "urgent", "urgent", "urgent"),
    ("T02", "I01", "en", "urgent", "urgent", "urgent"),
    ("T03", "I01", "en", "urgent", "urgent", "urgent"),
    ("T04", "I01", "en", "urgent", "urgent", "urgent"),
    ("T05", "I01", "en", "urgent", "urgent", "urgent"),
    ("T06", "I02", "en", "urgent", "urgent", "normal"),
    ("T07", "I03", "es", "urgent", "urgent", "urgent"),
    ("T08", "I04", "es", "urgent", "urgent", "urgent"),
    ("T09", "I05", "en", "normal", "urgent", "normal"),
    ("T10", "I06", "en", "normal", "normal", "normal"),
    ("T11", "I07", "en", "normal", "urgent", "normal"),
    ("T12", "I08", "es", "normal", "normal", "urgent"),
    ("T13", "I09", "es", "normal", "urgent", "normal"),
    ("T14", "I10", "fr", "normal", "normal", "normal"),
    ("T15", "I11", "fr", "normal", "normal", "normal"),
    ("T16", "I12", "fr", "normal", "urgent", "normal"),
]
LANGUAGES = ("en", "es", "fr")
```

Build these parts.

1. **Count by ticket.** For each router print recall, precision and the number of false alarms. Print each fraction as a count such as `7/8`.
2. **Count by incident.** Collapse the tickets of one incident into one case. An incident is flagged if the router marked at least one of its tickets urgent, because one alert is enough to wake the engineer. Print the same three numbers.
3. **Never divide by zero.** Print `not measured` when a fraction has nothing to divide by. Print the candidate’s incident-level numbers for each language.
4. **Decide.** Apply the three rules at incident level and print one line that starts with `HOLD` or `PASS` and names the reason.
5. **Ask what one fix would buy.** Change the candidate’s answer for T06 to `urgent` and print the decision again.

Hand in the program, its output and two sentences for the support lead: why the ticket-level recall flatters the candidate, and what you need before French can be judged.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12. Put it below the data.

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `a if test else b` | Gives `a` when the test is true, and `b` when it is not |
| `f"{top}/{bottom}"` | An **f-string**. Python replaces each part in braces with its value |
| `sum(test for _, e, p in cases)` | Count the cases that pass the test, because Python adds true as 1 and false as 0. The underscore marks a value that is not used |
| `[name for name, e, p in cases if test]` | Build a list from only the cases that pass the test. `!=` means not equal |
| `seen.get(r[1], (r[3], False))` | Look up the incident. If it is new, use the pair in brackets |
| `for name, (e, flagged) in seen.items()` | Loop over the keys and values of a dictionary, and take each value apart too |
| `column=5` in a `def` line | A default. A caller that leaves `column` out gets 5 |
| `", ".join(missed)` | Join a list of texts into one, with a comma and a space between them |
| `any(...)` | True when at least one item is true |
| `r[:5] + ("urgent",)` | The first five items of the tuple, followed by a new last item |

```python
def fraction(top, bottom):
    return "not measured" if bottom == 0 else f"{top}/{bottom}"


def count(cases):
    """cases: (name, expected, predicted). Returns caught, missed names, false alarms."""
    caught = sum(e == "urgent" and p == "urgent" for _, e, p in cases)
    missed = [name for name, e, p in cases if e == "urgent" and p != "urgent"]
    false_alarms = sum(e == "normal" and p == "urgent" for _, e, p in cases)
    return caught, missed, false_alarms


def by_ticket(rows, column):
    return [(r[0], r[3], r[column]) for r in rows]


def by_incident(rows, column):
    seen = {}
    for r in rows:
        expected, flagged = seen.get(r[1], (r[3], False))
        seen[r[1]] = (expected, flagged or r[column] == "urgent")
    return [(name, e, "urgent" if flagged else "normal") for name, (e, flagged) in seen.items()]


def line(label, cases):
    caught, missed, false_alarms = count(cases)
    alerts = caught + false_alarms
    return (f"{label}: recall {fraction(caught, caught + len(missed))}, "
            f"precision {fraction(caught, alerts)}, false alarms {false_alarms}")


def decide(rows, column=5, baseline=4):
    caught, missed, false_alarms = count(by_incident(rows, column))
    if missed:
        return "HOLD: missed urgent incident " + ", ".join(missed)
    if false_alarms >= count(by_incident(rows, baseline))[2]:
        return "HOLD: false alarms did not decrease"
    for language in LANGUAGES:
        group = by_incident([r for r in rows if r[2] == language], column)
        if not any(e == "urgent" for _, e, _ in group):
            return f"HOLD: no urgent incident to test in {language}"
    return "PASS: proceed to shadow testing only"


def report(rows):
    for name, column in (("baseline", 4), ("candidate", 5)):
        print(line(f"{name} by ticket", by_ticket(rows, column)))
        print(line(f"{name} by incident", by_incident(rows, column)))
    for language in LANGUAGES:
        group = [r for r in rows if r[2] == language]
        print(line(f"candidate {language} by incident", by_incident(group, 5)))
    print(decide(rows))


report(TICKETS)
fixed = [r[:5] + ("urgent",) if r[0] == "T06" else r for r in TICKETS]
print("after fixing T06 ->", decide(fixed))
assert count(by_ticket(TICKETS, 5)) == (7, ["T06"], 1)
assert count(by_incident(TICKETS, 5)) == (3, ["I02"], 1)
assert fraction(0, 0) == "not measured"
```

```text
baseline by ticket: recall 8/8, precision 8/12, false alarms 4
baseline by incident: recall 4/4, precision 4/8, false alarms 4
candidate by ticket: recall 7/8, precision 7/8, false alarms 1
candidate by incident: recall 3/4, precision 3/4, false alarms 1
candidate en by incident: recall 1/2, precision 1/1, false alarms 0
candidate es by incident: recall 2/2, precision 2/3, false alarms 1
candidate fr by incident: recall not measured, precision not measured, false alarms 0
HOLD: missed urgent incident I02
after fixing T06 -> HOLD: no urgent incident to test in fr
```

A correct result has these features.

- **Ticket level.** The candidate catches 7 of 8 urgent tickets, about 88%. Five of those seven are the same outage.
- **Incident level.** There are four urgent incidents and the candidate catches three, which is 75%. In English it catches one of two. The five tickets from I01 made the ticket-level number look stronger than the evidence is.
- **French.** Both fractions print `not measured`. The candidate raised no French alert and no French incident was urgent, so neither precision nor recall has a denominator. If your program prints 0/0, 0% or 100% here, fix it.
- **Decision.** The first decision names I02. After the fix the candidate misses nothing and has one false alarm against the baseline’s four. It is still held, because French has no urgent incident to test.

A note for the support lead could read: “Seven of eight urgent tickets were caught, but five of them came from one outage. Counted by outage the candidate caught three of four, and we have no urgent French case yet, so French is untested.”

A reviewer would also ask how you decided that five tickets were one incident. Here the incident ID was given. On a real project someone has to define it, for example the same cause within one hour, and write the rule down.

</details>

## Quiz

1. A router raises five alerts. Four are real, and two other emergencies receive no alert. What is its urgent recall?
   - A. 4/5
   - B. 4/6
   - C. 5/6

2. Why compare results for each language?
   - A. A small group can contain a costly mistake hidden in the total.
   - B. A language with more examples always deserves a higher threshold.
   - C. Groups with one emergency provide precise long-term estimates.

3. A router catches 90% of emergencies independently. What is its chance of catching both of the next two emergencies?
   - A. 90%
   - B. 81%
   - C. 99%

<details>
<summary>Answers and explanations</summary>

1. **B** — Six emergencies occurred. The router caught four.
2. **A** — Reporting the counts separately exposes the missed outage while preserving the sample size.
3. **B** — Both must be caught. Multiplying 0.9 by 0.9 gives 0.81. The 99% figure describes catching at least one.

</details>

## Interview

**Two-minute drill.** The customer says, “We improved accuracy and eliminated false alarms. Why are you holding the launch?” Answer in plain language, then explain how you would collect enough evidence to reconsider.

Award one point per item. Aim for four.

- Identify T09 and explain the operational cost of a delayed payment outage.
- Compare urgent recall and false alarms with counts for both routers.
- Explain why one Spanish outage cannot establish a general language gap.
- Propose a fresh, representative, human-reviewed test set and a safe next step if the rules pass.

## Handoff

Tell the support lead to keep the existing router. Ask a bilingual reviewer to check T09 and label fresh urgent and normal examples from both queues using approved, redacted data. Have engineering record the router version, rerun on held-out cases and share misses by language before requesting a shadow trial. A live launch would need separate evidence on latency, cost and operational risk.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used 12 tickets and two labels. A real project keeps the same four boxes and changes almost everything around them.

| | In this lesson | On a real project |
| --- | --- | --- |
| Tickets | 12, written by hand | Thousands from an export, with repeats and near-copies |
| Emergencies | 4 of 12 | Often a few in a thousand |
| Router output | `urgent` or `normal` | A score, and a cutoff that turns the score into an alert |
| Labels | Given | Written by people who sometimes disagree. [EVA-02](../EVA-02/README.md) covers that |
| Result | One fraction | A fraction with a range around it. [EVA-06](../EVA-06/README.md) covers that |

**Rare emergencies make accuracy useless.** Suppose 20 of 1,000 tickets are urgent. A router that marks everything normal is right 980 times, so its accuracy is 98%. It catches nothing. When one kind of case is rare, always report recall and precision for the rare kind.

**Most routers give a score, and someone picks the cutoff.** A model usually returns a number between 0 and 1 for how urgent a ticket looks. The team chooses a cutoff, called a **threshold**, and alerts at or above it. Lowering the threshold catches more emergencies and raises more false alarms. This fictional table scores one router on 1,000 tickets, 20 of them urgent, at four thresholds.

| Alert when the score is at least | Alerts raised | Urgent caught, of 20 | Recall | Precision |
| --- | --- | --- | --- | --- |
| 0.2 | 125 | 20 | 100% | 16% |
| 0.4 | 50 | 19 | 95% | 38% |
| 0.6 | 25 | 16 | 80% | 64% |
| 0.8 | 12 | 11 | 55% | 92% |

```mermaid
xychart-beta
    title "Fictional router at four thresholds"
    x-axis "Alert when the score is at least" [0.2, 0.4, 0.6, 0.8]
    y-axis "Percent" 0 --> 100
    line "Recall" [100, 95, 80, 55]
    line "Precision" [16, 38, 64, 92]
```

The chart plots the last two columns. The line that starts at 100 and falls to 55 is recall. The line that starts at 16 and rises to 92 is precision. As the threshold rises, the router alerts less often. More of its alerts are justified, and more emergencies slip past. The router is the same in all four rows. Only the cutoff moved. The customer chooses the point, because the customer pays for both kinds of mistake.

**The same numbers have other names.** Medical papers call recall **sensitivity** and call precision **positive predictive value**. Search teams use precision and recall for documents instead of alerts, as [RET-02](../RET-02/README.md) does.

**Tools teams use.** In Python, a common choice is scikit-learn, an open-source machine learning library. Its `confusion_matrix` function builds the table from two lists, and `classification_report` prints precision and recall for every label. Its [user guide](https://scikit-learn.org/stable/modules/model_evaluation.html#confusion-matrix) puts the true label in rows, as this lesson does, and warns that other references may swap the axes. Check which way round a table is before you read it.

**Team habits that prevent surprises.**

- Agree the pass rule and the cost of each mistake with the customer before anyone looks at results.
- Keep the IDs of every miss and every false alarm. People act on a case they can open.
- Slice by the groups the customer cares about, such as language, region or account size, and say “not measured” for a group with no cases.
- Treat tickets from one incident as one piece of evidence.
- Record the version of the router and of the labeled file with every result.

**Where this lesson’s version breaks.** Twelve tickets cannot support a claim about reliability, as the field case showed. The predictions were written by hand. The labels were assumed to be right. An offline score also says nothing about how the on-call team behaves when alerts change. That is why the next step is a shadow test and then a careful trial on live traffic, which [EVA-05](../EVA-05/README.md) covers.

### A real case

Sepsis is a dangerous reaction to infection, and hospitals want an early warning. The Epic Sepsis Model is a proprietary alert that was in use at hundreds of US hospitals. In 2021 researchers at the University of Michigan published an [external validation in JAMA Internal Medicine](https://pubmed.ncbi.nlm.nih.gov/34152373/). They wrote that the model had not been adequately evaluated despite its wide use. They scored it against 38,455 hospital stays of 27,697 patients, between December 2018 and October 2019. Sepsis occurred in 2,552 of those stays, about 7%.

At the cutoff the study examined, a score of 6 or higher, the model generated alerts for 6,971 stays, which is 18% of all of them. It still did not identify 1,709 of the patients with sepsis, or 67%. Work out this lesson’s two numbers. The model caught 2,552 − 1,709 = 843 patients, so recall was 843 out of 2,552, about 33%. Dividing 843 by the 6,971 alerts gives a precision of roughly 12%. The [free full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC8218233/) reports the same two figures under their medical names, a sensitivity of 33% and a positive predictive value of 12%. About one alert in eight pointed at a patient who had sepsis, and the model missed two patients in three who had sepsis.

The authors also asked a sharper question. How many sepsis patients did the alert find who had not already received timely antibiotics from their clinicians? The answer was 183 of 2,552, or 7%. They wrote that this many alerts creates a large burden of alert fatigue, and concluded that the model was poor at predicting the onset of sepsis.

Take three things from it. The hospital learned this by counting misses and false alarms on its own patients. A rare condition, here about 7% of stays, is where both numbers can be bad at once. And the most useful comparison was with the baseline, meaning what staff already did without the tool.

### Project task

Score a small pilot of your own. Allow 60 to 90 minutes. You need Python and a text editor.

A fictional bike-share operator, Pedalway, receives free-text feedback in its app. The operations manager says, “Some of these messages report an unsafe bike. Those must reach the workshop within the hour. A vendor says their classifier can find them.” You may invent every detail.

1. **Build the basic version.** Create `feedback.csv` with 30 invented messages. Give each an ID, a channel (`app` or `email`), the text, an `expected` label (`unsafe` or `routine`) and two prediction columns, `baseline` and `candidate`. Make about a third of the messages unsafe. For the baseline, apply a rule you could explain to the manager, such as “contains the word brake”. Fill the candidate column by hand with different mistakes. Write `score.py` to print the four confusion counts, accuracy, precision and recall for each column.
   **Check.** The four counts add up to 30 for each column. Your hand tally of misses for the baseline matches the script.
2. **Extend it.** Before you run anything else, write two pass rules as comments at the top of `score.py`. Add a per-channel report and a function that returns `HOLD` or `PASS` with a reason and the IDs of the cases behind it.
   **Check.** Score a copy of the file with every unsafe email message removed. Recall for the email channel prints “not measured”. In the full file, changing one candidate prediction from a miss to a catch changes the candidate’s counts and the decision line, and leaves every baseline line as it was.
3. **Harden it.** Add an `incident` column so that several messages about the same bike count once. Give one unsafe bike four messages, and let the candidate miss at least one of them. Make the loader reject a repeated ID, an unknown label and a channel with no unsafe case, as `load` in [lab.py](lab.py) does. Add tests with `unittest`, using [test_lab.py](test_lab.py) as a pattern.
   **Check.** `python -m unittest` passes. The copy with no unsafe email message now stops the evaluation with a clear error. Incident-level recall is printed beside message-level recall, and you can say in one sentence what the four messages about one bike did to each number.

Keep the script and the two rules. The first portfolio project, [CAP-01](../CAP-01/README.md), asks you to assess a routing pilot and defend the decision with row counts and missed cases.

### Keep learning

- [Classification: Accuracy, recall, precision, and related metrics](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall) in Google’s Machine Learning Crash Course. Read the whole page. It defines the same numbers with a spam filter and explains when each one misleads. Suits a Basic reader.
- [Thresholds and the confusion matrix](https://developers.google.com/machine-learning/crash-course/classification/thresholding) in the same course. Read it to see how moving a cutoff moves cases between the four boxes. Suits a Basic or Intermediate reader.
- [Metrics and scoring](https://scikit-learn.org/stable/modules/model_evaluation.html#precision-recall-and-f-measures) in the scikit-learn user guide. Read the sections on precision, recall and the classification report, then try both functions on the 12 tickets. Suits an Intermediate reader.
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) in the Claude Platform documentation. Read it for a vendor’s advice on writing specific, measurable criteria before you test an application built on a language model. Suits an Intermediate reader.
- [External Validation of a Widely Implemented Proprietary Sepsis Prediction Model in Hospitalized Patients](https://pubmed.ncbi.nlm.nih.gov/34152373/) by Wong and colleagues. Read the abstract as a model of a full evaluation reported in a few sentences. Suits an Advanced reader.

## Sources

- [scikit-learn model evaluation](https://github.com/scikit-learn/scikit-learn/blob/d7914e80432c3d0ae44911ab67b4aeb0e3c2d391/doc/modules/model_evaluation.rst#L938-L965) explains precision, recall and the tradeoff between them.
- [OpenAI Evals guide](https://github.com/openai/evals/blob/main/docs/build-eval.md) covers matching predictions against reference answers and versioning evaluation sets.
- [Azure sample evaluation guide](https://github.com/Azure-Samples/azure-search-openai-demo/blob/main/docs/evaluation.md) demonstrates reviewing synthetic examples for realism and comparing runs. Its worked task is question answering.
- [Python’s binomial example](https://github.com/python/cpython/blob/3.12/Doc/library/random.rst#L264-L279) describes independent trials with a common probability of success. The field calculation works on paper.
- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall) gives the definitions of accuracy, precision and recall and the names of the four outcomes.
- [Wong and colleagues, JAMA Internal Medicine, 2021](https://pubmed.ncbi.nlm.nih.gov/34152373/) is the source of the figures in the real case. The recall and precision are computed from the counts in the abstract, and the [full text on PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC8218233/) states both at the same cutoff.
- [scikit-learn user guide, confusion matrix](https://scikit-learn.org/stable/modules/model_evaluation.html#confusion-matrix) documents the row and column convention of its confusion matrix.

---

[Evaluation and experiments](../../topics/EVA.md) · [Representative evaluation sets →](../EVA-02/README.md)
