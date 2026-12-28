import { day } from './engine.mjs';
export const levels = ['Unseen', 'Introduced', 'Recognized', 'Distinguished', 'Applied', 'Retained', 'Proficient'];
// One concept can be tested by both recall directions and a decision.
// A linked retry within one day is weak evidence even if the wording changed.
export function trace(m, history, now) {
    let belief = .25, stability = 1, last, lastWin;
    let delays = 0, applied = false, errors = 0, mixups = 0;
    const seen = new Set(), forms = new Set(), wrong = new Map();
    for (const e of history) {
        const q = m.bank[e.key];
        const hit = q.answer === e.value;
        const gap = last === undefined ? 0 : Math.max(0, e.at - last) / day;
        const repeat = last !== undefined && gap < 1;
        const guess = m.ratings[e.id]?.confidence === 'low';
        const strength = hit && (repeat || guess) ? .15 : 1;
        const prior = belief * Math.pow(.9, gap / stability);
        const known = hit ? .9 : .1, unknown = hit ? .25 : .75;
        const posterior = prior * known / (prior * known + (1 - prior) * unknown);
        const learned = posterior + .1 * (1 - posterior);
        belief = prior + strength * (learned - prior);
        if (!hit) {
            const term = m.days[q.day - 1].terms.find(pair => pair.includes(e.value))?.[0] ?? e.value;
            const count = (wrong.get(term) ?? 0) + 1;
            wrong.set(term, count);
            mixups = Math.max(mixups, count);
            errors++;
            forms.clear();
            delays = 0;
            applied = false;
            lastWin = undefined;
            stability = Math.max(.5, stability * .4);
        }
        else if (!guess) {
            if (lastWin !== undefined && gap >= 1) {
                delays++;
                stability = Math.min(90, stability * (1.7 + Math.min(1, gap / stability)));
            }
            if (!applied && !repeat && q.kind === "Case" && !seen.has(q.id)) {
                applied = true;
                delays = 0;
            }
            forms.add(q.id);
            lastWin = e.at;
        }
        seen.add(e.key);
        last = e.at;
    }
    const elapsed = last === undefined ? 0 : Math.max(0, now - last) / day;
    const retention = Math.pow(.9, elapsed / stability);
    const due = last !== undefined && (lastWin === undefined || retention <= .9);
    let level = !history.length ? 0 : !forms.size ? 1 : forms.size === 1 ? 2 :
        !applied ? 3 : !delays ? 4 : delays < 2 ? 5 : 6;
    if (due)
        level = Math.min(level, 3);
    return { belief, retention, stability, due, level, delays, errors, mixups, last };
}
// Single-parameter logistic item model. Difficulty offsets are provisional
// teaching assumptions. No proprietary exam parameters or score conversion.
export const difficulty = (q) => q.kind === 'Case' ? .65 : Number(q.id.split('.')[1]) < 5 ? -.45 : 0;
export const probability = (ability, q) => 1 / (1 + Math.exp(difficulty(q) - ability));
export function estimate(m, results) {
    let ability = 0, information = 1;
    for (let i = 0; i < 6; i++) {
        let residual = -ability;
        information = 1;
        for (const r of results) {
            const q = m.bank[r.key], p = probability(ability, q);
            residual += Number(q.answer === r.value) - p;
            information += p * (1 - p);
        }
        ability = Math.max(-4, Math.min(4, ability + residual / information));
    }
    return { ability, error: 1 / Math.sqrt(information) };
}
export function adaptiveOrder(m, ids, results, weights) {
    const { ability, error } = estimate(m, results);
    const n = results.length;
    const counts = weights.map(() => 0);
    for (const r of results)
        counts[m.bank[r.key].domain - 1]++;
    // Finish at the precision target only when domain coverage also holds.
    if (n >= 100 && error <= .2 && counts.every((c, i) => c >= Math.floor(n * weights[i] / 100) - 1))
        return ids.slice(0, n);
    const ordered = [...ids];
    let best = -Infinity, index = n;
    for (let i = n; i < ids.length; i++) {
        const q = m.bank[ids[i]], d = q.domain - 1, p = probability(ability, q);
        const score = (n + 1) * weights[d] / 100 - counts[d] + 4 * p * (1 - p);
        if (score > best) {
            best = score;
            index = i;
        }
    }
    if (n < ordered.length)
        [ordered[n], ordered[index]] = [ordered[index], ordered[n]];
    return ordered;
}
