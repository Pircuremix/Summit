import { lecture, projectBrief, cardLink, readiness, studyTools, closingPlan } from './academy.mjs';
import { bookDashboard } from './books.mjs';
import { knowledgePage, seminar } from './knowledge.mjs';
import { application, recallLab, objectiveMap } from './coaching.mjs';
import { mixedCases, oppositeForms } from '../packages/learning-engine/engine.mjs';
import { model as m, save, record, due, edition, localDate, load, restore } from './model.mjs';
import { start, show, go, button, primary, heading, tag, row, bar, link, esc, $, bindDraft, } from './core.mjs';
import { begin, shuffle, reading, tutorButton } from './practice.mjs';
export function course() {
    start('Course');
    show(heading('Study plan', m.days.length + '-day course', 'Move at your own pace. Search any concept or objective.') +
        '<div class="filters"><input type="search" id="find" aria-label="Search lessons" placeholder="Search lessons, terms or objectives…">' +
        '<select id="subject" aria-label="Course domain">' +
        ['All domains', ...m.domains]
            .map((d, i) => '<option value="' + i + '">' + d + '</option>')
            .join('') +
        '</select>' +
        '<select id="condition" aria-label="Completion"><option>All lessons</option><option>Remaining</option><option>Completed</option></select></div>' +
        '<p id="matches" aria-live="polite"></p>' +
        m.domains
            .map((name, i) => {
            const days = m.days.filter((d) => d.domain === i + 1);
            return ('<section data-domain="' +
                (i + 1) +
                '">' +
                row('<h2>' + (i + 1) + ' · ' + name + '</h2>', edition().weights[i] + '%') +
                bar(days.filter((d) => m.done.has(d.day)).length, days.length, name) +
                '<div class="days">' +
                days
                    .map((d) => button('<small>Day ' +
                    d.day +
                    (d.workshop ? ' · Exercise' : '') +
                    '</small>' +
                    d.title +
                    (m.done.has(d.day) ? ' ✓' : ''), () => lesson(d), m.done.has(d.day) ? 'good' : '', 'data-day="' + d.day + '"'))
                    .join('') +
                '</div></section>');
        })
            .join(''));
    const index = m.days.map((d) => [d.title, d.obj, 'day ' + d.day, d.case, ...d.terms.flat(), d.coach?.prompt, ...Object.values(d.tasks ?? {}).map(pair => pair[+m.future])].join(' ').toLowerCase());
    function update() {
        const term = $('#find').value.trim().toLowerCase();
        const domain = +$('#subject').value;
        const condition = $('#condition').selectedIndex;
        let count = 0;
        for (const node of document.querySelectorAll('[data-day]')) {
            const day = Number(node.dataset.day);
            node.hidden =
                !index[day - 1].includes(term) ||
                    (!!domain && m.days[day - 1].domain !== domain) ||
                    (condition === 1 && m.done.has(day)) ||
                    (condition === 2 && !m.done.has(day));
            if (!node.hidden)
                count++;
        }
        for (const section of document.querySelectorAll('[data-domain]')) {
            section.hidden = !section.querySelector('button:not([hidden])');
        }
        $('#matches').textContent = count
            ? count + ' lessons'
            : 'No matching lessons. Try another term or reset the filters.';
    }
    $('.filters').oninput = update;
    update();
}
function historyLesson(n) {
    return m.profile.history
        .filter(([ids]) => ids.includes(n))
        .map(([, name, summary, prompt, solution, url]) => '<article>' +
        tag('Incident study') +
        '<h2>' +
        link([name, url]) +
        '</h2><p>' +
        esc(summary) +
        '</p><b>' +
        esc(prompt) +
        '</b>' +
        '<details><summary>Compare with a possible response</summary>' +
        esc(solution) +
        '</details></article>')
        .join('');
}
export function lesson(d, reveal = false) {
    start('Course');
    const n = d.day, prev = m.days[n - 2];
    const note = m.notes[n] || '';
    const mentioned = d.terms
        .filter(([term]) => note.toLowerCase().includes(term.toLowerCase()))
        .map(([t]) => t);
    const prompt = '<article>' +
        tag('01 · Predict') +
        ((d.parents || []).length ? '<details><summary>Foundations · ' +
            d.parents.filter(n => !m.done.has(n)).length + ' unfinished</summary>' +
            d.parents.map(n => button('Day ' + n + ' · ' + esc(m.days[n - 1].title) + (m.done.has(n) ? ' ✓' : ''), () => lesson(m.days[n - 1]), 'link')).join('') + '</details>' : '') +
        button('Open notebook', () => go('Notebook', d.day), 'link') +
        (m.highlights[n] ? '<p><mark>' + esc(m.highlights[n]) + '</mark></p>' : '') +
        '<h2>' +
        d.case +
        '</h2><p>Decide what matters most. Explain your choice and what would change it.</p>' +
        '<label for="note">Your reasoning</label><textarea maxlength="3000" id="note" placeholder="I would choose … because …">' +
        esc(note) +
        '</textarea>' +
        (reveal ? '' : primary('Save & study concepts', () => lesson(d, true))) +
        '</article>';
    const concepts = '<article>' +
        tag('02 · Distinguish') +
        seminar(d) +
        '<p>' +
        (mentioned.length ? 'You named ' + mentioned.join(', ') + '. ' : '') +
        'Recall each definition, then reveal it to check your reasoning.</p>' +
        d.terms.map(([t, v]) => '<details><summary>' + t + '</summary>' + v +
            (d.coach ? '<p>Example · ' + esc(d.coach.examples[t]) + '</p>' : '') + '</details>').join('') +
        '<details><summary>Compare your decision</summary><b>' +
        m.bank[n + '.10'].answer +
        '</b><p>' +
        d.why +
        '</p>' +
        reading(d) +
        '</details>' +
        '<p>Resolve the case, retrieve five concepts, then apply them to a different situation. Misses return at the end.</p>' +
        primary('Begin checkpoint', () => begin([
            n + '.10',
            ...shuffle([0, 1, 2, 3, 4]).map((i) => n + '.' + (i + (Math.random() < 0.5 ? 5 : 0))),
            n + '.11',
        ], n)) +
        (m.bank[n + '.12'] ? button('Three applied decisions', () => begin([n + '.12', n + '.13', n + '.14'])) : '') +
        '</article>';
    const field = d.workshop?.[+m.future];
    show(button('← All lessons', course, 'link') +
        heading('Day ' + n + ' · Objective ' + d.obj, d.title) +
        (prev
            ? '<details><summary>Warm-up · ' +
                prev.title +
                '</summary>Explain ' +
                prev.terms[0][0] +
                ' from memory.<details><summary>Compare with yesterday</summary>' +
                prev.terms[0][1] +
                '. ' +
                prev.why +
                '</details></details>'
            : '') +
        prompt +
        recallLab(d, ids => begin(ids)) +
        (reveal ? lecture(d, day => lesson(day)) + cardLink(d, ids => begin(ids)) +
            concepts + application(d) + projectBrief(d) : '') +
        closingPlan(n, ids => begin(ids)) +
        historyLesson(n) +
        (field
            ? '<article>' +
                tag('Field exercise') +
                '<h2>' +
                field[0] +
                '</h2><p>Write three actions in order, then identify the evidence you need.</p><details><summary>Compare your plan</summary>' +
                field[1] +
                '</details></article>'
            : '') +
        '<details><summary>Domain reading</summary>' +
        m.sources
            .filter((s, i) => s[2].includes(String(d.domain)) && (i >= 5 || i === +m.future))
            .map((s) => '<p>' + link(s) + '</p>')
            .join('') +
        '</details>', true);
    bindDraft(n);
    if (reveal)
        $('main article:nth-of-type(2)').scrollIntoView({ block: 'start' });
}
export function review() {
    start('Review');
    const ids = due();
    const reverse = oppositeForms(m);
    const cases = mixedCases(m);
    show(heading('Spaced retrieval', ids.length + ' due for review', 'Misses return immediately. Correct responses earn longer intervals. Confidence, practice spacing and new lessons affect timing.') +
        (ids.length
            ? primary('Review ' + Math.min(20, ids.length) + ' prompts', () => begin(ids.slice(0, 20)))
            : button('Open practice', () => go('Practice'))) +
        tutorButton() +
        '<article><h2>Try a different form</h2><p>' + reverse.length +
        ' concepts ready for the reverse question after at least 24 hours. This queue focuses on forms you have never tried.</p>' +
        (reverse.length ? button('Reverse recall', () => begin(reverse.slice(0, 20))) : '') +
        '<h3>Mixed decisions</h3><p>One case per completed lesson, cycling across domains. Revisit misses first.</p>' +
        (cases.length ? button('Practice ' + cases.length + ' cases', () => begin(cases)) : 'Complete your first checkpoint to begin.') +
        '</article>' +
        studyTools(ids => begin(ids)) + readiness() +
        '<h2 class="subhead">Study journal</h2>' +
        (m.days
            .filter((d) => m.notes[d.day] || m.done.has(d.day))
            .reverse()
            .map((d) => '<details><summary>Day ' +
            d.day +
            ' · ' +
            d.title +
            '</summary><p class="note">' +
            esc(m.notes[d.day] || '') +
            '</p><aside>' +
            d.why +
            '<br><b>' +
            d.contrast +
            '</b></aside>' +
            button('Revisit', () => lesson(d)) +
            '</details>')
            .join('') || '<p>Notes and recaps will appear here after your first lesson.</p>'), true);
}
export function labs() {
    start('Labs');
    show(heading('Applied practice', 'Decision labs', 'Use whole numbers without units. Each solved lab earns 50 XP once.') +
        m.labs
            .map(([n, title, prompt, value, why]) => '<article>' +
            tag('Day ' + n + (m.solved.has(n) ? ' · Complete' : '')) +
            '<h2>' +
            title +
            '</h2><p>' +
            esc(prompt) +
            '</p><input aria-label="' +
            title +
            '" type="number" id="lab' +
            n +
            '"> ' +
            button('Check answer', async () => {
                const input = $('#lab' + n);
                if (input.value && +input.value === value) {
                    if (!m.solved.has(n))
                        await save({}, [record('lab', n, value)]);
                    labs();
                    $('#lab' + n).scrollIntoView({ block: 'center' });
                }
                else
                    $('#feedback' + n).textContent = 'Try again. Check your units and denominator.';
            }) +
            '<div role="status" id="feedback' +
            n +
            '"></div>' +
            (m.solved.has(n)
                ? '<aside>' + why + '</aside>'
                : '<details><summary>Show solution</summary>' + why + '</details>') +
            '</article>')
            .join(''), true);
}
export function incidents() {
    start('Library');
    const cases = m.days.map(d => {
        const report = m.profile.history.find(([ids]) => ids.includes(d.day));
        return {
            domain: d.domain,
            keywords: [d.day, d.title, d.obj, report[1], report[2], report[3], ...d.terms.map(([t]) => t)].join(' ').toLowerCase(),
            html: '<section class="incident">' + tag('Day ' + d.day + ' · Domain ' + d.domain + ' · ' + esc(d.title)) +
                historyLesson(d.day) + button('Study day ' + d.day, () => lesson(d)) +
                button('Write decision for day ' + d.day, () => go('Notebook', d.day)) + '</section>'
        };
    });
    const domains = [...new Set(cases.map(c => c.domain))];
    show(button('← Exam & resources', () => go('Library'), 'link') +
        heading('Field studies', 'Incident library', 'Separate what the source reports from your own recommendation. Write your decision before comparing responses.') +
        '<label>Find a case<input id="case-search" type="search" placeholder="Incident, concept or day"></label>' +
        '<label>Domain<select id="case-domain"><option value="">All domains</option>' +
        domains.map(id => '<option value="' + id + '">Domain ' + id + '</option>').join('') +
        '</select></label><p role="status" id="case-count"></p>' + cases.map(c => c.html).join(''));
    const query = $('#case-search');
    const domain = $('#case-domain');
    const cards = document.querySelectorAll('.incident');
    function filter() {
        const words = query.value.trim().toLowerCase().split(/\s+/);
        let count = 0;
        cases.forEach((c, i) => {
            const match = (!domain.value || c.domain === Number(domain.value)) && words.every(w => c.keywords.includes(w));
            cards[i].hidden = !match;
            if (match)
                count++;
        });
        $('#case-count').textContent = count ? count + ' of ' + cases.length + ' cases' : 'No cases found. Try another domain or search term.';
    }
    query.oninput = domain.onchange = filter;
    filter();
}
export function library(initial) {
    const guide = m.days[0]?.knowledge;
    if (initial && guide)
        return knowledgePage(lesson, initial);
    start('Library');
    const date = new Date(edition().date + 'T00:00:00').toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
        day: 'numeric',
    });
    show(heading('Reference desk', 'Exam & resources') +
        (guide ? '<article>' + tag('Knowledge base') + '<h2>Concept explorer</h2>' +
            '<p>Find definitions, examples, book pages and targeted practice across the course.</p>' +
            primary('Explore concepts', () => knowledgePage(lesson)) +
            (m.days[0].knowledge?.books?.worked ? button('Browse incidents', incidents) : '') +
            '<details><summary>Study with the official books</summary>' +
            '<p>' + link(['Study Guide · 10th edition · Chapter 1 sample', guide.sample]) +
            ' · Read the security properties discussion. Explain how trustworthy origin differs from unchanged content.</p>' +
            '<p>' + link(['Official Practice Tests · 4th edition · Domain 1 sample', guide.practice]) +
            ' · Attempt the continuity decisions privately. Identify the responsible role and the constraint before choosing an answer.</p>' +
            '<p>Public publisher excerpts only. For full chapters use a licensed copy. Check the exam-date outline for later changes.</p></details></article>' : '') +
        bookDashboard(lesson) +
        '<article><label for="date">Target exam date</label><input type="date" id="date" value="' +
        esc(m.exam || localDate()) +
        '"> ' +
        primary('Apply date', async () => {
            if ($('#date').value) {
                await save({}, [record('exam', 'date', $('#date').value)]);
                library();
            }
        }) +
        '<aside>Using the ' +
        date +
        ' outline weights. Until you set a date, the app uses today.</aside>' +
        '<p>' +
        m.profile.format +
        ' Practice percentages do not convert to a scaled score.</p><p>' +
        m.profile.notice +
        '</p></article>' +
        objectiveMap(lesson, ids => begin(ids)) +
        '<article><h2>Source shelf</h2><p>Open online for official materials and further reading.</p>' +
        m.sources.map((s) => '<div class="line">' + link(s) + '</div>').join('') +
        '</article>', true);
}
function select(key, label, choices) {
    return ('<label for="' +
        key +
        '">' +
        label +
        '</label><select id="' +
        key +
        '">' +
        choices
            .map(([v, t]) => '<option value="' +
            v +
            '" ' +
            (m.state[key] === v ? 'selected' : '') +
            '>' +
            t +
            '</option>')
            .join('') +
        '</select>');
}
async function importFile() {
    const file = $('#backup').files?.[0];
    if (!file || file.size > 64000000)
        throw new Error('Choose a Summit JSON backup up to 64 MB.');
    const archive = JSON.parse(await file.text());
    if (!confirm('Merge this backup? Current records will be kept. Newer note revisions take precedence.'))
        return;
    await restore(archive);
    settings();
    $('#restored').textContent = 'Backup merged. ' + m.events.length + ' events available.';
}
export function settings() {
    start('Settings');
    show(heading('Workspace', 'Settings') +
        '<article><h2>Reading & goals</h2>' +
        select('theme', 'Appearance', [
            ['dark', 'Night'],
            ['light', 'Daylight'],
            ['contrast', 'High contrast'],
        ]) +
        select('scale', 'Text size', [100, 110, 125].map((v) => [v, v + '%'])) +
        select('target', 'Daily answer target', [5, 10, 20, 30, 50].map((v) => [v, v + ' answers'])) +
        primary('Save settings', async () => {
            await save({
                theme: $('#theme').value,
                scale: +$('#scale').value,
                target: +$('#target').value,
            });
            settings();
        }) +
        ' ' +
        button('Exam date', library) +
        '</article>' +
        '<article><h2>Progress & sync</h2><p>' +
        m.events.length +
        ' recorded events · ' +
        (m.shared ? 'Folder sync enabled' : 'Local storage') +
        '</p><p>Export a private copy of your notes, history, saved questions and current session. The JSON file is unencrypted. Keep it somewhere safe.</p>' +
        '<a class="download" href="backup" download="summit-' +
        localDate() +
        '.json">Export backup ↓</a> ' +
        button('Refresh & sync', async () => {
            await load();
            settings();
        }) +
        '<label for="backup">Restore from file</label><input id="backup" type="file" accept=".json"> ' +
        button('Merge backup', importFile) +
        '<p role="status" id="restored"></p>' +
        '<p>Folder sync shares answers, notes, labs and completed days on reload. Preferences, bookmarks and live sessions stay on this device. Set SUMMIT_SYNC to a private synced folder before launch.</p></article>' +
        '<article><h2>Fresh study profile</h2><p>Current profile · ' + esc(m.studyProfile || 'Default') +
        '</p><p>Close Summit and run this in your terminal to start or reopen a separate local course. Replace fresh with a new name for another attempt.</p>' +
        '<code>env SUMMIT_PROFILE=fresh ~/.local/bin/summit</code>' +
        '<p>Named profiles have separate progress and backups. Folder sync stays off. Launch normally to return to your default records.</p></article>' +
        '<article><h2>Versions</h2><p>Summit ' + esc(m.version) + ' · ' + esc(m.profile.name) + ' ' + esc(m.courseVersion) +
        ' · Outline ' + esc(edition().date) + ' · Engine 2 · Database ' + m.dbVersion + ' · API ' + m.apiVersion + '</p></article>' +
        '<article><h2>Keyboard</h2><p><kbd>Ctrl K</kbd> Actions and navigation shortcuts · <kbd>/</kbd> Find a lesson · <kbd>1–4</kbd> Choose an answer · <kbd>Enter</kbd> Next question after feedback</p></article>', true);
}
