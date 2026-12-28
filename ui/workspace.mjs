import { projectBrief } from './academy.mjs';
import { bookLesson } from './books.mjs';
import { model as m, record, save, request, load, localDate, nextLesson, } from './model.mjs';
import { start, show, tag, button, primary, bar, esc, row, $, ticker, notice, } from './core.mjs';
import { graph, recommend, confusions, remediate } from '../packages/learning-engine/engine.mjs';
import { begin, shuffle } from './practice.mjs';
import { lesson } from './study.mjs';
import { icon } from './icons.mjs';
function toggle(key, title, defaultValue = false) {
    const active = m.state[key] ?? defaultValue;
    return button(title + ' · ' + (active ? 'On' : 'Off'), async () => {
        await save({ [key]: !active });
        expedition();
    }, active ? 'active' : '', 'aria-pressed="' + active + '"');
}
function trail() {
    const target = nextLesson();
    const connected = m.days.filter(d => d.parents?.includes(target.day));
    const days = [...(target.parents || []).map(n => m.days[n - 1]), ...connected];
    if (!days.length)
        return '';
    return '<article><h2>Connected lessons</h2><p>Day ' + target.day + ' · ' + esc(target.title) + '</p>' +
        days.map(d => row('<small>' + (d.day < target.day ? 'Foundation' : 'Builds on this') + '</small>', button('Day ' + d.day + ' · ' + esc(d.title), () => lesson(d), 'link'))).join('') + '</article>';
}
function comparisons() {
    const pairs = confusions(m).filter(p => p.high || p.count > 1).slice(0, 5);
    if (!pairs.length)
        return '';
    return '<article><h2>Common mix-ups</h2><p>Repeated or confident mistakes across your history</p>' +
        pairs.map(pair => '<details><summary>' + esc(pair.expected[0]) + ' vs ' + esc(pair.chosen[0]) +
            ' · ' + pair.count + ' misses</summary>' +
            [pair.expected, pair.chosen].map(([term, meaning]) => '<p><b>' + esc(term) + '</b> · ' + esc(meaning) + '</p>').join('') +
            primary('Rebuild with two definitions and two cases', () => begin(remediate(m, pair))) +
            '</details>').join('') + '</article>';
}
export function expedition() {
    start('Expedition');
    const nodes = graph(m);
    const mastered = nodes.filter((n) => n.rank === 'Mastered').length;
    const trouble = nodes.filter((n) => n.rank === 'Revisit');
    const daily = m.activity[localDate()] || 0;
    const weekly = new Set(m.answers.filter((e) => Date.now() - e.at < 604800000).map((e) => e.key))
        .size;
    const cases = shuffle(m.items.filter((q) => q.kind === 'Case').map((q) => q.id));
    const best = Math.max(0, ...Object.values(m.activity));
    const challenge = () => begin(cases.slice(0, 10));
    show(tag('Level ' + (1 + Math.floor(m.xp / 250)) + ' · ' + m.xp + ' XP') +
        '<h1>Expedition</h1>' +
        '<div class="split"><article>' +
        tag('Daily quest') +
        '<h2>Build a habit</h2>' +
        '<p>' +
        daily +
        ' / ' +
        m.state.target +
        ' answers · Personal best ' +
        best +
        '</p>' +
        bar(Math.min(daily, m.state.target), m.state.target) +
        primary('Train next concepts', () => begin(recommend(nodes))) +
        '</article>' +
        '<article>' +
        tag('Weekly challenge') +
        '<h2>Explore the bank</h2><p>' +
        weekly +
        ' / 50 distinct prompts in seven days</p>' +
        bar(Math.min(50, weekly), 50) +
        button('Take 10 cases', challenge) +
        '</article></div>' +
        '<article><h2>Summit collection</h2><p>Master a concept with correct responses at least 24 hours apart across two prompt forms. A miss or an overdue review reopens it.</p>' +
        '<div class="days">' +
        m.domains
            .map((name, i) => {
            const pool = nodes.filter((n) => n.domain === i + 1);
            const n = pool.filter((x) => x.rank === 'Mastered').length;
            return button('<span class="medal tier-' + (n === pool.length ? 'gold' : n >= pool.length / 2 ? 'silver' : n ? 'bronze' : 'locked') + '">' +
                icon(['Goals', 'Library', 'Course', 'Review', 'Saved', 'Statistics', 'Settings', 'Practice'][i] || 'Star') +
                '</span>' +
                ' ' +
                name +
                '<small>' +
                n +
                ' / ' +
                pool.length +
                ' · ' +
                (n === pool.length
                    ? 'Gold'
                    : n >= pool.length / 2
                        ? 'Silver'
                        : n
                            ? 'Bronze'
                            : 'Locked') +
                '</small>', () => begin(recommend(pool, 10)), n === pool.length ? 'good' : '');
        })
            .join('') +
        '</div><p>' +
        m.done.size +
        ' / ' +
        m.days.length +
        ' lessons · ' +
        Object.keys(m.history).length +
        ' / ' +
        m.items.length +
        ' prompts · ' +
        mastered +
        ' / ' +
        nodes.length +
        ' concepts</p>' +
        (m.done.size === m.days.length
            ? primary('New Game+ · Timed cases', () => begin(cases.slice(0, 30), 0, 0, 'Case', true))
            : '<small>Finish every lesson to unlock New Game+ with 30 cases and a 60-second decision clock per case.</small>') +
        '</article>' +
        comparisons() + trail() +
        '<article><h2>Next review</h2><p>' +
        trouble.length +
        ' concepts to revisit. Start with the missing definition before the related case.</p>' +
        nodes
            .slice(0, 8)
            .map((n) => '<div class="line">' +
            row('<b>' +
                esc(n.term) +
                '</b><small>' +
                n.rank +
                ' · ' +
                n.misses +
                ' misses · ' +
                n.confused +
                ' confident misses</small>', button('Review day ' + n.day, () => lesson(m.days[n.day - 1], true))) +
            '</div>')
            .join('') +
        '</article>' +
        '<article><h2>Personalize</h2>' +
        toggle('widgets', 'Dashboard level', true) +
        toggle('summary', 'Dashboard statistics', true) +
        toggle('weekly', 'Weekly chart', true) +
        toggle('plan', 'Study plan', true) +
        toggle('hotkeys', 'Letter shortcuts', true) +
        toggle('alerts', 'XP notifications') +
        toggle('focus', 'Focus mode') +
        '</article>');
}
function simplePreview(text) {
    return esc(text)
        .replace(/^#{1,3} (.+)$/gm, '<strong>$1</strong>')
        .replace(/^&gt; (.+)$/gm, '<q>$1</q>')
        .replace(/\x60([^\x60\n]+)\x60/g, '<code>$1</code>')
        .replace(/~~([^~\n]+)~~/g, '<del>$1</del>')
        .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
        .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
        .replace(/^- /gm, '• ')
        .replaceAll('\n', '<br>');
}
let dirty = false;
if (typeof window !== 'undefined')
    window.addEventListener('beforeunload', (e) => {
        if (dirty) {
            e.preventDefault();
            e.returnValue = true;
        }
    });
export function notebook(number = nextLesson().day) {
    start('Notebook');
    const d = m.days[number - 1];
    let markdown = simplePreview;
    const note = m.journal[number] || '';
    const quote = m.highlights[number] || '';
    show(tag('Reading room') +
        '<h1>Notebook</h1><label for="chapter">Lesson</label><select id="chapter">' +
        m.days
            .map((x) => '<option value="' +
            x.day +
            '" ' +
            (x.day === number ? 'selected' : '') +
            '>' +
            x.day +
            ' · ' +
            esc(x.title) +
            '</option>')
            .join('') +
        '</select><div class="split"><article><h2>' +
        esc(d.title) +
        '</h2><section id="text"><p>' +
        esc(d.case) +
        '</p><p>' +
        esc(d.why) +
        '</p><p>' +
        esc(d.contrast) +
        '</p>' + (d.coach ? '<h3>Decision journal</h3><p>' + esc(d.coach.prompt) +
        '</p><p>Write your constraint, action and verification evidence in the journal.</p>' +
        '<details><summary>Compare your response</summary><p>' + esc(d.coach.action) + '</p><p>' +
        esc(d.coach.evidence) + '</p></details>' : '') + '</section>' +
        button('Highlight selected text', async () => {
            const sel = window.getSelection();
            if (!sel?.rangeCount ||
                !$('#text').contains(sel.getRangeAt(0).commonAncestorContainer) ||
                !sel.toString().trim())
                throw Error('Select a passage in the lesson first.');
            const excerpts = [...new Set([...quote.split('\n'), sel.toString().trim()])].filter(Boolean).join('\n');
            if (excerpts.length > 3000)
                throw Error('Highlights are full for this lesson. Copy earlier excerpts into your journal first.');
            await save({}, [record('highlight', number, excerpts)]);
            notebook(number);
        }) +
        '<p><mark>' +
        esc(quote).replaceAll('\n', '</mark><br><mark>') +
        '</mark></p>' +
        button('Clear highlights', async () => {
            if (quote && !confirm('Clear all highlights for this lesson?'))
                return;
            await save({}, [record('highlight', number, '')]);
            notebook(number);
        }) +
        '</article><article>' + bookLesson(d.knowledge?.books, true) + '<label for="journal">Personal notes</label><textarea maxlength="3000" id="journal">' +
        esc(note) +
        '</textarea>' +
        '<small>## Heading · **bold** · *italic* · - list</small><div id="preview">' +
        markdown(note) +
        '</div>' +
        primary('Save notes', async () => {
            await flushJournal();
            $('#journalStatus').textContent = 'Saved';
        }) +
        '<span id="journalStatus" role="status"></span>' +
        '<details><summary>Earlier journal versions</summary>' +
        m.events.filter((e) => e.kind === 'journal' && +e.key === number).slice(0, -1).reverse().slice(0, 20)
            .map(e => '<p>' + new Date(e.at).toLocaleString() + ' · ' + esc(e.value) + '</p>' +
            button('Restore this version', async () => {
                if (!confirm('Use this version? Your current text will remain in history.'))
                    return;
                await save({}, [record('journal', number, e.value)]);
                notebook(number);
            })).join('') +
        '</details></article></div>' + projectBrief(d, true) + '<article><h2>Glossary</h2>' +
        '<input id="term" type="search" aria-label="Find concept" placeholder="Search the glossary"><section id="matches"></section></article>');
    const field = $('#journal');
    if (m.enhanced) {
        import('../dist/platform.js').then(module => {
            if (!field.isConnected)
                return;
            markdown = module.markdown;
            $('#preview').innerHTML = markdown(field.value);
        }).catch(notice);
    }
    let pending, writing;
    async function flushJournal() {
        clearTimeout(pending);
        if (writing)
            await writing;
        if (!dirty)
            return;
        const value = field.value;
        writing = save({}, [record('journal', number, value)]).finally(() => {
            writing = null;
        });
        await writing;
        dirty = field.value !== value;
        if (dirty)
            await flushJournal();
        else
            $('#journalStatus').textContent = 'Saved';
    }
    window.saveJournal = flushJournal;
    field.oninput = () => {
        dirty = true;
        $('#journalStatus').textContent = 'Saving…';
        $('#preview').innerHTML = markdown(field.value);
        clearTimeout(pending);
        pending = setTimeout(() => flushJournal().catch(notice), 500);
    };
    $('#chapter').onchange = async (e) => {
        const n = +e.target.value;
        try {
            await flushJournal();
            notebook(n);
        }
        catch (err) {
            notice(err);
        }
    };
    const nodes = graph(m);
    function filter() {
        const text = $('#term').value.trim().toLowerCase();
        $('#matches').innerHTML =
            nodes
                .filter((n) => text ? (n.term + ' ' + n.meaning).toLowerCase().includes(text) : n.day === number)
                .slice(0, 50)
                .map((n) => '<details><summary>' +
                esc(n.term) +
                ' · ' +
                n.rank +
                '</summary><p>' +
                esc(n.meaning) +
                '</p><small>Day ' +
                n.day +
                ' · Compare with ' +
                esc([...n.related].slice(0, 3).join(', ')) +
                '</small></details>')
                .join('') || 'No matches';
    }
    $('#term').oninput = filter;
    filter();
}
function versionHistory() {
    const groups = new Map();
    for (const e of m.events) {
        if (e.kind !== 'note' && e.kind !== 'highlight' && e.kind !== 'journal' && e.kind !== 'exam')
            continue;
        const key = e.kind + ' · ' + e.key;
        if (!groups.has(key))
            groups.set(key, []);
        groups.get(key).push(e);
    }
    const changed = [...groups].filter(([, versions]) => versions.length > 1);
    if (!changed.length)
        return '';
    return '<article><h2>Resolve edits</h2><p>The newest timestamp wins. Promote an older version by saving it as a new edit.</p>' +
        changed.map(([key, versions]) => '<details><summary>' + esc(key) + ' · ' + versions.length + ' versions</summary>' +
            versions.slice().reverse().map((e, i) => '<p>' + new Date(e.at).toLocaleString() + ' · ' + esc(e.value) + '</p>' +
                (i ? button('Use this edit', async () => {
                    if (!confirm('Promote this version and retain the other edits?'))
                        return;
                    await save({}, [record(e.kind, e.key, e.value)]);
                    await recovery();
                }) : '<small>Current</small>')).join('') + '</details>').join('') + '</article>';
}
export async function recovery() {
    start('Recovery');
    const list = await request('snapshots');
    show(tag('Local data') +
        '<h1>Recovery center</h1><article><p>Snapshots stay on this computer. Merge brings back missing records and saved questions. It keeps newer notes and local settings. Use recover.py for a separate full restore.</p>' +
        primary('Take snapshot', async () => {
            await request('snapshot', {});
            await recovery();
        }) +
        '<p>' +
        (m.pending
            ? 'Check folder permissions or conflicting event IDs. Originals are retained.'
            : m.shared
                ? m.encrypted
                    ? 'Encrypted folder exchange'
                    : 'Plaintext folder exchange'
                : 'Local only') +
        '</p>' +
        list
            .map((s) => '<div class="line">' +
            row(esc(s.name) +
                '<small>' +
                new Date(s.at).toLocaleString() +
                ' · ' +
                Math.ceil(s.size / 1024) +
                ' KB</small>', button('Merge', async () => {
                if (!confirm('Merge missing records from this snapshot?'))
                    return;
                await request('recover', { revision: m.revision, name: s.name });
                await load();
                await recovery();
            })) +
            '</div>')
            .join('') +
        '</article>' + versionHistory());
}
let until = 0;
export function timerPage() {
    start('Timer');
    show('<article>' +
        tag('Focus interval') +
        '<h1 id="remaining">Study timer</h1><label for="minutes">Minutes</label><input id="minutes" type="number" min="1" max="180" value="25">' +
        primary('Start timer', () => {
            const mins = +$('#minutes').value;
            if (!Number.isInteger(mins) || mins < 1 || mins > 180)
                throw Error('Choose 1–180 minutes.');
            until = Date.now() + mins * 60000;
            timerPage();
        }) +
        button('Reset', () => {
            until = 0;
            timerPage();
        }) +
        '<p>The timer continues while you study in this window. Return here to check it.</p></article>', true);
    ticker(() => {
        if (until)
            $('#remaining').textContent =
                Math.max(0, Math.ceil((until - Date.now()) / 1000)) + ' seconds left';
    });
}
async function panel(name) {
    start(name);
    show('<div id="platform"><h1>' + name + '</h1><p>Loading workspace…</p></div>');
    const host = $('#platform');
    if (!m.enhanced) {
        host.innerHTML =
            '<h1>' +
                name +
                '</h1><p>Open the packaged app outside Safe mode or run npm ci and npm run build.</p>';
        return;
    }
    const mod = await import('../dist/platform.js');
    if (host.isConnected)
        window.releasePanel = mod.render(host, name, m, graph(m), (key) => begin([key]));
}
export const insights = () => panel('Insights');
export const studio = () => panel('Studio');
