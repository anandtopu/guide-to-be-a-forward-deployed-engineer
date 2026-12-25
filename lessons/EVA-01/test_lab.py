import tempfile
import unittest
from pathlib import Path

from lab import CASES, Score, decision, load, score


class EvaluationTests(unittest.TestCase):
    def setUp(self):
        self.rows = load()
        self.baseline = score(self.rows, "baseline")

    def test_higher_accuracy_can_hide_a_miss(self):
        candidate = score(self.rows, "candidate")
        self.assertEqual(self.baseline, Score(12, 4, 3, []))
        self.assertEqual(candidate, Score(12, 3, 0, ["T09"]))
        self.assertEqual((self.baseline.correct, candidate.correct), (9, 11))
        self.assertEqual(decision(self.baseline, candidate), "NO SHIP: missed urgent T09")

    def test_single_language(self):
        spanish = [r for r in self.rows if r["language"] == "es"]
        self.assertEqual(score(spanish, "candidate"), Score(4, 0, 0, ["T09"]))

    def test_equal_false_alarms_fail(self):
        self.assertTrue(decision(self.baseline, self.baseline).startswith("NO SHIP"))

    def test_practice_solution(self):
        for row in self.rows:
            if row["id"] in {"T09", "T10"}:
                row["candidate"] = "urgent"
        revised = score(self.rows, "candidate")
        self.assertEqual(revised, Score(12, 4, 1, []))
        self.assertEqual(decision(self.baseline, revised), "PASS: proceed to shadow testing only")

    def test_missing_spanish_urgent_case_stops_evaluation(self):
        lines = CASES.read_text(encoding="utf-8").splitlines()
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "incomplete.csv"
            path.write_text("\n".join(line for line in lines if not line.startswith("T09,")),
                            encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "both urgent and normal examples in es"):
                load(path)


if __name__ == "__main__":
    unittest.main()
