"""Exercise the offline CLI against a disposable miniature catalog."""

from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
from pathlib import Path
import tempfile
import unittest

import roadmap

CATALOG = """## DSC
| ID | Skill | Needs | Practice and pass check |
| --- | --- | --- | --- |
| DSC-01 | [Ask](lessons/DSC-01/README.md) | — | Map a workflow. |
| DSC-02 | Measure | DSC-01 | Set a target. |
| DSC-03 | Demo | DSC-02, DSC-01 | Record a demo. |
| DSC-04 | Plan | — | Plan the pilot. |
| DSC-05 | Write | — | Email a client. |
| DSC-06 | Sketch | — | Draw a map. |
"""

LESSON = """# DSC-01 · Ask
[Catalog](../../CATALOG.md#dsc)
**20 minutes** · Basic · Paper
**Goal.** Trace a delay.
## Before you start
**You should be able to**
- Read a table.

**Words to know**
- **Event.** One thing that happened. New in this lesson.
- **Delay.** Time spent waiting. New in this lesson.
- **Owner.** The person who acts next. New in this lesson.

**Ready check**
<details>
<summary>What is an event?</summary>
One thing that happened.
</details>
<details>
<summary>Who is the owner?</summary>
The person who acts next.
</details>
## Key idea
Follow one event.
## Scenario
```mermaid
flowchart LR
    A --> B
```
## Worked example
Trace one event.
```mermaid
flowchart LR
    B --> C
```
## Field case
### A second delivery
What if two delays overlap?
<details>
<summary>Check the timeline</summary>
Count the overlap once.
</details>
## Practice
### 1. Basic · Trace it
<details>
<summary>Answer</summary>
Two minutes
</details>
### 2. Intermediate · Repeat it
<details>
<summary>Answer</summary>
Three minutes
</details>
### 3. Advanced · Defend it
<details>
<summary>Answer</summary>
Four minutes
</details>
## Quiz
## Interview
## Go deeper
### In the field
Queues hide delays.
### A real case
[A public report](https://case.example) describes one.
### Project task
Time ten events.
### Keep learning
- [One](https://one.example)
- [Two](https://two.example)
- [Three](https://three.example)
## Sources
- [Four](https://four.example)
- [Five](https://five.example)
"""


class RoadmapTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.catalog = self.root / "CATALOG.md"
        self.catalog.write_text(CATALOG, encoding="utf-8")
        self.lesson = self.root / "lessons/DSC-01/README.md"
        self.lesson.parent.mkdir(parents=True)
        self.lesson.write_text(LESSON, encoding="utf-8")

    def cli(self, command, status=0):
        output = StringIO()
        with redirect_stderr(output), redirect_stdout(output):
            result = roadmap.main(command.split(), self.root)
        self.assertEqual(result, status, output.getvalue())
        return output.getvalue()

    def test_check_and_path(self):
        self.assertIn("6 topics", self.cli("check"))
        rows = self.cli("path DSC-03 DSC-01 DSC-04").splitlines()
        self.assertEqual([r.split()[0] for r in rows], ["DSC-01", "DSC-02", "DSC-03", "DSC-04"])
        self.assertIn("available", rows[0])
        self.assertIn("planned", rows[1])
        self.assertIn("Unknown", self.cli("path DSC-99", 1))

    def test_next_and_draft(self):
        rows = self.cli("next").splitlines()
        self.assertEqual([r.split()[0] for r in rows], ["DSC-02", "DSC-04", "DSC-05"])
        template = self.root / "templates/lesson.md"
        template.parent.mkdir()
        template.write_text("# {{ID}} {{SKILL}} {{NEEDS}} {{PRACTICE}} TODO")
        self.cli("new DSC-02")
        self.assertIn("(draft)", self.cli("next"))
        self.assertIn("Unlinked", self.cli("check", 1))
        self.assertIn("overwrite", self.cli("new DSC-02", 1))
        draft = self.root / "lessons/DSC-02/README.md"
        self.assertEqual(draft.read_text(), "# DSC-02 Measure DSC-01 Set a target. TODO")

    def test_skip_website_dependencies_and_output(self):
        for directory in ("node_modules", "dist"):
            path = self.root / directory
            path.mkdir()
            (path / "README.md").write_text("[internal](missing.md)", encoding="utf-8")
        self.cli("check")
        (self.root / "README.md").write_text("[broken](missing.md)", encoding="utf-8")
        self.assertIn("broken link", self.cli("check", 1))

    def test_bad_catalog(self):
        for old, new in [
            ("DSC-03 |", "DSC-02 |"), ("| DSC-02, DSC-01 |", "| DSC-05 |"),
            ("DSC-04", "ds4"), ("Set a target.", ""), ("DSC-01/README", "DSC-02/README"),
        ]:
            with self.subTest(new=new):
                self.catalog.write_text(CATALOG.replace(old, new), encoding="utf-8")
                self.cli("check", 1)

    def test_incomplete_lesson_and_links(self):
        for token in ("# DSC-01", "**Goal.**", "## Key idea", "## Worked example", "## Practice",
                      "## Field case", "### A second delivery", "<summary>Check the timeline",
                      "### 2.", "<summary>", "## Quiz", "mermaid", "CATALOG.md",
                      "https://five.example", "· Basic ·", "## Before you start",
                      "**Words to know**", "- **Owner.**", "<summary>Who is the owner?", "Advanced · Defend",
                      "3. Advanced", "```mermaid\nflowchart LR\n    B --> C\n```", "## Go deeper", "### Project task", "https://case.example",
                      "https://three.example"):
            with self.subTest(token=token):
                self.lesson.write_text(LESSON.replace(token, "broken"), encoding="utf-8")
                self.cli("check", 1)
        for marker in ("TODO", "{{ID}}"):
            self.lesson.write_text(LESSON + marker, encoding="utf-8")
            self.assertIn("unfinished", self.cli("check", 1))
        self.lesson.unlink()
        self.cli("check", 1)

    def test_a_lesson_builds_only_on_its_level_or_below(self):
        self.catalog.write_text(CATALOG.replace("| DSC-02 | Measure |",
                                "| DSC-02 | [Measure](lessons/DSC-02/README.md) |"), encoding="utf-8")
        second = self.root / "lessons/DSC-02/README.md"
        second.parent.mkdir()
        body = LESSON.replace("DSC-01", "DSC-02").replace("- Read a table.",
                              "- Finish [DSC-01](../DSC-01/README.md).")
        second.write_text(body, encoding="utf-8")
        self.cli("check")
        self.lesson.write_text(LESSON.replace("· Basic ·", "· Advanced ·"), encoding="utf-8")
        self.assertIn("builds on DSC-01, which is Advanced", self.cli("check", 1))
        second.write_text(body.replace("- Finish [DSC-01](../DSC-01/README.md).", "- Read."), encoding="utf-8")
        self.assertIn("must link DSC-01", self.cli("check", 1))
