"""Regression checks for source accounting. These are not reviewer attestations."""
import unittest
import summit as s
from tools import coverage, item_gate


class Evidence(unittest.TestCase):
    def test_application(self):
        self.assertEqual(coverage.REPORT.read_text(), coverage.report())
        keys = (s.ROOT/'quality/author-check.txt').read_text().splitlines()
        self.assertEqual(len(keys),len(s.DAYS))
        for n,line in enumerate(keys,1):
            self.assertEqual(line.split('|'),[s.BANK[f'{n}.{i}']['answer'] for i in range(10,14)])
            self.assertNotEqual(s.BANK[f'{n}.14']['stem'],s.DAYS[n-1]['final']['stem'])

    def test_passage_binding(self):
        q = s.BANK["1.10"]
        for field, bad in [('url','http://example.org'), ('section',''), ('edition',''),
                           ('claim',' '), ('rendered','changed'), ('accessed','2026-13-01')]:
            rows = {k:dict(url='https://example.org',section='A',edition='1',
                           accessed='2026-12-28',rendered=q.get('labels',{}).get(k,k),
                           claim='test fixture') for k in q['choices']}
            record = dict(option_sources=rows)
            self.assertTrue(item_gate.sourced(q,record))
            rows[q['answer']][field] = bad
            self.assertFalse(item_gate.sourced(q,record))
            del rows[q['answer']]
            self.assertFalse(item_gate.sourced(q,record))
