import unittest

from levels import END, PLAN_END, START, duration, plan_block, replace, topic_block


def lesson(code, level, needs=(), kind=""):
    return {"id": code, "title": f"Title {code}", "level": level, "kind": kind, "minutes": 45,
            "goal": f"Goal {code}.", "needs": needs, "case": f"Case {code}"}


LESSONS = {l["id"]: l for l in [
    lesson("AAA-01", "Basic"),
    lesson("AAA-02", "Intermediate", ("AAA-01",)),
    lesson("BBB-01", "Intermediate", ("AAA-02",), "Project"),
    lesson("BBB-02", "Advanced", ("BBB-01",)),
    lesson("CCC-01", "Advanced", ("AAA-02",)),
]}


class LevelTests(unittest.TestCase):
    def test_lessons_are_grouped_and_keep_their_topic_number(self):
        block = topic_block(LESSONS, "BBB")
        self.assertLess(block.index("### Intermediate"), block.index("#### 1. [Title BBB-01]"))
        self.assertLess(block.index("### Advanced"), block.index("#### 2. [Title BBB-02]"))
        self.assertIn("BBB-01 · 45 min · Project · [Worked example]", block)
        self.assertIn("[Field case · Case BBB-02](../lessons/BBB-02/README.md#field-case)", block)

    def test_an_empty_level_points_to_other_topics(self):
        block = topic_block(LESSONS, "BBB")
        basic = block.split("### Basic")[1].split("### Intermediate")[0]
        self.assertIn("no Basic lessons", basic)
        self.assertIn("[AAA-01 · Title AAA-01](../lessons/AAA-01/README.md)", basic)
        self.assertNotIn("AAA-02", basic)
        advanced = topic_block(LESSONS, "AAA").split("### Advanced")[1]
        self.assertIn("Take these skills further", advanced)
        self.assertIn("CCC-01", advanced)
        self.assertNotIn("BBB-02", advanced)

    def test_plan_lists_every_level_with_its_time(self):
        block = plan_block(LESSONS, {"AAA": "First", "BBB": "Second", "CCC": "Third"})
        self.assertIn("| [Intermediate](#intermediate-lessons) | 2 | 1h 30m |", block)
        self.assertIn("| [Third](topics/CCC.md) | [CCC-01](lessons/CCC-01/README.md) Title CCC-01 |", block)
        self.assertTrue(block.endswith(PLAN_END))
        self.assertEqual([duration(m) for m in (45, 60, 125)], ["45 min", "1h", "2h 5m"])

    def test_replace_a_written_list_then_update_in_place(self):
        body = "# Topic\n\nIntro.\n\n## Lessons\n\nOld list.\n\n## Try it\n\nTask.\n"
        first = replace(body, START, END, f"{START}\nNew\n{END}", ["Lessons"])
        self.assertNotIn("Old list", first)
        self.assertTrue(first.endswith("## Try it\n\nTask.\n"))
        self.assertEqual(replace(first, START, END, f"{START}\nNew\n{END}", ["Lessons"]), first)
        placed = replace(body, START, END, "BLOCK", insert_before="Try it")
        self.assertIn("Old list.\n\nBLOCK\n\n## Try it\n", placed)
        for broken in [START, END + START, "# No sections"]:
            with self.assertRaises(ValueError):
                replace(broken, START, END, "x", ["Lessons"])


if __name__ == "__main__":
    unittest.main()
