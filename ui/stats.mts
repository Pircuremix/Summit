import type { Answer } from './schema';
import {
  model as m,
  correct,
  score,
  localDate,
  dayMs,
  due,
  nextLesson,
  percent,
} from './model.mjs';
import { button, primary, row, tag, heading, start, show, bar, go } from './core.mjs';
import { icon } from './icons.mjs';
import { begin, shuffle, resumeBanner, tutorButton } from './practice.mjs';
import { lesson } from './study.mjs';

function dateAgo(offset:number) {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return d;
}

export function streak() {
  let i = m.activity[localDate()] ? 0 : 1;
  const start = i;
  while (m.activity[localDate(dateAgo(i))]) i++;
  return i - start;
}

function pace() {
  if (!m.exam) return button('Set exam date', () => go('Library'), 'link');
  const left = Math.round((Date.parse(m.exam) - Date.parse(localDate())) / dayMs);
  if (left < 0) return button('Update exam date', () => go('Library'), 'link');
  if (!left) return 'Exam day';
  const remaining = m.days.length - m.done.size;
  return (
    left +
    ' days left · ' +
    (remaining ? Math.ceil((remaining * 7) / left) + ' lessons/week' : 'Review phase')
  );
}

function activity(count = 7) {
  const dates = Array.from({ length: count }, (_, i) => dateAgo(count - 1 - i));
  const values = dates.map((d) => m.activity[localDate(d)] || 0);
  const peak = Math.max(m.state.target, ...values);
  return (
    '<div class="activity">' +
    dates
      .map((d, i) => {
        const name = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        const label = name + ' · ' + values[i] + ' answers';
        return (
          '<div class="column" title="' +
          label +
          '" aria-label="' +
          label +
          '">' +
          '<span>' +
          (count === 7 ? values[i] : '') +
          '</span><div><i style="height:' +
          (values[i] * 100) / peak +
          '%"></i></div>' +
          '<small>' +
          (count === 7
            ? d.toLocaleDateString('en', { weekday: 'short' })
            : i % 5 === 0
              ? d.getDate()
              : '') +
          '</small></div>'
        );
      })
      .join('') +
    '</div>'
  );
}

function task(name:string, caption:string, action:string, fn:()=>unknown) {
  return (
    '<div class="task"><span class="tile">' +
    icon(name) +
    '</span><div><b>' +
    caption +
    '</b><small>' +
    action +
    '</small></div>' +
    button(icon('Arrow'), fn, 'link', 'aria-label="' + caption + '"') +
    '</div>'
  );
}

