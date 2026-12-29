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

    def test_author_reconciliation(self):
        from tools import academic
        pool = {**s.BANK, **{d['final']['id']:d['final'] for d in s.DAYS}}
        self.assertEqual(academic.reconcile(pool), 1600)
        for key in ['1.0', '2.5', '3.10', '45.14', 'final.94']:
            wrong = next(x for x in pool[key]['choices'] if x != pool[key]['answer'])
            with self.assertRaisesRegex(ValueError, 'author disagreement'):
                academic.reconcile({**pool, key: dict(pool[key], answer=wrong)})

    def test_edition_evidence(self):
        from tools import academic
        self.assertEqual(academic.REPORT.read_text(), academic.report())
        self.assertEqual(academic.report().count('External | Unmapped'), 2)
        for day in s.DAYS:
            self.assertEqual(set(day['rubrics']), set(day['tasks']))
            self.assertTrue(all(t.get('authority') for t in day['knowledge']['terms']))
