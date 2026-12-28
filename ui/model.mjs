import { reviewDelay } from '../packages/learning-engine/engine.mjs';
// Shared, append-only learner model. A write becomes visible after server acknowledgement.
export const dayMs = 86_400_000;
export const model = {};
export const percent = (n, total) => (total ? Math.round((n / total) * 100) + '%' : '—');
export const correct = (e) => model.bank[e.key].answer === e.value;
export const score = (list) => percent(list.filter(correct).length, list.length);
export const edition = () => model.profile.editions[Number(model.future)];
export const nextLesson = () => model.days.find((d) => !model.done.has(d.day)) || model.days.at(-1);
export function localDate(date = new Date()) {
    return new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function apply(e) {
    const m = model;
    const n = Number(e.key);
    switch (e.kind) {
        case 'rating':
            m.ratings[e.value.answer] = e.value;
            break;
        case 'journal':
            m.journal[n] = e.value;
            break;
        case 'highlight':
            m.highlights[n] = e.value;
            break;
        case 'note':
            m.notes[n] = e.value;
            break;
        case 'exam':
            m.exam = e.value;
            break;
        case 'complete':
            if (!m.done.has(n))
                m.completed.push(e);
            m.done.add(n);
            break;
        case 'lab':
            m.solved.add(n);
            break;
        case 'answer': {
            const history = (m.history[e.key] ??= []);
            history.push(e);
            m.answers.push(e);
            if (correct(e))
                m.won.add(e.key);
            const date = localDate(new Date(e.at));
            m.activity[date] = (m.activity[date] || 0) + 1;
            break;
        }
    }
}
function refreshProfile() {
    const m = model;
    m.future = (m.exam || localDate()) >= m.profile.editions[1].date;
    m.domains = edition().domains;
    m.xp = m.done.size * 100 + m.solved.size * 50 + m.won.size * 5;
}
export function initialize(payload) {
    const defaults = { theme: 'dark', scale: 100, target: 10, stars: [], session: null };
    Object.assign(model, payload, {
        state: { ...defaults, ...payload.state },
        notes: {},
        ratings: {},
        journal: {},
        highlights: {},
        history: {},
        activity: {},
        answers: [],
        completed: [],
        exam: '',
        done: new Set(),
        solved: new Set(),
        won: new Set(),
        items: Object.values(payload.bank),
    });
    model.domainItems = payload.domains.map((_, i) => model.items.filter((q) => q.domain === i + 1));
    for (const e of payload.events)
        apply(e);
    refreshProfile();
}
export function due(now = Date.now()) {
    const result = [];
    for (const [id, h] of Object.entries(model.history)) {
        const last = h.at(-1);
        const interval = reviewDelay(h, model.ratings, model.bank[id].answer);
        let lessons = 0;
        for (const e of model.completed) {
            if (e.at > last.at && +e.key !== model.bank[id].day)
                lessons++;
        }
        const overdue = Math.max(lessons, (now - last.at) / dayMs) - interval;
        if (overdue >= 0)
            result.push({ id, overdue: overdue +
                    (!correct(last) && model.ratings[last.id]?.confidence === 'high' ? 100 : 0) });
    }
    return result.sort((a, b) => b.overdue - a.overdue).map((x) => x.id);
}
export function record(kind, key, value) {
    return {
        v: 1,
        id: crypto.randomUUID().replaceAll('-', ''),
        at: Date.now(),
        kind,
        key: String(key),
        value,
    };
}
export async function request(path, payload) {
    const options = payload
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        }
        : {};
    const response = await fetch('api/v1/' + path, options);
    const body = await response.json();
    if (!response.ok)
        throw new Error(body);
    return body;
}
export async function load() {
    initialize(await request('data'));
}
export async function restore(archive) {
    await request('restore', { revision: model.revision, archive });
    await load();
}
let poll;
function checkMirror(revision, retries = 4) {
    clearTimeout(poll);
    poll = setTimeout(async () => {
        try {
            const status = await request('pending');
            if (revision !== model.revision)
                return;
            model.pending = status.pending;
            if (!saving)
                notify('');
            if (status.pending && retries)
                checkMirror(revision, retries - 1);
        }
        catch {
            model.pending = true;
        }
    }, 1200);
}
let tail = Promise.resolve();
let saving = 0;
export function save(patch = {}, events = []) {
    saving++;
    notify('Saving…');
    const task = tail.then(async () => {
        const state = { ...model.state, ...patch };
        const result = await request('commit', { revision: model.revision, state, events });
        Object.assign(model, result, { state });
        if (result.queued)
            checkMirror(result.revision);
        for (const e of events) {
            model.events.push(e);
            apply(e);
        }
        refreshProfile();
    });
    tail = task.catch(() => { });
    return task.finally(() => {
        saving--;
        notify(saving ? 'Saving…' : '');
    });
}
export function isSaving() {
    return saving > 0;
}
let notify = () => { };
export function onSave(callback) {
    notify = callback;
}
