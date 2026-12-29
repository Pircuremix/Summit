"""Author reconciliation for both editions. This module cannot write approvals."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import education
import quality
import summit as s

REPORT = quality.ROOT / 'EDITION-REVIEW.md'


def answer_map():
    """Replay recorded case solutions and derive paired retrieval from lesson vocabulary."""
    checks = [(quality.ROOT / name).read_text().splitlines()
              for name in ('author-check.txt', 'transfer-check.txt')]
    expected = {}
    source = (s.COURSE / 'course.txt').read_text().splitlines()
    for d, row, first, second in zip(s.DAYS, source, *checks, strict=True):
        n = d['day']
        # Display terms are shuffled. Published retrieval IDs use source order.
        for i, pair in enumerate(row.split('|')[3].split(';')):
            term, definition = pair.split('=')
            expected[f'{n}.{i}'] = term
            expected[f'{n}.{i+5}'] = definition
        decisions = first.split('|') + second.split('|')
        for i, answer in zip(range(10, 15), decisions[:-1], strict=True):
            expected[f'{n}.{i}'] = answer
        expected[d['final']['id']] = decisions[-1]
    return expected


def reconcile(pool):
    expected = answer_map()
    if set(pool) != set(expected):
        raise ValueError('Author inventory differs from delivered questions')
    for key, answer in expected.items():
        q = pool[key]
        if q['answer'] != answer or answer not in q['choices']:
            raise ValueError('Investigate author disagreement ' + key)
    return len(expected)


def report():
    tasks = education.scope(s.DAYS, s.BANK, s.PROFILE, s.SOURCES,
                            (quality.ROOT / 'objectives.txt').read_text().split())
    lines = ['# Edition review · supplemental study', '',
             'Each row compares the lesson assignment with an expected response. '
             'Days identify candidate evidence. An entire lesson may serve more than one objective. '
             'This exercise checks teach-back coverage, not every issuer subtopic. '
             'Both 3.7 rows remain external. Independent review is still outstanding.', '']
    edition = None
    for key, row in tasks.items():
        date, objective = key.split('/')
        if date != edition:
            edition = date
            lines.extend([f'## [Outline effective {date}]({row["source"]})', '',
                          'Task | Days | Teach it back | Evidence to show', '---|---|---|---'])
        if not row['lessons']:
            lines.append(f'{objective} | — | External | Unmapped')
            continue
        if not row['rubric']:
            raise ValueError('Missing teaching evidence for ' + key)
        days = ', '.join(map(str, row['lessons']))
        lines.append(f'{objective} | {days} | {row["checkpoint"]} | {row["rubric"]}')
    return '\n'.join(lines) + '\n'


if __name__ == '__main__':
    pool = {**s.BANK, **{d['final']['id']:d['final'] for d in s.DAYS}}
    print('Author consistency checks', reconcile(pool))
    if sys.argv[1:] == ['--write']:
        REPORT.write_text(report())
    elif REPORT.read_text() != report():
        raise SystemExit('Review changes to edition evidence before using --write')
