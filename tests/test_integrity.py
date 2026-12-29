from unittest import TestCase
import education
import summit as s
from tools import integrity, compare_review, review


class Integrity(TestCase):
    def test_report(self):
        rows = integrity.report()
        self.assertEqual([len(rows[k]) for k in ('lessons','concepts','decisions','scope')],
                         [100,500,1600,124])
        self.assertEqual(len({v['case'] for v in rows['concepts'].values()}),500)
        for row in rows['decisions'].values():
            self.assertEqual(row['flags'], [])
            self.assertEqual(len(row['distractors']),3)
            for option in row['distractors'].values():
                self.assertTrue(option['cue'])
                self.assertNotEqual(option['expected'],option['chosen'])

    def test_conflicts(self):
        q = dict(s.BANK['1.0'],stem=s.BANK['1.1']['stem'])
        q['labels'] = dict.fromkeys(q['choices'],'X')
        issues = integrity.inspect(s.DAYS,dict(s.BANK,**{'1.0':q}))
        self.assertEqual({i[-1] for i in issues},{'rendered alternatives','same cue with conflicting keys'})

    def test_retirement(self):
        bank = {'1.0':s.BANK['1.0']}
        before = education.revision(bank['1.0'])
        for patch in [dict(previous='old'),dict(previous=before,answer='different')]:
            with self.assertRaises(ValueError):
                education.apply_revisions(bank,{'1.0':dict(reason='test',**patch)})
            self.assertEqual(education.revision(bank['1.0']),before)

    def test_blind(self):
        packet = {row['code']:row for row in review.packet(True)}
        self.assertEqual(len(packet),1600)
        for q in s.BANK.values():
            row = packet[education.revision(q)]
            self.assertEqual(set(row),{'code','prompt','options'})
            self.assertEqual(set(row['options']),{q.get('labels',{}).get(k,k) for k in q['choices']})
        sample = dict(code=row['code'], choice=row['options'][0], solver='fixture',
                      reason='fixture',section='fixture',ambiguity='disputed')
        self.assertEqual(compare_review.compare([sample])['adjudicate'],[q['id']])
        for rows in [[sample,sample],[dict(sample,code='stale')],[dict(sample,reason='')]]:
            with self.assertRaises(ValueError):
                compare_review.compare(rows)
