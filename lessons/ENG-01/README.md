# ENG-01 · Terminal, Git and reproducible setup

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Beginner · 30 minutes · No prerequisites**. Use Git 2.28+ and Python 3.10+. A terminal runs commands in a working directory. In a shell, `pwd` shows where you are and `ls` lists files.

## Scenario

A warehouse's status script now says “closed” during opening hours. A teammate added useful shift notes afterward. Restore the status, preserve the notes and show the next operator exactly what changed. Both the warehouse and repository below are fictional.

## How it works

```mermaid
flowchart LR
    A[Initial script] --> B[Wrong status] --> C[Shift notes] --> D[Undo status change]
```

Each **commit** records a snapshot. The fourth commit reverses the second change while keeping the third. A **clone** copies the project's recorded history into a fresh directory. Reproducing the error there helps rule out unsaved local edits.

## Worked example

1. From the guide root, run `git --version` and `python3 --version`. For practice, copy the next block into a new file called `warehouse.py` in a scratch directory. Run it there with `python3 warehouse.py`. Everything runs offline inside a disposable folder.
2. Follow each `git` call as a terminal command. For example, `git("clone", "../source", ".")` runs `git clone ../source .`. The wrapper supplies a temporary identity and ignores personal Git settings.
3. Watch for the minus line in the diff, then check the notes after the revert.

Run the example from the guide root with `python3 tools/example.py ENG-01`.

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

## Practice

In five minutes, add a second notes commit changing Gate 2 to Gate 5 before cloning. Adjust the expected gate and rerun. Predict the result if you targeted `HEAD`, the current tip.

<details>
<summary>Check your work</summary>

Use `save("notes.txt", "Gate 5", "Move pickup")`. Expect `open Gate 5`. Reverting the tip would restore Gate 2 and leave the script broken. Inspect `git log --oneline` before choosing the target. If Git reports a conflict, stop and inspect `git status`. Use `git revert --abort` to cancel an unresolved revert.

</details>

## Interview

Take three minutes. Explain the recovery if the bad change has already been shared. Award one point each for reproducing it in a clone, comparing the bad commit with its parent and verifying both outputs without rewriting shared history.

## Handoff

“The local check shows open and the shift notes survived. The release owner still needs to test the deployed script before reopening pickup.”

## Sources

- [Git clone manual](https://github.com/git/git/blob/master/Documentation/git-clone.adoc) explains what the new directory contains.
- [Git diff manual](https://github.com/git/git/blob/master/Documentation/git-diff.adoc) defines the two-commit comparison.
- [Git revert manual](https://github.com/git/git/blob/master/Documentation/git-revert.adoc) documents the clean working tree requirement and the inverse commit.
