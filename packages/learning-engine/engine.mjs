// Current mastery is evidence from spaced retrieval, never an exam pass estimate.
export const day = 86400000;
export function interval(streak, confidence) {
    if (!streak)
        return 0;
    const base = [0, 1, 3, 7, 14, 30][Math.min(5, streak)];
    return confidence === 'low' ? Math.max(0.25, base / 2) : base;
}
// Display order is shuffled. Persisted question positions are immutable.
function recallKey(model, day, term) {
    for (let i = 0; i < 5; i++) {
        const key = day + '.' + i;
        if (model.bank[key]?.answer === term)
            return key;
    }
    throw new Error('Missing recall pair on day ' + day);
}
export function graph(model, now = Date.now()) {
    const nodes = new Map();
    const byQuestion = new Map();
    for (const q of model.items) {
        const terms = model.days[q.day - 1].terms;
        const [term, meaning] = terms.find((t) => t.includes(q.answer));
        const id = recallKey(model, q.day, term);
        if (!nodes.has(id))
            nodes.set(id, {
                id,
                term,
                meaning,
                day: q.day,
                domain: q.domain,
                keys: [],
                foundations: model.days[q.day - 1].parents || [],
                related: new Set(),
                rank: "Unseen", misses: 0, confused: 0, lapsed: false, priority: 0, prerequisites: [],
                history: [],
            });
        const node = nodes.get(id);
        node.keys.push(q.id);
        byQuestion.set(q.id, node);
    }
    for (const q of model.items) {
        const node = byQuestion.get(q.id);
        for (const term of Object.keys(q.choices)) {
            if (term !== q.answer)
                node.related.add(term);
        }
    }
    for (const event of model.answers)
        byQuestion.get(event.key).history.push(event);
    for (const node of nodes.values()) {
        const last = node.history.at(-1);
        const hit = (e) => model.bank[e.key].answer === e.value;
        const wins = node.history.filter(hit);
        const delayed = wins.length > 1 && wins.at(-1).at - wins[0].at >= day;
        const bad = node.history.filter((e) => !hit(e));
        node.misses = bad.length;
        node.confused = bad.filter((e) => model.ratings[e.id]?.confidence === 'high').length;
        node.last = last?.at;
        node.lapsed = !!last && now - last.at > (delayed ? 30 : 7) * day;
        node.rank = !last
            ? 'Unseen'
            : !hit(last)
                ? 'Revisit'
                : node.lapsed
                    ? 'Refresh'
                    : delayed &&
                        new Set(wins.map((e) => e.key)).size > 1 &&
                        model.ratings[last.id]?.confidence !== 'low'
                        ? 'Mastered'
                        : 'Building';
        node.priority =
            { Revisit: 8, Refresh: 6, Building: 3, Unseen: 1, Mastered: 0 }[node.rank] +
                (node.rank === 'Revisit' ? Math.min(5, node.confused * 2 + bad.length) : 0);
        node.prerequisites = node.keys.filter((k) => model.bank[k].kind === 'Recall');
    }
    return [...nodes.values()].sort((a, b) => b.priority - a.priority);
}
export function recommend(nodes, count = 5) {
    return nodes.slice(0, count).map((n) => {
        const choices = n.history.length && n.rank !== 'Revisit' ? n.keys : n.prerequisites;
        return choices.find((k) => !n.history.some((e) => e.key === k)) || choices[0];
    });
}
// Same-session retries provide weaker retention evidence than independent recalls.
export function reviewDelay(history, ratings, answer) {
    if (!history.length)
        return 0;
    let streak = 0, spaced = 0;
    for (let i = history.length - 1; i >= 0 && streak < 5; i--) {
        if (history[i].value !== answer)
            break;
        if (i && streak < 4 && history[i - 1].value === answer && history[i].at - history[i - 1].at >= day)
            spaced++;
        streak++;
    }
    const latest = history.at(-1);
    const level = ratings[latest.id]?.confidence;
    const delay = interval(streak, level);
    if (!delay || streak < 3)
        return delay;
    const independent = (spaced + 1) / streak;
    return Math.max(.25, Math.round(delay * (.5 + .5 * independent) * 4) / 4);
}
// Find recurrent concept substitutions, combining forward, reverse and case forms.
export function confusions(model) {
    const pairs = new Map();
    for (const e of model.answers) {
        const q = model.bank[e.key];
        if (q.answer === e.value)
            continue;
        const terms = model.days[q.day - 1].terms;
        const expected = terms.find(t => t.includes(q.answer));
        const chosen = terms.find(t => t.includes(e.value));
        if (!expected || !chosen)
            continue;
        const key = [q.day, expected[0], chosen[0]].join('|');
        const entry = pairs.get(key) || { day: q.day, expected, chosen, count: 0, high: 0 };
        entry.count++;
        if (model.ratings[e.id]?.confidence === 'high')
            entry.high++;
        pairs.set(key, entry);
    }
    return [...pairs.values()].sort((a, b) => (b.high + b.count) - (a.high + a.count));
}
export function remediate(model, entry) {
    const recalls = [entry.expected, entry.chosen].map(([term]) => recallKey(model, entry.day, term));
    const cases = ['10', '11'].map(index => entry.day + '.' + index);
    return [...recalls, ...cases];
}
// Revisit the opposite direction only after a delay. Never displace an unresolved miss.
export function oppositeForms(model, now = Date.now()) {
    const candidates = [];
    for (const d of model.days) {
        for (let i = 0; i < 5; i++) {
            const keys = [d.day + '.' + i, d.day + '.' + (i + 5)];
            const attempts = keys.map(key => model.history[key]?.at(-1));
            const from = attempts[0] ? 0 : 1;
            const last = attempts[from];
            if (!last || attempts[1 - from] || now - last.at < day)
                continue;
            if (last.value === model.bank[last.key].answer)
                candidates.push({ key: keys[1 - from], at: last.at });
        }
    }
    return candidates.sort((a, b) => a.at - b.at).map(x => x.key);
}
// One case per completed day, alternating domains. Prioritize misses, then older attempts.
export function mixedCases(model, limit = 10) {
    const buckets = model.domains.map(() => []);
    const priority = (key) => {
        const e = model.history[key]?.at(-1);
        return e ? (e.value === model.bank[key].answer ? e.at : e.at - 1e13) : 0;
    };
    for (const n of model.done) {
        const keys = [n + '.10', n + '.11'];
        const key = keys.sort((a, b) => priority(a) - priority(b))[0];
        buckets[model.bank[key].domain - 1].push(key);
    }
    for (const group of buckets)
        group.sort((a, b) => priority(a) - priority(b));
    const result = [];
    while (result.length < limit && buckets.some(group => group.length)) {
        for (const group of buckets) {
            if (group.length && result.length < limit)
                result.push(group.shift());
        }
    }
    return result;
}
