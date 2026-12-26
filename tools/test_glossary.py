from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from glossary import render, words
from roadmap import Topic


def lesson(*lines):
    return "# X\n\n## Before you start\n\n**Words to know**\n" + "\n".join(lines) + "\n\n## Key idea\n\n- **Not a term.** Body text.\n"


class GlossaryTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.topics = {t.id: t for t in [
            Topic("AAA-01", "First", (), "x", True), Topic("AAA-02", "Second", ("AAA-01",), "x", True)]}

    def write(self, code, body):
        file = self.root / "lessons" / code / "README.md"
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(body, encoding="utf-8")

    def test_the_teaching_lesson_supplies_the_definition(self):
        self.write("AAA-01", lesson("- **Retry.** Sending a request again. New in this lesson.",
                                    "- **API.** A way for programs to talk."))
        self.write("AAA-02", lesson("- **retry.** A second try. Taught in [AAA-01](../AAA-01/README.md).",
                                    "- **Queue.** A line of waiting work. New in this lesson."))
        entries = words(self.root, self.topics)
        self.assertEqual([e["term"] for e in entries], ["API", "Queue", "Retry"])
        retry = entries[2]
        self.assertEqual((retry["text"], retry["home"], retry["uses"]),
                         ("Sending a request again.", "AAA-01", ["AAA-01", "AAA-02"]))
        page = render(entries, self.topics)
        self.assertIn("**Retry.** Sending a request again. Learn it in [AAA-01 · First](lessons/AAA-01/README.md). "
                      "Also used in [AAA-02](lessons/AAA-02/README.md).", page)
        self.assertIn("**API.** A way for programs to talk. Also used in [AAA-01]", page)
        self.assertIn("[A](#a) · [Q](#q) · [R](#r)", page)
        self.assertNotIn("Not a term", page)

    def test_reject_an_unknown_lesson_or_an_empty_definition(self):
        self.write("AAA-02", lesson("- **Queue.** New in this lesson."))
        self.write("AAA-01", lesson("- **Retry.** Again. Taught in [ZZZ-09](../ZZZ-09/README.md)."))
        with self.assertRaisesRegex(ValueError, "unknown lesson ZZZ-09"):
            words(self.root, self.topics)
        self.write("AAA-01", lesson("- **Retry.** Again."))
        with self.assertRaisesRegex(ValueError, "definition for 'Queue'"):
            words(self.root, self.topics)


if __name__ == "__main__":
    unittest.main()
