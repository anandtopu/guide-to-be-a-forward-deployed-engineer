# OPS-02 · Containers and repeatable environments

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 2 of 10

**50 minutes** · Intermediate · Python 3.10+ · Optional Docker Engine and curl · Builds on [APP-01](../APP-01/README.md), [OPS-01](../OPS-01/README.md)

**Goal.** Build a report container twice from the same base and verify that both copies serve the expected result.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview) · [Go deeper](#go-deeper)

## Before you start

You can finish the core lesson with Python alone. One exercise and the project task build a real container with Docker Engine or Podman. Every person, company and digest here is fictional, apart from the public case and the links under [Go deeper](#go-deeper).

**You should be able to**

- Say what a process, a port, an environment variable and an exit code are, and list the listeners on a machine. [OPS-01](../OPS-01/README.md#how-it-works) teaches all of these.
- Explain why a value kept in a running program disappears on restart while a record in a database file survives. [APP-01](../APP-01/README.md#key-idea) teaches this.
- Run a short Python program from a file. [Using the Python interpreter](https://docs.python.org/3/tutorial/interpreter.html) covers it.
- Optional, for the live build: install Docker by following [Install Docker Engine](https://docs.docker.com/engine/install/). Podman accepts the same commands.

**Words to know** · [Full glossary](../../GLOSSARY.md)

- **Image.** A sealed, read-only package that holds a program and every file it needs to run. New in this lesson.
- **Container.** A process started from an image, with its own private view of files and network ports. New in this lesson.
- **Registry.** A service that stores images so that other machines can download them. New in this lesson.
- **Tag.** A readable label for an image, such as `3.12`. The publisher can move a tag to newer contents at any time. New in this lesson.
- **Digest.** A fingerprint computed from an image’s contents. It names one exact image and cannot be moved. New in this lesson.
- **Volume.** Storage that lives outside a container and can be attached to it, so data survives when the container is replaced. New in this lesson.
- **Process.** A program that is running right now. Taught in [OPS-01](../OPS-01/README.md).
- **Persistence.** Data outliving the program that wrote it. Taught in [APP-01](../APP-01/README.md).

**Ready check**

<details>
<summary>1. A service listens on 127.0.0.1 port 8094. A colleague on another laptop tries to open it. What happens, and which command shows you why?</summary>

The connection fails. `127.0.0.1` is the loopback address, so only programs on the same machine can connect. A listener list shows it: `ss -ltn` on Linux, `lsof -nP -iTCP -sTCP:LISTEN` on macOS or `Get-NetTCPConnection -State Listen` in PowerShell. If that was unfamiliar, reread [part 4 of How it works in OPS-01](../OPS-01/README.md#how-it-works).

</details>

<details>
<summary>2. A service keeps a ticket in a Python variable and another in a database file. The service restarts. Which ticket can a new process still read?</summary>

Only the one in the database file. A variable belongs to the running process and ends with it. A file outlives the process as long as its storage survives. If you missed it, reread the [key idea in APP-01](../APP-01/README.md#key-idea).

</details>

**Pick your path.** New to containers: read in order. Know what an image, a tag and a volume are: start at the [worked example](#worked-example). Experienced: try the [field case](#field-case), the Advanced exercise and [Go deeper](#go-deeper).

## Key idea

An image packages a program together with the files it needs, such as the language runtime and its libraries. A container is a running instance of that image. An image tag is a label that can point to newer contents over time. A digest identifies one specific image version, so recording it makes a later build easier to reproduce.

Imagine two training rooms using the same workbook. Asking for “the latest edition” on separate days can give each room different exercises. Specifying an exact edition keeps the pages aligned, while each room can still choose its own start time.

A container can write files while it runs. Those files go into a thin writable layer that belongs to that one container. Stopping and restarting the same container keeps the layer. Removing the container and starting a replacement loses it. Durable records belong on storage that survives replacement.

An image is only one of five inputs that decide what a container does.

| Input | Example in this lesson | Who can change it |
| --- | --- | --- |
| The image | A Python base plus `report.py`, named by digest | Whoever builds or publishes it |
| The startup command | Generate the report, then serve it | The image, or the person who starts the container |
| Configuration | `REPORT_PORT=8094` | The person who starts the container |
| Attached storage | A volume mounted at a directory | The person who starts the container |
| Published ports | Host port 8094 on the loopback address | The person who starts the container |

Keep all five in your reproduction notes. Two identical images can behave differently when any of the other four change.

A customer cares because “it works on my machine” wastes days. A site that cannot reproduce a result cannot trust a fix either. When two sites can state the same five inputs and get the same output, a difference between them becomes something you can find by comparing two short lists.

## Scenario

Brindlecote Repairs has a small script that counts open jobs in a queue. Tomasz, the day operator, runs it on his laptop and gets `open=2`. Dana, who leads the night shift, runs the same file on hers and gets a syntax error. Her laptop has an older Python.

Tomasz asks you for a tiny queue report that behaves identically on both laptops. You will package a static report in a disposable container. Keep its listening port configurable and avoid administrator privileges. Use only fictional data and a local test environment. You succeed when two fresh builds from the same base both return `open=2` over HTTP.

### How it works

#### 1. A program is more than its code

`report.py` is 9 lines. To run it, a laptop also needs a Python interpreter of a suitable version, the libraries that interpreter ships with and an operating system underneath. Dana’s laptop has the same 9 lines and a different everything else.

You could write Dana a list of things to install. The list goes stale, and the next laptop differs in a new way. A container takes the other route. You ship the program and its surroundings as one package.

#### 2. An image is a sealed package

An **image** is that package. It is a read-only bundle of files plus a note of the command to run. Images are built in **layers**. Each layer adds or changes some files on top of the one below, like transparent sheets stacked on a projector. A Python image starts with a layer of basic operating system files and adds a layer with the Python interpreter. Your build adds one more layer that holds `report.py`.

Once an image is built it never changes. A changed program means a new image.

Images are stored in a **registry**, a service that other machines download from. Docker Hub is the best-known public one, and many companies run a private one. Downloading an image is called a **pull**.

#### 3. A container is a process started from an image

A **container** is a process, in the sense you met in OPS-01, that the operating system starts from an image and fences in. The process sees the image’s files as its whole disk. It has its own set of network ports and its own list of processes. It cannot see the laptop’s other files unless you attach them.

A container is not a small computer. It shares the kernel, the core of the operating system, with the machine it runs on. That is the difference from a virtual machine.

| | Virtual machine | Container |
| --- | --- | --- |
| What it is | A pretend computer that boots a complete operating system of its own | A process on the host with a private view of files, ports and processes |
| Kernel | Its own | The host’s, shared with every other container |
| Start time | As long as an operating system takes to boot | About a second, because nothing boots |
| What you ship | A disk image of a whole system | An image with the program and the files it needs |

One image can start many containers. Each is a separate process with a separate writable layer, and none of them alters the image.

#### 4. A tag is a label and a digest is a fingerprint

An image name such as `python:3.12-slim-bookworm` ends in a **tag**. A tag is a label that the publisher attaches to an image, and the publisher can move it. Publishers usually rebuild an image when fixes arrive and move the tag to the new build. That is useful, and it means the same name can give you different contents next week.

A **digest** is a fingerprint. A tool computes it by running the image’s contents through a hash function, which turns any amount of data into a short fixed-length code. Change one byte anywhere in the image and the digest changes. A digest looks like `sha256:` followed by 64 characters. You can pull by digest with a name such as `python@sha256:...`, and you always get the same image.

```mermaid
sequenceDiagram
    participant A as Laptop A
    participant R as Registry
    participant P as Publisher
    participant B as Laptop B
    A->>R: Pull tag 3.12-slim-bookworm on Monday
    R-->>A: Image with digest ending 4f1a
    P->>R: Push a rebuilt image under the same tag
    B->>R: Pull tag 3.12-slim-bookworm on Friday
    R-->>B: Image with digest ending 9c2e
```

The diagram shows laptop A pulling a tag on Monday and receiving an image whose digest ends in 4f1a. The publisher then pushes a rebuilt image under the same tag. Laptop B pulls the same tag on Friday and receives a different image, whose digest ends in 9c2e. Nobody made a mistake, and the two laptops no longer match.

#### 5. A container writes to its own layer, and a volume outlives it

The image is read-only, so a running container needs somewhere to write. It gets a thin **writable layer** of its own on top of the image’s layers. The life of that layer follows the life of the container.

```mermaid
stateDiagram-v2
    [*] --> Created: create from image
    Created --> Running: start
    Running --> Exited: process ends
    Exited --> Running: start again
    Exited --> Removed: remove
    Removed --> [*]
```

The diagram shows a container being created from an image, started, and ending in Exited when its process ends. From Exited it can be started again, and its writable layer is still there. Once it is removed, the writable layer is deleted with it. A new container from the same image starts with an empty writable layer.

A **volume** is storage that lives outside any container. You attach, or **mount**, it at a directory when you start the container. Whatever the process writes under that directory lands in the volume. Replace the container, attach the same volume to the new one and the data is still there. This is the persistence test from APP-01, applied one level up.

A mount has one surprising effect. If you mount a volume that already holds files over a directory that the image also fills, the process sees only the volume’s files. The image’s files at that directory are hidden. The field case below turns on this.

#### 6. A port inside is not a port outside

A container has its own ports. A server listening on port 8094 inside a container cannot be reached from the laptop until you **publish** the port. Publishing maps a port on the laptop, called the **host**, to a port in the container. Docker writes the mapping as host address, host port and container port, in that order.

`-p 127.0.0.1:8080:80` means that connections to port 8080 on the host’s loopback address go to port 80 in the container. Leave the address out and Docker publishes the port on every network address of the host, where other machines can reach it.

#### 7. The process should not run as the administrator

By default the process in a container runs as **root**, the administrator account. If the program has a flaw, an attacker starts with more power than the program ever needed. A build file can name an ordinary numbered user, and the process then runs as that user. A report generator has no need to be an administrator.

#### 8. A build file is a recipe for an image

Docker reads a text file called a **Dockerfile** and runs it top to bottom to produce an image. Here is the smallest useful one. The Dockerfile for this lesson’s report is in the second exercise, where you read it yourself.

| Line | What it does |
| --- | --- |
| `FROM python:3.12-slim-bookworm` | Starts from an existing image, called the base |
| `COPY hello.py .` | Adds a layer that contains your file |
| `CMD ["python", "hello.py"]` | Records the command a container runs when it starts |

Building and starting are separate moments, and different things are fixed at each.

```mermaid
flowchart TD
    A[Report script plus pinned Python image] --> B[Build image]
    B --> C[Start with configured port]
    C --> D[Generate report as unprivileged user]
    D --> E[Verify report with HTTP GET]
```

The diagram shows the report script and a pinned Python image going into a build, which produces an image. The image is started with a port chosen at that moment. The container generates the report as an unprivileged user and serves it, and an HTTP GET verifies the result.

The image makes the program readable by the unprivileged user even when the original file was private. The container runs it with the chosen port, writes one report under its temporary directory and serves that directory. Rebuilding checks the packaging. A request checks the actual result.

> [!NOTE]
> “Repeatable” here means the same base, the same inputs and the same checked output. It does not promise that two builds are identical byte for byte. Build steps that fetch packages or record the time can still differ.

## Worked example

Work through four short traces. You can follow all of them without Docker.

1. **Trace the report.** The queue holds `open`, `closed`, `open`. All three values are recognized. Count the first and third entries to get `open=2`. This is the exact report the container should serve later. A queue containing only `waiting` produces `invalid state`, because treating an unfamiliar status as closed could hide work.

2. **Trace a tag across one week.** Predict what Dana’s laptop gets on Friday. The digests are fictional and shortened.

   | Day | Who | What they ask for | What they get |
   | --- | --- | --- | --- |
   | Monday | Tomasz | The tag `3.12-slim-bookworm` | The image with digest `sha256:4f1a…` |
   | Thursday | The publisher | Moves the tag to a rebuilt image | The tag now points to `sha256:9c2e…` |
   | Friday | Dana | The tag `3.12-slim-bookworm` | The image with digest `sha256:9c2e…` |
   | Friday | Dana | The digest `sha256:4f1a…` | The same image Tomasz got on Monday |

   Dana’s first pull gives her a different base from Tomasz’s. Her second pull matches his, because Tomasz sent her the digest and she asked for it by that name.

3. **Trace the writable layer.** The container’s startup command writes the report to `/tmp/view/count.txt`. Suppose Tomasz also opens a shell in the running container and saves a file named `notes.txt`.

   | Step | What happens | `count.txt` | `notes.txt` |
   | --- | --- | --- | --- |
   | 1 | Container 1 starts | Written by the startup command | Saved by hand |
   | 2 | Container 1 is stopped and started again | Still there, then written again | Still there |
   | 3 | Container 1 is removed and container 2 starts from the same image | Written by the startup command | Gone |

   The report survives replacement because the startup command creates it every time. The notes do not, because they existed only in container 1’s writable layer. Anything you need after a replacement must come from the image, the startup command or a volume.

4. **Trace one request.** The container’s server listens on port 8094, and the port is published as `127.0.0.1:8094:8094`. A request to `http://127.0.0.1:8094/count.txt` on the laptop arrives at the host’s loopback address on port 8094. Docker passes it to port 8094 in the container. The server finds `count.txt` in the directory it serves and returns `open=2`. Another laptop on the same network cannot connect, because the port was published on the loopback address only.

The program below is the report itself. Create an empty scratch directory. Save the block as `report.py` and run `python3 report.py` there. This offline check uses only the standard library.

### The new Python in this example

[ENG-02](../ENG-02/README.md) explains functions, lists and `assert`. These are the additions.

| Code | What it means |
| --- | --- |
| `{"open", "closed"}` | A **set**, a collection that holds each value once. `s not in {...}` is true when `s` is not one of them |
| `any(... for s in states)` | Run the test on each item. The result is true when at least one passes, and false for an empty list |
| `states.count('open')` | How many times `'open'` appears in the list |
| `f"open={...}"` | An **f-string**. Python replaces the part in braces with its value |

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-02`.

<!-- run-example -->
```python
def pending(states):
    if any(s not in {"open", "closed"} for s in states):
        return "invalid state"
    return f"open={states.count('open')}"

assert pending([]) == "open=0"
assert pending(["waiting"]) == "invalid state"
assert pending(["open", "closed"]) == "open=1"
print(pending(["open", "closed", "open"]))
```
```text
open=2
```

</details>

### Common mistakes

| Mistake | What happens | Do this instead |
| --- | --- | --- |
| Building from a bare tag when the result must be repeatable | Two builds a week apart use different bases and nobody notices until they behave differently | Record the digest the tag resolved to, and build from that digest. Update it on purpose |
| Saving records inside the container | The records vanish the first time the container is replaced | Write durable data to a volume or a database outside the container |
| Mounting a volume over a directory that the image fills | Old files in the volume hide the new release’s files | Package release files at a path that nothing is mounted over. Mount only data |
| Publishing a port with no address | A lab server becomes reachable from every machine on the network | Publish on `127.0.0.1` for a local test |
| Treating a successful build as proof | The image exists while the report is wrong or unreachable | Start it fresh twice and compare the real response with the expected one |

## Field case

### Both sites run the same image but print different labels

A retailer rolls out a container that includes a revised returns address. A new warehouse prints the correct address. An older warehouse still prints the old one. Both report the same image digest. Rebuilding the image cannot explain this difference.

The container loads `/app/templates/return.txt`. Compare the **runtime mounts**, the storage directories attached when a container starts.

| Warehouse | Image file | Storage mounted at /app/templates | Effective file |
| --- | --- | --- | --- |
| New | Revision 7 | None | Revision 7 |
| Existing | Revision 7 | Reused volume with revision 5 | Revision 5 |

Mounting an existing nonempty volume over a directory hides the image’s files there. Replacing the container can leave that volume untouched. In a disposable test, start one copy without the mount and another with a synthetic revision 5 volume. Compare the loaded template revision at startup and print one sample from each.

If the template is part of each release, package it at a dedicated image path. Mount only writable job data elsewhere. Preserve the existing volume until its contents and owner are known.

**Change the requirement.** Each branch now needs a locally approved address. What would you record alongside the image digest?

<details>
<summary>Plan a reproducible branch rollout</summary>

Treat the address as versioned configuration. Record the approved branch configuration revision and expected sample output with the image digest. Test both the new pair and the rollback pair. Reverting the image alone could leave an incompatible address format.

</details>

## Practice

### 1. Basic · Compare two builds a week apart

Two laptops build the same Dockerfile a week apart. Is the base image guaranteed to be identical if they use only a tag?

<details>
<summary>Check your reasoning</summary>

No. A registry can update the image associated with a tag. Share the resolved digest so both builds use the same base for the same platform.

</details>

### 2. Intermediate · Build the report twice from one base

Compare two clean builds in twenty minutes, or trace the steps on paper without Docker.

1. Save the Dockerfile shown below beside `report.py`. Identify the user ID and directory the container will serve.
2. Use the Bash commands below to resolve the base image and start the first build. Record the value of `BASE` and keep the terminal open.
3. Check the response from another terminal, stop the container, then repeat with the same base. Compare the two bodies.

For the live exercise you need Docker Engine or Podman, registry access, curl, and Bash or PowerShell. The simple HTTP server is for the lab only. The configured user ID and the contents under `/tmp/view` belong to the container.

The table in [How it works](#how-it-works) covers `FROM`, `COPY` and `CMD`. These pieces are new.

| Piece | What it does |
| --- | --- |
| `ARG BASE` and `FROM ${BASE}` | Take a value when the build starts and use it as the base image |
| `WORKDIR /app` | Work in this folder inside the image, and create it if needed |
| `--chmod=0444` | Make the copied file readable by everyone and writable by nobody |
| `USER 10001:10001` | Run as this user number and group number |
| `sh -c "..."` | Start a shell and have it run the text in quotes |
| `a && b` | Run `b` only if `a` succeeded |
| `mkdir -p` and `> file` | Create a folder with any missing parents. Write a command’s output to a file |
| `exec` | Replace the shell with the web server, so that the server receives the stop signal |
| `$REPORT_PORT` and `\"` | The value of that environment variable. The backslash keeps a quote mark inside the quoted text |

```dockerfile
ARG BASE
FROM ${BASE}
WORKDIR /app
COPY --chmod=0444 report.py .
USER 10001:10001
CMD ["sh", "-c", "mkdir -p /tmp/view && python report.py > /tmp/view/count.txt && exec python -m http.server \"$REPORT_PORT\" --directory /tmp/view"]
```

Run these commands in the scratch directory. Confirm local port 8094 is free and the local image tag `queue-lab` is unused, or choose your own tag in both commands. The first pull needs network access. Use `echo "$BASE"` after the second command to see the pinned reference.

The commands use these pieces.

| Piece | What it does |
| --- | --- |
| `BASE=$(...)` | Run the commands in the parentheses and store what they print in `BASE` |
| `docker image inspect NAME` | Print the details of an image as JSON |
| `python3 -c '...'` | Run the short program in quotes. This one reads the JSON and prints the image’s digest reference |
| `--no-cache` and `-t queue-lab` | Build every layer again. Tag the result `queue-lab` |
| `--build-arg BASE="$BASE"` | Hand the stored reference to the `ARG BASE` line in the Dockerfile |
| `--rm`, `-e` and `-p` | Remove the container when it stops, set an environment variable, publish a port |

```sh
docker pull python:3.12-slim-bookworm
BASE=$(docker image inspect python:3.12-slim-bookworm | python3 -c 'import json, sys; print(json.load(sys.stdin)[0]["RepoDigests"][0])')
docker build --no-cache --build-arg BASE="$BASE" -t queue-lab .
docker run --rm -e REPORT_PORT=8094 -p 127.0.0.1:8094:8094 queue-lab
```

In Windows PowerShell, the first, third and fourth lines work as they are. Replace the second line with this one.

```powershell
$BASE = (docker image inspect python:3.12-slim-bookworm | ConvertFrom-Json)[0].RepoDigests[0]
```

In a second terminal run `curl -fsS http://127.0.0.1:8094/count.txt`. In PowerShell type `curl.exe` instead of `curl`. Stop your container with Ctrl+C. Repeat the build and run lines with the same `BASE`. Offline, trace which directory and port the commands expose.

<details>
<summary>Check the result</summary>

Both requests should return `open=2`. If a connection fails after changing the internal port, match the last mapping number to `REPORT_PORT`. A 404 instead means the server answered. Check the filename and served directory.

For the paper version, `USER 10001:10001` selects a non-root user and group. The process serves `/tmp/view/count.txt` through container port 8094. The host address restricts the published port to loopback.

</details>

### 3. Advanced · Model a container’s view of its files and explain two sites that disagree

Allow 45 to 60 minutes. Use only the Python standard library. No container tool is needed.

On a real project the hard question is rarely “how do I build it”. It is “why does site B behave differently from site A when both say they run the same thing”. You will build a small model of how a container sees files, then use it to answer that question for three sites. The model follows two rules from Docker’s documentation: a volume that already holds files hides the image’s files at its directory, and a new empty volume is first filled with the image’s files from that directory.

Start from this data. A layer is a dictionary from a path to that file’s contents. Later layers win.

```python
TEMPLATE = "/app/templates/return.txt"
FOOTER = "/app/templates/footer.txt"
release_7 = [{"/app/report.py": "report v3", TEMPLATE: "revision 7"},
             {FOOTER: "footer v1"}]
release_8 = [{"/app/report.py": "report v3", TEMPLATE: "revision 8"},
             {FOOTER: "footer v1"}]
old_volume = {"/return.txt": "revision 5"}
```

Build these five parts.

1. **Digest and tag.** Write `digest(layers)`. Turn the layers into text with `json.dumps(layers, sort_keys=True)`, hash the text with SHA-256 and return `sha256:` plus the first 12 characters. Print the digests of both releases. Keep a dictionary named `tags`, point `labels:stable` at release 7, then move it to release 8.
2. **The file view.** Write a `Container` class that takes layers and a dictionary of mounts, from a directory to a volume. A volume is a plain dictionary that you create outside the container, so it outlives the container. `read(path)` looks in a mounted volume first when the path is under a mounted directory, then in the writable layer, then in the image layers. `write(path, content)` writes to the volume when the path is under a mount and to the writable layer otherwise. Apply the two rules above.
3. **Two sites.** Start release 7 at a new site with no mounts, and at an old site with `old_volume` mounted at `/app/templates`. Print what each site reads for the template and the footer.
4. **A second release.** At a third site, start release 7 with a new empty volume at `/app/templates`. Then replace the container with release 8 and attach the same volume. Print the template after each start.
5. **Replacement.** Start a container with an empty volume at `/data`. Write `/tmp/view/count.txt` and `/data/jobs/1.json`. Replace the container, attach the same volume and print what the new container reads at both paths.

Hand in the program, its output and two sentences: which input differs between the new site and the old site, and what you would change so the third site prints revision 8.

<details>
<summary>Compare with a worked solution</summary>

This solution was run with Python 3.12.

It uses a few more pieces of Python.

| Code | What it means |
| --- | --- |
| `json.dumps(layers, sort_keys=True).encode()` | Write the data as text with its keys in a fixed order, then turn the text into bytes |
| `hashlib.sha256(blob).hexdigest()[:12]` | The SHA-256 fingerprint as text, cut to its first 12 characters |
| `class Container:` | A **class** is a pattern for objects that keep their own data. `Container(release_7)` makes one |
| `def __init__(self, layers, mounts=None):` | Runs when an object is made. `self` is that object, and `self.layers` is a value it keeps. `mounts` may be left out |
| `mounts or {}` | `mounts`, or an empty dictionary when none was given |
| `for path, content in files.items():` | Loop over a dictionary, taking each key with its value |
| `merged.update(layer)` | Copy every entry of `layer` into `merged`, replacing entries with the same key |
| `path.startswith(directory + "/")` | True when the text begins that way |
| `path[len(directory):]` | The rest of the path, after the directory name |
| `sorted(self.mounts, key=len, reverse=True)` | The directories with the longest name first, so the most specific mount is checked first |

```python
"""A model of how a container sees files. All data is fictional."""
import hashlib
import json


def digest(layers):
    """Content address: the same layers always give the same digest."""
    blob = json.dumps(layers, sort_keys=True).encode()
    return "sha256:" + hashlib.sha256(blob).hexdigest()[:12]


class Container:
    def __init__(self, layers, mounts=None):
        self.layers = layers          # read-only, oldest first
        self.writable = {}            # private to this container
        self.mounts = mounts or {}    # directory -> volume that outlives us
        for directory, volume in self.mounts.items():
            if not volume:            # a new empty volume is filled from the image
                for path, content in self.image_files().items():
                    if path.startswith(directory + "/"):
                        volume[path[len(directory):]] = content

    def image_files(self):
        merged = {}
        for layer in self.layers:
            merged.update(layer)      # a later layer wins
        return merged

    def mount_for(self, path):
        for directory in sorted(self.mounts, key=len, reverse=True):
            if path.startswith(directory + "/"):
                return self.mounts[directory], path[len(directory):]
        return None, path

    def read(self, path):
        volume, inner = self.mount_for(path)
        if volume is not None:        # a mount hides the image at that directory
            if inner in volume:
                return volume[inner]
            raise FileNotFoundError(path)
        if path in self.writable:
            return self.writable[path]
        files = self.image_files()
        if path in files:
            return files[path]
        raise FileNotFoundError(path)

    def write(self, path, content):
        volume, inner = self.mount_for(path)
        if volume is not None:
            volume[inner] = content
        else:
            self.writable[path] = content


def view(container, path):
    try:
        return container.read(path)
    except FileNotFoundError:
        return "MISSING"


TEMPLATE = "/app/templates/return.txt"
FOOTER = "/app/templates/footer.txt"
release_7 = [{"/app/report.py": "report v3", TEMPLATE: "revision 7"},
             {FOOTER: "footer v1"}]
release_8 = [{"/app/report.py": "report v3", TEMPLATE: "revision 8"},
             {FOOTER: "footer v1"}]

# 1. A digest follows the content. A tag is a pointer that can move.
tags = {"labels:stable": digest(release_7)}
print("release 7", digest(release_7), "| release 8", digest(release_8))
tags["labels:stable"] = digest(release_8)
print("labels:stable now points to", tags["labels:stable"])

# 2 and 3. Two sites run the same image. One reuses an old volume.
old_volume = {"/return.txt": "revision 5"}
new_site = Container(release_7)
old_site = Container(release_7, {"/app/templates": old_volume})
print("same digest:", digest(new_site.layers) == digest(old_site.layers))
print("new site:", view(new_site, TEMPLATE), "|", view(new_site, FOOTER))
print("old site:", view(old_site, TEMPLATE), "|", view(old_site, FOOTER))

# 4. A third site starts release 7 with a new empty volume, then upgrades.
fresh_volume = {}
third = Container(release_7, {"/app/templates": fresh_volume})
print("third site on release 7:", view(third, TEMPLATE))
third = Container(release_8, {"/app/templates": fresh_volume})
print("third site on release 8:", view(third, TEMPLATE))

# 5. What survives when a container is replaced?
jobs = {}
first = Container(release_8, {"/data": jobs})
first.write("/tmp/view/count.txt", "open=2")
first.write("/data/jobs/1.json", "label printed")
second = Container(release_8, {"/data": jobs})
print("after replacement:", view(second, "/tmp/view/count.txt"), "|",
      view(second, "/data/jobs/1.json"))

assert view(old_site, TEMPLATE) == "revision 5" and view(old_site, FOOTER) == "MISSING"
assert view(third, TEMPLATE) == "revision 7"
assert view(second, "/tmp/view/count.txt") == "MISSING"
```

```text
release 7 sha256:06195a8ca8ee | release 8 sha256:ad7d48b4d16a
labels:stable now points to sha256:ad7d48b4d16a
same digest: True
new site: revision 7 | footer v1
old site: revision 5 | MISSING
third site on release 7: revision 7
third site on release 8: revision 7
after replacement: MISSING | label printed
```

A correct result has these features.

- **Digests.** The two releases differ by one character in one file, and their digests look unrelated. If you used the same data and the same `json.dumps` call, your digests equal the ones above. The tag ends up pointing at release 8 without either image changing.
- **Old site.** It reads revision 5 and cannot see the footer at all. The mount hides everything the image put in that directory, including files the volume has no copy of. A missing footer is often the first symptom a customer reports.
- **Third site.** It prints revision 7 on both releases. The first start filled the empty volume with revision 7. The second start found a volume that already held files, so release 8’s template was hidden. This is the field case arriving one release late, and it passes every test on day one.
- **Replacement.** `count.txt` is missing and the job record survives. The first lived in a writable layer and the second in a volume.
- **Your two sentences.** The new and old sites have the same image and different mounts. To make the third site print revision 8, stop mounting anything over `/app/templates` and mount the volume at a data-only path such as `/data`.

A reviewer would also ask what the model leaves out. Real layers can delete files. A real digest is computed over a manifest that lists each layer’s own digest. Real volumes have owners and permissions, and a process that runs as an ordinary user may be unable to write to one.

</details>

## Quiz

1. Two sites use the same image digest. One mounts an older populated volume over the packaged template directory. Which template will the process see at that path?
   - A. The mounted volume’s template
   - B. The newest template by modification date
   - C. The image’s template because its digest matches

2. The server listens on 8094 inside the container. Which mapping exposes it only on the host’s loopback port 9000?
   - A. `127.0.0.1:8094:9000`
   - B. `0.0.0.0:9000:8094`
   - C. `127.0.0.1:9000:8094`

3. What best shows that a packaged report works after a fresh start?
   - A. A successful image build
   - B. An open port
   - C. Two fresh starts that both return the expected report over HTTP

<details>
<summary>Answers and explanations</summary>

1. **A** — The mount hides the image directory there. Check the actual files visible to the process before rebuilding.
2. **C** — Docker takes host address, host port and container port in that order.
3. **C** — An actual response checks the generated file, HTTP server and port mapping together.

</details>

## Interview

**Two minutes.** A customer says a report works on one laptop and fails on another. After the first download, both laptops must work without network access. Explain how you would package the report and prove that the two copies match. Give one point for each item.

- Digest pinning: both builds start from the same base image, named by digest.
- Runtime configuration: the port is chosen at start and stays out of the image.
- A non-root user: the process runs without administrator rights.
- A content check: the served report is compared with the expected text after a fresh start.

## Handoff

Share the digest and measured response. Tell Tomasz what you checked in terms he can repeat: “Both laptops built from the base with this digest, and both returned `open=2` after a fresh start.” Give him the five inputs as a short list so that Dana can match them.

State the limit. Offline inspection alone leaves container behavior unverified, so a laptop where nobody ran the request is still unknown. The built-in web server is for the lab and should not face a network. Tomasz owns the list of inputs. You own updating the pinned digest when the base image receives security fixes, and repeating both checks when you do.

## Go deeper

Optional. About 15 minutes to read. The project task adds 60 to 90 minutes.

### In the field

**The tools share one image format.** The Open Container Initiative publishes the specification for images, so an image built by one tool runs under another.

| Tool | What it is | Status checked on 25 December 2026 |
| --- | --- | --- |
| Docker Engine | The original engine and command line for Linux | Open source |
| Docker Desktop | A desktop application for Windows, macOS and Linux that includes Docker Engine | Free for personal use, education, non-commercial open source and small businesses with fewer than 250 employees and less than 10 million US dollars in annual revenue. Larger organizations and government entities need a paid subscription |
| Podman | An engine with a Docker-compatible command line and no background manager process | Open source |
| Kubernetes | A system that runs containers across many machines | Covered in [OPS-08](../OPS-08/README.md) |

**Registries are part of the supply chain.** Teams pull public base images from Docker Hub and push their own images to a private registry, such as GitHub Container Registry, Amazon ECR, Azure Container Registry or Google Artifact Registry. Many keep their own copy of every base image they depend on, so a build still works when a public image is moved or withdrawn.

**Pinning creates a duty to update.** A pinned digest stops surprises and also stops security fixes. Docker’s build guidance suggests letting a tool such as GitHub Dependabot open a change request whenever the base image has a newer digest. You review it, the tests run, and the pin moves on purpose with a record of when.

**One tag can cover several kinds of processor.** The official Python images are published for several processor types under the same tag. A laptop with an Intel processor and a laptop with an Apple processor that pull the same name receive different builds. Compare digests for the same platform, as the first exercise’s answer says.

**Team habits that prevent surprises.**

- Build an image once and move that same image through testing to production. [OPS-04](../OPS-04/README.md) builds on this.
- Keep configuration and secrets out of the image. Pass them at start. A value baked into a layer stays readable in the image even if a later layer deletes it.
- Write logs to standard output, where the engine collects them, and durable data to a volume.
- Write down all five inputs for every environment, including mounts.

**Where this lesson’s version breaks.** One container on one laptop hides the hard parts. Real services need several containers that find each other, storage that follows a container to another machine and a way to replace containers without dropping requests. A volume owned by the administrator account cannot be written by a process that runs as an ordinary user, and that failure looks like the storage fault in [OPS-01](../OPS-01/README.md).

### A real case

Trivy is a widely used open-source security scanner from Aqua Security, distributed as a program and as a container image. In March 2026 an attacker used stolen credentials to publish malicious versions of it. The project’s [security advisory](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23) and Docker’s [account for Docker Hub users](https://www.docker.com/blog/trivy-supply-chain-compromise-what-docker-hub-users-should-know/) give the details.

On 19 March the attacker published a malicious release, version 0.69.4, and it reached Docker Hub under both the `0.69.4` tag and the `latest` tag. The attacker also moved 76 of the 77 version tags of a companion project, trivy-action, to malicious code. On 22 March the attacker pushed two more malicious images, `0.69.5` and `0.69.6`, straight to Docker Hub. The malicious code searched the machines it ran on for passwords, keys and tokens and sent them out. Docker reports that `latest` was pointed at malicious content more than once, including after the first clean-up.

Anyone who pulled and ran one of those tags during the exposure window ran the attacker’s code without changing a single line of their own configuration. The advisory lists images referenced by digest as not affected. Docker’s account says tags, including `latest`, are movable pointers that anyone with push access can overwrite, and it recommends pinning by digest in pipelines and production.

Docker adds a limit worth remembering. A digest guarantees the same bytes every time. It does not tell you who built those bytes. Take three things from the case. The tag in this lesson’s sequence diagram can be moved by an attacker as easily as by a publisher. A recorded digest turns “which image did we run” from a guess into a fact you can check against a published list. And pinning is one control among several, alongside signed images and keeping your own copies.

### Project task

Package the practice service from [OPS-01](../OPS-01/README.md#practice) as a container and operate it. Allow 60 to 90 minutes. You need Docker Engine or Podman, and one download of a Python base image. Where a command says `docker`, Podman accepts the same words. The result prepares you for [CAP-04](../CAP-04/README.md), where a customer runs your release on their own machines.

Before you start, change one line of `dispatch_lab.py` so that the listening address comes from an environment variable named `HOST`, with `127.0.0.1` as the default. Inside a container, loopback means the container itself, so the service must listen on `0.0.0.0` there for a published port to reach it.

1. **Build the basic version.** Write a Dockerfile that starts from a Python base image, copies `dispatch_lab.py`, switches to user `10001` and starts the service. Build it. Run it with `-e REGION=north -e HOST=0.0.0.0 -e DATA_DIR=/tmp/lab-data` and a port published on the host’s loopback address only. The ordinary user cannot create folders under `/app`, which is why the data directory moves to `/tmp`.
   *Acceptance check:* your `probe.py` from OPS-01 passes all four stages against the container. `docker ps` shows the port mapping beginning with `127.0.0.1`. `docker exec NAME id -u` prints `10001`.
2. **Extend it with storage that survives.** Send one job with the probe and note its ID. Remove the container with `docker rm -f NAME`, start a new one from the same image and request that job. Then add `RUN mkdir /data && chown 10001:10001 /data` before the `USER` line, rebuild, create a volume with `docker volume create dispatch-data` and run with `-v dispatch-data:/data -e DATA_DIR=/data`. Repeat the test.
   *Acceptance check:* without the volume, the job returns status 404 after the replacement. With the volume, it returns 200. If a write fails with a permission error in `docker logs NAME`, the volume’s directory belongs to the administrator account. Check that the `chown` line comes before `USER`, remove the volume with `docker volume rm dispatch-data` and try again.
3. **Harden it.** Resolve the base image’s digest as in the second exercise and build from the digest. Start the container with `--read-only` as well as the volume, so the data directory is the only place it can write. Write reproduction notes that list the five inputs from this lesson with their real values, and give them to a friend or to yourself on another machine.
   *Acceptance check:* the probe still passes with `--read-only`. A second clean build from the same digest passes the same probe. Someone who has only your notes can start the service and get the same four passing stages.

### Keep learning

- [What is a container?](https://docs.docker.com/learn/content/what-is-a-container/) from Docker Learn. A twelve-minute interactive introduction to containers, images, virtual machines, registries and tags, with simulated terminals. Suits a Basic reader.
- [Building best practices](https://docs.docker.com/build/building/best-practices/) in the Docker documentation. Read “Pin base image versions” and the section on `USER`. It is the source for this lesson’s advice. Suits an Intermediate reader.
- [How containers work: overlayfs](https://jvns.ca/blog/2019/11/18/how-containers-work--overlayfs/) by Julia Evans. A short post with commands you can run on Linux to build the read-only and writable layers by hand. Suits an Intermediate reader.
- [containers-from-scratch](https://github.com/lizrice/containers-from-scratch) by Liz Rice. A container written in a few lines of Go, with a link to her DockerCon 2017 talk about it. It shows that a container is an ordinary process. It needs Linux and administrator rights. Suits an Advanced reader.
- [OCI Image Format Specification](https://github.com/opencontainers/image-spec/blob/main/spec.md). The standard that defines layers, manifests and digests. Read the overview and the descriptor section. Suits an Advanced reader.

## Sources

- [Docker build guidance](https://github.com/docker/docs/blob/main/content/manuals/build/building/best-practices.md) covers digests, clean builds and non-root users.
- [Docker port publishing](https://github.com/docker/docs/blob/main/content/manuals/engine/network/port-publishing.md) describes host and container port mapping.
- [CPython HTTP server](https://github.com/python/cpython/blob/3.12/Doc/library/http.server.rst) documents serving a directory and security limits.
- [Docker volumes](https://github.com/docker/docs/blob/main/content/manuals/engine/storage/volumes.md) describes existing files hidden by a mount and the different behavior of a new empty volume.
- [Docker storage overview](https://github.com/docker/docs/blob/main/content/manuals/engine/storage/_index.md) describes the writable container layer and what happens to it when a container is destroyed.
- [What is a container?](https://docs.docker.com/learn/content/what-is-a-container/) supports the comparison with virtual machines and the registry, repository and tag terms.
- [OCI content descriptors](https://github.com/opencontainers/image-spec/blob/main/descriptor.md) defines a digest as a content identifier.
- [Docker Desktop license agreement](https://docs.docker.com/subscription/desktop-license/) states who may use Docker Desktop without a paid subscription. The [Docker Engine 29 release notes](https://docs.docker.com/engine/release-notes/29/) and the [Podman releases page](https://github.com/podman-container-tools/podman/releases) list current versions.
- [Trivy security advisory GHSA-69fq-xp46-6x23](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23) and [Docker’s account of the Trivy compromise](https://www.docker.com/blog/trivy-supply-chain-compromise-what-docker-hub-users-should-know/) are the public record used in the real case.

---

[← Linux processes and runtime diagnosis](../OPS-01/README.md) · [Deployment and operations](../../topics/OPS.md) · [Cloud, private networks and infrastructure as code →](../OPS-03/README.md)
