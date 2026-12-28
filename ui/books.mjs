import { model as m } from './model.mjs';
import { bar, button, esc, go, tag } from './core.mjs';
function range([chapter, first, last]) {
    return 'Ch. ' + chapter + ' · Q' + first + (last === first ? '' : '–' + last);
}
export function bookScore(plan, journal) {
    const prefix = '[Books ' + plan.day + '] ';
    const line = journal.split('\n').reverse().find(row => row.startsWith(prefix));
    const match = line?.slice(prefix.length).match(/^(\d+)\/(\d+)$/);
    if (!match || Number(match[2]) !== plan.total || Number(match[1]) > plan.total)
        return null;
    return Number(match[1]);
}
export function bookLesson(plan, notebook = false) {
    if (!plan)
        return '';
    const score = bookScore(plan, m.journal[plan.day] || '');
    return '<details class="book-lab"><summary>Book lab · ' + plan.total + ' questions' +
        (score === null ? '' : ' · Last score ' + score + '/' + plan.total) + '</summary>' +
        '<p><b>Teach back</b> · ' + esc(plan.question) + '</p>' +
        '<details><summary>Check your explanation</summary><p>' + esc(plan.answer) + '</p></details>' +
        '<p><b>Study Guide 10e</b> · ' + plan.review.map(range).join(', ') + '<br>' +
        '<b>Practice Tests 4e</b> · ' + range(plan.domainSet) + '</p>' +
        '<p>Optional domain review in your copies. Predict your score, then work closed-book. ' +
        'Check the explanations even for lucky guesses. Write the rule that changes your choice and revisit it after two more lessons.</p>' +
        (notebook ? '<label for="book-hits">Correct across both sets, out of ' + plan.total + '</label> ' +
            '<input type="number" min="0" max="' + plan.total + '" required id="book-hits"> ' +
            button('Log book score', () => {
                const input = document.querySelector('#book-hits');
                if (!input.reportValidity())
                    return;
                const field = document.querySelector('#journal');
                const hits = input.valueAsNumber;
                const line = '[Books ' + plan.day + '] ' + input.valueAsNumber + '/' + plan.total;
                const value = field.value + (field.value ? '\n' : '') + line;
                if (value.length > field.maxLength)
                    throw Error('Journal full. Make space before logging a score.');
                field.value = value;
                field.dispatchEvent(new Event('input'));
                input.value = '';
                input.closest('details').querySelector('summary').textContent =
                    'Book lab · ' + plan.total + ' questions · Latest entry ' + hits + '/' + plan.total;
                document.querySelector('#book-feedback').textContent = line + ' · ' + (hits === plan.total
                    ? 'Explain the hardest decision without looking.' : 'Record missed numbers and your reasoning below.');
            }) + '<p role="status" id="book-feedback"></p>' :
            button('Log in notebook', () => go('Notebook', plan.day), 'link')) + '</details>';
}
export function bookDashboard(open) {
    const days = m.days.filter(d => d.knowledge?.books);
    if (!days.length)
        return '';
    let completed = 0, attempted = 0, correct = 0;
    const missed = [];
    let next;
    for (const d of days) {
        const plan = d.knowledge.books;
        const score = bookScore(plan, m.journal[d.day] || '');
        if (score === null) {
            next ??= d;
            continue;
        }
        completed++;
        attempted += plan.total;
        correct += score;
        if (score < plan.total)
            missed.push(d);
    }
    return '<article>' + tag('Personal editions · Optional') + '<h2>Book labs</h2>' +
        '<p>' + completed + ' of ' + days.length + ' labs logged · ' + correct + ' correct across ' + attempted + ' recorded questions</p>' +
        bar(completed, days.length, 'Book labs logged') +
        '<p>Latest journal score per lesson. Separate from Summit mastery and XP.</p>' +
        (next ? button('Continue book labs · Day ' + next.day, () => go('Notebook', next.day)) : '') +
        (missed.length ? '<details><summary>Review missed sets · ' + missed.length + '</summary>' +
            missed.map(d => button('Day ' + d.day + ' · ' + esc(d.title), () => open(d), 'link')).join('') + '</details>' : '') +
        '<details><summary>Plan the full reading cycle</summary>' +
        '<p>Start with the Study Guide 10e assessment (40 questions). Mark uncertain answers before checking the key. Use the results to choose a domain.</p>' +
        '<p>The daily labs cover 420 guide review questions and 807 Practice Tests 4e domain questions. Each range is a domain exercise and may revisit another lesson.</p>' +
        '<p>Reserve Practice Tests chapters 9–12 for four separate 125-question rehearsals. Try chapters 9, 10 and 11 after days 25, 50 and 75. Keep chapter 12 unseen until day 100. Allow breaks between sessions for correction. These are fixed forms.</p>' +
        '<p>Use Destination CISSP for another explanation by domain, then The Last Mile for recall. Confirm changing rules against the selected ISC2 outline.' +
        (m.future ? ' The 2024 books predate your 2027 objectives. Check new examples in the objective map.' : '') +
        '</p></details></article>';
}
