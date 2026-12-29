import { model as m, edition } from './model.mjs';
import { esc, button, go, tag, link } from './core.mjs';
export function application(d) {
    const c = d.coach;
    if (!c)
        return '';
    const prompts = Object.entries(d.tasks ?? {}).map(([id, pair]) => '<p><b>' + esc(id) + '</b> · ' + esc(pair[+m.future]) + '</p><details><summary>Compare your explanation</summary>' +
        '<p>' + esc(pair[2]) + '</p>' +
        (d.rubrics?.[id] ? '<b>Evidence to show</b><p>' + esc(d.rubrics[id][+m.future]) + '</p>' : '') +
        '</details>').join('');
    return '<article class="decision">' + tag('03 · Apply it · Fictional exercise') +
        '<h2>' + esc(c.prompt) + '</h2><p>Name the constraint, choose an action and describe a result you could verify.</p>' +
        button('Write in Notebook', () => go('Notebook', d.day), 'link') +
        '<details><summary>Check your decision</summary><p>' + esc(c.action) + '</p>' +
        '<b>What to verify</b><p>' + esc(c.evidence) + '</p>' +
        '<small>Self-check · Did you identify the constraint, action and evidence? Try again from memory if you missed one.</small></details>' +
        '<details><summary>Teach it back · ' + edition().date.slice(0, 4) + ' outline</summary>' + prompts +
        link(['Check the objective', m.sources[+m.future][1]]) + '</details></article>';
}
export function example(q, option) {
    const c = m.days[q.day - 1].coach;
    if (!c)
        return '';
    const term = Object.hasOwn(c.examples, option) ? option : q.choices[option];
    return esc(c.examples[term]);
}
export function sourceNotes(q) {
    const d = m.days[q.day - 1];
    const knowledge = d.knowledge;
    if (!knowledge)
        return '';
    const notes = new Map();
    const rows = Object.entries(q.choices).map(([choice, pair]) => {
        const term = Object.hasOwn(d.coach?.examples ?? {}, choice) ? choice : pair;
        const source = knowledge.terms.find(t => t.term === term)?.authority;
        let reference = 'Concept source still under review';
        if (source) {
            const key = JSON.stringify([source.url, source.section, source.point]);
            if (!notes.has(key))
                notes.set(key, '<li>' + link([source.section, source.url]) +
                    '<p>' + esc(source.point) + '</p></li>');
            reference = 'Reading ' + (Array.from(notes.keys()).indexOf(key) + 1);
        }
        return '<p><b>' + esc(q.labels?.[choice] ?? choice) + '</b> · ' + esc(pair) +
            '<br><small>' + reference + ' · ' + example(q, choice) + '</small></p>';
    });
    return '<details><summary>Check the four choices</summary>' +
        '<p>These notes explain the concepts. Independent question review is pending.</p>' +
        rows.join('') + '<p>Readings anchor the comparison. Examples and interpretations are Summit’s own.</p>' +
        '<ol>' + Array.from(notes.values()).join('') + '</ol><p>Lesson context · ' + link([knowledge.reference.title, knowledge.reference.url]) +
        ' · ' + esc(knowledge.section) + '</p></details>';
}
export function feedback(q, selected) {
    const d = m.days[q.day - 1];
    if (!d.coach)
        return '';
    const best = example(q, q.answer);
    const contrast = selected === q.answer ? '' :
        '<p><b>When your choice would fit</b> · ' + example(q, selected) + '.</p>';
    return '<p><b>Example of the answer</b> · ' + best + '.</p>' + contrast +
        (q.id === q.day + '.11' ? '<p>' + esc(d.contrast) + '</p>' : '') + sourceNotes(q);
}
// This optional unscored drill never writes a guessed answer into the learner ledger.
export function normalizeTerm(value) {
    return value.normalize('NFKC').trim().toLowerCase().replace(/[\s‐‑–—-]+/gu, ' ');
}
export function recallLab(d, train) {
    const coach = d.coach;
    if (!coach)
        return '';
    const rows = d.terms.map(([term, meaning], i) => {
        const id = 'recall-' + i;
        return '<label for="' + id + '">' + esc(coach.examples[term]) + '</label>' +
            '<input autocomplete="off" spellcheck="false" maxlength="160" id="' + id +
            '" aria-describedby="' + id + '-result"><p id="' + id + '-result" hidden>' +
            '<strong></strong> · ' + esc(term) + ' — ' + esc(meaning) + '</p>';
    });
    let revisit = [];
    function check() {
        const missed = [];
        d.terms.forEach(([term], i) => {
            const input = document.querySelector('#recall-' + i);
            const result = document.querySelector('#recall-' + i + '-result');
            const match = normalizeTerm(input.value) === normalizeTerm(term);
            result.hidden = false;
            result.querySelector('strong').textContent = match ? 'Matched' : 'Compare';
            if (!match) {
                const q = m.items.find(q => q.day === d.day && q.kind === 'Recall' && q.answer === term);
                if (q)
                    missed.push(q.id);
            }
        });
        revisit = missed;
        document.querySelector('#recall-summary').textContent =
            (d.terms.length - missed.length) + ' of ' + d.terms.length + ' terms matched. Compare equivalent wording yourself.';
        document.querySelector('#recall-train').hidden = !missed.length;
    }
    return '<details class="recall-lab"><summary>Recall without choices · 5 examples</summary>' +
        '<p>Type the course term for each example. This warm-up is temporary and unscored. Check before leaving the lesson.</p>' +
        rows.join('') + button('Check terms', check) +
        '<p role="status" id="recall-summary"></p><div id="recall-train" hidden>' +
        button('Practice unmatched terms', () => train([...revisit])) + '</div></details>';
}
export function objectiveMap(open, train) {
    const groups = new Map();
    for (const day of m.days) {
        for (const id of Object.keys(day.tasks ?? {})) {
            const group = groups.get(id) ?? [];
            group.push(day);
            groups.set(id, group);
        }
    }
    if (!groups.size)
        return '';
    const rows = [...groups].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }));
    return '<article><h2>Objective map</h2><p>' + groups.size +
        ' mapped tasks · ' + edition().date.slice(0, 4) +
        ' outline. Counts show checkpoint completion, not demonstrated mastery. Check the official outline for gaps.</p>' +
        m.domains.map((name, i) => {
            const tasks = rows.filter(([id]) => id.startsWith((i + 1) + '.'));
            return '<details><summary>' + esc(name) + ' · ' + edition().weights[i] + '%</summary>' +
                tasks.map(([id, days]) => {
                    const complete = days.filter(d => m.done.has(d.day)).length;
                    const keys = days.flatMap(d => [d.day + '.10', d.day + '.11']);
                    return '<section><h3>' + esc(id) + ' · ' + complete + '/' + days.length + ' lessons</h3>' +
                        '<p>Introduced · ' + days.length + ' lessons · Applied cases · ' + keys.length +
                        ' · Both directions correct after a delay · ' + days.flatMap(d => d.knowledge?.terms ?? []).filter(t => {
                        const [a, b] = t.ids.map(k => m.history[k]?.at(-1));
                        return a && b && m.bank[a.key].answer === a.value && m.bank[b.key].answer === b.value &&
                            Math.abs(a.at - b.at) >= 86400000;
                    }).length + ' of ' + (days.length * 5) + ' concepts · Independent review pending</p>' +
                        '<p>' + esc(days[0].tasks[id][+m.future]) + '</p>' +
                        days.map(d => button('Day ' + d.day + ' · ' + esc(d.title), () => open(d), 'link')).join(' ') +
                        button('Practice ' + esc(id) + ' cases', () => train(keys)) + '</section>';
                }).join('') + '</details>';
        }).join('') + '</article>';
}
