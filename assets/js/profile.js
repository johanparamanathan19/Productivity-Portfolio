/**
 * My Numbers — the figures about you that several tools ask for.
 *
 * This file holds the data and the rules, and never touches the page. The
 * strip each tool shows is in profile-strip.js, and the page where you edit
 * the figures is my-numbers/. See docs/my-numbers.md for the reasoning.
 *
 * The rule everything here serves: a tool's field either *follows* My Numbers
 * or is the tool's *own*. A field becomes own when someone types something
 * different in the tool, and an own field is never overwritten silently.
 */

import { load, save, remove } from './store.js';
import { CURRENCIES } from './currency.js';

export const PROFILE_KEY = 'site.profile';
/** Per tool, the fields that hold their own figure: { runway: ['savings'] } */
export const OWN_KEY = 'site.profile.own';

const DEFAULT_CURRENCY = 'NOK';

/** Every figure My Numbers holds. Money flows are monthly. */
export const PROFILE_FIELDS = [
  'income', 'essentials', 'debt', 'saving', 'savings', 'investments', 'netWorth', 'age',
];

/** The nice-to-haves everyone starts with. People can add their own. */
export const NICE_PRESETS = [
  { id: 'gym', label: 'Gym and memberships' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'restaurants', label: 'Restaurants' },
];
const MAX_CUSTOM_NICE = 20;

// ---------- Values ----------

export const isBlank = (value) => String(value ?? '').trim() === '';

const toNumber = (value) => (isBlank(value) ? NaN : Number(value));

/** A clean numeric string, or '' for anything that isn't a usable number. */
function clean(value, { allowNegative = false } = {}) {
  const n = toNumber(value);
  if (!Number.isFinite(n) || (n < 0 && !allowNegative)) return '';
  return String(n);
}

const round2 = (n) => Math.round(n * 100) / 100;
const yearly = (monthly) => (isBlank(monthly) ? '' : String(Math.round(Number(monthly) * 12)));
const monthly = (perYear) => String(round2(Number(perYear) / 12));

function same(a, b) {
  if (isBlank(a) || isBlank(b)) return isBlank(a) && isBlank(b);
  return Number(a) === Number(b);
}

// ---------- Which tool uses what ----------

/** A field that means exactly the same thing in the tool and in My Numbers. */
const direct = (field, label) => ({ label, from: (p) => p[field], to: (v) => ({ [field]: v }) });
/** Monthly in My Numbers, yearly in the tool. */
const perYear = (field, label) => ({
  label,
  from: (p) => yearly(p[field]),
  to: (v) => ({ [field]: monthly(v) }),
});

/**
 * What leaves the account in a year: pay minus savings when both are known,
 * otherwise the named bills and nice-to-haves. The runway tool reasons the same way.
 */
function yearlySpending(p) {
  if (!isBlank(p.income) && !isBlank(p.saving)) {
    const spent = Number(p.income) - Number(p.saving);
    return spent > 0 ? yearly(spent) : '';
  }
  return isBlank(p.essentials) ? '' : yearly(Number(p.essentials) + (Number(p.debt) || 0) + niceTotal(p));
}

const monthlyMoney = {
  income: direct('income', 'take-home pay'),
  essentials: direct('essentials', 'regular bills'),
  debt: direct('debt', 'debt payments'),
  saving: direct('saving', 'monthly saving'),
  savings: direct('savings', 'cash savings'),
};

/**
 * `from` turns My Numbers into the tool's value; `to` goes the other way and
 * is missing where that is impossible (one total can't be split back up).
 *
 * Cash, investments and net worth are three different quantities. Never map
 * one onto another here: it would give a confident, wrong answer.
 */
export const LINKS = {
  affordability: {
    name: 'Can I Afford This?', href: 'tools/affordability/', key: 'afford.inputs',
    fields: monthlyMoney,
  },
  runway: {
    name: 'How Long Could I Last?', href: 'tools/runway/', key: 'runway.data',
    fields: monthlyMoney,
  },
  fi: {
    name: 'When Could I Stop?', href: 'tools/fi/', key: 'fi.data',
    fields: {
      income: perYear('income', 'yearly take-home pay'),
      expenses: { label: 'yearly spending', from: yearlySpending },
      saving: perYear('saving', 'yearly saving'),
      portfolio: direct('investments', 'investments'),
      age: direct('age', 'age'),
    },
  },
  time: {
    name: 'How Much Time Do I Spend?', href: 'tools/time/', key: 'time.data',
    fields: { salary: perYear('income', 'yearly take-home pay') },
  },
  world: {
    name: 'Where Am I in the World?', href: 'tools/world/', key: 'world.data',
    fields: { netWorth: direct('netWorth', 'net worth') },
  },
};

