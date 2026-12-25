import sqlite3
import unittest

from tickets import owners, setup


class TicketTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        setup(self.db)

    def test_handoff_preserves_history_and_other_accounts(self):
        self.assertEqual(list(owners(self.db)), [
            ("Alder", 42, "Inez"), ("Alder", 43, "unassigned"), ("Birch", 42, "Sam"),
        ])
        history = self.db.execute(
            "SELECT owner FROM assignments WHERE account = 'Alder' AND number = 42 ORDER BY step"
        )
        self.assertEqual(history.fetchall(), [("Mei",), ("Inez",)])

    def test_duplicate_ticket_within_an_account(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO tickets VALUES ('Alder', 42)")

    def test_assignment_requires_a_ticket_in_the_same_account(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO assignments VALUES ('Birch', 43, 1, 'Jo')")

    def test_two_owners_cannot_share_one_step(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO assignments VALUES ('Alder', 42, 2, 'Jo')")
