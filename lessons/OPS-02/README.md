# OPS-02 · Containers and repeatable environments

[Home](../../README.md) · [Catalog](../../CATALOG.md)

**Intermediate · 40 minutes · Python 3.10+ · Optional Docker Engine and curl** · Builds on [APP-01](../APP-01/README.md) and [OPS-01](../OPS-01/README.md).

## Scenario

An operator needs a tiny queue report that behaves identically on two laptops. Package a static report in a disposable container. Keep its listening port configurable and avoid administrator privileges. Use only fictional data and a local test environment.

## Separate build from startup

```mermaid
flowchart TD
    A[Report script plus pinned Python image] --> B[Build image]
    B --> C[Start with configured port]
    C --> D[Generate report as unprivileged user]
    D --> E[Verify report with HTTP GET]
```

The image makes the program readable by the unprivileged user even when the original file was private. The container runs it with the chosen port, writes one report under its temporary directory and serves that directory. Rebuilding checks the packaging. A request checks the actual result.

Create an empty scratch directory. Save the following as `report.py` and run `python3 report.py` there. This offline check uses only the standard library.

Run the example from the guide root with `python3 tools/example.py OPS-02`.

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

## Practice

Allow 20 minutes. With an approved Docker installation and registry access, save this `Dockerfile` beside the script. The simple HTTP server is for the lab only.

```dockerfile
ARG BASE
FROM ${BASE}
WORKDIR /app
COPY --chmod=0444 report.py .
USER 10001:10001
CMD ["sh", "-c", "mkdir -p /tmp/view && python report.py > /tmp/view/count.txt && exec python -m http.server \"$REPORT_PORT\" --directory /tmp/view"]
```

Run these Bash commands there. Save the resolved digest for both builds. The first pull requires network access. Choose a free local port.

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

</details>

## Interview

In two minutes, give one point each for digest pinning, runtime configuration, a non-root user and a content check.

**Handoff.** Share the digest and measured response. Offline inspection alone leaves container behavior unverified.

## Sources

- [Docker build guidance](https://github.com/docker/docs/blob/main/content/manuals/build/building/best-practices.md) covers digests, clean builds and non-root users.
- [Docker port publishing](https://github.com/docker/docs/blob/main/content/manuals/engine/network/port-publishing.md) describes host and container port mapping.
- [CPython HTTP server](https://github.com/python/cpython/blob/3.12/Doc/library/http.server.rst) documents serving a directory and security limits.
