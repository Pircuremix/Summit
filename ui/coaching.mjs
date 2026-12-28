import { model as m, edition } from './model.mjs';
import { esc, button, go, tag, link } from './core.mjs';
export function application(d) {
    const c = d.coach;
    if (!c)
        return '';
    const prompts = Object.entries(d.tasks ?? {}).map(([id, pair]) => '<p><b>' + esc(id) + '</b> · ' + esc(pair[+m.future]) + '</p><details><summary>Compare your explanation</summary>' + esc(pair[2]) + '</details>').join('');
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
export function feedback(q, selected) {
    const d = m.days[q.day - 1];
    if (!d.coach)
        return '';
    const best = example(q, q.answer);
    const contrast = selected === q.answer ? '' :
        '<p><b>When your choice would fit</b> · ' + example(q, selected) + '.</p>';
    return '<p><b>Example of the answer</b> · ' + best + '.</p>' + contrast +
        (q.id === q.day + '.11' ? '<p>' + esc(d.contrast) + '</p>' : '');
}
