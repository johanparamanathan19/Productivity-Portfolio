/**
 * The dashboard on the home page: what you earn, and how it divides into
 * must-haves, nice-to-haves and future savings. The arithmetic is in
 * budget.js; the figures come from My Numbers (profile.js).
 *
 * With pay filled in it opens the page. Without it, a short setup sits
 * under the introduction instead, so newcomers learn where they are first.
 */

import { h } from './dom.js';
import { load, save } from './store.js';
import { CURRENCIES, buildFormatter } from './currency.js';
import {
  NICE_PRESETS, PROFILE_KEY, emptyProfile, findInTools, loadProfile, saveProfile,
} from './profile.js';
import { CASH_TARGET_MONTHS, RULE, nextStep, summarise } from './budget.js';

const HIDE_KEY = 'site.dashboard.hidden';
const NUMBERS = 'my-numbers/';

const pct = (n) => (n > 0 && n < 1 ? 'under 1%' : `${Math.round(n)}%`);

// ---------- The dashboard ----------

function bar(b) {
  const total = Math.max(b.income, b.must + b.nice + b.saving);
  const parts = [
    ['must', 'Must-haves', b.must],
    ['nice', 'Nice-to-haves', b.nice],
    ['saving', 'Future savings', b.saving],
    ['left', 'Not accounted for', b.unaccounted],
  ].filter(([, , amount]) => amount > 0);
  const share = (amount) => pct((amount / b.income) * 100);
  return h('div', {
    class: 'dash-bar',
    role: 'img',
    'aria-label': `Of your pay: ${parts.map(([, name, amount]) => `${name} ${share(amount)}`).join(', ')}`,
  }, parts.map(([id, name, amount]) => h('span', {
    class: `dash-seg dash-${id}`,
    style: `width:${(amount / total) * 100}%`,
    title: `${name}: ${share(amount)}`,
  })));
}

