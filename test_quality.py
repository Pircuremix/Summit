import json
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch
from tempfile import TemporaryDirectory
import subprocess
import sys
import tarfile
import monitor
import quality
import summit as s
import updater


class Quality(TestCase):
    def test_lock_and_mutations(self):
        lock=json.loads((quality.ROOT/'lock.json').read_text())
        check=lambda bank: quality.check(bank,s.DAYS,lock,{})
        self.assertFalse(check(s.BANK))
        for mutation in [dict(answer='wrong'),dict(why=''),dict(stem=s.BANK['1.1']['stem']),dict(choices={})]:
            self.assertTrue(check({**s.BANK,'1.0':dict(s.BANK['1.0'],**mutation)}))
        self.assertFalse(quality.reviewed(s.BANK['1.0'],{'reviewer':'unknown'}))

    def test_paired_cases(self):
        for d in s.DAYS:
            a,b=[s.BANK[f"{d['day']}.{i}"] for i in (10,11)]
            self.assertIn(a['answer'],b['choices'])
            self.assertNotEqual(a['answer'],b['answer'])
            self.assertGreater(len(b['why']),75)
            self.assertRegex(d['reading'],r'^[A-Z]{2}-[0-9]+$')

    def test_new_pack_isolation(self):
        import shutil
        with TemporaryDirectory() as tmp:
            base=Path(tmp)
            folder=base/'courses'/'demo'
            folder.mkdir(parents=True)
            for file in ['sources.json','course.txt','workshops.txt','transfer.txt','contrasts.txt']:
                shutil.copy(s.ROOT/file,folder)
            p=folder/'profile.json'
            p.write_text(json.dumps(dict(s.PROFILE,slug='demo',name='Fixture')))
            path,profile,_=s.pack.load(base,'demo')
            with patch.object(s,'COURSE',path),patch.object(s,'PROFILE',profile):
                self.assertEqual(len(s.course()[0]),100)
            with patch.object(s,'SPACE','demo-v1'),patch.object(s,'DATA',base),patch.object(s,'SYNC',None):
                s.save(base/'cissp-v1',dict(id='a'*32,v=1,kind='note',key='1',value='private',at=1))
                self.assertEqual(s.sync(),[])
            for slug in ['../demo','/etc','']:
                with self.assertRaises(ValueError):
                    s.pack.load(base,slug)
            p.write_text(json.dumps(s.PROFILE))
            with self.assertRaises(ValueError):
                s.pack.load(base,'demo')

    def test_source_changes(self):
        ed=s.PROFILE['editions'][0]
        baseline='April 15, 2024 3 hours 100 - 150 700 1000 '+' '.join(monitor.OBJECTIVES)+' '+' '.join(
            f'{n} {w}%' for n,w in zip(ed['domains'],ed['weights']))
        monitor.compare(baseline,ed)
        for old in ['16%','April 15','3 hours','100 - 150','7.15']:
            with self.assertRaises(ValueError):
                monitor.compare(baseline.replace(old,'removed'),ed)

    def test_unsafe_archive(self):
        with TemporaryDirectory() as tmp,patch.object(updater,'verify'):
            a=Path(tmp)/'test.tar.gz'
            with tarfile.open(a,'w:gz') as f:
                f.addfile(tarfile.TarInfo('summit/../escape'))
            with self.assertRaises(ValueError):
                updater.stage(a,'v1.0.1',Path(tmp))
            self.assertFalse((Path(tmp)/'escape').exists())

    def test_blind_export(self):
        rows=subprocess.check_output([sys.executable,'quality.py','--blind'],cwd=s.ROOT,text=True).splitlines()
        self.assertEqual(len(rows),len(s.BANK))
        for raw in rows:
            q=json.loads(raw)
            self.assertEqual(set(q),{'id','revision','prompt','options'})
            item=s.BANK[q['id']]
            self.assertCountEqual(q['options'],[item.get('labels',{}).get(o,o) for o in item['choices']])

    def test_collision(self):
        with TemporaryDirectory() as tmp,patch.object(s,'DATA',Path(tmp)/'a'),patch.object(s,'SYNC',Path(tmp)/'b'):
            for folder in (s.DATA,s.SYNC):
                s.save(folder/s.SPACE,dict(v=1,kind='note',key='1',at=1,id='a'*32,value=str(folder)))
            with self.assertRaises(ValueError):
                s.sync()

    def test_each_answer_choice(self):
        for key,q in s.BANK.items():
            day=s.DAYS[q['day']-1]
            terms=dict(day['terms'])
            if 5<=int(key.split('.')[1])<=9:
                terms={v:k for k,v in terms.items()}
            for choice,meaning in q['choices'].items():
                self.assertEqual(terms[choice],meaning)
                self.assertTrue(s.valid(dict(v=1,id='1'*32,at=123,kind='answer',key=key,value=choice)))
            self.assertFalse(s.valid(dict(v=1,id='1'*32,at=123,kind='answer',key=key,value='invalid')))

    def test_version_rejection(self):
        with TemporaryDirectory() as tmp,patch.object(updater,'verify'):
            folder=Path(tmp)
            (folder/'VERSION').write_text('0.0.1')
            a=folder/'release.tar.gz'
            with tarfile.open(a,'w:gz') as f:
                f.add(folder/'VERSION',arcname='summit/VERSION')
            with self.assertRaisesRegex(ValueError,'Version mismatch'):
                updater.stage(a,'v1.0.1',folder)

    def test_long_history(self):
        with TemporaryDirectory() as tmp,patch.object(s,'DATA',Path(tmp)),patch.object(s,'SYNC',None):
            for i,(k,q) in enumerate(s.BANK.items(),1):
                s.save(s.DATA/s.SPACE,dict(v=1,id=f'{i:032x}',kind='answer',key=k,at=i,value=q['answer']))
            rows=s.sync()
            self.assertEqual(len(rows),1400)
            self.assertEqual([r['at'] for r in rows],list(range(1,1401)))
