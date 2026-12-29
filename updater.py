"""Load signed releases from a private cache. Never run a candidate before verification."""
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import subprocess
import sys
import tarfile
import tempfile
from urllib.request import urlopen

REPO = 'Pircuremix/Summit'
BASE = Path(__file__).resolve().parent
CACHE = Path(os.environ.get('XDG_DATA_HOME',Path.home()/'.local/share'))/'summit/releases'


def version(path):
    raw = (path/'VERSION').read_text().strip()
    if not re.fullmatch(r'\d+\.\d+\.\d+',raw):
        raise ValueError('Bad release number')
    return tuple(map(int,raw.split('.')))


def verify(archive):
    subprocess.run(['gh','attestation','verify',str(archive),'-R',REPO,
                    '--source-ref','refs/heads/main','--deny-self-hosted-runners',
                    '--signer-workflow',REPO+'/.github/workflows/check.yml'],
                   check=True,timeout=40,env={**os.environ,'GH_PROMPT_DISABLED':'1'})


def stage(archive,tag,folder):
    verify(archive)
    with tarfile.open(archive,'r:gz') as bundle:
        if any(not (m.isfile() or m.isdir()) or not (m.name=="summit" or m.name.startswith('summit/'))
               or '..' in Path(m.name).parts for m in bundle):
            raise ValueError('Invalid archive layout')
        bundle.extractall(folder,filter='data')
    app=folder/'summit'
    if 'v'+'.'.join(map(str,version(app)))!=tag:
        raise ValueError('Version mismatch')
    with tempfile.TemporaryDirectory() as isolated:
        subprocess.run([sys.executable,"-m","unittest","-q"],cwd=app,timeout=60,check=True,
                       env={**os.environ,"SUMMIT_PROFILE":"", "SUMMIT_HOME":isolated,"SUMMIT_SYNC":"","SUMMIT_COURSE":"cissp",
                            "SUMMIT_AGE_KEY":"","SUMMIT_AGE_RECIPIENTS":""})
    return app


def update(active):
    with urlopen('https://api.github.com/repos/'+REPO+'/releases/latest',timeout=5) as r:
        tag=json.load(r)['tag_name']
    if not re.fullmatch(r'v\d+\.\d+\.\d+',tag) or tuple(map(int,tag[1:].split('.')))<=version(active):
        return active
    if not shutil.which('gh'):
        print('Install github-cli and authenticate gh for verified updates.')
        return active
    with tempfile.TemporaryDirectory(dir=CACHE) as tmp:
        folder=Path(tmp)
        archive=folder/'release.tar.gz'
        with urlopen(f'https://github.com/{REPO}/releases/download/{tag}/summit-linux.tar.gz',timeout=15) as r:
            blob=r.read(8_000_001)
        if len(blob)>8_000_000:
            raise ValueError('Unexpected release size')
        archive.write_bytes(blob)
        candidate=stage(archive,tag,folder)
        dest=CACHE/tag
        from packages.storage.recovery import rotate
        root=Path(os.environ.get("SUMMIT_HOME",Path.home()/".local/share/summit"))
        for db in (*root.glob("*-v1.sqlite3"), *root.glob("profiles/*/*-v1.sqlite3")):
            rotate(db,upgrade=True)
        candidate.rename(dest)
        print('Installed verified Summit',tag,flush=True)
        return dest


def main():
    if os.getenv("SUMMIT_SAFE")=="1":
        os.environ["SUMMIT_OFFLINE"]="1"
    CACHE.mkdir(parents=True,exist_ok=True,mode=0o700)
    active=BASE
    if os.getenv('SUMMIT_BUNDLED')!='1':
        with (CACHE/'lock').open('a') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX)
            for path in CACHE.glob('v*'):
                if (path/'summit.py').is_file() and (path/'VERSION').is_file() and version(path)>version(active):
                    active=path
            if os.getenv('SUMMIT_OFFLINE')!='1':
                try:
                    active=update(active)
                except (ValueError,OSError,KeyError,sqlite3.Error,subprocess.SubprocessError,tarfile.TarError) as exc:
                    print('Update skipped. Using installed build.',exc,flush=True)
    os.execv(sys.executable,[sys.executable,str(active/'summit.py'),*sys.argv[1:]])


if __name__=='__main__':
    main()
