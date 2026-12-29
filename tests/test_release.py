"""Regression cases for the 2.9 to 3.0 release boundary."""
import json
from pathlib import Path
from unittest import TestCase
import education
import quality
import summit as s
from tools import item_gate


class Acceptance(TestCase):
    def test_identity(self):
        old_days, old_bank = s.course(refresh=False)
        self.assertEqual(set(s.BANK),set(old_bank))
        for key, item in old_bank.items():
            q=s.BANK[key]
            self.assertEqual((item['answer'],item['choices']), (q['answer'],q['choices']),key)
            self.assertNotEqual(item['why'],q['why'],key)
        for d,old in zip(s.DAYS,old_days,strict=True):
            self.assertEqual(d['legacyCode'], old['finalCode'])
            self.assertEqual(list(d['final']['choices']),list(old['final']['choices']))
            self.assertEqual(d['final']['answer'],old['final']['answer'])
            self.assertNotEqual(d['final']['why'],old['final']['why'])

    def test_scoring_mutations(self):
        for q in [*s.BANK.values(),*(d['final'] for d in s.DAYS)]:
            d=s.DAYS[q['day']-1]
            self.assertFalse(item_gate.examine(q,d),q['id'])
            for key in q['choices']:
                broken=dict(q,choices={**q['choices'],key:'unbound'})
                self.assertTrue(item_gate.examine(broken,d),q['id'])
        q=s.BANK['3.10']
        for mutation in [dict(labels=dict.fromkeys(q['choices'],'same')),dict(form='retrieval'),
                         dict(why='missing'),dict(stem='What?'),dict(answer='not offered')]:
            self.assertTrue(item_gate.examine(dict(q,**mutation),s.DAYS[2]))
        lock=json.loads((quality.ROOT/'reserved-lock.json').read_text())
        for d in s.DAYS:
            self.assertEqual(lock[d['final']['id']],education.revision(d['final']))

    def test_incomplete_approval(self):
        q=s.BANK['3.10']
        record=dict.fromkeys(('one_best','parallel_options','no_clues','original','scope_fit'),True)
        record.update(form='action',decision='approved',revision=education.revision(q),
                      decisive_fact='fixture',option_reasoning={x:'Synthetic test reason for '+x for x in q['choices']})
        self.assertTrue(item_gate.adjudicated(q,record))
        self.assertFalse(quality.reviewed(q,record))
        for key in record:
            self.assertFalse(item_gate.adjudicated(q,{k:v for k,v in record.items() if k!=key}))

    def test_profile(self):
        root=Path('fixture')
        self.assertEqual(s.study_folder(root,''),root)
        self.assertEqual(s.study_folder(root,'fresh'),root/'profiles/fresh')
        for name in ('../x','/tmp','a/b','a b','a'*33):
            with self.assertRaises(ValueError):
                s.study_folder(root,name)
