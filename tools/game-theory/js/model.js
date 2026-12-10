/**
 * Game Theory — the model.
 *
 * Pure functions over plain data: no DOM, no storage. main.js owns both.
 * The only number this tool computes is vitality, and it is labelled as a
 * lens for comparing sides, not a prediction. Everything else here either
 * sorts, counts or notices (the "check yourself" nudges); nothing decides
 * a verdict for you.
 */

import { RINGS, VECTORS, PILLARS, INCENTIVES, CASINO_SIGNS, STATIONS } from './stations.js';

export const STATION_COUNT = 5;
export const SCALE_IDS = ['everyday', 'organisation', 'geopolitical'];

// ---------- Ids and small helpers ----------

export function makeId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

const str = (v) => (typeof v === 'string' ? v : '');
const rating = (v) => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : 0);
const rung = (v) => (Number.isInteger(v) && v >= 0 && v <= 3 ? v : -1);
const oneOf = (v, list, fallback = '') => (list.includes(v) ? v : fallback);
const filled = (s) => typeof s === 'string' && s.trim() !== '';
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);

const INCENTIVE_IDS = INCENTIVES.map((i) => i.id);
const SIGN_IDS = CASINO_SIGNS.map((s) => s.id);

/** Is this a geopolitical-sized game? Decides labels and hidden panels. */
export const isBig = (board) => board.scale === 'geopolitical';

/** Which optional panels a scale shows. Hidden panels keep their data. */
export function panelsFor(scale) {
  return {
    contrast: true, // shown at every scale: the decay idea works for a classroom too
    chess: scale === 'geopolitical',
    escalation: scale === 'geopolitical',
  };
}

export function vectorLabels(scale) {
  return scale === 'geopolitical' ? VECTORS.big : VECTORS.small;
}

// ---------- Shapes ----------

function emptyPillars() {
  return Object.fromEntries(PILLARS.map((p) => [p.id, { now: '', shift: '', dir: '' }]));
}

export function emptyPlayer(name = '') {
  return { id: makeId('p'), name, leverage: 0, size: 0, levers: [], stated: '', real: [], realCustom: '', ring: -1, note: '' };
}

export function emptyPrediction() {
  return { id: makeId('x'), text: '', by: '', confidence: '', falsifiers: '', status: 'open', note: '' };
}

/**
 * @param {string} title
 * @param {string} scale
 * @param {number} now ms timestamp
 */
export function emptyBoard(title, scale, now = Date.now()) {
  const s = oneOf(scale, SCALE_IDS, 'everyday');
  return {
    id: makeId('b'),
    title: str(title).trim() || 'Untitled game',
    scale: s,
    createdAt: now,
    updatedAt: now,
    players: [],
    rules: { list: '', signs: [], verdict: '', nextGame: '' },
    convergence: { text: '', strategies: [] },
    pillars: emptyPillars(),
    proximity: '',
    rings: [...RINGS[s]],
    vitality: {},
    contrast: {
      incumbentId: '',
      underdogId: '',
      incumbent: { mass: 0, organisation: 0, depth: 0 },
      underdog: { energy: 0, openness: 0, cohesion: 0 },
      decay: { inequality: '', overproduction: '', hubris: '' },
    },
    chess: {},
    escalation: {},
    cave: {
      surface: '',
      underneath: '',
      coordination: { secrecy: 0, trust: 0, script: 0, evidence: '' },
      outcome: '',
      vectors: vectorLabels(s).map((label) => ({ label, reasoning: '', agrees: '' })),
    },
    skeleton: '',
    predictions: [],
    lenses: {},
  };
}

/**
 * Fill every missing or malformed field from a fresh board, so a saved
 * board from an older version (or a hand-edited import) is always safe to
 * render. Unknown fields are dropped.
 */
