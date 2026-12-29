"""Transactional local state and an idempotent outbox for immutable sync files."""

from contextlib import contextmanager
import json
from pathlib import Path
import sqlite3
import re
from packages.storage import migrations


class Conflict(ValueError):
    """Another client has committed a newer state."""


def encode(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False)


class Store:
    def __init__(self, root, space, valid, bank):
        self.space = space
        self.valid = valid
        self.bank = bank
        root.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.path = root / (space + ".sqlite3")
        migrations.migrate(self.path)

    @contextmanager
    def transaction(self):
        db = sqlite3.connect(self.path, timeout=4)
        try:
            db.execute("PRAGMA synchronous=FULL")
            db.execute("BEGIN IMMEDIATE")
            yield db
            db.commit()
        except BaseException:
            db.rollback()
            raise
        finally:
            db.close()

    def validate_session(self, session):
        if session is None:
            return
        if not isinstance(session, dict) or session.get("type") not in ("study", "exam"):
            raise ValueError("Unknown session")
        if "uid" in session and not re.fullmatch("[a-f0-9]{32}",session["uid"]):
            raise ValueError("Invalid session ID")
        if type(session.get("opened",0)) is not int or type(session.get("advanced",False)) is not bool:
            raise ValueError("Invalid session metadata")
        if session["type"] == "exam":
            ids = session["ids"]
            if "adaptiveWeights" in session:
                weights = session["adaptiveWeights"]
                if (not isinstance(weights, list) or len(weights) != len({q["domain"] for q in self.bank.values()})
                        or any(type(w) not in (int, float) or not 0 < w <= 100 for w in weights)
                        or abs(sum(weights)-100) > .001 or not 100 <= len(ids) <= 158
                        or len(session["results"]) > 150):
                    raise ValueError("Invalid adaptive assessment")
            if (
                not isinstance(ids, list)
                or not ids
                or len(ids) > 500
                or len(set(ids)) != len(ids)
                or any(k not in self.bank for k in ids)
                or type(session["end"]) is not int
                or not isinstance(session["results"], list)
                or len(session["results"]) > len(ids)
            ):
                raise ValueError("Invalid exam")
            index = len(session["results"])
            expected = self.bank[ids[index]]["choices"] if index < len(ids) else []
            if not isinstance(session["options"], list) or sorted(session["options"]) != sorted(
                expected
            ):
                raise ValueError("Invalid exam options")
            for i, result in enumerate(session["results"]):
                if result["key"] != ids[i] or result["value"] not in self.bank[ids[i]]["choices"]:
                    raise ValueError("Invalid exam response")
        else:
            q = self.bank[session["key"]]
            if (
                not isinstance(session["options"], list)
                or not isinstance(session["recent"], list)
                or session["hits"] > session["attempts"]
                or sorted(session["options"]) != sorted(q["choices"])
                or session["selection"] not in [None, *q["choices"]]
                or type(session["day"]) is not int
                or not 0 <= session["day"] <= max(q["day"] for q in self.bank.values())
                or any(
                    type(session[k]) is not int or session[k] < 0
                    for k in ("attempts", "hits", "filter")
                )
                or session["mode"] not in ("Case", "Recall", "Mixed")
                or not 0 <= session["filter"] <= max(item["domain"] for item in self.bank.values())
            ):
                raise ValueError("Invalid practice state")
            if "tutor" in session:
                self.validate_tutor(session)
            for values in (session["queue"], session["recent"]):
                if values is not None and (
                    not isinstance(values, list) or any(k not in self.bank for k in values)
                ):
                    raise ValueError("Unknown question")

    def validate_tutor(self, session):
        tutor = session["tutor"]
        if (not isinstance(tutor, dict) or set(tutor) - {"phase", "pending", "previous"}
                or tutor.get("phase") not in ("mix", "review", "contrast", "concept", "retry")
                or session["queue"] is not None or session["mode"] != "Mixed"
                or session["day"] or session["filter"] or session.get("advanced")
                or not session.get("uid") or len(session["recent"]) > 5
                or ("previous" in tutor and tutor["previous"] not in self.bank)):
            raise ValueError("Invalid tutor state")
        pending = tutor.get("pending")
        if not isinstance(pending, list) or len(pending) > 14:
            raise ValueError("Invalid tutor plan")
        seen = set()
        day = self.bank[session["key"]]["day"]
        for step in pending:
            if (not isinstance(step, dict) or set(step) != {"key", "phase"}
                    or step["phase"] not in ("contrast", "concept", "retry")
                    or not isinstance(step["key"], str) or step["key"] in seen
                    or self.bank.get(step["key"], {}).get("day") != day):
                raise ValueError("Invalid tutor step")
            seen.add(step["key"])
        if session["selection"] is not None:
            if (session["selection"] == self.bank[session["key"]]["answer"]
                    or not pending or pending[-1] != {"key": session["key"], "phase": "retry"}):
                raise ValueError("Invalid retry target")
        elif session["key"] in seen:
            raise ValueError("Duplicate tutor target")

    def validate_state(self, state):
        if not isinstance(state, dict) or set(state) - {
            "session",
            "widgets", "weekly", "plan", "summary", "hotkeys",
            "alerts",
            "focus",
            "stars",
            "theme",
            "scale",
            "target",
        }:
            raise ValueError("Invalid preferences")
        if (
            state.get("theme", "dark") not in ("light", "dark", "contrast")
            or state.get("scale", 100) not in (100, 110, 125)
            or state.get("target", 10) not in (5, 10, 20, 30, 50)
        ):
            raise ValueError("Invalid setting")
        if any(type(state.get(k, True)) is not bool for k in ("focus", "alerts", "widgets", "weekly", "plan", "summary", "hotkeys")):
            raise ValueError("Invalid switch")
        stars = state.get("stars", [])
        if (
            not isinstance(stars, list)
            or len(stars) != len(set(stars))
            or len(stars) > len(self.bank)
            or any(k not in self.bank for k in stars)
        ):
            raise ValueError("Invalid saved prompts")
        self.validate_session(state.get("session"))

    def insert(self, db, event, pending):
        if not self.valid(event):
            raise ValueError("Invalid event")
        body = encode(event)
        cursor = db.execute(
            "INSERT OR IGNORE INTO events VALUES (?,?,?)", (event["id"], body, pending)
        )
        if cursor.rowcount:
            return True
        if db.execute("SELECT body FROM events WHERE id=?", (event["id"],)).fetchone()[0] != body:
            raise Conflict("Duplicate ID with different content")
        return False

    def commit(self, revision, state, events):
        if type(revision) is not int or revision < 0:
            raise ValueError("Invalid revision")
        self.validate_state(state)
        if not isinstance(events, list):
            raise ValueError("Expected events")
        with self.transaction() as db:
            changed = db.execute(
                "UPDATE state SET revision=revision+1,body=? WHERE id=1 AND revision=?",
                (encode(state), revision),
            )
            if not changed.rowcount:
                raise Conflict("Newer changes exist. Reload this window before editing.")
            for event in events:
                self.insert(db, event, 1)
        return revision + 1

    def snapshot(self, legacy=()):
        with self.transaction() as db:
            added = sum(self.insert(db, e, 0) for e in legacy)
            if added:
                db.execute("UPDATE state SET revision=revision+1")
            revision, body = db.execute("SELECT revision,body FROM state").fetchone()
            events = [json.loads(row[0]) for row in db.execute("SELECT body FROM events")]
        events.sort(key=lambda e: (e["at"], e["id"]))
        return dict(space=self.space, revision=revision, state=json.loads(body), events=events)

    def flush(self, write):
        # A failed mirror never rolls back a committed answer. Replay on next load.
        try:
            with self.transaction() as db:
                rows = db.execute("SELECT id,body FROM events WHERE pending=1 LIMIT 128").fetchall()
            # Never wait on a sync mount while holding a write lock.
            delivered = []
            for key, body in rows:
                try:
                    write(json.loads(body))
                    delivered.append((key,))
                except (OSError, ValueError):
                    break
            with self.transaction() as db:
                db.executemany("UPDATE events SET pending=0 WHERE id=?", delivered)
                return bool(db.execute("SELECT 1 FROM events WHERE pending=1").fetchone())
        except (OSError, ValueError, sqlite3.Error):
            return True

    def restore(self, revision, archive):
        if archive.get("space") != self.space or archive.get("format") != "summit-backup-1":
            raise ValueError("Wrong course or backup version")
        snapshot = self.snapshot()
        state = snapshot["state"]
        self.validate_state(archive["state"])
        # Restore preferences and interrupted work only into a fresh installation.
        if not state:
            state = archive["state"]
        else:
            state["stars"] = sorted(
                set(state.get("stars", [])) | set(archive["state"].get("stars", []))
            )
        return self.commit(revision, state, archive["events"])
