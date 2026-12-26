# ENV-04 · Diagnosing a system you cannot reach

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 4 of 6

**50 minutes** · Intermediate · Field exercise · Python 3.10+ for the example · Builds on [OPS-05](../OPS-05/README.md), [SEC-05](../SEC-05/README.md)

**Goal.** Request a redacted support bundle and choose one test that separates your three leading explanations.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

Every customer, person, password and number here is fictional, apart from the public case and the products and links under [Go deeper](#go-deeper) and [Sources](#sources).

**You should be able to**

- Put log entries in time order and say what a missing entry can and cannot tell you. [OPS-05](../OPS-05/README.md#worked-example) teaches this.
- Release only approved fields that hold approved values. [SEC-05](../SEC-05/README.md#key-idea) teaches this.
- Read a short Python program with a list, a dictionary and a function. [ENG-02](../ENG-02/README.md) covers them.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Support bundle.** A package of logs, versions and status checks that a customer collects with a script and reads before sending. New in this lesson.
- **Redaction.** Removing sensitive values from a file before someone else sees it. New in this lesson.
- **Round trip.** One question to the customer and the answer that comes back. New in this lesson.
- **Separating test.** A test for which each of your explanations predicts a different result. New in this lesson.
- **Manifest.** A list that travels with a delivery. Here it says what the collector tried to gather and what it got. Taught in [INT-06](../INT-06/README.md).
- **Allowlist.** A list of what is permitted. Anything missing from the list is left out. Taught in [SEC-05](../SEC-05/README.md).
- **Secret store.** A service that keeps passwords and keys, and controls who may read each one. Taught in [SEC-04](../SEC-04/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. Two log lines come from two machines. One says 10:00:05 and the other says 10:00:03. Did the second event happen first?</summary>

You cannot be sure. The machines' clocks may disagree by a few seconds, which is called clock skew. Times written by one machine are safe to compare. If that was new, reread [How it works in OPS-05](../OPS-05/README.md#how-it-works).

</details>

<details>
<summary>2. The field `status` is approved for sharing. In one record it holds "failed for Mrs Example". May that record leave as it is?</summary>

No. The name of the field is approved and its value is not. Check values against a short list of codes, and hold back anything else. If you said yes, reread the [key idea in SEC-05](../SEC-05/README.md#key-idea).

</details>

**Pick your path.** New to remote support: read in order. Already ask customers for bundles: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Some customers will never let you log in to the failing machine. Each exchange can take a day. Ask for the small set of evidence that tells your explanations apart.

Imagine helping a relative with a dead lamp over the phone. "Plug it into the kitchen socket" takes a minute. If it lights, suspect the first socket. If it stays dark, suspect the lamp.

That request is a **separating test**. You had two explanations, and each one predicted a different result. Compare it with "try switching it off and on again". The lamp would stay dark either way, and you would have used up your relative’s patience to learn nothing.

A **support bundle** is a package of logs, versions and status checks that the customer collects with a script and reads before sending. **Redaction** removes sensitive values from it. A good collector also reports what it held back, so you do not read a gap as good news.

The two tools do different jobs, in this order.

| | Support bundle | Separating test |
| --- | --- | --- |
| Question | What happened, and when? | Which of my explanations is right? |
| When you ask | First, while you know little | Second, once you have a short list |
| What comes back | A few cleaned files and a manifest | One result code |
| How it goes wrong | It leaks a secret, or hides a gap | Two explanations predict the same result |

**Why a customer cares.** They locked the machine for a reason, and they are the ones waiting. An engineer who asks for "all the logs" gives their security reviewer a week of reading. An engineer who asks for three small files and one command, with a reason for each, gets an answer tomorrow.

## Scenario

Osprey Hospital’s pharmacy prints medicine labels with your software. Since 02:11 every print fails, so staff are writing labels by hand. You have no remote access. An operator can run a read-only script, and a security reviewer checks every file before it leaves. One round trip takes a working day.

The database password was changed at 02:10 as planned. The database reports a locked account separately from a wrong password.

You succeed when you can name the cause with evidence, no secret has left the hospital, and the operator has run nothing that changed the system. With a day for each exchange, you want to manage it in two.

```mermaid
sequenceDiagram
    participant E as Engineer
    participant O as Hospital operator
    participant R as Security reviewer
    E->>O: Read-only script and reason for each file
    O->>O: Collect and redact on the server
    O->>R: Bundle with list of held items
    R-->>E: Approved bundle
    E->>O: One test with predicted results
    O-->>E: Result code only
```

Redaction happens on the hospital’s server, before anything moves. The reviewer sees the bundle and its list of held items. The engineer then asks for one test and gets back only a result code.

### How it works

#### 1. Ask for little, and say why

A **round trip** is one question and its answer. Here each one costs a day, so plan the whole exchange before you send the first message. List what you want, why you want it and what you do not want. This is the request you send to Osprey.

| Item | Range | Why we ask | What stays with you |
| --- | --- | --- | --- |
| Print service log | 02:00 to 02:30, server time | Shows the last good print and the first failure | Patient names, passwords, any free text |
| Software version | Now | Tells us which code is running | Nothing sensitive in it |
| Free space on the queue disk | Now | Rules a full disk in or out | File names |

Give the time range with its time zone. A server that keeps UTC and a person who thinks in local time can be hours apart.

#### 2. Send a script that a careful person can read

The operator runs it, so they must be able to check it. Four promises make that possible.

- **Read-only.** It opens files to read and writes only into one new folder.
- **Short.** One file, no downloads and no installation.
- **Local.** It sends nothing. A person carries the result to the reviewer.
- **Honest.** It lists what it read, what it held back and what it could not open.

#### 3. Redact by permission, on the customer’s side

There are two ways to clean a log line. You can hide the parts that look dangerous, or release the parts that are approved. The first needs you to predict every place a secret can hide. The second holds back whatever you failed to predict. SEC-05 called this an **allowlist**, and the worked example shows it catching two leaks that the first way misses.

#### 4. Turn the evidence into a short ranked list

Write each explanation as a sentence that could be wrong. Then ask of each one: does it fit the times, does it fit the codes, and how often does this happen in practice? Keep the ones that fit, and put the likeliest first. Three is usually enough. If you have eight, the evidence is still too thin to choose a test.

#### 5. Choose the test that splits the list

For each test you could ask for, write down what every explanation predicts. Do this before you send it. A test whose predictions are all the same is worth nothing, however easy it is.

```mermaid
flowchart TD
    A[List explanations that fit the evidence] --> B[Write what each predicts for one test]
    B --> C{Do the predictions differ?}
    C -->|No| D[Try another test]
    D --> B
    C -->|Yes| E{Read-only and safe?}
    E -->|No| D
    E -->|Yes| F[Send the test with its result table]
```

The diagram starts with the explanations that fit the evidence. For one candidate test, you write what each explanation predicts. If the predictions are the same, you try another test. If they differ, you ask whether the test is read-only and safe. If it is not, you go back and try another. If it is, you send it together with the table of results and what each one means.

## Worked example

Cover the tables below their headings and predict each one before you read it.

### Step 1. Redact by permission

The collector reads four log lines. The invented password is `blue-heron-7`.

1. `time=02:09 event=print code=OK`
2. `time=02:12 event=db_login code=AUTH_FAILED password=blue-heron-7`
3. `time=02:12 event=db_login retry blue-heron-7`
4. `time=02:13 event=print code=blue-heron-7`

Hiding whatever follows `password=` cleans line 2 and leaks the same secret from lines 3 and 4. Start from nothing instead. Release a field only when its name is approved and its value fits an approved pattern. Count everything else as held.

| Field | Approved values |
| --- | --- |
| `time` | Two digits, a colon, two digits |
| `event` | `print`, `db_login` or `disk_check` |
| `code` | `OK`, `AUTH_FAILED`, `ACCOUNT_LOCKED`, `NO_SPACE` or `TIMEOUT` |

Now take the lines one at a time.

| Line | What the collector sees | What leaves the hospital |
| --- | --- | --- |
| 1 | Three approved fields with approved values | `time=02:09 event=print code=OK`, held 0 |
| 2 | Three approved fields, and `password` is not on the list | The three fields, held 1 |
| 3 | `retry` has no value, so the line breaks the agreed form | "unreadable, held for operator" |
| 4 | `code` is approved, and `blue-heron-7` is not an approved code | `time` and `event`, held 1 |

Line 3 is **malformed**, since `retry` has no value. The collector keeps its text on the server and still prints the line number. Four lines go in and four entries come out.

A password in a log is already exposed to anyone who can read that log. Tell the hospital, so it can stop the logging and change the password again once printing works.

### Step 2. Rank three explanations

Printing worked at 02:09. The login failed at 02:12, two minutes after the change. A full disk or a blocked network would show a different code. Three explanations remain.

| Rank | Explanation | Why it sits here |
| --- | --- | --- |
| 1 | The running service still holds the old password | Services often read a secret once, at startup |
| 2 | The new password was stored incorrectly | A typing or copying mistake fits the same time |
| 3 | Repeated failures locked the account | Possible, but no lock code has appeared so far |

### Step 3. Ask for the test that separates them

"Please restart the service" is tempting. If labels stay broken, you cannot tell the second explanation from the third, and the restart may erase evidence. Ask for this instead.

> "From the label server, log in once with the password now in the secret store. Use the label service’s account. Type the password at the prompt, so it stays out of the command history. Send only the result code. Please try only once, because repeated failures may lock the account."

| Result | Best explanation | Next action |
| --- | --- | --- |
| `OK` | The service holds an old copy | Restart it in an approved window |
| `AUTH_FAILED` | The stored password is wrong | Store the correct one, then repeat the test |
| `ACCOUNT_LOCKED` | The account is locked | Stop the retries, have the database owner unlock it, then repeat the test |

Each explanation predicts a different code, which makes one day’s wait worthwhile. A locked account can hide either of the other two causes, so its row ends with a second test. The password never leaves the hospital.

Put the two candidate tests side by side to see why the login wins.

| Explanation | Restart, then print | One login with the stored password |
| --- | --- | --- |
| Service holds the old password | Labels print | `OK` |
| Stored password is wrong | Labels fail | `AUTH_FAILED` |
| Account is locked | Labels fail | `ACCOUNT_LOCKED` |

### The program

[ENG-02](../ENG-02/README.md#how-it-works) explains functions, loops, lists, dictionaries, `enumerate` and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `import re` | Load Python’s tool for **patterns**. A pattern describes the shape of a piece of text |
| `f"... password={SECRET}"` | An **f-string**. Python replaces the part in braces with its value |
| `r"\d\d:\d\d"` | A pattern. `\d` means one digit, so this fits `02:09`. The `r` tells Python to leave the backslashes alone |
| `"print\|db_login\|disk_check"` | A pattern with three choices. The upright bar means "or" |
| `re.fullmatch(pattern, value)` | Succeeds only if the whole value fits the pattern |
| `line.split()` | Cut a line into pieces at its spaces |
| `part.split("=", 1)` | Cut a piece once, at its first equals sign. A piece with no equals sign gives one part instead of two, which is how line 3 is noticed |
| `any(len(part) != 2 for part in parts)` | True when at least one piece did not give two parts |
| `[... for name, value in parts if name in ALLOWED and ...]` | Build a list from the pairs that pass both tests, the name and then the value |
| `" ".join([str(number), *kept, ...])` | Join the items with spaces. The star puts every item of `kept` into the new list |
| `len(parts) - len(kept)` | The number of fields that stayed behind |
| `re.sub(r"password=\S+", "password=HIDDEN", text)` | Replace every match. `\S+` means a run of characters with no space. The program uses this only to show how the first way of cleaning fails |

The [Regular Expression HOWTO](https://docs.python.org/3/howto/regex.html) introduces patterns from the beginning.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-04`. On Windows, type `python` or `py` where a command here says `python3`.

<!-- run-example -->
```python
import re

SECRET = "blue-heron-7"
log = ["time=02:09 event=print code=OK",
       f"time=02:12 event=db_login code=AUTH_FAILED password={SECRET}",
       f"time=02:12 event=db_login retry {SECRET}",
       f"time=02:13 event=print code={SECRET}"]
ALLOWED = {"time": r"\d\d:\d\d",
           "event": "print|db_login|disk_check",
           "code": "OK|AUTH_FAILED|ACCOUNT_LOCKED|NO_SPACE|TIMEOUT"}

def clean(number, line):
    parts = [part.split("=", 1) for part in line.split()]
    if not parts or any(len(part) != 2 for part in parts):
        return f"{number} unreadable, held for operator"
    kept = [f"{name}={value}" for name, value in parts
            if name in ALLOWED and re.fullmatch(ALLOWED[name], value)]
    return " ".join([str(number), *kept, f"held={len(parts) - len(kept)}"])

report = [clean(n, line) for n, line in enumerate(log, 1)]
naive = re.sub(r"password=\S+", "password=HIDDEN", "\n".join(log))

assert SECRET in naive                      # hiding one field name still leaks
assert SECRET not in "\n".join(report)      # nothing unapproved gets out
assert len(report) == len(log)              # nothing vanishes silently
assert "held" in clean(5, "")
print("\n".join(report))
```

```text
1 time=02:09 event=print code=OK held=0
2 time=02:12 event=db_login code=AUTH_FAILED held=1
3 unreadable, held for operator
4 time=02:13 event=print held=1
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Asking for "all the logs" | The reviewer needs a week, or says no | Ask for one time range and a few items, each with a reason |
| Hiding known secret names | A secret in free text or in another field leaves the site | Release approved fields with approved values and count the rest |
| Reading an empty log as good news | The outage hour may never have been collected | Compare the range you asked for with the range you received |
| Asking for a restart as the first test | Evidence is lost, and two causes still look alike | Ask for a read-only test with a different predicted result for each cause |
| Waiting for the answer before deciding what it means | People bend the result to fit their favorite cause | Send the result table with the request |

## Field case

### A clean error log from the wrong half hour

A shipyard’s crane schedule stopped updating from 05:40 to 06:20. The yard allows no vendor sessions. Its bundle arrives with the note “No errors found, so it must be your software.” You read the **manifest**, the list of what the collector tried to gather.

| File | Asked for | Received |
| --- | --- | --- |
| `app.log` | 05:30 to 06:30 | 06:05 to 06:30. The collector could not read the older file. |
| `database-status.txt` | One snapshot | Taken at 06:45, after recovery |
| `version.txt` | Release number | Complete |

The log starts 25 minutes after the trouble began. The database was checked after it recovered. Write “no evidence for 05:30 to 06:05” in the ticket, and tell the yard which file you still need.

**The reviewer then refuses the older file.** It has crew names in free-text notes. Your two explanations are a database lock and a dropped network link. What do you ask for?

<details>
<summary>Ask for the answer without the file</summary>

Ask an operator who may open the file to count two approved codes inside the yard, `LOCK_TIMEOUT` and `LINK_DOWN`, for each five minutes from 05:30 to 06:05. Ask for the number of unreadable lines as well. The counts carry no names, and the two explanations predict different codes.

Agree on what each result would mean before the count is run. If both counts are zero and 200 lines were unreadable, the question stays open. A yard engineer could then read those lines while you are on the phone.

</details>

## Practice

### 1. Basic · Twelve missing lines

A collector reads 500 log lines and reports 488 entries. It prints no warning. What do you ask before reading the entries?

<details>
<summary>Check your reasoning</summary>

Ask what happened to the other 12 lines, since the failure may be in one of them. Request line numbers and reasons, and leave the raw text with the customer.

</details>

### 2. Intermediate · Extend the bundle

The operator adds a fifth line, `time=02:14 event=disk_check code=NO_SPACE note=blue-heron-7`.

1. Predict the report entry. In a scratch copy, add `print(clean(5, "time=02:14 event=disk_check code=NO_SPACE note=blue-heron-7"))` and compare.
2. Decide whether a full disk now belongs in your three explanations. What does the 02:12 login failure say about it?
3. Write a request to the operator for one read-only check. Include the reason, the exact result you need and what must stay in the hospital.

<details>
<summary>Check your work</summary>

The entry is `5 time=02:14 event=disk_check code=NO_SPACE held=1`. The note is held because its name is not approved.

A full disk is a second problem. It cannot explain a refused login, so keep the password question first. A sample request reads "Please report the percentage of free space on the disk that holds the label queue. It tells us whether printing can resume after the login is fixed. Send the number only and keep file names on the server."

Do not ask anyone to delete files to make space. They may be the only record of the failed labels.

</details>

### 3. Advanced · Five explanations, one round trip

Allow 45 to 60 minutes. Use only the Python standard library.

Withycombe Archive scans old maps. A nightly job uploads the scans to a storage service, and last night nothing arrived. Nobody may log in from outside. The operator gives you ten minutes once a day, and may run only tests that change nothing and send no raw text. You have five explanations and five possible tests. Write a program that chooses what to ask for.

Save this data as `choose.py`. Each test has a time in minutes, two warnings and the result that each explanation predicts, in the same order as `CAUSES`.

```python
CAUSES = ["token expired", "disk full", "firewall rule", "unknown certificate",
          "job never started"]
# name: (operator minutes, changes the system, raw text leaves, result predicted per cause)
TESTS = {
    "connect_once": (6, False, False,
                     ["AUTH_FAILED", "OK", "TIMEOUT", "UNKNOWN_ISSUER", "OK"]),
    "disk_free": (3, False, False, ["SPACE", "FULL", "SPACE", "SPACE", "SPACE"]),
    "job_status": (5, False, False,
                   ["FAILED", "FAILED", "FAILED", "FAILED", "NEVER_STARTED"]),
    "restart_job": (4, True, False, ["FAILED", "FAILED", "FAILED", "FAILED", "OK"]),
    "full_log": (8, False, True,
                 ["AUTH_FAILED", "NO_SPACE", "TIMEOUT", "UNKNOWN_ISSUER", "EMPTY"]),
}
LIMIT = 10                          # minutes the operator can give in one round trip
```

1. Write `groups(names)`. It takes one or more test names and returns the explanations that would still look alike after those tests, grouped by their pattern of results.
2. Write `permitted(names)`. It refuses any set of tests that takes longer than `LIMIT`, changes the system or lets raw text leave.
3. Predict the size of the largest group for each single test. Then let the program find the permitted set whose largest group is smallest. If two sets tie, prefer the quicker one.
4. Write `read(names, seen)`, which lists the explanations that fit the results you got back. Treat the result `NOT_RUN` as "we learned nothing from this test".
5. Read these four answers: `AUTH_FAILED` with `SPACE`, `OK` with `SPACE`, `NOT_RUN` with `SPACE`, and `TIMEOUT` with `FULL`.

Hand in the output and the message you would send to the operator, with its result table.

You also need these pieces of Python.

| Code | What it means |
| --- | --- |
| `TESTS["disk_free"][0]` | The first item stored under that name, here the minutes. `[3][1]` is the result predicted for the second cause |
| `from itertools import combinations` | Load a tool that lists every way to pick some items. `combinations(TESTS, 2)` gives every pair of test names |
| `range(1, 6)` | The numbers 1 to 5. A range stops before its last number |
| `tuple(...)` | Make a fixed group of values. Unlike a list, it can be the key of a dictionary |
| `found.setdefault(key, []).append(x)` | Add `x` to the list stored under `key`, and start an empty list there first if the key is new |
| `sum(...)` and `max(...)` | The total and the largest of several values |
| `min(options, key=lambda names: ...)` | The item with the lowest score. `lambda` writes a small function in one line. If the score is a pair, the second number settles a tie in the first |
| `zip(a, b)` | Walk through two lists together, one item from each |
| `all(...)` | True when every test in the group is true |

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and 3.14. Put it below the data.

```python
from itertools import combinations


def groups(names):
    """Group the causes that would look the same after these tests."""
    found = {}
    for position, cause in enumerate(CAUSES):
        pattern = tuple(TESTS[name][3][position] for name in names)
        found.setdefault(pattern, []).append(cause)
    return found


def permitted(names):
    return (sum(TESTS[n][0] for n in names) <= LIMIT
            and not any(TESTS[n][1] or TESTS[n][2] for n in names))


def largest(names):
    return max(len(causes) for causes in groups(names).values())


def choose():
    options = [names for size in range(1, len(TESTS) + 1)
               for names in combinations(TESTS, size) if permitted(names)]
    return min(options, key=lambda names: (largest(names), sum(TESTS[n][0] for n in names)))


def read(names, seen):
    """List the causes that fit. NOT_RUN fits everything."""
    fits = [cause for pattern, causes in groups(names).items() for cause in causes
            if all(s in ("NOT_RUN", p) for s, p in zip(seen, pattern))]
    return ", ".join(fits) or "no single cause fits, look for two"


for name in TESTS:
    print(name, "permitted" if permitted([name]) else "refused", "largest group", largest([name]))
best = choose()
print("ask for:", " + ".join(best), "| largest group", largest(best))
for seen in [("AUTH_FAILED", "SPACE"), ("OK", "SPACE"), ("NOT_RUN", "SPACE"),
             ("TIMEOUT", "FULL")]:
    print(*seen, "->", read(best, seen))
```

```text
connect_once permitted largest group 2
disk_free permitted largest group 4
job_status permitted largest group 4
restart_job refused largest group 4
full_log refused largest group 1
ask for: connect_once + disk_free | largest group 1
AUTH_FAILED SPACE -> token expired
OK SPACE -> job never started
NOT_RUN SPACE -> token expired, firewall rule, unknown certificate, job never started
TIMEOUT FULL -> no single cause fits, look for two
```

A correct result has these features.

- **No permitted single test is enough.** `connect_once` leaves "disk full" and "job never started" looking the same, because the connection works in both. The full log would separate all five, and it is refused because it carries raw text.
- **Two small tests fit in one trip.** They take 6 + 3 = 9 minutes. Pairing `connect_once` with `job_status` would also separate everything, and it takes 11.
- **`OK` with `SPACE` points at the job by elimination.** Neither test looked at the job. Confirm it with `job_status` tomorrow before you act.
- **A test that was not run removes nothing.** With only the disk result, four explanations remain. A program that read `NOT_RUN` as "no problem" would mislead you.
- **`TIMEOUT` with `FULL` fits no single explanation.** Two things may be wrong at once. Real systems do this, and a table that can say "none of these" protects you from forcing an answer.

A reviewer would ask one more question. Could one cause hide another? Yes. A blocked network gives `TIMEOUT` whether or not the token has expired, so repeat the connection test after the firewall is fixed.

</details>

## Quiz

1. A collector hides any text after the word password. A line reads “login retry with secret maple-4” and leaves the site unchanged. Which design also stops secrets in wording nobody predicted?
   - A. Release only approved fields with approved values
   - B. Add the word secret to the list of hidden words
   - C. Encrypt the bundle before sending it to the vendor

2. Two explanations remain, a wrong stored password and a blocked network path. Which test separates them?
   - A. Restart the service and see whether the error comes back
   - B. Ask for all of last week’s logs with every field included
   - C. Try one login from that server and report wrong password or no answer

3. A bundle’s error log is empty. Its manifest shows that the log for the outage hour could not be read. What can you conclude?
   - A. The application ran without errors during the outage
   - B. The bundle has no evidence about the outage hour
   - C. The collector removed the errors as sensitive data

<details>
<summary>Answers and explanations</summary>

1. **A** — An approved list holds back anything unexpected. A longer list of hidden words misses the next surprise, and encryption still delivers the secret to the vendor.
2. **C** — A wrong password reply means the database answered. Silence points to the path. The other choices give the same picture for both or cost much more.
3. **B** — A missing file supports no claim about health or about why the evidence is absent.

</details>

## Interview

Take two minutes. Production is down at a site that forbids remote access, and you may ask one question today. Score one point each for ranking explanations from evidence, choosing a test with different predicted results, keeping secrets on the customer’s side and saying what the evidence cannot show.

## Handoff

Give the operator the test, its predicted results and the action for each one. Tell the pharmacy lead when you will next report and that handwritten labels continue until a test label prints correctly.

For Osprey, the note to the pharmacy lead could read: "Printing stopped because the label service cannot log in to its database. We have three possible causes and one test that tells them apart. Your operator will run it this afternoon. We will write to you by ten tomorrow with the cause and a time for the repair. Please keep writing labels by hand until we confirm a printed test label." The security reviewer keeps the bundle and the list of held items. The hospital’s database owner decides when to change the exposed password.

## Go deeper

Optional. About 15 minutes to read. The project task adds 90 to 120 minutes.

### In the field

**Real products ship this.** Look at how each one answers the two questions from this lesson: what does it collect, and how does it clean it?

| Tool | What it is for | How it treats sensitive values |
| --- | --- | --- |
| [Troubleshoot](https://troubleshoot.sh/docs/support-bundle/introduction/) | An open-source bundle tool for software running on Kubernetes, a system that runs programs across many machines | A redaction step with built-in rules, to which you add your own |
| [sos](https://github.com/sosreport/sos) | An open-source collector for Linux systems | `sos clean` replaces values such as IP addresses |
| [GitHub Enterprise Server](https://docs.github.com/en/enterprise-server@latest/support/contacting-github-support/providing-data-to-github-support) | A product that customers host themselves | Removes tokens, keys and secrets from the logs in named folders. Covers two days by default |

General tools like these hide what matches a rule, because nobody can write an allowlist for every program. Use their rules as a second net, and let the customer read the result. For your own product you know every field, so you can start from nothing.

**Replace consistently when identity matters.** Sometimes you need to know that two lines concern the same server without knowing which one. `sos clean` gives each address the same stand-in everywhere in the report. It also writes a mapping file that turns the stand-ins back into the real values. Its documentation says that system administrators should keep that file private.

**A bundle is a copy of customer data.** Once it sits in your ticket system, your company is responsible for it. Agree who may open it and when it is deleted. [SEC-06](../SEC-06/README.md#a-real-case) tells what can follow when support files hold live secrets.

**Prepare before the outage.** Good teams run the collector on the day of installation, with the customer’s reviewer in the room. Everyone has then approved the format, and the first bundle doubles as a picture of the system when it was healthy. Comparing "then" with "now" often finds the cause faster than any log.

**Where this lesson’s version breaks.**

- **The fault comes and goes.** One test may land on a good minute. Ask for a count over time.
- **Two faults overlap.** Fix the first, then repeat the test before you announce success.
- **Codes are not enough.** Agree a supervised session, where the operator shares a screen and drives while you watch.
- **The answer comes back in someone’s own words.** "It said something about access" is not a code. Ask for the exact text or a number that the reviewer can approve.

### A real case

On 14 November 2023 the Voyager 1 spacecraft stopped sending readable data to Earth. It was still receiving commands and otherwise working. The probe was about 24 billion kilometers away, so a radio signal took 22.5 hours to arrive and the reply took another 22.5. NASA’s engineers had a round trip of almost two days, and nobody could go and look.

They traced the problem to one of the three onboard computers, which packages data before it is sent. On 1 March 2024 the team sent a command they called a "poke". It gently prompted that computer to try different sequences in its software, in case the fault could be avoided by going around a corrupted section. On 3 March a new kind of signal came back, still in the wrong format. An engineer at the agency’s Deep Space Network decoded it. By 10 March the team knew that it held a readout of the computer’s whole memory, which they could [compare with one received before the fault](https://science.nasa.gov/blogs/voyager/2024/03/15/nasa-engineers-make-progress-toward-understanding-voyager-1-issue/).

The readout [confirmed that about 3% of that memory was corrupted](https://science.nasa.gov/blogs/voyager/2024/04/04/engineers-pinpoint-cause-of-voyager-1-issue-are-working-on-solution/). The team suspected a single chip. It could not say whether a particle from space or old age had broken it, and it said so. The chip could not be repaired, so the engineers moved the affected code to other parts of the memory. They sent the first section on 18 April. On 20 April they [could read the spacecraft’s health again](https://www.jpl.nasa.gov/news/nasas-voyager-1-resumes-sending-engineering-updates-to-earth/).

Take three things from this. When each answer takes two days, a gentle and well-planned question beats a quick one. A copy of the healthy state is worth keeping, because it gives you something to compare a readout with. And you can fix a problem while saying plainly which part of the cause you do not know.

### Project task

Build a support bundle kit that a stranger can run. Allow 90 to 120 minutes. You need Python and its standard library. The customer is Lindale Observatory, whose image processor runs on a server you may never touch. The result prepares you for [CAP-04](../CAP-04/README.md), where a customer sends you a support file from an offline site.

First make a pretend site: a folder with an `app.log` of 60 lines, one for each minute from 01:00 to 01:59, plus a `settings.ini` and a `version.txt`. Write fields as `name=value`, as in the worked example, and choose your own approved names and codes. In `settings.ini`, put one setting on each line below a heading such as `[processor]`.

Plant the words `fake-secret-1` to `fake-secret-4` in four places: a field that is not approved, a line of free text, an approved `code` field, and a line of `settings.ini`. Put all three log secrets inside the time range you will ask for, 01:10 to 01:50, on three different lines. Never use a real password or key for a test like this.

These pieces of Python are new. Each one is in the standard library.

| Code | What it means |
| --- | --- |
| `sys.argv[1]` and `sys.argv[2]` | The first and second words typed after the program’s name |
| `path.read_text()` and `path.exists()` | Read a whole text file. Ask whether a file is there. `path` is a `Path`, from `from pathlib import Path` |
| `out.mkdir()` | Make a new folder. It stops with an error if the folder is already there |
| `configparser.ConfigParser(interpolation=None)` | A reader for `.ini` files. After `reader.read(path)`, `reader["processor"].items()` gives the settings below that heading |
| `json.dumps(data, indent=2)` | Turn a dictionary into JSON text that a person can read |
| `raise SystemExit(2)` | Stop the program with **exit code** 2. The exit code is a number that tells the caller how the program ended. 0 means all is well |
| `hashlib.sha256(path.read_bytes()).hexdigest()` | The file’s digest, a fingerprint computed from every byte |
| `zipfile.ZipFile(path, "w")` | Open a new zip file. Its `write(file, name)` adds one file |

1. **Build the basic version.** Write `collect.py SITE OUT`. It cleans the log with an allowlist, copies only approved settings, and writes a `manifest.json`. The manifest counts lines read, entries released, unreadable lines, lines outside the time range and fields held back. Stop if `OUT` already exists, so that an old bundle never mixes with a new one.
   **Check.** Lines read is 60. Entries released, unreadable lines and lines outside the range add up to it: 40 + 1 + 19 = 60. A search of the output folder for `fake-secret` finds nothing. Use `grep -rn "fake-secret" OUT` on Linux, or `Get-ChildItem OUT -Recurse -File | Select-String "fake-secret"` in PowerShell. Run the same search on the site folder too. It must find four lines, which proves that the search works. The digest of every site file is the same before and after. Print the digests with `sha256sum SITE/*`, or `Get-FileHash SITE/*` in PowerShell.
2. **Extend it to report gaps.** For the log, record the range you asked for and the range you received. For the other two files, record `complete` or `missing`. Finish with exit code 0 for a complete bundle and 2 for a partial one.
   **Check.** In a copy of the site, delete the first 25 lines of the log and the version file, then collect into a new folder. The manifest shows 01:10 to 01:50 asked and 01:25 to 01:50 received, and `version.txt` as missing. The exit code is 2, and there is still a bundle. Read the exit code straight after the run with `echo $?` on Linux, or with `$LASTEXITCODE` in PowerShell. Then delete the 01:35 line as well. The range does not change, so ask yourself which count gives the hole away.
3. **Harden it for the reviewer.** Add `--dry-run`, which lists what would be read and writes nothing. Pack the result into one zip file and print its digest. Add `--never FILE`, where the operator lists words that must not leave. Search the finished text for them before writing anything. If one is found, name the file it is in and never print the word. The list itself stays on the site.
   **Check.** The dry run creates no folder. Put `fake-secret` in the never list. Your correct program still finishes with exit code 0. Now break your allowlist on purpose by letting `code` hold any value, which is the pattern `.*`. The program stops with exit code 3 and leaves neither a folder nor a zip file. Search the text before you zip it: a search through a compressed zip file can find nothing even when the secret is inside. Finally, give a colleague the script and one page of instructions. They can say what it reads, run it and tell you what was held, without asking you a question.

The commands in this task were run on Windows 11 and on Linux. They have not been tried on a Mac.

### Keep learning

- [Effective troubleshooting](https://sre.google/sre-book/effective-troubleshooting/), chapter 12 of Google’s Site Reliability Engineering book, free online. Read "Diagnose" and "Negative Results Are Magic". Suits an Intermediate reader.
- [Linux performance analysis in 60,000 milliseconds](https://netflixtechblog.com/linux-performance-analysis-in-60-000-milliseconds-accc10403c55) from Netflix. Ten read-only commands for the first minute on a slow server, with what each one tells you. A good source of items to ask an operator for. Suits an Intermediate reader.
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Read "Data to exclude" to learn what should never have been in the log. Suits an Intermediate reader.
- [Troubleshoot redactors](https://troubleshoot.sh/docs/redact/redactors/). See how a real tool lets you write your own hiding rules, and think about what each rule would miss. Suits an Advanced reader.

## Sources

- [Google SRE on troubleshooting](https://sre.google/sre-book/effective-troubleshooting/) describes testing a short list of possible causes and explains why negative results are useful.
- [Troubleshoot on redaction](https://troubleshoot.sh/docs/redact/) says that collected data often contains passwords and tokens, and that its bundles include a redaction phase.
- [GitHub Enterprise Server support data](https://docs.github.com/en/enterprise-server@latest/support/contacting-github-support/providing-data-to-github-support) shows a real vendor bundle with sanitized logs and a stated time range.
- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md#data-to-exclude) lists tokens, passwords and sensitive personal data among the values to remove or mask.
- [The sos clean manual page](https://github.com/sosreport/sos/blob/main/man/en/sos-clean.1) describes consistent replacement and the private mapping file.
- NASA’s posts of [15 March](https://science.nasa.gov/blogs/voyager/2024/03/15/nasa-engineers-make-progress-toward-understanding-voyager-1-issue/), [4 April](https://science.nasa.gov/blogs/voyager/2024/04/04/engineers-pinpoint-cause-of-voyager-1-issue-are-working-on-solution/) and [22 April 2024](https://www.jpl.nasa.gov/news/nasas-voyager-1-resumes-sending-engineering-updates-to-earth/) are the sources for the real case.

The tool pages were read on 25 December 2026. Check the current version before you rely on a detail.

---

[← Corporate proxies and private certificates](../ENV-03/README.md) · [Customer environments](../../topics/ENV.md) · [Versions, upgrades and compatibility →](../ENV-05/README.md)
