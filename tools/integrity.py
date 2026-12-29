"""Reproducible candidate detection and evidence coverage. Never write approvals."""
from collections import defaultdict
from itertools import combinations
import json
from pathlib import Path
import re
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import catalogue
import education
import quality
import summit as s

FAMILIES = (
    "availability uptime reachable usable", "integrity unchanged unaltered modification alteration",
    "identity authentication authenticate signin login", "authorization authorize allow permission",
    "recovery recover restore restoration", "supplier vendor provider",
    "board executive leadership directors", "customer client", "exposure risk",
    "assessment evaluation assess examine", "evidence proof", "incident disruption outage",
    "limit restrict constrain", "disclose disclosure reveal", "location geographic region",
    "remove delete erase", "fault failure failed", "organization enterprise company business",
    "access entry", "secure protect protection", "backup copy copies",
    "decision approval approve", "audit auditor",
)
ALIASES={term:family.split()[0] for family in FAMILIES for term in family.split()}
STOP=set("which what should would best matches description concept fits role this that directly most does following these with from after before during have specific their under into they appropriate must about both clues statement describes when first activity each".split())


def signature(text):
    return {ALIASES.get(t,t) for t in re.findall('[a-z0-9]+',text.lower()) if len(t)>2 and t not in STOP}


def similarity(bank):
    postings=defaultdict(list)
    signatures={}
    for key,q in bank.items():
        sig=signature(q["stem"])
        signatures[key]=sig
        for token in sig:
            postings[token].append(key)
    pairs=set()
    for ids in postings.values():
        pairs.update(combinations(ids,2))
    for a,b in sorted(pairs):
        x,y=signatures[a],signatures[b]
        if len(x|y)<3:
            continue
        score=len(x&y)/len(x|y)
        if score>=.52:
            yield dict(left=a,right=b,score=round(score,3),different_keys=bank[a]["answer"]!=bank[b]["answer"])


def inspect(days,bank):
    all_items={**bank,**{d['final']['id']:d['final'] for d in days}}
    seen,issues={},[]
    for key,q in all_items.items():
        canonical=' '.join(re.findall(r'\w+', q['stem'].casefold()))
        if canonical in seen:
            issues.append([key,seen[canonical],"same cue with conflicting keys" if q['answer']!=all_items[seen[canonical]]['answer'] else "duplicate"])
        seen[canonical]=key
        labels=q.get('labels',{})
        rendered=[labels.get(x,x).strip().casefold() for x in q['choices']]
        if len(set(rendered))!=4 or not all(rendered) or not set(labels)<=set(q['choices']):
            issues.append([key,"rendered alternatives"])
        d=days[q['day']-1]
        terms=dict(d['terms'])
        if q['domain']!=d['domain'] or q['answer'] not in q['choices']:
            issues.append([key,"identity"])
        for a,b in q['choices'].items():
            if terms.get(a)!=b and terms.get(b)!=a:
                issues.append([key,"conflicting definition"])
    for d in days:
        n=d['day']
        cases=[bank[f'{n}.{i}'] for i in range(10,14)]+[d['final']]
        if len({q['answer'] for q in cases})!=5 or set(dict(d['terms']))!={q['answer'] for q in cases}:
            issues.append([n,'case coverage'])
        for i in range(5):
            a,b=bank[f'{n}.{i}'],bank[f'{n}.{i+5}']
            if dict(d['terms']).get(a['answer'])!=b['answer']:
                issues.append([a['id'],'inconsistent reverse cue'])
    return issues


def report():
    all_items={**s.BANK,**{d['final']['id']:d['final'] for d in s.DAYS}}
    issues=inspect(s.DAYS,s.BANK)
    if issues:
        raise ValueError(issues[:10])
    regular=json.loads((quality.ROOT/'reviews.json').read_text())
    reserved=json.loads((quality.ROOT/'final-reviews.json').read_text())
    scope=education.scope(s.DAYS,s.BANK,s.PROFILE,s.SOURCES,(quality.ROOT/'objectives.txt').read_text().split())
    ledger=json.loads((quality.ROOT/'scope-reviews.json').read_text())
    catalogue_rows=catalogue.describe(all_items,s.DAYS,{**regular,**reserved})
    decisions={}
    concepts={}
    lessons=[]
    for d in s.DAYS:
        n=d['day']
        k=d['knowledge']
        assignments=[f'{n}.{i}' for i in range(14)]+[d['final']['id']]
        lessons.append(dict(day=n,items=assignments,objectives=d['obj'],revision=education.revision(d),
            incident=next(h[5] for h in s.PROFILE['history'] if n in h[0]),prerequisites=d['parents'],
            worked=k['books']['artifact'],research=k['reference'],section=k['section']))
        for t in k['terms']:
            term=t['term']
            case=next(x for x in assignments[10:] if all_items[x]['answer']==term)
            concepts[t['ids'][0]]=dict(term=term,definition=dict(d['terms'])[term],recall=t['ids'],
                example=d['coach']['examples'][term],case=case,day=n,topic=d['obj'],
                lead=t.get('research',k['reference']),section=None if 'research' in t else k['section'],
                status='Passage verification required')
        for key in assignments:
            q=all_items[key]
            check=(regular if key in s.BANK else reserved).get(key)
            decisions[key]=dict(**catalogue_rows[key],approved=quality.reviewed(q,check),pool='routine' if key in s.BANK else 'reserved',
                display_key=q.get('labels',{}).get(q['answer'],q['answer']),
                evidence=[k['reference']['url'],k['section']],reason=q['why'])
    return dict(lessons=lessons,concepts=concepts,decisions=decisions,
        suspect_pairs=list(similarity(all_items)),scope={k:dict(status=t['status'],days=t['lessons'],
        subtopics='Independent comparison required',approved=education.signed_scope(t,ledger.get(k)))
        for k,t in scope.items()})


if __name__=='__main__':
    print(json.dumps(report(),ensure_ascii=False))
