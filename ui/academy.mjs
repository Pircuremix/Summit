import { sourceNotes } from './coaching.mjs';
import { graph } from '../packages/learning-engine/engine.mjs';
import { trace, levels } from '../packages/learning-engine/evidence.mjs';
import { model as m, save, record, correct, edition, percent, dayMs } from './model.mjs';
import { start, show, button, primary, tag, heading, bar, go, esc, $ } from './core.mjs';
const project = [
    ['Board mandate', 'Two hospitals must share referrals in 90 days. The board requires a named decision owner and an escalation limit.'],
    ['Data sharing', 'A partner wants patient records for scheduling and research. The clinical director needs a defensible boundary between those uses.'],
    ['New ward', 'A connected ward will open during migration. Show how urgent care continues if a component or provider fails.'],
    ['Network cutover', 'Two campuses must exchange results during a carrier transition. Separate the patient service path from emergency administration.'],
    ['Visiting clinicians', 'Contract staff move across sites. Preserve continuity on night shifts while preventing accumulated authority.'],
    ['Independent assurance', 'A review committee needs evidence from both hospitals, including weekends and the transition period.'],
    ['Service interruption', 'The referral platform is intermittently unavailable. Protect people, preserve evidence and reconcile outstanding work.'],
    ['Release decision', 'A new portal must replace manual referrals. The board wants measurable release criteria and a safe fallback.'],
];
const questions = [
    ['FIRST', 'What immediate harm or prerequisite cannot wait? If the hazard is already contained, reconsider the next dependency.'],
    ['NEXT', 'Cross out steps already performed. Identify the result required before the following step can start.'],
    ['BEST', 'Identify the decision owner and the business objective. Which choice satisfies all stated constraints with defensible residual risk?'],
    ['MOST appropriate', 'Check mandate, scope and timing. What would make a technically sound option exceed this actor’s authority?'],
    ['MOST effective', 'Name the measurable outcome. Which option most directly changes that outcome, and how would you test it?'],
    ['LEAST', 'Restate the question in positive terms. Identify the three options that fit and defend why the remaining one is the exception.'],
    ['PRIMARY', 'Separate the intended purpose from useful side effects. What would justify funding the control in the first place?'],
    ['GREATEST concern', 'Compare harm, likelihood and dependencies. Consider safety and binding obligations before convenience.'],
];
export function compare(d) {
    if (!d.coach)
        return '';
    const pairs = d.terms.flatMap(([a, x], i) => d.terms.slice(i + 1).map(([b, y]) => {
        const left = d.coach.examples[a], right = d.coach.examples[b];
        return '<details><summary>' + esc(a) + ' / ' + esc(b) + '</summary><p>Which fits “' + esc(left) +
            '”? What changes if the cue becomes “' + esc(right) + '”?</p><details><summary>Check the distinction</summary>' +
            '<p><b>' + esc(a) + '</b> · ' + esc(x) + '</p><p><b>' + esc(b) + '</b> · ' + esc(y) + '</p></details></details>';
    }));
    return '<details><summary>Contrast the five concepts · ' + pairs.length + ' pairs</summary>' + pairs.join('') + '</details>';
}
export function projectBrief(d, notebook = false) {
    const work = d.knowledge?.books?.artifact;
    if (!work || !d.coach)
        return '';
    const [phase, context] = project[d.domain - 1];
    const prev = m.days.slice(0, d.day - 1).reverse().find(day => /^\[Ward\] (Pilot|Extend)$/m.test(m.journal[day.day] || ''));
    const choice = prev && m.journal[prev.day].split('\n').reverse().find(r => /^\[Ward\] (Pilot|Extend)$/.test(r));
    const history = prev ? '<aside>Day ' + prev.day + ' · ' + esc(prev.knowledge?.books?.artifact) +
        (choice === '[Ward] Pilot' ? ' · One site piloted the change. Show what evidence would justify accepting the other site.'
            : ' · Both sites adopted the change. Identify a shared dependency and a safe rollback for each site.') + '</aside>' :
        '<aside>Start with two separate clinics. Choose whether to pilot your recommendation at one site or extend it to both.</aside>';
    const [audience, brief] = [
        ['a new employee', 'Describe the first safe action in ordinary language. Who should be called if it fails?'],
        ['an operations lead', 'Specify a stop condition and the log or record you would inspect before restarting.'],
        ['the board', 'State the remaining business exposure, the decision you need and when it must be revisited.'],
    ][(d.day - 1) % 3];
    const example = d.knowledge?.books?.worked;
    const model = example ? '<details><summary>Worked example · ' + esc(work) + '</summary>' +
        '<p><b>Owner</b> · ' + esc(example.owner) + '</p><p>' + esc(example.decision) + '</p>' +
        '<p><b>Acceptance test</b> · ' + esc(example.test) + '</p>' +
        '<p>Change one assumption. Which part of this decision would you revise first, and why?</p></details>' : '';
    return '<article class="ward">' + tag('Summit Health Systems · Fictional practicum') +
        '<h2>' + esc(work) + '</h2><p><b>' + phase + '</b> · ' + context + '</p>' + history +
        '<p>Apply this decision to the referral program or one of its suppliers. ' + esc(d.coach.prompt) + '</p>' +
        '<p>Draft the artifact for ' + audience + '. Include the constraint, accountable owner, proposed action and a test with an observable result. Explain your rollout choice. ' + brief + '</p>' + model +
        '<details><summary>Compare with a defensible response</summary><p>' + esc(d.coach.action) + '</p><p>' + esc(d.coach.evidence) +
        '</p><p>Give yourself one point each for identifying the constraint, naming a decision owner, explaining an action and specifying verifiable evidence. Revise any missing element before proceeding.</p></details>' +
        (notebook ? '<p>Write your response in Personal notes. Record the rollout decision to carry forward.</p>' +
            ['Pilot', 'Extend'].map((v, i) => button(i ? 'Extend to both' : 'Pilot one site', async () => {
                const field = $('#journal');
                if (!field.value.replace(/^\[(Ward|Books |Final ).*$/gm, '').trim())
                    throw Error('Write your reasoning first.');
                const text = field.value + '\n[Ward] ' + v;
                if (text.length > field.maxLength)
                    throw Error('Journal full. Make room before recording your decision.');
                field.value = text;
                field.dispatchEvent(new Event('input'));
                await window.saveJournal?.();
                $('#ward-status').textContent = 'Recorded · ' + v;
            })).join('') + '<p id="ward-status" role="status"></p>' : button('Draft your artifact', () => go('Notebook', d.day))) + '</article>';
}
export function lecture(d, open) {
    const k = d.knowledge;
    if (!k?.books?.artifact)
        return '';
    const [term, prompt] = questions[(d.day - 1) % questions.length];
    const prior = (d.parents ?? []).map(i => m.days[i - 1]);
    const related = m.days[k.related - 1];
    const first = m.bank[d.day + '.10'], next = m.bank[d.day + '.11'];
    return '<article>' + tag('Seminar · Suggested 75 minutes') +
        '<h2>From evidence to a decision</h2><p>5 min recall · 3 min objectives · 20 min concepts · 10 min examples · 10 min practicum · 15 min assessment · 7 min teach-back · 5 min recap</p>' +
        '<p>By the end, defend a choice between <b>' + esc(first.answer) + '</b> and <b>' + esc(next.answer) +
        '</b> and produce a ' + esc(k.books.artifact.toLowerCase()) + '.</p>' +
        '<p><b>Plain language</b> · ' + esc(first.why) + '</p><p><b>Professional definition</b> · ' +
        esc(first.answer) + ' · ' + esc(dictMeaning(d, first.answer)) + '</p>' +
        '<details><summary>Worked contrast · What changed?</summary><p>' + esc(next.stem) + '</p>' +
        '<details><summary>Explain the deciding fact</summary><p>' + esc(next.answer) + ' · ' + esc(next.why) + '</p></details></details>' +
        '<aside><b>Read the qualifier · ' + term + '</b><p>' + prompt + '</p>Apply this lens to the opening case. Identify what the question actually asks before choosing a role or a control.</aside>' +
        compare(d) + '<details><summary>Connect the decisions</summary>' +
        prior.map(p => button('Foundation · ' + esc(p.title), () => open(p), 'link')).join('') +
        '<p>Suppose your answer fails in the next context. What evidence would reveal that failure?</p>' +
        button('Transfer · ' + esc(related.title), () => open(related), 'link') +
        '<p>' + esc(related.case) + '</p></details></article>';
}
function dictMeaning(d, term) {
    return d.terms.find(t => t[0] === term)?.[1];
}
export function diagnosis(d, key, selected) {
    const q = m.bank[key], last = m.history[key]?.at(-1);
    if (!last || !d.coach)
        return '';
    const rating = m.ratings[last.id]?.confidence;
    if (selected === q.answer && rating !== 'low')
        return '';
    const expected = d.terms.find(pair => pair.includes(q.answer));
    const picked = d.terms.find(pair => pair.includes(selected));
    const lead = selected === q.answer ? 'Correct guess · retrieve it without options.' :
        rating === 'high' ? 'Confident miss · state what would prove your assumption wrong.' :
            q.kind === 'Recall' ? 'Check the definition · identify the single distinguishing cue.' :
                'Check the scenario · underline the actor, timing and requested outcome.';
    const repair = d.day === 11 || d.day === 56 || d.day === 74 || d.day === 87 ?
        'Write the units and denominator before comparing values.' :
        [2, 3, 17, 21, 59, 61, 66].includes(d.day) ? 'Separate the person doing the work from the one making the decision.' :
            [6, 8, 23, 39, 76, 83, 86, 91].includes(d.day) ? 'List completed steps and identify the next unmet condition.' :
                'Explain the consequence in plain language before naming a technical measure.';
    return '<section><b>' + lead + '</b><p>' + repair + '</p><p>Retrieve tomorrow · ' + esc(d.coach.examples[expected[0]]) +
        (picked !== expected ? ' versus ' + esc(d.coach.examples[picked[0]]) : '') + '</p></section>';
}
export function cards(d) {
    if (!d.coach)
        return [];
    return d.terms.flatMap(([term, meaning], i) => {
        const example = d.coach.examples[term];
        const [other, otherMeaning] = d.terms[(i + 1) % d.terms.length];
        const gap = meaning.match(/[\p{L}\d-]+/gu)?.sort((a, b) => b.length - a.length)[0];
        const cloze = gap ? meaning.replace(gap, '____') : meaning;
        return [
            [meaning, term], ['Define ' + term, meaning], ['Name the concept · ' + example, term],
            ['Give an example of ' + term, example],
            [cloze.includes('____') ? term + ' · ' + cloze : 'Complete the term · ' + term.slice(0, 1) + '… · ' + meaning, term + ' · ' + meaning],
            ['What distinguishes ' + term + ' from ' + other + '?', term + ' · ' + meaning + ' / ' + other + ' · ' + otherMeaning]
        ].map(([cue, solution], mode) => ({ cue, solution, day: d.day, mode, term }));
    });
}
export function deck(d, train, position = 0, list = cards(d).sort((a, b) => a.mode - b.mode)) {
    start('Review');
    const c = list[position];
    if (!c) {
        show(heading('Recall', 'Set complete') + button('Return to review', () => go('Review')));
        return;
    }
    const term = d.knowledge.terms.find(t => t.term === c.term);
    const modes = ['Name it', 'Define it', 'Recognize it', 'Illustrate it', 'Fill the gap', 'Distinguish'];
    show(heading('Day ' + d.day + ' · ' + modes[c.mode], esc(d.title), 'Card ' + (position + 1) + ' of ' + list.length) +
        bar(position, list.length) +
        '<article><h2>' + esc(c.cue) + '</h2><p>Say your answer aloud. This self-check does not change mastery.</p>' +
        '<details><summary>Reveal model</summary><p>' + esc(c.solution) + '</p>' +
        button('Practice scored pair', () => train([...term.ids])) +
        button('Repeat later in this set', () => deck(d, train, position + 1, [...list, c])) + '</details>' +
        primary('Next card', () => deck(d, train, position + 1, list)) + '</article>', true);
}
export function cardLink(d, train) {
    return d.knowledge?.books?.artifact ? button('Practice 30 flashcards', () => deck(d, train)) : '';
}
// The first valid response survives later journal edits and version restoration.
export function firstAttempts(days, events) {
    const result = new Map();
    for (const e of events) {
        if (e.kind !== 'journal' || result.has(+e.key))
            continue;
        const d = days[+e.key - 1];
        if (!d?.final)
            continue;
        const codes = [d.finalCode, d.legacyCode, d.previousFinal];
        const match = e.value.split('\n')
            .map(line => line.match(/^\[Final ([a-f0-9]{16})\] ([0-3]) (low|medium|high) (\d{1,8})$/))
            .find(row => row && codes.includes(row[1]));
        if (!match)
            continue;
        const selected = Object.keys(d.final.choices)[+match[2]];
        result.set(d.day, { day: d, selected, hit: selected === d.final.answer, confidence: match[3], elapsed: +match[4] });
    }
    return result;
}
function scoreText(set) {
    const hits = set.filter(x => x.hit).length;
    return hits + '/' + set.length + ' · ' + percent(hits, set.length);
}
export function finalTest() {
    start('Practice');
    const previous = firstAttempts(m.days, m.events);
    const pending = m.days.filter(d => d.final && !previous.has(d.day));
    if (!pending.length) {
        show(heading('Capstone', 'First attempt review') + readiness() +
            [...previous.values()].map(({ day, selected, hit }) => {
                const q = day.final;
                return '<article>' + tag('Day ' + day.day + ' · ' + (hit ? 'Correct' : 'Revisit')) + '<h2>' + esc(q.stem) +
                    '</h2><p>Your answer · ' + esc(q.labels?.[selected] ?? selected) + '</p><b>' + esc(q.labels?.[q.answer] ?? q.answer) + '</b><p>' + esc(q.why) + '</p>' +
                    Object.keys(q.choices).filter(t => t !== q.answer).map(t => '<p>' + esc(q.labels?.[t] ?? t) + ' would fit · ' + esc(day.coach.examples[t]) + '</p>').join('') +
                    sourceNotes(q) + button('Revisit concepts', () => go('Library', day.day)) + '</article>';
            }).join(''));
        return;
    }
    // Hold back every explanation until completion. This is untimed and resumable.
    // A pause cannot be used to skip the current question.
    const d = pending.sort((a, b) => a.finalCode.localeCompare(b.finalCode))[0];
    const q = d.final;
    const started = Date.now();
    const options = Object.keys(q.choices);
    const order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    show(heading('Reserved assessment', 'Case ' + (previous.size + 1) + ' of ' + m.days.length, 'One recorded choice per case. Results unlock after the last case. Leave and resume from Review.') +
        bar(previous.size, m.days.length) +
        '<article><h2>' + esc(q.stem) + '</h2><label for="certainty">Confidence</label>' +
        '<select id="certainty" required><option value="">Choose confidence</option><option value="low">Guessing</option>' +
        '<option value="medium">Somewhat sure</option><option value="high">Confident</option></select>' +
        '<div class="reserve-options">' + order.map(i => button(esc(q.labels?.[options[i]] ?? options[i]), async () => {
        const certainty = $('#certainty');
        if (!certainty.reportValidity())
            return;
        const ms = Math.max(0, Math.min(86400000, Date.now() - started));
        const previous = m.journal[d.day] || '';
        const value = previous + (previous ? '\n' : '') + '[Final ' + d.finalCode + '] ' + i + ' ' + certainty.value + ' ' + ms;
        if (value.length > 3000)
            throw Error('Day ' + d.day + ' journal full. Make space in Notebook and resume.');
        await save({}, [record('journal', d.day, value)]);
        finalTest();
    })).join('') + '</div></article>' + button('Pause assessment', () => go('Review')), true);
}
function firstDecisions() {
    const rows = m.domains.map((name, i) => {
        const pool = m.items.filter(q => q.kind === 'Case' && q.domain === i + 1);
        const tried = pool.filter(q => m.history[q.id]?.length);
        const hits = tried.filter(q => correct(m.history[q.id][0])).length;
        return '<p>' + esc(name) + ' · ' + hits + '/' + tried.length + ' correct · ' + (pool.length - tried.length) + ' unseen</p>';
    });
    return '<details><summary>First attempts on routine cases</summary>' +
        '<p>Each case counts once across all study modes. A retry cannot change this measure. Small samples are unstable.</p>' +
        rows.join('') + '</details>';
}
export function evidencePanel() {
    const now = Date.now();
    const records = graph(m, now).map(node => ({ node, ...trace(m, node.history, now) }));
    const groups = levels.map((level, index) => level + ' · ' + records.filter(r => r.level === index).length);
    const gaps = records.filter(r => r.mixups >= 2 && r.level < 2);
    const schedule = records.filter(r => r.due);
    const urgent = gaps[0] ?? schedule[0] ?? records.find(r => r.level < 3);
    const roadmap = m.days.map(d => {
        const rows = records.filter(r => r.node.day === d.day);
        const active = rows.filter(r => r.level >= 3).length;
        const delayed = rows.filter(r => r.delays > 0).length;
        return '<p>Day ' + d.day + ' · ' + esc(d.title) + ' · ' + active + '/' + rows.length +
            ' distinguished or higher · ' + delayed + ' delayed · ' + (m.done.has(d.day) ? 'checkpoint done' : 'checkpoint open') + '</p>';
    }).join('');
    return '<article>' + tag('Learning evidence') + '<h2>What has stuck?</h2><p>' + groups.join(' · ') +
        '</p><p>' + schedule.length + ' model reviews due · ' + gaps.length + ' repeated confusions needing attention.</p>' +
        (urgent ? '<p>Suggested focus · ' + esc(urgent.node.term) + ' · Day ' + urgent.node.day + '</p>' +
            button('Study the suggested topic', () => go('Library', urgent.node.day)) : '') +
        '<details><summary>Learning evidence by day</summary><p>All modes contribute. Recognition requires a correct response. Distinction uses different question forms. Application also needs a correct first encounter with a case outside a same-day retry. Retention and proficiency require one and two delayed successes. A miss resets the sequence. Overdue evidence can fall back. Every concept has a routine case. Reserved results remain separate. Checkpoints and written work are separate.</p>' +
        roadmap + '</details>' + firstDecisions() + '</article>';
}
export function readiness() {
    if (!m.days[0]?.final)
        return '';
    const list = [...firstAttempts(m.days, m.events).values()];
    const complete = list.length === m.days.length;
    const late = Object.values(m.history).flatMap(attempts => {
        const first = attempts[0];
        const later = attempts.find(e => e.at - first.at >= dayMs);
        return later ? [later] : [];
    });
    const confident = list.filter(x => x.confidence === 'high');
    const artifacts = m.days.filter(d => /^\[Ward\] (Pilot|Extend)$/m.test(m.journal[d.day] || '')).length;
    const results = complete ? '<h3>First choices · ' + scoreText(list) + '</h3>' +
        '<p>High confidence · ' + scoreText(confident) + ' · Mean recorded time ' +
        Math.round(list.reduce((total, x) => total + x.elapsed, 0) / list.length / 1000) + ' seconds</p>' +
        m.domains.map((name, i) => {
            const set = list.filter(x => x.day.domain === i + 1);
            return '<p>' + esc(name) + ' · ' + scoreText(set) + (set.filter(x => x.hit).length < set.length * .8 ? ' · Revisit' : '') + '</p>';
        }).join('') : '<p>' + list.length + ' of ' + m.days.length + ' first attempts recorded. Answers remain hidden until completion.</p>';
    return evidencePanel() + '<article>' + tag('Graduation evidence · ' + edition().date.slice(0, 4)) +
        '<h2>Readiness and reserved assessment</h2><p>' + m.done.size + ' checkpoints · ' + artifacts +
        ' rollout decisions · ' + late.length + ' delayed rechecks · ' + percent(late.filter(correct).length, late.length) + ' correct</p>' +
        '<p>Delayed rechecks use each item’s first retry at least one day after initial practice. Aim for 85% retention and 85% on fresh cases, with 80% in every domain. These study targets do not predict an exam result.</p>' +
        results + '<p>Save this untimed set for day 99. It covers each lesson once and records answers in your journal history. Independent review pending.</p>' +
        primary(complete ? 'Review final answers' : list.length ? 'Resume reserved cases' : 'Start reserved cases', finalTest) + '</article>';
}
const closing = [
    'Review the eight qualifiers. Defend one escalation and one immediate safety decision.',
    'Complete a timed rehearsal in Practice. Reserve a separate session for corrections.',
    'Rebuild weak concepts. Explain why the most tempting alternative fails.',
    'Complete a second timed rehearsal. Compare pacing and confidence with day 95.',
    'Resolve confident misses. Explain the remaining risk of a rejected alternative.',
    'Take the reserved assessment in Review. Record confidence before every choice.',
    'Present your launch decision. Review your weakest domain and confirm exam-day requirements with the issuer.',
];
export function closingPlan(n, train) {
    if (n < 86 || !m.days[0]?.final)
        return '';
    const i = n - 86;
    const ids = i < 8 ? m.domainItems[i].filter(q => q.kind === 'Case').map(q => q.id) :
        Object.values(m.history).map(h => h.at(-1)).filter(e => !correct(e)).map(e => e.key);
    return '<article>' + tag('Final 15 days · Additional assignment') + '<h2>' +
        (i < 8 ? esc(m.domains[i]) : 'Consolidation') + '</h2><p>' +
        (i < 8 ? 'First answer from memory. Then defend the strongest competing option in each case.' : closing[i - 8]) +
        '</p>' + (i < 8 || [96, 98].includes(n) && ids.length ? button('Work the case set', () => train(ids)) :
        button('Open ' + ([95, 97].includes(n) ? 'practice' : 'review'), () => go([95, 97].includes(n) ? 'Practice' : 'Review'))) +
        '</article>';
}
export function studyTools(train) {
    if (!m.days[0]?.final)
        return '';
    const sample = m.domainItems.flatMap(group => group.filter(q => q.kind === 'Case' && !m.history[q.id]).slice(0, 2).map(q => q.id));
    const next = m.days.find(d => !m.done.has(d.day)) ?? m.days[0];
    return '<article>' + tag('Retrieval workshop') + '<h2>Flashcards and diagnosis</h2>' +
        '<p>Six forms per concept · 3,000 self-check cards. Choose a lesson or return to the next unfinished one.</p>' +
        '<label for="card-day">Flashcard lesson</label><select id="card-day">' + m.days.map(d => '<option value="' + d.day + '" ' + (d.day === next.day ? 'selected' : '') + '>' + d.day + ' · ' + esc(d.title) + '</option>').join('') +
        '</select>' + button('Open flashcards', () => deck(m.days[+$('#card-day').value - 1], train)) +
        (sample.length ? button('Diagnostic · ' + sample.length + ' untried cases', () => train(sample)) : '') +
        '<details><summary>Decision language</summary>' + questions.map(([t, p]) => '<p><b>' + t + '</b> · ' + p + '</p>').join('') +
        '</details></article>';
}
