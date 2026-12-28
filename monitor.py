"""Compare issuer effective dates, blueprint totals, specific task IDs and exam format."""
from datetime import date
import html
import json
from pathlib import Path
import re
import subprocess
from time import sleep
from urllib.request import Request,urlopen

ROOT=Path(__file__).parent
PROFILE=json.loads((ROOT/'profile.json').read_text())
OBJECTIVES=set((ROOT/'quality/objectives.txt').read_text().split())


def fetch(url,pdf=False):
    for attempt in range(3):
        try:
            with urlopen(Request(url,headers={'User-Agent':'Summit-course-source-check/1.1'}),timeout=25) as response:
                data=response.read(12_000_001)
            if len(data)>12_000_000:
                raise ValueError('Unexpected document size')
            if pdf:
                if not data.startswith(b'%PDF'):
                    raise ValueError('Expected PDF')
                return subprocess.run(['pdftotext','-layout','-','-'],input=data,stdout=subprocess.PIPE,
                                      check=True,timeout=20).stdout.decode()
            return html.unescape(re.sub('<[^>]*>',' ',data.decode(errors='replace')))
        except OSError:
            if attempt==2:
                raise
            sleep(2**attempt)


def compare(text,ed):
    flat=' '.join(text.split())
    missing=OBJECTIVES-set(re.findall(r'(?<![\d.])([1-8]\.\d{1,2})(?![\d.%])',flat))
    if missing:
        raise ValueError('Missing objective IDs '+str(sorted(missing)))
    for marker in [date.fromisoformat(ed['date']).strftime('%B %d, %Y'),'3 hours','700','1000']:
        if marker.lower() not in flat.lower().replace('1,000','1000'):
            raise ValueError('Check format or date '+marker)
    if not re.search(r'100\s*[-–—]\s*150',flat):
        raise ValueError('Item range changed')
    for name,w in zip(ed['domains'],ed['weights']):
        if not re.search(re.escape(name)+r'(?:\s+\(IAM\))?\s*'+re.escape(str(w))+r'\s*%',flat,re.I):
            raise ValueError('Review domain weight '+name+' '+str(w))


def topic_markers(text, ed):
    # Sample changes at the example level as well as checking the task numbers.
    expected = ["business impact", "data lifecycle", "security models",
                "software defined", "authentication", "security operations"]
    if ed["date"] == "2027-04-15":
        expected.extend(["post quantum", "immutable", "shift left"])
    flat = re.sub(r"[^a-z0-9]+", " ", text.lower())
    missing = [term for term in expected if term not in flat]
    if missing:
        raise ValueError("Review outline examples " + str(missing))


def main():
    sources=json.loads((ROOT/'sources.json').read_text())
    issues=[]
    for i,ed in enumerate(PROFILE['editions']):
        try:
            text=fetch(sources[i][1],i==1)
            compare(text,ed)
            topic_markers(text,ed)
            print(ed['date'],'exam markers, weights and listed objectives verified')
        except (OSError,ValueError,subprocess.SubprocessError) as exc:
            issues.append(f"{ed['date']} issuer comparison failed {exc}")
    if 'April 15, 2027' not in fetch(sources[2][1]):
        issues.append('Transition announcement changed')
    if (date.today()-date(2026,12,28)).days>30:
        issues.append('Monthly source review overdue')
    if date.today()>=date(2027,4,15):
        issues.append('Rebaseline for new exam')
    if issues:
        raise SystemExit('\n'.join(issues))


if __name__=='__main__':
    main()
