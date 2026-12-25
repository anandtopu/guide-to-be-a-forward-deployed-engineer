# ENG-01 · Terminal, Git and reproducible setup

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 1 of 8

**30 minutes** · Beginner · No prerequisites

**Goal.** Reproduce a bug in a fresh Git clone and reverse the commit that introduced it while keeping a teammate’s later work.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Use Git 2.28+ and Python 3.10+. A terminal runs commands in a working directory. In a shell, `pwd` shows where you are and `ls` lists files.

## Key idea

Imagine a school timetable with two edits. Monday’s first edit moves maths to the wrong room. The next adds Tuesday’s science lesson. Returning to the original timetable loses science. Reversing only the room change keeps both days correct.

Git gives each saved revision a unique ID. A **diff** shows what changed between two revisions. A **revert** records a new revision that undoes a chosen change. This leaves the full sequence visible to teammates.

## Scenario

A warehouse's status script now says “closed” during opening hours. A teammate added useful shift notes afterward. Restore the status, preserve the notes and show the next operator exactly what changed. Both the warehouse and repository below are fictional.

### How it works

```mermaid
flowchart LR
    A[Initial script] --> B[Wrong status] --> C[Shift notes] --> D[Undo status change]
```

Each **commit** records a snapshot. The fourth commit reverses the second change while keeping the third. A **clone** copies the project's recorded history into a fresh directory. Reproducing the error there helps rule out unsaved local edits.

## Worked example

Three commits set the warehouse status to `open`, mistakenly change it to `closed`, then add the note `Gate 2`. A fresh clone prints `closed`, which reproduces the bug.

Compare the second commit to its parent. The diff removes `print('open')` and adds `print('closed')`. Reverting that specific commit creates a fourth commit. The corrected program now prints `open`, and the shift notes still say `Gate 2`.

1. From the guide root, run `git --version` and `python3 --version`. For practice, copy the next block into a new file called `warehouse.py` in a scratch directory. Run it there with `python3 warehouse.py`. Everything runs offline inside a disposable folder.
2. Follow each `git` call as a terminal command. For example, `git("clone", "../source", ".")` runs `git clone ../source .`. Here `..` means the parent folder and `.` means the current folder. The wrapper supplies a temporary identity and ignores personal Git settings. No edits reach this guide’s history.
3. Read `bad + "^"` as the parent of the bad commit. `git diff` compares it with `bad`. The minus sign marks a removed line and the plus marks an added one. After the revert, verify both the script output and the notes.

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

1. Why does the exercise run the script in a new clone?
   - A. To restore the default version of Python
   - B. To verify that recorded files reproduce the bug without local edits
   - C. To keep all changes made but never committed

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

1. **B** — The clone starts from committed history. It will still use the available interpreter.
2. **C** — Comparing the parent with its child isolates the change that occurred at that step.
3. **B** — A targeted revert adds an inverse change while keeping the later work in history.

</details>

## Interview

Take three minutes. Explain the recovery if the bad change has already been shared. Award one point each for reproducing it in a clone, comparing the bad commit with its parent and verifying both outputs without rewriting shared history.

## Handoff

“The local check shows open and the shift notes survived. The release owner still needs to test the deployed script before reopening pickup.”

## Sources

- [Git clone manual](https://github.com/git/git/blob/master/Documentation/git-clone.adoc) explains what the new directory contains.
- [Git diff manual](https://github.com/git/git/blob/master/Documentation/git-diff.adoc) defines the two-commit comparison.
- [Git revert manual](https://github.com/git/git/blob/master/Documentation/git-revert.adoc) documents the clean working tree requirement and the inverse commit.

---

[Software engineering](../../topics/ENG.md) · [Python, files and data validation →](../ENG-02/README.md)