export function normaliseBoard(raw) {
  const b = obj(raw);
  const base = emptyBoard(str(b.title), b.scale, Number(b.createdAt) || Date.now());
  base.id = filled(b.id) ? b.id : base.id;
  base.updatedAt = Number(b.updatedAt) || base.createdAt;

  base.players = arr(b.players).map((p) => {
    const q = obj(p);
    return {
      id: filled(q.id) ? q.id : makeId('p'),
      name: str(q.name),
      leverage: rating(q.leverage),
      size: rating(q.size),
      levers: arr(q.levers).filter((x) => typeof x === 'string'),
      stated: str(q.stated),
      real: arr(q.real).filter((x) => INCENTIVE_IDS.includes(x)),
      realCustom: str(q.realCustom),
      ring: Number.isInteger(q.ring) && q.ring >= 0 && q.ring <= 5 ? q.ring : -1,
      note: str(q.note),
    };
  });
  const ids = new Set(base.players.map((p) => p.id));

  const r = obj(b.rules);
  base.rules = {
    list: str(r.list),
    signs: arr(r.signs).filter((x) => SIGN_IDS.includes(x)),
    verdict: oneOf(r.verdict, ['fair', 'tilted', 'rigged']),
    nextGame: str(r.nextGame),
  };

  const c = obj(b.convergence);
  base.convergence = {
    text: str(c.text),
    strategies: arr(c.strategies).map((s) => ({
      id: filled(obj(s).id) ? s.id : makeId('s'),
      text: str(obj(s).text),
      serves: oneOf(obj(s).serves, ['yes', 'no']),
    })),
  };

  const pil = obj(b.pillars);
  for (const p of PILLARS) {
    const v = obj(pil[p.id]);
    base.pillars[p.id] = { now: str(v.now), shift: str(v.shift), dir: oneOf(v.dir, ['up', 'steady', 'down']) };
  }
  base.proximity = str(b.proximity);

  const rings = arr(b.rings);
  base.rings = base.rings.map((d, i) => (filled(rings[i]) ? rings[i] : d));

  for (const [pid, v] of Object.entries(obj(b.vitality))) {
    if (!ids.has(pid)) continue;
    const x = obj(v);
    base.vitality[pid] = { mass: rating(x.mass), energy: rating(x.energy), coordination: rating(x.coordination) };
  }

  const ct = obj(b.contrast);
  const inc = obj(ct.incumbent);
  const und = obj(ct.underdog);
  const dec = obj(ct.decay);
  base.contrast = {
    incumbentId: ids.has(ct.incumbentId) ? ct.incumbentId : '',
    underdogId: ids.has(ct.underdogId) ? ct.underdogId : '',
    incumbent: { mass: rating(inc.mass), organisation: rating(inc.organisation), depth: rating(inc.depth) },
    underdog: { energy: rating(und.energy), openness: rating(und.openness), cohesion: rating(und.cohesion) },
    decay: { inequality: str(dec.inequality), overproduction: str(dec.overproduction), hubris: str(dec.hubris) },
  };

  for (const [pid, v] of Object.entries(obj(b.chess))) {
    if (!ids.has(pid)) continue;
    const x = obj(v);
    base.chess[pid] = { king: str(x.king), queen: str(x.queen), bishop: str(x.bishop), knight: str(x.knight), rook: str(x.rook), pawns: str(x.pawns) };
  }
  for (const [pid, v] of Object.entries(obj(b.escalation))) {
    if (!ids.has(pid)) continue;
    const x = obj(v);
    const wp = obj(x.pillars);
    base.escalation[pid] = {
      now: rung(x.now),
      strongest: rung(x.strongest),
      style: oneOf(x.style, ['rigid', 'calibrated']),
      pillars: { economics: rating(wp.economics), organisation: rating(wp.organisation), logistics: rating(wp.logistics) },
    };
  }

  const cv = obj(b.cave);
  const co = obj(cv.coordination);
  const vecs = arr(cv.vectors);
  base.cave = {
    surface: str(cv.surface),
    underneath: str(cv.underneath),
    coordination: { secrecy: rating(co.secrecy), trust: rating(co.trust), script: rating(co.script), evidence: str(co.evidence) },
    outcome: str(cv.outcome),
    vectors: base.cave.vectors.map((d, i) => {
      const v = obj(vecs[i]);
      return { label: filled(v.label) ? v.label : d.label, reasoning: str(v.reasoning), agrees: oneOf(v.agrees, ['yes', 'no']) };
    }),
  };

  base.skeleton = str(b.skeleton);
  base.predictions = arr(b.predictions).map((p) => {
    const x = obj(p);
    return {
      id: filled(x.id) ? x.id : makeId('x'),
      text: str(x.text),
      by: str(x.by),
      confidence: oneOf(x.confidence, ['low', 'medium', 'high']),
      falsifiers: str(x.falsifiers),
      status: oneOf(x.status, ['open', 'held', 'broken'], 'open'),
      note: str(x.note),
    };
  });
  base.lenses = Object.fromEntries(Object.entries(obj(b.lenses)).filter(([, v]) => typeof v === 'string'));
  return base;
}

