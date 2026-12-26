# OPS-01 · Linux processes and runtime diagnosis

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 1 of 10

**45 minutes** · Basic · Python 3.10+ · Builds on [ENG-01](../ENG-01/README.md), [SYS-03](../SYS-03/README.md)

**Goal.** Separate a startup failure, a wrong port and a storage problem before choosing a repair.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

This is the first operations lesson, and it starts from zero. The commands you run in the core lesson read information and change nothing on a server. They are shown for Linux, with the macOS and Windows PowerShell versions where they differ. The sample output comes from an invented server. Try each command on your own machine and expect different names and numbers. Every person, company and number is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Open a terminal, move to a folder and run a command there. [ENG-01](../ENG-01/README.md#worked-example) teaches this.
- Name the stages of a web request and say what a failed TCP connection rules out. [SYS-03](../SYS-03/README.md#key-idea) teaches this.
- Save a short Python program in a file and run it. [Using the Python interpreter](https://docs.python.org/3/tutorial/interpreter.html) in the Python tutorial shows how. On Windows the command is usually `python` where this lesson writes `python3`.
- On Windows only: open PowerShell and run one command. [PowerShell 101, chapter 1](https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/01-getting-started) covers it.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Process.** A program that is running right now. The operating system gives each one a number called a process ID, or PID. New in this lesson.
- **Exit code.** A small whole number that a process hands back when it stops. Zero means success. Any other number means failure. New in this lesson.
- **Environment variable.** A named setting, such as `REGION=north`, that a process receives when it starts. New in this lesson.
- **Port.** A number that tells a computer which of its programs should receive a network connection. Taught in [SYS-03](../SYS-03/README.md).
- **Listener.** A process that has asked to receive the connections arriving on one address and port. New in this lesson.
- **Loopback address.** The address `127.0.0.1`, which always means “this same computer”. Other machines cannot reach a program that listens only there. New in this lesson.
- **Log.** Lines of text that a program writes while it runs, saying what it did and what went wrong. New in this lesson.
- **TCP.** The protocol that opens a reliable connection between two programs before any data flows. Taught in [SYS-03](../SYS-03/README.md).

**Ready check**

<details>
<summary>1. You type pwd in a terminal and it prints /srv/dispatch. What does that tell you, and what does a single dot mean in a command you run next?</summary>

`pwd` prints the working directory, the folder your commands run in. A single dot means that same folder. This lesson uses it in commands such as `df -h .`. If this was new, work through [ENG-01](../ENG-01/README.md#worked-example) first.

</details>

<details>
<summary>2. A client looks up a hostname and gets an address, but the TCP connection is refused. Has the server seen the HTTP request?</summary>

No. The request stopped at the TCP stage, before any HTTP was sent. The next checks are the route, the allowed port and the listener. If the stages felt unfamiliar, reread the [key idea in SYS-03](../SYS-03/README.md#key-idea).

</details>

**Pick your path.** New to operations: read in order. Know what a PID, a port and an exit code are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

A service needs three things at the same moment. It needs a running program, an entry point that clients can reach and working dependencies such as a disk to save to. When someone says “the service is down”, one of the three is missing. Each has a different repair, so your first job is to find out which one it is.

A shop can have its lights on, its door open and a card reader that refuses every sale. Each observation answers a different question. The lights tell you someone opened up. The door tells you customers can walk in. Only a test purchase tells you the shop can do business, so a successful test purchase tells you more than the lights alone.

Treat health as a sequence of increasingly strong claims. Each row below proves more than the row above it, and each can be true while the next one is false.

| Claim | In the shop | In a service | What it still does not prove |
| --- | --- | --- | --- |
| The program is running | The lights are on | A process exists | It may still be starting, or it may be stuck |
| It can be reached | The door is open | A listener accepts connections on the expected port | Something it depends on may be broken |
| It can do its job | A test purchase goes through | A representative operation succeeds, such as saving a record and reading it back | Other operations, and tomorrow |

Many servers use a **supervisor**, a program whose job is to start other programs and restart them if they stop. A supervisor can report a running process while the program is still starting. A listener can accept connections while the database it needs is unavailable. A read can work while every write fails on a full disk. Start with the customer action that failed and narrow it to the first step whose result differs from a healthy copy of the service.

A customer cares because the tempting repair is to restart everything. A restart interrupts work in progress and wipes the evidence. If the fault is a missing setting or a full disk, the service comes back and fails in exactly the same way. Ten minutes of looking usually saves an hour of repeated restarts.

## Scenario

Thistlemoor Couriers runs a small dispatch service on one Linux server. Drivers’ handsets send it new delivery jobs, and it saves each job to disk. At 08:40 Imani, the dispatch lead, calls you. “Dispatch isn’t answering. Fourteen drivers are waiting. Can we just restart every worker?”

You ask for ten minutes first. In that time you want to establish three things: whether the program started, whether it is listening on the port the handsets use and whether it can finish a write. You succeed when you can name the failing stage, show the evidence for it and describe a test that will prove the repair worked.

Here is what the service is supposed to look like when it is healthy.

| Fact | Expected value |
| --- | --- |
| Program | `dispatch.py`, started by the supervisor when the server boots |
| Required setting | An environment variable named `REGION` |
| Entry point | TCP port 7010 on the loopback address. A gateway on the same server forwards the handsets’ requests to it |
| Data directory | `/var/lib/dispatch`, where each job is saved as one small file |

### How it works

You need six ideas to diagnose this service. The first five are the words every operations conversation uses. The sixth is the dependency that fails most quietly.

#### 1. A process is a program that is running

A program is a file on disk, like a recipe in a book. A **process** is that recipe being cooked: the program loaded into memory and doing work. You can start the same program twice and get two processes. The operating system gives each one a **process ID**, or **PID**, so you can tell them apart.

On Linux, `ps` lists processes.

```console
$ ps -eo pid,stat,comm
    PID STAT COMMAND
      1 Ss   systemd
    812 Ss   sshd
   4127 S    python3
   4310 R+   ps
```

The `-e` option selects every process. The `-o` option chooses the columns: the PID, the state and the command name. The first letter of the state is the one to read. `S` means sleeping, which is the normal state of a service waiting for its next request. `R` means running right now. `Z` marks a process that has ended but has not been cleaned up yet. A sleeping service is healthy. A missing one is not.

This form of `ps` prints only command names. Avoid `ps -ef` on a customer system, because it prints full command lines, and those sometimes contain passwords.

On macOS, use `ps -Ao pid,state,comm`. In Windows PowerShell, `Get-Process` lists every process with its `Id` and `ProcessName`, and `Get-Process -Id 4127` shows one.

#### 2. An exit code says how a process ended

When a process stops, it hands a number back to whatever started it. That number is the **exit code**. Zero means success. Anything else means failure, and the program’s author chooses what each number means. Try it.

```console
$ python3 -c "import sys; sys.exit(3)"
$ echo $?
3
```

In Bash and zsh, the shells on Linux and macOS, `$?` holds the exit code of the last command. In PowerShell, run the same Python command and then type `$LASTEXITCODE`.

| Exit code | Usual meaning |
| --- | --- |
| 0 | The program finished what it set out to do |
| 1 | A general failure. Python uses it for an error nobody handled |
| 2 | Chosen by the program. The dispatch service uses it for a bad or missing setting |
| 127 | The shell could not find the command you typed |
| 137 | Something killed the process with signal 9, a forced stop. Shells report 128 plus the signal number |

A service that exits during startup never opens its port. The exit code and the last few log lines are the best evidence you will get, and they exist before any network check does.

#### 3. An environment variable is a setting handed over at start

Programs need settings that differ from place to place: which region they serve, which port to use, where to save data. One common way to pass them is an **environment variable**, a named text value that the operating system hands to a process when it starts.

| Task | Linux and macOS | Windows PowerShell |
| --- | --- | --- |
| Set a variable for one run | `REGION=north python3 dispatch.py` | `$env:REGION = "north"` and then `python dispatch.py` |
| Read one variable | `echo "$REGION"` | `$env:REGION` |
| Remove it again | `unset REGION` | `Remove-Item Env:REGION` |

Two facts about environment variables explain many confusing incidents.

- **A process gets a copy at start.** Changing a variable afterward does not reach a process that is already running. The process must be restarted to see the new value.
- **Your terminal is not the service.** The supervisor that starts the service has its own list of variables. A value you can see in your terminal may never have reached the service.

> [!WARNING]
> Never paste a full list of environment variables into a ticket or a chat. Commands such as `env`, `printenv` and `Get-ChildItem Env:` print everything, and passwords and access keys are often stored there. Ask for the one name you need, and report whether it is set. Leave the value out.

#### 4. A port and a listener are the entry point

A server has an address, like a block of flats has a street address. A **port** is the flat number. It tells the operating system which program should receive a connection. A **listener** is a process that has asked for the connections arriving at one address and port. The dispatch service asks for port 7010 on `127.0.0.1`.

```console
$ ss -ltn
State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port
LISTEN  0       128     0.0.0.0:22           0.0.0.0:*
LISTEN  0       5       127.0.0.1:7010       0.0.0.0:*
```

The options mean listening sockets only (`-l`), TCP (`-t`) and plain numbers with no name lookups (`-n`). Read the `Local Address:Port` column. The second line says a process is listening on port 7010 of the loopback address, so only programs on this same server can connect. An address of `0.0.0.0` means every network address the server has.

If nothing is listening on a port, a connection to it is normally refused. That is the TCP failure from SYS-03. Two different faults produce it. Either the process is not running at all, or it is running and listening somewhere else. The process list tells you which.

To see which process owns each listener on Linux, add `-p` and run `ss -ltnp`. It shows the PID for your own processes. Seeing the others needs administrator rights.

On macOS, use `lsof -nP -iTCP -sTCP:LISTEN`, which prints the PID. In Windows PowerShell, use `Get-NetTCPConnection -State Listen`. Its `OwningProcess` column is the PID of the listener.

#### 5. A log is the program’s own account

A **log** is the text a program writes while it runs. A well-behaved service writes one line when it starts, one line per request and one line for every error. Where the lines go depends on how the service was started. They may appear in the terminal, in a file or in a store kept by the supervisor.

| Where the log is | Linux and macOS | Windows PowerShell |
| --- | --- | --- |
| A file | `tail -n 20 dispatch.log` | `Get-Content dispatch.log -Tail 20` |
| The systemd journal on Linux | `journalctl -u dispatch -n 20` | Not applicable |

Read the first error after the most recent start. Later errors are often consequences of that first one.

#### 6. Storage can fail while everything else works

A disk has two budgets. One is space, measured in bytes. The other is the number of files it can hold. Linux tracks each file with a record called an **inode**, and many filesystems create a fixed supply of them. A disk can run out of either budget first. Both produce the same error, `ENOSPC`, which Python prints as `[Errno 28] No space left on device`.

```console
$ cd /var/lib/dispatch
$ df -h .
Filesystem      Size  Used Avail Use% Mounted on
/dev/sdb1        20G   20G     0 100% /var/lib/dispatch
$ df -i .
Filesystem      Inodes  IUsed   IFree IUse% Mounted on
/dev/sdb1      1310720  41250 1269470    4% /var/lib/dispatch
```

`df -h` reports space in readable units. `df -i` reports inodes. The dot at the end means “the disk that holds the folder I am in”, which is why you change to the data directory first. Here space is exhausted and inodes are fine. A service that saves millions of tiny files can show the opposite: plenty of space and no inodes left.

On macOS, `df -h .` works the same way. In Windows PowerShell, `Get-PSDrive C` shows used and free space for drive C.

#### Put the six ideas in order

A process moves through a small number of states, and each fault in this lesson stops it at a different point.

```mermaid
stateDiagram-v2
    [*] --> Starting
    Starting --> Exited: setting missing
    Starting --> Listening: port opened
    Listening --> Serving: request arrives
    Serving --> Listening: reply sent
    Serving --> Exited: crash
    Listening --> Exited: stopped
    Exited --> [*]
```

The diagram shows the life of one service process. It begins in Starting, where it reads its settings. If a setting is missing it goes straight to Exited and never opens a port. Otherwise it opens its port and waits in Listening. Each request moves it to Serving and back. A crash or a stop command ends it in Exited, where the exit code records how it ended.

That order gives you the order of your checks.

```mermaid
flowchart TD
    A{Process running?} -->|No| B[Check exit and startup logs]
    A -->|Yes| C{Expected listener?}
    C -->|No| D[Compare port and bind address]
    C -->|Yes| E[Check a representative operation]
    E --> F[Inspect storage if writes fail]
```

The flowchart asks two questions and then runs a test. If no process is running, read the exit code and the startup log. If a process is running but nothing listens where the client connects, compare the port and the address on both sides. If the listener is right, try a representative operation. If a write fails, inspect the storage that the write uses.

| Stage | Question | Linux command | A bad answer points to |
| --- | --- | --- | --- |
| Startup | Is there a process, and if not, how did it end? | `ps -eo pid,stat,comm`, then the log | A missing setting or a crash during start |
| Listener | Is something listening where the client connects? | `ss -ltn` | A wrong port or a wrong bind address |
| Operation | Does a real request succeed? | A test request, then the log | A broken dependency |
| Storage | Is there space, and are there inodes? | `df -h .` and `df -i .` from the data directory | A full disk or too many files |

> [!TIP]
> Write down the time, the server name and the PID before you change anything. If the PID is different five minutes later, something restarted the service, and your earlier evidence describes a process that no longer exists.

## Worked example

Here are three snapshots of the dispatch server, taken on three different mornings. Each one isolates a single fault. The output is synthetic and trimmed. Before you read the traces, predict the first check for each snapshot.

Two things in the commands are new. The `|` sign passes the output of one command to the next, and `grep python3` keeps only the lines that contain `python3`. In PowerShell, `Get-Process python*` does the same job. The supervisor on this server is **systemd**, which most Linux servers use. `systemctl show dispatch -p ExecMainStatus` asks it for the exit code of the service’s last run.

**Snapshot 1.** The handsets get no answer. You look for the process. Then you read the last log line and ask the supervisor how the program ended.

```console
$ ps -eo pid,stat,comm | grep python3
$ tail -n 1 dispatch.log
startup failed: missing REGION
$ systemctl show dispatch -p ExecMainStatus
ExecMainStatus=2
```

**Snapshot 2.** The handsets get no answer. A process exists.

```console
$ ps -eo pid,stat,comm | grep python3
   4127 S    python3
$ ss -ltn
State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port
LISTEN  0       5       127.0.0.1:7011       0.0.0.0:*
```

**Snapshot 3.** Drivers can see their job lists, but new jobs are rejected.

```console
$ ss -ltn
State   Recv-Q  Send-Q  Local Address:Port   Peer Address:Port
LISTEN  0       5       127.0.0.1:7010       0.0.0.0:*
$ tail -n 2 dispatch.log
request "GET /jobs/881 HTTP/1.1" 200 -
write failed: [Errno 28] No space left on device
```

Now trace each one through the flowchart.

1. **Snapshot 1 stops at the first question.** The process list has no `python3` line, so no process is running. Skip the network entirely. The startup message names the cause, a missing `REGION`, and the exit code 2 confirms that the program gave up on purpose. The first check is the configuration the supervisor passes to the service. You want to know whether `REGION` is set there. You do not need its value, and you do not print the other variables. Do not start the program by hand to see what happens. Your terminal has its own variables, so the result would describe your terminal and could leave a second copy running.
2. **Snapshot 2 passes the first question and stops at the second.** PID 4127 is sleeping, which is normal. The listener is on port 7011, and the handsets’ gateway connects to 7010. Nothing listens on 7010, so every connection is refused. The first check is which side is wrong. Ask the service owner which port is intended before you change either one.
3. **Snapshot 3 passes both questions.** The listener is on 7010 and a read returned status 200, so requests reach the service. The log shows a write failing with error 28, `ENOSPC`. The result is `check storage`. The operation reached the service and failed while saving data. Go to the data directory and run `df -h .` and `df -i .` before you decide what to do. Existing job files stay where they are.

The third snapshot is worth drawing, because four parties are involved and only the last one is broken.

```mermaid
sequenceDiagram
    participant H as Handset gateway
    participant O as Operating system
    participant D as Dispatch process
    participant S as Data disk
    H->>O: Connect to port 7010
    O->>D: Hand over the connection
    H->>D: Save this new job
    D->>S: Write one file
    S-->>D: No space left
    D-->>H: Error reply
```

The diagram shows the gateway asking the operating system for a connection to port 7010. The operating system hands the connection to the dispatch process, which is the listener. The gateway sends a new job. The dispatch process tries to write a file, and the data disk refuses because it is full. The dispatch process sends an error reply. Every step before the write succeeded, which is why a status page that only checks the port stays green.

The program below is a model of the flowchart. It takes three pieces of recorded evidence and returns the first useful check. No disk is filled and no service is started. It prints one line for each snapshot.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, tuples, loops and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `port != 7010` | True when the two values differ |
| `return "inspect request" if error else "test passed"` | Return one value or the other. Empty text counts as false, so an empty `error` gives `"test passed"` |
| `f"snapshot {number}: ..."` | An **f-string**. Python replaces each part in braces with its value |
| `check(*evidence)` | The star hands over the three values in the tuple as three separate inputs |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-01`. To experiment, save the block as `diagnose.py` and run `python3 diagnose.py`.

<!-- run-example -->
```python
def check(running, port, error):
    if not running:
        return "startup: " + error
    if port != 7010:
        return "listener mismatch"
    if error == "ENOSPC":
        return "check storage"
    return "inspect request" if error else "test passed"

snapshots = [
    (False, None, "missing REGION"),  # 1. the process exited
    (True, 7011, ""),                 # 2. it listens on another port
    (True, 7010, "ENOSPC"),           # 3. it answers, but a write fails
]
assert check(True, 7010, "") == "test passed"
assert check(True, 7010, "timeout") == "inspect request"
for number, evidence in enumerate(snapshots, start=1):
    print(f"snapshot {number}: {check(*evidence)}")
```
```text
snapshot 1: startup: missing REGION
snapshot 2: listener mismatch
snapshot 3: check storage
```

</details>

The order of the `if` lines is the lesson. The function looks at the port only after it knows a process is running, and it looks at the write error only after it knows the port is right.

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Restarting before looking | The exit code, the open-file count and the log position are lost. A missing setting or a full disk makes the service fail again in the same way | Record the process list, the listener and the last log lines first. Then restart if the runbook says to |
| Treating an open port as proof of health | Snapshot 3 passes a port check while every new job is rejected | Finish with a real operation: save a test job and read it back |
| Checking a variable in your own terminal | You see `REGION=north` and conclude the service has it. The supervisor that started the service passes its own list | Check the configuration the supervisor uses, and ask only whether the name is set |
| Running `df` from your home folder | You report plenty of free space on a different disk from the one the service writes to | Change to the data directory first, then run `df -h .` and `df -i .` |
| Printing the whole environment to find one setting | Passwords and access keys end up in a terminal recording or a ticket | Read one named variable, and report only that it is set or missing |

## Field case

### A print service fails after exactly 240 jobs

A packing station runs a label service. Its process stays alive, CPU is low and there is free disk space. After a restart, printing works for about an hour. A worker log then reports `EMFILE` when opening a label template.

On Linux, a **file descriptor** is a small number a process uses to refer to an open resource, including a file or socket. Each process may hold only a limited number of them at once. `EMFILE` is the error for reaching that limit, and Python prints it as “Too many open files”. This service has a soft limit, the limit in force right now, of 256 descriptors. Compare three samples from the same worker after each batch has finished.

| Completed print jobs | Open descriptors | Open label templates |
| --- | --- | --- |
| 0 | 16 | 0 |
| 100 | 116 | 100 |
| 200 | 216 | 200 |

Each completed job leaves one more template open. With no other activity, 240 jobs consume all 240 spare descriptors. A later open fails. Restarting frees the resources but also erases valuable evidence. Capture the counts and error first, then drain the affected worker according to the runbook.

On Linux you can take those samples without touching the service. The folder `/proc/4127/fd` holds one entry for each descriptor that PID 4127 has open, so `ls /proc/4127/fd | wc -l` counts them. Run it as the user that owns the process, or as an administrator.

Inspect every exit from the template reader. In Python, scope the read with `with open(path, "rb") as template:` so exceptions also close the file.

**Test the repair.** An engineer doubles the limit to 512. What would a 600-job rehearsal tell you?

<details>
<summary>Distinguish a delay from a fix</summary>

With the leak intact, 496 jobs consume the new headroom. A repaired worker should settle close to its starting count after each batch, including a batch with unreadable templates. Keep load and connection counts comparable across the two runs.

</details>

## Practice

### 1. Basic · Read before you restart

A worker is running and its read endpoint answers. The first write fails. What should you inspect before restarting it?

<details>
<summary>Check your reasoning</summary>

Look for the write error and identify which storage location the application uses. The successful read shows that the service answered at least one request.

</details>

### 2. Intermediate · Plan a seven-minute inspection

A runbook gives you seven minutes to inspect the dispatch server before anyone may restart it. Write that plan on paper. Use the three snapshots from the worked example as your evidence and leave live services unchanged.

1. Draw three rows headed startup, listener and storage. Put each synthetic fault in its own row.
2. Match `ps -eo pid,stat,comm`, `ss -ltn`, `df -h .` and `df -i .` to the rows. Explain which of those checks needs to run from the data directory.
3. Write one observation that would change your diagnosis and one end-to-end check that would prove recovery. Your plan passes if each row has a command, a fault and the observation that rules the row out.

<details>
<summary>One sequence</summary>

| Row | Time | Command | Fault from the snapshots | The row is ruled out when |
| --- | --- | --- | --- | --- |
| Startup | 2 minutes | `ps -eo pid,stat,comm`, then the last log lines | Missing `REGION`, exit code 2 | The process is there and its PID stays the same |
| Listener | 1 minute | `ss -ltn` | Listening on 7011 instead of 7010 | Port 7010 is listed on `127.0.0.1` |
| Storage | 2 minutes | `df -h .` and `df -i .` | `ENOSPC` on a write | Both show room to spare on the service’s disk |

The last two minutes are for writing down the time, the PID and what you found.

Only the two `df` commands need to run from the data directory, because the dot selects the disk that holds the current folder. `-h` reports space in readable units and `-i` reports inodes. If space looks plentiful, check that you looked at the disk the service really writes to. A program in a container can see different storage from the server it runs on.

Full arguments from `ps -ef` could expose private settings, so leave that option out of the plan.

**An observation that changes the diagnosis.** You suspect a full disk, but `df` shows free space and free inodes. The storage row no longer explains the failure, so go back to the exact error in the log. **An end-to-end check.** Save one synthetic job and read it back. A common mistake is to stop at “the port is open”, which snapshot 3 would pass.

</details>

### 3. Advanced · Write a staged probe that names the failing stage

Allow 40 to 60 minutes. Use only the Python standard library. This exercise runs on Linux, macOS and Windows.

On a real project nobody types four commands by hand at 03:00. The team keeps a small program, called a **probe**, that tests the service from the outside and reports the first stage that fails. You will write one and run it against a practice service with three planted faults.

You do not need to follow every line of the practice service to use it. These pieces show how it works, and the project task asks you to write a service like it.

| Code | What it means |
| --- | --- |
| `os.environ.get("PORT", "7010")` | The environment variable `PORT`, or `"7010"` when it is not set. `int(...)` turns the text into a number |
| `class Handler(BaseHTTPRequestHandler):` | A **class** groups functions that work together. This one starts from Python’s ready-made request handler and adds to it |
| `def do_GET(self):` | Runs for each GET request. `self` is the request being handled, so `self.path` is the path that was asked for |
| `data / (... + ".json")` | With a `Path`, the slash joins a folder and a file name |
| `self.path.rsplit("/", 1)[-1]` | The text after the last slash |
| `json.dumps(body).encode()` | Turn a dictionary into JSON text, then into the bytes that a network carries |
| `sys.exit(2)` | Stop the program with exit code 2 |

Save this practice service as `dispatch_lab.py`. It listens only on the loopback address. It never fills a disk. When you set `FAULT=disk`, it pretends that a write failed.

```python
"""A practice dispatch service. Fictional. Python standard library only."""
import errno
import json
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def log(message):
    print(message, file=sys.stderr, flush=True)


region = os.environ.get("REGION")
if not region:
    log("startup failed: missing REGION")
    sys.exit(2)
port = int(os.environ.get("PORT", "7010"))
data = Path(os.environ.get("DATA_DIR", "lab-data"))
pretend_disk_full = os.environ.get("FAULT") == "disk"


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, body):
        payload = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        if self.path == "/health":
            return self.reply(200, {"status": "up", "region": region})
        job_file = data / (self.path.rsplit("/", 1)[-1] + ".json")
        if self.path.startswith("/jobs/") and job_file.exists():
            return self.reply(200, json.loads(job_file.read_text()))
        self.reply(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/jobs":
            return self.reply(404, {"error": "not found"})
        job = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        try:
            if pretend_disk_full:
                raise OSError(errno.ENOSPC, os.strerror(errno.ENOSPC))
            data.mkdir(exist_ok=True)
            (data / f"{job['id']}.json").write_text(json.dumps(job))
        except OSError as error:
            log(f"write failed: {error}")
            return self.reply(500, {"error": "write failed"})
        self.reply(201, job)

    def log_message(self, format, *args):
        log("request " + format % args)


server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
log(f"listening on 127.0.0.1:{port} region={region} pid={os.getpid()}")
server.serve_forever()
```

Start it in one terminal and work in a second one. Stop it with Ctrl+C between runs.

| Run | Linux and macOS | Windows PowerShell |
| --- | --- | --- |
| A. No setting | `python3 dispatch_lab.py` | `python dispatch_lab.py` |
| B. Wrong port | `REGION=north PORT=7011 python3 dispatch_lab.py` | `$env:REGION = "north"; $env:PORT = "7011"; python dispatch_lab.py` |
| C. Write fails | `REGION=north FAULT=disk python3 dispatch_lab.py` | `Remove-Item Env:PORT; $env:FAULT = "disk"; python dispatch_lab.py` |
| D. Healthy | `REGION=north python3 dispatch_lab.py` | `Remove-Item Env:FAULT; python dispatch_lab.py` |

In PowerShell a variable stays set until you remove it or close the window, which is why runs C and D remove the one from the run before.

Write `probe.py` to meet these requirements.

1. It tests port 7010 on `127.0.0.1` in four stages, in this order: open a TCP connection, `GET /health`, `POST /jobs` with a new job, then `GET` that job and compare it with what was sent.
2. It stops at the first stage that fails, prints the name of that stage and exits with a different code for each stage. It exits with 0 only when all four pass.
3. Every network step has a timeout of a few seconds, so the probe cannot hang.
4. The job it writes is clearly synthetic. Give it an ID that starts with `probe-` and a field that says it is a test.
5. It never reads or prints environment variables.

Run the probe against runs A to D and fill in this table. For runs A and B, also write down which read-only command from this lesson tells the two apart.

| Run | First failing stage | Probe exit code | Evidence in the service’s terminal |
| --- | --- | --- | --- |
| A | | | |
| B | | | |
| C | | | |
| D | | | |

<details>
<summary>Compare with a worked solution</summary>

This solution was run against all four runs, with Python 3.12 on Windows 11 and Python 3.14 on Linux.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `int(sys.argv[1]) if len(sys.argv) > 1 else 7010` | Use the port typed after the program’s name, or 7010 when none was typed |
| `def call(method, path, body=None):` | `body` is optional. It is `None` when the caller leaves it out |
| `urllib.request.Request(...)` | Describe an HTTP request: its address, method, headers and data |
| `with urllib.request.urlopen(request, timeout=TIMEOUT) as response:` | Send the request, use the reply in the indented lines, then close the connection |
| `except urllib.error.HTTPError as error:` | Python treats a status such as 404 or 500 as an error. `error.code` holds the status |
| `error.read() or b"{}"` | The body of the reply, or an empty JSON object when there is no body. The `b` marks bytes |
| `socket.create_connection((HOST, PORT), timeout=TIMEOUT)` | Open a TCP connection and send nothing |
| `int(time.time())` | The current time in whole seconds, which gives each run its own job ID |
| `(1, "connect", connect)` | A function can be stored in a tuple like any other value. `step()` runs it later |
| `except (OSError, RuntimeError, ValueError) as error:` | Catch any of these three kinds of error |

```python
"""Staged health probe for the practice dispatch service."""
import json
import socket
import sys
import time
import urllib.error
import urllib.request

HOST = "127.0.0.1"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 7010
TIMEOUT = 3  # seconds for every network step


def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(
        f"http://{HOST}:{PORT}{path}", data=data, method=method,
        headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return response.status, json.loads(response.read())
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read() or b"{}")


def connect():
    with socket.create_connection((HOST, PORT), timeout=TIMEOUT):
        return f"port {PORT} accepts connections"


def health():
    status, body = call("GET", "/health")
    if status != 200 or body.get("status") != "up":
        raise RuntimeError(f"HTTP {status} {body}")
    return f"HTTP {status}"


job = {"id": f"probe-{int(time.time())}", "synthetic": True}


def write():
    status, body = call("POST", "/jobs", job)
    if status != 201:
        raise RuntimeError(f"HTTP {status} {body}")
    return f"HTTP {status} stored {job['id']}"


def read_back():
    status, body = call("GET", f"/jobs/{job['id']}")
    if status != 200 or body != job:
        raise RuntimeError(f"HTTP {status} {body}")
    return "stored job matches"


STAGES = [(1, "connect", connect), (2, "health", health),
          (3, "write", write), (4, "read back", read_back)]

for code, name, step in STAGES:
    try:
        print(f"{name}: ok, {step()}")
    except (OSError, RuntimeError, ValueError) as error:
        print(f"{name}: FAILED, {error}")
        print(f"first failing stage: {name}")
        sys.exit(code)
print("all stages passed")
```

A correct result looks like this. The number after `probe-` is the time of your run, and the wording of a connection error differs between operating systems.

| Run | First failing stage | Probe exit code | Evidence in the service’s terminal |
| --- | --- | --- | --- |
| A | connect | 1 | `startup failed: missing REGION`. The service’s own exit code is 2 |
| B | connect | 1 | `listening on 127.0.0.1:7011 region=north pid=...` |
| C | write | 3 | `write failed: [Errno 28] No space left on device`, then a request line with status 500 |
| D | none | 0 | Three request lines with statuses 200, 201 and 200 |

Run C printed these four lines.

```text
connect: ok, port 7010 accepts connections
health: ok, HTTP 200
write: FAILED, HTTP 500 {'error': 'write failed'}
first failing stage: write
```

Three things to take from the table.

- **Runs A and B look identical from outside.** Both fail at connect with exit code 1. A probe can only tell you the stage. The process list separates them: run A has no `dispatch_lab.py` process, and run B has one. The listener list then shows run B on port 7011.
- **Run C would pass a port check and a health check.** Only the write exposes it. This is why the handoff in this lesson asks for a job to be written and read back.
- **The exit code is the probe’s whole message to a machine.** A scheduler or a deployment tool reads the number and never the text. Check yours with `echo $?` or `$LASTEXITCODE` after each run.

A reviewer would also ask what you left out. The probe leaves its test jobs in the data directory, so a real one needs a clean-up rule that the service owner agrees to. It checks one server from one place. It tells you a write failed and cannot tell you why, so the log and `df` are still the next step.

</details>

## Quiz

1. The service exited before accepting requests. What evidence is most useful first?
   - A. The last startup error and exit status
   - B. The response times of unrelated services
   - C. The count of successful responses yesterday

2. A process can hold 256 open descriptors. It starts with 40 and leaves two additional files open after each batch. With no other changes, how many batches fill the remaining slots?
   - A. 128
   - B. 216
   - C. 108

3. Free storage bytes remain, yet the service cannot create another file. What else could be exhausted?
   - A. The HTTP status code range
   - B. The supply of filesystem entries called inodes
   - C. The number of valid hostnames

<details>
<summary>Answers and explanations</summary>

1. **A** — A startup message can identify a missing setting before any network troubleshooting.
2. **C** — 216 slots remain. Each batch consumes two, so 108 batches fill the available capacity. Confirm that closing the files stops the growth.
3. **B** — A filesystem may run out of entries for new files before exhausting available data blocks.

</details>

## Interview

**Two minutes.** A dispatch lead says the service is down and asks you to restart every worker. You may run read-only commands only. Say what you check, in what order and why. Earn one point for each item.

- Startup evidence: the process list, the exit code and the first startup error.
- The correct endpoint: the port and address the service listens on, compared with what the client uses.
- The write failure: a real operation, the error in the log and the storage it points to.
- A recovery test: one synthetic job written and read back.

## Handoff

Tell Imani what you found in one sentence she can repeat: “The dispatch program is running and reachable. It cannot save new jobs because its data disk is full.” Say what you did not check. You looked at one server, and you do not yet know what filled the disk.

The platform owner frees space by the runbook and keeps the existing job files. Ask dispatch to confirm a synthetic job can be written and read back before reopening submissions. The dispatch lead owns that confirmation, and you own the note that records the time, the server, the PID and the evidence.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**A supervisor starts the process, and you ask the supervisor first.** `systemctl status dispatch` prints whether the service is active, its main PID and its most recent log lines in one screen. `journalctl -u dispatch` shows the full log for that service. The service’s environment variables come from its unit file, which is the supervisor’s configuration for it. Your terminal’s variables play no part.

**Containers and Kubernetes keep the same five ideas and change the commands.** A container is still a process with an exit code, a port and a log. It also has its own view of the filesystem and the network, so a command you run on the host can describe a different disk from the one the process sees. [OPS-02](../OPS-02/README.md) explains why.

| Evidence | Linux host with systemd | Docker container | Kubernetes pod |
| --- | --- | --- | --- |
| Is it running? | `systemctl status NAME` | `docker ps --all` | `kubectl get pods` |
| How did it end? | The same status screen | The STATUS column, such as `Exited (2)` | `kubectl describe pod NAME`, under Last State and Exit Code |
| Its log | `journalctl -u NAME` | `docker logs NAME` | `kubectl logs NAME`, with `--previous` for the run before a restart |

**Restart loops hide startup failures.** A supervisor that restarts a failing process every few seconds makes a dashboard say “running” most of the time. Check the restart count and the start time. A PID that keeps changing is snapshot 1 from this lesson on repeat. Kubernetes reports the same thing as `CrashLoopBackOff`, and [OPS-08](../OPS-08/README.md) diagnoses repeated restarts during startup.

**Limits are settings too.** The descriptor limit in the field case is set per process. On Linux, `ulimit -n` shows the limit for programs started from your shell, and the file `/proc/PID/limits` shows the limits of a running process. The supervisor often sets a different value from the one your shell has.

**Team habits that pay off.**

- Keep a runbook with one read-only command for each stage, in the order of the flowchart.
- Record the time, host and PID before any change.
- Ask for one setting by name. Never export the whole environment.
- End every repair with the same operation that failed for the customer.

**Where this lesson’s version breaks.** One server and three faults make a tidy tree. Real services run as many copies behind a load balancer, so one broken copy fails only some requests. Slow is harder than down. A dependency such as a database adds a fourth branch. For those you need the logs, metrics and traces in [OPS-05](../OPS-05/README.md).

### A real case

On 25 November 2020, Amazon Kinesis, a data streaming service of Amazon Web Services, failed for most of a day in the Northern Virginia region. AWS published a [summary of the event](https://aws.amazon.com/message/11201/).

Early that morning engineers added a small amount of capacity to the fleet of front-end servers. Each front-end server creates operating system threads for every other server in the fleet. A thread is a line of work inside a process, and a setting in the operating system caps how many may exist. The new servers pushed every server in the fleet over that limit. They could no longer finish building the map they needed to route requests, so requests failed.

Alarms fired at 05:15 Pacific time. The team removed the new capacity, narrowed the cause to a couple of candidates by 07:51 and confirmed the thread limit at 09:39. Restarting was not a quick repair. A starting server builds its map with the same resources it uses to answer requests. Bringing servers back too fast would have starved the requests and made healthy servers look unhealthy, so the team could add only a few hundred servers an hour to a fleet of many thousands. Other AWS services that depend on Kinesis, including Cognito and CloudWatch, were degraded for hours. The tool for posting to the public status page depended on Cognito too, which delayed the first updates.

Take three things from it. A limit set in the operating system is easy to miss until you reach it, which is the lesson of the field case at a larger scale. AWS’s list of fixes includes an alarm on thread consumption. The first suspect was wrong: the leading candidate looked like memory pressure, and the evidence showed the thread limit. And a restart has a cost and a speed limit of its own. AWS noted that restarting for the wrong cause would have doubled the recovery time, so a restart is a decision to make with evidence.

### Project task

Build a small service and operate it the way you would operate a customer’s. Allow 60 to 90 minutes. You need only Python. Use a new folder of your own. The habit of gathering evidence without exposing secrets prepares you for the support file in [CAP-04](../CAP-04/README.md).

1. **Build the basic version.** Write `notes_service.py`, a small HTTP service in the style of `dispatch_lab.py`. `POST /notes` saves a note as a file and `GET /notes/ID` returns it. It reads `PORT` and `DATA_DIR` from environment variables and listens only on `127.0.0.1`. If `DATA_DIR` is missing, it writes one line that names the missing variable and exits with code 2. It writes one log line at start and one per request.
   *Acceptance check:* started without `DATA_DIR`, the service prints the variable’s name and your shell reports exit code 2. Started with it, the port you chose appears in your listener list with the address `127.0.0.1`, and the PID in that list matches the PID in the start line of the log. On Linux, use `ss -ltnp` to see the PID.
2. **Extend it with two health claims.** Add `GET /health`, which answers 200 whenever the process is up. Add `GET /ready`, which writes a small file in `DATA_DIR`, reads it back, deletes it and answers 200 only if all three steps worked. Then break storage on purpose: start the service with `DATA_DIR` set to a path that does not exist and that the service does not create.
   *Acceptance check:* with the broken path, `/health` returns 200 and `/ready` returns a 500-range status, and the log line for the failure names the operating system error. With a good path both return 200. You can say in one sentence which of the two you would wire to a status page.
3. **Harden it against a leak.** Add a bug on purpose: keep every note file you open in a list and never close it, as a careless cache would. Read notes 100 times with a loop. Count the open descriptors of the service before and after. On Linux use `ls /proc/PID/fd | wc -l`. On macOS use `lsof -p PID | wc -l`. On Windows use `(Get-Process -Id PID).HandleCount`. Then fix the bug with a `with` block and repeat. Finish by writing a five-line runbook: one read-only command per stage and the recovery test.
   *Acceptance check:* with the bug, the count rises by about 100 on Linux and macOS. On Windows it rises by about 200, because each open Python file held two handles in our test. After the fix, it ends within a few of where it started. A friend who has not seen your code can follow the runbook and tell you which stage fails when you start the service on the wrong port.

### Keep learning

- [The Missing Semester of Your CS Education](https://missing.csail.mit.edu/) from MIT. A free course on the terminal. Its lectures on the shell and on the command-line environment cover processes, signals and exit codes with exercises. Suits a Basic reader.
- [PowerShell 101](https://learn.microsoft.com/en-us/powershell/scripting/learn/ps101/01-getting-started) from Microsoft. Read chapters 1 to 3 if Windows is your daily machine and the PowerShell commands here were new. Suits a Basic reader.
- [The Twelve-Factor App: Config](https://12factor.net/config) and [Logs](https://12factor.net/logs). Two short pages on why services take settings from the environment and write logs as a stream. Suits an Intermediate reader.
- [Effective Troubleshooting](https://sre.google/sre-book/effective-troubleshooting/), chapter 12 of Google’s Site Reliability Engineering book, free online. It turns “look before you restart” into a method: triage, examine, diagnose, test and cure. Suits an Intermediate reader.
- [Linux Performance Analysis in 60,000 Milliseconds](https://www.brendangregg.com/Articles/Netflix_Linux_Perf_Analysis_60s.pdf) by Brendan Gregg and the Netflix performance team, as a PDF. Ten commands for the first minute on a slow Linux server, with what to read in each output. Suits an Advanced reader.

## Sources

- [Linux proc documentation](https://github.com/torvalds/linux/blob/master/Documentation/filesystems/proc.rst) describes per-process state and mounts.
- [Python errno reference](https://github.com/python/cpython/blob/3.12/Doc/library/errno.rst) distinguishes storage and network errors, including `ENOSPC` and `EMFILE`.
- [systemctl manual page](https://manpages.debian.org/bookworm/systemd/systemctl.1.en.html) documents `show` and `-p`, and the [systemd D-Bus reference](https://manpages.debian.org/bookworm/systemd/org.freedesktop.systemd1.5.en.html) describes `ExecMainStatus`.
- [ps manual page](https://manpages.debian.org/bookworm/procps/ps.1.en.html) documents `-e`, `-o` and the process state codes.
- [ss manual page](https://manpages.debian.org/bookworm/iproute2/ss.8.en.html) documents the `-l`, `-t` and `-n` options.
- [df manual page](https://manpages.debian.org/bookworm/coreutils/df.1.en.html) documents `-h` and `-i`.
- [proc_pid_fd manual page](https://manpages.debian.org/unstable/manpages/proc_pid_fd.5.en.html) describes the folder with one entry per open file descriptor.
- [Bash manual, Exit Status](https://www.gnu.org/software/bash/manual/html_node/Exit-Status.html) gives the meaning of zero, 127 and 128 plus a signal number.
- [PowerShell automatic variables](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_automatic_variables) defines `$LASTEXITCODE`, and [environment variables](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_environment_variables) documents the `$env:` syntax and inheritance by child processes.
- [Get-NetTCPConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection) documents the `Listen` state and the owning process.
- [Summary of the Amazon Kinesis event in the Northern Virginia region](https://aws.amazon.com/message/11201/) is the public account used in the real case.

---

[Deployment and operations](../../topics/OPS.md) · [Containers and repeatable environments →](../OPS-02/README.md)
