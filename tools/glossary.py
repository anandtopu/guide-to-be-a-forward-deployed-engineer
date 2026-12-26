"""Build GLOSSARY.md from the words that each lesson lists under Before you start."""

import argparse
from pathlib import Path
import re
import sys

from roadmap import WORD, catalog


ROOT = Path(__file__).resolve().parents[1]
NEW = "New in this lesson."
TAUGHT = re.compile(r"\s*Taught in \[([A-Z]{3}-\d\d)\]\([^)]*\)\.$")
INTRO = """# Glossary

[Home](README.md) · [Learn by topic](README.md#learn-by-topic) · [Study plans](PLAN.md) · [Checkpoints](CHECKPOINTS.md)

Every lesson opens with a short list of **words to know**. This page collects them in one place. \
Each entry gives a plain definition and the lesson that teaches the idea. \
The page is generated from the lessons, so edit a definition in its lesson and run `python3 tools/glossary.py`.
"""


def words(root, topics):
    """Return each term once, preferring the definition from the lesson that teaches it."""
    found = {}
    for topic in topics.values():
        if not topic.available:
            continue
        body = (root / topic.file).read_text(encoding="utf-8")
        start = body.partition("\n## Before you start\n")[2].partition("\n## ")[0]
        for term, text in WORD.findall(start):
            text = " ".join(text.split())
            taught = TAUGHT.search(text)
            home = topic.id if text.endswith(NEW) else taught[1] if taught else ""
            if home and (home not in topics or not topics[home].available):
                raise ValueError(f"{topic.file} says {term!r} is taught in an unknown lesson {home}")
            text = TAUGHT.sub("", text).removesuffix(NEW).strip()
            if not text:
                raise ValueError(f"{topic.file} needs a definition for {term!r}")
            entry = found.setdefault(term.lower(), {"term": term, "text": text, "home": "", "uses": []})
            if home == topic.id and entry["home"] != topic.id and not entry.get("own"):
                entry.update(term=term, text=text, home=home, own=True)
            elif home and not entry["home"]:
                entry["home"] = home
            if topic.id not in entry["uses"]:
                entry["uses"].append(topic.id)
    return sorted(found.values(), key=lambda e: e["term"].lower())


def render(entries, topics):
    link = lambda code: f"[{code} · {topics[code].skill}](lessons/{code}/README.md)"
    out, letter = [INTRO], ""
    initials = list(dict.fromkeys(e["term"][0].upper() if e["term"][0].isalpha() else "#" for e in entries))
    out.append(" · ".join(f"[{c}](#{'numbers-and-symbols' if c == '#' else c.lower()})" for c in initials))
    for entry in entries:
        first = entry["term"][0].upper() if entry["term"][0].isalpha() else "#"
        if first != letter:
            letter = first
            out.append(f"\n## {'Numbers and symbols' if letter == '#' else letter}\n")
        line = f"**{entry['term']}.** {entry['text']}"
        if entry["home"]:
            line += f" Learn it in {link(entry['home'])}."
        others = [code for code in entry["uses"] if code != entry["home"]][:6]
        if others:
            line += " Also used in " + ", ".join(f"[{c}](lessons/{c}/README.md)" for c in others) + "."
        out.append(line + "\n")
    out.append(f"---\n\n{len(entries)} terms · [Back to the top](#glossary)\n")
    return "\n".join(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail if the glossary needs updating")
    args = parser.parse_args()
    topics = catalog(ROOT)
    entries = words(ROOT, topics)
    file = ROOT / "GLOSSARY.md"
    result = render(entries, topics)
    current = file.read_text(encoding="utf-8") if file.exists() else ""
    if result != current:
        if args.check:
            raise ValueError("GLOSSARY.md is out of date. Run python3 tools/glossary.py")
        file.write_text(result, encoding="utf-8")
    print(f"Verified {len(entries)} glossary terms")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError) as exc:
        sys.exit(str(exc))
