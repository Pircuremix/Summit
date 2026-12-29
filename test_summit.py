import collections
import tempfile
import threading
import unittest
import urllib.request as url
import urllib.error
import json
from pathlib import Path
from unittest.mock import patch
import summit as s


class Tests(unittest.TestCase):
    def test_blueprint(self):
        self.assertEqual(sum("workshop" in d for d in s.DAYS),16)
        self.assertEqual(list(collections.Counter(d['domain'] for d in s.DAYS).values()),[16,10,13,13,13,12,13,10])
        self.assertEqual(len(set(q['stem'] for q in s.BANK.values())),1500)
        for n,day in enumerate(s.DAYS,1):
            self.assertEqual(day['day'],n)
            for i in range(15):
                q=s.BANK[f'{n}.{i}']
                self.assertEqual(len(q['choices']),4)
                self.assertIn(q['answer'],q['choices'])
                if i<5:
                    reverse=s.BANK[f'{n}.{i+5}']
                    self.assertEqual(q['choices'][q['answer']],reverse['answer'])
                    self.assertEqual(reverse['choices'][reverse['answer']],q['answer'])
    def test_keys(self):
        for n,ans in {1:'Integrity',11:'Annualized loss expectancy',24:'Purge',40:'Network layer',53:'Authorization',76:'Remediation retest',82:'Differential backup',87:'RPO',99:'Parameterized queries'}.items():
            self.assertEqual(s.BANK[f'{n}.10']['answer'],ans)
        self.assertEqual([l[3] for l in s.LABS],[400000*.2*.25*.5-9000,160/200*100,1+4,25-15,120*100/500,300*8/12,12*100/600,85*100/(85+15),240-35-45,40*100/50])
    def test_merge(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(s,'DATA',Path(tmp)/'a'),patch.object(s,'SYNC',Path(tmp)/'b'):
            for i,path in enumerate([s.DATA,s.SYNC]):
                e=dict(v=1,kind='complete',key=str(i+1),at=i+1,id=str(i)*32,value=True)
                s.save(path/'cissp-v1',e)
            self.assertEqual(len(s.sync()),2)
            self.assertEqual(len(s.sync()),2)
            self.assertFalse(s.valid(dict(e,id='../')))
            self.assertFalse(s.valid(dict(e,key='101')))
    def test_server(self):
        with s.server() as srv:
            threading.Thread(target=srv.serve_forever,daemon=True).start()
            try:
                with url.urlopen(srv.url) as r:
                    self.assertIn(b'Summit',r.read())
                for req in [srv.url.split(srv.prefix)[0]+'/data',url.Request(srv.url+'event',data=b'{}')]:
                    with self.assertRaises(urllib.error.HTTPError) as raised:
                        url.urlopen(req)
                    self.assertIn(raised.exception.code,[403,404])
                    raised.exception.close()
            finally:
                srv.shutdown()

class UpdateTests(unittest.TestCase):
    def test_reject_unsigned(self):
        import updater
        with patch.object(updater,'verify',side_effect=ValueError('unsigned')), patch.object(updater.tarfile,'open') as archive:
            with self.assertRaises(ValueError):
                updater.stage(None,'v1.0.0',None)
            archive.assert_not_called()

    def test_restore(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(s,'DATA',Path(tmp)/'machine'),patch.object(s,'SYNC',Path(tmp)/'backup'):
            event=dict(v=1,id='a'*32,kind='note',key='1',value='restore test',at=123)
            s.save(s.DATA/'cissp-v1',event)
            s.sync()
            s.DATA.rename(Path(tmp)/'old')
            self.assertEqual(s.sync(),[event])
            self.assertTrue((s.DATA/'cissp-v1'/('a'*32+'.json')).is_file())
