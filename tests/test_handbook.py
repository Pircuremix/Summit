from pathlib import Path
from unittest import TestCase
import xml.etree.ElementTree as ET
from tools import handbook, impact
import summit


class Handbook(TestCase):
    def test_append_only(self):
        body = (handbook.ROOT/handbook.LOG).read_text()
        old = body[:body.rindex("## ")]
        handbook.require_entry(old, body)
        handbook.require_entry("", body)
        for bad in (old, body.replace("**Evidence**", "evidence"), "changed"+body):
            with self.assertRaises(ValueError):
                handbook.require_entry(old, bad)

    def test_art(self):
        icon = Path(summit.ROOT/"summit.svg")
        self.assertEqual(ET.parse(icon).getroot().attrib["viewBox"], "0 0 256 256")
        self.assertEqual(icon.read_bytes(), (summit.ROOT/"apps/desktop/logo.svg").read_bytes())

    def test_reverse_index(self):
        records=list(impact.build())
        self.assertEqual({k for r in records for k in r["routine"]},set(summit.BANK))
        self.assertEqual(len({k for r in records for k in r["reserved"]}),100)
        self.assertTrue(all(r["source"].startswith("https://") for r in records))
        for days,*_,url in summit.PROFILE["history"]:
            row=next(item for item in records if item["source"]==url)
            self.assertTrue(set(days)<=set(row["days"]))
