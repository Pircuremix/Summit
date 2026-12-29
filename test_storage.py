"""Failure injection for local storage, transaction boundaries and restoring backups."""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import storage
import summit


def note(i, text="note"):
    return dict(v=1, id=f"{i:032x}", at=i + 1, kind="note", key="1", value=text)


class Persistence(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name)
        self.store = self.open_store()

    def open_store(self):
        return storage.Store(self.path, summit.SPACE, summit.valid, summit.BANK)

    def test_legacy_migration_is_idempotent(self):
        one = self.store.snapshot([note(1)])
        self.assertEqual(one, self.open_store().snapshot([note(1)]))

    def test_second_writer_cannot_replace_newer_work(self):
        second = self.open_store()
        self.store.commit(0, {"theme": "light"}, [note(1)])
        with self.assertRaises(storage.Conflict):
            second.commit(0, {}, [note(2)])
        current = second.snapshot()
        self.assertEqual(current["events"], [note(1)])
        self.assertEqual(current["state"], {"theme": "light"})

    def test_mid_batch_failure_is_atomic(self):
        self.store.commit(0, {}, [note(1)])
        original = self.store.snapshot()
        for conflict in [note(1, "overwritten"), {"bad": True}]:
            with self.assertRaises(ValueError):
                self.store.commit(1, {"target": 30}, [note(2), conflict])
            self.assertEqual(self.open_store().snapshot(), original)

    def test_sync_outage_retains_event(self):
        self.store.commit(0, {}, [note(1)])

        def offline(_):
            raise OSError("Unavailable")

        self.assertTrue(self.store.flush(offline))
        self.assertEqual(self.open_store().snapshot()["events"], [note(1)])
        delivered = []
        self.assertFalse(self.open_store().flush(delivered.append))
        self.assertFalse(self.store.flush(delivered.append))
        self.assertEqual(delivered, [note(1)])

    def test_backup_recovery_and_merge(self):
        self.store.commit(0, {"stars": ["1.10"], "target": 30}, [note(1)])
        archive = dict(format="summit-backup-1", **self.store.snapshot())
        restored = storage.Store(self.path / "new", summit.SPACE, summit.valid, summit.BANK)
        restored.restore(0, archive)
        self.assertEqual(restored.snapshot(), self.store.snapshot())
        restored.commit(1, {"stars": ["2.11"], "target": 5}, [note(2)])
        restored.restore(2, archive)
        snapshot = restored.snapshot()
        self.assertEqual(snapshot["state"], {"stars": ["1.10", "2.11"], "target": 5})
        self.assertEqual(len(snapshot["events"]), 2)
        with self.assertRaises(ValueError):
            restored.restore(3, dict(archive, space="other"))
        self.assertEqual(snapshot, restored.snapshot())

    def test_malformed_sync_file_does_not_hide_local_history(self):
        with (
            patch.object(summit, "DATA", self.path),
            patch.object(summit, "SYNC", self.path / "remote"),
        ):
            remote = summit.SYNC / summit.SPACE
            remote.mkdir(parents=True)
            invalid = remote / "invalid.json"
            invalid.write_text("{")
            summit.save(self.path / summit.SPACE, note(1))
            result = summit.read_progress(self.store)
            self.assertTrue(result["pending"])
            self.assertEqual(result["events"], [note(1)])
            self.assertTrue(invalid.exists())

    def test_tutor_retry_is_durable_and_validated(self):
        q = summit.BANK["1.10"]
        wrong = next(o for o in q["choices"] if o != q["answer"])
        pending = [dict(key="1.5", phase="concept"), dict(key="1.10", phase="retry")]
        session = dict(type="study", key=q["id"], day=0, attempts=1, hits=0,
                       uid="a"*32, filter=0, mode="Mixed", queue=None, recent=[q["id"]],
                       options=list(q["choices"]), selection=wrong,
                       tutor=dict(phase="mix", pending=pending))
        self.store.commit(0, {"session": session}, [dict(note(1), kind="answer", key=q["id"], value=wrong)])
        self.assertEqual(self.open_store().snapshot()["state"]["session"], session)
        full = [dict(key=k,phase="concept") for k in summit.BANK if k.startswith("1.") and k!=q["id"]]+pending[-1:]
        self.assertEqual(len(full),15)
        self.store.validate_session(dict(session,tutor=dict(phase="mix",pending=full)))
        for bad in ([], pending*2, [dict(key="2.0", phase="concept"), pending[-1]],
                    [dict(key="1.4", phase="invalid"), pending[-1]]):
            with self.assertRaises(ValueError):
                self.store.validate_session(dict(session, tutor=dict(phase="mix", pending=bad)))

    def test_resume_after_reopen(self):
        q = summit.BANK["1.10"]
        session = dict(
            type="study",
            key=q["id"],
            day=1,
            attempts=1,
            hits=1,
            filter=0,
            mode="Mixed",
            queue=["1.11"],
            recent=["1.10"],
            options=list(q["choices"]),
            selection=q["answer"],
        )
        answer = dict(note(1), kind="answer", key=q["id"], value=q["answer"])
        self.store.commit(0, {"session": session}, [answer])
        current = self.open_store().snapshot()
        self.assertEqual(current["events"], [answer])
        self.assertEqual(current["state"]["session"], session)
        for change in [
            dict(selection="invalid"),
            dict(queue=["missing"]),
            dict(options=[]),
            dict(recent=None),
            dict(hits=2),
        ]:
            with self.assertRaises(ValueError):
                self.store.commit(1, {"session": dict(session, **change)}, [])
        self.assertEqual(self.store.snapshot(), current)

    def test_exam_order_and_deadline(self):
        q = summit.BANK["1.10"]
        session = dict(
            type="exam",
            ids=[q["id"]],
            results=[],
            end=2000000000000,
            options=list(reversed(q["choices"])),
        )
        self.store.commit(0, {"session": session}, [])
        with self.assertRaises(ValueError):
            self.store.commit(1, {"session": dict(session, options=[])}, [])
        self.assertEqual(self.open_store().snapshot()["state"]["session"], session)

    def test_folder_io_does_not_lock_database(self):
        self.store.commit(0, {}, [note(1)])
        other = self.open_store()
        self.assertTrue(self.store.flush(lambda event: other.commit(1, {}, [note(2)])))
        self.assertEqual(other.snapshot()["events"], [note(1), note(2)])
