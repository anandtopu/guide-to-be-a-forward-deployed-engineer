"""Read the Markdown topic catalog. All commands work offline."""

import argparse
from dataclasses import dataclass
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit


@dataclass(frozen=True)
class Topic:
    id: str
    skill: str
    needs: tuple[str, ...]
    practice: str
    available: bool

    @property
    def file(self):
        return Path("lessons", self.id, "README.md")


LEVELS = ("Basic", "Intermediate", "Advanced")
KINDS = ("Field exercise", "Timed interview", "Project")
DEEPER = ("In the field", "A real case", "Project task", "Keep learning")
WORD = re.compile(r"^- \*\*([^*\n]+?)\.\*\* (\S.*)$", re.M)


def lesson_meta(file, header):
    """Read minutes, level, kind, extra requirements and the goal from the lines above the first section."""
    timing = re.search(r"^\*\*([1-9]\d*) minutes\*\* · ([^·\n]+)(?: · (.*))?$", header, re.M)
    goal = re.search(r"^\*\*Goal\.\*\* (\S.*)$", header, re.M)
    if not timing or not goal:
        raise ValueError(f"{file} needs minutes, level and goal above the first section")
    level = timing[2].strip()
    if level not in LEVELS:
        raise ValueError(f"{file} level must be one of {', '.join(LEVELS)}, found {level!r}")
    rest = [part for part in (timing[3] or "").split(" · ") if part]
    kind = rest.pop(0) if rest and rest[0] in KINDS else ""
    tools = [part for part in rest if part != "No prerequisites" and not part.startswith("Builds on ")]
    return {"minutes": int(timing[1]), "level": level, "kind": kind, "tools": tools,
            "goal": goal[1].strip(), "timing": timing[0], "goal_line": goal[0]}


def section(body, name, following):
    """Return the text between one second-level heading and the next required one."""
    return body.split(f"\n## {name}\n", 1)[1].split(f"\n## {following}\n", 1)[0]


def catalog(root):
    topics = {}
    lines = (root / "CATALOG.md").read_text(encoding="utf-8").splitlines()
    for number, line in enumerate(lines, 1):
        line = line.strip()
        if not line.startswith("|") or re.fullmatch(r"[| :\-]+", line):
            continue
        fields = [s.strip() for s in line[1:-1].split("|")]
        if fields == ["ID", "Skill", "Needs", "Practice and pass check"]:
            continue
        where = f"CATALOG.md:{number}"
        if not line.endswith("|") or len(fields) != 4 or not all(fields):
            raise ValueError(f"{where} expected four nonempty fields")
        code, skill, needs, practice = fields
        if not re.fullmatch(r"[A-Z]{3}-[0-9]{2}", code) or code in topics:
            raise ValueError(f"{where} invalid or duplicate ID {code}")
        deps = () if needs == "—" else tuple(s.strip() for s in needs.split(","))
        for dep in deps:
            if dep not in topics:
                raise ValueError(f"{where} {dep} must appear before {code}")
        linked = skill.startswith("[")
        if linked:
            link = re.fullmatch(r"\[([^]]+)\]\(([^)]+)\)", skill)
            if not link or not link[1].strip() or link[2] != f"lessons/{code}/README.md":
                raise ValueError(f"{where} expected a link to lessons/{code}/README.md")
            skill = link[1]
        topics[code] = Topic(code, skill, deps, practice, linked)
    if not topics:
        raise ValueError("CATALOG.md has no topics")
    return topics


def check_lesson(topic, body):
    if not re.match(rf"# {topic.id}\b", body):
        raise ValueError(f"{topic.file} must start with # {topic.id}")
    if re.search(r"\bTODO\b|{{[^}]+}}", body):
        raise ValueError(f"{topic.file} has unfinished template text")
    if not re.search(r"^\*\*Goal\.\*\* \S", body, re.M):
        raise ValueError(f"{topic.file} needs a goal")
    lesson_meta(topic.file, body.partition("\n## ")[0])
    sections = ("Before you start", "Key idea", "Scenario", "Worked example", "Field case",
                "Practice", "Quiz", "Interview", "Go deeper", "Sources")
    headings = re.findall(r"^## (.+)$", body, re.M)
    if tuple(h for h in headings if h in sections) != sections:
        raise ValueError(f"{topic.file} expected one section each in this order: {', '.join(sections)}")
    answer = re.compile(r"<details>\s*<summary>.+?</summary>.+?</details>", re.S)

    start = section(body, "Before you start", "Key idea")
    for label in ("**You should be able to**", "**Words to know**", "**Ready check**"):
        if label not in start:
            raise ValueError(f"{topic.file} needs {label} under Before you start")
    for need in topic.needs:
        if f"](../{need}/README.md" not in start:
            raise ValueError(f"{topic.file} must link {need} under Before you start")
    if len(WORD.findall(start)) < 3:
        raise ValueError(f"{topic.file} needs three defined words to know")
    if len(answer.findall(start.split("**Ready check**", 1)[1])) < 2:
        raise ValueError(f"{topic.file} needs two ready-check questions with hidden answers")

    case = section(body, "Field case", "Practice").strip()
    if not re.match(r"^### \S.+\n", case) or not answer.search(case):
        raise ValueError(f"{topic.file} needs a titled field case with a hidden answer")

    parts = re.split(r"^### (\d+)\. ", section(body, "Practice", "Quiz"), flags=re.M)
    numbers, tasks = parts[1::2], parts[2::2]
    levels = [task.partition(" · ")[0] for task in tasks]
    if (numbers != [str(n) for n in range(1, len(tasks) + 1)] or len(tasks) < 3
            or not all(answer.search(task) for task in tasks)):
        raise ValueError(f"{topic.file} needs at least three numbered exercises with answers")
    if (set(levels) != set(LEVELS) or levels != sorted(levels, key=LEVELS.index)
            or not all(" · " in task.partition("\n")[0] for task in tasks)):
        raise ValueError(f"{topic.file} exercises must run from Basic through Intermediate to Advanced, "
                         "each titled like '### 1. Basic · Name'")

    if len(re.findall(r"^```mermaid\s*\n(?=.*?\S)", body, re.M | re.S)) < 2:
        raise ValueError(f"{topic.file} needs two Mermaid diagrams")

    deeper = section(body, "Go deeper", "Sources")
    if tuple(h for h in re.findall(r"^### (.+)$", deeper, re.M) if h in DEEPER) != DEEPER:
        raise ValueError(f"{topic.file} Go deeper needs these parts in order: {', '.join(DEEPER)}")
    links = lambda text: set(re.findall(r"https://[^\s)>#]+", text))
    if not links(deeper.split("### A real case", 1)[1].split("\n### ", 1)[0]):
        raise ValueError(f"{topic.file} needs a linked real case")
    if len(links(deeper.split("### Keep learning", 1)[1])) < 3:
        raise ValueError(f"{topic.file} needs three links under Keep learning")
    sources = re.split(r"^## Sources\b", body, maxsplit=1, flags=re.M)[1]
    if len(links(sources)) < 2:
        raise ValueError(f"{topic.file} needs two distinct HTTPS sources")


