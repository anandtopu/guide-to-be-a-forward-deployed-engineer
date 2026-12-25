# ENV-04 · Diagnosing a system you cannot reach

[Home](../../README.md) / [Customer environments](../../topics/ENV.md) / Lesson 4 of 6

**35 minutes** · Field exercise · Python 3.10+ for the example · Builds on [OPS-05](../OPS-05/README.md), [SEC-05](../SEC-05/README.md)

**Goal.** Request a redacted support bundle and choose one test that separates your three leading explanations.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

Some customers will never let you log in to the failing machine. Each exchange can take a day. Ask for the small set of evidence that tells your explanations apart.

Imagine helping a relative with a dead lamp over the phone. “Plug it into the kitchen socket” takes a minute. If it lights, suspect the first socket. If it stays dark, suspect the lamp.

A **support bundle** is a package of logs, versions and status checks that the customer collects with a script and reads before sending. **Redaction** removes sensitive values from it. A good collector also reports what it held back, so you do not read a gap as good news.

## Scenario

Osprey Hospital’s pharmacy prints medicine labels with your software. Since 02:11 every print fails, so staff are writing labels by hand. You have no remote access. An operator can run a read-only script, and a security reviewer checks every file before it leaves. One round trip takes a working day.

The database password was changed at 02:10 as planned. The database reports a locked account separately from a wrong password.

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

## Worked example

### Step 1. Redact by permission

The collector reads four log lines. The invented password is `blue-heron-7`.

1. `time=02:09 event=print code=OK`
2. `time=02:12 event=db_login code=AUTH_FAILED password=blue-heron-7`
3. `time=02:12 event=db_login retry blue-heron-7`
4. `time=02:13 event=print code=blue-heron-7`

Hiding whatever follows `password=` cleans line 2 and leaks the same secret from lines 3 and 4. Start from nothing instead. Release a field only when its name is approved and its value fits an approved pattern. Count everything else as held.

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

“Please restart the service” is tempting. If labels stay broken, you cannot tell the second explanation from the third, and the restart may erase evidence. Ask for this instead.

> “From the label server, log in once with the password now in the secret store. Use the label service’s account. Type the password at the prompt, so it stays out of the command history. Send only the result code. Please try only once, because repeated failures may lock the account.”

| Result | Best explanation | Next action |
| --- | --- | --- |
| `OK` | The service holds an old copy | Restart it in an approved window |
| `AUTH_FAILED` | The stored password is wrong | Store the correct one, then repeat the test |
| `ACCOUNT_LOCKED` | The account is locked | Stop the retries, have the database owner unlock it, then repeat the test |

Each explanation predicts a different code, which makes one day’s wait worthwhile. A locked account can hide either of the other two causes, so its row ends with a second test. The password never leaves the hospital.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENV-04`.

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

### 1. Quick check

A collector reads 500 log lines and reports 488 entries. It prints no warning. What do you ask before reading the entries?

<details>
<summary>Check your reasoning</summary>

Ask what happened to the other 12 lines, since the failure may be in one of them. Request line numbers and reasons, and leave the raw text with the customer.

</details>

### 2. Extend the bundle

The operator adds a fifth line, `time=02:14 event=disk_check code=NO_SPACE note=blue-heron-7`.

1. Predict the report entry. In a scratch copy, add `print(clean(5, "time=02:14 event=disk_check code=NO_SPACE note=blue-heron-7"))` and compare.
2. Decide whether a full disk now belongs in your three explanations. What does the 02:12 login failure say about it?
3. Write a request to the operator for one read-only check. Include the reason, the exact result you need and what must stay in the hospital.

<details>
<summary>Check your work</summary>

The entry is `5 time=02:14 event=disk_check code=NO_SPACE held=1`. The note is held because its name is not approved.

A full disk is a second problem. It cannot explain a refused login, so keep the password question first. A sample request reads “Please report the percentage of free space on the disk that holds the label queue. It tells us whether printing can resume after the login is fixed. Send the number only and keep file names on the server.”

Do not ask anyone to delete files to make space. They may be the only record of the failed labels.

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

**Handoff.** Give the operator the test, its predicted results and the action for each one. Tell the pharmacy lead when you will next report and that handwritten labels continue until a test label prints correctly.

## Sources

- [Google SRE on troubleshooting](https://sre.google/sre-book/effective-troubleshooting/) describes testing a short list of possible causes and explains why negative results are useful.
- [Troubleshoot on redaction](https://troubleshoot.sh/docs/redact/) says that collected data often contains passwords and tokens, and that its bundles include a redaction phase.
- [GitHub Enterprise Server support data](https://docs.github.com/en/enterprise-server@latest/support/contacting-github-support/providing-data-to-github-support) shows a real vendor bundle with sanitized logs and a stated time range.
- [OWASP logging guidance](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Logging_Cheat_Sheet.md#data-to-exclude) lists tokens, passwords and sensitive personal data among the values to remove or mask.

---

[← Corporate proxies and private certificates](../ENV-03/README.md) · [Customer environments](../../topics/ENV.md) · [Versions, upgrades and compatibility →](../ENV-05/README.md)
