# ENG-01 · Terminal, Git and reproducible setup

[Home](../../README.md) / [Software engineering](../../topics/ENG.md) / Lesson 1 of 8

**55 minutes** · Basic · No prerequisites

**Goal.** Reproduce a bug in a fresh Git clone and reverse the commit that introduced it while keeping a teammate’s later work.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first technical lesson in the guide. It assumes you have never opened a terminal, and it explains each command before you type it. Every person, company and file here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Type text into a program and save a plain text file with an editor such as Notepad, TextEdit or VS Code. In Notepad, choose **All files** under **Save as type**, or your `check.py` may be saved as `check.py.txt`. In TextEdit on a Mac, choose **Make Plain Text** in the **Format** menu before you save.
- Install Git 2.28 or later by following [Installing Git](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) in the free Pro Git book. On Windows the installer adds a program named Git Bash. Every command in this lesson works there, with the one change in the note below.
- Install Python 3.10 or later from [python.org/downloads](https://www.python.org/downloads/). [Python Setup and Usage](https://docs.python.org/3/using/index.html) has a page for each operating system.
- Open a terminal. On Windows, open Git Bash from the Start menu. On a Mac, open Terminal from the Utilities folder inside Applications. On Linux, open the program named Terminal. If you have never used one, read the first part of MDN’s [Command line crash course](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line).

> [!NOTE]
> On Windows, type `py -3` wherever this guide says `python3`. For example, `python3 status.py` becomes `py -3 status.py`. Use Git Bash for this lesson. In the older Windows PowerShell, the `echo` commands below save files in an encoding that Python cannot run.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Terminal.** A window where you type instructions as text and the computer prints its answers as text. New in this lesson.
- **Command.** One line that you type and run by pressing Enter. It starts with the name of a program. New in this lesson.
- **Directory.** Another word for a folder. New in this lesson.
- **Repository.** A project folder together with the full history of its saved versions. New in this lesson.
- **Commit (Git).** One saved version of the project, stored with a message, an author and a unique ID. New in this lesson.
- **Clone.** A complete copy of a repository, history included, placed in a new folder. New in this lesson.
- **Diff.** A listing of the lines that differ between two versions. New in this lesson.
- **Revert.** A new commit that applies the opposite of an earlier commit. The earlier commit stays in the history. New in this lesson.

**Ready check**

Do both at your own keyboard before you read on.

<details>
<summary>1. Open a terminal, type git --version and press Enter. What should you see?</summary>

One line such as `git version 2.55.0`. Any number from 2.28 upward is fine. If the terminal says the command was not found, follow [Installing Git](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git), open a new terminal and try again.

</details>

<details>
<summary>2. Type python3 --version and press Enter. On Windows, type py -3 --version. What should you see?</summary>

One line such as `Python 3.12.10`. The second number must be 10 or higher. If you see an error, install Python from [python.org/downloads](https://www.python.org/downloads/) and open a new terminal. [Using Python on Windows](https://docs.python.org/3/using/windows.html) explains the `py` command.

</details>

**Pick your path.** New to the terminal: read in order and type along with the worked example. Have made commits and clones before: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Imagine a school timetable with two edits. Monday’s first edit moves maths to the wrong room. The next adds Tuesday’s science lesson. Returning to the original timetable loses science. Reversing only the room change keeps both days correct.

**Git** is a free program that keeps every saved version of a project’s files. Git gives each saved version a unique ID. A **diff** shows what changed between two versions. A **revert** records a new version that undoes one chosen change. This leaves the full sequence visible to teammates.

A **repository** stores project files and their history. Saving a file in your editor changes only your local copy. Run `git add timetable.txt` to select the file’s current contents for the next snapshot, then `git commit` to record that snapshot. The recorded snapshot is called a **commit**. An ordinary commit points back to one previous snapshot, its **parent**. Comparing each commit with its parent lets you separate Monday’s mistake from Tuesday’s addition.

There are three ways to undo the room change. They cost different things.

| Way to undo | What you get | What it costs |
| --- | --- | --- |
| Go back to the original timetable | Maths is in the right room | Tuesday’s science lesson is gone |
| Open the latest timetable and fix the room by hand | Both days are right | Nobody can see which edit was wrong, or check that all of it was undone |
| Revert the room change | Both days are right | One more entry in the history, which is the record you want |

A customer’s operations lead cares for two reasons. The fix must keep the work that was done after the mistake. And the next person on shift must be able to see what changed, when and why, without phoning you.

The second half of the lesson title matters as much. A setup is **reproducible** when another person, starting with only the repository and your written steps, gets the same result you got. The quickest test is a **clone**, a fresh copy of the repository in an empty folder. If the bug shows up there, it lives in the committed files. If it shows up only on your machine, something outside the repository is involved.

## Scenario

A warehouse’s status script now says “closed” during opening hours. A teammate added useful shift notes afterward. Restore the status, preserve the notes and show the next operator exactly what changed. Both the warehouse and repository below are fictional.

The shift supervisor puts it this way: “Drivers are being turned away because the gate screen says closed. Fix the screen. Do not lose Gate 2, we moved pickup there this morning.” You succeed when a fresh copy of the project prints `open`, the notes still say `Gate 2`, and the history has one new entry that names the change it undid.

The repository holds two small files and three commits.

| Order | Commit message | What the commit changed |
| --- | --- | --- |
| 1 | Initial | Created `status.py`, a one-line program that prints `open` |
| 2 | Wrong status | Changed `status.py` so that it prints `closed` |
| 3 | Shift notes | Created `notes.txt` with the line `Gate 2` |

### How it works

The mechanism has six parts. The first two are about the tools. The last four are about the history.

#### Step 1. A terminal runs one command at a time

A terminal shows a short piece of text called a **prompt**, often ending in `$` or `>`, and waits. You type a **command** and press Enter. The computer runs it, prints any result and shows the prompt again. Many commands print nothing when they succeed.

A command is read from left to right. Take `git clone source copy`. The first word, `git`, names the program to run. The second word, `clone`, tells Git which of its jobs to do. The last two words are the things to work on: copy the repository in the folder `source` into a new folder named `copy`. A word that starts with a dash, such as `--version`, is an option that changes how the command behaves.

A terminal is always working inside one folder, its **working directory**. Commands act on that folder unless you say otherwise. Five commands are enough to move around.

| Command | What it does | What it prints |
| --- | --- | --- |
| `pwd` | Shows the working directory | A path such as `/home/sam/warehouse-lab`, or `/c/Users/sam/warehouse-lab` in Git Bash |
| `ls` | Lists the files and folders in the working directory | Names such as `notes.txt  status.py` |
| `mkdir source` | Makes a new empty folder named `source` | Nothing |
| `cd source` | Moves into the folder named `source` | Nothing |
| `cd ..` | Moves up to the folder that contains this one | Nothing |

Two dots always mean the parent folder. One dot means the folder you are in. The command `cat notes.txt` prints the contents of a file.

#### Step 2. A repository is a folder plus its history

The command `git init` turns the working directory into a repository. Git creates a hidden folder named `.git` inside it and keeps the whole history there. Your own files stay where they were.

From then on, a file’s contents can sit in three places.

- The **working folder** holds the files you see and edit.
- The **staging area** holds the changes you have chosen for the next commit. `git add status.py` copies the file’s current contents there.
- The **history** holds the commits. `git commit -m "Initial"` saves everything in the staging area as one commit with the message `Initial`.

The two steps let you choose. If you edited five files and only two are ready, you add those two and commit them.

```mermaid
flowchart LR
    W[Working folder] -->|git add| S[Staging area]
    S -->|git commit| H[History]
    H -->|git clone| C[Fresh copy]
```

The diagram shows the path a change takes. `git add` moves it from the working folder to the staging area. `git commit` moves it from the staging area into the history. `git clone` builds a fresh copy in a new folder from the history alone.

Every commit gets an ID of 40 letters and digits. Git usually prints a short form such as `bb4a8b7`. You may type a shortened ID of at least four characters, as long as no other commit in the repository starts the same way.

#### Step 3. Each commit points back to its parent

A commit records which commit came before it. That earlier commit is its **parent**. Following the parents takes you back through the whole history.

```mermaid
flowchart LR
    A[Initial script] --> B[Wrong status] --> C[Shift notes] --> D[Undo status change]
```

The diagram shows four commits in the order they were made. The first three are the history in the scenario. The fourth is the commit you will add. It reverses the second change and keeps the third.

Git has a short way to say “the parent of”. Put a caret after an ID. `bb4a8b7^` means the parent of commit `bb4a8b7`. `bb4a8b7~1` means the same thing.

#### Step 4. A diff compares two snapshots

`git diff A B` prints the lines that differ between snapshot A and snapshot B. To see what one commit changed, compare its parent with the commit itself: `git diff bb4a8b7^ bb4a8b7`. For the bad commit, Git prints this.

```text
diff --git a/status.py b/status.py
index 86ed175..5b4dd47 100644
--- a/status.py
+++ b/status.py
@@ -1 +1 @@
-print('open')
+print('closed')
```

| Line | How to read it |
| --- | --- |
| `diff --git a/status.py b/status.py` | The file being compared. `a` is the older side and `b` is the newer side |
| `index 86ed175..5b4dd47 100644` | Internal IDs for the two versions of the file. You can skip this line |
| `--- a/status.py` and `+++ b/status.py` | Lines from the older side will be marked with a minus. Lines from the newer side will be marked with a plus |
| `@@ -1 +1 @@` | The change is at line 1 of the old file and line 1 of the new file |
| `-print('open')` | This line was removed |
| `+print('closed')` | This line was added |

Read the pair in the order of the comparison, from parent to child. The parent said `open`. The bad commit replaced it with `closed`.

#### Step 5. A revert adds the opposite change as a new commit

`git revert bb4a8b7` takes the diff of that one commit and flips it. Every plus becomes a minus and every minus becomes a plus. Git applies the flipped change to the latest files and records the result as a new commit with the message `Revert "Wrong status"`.

Nothing is removed from the history. The bad commit is still there, the shift notes commit is still there, and the new commit sits on top. Anyone reading the history can see the mistake and the repair.

Two conditions apply. Git needs a clean working folder before it reverts, which means no edits that you have not committed. And if a later commit changed the same lines, Git cannot flip the change on its own. It stops and asks you to choose the right lines. The Advanced exercise takes you through that.

#### Step 6. A clone tests what was really saved

`git clone source copy` builds the folder `copy` from the history in `source`. Some things come along and some do not.

| Travels with a clone | Stays behind on the original machine |
| --- | --- |
| Every commit, with its message and author | Edits you saved in the editor and never committed |
| Every file that was committed | Files Git was never told about, which Git calls untracked |
| | The name and email you set for that one repository |
| | The programs you installed, such as Python, and their versions |

That is why a bug that appears in a fresh clone is a bug in the committed files. A bug that disappears in a fresh clone points at the right-hand column.

```mermaid
sequenceDiagram
    participant Y as You
    participant C as Fresh clone
    participant G as Git history
    Y->>G: git clone source copy
    G-->>C: Three commits copied
    Y->>C: Run status.py
    C-->>Y: closed
    Y->>G: Compare bad commit with its parent
    G-->>Y: open was replaced by closed
    Y->>G: git revert the bad commit
    G-->>C: Fourth commit added
    Y->>C: Run status.py again
    C-->>Y: open
```

The diagram shows the whole recovery in order. You clone the repository, and three commits arrive in the fresh folder. The script prints `closed` there, so the bug is reproduced. Comparing the bad commit with its parent shows that `open` was replaced by `closed`. You revert that commit, which adds a fourth, and the script prints `open`.

## Worked example

Type along. It takes about fifteen minutes. Everything happens inside one new folder that you can delete afterward. In the listings, `$` stands for the prompt, so type only what follows it. Lines without `$` are what the computer prints. Your commit IDs will differ from the ones shown here, because an ID depends on the author and the time as well as the files.

Before you start, predict two things. After the revert, how many commits will the history list? What will `notes.txt` contain?

1. **Check your tools.**

   ```text
   $ git --version
   git version 2.55.0
   $ python3 --version
   Python 3.12.10
   ```

2. **Make a workspace and turn one folder into a repository.** `git init -b main` creates the repository and names its line of history `main`. The two `git config` commands tell Git whose name to put on commits in this repository only.

   ```text
   $ mkdir warehouse-lab
   $ cd warehouse-lab
   $ mkdir source
   $ cd source
   $ git init -b main
   Initialized empty Git repository in /home/sam/warehouse-lab/source/.git/
   $ git config user.name "Demo"
   $ git config user.email "lab@example.org"
   ```

3. **Record the first commit.** The `echo` command writes one line of text, and `>` sends that line into a file. You can also create the file in a text editor. Run the script once to see that it works.

   ```text
   $ echo "print('open')" > status.py
   $ python3 status.py
   open
   $ git add status.py
   $ git commit -m "Initial"
   [main (root-commit) 915fc2c] Initial
    1 file changed, 1 insertion(+)
    create mode 100644 status.py
   ```

   On Windows, `git add` may also print a warning that LF will be replaced by CRLF. LF and CRLF are two ways of marking the end of a line. The warning is harmless here, so carry on.

4. **Record the mistake, then the teammate’s notes.** After the edit, `git status --short` prints ` M status.py`. The `M` means the file was modified since the last commit.

   ```text
   $ echo "print('closed')" > status.py
   $ git status --short
    M status.py
   $ git add status.py
   $ git commit -m "Wrong status"
   [main bb4a8b7] Wrong status
    1 file changed, 1 insertion(+), 1 deletion(-)
   $ echo "Gate 2" > notes.txt
   $ git add notes.txt
   $ git commit -m "Shift notes"
   [main fe39a72] Shift notes
    1 file changed, 1 insertion(+)
    create mode 100644 notes.txt
   $ git log --oneline
   fe39a72 Shift notes
   bb4a8b7 Wrong status
   915fc2c Initial
   ```

   `git log --oneline` lists the commits, newest first, one per line. You now have the history from the scenario.

5. **Reproduce the bug in a fresh clone.** Move up one folder, clone `source` into `copy` and run the script there.

   ```text
   $ cd ..
   $ git clone source copy
   Cloning into 'copy'...
   done.
   $ cd copy
   $ ls
   notes.txt  status.py
   $ python3 status.py
   closed
   $ git status --short
   ```

   The script prints `closed`, so the bug is in the committed files. `git status --short` prints nothing, which means this folder holds exactly what was committed.

6. **Find what the bad commit changed.** Use the ID that your own `git log --oneline` printed beside `Wrong status`.

   ```text
   $ git diff bb4a8b7^ bb4a8b7
   diff --git a/status.py b/status.py
   index 86ed175..5b4dd47 100644
   --- a/status.py
   +++ b/status.py
   @@ -1 +1 @@
   -print('open')
   +print('closed')
   ```

   One line changed, from `open` to `closed`. The commit touched nothing else, so reversing it is safe. If your terminal objects to the caret, type `bb4a8b7~1` in its place.

7. **Revert it.** The clone does not know your name, because that setting stayed behind in `source`. Set it first. The option `--no-edit` accepts the message Git suggests. Git may also print a line with the date.

   ```text
   $ git config user.name "Demo"
   $ git config user.email "lab@example.org"
   $ git revert --no-edit bb4a8b7
   [main 354864c] Revert "Wrong status"
    1 file changed, 1 insertion(+), 1 deletion(-)
   ```

8. **Verify both behaviors.**

   ```text
   $ python3 status.py
   open
   $ cat notes.txt
   Gate 2
   $ git log --oneline
   354864c Revert "Wrong status"
   fe39a72 Shift notes
   bb4a8b7 Wrong status
   915fc2c Initial
   ```

   The history lists four commits. The status is `open` again and the notes still say `Gate 2`. Compare that with your prediction.

> [!TIP]
> Check two things after any revert: the behavior you repaired and the behavior you promised to keep. Here that means the status and the notes.

Before comparing two people’s results, check what each actually ran. These commands inspect the current project without changing its history.

| Command | What to compare |
| --- | --- |
| `pwd` | Are you in the intended project directory? |
| `git rev-parse HEAD` | Do both copies start from the same commit ID? `HEAD` is Git’s name for the commit you are on |
| `git status --short` | Are there local edits or untracked files? |
| `python3 --version` | Are you using the same version of Python? On Windows, `py -3 --version` |

Even a matching commit leaves room for differences in configuration or input data. Reuse the same small test input when comparing runs.

The program below performs the same eight steps without any typing. It builds the repository in a temporary folder, clones it, reverts the bad commit and checks both results. You do not need to read Python yet. [ENG-02](../ENG-02/README.md) starts there. For now, match each `git(...)` line to a command you typed. For example, `git("clone", "-q", "../source", ".")` runs `git clone -q ../source .`, where `-q` means quiet, `..` means the parent folder and `.` means the current folder. The wrapper supplies a temporary identity and ignores your personal Git settings. No edits reach this guide’s history.

Read `bad + "^"` as the parent of the bad commit. `git diff` compares it with `bad`. The program prints three lines: the removed line, the added line, and the status and notes after the revert.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py ENG-01`. On Windows, run `py -3 tools/example.py ENG-01`. The repository root is the top folder of your copy of this guide. [Run the examples](../../README.md#run-the-examples) explains how to get a copy.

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

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Reverting the newest commit because it is the one you can see | The shift notes disappear and the script still prints `closed` | Find the commit that made the change with `git log` and `git diff`, then revert that ID |
| Going back to the commit before the bug and carrying on from there | Every later commit is missing from your copy, and your history no longer matches your teammates’ | On a shared history, add a revert. Leave the existing commits in place |
| Testing the fix only in the folder where you wrote it | A leftover edit or an untracked file makes it pass for you and fail for everyone else | Commit, clone into an empty folder and run the check there |
| Running `git revert` with uncommitted edits in a file it must change | Git refuses and says your local changes would be overwritten | Commit or set aside your edits first. `git status --short` should print nothing |
| Reverting in a fresh clone before setting a name and email | Git stops with `Author identity unknown` and leaves the reversal staged without a commit | Set `user.name` and `user.email`, then run `git commit -m "Revert wrong status"` to record what is staged |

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

### 1. Basic · Read the two diff lines

Look at the two lines beginning with a minus and a plus. Which status was present immediately before the mistake, and which line introduced the bug?

<details>
<summary>Check your answer</summary>

The minus line shows the old value, `open`. The plus line shows the replacement, `closed`. Read the pair in the order of the comparison, from parent to child.

</details>

### 2. Intermediate · Recover after another handoff

Allow 5 minutes. First make a scratch copy of the program. Expand the Python example above, copy the whole block into a new file named `warehouse.py` in an empty folder and run it there with `python3 warehouse.py`. On Windows, run `py -3 warehouse.py`. It should print the same three lines.

1. Open your scratch copy of `warehouse.py`. Find the first `save` call for `notes.txt` and add a second one immediately after it, changing the gate to Gate 5. Start the new line with the same four spaces as the line above it, because Python uses them to tell which lines belong together.
2. Before running, predict the status and gate if the script reverted `HEAD`, the most recent commit in the clone, instead of the recorded bad commit.
3. Keep the revert targeted at `bad`. Update the gate in the final assertion. Run `python3 warehouse.py` and compare the printed status and gate with your prediction.

<details>
<summary>Check your work</summary>

Use `save("notes.txt", "Gate 5", "Move pickup")`. Expect `open Gate 5`. Reverting the tip would restore Gate 2 and leave the script broken. To see the history before the temporary clone disappears, add `print(git("log", "--oneline"))` just before the scripted revert. In a persistent working copy, inspect `git status` if Git reports a conflict. Use `git revert --abort` to cancel an unresolved revert.

</details>

### 3. Advanced · Find one bad commit among eight and revert it through a conflict

Allow 40 to 50 minutes. You type the commands yourself this time.

A depot’s opening hours live in `hours.py`. Somewhere in eight commits, Saturday opening moved from 09:00 to 08:00 by mistake. Nobody knows which commit did it. Later commits added Sunday hours, a fourth gate and a holiday note, and the depot needs all three. The history is shared, so you may only add commits.

Make an empty folder and save these two files in it. The first builds the practice repository. The second is the check that tells good from bad.

```python
# make_history.py builds a practice repository with eight commits.
from pathlib import Path
from subprocess import run
import sys

root = Path("depot-source")
if root.exists():
    sys.exit("depot-source already exists. Move to an empty folder and run again.")
root.mkdir()


def git(*args):
    run(["git", "-c", "user.name=Demo", "-c", "user.email=lab@example.org", *args],
        cwd=root, check=True)


def commit(message, name, text):
    (root / name).write_text(text, encoding="utf-8", newline="\n")
    git("add", name)
    git("commit", "-qm", message)


def hours(weekday, saturday, sunday=False):
    lines = [f'WEEKDAY = "{weekday}"', f'SATURDAY = "{saturday}"']
    if sunday:
        lines.append('SUNDAY = "closed"')
    lines += ['print("weekday", WEEKDAY)', 'print("saturday", SATURDAY)']
    if sunday:
        lines.append('print("sunday", SUNDAY)')
    return "\n".join(lines) + "\n"


git("init", "-q", "-b", "main")
commit("Add opening hours", "hours.py", hours("09:00", "09:00"))
commit("List the gates", "gates.txt", "Gate 1\nGate 2\n")
commit("Open earlier on weekdays", "hours.py", hours("08:00", "09:00"))
commit("Add Gate 3", "gates.txt", "Gate 1\nGate 2\nGate 3\n")
commit("Tidy hours", "hours.py", hours("08:00", "08:00"))
commit("Add Sunday", "hours.py", hours("08:00", "08:00", sunday=True))
commit("Add Gate 4", "gates.txt", "Gate 1\nGate 2\nGate 3\nGate 4\n")
commit("Note the holiday closure", "notes.txt", "Closed on 1 May\n")
print("Built depot-source with eight commits")
```

```python
# check.py passes when the depot opens at 09:00 on Saturday.
from subprocess import run
import sys

out = run([sys.executable, "hours.py"], capture_output=True, text=True).stdout
ok = "saturday 09:00" in out
print("PASS" if ok else "FAIL", "|", out.strip().replace("\n", " | "))
sys.exit(0 if ok else 1)
```

Do the following in order. On Windows, type `py -3` in place of `python3` everywhere, including inside the `git bisect run` command.

1. Run `python3 make_history.py`. Clone `depot-source` into a folder named `depot`, move into `depot` and set a name and email as in the worked example.
2. Reproduce the fault with `python3 ../check.py`. It should print a line that starts with `FAIL`.
3. Find the first bad commit without reading the diffs. Git can search for you. Run `git bisect start`, then `git bisect bad HEAD`, then `git bisect good` followed by the ID of the oldest commit, then `git bisect run python3 ../check.py`. Git checks out a commit halfway between good and bad, runs the check, and halves the range until one commit is left. Write down the ID and message it reports. Run `git bisect reset` to return to the newest commit.
4. Confirm with `git diff` that the reported commit changed only the Saturday line.
5. Revert that commit. Git will stop and report a conflict in `hours.py`, because a later commit added a line directly below the one you are reversing. Open `hours.py` in your editor. Keep the Saturday line that says 09:00 and the Sunday line, and delete the three marker lines that begin with `<<<<<<<`, `=======` and `>>>>>>>`. Then run `git add hours.py` and `git revert --continue --no-edit`.
6. Prove the result in a fresh clone of `depot`.

Hand in the ID and message of the bad commit, the output of `git log --oneline` and the output of the check in the fresh clone.

<details>
<summary>Compare with a worked solution</summary>

These commands were run with Git 2.55 and Python 3.12. Your IDs will differ.

```text
$ python3 make_history.py
Built depot-source with eight commits
$ git clone -q depot-source depot
$ cd depot
$ git config user.name "Demo"
$ git config user.email "lab@example.org"
$ python3 ../check.py
FAIL | weekday 08:00 | saturday 08:00 | sunday closed
$ git log --oneline
9687fdd Note the holiday closure
d5b04cd Add Gate 4
4b2d071 Add Sunday
d0a4eaf Tidy hours
262ad42 Add Gate 3
a19e217 Open earlier on weekdays
6a0929a List the gates
3d66da5 Add opening hours
$ git bisect start
$ git bisect bad HEAD
$ git bisect good 3d66da5
Bisecting: 3 revisions left to test after this (roughly 2 steps)
[262ad42a86c64ed0d9360ba190aad5305142c08e] Add Gate 3
$ git bisect run python3 ../check.py
running 'python3' '../check.py'
PASS | weekday 08:00 | saturday 09:00
Bisecting: 1 revision left to test after this (roughly 1 step)
[4b2d0711273c1d94dd965b8bc310f60182cc48d9] Add Sunday
running 'python3' '../check.py'
FAIL | weekday 08:00 | saturday 08:00 | sunday closed
Bisecting: 0 revisions left to test after this (roughly 0 steps)
[d0a4eaf04feda910ce75239dd58cfb368a431b82] Tidy hours
running 'python3' '../check.py'
FAIL | weekday 08:00 | saturday 08:00
d0a4eaf04feda910ce75239dd58cfb368a431b82 is the first 'bad' commit
$ git bisect reset
$ git diff d0a4eaf^ d0a4eaf
 WEEKDAY = "08:00"
-SATURDAY = "09:00"
+SATURDAY = "08:00"
$ git revert --no-edit d0a4eaf
CONFLICT (content): Merge conflict in hours.py
error: could not revert d0a4eaf... Tidy hours
```

The listing leaves out some of Git’s commentary and the header lines of the diff. After the failed revert, `hours.py` contains both candidates between marker lines.

```text
WEEKDAY = "08:00"
<<<<<<< HEAD
SATURDAY = "08:00"
SUNDAY = "closed"
=======
SATURDAY = "09:00"
>>>>>>> parent of d0a4eaf (Tidy hours)
print("weekday", WEEKDAY)
print("saturday", SATURDAY)
print("sunday", SUNDAY)
```

The part above `=======` is the newest version. The part below it is what the revert wants. You need one line from each: Saturday at 09:00 from the lower part and Sunday from the upper part. The first three lines of the repaired file are these.

```text
WEEKDAY = "08:00"
SATURDAY = "09:00"
SUNDAY = "closed"
```

```text
$ git add hours.py
$ git revert --continue --no-edit
[main 4beb71a] Revert "Tidy hours"
 1 file changed, 1 insertion(+), 1 deletion(-)
$ python3 ../check.py
PASS | weekday 08:00 | saturday 09:00 | sunday closed
$ cd ..
$ git clone -q depot verify
$ cd verify
$ python3 ../check.py
PASS | weekday 08:00 | saturday 09:00 | sunday closed
$ cat gates.txt notes.txt
Gate 1
Gate 2
Gate 3
Gate 4
Closed on 1 May
```

A correct result has these features.

- **The bad commit is `Tidy hours`.** The search needed three runs of the check for seven candidate commits. The message gave no hint, which is why you searched with a test.
- **The history has nine commits.** The newest is `Revert "Tidy hours"`. The eight originals are all still listed.
- **The check passes in the fresh clone** and prints weekday 08:00, Saturday 09:00 and Sunday closed. The weekday change from the third commit survived, and so did Sunday.
- **Nothing else moved.** `gates.txt` has four gates and `notes.txt` has the holiday line.

If your Git opens a text editor after `git revert --continue`, save and close the editor to accept the message. If you kept the 08:00 line by mistake, the check prints `FAIL`. Edit the file, add it and commit again. A reviewer would ask one more question: who decided that 09:00 is right? Record the answer in the commit message or the handoff.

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

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

The lesson used one folder, three commits and one person. A real project keeps the same moves and adds people, scale and automation.

| | In this lesson | On a real project |
| --- | --- | --- |
| Where the history lives | Two folders on your machine | A hosting service such as GitHub, with a copy on every teammate’s machine |
| How a change arrives | You commit straight to `main` | You propose it as a pull request, and a teammate reviews it before it joins the shared history |
| How a revert happens | `git revert` in a terminal | Often the same command. GitHub can also revert a merged pull request by opening a new pull request that reverses it |
| Finding the bad commit | You read three messages | `git bisect` runs a test over hundreds of commits. Halving 1,000 commits takes about ten runs |
| The setup | “Python 3.10 or later” | Exact versions of Python and every library, written in a file in the repository |

**Shared history changes what is allowed.** On your own machine you can replace your last commit with a corrected one. Pro Git’s chapter on undoing things gives the rule: only amend commits that are still local, because replacing a commit that others already have causes problems for them. Once a commit is shared, you add a revert.

```mermaid
flowchart TD
    A[A change is wrong] --> B{Is it committed}
    B -->|No| C[Restore the file from the last commit]
    B -->|Yes| D{Has it been shared}
    D -->|No| E[Amend or redo the commit on your machine]
    D -->|Yes| F[Revert it with a new commit]
    F --> G{Did later commits touch the same lines}
    G -->|No| H[The revert applies cleanly]
    G -->|Yes| I[Resolve the conflict then continue]
```

The diagram is a decision path for a wrong change. If it was never committed, restore the file from the last commit. If it was committed and never shared, amend or redo the commit on your own machine. If it was shared, revert it with a new commit, and resolve a conflict when later commits touched the same lines.

**Tools teams use for a reproducible setup.**

- **A virtual environment.** Python’s built-in `venv` module creates a separate folder of libraries for each project, so one project’s libraries cannot change another’s.
- **Pinned versions.** The pip documentation calls it pinning when a requirements file names an exact version with `==`. Everyone who installs from the file gets the same versions.
- **A lock file.** [uv](https://docs.astral.sh/uv/) is a Python package and project manager that records every resolved version in a file named `uv.lock`. The file is committed, so the clone carries the setup with it.
- **Checks on every change.** [GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions) runs a project’s tests when a change is proposed. Each run on a GitHub-hosted runner starts in a fresh virtual machine. That is your clone test, repeated automatically.

The principle behind all four is the dependencies rule of [The Twelve-Factor App](https://12factor.net/dependencies): declare everything the program needs, completely and exactly, and never rely on something that happens to be installed on one machine.

**Team habits that prevent surprises.**

- Write commit messages that say what changed and why. `Tidy hours` hid a change to opening times.
- Keep commits small. A commit that changes one thing can be reverted without touching anything else.
- Put the setup steps in the repository and test them from an empty folder.
- Keep passwords and personal settings out of commits. Commit an example file with fake values and list the real file in `.gitignore`, the file that tells Git which names to leave untracked.

**Where this lesson’s version breaks.**

- **A revert changes files and nothing else.** Rows the bad code already wrote, messages it already sent and copies already running on a server stay as they are. [OPS-04](../OPS-04/README.md) covers rolling back a release.
- **A revert does not erase.** The old commit stays readable. If the bad commit contained a password, change the password.
- **Reverting a merge needs care.** A merge commit has two parents, so Git asks which side to keep with `-m 1`. Git’s own guide to reverting a faulty merge explains a trap that follows: merging the same work again later does not bring the reverted changes back.
- **Later work may depend on the bad commit.** Then the revert conflicts, as in the Advanced exercise, or it applies cleanly and breaks something else. Run the tests after every revert.

### A real case

In April 2021 the Linux kernel community learned that a research group at the University of Minnesota had sent deliberately flawed patches to the project as an experiment. Trust in every earlier change from that university fell at once. One of the kernel’s senior maintainers, Greg Kroah-Hartman, responded by posting a series of 190 reverts, one for each suspect commit he could reverse easily. He listed 68 more that needed manual review because they did not revert easily. [LWN’s account](https://lwn.net/Articles/854645/) describes what happened next.

Because each revert was an ordinary proposed commit, other developers reviewed them one at a time. Most of the original commits turned out to be acceptable, and their reverts were dropped from the list. The Linux Foundation’s Technical Advisory Board later published [a report](https://lwn.net/ml/linux-kernel/202105051005.49BFABCE@keescook/) on the whole review. It counted 435 commits re-reviewed. Of those, 349 were found to be correct, 39 were incorrect and needed fixing, and 25 had already been fixed by later commits. The report said those 39 would be reverted and replaced with correct fixes. The same report states that every deliberately invalid patch had been caught or ignored by reviewers before it was accepted.

Take three things from it. On a shared history with thousands of later commits, nobody rewound anything. Every undo was a new commit that named the commit it reversed. A revert is itself a change that deserves review, and here the review found 349 of the commits correct, so a blanket revert would have thrown away good work. And some commits would not revert easily. A revert that collides with later work is the conflict you resolved in the Advanced exercise.

### Project task

Build a small repository that a stranger could run. Allow 60 to 90 minutes. You need Git, Python and a text editor. The work prepares you for [CAP-04](../CAP-04/README.md), where you install a release, upgrade it and roll it back.

1. **Build the basic version.** Make a repository named `fde-lab`. Add a one-line program of your own and a file named `SETUP.md` that lists every command a newcomer must type, starting from an empty folder. Include the commands that check the Git and Python versions. Make at least three commits with messages that say what changed.
   *Acceptance check:* clone the repository into a different folder. Follow `SETUP.md` there, typing nothing that is not written in it. The program prints the same output as in the original folder.
2. **Extend it with a planted fault.** Add five more commits. Make the third of them break the program’s output on purpose, with a message that does not admit it. Wait a day, or ask a friend to do this step for you. Then find the commit with `git bisect` and a check script like the one in the Advanced exercise, and revert it.
   *Acceptance check:* `git log --oneline` shows the original commits and one revert. The check passes in a fresh clone. The two commits made after the fault are still in effect.
3. **Harden it.** Add a file that the program reads for a setting, such as a greeting. Keep your real copy untracked by listing it in `.gitignore`, and commit an example copy with a safe value. Add a script named `doctor.py` that prints the commit ID, the Python version and whether `git status --short` is empty, and exits with an error when the setting file is missing. The `git` function in `make_history.py` shows how a Python program runs a Git command. Update `SETUP.md`.
   *Acceptance check:* in a fresh clone, `doctor.py` reports the missing file by name. After you copy the example file as `SETUP.md` instructs, it reports a clean folder and the program runs. Nothing in the history contains your real setting.

### Keep learning

- [Pro Git, chapter 2: Git Basics](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository) by Scott Chacon and Ben Straub. Free online. Read “Recording Changes to the Repository” and “Undoing Things” for the staging area and the safe ways to undo. Suits a Basic reader.
- [The Unix Shell](https://swcarpentry.github.io/shell-novice/) from Software Carpentry. A free, slow-paced course on moving around folders and running programs in a terminal. Suits a Basic reader who wants more practice than this lesson gives.
- [Learn Git Branching](https://learngitbranching.js.org/). An interactive site that draws the commit graph as you type commands. Use it to see what revert and other commands do to the history. Suits a Basic or Intermediate reader.
- [Version Control and Git](https://missing.csail.mit.edu/2026/version-control/) from MIT’s Missing Semester course. One lecture that explains Git from its data model upward. Suits an Intermediate reader who wants to know why the commands behave as they do.
- [git bisect](https://git-scm.com/docs/git-bisect) in the Git manual. Read the sections on `bisect run` and on skipping commits that cannot be tested. Suits an Intermediate reader.
- [How to revert a faulty merge](https://github.com/git/git/blob/master/Documentation/howto/revert-a-faulty-merge.adoc) in the Git source. A message from Linus Torvalds, kept as official guidance, on what happens after a merge is reverted. Suits an Advanced reader.

## Sources

- [Git short status format](https://github.com/git/git/blob/b8df996a24bc06948c56486b388fbc1434fcb18b/Documentation/git-status.adoc#L173-L239) describes the two columns and the markers for untracked files.
- [Git clone manual](https://github.com/git/git/blob/master/Documentation/git-clone.adoc) explains what the new directory contains.
- [Git diff manual](https://github.com/git/git/blob/master/Documentation/git-diff.adoc) defines the two-commit comparison.
- [Git revert manual](https://github.com/git/git/blob/master/Documentation/git-revert.adoc) documents the clean working tree requirement and the inverse commit.
- [Git revisions manual](https://git-scm.com/docs/gitrevisions) states that a unique leading part of an ID is accepted and that the `^` and `~` suffixes name the first parent.
- [Pro Git: Recording Changes to the Repository](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository) defines tracked and untracked files and describes `.gitignore`. [Undoing Things](https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things) gives the rule about amending only local commits.
- [Using Python on Windows](https://docs.python.org/3/using/windows.html) documents the `py` command and the version tag form `py -3`.
- [GitHub Docs: Reverting a pull request](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/reverting-a-pull-request) describes the new pull request that reverses a merged one.
- [venv](https://docs.python.org/3/library/venv.html), [pip repeatable installs](https://pip.pypa.io/en/stable/topics/repeatable-installs/) and [uv locking and syncing](https://docs.astral.sh/uv/concepts/projects/sync/) support the description of isolated environments, pinning and the lock file.
- [An update on the UMN affair](https://lwn.net/Articles/854645/), LWN, 29 April 2021, and the [Technical Advisory Board report](https://lwn.net/ml/linux-kernel/202105051005.49BFABCE@keescook/) of 5 May 2021 give the counts in the real case.

---

[Software engineering](../../topics/ENG.md) · [Python, files and data validation →](../ENG-02/README.md)