// ---------- The profile itself ----------

/** Always the presets, in order, then whatever was added. Amounts are monthly. */
function normaliseNice(raw) {
  const rows = Array.isArray(raw) ? raw.filter((r) => r && typeof r === 'object') : [];
  const presets = NICE_PRESETS.map((preset) => ({
    ...preset, amount: clean(rows.find((r) => r.id === preset.id)?.amount),
  }));
  const custom = rows
    .filter((r) => typeof r.id === 'string' && !NICE_PRESETS.some((preset) => preset.id === r.id))
    .map((r) => ({ id: r.id, label: String(r.label ?? '').trim().slice(0, 40), amount: clean(r.amount) }))
    .filter((r) => r.label || r.amount)
    .slice(0, MAX_CUSTOM_NICE);
  return [...presets, ...custom];
}

/** What the nice-to-haves add up to each month. */
export const niceTotal = (p) => (p.nice || []).reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

/** Stored data can be anything, so every field is checked on the way in. */
function normalise(raw) {
  const p = {
    currency: CURRENCIES.some((c) => c.code === raw.currency) ? raw.currency : DEFAULT_CURRENCY,
  };
  PROFILE_FIELDS.forEach((f) => {
    p[f] = clean(raw[f], { allowNegative: f === 'netWorth' });
  });
  p.nice = normaliseNice(raw.nice);
  return p;
}

export const emptyProfile = () => normalise({});

/** @returns {object|null} null until at least one figure has been saved */
export function loadProfile() {
  const raw = load(PROFILE_KEY, null);
  if (!raw || typeof raw !== 'object') return null;
  const p = normalise(raw);
  return PROFILE_FIELDS.some((f) => !isBlank(p[f])) || p.nice.some((r) => r.amount) ? p : null;
}

/** The currency a tool should start in when it has nothing saved. */
export const defaultCurrency = () => loadProfile()?.currency ?? DEFAULT_CURRENCY;

