# OPS-01 · Linux processes and runtime diagnosis

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 25 minutes · Python 3.10+** · Builds on [ENG-01](../ENG-01/README.md) and [SYS-03](../SYS-03/README.md).

## Scenario

The dispatch team reports that a local service no longer responds. A supervisor proposes restarting every worker. First establish whether the program started, whether it is listening on the expected port and whether it can finish a write.

## Locate the failing stage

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
2. The process runs on loopback port 7011. The client expects 7010. Confirm the intended port with the owner before changing either side.
3. The correct port answers reads. Writes return `ENOSPC`. Inspect free blocks and available inodes on the data filesystem. Keep existing records intact.

## Diagnose without creating an outage

Save as `diagnose.py` and run `python3 diagnose.py`. No disk is filled. The model consumes recorded evidence and returns the first useful check.

Run the example from the guide root with `python3 tools/example.py OPS-01`.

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

## Practice

Spend seven minutes writing an inspection sequence for a permitted Linux lab. Pair each command with what it can establish. Do not modify a running machine.

<details>
<summary>One sequence</summary>

Use `ps -ef` only in a controlled lab with non-sensitive arguments, or `ps -eo pid,stat,comm` for names and state. Check TCP listeners with `ss -ltn`. From the data directory use `df -h .` and `df -i .`. If space looks plentiful, confirm you inspected the same mount and namespace as the service.

</details>

## Interview

In two minutes, earn one point each for startup evidence, correct endpoint, write failure and a recovery test.

**Handoff.** Ask dispatch to confirm a synthetic job can be written and read back before reopening submissions.

## Sources

- [Linux proc documentation](https://github.com/torvalds/linux/blob/master/Documentation/filesystems/proc.rst) describes per-process state and mounts.
- [Python errno reference](https://github.com/python/cpython/blob/3.12/Doc/library/errno.rst) distinguishes storage and network errors.