export function emptyState() {
  return { boards: [], activeId: '', lastView: 'list' };
}

export function normaliseState(saved) {
  const s = obj(saved);
  const boards = arr(s.boards).map(normaliseBoard);
  const activeId = boards.some((b) => b.id === s.activeId) ? s.activeId : (boards[0]?.id || '');
  return { boards, activeId, lastView: isView(s.lastView) ? s.lastView : 'list' };
}

/** Views: #list, #step-1 … #step-5, #board, #example-<id>. */
export function isView(v) {
  return typeof v === 'string' && /^(list|board|step-[1-5]|example-[a-z]+)$/.test(v);
}

/** A copy of an example, with fresh ids, ready to be one of your boards. */
export function copyBoard(source, now = Date.now()) {
  const b = normaliseBoard(JSON.parse(JSON.stringify(source)));
  b.id = makeId('b');
  b.createdAt = now;
  b.updatedAt = now;
  return b;
}

// ---------- Players ----------

export function playerName(board, id) {
  const p = board.players.find((x) => x.id === id);
  return p ? (p.name.trim() || 'Unnamed player') : '';
}

/** Remove a player and every reference to them. Returns a new board. */
export function removePlayer(board, id) {
  const next = { ...board, players: board.players.filter((p) => p.id !== id) };
  const drop = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== id));
  next.vitality = drop(board.vitality);
  next.chess = drop(board.chess);
  next.escalation = drop(board.escalation);
  next.contrast = {
    ...board.contrast,
    incumbentId: board.contrast.incumbentId === id ? '' : board.contrast.incumbentId,
    underdogId: board.contrast.underdogId === id ? '' : board.contrast.underdogId,
  };
  return next;
}

/** Players ranked by leverage (highest first). Unrated players go last. Ties: smaller size first. */
export function ladder(players) {
  return players
    .map((p, i) => ({ p, i }))
    .sort((a, b) => (b.p.leverage - a.p.leverage) || (a.p.size - b.p.size) || (a.i - b.i))
    .map((x) => x.p);
}

// ---------- Station 1 checks ----------

/** How many casino signs are ticked, and what that suggests (never decides). */
export function casinoTally(rules) {
  const count = rules.signs.length;
  const suggests = count >= 4 ? 'rigged' : count >= 2 ? 'tilted' : 'fair';
  return { count, of: CASINO_SIGNS.length, suggests };
}

/**
 * Real incentives shared by the high-leverage players: the candidates for
 * the convergence point. "High leverage" means leverage of at least 3, or
 * the top half of the ladder when nobody is rated that high.
 */
export function convergenceCandidates(players) {
  const rated = players.filter((p) => p.leverage > 0);
  if (rated.length < 2) return [];
  let strong = rated.filter((p) => p.leverage >= 3);
  if (strong.length < 2) strong = ladder(rated).slice(0, Math.max(2, Math.ceil(rated.length / 2)));
  const out = [];
  for (const inc of INCENTIVES) {
    const who = strong.filter((p) => p.real.includes(inc.id));
    if (who.length >= 2) {
      out.push({
        id: inc.id,
        label: inc.text,
        players: who.map((p) => p.name.trim() || 'Unnamed player'),
        weight: who.reduce((sum, p) => sum + p.leverage, 0),
      });
    }
  }
  return out.sort((a, b) => b.weight - a.weight);
}

// ---------- Station 3 ----------

export const WEIGHTS = { mass: 1, energy: 2, coordination: 4 };

/**
 * Vitality on a 0–100 scale: a weighted geometric mean of the three
 * ratings (each 1–5), weights 1 : 2 : 4. Multiplicative, so a very low
 * factor drags the whole score down, and coordination moves it most.
 * Returns null until all three are rated.
 */
export function vitality(v) {
  if (!v || !v.mass || !v.energy || !v.coordination) return null;
  const total = WEIGHTS.mass + WEIGHTS.energy + WEIGHTS.coordination;
  const product = (v.mass / 5) ** WEIGHTS.mass * (v.energy / 5) ** WEIGHTS.energy * (v.coordination / 5) ** WEIGHTS.coordination;
  return Math.round(product ** (1 / total) * 100);
}

