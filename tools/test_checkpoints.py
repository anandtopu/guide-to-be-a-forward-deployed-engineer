from collections import Counter
from pathlib import Path
import re
import unittest

from roadmap import catalog


ROOT = Path(__file__).resolve().parents[1]


class CheckpointTests(unittest.TestCase):
    def test_every_question_has_choices_a_varied_key_and_published_reviews(self):
        body = (ROOT / "CHECKPOINTS.md").read_text(encoding="utf-8")
        topics = catalog(ROOT)
        parts = re.split(r"^## (Checkpoint \d · .+)$", body, flags=re.M)[1:]
        self.assertEqual(len(parts) // 2, 4)
        for title, text in zip(parts[::2], parts[1::2]):
            with self.subTest(title=title):
                questions, _, key = text.partition("<details>")
                blocks = re.findall(
                    r"^(\d+)\. \S.*\n   - A\. (\S.*)\n   - B\. (\S.*)\n   - C\. (\S.*)$", questions, re.M)
                self.assertEqual([int(b[0]) for b in blocks], list(range(1, 11)))
                self.assertTrue(all(len(set(b[1:])) == 3 for b in blocks))
                answers = re.findall(r"^(\d+)\. \*\*([ABC])\*\* — (.+)$", key, re.M)
                self.assertEqual([int(a[0]) for a in answers], list(range(1, 11)))
                self.assertGreaterEqual(min(Counter(a[1] for a in answers).get(c, 0) for c in "ABC"), 2)
                for _, _, reason in answers:
                    reviews = re.findall(r"\(lessons/([A-Z]{3}-\d\d)/README\.md\)", reason)
                    self.assertTrue(reviews and all(topics[code].available for code in reviews))


if __name__ == "__main__":
    unittest.main()
