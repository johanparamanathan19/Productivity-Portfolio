/**
 * Value Generation — the model.
 *
 * Pure functions over plain data: no DOM, no storage. main.js owns both.
 * Nothing here scores the business as a whole. The model places it on the
 * value chart, adds up the seven forms, notices answers that look too
 * kind (the "be harsh" nudges), and assembles the one-page summary.
 */

import { FORMS, TRAPS, SHUFFLE, GAMES, STEP_COUNT } from './steps.js';

export { STEP_COUNT };

// ---------- Small helpers ----------

export function makeId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

const str = (v) => (typeof v === 'string' ? v : '');
const rating = (v) => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : 0);
const oneOf = (v, list, fallback = '') => (list.includes(v) ? v : fallback);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
export const filled = (s) => typeof s === 'string' && s.trim() !== '';
/** Non-empty lines of a textarea. */
export const lines = (s) => str(s).split('\n').map((l) => l.trim()).filter(Boolean);

const GAME_IDS = GAMES.map((g) => g.id);

// ---------- Shape ----------

export function emptyAnswers() {
  return {
    // 1 What you offer
    sell: '',
    get: '',
    elsewhere: [],
    // 2 Where you sit
    desirability: 0,
    scarcity: 0,
    competitors: [],
    keeping: '',
    // 3 What kind of value
    forms: Object.fromEntries(FORMS.map((f) => [f.id, { today: 0, could: false }])),
    workingNow: '',
    nobody: '',
    // 4 The shuffle
    shuffle: Object.fromEntries(SHUFFLE.map((b) => [b.id, ''])),
    drift: '',
    driftNote: '',
    first: '',
    // 5 Fake value
    traps: Object.fromEntries(TRAPS.map((t) => [t.id, { on: false, where: '' }])),
    desirableWho: '',
    scarceWho: '',
    isNew: '',
    newWhy: '',
    // 6 Three games
    mixing: { generic: ['', '', '', ''], randoms: [], overlays: [], idea: '' },
    beyond: { offerings: ['', '', ''], abstract: ['', '', ''], target: '', signal: '', channel: '' },
    weakness: { strengths: '', weaknesses: '', rows: [], newValue: '' },
    // 7 The strategy hierarchy
    hierarchy: { value: '', product: '', brand: '' },
    stop: ['', '', ''],
  };
}

export function emptyState() {
  return { answers: emptyAnswers(), lastView: 'step-1', game: 'mixing' };
}

const fixedList = (v, n) => Array.from({ length: n }, (_, i) => str(arr(v)[i]));

/** Fill every missing or malformed field, so old or hand-edited saves are safe. */
export function normaliseAnswers(raw) {
  const a = obj(raw);
  const base = emptyAnswers();
  base.sell = str(a.sell);
  base.get = str(a.get);
  base.elsewhere = arr(a.elsewhere).map((e) => ({
    id: str(obj(e).id) || makeId('e'),
    where: str(obj(e).where),
    ease: oneOf(obj(e).ease, ['easy', 'some', 'hard']),
  }));

  base.desirability = rating(a.desirability);
  base.scarcity = rating(a.scarcity);
  base.competitors = arr(a.competitors).map((c) => ({
    id: str(obj(c).id) || makeId('c'),
    name: str(obj(c).name),
    d: rating(obj(c).d),
    s: rating(obj(c).s),
  }));
  base.keeping = str(a.keeping);

  for (const f of FORMS) {
    const v = obj(obj(a.forms)[f.id]);
    base.forms[f.id] = { today: Number.isInteger(v.today) && v.today >= 0 && v.today <= 5 ? v.today : 0, could: v.could === true };
  }
  base.workingNow = str(a.workingNow);
  base.nobody = str(a.nobody);

  for (const b of SHUFFLE) base.shuffle[b.id] = str(obj(a.shuffle)[b.id]);
  base.drift = oneOf(a.drift, SHUFFLE.map((b) => b.id));
  base.driftNote = str(a.driftNote);
  base.first = str(a.first);

  for (const t of TRAPS) {
    const v = obj(obj(a.traps)[t.id]);
    base.traps[t.id] = { on: v.on === true, where: str(v.where) };
  }
  base.desirableWho = str(a.desirableWho);
  base.scarceWho = str(a.scarceWho);
  base.isNew = oneOf(a.isNew, ['yes', 'no', 'unsure']);
  base.newWhy = str(a.newWhy);

  const m = obj(a.mixing);
  base.mixing = {
    generic: fixedList(m.generic, 4),
    randoms: arr(m.randoms).map((r) => ({ id: str(obj(r).id) || makeId('r'), category: str(obj(r).category), offerings: str(obj(r).offerings) })),
    overlays: arr(m.overlays).map((r) => ({ id: str(obj(r).id) || makeId('o'), theirs: str(obj(r).theirs), ours: str(obj(r).ours) })),
    idea: str(m.idea),
  };
  const bt = obj(a.beyond);
  base.beyond = {
    offerings: fixedList(bt.offerings, 3),
    abstract: fixedList(bt.abstract, 3),
    target: str(bt.target),
    signal: str(bt.signal),
    channel: str(bt.channel),
  };
  const w = obj(a.weakness);
  base.weakness = {
    strengths: str(w.strengths),
    weaknesses: str(w.weaknesses),
    rows: arr(w.rows).map((r) => ({ id: str(obj(r).id) || makeId('w'), weakness: str(obj(r).weakness), unlock: str(obj(r).unlock), who: str(obj(r).who) })),
    newValue: str(w.newValue),
  };

  const hi = obj(a.hierarchy);
  base.hierarchy = { value: str(hi.value), product: str(hi.product), brand: str(hi.brand) };
  const stop = arr(a.stop).map(str);
  base.stop = stop.length ? stop : base.stop;
  return base;
}