/** Which factor, raised by one point, would lift vitality most. */
export function vitalityLever(v) {
  const base = vitality(v);
  if (base == null) return null;
  let best = null;
  for (const key of ['mass', 'energy', 'coordination']) {
    if (v[key] >= 5) continue;
    const gain = vitality({ ...v, [key]: v[key] + 1 }) - base;
    if (!best || gain > best.gain) best = { key, gain };
  }
  return best;
}

// ---------- Station 4 ----------

/** A coordination claim is only as strong as its weakest leg. */
export function coordinationLimit(c) {
  const legs = [['secrecy', c.secrecy], ['trust', c.trust], ['script', c.script]];
  if (legs.some(([, v]) => !v)) return null;
  const [leg, value] = legs.reduce((min, x) => (x[1] < min[1] ? x : min));
  return { leg, value };
}

/** One filled vector is a story, two that agree a pattern, three a signal. */
export function vectorReading(vectors) {
  const filledCount = vectors.filter((v) => filled(v.reasoning)).length;
  const agree = vectors.filter((v) => filled(v.reasoning) && v.agrees === 'yes').length;
  let label = 'nothing yet';
  if (agree >= 3) label = 'a signal';
  else if (agree === 2) label = 'a pattern';
  else if (filledCount >= 1) label = 'a story';
  return { filled: filledCount, agree, label };
}

// ---------- Station 5 ----------

/** A prediction is only complete with a statement, a deadline and a falsifier. */
export function isDraft(p) {
  return !filled(p.text) || !filled(p.by) || !filled(p.falsifiers);
}

/** A first draft of the skeleton, built from what's on the board. You rewrite it. */
export function skeletonDraft(board) {
  const parts = [];
  if (filled(board.convergence.text)) parts.push(`The real game: ${board.convergence.text.trim().replace(/\.$/, '')}.`);
  const top = ladder(board.players).filter((p) => p.leverage > 0).slice(0, 2).map((p) => p.name.trim()).filter(Boolean);
  if (top.length) parts.push(`${top.join(' and ')} hold${top.length === 1 ? 's' : ''} the most leverage.`);
  if (board.rules.verdict) parts.push(`The rules look ${board.rules.verdict}.`);
  if (filled(board.proximity)) parts.push(board.proximity.trim().replace(/([^.])$/, '$1.'));
  const scored = board.players
    .map((p) => ({ p, v: vitality(board.vitality[p.id]) }))
    .filter((x) => x.v != null)
    .sort((a, b) => b.v - a.v);
  if (scored.length) parts.push(`On vitality, ${scored[0].p.name.trim() || 'the top side'} leads.`);
  const reading = vectorReading(board.cave.vectors);
  if (filled(board.cave.outcome) && reading.filled) parts.push(`The vectors make “${board.cave.outcome.trim()}” ${reading.label}.`);
  return parts.join(' ');
}

// ---------- Progress ----------

/** Which stations have something real in them. */
export function stationStatus(board) {
  const b = board;
  return [
    b.players.some((p) => filled(p.name) && p.leverage > 0) || filled(b.convergence.text),
    Object.values(b.pillars).some((p) => filled(p.now)) || b.players.some((p) => p.ring >= 0) || filled(b.proximity),
    Object.values(b.vitality).some((v) => vitality(v) != null) || !!b.contrast.incumbentId,
    filled(b.cave.surface) || filled(b.cave.outcome) || b.cave.vectors.some((v) => filled(v.reasoning)),
    filled(b.skeleton) || b.predictions.some((p) => filled(p.text)),
  ];
}

// ---------- Check yourself ----------

/**
 * True when ranking the rated players by `a` puts them in the same order
 * as ranking by `b` (at least three players, and `a` actually varies).
 */
function sameOrder(players, a, b) {
  const rated = players.filter((p) => p[a] > 0 && p[b] > 0);
  if (rated.length < 3 || new Set(rated.map((p) => p[a])).size < 2) return false;
  const byB = [...rated].sort((x, y) => (y[a] - x[a]) || (y[b] - x[b])).map((p) => p[b]);
  return byB.every((v, i) => i === 0 || v <= byB[i - 1]);
}

