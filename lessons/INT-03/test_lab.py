import sqlite3
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, call

from lab import EVENT, receive, setup

if __name__ == "__main__" and "--practice" in sys.argv:
    sys.argv.remove("--practice")
    from my_retry import send_with_retry
else:
    from retry_solution import send_with_retry


class ReceiverTests(unittest.TestCase):
    def setUp(self):
        self.directory = TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.path = Path(self.directory.name) / "demo.sqlite"
        self.db = sqlite3.connect(self.path)
        self.addCleanup(self.db.close)
        setup(self.db)

    def test_lost_reply_then_reconnect(self):
        with self.assertRaises(TimeoutError):
            receive(self.db, *EVENT, lose_reply=True)
        self.db.close()
        fresh = sqlite3.connect(self.path)
        self.addCleanup(fresh.close)
        stored = fresh.execute("SELECT id FROM tickets").fetchall()
        self.assertEqual(len(stored), 1)
        self.assertEqual(receive(fresh, *EVENT), stored[0][0])
        self.assertEqual(fresh.execute("SELECT id FROM tickets").fetchall(), stored)

    def test_same_event_id_in_two_accounts(self):
        original = receive(self.db, *EVENT)
        self.assertNotEqual(receive(self.db, "birch", EVENT[1], EVENT[2]), original)

    def test_two_events_can_have_the_same_subject(self):
        original = receive(self.db, *EVENT)
        self.assertNotEqual(receive(self.db, EVENT[0], "evt-732", EVENT[2]), original)

    def test_changed_subject_requires_investigation(self):
        receive(self.db, *EVENT)
        with self.assertRaises(ValueError):
            receive(self.db, EVENT[0], EVENT[1], "Wrong parcel")
        self.assertEqual(self.db.execute("SELECT subject FROM tickets").fetchall(), [(EVENT[2],)])

    def test_missing_key_writes_nothing(self):
        with self.assertRaises(ValueError):
            receive(self.db, EVENT[0], " ", EVENT[2])
        self.assertEqual(self.db.execute("SELECT * FROM tickets").fetchall(), [])


class RetryTests(unittest.TestCase):
    def test_immediate_success(self):
        send, wait = Mock(return_value=17), Mock()
        self.assertEqual(send_with_retry(send, wait), 17)
        send.assert_called_once_with()
        wait.assert_not_called()

    def test_lost_reply_then_success(self):
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        setup(db)
        lost = iter([True, False])
        wait = Mock()

        def send():
            return receive(db, *EVENT, lose_reply=next(lost))

        self.assertEqual(send_with_retry(send, wait), 1)
        self.assertEqual(db.execute("SELECT COUNT(*) FROM tickets").fetchone(), (1,))
        wait.assert_called_once_with(1)

    def test_timeouts_have_a_limit(self):
        trace = Mock()
        trace.send.side_effect = [TimeoutError("first"), TimeoutError("second"), TimeoutError("last")]
        with self.assertRaisesRegex(TimeoutError, "last"):
            send_with_retry(trace.send, trace.wait)
        self.assertEqual(
            trace.mock_calls, [call.send(), call.wait(1), call.send(), call.wait(2), call.send()]
        )

    def test_validation_failure_stops_retries(self):
        send = Mock(side_effect=[TimeoutError(), ValueError("key conflict")])
        wait = Mock()
        with self.assertRaisesRegex(ValueError, "key conflict"):
            send_with_retry(send, wait)
        self.assertEqual(send.call_count, 2)
        wait.assert_called_once_with(1)


if __name__ == "__main__":
    unittest.main()
