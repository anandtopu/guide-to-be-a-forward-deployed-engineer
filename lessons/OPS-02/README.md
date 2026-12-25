# OPS-02 · Containers and repeatable environments

[Home](../../README.md) / [Deployment and operations](../../topics/OPS.md) / Lesson 2 of 8

**40 minutes** · Intermediate · Python 3.10+ · Optional Docker Engine and curl · Builds on [APP-01](../APP-01/README.md), [OPS-01](../OPS-01/README.md)

**Goal.** Build a report container twice from the same base and verify that both copies serve the expected result.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

## Key idea

An image packages a program and the files it needs. A container is a running instance of that image. An image tag can refer to newer contents over time. A digest identifies a specific image version, so recording it makes a later build easier to reproduce.

Imagine two training rooms using the same workbook. Asking for “the latest edition” on separate days can give each room different exercises. Specifying an exact edition keeps the pages aligned while each room can still choose its own start time.

## Scenario

An operator needs a tiny queue report that behaves identically on two laptops. Package a static report in a disposable container. Keep its listening port configurable and avoid administrator privileges. Use only fictional data and a local test environment.

### Separate build from startup

```mermaid
flowchart TD
    A[Report script plus pinned Python image] --> B[Build image]
    B --> C[Start with configured port]
    C --> D[Generate report as unprivileged user]
    D --> E[Verify report with HTTP GET]
```

The image makes the program readable by the unprivileged user even when the original file was private. The container runs it with the chosen port, writes one report under its temporary directory and serves that directory. Rebuilding checks the packaging. A request checks the actual result.

## Worked example

Read the queue in order, `open`, `closed`, `open`. All three values are recognized. Count the first and third entries to get `open=2`. This is the exact report the container should serve later. A queue containing only `waiting` produces `invalid state` because treating an unfamiliar status as closed could hide work.

Create an empty scratch directory. Save the following as `report.py` and run `python3 report.py` there. This offline check uses only the standard library.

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

## Practice

### 1. Quick check

Two laptops build the same Dockerfile a week apart. Is the base image guaranteed to be identical if they use only a tag?

<details>
<summary>Check your reasoning</summary>

No. A registry can update the image associated with a tag. Share the resolved digest so both builds use the same base for the same platform.

</details>

### 2. Hands-on task

Compare two clean builds in twenty minutes, or trace the steps on paper without Docker.

1. Save the Dockerfile shown below beside `report.py`. Identify the user ID and directory the container will serve.
2. Use the Bash commands below to resolve the base image and start the first build. Record the value of `BASE` and keep the terminal open.
3. Check the response from another terminal, stop the container, then repeat with the same base. Compare the two bodies.

For the live exercise you need Docker Engine, registry access, Bash and curl. The simple HTTP server is for the lab only. The configured user ID and the contents under `/tmp/view` belong to the container.

```dockerfile
ARG BASE
FROM ${BASE}
WORKDIR /app
COPY --chmod=0444 report.py .
USER 10001:10001
CMD ["sh", "-c", "mkdir -p /tmp/view && python report.py > /tmp/view/count.txt && exec python -m http.server \"$REPORT_PORT\" --directory /tmp/view"]
```

Run these commands in the scratch directory. Confirm local port 8094 is free and the local image tag `queue-lab` is unused, or choose your own tag in both commands. The first pull needs network access. Use `echo "$BASE"` after the second command to see the pinned reference.

```sh
docker pull python:3.12-slim-bookworm
BASE=$(docker image inspect python:3.12-slim-bookworm | python3 -c 'import json, sys; print(json.load(sys.stdin)[0]["RepoDigests"][0])')
docker build --no-cache --build-arg BASE="$BASE" -t queue-lab .
docker run --rm -e REPORT_PORT=8094 -p 127.0.0.1:8094:8094 queue-lab
```

In a second terminal run `curl -fsS http://127.0.0.1:8094/count.txt`. Stop your container with Ctrl+C. Repeat the build and run lines with the same `BASE`. Offline, trace which directory and port the commands expose.

<details>
<summary>Check the result</summary>

Both requests should return `open=2`. If a connection fails after changing the internal port, match the last mapping number to `REPORT_PORT`. A 404 instead means the server answered. Check the filename and served directory.

For the paper version, `USER 10001:10001` selects a non-root user and group. The process serves `/tmp/view/count.txt` through container port 8094. The host address restricts the published port to loopback.

</details>

## Quiz

1. Why does the Dockerfile give the script read permission for all users in this lab image?
   - A. Docker requires every copied file to be executable
   - B. The container runs with a different user ID from the file owner
   - C. The server needs to modify the program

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

1. **B** — A private file copied into an image can remain unreadable to an unprivileged process.
2. **C** — Docker takes host address, host port and container port in that order.
3. **C** — An actual response checks the generated file, HTTP server and port mapping together.

</details>

## Interview

In two minutes, give one point each for digest pinning, runtime configuration, a non-root user and a content check.

**Handoff.** Share the digest and measured response. Offline inspection alone leaves container behavior unverified.

## Sources

- [Docker build guidance](https://github.com/docker/docs/blob/main/content/manuals/build/building/best-practices.md) covers digests, clean builds and non-root users.
- [Docker port publishing](https://github.com/docker/docs/blob/main/content/manuals/engine/network/port-publishing.md) describes host and container port mapping.
- [CPython HTTP server](https://github.com/python/cpython/blob/3.12/Doc/library/http.server.rst) documents serving a directory and security limits.

---

[← Linux processes and runtime diagnosis](../OPS-01/README.md) · [Deployment and operations](../../topics/OPS.md) · [Cloud, private networks and infrastructure as code →](../OPS-03/README.md)
