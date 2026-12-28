"""Audit public registry versions in both lockfiles using the OSV batch API."""
import json
from pathlib import Path
import time
import tomllib
from urllib.request import Request,urlopen


def components():
    cargo=tomllib.loads(Path('apps/desktop/Cargo.lock').read_text())
    for entry in cargo['package']:
        if entry.get('source','').startswith('registry+'):
            yield 'crates.io',entry['name'],entry['version']
    npm=json.loads(Path('package-lock.json').read_text())
    for key,entry in npm['packages'].items():
        if key and 'version' in entry:
            yield 'npm',entry.get('name',key.split('node_modules/')[-1]),entry['version']


def batch(queries):
    request=Request('https://api.osv.dev/v1/querybatch',
                    data=json.dumps({'queries':queries}).encode(),
                    headers={'Content-Type':'application/json'})
    for i in range(3):
        try:
            with urlopen(request,timeout=35) as response:
                return json.load(response)['results']
        except OSError:
            if i==2:
                raise
            time.sleep(2**i)


def audit():
    packages=sorted(set(components()))
    queries=[dict(package=dict(ecosystem=ecosystem,name=name),version=version)
             for ecosystem,name,version in packages]
    findings=set()
    while queries:
        group,queries=queries[:200],queries[200:]
        for item,row in zip(group,batch(group),strict=True):
            for vuln in row.get('vulns',[]):
                findings.add((item['package']['ecosystem'],item['package']['name'],item['version'],vuln['id']))
            if row.get('next_page_token'):
                queries.append(dict(item,page_token=row['next_page_token']))
    print('Public locked components',len(packages),'advisories',len(findings))
    for record in sorted(findings):
        print(*record)
    Path('dependency-report.json').write_text(json.dumps(sorted(findings),indent=2))
    if findings:
        raise SystemExit('Review affected packages before promotion')


if __name__=='__main__':
    audit()
