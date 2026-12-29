"""Coverage and mutation tests use the public course only."""

from copy import deepcopy
from pathlib import Path
import tempfile
import unittest

import education
import quality
import summit as s
from tools import review


class Education(unittest.TestCase):
    def test_review_export(self):
        report = review.report()
        self.assertEqual(len(report["tasks"]), 124)
        self.assertEqual({t["objective"] for t in report["tasks"].values()
                          if not t["lessons"]}, {"3.7"})
        self.assertEqual(len(report["items"]), 1400)
        self.assertEqual(sum(len(q["alternatives"]) for q in report["items"].values()), 4200)
        packet = list(review.packet())
        self.assertEqual({p["code"] for p in packet}, {quality.digest(q) for q in s.BANK.values()})
        self.assertTrue(all(set(p) == {"code", "prompt", "options"} for p in packet))

    def test_invalid_binding(self):
        days = deepcopy(s.DAYS)
        education.audit(days, s.BANK)
        days[0]["coach"]["examples"].pop("Integrity")
        with self.assertRaisesRegex(ValueError, "Unexplained"):
            education.audit(days, s.BANK)
        broken = deepcopy(s.BANK)
        broken["2.5"]["answer"] = "wrong"
        with self.assertRaisesRegex(ValueError, "Recall mismatch"):
            education.audit(s.DAYS, broken)

    def test_reject_truncated_coaching(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)
            (path / "coaching.txt").write_text("")
            with self.assertRaisesRegex(ValueError, "one coaching"):
                education.attach(path, s.DAYS, s.BANK, s.PROFILE)

    def test_independent_lab_calculations(self):
        labs = deepcopy(s.LABS)
        education.lab_check(labs)
        for lab in labs:
            lab[3] += 1
            with self.assertRaises(ValueError):
                education.lab_check(labs)
            lab[3] -= 1

    def test_edition_signoff_expires(self):
        row = review.report()["tasks"]["2024-04-15/1.1"]
        record = dict.fromkeys(("reviewer","section","subtopics","instruction","retrieval",
                                "application","feedback","exceptions"), "test fixture")
        record.update(revision=row["revision"], source=row["source"], decision="approved", gaps=[])
        self.assertTrue(education.signed_scope(row, record))
        for change in (dict(status="external"), dict(revision="stale"), dict(source="stale")):
            self.assertFalse(education.signed_scope(dict(row, **change), record))
        self.assertFalse(education.signed_scope(row, dict(record, gaps=["missing"])))

    def test_future_example_drift(self):
        import monitor
        common = "Business impact, data lifecycle, security models, software-defined, authentication, security operations"
        monitor.topic_markers(common, s.PROFILE["editions"][0])
        with self.assertRaisesRegex(ValueError, "immutable"):
            monitor.topic_markers(common, s.PROFILE["editions"][1])
        monitor.topic_markers(common + " post-quantum immutable shift left", s.PROFILE["editions"][1])


class Academy(unittest.TestCase):
    def test_capstone(self):
        report = review.report()
        self.assertEqual(len(report["reserved"]), 100)
        self.assertEqual(len(report["concepts"]), 500)
        self.assertEqual(len(list(review.packet(include_final=True))),1500)
        for d in s.DAYS:
            q = d["final"]
            self.assertNotIn(q["id"], s.BANK)
            self.assertEqual(len(q["choices"]),4)
            self.assertIn(q["answer"],q["choices"])
            self.assertTrue(any(d["day"] in h[0] for h in s.PROFILE["history"]))
            for i in (10,11):
                self.assertNotEqual(q["answer"],s.BANK[f"{d['day']}.{i}"]["answer"])

    def test_forbid_rehearsed_target(self):
        days = deepcopy(s.DAYS)
        for d in days:
            d["knowledge"]["books"]["final"]=d.pop("final")
        days[0]["knowledge"]["books"]["final"]["answer"]=s.BANK["1.10"]["answer"]
        with self.assertRaisesRegex(ValueError,"Invalid reserved case"):
            education.reserved(days,s.BANK)
