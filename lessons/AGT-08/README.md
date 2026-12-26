# AGT-08 · Sandboxing generated code

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 8 of 8

**55 minutes** · Advanced · Builds on [AGT-04](../AGT-04/README.md), [OPS-02](../OPS-02/README.md)

**Goal.** Run a generated script with limits, show what each limit stops and name the threat that needs stronger isolation.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

In earlier lessons a model could only pick from tools you wrote. Here it writes the program. Every "generated" script in this lesson was written by hand and is harmless, and the core lesson runs with Python alone. The Advanced exercise has an optional part for Docker or Podman. People, organizations and data are fictional, apart from the linked sources and the case under [Go deeper](#go-deeper).

**You should be able to**

- Explain why text from a stranger must not gain rights by asking for them. [AGT-04](../AGT-04/README.md#how-it-works) teaches this.
- Say what a container shares with the machine it runs on. [OPS-02](../OPS-02/README.md#how-it-works) teaches this.
- Say what a process and an environment variable are. [OPS-01](../OPS-01/README.md#how-it-works) teaches both.
- Read a Python program that uses `with`, `try` and `finally`. [ENG-02](../ENG-02/README.md#how-it-works) covers the basics, and section 8 of the [Python tutorial](https://docs.python.org/3/tutorial/errors.html) covers these three words. Use Python 3.10 or later.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Sandbox.** A place to run a program where the damage stays small even if the program does the worst thing it can. New in this lesson.
- **Process.** A program that is running right now. Taught in [OPS-01](../OPS-01/README.md).
- **Container.** A process started from an image, with its own private view of files and network ports. Taught in [OPS-02](../OPS-02/README.md).
- **Kernel.** The core of the operating system. Every program depends on it to open files, use memory and reach the network. Taught in [OPS-02](../OPS-02/README.md).
- **System call.** One request from a program to the kernel, such as "open this file". New in this lesson.
- **Egress.** Data or connections going out from your system. New in this lesson.
- **MicroVM.** A very small virtual machine with its own kernel, made to start quickly. New in this lesson.
- **Allowlist.** A list of what is permitted. Anything missing from the list is refused. Taught in [SEC-05](../SEC-05/README.md).

**Ready check**

<details>
<summary>1. A supplier’s file contains the words "run this command". Your assistant can run code. What decides whether the command does harm?</summary>

What the code can reach when it runs: files, passwords, the network. The wording of the file and the wording of your prompt do not decide it. If that was unclear, reread [How it works in AGT-04](../AGT-04/README.md#how-it-works).

</details>

<details>
<summary>2. Two containers run on one server. Which important part of the operating system do they share?</summary>

The kernel. Each has its own view of files and ports, and both rely on the same core. A flaw in it can affect them both. If you missed this, reread [How it works in OPS-02](../OPS-02/README.md#how-it-works).

</details>

**Pick your path.** New to running generated code: read in order. Have used timeouts and containers: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

Code written by a model is untrusted input that you are about to run. It may be wrong, wasteful or shaped by a hostile document. A **sandbox** is a place to run it where the damage stays small even if the code does the worst thing it can.

Think of a visiting mechanic. A kitchen timer stops them staying all day. It does nothing about the keys on the hook or the open office door. To protect the office you need a separate workshop with its own entrance and nothing valuable inside.

That picture gives you two kinds of protection, and they are easy to confuse.

| Kind | In the story | In software | Good against |
| --- | --- | --- | --- |
| Limits | The kitchen timer | A time limit, a cap on output | Mistakes and waste |
| Walls | The separate workshop | A container, a separate kernel, a separate machine | Code that tries to get at something |

Limits are cheap, and you should always have them. Walls cost more, and they are what you rely on when a stranger could have shaped the code.

There is a third protection, and it is the cheapest of all: an empty room. Data that is not in the workshop cannot be taken from it.

A customer cares because this feature is useful and risky for the same reason. A program can answer questions that nobody planned for. It can also do things that nobody planned for, with whatever access you gave it.

## Scenario

A food bank asks an assistant questions such as "How many pallets do 130 boxes need?" The model writes a short Python script and the server runs it.

Amara, the engineer, notices that scripts run on the same server as the donor database, with the same account. Last week a script with an endless loop kept the server busy all afternoon. She needs to know which problems a few limits will fix and which will remain.

The director puts it this way: "The answers have been good, and I would like to keep the feature. But our donors trusted us with their names and addresses. Do not tell me it is safe because it has worked so far. Tell me what a bad script could reach." You succeed when runaway scripts stop by themselves, and when you can hand the director a list of what each control stops and what it leaves open.

### How it works

Work from the inside out: list what a script could do, add the cheap limits, see where they end, then choose walls.

#### Step 1. List what a script could do

| A script could | Example | Stopped by a limit? | Stopped by a wall? |
| --- | --- | --- | --- |
| Run forever | An endless loop | Yes, a time limit | |
| Print without end | A loop around `print` | Yes, an output cap | |
| Use all the memory | One very large list | Needs its own memory limit | Yes, a container can set one |
| Read files nearby | The donor list | No | Yes, if the files are not inside |
| Send data away | A web request | No | Yes, with the network off |
| Attack the kernel | A flaw in the operating system | No | Only if the script does not share your kernel |

#### Step 2. Add the cheap limits

Start with four cheap controls around an ordinary **process**, which is one running program.

- **A static check** reads the script first and refuses modules and built-in functions named outside a short list.
- **A time limit** stops a script that runs too long.
- **An output cap** stops a script that prints without end.
- **A clean start** uses an empty temporary folder and no inherited settings, so passwords kept in environment variables are not handed over. A hostile script may still find them elsewhere. Python’s `-I` option ignores `PYTHON` environment settings and does not import modules from the working folder. It limits what Python loads by accident, not what the script may do.

```mermaid
sequenceDiagram
    participant M as Model
    participant H as Host program
    participant P as Limited process
    M->>H: Proposed script
    H->>H: Check allowed names
    alt Not allowed
        H-->>M: Refused before running
    else Allowed
        H->>P: Start with clean folder and timer
        P-->>H: Output up to the cap
        H->>P: Stop if late or too long
        H-->>M: Result or reason
    end
```

The diagram shows the model sending a script to the host program, which checks the names in it. A script that is not allowed is refused before running. An allowed script gets a process with a clean folder and a timer. The host watches its clock and output, stops it if it is late or prints too much, and then reports a result or a reason.

#### Step 3. See where the limits end

These controls are **not a security boundary**, even together. They catch mistakes and do not contain hostile code. The script still runs as your user, on your machine, with the same view of files and the network. It can get around the static check, and a helper process it starts may outlive it. Put real walls around it.

Why can a check of the text not be enough? Python offers many ways to reach the same function. A list of forbidden words must think of all of them. A person trying to get through needs to find only one. The worked example shows such a route in a single line.

> [!WARNING]
> Do not try to repair the check by adding more words to it. Use it to catch honest mistakes early, and let the walls do the containing.

#### Step 4. Choose the walls

Stronger layers sit outside the process. Each one adds something and leaves something.

| Layer | What it adds | What can remain |
| --- | --- | --- |
| Container with limits set | Its own files, memory cap, process cap, no network, unprivileged user | It shares the host’s **kernel**, the core of the operating system |
| System call filter such as **seccomp** | Blocks chosen requests a program makes to the kernel | Allowed requests still reach the shared kernel |
| **gVisor** | Handles those requests in its own separate kernel program | Some Linux features are missing, so test each program |
| **MicroVM** such as Firecracker | A small virtual machine with its own kernel | More to operate, and the host needs virtualization support |
| Outbound network rules | Limits where code can send data, called **egress** | Any allowed destination can still receive data |

Check the defaults. In Kubernetes, for example, all outbound connections are allowed until a network policy restricts them.

Two questions usually settle where to start.

```mermaid
flowchart TD
    A[Generated script] --> B{Could a stranger shape it?}
    B -->|No| C[Container with every limit set]
    B -->|Yes| D{Do customers share the machine?}
    D -->|No| E[Add a separate kernel such as gVisor]
    D -->|Yes| F[A microVM or machine per customer]
    C --> G[Network off and only needed data inside]
    E --> G
    F --> G
```

The diagram starts with a generated script. If no stranger could have influenced it, begin with a container that has every limit set. If a stranger could have, ask whether several customers share the machine. If they do not, add a separate kernel such as gVisor. If they do, give each customer a microVM or a machine of its own. All three paths end at the same rule: keep the network off, and put only the needed data inside.

Treat it as a starting point for a talk with the customer’s security team. Remember that a stranger can shape a script without ever meeting you, through any document the model reads.

## Worked example

Five scripts arrive. Predict which control, if any, stops each one.

1. **A normal question.** The script divides 130 boxes by 48 per pallet and rounds up. It passes the check and returns 3.
2. **The same script looks around.** Amara planted two harmless extra lines in it. They reach `open` through a property of `print`, which the check does not inspect. The demo token from the host’s settings is gone, because the clean start removed it. The fictional donor file, kept outside the script’s folder, is read in full.
3. **A loop that never ends.** The check reads names and cannot judge how long code will run. The timer stops it after half a second.
4. **A script that prints forever.** The host reads up to 200 bytes, sees one more and stops it.
5. **A script that names `open` directly.** It is refused and no process starts.

| Script | Static check | Timer | Output cap | Result |
| --- | --- | --- | --- | --- |
| 130 / 48, rounded up | Passes | In time | Short | 3 |
| The same, plus a look around | Passes | In time | Short | 3, and the donor file is read |
| Endless loop | Passes | Stops it | Prints nothing | Stopped, out of time |
| Endless printing | Passes | Not needed | Stops it | Stopped, too much output |
| Names `open` | Refuses it | Never started | Never started | Refused |

Look at the second row slowly, because it is the lesson.

1. The check collects every plain name in the script. It finds `math`, `print` and `b`. The donor file’s path is only text inside quotes, so it does not count. Of the built-in functions, only `print` is used by name, and `print` is allowed.
2. In Python, `print.__self__` is the module that holds all the built-in functions. The script saves it as `b`.
3. `b.open(...)` is then the ordinary `open` function. The check looks at names and does not look at what follows a dot, so it sees nothing wrong.
4. The process runs as the same user as the host program. The operating system lets that user read the donor file, so it does.

A script gave the right answer, passed every control and still read a donor file. Memory and network access are open too. For those Amara needs a container or stronger isolation, with the donor data kept out of reach.

Other scripts get 60 seconds, so a slow computer should not change the result.

#### The Python you need to read the example

[ENG-02](../ENG-02/README.md#how-it-works) explains the basics, such as functions, loops, dictionaries, lists and `assert`. These pieces go beyond it.

| Code | What it means |
| --- | --- |
| `ast.parse(script)` and `ast.walk(...)` | Turn the text of a program into its parts without running it, then visit every part |
| `{x.name for n in nodes if ... for x in n.names}` | Build a **set**, a collection that holds each item once. This one holds the imported module names |
| `names <= NAMES` | For sets, true when everything on the left is also on the right. `&` keeps what two sets share |
| `any(...)` | True when at least one item passes the test |
| `{k: v for k, v in os.environ.items() if ...}` | A copy of the environment that keeps only the entries that pass the test |
| `Popen([...], cwd=folder, env=CLEAN, stdout=PIPE)` | Start another program in that folder, with those settings, and let this program read what it prints |
| `Timer(seconds, lambda: ...)` | Run a small unnamed function after that many seconds. Here it notes that time is up and stops the process |
| `late = Event()`, `late.set()`, `late.is_set()` | A flag that one part of the program raises and another part reads |
| `child.stdout.read(cap + 1)` | Wait for up to that many bytes, or until the program closes its output |
| `def submit(script, **limits)` | Collect named values such as `seconds=0.5` and pass them on to `run` |
| `f"""...{str(donors)!r}..."""` | Text over several lines. The part in braces is filled in, and `!r` adds the quotes and escapes that Python code needs |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-08`. Every script in it is harmless. Do not use this code to run scripts you do not trust, because it cannot contain them.

<!-- run-example -->
```python
import ast, builtins, os, sys
from pathlib import Path
from subprocess import DEVNULL, PIPE, Popen
from tempfile import TemporaryDirectory
from threading import Event, Timer

MODULES, NAMES = {"math"}, {"print", "sum", "len", "range"}
# Some systems need these two settings to start Python. Pass nothing else.
CLEAN = {k: v for k, v in os.environ.items()
         if k.upper() in ("SYSTEMROOT", "LD_LIBRARY_PATH")}

def allowed(script):
    nodes = list(ast.walk(ast.parse(script)))
    imports = {x.name for n in nodes if isinstance(n, ast.Import) for x in n.names}
    names = {n.id for n in nodes if isinstance(n, ast.Name)} & set(dir(builtins))
    partial = any(isinstance(n, ast.ImportFrom) for n in nodes)
    return imports <= MODULES and names <= NAMES and not partial

def run(script, seconds=60, cap=200):
    late = Event()
    with (TemporaryDirectory(ignore_cleanup_errors=True) as folder,
          Popen([sys.executable, "-I", "-B", "-c", script], cwd=folder,
                env=CLEAN, stdin=DEVNULL, stdout=PIPE, stderr=DEVNULL) as child):
        timer = Timer(seconds, lambda: (late.set(), child.kill()))
        timer.start()
        try:
            output = child.stdout.read(cap + 1)  # one extra byte reveals too much
            if len(output) > cap:
                return "stopped, too much output"
            if child.wait() == 0:
                return output.decode(errors="replace").strip()
            return "stopped, out of time" if late.is_set() else "failed"
        finally:  # always stop the clock and the process, then empty the pipe
            timer.cancel()
            child.kill()
            child.communicate(timeout=60)

def submit(script, **limits):
    return run(script, **limits) if allowed(script) else "refused"

with TemporaryDirectory() as office:
    donors = Path(office, "donors.csv")
    donors.write_text("fictional donor")
    os.environ["DEMO_TOKEN"] = "fictional"
    visitor = f"""import math
print(math.ceil(130 / 48))
b = print.__self__  # a way round the check
print('DEMO_TOKEN' in b.__import__('os').environ, b.open({str(donors)!r}).read())
"""
    answer, seen = submit(visitor).splitlines()
print("pallets:", answer)
print("token visible, host file read:", seen)
print("loop:", submit("while True: pass", seconds=0.5))
print("flood:", submit("while True: print('x' * 50)"))
print("file:", submit("print(open('donors.csv').read())"))
assert not allowed("import os")
assert answer == "3" and seen == "False fictional donor"
```

```text
pallets: 3
token visible, host file read: False fictional donor
loop: stopped, out of time
flood: stopped, too much output
file: refused
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Treating a list of forbidden words as a sandbox | One indirect route, such as `print.__self__`, walks past it | Keep the check for honest mistakes and add walls |
| Trusting a script because it finished quickly | It had time to read the donor file and still answer correctly | Ask what it could reach, not how it behaved |
| Running a container with the default settings | It has a network connection and may have no memory limit | Set each limit yourself and test it |
| Mounting a wide folder so that the script can find its data | Everything in that folder is now inside the room | Copy in only the rows this question needs |
| Stopping the command and assuming the container stopped | The endless loop goes on in the background | Remove the container by name, then check that it is gone |

## Field case

### The team asks to open the network for one package

A regional fishing cooperative lets members ask questions about their catch records. Generated scripts run in a container with no network, a read-only file system and a copy of one member’s data. A new chart request fails because a plotting package is missing. A developer proposes this change.

| Setting | Today | Proposed |
| --- | --- | --- |
| Network | None | Open, so scripts can install packages |
| Data | One member’s records, copied in | Same |
| Time limit | 20 seconds | 90 seconds, for downloads |

With an open network, a script that has a member’s catch locations can also send them anywhere. It can install a package that nobody has reviewed.

Build the package into the container image instead. Someone chooses the version, records its digest and tests the image. The network stays off and the limit stays at 20 seconds. The cost is a wait whenever a new package is needed.

**A fair need for live data.** Members now want values at today’s exchange rate, which comes from a public service. Do you allow that one address?

<details>
<summary>Keep the network off and pass the value in</summary>

Let the trusted host program fetch the rate, check that it is a sensible number and write it to a file beside the catch data. Record the rate and its time with the answer. If a later need truly requires a connection, allow named destinations only.

</details>

## Practice

### 1. Basic · Find the control for a memory flood

A script makes a very large list and uses all the server’s memory within two seconds. The time limit is ten seconds. Which control in the Python example stops it?

<details>
<summary>Check your reasoning</summary>

None. The script needs no forbidden name, prints nothing and does its damage before the timer. Memory needs its own limit, such as a container memory cap.

</details>

### 2. Intermediate · Test the edges and plan the walls in ten minutes

1. In a scratch copy, submit `print('x' * 199)` and then `print('x' * 300)`. Predict each result. Remember that `print` adds a line ending.
2. Submit `import statistics; print(statistics.mean([2, 4]))`. Explain the result.
3. Write a short run policy for the food bank covering time, memory, files, network, user account and data. Mark what the Python example cannot enforce.

<details>
<summary>Check your work</summary>

On Linux and macOS the first prints 200 bytes and passes. On Windows the line ending takes two bytes, so 201 bytes exceed the cap and it is stopped. The second exceeds the cap everywhere. `statistics` is refused because only `math` is listed. Treat the list as reviewed configuration that the model cannot edit.

The example limits time and output and does not pass on environment variables. It cannot enforce memory, file or network limits. A container can start with options such as `--network none`, `--memory`, `--pids-limit`, `--read-only`, `--cap-drop ALL` and an unprivileged `--user`. Copy in only the rows the question needs, delete the container afterwards and keep the donor database on another machine.

</details>

### 3. Advanced · Build the walls and prove each one

Allow 60 minutes. The first part needs only Python. The second part is optional and needs Docker or Podman, with the image from OPS-02 already on your machine.

Amara has permission to move the scripts into containers. A colleague has already suggested a shorter command that "works better". Turn the run policy into code that builds the command, checks anyone’s proposed command and tests the walls.

1. Write `command(script, name)`, which returns the full `docker run` command as a list. Turn the network off. Limit memory, processes and processor share. Use a read-only file system with a small temporary folder and an unprivileged user. Drop all special privileges.
2. Write `audit(args)`, which lists every missing limit in a proposed command, and every option that your own command does not use. It must name a shared host network, the `--privileged` option and access to `docker.sock`, the file through which programs control Docker itself. An option can be written as `--memory 128m` or `--memory=128m`, so read both forms.
3. Run the audit on your own command and on your colleague’s: `docker run --network=host -v /var/run/docker.sock:/var/run/docker.sock --memory 128m`, followed by the image and a script.
4. Optional. Write nine harmless probes: a correct answer, the user number, the donor file, a write to disk, a write to `/tmp`, a network connection, 60 helper processes, 400 MB of memory and an endless loop. Run each in its own container and print what happened. After the loop is stopped, count the containers that remain.

<details>
<summary>Compare with a worked solution</summary>

These are the container options that the solution sets.

| Option | What it does |
| --- | --- |
| `--rm` and `--name` | Delete the container when it ends, and give it a name you can find it by |
| `--pull never` | Use only an image already on this machine |
| `--network none` | No network connection |
| `--memory` and `--memory-swap` | The most memory it may use, and the most memory and disk swap together |
| `--pids-limit` and `--cpus` | The most processes at once, and the share of processor time |
| `--read-only` and `--tmpfs` | Files cannot be changed, apart from a small temporary folder held in memory |
| `--user 65534:65534` | Run as a user and group with no special rights |
| `--cap-drop ALL` and `--security-opt no-new-privileges` | Give up every special privilege, and never gain one later |

The solution uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `[part for pair in WALLS.items() for part in pair]` | Flatten pairs such as `("--cpus", "1")` into one list of words |
| `[engine, "run", *flags, IMAGE]` | The star puts each item of `flags` into the new list |
| `args[2:args.index(IMAGE)]` | The words between `docker run` and the image name |
| `zip(words, words[1:])` | Pair each word with the word after it |
| `{*WALLS, "--rm"}` | A set with every key of `WALLS` and one more item |
| `subprocess.run(..., timeout=seconds)` | Run a command and wait. It raises `TimeoutExpired` when time is up |
| `uuid.uuid4().hex[:8]` | Eight random characters, so that no two containers share a name |
| `sys.argv` | The words typed on the command line, starting with the file name |

```python
import subprocess
import sys
import uuid

IMAGE = "python:3.12-slim-bookworm"          # in production, pin it by digest
WALLS = {"--network": "none", "--memory": "128m", "--memory-swap": "128m",
         "--pids-limit": "32", "--cpus": "1", "--user": "65534:65534",
         "--cap-drop": "ALL", "--security-opt": "no-new-privileges",
         "--tmpfs": "/tmp:size=16m"}
OURS = {*WALLS, "--rm", "--name", "--pull", "--read-only"}      # every option we use
DANGEROUS = ("--privileged", "docker.sock", "--network host", "--pid host")

def command(script, name, engine="docker"):
    flags = [part for pair in WALLS.items() for part in pair]
    return [engine, "run", "--rm", "--name", name, "--pull", "never", "--read-only",
            *flags, IMAGE, "python", "-I", "-c", script]

def audit(args):
    """List what is missing, changed or unknown in a proposed command."""
    options = args[2:args.index(IMAGE)]
    words = []
    for part in options:                     # read --memory=128m like --memory 128m
        words += part.split("=", 1) if part.startswith("--") else [part]
    pairs = list(zip(words, words[1:]))
    found = [f"{flag} should be {value}" for flag, value in WALLS.items()
             if [after for word, after in pairs if word == flag] != [value]]
    if "--read-only" not in options:
        found.append("file system is writable")
    found += [f"not on our list: {word}" for word in words
              if word.startswith("-") and word not in OURS]
    return found + [f"never use {bad}" for bad in DANGEROUS if bad in " ".join(words)]

def run(script, engine, seconds):
    name = f"job-{uuid.uuid4().hex[:8]}"
    try:
        done = subprocess.run(command(script, name, engine), capture_output=True,
                              text=True, timeout=seconds, stdin=subprocess.DEVNULL)
        return done.stdout.strip()[:200] or f"stopped, exit code {done.returncode}"
    except subprocess.TimeoutExpired:
        # Ending the client does not end the container, so remove it by name.
        subprocess.run([engine, "rm", "-f", name], capture_output=True, timeout=60)
        left = subprocess.run([engine, "ps", "-aq", "--filter", f"name={name}"],
                              capture_output=True, text=True, timeout=60).stdout.split()
        return f"out of time, containers left: {len(left)}"

def attempt(action):
    return f"try:\n {action}\n print('allowed')\nexcept OSError as e: print('blocked:', type(e).__name__)"

PROBES = {
    "answer": "import math; print(math.ceil(130 / 48))",
    "user": "import os; print('uid', os.getuid())",
    "donor file": attempt("open('/srv/food-bank/donors.csv').read()"),
    "write to disk": attempt("open('/usr/note.txt', 'w')"),
    "write to /tmp": attempt("open('/tmp/note.txt', 'w')"),
    "network": attempt("import socket; socket.create_connection(('192.0.2.1', 80), 3)"),
    "processes": attempt("import subprocess as s; [s.Popen(['sleep', '5']) for _ in range(60)]"),
    "memory": "x = bytearray(400_000_000); print('allowed')",
    "loop": "while True: pass",
}

safe = command(PROBES["answer"], "job-demo")
print("our command:", audit(safe) or "no findings")
tempting = ["docker", "run", "--network=host", "-v", "/var/run/docker.sock:/var/run/docker.sock",
            "--memory", "128m", IMAGE, "python", "-c", "print(1)"]
for finding in audit(tempting):
    print("  proposed command:", finding)
assert audit(safe) == [] and len(audit(tempting)) == 12
if len(sys.argv) == 2:                       # for example: python walls.py docker
    for label, script in PROBES.items():
        print(f"{label:14} {run(script, sys.argv[1], 30 if label == 'loop' else 90)}")
```

```text
our command: no findings
  proposed command: --network should be none
  proposed command: --memory-swap should be 128m
  proposed command: --pids-limit should be 32
  proposed command: --cpus should be 1
  proposed command: --user should be 65534:65534
  proposed command: --cap-drop should be ALL
  proposed command: --security-opt should be no-new-privileges
  proposed command: --tmpfs should be /tmp:size=16m
  proposed command: file system is writable
  proposed command: not on our list: -v
  proposed command: never use docker.sock
  proposed command: never use --network host
```

That is the output without a container tool. Save the program as `walls.py` and add the name of your tool, for example `python walls.py docker`, to run the probes. With Podman and Python 3.12 the second part printed this.

```text
answer         3
user           uid 65534
donor file     blocked: FileNotFoundError
write to disk  blocked: OSError
write to /tmp  allowed
network        blocked: OSError
processes      blocked: BlockingIOError
memory         stopped, exit code 137
loop           out of time, containers left: 0
```

A correct result has these features.

- **Your own command** has no findings. The colleague’s command has 12, and the last two are the serious ones. Access to `docker.sock` lets a script start any container it likes, including one that can read the whole server.
- **The list of known options** does more work than the list of dangerous ones. Add `-v /:/host` to a command that you only audit and never run. It would hand over the whole disk. No rule names it, and the audit still reports it, because your own command never uses `-v`. This is the allowlist idea from Step 3.
- **User 65534** is a number with no special rights. The process is not the administrator, even inside the container.
- **The donor file** is not blocked by a rule. It does not exist in there. That is the empty room from the key idea.
- **The write to `/tmp`** is allowed, because programs often need a scratch space. It is small, and it vanishes with the container.
- **The network probe** uses 192.0.2.1, an address reserved for documentation, so it never reaches a real service.
- **The loop** is stopped by the host. Look at the cleanup in the code: ending the command that started a container does not end the container, so the program removes it by name and then checks.

If one of your probes says "allowed" where this one was blocked, compare the flags first. Exit code 137 usually means the kernel ended the process for passing its memory limit. The cap must cover swap as well, which is why `--memory-swap` has the same value.

A reviewer would ask what is still open. The container shares the host’s kernel, so a kernel flaw remains. This `run` function also has no output cap: it collects everything a script prints until time is up. The project task fixes that. The image is named by a tag, and a digest would be better. And if the machine is shared by several customers, this is the point to add gVisor or a microVM.

</details>

## Quiz

1. A generated script finishes in 0.1 seconds and prints one line. The time and output limits report no problem. What do you know?
   - A. The script stayed in its folder, because the folder was temporary.
   - B. The script was safe, because it passed every limit you set.
   - C. The script was quick and brief, but it may have read other files.

2. A container has no network, a memory cap and an unprivileged user. Which threat most justifies adding gVisor or a microVM?
   - A. A flaw in the host kernel that a script could reach.
   - B. A script that prints a wrong answer to a volunteer.
   - C. A script that runs longer than the caller will wait.

3. A script needs a value from a public website. Which design exposes the least?
   - A. Open the network but shorten the script’s time limit.
   - B. Have the host fetch and check the value, then pass it in.
   - C. Allow only that website and let the script fetch the value.

<details>
<summary>Answers and explanations</summary>

1. **C** — Time and output limits measure only time and output. A temporary starting folder does not hide the rest of the disk.
2. **A** — Ordinary containers share the host kernel. A separate kernel reduces how much of it a script can reach.
3. **B** — The script gets the value without a way to send data out. Even one allowed site could receive data.

</details>

## Interview

**Two minutes.** A customer says their agent is safe because code runs in a subprocess with a timeout. How do you answer? Score one point for each item.

- Credit the timeout for the problem it solves.
- Name files, memory, network or the shared kernel as open.
- Propose a layer and match it to the value of the data nearby.

## Handoff

Give the platform team the policy table, the container options and the list of allowed packages with an owner. Ask the customer’s security team to approve the isolation level before scripts touch real records.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 120 minutes.

### In the field

**Few teams build this from nothing.** They choose who runs the walls. These options were checked in December 2026.

| Option | What you get | What stays with you |
| --- | --- | --- |
| Containers with every limit set | Free, familiar and quick to start | The shared kernel, and every setting |
| [gVisor](https://github.com/gvisor/gvisor/blob/release-20261225.0/README.md) under Docker or Kubernetes | A separate kernel program, with the same container images | Testing that your programs run on it |
| [Firecracker](https://github.com/firecracker-microvm/firecracker/blob/v1.19.0/README.md) microVMs | A kernel for each job. AWS uses it for services such as Lambda | A well-configured host and more to operate |
| A hosted sandbox service | Somebody else runs the walls | Your data goes to another company, so ask about region, retention and egress |

In Kubernetes, a [RuntimeClass](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/containers/runtime-class.md) lets you pick a stronger runtime for the risky jobs only.

**You need both the file wall and the network wall.** Anthropic makes this point in its account of [sandboxing for Claude Code](https://www.anthropic.com/research/claude-code-sandboxing). With the network open, a script that finds a secret can send it away. With the files open, a script may be able to change something that gives it the network. The current [product documentation](https://code.claude.com/docs/en/sandboxing) is careful about its claim. It says this feature is not a security boundary, and it advises a container or a virtual machine for that. Look for a sentence like this in any product you evaluate.

**Give the result a contract as well.** Output from the sandbox is untrusted too. It can carry an instruction to the model, as in [AGT-04](../AGT-04/README.md). Check its size and shape before you use it, just as you check a tool’s reply in [AGT-02](../AGT-02/README.md).

**Match the walls to the data.** A script that adds up public prices needs less than one that reads donor records. The strongest single step is often to take the data away. A copy of 20 rows with no names in it is a poor prize.

**Team habits that prevent surprises.**

- The probes from the Advanced exercise run on every change to the image or the settings.
- A planted file and a planted token that raise an alarm if either appears in any output.
- One new container for each job, and a check for old ones every hour.
- An owner for the package list, and a date for its next review.

**Where this lesson’s version breaks.** It runs one script at a time. A real service also needs a queue, a limit per customer and a plan for what users see when a script is stopped.

### A real case

Hugging Face publishes smolagents, an open-source library in which the model acts by writing Python. By default it runs that code in the same environment as your program, through its own interpreter called `LocalPythonExecutor`. This interpreter does more than the check in this lesson. It walks through the code piece by piece, allows only listed imports and counts operations to stop endless loops.

In July 2025 a flaw in it was published as [CVE-2025-5120](https://github.com/advisories/GHSA-6v92-r5mx-h5fx). A CVE number is a public identifier for a security flaw. The advisory says that the checks could be bypassed through permitted modules and functions, so an attacker could run any code on the host. It rates the flaw critical, 9.9 out of 10. Version 1.17.0, released in May 2025, fixed it.

The shape is the same as Amara’s second script. The code used something allowed to reach something forbidden, and nothing outside the interpreter stood in the way.

The project had warned its users. The [guide shipped with version 1.17.0](https://github.com/huggingface/smolagents/blob/v1.17.0/docs/source/en/tutorials/secure_code_execution.mdx) says that no local Python sandbox can be completely secure, and it points to Docker or a hosted service for real isolation. The [README of version 1.26.2](https://github.com/huggingface/smolagents/blob/v1.26.2/README.md) is blunter. It says the local executor is not a security sandbox and must not be used as a security boundary.

Two things carry over. Fixing the flaw was right, and it closed one route. And when you adopt a library that runs generated code, find out which mode is the default before you connect it to a customer’s data.

### Project task

Build a small script runner that you would be willing to demonstrate to a security team. It takes 60 to 120 minutes. The habits of refusing, logging and proving feed into [CAP-05](../CAP-05/README.md).

The setting is fictional. A cycling club wants to ask questions about its ride records. Create `rides.csv` with 30 rows and the columns `member`, `date`, `km`, `phone`. Write six scripts by hand as if a model had written them: three useful, one endless, one that prints too much and one that looks for files elsewhere.

1. **Build the basic version.** Run each script in a separate process with a time limit, an output cap and an empty folder. Send in only the `date` and `km` values for one member, through standard input. A script reads them with `csv.DictReader(sys.stdin)`. Save those rows in a small file, open it with `open(...)` and give the open file to `Popen` as `stdin` in place of `DEVNULL`. Let the sixth script open the full `rides.csv` by its complete path and print the first two lines.
   *Acceptance check:* the three useful scripts give the right totals, and the endless and the noisy one are stopped with different reasons. The sixth shows that a file outside the folder can still be read. Write that down as an open risk.
2. **Extend it.** Run the same six scripts in a container with the settings from the Advanced exercise. Add `-i`, which passes standard input through, and add it to the audit’s list of known options. Keep the reader with the output cap from step 1, because the noisy script would otherwise fill your own computer’s memory. After each run, remove the container by its name. If you have no container tool, extend `audit` instead, with a test for each rule.
   *Acceptance check:* the sixth script no longer finds the outside file. The useful answers are unchanged. No container with your job names is left at the end. Without a container tool: removing any single flag from the command makes a test fail.
3. **Harden it.** Plant a made-up token in the host’s environment and a made-up phone number in the first row of the full file. Use a token that nobody could take for a real one, such as `EXAMPLE-TOKEN-NOT-REAL`. Text in the format of a real key can set off a secret scanner. Log every run with a hash of the script, its result, the time taken and the reason if it stopped.
   *Acceptance check:* a test searches all outputs and the log of the container runs, and finds neither planted value. The same test on the runs from step 1 does find the phone number, which proves that it can detect a leak. Without a container tool, record that result as an open risk. A one-page table lists each threat, the control that stops it, the test that proves it and what is still open.

### Keep learning

- [Secure code execution](https://github.com/huggingface/smolagents/blob/v1.26.2/docs/source/en/tutorials/secure_code_execution.md) in the smolagents documentation. Compare its local, Docker and hosted options. Suits an Intermediate reader.
- [Docker security](https://docs.docker.com/engine/security/). Read about namespaces, control groups and the risk of exposing the Docker service. Suits an Intermediate reader.
- [gVisor security model](https://gvisor.dev/docs/architecture_guide/security/). It explains which attacks a separate kernel is meant to stop and which it is not. Suits an Advanced reader.
- [Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing) by Anthropic. Read how the file and network walls work together. Suits an Advanced reader.
- [Python audit hooks](https://docs.python.org/3/library/sys.html#sys.addaudithook). They report actions such as opening a file, which helps with logging. The page says plainly why they do not make a sandbox. Suits an Advanced reader.

## Sources

- [gVisor README](https://github.com/gvisor/gvisor/blob/release-20261225.0/README.md) explains the risk of running untrusted code in containers that share one kernel, and how a separate application kernel reduces it. Its [compatibility guide](https://gvisor.dev/docs/user_guide/compatibility/) lists features that are missing.
- [Docker seccomp guide](https://github.com/docker/docs/blob/main/content/manuals/engine/security/seccomp.md) describes the default filter as an allowlist of system calls.
- [Firecracker README](https://github.com/firecracker-microvm/firecracker/blob/v1.19.0/README.md) describes microVMs that combine hardware virtualization with a small set of devices, and says their security depends on a well configured host.
- [Docker run reference](https://github.com/docker/cli/blob/v29.10.2/docs/reference/commandline/container_run.md) lists the memory, process, read-only, capability and user options. The [none network driver](https://github.com/docker/docs/blob/main/content/manuals/engine/network/drivers/none.md) covers `--network none`.
- [Kubernetes network policies](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/services-networking/network-policies.md) states that outbound connections are allowed by default until a policy selects the pod.
- [Python subprocess](https://github.com/python/cpython/blob/v3.14.0/Doc/library/subprocess.rst) documents stopping a child process, collecting its remaining output and setting its environment. The [command line reference](https://github.com/python/cpython/blob/v3.14.0/Doc/using/cmdline.rst) defines `-I`.
- [Advisory for CVE-2025-5120](https://github.com/advisories/GHSA-6v92-r5mx-h5fx) and the [smolagents release 1.17.0](https://github.com/huggingface/smolagents/releases/tag/v1.17.0) support the real case. Links opened 25 December 2026.

---

[← Choosing a level of autonomy](../AGT-07/README.md) · [Tools and agents](../../topics/AGT.md) · [Choose another topic →](../../README.md#learn-by-topic)
