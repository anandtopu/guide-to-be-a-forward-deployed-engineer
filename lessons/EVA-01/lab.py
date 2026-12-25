"""Evaluate two sets of simulated ticket predictions on the same cases."""

import csv
import sys
from dataclasses import dataclass
from pathlib import Path

CASES = Path(__file__).with_name("tickets.csv")
LANGUAGES = ("en", "es")
LABELS = {"urgent", "normal"}


def load(path=CASES):
    with open(path, encoding="utf-8", newline="") as file:
        rows = list(csv.DictReader(file))
    seen = set()
    for row in rows:
        if not row["id"] or row["id"] in seen:
            raise ValueError("Every case needs a unique ID")
        seen.add(row["id"])
        if row["language"] not in LANGUAGES:
            raise ValueError(f"Unexpected language on {row['id']}")
        for column in ("expected", "baseline", "candidate"):
            if row[column] not in LABELS:
                raise ValueError(f"Invalid {column} label on {row['id']}")
    for language in LANGUAGES:
        actual = {row["expected"] for row in rows if row["language"] == language}
        if actual != LABELS:
            raise ValueError(f"Need both urgent and normal examples in {language}")
    return rows


@dataclass
class Score:
    total: int
    caught: int
    false_alarms: int
    missed: list[str]

    @property
    def correct(self):
        return self.total - self.false_alarms - len(self.missed)


def score(rows, column):
    caught = false_alarms = 0
    missed = []
    for row in rows:
        if row["expected"] == "urgent":
            if row[column] == "urgent":
                caught += 1
            else:
                missed.append(row["id"])
        elif row[column] == "urgent":
            false_alarms += 1
    return Score(len(rows), caught, false_alarms, missed)


def decision(baseline, candidate):
    if candidate.missed:
        return "NO SHIP: missed urgent " + ", ".join(candidate.missed)
    if candidate.false_alarms >= baseline.false_alarms:
        return "NO SHIP: false alarms did not decrease"
    return "PASS: proceed to shadow testing only"


def report(rows):
    for language in ("all", *LANGUAGES):
        group = [r for r in rows if language == "all" or r["language"] == language]
        for column in ("baseline", "candidate"):
            s = score(group, column)
            print(f"{language} {column}: correct {s.correct}/{s.total}, "
                  f"urgent caught {s.caught}/{s.caught + len(s.missed)}, "
                  f"false alarms {s.false_alarms}")
    print(decision(score(rows, "baseline"), score(rows, "candidate")))


if __name__ == "__main__":
    report(load(sys.argv[1] if len(sys.argv) > 1 else CASES))
