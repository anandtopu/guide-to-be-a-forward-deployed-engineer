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
    sections = ("Key idea", "Scenario", "Worked example", "Field case", "Practice", "Quiz", "Interview", "Sources")
    headings = re.findall(r"^## (.+)$", body, re.M)
    if tuple(h for h in headings if h in sections) != sections:
        raise ValueError(f"{topic.file} expected one section each in this order: {', '.join(sections)}")
    practice = body.split("\n## Practice\n", 1)[1].split("\n## Quiz\n", 1)[0]
    parts = re.split(r"^### (\d+)\. ", practice, flags=re.M)
    answer = re.compile(r"<details>\s*<summary>.+?</summary>.+?</details>", re.S)
    case = body.split("\n## Field case\n", 1)[1].split("\n## Practice\n", 1)[0].strip()
    if not re.match(r"^### \S.+\n", case) or not answer.search(case):
        raise ValueError(f"{topic.file} needs a titled field case with a hidden answer")
    if parts[1::2] != ["1", "2"] or not all(answer.search(ex) for ex in parts[2::2]):
        raise ValueError(f"{topic.file} needs two numbered exercises with answers")
    diagram = re.search(r"^```mermaid\s*\n(.*?)^```", body, re.M | re.S)
    if not diagram or not diagram[1].strip():
        raise ValueError(f"{topic.file} needs a Mermaid diagram")
    sources = re.split(r"^## Sources\b", body, maxsplit=1, flags=re.M)[1]
    if len(set(re.findall(r"https://[^\s)>#]+", sources))) < 2:
        raise ValueError(f"{topic.file} needs two distinct HTTPS sources")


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
