"""Private snapshot rotation and offline recovery. Never overwrite a live database."""

import json
import os
import sqlite3
import tempfile
import time
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

POLICY = {"session": 10, "daily": 14, "weekly": 8, "monthly": 12, "upgrade": 5}


def diagnostic(root, code, error):
    # Error strings can contain private user paths, notes and tokens.
    try:
        path = root / "diagnostics.jsonl"
        if path.exists() and path.stat().st_size > 100_000:
            path.replace(path.with_suffix(".previous"))
        with path.open("a") as log:
            print(
                json.dumps(dict(at=int(time.time()), code=code, error=type(error).__name__)),
                file=log,
            )
    except OSError:
        pass


def check(db):
    if db.execute("PRAGMA quick_check").fetchall() != [("ok",)]:
        raise sqlite3.DatabaseError("Integrity check failed")
    db.execute("SELECT revision,body FROM state WHERE id=1").fetchone()


def directory(path):
    return path.parent / "snapshots" / path.stem


def list_backups(path):
    return sorted(
        (p for p in directory(path).glob("*.sqlite3") if not p.is_symlink()),
        key=lambda p: p.stat().st_mtime_ns,
        reverse=True,
    )


def copy_checked(path, target):
    with closing(sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True)) as src:
        with closing(sqlite3.connect(target)) as dst:
            src.backup(dst)
            check(dst)


def rotate(path, upgrade=False, now=None):
    if not path.is_file() or not path.stat().st_size:
        return
    now = now or datetime.now(timezone.utc)
    stamps = (
        {"upgrade": str(time.time_ns())}
        if upgrade
        else {
            "session": str(time.time_ns()),
            "daily": now.strftime("%Y-%m-%d"),
            "weekly": now.strftime("%G-%V"),
            "monthly": now.strftime("%Y-%m"),
        }
    )
    folder = directory(path)
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        image = Path(temp) / "image"
        copy_checked(path, image)
        os.chmod(image, 0o600)
        for key, stamp in stamps.items():
            try:
                os.link(image, folder / f"{key}-{stamp}.sqlite3")
            except FileExistsError:
                continue
            old = sorted(folder.glob(key + "-*.sqlite3"), reverse=True)
            for expired in old[POLICY[key] :]:
                expired.unlink(missing_ok=True)


def recover(path, name, destination):
    source = next((p for p in list_backups(path) if p.name == name), None)
    if not source:
        raise ValueError("Select an existing snapshot")
    destination.mkdir(mode=0o700, exist_ok=False)
    copy_checked(source, destination / path.name)
