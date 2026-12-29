"""Run integrity checks, export a blind review packet or verify editorial evidence."""
import argparse
import csv
import io
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import random
import re
import summit
import education
from tools import item_gate

ROOT=Path(__file__).resolve().parent/'quality'


def digest(obj):
    return sha256(json.dumps(obj,sort_keys=True,ensure_ascii=False).encode()).hexdigest()


def reviewed(q,r):
    return (item_gate.sourced(q,r) and item_gate.adjudicated(q,r) and r.get('revision')==digest(q) and r.get('answer')==q['answer']
            and all(isinstance(r.get(k),str) and r[k].strip() for k in ('reviewer','section','rationale','source'))
            and r['source'].startswith('https://') and isinstance(r.get('alternatives'),dict)
            and set(r['alternatives'])==set(q['choices'])-{q['answer']}
            and all(isinstance(v,str) and v.strip() for v in r['alternatives'].values())
            and len({v.strip().casefold() for v in r['alternatives'].values()})==3
            and r.get('blind_answer')==q['answer'] and r.get('decision')=='approved'
            and isinstance(r.get('ambiguity'),str) and bool(r['ambiguity'].strip())
            and r.get('lesson_revision')==education.revision(summit.DAYS[q['day']-1]))


def check(bank,days,lock,reviews):
    issues=[]
    seen=set()
    for key,q in bank.items():
        stem=re.sub(r'\W+','',q['stem'].casefold())
        options=q['choices']
        if not stem or stem in seen:
            issues.append(key+' duplicate or empty stem')
        seen.add(stem)
        if q['id']!=key or q['domain']!=days[q['day']-1]['domain']:
            issues.append(key+' identity mismatch')
        if len({s.strip().casefold() for s in options})!=4 or q['answer'] not in options or not all(options.values()) or not q['why'].strip():
            issues.append(key+' invalid choices or explanation')
        if lock.get(key)!=digest(q):
            issues.append(key+' revision changed')
        if key in reviews and not reviewed(q,reviews[key]):
            issues.append(key+' invalid or stale review')
    if set(lock)!=set(bank) or set(reviews)-set(bank):
        issues.append('unmapped IDs')
    if len(days)!=100 or len(bank)<1000:
        issues.append('minimum course size')
    return issues


def matrix(days):
    output=io.StringIO()
    rows=csv.writer(output,lineterminator="\n")
    rows.writerow(["Day","Objectives","Topic","Initial","Transfer","Applied A","Applied B","Transfer practice","Recall range","Related control","Workshop","Lab","History"])
    for d in days:
        n=d["day"]
        rows.writerow([n,d["obj"],d["title"],f"{n}.10",f"{n}.11",f"{n}.12",f"{n}.13",f"{n}.14",f"{n}.0 to {n}.9",d["reading"],
                       "workshop" in d,any(lab[0]==n for lab in summit.LABS),
                       ", ".join(h[1] for h in summit.PROFILE["history"] if n in h[0])])
    return output.getvalue()


def main():
    p=argparse.ArgumentParser()
    p.add_argument('--blind',action='store_true')
    p.add_argument('--strict',action='store_true')
    args=p.parse_args()
    bank,days=summit.BANK,summit.DAYS
    if args.blind:
        for key,q in bank.items():
            choices=[q.get("labels",{}).get(o,o) for o in q["choices"]]
            random.SystemRandom().shuffle(choices)
            print(json.dumps(dict(id=key,revision=digest(q),prompt=q['stem'],options=choices)))
        return
    reviews=json.loads((ROOT/'reviews.json').read_text())
    issues=check(bank,days,json.loads((ROOT/'lock.json').read_text()),reviews)
    objectives=set((ROOT/'objectives.txt').read_text().split())
    covered={obj for d in days for obj in d['obj'].split(',')}
    if (ROOT/'matrix.csv').read_text()!=matrix(days):
        issues.append('Stale traceability matrix')
    if covered-objectives:
        issues.append('Unknown objectives')
    missing=objectives-covered
    from tools.integrity import inspect
    issues.extend(map(str,inspect(days,bank)))
    locks = {k:v for name in ("lock", "reserved-lock") for k,v in json.loads((ROOT/(name+".json")).read_text()).items()}
    issues.extend(item_gate.inspect(days,bank,locks))
    education.audit(days,bank)
    education.lab_check(summit.LABS)
    assignments=education.scope(days,bank,summit.PROFILE,summit.SOURCES,objectives)
    ledger=json.loads((ROOT/'scope-reviews.json').read_text())
    if set(ledger)-set(assignments) or any(
        not education.signed_scope(assignments[k],r) for k,r in ledger.items()
    ):
        issues.append('Invalid or stale edition evidence')
    outstanding=sum(not education.signed_scope(row,ledger.get(k)) for k,row in assignments.items())
    if missing-{'3.7'}:
        issues.append('Lost objective mapping')
    pending=sum(not reviewed(q,reviews.get(k)) for k,q in bank.items())
    extra = {d["final"]["id"]: d["final"] for d in days}
    evidence = json.loads((ROOT/"final-reviews.json").read_text())
    if set(evidence)-set(extra) or any(not reviewed(extra[k],v) for k,v in evidence.items()):
        issues.append('Invalid reserved evidence')
    reserve_open = sum(not reviewed(q,evidence.get(k)) for k,q in extra.items())
    print(dict(reserved_pending=reserve_open,types=dict(Counter(q['kind'] for q in bank.values())),unmapped=sorted(missing),pending_review=pending,scope_reviews_open=outstanding,errors=len(issues)))
    if issues:
        raise SystemExit('\n'.join(issues[:20]))
    if args.strict and (pending or missing or outstanding or reserve_open):
        raise SystemExit('Editorial clearance withheld')


if __name__=='__main__':
    main()
