"""Exercise the JSON exporter against the published catalog and small Markdown fixtures."""

import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import quiz
import roadmap
import site_data


class SiteDataTests(unittest.TestCase):
    def test_cli_matches_catalog_quizzes_and_plan(self):
        root = site_data.ROOT
        output = subprocess.check_output([sys.executable, "-B", root / "tools/site_data.py"])
        data = json.loads(output)
        self.assertEqual(data["plan"], (root / "PLAN.md").read_text(encoding="utf-8"))
        self.assertIn("## Checkpoint 1", data["checkpoints"])
        self.assertIn("\n## A\n", data["glossary"])
        self.assertTrue(all(t["why"] and t["start"] and t["project"] and t["further"] for t in data["topics"]))
        self.assertTrue(all(t["map"].startswith("```mermaid") for t in data["topics"]))
        published = [item for item in roadmap.catalog(root).values() if item.available]
        self.assertEqual([lesson["id"] for lesson in data["lessons"]], [item.id for item in published])
        self.assertEqual([topic["id"] for topic in data["topics"]],
                         list(dict.fromkeys(item.id[:3] for item in published)))
        quizzes = {entry["id"]: entry for entry in quiz.collect(root)}
        for lesson, item in zip(data["lessons"], published):
            with self.subTest(lesson=item.id):
                self.assertEqual(lesson["topic"], item.id[:3])
                self.assertEqual(lesson["needs"], list(item.needs))
                self.assertEqual(lesson["questions"], quizzes[item.id]["questions"])
                self.assertGreater(lesson["minutes"], 0)
                self.assertTrue(lesson["level"] and lesson["goal"])
                ids = [s["id"] for s in lesson["sections"] if s["id"] != "handoff"]
                self.assertEqual(ids, ["before-you-start", "key-idea", "scenario", "worked-example",
                                       "field-case", "practice", "interview", "go-deeper", "sources"])
                self.assertIn(lesson["level"], roadmap.LEVELS)
                self.assertIn(lesson["kind"], ("", *roadmap.KINDS))
                case = next(s for s in lesson["sections"] if s["id"] == "field-case")
                self.assertTrue(case["markdown"].startswith("### " + lesson["caseTitle"] + "\n"))
                self.assertIn("<summary>", case["markdown"])
                markdown = "\n".join(section["markdown"] for section in lesson["sections"])
                self.assertIn("```mermaid", markdown)
                self.assertIn("<details>", markdown)
                for marker in ["[Home](", "**Goal.**", "[Key idea](#key-idea)",
                               "Answers and explanations", "**Two-hour path**"]:
                    self.assertNotIn(marker, markdown)

    def test_header_keeps_setup_and_timed_attempt(self):
        header = """# TST-01 · A drill

[Home](../../README.md) / [Drills](../../topics/TST.md)

**35 minutes** · Advanced · Timed interview · Python 3.10+ · Builds on [ABC-01](../ABC-01/README.md)

**Goal.** Explain your result.

[Before you start](#before-you-start) · [Key idea](#key-idea) · [Practice](#practice)

Use a timer.

**Timed attempt.** Take the [quiz](#quiz) last.
"""
        self.assertEqual(site_data.lesson_header("lesson.md", header), (
            35, "Advanced", "Timed interview", "Explain your result.",
            ["**Tools.** Python 3.10+", "Use a timer.", "**Timed attempt.** Take the [quiz](#quiz) last."]))
        for marker in ["**Goal.**", "**35 minutes**", " · Advanced"]:
            with self.subTest(marker=marker), self.assertRaisesRegex(ValueError, "lesson.md"):
                site_data.lesson_header("lesson.md", header.replace(marker, "broken", 1))

    def test_handoffs_and_markdown_are_preserved(self):
        parts = ["", "Key idea", "Read [this](../ABC-01/README.md).", "Quiz", "Questions",
                 "Interview", "Speak.\n\n**Customer handoff.** Explain.\n\nThen listen.",
                 "Sources", "Source list\n\n---\n\n[Next](../ABC-01/README.md)"]
        sections = site_data.lesson_sections("lesson.md", parts, ["Before starting."])
        self.assertEqual([section["id"] for section in sections],
                         ["key-idea", "interview", "handoff", "sources"])
        self.assertEqual(sections[0]["markdown"], "Before starting.\n\nRead [this](../ABC-01/README.md).")
        self.assertEqual(sections[1]["markdown"], "Speak.")
        self.assertEqual(sections[2]["markdown"], "Explain.\n\nThen listen.")
        self.assertEqual(sections[3]["markdown"], "Source list")
        timed = ["", "Interview", "Pitch.", "Handoff · 5 minutes", "Write it down."]
        self.assertEqual(site_data.lesson_sections("lesson.md", timed, [])[-1],
                         {"id": "handoff", "title": "Handoff · 5 minutes", "markdown": "Write it down."})
        with self.assertRaisesRegex(ValueError, "empty Key idea"):
            site_data.lesson_sections("lesson.md", ["", "Key idea", " "], ["Setup"])

    def test_topic_needs_intro_challenge_and_answer(self):
        source = """# Drills

[All topics](../README.md)

Review the steps.

**Start here** · No prior lessons required.

## Why this matters

It saves a day.

## Before you start

Know [the basics](../PLAN.md).

<!-- A generated block may follow. -->

## Choose a drill

A linked lesson.

## Topic project

Build one.

## Try it without notes

What went wrong?

<details>
<summary>What a good answer covers</summary>

Explain [the output](../PLAN.md).

</details>

## Go further

Read more.

---

[All topics](../README.md)
"""
        with TemporaryDirectory() as folder:
            root = Path(folder)
            path = root / "topics/TST.md"
            path.parent.mkdir()
            path.write_text(source, encoding="utf-8")
            self.assertEqual(site_data.topic_data(root, "TST", "Drills"), {
                "id": "TST", "title": "Drills", "intro": "Review the steps.",
                "map": "", "why": "It saves a day.", "start": "Know [the basics](../PLAN.md).",
                "project": "Build one.", "further": "Read more.",
                "challenge": "What went wrong?", "answer": "Explain [the output](../PLAN.md)."})
            for marker in ["Review the steps.", "What went wrong?", "Explain [the output](../PLAN.md).",
                           "</details>", "# Drills", "It saves a day.", "Build one.", "## Go further"]:
                with self.subTest(marker=marker), self.assertRaisesRegex(ValueError, "topics/TST.md"):
                    path.write_text(source.replace(marker, ""), encoding="utf-8")
                    site_data.topic_data(root, "TST", "Drills")


if __name__ == "__main__":
    unittest.main()
