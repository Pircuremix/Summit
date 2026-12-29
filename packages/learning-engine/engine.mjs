// Current mastery is evidence from spaced retrieval, never an exam pass estimate.
export const day = 86400000;
export function interval(streak, confidence) {
    if (!streak)
        return 0;
    const base = [0, 1, 3, 7, 14, 30, 60, 90][Math.min(7, streak)];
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
    const latest = history.at(-1);
    if (latest.value !== answer)
        return 0;
    let streak = 1, anchor = latest.at;
    for (let i = history.length - 2; i >= 0 && streak < 7; i--) {
        const previous = history[i];
        if (previous.value !== answer)
            break;
        if (anchor - previous.at >= day) {
            streak++;
            anchor = previous.at;
        }
    }
    return interval(streak, ratings[latest.id]?.confidence);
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
export function decisionKeys(model, lesson, targets) {
    const rank = (id) => {
        const i = targets.indexOf(model.bank[id].answer);
        return i < 0 ? targets.length : i;
    };
    return [10, 11, 12, 13, 14].map(i => lesson + '.' + i).filter(id => model.bank[id])
        .sort((a, b) => rank(a) - rank(b));
}
// A short, resumable set across different governance and operations decisions.
export function leadership(model) {
    const days = [2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 16, 17, 19, 21, 22, 23, 30, 37, 39, 54, 62, 66,
        67, 68, 69, 70, 73, 75, 76, 77, 78, 81, 83, 85, 86, 87, 89, 90, 97, 98];
    const rank = (id) => {
        const last = model.history[id]?.at(-1);
        return last ? (last.value === model.bank[id].answer ? 2 : 0) : 1;
    };
    const compare = (a, b) => rank(a) - rank(b) ||
        (model.history[a]?.at(-1)?.at ?? 0) - (model.history[b]?.at(-1)?.at ?? 0);
    return days.map(n => decisionKeys(model, n, []).sort(compare)[0])
        .filter(Boolean).sort(compare).slice(0, 8);
}
export function remediate(model, entry) {
    const recalls = [entry.expected, entry.chosen].map(([term]) => recallKey(model, entry.day, term));
    const targets = [entry.expected[0], entry.chosen[0]];
    const cases = decisionKeys(model, entry.day, targets).slice(0, 2);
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
        const keys = [10, 11, 12, 13, 14].map(i => n + '.' + i).filter(id => model.bank[id]);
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