export function normaliseState(saved) {
  const s = obj(saved);
  return {
    answers: normaliseAnswers(s.answers),
    lastView: isView(s.lastView) ? s.lastView : 'step-1',
    game: oneOf(s.game, GAME_IDS, 'mixing'),
  };
}

/** Views: #step-1 … #step-7 and #card. */
export function isView(v) {
  return typeof v === 'string' && /^(step-[1-7]|card)$/.test(v);
}

// ---------- Step 1 ----------

/**
 * How available the same value is elsewhere. "anywhere" when at least two
 * alternatives are listed and at least half of them are easy.
 */
export function availability(elsewhere) {
  const rated = elsewhere.filter((e) => filled(e.where));
  const easy = rated.filter((e) => e.ease === 'easy').length;
  const hard = rated.filter((e) => e.ease === 'hard').length;
  if (rated.length === 0) return { count: 0, easy, hard, reading: '' };
  const reading = rated.length >= 2 && easy * 2 >= rated.length ? 'anywhere' : hard * 2 > rated.length ? 'rare' : 'mixed';
  return { count: rated.length, easy, hard, reading };
}

// ---------- Step 2 ----------

/**
 * Which corner of the chart a score sits in. Scores of 3 and up count as
 * the upper half, matching the workbook's chart, where the value region
 * starts at 3 on both axes.
 */
export function corner(d, s) {
  if (!d || !s) return null;
  const wanted = d >= 3;
  const scarce = s >= 3;
  if (wanted && scarce) return 'value';
  if (wanted) return 'commodity';
  if (scarce) return 'whocares';
  return 'pollution';
}

