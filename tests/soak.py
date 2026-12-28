"""Sustained commit, reopen, mirror and restore with isolated storage."""

import tempfile, time, os, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from test_storage import note
import summit, storage
from packages.storage import recovery

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)

    def reopen():
        return storage.Store(root, summit.SPACE, summit.valid, summit.BANK)

    s = reopen()
    end = time.monotonic() + max(1, int(os.getenv("SUMMIT_SOAK_SECONDS", "10")))
    i = 0
    while time.monotonic() < end:
        i = s.commit(i, {}, [note(i)])
        if not i % 100:
            s = reopen()
            assert not s.flush(lambda e: summit.save(root / summit.SPACE, e))
            assert len(s.snapshot()["events"]) == i
    recovery.rotate(s.path)
    dest = root / "restore"
    recovery.recover(s.path, recovery.list_backups(s.path)[0].name, dest)
    assert storage.Store(dest, summit.SPACE, summit.valid, summit.BANK).snapshot() == s.snapshot()
    print("Sustained storage cycles", i)