def check_levels(root, topics):
    """A lesson may build only on lessons at its own level or below."""
    found = {}
    for topic in topics.values():
        if topic.available:
            body = (root / topic.file).read_text(encoding="utf-8")
            found[topic.id] = LEVELS.index(lesson_meta(topic.file, body.partition("\n## ")[0])["level"])
    for topic in topics.values():
        for need in topic.needs:
            if topic.id in found and found.get(need, 0) > found[topic.id]:
                raise ValueError(f"{topic.file} is {LEVELS[found[topic.id]]} but builds on "
                                 f"{need}, which is {LEVELS[found[need]]}")
    return found


def check_links(root):
    for file in root.rglob("*.md"):
        path = file.relative_to(root)
        if path.parts[0] in {"node_modules", "dist"} or any(
            p == "scratch" or p.startswith(".") for p in path.parts
        ):
            continue
        text = file.read_text(encoding="utf-8")
        prose = re.sub(r"^ *```.*?^ *```[ \t]*$|`[^`\n]*`", "", text, flags=re.M | re.S)
        for target in re.findall(r"\]\(([^)\s]+)\)", prose):
            url = urlsplit(target)
            if url.scheme or url.netloc or not url.path:
                continue
            dest = (file.parent / unquote(url.path)).resolve()
            if not dest.is_relative_to(root) or not dest.exists():
                raise ValueError(f"{path} broken link to {target}")


def check(root, topics):
    files = {
        p.relative_to(root) for p in (root / "lessons").glob("*/README.md")
        if not p.parent.name.startswith(".") and p.parent.name != "scratch"
    }
    linked = {t.file for t in topics.values() if t.available}
    if files - linked:
        raise ValueError(f"Unlinked lesson {min(files - linked)}")
    for topic in topics.values():
        if topic.available:
            check_lesson(topic, (root / topic.file).read_text(encoding="utf-8"))
    check_levels(root, topics)
    check_links(root)
    print(f"OK · {len(topics)} topics · {len(linked)} available · {len(topics)-len(linked)} planned")


def create(root, topic):
    file = root / topic.file
    if topic.available or file.exists():
        raise ValueError(f"Refusing to overwrite {topic.file}")
    text = (root / "templates/lesson.md").read_text(encoding="utf-8")
    values = {
        "ID": topic.id, "SKILL": topic.skill,
        "NEEDS": ", ".join(topic.needs) or "—", "PRACTICE": topic.practice,
    }
    for key, value in values.items():
        text = text.replace("{{" + key + "}}", value)
    file.parent.mkdir(parents=True, exist_ok=True)
    with file.open("x", encoding="utf-8") as draft:
        draft.write(text)
    print(f"Created {topic.file}. Finish the draft and link it in CATALOG.md.")


def show(root, topics, ids):
    if ids:
        # A reverse pass finds the full path because all dependencies come first.
        selected = set(ids)
        for topic in reversed(topics.values()):
            if topic.id in selected:
                selected.update(topic.needs)
        rows = [t for t in topics.values() if t.id in selected]
    else:
        rows = [
            t for t in topics.values() if not t.available
            and all(topics[d].available for d in t.needs)
        ][:3]
        if not rows:
            print("All lessons are available.")
    for topic in rows:
        state = "available" if topic.available else "planned"
        if not topic.available and (root / topic.file).exists():
            state += " (draft)"
        print(f"{topic.id}  {state}  {topic.skill}")


def main(args=None, root=Path(__file__).resolve().parents[1]):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.set_defaults(ids=[])
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("check", help="validate the catalog, lessons and local links")
    commands.add_parser("next", help="show up to three topics ready to write")
    commands.add_parser("new", help="start a draft").add_argument("ids", nargs=1, metavar="ID")
    commands.add_parser("path", help="include prerequisites").add_argument("ids", nargs="+", metavar="ID")
    opts = parser.parse_args(args)
    try:
        topics = catalog(root)
        for code in opts.ids:
            if code not in topics:
                raise ValueError(f"Unknown topic {code}")
        if opts.command == "check":
            check(root, topics)
        elif opts.command == "new":
            create(root, topics[opts.ids[0]])
        else:
            show(root, topics, opts.ids)
    except (OSError, ValueError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
