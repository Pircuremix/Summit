import { model as m, edition, save, record, isSaving, onSave } from './model.mjs';
import { icon } from './icons.mjs';

export const $ = (selector) => document.querySelector(selector);
export const esc = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export const tag = (text) => '<div class="eyebrow">' + text + '</div>';
export const row = (a, b) => '<div class="row"><div>' + a + '</div><div>' + b + '</div></div>';
export const bar = (n, total, label = 'Progress') =>
  '<progress aria-label="' + esc(label) + '" value="' + n + '" max="' + total + '"></progress>';
export const link = ([title, url]) =>
  '<a target="_blank" rel="noreferrer" href="' + esc(url) + '">' + esc(title) + ' ↗</a>';
export const heading = (label, title, caption = '') =>
  tag(label) + '<h1>' + title + '</h1>' + (caption ? '<p>' + caption + '</p>' : '');

let pages = {};
let actions = [];
let busy = false;
let timer;
let pendingNote;
let draftTimer;
export const go = (page) => pages[page]();
export const button = (label, fn, style = '', attrs = '') =>
  '<button class="' +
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
  $('#error').textContent = error.message || String(error);
}

function status(message = '') {
  $('#status').textContent =
    message ||
    (m.pending
      ? 'Saved locally · sync pending'
      : m.shared
        ? 'Saved · folder sync'
        : 'Saved locally');
  $('#status').classList.toggle('pending', m.pending);
}

export function start(page, locked = false) {
  clearInterval(timer);
  actions = [];
  const root = document.documentElement;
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
        .map(
          (name, index) =>
            (index === 0
              ? tag('Study')
              : index === 5
                ? tag('Progress')
                : index === 7
                  ? tag('Workspace')
                  : '') +
            button(
              icon(name) + name,
              pages[name],
              name === page ? 'active' : '',
              name === page ? 'aria-current="page"' : '',
            ),
        )
        .join('');
  $('#tools').innerHTML = locked
    ? 'Timed rehearsal'
    : button(icon('Search') + 'Find a lesson <kbd>/</kbd>', search, 'searchBtn');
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
  clearTimeout(draftTimer);
  while (pendingNote) {
    if (!draftWrite) {
      const draft = pendingNote;
      draftWrite = save({}, [record('note', draft.day, draft.value)])
        .then(() => {
          if (pendingNote === draft) pendingNote = null;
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

export function mount(routes) {
  pages = routes;
  onSave(status);
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || busy || el.disabled) return;
    const action = actions[el.dataset.act];
    busy = true;
    $('#error').textContent = '';
    try {
      await flushDraft();
      await action();
    } catch (error) {
      notice(error);
      status('Check save status');
    } finally {
      busy = false;
    }
  });
  window.addEventListener('beforeunload', (e) => {
    if (pendingNote || isSaving()) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushDraft().catch(notice);
  });
  document.addEventListener('keydown', (e) => {
    if (
      busy ||
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest('input,textarea,select,[contenteditable]')
    )
      return;
    if (e.key === '/' && $('#tools button')) {
      e.preventDefault();
      $('#tools button').click();
    } else if (/^[1-4]$/.test(e.key)) {
      document.querySelectorAll('.option')[Number(e.key) - 1]?.click();
    } else if (e.key === 'Enter' && e.target === $('main')) {
      $('.next')?.click();
    }
  });
}
