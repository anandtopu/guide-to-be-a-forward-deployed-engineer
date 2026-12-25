"""Check the lesson-to-workbook contract without a browser or network access."""

import unittest

from quiz import END, START, parse_quiz, render, review_text


LESSON = """# DSC-01 · Scope

## Key idea

A **pilot** is a small [trial](../DSC-01/README.md).

## Scenario

> How long did case `A` wait?

```mermaid
flowchart LR
    A --> B
```

## Quiz

1. What is the unit?
   - A. Minutes
   - B. Dollars
   - C. Tickets

2. What changed?
   - A. Cost
   - B. Speed
   - C. Headcount

3. Which queue?
   - A. North
   - B. East
   - C. West

<details>
<summary>Answers and explanations</summary>

1. **A** — The clock measures minutes.
2. **B** — The wait fell.
3. **C** — Case `A` was in West.

</details>

## Interview
"""


class QuizTests(unittest.TestCase):
    def test_correct_choice_and_explanation(self):
        questions = parse_quiz(LESSON)
        self.assertEqual([q["choices"][q["correct"]] for q in questions], ["Minutes", "Speed", "West"])
        self.assertEqual(questions[2]["explanation"], "Case A was in West.")

    def test_reject_invalid_quiz(self):
        for old, new in [
            ("## Quiz", "## Quiz\n## Quiz"),
            ("2. What changed?", "2. What is the unit?"),
            ("3. Which queue?", "4. Which queue?"),
            ("   - A. North", ""),
            ("B. East", "B. North"),
            ("<details>", ""),
            ("1. **A**", "1. **D**"),
            ("2. **B**", "3. **B**"),
            ("The wait fell.", ""),
            ("</details>", ""),
        ]:
            with self.subTest(old=old), self.assertRaises(ValueError):
                parse_quiz(LESSON.replace(old, new))

    def test_offline_recap_excludes_formatting_and_diagram(self):
        self.assertEqual(review_text(LESSON, "Key idea"), "A pilot is a small trial.")
        self.assertEqual(review_text(LESSON, "Scenario"), "How long did case A wait?")
        with self.assertRaises(ValueError):
            review_text(LESSON, "Missing")

    def test_workbook_is_stable_and_cannot_close_the_script(self):
        original = f"<script>\n{START}\n{END}\n</script>"
        data = [{"title": "Café </script>"}]
        generated = render(original, data)
        self.assertEqual(generated.count("</script>"), 1)
        self.assertIn("Café", generated)
        self.assertEqual(render(generated, data), generated)
        self.assertNotEqual(render(generated, []), generated)
        for broken in [original * 2, END + START, original.replace(END, "")]:
            with self.assertRaises(ValueError):
                render(broken, data)
