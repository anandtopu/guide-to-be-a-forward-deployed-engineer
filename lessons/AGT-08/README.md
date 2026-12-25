# AGT-08 · Sandboxing generated code

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 8 of 8

**35 minutes** · Intermediate · Builds on [AGT-04](../AGT-04/README.md), [OPS-02](../OPS-02/README.md)

**Goal.** Run a generated script with limits, show what each limit stops and name the threat that needs stronger isolation.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know tool limits and what a container packages. Use Python 3.10+ offline.

## Key idea

Code written by a model is untrusted input that you are about to run. It may be wrong, wasteful or shaped by a hostile document. A **sandbox** is a place to run it where the damage stays small even if the code does the worst thing it can.

Think of a visiting mechanic. A kitchen timer stops them staying all day. It does nothing about the keys on the hook or the open office door. To protect the office you need a separate workshop with its own entrance and nothing valuable inside.

## Scenario

A food bank asks an assistant questions such as “How many pallets do 130 boxes need?” The model writes a short Python script and the server runs it.

Amara, the engineer, notices that scripts run on the same server as the donor database, with the same account. Last week a script with an endless loop kept the server busy all afternoon. She needs to know which problems a few limits will fix and which will remain.

### How it works

Start with four cheap controls around an ordinary **process**, which is one running program.

- **A static check** reads the script first and refuses modules and built-in functions named outside a short list.
- **A time limit** stops a script that runs too long.
- **An output cap** stops a script that prints without end.
- **A clean start** uses an empty temporary folder and no inherited settings, so passwords kept in environment variables are not handed over. A hostile script may still find them elsewhere. Python's `-I` option ignores `PYTHON` environment settings and does not import modules from the working folder. It limits what Python loads by accident, not what the script may do.

These controls are **not a security boundary**, even together. They catch mistakes and do not contain hostile code. The script still runs as your user, on your machine, with the same view of files and the network. It can get around the static check, and a helper process it starts may outlive it. Put real walls around it.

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

Only an allowed script gets a process. The host watches its clock and output, then reports a result or a reason. Stronger layers sit outside the process.

| Layer | What it adds | What can remain |
| --- | --- | --- |
| Container with limits set | Its own files, memory cap, process cap, no network, unprivileged user | It shares the host's **kernel**, the core of the operating system |
| System call filter such as **seccomp** | Blocks chosen requests a program makes to the kernel | Allowed requests still reach the shared kernel |
| **gVisor** | Handles those requests in its own separate kernel program | Some Linux features are missing, so test each program |
| **MicroVM** such as Firecracker | A small virtual machine with its own kernel | More to operate, and the host needs virtualization support |
| Outbound network rules | Limits where code can send data, called **egress** | Any allowed destination can still receive data |

Check the defaults. In Kubernetes, for example, all outbound connections are allowed until a network policy restricts them.

## Worked example

1. **A normal question.** The script divides 130 boxes by 48 per pallet and rounds up. It passes the check and returns 3.
2. **The same script looks around.** Amara planted two harmless extra lines in it. They reach `open` through a property of `print`, which the check does not inspect. The demo token from the host's settings is gone, because the clean start removed it. The fictional donor file, kept outside the script's folder, is read in full.
3. **A loop that never ends.** The check reads names and cannot judge how long code will run. The timer stops it after half a second.
4. **A script that prints forever.** The host reads up to 200 bytes, sees one more and stops it.
5. **A script that names `open` directly.** It is refused and no process starts.

A script gave the right answer, passed every control and still read a donor file. Memory and network access are open too. For those Amara needs a container or stronger isolation, with the donor data kept out of reach.

Other scripts get 60 seconds, so a slow computer should not change the result.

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

## Field case

### The team asks to open the network for one package

A regional fishing cooperative lets members ask questions about their catch records. Generated scripts run in a container with no network, a read-only file system and a copy of one member's data. A new chart request fails because a plotting package is missing. A developer proposes this change.

