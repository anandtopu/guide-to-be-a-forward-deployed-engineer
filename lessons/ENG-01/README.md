# ENG-01 · Terminal, Git and reproducible setup

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 1 of 8

**30 minutes** · Beginner · No prerequisites

**Goal.** Reproduce a bug in a fresh Git clone and reverse the commit that introduced it while keeping a teammate’s later work.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Git 2.28+ and Python 3.10+. A terminal runs commands in a working directory. In a shell, `pwd` shows where you are and `ls` lists files.

## Key idea

Imagine a school timetable with two edits. Monday’s first edit moves maths to the wrong room. The next adds Tuesday’s science lesson. Returning to the original timetable loses science. Reversing only the room change keeps both days correct.

Git gives each saved revision a unique ID. A **diff** shows what changed between two revisions. A **revert** records a new revision that undoes a chosen change. This leaves the full sequence visible to teammates.

A **repository** stores project files and their history. Saving a file changes your local copy. Run `git add timetable.txt` to select its current contents for the next snapshot, then `git commit` to record that snapshot. An ordinary commit points back to one previous snapshot, its **parent**. Comparing each commit with its parent lets you separate Monday’s mistake from Tuesday’s addition.

## Scenario

A warehouse's status script now says “closed” during opening hours. A teammate added useful shift notes afterward. Restore the status, preserve the notes and show the next operator exactly what changed. Both the warehouse and repository below are fictional.

### How it works

```mermaid
flowchart LR
    A[Initial script] --> B[Wrong status] --> C[Shift notes] --> D[Undo status change]
```

Each **commit** records a snapshot. The fourth commit reverses the second change while keeping the third. A **clone** copies the project's recorded history into a fresh directory. Reproducing the error there helps rule out local edits that were never committed.

## Worked example

Three commits set the warehouse status to `open`, mistakenly change it to `closed`, then add the note `Gate 2`. A fresh clone prints `closed`, which reproduces the bug.

Compare the second commit to its parent. The diff removes `print('open')` and adds `print('closed')`. Reverting that specific commit creates a fourth commit. The corrected program now prints `open`, and the shift notes still say `Gate 2`.

1. From the guide root, run `git --version` and `python3 --version`. For practice, copy the next block into a new file called `warehouse.py` in a scratch directory. Run it there with `python3 warehouse.py`. Everything runs offline inside a disposable folder.
2. Follow each `git` call as a terminal command. For example, `git("clone", "../source", ".")` runs `git clone ../source .`. Here `..` means the parent folder and `.` means the current folder. The wrapper supplies a temporary identity and ignores personal Git settings. No edits reach this guide’s history.
3. Read `bad + "^"` as the parent of the bad commit. `git diff` compares it with `bad`. The minus sign marks a removed line and the plus marks an added one. After the revert, verify both the script output and the notes.

Before comparing two people’s results, check what each actually ran. These commands inspect the current project without changing its history.

| Command | What to compare |
| --- | --- |
| `pwd` | Are you in the intended project directory? |
| `git rev-parse HEAD` | Do both copies start from the same commit ID? |
| `git status --short` | Are there local edits or untracked files? |
| `python3 --version` | Are you using the same interpreter version? |

Even a matching commit leaves room for differences in configuration or input data. Reuse the same small test input when comparing runs.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-01`.

<!-- run-example -->
```python
from pathlib import Path
from subprocess import check_output
from tempfile import TemporaryDirectory
import os, sys

with TemporaryDirectory() as tmp:
    root = Path(tmp)
    env = dict(PATH=os.environ["PATH"], HOME=tmp, GIT_CONFIG_NOSYSTEM="1")
    folder = root / "source"
    folder.mkdir()

    def git(*args):
        return check_output(
            ["git", "-c", "user.name=Demo", "-c", "user.email=lab@example.org", *args],
            cwd=folder, env=env, text=True
        ).strip()

    def save(name, text, message):
        (folder / name).write_text(text + "\n")
        git("add", name)
        git("commit", "-qm", message)

    git("init", "-q", "-b", "main")
    save("status.py", "print('open')", "Initial")
    save("status.py", "print('closed')", "Wrong status")
    bad = git("rev-parse", "HEAD")
    save("notes.txt", "Gate 2", "Shift notes")

    folder = root / "copy"
    folder.mkdir()
    git("clone", "-q", "../source", ".")

    def status():
        return check_output([sys.executable, "status.py"], cwd=folder, text=True).strip()

    assert status() == "closed"
    assert not git("status", "--porcelain")
    for line in git("diff", bad + "^", bad).splitlines():
        if line.startswith(("-print", "+print")):
            print(line)
    git("revert", "--no-edit", bad)
    assert status() == "open" and git("show", "HEAD:notes.txt") == "Gate 2"
    print(status(), git("show", "HEAD:notes.txt"))
