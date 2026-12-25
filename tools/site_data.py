"""Export the learning site as JSON on stdout, reading only the Markdown sources."""

import json
from pathlib import Path, PurePosixPath
import re
import sys

import maps
import quiz
import roadmap


ROOT = Path(__file__).resolve().parents[1]


def topic_data(root, code, title):
    """Collect introductory prose and the end-of-topic challenge, skipping link lists."""
    path = PurePosixPath("topics", f"{code}.md")
    body = (root / path).read_text(encoding="utf-8")
    if not body.startswith(f"# {title}\n"):
        raise ValueError(f"{path} expected title {title!r}")
    intro = body.partition("\n## ")[0]
    intro = re.sub(r"^\[All topics\].*$|^\*\*(?:Start here|Useful before the first lesson)\*\*.*$",
                   "", intro.partition("\n")[2], flags=re.M).strip()
    if not intro:
        raise ValueError(f"{path} needs an introduction")

    exercise = body.partition("\n## Try it without notes\n")[2]
    challenge, _, details = exercise.partition("<details>")
    answer, end, _ = details.partition("</summary>")[2].partition("</details>")
    if not challenge.strip() or not answer.strip() or not end:
        raise ValueError(f"{path} needs a challenge and a hidden answer under ## Try it without notes")
    # Omit the generated heading. The site supplies its own.
    chart = body.partition(maps.START)[2].partition(maps.END)[0]
    chart = chart.partition("\n## How the lessons connect\n")[2].strip()
    return {"id": code, "title": title, "intro": intro, "map": chart,
            "challenge": challenge.strip(), "answer": answer.strip()}


def lesson_header(path, header):
    """Separate structured metadata from introductory notes and tool requirements."""
    timing = re.search(r"^\*\*([1-9]\d*) minutes\*\* · ([^·\n]+)(?: · (.*))?$", header, re.M)
    goal = re.search(r"^\*\*Goal\.\*\* (\S.*)$", header, re.M)
    if not timing or not timing[2].strip() or not goal:
        raise ValueError(f"{path} needs minutes, level and goal above ## Key idea")
    notes = []
    tools = [part for part in (timing[3] or "").split(" · ")
             if part and part != "No prerequisites" and not part.startswith("Builds on ")]
    if tools:
        notes.append("**Tools.** " + " · ".join(tools))
    for block in header.strip().split("\n\n"):
        if block.startswith(("# ", "[Home](", "[Key idea](#key-idea)")):
            continue
        if block.strip() not in (timing[0], goal[0]):
            notes.append(block)
    return int(timing[1]), timing[2].strip(), goal[1].strip(), notes


def lesson_sections(path, parts, notes):
    """Keep Markdown intact, including the practice solutions and code disclosures."""
    sections = []

    def add(key, title, markdown):
        if not markdown.strip():
            raise ValueError(f"{path} has empty {title} section")
        sections.append({"id": key, "title": title, "markdown": markdown.strip()})

    for title, body in zip(parts[1::2], parts[2::2]):
        key = title.partition(" · ")[0].lower().replace(" ", "-")
        if key == "quiz":
            continue  # quiz.collect supplies the questions and explanations.
        if key == "sources":
            body = body.partition("\n---\n")[0]
        if key == "key-idea" and notes and body.strip():
            body = "\n\n".join([*notes, body.strip()])
        if key == "interview":
            # Some interviews end with a bold handoff prompt instead of a heading.
            handoff = re.search(r"^\*\*((?:Customer )?[Hh]andoff[^*\n]*)\.\*\*", body, re.M)
            if handoff:
                add(key, title, body[:handoff.start()])
                add("handoff", handoff[1], body[handoff.end():])
                continue
        add(key, title, body)
    if sum(section["id"] == "handoff" for section in sections) > 1:
        raise ValueError(f"{path} has duplicate handoffs")
    return sections


def collect(root):
    """Return published topics and lessons in catalog order, plus the original plan."""
    catalog = roadmap.catalog(root)
    topics = {}
    lessons = []
    for entry in quiz.collect(root):
        lesson = catalog[entry["id"]]
        code = lesson.id[:3]
        if code not in topics:
            topics[code] = topic_data(root, code, entry["topic"])
        for need in lesson.needs:
            if not catalog[need].available:
                raise ValueError(f"{lesson.file} needs an unpublished lesson {need}")
        body = (root / lesson.file).read_text(encoding="utf-8")
        roadmap.check_lesson(lesson, body)
        parts = re.split(r"^## (Key idea|Scenario|Worked example|Field case|Practice|Quiz|Interview|"
                         r"Handoff(?: · .+)?|Sources)$", body, flags=re.M)
        minutes, level, goal, notes = lesson_header(lesson.file, parts[0])
        sections = lesson_sections(lesson.file, parts, notes)
        case = next(s for s in sections if s["id"] == "field-case")
        lessons.append({
            "id": lesson.id, "topic": code, "title": lesson.skill,
            "minutes": minutes, "level": level, "goal": goal, "needs": list(lesson.needs),
            "questions": entry["questions"],
            "caseTitle": case["markdown"].splitlines()[0].removeprefix("### "),
            "sections": sections,
        })
    if not lessons:
        raise ValueError("CATALOG.md has no published lessons")
    plan = (root / "PLAN.md").read_text(encoding="utf-8")
    if not plan.strip():
        raise ValueError("PLAN.md is empty")
    checkpoints = (root / "CHECKPOINTS.md").read_text(encoding="utf-8")
    if not checkpoints.strip():
        raise ValueError("CHECKPOINTS.md is empty")
    return {"topics": list(topics.values()), "lessons": lessons, "plan": plan, "checkpoints": checkpoints}


if __name__ == "__main__":
    # Windows redirects stdout with a legacy code page unless told otherwise.
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        json.dump(collect(ROOT), sys.stdout, ensure_ascii=False)
        print()
    except (OSError, ValueError) as exc:
        sys.exit(str(exc))
