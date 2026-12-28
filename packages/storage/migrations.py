"""Migrate existing 1.2 ledgers without rewriting a single event."""

from . import recovery
import sqlite3
from contextlib import closing

VERSION = 1
STEPS = (
    (
        "CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, body TEXT NOT NULL, pending INTEGER NOT NULL)",
        "CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)",
        "INSERT OR IGNORE INTO state VALUES (1, 0, '{}')",
        "CREATE INDEX IF NOT EXISTS pending ON events(pending)",
        "CREATE TABLE IF NOT EXISTS migrations (version INTEGER PRIMARY KEY, applied TEXT DEFAULT CURRENT_TIMESTAMP)",
    ),
)


def migrate(path):
    with closing(sqlite3.connect(path, timeout=5)) as db:
        old = db.execute("PRAGMA user_version").fetchone()[0]
        if old > VERSION:
            raise ValueError("Newer database schema")
        if old == VERSION:
            return
        if db.execute("SELECT 1 FROM sqlite_master WHERE name='state'").fetchone():
            recovery.rotate(path, upgrade=True)
        with db:
            db.execute("BEGIN IMMEDIATE")
            start = db.execute("PRAGMA user_version").fetchone()[0]
            for index in range(start, VERSION):
                for command in STEPS[index]:
                    db.execute(command)
                db.execute("INSERT INTO migrations(version) VALUES (?)", (index + 1,))
                db.execute(f"PRAGMA user_version={index + 1}")
            recovery.check(db)
