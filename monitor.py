"""Flag missing sources, outline transition and stale reviews. Never auto-edit keys."""
from datetime import date
import json
from pathlib import Path
from urllib.request import Request,urlopen

sources=json.loads(Path('sources.json').read_text())
issues=[]
for idx,marker in [(0,b'April 15, 2024'),(1,b'%PDF'),(2,b'April 15, 2027')]:
    try:
        with urlopen(Request(sources[idx][1],headers={'User-Agent':'Summit-course-source-check/0.1'}),timeout=25) as response:
            if marker not in response.read():
                issues.append('Unexpected content in '+sources[idx][0])
    except OSError as exc:
        issues.append(str(exc))
if (date.today()-date(2026,12,27)).days>30:
    issues.append('Monthly source review overdue')
if date.today()>=date(2027,4,15):
    issues.append('Rebaseline for new exam')
if issues:
    raise SystemExit('\n'.join(issues))
