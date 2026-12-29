"""Compare option evidence and flag stale notes. Never issue approvals."""
from collections import Counter
from datetime import date
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import education
import quality
import summit as s

ROOT = quality.ROOT
REPORT = ROOT / 'PASSAGE-AUDIT.md'


def load(name):
    def unique(pairs):
        result = dict(pairs)
        if len(result) != len(pairs):
            raise ValueError('Duplicate key in ' + name)
        return result
    return json.loads((ROOT / (name + '.json')).read_text(), object_pairs_hook=unique)


def valid_link(url):
    parts = urlsplit(url)
    return (parts.scheme == 'https' and parts.hostname and parts.username is None
            and parts.password is None and not any(x.isspace() for x in url))


def check(block, day, items):
    if (block['revision'] != education.revision(day)
            or block['items'] != {k:education.revision(q) for k,q in items.items()}):
        raise ValueError('Changed lesson or item requires fresh examination')
    if (set(block['concepts']) != set(dict(day['terms']))
            or set(block['cases']) != {k for k,q in items.items() if q['kind'] == 'Case'}):
        raise ValueError('Incomplete evidence inventory')
    date.fromisoformat(block['checked'])
    for entry in block['concepts'].values():
        if (not valid_link(entry['url']) or len(entry['section'].strip()) < 5
                or len(entry['distinction'].strip()) < 40):
            raise ValueError('Invalid passage')
    if any(len(f.strip()) < 8 for f in block['cases'].values()):
        raise ValueError('Missing case constraint')


def evidence(pool):
    blocks, leads = load('passages'), load('passage-leads')
    if not set(blocks) <= {str(d['day']) for d in s.DAYS}:
        raise ValueError('Unknown lesson')
    result = {}
    used = set()
    for day in s.DAYS:
        n = day['day']
        block = blocks.get(str(n))
        items = {k:q for k,q in pool.items() if q['day'] == n}
        if block is not None:
            check(block, day, items)
        terms = dict(day['terms'])
        for k,q in items.items():
            choices = {}
            for raw, pair in q['choices'].items():
                term = raw if raw in terms else pair
                lead = leads.get(term)
                if lead:
                    used.add(term)
                    if (not valid_link(lead['url']) or not lead['shared']
                            or lead['binding'] != education.revision([term,terms[term]])):
                        raise ValueError('Stale lead ' + term)
                if block:
                    choices[raw] = dict(status='author comparison', checked=block['checked'],
                                        **block['concepts'][term])
                else:
                    choices[raw] = dict(status='search candidate' if lead else 'needs source',
                                        candidate=lead)
            result[k] = dict(choices=choices, constraint=block['cases'].get(k)
                             if block else None)
    if set(leads) != used or set(result) != set(pool):
        raise ValueError('Unexpected source or question')
    return result


def report():
    pool = {**s.BANK, **{d['final']['id']:d['final'] for d in s.DAYS}}
    rows = evidence(pool)
    checks = load('outline-check')
    scope = education.scope(s.DAYS, s.BANK, s.PROFILE, s.SOURCES,
                            (ROOT/'objectives.txt').read_text().split())
    if set(scope) != set(checks):
        raise ValueError('Outline inventory changed')
    counts = Counter(v['status'] for r in rows.values() for v in r['choices'].values())
    lines = ['# Passage audit · 2026-12-29', '',
             'Author comparisons trace a concept distinction to a named passage. '
             'Each reviewed scenario also has a decisive fact. Search candidates are unverified term matches. '
             'None of these categories grants independent approval.', '',
             '## Displayed choices across both pools', '']
    lines.extend(f'- {state} · {count:,}' for state,count in sorted(counts.items()))
    lines += ['', '## Mappings by edition', '',
              'Task numbers refer to the [current outline]('+s.SOURCES[0][1]+') and '
              '[upcoming PDF]('+s.SOURCES[1][1]+'). PDF pages are one-based. '
              'Check the requested evidence against each issuer example. '
              'A matching task number does not establish complete instruction.', '',
              'Effective | Task | PDF page | Days | Examine this evidence',
              '---|---|---|---|---']
    for key,row in scope.items():
        rec = checks[key]
        if rec['revision'] != row['revision'] or bool(rec['heading']) != bool(row['lessons']):
            raise ValueError('Recheck ' + key)
        task = row['objective']
        days = ', '.join(map(str,row['lessons'])) or 'External'
        lines.append(f"{row['effective']} | {task} | {rec['page'] or 'Web'} | {days} | "
                     + (row['rubric'] or 'Outside instruction'))
    lines += ['', '## Author comparison index', '',
              'For the keyed per-option export run python3 tools/item_gate.py. '
              'Keep the export separate from blind assignments. The section names locate source material. '
              'The explanations and examples are Summit interpretations.']
    for n,b in sorted(load('passages').items(),key=lambda e:int(e[0])):
        lines += ['', f'### Day {n}', '']
        for t,v in b['concepts'].items():
            lines.append(f"- **{t}** · {v['distinction']} [{v['section']}]({v['url']})")
    return '\n'.join(lines)+'\n'


if __name__ == '__main__':
    if sys.argv[1:] == ['--write']:
        REPORT.write_text(report())
    elif REPORT.read_text() != report():
        raise SystemExit('Review source changes before regeneration')