export function home() {
  start('Today');
  const d = nextLesson(),
    ready = due(),
    complete = m.done.size === m.days.length;
  const target = m.state.target,
    today = m.activity[localDate()] || 0;
  const date = new Date().toLocaleDateString('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const label = complete
    ? 'Revisit day ' + m.days.length
    : m.notes[d.day]
      ? 'Resume lesson'
      : 'Start lesson';
  show(
    row('<h1>Study overview</h1>', row('<span class="date">' + icon('Calendar') + date + '</span>',tutorButton())) +
      resumeBanner() +
      (m.state.widgets === false
        ? ''
        : '<div class="expedition">' +
          row(
            '<b>Level ' +
              (1 + Math.floor(m.xp / 250)) +
              '</b> · ' +
              (250 - (m.xp % 250)) +
              ' XP to next level',
            button('View quests', () => go('Expedition'), 'link'),
          ) +
          '</div>') +
      '<div class="overview"><section class="hero">' +
      tag(
        'Day ' + String(d.day).padStart(2, '0') + ' / ' + m.days.length + '  ·  Domain ' + d.domain,
      ) +
      '<h2>' +
      (complete ? 'Course complete' : d.title) +
      '</h2><p>' +
      m.domains[d.domain - 1] +
      '</p>' +
      primary(label + ' ' + icon('Arrow'), () => lesson(d)) +
      '<div class="track">' +
      row('<b>Course progress</b>', percent(m.done.size, m.days.length)) +
      bar(m.done.size, m.days.length) +
      '</div></section>' +
      '<article class="goal">' +
      row(
        '<h2>Daily goal</h2>',
        button(icon('Settings'), () => go('Settings'), 'link', 'aria-label="Adjust goal"'),
      ) +
      '<div class="ring" style="--fill:' +
      Math.min(100, (today * 100) / target) +
      '%"><div><b>' +
      today +
      '<small> / ' +
      target +
      '</small></b><small>Answers</small></div></div>' +
      '<div class="streak">' +
      icon('Fire') +
      streak() +
      ' day streak</div></article></div>' +
      '<div class="stats">' +
      [
        ['Course', 'Days complete', m.done.size + ' / ' + m.days.length],
        ['Review', 'Due for review', ready.length],
        ['Target', 'Last 50 accuracy', score(m.answers.slice(-50))],
      ]
        .map(
          ([key, title, val]) =>
            '<article><span class="tile">' +
            icon(String(key)) +
            '</span><div><small>' +
            title +
            '</small><b>' +
            val +
            '</b></div></article>',
        )
        .join('') +
      '</div>' +
      '<div class="split overview-panels"><article>' +
      row(
        '<h2>Study plan</h2>',
        button('All days', () => go('Course'), 'link'),
      ) +
      task('Course', 'Day ' + d.day + ' · ' + d.title, 'Five concepts and two cases', () =>
        lesson(d),
      ) +
      task(
        'Review',
        'Spaced review',
        ready.length ? ready.length + ' ready' : 'All caught up',
        () => go('Review'),
      ) +
      task(
        'Practice',
        'Practice questions',
        Object.keys(m.history).length + ' of ' + m.items.length.toLocaleString() + ' seen',
        () => go('Practice'),
      ) +
      '</article><article>' +
      row(
        '<h2>Weekly activity</h2>',
        button('Statistics', () => go('Statistics'), 'link'),
      ) +
      activity() +
      '<div class="line">' +
      row('<small>Exam plan</small>', pace()) +
      '</div></article></div>',
  );
}

export function breakdown(list:Answer[]) {
  const first = new Map<string,Answer>();
  for (const e of list) if (!first.has(e.key)) first.set(e.key, e);
  return m.domains.map((name, i) => {
    const inDomain = (e:Answer) => m.bank[e.key].domain === i + 1;
    const attempts = list.filter(inDomain);
    const initial = [...first.values()].filter(inDomain);
    const errors = initial.filter((e) => !correct(m.history[e.key].at(-1)!)).map((e) => e.key);
    return { name, attempts, initial, errors };
  });
}

export function statistics(period = 7) {
  start('Statistics');
  const startAt = period ? dateAgo(period - 1).setHours(0, 0, 0, 0) : 0;
  const list = m.answers.filter((e) => e.at >= startAt);
  const distinct = new Set(list.map((e) => e.key)).size;
  const tabs = ([
    [7, '7 days'],
    [30, '30 days'],
    [0, 'All time'],
  ] as const)
    .map(([n, t]) =>
      button(
        t,
        () => statistics(n),
        period === n ? 'active' : '',
        'aria-pressed="' + (period === n) + '"',
      ),
    )
    .join('');
  show(
    row('<h1>Statistics</h1>', '<div class="tabs">' + tabs + '</div>') +
      '<div class="stats">' +
      [
        ['Attempts', list.length],
        ['Accuracy', score(list)],
        ['Distinct prompts', distinct],
      ]
        .map(
          ([label, value]) =>
            '<article><div><small>' + label + '</small><b>' + value + '</b></div></article>',
        )
        .join('') +
      '</div>' +
      '<article>' +
      row(
        '<h2>Answers per day</h2>',
        '<small>Last ' + (period || 30) + ' days · local time</small>',
      ) +
      activity(period || 30) +
      '</article><article><h2>Domain results</h2>' +
      '<p>First try counts the first answer to each prompt in this period. Retry targets those prompts still incorrect on their latest attempt.</p>' +
      breakdown(list)
        .map(
          (d) =>
            '<div class="line">' +
            row(
              '<b>' +
                d.name +
                '</b><br><small>' +
                score(d.initial) +
                ' first try · ' +
                d.initial.length +
                ' distinct · ' +
                score(d.attempts) +
                ' across ' +
                d.attempts.length +
                ' attempts</small>',
              d.errors.length
                ? button('Retry ' + d.errors.length, () => begin(d.errors))
                : '<small>No misses due</small>',
            ) +
            bar(d.initial.filter(correct).length, d.initial.length || 1, d.name) +
            '</div>',
        )
        .join('') +
      '</article>',
  );
}

export function goals() {
  start('Goals');
  const first = Object.values(m.history).map((h) => h[0]);
  const unique = first.filter(correct).length;
  const period = (n:number) =>
    new Set(m.answers.filter((e) => Date.now() - e.at < n * dayMs).map((e) => e.key)).size;
  const recovered = Object.values(m.history).filter(
    (h) => !correct(h[0]) && correct(h.at(-1)!),
  ).length;
  const retained = (h:Answer[]) =>
    h.length > 1 &&
    correct(h.at(-1)!) &&
    h.slice(0, -1).some((e) => correct(e) && h.at(-1)!.at - e.at >= dayMs);
  const achievements:[string,number,number][] = [
    ['First ascent', m.done.size, 1],
    ['Ten days deep', m.done.size, 10],
    ['Daily recall', period(1), 10],
    ['Weekly variety', period(7), 50],
    ['Correct on first sight', unique, 100],
    ['Learn from mistakes', recovered, 10],
    ['Lab collection', m.solved.size, m.labs.length],
    ['Full course', m.done.size, m.days.length],
    ['Every prompt', first.length, m.items.length],
  ];
  const rows = breakdown(m.answers);
  const weak = [...rows].sort(
    (a, b) => b.errors.length - a.errors.length || a.initial.length - b.initial.length,
  )[0];
  const challenge = (d:typeof weak) =>
    shuffle(m.domainItems[rows.indexOf(d)].filter((q) => q.kind === 'Case').map((q) => q.id)).slice(
      0,
      10,
    );
  show(
    heading(
      'Achievements',
      'Goals',
      'Daily recall and weekly variety count distinct prompts over the last 24 hours and seven days.',
    ) +
      '<article>' +
      tag('Recommended practice') +
      '<h2>' +
      weak.name +
      '</h2>' +
      primary('Practice recommendation', () =>
        begin(weak.errors.length ? weak.errors.slice(0, 10) : challenge(weak)),
      ) +
      '</article>' +
      '<div class="days">' +
      achievements
        .map(
          ([t, v, n]) =>
            '<article>' +
            tag(v >= n ? '◆ Earned' : '◇ In progress') +
            '<b>' +
            t +
            '</b>' +
            bar(Math.min(v, n), n, t) +
            v +
            ' / ' +
            n +
            '</article>',
        )
        .join('') +
      '</div>' +
      '<h2>Domain challenges</h2><p>Retained prompts have correct responses at least a day apart and a correct latest response.</p>' +
      rows
        .map(
          (d) =>
            '<article>' +
            row(
              '<b>' +
                d.name +
                '</b><p>' +
                score(d.initial) +
                ' first try · ' +
                d.initial.length +
                ' seen · ' +
                d.initial.filter((e) => retained(m.history[e.key])).length +
                ' retained</p>',
              button('Start challenge', () => begin(challenge(d))),
            ) +
            '</article>',
        )
        .join(''),
  );
}
