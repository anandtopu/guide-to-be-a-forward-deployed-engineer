import unittest

from example import MARKER, ROOT, example, verify


class ExampleTests(unittest.TestCase):
    body = f"""{MARKER}
```python
print("café")
```

```text
café
```
"""

    def test_valid_pair(self):
        self.assertEqual(verify(self.body), "café\n")

    def test_pickup_lab_and_delayed_upload(self):
        plan = (ROOT / "PLAN.md").read_text(encoding="utf-8")
        code, expected = example(plan)
        extra = plan.split("<!-- pickup-replay -->\n```python\n", 1)[1].split("```", 1)[0]
        combined = plan.replace(code, code + extra, 1)
        self.assertEqual(verify(combined), expected)

    def test_changed_result(self):
        with self.assertRaisesRegex(ValueError, "Expected"):
            verify(self.body.replace("café", "tea", 1))

    def test_error_after_print(self):
        with self.assertRaisesRegex(ValueError, "AssertionError"):
            verify(self.body.replace("print", "assert False\nprint"))

    def test_reject_unpaired_or_duplicate_examples(self):
        for body in [self.body.replace("text", "python"), self.body * 2]:
            with self.assertRaises(ValueError):
                example(body)
