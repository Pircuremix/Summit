import { model as m, edition, save, record, isSaving, onSave } from './model.mjs';
import { icon } from './icons.mjs';
export const $ = (selector) => document.querySelector(selector);
export const esc = (text) => String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export const tag = (text) => '<div class="eyebrow">' + text + '</div>';
export const row = (a, b) => '<div class="row"><div>' + a + '</div><div>' + b + '</div></div>';
export const bar = (n, total, label = 'Progress') => '<progress aria-label="' + esc(label) + '" value="' + n + '" max="' + total + '"></progress>';
export const link = ([title, url]) => '<a target="_blank" rel="noreferrer" href="' + esc(url) + '">' + esc(title) + ' ↗</a>';
export const heading = (label, title, caption = '') => tag(label) + '<h1>' + title + '</h1>' + (caption ? '<p>' + caption + '</p>' : '');
let pages = {};
let shortcuts = {};
const hotkeys = {
    Today: 'T', Course: 'C', Practice: 'P', Review: 'R', Labs: 'L', Statistics: 'S', Goals: 'G',
    Library: 'B', Expedition: 'E', Insights: 'I', Notebook: 'N', Timer: 'F', Recovery: 'U', Studio: 'A', Settings: 'O',
};
let actions = [];
let busy = false;
let queuedPage;
let timer;
let pendingNote;
let draftTimer;
export const go = (page, ...args) => pages[page](...args);
export const button = (label, fn, style = '', attrs = '') => '<button class="' +
    style +
    '" data-act="' +
    (actions.push(fn) - 1) +
    '" ' +
    attrs +
    '>' +
    label +
    '</button>';
