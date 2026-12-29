from copy import deepcopy
import unittest

import summit as s
from tools import passages


class PassageAudit(unittest.TestCase):
    def setUp(self):
        self.pool = {**s.BANK, **{d['final']['id']: d['final'] for d in s.DAYS}}

    def test_inventory(self):
        ev = passages.evidence(self.pool)
        self.assertEqual(set(ev), set(self.pool))
        for key, row in ev.items():
            self.assertEqual(set(row['choices']), set(self.pool[key]['choices']))
            self.assertTrue(all('approved' not in r for r in row['choices'].values()))
        self.assertEqual(passages.REPORT.read_text(), passages.report())
        self.assertEqual(ev['1.0']['choices']['Integrity'], ev['1.5']['choices'][self.pool['1.5']['answer']])
        self.assertEqual(ev['final.1']['choices']['Confidentiality']['section'], 'FIPS 199 §2 Confidentiality')

    def test_invalidation(self):
        for key in ['1.0','21.13','30.12','final.94']:
            with self.assertRaisesRegex(ValueError,'Changed lesson'):
                passages.evidence({**self.pool,key:dict(self.pool[key],stem='Changed?')})

    def test_missing_or_invalid_source(self):
        day = s.DAYS[0]
        items = {k:q for k,q in self.pool.items() if q['day']==1}
        block = passages.load('passages')['1']
        for k,v in [('url','https://host@foo.com'),('url','http://example.com'),
                    ('section',''),('distinction','')]:
            bad = deepcopy(block)
            bad['concepts']['Integrity'][k] = v
            with self.assertRaises(ValueError):
                passages.check(bad, day, items)
        del block['cases']['final.1']
        with self.assertRaises(ValueError):
            passages.check(block, day, items)

    def test_ambiguous_examples(self):
        self.assertIn('No adjustments', self.pool['30.12']['stem'])
        self.assertIn('S-2', self.pool['30.12']['why'])
        self.assertIn('private retailer', self.pool['21.13']['stem'])
        self.assertIn('public authorities', self.pool['21.13']['why'])
