# IVW-06 · Take-home and live defense

[Home](../../README.md) / [Interview practice](../../topics/IVW.md) / Lesson 6 of 9

**150 minutes** · Intermediate · Timed interview · Python 3.10+ for the example · Builds on [INT-03](../INT-03/README.md), [ENG-08](../ENG-08/README.md)

**Goal.** Deliver a small importer that a reviewer can rerun and explain what survives a restart.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This lesson is an interview drill for a take-home task and the conversation that follows it. You write a small importer, package it so a stranger can run it, and defend it for ten minutes. You learn the idea first, then run a 120-minute drill, then score yourself. Every name and number here is fictional, apart from the public pages linked under [Go deeper](#go-deeper) and [Sources](#sources).

**Timed attempt.** Keep every solution closed until your timer stops. The drill runs from the [worked example](#worked-example) through exercise 2 in [Practice](#practice) to the [interview](#interview). The [field case](#field-case), exercise 1 and the [quiz](#quiz) are outside the timer, so leave them until afterward. Plan two sittings if you like: read up to the worked example today, and run the timer tomorrow. Nothing uses the network.

**You should be able to**

- Explain why the same event can arrive twice and how a receiver recognizes the repeat. [INT-03](../INT-03/README.md#key-idea) teaches this.
- Check a suggested code change against a written rule, using a small test that could fail. [ENG-08](../ENG-08/README.md#key-idea) teaches this.
- Use a Python dictionary, a tuple and an `assert`. [ENG-02](../ENG-02/README.md), [ENG-03](../ENG-03/README.md#worked-example) and [ENG-05](../ENG-05/README.md#how-it-works) cover them. A table before the drill shows how they fit together.
- Run a Python file from a terminal. [ENG-01](../ENG-01/README.md) covers that.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Take-home.** A small task you complete alone before an interview and hand in, usually followed by a conversation about it. New in this lesson.
- **Reproducible.** Someone else can follow your instructions on their own machine and get the same result. New in this lesson.
- **Mutation test.** You break the code on purpose in a copy, to see whether your tests notice. New in this lesson.
- **Immutable.** Never changed after it is written. A correction arrives as a new record.
- **Idempotency key.** A reference that stays the same on every attempt of one operation. Here it is the account plus the event ID. Taught in [INT-03](../INT-03/README.md).
- **Constraint.** A rule about the data that the database checks on every change. Taught in [DAT-03](../DAT-03/README.md).
- **Coding assistant.** A tool built on an AI language model that suggests or edits code when asked. Taught in [ENG-08](../ENG-08/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. A sender gets no reply and sends the same event again. The first attempt had succeeded. What should the receiver store, and what should it answer?</summary>

It keeps the one record it already has and answers that this is a repeat. The event ID, together with the account, tells it that the two attempts belong together. If you would have stored a second record, reread the key idea in [INT-03](../INT-03/README.md#key-idea).

</details>

<details>
<summary>2. An assistant suggests turning the ID "007" into the number 7 to make comparison simpler. Name one input that shows the problem.</summary>

A feed that holds both "007" and "7". They are two labels, and the change merges them. One small input like this is a counterexample. If you accepted the suggestion because its tests passed, reread the [worked example in ENG-08](../ENG-08/README.md#worked-example).

</details>

**Pick your path.** New to take-homes: read in order. Have written an idempotent import: start the timer at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A useful take-home states a promise that another person can test. Suppose East submits replacement 7 twice. Both times the order says two units. The second delivery should leave the total at two. If a third delivery claims three units, show the disagreement and preserve the original.

Decide which mistakes can be corrected automatically. Removing spaces around an event ID is safe only when the sender agrees those spaces carry no meaning. Converting `"007"` to the number `7` would merge two IDs if leading zeros matter. Put one line in the submission for each decision.

> “I treat identifiers as text, trim outer whitespace and preserve leading zeros. I reject a blank identifier. Please confirm whether whitespace is significant before we import a real file.”

This gives a reviewer a testable assumption and gives the customer a precise question to answer.

Think of flat-pack furniture. The parts can be perfect, and you will still judge the box by whether you could build the shelf from the sheet of paper inside. A take-home is the box. Someone opens it with ten minutes to spare and no way to ask you anything.

That reader has four questions, usually in this order.

| The reviewer asks | What answers it | What happens without it |
| --- | --- | --- |
| Does it run? | One exact command, and the output to expect | They stop, or they guess and blame the code |
| Does it do what was asked? | A result for every input row, including the bad ones | They hunt for the behavior themselves |
| Do you know why it works? | A line for each decision, and a test that could fail | It looks like luck, or like somebody else’s work |
| What does it not do? | A named limit and the next step | They find the limit and wonder whether you knew |

**Why a customer cares.** The first file exchange with a partner goes the same way. Their engineer runs your tool once. If it works as the note says, they trust the next one.

**Why an interviewer cares.** The code shows that you can build. The note and the conversation show whether you know what you built, which is what they will rely on when you are alone with a customer.

## Scenario

A repair partner exports equipment replacements each night. Build a small importer that reports which rows are safe to accept. A duplicate replacement can cost hundreds of dollars. The interviewer will rerun the same feed and ask what happens.

Treat this as a two-hour take-home. Work locally with invented rows. Follow the actual hiring team’s rules on assistants and outside resources.

The partner’s lead says it like this: "Some nights our export sends the same file twice. Once we shipped two compressors to the same shop. I need to know which rows you took, which you didn’t and why." You succeed when every row has a status, a second run adds nothing, and somebody else can repeat both runs from your instructions.

The drill has five timed parts.

| Minutes | Where | What you do |
| --- | --- | --- |
| 0-15 | [Worked example](#worked-example) | Write down your assumptions |
| 15-65 | Worked example | Build validation and replay handling |
| 65-90 | Worked example | Rerun, then test another account and a malformed quantity |
| 90-110 | [Exercise 2](#2-intermediate--give-the-reviewer-a-reproducible-submission) | Package it with instructions, results and a note |
| 110-120 | [Interview](#interview) | Defend it aloud |

### How it works

This section follows a different feed, so the drill stays fresh. A school meals supplier sends rows of site, order number and trays.

#### Step 1. Turn vague words into rules

Most take-home briefs leave gaps on purpose or by accident. List each gap, choose a rule and mark who can confirm it.

| Gap in the brief | Rule you choose | Why it is the cautious choice |
| --- | --- | --- |
| What identifies one order? | Site plus order number | Two schools can both have an order 12 |
| Is `" 13"` the same as `"13"`? | Trim outer spaces, and say so | Spaces from an export rarely mean anything, and you ask the sender |
| Is `"012"` the same as `"12"`? | No. Keep identifiers as text | Merging two orders loses one. Keeping both can be fixed later |
| Same order, different trays? | Keep the first and report a conflict | You cannot tell a correction from a mistake |
| Zero or negative trays? | Refuse the row and give the reason | Nobody can deliver it |

#### Step 2. Give every row exactly one status

Four statuses are enough.

| Status | Meaning | What is stored | Who acts |
| --- | --- | --- | --- |
| New | First time you see this key, and the row is valid | The row | Nobody |
| Repeat | Same key, same content | No change | Nobody |
| Conflict | Same key, different content | The original stays | The partner explains |
| Invalid | A field is missing or impossible | Nothing | The partner corrects and resends |

Trace six rows from top to bottom.

| Row | Site | Order | Trays | Key already stored? | Status | Orders stored |
| ---: | --- | --- | ---: | --- | --- | ---: |
| 1 | Oak | 12 | 30 | No | New | 1 |
| 2 | Oak | 12 | 30 | Yes, with 30 | Repeat | 1 |
| 3 | Elm | 12 | 25 | No. Another site | New | 2 |
| 4 | Oak | 12 | 28 | Yes, with 30 | Conflict. 30 stays | 2 |
| 5 | Oak | 012 | 5 | No. A different label | New | 3 |
| 6 | Elm | 13 | 0 | Not checked | Invalid | 3 |

Six rows came in: three new, one repeat, one conflict and one invalid. The parts add up to six. Print that sum in your own work, because a missing row is easier to see in a total than in a list.

#### Step 3. Run it twice, and know where the memory lives

```mermaid
sequenceDiagram
    participant R as Reviewer
    participant I as Importer
    participant S as Store
    R->>I: Run the feed
    I->>S: Save new rows
    S-->>I: Kept
    I-->>R: One status for each row
    R->>I: Run the same feed again
    I->>S: Look up the same keys
    S-->>I: Already stored
    I-->>R: Repeats and no new rows
```

The reviewer runs the feed. The importer saves the new rows and reports a status for each one. The reviewer runs the same feed again. The importer finds the same keys in the store, so it reports repeats and adds nothing.

The second half works only if the store outlives the first run. A Python dictionary lives inside one running program. Call the importer twice within one program and the repeat is caught. Start the program twice and the dictionary begins empty, so every row looks new. Both versions print the right thing in a quick demonstration, which is why reviewers ask.

#### Step 4. Test the mistake, as well as the success

A test earns its place when it fails for a wrong program. Before you trust one, ask which mistake it would catch. The feed above has a row for each likely mistake: row 3 catches a key without the site, row 4 catches overwriting and row 5 catches dropped zeros.

These pieces of Python are enough for the drill. The names come from the school meals feed.

| Code | What it means |
| --- | --- |
| `orders = {}` | An empty dictionary. It lives in memory while the program runs |
| `key = (site, order)` | A tuple that joins two values into one key |
| `key in orders` | True when that key is already stored |
| `orders[key] = trays` | Store the trays under the key |
| `order.strip()` | The same text without spaces at either end. Blank text becomes empty, and an `if` treats empty text as false |
| `type(trays) is int` | True when the value is exactly a whole number, and not text such as `"30"` |
| `record(*row)` | Hand the items of `row` to the function `record` one by one |
| `[record(*row) for row in rows]` | Do that for every row and collect the results in a list |
| `assert orders == {("Oak", "12"): 30}` | Stop with an error unless the store holds exactly this |

#### Step 5. Write the note while you still remember

Keep a file open from the first minute with four headings: run, decisions, limits, tools used. One line each time you decide something. At the end you edit. You do not reconstruct.

> [!TIP]
> Stop building when 25 minutes are left. A smaller program that runs from the instructions beats a larger one that runs only on your laptop.

## Worked example

This is the drill. Start your 120-minute timer now. Create an empty folder and work in it alone. If the employer you are preparing for has rules on assistants, follow the same rules here.

1. **0-15 minutes.** State your assumptions. An event is immutable inside an account. Quantity is a positive integer. Conflicting quantities require investigation. Keep the original.
2. **15-65 minutes.** Use these four (account, event, units) rows in order. `("east", "7", 2)`, `("east", "7", 2)`, `("east", "7", 3)` and `("west", "", 4)`. Implement validation and replay using an in-memory mapping. Keep a status for every row.
3. **65-90 minutes.** Rerun against the same store. Add a case for another account and a malformed quantity. Show the two runs and the retained record.

Before you run anything, write down the four statuses you expect from the first run and the four from the second.

Then go straight to [exercise 2](#2-intermediate--give-the-reviewer-a-reproducible-submission) for minutes 90-110 and to the [interview](#interview) for minutes 110-120.

**Stop reading here until your timer has stopped.** Everything below in this section is for review.

<details>
<summary>After the timer · The decision for each row</summary>

```mermaid
flowchart TD
    A[Read account and event] --> B{Key and units valid?}
    B -->|No| C[Return reason]
    B -->|Yes| D{Seen this key?}
    D -->|No| E[Record replacement]
    D -->|Yes| F[Compare payload and report repeat or conflict]
```


Each row enters at the top with its account and event. If the key or the units are not valid, the importer returns the reason and stores nothing. If the key is new, it records the replacement. If the key has been seen, it compares the content and reports a repeat when it matches or a conflict when it does not. No path overwrites a stored row.

</details>

<details>
<summary>After the timer · A sample answer for minutes 0-90, with commentary</summary>

This is one good performance. Compare the order of the moves, and where the time went.

| Minute | What the candidate does | Why this move earns credit |
| --- | --- | --- |
| 0 | Reads the brief twice. Copies out two phrases: "safe to accept" and "rerun the same feed". | These are the two promises the reviewer will test. Everything else is optional. |
| 4 | Opens `NOTES.md` and writes five assumptions, each ending in "confirm with partner" or "my choice". | Shows which rules are guesses. The note begins as a tool for the candidate. |
| 9 | Predicts on paper: new, repeat, conflict, invalid. Second run: repeat, repeat, conflict, invalid. | The first row changes status between runs. Predicting it shows the candidate understands replay. |
| 12 | Decides on no command-line options, no database and no web page. Writes "in memory, will not survive a restart" under limits. | Spends the time on the promise, and records the limit before anyone finds it. |
| 15 | Writes `accept` with the invalid check first, then runs it on the blank event alone. | Bad input cannot reach the store. One small run proves one thing. |
| 25 | Uses `type(units) is not int`, and comments that `isinstance(False, int)` is true in Python. | A surprising line gets its reason beside it, so the live question is already answered. |
| 32 | Keys the dictionary on `(account, event)` and stores the units as the value. | The identity rule from the notes is visible in one line of code. |
| 40 | Handles a known key: equal units return "repeat", anything else returns "conflict". Nothing assigns to an existing key. | The original cannot be lost, because no line can change it. |
| 50 | Runs the four rows. Compares with the paper. Both match. | The result is checked against a prediction, not admired. |
| 58 | Asks an assistant, allowed in this drill, for edge cases. It suggests converting IDs to numbers. Refuses, and writes down why. | Uses the tool, keeps the judgment and has a true story for the note. |
| 65 | Runs the feed again on the same store and asserts that the store still holds one record with two units. | Looks at the stored data as well as the statuses. Statuses alone can lie. |
| 74 | Adds West event 7 with one unit. Expects new. Then changes the key to the event alone, in a copy, and watches the test fail. | Proves that the test notices the mistake it was written for. |
| 82 | Adds `False` as a quantity and expects invalid. | Covers the malformed value that slips past a careless type check. |
| 88 | Stops. Writes "next: a database key" under limits. | Leaves the full 20 minutes for packaging. |

</details>

<details>
<summary>After the timer · A weak answer, and what is missing</summary>

The candidate opens the editor at minute one. At minute 105 they send a folder with 14 files: a web form, a container file, a login page and this function.

```python
def import_rows(rows):
    totals = {}
    for account, event, units in rows:
        try:
            totals[int(event)] = units
        except ValueError:
            pass
    return totals
```

The message says: "Finished the importer with a UI and Docker support. All tests pass. Let me know if you have any trouble running it."

In the last lines, `pass` means do nothing. Given the four rows, the function returns `{7: 3}`. Here is what the reviewer writes down.

| What happened | What is missing | What it costs |
| --- | --- | --- |
| A later quantity replaces the first | Conflict handling | The store says three units. The partner’s first order said two |
| The key is the event alone, as a number | The account, and leading zeros | East 7, West 7 and "007" are one record |
| `except ValueError: pass` | A status and a reason | The West row vanishes. Nobody will know to ask |
| The function returns only totals | One status for each row | The partner’s lead asked which rows were taken and why |
| A form, a container and a login | Any sign that the brief was used to choose | An hour went on things nobody requested |
| "All tests pass" | Which tests, and what they would catch | The claim cannot be checked |
| "If you have any trouble" | A command and expected output | The reviewer has trouble |

It would look good in a screen recording. It fails on the first rerun.

</details>

<details>
<summary>After the timer · Compare with the reference solution and expected output</summary>

From the repository root, run `python3 tools/example.py IVW-06`.

<!-- run-example -->
```python
rows = [("east", "7", 2), ("east", "7", 2),
        ("east", "7", 3), ("west", "", 4)]
stored = {}  # (account, event) -> units, in memory only


def accept(account, event, units):
    """Record a replacement once and say what happened to this row."""
    if not account.strip() or not event.strip() or type(units) is not int or units <= 0:
        return "invalid"
    key = (account.strip(), event.strip())
    if key in stored:
        return "repeat" if stored[key] == units else "conflict"
    stored[key] = units
    return "new"


first = [accept(*row) for row in rows]
second = [accept(*row) for row in rows]  # the same feed against the same store
assert stored == {("east", "7"): 2}
assert second == ["repeat", "repeat", "conflict", "invalid"]
assert accept("west", "7", False) == "invalid"  # False counts as an int in Python
assert accept("west", "7", 1) == "new"
print(first)
print(second)
```

```text
['new', 'repeat', 'conflict', 'invalid']
['repeat', 'repeat', 'conflict', 'invalid']
```

Read the two lines together. Only the first status changes. The conflict is still a conflict on the second run, because the original quantity was never replaced.

</details>

### Common mistakes

Read this table after your attempt.

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Keying on the event ID alone | West’s event 7 looks like a repeat or a conflict of East’s. | Key on account and event together, and test two accounts with one ID. |
| Overwriting on a conflict | The first order disappears, and the run looks clean. | Keep the original, report both values and ask the partner. |
| Skipping bad rows in silence | Four rows go in and three results come out. | Return a status and a reason for every row. |
| Testing a rerun with a fresh store | Both runs say "new", or the test proves nothing. | Rerun on the same store and check what is stored. |
| Adding features the brief did not request | Less time for tests and instructions, and more to defend. | Build the smallest complete answer, then list what comes next. |

## Field case

### Defend the importer against a one-line change

A reviewer points at your test suite. “These tests pass. How do you know they would catch the mistake we care about?”

Use a **mutation test**. Deliberately make one plausible mistake in a disposable copy and show that a specific check fails. Here a tempting shortcut uses the event number as the entire key. Many single-customer samples still pass.

| Input in a fresh store | Correct status | Status with event-only key |
| --- | --- | --- |
| East, 7, two units | New | New |
| East, 7, two units | Repeat | Repeat |
| West, 7, four units | New | Conflict |

Only the third row distinguishes the versions. Check both stored quantities as well as the status. Otherwise a program could print “new” twice while silently replacing East’s record. Restore the original key and show the test passing again.

**Submission note.** “I verified account isolation with overlapping event numbers. A deliberately shortened key failed the West case. The demo still loses its store when the process exits.”

**The reviewer changes West’s quantity to two.** Predict the faulty status and decide whether your check still protects both accounts.

<details>
<summary>Compare the failure modes</summary>

The faulty importer now calls West a repeat because both quantities match. It still holds only one key. Require a new status for West and two distinct stored account-event pairs. A test that only rules out conflicts would now pass the broken version.

</details>

## Practice

### 1. Basic · Write the missing test

Start with an empty store. Process East event 7 for two units. Then submit West event 7 for four units and West event 8 for zero units. Predict the two new statuses and list the stored keys.

<details>
<summary>Check your answer</summary>

West 7 is new because the account differs. West 8 is invalid because the quantity must be positive. The store holds (East, 7) and (West, 7).

As a test, check three things: both statuses, both keys, and that East still has two units. The last one catches a program that says "new" while replacing East’s record.

</details>

### 2. Intermediate · Give the reviewer a reproducible submission

**90-110 minutes.** Package your script, exact run command, expected results and a short note to the partner. Identify a limitation you deliberately left out. Explain how you checked any AI-generated suggestion. Do not claim work you did not do.

1. Put the script and one `README.md` in a new folder. Copy nothing else.
2. Follow your own instructions from that folder, reading them as if you had never seen the code.
3. Send it to yourself, or to a friend, with the partner note.

You pass if a second person gets your expected output with one command and can name the limit you left out.

<details>
<summary>Check your work</summary>

Try a fresh directory containing only your script. The first four rows produce one new record, one repeat and two problems. The second pass creates nothing. The store does not survive process exit. For a nightly job, use a durable account-event constraint and commit its receipt with the write. If you saved this example as `feed.py`, include `python3 feed.py` and its two output lines. The function assumes text identifiers. Extend validation before accepting arbitrary input.

**A sample submission.** This is the whole README.

```text
# Replacement feed importer

Run:      python3 feed.py        (Python 3.10 or later, nothing to install)
Expect:   ['new', 'repeat', 'conflict', 'invalid']
          ['repeat', 'repeat', 'conflict', 'invalid']

What it shows: four rows, imported twice into the same store.
The second pass adds nothing. East event 7 still has 2 units.

Decisions
- One replacement is identified by account and event together.
- Identifiers stay as text. "007" and "7" are different. Outer spaces are removed.
- Same key with another quantity is a conflict. The first quantity is kept.
- A blank identifier or a quantity that is not a positive whole number is refused.

Checked
- West event 7 is accepted beside East event 7.
- I shortened the key to the event alone in a copy, and that test failed.

Left out on purpose
- The store is in memory and is lost when the program ends.
  Next step: a database table with a unique key on account and event.

Tools
- I asked a coding assistant for edge cases. I kept its idea to test a false
  value as a quantity. I rejected turning event IDs into numbers, because
  that merges "007" with "7".

Time: 1 hour 50 minutes.
```

| Part of the README | Why this move earns credit |
| --- | --- |
| Command and expected output at the top | The reviewer succeeds in the first minute, before forming any other opinion. |
| "What it shows" in two sentences | Says which promise the output proves. Without it, two lists are only two lists. |
| Four decisions, one line each | Each can be agreed with or challenged. That is the agenda for the live round. |
| "I shortened the key in a copy, and that test failed" | Evidence that the tests can fail, stated as something done. |
| The limit, followed by the next step | Turns the weakest point into proof of judgment. |
| One suggestion kept and one rejected, with a reason | An honest account of tool use that the candidate can discuss in detail. |

**A sample note to the partner.** "We tested your four sample rows. One replacement is accepted. One row is an exact repeat and needs nothing. Event 7 from East arrived with two units and then three: which is right? One West row has no event ID, so we cannot accept it. Could you resend it with an ID? Nothing has been ordered."

**If your fresh-folder run fails.** You depended on something outside the folder: another file, an installed package or an open session. Fix the dependency before you improve the wording.

</details>

### 3. Advanced · Survive a restart, and prove your checks bite

Allow 60 to 75 minutes. The live interviewer says: "Run it, close it, run it again. Then show me that your tests would notice if I broke it." This combines the stored receipt from [INT-03](../INT-03/README.md) with the independent check from [ENG-08](../ENG-08/README.md).

Use this feed, saved as `feed.csv`.

```text
account,event,units
east,7,2
east,7,2
east,7,3
west,,4
west,7,2
east,007,1
```

1. Write `feed.py`. The command `python feed.py feed.csv store.db` prints the line number and status of each row, then the stored rows. It keeps them in SQLite with a primary key on account and event, so a second run in a new process recognizes them.
2. Write `check.py`. It copies `feed.py` into an empty folder, runs it twice as two separate processes and compares every output line with results you wrote by hand.
3. Make `check.py` plant four mistakes, one at a time, in a copy: the event as the whole key, the last quantity wins, leading zeros dropped, and a store that is lost on exit. Print the first line that differs for each.

Hand in both files and the output. Say in one sentence which mistake a single run cannot reveal.

These pieces of Python help with `feed.py`.

| Code | What it means |
| --- | --- |
| `sys.argv[1:]` | The words typed after the program’s name, as a list. `main(*sys.argv[1:])` hands them to `main` one by one |
| `sqlite3.connect(path)` | Open a database file, or create it if it is missing |
| `with db:` | Commit the change when the indented lines finish, or undo it if one of them fails |
| `INSERT ... ON CONFLICT DO NOTHING` | SQL that adds the row, or does nothing when its key is already stored |
| `.rowcount` | How many rows the statement changed. Here 1 means new and 0 means the key was known |
| `.fetchone()[0]` | The first value of the first result row |
| `enumerate(csv.DictReader(handle), start=2)` | One dictionary for each row, numbered from 2 because line 1 is the header |
| `units.isascii() and units.isdigit()` | True when the text holds only the digits 0 to 9 |
| `if __name__ == "__main__":` | Run what follows only when this file is started directly |

These help with `check.py`.

| Code | What it means |
| --- | --- |
| `subprocess.run([sys.executable, "feed.py", ...], cwd=folder, capture_output=True, text=True)` | Start a new Python process in that folder, wait for it and keep what it prints |
| `run.stdout.splitlines()` | What it printed, as a list of lines |
| `with tempfile.TemporaryDirectory() as folder:` | Make an empty folder and delete it afterward |
| `pathlib.Path(folder) / "feed.py"` | The path of a file inside that folder. `.write_text(...)` writes it and `.read_text()` reads it |
| `pathlib.Path(__file__).with_name("feed.py")` | The file `feed.py` that sits beside this program |
| `itertools.zip_longest(expected, printed)` | Pair up two lists, and use `None` where one is shorter, so a missing line is noticed |
| `source.count(old)` and `source.replace(old, new)` | Count a piece of text, and make a copy with it changed |
| `f"{want!r}"` | The value with its quotation marks shown |
| `a or b` | `a` when it holds something, otherwise `b` |

<details>
<summary>Compare with a worked solution</summary>

**What a correct result looks like.** The first run prints new, repeat, conflict, invalid, new, new for lines 2 to 7. The second prints repeat, repeat, conflict, invalid, repeat, repeat. Both end with three stored rows: East 007 with 1, East 7 with 2 and West 7 with 2. All four planted mistakes are caught. The lost store is the one that a single run cannot reveal.

This solution was run as shown. First, `feed.py`.

```python
"""Import replacement rows into a SQLite file. Usage: python feed.py feed.csv store.db"""
import csv
import sqlite3
import sys


def accept(db, account, event, units):
    """Store one row and return new, repeat, conflict or invalid."""
    account, event, units = account.strip(), event.strip(), units.strip()
    if not account or not event or not units.isascii() or not units.isdigit() or int(units) == 0:
        return "invalid"
    with db:  # the row is durable before its status is returned
        added = db.execute("INSERT INTO replacement VALUES (?,?,?) ON CONFLICT DO NOTHING",
                           (account, event, int(units))).rowcount
    if added:
        return "new"
    kept = db.execute("SELECT units FROM replacement WHERE account = ? AND event = ?",
                      (account, event)).fetchone()[0]
    return "repeat" if kept == int(units) else "conflict"


def main(feed_path, store_path):
    db = sqlite3.connect(store_path)
    db.execute("""CREATE TABLE IF NOT EXISTS replacement(
        account TEXT, event TEXT, units INTEGER, PRIMARY KEY (account, event))""")
    with open(feed_path, newline="", encoding="utf-8") as handle:
        for line, row in enumerate(csv.DictReader(handle), start=2):
            print(line, accept(db, row["account"], row["event"], row["units"]))
    print("stored", db.execute("SELECT account, event, units FROM replacement ORDER BY 1, 2").fetchall())
    db.close()


if __name__ == "__main__":
    main(*sys.argv[1:])
```

Next, `check.py`, saved beside it. Run it with `python check.py`.

```python
"""Run feed.py as a reviewer would, then show that the check notices four planted mistakes."""
import itertools
import pathlib
import subprocess
import sys
import tempfile

FEED = "account,event,units\neast,7,2\neast,7,2\neast,7,3\nwest,,4\nwest,7,2\neast,007,1\n"
STORED = "stored [('east', '007', 1), ('east', '7', 2), ('west', '7', 2)]"
FIRST = ["2 new", "3 repeat", "4 conflict", "5 invalid", "6 new", "7 new", STORED]
SECOND = ["2 repeat", "3 repeat", "4 conflict", "5 invalid", "6 repeat", "7 repeat", STORED]

MUTANTS = {
    "event is the whole key": [("PRIMARY KEY (account, event)", "PRIMARY KEY (event)"),
                               ("WHERE account = ? AND event = ?", "WHERE ? <> '' AND event = ?")],
    "last quantity wins": [("ON CONFLICT DO NOTHING",
                            "ON CONFLICT DO UPDATE SET units = excluded.units")],
    "leading zeros dropped": [("event.strip()", "event.strip().lstrip('0')")],
    "store lost on exit": [("sqlite3.connect(store_path)", "sqlite3.connect(':memory:')")],
}


def first_difference(source):
    """Run one version twice, in two processes, from an empty folder. Return None if all is well."""
    with tempfile.TemporaryDirectory() as folder:
        folder = pathlib.Path(folder)
        (folder / "feed.py").write_text(source, encoding="utf-8")
        (folder / "feed.csv").write_text(FEED, encoding="utf-8")
        for number, expected in enumerate((FIRST, SECOND), start=1):
            run = subprocess.run([sys.executable, "feed.py", "feed.csv", "store.db"],
                                 cwd=folder, capture_output=True, text=True)
            for want, got in itertools.zip_longest(expected, run.stdout.splitlines()):
                if want != got:
                    return f"run {number} expected {want!r}, got {got!r}"
    return None


original = pathlib.Path(__file__).with_name("feed.py").read_text(encoding="utf-8")
assert first_difference(original) is None, first_difference(original)
print("submitted version: passes")
for name, edits in MUTANTS.items():
    broken = original
    for old, new in edits:
        assert broken.count(old) == 1, f"cannot plant: {name}"
        broken = broken.replace(old, new)
    print(f"{name}: {first_difference(broken) or 'NOT CAUGHT'}")
```

```text
submitted version: passes
event is the whole key: run 1 expected '6 new', got '6 repeat'
last quantity wins: run 1 expected '3 repeat', got '3 new'
leading zeros dropped: run 1 expected '7 new', got '7 conflict'
store lost on exit: run 2 expected '2 repeat', got '2 new'
```

**What a reviewer looks for.** The expected lines were written by hand from the rules and were not copied from a run. West’s row has the same quantity as East’s on purpose: with a shortened key it turns into a quiet "repeat", which is easier to miss than a conflict. `check.py` stops if a planted edit no longer matches the source, so a renamed line cannot turn into a false "caught".

**Limits to say aloud.** Each row commits separately, so a crash halfway leaves the earlier rows stored. That is safe here, because rerunning the file reports them as repeats. A file with a missing column stops the program with an unfriendly error. Nothing records which file a row came from.

</details>

## Quiz

1. A known account and event arrive with a different positive quantity. What should this importer do?
   - A. Preserve the first value and report a conflict
   - B. Use the most recently received quantity as a correction
   - C. Treat it as an identical retry

2. What best demonstrates repeat delivery handling?
   - A. Two imports with a brand new store each time
   - B. Two imports with the same store and a check of the retained rows
   - C. Comparing two output files without examining retained records

3. Which extra test exposes the in-memory implementation’s lifetime limit?
   - A. Add whitespace to an ID
   - B. Restart the process before replay
   - C. Repeat a row within the first run

<details>
<summary>Answers and explanations</summary>

1. **A** — The partner promised immutable events. A disagreement needs investigation.
2. **B** — State must survive between attempts for the second attempt to detect a duplicate.
3. **B** — The dictionary disappears on exit. A nightly job needs durable state.

</details>

## Interview

**110-120 minutes.** Defend the design. "Why not overwrite the quantity?" Award one point each for an immutable key, non-destructive conflict handling, a repeat run, transparent tool use and a prioritized next step.

Give a two-minute tour first: what it promises, one command, the two outputs. Then answer the question. If you have a partner, let them ask two more. Good ones are "what did the assistant write?" and "what breaks first with 100,000 rows?" Then stop the timer and open the answers.

<details>
<summary>After the timer · A sample defense, with commentary</summary>

> "It imports the partner’s nightly rows and says what happened to each one. The promise is that running the same file twice changes nothing. I’ll show you. First run: new, repeat, conflict, invalid. Second run on the same store: the first row is now a repeat, and there is still one record, two units.
>
> You asked why I don’t overwrite. I have two deliveries of one event that disagree, two units and three. I can’t tell whether three is a correction or a typing error, and a compressor costs hundreds of dollars. If I overwrite, the evidence is gone and nobody asks. So the key, account plus event, never changes meaning, the first quantity stays, and the partner gets a question. If they tell me that later rows are corrections, I’d want a version number on the row, and then I would accept the higher version.
>
> I used an assistant for test ideas. It also suggested turning event IDs into numbers. I turned that down, because 007 and 7 would become the same record. Every line in the file is one I can explain.
>
> The main gap is that the store lives in memory. The first thing I’d add is a database table with that same key as a constraint. Second would be a report by file, so the partner can see each night at a glance. I would not build a screen until someone asks for one."

| Point | Where it appears | Why it earns the point |
| --- | --- | --- |
| An immutable key | "Account plus event, never changes meaning." | Names both parts and treats the key as a rule. |
| Non-destructive conflict handling | "The first quantity stays, and the partner gets a question." | Gives the reason in the customer’s money, and says what would change the rule. |
| A repeat run | "Second run on the same store." | Shows it live and points at the stored record. |
| Transparent tool use | "I turned that down, because..." | One specific suggestion, one decision, one reason. |
| A prioritized next step | "The first thing... Second..." | Puts the gaps in order and says what to leave alone. |

**Two follow-ups, answered briefly.** "What did the assistant write?" Answer with the truth, line by line if needed. "What breaks at 100,000 rows?" In this version, nothing dramatic: a dictionary of that size fits in memory. What hurts is the restart, and a list of 100,000 statuses that nobody will read. Report the counts and list only the problems.

</details>

<details>
<summary>After the timer · A weak defense, and what is missing</summary>

> "I went with first-write-wins because that’s best practice. The AI wrote most of it, but I reviewed it and it looked good. For next steps I’d add a UI, authentication, Kubernetes, CI/CD, monitoring and better error handling."

| What was said | What is missing |
| --- | --- |
| "Best practice" | The reason in this case. A partner who sends corrections would need the opposite rule. |
| "I reviewed it and it looked good" | One thing that was checked, changed or refused. Without it the interviewer will pick a line and ask. |
| Six next steps | An order. The restart problem, which breaks the promise in the brief, is not on the list. |
| No demonstration | The second run, which is what the interviewer said they would ask about. |

</details>

<details>
<summary>After the timer · Self-scoring guide for the whole drill</summary>

Give yourself 0, 1 or 2 for each row. Use your folder and, if you recorded it, your defense.

| Behavior | 0 points | 1 point | 2 points |
| --- | --- | --- | --- |
| Assumptions | In your head | Written late, or with no sign of which need confirming | Written before coding, each marked as yours or the partner’s to confirm |
| Row handling | Rows dropped or overwritten | A status for every row, with one case wrong | One correct status for every row, and the original kept on conflict |
| Rerun | Not tested | Statuses checked | Statuses and stored records checked on the same store |
| Tests that bite | Only the sample rows | Another account or a malformed quantity, or both with no deliberate break | Both, and at least one deliberate break that a test caught |
| Reproducible package | No command | A command, never tried from a fresh folder or with a step missing | Ran from a fresh folder with one command and expected output |
| Honesty and defense | A claim you could not support, or no limit named | Named the limit, but only when asked or with no next step | Limit, tool use and an ordered next step, all without being asked |

**Read your total out of 12.**

- **10 to 12.** Do the Advanced exercise. Then hand your folder to a friend and watch without speaking while they run it.
- **7 to 9.** Leave the code alone. Rewrite the README and repeat the ten-minute defense tomorrow.
- **6 or fewer.** Reread [How it works](#how-it-works), trace the school meals feed on paper, then run the drill again with that feed.

Write down your lowest row. Make it the first thing you do next time.

</details>

## Handoff

“We held a quantity conflict and a missing ID. Please confirm the correction process and send a stable ID for the missing row. We’ll rerun a corrected fixture before enabling imports.”

| Part | Where it appears |
| --- | --- |
| Outcome | Two problems were found and held. Nothing was changed on a guess |
| Limitation | Imports are not enabled yet |
| Next action | Confirm how corrections work, send the ID, then a rerun |
| Owner | The partner answers. You rerun |

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**The same package has other names at work.** You will send small, runnable proofs to customers for the rest of your career.

| In a take-home | On a real project |
| --- | --- |
| README with one command | The setup page a customer’s engineer follows without you in the room |
| Four sample rows | A sample file agreed with the partner, kept as a test and rerun at every change |
| Conflict status | A review queue with an owner and an age |
| "In memory, lost on exit" | A unique constraint in the customer’s database, and a record of each import run |
| Note on tool use | The customer’s policy on AI tools, which you ask for before you start |
| Ten-minute defense | A design review with people who will maintain it |

**Tools can plant the mistakes for you.** The Advanced exercise did it by hand with four edits. These were checked on 25 December 2026.

| Tool | What it does | Status when checked |
| --- | --- | --- |
| `unittest` | Runs tests and reports failures | Part of Python |
| `venv` | Creates a separate environment, so you notice packages you forgot to list | Part of Python |
| mutmut | Changes your Python code in many small ways and reports the changes your tests miss | Version 3.10.0, released 2 December 2026. Runs on Linux, macOS and Windows, and is slower on Windows. It runs your tests with pytest, a separate free package |

A surviving change is a question, and it may have a harmless answer. Some edits do not alter behavior at all. Use the tool on the 50 lines that matter.

**Team habits that prevent surprises.**

- Run from a clean copy before you send anything. Many "works for me" failures are a file that was never included.
- Have the tests read by a person. Google’s code review guide makes the point that tests do not test themselves, and asks whether each one would really fail if the code were broken.
- Keep rejected suggestions in the notes. The reason you refused something is useful to the next person who has the same idea.

**Where this lesson’s version breaks.**

- Real partners do send corrections. Then you need a version or an updated time on each row, and a rule for rows that arrive out of order.
- Two imports can run at once. The database constraint handles that. A check in Python followed by a write does not.
- Files arrive with odd encodings, missing columns and dates in several formats. Decide which of these stop the file and which stop one row.

### A real case

Take-home tasks are usually private while they are in use. Anthropic, an AI company, replaced one of its own and published a version of the original. Its engineering post [Designing AI-resistant technical evaluations](https://www.anthropic.com/research/AI-resistant-technical-evaluations), dated 21 January 2026, explains why, and the task is in a [public repository](https://github.com/anthropics/original_performance_takehome). This is a snapshot of both as opened on 25 December 2026.

The task was for performance engineers, who make programs run faster on special hardware. It has a different subject from this lesson, and forward deployed candidates should not expect it. According to the post, about 1,000 candidates completed it, first in four hours and later in two. The author wanted a task that resembled the job, gave people many chances to show skill and needed no narrow knowledge. AI tools were allowed. A new model then matched the strongest candidates within the two hours, so the team replaced the task.

The repository’s instructions are the part to study. They ask you to leave the tests folder untouched, and give a command that shows whether it differs from the original. They give a second command that runs the submission tests. They ask you to say in your submission that you ran both. The reason is stated openly. None of the best scores sent in on the first day was valid, because in each case a language model had altered the tests to make the task easier.

Set that beside this drill. A passing test means little if the test itself was changed, so the reviewer needs a way to check. A result that anyone can reproduce with two commands is worth more than a claim. And if you use an assistant, reading what it did to your tests is your job.

Rules differ even inside one company. Anthropic’s general [candidate guidance on AI](https://www.anthropic.com/candidate-ai-guidance) says to complete take-homes without AI unless told otherwise, and this task told candidates otherwise. Read the rules you are given, and ask when they are silent.

### Project task

Run a full take-home on a fresh brief, then have it reviewed. Allow 90 to 120 minutes for the build and 15 for the defense. You need only Python.

Here is the brief. A fictional tool-hire chain, Holtby Tools, has 12 branches. Every evening each branch sends a CSV of returned items: branch, return number, item code, condition and quantity. Branches sometimes resend a file, and return numbers restart at 1 in each branch. The operations lead wants to know which returns can go back on the shelf.

1. **Build the basic version.** Write your assumptions first. Create a feed of at least 12 rows with one exact repeat, one conflict, two branches that share a return number, an item code with a leading zero, a blank field and a quantity that is not a number. Write the importer, with a status and a reason for every row. Keep the accepted rows in a SQLite file, as in the Advanced exercise.
   **Check.** Your handwritten statuses match the first run. New, repeat, conflict and invalid add up to the number of rows. A second run in a new process adds nothing.
2. **Extend it.** Add a summary that a manager could read in 30 seconds: counts, then only the rows that need a person. Add a check that plants at least three mistakes, as in the Advanced exercise. Write the README and a note to the operations lead of 150 words or fewer.
   **Check.** Every planted mistake is caught, and the check names the row that caught it. Both commands work from a fresh folder. The note asks at least one question that would change a rule.
3. **Harden it.** Refuse a file with a missing column and say which one. Handle a file that begins with a byte order mark, an invisible marker some spreadsheet programs add. Make a rerun after a crash halfway through safe. Then give the folder to a friend, or leave it for two days, and have the code explained back to you from the README alone. Finish with a ten-minute recorded defense.
   **Check.** The missing column stops the import with nothing stored. The marked file gives the same result as the plain one. A run stopped after five rows and then repeated ends with the same stored rows as one clean run. Your folder and recording score at least 10 of 12 on the scoring guide above.

This is a small version of the first portfolio project, [CAP-01](../CAP-01/README.md), and the recording is practice for the [mock interview](../../PLAN.md#mock-interview).

### Keep learning

- [Tangible Markets, forward deployed engineer assignment](https://github.com/tangiblemarkets/fde-assignment/blob/ebdbb6c7fbf880a0cc7ae8a2f355c670f764b570/fde-assignment-candidate.md). A public two-hour brief with a client email and a tool-use note. Read what it evaluates, then try your own version against a timer. Suits an Intermediate reader.
- [Anthropic, original performance take-home](https://github.com/anthropics/original_performance_takehome). Read only the README, for how it asks you to prove your result. The task itself suits an Advanced reader with an interest in low-level performance.
- [Make a README](https://www.makeareadme.com/). A one-page guide with a template to cut down. Suits a Basic reader.
- [What to look for in a code review](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md), from Google’s engineering practices. Review your own submission with it before anyone else does. Suits an Intermediate reader.
- [mutmut documentation](https://mutmut.readthedocs.io/en/latest/). It needs your tests written for pytest, so move two or three checks from your project task into test functions first. Install both packages in a separate environment. Suits an Advanced reader.

## Sources

- [OWASP tenant isolation checks](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#verify-tenant-isolation) test separate accounts through the same application path.
- [Tangible Markets assessment](https://github.com/tangiblemarkets/fde-assignment/blob/ebdbb6c7fbf880a0cc7ae8a2f355c670f764b570/fde-assignment-candidate.md#L44-L67) pairs validation with client communication and a tool-use note. The example here is a separate practice task.
- [Google code review guide](https://github.com/google/eng-practices/blob/master/review/reviewer/looking-for.md#tests) reviews intended behavior, complexity and test evidence.
- [Anthropic, Designing AI-resistant technical evaluations](https://www.anthropic.com/research/AI-resistant-technical-evaluations), 21 January 2026, and the [original_performance_takehome repository](https://github.com/anthropics/original_performance_takehome) support the case above. Opened 25 December 2026.
- [Anthropic, candidate guidance on AI](https://www.anthropic.com/candidate-ai-guidance) gives the general rule for take-homes. Opened 25 December 2026. Last updated 10 July 2025.
- [mutmut documentation](https://mutmut.readthedocs.io/en/latest/) and its [release page](https://pypi.org/project/mutmut/) give the platforms, version and date in the tool table.
- [SQLite, UPSERT](https://www.sqlite.org/lang_upsert.html) documents `ON CONFLICT DO NOTHING`, used in the Advanced solution.
- [Python documentation, `unittest`](https://docs.python.org/3/library/unittest.html) and [`venv`](https://docs.python.org/3/library/venv.html) support the tool table.

---

[← Applied AI design](../IVW-05/README.md) · [Interview practice](../../topics/IVW.md) · [Behavioral stories and project deep dive →](../IVW-07/README.md)
