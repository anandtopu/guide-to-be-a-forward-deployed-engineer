# SEC-03 · Authorization and tenant isolation

[Home](../../README.md) / [Security and governance](../../topics/SEC.md) / Lesson 3 of 8

**40 minutes** · Intermediate · Python 3.10+ · Builds on [SEC-02](../SEC-02/README.md), [DAT-01](../DAT-01/README.md)

**Goal.** Build a permission matrix and test that account boundaries hold across database records, cached copies and files.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

SEC-02 ended with a check that no token can answer: may this person see this particular record? This lesson builds that check and proves it holds. Every person, company and number here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Tell authentication from authorization, and say what a token’s audience and scope prove. [SEC-02](../SEC-02/README.md#key-idea) teaches this.
- Explain how two accounts can each own a ticket numbered 42, using a key with two parts. [DAT-01](../DAT-01/README.md#worked-example) teaches this.
- Read a short Python program that uses dictionaries, tuples and a `for` loop. Sections 5.3 and 5.5 of the [Python tutorial](https://docs.python.org/3/tutorial/datastructures.html) are enough. The Advanced exercise also uses a few lines of SQL of the kind shown in DAT-01.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Authorization.** Deciding what an identified person or program may do. Taught in [SEC-02](../SEC-02/README.md).
- **Role.** A named set of duties, such as agent or supervisor. Everyone with the role may attempt the same kinds of action. New in this lesson.
- **Resource.** The one specific item a request is about, such as ticket 42 of one customer. New in this lesson.
- **Tenant.** One customer organization inside a product that many customers share. Its data must stay separate from every other customer’s. New in this lesson.
- **Permission matrix.** A table with roles down the side and actions across the top. Each cell says allow or deny. New in this lesson.
- **Default deny.** The rule that anything the matrix does not list is refused. New in this lesson.
- **Cache.** A saved copy of an answer, kept so that the next request for it is faster. Taught in [SYS-04](../SYS-04/README.md).
- **Session.** The record an application keeps after sign-in, so it knows who is making each later request. Taught in [APP-02](../APP-02/README.md).

**Ready check**

Answer both before you read on.

<details>
<summary>1. An API receives a valid access token with a scope that allows reading orders. Does that prove the caller may read order 7?</summary>

No. The scope allows a kind of action at that service. Whether this caller may see this order depends on the service’s own records, such as which store the caller works in. If that distinction felt new, reread [step 5 of How it works in SEC-02](../SEC-02/README.md#how-it-works).

</details>

<details>
<summary>2. Alder and Birch are two customers. Each has a ticket numbered 42. What identifies one ticket row?</summary>

The account and the ticket number together. A key with several parts is a composite key. The number alone points to two different tickets. If you missed this, reread the [worked example in DAT-01](../DAT-01/README.md#worked-example).

</details>

**Pick your path.** New to access control: read in order. Have written permission checks before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A role describes a person’s duties. A resource is the specific item they want to access. To grant permission, check both their role and their relationship to the item.

Two teachers may both grade assignments, yet each should see work only from their assigned classes. Checking just the title “teacher” misses the class boundary. The same check must apply when a teacher downloads a file instead of reading it on screen.

Think of an apartment building. Every resident holds a key, so “resident” is the role. Each key opens one flat, which is the resource. Nobody would accept a building where any resident’s key opened every door. The word **tenant** comes from this picture. A software product that serves many customers is one building with many flats. The lift, the boiler and the post room are shared. In software the shared parts are the database, the cache and the file store, and each of them needs its own lock.

Write a permission as a sentence with four parts. “A dispatcher may reassign a shipment within an assigned depot while the shipment is open.” The actor is the dispatcher, the action is reassignment, the resource is a shipment and the conditions are depot membership and state. Change one part at a time in tests. Compare permitted and denied results so that a system denying every request cannot accidentally pass the suite.

| Part | Question | In the sentence |
| --- | --- | --- |
| Actor | Who is asking, and in what role? | A dispatcher |
| Action | What do they want to do? | Reassign |
| Resource | To which one item? | A shipment |
| Conditions | What must also be true? | The shipment is in a depot assigned to this dispatcher, and it is still open |

A permission check can be wrong in two directions.

| Direction | What goes wrong | Example |
| --- | --- | --- |
| Sideways | A person reaches another tenant’s item with the same role | An Alder agent opens Birch’s ticket |
| Upward | A person performs an action reserved for a higher role | An agent exports every ticket |

**Why a customer cares.** A customer who shares your product with its competitors trusts you with one promise above all: nobody else sees our data. One sideways leak can end the contract. The fault is also common. The OWASP Top 10 for 2025, a widely used list of web application risks, puts broken access control first.

## Scenario

Alder and Birch both have a file named `42.pdf`. Two support agents have the same job title. They should see different files, even when the second request hits a warm cache.

**Authorization** answers whether this actor may perform this action on this particular resource. A **tenant** is a customer organization whose data must remain separate from others. Start with a permission matrix. Every unlisted action is denied.

| Verified role | Own account’s ticket, cache and file | Other account’s resources | Export all |
| --- | --- | --- | --- |
| Agent | Read | Deny | Deny |
| Supervisor | Read | Deny | Deny |
| Suspended | Deny | Deny | Deny |

Alder and Birch are two shops that buy the same help-desk product. Each numbers its own tickets from 1, so both have a ticket 42 with an attached file `42.pdf`. The product keeps each ticket in three places: a row in the database, a copy in a cache so that popular tickets load quickly, and the attached file in a file store. A **warm cache** is one that already holds a saved copy.

The product owner puts it this way: “Two agents, same title, same ticket number, different customers. Show me that each one only ever gets their own, from all three places.” You succeed when a test suite demonstrates that, and when the suite would fail if someone broke it.

### How it works

**Step 1. Take the facts from the right places.** A decision needs to know who is asking and what they asked for. These two facts come from different sources, and mixing them up is the classic mistake.

| Fact | Where it comes from | Why |
| --- | --- | --- |
| The caller’s account and role | The verified session or token, looked up on the server | The caller cannot edit it |
| The item requested | The request: an account name and a ticket number | The caller chooses what to ask for |

The account in the request is only a statement of what the caller wants. It proves nothing. The service compares it with the account the session belongs to.

**Step 2. Decide before you fetch.** The service derives membership from the session and applies the same rule before each lookup.

```mermaid
flowchart TD
    A[Verified session] --> B{Role and account match?}
    B -->|No| C[Deny before lookup]
    B -->|Yes| D[Account and ticket key]
    D --> E[Database row]
    D --> F[Cache entry]
    D --> G[File]
```

The diagram starts with a verified session. One question follows: is the role allowed to read, and does the session’s account match the requested account? If the answer is no, the request is denied before anything is looked up. If the answer is yes, the service builds a key from the account and the ticket number. That one key is used for the database row, the cache entry and the file.

Deciding first matters. A service that fetches the row and then decides has already loaded another tenant’s data into memory, where a later bug can leak it.

**Step 3. Put the tenant in every key.** Isolation must continue through storage keys. A shared cache keyed only by number can mix records despite a correct database filter.

| Store | Key that mixes tenants | Key that keeps them apart |
| --- | --- | --- |
| Database row | Ticket number `42` | Account and number, `(Alder, 42)` |
| Cache entry | `ticket:42` | `Alder:ticket:42` |
| File | `files/42.pdf` | `files/Alder/42.pdf` |

Here is what the middle row looks like when it goes wrong.

```mermaid
sequenceDiagram
    participant A as Alder agent
    participant B as Birch agent
    participant S as Ticket service
    participant C as Shared cache
    participant D as Database
    A->>S: Read ticket 42
    S->>C: Look up key 42
    C-->>S: Nothing saved
    S->>D: Fetch Alder ticket 42
    S->>C: Save under key 42
    S-->>A: Alder ticket
    B->>S: Read ticket 42
    S->>C: Look up key 42
    C-->>S: Alder ticket
    S-->>B: Alder ticket shown to Birch
```

The diagram shows two agents, the ticket service, a shared cache and the database. The Alder agent asks for ticket 42. The cache has nothing under key 42, so the service fetches Alder’s ticket from the database, saves it under key 42 and returns it. Then the Birch agent asks for ticket 42. The service looks up key 42, finds the saved copy and returns Alder’s ticket to Birch. The database query was correct the whole time. The leak came from a key that left out the tenant.

**Step 4. Test in pairs.** A test for isolation changes one thing and keeps everything else the same. Give two agents the same role and the same ticket number in different accounts. If the result differs, membership is what made the difference. Every “denied” test needs an “allowed” partner, because a service that refuses everyone passes every denial test.

| Kept the same | Changed | Expected |
| --- | --- | --- |
| Role, ticket number, store | Requested account, own to other | Allowed, then denied |
| Account, ticket number, store | Role, agent to suspended | Allowed, then denied |
| Session, account, ticket number | Store: row, cache, file | The same answer three times |

**Step 5. Remember that a decision has a time.** A check made at 09:00 says nothing about 09:10. Work that finishes later, such as a queued export, must be checked again when it runs and again when the result is handed over. The field case below turns on this.

## Worked example

The example models the three stores as three dictionaries. Each holds one item per account under the key `(account, 42)`, and each value says where it came from, such as `Alder-row` or `Birch-file`, so a mix-up would be visible at once.

The function `read(session, account, kind)` takes a session, which is a pair of account and role, the account being requested and the kind of store. It returns the item or `None`.

Before you read the table, predict the result of each call for the `row` store.

| Call | Session | Requested account | Role may read? | Session account equals requested? | Result |
| --- | --- | --- | --- | --- | --- |
| 1 | Alder, agent | Alder | Yes | Yes | `Alder-row` |
| 2 | Alder, agent | Birch | Yes | No | `None` |
| 3 | Alder, suspended | Alder | No | Not reached | `None` |
| 4 | Birch, agent | Birch | Yes | Yes | `Birch-row` |
| 5 | Birch, agent | Alder | Yes | No | `None` |
| 6 | Birch, suspended | Birch | No | Not reached | `None` |

Follow an agent signed in to Alder. Reading Alder’s ticket 42 returns `Alder-row`. Requesting Birch’s ticket 42 with that same session returns no record because the account differs. Repeat the check for the cached copy and the file. An Alder agent should see only `Alder-cache` and `Alder-file`. If that agent is suspended, even Alder’s own resources must be denied.

Look at one detail in the code. The lookup uses `member`, the account from the session, and never `account`, the one from the request. Even if the comparison on the line above were deleted by mistake, an Alder session could only ever build Alder’s key.

The loop runs these six calls for each of the three stores, which makes 18 checks. Twelve expect a refusal and six expect the right item. The program prints one line per store when all six of its checks pass.

Save the Python example as `isolation.py` and run `python3 isolation.py`. The two records and three stores are synthetic. Each result includes its origin so any mix-up is visible.

[ENG-02](../ENG-02/README.md) explains functions, `if`, `assert` and `None`. These pieces may be new.

| Code | What it means |
| --- | --- |
| `{(acct, 42): ... for acct in ("Alder", "Birch")}` | Build a dictionary in one line, with one entry for each account. The key is a pair of account and ticket number |
| `{kind: {...} for kind in (...)}` | The same again, one level up. Each kind of store leads to its own small dictionary |
| `f"{acct}-{kind}"` | Text with values filled in where the braces are, such as `Alder-row` |
| `member, role = session` | Split the pair and give each part a name |
| `role not in {"agent", "supervisor"}` | True when the role is not in the **set**, a collection that holds each item once |
| `!=` | Not equal |
| `stores[kind].get((member, 42))` | Pick the store, then look up the pair in it. The result is `None` when it is missing |
| `for kind in stores:` | Looping over a dictionary gives its keys |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py SEC-03`.

<!-- run-example -->
```python
stores = {
    kind: {(acct, 42): f"{acct}-{kind}" for acct in ("Alder", "Birch")}
    for kind in ("row", "cache", "file")
}

def read(session, account, kind):
    member, role = session
    if role not in {"agent", "supervisor"} or member != account:
        return None
    return stores[kind].get((member, 42))

for kind in stores:
    for account, other in [("Alder", "Birch"), ("Birch", "Alder")]:
        session = (account, "agent")
        assert read(session, account, kind) == f"{account}-{kind}"
        assert read(session, other, kind) is None
        assert read((account, "suspended"), account, kind) is None
    print(kind, "isolated")
```
```text
row isolated
cache isolated
file isolated
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Checking the role and nothing else | Every agent can open every customer’s ticket 42 | Check the role and the account together. Test the same role in two accounts |
| Taking the account from the request | A caller changes one word in the request and reads another tenant’s data | Take the account from the verified session. Compare the requested account with it |
| Saving to a cache under the ticket number alone | The second tenant to ask receives the first tenant’s saved copy | Put the account in every key, and decide before reading the cache |
| Writing only tests that expect a refusal | A service that refuses everyone passes, and so does one that is switched off | Pair each refusal with a matching success |
| Checking once, when the request arrives | A report is delivered to someone who lost access while it was being prepared | Check again when the work runs and when the result is handed over |

## Field case

### A manager changes teams while an export waits

A retailer allows managers to export their current region’s sales. At 09:00 Arun requests a North report. The export queue is busy. At 09:05 Arun transfers to West. At 09:10 a background worker finally picks up the North request.

A **policy decision has a lifetime**. The retailer requires current membership at generation and download. The worker’s ability to read the sales database is a service permission. It says nothing about Arun’s current right to receive the report.

1. At submission, the service records the verified company, requester, report region and job ID. It returns a tracking number.
2. At generation, the worker checks the original request against the current policy. Arun no longer qualifies. Record a restricted audit event and finish the job as denied.
3. Show “Your access changed. Request a new report for your current region.” Rewriting North to West without asking would produce a report with a different meaning.

**Change the timeline.** The worker finishes at 09:03 and Arun opens the download page at 09:12. Specify a test that should pass for an unchanged manager and fail for Arun.

<details>
<summary>Check the download boundary</summary>

Give both managers separate synthetic North exports. Keep one manager assigned to North. Their own download should succeed. Arun’s request should return no file bytes after the transfer. Use a download service that rechecks current access before delivery. A previously issued long-lived public link cannot enforce this policy.

</details>

## Practice

### 1. Basic · A warm cache and a matching number

An agent has already viewed Alder’s ticket 42. Can the next agent from Birch reuse that saved result because the ticket number matches?

<details>
<summary>Check your reasoning</summary>

No. A warm cache already contains a saved result, but its contents belong to Alder. Verify the second agent’s membership first, then use Birch’s distinct key.

</details>

### 2. Intermediate · Add a trainee role

Add a trainee role with access to one kind of resource. Allow eight minutes.

1. Define the rule before editing `isolation.py`. A trainee may read their own account’s row only. Write expected results for an own-account row, another account’s row and both copies of the file.
2. Add a session `("Alder", "trainee")` and assertions covering the row, cache and file. Run these tests before changing `read`.
3. Keep the account check independent of role. Update the allowed resource types for trainees and rerun the file, including the original suspended-user checks.

<details>
<summary>Check the rule</summary>

A trainee in Alder may read Alder’s row. Deny Birch’s row and both other stores, even within Alder. If the file opens, check whether a general role list granted access before the resource-specific decision.

For the trainee, `read(session, "Alder", "row")` should give `"Alder-row"`. Both file requests and the Alder cache request should return `None`. Existing agents must retain their original access.

</details>

### 3. Advanced · Find the leaks in a cached ticket service

Allow 45 to 60 minutes. Use only the Python standard library. You inherit a small ticket service that someone made faster by adding a cache. The tickets live in a real SQL table with the composite key from DAT-01. The service has more than one fault.

Copy this starter code into a new file. Do not edit `read_v1`.

[DAT-01](../DAT-01/README.md#worked-example) explains the SQL and `.fetchone()`. Three pieces may be new.

| Code | What it means |
| --- | --- |
| `db.execute("... WHERE user = ?", (user,))` | The `?` is a gap that Python fills from the values that follow. `(user,)` is a group of one value, and the comma is required |
| `if number in cache_v1:` | True when the dictionary has an entry under that key |
| `cache_v1[number] = row[0]` | Store the first value of the row under that key |

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE tickets (account TEXT, number INTEGER, body TEXT,
                      PRIMARY KEY (account, number));
CREATE TABLE members (user TEXT PRIMARY KEY, account TEXT, role TEXT);
INSERT INTO tickets VALUES
  ('Alder', 42, 'Alder: card reader offline'),
  ('Alder', 43, 'Alder: printer jam'),
  ('Birch', 42, 'Birch: refund for order 9');
INSERT INTO members VALUES
  ('ana', 'Alder', 'agent'), ('bo', 'Birch', 'agent'), ('cy', 'Alder', 'suspended'),
  ('di', 'Alder', 'supervisor'), ('eve', 'Alder', 'supervisor');
""")

cache_v1 = {}


def read_v1(user, account, number):
    """The service as you found it. Do not edit. Find what is wrong with it."""
    if number in cache_v1:
        return cache_v1[number]
    role = db.execute("SELECT role FROM members WHERE user = ?", (user,)).fetchone()
    if role is None or role[0] not in ("agent", "supervisor"):
        return None
    row = db.execute("SELECT body FROM tickets WHERE account = ? AND number = ?",
                     (account, number)).fetchone()
    if row is None:
        return None
    cache_v1[number] = row[0]
    return row[0]
```

Do four things.

1. **Write the tests first.** Write a function that takes a `read` function and its cache and returns the numbers of the checks that failed. Include at least eight checks: successes for an agent and a supervisor, refusals across accounts in both directions, a refusal for a suspended user, a refusal for an unknown user, and two checks that run against a warm cache. Run it on `read_v1`.
2. **Write `read_v2`.** It must pass every check. Keep a cache.
3. **Add an export.** A supervisor may export their own account’s tickets. `submit_export(user)` queues a job. `run_export(job_id)` does the work later. `download(user, job_id)` hands over the rows. Between submitting and running, move `eve` to Birch with an SQL `UPDATE`.
4. **Print the evidence.** Show which checks fail on each version, the state of both export jobs and what each download returns.

Hand in the program, its output and one sentence for each fault you found in `read_v1`.

<details>
<summary>Compare with a worked solution</summary>

`read_v1` has three faults.

- **It answers from the cache before any permission check.** A suspended or unknown user gets a saved ticket.
- **The cache key is the ticket number alone.** The second tenant to ask for 42 receives the first tenant’s copy.
- **It trusts the account in the request.** It checks that the caller has a reading role somewhere and never compares the requested account with the caller’s own.

This solution was run with Python 3.12. Put it below the starter code.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `failed_checks(read_v2, cache_v2)` | Hand a function to another function, as you would any value. Inside, it is called `read` |
| `def expect(...)` inside `failed_checks` | A small function that lives inside another one and can add to its `failed` list |
| `cache.clear(); expect(...)` | Empty the dictionary. The semicolon puts two steps on one line |
| `jobs[job_id] = {"user": user, ...}` | Store a small dictionary under the job’s number |
| `job["state"] = "done"` | Change one value in that dictionary. `jobs` sees the change too |
| `who is not None and ... and ...` | True only when every part is true. Python stops at the first false part, so a missing member causes no error |
| `.fetchall()` | Every result row, as a list |
| `UPDATE members SET account = 'Birch' WHERE user = 'eve'` | SQL that changes a value in the rows that match |

```python
READ_ROLES = {"agent", "supervisor"}
EXPORT_ROLES = {"supervisor"}
cache_v2 = {}


def member(user):
    """Look up membership now. Returns (account, role) or None."""
    return db.execute("SELECT account, role FROM members WHERE user = ?", (user,)).fetchone()


def read_v2(user, account, number):
    who = member(user)
    if who is None or who[1] not in READ_ROLES or who[0] != account:
        return None                                   # decide before any lookup
    key = (who[0], number)                            # the account comes from membership
    if key not in cache_v2:
        row = db.execute("SELECT body FROM tickets WHERE account = ? AND number = ?",
                         key).fetchone()
        if row is None:
            return None
        cache_v2[key] = row[0]
    return cache_v2[key]


def failed_checks(read, cache):
    """Run eight checks. Each starts with an empty cache unless it says warm."""
    alder, birch = "Alder: card reader offline", "Birch: refund for order 9"
    failed = []

    def expect(number, got, wanted):
        if got != wanted:
            failed.append(number)

    cache.clear(); expect(1, read("ana", "Alder", 42), alder)
    expect(2, read("bo", "Birch", 42), birch)                 # warm: ana has just read 42
    cache.clear(); expect(3, read("ana", "Birch", 42), None)
    cache.clear(); expect(4, read("bo", "Alder", 42), None)
    cache.clear(); expect(5, read("cy", "Alder", 42), None)
    cache.clear(); read("ana", "Alder", 42)
    expect(6, read("cy", "Alder", 42), None)                  # warm: suspended user
    cache.clear(); expect(7, read("di", "Alder", 43), "Alder: printer jam")
    cache.clear(); expect(8, read("zed", "Alder", 42), None)  # unknown user
    cache.clear()
    return failed


jobs = {}


def submit_export(user):
    who = member(user)
    if who is None or who[1] not in EXPORT_ROLES:
        return None
    job_id = len(jobs) + 1
    jobs[job_id] = {"user": user, "account": who[0], "state": "queued", "rows": None}
    return job_id


def still_allowed(job):
    who = member(job["user"])
    return who is not None and who[1] in EXPORT_ROLES and who[0] == job["account"]


def run_export(job_id):
    job = jobs[job_id]
    if not still_allowed(job):                        # recheck when the work happens
        job["state"] = "denied membership_changed"
        return job["state"]
    job["rows"] = db.execute("SELECT number, body FROM tickets WHERE account = ? "
                             "ORDER BY number", (job["account"],)).fetchall()
    job["state"] = "done"
    return job["state"]


def download(user, job_id):
    job = jobs.get(job_id)
    if job is None or job["user"] != user or job["state"] != "done" or not still_allowed(job):
        return None                                   # recheck when the file is handed over
    return job["rows"]


print("v1 failed checks:", failed_checks(read_v1, cache_v1), "of 8")
print("v2 failed checks:", failed_checks(read_v2, cache_v2), "of 8")

first, second = submit_export("di"), submit_export("eve")
db.execute("UPDATE members SET account = 'Birch' WHERE user = 'eve'")   # eve changes account
print("job", first, run_export(first), "rows", len(jobs[first]["rows"]))
print("job", second, run_export(second))
print("download by di:", len(download("di", first)), "rows")
print("download by eve:", download("eve", first))
db.execute("UPDATE members SET role = 'suspended' WHERE user = 'di'")
print("download by di after suspension:", download("di", first))
print("export request from an agent:", submit_export("ana"))
assert jobs[second]["rows"] is None
```

```text
v1 failed checks: [2, 3, 4, 6] of 8
v2 failed checks: [] of 8
job 1 done rows 2
job 2 denied membership_changed
download by di: 2 rows
download by eve: None
download by di after suspension: None
export request from an agent: None
```

A correct result has these features.

- **The old service fails four of eight checks.** Check 2 is the warm-cache leak from the sequence diagram. Checks 3 and 4 are reads across accounts with an empty cache. Check 6 is a suspended user answered from the cache. If your tests pass on `read_v1`, they are not testing isolation yet.
- **The old service passes the other four.** Checks 1, 5, 7 and 8 pass on both versions. A suite made only of those would have reported that all was well.
- **The new service fails none,** and it still uses a cache. The key is `(account, number)` and the account comes from the membership table.
- **Job 2 is denied.** Eve was a supervisor at Alder when she asked and at Birch when the job ran. The job holds no rows, which the final `assert` confirms. It was not quietly switched to Birch.
- **A finished file is still protected.** Di can download her export. After she is suspended she cannot, although the rows are already prepared.
- **One person’s job is not another’s.** Eve cannot download job 1.

A reviewer would also ask where the membership facts come from in a real system. Here they come from a table that the service reads at each decision. If they were copied into a long-lived token instead, a transfer would not take effect until that token expired.

</details>

## Quiz

1. Why test users with the same role and ticket number in different accounts?
   - A. It removes the need for a file check
   - B. It isolates whether membership affects access
   - C. It proves all roles can share files

2. The table contains no permission for a newly added export action. What is the safe default?
   - A. Give it to supervisors automatically
   - B. Allow it for any user who can read one row
   - C. Deny until a specific permission is approved

3. Company policy requires current membership to download a report. A user loses membership after generation. The file is already cached. What must the download service do?
   - A. Trust the access recorded when the job ran
   - B. Recheck membership and withhold the file
   - C. Serve the cached file until its expiry

<details>
<summary>Answers and explanations</summary>

1. **B** — Keeping the other inputs fixed makes an account mix-up visible.
2. **C** — Bulk export is a separate ability with different consequences.
3. **B** — The policy applies at delivery. A cache entry proves that data was stored, never that the requester remains authorized.

</details>

## Interview

**Two minutes.** “Two customers share our product. How would you prove that one can never read the other’s tickets?” The interviewer then adds that a cache went live last week.

In two minutes, score one point each for trusted membership, default denial, separate keys and tests with matching IDs.

- **Trusted membership.** You take the caller’s account from the verified session and treat the account in the request as a claim to check.
- **Default denial.** You say that an action missing from the matrix is refused.
- **Separate keys.** You put the tenant into the database key, the cache key and the file path.
- **Tests with matching IDs.** You give two tenants the same ticket number and pair every refusal with a success.

## Handoff

Have the customer confirm the matrix. Repeat the tests after changes to membership or storage layout.

A handoff gives the customer an outcome, a limitation, a next action and an owner. One version for the product owner:

> “Eighteen checks now show that an agent reads only their own account’s row, cached copy and file, and that a suspended agent reads nothing. The checks use two invented accounts with the same ticket number. They cover reading one ticket. They do not yet cover search, lists or exports. Please confirm the permission matrix, especially who may export. Your team owns the matrix. Ours reruns the checks whenever membership rules or the storage layout change.”

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**Where the facts live.** The lesson passed a session around as a pair of values. A real product stores those facts in tables and reads them at each decision.

```mermaid
flowchart TD
    A[Account] --> M[Membership with a role]
    P[Person] --> M
    A --> T[Ticket]
    T --> F[Attachment]
```

The diagram shows five tables as boxes. Arrows run from an account and from a person to a membership, which records one person’s role in one account. One person can therefore belong to several accounts with a different role in each. An arrow runs from the account to its tickets, and from a ticket to its attachments. Every table below an account carries the account in its key, so a query that starts from one account cannot wander into another tenant’s rows.

**How teams write the rules.** Three styles are common, and products often mix them.

| Style | The rule is written in terms of | Example | Watch for |
| --- | --- | --- | --- |
| Role-based, RBAC | The actor’s role | Supervisors may export | Roles multiply as exceptions arrive |
| Attribute-based, ABAC | Facts about the actor, the item and the moment | Agents may read tickets of their own account during their shift | The facts must be current and trustworthy |
| Relationship-based, ReBAC | Links between people and items | A ticket’s followers may read it | You need a store of relationships that answers quickly |

The OWASP Authorization Cheat Sheet says the last two should typically be preferred to plain roles for application development. The four-part sentence from the key idea is already an attribute rule: a role plus conditions.

**Tools teams use.**

- **PostgreSQL row security.** The database itself can enforce the tenant rule. Once row level security is enabled on a table, every read or write must be allowed by a policy, and with no policy the default is to deny. The [documentation](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) adds a warning that matters for tests: superusers, roles with the `BYPASSRLS` attribute and normally the table’s owner are not subject to the policies. A test run as the owner proves nothing.
- **Open Policy Agent.** A general policy engine, a graduated project of the Cloud Native Computing Foundation. Rules are written in a language called Rego and kept outside the application code.
- **OpenFGA.** An open-source authorization service and a Cloud Native Computing Foundation incubating project. It follows the ideas of Zanzibar, the system Google described in 2019 for storing and checking permissions across its products.

**Choose how much the tenants share.** The OWASP Multi-Tenant Security Cheat Sheet compares three layouts: a separate database for each tenant, a separate schema for each tenant, which is a named group of tables inside one database, and shared tables with the tenant in every row. It calls separate databases strong when credentials, network access, administrative paths and backups are isolated too, at a higher operating cost. Shared tables depend on the checks in this lesson being enforced on every table. The customer’s contract or regulator sometimes makes the choice for you.

**Team habits that prevent leaks.**

- The tenant comes from the verified session, and a request with no tenant fails. It never falls back to a query without one.
- The same cheat sheet says to authorize a request before reading a protected cached value, because separate cache keys do not replace the permission check.
- Isolation tests run through the same database role as the application. They also reuse its connection pool, the set of open database connections that requests share, with two tenants taking turns on one connection.
- A new table or a new cache cannot ship until an isolation test covers it.
- Background jobs carry the tenant with them and establish it again when they run.

**Where this lesson’s version breaks.** Reading one ticket is the easy case. Lists, search and totals touch many rows, and a single missing filter returns another tenant’s rows among your own. Support staff sometimes need to look inside a customer’s account, which needs its own permission, a time limit and an audit record. Ticket numbers that count upward are easy to guess, so teams often use random identifiers. That makes guessing harder, and the permission check is still required.

> [!WARNING]
> Test isolation with two invented tenants. Never “just try” another customer’s identifier in a live system to see what happens. That is unauthorized access, even when the intent is good.

### A real case

On 20 March 2023 OpenAI took ChatGPT offline after some users saw the titles of other users’ conversations in their own history list, and it published [its account of the outage](https://openai.com/index/march-20-chatgpt-outage/) four days later. The cause was a bug in redis-py, an open-source client library for the Redis cache, which keeps a shared pool of connections between the application’s servers and the cache. If a request was cancelled at the wrong moment, its connection could return to the pool in a bad state, and the next request on that connection, from an unrelated user, could receive data meant for the first.

At 1 a.m. Pacific time that day a server change caused a spike in cancelled requests, which gave the bug many more chances to appear. OpenAI also found that the same bug may have shown the payment-related information of 1.2% of the ChatGPT Plus subscribers who were active during a nine-hour window. Names, email addresses, payment addresses and partial card details could be seen. Full card numbers were not exposed.

OpenAI patched the bug, sent the fix to the library’s maintainers, improved its logging and added redundant checks that data returned by the cache matches the requesting user.

Take three things from this. OpenAI’s account does not blame a permission rule. The mix-up happened in shared plumbing underneath, which is why this lesson tests the cache and the file store as well as the database. The fix included a check after the read, and you can build the same one by storing the owner beside each cached value and comparing it before you answer. The trigger was a server change that had nothing to do with permissions, so isolation tests belong in every release.

### Project task

Build a two-tenant booking service and prove its isolation. Allow 60 to 120 minutes. You need Python and the SQLite that ships with it. The work prepares you for [CAP-02](../CAP-02/README.md), where two roles must receive different answers from the same assistant.

Two fictional gyms, Quarry Street and Northgate, use one booking product. Each numbers its bookings from 1. Roles are receptionist, manager and suspended. Actions are read a booking, cancel a booking, read the attached health form and export all bookings.

1. **Build the basic version.** Write the permission matrix as data, with one sentence of four parts for each allowed cell. Write `can(actor, action, resource)` with default deny. Test it in pairs.
   **Check.** Every allowed cell has a passing test and a matching refusal. An action that is missing from the matrix is refused. Two receptionists at different gyms get different answers for booking 1.
2. **Extend it across three stores.** Keep bookings in an SQLite table with a composite key, a cache in a dictionary and health forms as files in a folder for each gym. Use one key for all three. Run the same isolation checks against each store, with a warm cache as well as an empty one.
   **Check.** At least 18 checks pass. When you change the cache key to the booking number alone, at least one check fails. Put the key back afterward.
3. **Harden it.** Add a queued export that checks membership when it is requested, when it runs and when it is downloaded. Store the owning gym beside each cached value and compare it on every read. Write an audit line for each refusal with a reason code and no booking content.
   **Check.** A manager who moves gym between request and download receives nothing. A cache entry whose stored owner you alter by hand is refused and logged. A search of the audit lines finds no health form text.

### Keep learning

- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). Read “Deny by Default” and “Validate the Permissions on Every Request”. It is the shortest statement of the rules in this lesson. Suits a Basic or Intermediate reader.
- [OWASP Multi-Tenant Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html). Read the sections on tenant context, caches and asynchronous work. Suits an Intermediate reader.
- [Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) in the PostgreSQL manual. Work through its first example, then note who bypasses the policies. Suits an Intermediate reader who knows some SQL.
- [API1:2023 Broken Object Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization) from the OWASP API Security Top 10. A one-page description of the sideways fault and how to prevent it. Suits a Basic reader.
- [OpenFGA](https://openfga.dev/). Try its modeling language on the gym scenario from the project task. Suits an Intermediate or Advanced reader.
- [Zanzibar: Google’s Consistent, Global Authorization System](https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/). The 2019 paper on checking permissions at very large scale. Suits an Advanced reader.

## Sources

- [OWASP authorization guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Authorization_Cheat_Sheet.md) recommends checks on every request.
- [OWASP tenant isolation](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md) covers tenant context across caches, data stores and files.
- [OWASP on tenant-aware asynchronous work](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md#tenant-aware-asynchronous-work) covers worker authorization and time-sensitive permissions.
- [OWASP Top 10:2025, A01 Broken Access Control](https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/) ranks the category first and states the deny-by-default rule.
- [PostgreSQL row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) documents the default-deny policy and the roles that bypass row security.
- [March 20 ChatGPT outage: Here’s what happened](https://openai.com/index/march-20-chatgpt-outage/), OpenAI, 24 March 2023, is the source for the real case.
- [Open Policy Agent documentation](https://www.openpolicyagent.org/docs) and [OpenFGA](https://openfga.dev/) state each project’s purpose and foundation status. The [Zanzibar paper](https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/) was presented at USENIX ATC in 2019.

---

[← Authentication, SSO and delegation](../SEC-02/README.md) · [Security and governance](../../topics/SEC.md) · [Service permissions and secret rotation →](../SEC-04/README.md)