function part(id, title, amount, share, details) {
  return h('div', { class: 'dash-part' },
    h('h3', {}, h('span', { class: `dash-key dash-${id}`, 'aria-hidden': 'true' }), title),
    h('p', { class: 'dash-amount' }, amount),
    h('p', { class: 'dash-share' }, `${pct(share)} of your pay. Rule of thumb: ${RULE[id]}%`),
    details.length > 0 && h('dl', { class: 'dash-details' },
      details.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
  );
}

/** What to say for each step budget.js can pick. */
function stepContent(b, money) {
  const months = b.cashMonths === null ? '' : b.cashMonths.toFixed(1).replace(/\.0$/, '');
  const missing = { essentials: 'your regular bills', saving: 'what you set aside' };
  return {
    over: {
      title: 'More is going out than coming in',
      text: `These figures add up to ${money(b.over)} a month more than you earn. Check them first. If they're right, nice-to-haves are usually the quickest to change.`,
      link: [NUMBERS, 'Check the figures'],
    },
    missing: {
      title: 'Fill in the rest',
      text: `Add ${b.missing.map((f) => missing[f]).join(' and ')} to see the full split.`,
      link: [NUMBERS, 'Add them'],
    },
    'cash-unknown': {
      title: 'How long would your cash last?',
      text: 'Add your cash savings to see how many months they would cover without pay.',
      link: [NUMBERS, 'Add cash savings'],
    },
    'cash-low': {
      title: 'Build a cushion',
      text: `Your cash would last about ${months} ${months === '1' ? 'month' : 'months'} without pay. Common advice is at least ${CASH_TARGET_MONTHS}.`,
      link: ['tools/runway/', 'See how long you could last'],
    },
    debt: {
      title: 'Look at your debt',
      text: `${money(b.debt)} a month goes to loans and cards. See when you'd be done, and which to pay off first.`,
      link: ['tools/debt/', 'Open Debt Escape Plan'],
    },
    unaccounted: {
      title: 'Find the rest',
      text: `${money(b.unaccounted)} a month isn't in any of the three groups. Add what it goes to, or set it aside.`,
      link: [`${NUMBERS}#nice`, 'Add nice-to-haves'],
    },
    future: {
      title: 'See where this leads',
      text: 'Work out when your savings could cover your spending for good.',
      link: ['tools/fi/', 'Open When Could I Stop?'],
    },
  }[nextStep(b)];
}

function dashboard(profile, b, repaint) {
  const hidden = load(HIDE_KEY, false) === true;
  const format = buildFormatter(profile.currency);
  const money = hidden ? () => '•••' : format;
  const spent = (rows) => rows.filter(([, amount]) => Number(amount) > 0).map(([k, v]) => [k, money(Number(v))]);
  const step = stepContent(b, money);

  return [
    h('div', { class: 'dash-head' },
      h('div', {},
        h('h2', { id: 'dash-title', tabindex: '-1' }, 'You earn'),
        h('p', { class: 'dash-income' }, money(b.income), h('span', {}, ' a month after tax')),
      ),
      h('div', { class: 'dash-actions' },
        h('button', {
          type: 'button',
          class: 'profile-strip-btn',
          id: 'dash-hide',
          onclick: () => {
            save(HIDE_KEY, !hidden);
            repaint();
            document.getElementById('dash-hide').focus();
          },
        }, hidden ? 'Show amounts' : 'Hide amounts'),
        h('a', { class: 'profile-strip-link', href: NUMBERS }, 'Edit My Numbers'),
      ),
    ),
    bar(b),
    h('div', { class: 'dash-parts' },
      part('must', 'Must-haves', money(b.must), b.shares.must, spent([
        ['Regular bills', profile.essentials], ['Loans and cards', profile.debt],
      ])),
      part('nice', 'Nice-to-haves', money(b.nice), b.shares.nice,
        spent(profile.nice.map((r) => [r.label || 'Other', r.amount]))),
      part('saving', 'Future savings', money(b.saving), b.shares.saving, b.saving > 0 ? [
        ['In a year', money(b.yearlySaving)],
        ['In 10 years, before growth', money(b.yearlySaving * 10)],
      ] : []),
    ),
    b.unaccounted > 0 && h('p', { class: 'dash-left' },
      h('span', { class: 'dash-key dash-left-key', 'aria-hidden': 'true' }),
      `Not accounted for: ${money(b.unaccounted)}, ${pct(b.shares.unaccounted)} of your pay`),
    h('div', { class: 'dash-next' },
      h('div', {}, h('h3', {}, step.title), h('p', {}, step.text)),
      h('a', { class: 'profile-strip-link', href: step.link[0] }, step.link[1]),
    ),
    h('p', { class: 'dash-note' }, 'The rule of thumb is 50/30/20: half to must-haves, 30% to nice-to-haves, 20% to savings. It is a common guideline, not advice for your situation.'),
  ];
}

// ---------- First-time setup ----------

function setup(onDone) {
  const stored = loadProfile();
  const found = stored ? null : findInTools();
  const start = stored || found?.profile || emptyProfile();
  const niceAmount = (id) => start.nice.find((r) => r.id === id).amount;

  const currency = h('select', { id: 'dash-currency', class: 'dash-currency' },
    CURRENCIES.map((c) => h('option', { value: c.code }, c.code)));
  currency.value = start.currency;

  const inputs = {};
  const field = (id, label, value, placeholder, required = false) => {
    inputs[id] = h('input', {
      id: `dash-${id}`, type: 'number', min: '0', step: 'any', inputmode: 'decimal', placeholder, required,
    });
    inputs[id].value = value;
    return h('div', { class: 'dash-field' }, h('label', { for: `dash-${id}` }, label), inputs[id]);
  };

  return [
    h('div', { class: 'dash-head' },
      h('div', {},
        h('h2', { id: 'dash-title' }, 'See where your money goes'),
        h('p', { class: 'dash-intro' }, found
          ? 'We filled in what you already entered in the tools. Amounts are per month, and they stay in this browser.'
          : 'Amounts are per month. Only your pay is needed to start, and it all stays in this browser.'),
      ),
      h('div', {}, h('label', { class: 'sr-only', for: 'dash-currency' }, 'Currency'), currency),
    ),
    h('form', {
      class: 'dash-form',
      autocomplete: 'off',
      onsubmit: (e) => {
        e.preventDefault();
        if (!(Number(inputs.income.value) > 0)) {
          inputs.income.setCustomValidity('Enter your pay to continue.');
          inputs.income.reportValidity();
          return;
        }
        saveProfile({
          ...start,
          currency: currency.value,
          income: inputs.income.value,
          essentials: inputs.essentials.value,
          saving: inputs.saving.value,
          nice: start.nice.map((r) => (inputs[r.id] ? { ...r, amount: inputs[r.id].value } : r)),
        });
        onDone();
      },
      oninput: () => inputs.income.setCustomValidity(''),
    },
    field('income', 'Take-home pay', start.income, 'e.g. 35000', true),
    field('essentials', 'Must-haves: regular bills', start.essentials, 'e.g. 18000'),
    field('saving', 'Set aside for the future', start.saving, 'e.g. 5000'),
    NICE_PRESETS.map((r) => field(r.id, r.label, niceAmount(r.id), '0')),
    h('button', { type: 'submit', class: 'ctrl ctrl-primary text-btn' }, 'Show my dashboard')),
  ];
}

// ---------- Mounting ----------

/** @param {HTMLElement} section an empty section that sits right after the hero */
export function mountDashboard(section) {
  const hero = section.previousElementSibling;

  function paint() {
    const profile = loadProfile();
    const b = summarise(profile);
    if (b.ready) hero.before(section);
    else hero.after(section);
    section.replaceChildren(h('div', { class: 'dash card' }, b.ready
      ? dashboard(profile, b, paint)
      : setup(() => {
        paint();
        section.scrollIntoView({ block: 'start' });
        document.getElementById('dash-title').focus({ preventScroll: true });
      })));
    section.hidden = false;
  }

  paint();
  // Another tab changed the figures, or Back restored this page from memory.
  window.addEventListener('storage', (e) => {
    if (e.key === null || e.key === PROFILE_KEY || e.key === HIDE_KEY) paint();
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) paint(); });
}
