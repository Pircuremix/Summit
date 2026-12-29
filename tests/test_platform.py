import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import tempfile
from unittest import TestCase, skipUnless
from unittest.mock import patch
from datetime import datetime, timedelta, timezone

import catalogue
import course_update
import storage
import summit as s
from packages.storage import recovery
from packages.sync import transport
from test_storage import note


class Platform(TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)

    def store(self):
        return storage.Store(self.root, s.SPACE, s.valid, s.BANK)

    def test_legacy_upgrade_and_newer_refusal(self):
        store = self.store()
        store.commit(0, {}, [note(1)])
        with store.transaction() as db:
            db.execute("DROP TABLE migrations")
            db.execute("PRAGMA user_version=0")
        self.assertEqual(self.store().snapshot()["events"], [note(1)])
        self.assertEqual(len(recovery.list_backups(store.path)), 1)
        with store.transaction() as db:
            db.execute("PRAGMA user_version=999")
        with self.assertRaises(ValueError):
            self.store()

    def test_rotation_and_offline_restore(self):
        store = self.store()
        store.commit(0, {}, [note(1)])
        for i in range(16):
            recovery.rotate(
                store.path, now=datetime(2026, 1, 1, tzinfo=timezone.utc) + timedelta(days=i)
            )
        snapshots = recovery.list_backups(store.path)
        self.assertEqual(sum(p.name.startswith("daily") for p in snapshots), 14)
        self.assertEqual(sum(p.name.startswith("session") for p in snapshots), 10)
        dest = self.root / "recovered"
        recovery.recover(store.path, snapshots[0].name, dest)
        restored = storage.Store(dest, s.SPACE, s.valid, s.BANK)
        self.assertEqual(restored.snapshot(), store.snapshot())
        with self.assertRaises(FileExistsError):
            recovery.recover(store.path, snapshots[0].name, dest)
        with self.assertRaises(ValueError):
            recovery.recover(store.path, "../private", self.root / "unknown")

    def test_corrupt_snapshot_preserves_previous(self):
        store = self.store()
        recovery.rotate(store.path)
        original = recovery.list_backups(store.path)
        store.path.write_bytes(b"bad database")
        with self.assertRaises(sqlite3.DatabaseError):
            recovery.rotate(store.path)
        self.assertEqual(recovery.list_backups(store.path), original)

    def test_course_manifest_and_impact(self):
        base = course_update.MANIFEST
        data = dict(
            manifest=dict(base, version=base["version"].rsplit(".", 1)[0] + "." + str(course_update.version(base)[2] + 1), status="approved"),
            files={k: "" for k in base["inputs"]},
        )
        course_update.validate(data, base)
        data["files"]["../unlisted"] = ""
        with self.assertRaises(ValueError):
            course_update.validate(data, base)
        self.assertEqual(len(catalogue.dependencies(s.CATALOGUE)["day-1"]), 15)
        self.assertEqual(
            {k: i["revision"] for k, i in s.CATALOGUE.items()},
            json.loads((s.ROOT / "quality/lock.json").read_text()),
        )

    def test_new_records(self):
        rating = dict(
            note(2),
            kind="rating",
            key="1.10",
            value=dict(answer="a" * 32, confidence="high", ms=1200, session="b" * 32),
        )
        self.assertTrue(s.valid(rating))
        self.assertFalse(s.valid(dict(rating, value=dict(rating["value"], ms=-1))))
        for kind in ("journal", "highlight"):
            self.assertTrue(s.valid(dict(note(3), kind=kind)))
            self.assertFalse(s.valid(dict(note(3), kind=kind, value="a" * 3001)))

    def test_encryption_never_silently_falls_back(self):
        with (
            patch.dict(os.environ, {"SUMMIT_AGE_KEY": "missing", "SUMMIT_AGE_RECIPIENTS": ""}),
            patch.object(s, "SYNC", self.root),
        ):
            with self.assertRaises(ValueError):
                s.save(self.root / s.SPACE, note(1))
            self.assertFalse(list(self.root.rglob("*.json")))

    @skipUnless(shutil.which("age-keygen"), "CI installs age")
    def test_encrypted_exchange(self):
        key = self.root / "id"
        subprocess.run(["age-keygen", "-o", key], check=True, capture_output=True)
        recipient = subprocess.check_output(["age-keygen", "-y", key], text=True).strip()
        with (
            patch.dict(
                os.environ, {"SUMMIT_AGE_KEY": str(key), "SUMMIT_AGE_RECIPIENTS": recipient}
            ),
            patch.object(s, "SYNC", self.root),
        ):
            s.save(self.root / s.SPACE, note(1, "private note"))
            path = next(self.root.rglob("*.age"))
            self.assertNotIn(b"private note", path.read_bytes())
            self.assertEqual(transport.read(path), note(1, "private note"))

    def test_log_redaction(self):
        recovery.diagnostic(self.root, "store", OSError("private note"))
        self.assertNotIn("private note", (self.root / "diagnostics.jsonl").read_text())

    def test_outbox_concurrent_commit(self):
        from packages.sync.outbox import Outbox
        from threading import Event
        entered, release, delivered = Event(), Event(), Event()
        def blocked(e):
            entered.set()
            release.wait(3)
            if e["id"]==note(2)["id"]:
                delivered.set()
        store=self.store()
        store.commit(0,{},[note(1)])
        worker=Outbox(store,blocked)
        worker.thread.start()
        self.addCleanup(worker.close)
        worker.wake.set()
        self.assertTrue(entered.wait(3))
        store.commit(1,{},[note(2)])
        self.assertTrue(worker.pending())
        release.set()
        self.assertTrue(delivered.wait(3))

    def test_learning_paths_are_reachable(self):
        reachable=set()
        for d in s.DAYS:
            self.assertTrue(set(d["parents"])<=reachable)
            if d["day"]>1:
                self.assertTrue(d["parents"])
            reachable.add(d["day"])
        self.assertEqual(len(reachable),100)

    def test_course_promotion_requires_attestation_and_preserves_ids(self):
        import subprocess
        base = course_update.MANIFEST
        files = {f:(s.ROOT/f).read_text() for f in base["inputs"]}
        manifest = dict(base, version="9999.0.0", status="approved")
        candidate = self.root/"synthetic.json"
        candidate.write_text(json.dumps(dict(manifest=manifest, files=files)))
        with patch.object(course_update.subprocess, "run", side_effect=subprocess.CalledProcessError(1,"gh")):
            with self.assertRaises(subprocess.CalledProcessError):
                course_update.install(candidate, self.root)
        self.assertFalse((self.root/"course-current").exists())
        with patch.object(course_update.subprocess, "run") as verify:
            course_update.install(candidate,self.root)
            self.assertIn("Pircuremix/Summit/.github/workflows/course.yml",verify.call_args.args[0])
            selected=course_update.active(self.root)
            self.assertEqual(selected.name,"cissp-9999.0.0")
            with self.assertRaises(ValueError):
                course_update.install(candidate,self.root)
            files["course.txt"]=files["course.txt"].replace(s.DAYS[0]["case"],"changed prompt",1)
            manifest["version"]="9999.0.1"
            candidate.write_text(json.dumps(dict(manifest=manifest, files=files)))
            with self.assertRaisesRegex(ValueError,"Item migration"):
                course_update.install(candidate,self.root)
            self.assertEqual(course_update.active(self.root),selected)
            candidate.write_bytes(b"x" * 8000001)
            verify.reset_mock()
            with self.assertRaisesRegex(ValueError, "Oversized"):
                course_update.install(candidate, self.root)
            verify.assert_not_called()
