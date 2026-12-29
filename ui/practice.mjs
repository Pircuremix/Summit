import { adaptiveOrder } from '../packages/learning-engine/evidence.mjs';
import { advanceTutor, repair } from '../packages/learning-engine/tutor.mjs';
import { drillLink } from './drills.mjs';
import { diagnosis } from './academy.mjs';
import { example, feedback, sourceNotes } from './coaching.mjs';
import { mixedCases, leadership } from '../packages/learning-engine/engine.mjs';
import { model as m, save, record, edition, correct, due } from './model.mjs';
import { start, show, go, button, primary, heading, tag, row, bar, link, $, ticker, esc, notice, } from './core.mjs';
import { icon } from './icons.mjs';
export function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
}
export function pick(filter, mode, recent) {
    const ready = new Set(due());
    const recentHits = m.answers.slice(-12).filter(correct).length;
    const challenge = recentHits >= 9 ? 0.75 : recentHits < 5 ? 0.25 : 0.5;
    const kind = mode === 'Mixed' ? (Math.random() < challenge ? 'Case' : 'Recall') : mode;
    let best, max = -1;
    for (const q of filter ? m.domainItems[filter - 1] : m.items) {
        if (q.kind !== kind || recent.includes(q.id))
            continue;
        const h = m.history[q.id] || [];
        const priority = !h.length ? 4 : ready.has(q.id) ? (correct(h.at(-1)) ? 5 : 10) : 1;
        const misconception = h.length && !correct(h.at(-1)) && m.ratings[h.at(-1).id]?.confidence === 'high';
        const weight = ((misconception ? 2 : 1) * (priority * edition().weights[q.domain - 1])) /
            (m.domainItems[q.domain - 1].length * (1 + h.length * 0.1));
        const value = weight / -Math.log(Math.max(Number.MIN_VALUE, Math.random()));
        if (value > max) {
            best = q.id;
            max = value;
        }
    }
    if (!best && mode === 'Mixed')
        return pick(filter, kind === "Case" ? "Recall" : "Case", recent);
    return best;
}
export function examPool() {
    const { size, weights } = edition();
    return shuffle(m.domainItems.flatMap((domain, i) => {
        const count = (weights[i] * size) / 100;
        const cases = shuffle(domain.filter((q) => q.kind === 'Case')).slice(0, Math.round(count));
        if (cases.length < Math.round(count))
            throw Error('Insufficient scenarios in domain ' + (i + 1));
        return cases.map(q => q.id);
    }));
}
export function resumeBanner() {
    const s = m.state.session;
    if (!s)
        return '';
    if (s.type === 'study' && s.tutor)
        return '';
    const exam = s.type === 'exam';
    const title = exam
        ? 'Timed rehearsal · ' + s.results.length + ' answered'
        : (s.day ? 'Day ' + s.day + ' checkpoint' : 'Practice') + ' · ' + s.attempts + ' answered';
    return '<aside>' + row('<b>' + title + '</b>', primary('Resume session', resume)) + '</aside>';
}
export function workshop() {
    const cases = m.items.filter(q => q.form === 'action');
    const last = (id) => m.history[id]?.at(-1);
    const rank = (id) => !last(id) ? 1 : last(id)?.value === m.bank[id].answer ? 2 : 0;
    const ids = cases.map(q => q.id).sort((a, b) => rank(a) - rank(b) || (last(a)?.at ?? 0) - (last(b)?.at ?? 0));
    if (!ids.length)
        return go('Review');
    return begin(ids.slice(0, 5));
}
export function practice() {
    start('Practice');
    const stars = m.state.stars;
    const cases = m.items.filter(q => q.kind === 'Case');
    const unseen = cases.filter(q => !m.history[q.id]?.length).length;
    show(heading('Question bank', 'Practice', 'Build recall or work through decisions. Choose how much to take on today.') +
        resumeBanner() +
        '<article class="tutor-start">' + row('<div><h2>One question at a time</h2>' +
        '<small>Practice continuously. Work through mistakes, then try again.</small></div>', tutorButton()) + '</article>' +
        '<article class="paths">' +
        '<div>' + tag('Make a decision') + '<h2>Pick the best action</h2>' +
        '<p>Choose between practical alternatives. Misses return before new decisions.</p>' +
        button('Decision workshop · 5 actions', workshop) + '</div>' +
        '<div>' + tag('Lead a team') + '<h2>Leadership decisions</h2>' +
        '<p>Identify the owner, constraint and evidence in eight situations.</p>' +
        button('Practice leadership decisions', () => begin(leadership(m))) + '</div>' +
        '<div>' + tag('Transfer to new cases') + '<h2>' + unseen + ' unseen</h2>' +
        '<p>' + cases.length + ' routine scenarios · after your first try, review results by domain.</p>' +
        button('See learning evidence', () => go('Review')) + '</div></article>' +
        '<div class="split"><article>' +
        tag('Adaptive') +
        '<h2>Build a session</h2><label for="domain">Domain</label><select id="domain">' +
        ['All domains', ...m.domains]
            .map((name, i) => '<option value="' + i + '">' + name + '</option>')
            .join('') +
        '</select><label for="mode">Question type</label><select id="mode"><option>Mixed</option><option>Case</option><option>Recall</option></select>' +
        '<label for="length">Length</label><select id="length"><option value="0">Unlimited</option>' +
        [5, 10, 20, 30]
            .map((n) => '<option value="' + n + '">' + n + ' questions</option>')
            .join('') +
        '</select>' +
        '<p>Misses return for another try. Short sets use distinct prompts and stop at the available pool size.</p>' +
        primary('Start practice', custom) +
        '</article><div><article>' +
        tag('Timed rehearsal') +
        '<p>Scenario practice · Original questions pending independent review. No official score.</p><h2>' +
        edition().size +
        ' questions</h2><p>' +
        edition().minutes +
        ' minutes · weighted by domain. Each response is final. Your deadline continues during a restart. This is a fixed set, not a scaled score.</p>' +
        button('Start timed rehearsal', () => beginExam()) +
        '<h3>Adaptive timed practice</h3><p>100–150 unseen scenarios · 180 minutes. Difficulty and stopping rules are experimental. No pass prediction.</p>' +
        button('Start adaptive rehearsal', () => beginExam(true)) +
        '</article><article>' +
        tag('Your collection') +
        '<h2>' +
        stars.length +
        ' saved questions</h2><p>Use the bookmark on a practice question to add it here.</p>' +
        (stars.length ? button('Practice saved', () => begin(shuffle([...stars]))) : '') +
        '</article></div></div>' +
        drillLink());
}
function contrastCue(q, selected) {
    const info = m.catalogue?.[q.id]?.distractors?.[selected];
    if (!info?.cue)
        return '';
    return '<p><b>Check the ' + esc(info.category) + '</b></p><p>When would ' + esc(info.chosen) +
        ' fit? ' + esc(info.cue) + '</p><p>Which fact here points to ' + esc(info.expected) + ' instead?</p>';
}
function custom() {
    const filter = +$('#domain').value, mode = $('#mode').value, limit = +$('#length').value;
    if (!limit)
        return begin(null, 0, filter, mode);
    const ids = [];
    while (ids.length < limit) {
        const key = pick(filter, mode, ids) || pick(filter, 'Recall', ids);
        if (!key || (mode !== 'Mixed' && m.bank[key].kind !== mode))
            break;
        ids.push(key);
    }
    return begin(ids, 0, filter, mode);
}
function canReplace() {
    return (!m.state.session ||
        confirm('Replace the current session? Completed answers will remain in your history.'));
}
export async function begin(queue, day = 0, filter = 0, mode = 'Mixed', advanced = false) {
    if (!canReplace())
        return;
    await advance({
        type: 'study',
        advanced,
        uid: sessionId(),
        queue,
        day,
        filter,
        mode,
        attempts: 0,
        hits: 0,
        recent: [],
    });
}
async function advance(previous) {
    const s = structuredClone(previous);
    if (s.queue && !s.queue.length)
        return finish(s);
    const key = s.queue ? s.queue.shift() : pick(s.filter, s.mode, s.recent) || pick(s.filter, s.mode, []);
    if (!key)
        throw new Error('No matching practice questions');
    const recent = [...s.recent.slice(-4), key];
    const options = shuffle(Object.keys(m.bank[key].choices));
    await save({ session: { ...s, key, recent, options, selection: null, opened: Date.now() } });
    question();
}
export function resume() {
    return m.state.session?.type === 'exam' ? examQuestion() : question();
}
function options(list, selected, q, answer) {
    return list
        .map((opt, i) => {
        const match = selected && opt === q.answer;
        const wrong = opt === selected && !match;
        return button('<b>' + 'ABCD'[i] + '</b><span>' + esc(q.labels?.[opt] ?? opt) + '</span>' + (match ? ' ✓' : wrong ? ' ✕' : ''), () => answer(opt), 'option' + (match ? ' correct' : wrong ? ' wrong' : ''), selected ? 'disabled' : '');
    })
        .join('');
}
function sessionId() {
    return crypto.randomUUID().replaceAll('-', '');
}
function response(session, key, value, confidence = 'unrated') {
    const answer = record('answer', key, value);
    const ms = Math.min(86400000, Math.max(0, Date.now() - (session.opened || Date.now())));
    const rating = record('rating', key, {
        answer: answer.id,
        confidence,
        ms,
        session: session.uid || answer.id,
    });
    return [answer, rating];
}
const phaseLabels = {
    mix: 'Adaptive practice', review: 'Spaced review', contrast: 'Compare concepts',
    concept: 'Build understanding', retry: 'Try again',
};
const reasons = {
    mix: 'Your recent performance, coverage of the selected exam outline and unanswered material guide the next choice.',
    review: 'A previous miss or a scheduled review made this question a priority.',
    contrast: 'This question tests the alternative you chose. Look for the condition that makes it appropriate.',
    concept: 'Retrieve the underlying concept in a different form before trying the original decision again.',
    retry: 'Apply the distinction to the question you missed. Later reviews check what you retain.',
};
export async function openTutor() {
    if (m.state.session?.type === 'study' && m.state.session.tutor)
        return resume();
    if (!canReplace())
        return;
    const step = advanceTutor(m, { phase: 'mix', pending: [] }, due());
    await save({ session: {
            type: 'study', mode: 'Mixed', day: 0, advanced: false, uid: sessionId(), filter: 0, queue: null,
            attempts: 0, hits: 0, recent: [step.key], selection: null, opened: Date.now(),
            ...step, options: shuffle(Object.keys(m.bank[step.key].choices)),
        } });
    question();
}
export function tutorButton() {
    const active = m.state.session;
    if (active?.type === 'study' && active.tutor)
        return primary('Resume tutor', resume);
    return primary('Start adaptive tutor', openTutor);
}
function tutorQuestion(s) {
    const tutor = s.tutor;
    const q = m.bank[s.key];
    const selected = s.selection;
    const starred = m.state.stars.includes(q.id);
    start('Practice');
    document.documentElement.classList.add('minimal');
    // The response and the next prompt land in a single revision-checked transaction.
    async function next(value) {
        const events = value ? response(s, q.id, value) : [];
        const latest = events.find(e => e.kind === 'answer');
        const step = advanceTutor(m, tutor, tutor.pending.length ? [] : due(), latest);
        const session = { ...s, ...step, options: shuffle(Object.keys(m.bank[step.key].choices)),
            recent: [...s.recent.slice(-4), step.key], selection: null, opened: Date.now(),
            attempts: s.attempts + Number(!!value), hits: s.hits + Number(!!value) };
        await save({ session }, events);
        question();
    }
    async function choose(value) {
        if (selected || m.state.session !== s)
            return;
        if (value === q.answer)
            return next(value);
        const pending = repair(m, q, value, tutor.pending);
        await save({ session: { ...s, selection: value, attempts: s.attempts + 1,
                tutor: { phase: tutor.phase, pending } } }, response(s, q.id, value));
        question();
    }
    const previous = tutor.previous && m.bank[tutor.previous];
    const lesson = m.days[q.day - 1];
    const worked = lesson.knowledge?.books?.worked;
    const lenses = worked ? '<details><summary>Change the situation</summary><p>' + esc(lesson.knowledge?.prompt) +
        '</p><details><summary>Compare the reasoning</summary><p>' + esc(lesson.knowledge?.response) +
        '</p><p><b>Manager</b> · ' + esc(worked.owner) + ' · ' + esc(worked.decision) +
        '</p><p><b>Auditor</b> · ' + esc(worked.test) + '</p><p><b>Operator</b> · ' + esc(lesson.coach?.action) +
        '</p></details></details>' : '';
    const feedbackPanel = selected ?
        '<aside role="status"><b>Best answer · ' + esc(q.labels?.[q.answer] ?? q.answer) + '</b><p>' + esc(q.why) + '</p>' +
            '<p>Your choice · ' + esc(q.labels?.[selected] ?? selected) + ' — ' + esc(q.choices[selected]) + '</p>' + contrastCue(q, selected) + feedback(q, selected) +
            button('Continue', () => next(), 'primary next') +
            (m.days[q.day - 1].knowledge ? button('Study this concept', () => go('Library', q.day), 'link') : '') + lenses + '</aside>' : '';
    show(row(tag('Adaptive tutor · ' + (s.attempts + Number(!selected))), button('Pause', () => go('Today'), 'link')) +
        '<article class="tutor" data-phase="' + tutor.phase + '">' +
        row('<small>' + phaseLabels[tutor.phase] + '</small>', previous ? '<strong role="status">✓ Correct</strong>' : '<small>' + s.hits + ' / ' + s.attempts + ' correct</small>') +
        '<h1>' + esc(q.stem) + '</h1>' + options(s.options, selected, q, choose) + feedbackPanel +
        row('<small>' + (selected ? 'Enter to continue' : 'Choose one · 1–4') + '</small>', button(starred ? 'Saved' : 'Save question', async () => {
            await save({ stars: starred ? m.state.stars.filter(id => id !== q.id) : [...m.state.stars, q.id] });
            question();
        }, 'link', 'aria-pressed="' + starred + '"')) + '</article>' +
        (previous ? '<details><summary>Previous answer · ' + s.hits + ' / ' + s.attempts + ' correct</summary><p>' +
            esc(previous.stem) + '</p><b>' + esc(previous.labels?.[previous.answer] ?? previous.answer) + '</b><p>' + esc(previous.why) + '</p>' + sourceNotes(previous) + '</details>' : '') +
        '<details><summary>Why this question?</summary><p>' + reasons[tutor.phase] + '</p><p>Day ' + q.day +
        ' · Domain ' + q.domain + ' · ' + edition().date.slice(0, 4) + ' outline. Original practice questions. Training results are not an exam score.</p>' +
        button('End tutor', () => finish(s), 'link') + '</details>', true);
}
export function question() {
    const activeSession = m.state.session;
    if (activeSession?.type !== "study")
        return;
    const s = activeSession;
    if (s.tutor)
        return tutorQuestion(s);
    const q = m.bank[s.key], d = m.days[q.day - 1];
    const selected = s.selection;
    const starred = m.state.stars.includes(s.key);
    start(s.day ? 'Course' : 'Practice');
    async function mark() {
        const stars = starred ? m.state.stars.filter((k) => k !== s.key) : [...m.state.stars, s.key];
        await save({ stars });
        question();
    }
    async function answer(value) {
        const next = structuredClone(s);
        next.selection = value;
        next.attempts++;
        if (value === q.answer)
            next.hits++;
        else if (next.queue)
            next.queue.push(s.key);
        await save({ session: next }, response(s, s.key, value, $('#confidence').value || 'unrated'));
        question();
    }
    const last = s.queue && !s.queue.length;
    show(row(tag('Day ' + q.day + ' · ' + q.kind + ' · ' + d.obj), button(s.day ? 'Pause checkpoint' : 'End session', () => {
        if (!s.day)
            return finish(s);
        return go('Today');
    }, 'link')) +
        '<article>' +
        row('<small>' +
            s.hits +
            ' correct / ' +
            s.attempts +
            ' attempts' +
            (s.queue ? ' · ' + (s.queue.length + (selected ? 0 : 1)) + ' left' : '') +
            '</small>', button(icon('Saved') + (starred ? 'Saved' : 'Save question'), mark, 'link', 'aria-pressed="' + starred + '"')) +
        '<h2>' +
        q.stem +
        '</h2>' +
        (selected
            ? ''
            : '<label class="certainty">Confidence<select id="confidence"><option value="unrated">Skip rating</option><option value="low">Guessing</option><option value="medium">Somewhat sure</option><option value="high">Confident</option></select></label>') +
        (s.advanced ? '<p id="decision"></p>' : '') +
        options(s.options, selected, q, answer) +
        (selected
            ? '<aside role="status"><b>' +
                (selected === q.answer ? 'Correct' : 'Review this') +
                ' · ' +
                esc(q.labels?.[q.answer] ?? q.answer) +
                '</b><p>' +
                q.why +
                '</p>' +
                (selected !== q.answer
                    ? '<p>Your choice · ' + esc(q.labels?.[selected] ?? selected) + ' — ' + q.choices[selected] + '</p>'
                    : '') +
                contrastCue(q, selected) + feedback(q, selected) + diagnosis(d, q.id, selected) +
                '<details><summary>Compare all options</summary>' +
                s.options.map((o) => '<p>' + esc(q.labels?.[o] ?? o) + ' — ' + q.choices[o] + (d.coach ? '<br>Example · ' + example(q, o) : '') + '</p>').join('') +
                '</details>' +
                reading(d) +
                (d.knowledge ? button('Explore this lesson', () => go('Library', d.day), 'link') : '') +
                '</aside>' +
                button(last ? 'Finish' : 'Next question', () => advance(s), 'primary next')
            : '<small>Choose an option or use keys 1–4.</small>') +
        '</article><small>Item ' +
        q.id +
        ' · ' +
        d.title +
        '</small>', true);
    if (s.advanced)
        ticker(() => {
            const left = Math.ceil((s.opened + 60000 - Date.now()) / 1000);
            $('#decision').textContent = selected
                ? 'Decision recorded'
                : left > 0
                    ? left + 's left'
                    : 'Over time · finish your decision';
        });
}
export function reading(d) {
    const p = m.profile;
    return ('<small>' +
        link(['Objective ' + d.obj, m.sources[+m.future][1]]) +
        ' · ' +
        link([p.reading + ' ' + d.reading, m.sources[p.readingIndex][1]]) +
        '</small>');
}
async function finish(s) {
    const day = s.day, d = m.days[day - 1];
    await save({ session: null }, day && !m.done.has(day) ? [record('complete', day, true)] : []);
    start(day ? 'Course' : 'Practice');
    show('<article>' +
        heading('Session summary', day ? 'Day ' + day + ' complete' : 'Practice complete', s.hits +
            ' correct in ' +
            s.attempts +
            ' attempts. ' +
            m.done.size +
            ' of ' +
            m.days.length +
            ' days completed.') +
        (d
            ? '<aside>' +
                d.why +
                '</aside><h3>When the answer changes</h3><p>' +
                d.contrast +
                '</p><p>' +
                m.bank[day + '.11'].why +
                '</p><p>Teach it back. Give another example where ' +
                d.terms[1][0] +
                ' matters and explain how to verify it.</p>'
            : '') +
        (d?.coach ? button('Apply in Notebook', () => go('Notebook', day)) : '') +
        (d && (m.done.size % 7 === 0 || m.done.size === m.days.length)
            ? button('Cumulative case review', () => begin(mixedCases(m))) : '') +
        (m.labs.some((l) => l[0] === day) ? button('Try related lab', () => go('Labs')) : '') +
        primary('Dashboard', () => go('Today')) +
        '</article>', true);
}
export async function beginExam(adaptive = false) {
    if (!canReplace())
        return;
    const adaptiveWeights = adaptive ? [...edition().weights] : undefined;
    let ids;
    if (adaptiveWeights) {
        const fresh = m.domainItems.map(pool => shuffle(pool.filter(q => q.kind === 'Case' && !m.history[q.id]?.length)));
        const shares = adaptiveWeights.map(w => 150 * w / 100);
        const quotas = shares.map(Math.floor);
        const rest = 150 - quotas.reduce((a, b) => a + b, 0);
        shares.map((w, i) => ({ i, fraction: w - quotas[i] })).sort((a, b) => b.fraction - a.fraction)
            .slice(0, rest).forEach(({ i }) => quotas[i]++);
        if (fresh.some((pool, i) => pool.length < quotas[i]))
            throw Error('Too few unseen items in one or more domains. Use the regular timed rehearsal.');
        ids = adaptiveOrder(m, shuffle(fresh.flatMap((pool, i) => pool.slice(0, quotas[i]).map(q => q.id))), [], adaptiveWeights);
    }
    else
        ids = examPool();
    const session = {
        adaptiveWeights,
        options: [],
        type: 'exam',
        uid: sessionId(),
        opened: Date.now(),
        ids,
        results: [],
        end: Date.now() + edition().minutes * 60000,
    };
    session.options = shuffle(Object.keys(m.bank[session.ids[0]].choices));
    await save({ session });
    return examQuestion();
}
let ending = false;
async function report() {
    if (ending)
        return;
    ending = true;
    const s = m.state.session;
    if (s?.type !== "exam") {
        ending = false;
        return;
    }
    try {
        await save({ session: null });
    }
    finally {
        ending = false;
    }
    start('Practice');
    const list = s.results, misses = list.filter((e) => !correct(e));
    show(heading('Practice report', list.filter(correct).length + ' correct out of ' + s.ids.length, misses.length +
        ' incorrect · ' +
        (s.ids.length - list.length) +
        (s.adaptiveWeights ? ' unanswered in the current pool. Experimental adaptive practice has no passing score.' : ' unanswered. This fixed set has no scaled passing score.')) +
        '<article>' +
        m.domains
            .map((name, i) => {
            const subset = list.filter((e) => m.bank[e.key].domain === i + 1);
            return ('<div class="line">' +
                row(name, subset.filter(correct).length +
                    ' / ' +
                    s.ids.filter((k) => m.bank[k].domain === i + 1).length) +
                '</div>');
        })
            .join('') +
        '</article>' +
        button('Back to practice', practice) +
        ' ' +
        (misses.length
            ? primary('Retry missed questions', () => begin(misses.map((e) => e.key)))
            : '') +
        misses
            .map((e) => {
            const q = m.bank[e.key];
            return ('<details><summary>' +
                q.stem +
                '</summary><p>Your choice · ' +
                esc(q.labels?.[e.value] ?? e.value) +
                ' — ' +
                q.choices[e.value] +
                '</p><aside>' +
                esc(q.labels?.[q.answer] ?? q.answer) +
                ' · ' +
                q.why +
                feedback(q, e.value) +
                '</aside></details>');
        })
            .join(''), true);
}
let answering = false;
function examQuestion() {
    const activeSession = m.state.session;
    if (activeSession?.type !== "exam")
        return;
    const s = activeSession;
    if (s.results.length === s.ids.length || Date.now() >= s.end)
        return report();
    start('Practice', true);
    const q = m.bank[s.ids[s.results.length]];
    async function submit(value) {
        if (ending || Date.now() >= s.end)
            return report();
        answering = true;
        try {
            const results = [...s.results, { key: q.id, value }];
            const ids = s.adaptiveWeights ? (results.length >= 150 ? s.ids.slice(0, 150) :
                adaptiveOrder(m, s.ids, results, s.adaptiveWeights)) : s.ids;
            const next = m.bank[ids[results.length]];
            const order = next ? shuffle(Object.keys(next.choices)) : [];
            await save({ session: { ...s, ids, results, options: order, opened: Date.now() } }, response(s, q.id, value));
        }
        finally {
            answering = false;
        }
        return examQuestion();
    }
    show(row(tag('Question ' + (s.results.length + 1) + (s.adaptiveWeights ? ' · Adaptive' : ' / ' + s.ids.length)), '<b id="clock"></b>') +
        bar(s.results.length, s.ids.length) +
        '<article><h2>' +
        q.stem +
        '</h2>' +
        options(s.options, null, q, submit) +
        '</article>' +
        button('End and score', report), true);
    ticker(() => {
        const t = Math.max(0, Math.ceil((s.end - Date.now()) / 1000));
        $('#clock').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
        if (!t && !answering && !ending)
            report().catch(notice);
    });
}
