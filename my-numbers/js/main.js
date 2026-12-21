/**
 * My Numbers — the page where the shared figures are edited.
 *
 * What the figures mean to each tool is decided in assets/js/profile.js; this
 * file reads the form, saves it, and shows where the figures end up.
 */

import { initTheme, mountThemePicker } from '../../assets/js/theme.js';
import { bindModals, openModal } from '../../assets/js/modal.js';
import { showToast } from '../../assets/js/toast.js';
import { h } from '../../assets/js/dom.js';
import { CURRENCIES, buildFormatter } from '../../assets/js/currency.js';
import {
  LINKS, PROFILE_FIELDS, clearProfile, describeStored, emptyProfile,
  findInTools, followProfile, isBlank, loadProfile, saveProfile,
} from '../../assets/js/profile.js';
import { INDEFINITE, evaluate as evaluateRunway } from '../../tools/runway/js/model.js';

const $ = (selector) => document.querySelector(selector);

const el = {
  form: $('#numbers-form'),
  currency: $('#currency'),
  importCard: $('#import-card'),
  importList: $('#import-list'),
  importBtn: $('#import-btn'),
  resetBtn: $('#reset-btn'),
  glance: $('#glance'),
  glanceEmpty: $('#glance-empty'),
  glanceNote: $('#glance-note'),
  uses: $('#uses'),
};

const input = (field) => document.getElementById(field);
const labelOf = (field) => document.querySelector(`label[for="${field}"]`).textContent;

/** What the form held when it was last filled or saved. */
let shown = null;

/** Set right after clearing, until the next edit. */
let undoClear = null;

// ---------- Form <-> profile ----------

function readForm() {
  const p = { currency: el.currency.value };
  PROFILE_FIELDS.forEach((f) => { p[f] = input(f).value; });
  return p;
}

function writeForm(p) {
  el.currency.value = p.currency;
  PROFILE_FIELDS.forEach((f) => { input(f).value = p[f]; });
  shown = readForm();
}

/**
 * Saves when you leave a field, not on each keystroke. Halfway through typing
 * 30000 the field reads 3000, which could match a figure a tool is holding
 * and make that tool follow by accident.
 *
 * Only what was edited here is saved, on top of what is stored now, so a form
 * that has gone out of date can't undo a newer change.
 */
function commit() {
  const next = readForm();
  const edited = ['currency', ...PROFILE_FIELDS].filter((f) => next[f] !== shown[f]);
  if (!edited.length) return;
  undoClear = null;
  shown = next;
  saveProfile({
    ...(loadProfile() || { currency: next.currency }),
    ...Object.fromEntries(edited.map((f) => [f, next[f]])),
  });
  render();
}

// ---------- Rendering ----------

function renderGlance() {
  const p = readForm();
  const money = buildFormatter(p.currency);
  const known = (f) => !isBlank(p[f]);
  const n = (f) => Number(p[f]) || 0;
  const rows = [];

  if (n('income') > 0 && known('saving')) {
    rows.push(['You spend a month', money(n('income') - n('saving'))]);
    rows.push(['You keep', `${Math.round((n('saving') / n('income')) * 100)}% of your pay`]);
  }

  const runway = evaluateRunway(
    { savings: n('savings'), essentials: n('essentials'), debtPayments: n('debt'), income: n('income'), monthlySaving: n('saving'), incomeWhileOff: 0 },
    { savings: known('savings'), essentials: known('essentials'), income: known('income'), monthlySaving: known('saving') },
  );
  if (runway.ready && known('savings') && runway.months !== INDEFINITE) {
    const months = runway.months;
    rows.push(['Your cash would last', `${months < 10 ? months.toFixed(1) : Math.round(months)} months`]);
  }

  el.glance.replaceChildren(...rows.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
  el.glance.hidden = rows.length === 0;
  el.glanceEmpty.hidden = rows.length > 0;

  const over = n('essentials') + n('debt') + n('nice') + n('saving') - n('income');
  el.glanceNote.hidden = !(n('income') > 0 && over > 0);
  el.glanceNote.textContent = `Bills, debt payments, nice-to-haves and saving add up to ${money(over)} more than your pay. One of them may be off.`;
}

function useRow(id) {
  const tool = LINKS[id];
  const d = describeStored(id);
  const labels = (names) => names.map((f) => tool.fields[f].label).join(', ');

  let text;
  if (!d.profile) text = `Can use your ${labels(Object.keys(tool.fields))}`;
  else if (d.currencyDiffers) text = 'Set to another currency, so it keeps its own figures';
  else {
    text = [
      d.following.length && `Using ${labels(d.following)}`,
      d.own.length && `Has its own ${labels(d.own)}`,
    ].filter(Boolean).join('. ') || 'Nothing for this tool yet';
  }

  return h('li', {},
    h('div', {}, h('a', { href: `../${tool.href}` }, tool.name), h('p', {}, text)),
    d.replaceable && h('button', {
      type: 'button',
      class: 'profile-strip-btn',
      'aria-label': `Use My Numbers in ${tool.name}`,
      onclick: () => {
        followProfile(id);
        render();
        el.uses.querySelector(`a[href="../${tool.href}"]`)?.focus();
        showToast(`${tool.name} now uses My Numbers`);
      },
    }, 'Use My Numbers'),
  );
}

function renderImport() {
  const found = loadProfile() || undoClear ? null : findInTools();
  el.importCard.hidden = !found;
  if (!found) return;
  const money = buildFormatter(found.profile.currency);
  el.importList.replaceChildren(...found.found.map(({ field, tool }) => h('li', {},
    h('span', {}, `${labelOf(field)} `, h('span', { class: 'import-source' }, `from ${tool}`)),
    h('strong', {}, field === 'age' ? found.profile[field] : money(Number(found.profile[field]))),
  )));
}

function render() {
  renderGlance();
  renderImport();
  el.uses.replaceChildren(...Object.keys(LINKS).map(useRow));
  el.resetBtn.textContent = undoClear ? 'Undo clear' : 'Clear My Numbers';
  el.resetBtn.disabled = !undoClear && !loadProfile();
}

// ---------- Wiring ----------

function reload() {
  writeForm(loadProfile() || emptyProfile());
  render();
}

function init() {
  initTheme();
  el.currency.replaceChildren(...CURRENCIES.map((c) => new Option(c.code, c.code)));
  reload();

  el.form.addEventListener('submit', (e) => { e.preventDefault(); commit(); });
  el.form.addEventListener('input', renderGlance);
  el.form.addEventListener('change', commit);
  el.currency.addEventListener('change', () => { commit(); renderGlance(); });
  // Closing the tab or following a link doesn't always fire `change` first.
  window.addEventListener('pagehide', commit);

  el.importBtn.addEventListener('click', () => {
    const found = findInTools();
    if (!found) return;
    saveProfile(found.profile);
    reload();
    input('income').focus();
    showToast('Saved to My Numbers');
  });

  el.resetBtn.addEventListener('click', () => {
    if (undoClear) {
      undoClear();
      undoClear = null;
      showToast('Restored');
    } else {
      undoClear = clearProfile();
      showToast('Cleared. Your tools keep the figures they have.');
    }
    reload();
  });

  window.addEventListener('storage', reload);
  window.addEventListener('pageshow', (e) => { if (e.persisted) reload(); });

  const themeModal = $('#theme-modal');
  mountThemePicker($('#theme-grid'));
  bindModals([themeModal]);
  $('#theme-btn').addEventListener('click', () => openModal(themeModal));
}

init();