/** Initials for a competitor's mark on the chart: up to two letters. */
export function initials(name) {
  const words = str(name).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

// ---------- Step 3 ----------

/** Totals for relief and desire, the strongest form, and the forms you could build. */
export function formsSummary(forms) {
  const scored = FORMS.map((f) => ({ ...f, today: forms[f.id].today, could: forms[f.id].could }));
  const relief = scored.filter((f) => f.kind === 'relief').reduce((sum, f) => sum + f.today, 0);
  const desire = scored.filter((f) => f.kind === 'desire').reduce((sum, f) => sum + f.today, 0);
  const rated = scored.filter((f) => f.today > 0);
  const max = Math.max(0, ...rated.map((f) => f.today));
  const strongest = max ? rated.filter((f) => f.today === max) : [];
  return {
    relief,
    reliefMax: 15,
    desire,
    desireMax: 20,
    rated: rated.length,
    strongest,
    couldBuild: scored.filter((f) => f.could),
  };
}

// ---------- Step 5 ----------

export function trapsHit(traps) {
  return TRAPS.filter((t) => traps[t.id].on);
}

// ---------- Progress ----------

/** Which steps have something real in them. */
export function stepStatus(a) {
  const anyShuffle = Object.values(a.shuffle).some(filled);
  const games = filled(a.mixing.idea) || a.mixing.generic.some(filled) || filled(a.beyond.target)
    || a.beyond.offerings.some(filled) || filled(a.weakness.newValue) || filled(a.weakness.weaknesses);
  return [
    filled(a.sell) && filled(a.get),
    !!corner(a.desirability, a.scarcity),
    FORMS.some((f) => a.forms[f.id].today > 0),
    anyShuffle || !!a.drift || filled(a.first),
    TRAPS.some((t) => a.traps[t.id].on) || !!a.isNew || filled(a.desirableWho) || filled(a.scarceWho),
    games,
    filled(a.hierarchy.value),
  ];
}

// ---------- Be harsh ----------

const same = (x, y) => filled(x) && filled(y) && x.trim().toLowerCase() === y.trim().toLowerCase();

/**
 * Quiet one-line prompts when an answer looks too kind. Never blocking,
 * never added up. Returns { [stepNumber]: string[] }.
 */
export function nudges(a) {
  const out = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };

  if (same(a.sell, a.get)) out[1].push('What people get is written the same as what you sell. That’s the product. What changes for them because of it?');
  if (filled(a.sell) && filled(a.get) && a.elsewhere.filter((e) => filled(e.where)).length === 0) {
    out[1].push('No alternatives yet. Even “doing it themselves” and “doing nothing” count.');
  }

  if (a.desirability >= 4 && a.scarcity >= 4 && availability(a.elsewhere).reading === 'anywhere') {
    out[2].push('You scored scarcity high, but in step 1 most alternatives were easy to get. Which is it?');
  }
  if (a.desirability && a.scarcity && a.desirability - a.scarcity >= 2) {
    out[2].push('Desirability is well ahead of scarcity. People tend to overrate the first and underrate the second: water is more useful than gold, and still cheaper.');
  }
  const higher = a.competitors.filter((c) => c.d && c.s && c.d + c.s > a.desirability + a.scarcity);
  if (a.desirability && a.scarcity && a.competitors.length >= 2 && higher.length === 0) {
    out[2].push('You’ve placed yourself ahead of every competitor. Would they agree? Would your customers?');
  }

  const fs = formsSummary(a.forms);
  if (fs.rated >= 5 && FORMS.every((f) => !a.forms[f.id].today || a.forms[f.id].today >= 4)) {
    out[3].push('Every form you scored is a 4 or 5. Few businesses deliver that many strongly. Be harsh: which one is really doing the work?');
  }
  if (fs.rated > 0 && fs.desire === 0) {
    out[3].push('All your value is relief. Is there a desire form nobody in your category offers? That’s question 3.3.');
  }

  if (a.drift && SHUFFLE.find((b) => b.id === a.drift && !b.future)) {
    out[4].push('Your value is drifting towards a box that’s losing value. The bottom two boxes are where new value tends to appear.');
  }

  const hits = trapsHit(a.traps);
  if (hits.length && a.isNew === 'yes') {
    out[5].push(`You ticked ${hits.length === 1 ? 'a trap' : `${hits.length} traps`} and also called your value new. Is the new part really something the customer gets?`);
  }
  if (a.isNew === 'yes' && !filled(a.newWhy)) {
    out[5].push('You said it’s new. New compared with what? Name it, so it’s easy to check.');
  }
  if (filled(a.desirableWho) && /^(we|us|me|i|our team)\b/i.test(a.desirableWho.trim())) {
    out[5].push('“Who says it’s desirable?” is answered by you. What would a customer or the market say?');
  }

  if (a.mixing.randoms.some((r) => filled(r.category)) && !a.mixing.overlays.some((o) => filled(o.ours))) {
    out[6].push('You’ve picked random categories but haven’t overlaid any of their value onto yours yet. That’s where the ideas come from.');
  }
  if (filled(a.weakness.weaknesses) && !a.weakness.rows.some((r) => filled(r.unlock))) {
    out[6].push('Pick one weakness and ask: what if we were even worse at it? Who would that be good for?');
  }

  if (!filled(a.hierarchy.value) && (filled(a.hierarchy.product) || filled(a.hierarchy.brand))) {
    out[7].push('Start at the top. The product and the brand only exist to serve the value, so the value comes first.');
  }
  if (filled(a.hierarchy.value) && same(a.hierarchy.value, a.sell)) {
    out[7].push('The value at the top is the same as what you sell. Go back to what people get (step 1.2).');
  }
  return out;
}

// ---------- The one-page summary ----------

export function buildCard(a) {
  const status = stepStatus(a);
  return {
    complete: status.filter(Boolean).length,
    status,
    corner: corner(a.desirability, a.scarcity),
    availability: availability(a.elsewhere),
    forms: formsSummary(a.forms),
    traps: trapsHit(a.traps),
    stop: a.stop.filter(filled),
  };
}
