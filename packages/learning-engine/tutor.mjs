import { trace, estimate, probability } from './evidence.mjs';
import { day, decisionKeys } from './engine.mjs';
// The display order changes on every launch. Resolve both directions by meaning.
function forms(m, q, choice) {
    const pair = m.days[q.day - 1].terms.find(t => t.includes(choice));
    const index = [0, 1, 2, 3, 4].find(i => m.bank[q.day + '.' + i]?.answer === pair[0]);
    if (index === undefined)
        throw Error('Missing concept pair');
    return [q.day + '.' + index, q.day + '.' + (index + 5)];
}
// Insert two contrasts before the original retry. If a bridge itself is missed,
// keep existing promises first. A pending question can only occupy one slot.
export function repair(m, q, chosen, pending) {
    const steps = pending.map(s => ({ ...s }));
    function include(keys, phase) {
        const key = keys.find(id => id !== q.id && !steps.some(s => s.key === id));
        if (key)
            steps.push({ key, phase });
    }
    const wrong = forms(m, q, chosen);
    const target = forms(m, q, q.answer);
    const misses = (m.history[q.id] || []).filter(e => e.value !== q.answer).length;
    if (misses % 2)
        target.reverse();
    else
        wrong.reverse();
    include(wrong, 'contrast');
    include(target, 'concept');
    if (misses && !pending.length) {
        // Try a different decision before returning to a repeatedly missed item.
        const terms = [q.answer, chosen].map(value => m.days[q.day - 1].terms.find(t => t.includes(value))[0]);
        include(decisionKeys(m, q.day, terms), 'concept');
    }
    steps.push({ key: q.id, phase: 'retry' });
    return steps;
}
// Logistic regression with sparse shared features. Replay a bounded window in
// event order so restored and synchronized histories need no separate model file.
export function fit(m, events, now) {
    const weights = new Map();
    const seen = new Map();
    function features(q) {
        return ['all', 'domain:' + q.domain, 'day:' + q.day, 'kind:' + q.kind,
            'concept:' + forms(m, q, q.answer)[0], 'item:' + q.id];
    }
    function predict(keys) {
        const logit = keys.reduce((sum, k) => sum + (weights.get(k) ?? 0), 0);
        return 1 / (1 + Math.exp(-logit));
    }
    for (const e of events) {
        const q = m.bank[e.key];
        const keys = features(q);
        const right = e.value === q.answer;
        const rating = m.ratings[e.id]?.confidence;
        const repeat = e.at - (seen.get(q.id) ?? -Infinity) < day;
        const evidence = right && repeat ? .2 : right && rating === 'low' ? .4 : !right && rating === 'high' ? 1.4 : 1;
        const age = Math.max(0, now - e.at);
        const gradient = (Number(right) - predict(keys)) * evidence * Math.pow(.5, age / (45 * day));
        keys.forEach((k, i) => weights.set(k, (weights.get(k) ?? 0) * .998 + gradient * [.025, .09, .13, .05, .32, .24][i]));
        seen.set(e.key, e.at);
    }
    return (q) => predict(features(q));
}
export function recommendNext(m, due, now, latest) {
    const events = m.answers.slice(-1500);
    if (latest)
        events.push(latest);
    const predict = fit(m, events, now);
    const { ability } = estimate(m, events.slice(-60));
    const byConcept = new Map();
    for (const event of events) {
        const q = m.bank[event.key], key = forms(m, q, q.answer)[0];
        if (!byConcept.has(key))
            byConcept.set(key, []);
        byConcept.get(key).push(event);
    }
    const evidence = new Map([...byConcept].map(([key, h]) => [key, trace(m, h, now)]));
    const foundations = new Set();
    for (const [key, state] of evidence) {
        if (state.errors >= 2 && state.level < 2)
            for (const parent of m.days[m.bank[key].day - 1].parents ?? [])
                foundations.add(parent);
    }
    const recent = events.slice(-80);
    const blocked = new Set(recent.slice(-16).map(e => e.key));
    const lessons = new Set(recent.slice(-3).map(e => m.bank[e.key].day));
    const weights = m.profile.editions[Number(m.future)].weights;
    const counts = weights.map(() => 0);
    for (const e of recent)
        counts[m.bank[e.key].domain - 1]++;
    const ready = new Set(due);
    const cases = recent.slice(-10).filter(e => m.bank[e.key].kind === 'Case').length;
    const wins = recent.slice(-10).filter(e => m.bank[e.key].answer === e.value).length;
    const preferCase = !recent.length || cases < (wins >= 7 ? 8 : wins >= 4 ? 6 : 4);
    let best = -Infinity;
    let result;
    for (const q of m.items) {
        if (q.id === recent.at(-1)?.key && m.items.length > 1)
            continue;
        const domain = q.domain - 1;
        const deficit = (recent.length + 1) * weights[domain] / 100 - counts[domain];
        const last = m.history[q.id]?.at(-1);
        const missed = last && last.value !== q.answer;
        const state = evidence.get(forms(m, q, q.answer)[0]);
        const review = ready.has(q.id) || !!state?.due;
        const practice = state ? (1 - state.belief) * .75 + (1 - state.retention) +
            (state.level < 2 && state.mixups > 1 ? 1 : 0) : 0;
        const foundation = foundations.has(q.day) && q.kind === 'Recall' && (!state || state.level < 3);
        const chance = probability(ability, q);
        const need = missed ? (m.ratings[last.id]?.confidence === 'high' ? 6 : 4) : review ? 2.8 : !last ? 1.8 : 0;
        const p = predict(q);
        // Prefer productive challenge and uncertain concepts over mastered material.
        const challenge = 4 * p * (1 - p) - 2 * Math.abs(p - .65);
        const transfer = q.kind === 'Case' && !last && state?.last !== undefined &&
            now - state.last >= day && state.level >= 2;
        const score = need + (transfer ? 1.25 : 0) + challenge + practice + (foundation ? 1.5 : 0) + 2 * chance * (1 - chance) + Math.max(-2, Math.min(2, deficit * .55)) +
            (preferCase === (q.kind === 'Case') ? 1.65 : 0) +
            (m.done.has(q.day) && review ? .4 : 0) -
            (blocked.has(q.id) ? 20 : 0) - (lessons.has(q.day) ? 2 : 0);
        if (score > best) {
            best = score;
            result = { key: q.id, phase: missed || review ? 'review' : 'mix' };
        }
    }
    if (!result)
        throw Error('No practice questions available');
    return result;
}
export function advanceTutor(m, tutor, due, latest) {
    const [scheduled, ...pending] = tutor.pending;
    const step = scheduled ?? recommendNext(m, due, Date.now(), latest);
    return { key: step.key, tutor: { phase: step.phase, pending, previous: latest?.key } };
}
