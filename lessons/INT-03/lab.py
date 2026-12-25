"""Simulate two deliveries of one ticket.created event. No HTTP server needed."""

import sqlite3
from contextlib import closing


EVENT = ("alder", "evt-731", "Shipping label printer offline")


def setup(db):
    db.execute("""
        CREATE TABLE tickets (
            id INTEGER PRIMARY KEY,
            account TEXT NOT NULL,
            event_id TEXT NOT NULL,
            subject TEXT NOT NULL,
            UNIQUE (account, event_id)
        )
    """)


def receive(db, account, event_id, subject, *, lose_reply=False):
    """Process a verified event on a connection with no pending work."""
    if not all(isinstance(s, str) and s.strip() for s in (account, event_id, subject)):
        raise ValueError("account, event_id and subject must all be nonempty strings")

    with db:
        db.execute("""
            INSERT INTO tickets (account, event_id, subject) VALUES (?, ?, ?)
            ON CONFLICT (account, event_id) DO NOTHING
        """, (account, event_id, subject))
        ticket_id, original = db.execute(
            "SELECT id, subject FROM tickets WHERE account = ? AND event_id = ?",
            (account, event_id),
        ).fetchone()
        if subject != original:
            raise ValueError("same key, different subject")

    # The commit succeeded. Only the reply to the sender goes missing.
    if lose_reply:
        raise TimeoutError("response lost after commit")
    return ticket_id


def main():
    with closing(sqlite3.connect(":memory:")) as db:
        setup(db)
        try:
            receive(db, *EVENT, lose_reply=True)
        except TimeoutError as error:
            print(f"Attempt 1: {error}")
        print(f"Attempt 2: received ticket {receive(db, *EVENT)}")
        rows = db.execute("SELECT id, account, event_id, subject FROM tickets").fetchall()
        print(f"Stored tickets: {len(rows)}")
        assert rows == [(1, *EVENT)], rows


if __name__ == "__main__":
    main()