/**
 * Quiet one-line prompts when an answer looks too easy. Never blocking,
 * never scored. Returns { [stationNumber]: string[] }.
 */
export function nudges(board) {
  const b = board;
  const out = { 1: [], 2: [], 3: [], 4: [], 5: [] };

  if (sameOrder(b.players, 'leverage', 'size')) {
    out[1].push('Your leverage ranking matches your headcount ranking exactly. Are the biggest players really the most powerful here, or just the most visible?');
  }
  const tally = casinoTally(b.rules);
  if (b.rules.verdict === 'fair' && tally.count >= 3) {
    out[1].push(`You ticked ${tally.count} signs of a rigged game but called it fair. What makes it fair anyway?`);
  }
  if (b.rules.verdict === 'rigged' && tally.count === 0) {
    out[1].push('You called it rigged without ticking any signs. Which sign tells you so?');
  }
  if (filled(b.convergence.text) && b.convergence.strategies.some((s) => filled(s.text) && s.serves === 'no')) {
    out[1].push('At least one strategy fights the convergence point. The framework expects those to be rejected. Is there a version that serves it?');
  }
  if (b.players.length >= 2 && b.players.every((p) => p.real.length === 0 && !filled(p.realCustom))) {
    out[1].push('Nobody has a real incentive yet. Try the lens “Delete the prize”.');
  }

  const placed = b.players.filter((p) => p.ring >= 0);
  if (placed.length >= 3 && new Set(placed.map((p) => p.ring)).size === 1) {
    out[2].push('Every player is in the same ring. Is there a closer game for any of them: a family, a team, a rival at home?');
  }
  if (isBig(b) && placed.some((p) => p.ring === 5) && !filled(b.proximity)) {
    out[2].push('You’ve put a player in the outermost ring. Is there a closer, internal game (elite competition, an election, a succession) that explains them better?');
  }

  for (const p of b.players) {
    const v = b.vitality[p.id];
    if (v && v.mass >= 4 && v.coordination && v.coordination <= 2) {
      out[3].push(`Lots of mass, little coordination: ${p.name.trim() || 'a player'}. The framework weights coordination four times as heavily as mass. What happens when they meet a smaller, tighter side?`);
      break;
    }
  }
  if (isBig(b)) {
    for (const p of b.players) {
      const e = b.escalation[p.id];
      if (e && e.strongest === 3 && e.now === 3) {
        out[3].push(`${p.name.trim() || 'A player'} is already at the military rung. The framework ranks narrative first. Who is winning the story?`);
        break;
      }
    }
  }

  const lim = coordinationLimit(b.cave.coordination);
  if (lim && lim.value <= 2 && filled(b.cave.underneath)) {
    out[4].push(`Your weakest leg is ${lim.leg} (${lim.value} of 5). A hidden-coordination claim can’t be stronger than that. Could the outcome happen in the open, with no plot at all?`);
  }
  if (lim && !filled(b.cave.coordination.evidence)) {
    out[4].push('You’ve rated the coordination test but written no evidence. What have you actually seen?');
  }
  const reading = vectorReading(b.cave.vectors);
  if (reading.filled === 1) out[4].push('Only one vector so far. One explanation is a story. Try the other two before trusting it.');

  const drafts = b.predictions.filter((p) => filled(p.text) && isDraft(p));
  if (drafts.length) {
    out[5].push(`${drafts.length === 1 ? 'One prediction is' : `${drafts.length} predictions are`} still a draft: each needs a deadline and at least one falsifier.`);
  }
  if (!filled(b.skeleton) && b.predictions.some((p) => filled(p.text))) {
    out[5].push('You have predictions but no skeleton. The framework builds the structure first, so the predictions have something to come from.');
  }
  return out;
}

// ---------- Import / export ----------

/** The file you download: one board, with a format marker. */
export function exportBoard(board) {
  return { format: 'game-theory-board', version: 1, board };
}

/**
 * Read a downloaded board back. Returns a normalised board with fresh ids
 * for the board itself (so importing twice gives two boards), or null.
 */
export function importBoard(text, now = Date.now()) {
  try {
    const data = JSON.parse(text);
    if (!data || data.format !== 'game-theory-board' || !data.board) return null;
    const b = normaliseBoard(data.board);
    b.id = makeId('b');
    b.updatedAt = now;
    return b;
  } catch {
    return null;
  }
}

export { STATIONS };
