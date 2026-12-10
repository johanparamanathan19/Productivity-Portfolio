/**
 * How to Manifest — the model.
 *
 * Pure functions over plain data: no DOM, no storage. main.js owns both.
 * There is deliberately no score anywhere in here (see
 * docs/how-to-manifest.md): the model says which steps have something in
 * them and assembles the card, nothing more.
 */

import { AREAS, CHECKS, POLARITY } from './steps.js';

export const STEP_COUNT = 7;

/** @returns {object} a fresh, empty set of answers */
export function emptyAnswers() {
  return {
    area: '',
    desire: '',
    feelings: [],
    feelingCustom: '',
    mood: '',
    opposite: '',
    moments: ['', '', ''],
    beliefs: [],
    beliefCustom: '',
    dropping: '',
    start: '',
    stop: '',
    practice: '',
    who: '',
    line: '',
    touch: '',
    sentence: '',
    source: '',
    checks: {},
  };
}

export function emptyState() {
  return { answers: emptyAnswers(), evidence: [], lastView: 'step-1' };
}

const str = (v) => (typeof v === 'string' ? v : '');
const strList = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/**
 * Merge whatever was saved over a fresh state, dropping anything malformed,
 * so a corrupt or older save can never take the page down.
 * @param {unknown} saved
 */
export function normaliseState(saved) {
  const state = emptyState();
  if (!saved || typeof saved !== 'object') return state;
  const a = /** @type {any} */ (saved).answers;
  if (a && typeof a === 'object') {
    const fresh = state.answers;
    for (const key of Object.keys(fresh)) {
      if (key === 'feelings' || key === 'beliefs') fresh[key] = strList(a[key]);
      else if (key === 'moments') {
        const m = strList(a.moments);
        fresh.moments = [0, 1, 2].map((i) => m[i] || '');
      } else if (key === 'checks') {
        fresh.checks = {};
        if (a.checks && typeof a.checks === 'object') {
          for (const c of CHECKS) {
            if (a.checks[c.id] === 'now' || a.checks[c.id] === 'notyet') fresh.checks[c.id] = a.checks[c.id];
          }
        }
      } else fresh[key] = str(a[key]);
    }
  }
  const ev = /** @type {any} */ (saved).evidence;
  if (Array.isArray(ev)) {
    state.evidence = ev
      .filter((e) => e && typeof e.text === 'string' && e.text.trim())
      .map((e) => ({ id: str(e.id) || makeId(), text: e.text, kind: str(e.kind) || 'win', date: str(e.date) }));
  }
  const view = /** @type {any} */ (saved).lastView;
  if (isView(view)) state.lastView = view;
  return state;
}

/** @param {unknown} v */
export function isView(v) {
  return typeof v === 'string' && (/^step-[1-7]$/.test(v) || v === 'card' || v === 'alchemy');
}

export function areaOf(answers) {
  return AREAS.find((a) => a.id === answers.area) || AREAS[AREAS.length - 1];
}

const filled = (s) => typeof s === 'string' && s.trim() !== '';

/** The feelings chosen in step 1, chips first, then the custom one. */
export function feelingsOf(answers) {
  const list = [...answers.feelings];
  if (filled(answers.feelingCustom)) list.push(answers.feelingCustom.trim());
  return list;
}

/** ["secure", "free", "calm"] → "secure, free and calm" */
export function joinWords(words) {
  if (words.length <= 1) return words[0] || '';
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/**
 * Which steps have enough in them to count as filled in. Used for the step
 * rail's ticks and the card's "not filled in yet" notes — never to block
 * moving on.
 * @returns {boolean[]} index 0 is step 1
 */
export function stepStatus(answers) {
  return [
    filled(answers.desire) && feelingsOf(answers).length > 0,
    filled(answers.mood) && filled(answers.opposite) && answers.moments.some(filled),
    answers.beliefs.length > 0 || filled(answers.beliefCustom),
    filled(answers.start) || filled(answers.stop),
    filled(answers.who) && filled(answers.line),
    filled(answers.sentence),
    Object.keys(answers.checks).length > 0 || filled(answers.source),
  ];
}

/** The opposite the book would pair with a mood, if it is one we know. */
export function oppositeOf(mood) {
  const key = str(mood).trim().toLowerCase();
  const pair = POLARITY.find(([m]) => m === key);
  return pair ? pair[1] : '';
}

/** Beliefs chosen in step 3, examples first, then the custom one. */
export function beliefsOf(answers) {
  const list = [...answers.beliefs];
  if (filled(answers.beliefCustom)) list.push(answers.beliefCustom.trim());
  return list;
}

/**
 * The step-5 scene written back as a short script to replay.
 * @returns {string} empty when there isn't enough to write one
 */
export function sceneScript(answers) {
  if (!filled(answers.who) || !filled(answers.line)) return '';
  const who = answers.who.trim();
  const line = answers.line.trim().replace(/^["“]|["”]$/g, '');
  const touch = filled(answers.touch) ? ` Then ${answers.touch.trim()}.` : '';
  const feel = joinWords(feelingsOf(answers));
  const tail = feel ? ` Let yourself feel ${feel}.` : ' Let yourself feel it.';
  return `You’re relaxed. ${who} turns to you and says, “${line}”${touch} Keep it short and replay it.${tail}`;
}

/**
 * Everything the daily card shows, with empty parts left empty so the view
 * can say "not filled in yet" rather than inventing text.
 */
export function buildCard(answers) {
  const status = stepStatus(answers);
  return {
    desire: answers.desire.trim(),
    feelings: joinWords(feelingsOf(answers)),
    mood: answers.mood.trim(),
    opposite: answers.opposite.trim(),
    moments: answers.moments.map((m) => m.trim()).filter(Boolean),
    beliefs: beliefsOf(answers),
    dropping: answers.dropping.trim(),
    start: answers.start.trim(),
    stop: answers.stop.trim(),
    practice: answers.practice.trim(),
    scene: sceneScript(answers),
    sentence: answers.sentence.trim(),
    source: answers.source.trim(),
    checks: CHECKS.map((c) => ({ ...c, answer: answers.checks[c.id] || '' })),
    status,
    complete: status.filter(Boolean).length,
  };
}

// ---------- Evidence log ------------------------------------
// It only ever grows (apart from deleting a typo). There is no streak to
// break: after a slip, the book says to look at past wins, and a counter
// that resets would point you at the slip instead.

export function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/**
 * @param {Array<{id:string,text:string,kind:string,date:string}>} list
 * @param {{text:string, kind:string}} entry
 * @param {Date} now
 */
export function addEvidence(list, entry, now) {
  const text = str(entry.text).trim();
  if (!text) return list;
  const date = now.toISOString().slice(0, 10);
  return [{ id: makeId(), text, kind: entry.kind || 'win', date }, ...list];
}

export function removeEvidence(list, id) {
  return list.filter((e) => e.id !== id);
}
