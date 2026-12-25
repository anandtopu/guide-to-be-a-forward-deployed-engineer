# OPS-01 · Linux processes and runtime diagnosis

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 1 of 10

**25 minutes** · Intermediate · Python 3.10+ · Builds on [ENG-01](../ENG-01/README.md), [SYS-03](../SYS-03/README.md)

**Goal.** Separate a startup failure, a wrong port and a storage problem before choosing a repair.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

A service needs a running program, a reachable entry point and working dependencies. A listener is a program waiting for connections on a particular address and port. The port number tells the system which service should receive a connection.

A shop can have its lights on, its door open and a card reader that refuses every sale. Each observation answers a different question. A successful test purchase tells you more than the lights alone.

Treat health as a sequence of increasingly strong claims. A supervisor can report a running process while the program is still starting. A listening socket can accept connections while a required database is unavailable. A representative read may work while writes fail on a full disk. Start with the failed customer action and narrow it to the first step whose result differs from a healthy instance.

## Scenario

The dispatch team reports that a local service no longer responds. A supervisor proposes restarting every worker. First establish whether the program started, whether it is listening on the expected port and whether it can finish a write.

### Locate the failing stage

A Linux **process** is a running instance of a program. It can exit before opening a socket or continue running while unable to store data. A listening port alone cannot prove that dispatch works.

```mermaid
flowchart TD
    A{Process running?} -->|No| B[Check exit and startup logs]
    A -->|Yes| C{Expected listener?}
    C -->|No| D[Compare port and bind address]
    C -->|Yes| E[Check a representative operation]
    E --> F[Inspect storage if writes fail]
```

Read these synthetic snapshots in order. Each isolates one fault.

1. A process exited with “missing REGION.” Check the deployment’s configuration names and the startup message. Avoid printing all environment variables.
2. The process listens on port 7011 on the loopback address, which accepts local connections. The client expects 7010. Confirm the intended port with the owner before changing either side.
3. The correct port answers reads. Writes return `ENOSPC`, meaning no space is available. Inspect free blocks for data and available inodes, the records a filesystem uses to track files. Keep existing records intact.

## Worked example

Trace the last snapshot. The process is running, so skip the startup branch. It listens on 7010, the port the client uses, so the listener matches. The write returns `ENOSPC`. The result is `check storage` because the operation reached the service and failed while saving data. Check the filesystem that holds the data before deciding what action to take.

Save the Python example as `diagnose.py` and run `python3 diagnose.py`. No disk is filled. The model consumes recorded evidence and returns the first useful check.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py OPS-01`.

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

assert check(True, 7010, "") == "test passed"
assert check(False, None, "missing REGION") == "startup: missing REGION"
assert check(True, 7011, "") == "listener mismatch"
print(check(True, 7010, "ENOSPC"))
```
```text
check storage
```

</details>

## Field case

### A print service fails after exactly 240 jobs

A packing station runs a label service. Its process stays alive, CPU is low and there is free disk space. After a restart, printing works for about an hour. A worker log then reports `EMFILE` when opening a label template.

On Linux, a **file descriptor** is a small number a process uses to refer to an open resource, including a file or socket. This service has a soft limit of 256 descriptors. Compare three samples from the same worker after each batch has finished.

| Completed print jobs | Open descriptors | Open label templates |
| --- | --- | --- |
| 0 | 16 | 0 |
| 100 | 116 | 100 |
| 200 | 216 | 200 |

Each completed job leaves one more template open. With no other activity, 240 jobs consume all 240 spare descriptors. A later open fails. Restarting frees the resources but also erases valuable evidence. Capture the counts and error first, then drain the affected worker according to the runbook.

Inspect every exit from the template reader. In Python, scope the read with `with open(path, "rb") as template:` so exceptions also close the file.

**Test the repair.** An engineer doubles the limit to 512. What would a 600-job rehearsal tell you?

<details>
<summary>Distinguish a delay from a fix</summary>

With the leak intact, 496 jobs consume the new headroom. A repaired worker should settle close to its starting count after each batch, including a batch with unreadable templates. Keep load and connection counts comparable across the two runs.

</details>

## Practice

### 1. Quick check

A worker is running and its read endpoint answers. The first write fails. What should you inspect before restarting it?

<details>
<summary>Check your reasoning</summary>

Look for the write error and identify which storage location the application uses. The successful read shows that the service answered at least one request.

</details>

### 2. Hands-on task

Construct a seven-minute inspection plan for an authorized Linux lab. Use the simulated records and leave live services unchanged.

1. Draw three rows headed startup, listener and storage. Put each synthetic fault in its own row.
2. Match `ps -eo pid,stat,comm`, `ss -ltn`, `df -h .` and `df -i .` to the rows. Explain which of those checks needs to run from the data directory.
3. Write one observation that would change your diagnosis and an end-to-end check to verify recovery. If you lack a Linux shell, use the command descriptions in the answer to check your plan on paper.

<details>
<summary>One sequence</summary>

Use `ps -eo pid,stat,comm` for process IDs, state and command names. Full arguments from `ps -ef` could expose private settings, so reserve that option for a controlled lab with non-sensitive arguments. Check TCP listeners with `ss -ltn`. From the data directory use `df -h .` and `df -i .`. If space looks plentiful, confirm you inspected the same mount and namespace as the service.

Both `df` commands use the current directory (the dot) to select a filesystem. The `-h` flag reports readable storage units and `-i` checks inodes. If the process is in a container, its view of storage can differ from the host’s.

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

In two minutes, earn one point each for startup evidence, correct endpoint, write failure and a recovery test.

**Handoff.** Ask dispatch to confirm a synthetic job can be written and read back before reopening submissions.

## Sources

- [Linux proc documentation](https://github.com/torvalds/linux/blob/master/Documentation/filesystems/proc.rst) describes per-process state and mounts.
- [Python errno reference](https://github.com/python/cpython/blob/3.12/Doc/library/errno.rst) distinguishes storage and network errors.

---

[Deployment and operations](../../topics/OPS.md) · [Containers and repeatable environments →](../OPS-02/README.md)