```

```text
-print('open')
+print('closed')
open Gate 2
```

</details>

## Field case

### The fix works on a laptop but disappears in a clone

A developer changes the opening time from 09:00 to 08:00, runs `git add hours.py`, then realizes Saturday should stay at 09:00. They edit the file again and the Saturday test passes. Can the team ship the staged change?

Git can hold three versions of one file. **HEAD** names the current commit. The **index**, also called the staging area, holds the proposed next snapshot. The **working tree** contains the files your tests normally read. In the developer’s terminal, `git status --short` prints `MM hours.py`. The first M means the staged file differs from the commit. The second means another edit differs from the staged file.

| Read-only command | Weekday opening | Saturday opening |
| --- | --- | --- |
| `git show HEAD:hours.py` | 09:00 | 09:00 |
| `git show :hours.py` | 08:00 | 08:00 |
| `cat hours.py` | 08:00 | 09:00 |

An ordinary `git commit` now ships the Saturday mistake. Review `git diff` for the remaining edit. Stage that file again, then check `git diff --cached` for only the weekday change. Test the new commit in a clean copy before rollout.

**New evidence.** A fresh clone still fails. The original checkout also shows `?? hours.json`. What would you inspect?

<details>
<summary>Trace the missing input</summary>

The file is untracked. Check whether the program loads it and what defaults apply without it. Reproduce with a synthetic configuration and document setup. Inspect local values for secrets before deciding what belongs in the repository.

</details>

## Practice

### 1. Quick check

Look at the two lines beginning with a minus and a plus. Which status was present immediately before the mistake, and which line introduced the bug?

<details>
<summary>Check your answer</summary>

The minus line shows the old value, `open`. The plus line shows the replacement, `closed`. Read the pair in the order of the comparison, from parent to child.

</details>

### 2. Recover after another handoff · 5 minutes

1. Open your scratch copy of `warehouse.py`. Find the first `save` call for `notes.txt` and add a second one immediately after it, changing the gate to Gate 5.
2. Before running, predict the status and gate if the script reverted `HEAD`, the most recent commit in the clone, instead of the recorded bad commit.
3. Keep the revert targeted at `bad`. Update the gate in the final assertion. Run `python3 warehouse.py` and compare the printed status and gate with your prediction.

<details>
<summary>Check your work</summary>

Use `save("notes.txt", "Gate 5", "Move pickup")`. Expect `open Gate 5`. Reverting the tip would restore Gate 2 and leave the script broken. To see the history before the temporary clone disappears, add `print(git("log", "--oneline"))` just before the scripted revert. In a persistent working copy, inspect `git status` if Git reports a conflict. Use `git revert --abort` to cancel an unresolved revert.

</details>

## Quiz

1. A developer stages a change and then edits the file again. Which comparison shows what a plain commit would record?
   - A. The working file against the current commit
   - B. The staging area against the current commit
   - C. The working file against the staging area

2. Which comparison isolates the change made by a particular ordinary commit?
   - A. That commit against the latest revision
   - B. The current working directory against the latest revision
   - C. Its parent against that commit

3. A shared branch has a bad commit followed by a good one. What preserves the later commit and documents the recovery?
   - A. Check out the parent of the bad commit and leave it checked out
   - B. Revert the bad commit by ID and check both behaviors
   - C. Revert the latest commit first

<details>
<summary>Answers and explanations</summary>

1. **B** — A plain commit takes the staged snapshot. A later unstaged edit can affect a local test without entering that commit.
2. **C** — Comparing the parent with its child isolates the change that occurred at that step.
3. **B** — A targeted revert adds an inverse change while keeping the later work in history.

</details>

## Interview

Take three minutes. Explain the recovery if the bad change has already been shared. Award one point each for reproducing it in a clone, comparing the bad commit with its parent and verifying both outputs without rewriting shared history.

## Handoff

“The local check shows open and the shift notes survived. The release owner still needs to test the deployed script before reopening pickup.”

## Sources

- [Git short status format](https://github.com/git/git/blob/master/Documentation/git-status.adoc#L173-L239) describes the two columns and the markers for untracked files.
- [Git clone manual](https://github.com/git/git/blob/master/Documentation/git-clone.adoc) explains what the new directory contains.
- [Git diff manual](https://github.com/git/git/blob/master/Documentation/git-diff.adoc) defines the two-commit comparison.
- [Git revert manual](https://github.com/git/git/blob/master/Documentation/git-revert.adoc) documents the clean working tree requirement and the inverse commit.

---

[Software engineering](../../topics/ENG.md) · [Python, files and data validation →](../ENG-02/README.md)
