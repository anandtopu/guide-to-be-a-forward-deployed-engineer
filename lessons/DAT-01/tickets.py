"""Read a ticket's current owner from its assignment history."""

import sqlite3
from contextlib import closing


def setup(db):
    db.execute("PRAGMA foreign_keys = ON")
    db.execute("CREATE TABLE accounts (account TEXT NOT NULL PRIMARY KEY)")
    db.execute("""
        CREATE TABLE tickets (
            account TEXT NOT NULL REFERENCES accounts(account),
            number INTEGER NOT NULL,
            PRIMARY KEY (account, number)
        )
    """)
    db.execute("""
        CREATE TABLE assignments (
            account TEXT NOT NULL,
            number INTEGER NOT NULL,
            step INTEGER NOT NULL CHECK (step > 0),
            owner TEXT NOT NULL,
            PRIMARY KEY (account, number, step),
            FOREIGN KEY (account, number) REFERENCES tickets(account, number)
        )
    """)
    db.executemany("INSERT INTO accounts VALUES (?)", [("Alder",), ("Birch",)])
    db.executemany("INSERT INTO tickets VALUES (?, ?)", [
        ("Alder", 42), ("Birch", 42), ("Alder", 43),
    ])
    db.executemany("INSERT INTO assignments VALUES (?, ?, ?, ?)", [
        ("Alder", 42, 1, "Mei"),
        ("Birch", 42, 1, "Sam"),
        ("Alder", 42, 2, "Inez"),
    ])


def owners(db):
    for account, number in db.execute("SELECT account, number FROM tickets ORDER BY account, number"):
        latest = db.execute("""
            SELECT owner FROM assignments
            WHERE account = ? AND number = ?
            ORDER BY step DESC LIMIT 1
        """, (account, number)).fetchone()
        yield account, number, latest[0] if latest else "unassigned"


if __name__ == "__main__":
    with closing(sqlite3.connect(":memory:")) as db:
        setup(db)
        for account, number, owner in owners(db):
            print(f"{account} #{number} -> {owner}")