export const primary = (label, fn) => button(label, fn, 'primary');
export function notice(error) {
    $('#error').textContent = error instanceof Error ? error.message : String(error);
}
function status(message = '') {
    $('#status').textContent =
        message ||
            (m.pending
                ? 'Saved locally · sync pending'
                : m.shared
                    ? 'Saved · folder sync'
                    : 'Saved locally');
    if (m.studyProfile)
        $('#status').textContent += ' · ' + m.studyProfile;
    $('#status').classList.toggle('pending', m.pending);
}
export function start(page, locked = false) {
    clearInterval(timer);
    window.releasePanel?.();
    window.releasePanel = null;
    window.saveJournal = null;
    actions = [];
    const root = document.documentElement;
    root.classList.toggle('minimal', !locked && !!m.state.focus);
    for (const key of ['summary', 'weekly', 'plan']) {
        root.classList.toggle('hide-' + key, m.state[key] === false);
    }
    root.dataset.theme = m.state.theme;
    root.style.fontSize = m.state.scale + '%';
    root.classList.toggle('locked', locked);
    document.title = page + ' · ' + m.profile.name + ' · Summit';
    $('#active').textContent = page;
    $('#course').textContent = m.profile.name + '  /  ' + edition().date.slice(0, 4);
    $('#xp').textContent = m.xp.toLocaleString() + ' XP';
    status();
    $('nav').innerHTML = locked
        ? ''
        : Object.keys(pages)
            .map((name, index) => (index === 0
            ? tag('Study')
            : index === 5
                ? tag('Progress')
                : index === 9
                    ? tag('Workspace')
                    : '') +
            button(icon(name) + name, pages[name], name === page ? 'active' : '', name === page ? 'aria-current="page"' : ''))
            .join('');
    $('#tools').innerHTML = locked
        ? 'Timed rehearsal'
        : button('Find actions · Ctrl K', palette, 'link') +
            button(icon('Search') + 'Find a lesson <kbd>/</kbd>', search, 'searchBtn');
    $('footer').textContent =
        'Summit ' + m.version + '   ·   Independent ' + m.profile.name + ' study';
}
export function show(html, narrow = false) {
    $('main').innerHTML = narrow ? '<div class="focus">' + html + '</div>' : html;
    $('main').focus({ preventScroll: true });
    window.scrollTo(0, 0);
}
export function ticker(fn) {
    timer = setInterval(fn, 1000);
    fn();
}
function search() {
    go('Course');
    $('#find').focus();
}
let draftWrite;
export async function flushDraft() {
    await window.saveJournal?.();
    clearTimeout(draftTimer);
    while (pendingNote) {
        if (!draftWrite) {
            const draft = pendingNote;
            draftWrite = save({}, [record('note', draft.day, draft.value)])
                .then(() => {
                if (pendingNote === draft)
                    pendingNote = null;
            })
                .catch((error) => {
                status('Draft unsaved');
                throw error;
            })
                .finally(() => {
                draftWrite = null;
            });
        }
        await draftWrite;
    }
}
export function bindDraft(day) {
    $('#note').oninput = (e) => {
        pendingNote = { day, value: e.target.value };
        status('Draft pending');
        clearTimeout(draftTimer);
        draftTimer = setTimeout(() => flushDraft().catch(notice), 500);
    };
}
function palette() {
    const dialog = document.createElement('dialog');
    dialog.className = 'palette';
    dialog.setAttribute('aria-label', 'Quick actions');
    dialog.innerHTML =
        '<h2>Quick actions</h2><input aria-label="Find action" placeholder="Type to filter…"><section></section><small>Ctrl K · Actions &nbsp; / · Search &nbsp; 1–4 · Answer &nbsp; Enter · Continue &nbsp; Esc · Close</small>';
    const commands = {
        ...pages,
        ...shortcuts,
        [m.state.focus ? 'Exit focus mode' : 'Focus mode']: async () => {
            await save({ focus: !m.state.focus });
            document.documentElement.classList.toggle('minimal', !!m.state.focus);
        },
    };
    const input = dialog.querySelector('input');
    const section = dialog.querySelector('section');
    function list() {
        section.replaceChildren();
        for (const [name, action] of Object.entries(commands)) {
            if (!input.value.toLowerCase().trim().split(/\s+/).every(word => name.toLowerCase().includes(word)))
                continue;
            const item = document.createElement('button');
            const shortcuts = m.state.hotkeys === false ? {} : hotkeys;
            item.textContent = name;
            if (shortcuts[name]) {
                const label = document.createElement('kbd');
                label.textContent = shortcuts[name];
                item.append(label);
            }
            item.onclick = async () => {
                dialog.close();
                try {
                    await flushDraft();
                    await action();
                }
                catch (e) {
                    notice(e);
                }
            };
            section.append(item);
        }
        if (!section.childElementCount)
            section.textContent = 'No matching action. Try tutor, case or lesson.';
    }
    input.oninput = list;
    input.onkeydown = (e) => {
        if (e.key === 'Enter')
            section.querySelector('button')?.click();
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    list();
    dialog.showModal();
    input.focus();
}
export function mount(routes, commands = {}) {
    shortcuts = commands;
    pages = routes;
    onSave(status);
    document.addEventListener('click', async (e) => {
        const el = e.target.closest('[data-act]');
        if (!el || el.disabled)
            return;
        if (busy) {
            if (el.closest('nav'))
                queuedPage = el.textContent.trim();
            return;
        }
        const action = actions[Number(el.dataset.act)];
        busy = true;
        $('#error').textContent = '';
        try {
            const previousXP = m.xp;
            await flushDraft();
            await action();
            if (m.state.alerts && m.xp > previousXP) {
                const toast = document.createElement('output');
                toast.className = 'toast';
                toast.textContent =
                    '+' + (m.xp - previousXP) + ' XP · Level ' + (1 + Math.floor(m.xp / 250));
                document.body.append(toast);
                setTimeout(() => toast.remove(), 2400);
            }
        }
        catch (error) {
            queuedPage = null;
            notice(error);
            status('Check save status');
        }
        finally {
            busy = false;
            const route = queuedPage;
            queuedPage = null;
            if (route)
                [...document.querySelectorAll('nav button')]
                    .find((b) => b.textContent.trim() === route)
                    ?.click();
        }
    });
    window.addEventListener('beforeunload', (e) => {
        if (pendingNote || isSaving()) {
            e.preventDefault();
            e.returnValue = true;
        }
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden)
            flushDraft().catch(notice);
    });
    document.addEventListener('keydown', (e) => {
        if (!busy &&
            !e.repeat &&
            (e.ctrlKey || e.metaKey) &&
            e.key.toLowerCase() === 'k' &&
            $('#tools button') &&
            !$('dialog[open]')) {
            e.preventDefault();
            palette();
            return;
        }
        if ($('dialog[open]'))
            return;
        if (busy ||
            e.repeat ||
            e.ctrlKey ||
            e.metaKey ||
            e.altKey ||
            e.target.closest('input,textarea,select,[contenteditable]'))
            return;
        if ($('#tools button') && e.key === '?') {
            e.preventDefault();
            palette();
        }
        else if (m.state.hotkeys !== false && $('#tools button') && /^[a-z]$/.test(e.key) && !e.shiftKey) {
            const page = Object.keys(hotkeys).find(name => hotkeys[name] === e.key.toUpperCase());
            if (page && !e.target.closest('[role=tablist],dialog')) {
                e.preventDefault();
                [...document.querySelectorAll('nav button')].find(b => b.textContent.trim() === page)?.click();
            }
        }
        else if (e.key === '/' && $('#tools button')) {
            e.preventDefault();
            $('#tools .searchBtn').click();
        }
        else if (/^[1-4]$/.test(e.key)) {
            document.querySelectorAll('.option, .reserve-options button')[Number(e.key) - 1]?.click();
        }
        else if (e.key === "Enter" && e.target === $('main')) {
            $('.next')?.click();
        }
    });
}
