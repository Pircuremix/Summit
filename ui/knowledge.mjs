import { bookLesson } from './books.mjs';
import { model as m, correct, edition } from './model.mjs';
import { button, primary, esc, tag, go, link, start, show, $, heading } from './core.mjs';
import { begin } from './practice.mjs';
function entries(day) {
    const meanings = new Map(day.terms);
    return (day.knowledge?.terms ?? []).map(({ term, alias, ids }) => ({
        day, term, alias, ids, definition: meanings.get(term), example: day.coach?.examples[term] ?? ''
    }));
}
export function readings(k) {
    return '<details><summary>Reading trail · Chapter ' + k.chapter + ' · p. ' + k.page + '</summary>' +
        '<p><b>Official Study Guide · 10th edition</b><br>Start at print page ' + k.page +
        (k.books ? ' · ' + esc(k.books.heading) : '') + '. See the ' + link(['publisher’s contents', k.contents]) +
        '. Full chapters require book access.</p><p><b>Technical context</b><br>' +
        link([k.reference.title, k.reference.url]) + ' · ' + esc(k.section) + '</p>' +
        '<small>Source check · ' + esc(k.accessed) + ' · Independent item review pending</small></details>';
}
export function seminar(day) {
    const k = day.knowledge;
    if (!k)
        return '';
    const related = m.days[k.related - 1];
    return '<section class="seminar">' + tag('How it works') + '<p>' + esc(k.theory) + '</p>' +
        '<h3>Change one assumption</h3><p>' + esc(k.prompt) + '</p>' +
        '<details><summary>Compare your reasoning</summary><p>' + esc(k.response) + '</p>' +
        button('Connect to day ' + k.related + ' · ' + esc(related.title), () => go('Library', k.related), 'link') +
        '</details>' + readings(k) + (k.books ? '<p><small>Second reading · Destination CISSP (2024) · Objective ' + esc(day.obj) +
        ' · What would change your decision?</small></p>' : '') + bookLesson(k.books) + '</section>';
}
function normalize(text) {
    return text.toLowerCase().normalize('NFKC').replace(/[^a-z0-9.]+/g, ' ').trim();
}
function needsReview(e) {
    return e.ids.some(id => {
        const last = m.history[id]?.at(-1);
        return last && !correct(last);
    });
}
export function searchIndex() {
    return m.days.flatMap(entries).sort((a, b) => a.term.localeCompare(b.term)).map(entry => {
        const { day, term, alias, definition, example } = entry;
        const k = day.knowledge;
        return { entry, title: normalize(term), alias: normalize(alias), text: normalize([
                term, alias, definition, example, day.title, 'day ' + day.day, day.obj,
                k.reference.title, k.section, k.books?.heading, 'chapter ' + k.chapter,
            ].join(' ')) };
    });
}
export function findEntries(index, query, domain = 0, misses = false) {
    const key = normalize(query);
    const dayQuery = /^day (\d+)$/.exec(key);
    const tokens = key.split(' ');
    return index.filter(({ entry, text }) => (!dayQuery || entry.day.day === Number(dayQuery[1])) &&
        (!domain || entry.day.domain === domain) && (!misses || needsReview(entry)) &&
        tokens.every(token => token.length <= 4 ? (' ' + text).includes(' ' + token) : text.includes(token))).sort((a, b) => Number(b.title === key || b.alias === key) - Number(a.title === key || a.alias === key));
}
export function knowledgePage(open, initial) {
    start('Library');
    const index = searchIndex();
    const first = index.findIndex(x => x.entry.day.day === initial);
    show(button('← Exam & resources', () => go('Library'), 'link') +
        heading('Knowledge base · ' + edition().date.slice(0, 4), 'Concept explorer', index.length + ' concept entries · ' + m.days.length + ' lessons · Original teaching notes') +
        '<div class="filters"><input type="search" id="kb-search" aria-label="Search knowledge" placeholder="Search a term, acronym, day or objective…">' +
        '<select id="kb-domain" aria-label="Knowledge domain"><option value="0">All domains</option>' +
        m.domains.map((name, i) => '<option value="' + (i + 1) + '">' + esc(name) + '</option>').join('') +
        '</select><select id="kb-status" aria-label="Knowledge practice filter"><option>All concepts</option><option>Recent misses</option></select></div>' +
        '<div class="kb-layout"><article><p id="kb-count" role="status"></p>' +
        '<div id="kb-list" class="kb-list"></div></article><div id="kb-detail"></div></div>');
    const search = $('#kb-search');
    const domain = $('#kb-domain');
    const filter = $('#kb-status');
    const list = $('#kb-list');
    const detail = $('#kb-detail');
    let active;
    // Bind actions once. Replacing results on each keystroke must not grow the action registry.
    const controls = new Map();
    function display(e) {
        active = e;
        const { day, term, alias, ids, definition, example } = e;
        const record = day.knowledge?.terms.find(t => t.term === term);
        const lead = record?.research;
        const source = record?.authority;
        const decisions = m.items.filter(q => q.day === day.day && q.kind === 'Case');
        if (!controls.has(e))
            controls.set(e, primary('Practice both directions', () => begin([...ids])) +
                (decisions.length ? button('Apply this lesson', () => begin(decisions.map(q => q.id))) : '') +
                button('Open day ' + day.day, () => open(day)) +
                button('Notebook', () => go('Notebook', day.day), 'link') +
                (source ? '<aside><b>Source and limits</b><p>' + esc(source.point) + '</p>' +
                    link([source.section, source.url]) + '<small> · ' + esc(source.checked) + ' · Author comparison · the reading may cover only part of this example</small></aside>' : '') +
                (lead ? '<aside>Research lead · ' + link([lead.title, lead.url]) +
                    '. No literal guide match. Look for a related term and record where its scope differs. This lead is unverified.</aside>' : '') +
                seminar(day));
        const evidence = ids.map((id, i) => {
            const last = m.history[id]?.at(-1);
            return (i ? 'Meaning' : 'Term') + ' · ' + (!last ? 'Untried' : correct(last) ? 'Last correct' : 'Revisit');
        });
        detail.innerHTML = '<article class="kb-card">' + tag('Day ' + day.day + ' · ' + esc(day.obj) + ' · ' + esc(day.title)) +
            '<h2>' + esc(term) + '</h2>' + (alias ? '<b>' + esc(alias) + '</b>' : '') +
            '<p>' + esc(definition) + '</p><aside><b>Recognize it</b> · ' + esc(example) + '</aside>' +
            '<p><small>' + evidence.join(' &nbsp; / &nbsp; ') + '</small></p>' + controls.get(e) + '</article>';
    }
    function update() {
        const matches = findEntries(index, search.value, +domain.value, filter.selectedIndex === 1);
        $('#kb-count').textContent = matches.length + ' matching entries';
        list.replaceChildren();
        if (!matches.length) {
            detail.textContent = 'No matches. Clear the search or change the filters.';
            active = undefined;
            return;
        }
        const selected = matches.find(x => x.entry === active)?.entry ?? matches[0].entry;
        display(selected);
        const fragment = document.createDocumentFragment();
        for (const { entry } of matches) {
            const item = document.createElement('button');
            item.type = 'button';
            item.textContent = entry.term + ' · ' + entry.day.day;
            if (entry === selected)
                item.setAttribute('aria-current', 'true');
            item.onclick = () => {
                list.querySelector('[aria-current]')?.removeAttribute('aria-current');
                item.setAttribute('aria-current', 'true');
                display(entry);
                if (window.innerWidth < 850)
                    detail.scrollIntoView({ block: 'start' });
            };
            fragment.append(item);
        }
        list.append(fragment);
        list.scrollTop = 0;
    }
    if (first >= 0) {
        const last = m.answers.at(-1);
        active = index.find(({ entry }) => entry.day.day === initial && last &&
            (entry.ids.includes(last.key) || (m.bank[last.key].day === initial &&
                entry.term === m.bank[last.key].answer)))?.entry ?? index[first].entry;
        search.value = 'Day ' + initial;
    }
    search.oninput = domain.onchange = filter.onchange = () => { active = undefined; update(); };
    update();
}
