import { model as m, correct } from './model.mjs';
import { start, show, button, primary, tag, heading, esc, go, $ } from './core.mjs';
// Six directed mappings exist among terms, definitions and examples. Two
// already belong to the scored bank. Generate only the other four here.
export function exercises(d) {
    if (!d.coach)
        return [];
    const rows = d.terms.map(([term, definition]) => [term, definition, d.coach.examples[term]]);
    const formats = [[2, 0], [2, 1], [0, 2], [1, 2]];
    const names = ['term', 'definition', 'example'];
    const all = [];
    for (const [a, b] of formats) {
        rows.forEach((row, i) => {
            const options = new Map();
            // Store all eligible alternatives. Randomize the three sampled during presentation.
            for (const other of rows)
                options.set(other[b], other[a]);
            all.push({ id: [d.day, a, b, i].join('.'), day: d.day,
                cue: 'Which ' + names[b] + ' matches this ' + names[a] + '? ' + row[a], answer: row[b], options });
        });
    }
    const pairs = rows.flatMap((x, i) => rows.slice(i + 1).map(y => [x, y]));
    for (const a of [0, 2]) {
        const render = (p, side) => p.map(x => x[side]).join(' • ');
        pairs.forEach((pair, i) => {
            const options = new Map();
            for (const other of pairs)
                options.set(render(other, 2 - a), render(other, a));
            all.push({ id: [d.day, 'pair', a, i].join('.'), day: d.day,
                cue: 'Which two ' + names[2 - a] + 's fit both cues in order? ' + render(pair, a),
                answer: render(pair, 2 - a), options });
        });
    }
    return all;
}
function mix(items) {
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
}
export function drillLink() {
    if (!m.days[0]?.final)
        return '';
    return '<article>' + tag('Example practice') + '<h2>Distinguish the cues</h2>' +
        '<p>4,000 generated variations from 500 concepts. Use the domain above. Recent mistakes come first. Optional, unscored and temporary.</p>' +
        button('Try ten variations', () => {
            const domain = +$('#domain').value;
            const weak = new Set(m.answers.slice(-30).filter(e => !correct(e)).map(e => m.bank[e.key].day));
            const days = mix(m.days.filter(d => !domain || d.domain === domain)).sort((a, b) => Number(weak.has(b.day)) - Number(weak.has(a.day)));
            const set = days.slice(0, 10).map(d => mix(exercises(d))[0]);
            run(set, 0, 0);
        }) + '</article>';
}
function run(set, index, hits) {
    start('Practice');
    if (index >= set.length) {
        show(heading('Example practice', 'Set complete', hits + ' correct in ' + index + ' attempts including retries.') +
            button('Return to practice', () => go('Practice')));
        return;
    }
    const q = set[index];
    const others = mix([...q.options.keys()].filter(x => x !== q.answer)).slice(0, 3);
    const options = mix([...others, q.answer]);
    function display(selected) {
        const hit = selected === q.answer;
        start('Practice');
        show(heading('Example practice · ' + (index + 1) + ' of ' + set.length, esc(m.days[q.day - 1].title)) +
            '<article><h2>' + esc(q.cue) + '</h2><div class="reserve-options">' +
            options.map(x => button(esc(x), () => display(x), '', selected ? 'disabled' : '')).join('') + '</div>' +
            (selected ? '<aside role="status"><b>' + (hit ? 'Correct' : 'Review') + ' · ' + esc(q.answer) + '</b><p>' +
                esc(q.options.get(q.answer)) + '</p>' + (!hit ? '<p>Your choice would match · ' + esc(q.options.get(selected)) + '</p>' : '') +
                '</aside>' + primary('Continue variations', () => run(hit ? set : [...set, q], index + 1, hits + Number(hit))) : '') +
            '</article>', true);
    }
    display();
}
