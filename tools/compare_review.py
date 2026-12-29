"""Reconcile independent solutions against current display text. Never grant approval."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import education
import summit


def compare(rows):
    pool = [*summit.BANK.values(), *(d['final'] for d in summit.DAYS)]
    keys = {education.revision(q): q for q in pool}
    seen = set()
    disagreements = []
    for row in rows:
        code = row['code']
        if code not in keys or code in seen:
            raise ValueError('Unknown, changed or repeated revision')
        seen.add(code)
        q = keys[code]
        options = {q.get('labels', {}).get(raw, raw): raw for raw in q['choices']}
        if row['choice'] not in options:
            raise ValueError('Choice missing from current rendering')
        if not all(isinstance(row.get(k), str) and row[k].strip()
                   for k in ('solver', 'reason', 'section', 'ambiguity')):
            raise ValueError('Incomplete blind evidence')
        if options[row['choice']] != q['answer'] or row['ambiguity'].strip().lower() != 'none':
            disagreements.append(q['id'])
    return dict(submitted=len(seen), outstanding=len(keys)-len(seen), adjudicate=disagreements)


if __name__ == '__main__':
    report = compare(json.loads(line) for line in sys.stdin)
    print(json.dumps(report))
    if report['adjudicate'] or report['outstanding']:
        raise SystemExit(1)
