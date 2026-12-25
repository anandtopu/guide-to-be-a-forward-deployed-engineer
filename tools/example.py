"""Run a lesson's worked example and check its printed result."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory

from roadmap import catalog


ROOT = Path(__file__).resolve().parents[1]
MARKER = "<!-- run-example -->"
PAIR = re.compile(
    re.escape(MARKER) + r"\s*^```python\n(.+?)^```\s*^```text\n(.*?)^```[ \t]*$",
    re.MULTILINE | re.DOTALL,
)


def example(body):
    pair = PAIR.search(body)
    if not pair or body.count(MARKER) != 1 or "```" in "".join(pair.groups()):
        raise ValueError("Expected one marked Python block followed by its text output")
    return pair.groups()


def verify(body):
    code, expected = example(body)
    # Use a new directory so demonstrations cannot depend on the caller's cwd.
    # This runs trusted repository code with the current user's permissions.
    with TemporaryDirectory() as cwd:
        result = subprocess.run(
            [sys.executable, "-I", "-B", "-X", "utf8", "-"],
            input=code, encoding="utf-8", capture_output=True, cwd=cwd, timeout=90,
        )
    if result.returncode:
        raise ValueError(result.stderr or f"Example exited with {result.returncode}")
    if result.stdout != expected:
        raise ValueError(f"Expected {expected!r}, got {result.stdout!r}")
    return result.stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("topic", nargs="?", help="topic ID such as DSC-02")
    group.add_argument("--all", action="store_true", help="verify all marked examples")
    args = parser.parse_args()
    topics = catalog(ROOT)
    if args.topic and args.topic not in topics:
        parser.error(f"Unknown topic {args.topic}")
    bodies = {}
    for topic in topics.values():
        if args.topic and topic.id != args.topic:
            continue
        if not topic.available:
            if args.topic:
                parser.error(f"{topic.id} has no published lesson yet")
            continue
        body = (ROOT / topic.file).read_text(encoding="utf-8")
        if MARKER not in body:
            if args.topic:
                parser.error(f"Follow the standalone instructions in {topic.file.as_posix()}")
            continue
        bodies[topic.id] = body
    # Each example is its own process in its own directory, so a few can run at once.
    with ThreadPoolExecutor(max_workers=4) as pool:
        jobs = {code: pool.submit(verify, body) for code, body in bodies.items()}
        for code, job in jobs.items():
            try:
                result = job.result()
            except (ValueError, subprocess.TimeoutExpired) as exc:
                pool.shutdown(cancel_futures=True)
                sys.exit(f"{code} failed\n{exc}")
            if args.topic:
                print(result, end="")
    if args.all:
        print(f"Verified {len(bodies)} inline examples")


if __name__ == "__main__":
    main()
