from copy import deepcopy
import unittest

import education
import summit
from tools.review import report


class Clinic(unittest.TestCase):
    def test_incomplete_or_unsafe_report(self):
        records = [day["knowledge"]["books"] for day in summit.DAYS]
        history = summit.PROFILE["history"]
        for index, value in ((0, [2]), (1, history[1][1]), (4, ""), (5, "javascript:void(0)")):
            mutated = deepcopy(history)
            mutated[0][index] = value
            with self.assertRaises(ValueError):
                education.check_clinic(mutated, records)
        broken = deepcopy(records)
        broken[0]["worked"]["test"] = records[1]["worked"]["test"]
        with self.assertRaises(ValueError):
            education.check_clinic(history, broken)

    def test_routing_and_evidence(self):
        packet = report()
        terms = packet["concepts"].values()
        self.assertEqual(sum(bool(t["research"]) for t in terms), 205)
        for t in terms:
            self.assertNotEqual(bool(t["chapters"]), bool(t["research"]))
        for task in packet["tasks"].values():
            for row in task["evidence"]:
                self.assertEqual(len(row["incident_sources"]), 1)
                self.assertTrue(row["worked"]["owner"])

    def test_neutral_delivery_cues(self):
        for key in ("41.3", "41.11"):
            self.assertNotIn("broadcast", summit.BANK[key]["stem"].lower())
        self.assertEqual(summit.BANK["41.8"]["answer"], "Delivery to all hosts in a broadcast domain")
