import unittest

from maps import END, START, render, topic_map
from roadmap import Topic


TOPICS = {t.id: t for t in [
    Topic("AAA-01", "Plan (first)", (), "x", True),
    Topic("BBB-01", "Build", ("AAA-01",), "x", True),
    Topic("BBB-02", "Test", ("BBB-01", "AAA-01"), "x", True),
]}


class MapTests(unittest.TestCase):
    def test_edges_and_outside_prerequisites(self):
        block = topic_map(TOPICS, "BBB")
        self.assertEqual(block.count("-->"), 1 + 2)  # One edge and two comment endings.
        self.assertIn("BBB01 --> BBB02", block)
        self.assertEqual(block.count("(../lessons/AAA-01/README.md)"), 1)

    def test_sparse_topics_show_outside_prerequisites(self):
        topics = {t.id: t for t in [
            Topic("AAA-01", "Plan", (), "x", True),
            Topic("CCC-01", "One", ("AAA-01",), "x", True),
            Topic("CCC-02", "Two", ("AAA-01",), "x", True)]}
        block = topic_map(topics, "CCC")
        self.assertIn("flowchart LR", block)
        self.assertIn("    AAA01[AAA-01]\n", block)
        self.assertIn("AAA01 --> CCC02", block)

    def test_titles_cannot_break_the_diagram(self):
        self.assertIn("AAA01[AAA-01<br/>Plan first]", topic_map(TOPICS, "AAA"))
        self.assertNotIn("From other topics", topic_map(TOPICS, "AAA"))

    def test_long_titles_wrap(self):
        topics = {"AAA-01": Topic("AAA-01", "Diagnosing a system you cannot reach", (), "x", True)}
        self.assertIn("[AAA-01<br/>Diagnosing a<br/>system you cannot<br/>reach]", topic_map(topics, "AAA"))

    def test_insert_then_update_in_place(self):
        body = "# Topic\n\nIntro.\n\n## Lessons\n\nList.\n"
        first = render(body, topic_map(TOPICS, "AAA"))
        self.assertLess(first.index(END), first.index("## Lessons"))
        self.assertEqual(render(first, topic_map(TOPICS, "AAA")), first)
        second = render(first, topic_map(TOPICS, "BBB"))
        self.assertEqual(second.count("## How the lessons connect"), 1)
        self.assertTrue(second.endswith("## Lessons\n\nList.\n"))

    def test_reject_damaged_markers(self):
        for body in [START, END + START, "# No sections"]:
            with self.assertRaises(ValueError):
                render(body, "x")


if __name__ == "__main__":
    unittest.main()
