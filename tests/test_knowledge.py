"""Mutate one field at a time. The packaged data must fail closed."""

from copy import deepcopy
import json
from pathlib import Path
import tempfile
import unittest

import education
import summit as s
from tools import research


class Knowledge(unittest.TestCase):
    def test_research_trace(self):
        rows = list(research.assignments(s.DAYS))
        self.assertEqual(len(rows), 100)
        terms = [t for row in rows for t in row["terms"]]
        self.assertEqual(len({t["term"] for t in terms}), 500)
        self.assertEqual({k for t in terms for k in t["ids"]} |
                         {k for row in rows for k in row["cases"]}, set(s.BANK))
        for row in rows:
            self.assertEqual(s.CATALOGUE[row["cases"][0]]["lesson_revision"], row["revision"])
            self.assertEqual(row["guide"]["evidence"], "contents only")

    def test_reject_invalid_records(self):
        rows = (s.ROOT / "knowledge.txt").read_text().splitlines()
        registry = json.loads((s.ROOT / "readings.json").read_text())
        with tempfile.TemporaryDirectory() as root:
            path = Path(root)
            def load(lines, data):
                (path / "knowledge.txt").write_text("\n".join(lines))
                (path / "readings.json").write_text(json.dumps(data))
                education.knowledge(path, deepcopy(s.DAYS), s.BANK, s.PROFILE)

            load(rows, registry)
            for field, invalid in [(0, "2"), (1, "0"), (2, "missing"), (3, ""), (4, "1"),
                                   (5, "short"), (6, "no question"), (7, "incorrect")]:
                parts = rows[0].split("|")
                parts[field] = invalid
                with self.assertRaises(ValueError):
                    load(["|".join(parts), *rows[1:]], registry)
            with self.assertRaises(ValueError):
                load(rows[1:], registry)
            for field, invalid in [("isbn", "wrong"), ("preview", "http://example.org/a")]:
                changed = deepcopy(registry)
                changed["guide"][field] = invalid
                with self.assertRaises(ValueError):
                    load(rows, changed)

    def test_revision_expires_when_teaching_changes(self):
        day = deepcopy(s.DAYS[0])
        day["knowledge"]["response"] += " Additional qualification."
        self.assertNotEqual(education.revision(day), s.CATALOGUE["1.0"]["lesson_revision"])

    def test_no_probe_on_other_origins(self):
        for url in ("http://www.nist.gov/", "https://example.org/", "https://www.nist.gov@example.org/"):
            self.assertEqual(research.probe(url)["status"], "Review origin")
