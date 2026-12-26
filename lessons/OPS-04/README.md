# OPS-04 · Delivery pipelines and rollback

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 4 of 10

**45 minutes** · Intermediate · Python 3.10+ with SQLite · Builds on [OPS-02](../OPS-02/README.md), [ENG-05](../ENG-05/README.md)

**Goal.** Limit a release to one account and verify that turning it off leaves both older reads and writes working.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

The core lesson runs on your own machine with Python and its built-in SQLite database. Every person, company, account and ticket here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Explain what an image is and why a digest names one exact image. [OPS-02](../OPS-02/README.md#key-idea) teaches this.
- Say what a contract between two programs is, and read a test that uses `assert`. [ENG-05](../ENG-05/README.md#key-idea) teaches both.
- Read three short SQL statements: one that creates a table, one that inserts a row and one that selects a value. The first section of the [sqlite3 tutorial](https://docs.python.org/3/library/sqlite3.html#tutorial) in the Python documentation is enough. [APP-01](../APP-01/README.md#worked-example) uses the same statements.
- Helpful: read an exit code, from [OPS-01](../OPS-01/README.md#how-it-works).

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Delivery pipeline.** A fixed sequence of automated steps that takes a change from source code to running software. Each step can stop the change. New in this lesson.
- **Artifact.** The packaged program that a pipeline builds, such as a container image. The same artifact moves through every later step. New in this lesson.
- **Feature flag.** A setting that code reads while it runs to choose between an old behavior and a new one. Changing it needs no new deployment. New in this lesson.
- **Canary.** The small group that receives a change first, so you can compare outcomes before everyone gets it. New in this lesson.
- **Rollback (release).** Returning a service to a behavior that is known to work. It does not undo data already saved. New in this lesson.
- **Schema (database).** The layout of a database: its tables, their columns and the type of each column. A change to it is called a migration. New in this lesson.
- **Smoke check.** A short test of one important user action, run right after a deployment. New in this lesson.
- **Contract.** The agreement between two programs about what each value is called, what type it has and what it means. Taught in [ENG-05](../ENG-05/README.md).

**Ready check**

<details>
<summary>1. You tested a container image on Monday. On Friday you rebuild from the same Dockerfile and deploy the rebuild. Which image did your tests cover?</summary>

Only Monday’s. The rebuild may start from a newer base image or fetch newer packages, so it can differ from what you tested. Deploy the image you tested, named by its digest. If that was unfamiliar, reread [part 4 of How it works in OPS-02](../OPS-02/README.md#how-it-works).

</details>

<details>
<summary>2. An older program writes two values to a table. A newer program expects three. Which kind of test catches the disagreement before customers do?</summary>

A contract test. It runs one side against the other side’s real expectations and fails when they disagree about names, types or meaning. If you were unsure, reread the [key idea in ENG-05](../ENG-05/README.md#key-idea).

</details>

**Pick your path.** New to releases: read in order. Know what a flag, a canary and a migration are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A delivery pipeline is a repeatable sequence of checks and release steps. A rollback returns the service to a known working behavior. The database may already contain changes from the new release.

A school adds an optional emergency phone field. If an older form still submits a student’s name and class, the database must know which fields those values belong to. Testing only the new form could leave the school unable to switch back.

Separate deploying code from enabling behavior. A **feature flag** can send only one account through the new path while everyone runs the same binary. A **canary** is the small group exposed first so you can compare outcomes before expanding. Pick a meaningful group, an observation window and a stop rule beforehand. Zero errors from a pilot account that received zero relevant requests tells you little.

A release changes three things, and each one is undone in a different way.

| What changed | How you undo it | What it cannot undo |
| --- | --- | --- |
| Behavior, chosen by a flag | Turn the flag off. This takes seconds | Actions the new behavior already took |
| Code, shipped as an artifact | Deploy the previous artifact again. This takes minutes | Data the new code already wrote |
| Data and schema | Usually you cannot. You repair it or move forward | Messages, pages and payments that already left the system |

A customer cares because the last column is where the cost sits. A page that was never sent and an invoice that went out with the wrong amount stay wrong after every rollback. The plan for a release has to say who finds those cases and puts them right.

## Scenario

A new routing rule should prioritize payment outages. A process can start successfully while sending urgent tickets to the wrong queue. Release to one fictional account first, then prove the previous behavior still works after a schema change.

A **feature flag** selects a behavior at runtime. A **canary** exposes a change to a small group before wider release. Reverting the flag can limit harm while the team decides whether to restore an older application build.

The service belongs to Quillhaven Software, which runs a support desk for business accounts. Nomvula owns the release. Hamid leads the support team that works the on-call queue. Two accounts appear in the rehearsal: Alder, which volunteered to go first, and Birch, which stays on the old rule. You succeed when an urgent Alder ticket that goes astray is caught by a check, the flag is turned off, the same ticket then reaches on-call, and an older version of the program can still read and write.

### How it works

#### 1. A pipeline is a series of gates

A **delivery pipeline** runs the same steps in the same order for every change. Each step answers one question. A “no” stops the change where it stands.

| Stage | Question it answers | A failure means |
| --- | --- | --- |
| Build | Can we package this exact source into one artifact? | Nothing to test yet |
| Test | Does the artifact do its job, and does it honor its contracts? | The artifact is never deployed |
| Migrate | Can the database take the new layout while the old program keeps working? | The schema is left unchanged |
| Deploy | Is the new artifact running, with the new behavior switched off? | The previous artifact keeps serving |
| Release | Does the new behavior work for one small group? | The flag is turned off |
| Observe | Does it keep working for long enough, on enough real cases? | The release does not widen |

The pipeline is a program, so it reports the way programs do. Each stage exits with code 0 to pass and a nonzero code to stop.

#### 2. Build once and promote the same artifact

The **artifact** is the packaged program. For a containerized service it is the image from OPS-02, named by its digest. Build it once and move that same version through testing and deployment. A rebuild between stages can pull a newer base image or library, and then the thing you ship is not the thing you tested.

#### 3. Deploying and releasing are separate steps

To **deploy** is to put new code on the servers. To **release** is to let users experience the new behavior. A **feature flag** separates the two. The code contains both paths and asks a setting which to take.

```python
if account in enabled:
    queue = new_rule(ticket)
else:
    queue = old_rule(ticket)
```

With an empty `enabled` set, every account takes the old path, so you can deploy on Tuesday with nobody affected. Releasing is then a change to the set, and so is un-releasing.

#### 4. A canary needs a group, a window and a stop rule

Turn the flag on for a small group first. That group is the **canary**. Decide three things before you start, and write them down.

- **The group.** Pick one that will exercise the change. An account that never sends urgent tickets cannot test urgent routing.
- **The window.** Say how long, or how many relevant cases, you will observe before deciding.
- **The stop rule.** Name the result that turns the flag off, with nobody needing to debate it.

For this release the rule is short. Any urgent ticket from the canary account that does not reach on-call stops the release. Fewer than three urgent tickets in the window means no verdict yet. [OPS-09](../OPS-09/README.md) goes further and automates the decision to abort.

A **smoke check** is a short test of an important user action after deployment. Here it sends one synthetic urgent ticket and checks which queue it lands in. A process that starts cleanly has passed a technical check. Only a smoke check tells you the business rule works.

The flag moves through these states.

```mermaid
stateDiagram-v2
    [*] --> Dark: deploy with flag off
    Dark --> Canary: enable for Alder
    Canary --> Wider: window passes
    Canary --> Disabled: stop rule hit
    Disabled --> Reconciled: review affected tickets
    Wider --> [*]
    Reconciled --> [*]
```

The diagram shows the new code deployed dark, with the flag off. Enabling the flag for Alder starts the canary. If the observation window passes, the release widens to more accounts. If the stop rule is hit, the flag is disabled. The release does not end there. It ends when someone has reviewed the tickets that were handled while the flag was on.

#### 5. The database changes first, and the old program must survive it

The new rule reads a new column named `suggestion`, which holds a category proposed by another system. A change to the database layout is a **migration**. The safe order is to add first and remove much later.

1. **Expand.** Add the new column as optional. Every existing row gets an empty value there. Old programs do not know the column exists and keep working.
2. **Migrate.** Move writers, then readers, to the new column, a group at a time.
3. **Contract.** Remove what is no longer used, in a separate release, after no running version needs it.

Rollback depends on the first step. If you turn the flag off, or deploy the previous artifact again, the old program meets the expanded schema. It must still be able to read and to write.

```mermaid
sequenceDiagram
    participant P as Pipeline
    participant D as Database
    participant O as Old app
    participant N as New app
    P->>D: Add optional column suggestion
    O->>D: Insert id and priority by name
    D-->>O: Saved with empty suggestion
    N->>D: Insert id, priority and suggestion
    D-->>N: Saved
    O->>D: Read priority
    D-->>O: Same value as before
```

The diagram shows the pipeline adding the optional column. The old app then inserts a row and names the two columns it knows, and the database saves the row with an empty suggestion. The new app inserts all three values. The old app reads a priority and gets the same value it would have got before the migration. Both versions work against one database at the same time.

The rehearsal for this release puts those pieces in order.

```mermaid
flowchart TD
    A[Build versioned artifact] --> B[Unit and contract tests]
    B --> C[Add optional column]
    C --> D[Enable for Alder]
    D --> E{Synthetic urgent case reaches on-call?}
    E -->|Yes| F[Observe before expanding]
    E -->|No| G[Disable and verify old path]
```

The diagram shows one versioned artifact built and then tested with unit and contract tests. The optional column is added, and the flag is enabled for Alder. A synthetic urgent ticket is sent. If it reaches on-call, the team observes before expanding. If it does not, the flag is disabled and the old path is verified.

Test both applications against the expanded schema, meaning the new table layout. Keep existing columns available until old applications are retired.

> [!WARNING]
> Turning a flag off stops new harm. It does not reach back in time. Every ticket that was misrouted while the flag was on is still in the wrong queue until a person moves it.

## Worked example

Send the same synthetic urgent ticket, ID 1, through each routing rule. Birch uses the original rule and reaches `on-call`. Alder has the new rule enabled and reaches `normal`. That difference fails the release check. Remove Alder from the enabled set and repeat the request. It now reaches `on-call` even with the new optional column still in the table.

Before you read the trace, predict one thing. After the flag is turned off, is the `suggestion` column still in the table?

| Step | What happens | Value you can check |
| --- | --- | --- |
| 1 | The table holds one ticket | Row is `(1, 'urgent')` |
| 2 | The migration adds an optional column | Row is `(1, 'urgent', NULL)` |
| 3 | The flag is enabled for one account | `enabled` is `{"Alder"}` |
| 4 | Birch sends ticket 1. Birch is not in the set, so the old rule runs | `on-call` |
| 5 | Alder sends ticket 1. Alder is in the set, so the new rule runs | `normal`, which is wrong |
| 6 | The stop rule fires and removes Alder | `enabled` is empty |
| 7 | Alder sends ticket 1 again. The old rule runs | `on-call` |

The column is still there at step 7. The rollback changed behavior and left the schema alone. The old rule never reads `suggestion`, so it does not care.

In step 5 the new rule is broken on purpose. It returns `normal` for every ticket, which stands in for any bug that passes a startup check. The program started, the database answered and no error was raised. Only the check on the outcome caught it.

Save the Python example as `release.py` and run `python3 release.py`. This simulation intentionally routes an urgent case incorrectly. It uses no live queues.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `sqlite3.connect(":memory:")` | Open a database that lives in memory and disappears when the program ends |
| `db.execute("...")` | Run one SQL statement |
| `ALTER TABLE tickets ADD COLUMN suggestion TEXT` | SQL that adds an empty text column to an existing table |
| `.fetchone()` | The first row of the result, as a tuple |
| `priority, = ...` | Take the single value out of a tuple of one. The comma matters |
| `{"Alder"}` | A **set**, a collection that holds each value once. `account in enabled` asks whether it holds the account, and `enabled.remove("Alder")` takes one out |
| `"on-call" if priority == "urgent" else "normal"` | One value or the other, depending on the condition |
| `!=` | True when two values differ |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-04`.

<!-- run-example -->
```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tickets (id INTEGER PRIMARY KEY, priority TEXT)")
db.execute("INSERT INTO tickets VALUES (1, 'urgent')")
db.execute("ALTER TABLE tickets ADD COLUMN suggestion TEXT")
enabled = {"Alder"}

def route(account):
    priority, = db.execute("SELECT priority FROM tickets WHERE id=1").fetchone()
    if account in enabled:
        return "normal"
    return "on-call" if priority == "urgent" else "normal"

assert route("Birch") == "on-call"
assert route("Alder") != "on-call"
if route("Alder") != "on-call":
    enabled.remove("Alder")
print("after rollback:", route("Alder"))
assert route("Alder") == "on-call"
db.close()
```
```text
after rollback: on-call
```

</details>

The example proves one thing: with the flag off, the old read path works on the new schema. It does not prove that an old program can still write. The second exercise tests that.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Rebuilding the artifact for production | The deployed program differs from the tested one in ways nobody reviewed | Build once and promote the same artifact, named by its digest |
| Passing a canary that saw no relevant cases | Zero errors out of zero urgent tickets looks like success, and the release widens | Set a minimum number of relevant cases. Below it, report no verdict |
| Testing only the new program against the new schema | The first rollback fails because the old program cannot write | Run the previous version’s reads and writes against the expanded schema before release |
| Dropping or renaming a column in the same release that adds its replacement | The previous version breaks the moment the migration runs, so there is nothing to roll back to | Expand first. Contract in a later release, after no running version needs the old column |
| Declaring recovery when the flag is off | Tickets misrouted during the canary stay in the wrong queue | List what the new path handled, review each case and say who owns the follow-up |

## Field case

### The app rolls back but the reports still break

A subscription company is moving from whole-dollar invoices to cents. The release adds an `amount_cents` column. Old workers read `amount_dollars` as an integer. A small rollout succeeds until a discounted invoice for $12.75 reaches the old reporting worker.

| Invoice | Whole dollars | Cents | Old reader sees |
| --- | --- | --- | --- |
| Before migration | 20 | Missing | $20 |
| Both writers compatible | 20 | 2,000 | $20 |
| Discount enabled | 12 | 1,275 | $12, short by $0.75 |

The last row illustrates a **lossy conversion**. Two columns alone cannot make an older program understand fractions. A rollback of application code would expose the same incompatible value again.

1. Add the new column. Upgrade every writer to save both values in one transaction for whole amounts. Once older writers have drained, backfill missing cents by multiplying whole dollars by 100. Reconcile sums and missing rows before switching readers.
2. Upgrade readers, including reports and exports, while keeping fractional invoices disabled.
3. Compare totals from a rehearsal including $12.75. Enable fractional writes only once the supported recovery version can read cents. Retire the old column separately.

**Decide at the incident desk.** A fractional invoice has already been issued. Should you immediately restore the whole-dollar reader?

<details>
<summary>Protect the invoice history</summary>

Pause further fractional issuance. Keep the exact cent value and locate all affected reports. Route reads to a verified cents-capable version, reconcile totals with finance and reissue incorrect reports through the approved process. Rounding historical invoices to make the rollback work would change money owed.

</details>

## Practice

### 1. Basic · Report the first release check

A new build starts normally but sends an urgent case to the normal queue. What should the first release check report?

<details>
<summary>Check your reasoning</summary>

The business check failed. Disable the new behavior for the trial account and verify the same urgent input reaches the correct queue again.

</details>

### 2. Intermediate · Test whether an older writer still works

Test whether an older writer still works. Allow ten minutes.

1. In `release.py`, locate the last successful check after rollback. Insert the practice statements between it and `db.close()`.
2. Write ticket 2 with priority `normal` using just the two columns the old program knows. Read the new column for ticket 2 and check how SQLite represents an absent value in Python.
3. Read ticket 1 again. Then try the two-value insert without naming the columns in a separate run. Describe what could block a rollback.

<details>
<summary>Check compatibility</summary>

Use `INSERT INTO tickets(id, priority) VALUES (2, 'normal')`. Selecting `suggestion` for ticket 2 should return SQL null. If an old insert supplies two unnamed values, SQLite expects all three columns. Fix the older writer before the migration or postpone the change.

After the named insert, `db.execute("SELECT suggestion FROM tickets WHERE id=2").fetchone()` returns `(None,)`. Ticket 1 should still have priority `urgent`. The two-value insert without a column list should fail with a column-count error.

</details>

### 3. Advanced · Write a release gate that blocks, stops and reconciles

Allow 45 to 60 minutes. Use only the Python standard library.

So far a person has read the results and decided. A real pipeline needs a program that decides, exits with a code the next stage can act on and leaves a list of what to repair. You will write that gate. It combines the contract test from [ENG-05](../ENG-05/README.md), the exit codes from [OPS-01](../OPS-01/README.md) and the flag from this lesson.

The new rule is meant to send a ticket to on-call when its priority is urgent or when its suggestion is `payment outage`. The first version shipped with a bug: it looks only at the suggestion.

Start from this data. Each ticket is an ID, an account, a priority and a suggestion.

```python
WRITERS = {
    "named": "INSERT INTO tickets(id, priority) VALUES (?, ?)",
    "unnamed": "INSERT INTO tickets VALUES (?, ?)",
}
WINDOWS = {
    "quiet": [(10, "Birch", "urgent", None), (11, "Alder", "normal", None),
              (12, "Alder", "urgent", None), (13, "Birch", "normal", None)],
    "busy": [(10, "Birch", "urgent", None), (11, "Alder", "urgent", None),
             (12, "Alder", "normal", "payment outage"), (13, "Alder", "urgent", None),
             (14, "Birch", "normal", None), (15, "Alder", "urgent", "payment outage"),
             (16, "Alder", "normal", None)],
}
```

Write `gate.py`. It takes three words on the command line: which old writer the previous version uses, which rule to release (`buggy` or `fixed`) and which observation window to replay. It must do four things.

1. **Contract.** Create the table, add ticket 1 as urgent and run the migration from the worked example. Then run the previous version’s insert and its read of ticket 1. If either fails, print why and exit with code 1 before any flag is enabled.
2. **Canary.** Enable the flag for Alder. Route every ticket in the window, with the new rule for flagged accounts and the old rule for the rest. Keep a record of each decision.
3. **Stop rule.** If any urgent Alder ticket missed on-call, turn the flag off, route the window again to verify the old path and print one `reconcile` line for each ticket that was misrouted. Exit with code 2.
4. **Enough evidence.** If nothing was misrouted but Alder sent fewer than three urgent tickets, print that the result is inconclusive and exit with code 3. Otherwise print a pass and exit with code 0.

Run it four ways: `unnamed buggy busy`, `named buggy busy`, `named fixed quiet` and `named fixed busy`. Before each run, predict the exit code.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12 and SQLite 3.49.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `VALUES (?, ?)` with `db.execute(sql, (2, "normal"))` | Each `?` is filled with one value from the tuple. The values stay separate from the SQL text |
| `except sqlite3.Error as error:` | Catch any error that the database reports |
| `("urgent",)` | A tuple of one value, which is what `fetchone` returns here |
| `new_route = buggy_route if rule == "buggy" else fixed_route` | Choose one of two functions and give it a name. `new_route(...)` then runs the chosen one |
| `[r for r in record if r[4] and r[2] == "urgent"]` | A new list of the records that pass the test. Positions count from 0, so `r[4]` is the fifth value |
| `f"canary: {len(canary_urgent)} urgent"` | An f-string. Python replaces the part in braces with its value |
| `enabled.clear()` | Empty the set, which turns the flag off for everyone |
| `for ticket_id, account, _, queue, _ in misrouted:` | Name the values in each record. The underscore marks one the loop does not use |
| `sys.exit(gate(*sys.argv[1:4]))` | Hand the three words from the command line to `gate`, then exit with the number it returns |

```python
"""A release gate for a routing change. All data is fictional."""
import sqlite3
import sys

MIN_URGENT = 3   # urgent canary tickets needed before the gate gives a verdict

WRITERS = {
    "named": "INSERT INTO tickets(id, priority) VALUES (?, ?)",
    "unnamed": "INSERT INTO tickets VALUES (?, ?)",
}
# One observation window: (id, account, priority, suggestion)
WINDOWS = {
    "quiet": [(10, "Birch", "urgent", None), (11, "Alder", "normal", None),
              (12, "Alder", "urgent", None), (13, "Birch", "normal", None)],
    "busy": [(10, "Birch", "urgent", None), (11, "Alder", "urgent", None),
             (12, "Alder", "normal", "payment outage"), (13, "Alder", "urgent", None),
             (14, "Birch", "normal", None), (15, "Alder", "urgent", "payment outage"),
             (16, "Alder", "normal", None)],
}


def old_route(priority):
    return "on-call" if priority == "urgent" else "normal"


def buggy_route(priority, suggestion):
    return "on-call" if suggestion == "payment outage" else "normal"


def fixed_route(priority, suggestion):
    if priority == "urgent" or suggestion == "payment outage":
        return "on-call"
    return "normal"


def expanded_database():
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE tickets (id INTEGER PRIMARY KEY, priority TEXT)")
    db.execute("INSERT INTO tickets VALUES (1, 'urgent')")
    db.execute("ALTER TABLE tickets ADD COLUMN suggestion TEXT")
    return db


def contract_check(db, old_writer):
    """The previous version must still write and read after the migration."""
    problems = []
    try:
        db.execute(old_writer, (2, "normal"))
    except sqlite3.Error as error:
        problems.append(f"old writer fails: {error}")
    if db.execute("SELECT priority FROM tickets WHERE id=1").fetchone() != ("urgent",):
        problems.append("old reader no longer sees ticket 1 as urgent")
    return problems


def run_window(tickets, enabled, new_route):
    """Route every ticket and keep a record of what the flag did."""
    record = []
    for ticket_id, account, priority, suggestion in tickets:
        flagged = account in enabled
        queue = new_route(priority, suggestion) if flagged else old_route(priority)
        record.append((ticket_id, account, priority, queue, flagged))
    return record


def gate(writer, rule, window):
    db = expanded_database()
    problems = contract_check(db, WRITERS[writer])
    if problems:
        for problem in problems:
            print("contract:", problem)
        print("BLOCKED before release. Nothing was enabled.")
        return 1
    print("contract: old writer and old reader work on the new schema")

    enabled = {"Alder"}
    new_route = buggy_route if rule == "buggy" else fixed_route
    record = run_window(WINDOWS[window], enabled, new_route)
    canary_urgent = [r for r in record if r[4] and r[2] == "urgent"]
    misrouted = [r for r in canary_urgent if r[3] != "on-call"]
    print(f"canary: urgent tickets for Alder {len(canary_urgent)}, "
          f"missed on-call {len(misrouted)}")

    if misrouted:
        enabled.clear()
        again = run_window(WINDOWS[window], enabled, new_route)
        still_wrong = [r for r in again if r[2] == "urgent" and r[3] != "on-call"]
        print("flag off: old path verified" if not still_wrong
              else "flag off: OLD PATH STILL WRONG")
        for ticket_id, account, _, queue, _ in misrouted:
            print(f"reconcile: ticket {ticket_id} for {account} went to {queue}, "
                  "belongs in on-call")
        print("STOPPED. Flag disabled. Review the tickets above before closing.")
        return 2
    if len(canary_urgent) < MIN_URGENT:
        print(f"INCONCLUSIVE. Need {MIN_URGENT} urgent canary tickets. Keep observing.")
        return 3
    print("PASS. Safe to expand to the next group.")
    return 0


if __name__ == "__main__":
    sys.exit(gate(*sys.argv[1:4]))
```

`python3 gate.py unnamed buggy busy` exits with code 1.

```text
contract: old writer fails: table tickets has 3 columns but 2 values were supplied
BLOCKED before release. Nothing was enabled.
```

`python3 gate.py named buggy busy` exits with code 2.

```text
contract: old writer and old reader work on the new schema
canary: urgent tickets for Alder 3, missed on-call 2
flag off: old path verified
reconcile: ticket 11 for Alder went to normal, belongs in on-call
reconcile: ticket 13 for Alder went to normal, belongs in on-call
STOPPED. Flag disabled. Review the tickets above before closing.
```

`python3 gate.py named fixed quiet` exits with code 3.

```text
contract: old writer and old reader work on the new schema
canary: urgent tickets for Alder 1, missed on-call 0
INCONCLUSIVE. Need 3 urgent canary tickets. Keep observing.
```

`python3 gate.py named fixed busy` exits with code 0.

```text
contract: old writer and old reader work on the new schema
canary: urgent tickets for Alder 3, missed on-call 0
PASS. Safe to expand to the next group.
```

A correct result has these features.

- **Four different exit codes.** A pipeline can act on each one without reading the text: block the release, page the release owner, wait for more traffic or widen. Check them with `echo $?`, or with `$LASTEXITCODE` in PowerShell.
- **The first run enables nothing.** A previous version that cannot write to the new schema means there is no safe rollback. The gate refuses before any account sees the change.
- **The buggy rule gets one ticket right.** Ticket 15 is urgent and carries the suggestion, so it reaches on-call. A smoke check built from that one ticket would pass. Tickets 11 and 13 are urgent with no suggestion, and they are the ones that expose the bug. Choose test cases that the old rule and the new rule could disagree on.
- **The quiet window is not a pass.** The fixed rule made no mistake there, and the gate still withholds a verdict, because one urgent ticket is too little evidence.
- **The reconcile lines name tickets.** Hamid’s team can act on “ticket 11 for Alder”. They cannot act on “some tickets may have been affected”.

A reviewer would ask two more things. The gate checks only urgent tickets, so it would miss a rule that sends too much to on-call and wears out the people who answer it. And three urgent tickets is a threshold chosen for a small exercise. A real one comes from how much traffic the canary sees and how rare the failure might be.

</details>

## Quiz

1. Why promote the same build from testing to the first trial account?
   - A. It makes schema compatibility unnecessary
   - B. It avoids changing the program between verification and use
   - C. It guarantees business rules are correct

2. A release starts writing fractional invoices. The last version can read only whole dollars. Which recovery step protects amounts already issued?
   - A. Switch all readers back immediately
   - B. Pause new fractional writes and use a verified cents-capable reader
   - C. Round past invoices to match the old schema

3. What should happen after the flag is disabled?
   - A. Erase deployment records
   - B. Expand immediately to all accounts
   - C. Reconcile earlier misroutes and verify current routing

<details>
<summary>Answers and explanations</summary>

1. **B** — Rebuilding between stages can introduce differences from the tested artifact.
2. **B** — Restoring an older binary would misread existing records. Preserve the original amounts and reconcile affected reports.
3. **C** — Restoring the previous behavior cannot undo actions already taken.

</details>

## Interview

**Two minutes.** A customer wants a new ticket-routing rule in production this week. It needs a new database column, and a wrong route means a missed page. Explain how you would release it. Score one point for each item.

- Limiting exposure: the code is deployed with the flag off, then enabled for one account that sends relevant tickets.
- Checking behavior: a synthetic urgent ticket must reach on-call, with a stop rule agreed in advance.
- Testing old writes: the previous version reads and writes against the expanded schema before release.
- Describing how to reconcile earlier misroutes: a list of tickets handled under the flag, an owner and a review before recovery is declared.

## Handoff

Tell support the flag is off. Give Hamid the list of tickets that were routed while it was on, with the queue each one went to and the queue it belongs in. Review affected cases before declaring recovery.

State the limit. Disabling a flag cannot undo pages already sent, or pages that were never sent. This rehearsal used synthetic tickets and an in-memory database, so it shows the method. It says nothing about the live queues. Nomvula owns the decision to try again. Hamid owns the review of affected tickets. You own the release record: which artifact, which migration, which accounts and what the checks showed.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The tools behind each stage.** The table was checked on 25 December 2026.

| Job | A common tool | What it is |
| --- | --- | --- |
| Run the pipeline | GitHub Actions | A hosted platform for build, test and deployment. A workflow is a YAML file in the repository’s `.github/workflows` folder, and GitHub can run it on a fresh virtual machine that it hosts |
| Change the schema | Alembic | A migration tool for Python projects that use SQLAlchemy. Each migration is a small versioned script |
| Switch behavior | Unleash | An open-source feature flag server with client libraries for many languages |
| Avoid lock-in to one flag vendor | OpenFeature | An open specification for a vendor-neutral flag interface. It is an incubating project of the Cloud Native Computing Foundation |
| Shift traffic gradually | Argo Rollouts | An add-on for Kubernetes that provides canary and blue-green deployments with automated analysis |
| Go back one version | `kubectl rollout undo` | The built-in Kubernetes command that returns a deployment to an earlier revision |

**Rollback on Kubernetes restores the program and nothing else.** `kubectl rollout undo` brings back the previous version of the workload. Your database is outside it. The schema and every row written since the release stay as they are, which is why the old program’s contract with the new schema matters. [OPS-08](../OPS-08/README.md) covers rollouts in detail.

**How teams measure delivery.** The DORA research program describes delivery performance with five measures. Three describe throughput: change lead time, deployment frequency and failed deployment recovery time. Two describe instability: change fail rate and deployment rework rate. A customer who asks “are we good at releasing” is usually asking for these.

**Team habits that prevent surprises.**

- Give every flag an owner and a removal date. A flag that stays for years becomes a second, untested version of the product.
- Never give an old flag a new meaning. Retire it and create a new one. The real case below shows why.
- Rehearse the rollback before the release, on a copy of real data shapes.
- Keep a release record that a person outside the team can read: artifact digest, migration, flag state, checks and results.
- Separate the people who can widen a release from the automation that can stop one. Stopping should need no meeting.

**Where this lesson’s version breaks.** One process and one in-memory database hide the hard parts. Real fleets run several versions at once during a rollout. Adding a column to a very large table can lock it for longer than the business can tolerate. Flags that depend on each other multiply the combinations nobody tested. And a canary account is one customer, whose traffic may look nothing like the rest.

### A real case

Knight Capital was a trading firm that handled about ten percent of all trading in listed United States shares. On 1 August 2012 its order-routing system went wrong for about 45 minutes, and the unwanted trades cost the firm more than 460 million dollars. The United States Securities and Exchange Commission described what happened in a [public order](https://www.sec.gov/litigation/admin/2013/34-70694.pdf) dated 16 October 2013.

Knight wrote new code for a stock exchange program that started that morning. The new code reused a flag that had once switched on an old function called Power Peg. Knight had stopped using Power Peg in 2003, and the old code was still on its servers and could still be called. From 27 July 2012 Knight copied the new code to its order-routing servers in stages. A technician missed one of the eight servers. No second person reviewed the deployment, and no written procedure required a review.

When the market opened, orders that carried the reused flag reached the eighth server, where the flag still meant Power Peg. That server sent a stream of orders that nobody intended. While processing 212 customer orders, the system made about 4 million trades in 154 stocks. Before the open, an internal system had sent 97 emails that mentioned Power Peg. They were not designed as alerts, and nobody acted on them.

The response made things worse. Engineers removed the new code from the seven servers that had it. Those servers then also treated the flag as Power Peg. Knight paid a 12 million dollar penalty.

Three things in this lesson map to that morning. A flag is a contract, and one value meant different things to different versions. A deployment that reaches seven of eight servers is two versions running at once, so check what is running on every one. A rollback is a change like any other. Theirs moved more servers onto the behavior that was causing the loss, which is the field case’s old reader at a much larger scale.

### Project task

Build a small delivery pipeline for a service of your own and rehearse a failed release. Allow 60 to 90 minutes. Use Python and its built-in SQLite. The service can be the practice service from [OPS-01](../OPS-01/README.md#practice) or any short program that reads and writes a table. The result prepares you for [CAP-04](../CAP-04/README.md), where a customer installs and rolls back your release on their own machines.

1. **Build the basic pipeline.** Write `pipeline.py` with four stages that run in order: build, test, deploy and smoke check. Build computes a SHA-256 digest of your service file and copies the file into a folder named after the first 12 characters of the digest. Test runs your unit tests against that copy. Deploy records the digest in a file named `current.txt`. The smoke check runs one important action and compares the result with an expected value.
   *Acceptance check:* a clean run prints each stage with its result and exits with code 0. When you break one test on purpose, the pipeline stops before deploy, exits with a nonzero code and leaves `current.txt` unchanged.
2. **Extend it with a migration and a flag.** Add a migrate stage that adds one optional column to a database file. Add a new behavior behind a flag stored in `flags.json`, enabled for one account. Add the gate from the Advanced exercise as a stage, with a stop rule and a minimum number of relevant cases.
   *Acceptance check:* with a deliberately wrong new behavior, the gate turns the flag off in `flags.json`, prints a reconcile line for each affected record and exits with code 2. With too few relevant cases it exits with code 3 and leaves the flag as it was.
3. **Harden it with a rollback you have rehearsed.** Keep the previous artifact folder. Add a `rollback` command that points `current.txt` back to the previous digest and then runs the previous version’s read and write against the migrated database. Make deploy refuse any digest that the test stage did not record as passed. Append one line to `releases.log` for every deploy and rollback, with the time, the digest, the flag state and the result.
   *Acceptance check:* after a rollback, the old version’s smoke check passes against the new schema. A deploy of an untested digest is refused. Someone who reads only `releases.log` can say which version is running and why.

### Keep learning

- [Understanding GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions) in the GitHub documentation. Workflows, jobs, steps and runners on one page. Read it to see what a hosted pipeline looks like. Suits a Basic reader.
- [DORA’s software delivery performance metrics](https://dora.dev/guides/dora-metrics/). The five measures of throughput and instability, with the reasoning behind each. Suits a Basic reader.
- [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html) by Danilo Sato on Martin Fowler’s site. The expand, migrate and contract pattern in one short article with code. Suits an Intermediate reader.
- [Using the expand and contract pattern](https://www.prisma.io/dataguide/types/relational/expand-and-contract-pattern) in Prisma’s Data Guide. The same pattern applied step by step to a database schema. Suits an Intermediate reader.
- [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html) by Pete Hodgson. The long reference on flags: release, experiment, operations and permission toggles, and how long each kind should live. Suits an Intermediate reader.
- [Canarying Releases](https://sre.google/workbook/canarying-releases/), chapter 16 of Google’s Site Reliability Workbook. How to choose a canary population, a duration and metrics. Read it before [OPS-09](../OPS-09/README.md). Suits an Advanced reader.

## Sources

- [Kubernetes deployments](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/controllers/deployment.md) describe rollout history and what a rollback restores.
- [Kubernetes probes](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/workloads/pods/probes.md) explain readiness checks that complement a business-level test.
- [SQLite ALTER TABLE](https://www.sqlite.org/lang_altertable.html) documents adding a column, and [SQLite INSERT](https://www.sqlite.org/lang_insert.html) documents why an insert with no column list must supply a value for every column.
- [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html) names the expand, migrate and contract phases. [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html) describes release and operations toggles.
- [Canarying Releases](https://sre.google/workbook/canarying-releases/) in the Site Reliability Workbook defines a canary as a partial, time-limited deployment and its evaluation.
- [DORA’s software delivery performance metrics](https://dora.dev/guides/dora-metrics/) lists the five measures.
- [Understanding GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions), the [Alembic documentation](https://alembic.sqlalchemy.org/en/latest/), the [Unleash README](https://github.com/Unleash/unleash/blob/main/README.md), the [OpenFeature site](https://openfeature.dev/) and the [Argo Rollouts documentation](https://argo-rollouts.readthedocs.io/en/stable/) support the tool descriptions.
- [SEC order in the matter of Knight Capital Americas LLC, Release No. 34-70694](https://www.sec.gov/litigation/admin/2013/34-70694.pdf) is the public record used in the real case.

---

[← Cloud, private networks and infrastructure as code](../OPS-03/README.md) · [Deployment and operations](../../topics/OPS.md) · [Logs, metrics and distributed traces →](../OPS-05/README.md)