function loadOwn() {
  const raw = load(OWN_KEY, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

function storedState(toolId) {
  const state = load(LINKS[toolId].key, null);
  return state && typeof state === 'object' ? state : null;
}

/**
 * The fields where a tool's figures differ from the profile. In another
 * currency no amount can be shared, so everything counts as the tool's own.
 */
function differing(toolId, state, profile) {
  const names = Object.keys(LINKS[toolId].fields);
  if ((state.currency ?? DEFAULT_CURRENCY) !== profile.currency) return ['currency', ...names];
  return names.filter((f) => !same(state[f], LINKS[toolId].fields[f].from(profile)));
}

/** Like `differing`, but for a tool that hasn't met the profile: blanks can be filled. */
function differingAtFirstMeeting(toolId, state, profile) {
  const { fields } = LINKS[toolId];
  if (Object.keys(fields).every((f) => isBlank(state[f]))) return [];
  const own = differing(toolId, state, profile);
  return own.includes('currency') ? own : own.filter((f) => !isBlank(state[f]));
}

/** The tool's own fields, from its record if it has one. */
function ownFields(toolId, state, profile) {
  const recorded = loadOwn()[toolId];
  return Array.isArray(recorded) ? recorded : differingAtFirstMeeting(toolId, state, profile);
}

function setOwn(toolId, fields) {
  save(OWN_KEY, { ...loadOwn(), [toolId]: fields });
}

/**
 * Save the profile, and settle what every tool with saved figures should do
 * about it. Settling now rather than when a tool next opens matters: a figure
 * that matches today must keep following when the profile changes tomorrow.
 */
export function saveProfile(next) {
  const profile = normalise(next);
  save(PROFILE_KEY, profile);

  const own = loadOwn();
  Object.keys(LINKS).forEach((id) => {
    const state = storedState(id);
    if (!state) return;
    if (Array.isArray(own[id])) {
      // A figure of the tool's own that now agrees has nothing left to protect.
      const still = differing(id, state, profile);
      own[id] = own[id].filter((f) => still.includes(f));
    } else {
      own[id] = differingAtFirstMeeting(id, state, profile);
    }
  });
  save(OWN_KEY, own);
}

/** Forget the profile. Every tool keeps the figures it has. */
export function clearProfile() {
  const before = { profile: load(PROFILE_KEY, null), own: loadOwn() };
  remove(PROFILE_KEY);
  remove(OWN_KEY);
  return () => {
    save(PROFILE_KEY, before.profile);
    save(OWN_KEY, before.own);
  };
}

// ---------- Between a tool and the profile ----------

/**
 * What a tool should change to follow the profile. Own fields and figures the
 * profile doesn't have are left out, so merging the result is always safe.
 */
export function pull(toolId, state) {
  const profile = loadProfile();
  if (!profile) return {};
  const own = ownFields(toolId, state, profile);
  setOwn(toolId, own);
  if (own.includes('currency')) return {};

  const patch = state.currency === profile.currency ? {} : { currency: profile.currency };
  Object.entries(LINKS[toolId].fields).forEach(([f, link]) => {
    const value = link.from(profile);
    if (!own.includes(f) && !isBlank(value) && !same(value, state[f])) patch[f] = value;
  });
  return patch;
}

/** Call after someone edits the tool: whatever now differs is the tool's own. */
export function recordEdits(toolId, state) {
  const profile = loadProfile();
  if (profile) setOwn(toolId, differing(toolId, state, profile));
}

/** Drop the tool's own figures, so the next `pull` replaces them. */
export function followProfile(toolId) {
  setOwn(toolId, []);
}

/** The tool's figures as profile fields, ignoring blanks and one-way fields. */
function toProfile(toolId, state, fieldNames) {
  const out = {};
  fieldNames.forEach((f) => {
    const link = LINKS[toolId].fields[f];
    if (link?.to && !isBlank(state[f])) Object.assign(out, link.to(state[f]));
  });
  return out;
}

/** Copy the tool's own figures into My Numbers, creating it if needed. */
export function push(toolId, state) {
  const profile = loadProfile();
  const { savable } = describe(toolId, state);
  saveProfile({
    ...(profile || { currency: state.currency }),
    ...toProfile(toolId, state, savable),
  });
}

/**
 * Where a tool stands, for the strip and the My Numbers page.
 * @returns {{
 *   profile: object|null, currencyDiffers: boolean,
 *   following: string[], own: string[],   field names
 *   savable: string[],                    own fields My Numbers could take
 *   replaceable: boolean                  whether following would change anything
 * }}
 */
export function describe(toolId, state) {
  const { fields } = LINKS[toolId];
  const names = Object.keys(fields);
  const profile = loadProfile();
  const canSave = (f) => Boolean(fields[f].to) && !isBlank(state[f]);

  if (!profile) {
    return {
      profile, currencyDiffers: false, following: [], own: [],
      savable: names.filter(canSave), replaceable: false,
    };
  }

  const has = (f) => !isBlank(fields[f].from(profile));
  const all = ownFields(toolId, state, profile);
  const currencyDiffers = all.includes('currency');
  const own = names.filter((f) => all.includes(f) && (has(f) || !isBlank(state[f])));
  return {
    profile,
    currencyDiffers,
    following: names.filter((f) => !all.includes(f) && has(f)),
    own,
    savable: currencyDiffers ? [] : own.filter(canSave),
    replaceable: currencyDiffers || own.some(has),
  };
}

/** `describe` for a tool that isn't open, from what it has stored. */
export function describeStored(toolId) {
  return describe(toolId, storedState(toolId) || { currency: defaultCurrency() });
}

/**
 * Figures already typed into the tools, to start a profile from. The first
 * tool to have a figure wins, and only tools in the same currency are used.
 * @returns {{profile: object, found: Array<{field: string, tool: string}>}|null}
 */
export function findInTools() {
  let currency = null;
  const figures = {};
  const found = [];
  Object.keys(LINKS).forEach((id) => {
    const state = storedState(id);
    if (!state) return;
    const values = normalise({ ...toProfile(id, state, Object.keys(LINKS[id].fields)), currency: state.currency });
    const usable = PROFILE_FIELDS.filter((f) => !isBlank(values[f]));
    if (!usable.length || (currency && currency !== values.currency)) return;
    currency = values.currency;
    usable.filter((f) => !(f in figures)).forEach((f) => {
      figures[f] = values[f];
      found.push({ field: f, tool: LINKS[id].name });
    });
  });
  return found.length ? { profile: normalise({ ...figures, currency }), found } : null;
}
