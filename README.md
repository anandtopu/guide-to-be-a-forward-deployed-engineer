# Forward Deployed Engineer Roadmap

**[Start the first lesson](lessons/DSC-01/README.md) · [Browse the catalog](CATALOG.md) · [Choose a study plan](PLAN.md) · [Try the mock interview](PLAN.md#mock-interview)**

A customer asks for AI to speed up support. You trace one payment outage. The ticket waited 12 minutes before anyone opened it. Triage took two. What would you change first, and what evidence would you need before rolling it out?

Forward deployed engineers work with customers to find the problem, write the integration, deploy it and check whether the outcome improved. This guide lets you practice those decisions and explain them in an interview.

## Your first two hours

Start on paper. Then use three small offline programs to check your work. Each lesson has a diagram, a worked example, a task to try yourself and a scored interview question.

| Time | Lesson | Can you answer this? |
| --- | --- | --- |
| 25 min | [1 · Scope a pilot](lessons/DSC-01/README.md) | What would you promise by Friday if you only had read access? |
| 25 min | [2 · Model the data](lessons/DAT-01/README.md) | Who owns ticket 42 when two customers use that number? |
| 45 min | [3 · Retry an import](lessons/INT-03/README.md) | A write succeeded but the reply disappeared. Can you retry safely? |
| 25 min | [4 · Evaluate routing](lessons/EVA-01/README.md) | Would you ship a more accurate router that misses an outage? |

The examples use synthetic support tickets. Run them from the repository root with **Python 3.10+** and its built-in SQLite module (SQLite 3.25+). No package installation, API keys or cloud accounts are needed. On Windows, use `py -3` in place of `python3`.

```sh
python3 lessons/DAT-01/tickets.py
python3 lessons/INT-03/lab.py
python3 lessons/EVA-01/lab.py
```

Look for three callback rows, one stored ticket after two deliveries, and `NO SHIP: missed urgent T09`. That last line is a deliberate decision about a fictional pilot.

## Run a worked example

Most lessons have an inline Python example. Read its code, predict the output, then run it by ID from the repository root. For example, try the approval check and the workflow timeline.

```sh
python3 tools/example.py DSC-02
python3 tools/example.py DSC-03
python3 tools/example.py ENG-01
```

The runner checks the printed result and executes the assertions in a temporary directory. It runs trusted lesson code with your permissions. ENG-01 also needs Git 2.28+. To experiment, copy the Python block into a scratch file, change one input and rerun it with Python. The four introductory lessons above have their own instructions.

## Choose what to study next

The [catalog](CATALOG.md) contains **96 topics in 16 sections**. **33 lessons are ready.** The remaining 63 topics have practice briefs and prerequisites.

| Your goal | Start here |
| --- | --- |
| An upcoming interview | [Ten practice sessions](PLAN.md#ten-sessions-before-an-interview) and a [50-minute mock](PLAN.md#mock-interview) with a scoring guide |
| A portfolio project | [Six-week project path](PLAN.md#six-week-project-path) for support integration, a permission-aware assistant or remote telemetry |
| A particular job description | [Match the role to a drill](PLAN.md#choose-a-role) and read the [evidence behind the priorities](SOURCES.md) |
| Fill a specific gap | [Look up a topic](CATALOG.md) or list its prerequisites with the command below |

```sh
python3 tools/roadmap.py path CAP-01
```

Replace `CAP-01` with any topic ID. Try `IVW-05` for an applied AI interview or `OPS-08` for Kubernetes rollout and scaling. Skip a prerequisite when you can demonstrate its pass check.

## Help build the next lesson

Follow the [writing and review guide](CONTRIBUTING.md). Choose a brief, verify sources, build the exercise, have someone else try it and publish the reviewed change. The catalog doubles as the backlog.

```sh
python3 tools/roadmap.py next
python3 tools/check.py
```

The first command suggests topics ready to write. The second validates the catalog, checks local file links and runs the offline test suites. See [research notes](SOURCES.md) for the original roadmaps, role data, public hiring exercises and technical references.