| Setting | Today | Proposed |
| --- | --- | --- |
| Network | None | Open, so scripts can install packages |
| Data | One member's records, copied in | Same |
| Time limit | 20 seconds | 90 seconds, for downloads |

With an open network, a script that has a member's catch locations can also send them anywhere. It can install a package that nobody has reviewed.

Build the package into the container image instead. Someone chooses the version, records its digest and tests the image. The network stays off and the limit stays at 20 seconds. The cost is a wait whenever a new package is needed.

**A fair need for live data.** Members now want values at today's exchange rate, which comes from a public service. Do you allow that one address?

<details>
<summary>Keep the network off and pass the value in</summary>

Let the trusted host program fetch the rate, check that it is a sensible number and write it to a file beside the catch data. Record the rate and its time with the answer. If a later need truly requires a connection, allow named destinations only.

</details>

## Practice

### 1. Quick check

A script makes a very large list and uses all the server's memory within two seconds. The time limit is ten seconds. Which control in the Python example stops it?

<details>
<summary>Check your reasoning</summary>

None. The script needs no forbidden name, prints nothing and does its damage before the timer. Memory needs its own limit, such as a container memory cap.

</details>

### 2. Test the edges and plan the walls in ten minutes

1. In a scratch copy, submit `print('x' * 199)` and then `print('x' * 300)`. Predict each result. Remember that `print` adds a line ending.
2. Submit `import statistics; print(statistics.mean([2, 4]))`. Explain the result.
3. Write a short run policy for the food bank covering time, memory, files, network, user account and data. Mark what the Python example cannot enforce.

<details>
<summary>Check your work</summary>

On Linux and macOS the first prints 200 bytes and passes. On Windows the line ending takes two bytes, so 201 bytes exceed the cap and it is stopped. The second exceeds the cap everywhere. `statistics` is refused because only `math` is listed. Treat the list as reviewed configuration that the model cannot edit.

The example limits time and output and does not pass on environment variables. It cannot enforce memory, file or network limits. A container can start with options such as `--network none`, `--memory`, `--pids-limit`, `--read-only`, `--cap-drop ALL` and an unprivileged `--user`. Copy in only the rows the question needs, delete the container afterwards and keep the donor database on another machine.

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
   - A. Open the network but shorten the script's time limit.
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

Give the platform team the policy table, the container options and the list of allowed packages with an owner. Ask the customer's security team to approve the isolation level before scripts touch real records.

## Sources

- [gVisor README](https://github.com/google/gvisor/blob/master/README.md) explains the risk of running untrusted code in containers that share one kernel, and how a separate application kernel reduces it. Its [compatibility guide](https://gvisor.dev/docs/user_guide/compatibility/) lists features that are missing.
- [Docker seccomp guide](https://github.com/docker/docs/blob/main/content/manuals/engine/security/seccomp.md) describes the default filter as an allowlist of system calls.
- [Firecracker README](https://github.com/firecracker-microvm/firecracker/blob/main/README.md) describes microVMs that combine hardware virtualization with a small set of devices, and says their security depends on a well configured host.
- [Docker run reference](https://github.com/docker/cli/blob/master/docs/reference/commandline/container_run.md) lists the memory, process, read-only, capability and user options. The [none network driver](https://github.com/docker/docs/blob/main/content/manuals/engine/network/drivers/none.md) covers `--network none`.
- [Kubernetes network policies](https://github.com/kubernetes/website/blob/main/content/en/docs/concepts/services-networking/network-policies.md) states that outbound connections are allowed by default until a policy selects the pod.
- [Python subprocess](https://github.com/python/cpython/blob/main/Doc/library/subprocess.rst) documents stopping a child process, collecting its remaining output and setting its environment. The [command line reference](https://github.com/python/cpython/blob/main/Doc/using/cmdline.rst) defines `-I`.

---

[← Choosing a level of autonomy](../AGT-07/README.md) · [Tools and agents](../../topics/AGT.md) · [Choose another topic →](../../README.md#learn-by-topic)
