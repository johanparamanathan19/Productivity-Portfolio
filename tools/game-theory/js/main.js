/**
 * Game Theory — view layer.
 *
 * Copy lives in stations.js, examples in examples.js and judgement in
 * model.js. This file draws the current view, writes every keystroke
 * straight to storage, and routes by URL hash:
 *   #list           your games, the worked examples, import
 *   #step-1 … 5     the five stations for the active game
 *   #board          the whole game on one screen
 *   #example-<id>   a worked example, read-only
 *
 * Text inputs never trigger a full re-render, because that would steal
 * focus mid-word. They update state in place and repaint only the "live"
 * regions (previews, nudges, drawings), which contain no inputs.
 */

import { initTheme, mountThemePicker } from '../../../assets/js/theme.js';
import { bindModals, openModal, closeModal } from '../../../assets/js/modal.js';
import { load, save } from '../../../assets/js/store.js';
import { showToast } from '../../../assets/js/toast.js';
import {
  STATIONS, SCALES, PILLARS, DIRECTIONS, LEVERS, INCENTIVES, CASINO_SIGNS, VERDICTS,
  RATING_WORDS, RUNGS, STYLES, WAR_PILLARS, PIECES, CONFIDENCE, PRED_STATUS, RINGS,
  EXAMPLE_FOR_SCALE,
} from './stations.js';
import { EXAMPLES, exampleById } from './examples.js';
import {
  STATION_COUNT, emptyState, normaliseState, emptyBoard, emptyPlayer, emptyPrediction,
  isView, copyBoard, removePlayer, ladder, casinoTally, convergenceCandidates, vitality,
  vitalityLever, coordinationLimit, vectorReading, isDraft, skeletonDraft, stationStatus,
  nudges, exportBoard, importBoard, isBig, panelsFor, vectorLabels, playerName, makeId,
} from './model.js';
import { ringsSVG, gaugeSVG, vectorsSVG } from './draw.js';

const STORAGE_KEY = 'gametheory.v1';

const $ = (selector) => document.querySelector(selector);
const viewEl = $('#view');
const railEl = $('#rail');
const railNav = $('#rail-nav');
const boardbarEl = $('#boardbar');

let state = emptyState();
let current = 'list';
/** Repaint functions for the live regions of the current view. */
let live = [];

const active = () => state.boards.find((b) => b.id === state.activeId) || null;

// ---------- Persistence ----------

function persist() {
  save(STORAGE_KEY, state);
}

/** Save, bump the board's timestamp, and repaint previews and ticks. */
function changed() {
  const b = active();
  if (b) b.updatedAt = Date.now();
  persist();
  live.forEach((paint) => paint());
  paintRailStatus();
}

// ---------- DOM helpers ----------

/** h('p', { class: 'x', onclick: fn }, 'text', node): a tiny element builder. */
function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key in node && typeof value !== 'string') node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false || child === '') continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

let seq = 0;
const uid = (p = 'f') => `${p}-${++seq}`;
const filled = (s) => typeof s === 'string' && s.trim() !== '';

/** A region that repaints itself whenever anything changes. */
function liveRegion(tag, attrs, paint) {
  const node = h(tag, attrs);
  const run = () => node.replaceChildren(...[paint()].flat(Infinity).filter(Boolean));
  live.push(run);
  run();
  return node;
}

/**
 * A labelled text input or textarea.
 * @param {{label:string, get:()=>string, set:(v:string)=>void, placeholder?:string, hint?:string, multiline?:boolean, rows?:number, max?:number, focusKey?:string}} o
 */
function field(o) {
  const id = uid();
  const input = h(o.multiline ? 'textarea' : 'input', {
    id,
    class: 'input',
    placeholder: o.placeholder || '',
    rows: o.multiline ? String(o.rows || 2) : null,
    type: o.multiline ? null : 'text',
    maxlength: String(o.max || (o.multiline ? 600 : 160)),
    autocomplete: 'off',
    'data-focus': o.focusKey || null,
  });
  input.value = o.get();
  input.addEventListener('input', () => { o.set(input.value); changed(); });
  const hintId = o.hint ? `${id}-hint` : null;
  if (hintId) input.setAttribute('aria-describedby', hintId);
  return h('div', { class: 'field' },
    h('label', { for: id }, o.label),
    o.hint && h('p', { class: 'hint', id: hintId }, o.hint),
    input,
  );
}

/**
 * Toggle chips. Updates aria-pressed in place so focus stays put.
 * @param {{label:string, options:Array<{value:string,text:string}>, isOn:(v:string)=>boolean, onToggle:(v:string)=>void, small?:boolean, rerender?:boolean}} o
 */
function chips(o) {
  const group = h('div', { class: `chips${o.small ? ' chips-small' : ''}`, role: 'group', 'aria-label': o.label });
  const paint = () => group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(o.isOn(b.dataset.value))));
  for (const opt of o.options) {
    group.append(h('button', {
      type: 'button',
      class: 'chip',
      'data-value': opt.value,
      onclick: () => {
        o.onToggle(opt.value);
        paint();
        changed();
        if (o.rerender) renderView();
      },
    }, opt.text));
  }
  paint();
  return group;
}

function toggleIn(list, value) {
  const i = list.indexOf(value);
  if (i === -1) list.push(value);
  else list.splice(i, 1);
}

/**
 * A 1–5 rating as five pressable buttons. Pressing the current value
 * clears it back to unrated.
 */
function rating(label, get, set, hint) {
  const id = uid('r');
  const word = h('span', { class: 'rating-word' });
  const group = h('div', { class: 'rating', role: 'group', 'aria-labelledby': id });
  const paint = () => {
    const v = get();
    group.querySelectorAll('button').forEach((b) => {
      const n = Number(b.dataset.n);
      b.setAttribute('aria-pressed', String(n === v));
      b.classList.toggle('below', n < v);
    });
    word.textContent = v ? RATING_WORDS[v] : 'Not rated';
  };
  for (let n = 1; n <= 5; n += 1) {
    group.append(h('button', {
      type: 'button',
      class: 'rating-btn',
      'data-n': String(n),
      'aria-label': `${n}: ${RATING_WORDS[n]}`,
      onclick: () => { set(get() === n ? 0 : n); paint(); changed(); },
    }, String(n)));
  }
  paint();
  return h('div', { class: 'rating-field' },
    h('span', { class: 'rating-label', id }, label),
    hint && h('span', { class: 'hint rating-hint' }, hint),
    h('div', { class: 'rating-row' }, group, word),
  );
}

/** A labelled <select> over the board's players. */
function playerSelect(label, board, get, set) {
  const id = uid('s');
  const sel = h('select', { id, class: 'input' },
    h('option', { value: '' }, 'Choose a player'),
    board.players.map((p) => h('option', { value: p.id }, p.name.trim() || 'Unnamed player')),
  );
  sel.value = get();
  sel.addEventListener('change', () => { set(sel.value); changed(); });
  return h('div', { class: 'field' }, h('label', { for: id }, label), sel);
}

const notYet = (n, question) => h('p', { class: 'not-yet' }, question, ' ', h('a', { href: `#step-${n}` }, `Go to station ${n}`));

// ---------- Shared pieces for stations ----------

function stationHeader(st, board) {
  return [
    h('p', { class: 'eyebrow' }, `Station ${st.n} of ${STATION_COUNT} · ${board.title}`),
    h('h2', { class: 'view-title', tabindex: '-1' }, st.title),
    h('div', { class: 'idea' }, st.idea.map((p) => h('p', { class: 'why' }, p))),
  ];
}

function nudgeBox(n, board) {
  return liveRegion('div', { class: 'nudges', 'aria-live': 'polite' }, () => {
    const list = nudges(board)[n];
    if (!list.length) return null;
    return [
      h('p', { class: 'group-title' }, 'Check yourself'),
      h('ul', {}, list.map((t) => h('li', {}, t))),
    ];
  });
}

function lensBox(st, board) {
  let open = '';
  const body = h('div', { class: 'lens-body' });
  const group = h('div', { class: 'chips', role: 'group', 'aria-label': 'Lenses' });
  const paint = () => {
    group.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.value === open));
      b.classList.toggle('has-note', filled(board.lenses[b.dataset.value]));
    });
    const lens = st.lenses.find((l) => l.id === open);
    if (!lens) { body.replaceChildren(); return; }
    body.replaceChildren(
      h('p', { class: 'lens-prompt' }, lens.prompt),
      field({
        label: `Your answer to “${lens.title}”`,
        get: () => board.lenses[lens.id] || '',
        set: (v) => { if (v.trim()) board.lenses[lens.id] = v; else delete board.lenses[lens.id]; },
        multiline: true,
        rows: 3,
      }),
    );
  };
  for (const lens of st.lenses) {
    group.append(h('button', {
      type: 'button',
      class: 'chip',
      'data-value': lens.id,
      onclick: () => { open = open === lens.id ? '' : lens.id; paint(); },
    }, lens.title));
  }
  const shuffle = h('button', {
    type: 'button',
    class: 'link-btn',
    onclick: () => {
      const others = st.lenses.filter((l) => l.id !== open);
      open = others[Math.floor(Math.random() * others.length)].id;
      paint();
      body.querySelector('textarea')?.focus();
    },
  }, 'Draw one at random');
  paint();
  return h('section', { class: 'lenses' },
    h('h3', { class: 'q' }, 'Try a lens'),
    h('p', { class: 'hint q-hint' }, 'A lens is a way to look at the same game from an unexpected side. Answers are saved with the game; a dot marks the ones you’ve used.'),
    group,
    shuffle,
    body,
  );
}

function exampleBox(n, board) {
  const ex = exampleById(EXAMPLE_FOR_SCALE[board.scale]);
  if (!ex) return null;
  const inner = h('div', { class: 'example-inner' });
  const details = h('details', { class: 'example' },
    h('summary', {}, `See it in a worked example: ${ex.title}`),
    inner,
  );
  // Draw on first open, so the station renders fast.
  details.addEventListener('toggle', () => {
    if (details.open && !inner.childElementCount) inner.append(...ZONES[n - 1](ex, { readOnly: true }));
  });
  return details;
}

function stationNav(n) {
  const prev = n > 1
    ? h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: `#step-${n - 1}` }, '← Back')
    : h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: '#list' }, '← All games');
  const next = n < STATION_COUNT
    ? h('a', { class: 'ctrl ctrl-primary text-btn nav-btn', href: `#step-${n + 1}` }, 'Next station →')
    : h('a', { class: 'ctrl ctrl-primary text-btn nav-btn', href: '#board' }, 'See the whole board →');
  return h('div', { class: 'step-nav' }, prev, next);
}

// ---------- Station 1: the triad ----------

function playerCard(board, p) {
  const nameId = uid();
  const name = h('input', { id: nameId, class: 'input player-name', type: 'text', maxlength: '60', placeholder: 'e.g. Parents', autocomplete: 'off', 'data-focus': `player-${p.id}` });
  name.value = p.name;
  name.addEventListener('input', () => { p.name = name.value; changed(); });
  return h('li', { class: 'player-card' },
    h('div', { class: 'player-head' },
      h('label', { for: nameId, class: 'sr-only' }, 'Player name'),
      name,
      h('button', {
        type: 'button',
        class: 'del-btn',
        'aria-label': `Remove ${p.name.trim() || 'this player'}`,
        onclick: () => {
          const i = board.players.indexOf(p);
          Object.assign(board, removePlayer(board, p.id));
          changed();
          renderView();
          const next = board.players[Math.min(i, board.players.length - 1)];
          (next ? $(`[data-focus="player-${next.id}"]`) : $('#add-player'))?.focus();
        },
      }, '×'),
    ),
    h('div', { class: 'player-grid' },
      rating('Leverage', () => p.leverage, (v) => { p.leverage = v; }, 'Real power over the outcome'),
      rating('Size', () => p.size, (v) => { p.size = v; }, 'Headcount, budget or bulk'),
    ),
    h('p', { class: 'mini-label' }, 'Where the leverage comes from'),
    chips({ label: 'Sources of leverage', small: true, options: LEVERS.map((l) => ({ value: l.id, text: l.text })), isOn: (v) => p.levers.includes(v), onToggle: (v) => toggleIn(p.levers, v) }),
    field({ label: 'Stated prize', get: () => p.stated, set: (v) => { p.stated = v; }, placeholder: 'What they say they want' }),
    h('p', { class: 'mini-label' }, 'Real incentives'),
    chips({ label: 'Real incentives', small: true, options: INCENTIVES.map((i) => ({ value: i.id, text: i.text })), isOn: (v) => p.real.includes(v), onToggle: (v) => toggleIn(p.real, v) }),
    field({ label: 'Or in your own words', get: () => p.realCustom, set: (v) => { p.realCustom = v; }, placeholder: 'e.g. not being the one who gets blamed' }),
  );
}

function station1(board) {
  return [
    h('h3', { class: 'q' }, 'Who is playing?'),
    h('p', { class: 'hint q-hint' }, 'Add a person, a group or an institution for each player. Use roles rather than real names. Rate leverage by real power over the outcome, not by numbers or titles.'),
    h('ul', { class: 'players' }, board.players.map((p) => playerCard(board, p))),
    h('button', {
      type: 'button',
      class: 'ctrl ctrl-ghost text-btn add-btn',
      id: 'add-player',
      onclick: () => {
        const p = emptyPlayer();
        board.players.push(p);
        changed();
        renderView();
        $(`[data-focus="player-${p.id}"]`)?.focus();
      },
    }, '+ Add a player'),
    board.players.length > 0 && h('div', { class: 'preview' },
      h('p', { class: 'group-title' }, 'The leverage ladder'),
      liveRegion('div', {}, () => ladderView(board)),
    ),

    h('h3', { class: 'q' }, 'The rules, and the casino test'),
    field({ label: 'The rules, written and unwritten', hint: 'One per line.', get: () => board.rules.list, set: (v) => { board.rules.list = v; }, multiline: true, rows: 4, max: 1200, placeholder: 'e.g. Grades come from tests and homework' }),
    h('p', { class: 'mini-label' }, 'Which signs of a rigged game do you see?'),
    chips({ label: 'Signs of a rigged game', options: CASINO_SIGNS.map((c) => ({ value: c.id, text: c.text })), isOn: (v) => board.rules.signs.includes(v), onToggle: (v) => toggleIn(board.rules.signs, v) }),
    liveRegion('p', { class: 'hint tally' }, () => {
      const x = casinoTally(board.rules);
      return `${x.count} of ${x.of} signs ticked.${x.count ? ` That usually reads as ${x.suggests}, but the verdict is yours.` : ''}`;
    }),
    h('p', { class: 'mini-label' }, 'Your verdict'),
    chips({ label: 'Verdict', options: VERDICTS.map((v) => ({ value: v.id, text: v.text })), isOn: (v) => board.rules.verdict === v, onToggle: (v) => { board.rules.verdict = board.rules.verdict === v ? '' : v; } }),
    liveRegion('div', {}, () => (board.rules.verdict === 'rigged' || board.rules.verdict === 'tilted') && h('p', { class: 'note' },
      board.rules.verdict === 'rigged'
        ? 'If playing by these rules guarantees defeat, the useful question is what game sits next to this one, where the rules are better for you.'
        : 'A tilted game can still be won, but not by effort alone. Is there a game next door with better odds?')),
    field({ label: 'The game next door (optional)', get: () => board.rules.nextGame, set: (v) => { board.rules.nextGame = v; }, placeholder: 'e.g. Get an outside offer', multiline: true }),

    h('h3', { class: 'q' }, 'The convergence point'),
    h('p', { class: 'hint q-hint' }, 'Where the self-interests of the strongest players line up. That is the real game.'),
    liveRegion('div', { class: 'candidates' }, () => {
      const list = convergenceCandidates(board.players);
      if (!list.length) return h('p', { class: 'hint' }, 'Rate leverage and pick real incentives for at least two players, and shared incentives among the strongest show up here.');
      return [
        h('p', { class: 'mini-label' }, 'Incentives shared by the strongest players'),
        h('ul', { class: 'cand-list' }, list.map((c) => h('li', {}, h('strong', {}, c.label), ` · ${c.players.join(', ')}`))),
      ];
    }),
    field({ label: 'The convergence point, in one sentence', get: () => board.convergence.text, set: (v) => { board.convergence.text = v; }, multiline: true, placeholder: 'e.g. Everyone with leverage wants a calm class whose results look good on paper' }),
    h('p', { class: 'mini-label' }, 'Strategies to test against it'),
    h('ul', { class: 'strategies' }, board.convergence.strategies.map((s) => h('li', { class: 'strategy' },
      field({ label: 'Strategy', get: () => s.text, set: (v) => { s.text = v; }, focusKey: `strat-${s.id}` }),
      chips({ label: 'Does it serve the convergence point?', small: true, options: [{ value: 'yes', text: 'Serves it' }, { value: 'no', text: 'Fights it' }], isOn: (v) => s.serves === v, onToggle: (v) => { s.serves = s.serves === v ? '' : v; } }),
      h('button', { type: 'button', class: 'del-btn', 'aria-label': 'Remove this strategy', onclick: () => { board.convergence.strategies = board.convergence.strategies.filter((x) => x !== s); changed(); renderView(); $('#add-strategy')?.focus(); } }, '×'),
    ))),
    h('button', {
      type: 'button', class: 'link-btn', id: 'add-strategy',
      onclick: () => { const s = { id: makeId('s'), text: '', serves: '' }; board.convergence.strategies.push(s); changed(); renderView(); $(`[data-focus="strat-${s.id}"]`)?.focus(); },
    }, '+ Add a strategy'),
  ];
}

// ---------- Station 2: context ----------

function station2(board) {
  const big = isBig(board);
  const ringSelect = (p) => {
    const id = uid('s');
    const sel = h('select', { id, class: 'input' },
      h('option', { value: '-1' }, 'Not placed'),
      board.rings.map((label, i) => h('option', { value: String(i) }, label)));
    sel.value = String(p.ring);
    sel.addEventListener('change', () => { p.ring = Number(sel.value); changed(); });
    return h('div', { class: 'field ring-pick' }, h('label', { for: id }, p.name.trim() || 'Unnamed player'), sel);
  };
  return [
    h('h3', { class: 'q' }, 'The five pillars'),
    h('p', { class: 'hint q-hint' }, 'What the surrounding society looks like now, and which way it is moving.'),
    h('div', { class: 'pillars' }, PILLARS.map((pl) => {
      const v = board.pillars[pl.id];
      return h('section', { class: 'pillar-card' },
        h('h4', {}, big ? pl.label : `${pl.small}`),
        h('p', { class: 'hint' }, pl.prompt),
        field({ label: 'Now', get: () => v.now, set: (x) => { v.now = x; } }),
        field({ label: 'Shifting toward', get: () => v.shift, set: (x) => { v.shift = x; } }),
        chips({ label: `${pl.label} direction`, small: true, options: DIRECTIONS.map((d) => ({ value: d.id, text: d.text })), isOn: (x) => v.dir === x, onToggle: (x) => { v.dir = v.dir === x ? '' : x; } }),
      );
    })),

    h('h3', { class: 'q' }, 'Nested games'),
    h('p', { class: 'hint q-hint' }, 'Everyone plays games inside games. Put each player in the ring whose game drives them most. By the Law of Proximity, that is usually the closest one.'),
    h('details', { class: 'ring-labels' },
      h('summary', {}, 'Rename the rings'),
      h('div', { class: 'ring-label-grid' }, board.rings.map((label, i) => field({
        label: `Ring ${i + 1}${i === 0 ? ' (innermost)' : ''}`,
        get: () => board.rings[i],
        set: (v) => { board.rings[i] = v.trim() ? v : RINGS[board.scale][i]; },
        max: 30,
      }))),
    ),
    board.players.length
      ? h('div', { class: 'ring-picks' }, board.players.map(ringSelect))
      : notYet(1, 'Add players first.'),
    board.players.length > 0 && liveRegion('div', { class: 'rings-wrap' }, () => ringsView(board)),
    field({
      label: 'Which closer game explains the strongest player best?',
      hint: big ? 'E.g. a nation’s moves abroad driven by competition among its own elites.' : 'E.g. a student acting for their friends, not their grades.',
      get: () => board.proximity,
      set: (v) => { board.proximity = v; },
      multiline: true,
    }),
  ];
}

// ---------- Station 3: power ----------

function station3(board) {
  const big = isBig(board);
  const panels = panelsFor(board.scale);
  const vit = (p) => {
    if (!board.vitality[p.id]) board.vitality[p.id] = { mass: 0, energy: 0, coordination: 0 };
    const v = board.vitality[p.id];
    return h('li', { class: 'vit-card' },
      h('h4', {}, p.name.trim() || 'Unnamed player'),
      h('div', { class: 'vit-grid' },
        h('div', {},
          rating('Mass', () => v.mass, (x) => { v.mass = x; }, 'size, money, numbers'),
          rating('Energy', () => v.energy, (x) => { v.energy = x; }, 'drive, hunger, momentum'),
          rating('Coordination', () => v.coordination, (x) => { v.coordination = x; }, 'acting as one'),
        ),
        liveRegion('div', { class: 'vit-out' }, () => gaugeBlock(v)),
      ),
    );
  };

  const nodes = [
    h('h3', { class: 'q' }, 'Vitality'),
    h('p', { class: 'hint q-hint' }, 'Rate each side. The gauge weights the three as 1 : 2 : 4, mass : energy : coordination, following the framework’s heuristic.'),
    board.players.length ? h('ul', { class: 'vit-list' }, ladder(board.players).map(vit)) : notYet(1, 'Add players first.'),
    h('p', { class: 'formula' }, 'Vitality = (M¹ × E² × C⁴)^(1/7), each rated 1–5, shown out of 100. It’s a lens for comparing sides, not a forecast.'),
  ];

  if (panels.contrast) {
    const c = board.contrast;
    nodes.push(
      h('h3', { class: 'q' }, 'Incumbent and underdog'),
      h('p', { class: 'hint q-hint' }, 'The incumbent has mass, organisation and depth. The underdog has energy, openness and cohesion (what Ibn Khaldun called asabiyyah: group feeling).'),
      h('div', { class: 'two-col' },
        h('div', { class: 'side-card' },
          playerSelect('Incumbent', board, () => c.incumbentId, (v) => { c.incumbentId = v; }),
          rating('Mass', () => c.incumbent.mass, (v) => { c.incumbent.mass = v; }),
          rating('Organisation', () => c.incumbent.organisation, (v) => { c.incumbent.organisation = v; }),
          rating('Depth', () => c.incumbent.depth, (v) => { c.incumbent.depth = v; }),
        ),
        h('div', { class: 'side-card' },
          playerSelect('Underdog', board, () => c.underdogId, (v) => { c.underdogId = v; }),
          rating('Energy', () => c.underdog.energy, (v) => { c.underdog.energy = v; }),
          rating('Openness', () => c.underdog.openness, (v) => { c.underdog.openness = v; }),
          rating('Cohesion', () => c.underdog.cohesion, (v) => { c.underdog.cohesion = v; }),
        ),
      ),
      h('p', { class: 'mini-label' }, 'How the incumbent’s strengths could decay'),
      field({ label: 'Inequality', get: () => c.decay.inequality, set: (v) => { c.decay.inequality = v; }, placeholder: 'Who carries the cost while others gain?' }),
      field({ label: 'Elite overproduction', get: () => c.decay.overproduction, set: (v) => { c.decay.overproduction = v; }, placeholder: 'Too many people competing for too few top places?' }),
      field({ label: 'Hubris', get: () => c.decay.hubris, set: (v) => { c.decay.hubris = v; }, placeholder: 'What does it believe it can’t lose?' }),
    );
  }

  if (panels.chess && board.players.length) {
    nodes.push(
      h('h3', { class: 'q' }, 'The chess set'),
      h('p', { class: 'hint q-hint' }, 'Map each state as a set of pieces. Start with the two or three most important.'),
      ladder(board.players).map((p, i) => {
        if (!board.chess[p.id]) board.chess[p.id] = { king: '', queen: '', bishop: '', knight: '', rook: '', pawns: '' };
        const set = board.chess[p.id];
        return h('details', { class: 'state-card', open: i < 2 },
          h('summary', {}, p.name.trim() || 'Unnamed player'),
          h('div', { class: 'piece-grid' }, PIECES.map((pc) => field({
            label: `${pc.glyph} ${pc.label}`,
            hint: pc.hint,
            get: () => set[pc.id],
            set: (v) => { set[pc.id] = v; },
            multiline: true,
          }))),
        );
      }),
    );
  }

  if (panels.escalation && board.players.length) {
    const rungOpts = RUNGS.map((r) => ({ value: String(r.id), text: r.label }));
    nodes.push(
      h('h3', { class: 'q' }, 'The escalation ladder'),
      h('p', { class: 'hint q-hint' }, 'Four levels, ranked from most decisive: narrative, political, economic, military. Where is each side now, and where is it strongest?'),
      ladder(board.players).map((p, i) => {
        if (!board.escalation[p.id]) board.escalation[p.id] = { now: -1, strongest: -1, style: '', pillars: { economics: 0, organisation: 0, logistics: 0 } };
        const e = board.escalation[p.id];
        return h('details', { class: 'state-card', open: i < 2 },
          h('summary', {}, p.name.trim() || 'Unnamed player'),
          h('p', { class: 'mini-label' }, 'Fighting at now'),
          chips({ label: `${p.name} fighting at now`, small: true, options: rungOpts, isOn: (v) => e.now === Number(v), onToggle: (v) => { e.now = e.now === Number(v) ? -1 : Number(v); } }),
          h('p', { class: 'mini-label' }, 'Strongest at'),
          chips({ label: `${p.name} strongest at`, small: true, options: rungOpts, isOn: (v) => e.strongest === Number(v), onToggle: (v) => { e.strongest = e.strongest === Number(v) ? -1 : Number(v); } }),
          h('p', { class: 'mini-label' }, 'Style'),
          chips({ label: `${p.name} style`, small: true, options: STYLES.map((s) => ({ value: s.id, text: s.text })), isOn: (v) => e.style === v, onToggle: (v) => { e.style = e.style === v ? '' : v; } }),
          h('p', { class: 'mini-label' }, 'Warfighting pillars'),
          h('div', { class: 'player-grid' }, WAR_PILLARS.map((w) => rating(w.label, () => e.pillars[w.id], (v) => { e.pillars[w.id] = v; }))),
        );
      }),
    );
  } else if (!big) {
    nodes.push(h('p', { class: 'note' }, 'The chess set and escalation ladder are for conflicts between states. They appear when this game’s scale is Geopolitical.'));
  }
  return nodes;
}

// ---------- Station 4: behind the cave ----------

function station4(board) {
  const cv = board.cave;
  const co = cv.coordination;
  return [
    h('h3', { class: 'q' }, 'Surface and underneath'),
    field({ label: 'The explanation everyone gives', get: () => cv.surface, set: (v) => { cv.surface = v; }, multiline: true }),
    field({ label: 'What it might be a projection of', get: () => cv.underneath, set: (v) => { cv.underneath = v; }, multiline: true }),

    h('h3', { class: 'q' }, 'The coordination test'),
    h('p', { class: 'hint q-hint' }, 'If you suspect hidden coordination, rate how well each of its three legs holds up. Skip this if nothing points to coordination.'),
    h('div', { class: 'player-grid three' },
      rating('Secrecy', () => co.secrecy, (v) => { co.secrecy = v; }, 'Could the people involved stay quiet?'),
      rating('Trust', () => co.trust, (v) => { co.trust = v; }, 'Do they have reason to trust each other?'),
      rating('Shared script', () => co.script, (v) => { co.script = v; }, 'Is there a story they would all follow?'),
    ),
    liveRegion('p', { class: 'tally' }, () => {
      const lim = coordinationLimit(co);
      if (!lim) return h('span', { class: 'hint' }, 'Rate all three legs to see the limit.');
      return [`The claim is capped at `, h('strong', {}, `${lim.value} of 5`), `: its weakest leg is ${lim.leg === 'script' ? 'the shared script' : lim.leg}.`];
    }),
    field({ label: 'Evidence you have actually seen', get: () => co.evidence, set: (v) => { co.evidence = v; }, multiline: true }),

    h('h3', { class: 'q' }, 'Three vectors'),
    h('p', { class: 'hint q-hint' }, 'Name the outcome you are testing, then reason towards it from three independent directions. Do they agree?'),
    field({ label: 'The outcome being tested', get: () => cv.outcome, set: (v) => { cv.outcome = v; }, placeholder: 'e.g. Athens loses its empire within a generation' }),
    h('ol', { class: 'vectors' }, cv.vectors.map((v, i) => h('li', { class: 'vector-card' },
      field({ label: `Vector ${i + 1}`, get: () => v.label, set: (x) => { v.label = x.trim() ? x : vectorLabels(board.scale)[i]; }, max: 60 }),
      field({ label: 'Reasoning', get: () => v.reasoning, set: (x) => { v.reasoning = x; }, multiline: true }),
      chips({ label: `Does vector ${i + 1} point to the outcome?`, small: true, options: [{ value: 'yes', text: 'Points to it' }, { value: 'no', text: 'Points elsewhere' }], isOn: (x) => v.agrees === x, onToggle: (x) => { v.agrees = v.agrees === x ? '' : x; } }),
    ))),
    liveRegion('div', { class: 'vectors-wrap' }, () => vectorsView(board)),
  ];
}

// ---------- Station 5: predict ----------

function predictionCard(board, p) {
  return h('li', { class: 'pred-card' },
    h('div', { class: 'pred-head' },
      liveRegion('span', { class: 'pred-badge' }, () => statusBadge(p)),
      h('button', { type: 'button', class: 'del-btn', 'aria-label': 'Remove this prediction', onclick: () => { board.predictions = board.predictions.filter((x) => x !== p); changed(); renderView(); $('#add-pred')?.focus(); } }, '×'),
    ),
    field({ label: 'Prediction', get: () => p.text, set: (v) => { p.text = v; }, multiline: true, focusKey: `pred-${p.id}`, placeholder: 'Specific enough that someone else could check it' }),
    h('div', { class: 'two-col' },
      field({ label: 'By when', get: () => p.by, set: (v) => { p.by = v; }, placeholder: 'e.g. End of next term', max: 60 }),
      h('div', {}, h('p', { class: 'mini-label' }, 'Confidence'),
        chips({ label: 'Confidence', small: true, options: CONFIDENCE.map((c) => ({ value: c.id, text: c.text })), isOn: (v) => p.confidence === v, onToggle: (v) => { p.confidence = p.confidence === v ? '' : v; } })),
    ),
    field({ label: 'What would prove it wrong?', hint: 'Observable events, one per line. Without one, it stays a draft.', get: () => p.falsifiers, set: (v) => { p.falsifiers = v; }, multiline: true }),
    h('p', { class: 'mini-label' }, 'Status'),
    chips({ label: 'Status', small: true, options: PRED_STATUS.map((s) => ({ value: s.id, text: s.text })), isOn: (v) => p.status === v, onToggle: (v) => { p.status = v; } }),
    liveRegion('div', {}, () => p.status === 'broken' && h('p', { class: 'note' },
      'Good: a broken prediction is the most useful thing on the board. Which station got it wrong? Rebuild: ',
      STATIONS.slice(0, 4).map((st, i) => [i ? ' · ' : '', h('a', { href: `#step-${st.n}` }, st.title)]))),
    field({ label: 'What happened (optional)', get: () => p.note, set: (v) => { p.note = v; }, multiline: true }),
  );
}

function station5(board) {
  const draftBox = h('div', { class: 'draft-box' });
  return [
    h('h3', { class: 'q' }, 'The skeleton'),
    field({ label: 'The structure you think drives this game, in a few sentences', get: () => board.skeleton, set: (v) => { board.skeleton = v; }, multiline: true, rows: 4, max: 1500, focusKey: 'skeleton' }),
    h('button', {
      type: 'button',
      class: 'link-btn',
      onclick: () => {
        const text = skeletonDraft(board);
        draftBox.replaceChildren(text
          ? h('div', { class: 'settle' },
            h('p', { class: 'script' }, text),
            h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn', onclick: () => { board.skeleton = text; changed(); renderView(); $('[data-focus="skeleton"]')?.focus(); } }, board.skeleton.trim() ? 'Replace mine with this' : 'Use this draft'))
          : h('p', { class: 'hint' }, 'Fill in a few stations first; the draft is built from them.'));
      },
    }, 'Show a draft built from my board'),
    draftBox,

    h('h3', { class: 'q' }, 'Predictions'),
    h('p', { class: 'hint q-hint' }, 'Specific, dated, with a falsifier. Broken ones stay on the board. They are how the model gets better.'),
    h('ul', { class: 'preds' }, board.predictions.map((p) => predictionCard(board, p))),
    h('button', {
      type: 'button',
      class: 'ctrl ctrl-ghost text-btn add-btn',
      id: 'add-pred',
      onclick: () => { const p = emptyPrediction(); board.predictions.push(p); changed(); renderView(); $(`[data-focus="pred-${p.id}"]`)?.focus(); },
    }, '+ Add a prediction'),
  ];
}

const STATION_BODIES = [station1, station2, station3, station4, station5];

function renderStation(n) {
  const board = active();
  const st = STATIONS[n - 1];
  return [
    ...stationHeader(st, board),
    h('div', { class: 'step-body' }, STATION_BODIES[n - 1](board)),
    nudgeBox(n, board),
    lensBox(st, board),
    exampleBox(n, board),
    stationNav(n),
  ];
}

// ---------- Read-only pieces (board view, examples, previews) ----------

function ladderView(board) {
  const players = ladder(board.players);
  if (!players.length) return null;
  return h('ol', { class: 'ladder' }, players.map((p) => h('li', { class: 'ladder-row' },
    h('span', { class: 'ladder-name' }, p.name.trim() || 'Unnamed player'),
    h('span', { class: 'bars', 'aria-hidden': 'true' },
      h('span', { class: 'bar bar-lev', style: `width:${p.leverage * 20}%` }),
      h('span', { class: 'bar bar-size', style: `width:${p.size * 20}%` }),
    ),
    h('span', { class: 'ladder-nums' }, `Leverage ${p.leverage || '–'} · size ${p.size || '–'}`),
    p.levers.length > 0 && h('span', { class: 'ladder-levers' }, p.levers.map((id) => LEVERS.find((l) => l.id === id)?.text).filter(Boolean).join(' · ')),
  )));
}

function incentiveGrid(board) {
  const players = ladder(board.players).filter((p) => p.real.length || filled(p.realCustom) || filled(p.stated));
  if (!players.length) return null;
  const used = INCENTIVES.filter((i) => players.some((p) => p.real.includes(i.id)));
  const cand = new Set(convergenceCandidates(board.players).map((c) => c.id));
  return h('div', { class: 'table-wrap' }, h('table', { class: 'grid' },
    h('caption', { class: 'sr-only' }, 'Real incentives by player. Highlighted columns are shared by the strongest players.'),
    h('thead', {}, h('tr', {},
      h('th', { scope: 'col' }, 'Player'),
      h('th', { scope: 'col' }, 'Stated prize'),
      used.map((i) => h('th', { scope: 'col', class: cand.has(i.id) ? 'cand' : '' }, i.text)),
    )),
    h('tbody', {}, players.map((p) => h('tr', {},
      h('th', { scope: 'row' }, p.name.trim() || 'Unnamed'),
      h('td', { class: 'stated' }, [p.stated, filled(p.realCustom) ? ` (really: ${p.realCustom})` : ''].join('')),
      used.map((i) => h('td', { class: `${cand.has(i.id) ? 'cand' : ''} mark` }, p.real.includes(i.id) ? h('span', { 'aria-label': 'yes' }, '●') : h('span', { 'aria-label': 'no' }, ''))),
    ))),
  ));
}

function ringsView(board) {
  const placed = board.players.filter((p) => p.ring >= 0);
  return [
    ringsSVG(board.rings, board.players),
    h('ul', { class: 'ring-legend' },
      board.rings.map((label, i) => {
        const here = placed.filter((p) => p.ring === i);
        return here.length > 0 && h('li', {}, h('strong', {}, label), ': ', here.map((p) => p.name.trim() || 'Unnamed').join(', '));
      }),
      placed.length === 0 && h('li', { class: 'hint' }, 'Nobody placed yet.'),
    ),
  ];
}

const FACTOR = { mass: 'Mass', energy: 'Energy', coordination: 'Coordination' };

function gaugeBlock(v) {
  const value = vitality(v);
  const lever = vitalityLever(v);
  return [
    gaugeSVG(value),
    h('p', { class: 'gauge-text' }, value == null ? 'Rate all three to see vitality.' : `Vitality ${value} of 100.`),
    lever && lever.gain > 0 && h('p', { class: 'hint' }, `+1 ${FACTOR[lever.key].toLowerCase()} would add the most (+${lever.gain}).`),
  ];
}

function vectorsView(board) {
  const r = vectorReading(board.cave.vectors);
  return [
    vectorsSVG(board.cave.vectors),
    h('p', { class: 'reading' },
      r.filled === 0 ? 'No vectors yet.' : [
        `${r.agree} of 3 vectors point to `,
        filled(board.cave.outcome) ? h('em', {}, board.cave.outcome.trim().replace(/[.!?]+$/, '')) : 'the outcome',
        '. That makes it ', h('strong', {}, r.label), '.',
      ]),
  ];
}

function statusBadge(p) {
  if (isDraft(p)) return h('span', { class: 'badge badge-draft' }, 'Draft');
  const s = PRED_STATUS.find((x) => x.id === p.status);
  return h('span', { class: `badge badge-${p.status}` }, s.text);
}

// ---------- The five zones of the board ----------

function zoneShell(n, readOnly, ...content) {
  const st = STATIONS[n - 1];
  return h('section', { class: 'zone', 'aria-labelledby': `zone-${n}` },
    h('div', { class: 'zone-head' },
      h('h3', { class: 'zone-title', id: `zone-${n}` }, h('span', { class: 'zone-num' }, String(n)), st.title),
      !readOnly && h('a', { class: 'edit-link', href: `#step-${n}` }, 'Edit'),
    ),
    content.flat(Infinity).filter(Boolean),
  );
}

function zone1(b, { readOnly = false } = {}) {
  const hasPlayers = b.players.length > 0;
  const verdict = VERDICTS.find((v) => v.id === b.rules.verdict);
  const tally = casinoTally(b.rules);
  return [zoneShell(1, readOnly,
    h('p', { class: 'group-title' }, 'Leverage ladder'),
    hasPlayers ? ladderView(b) : (!readOnly && notYet(1, 'Who is playing, and who really has leverage?')),
    h('p', { class: 'group-title' }, 'Rules'),
    verdict || tally.count
      ? h('p', {}, verdict ? ['Verdict: ', h('strong', {}, verdict.text)] : 'No verdict yet', `, with ${tally.count} of ${tally.of} casino signs: `,
        b.rules.signs.map((id) => CASINO_SIGNS.find((c) => c.id === id)?.text.toLowerCase()).join('; ') || 'none', '.')
      : (!readOnly && notYet(1, 'Is the game rigged?')),
    filled(b.rules.nextGame) && h('p', {}, 'The game next door: ', b.rules.nextGame),
    incentiveGrid(b) && [h('p', { class: 'group-title' }, 'Incentives'), incentiveGrid(b)],
    h('p', { class: 'group-title' }, 'Convergence point'),
    filled(b.convergence.text) ? h('blockquote', { class: 'convergence' }, b.convergence.text) : (!readOnly && notYet(1, 'Where do the strongest players’ interests line up?')),
    b.convergence.strategies.some((s) => filled(s.text)) && h('ul', { class: 'strat-list' }, b.convergence.strategies.filter((s) => filled(s.text)).map((s) => h('li', { 'data-serves': s.serves },
      h('span', { class: 'serve-mark' }, s.serves === 'yes' ? 'Serves it' : s.serves === 'no' ? 'Fights it' : 'Untested'), ' ', s.text))),
  )];
}

function zone2(b, { readOnly = false } = {}) {
  const big = isBig(b);
  const anyPillar = PILLARS.some((p) => filled(b.pillars[p.id].now) || filled(b.pillars[p.id].shift));
  const arrow = { up: '↑', steady: '→', down: '↓' };
  return [zoneShell(2, readOnly,
    h('p', { class: 'group-title' }, 'Pillars'),
    anyPillar
      ? h('div', { class: 'pillar-strip' }, PILLARS.map((p) => {
        const v = b.pillars[p.id];
        return h('div', { class: 'pillar-mini' },
          h('p', { class: 'pillar-name' }, big ? p.label : p.small, v.dir && h('span', { class: 'dir', 'aria-label': DIRECTIONS.find((d) => d.id === v.dir).text.slice(2) }, ` ${arrow[v.dir]}`)),
          h('p', {}, v.now || '–'),
          filled(v.shift) && h('p', { class: 'hint' }, `→ ${v.shift}`),
        );
      }))
      : (!readOnly && notYet(2, 'What does the society around this game look like?')),
    h('p', { class: 'group-title' }, 'Nested games'),
    b.players.some((p) => p.ring >= 0) ? h('div', { class: 'rings-wrap' }, ringsView(b)) : (!readOnly && notYet(2, 'Which game is closest to each player?')),
    filled(b.proximity) && h('p', { class: 'note' }, b.proximity),
  )];
}

function zone3(b, { readOnly = false } = {}) {
  const panels = panelsFor(b.scale);
  const scored = ladder(b.players).filter((p) => vitality(b.vitality[p.id]) != null);
  const c = b.contrast;
  const contrastFilled = c.incumbentId || c.underdogId;
  const sideRow = (label, v) => h('li', {}, h('span', {}, label), h('span', { class: 'mini-bar', 'aria-hidden': 'true' }, h('span', { style: `width:${v * 20}%` })), h('span', { class: 'mini-num' }, v ? `${v}/5` : '–'));
  const nodes = [
    h('p', { class: 'group-title' }, 'Vitality'),
    scored.length
      ? h('ul', { class: 'gauges' }, scored.map((p) => h('li', {}, h('p', { class: 'gauge-name' }, p.name.trim() || 'Unnamed'), gaugeBlock(b.vitality[p.id]))))
      : (!readOnly && notYet(3, 'Who has mass, energy and coordination?')),
    scored.length > 0 && h('p', { class: 'formula' }, 'Vitality = (M¹ × E² × C⁴)^(1/7), shown out of 100. A lens, not a forecast.'),
  ];
  if (contrastFilled) {
    nodes.push(
      h('p', { class: 'group-title' }, 'Incumbent and underdog'),
      h('div', { class: 'two-col' },
        h('div', { class: 'side' }, h('p', { class: 'side-name' }, playerName(b, c.incumbentId) || 'Incumbent'),
          h('ul', { class: 'side-list' }, sideRow('Mass', c.incumbent.mass), sideRow('Organisation', c.incumbent.organisation), sideRow('Depth', c.incumbent.depth))),
        h('div', { class: 'side' }, h('p', { class: 'side-name' }, playerName(b, c.underdogId) || 'Underdog'),
          h('ul', { class: 'side-list' }, sideRow('Energy', c.underdog.energy), sideRow('Openness', c.underdog.openness), sideRow('Cohesion', c.underdog.cohesion))),
      ),
      Object.values(c.decay).some(filled) && h('dl', { class: 'promise' },
        filled(c.decay.inequality) && [h('dt', {}, 'Inequality'), h('dd', {}, c.decay.inequality)],
        filled(c.decay.overproduction) && [h('dt', {}, 'Elite overproduction'), h('dd', {}, c.decay.overproduction)],
        filled(c.decay.hubris) && [h('dt', {}, 'Hubris'), h('dd', {}, c.decay.hubris)],
      ),
    );
  }
  if (panels.chess) {
    const sets = ladder(b.players).filter((p) => b.chess[p.id] && Object.values(b.chess[p.id]).some(filled));
    if (sets.length) {
      nodes.push(h('p', { class: 'group-title' }, 'Chess sets'), h('div', { class: 'chess-grid' }, sets.map((p) => h('div', { class: 'chess-card' },
        h('p', { class: 'side-name' }, p.name.trim() || 'Unnamed'),
        h('dl', { class: 'pieces' }, PIECES.filter((pc) => filled(b.chess[p.id][pc.id])).map((pc) => [
          h('dt', { title: pc.label }, h('span', { 'aria-hidden': 'true' }, pc.glyph), h('span', { class: 'sr-only' }, pc.label)),
          h('dd', {}, h('span', { class: 'piece-name' }, pc.label), ' ', b.chess[p.id][pc.id]),
        ])),
      ))));
    }
  }
  if (panels.escalation) {
    const sides = ladder(b.players).filter((p) => b.escalation[p.id] && (b.escalation[p.id].now >= 0 || b.escalation[p.id].strongest >= 0));
    if (sides.length) {
      nodes.push(
        h('p', { class: 'group-title' }, 'Escalation ladder'),
        h('div', { class: 'table-wrap' }, h('table', { class: 'grid esc' },
          h('caption', { class: 'sr-only' }, 'Escalation by side: where each is fighting now and where it is strongest.'),
          h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Rung'), sides.map((p) => h('th', { scope: 'col' }, p.name.trim() || 'Unnamed')))),
          h('tbody', {}, RUNGS.map((r) => h('tr', {},
            h('th', { scope: 'row' }, r.label),
            sides.map((p) => {
              const e = b.escalation[p.id];
              const marks = [e.now === r.id && 'Now', e.strongest === r.id && 'Strongest'].filter(Boolean);
              return h('td', { class: marks.length ? 'on' : '' }, marks.join(' · '));
            }),
          ))),
          h('tfoot', {},
            h('tr', {}, h('th', { scope: 'row' }, 'Style'), sides.map((p) => h('td', {}, STYLES.find((s) => s.id === b.escalation[p.id].style)?.text || '–'))),
            h('tr', {}, h('th', { scope: 'row' }, 'Econ · Org · Logistics'), sides.map((p) => {
              const w = b.escalation[p.id].pillars;
              return h('td', {}, [w.economics, w.organisation, w.logistics].map((x) => x || '–').join(' · '));
            })),
          ),
        )),
      );
    }
  }
  return [zoneShell(3, readOnly, nodes)];
}

function zone4(b, { readOnly = false } = {}) {
  const cv = b.cave;
  const lim = coordinationLimit(cv.coordination);
  const any = filled(cv.surface) || filled(cv.underneath) || lim || cv.vectors.some((v) => filled(v.reasoning));
  return [zoneShell(4, readOnly,
    !any && !readOnly && notYet(4, 'What might the official story be hiding, and do three vectors agree?'),
    (filled(cv.surface) || filled(cv.underneath)) && h('div', { class: 'two-col cave' },
      h('div', {}, h('p', { class: 'group-title' }, 'On the wall'), h('p', {}, cv.surface || '–')),
      h('div', {}, h('p', { class: 'group-title' }, 'Casting the shadow'), h('p', {}, cv.underneath || '–')),
    ),
    lim && h('p', {}, 'Coordination claim capped at ', h('strong', {}, `${lim.value} of 5`), ` by its weakest leg (${lim.leg === 'script' ? 'shared script' : lim.leg}).`,
      filled(cv.coordination.evidence) ? ` Evidence: ${cv.coordination.evidence}` : ''),
    cv.vectors.some((v) => filled(v.reasoning)) && [
      h('p', { class: 'group-title' }, 'Vector convergence'),
      h('div', { class: 'vectors-wrap' }, vectorsView(b)),
      h('ol', { class: 'vec-legend' }, cv.vectors.map((v) => h('li', {},
        h('strong', {}, v.label), v.agrees ? ` (${v.agrees === 'yes' ? 'points to it' : 'points elsewhere'})` : '', filled(v.reasoning) ? `: ${v.reasoning}` : ': –'))),
    ],
  )];
}

function zone5(b, { readOnly = false } = {}) {
  const preds = b.predictions.filter((p) => filled(p.text));
  return [zoneShell(5, readOnly,
    h('p', { class: 'group-title' }, 'Skeleton'),
    filled(b.skeleton) ? h('p', { class: 'script' }, b.skeleton) : (!readOnly && notYet(5, 'What structure drives this game?')),
    h('p', { class: 'group-title' }, `Predictions${preds.length ? ` · ${preds.length}` : ''}`),
    preds.length
      ? h('ul', { class: 'pred-list' }, preds.map((p) => h('li', { 'data-status': p.status },
        h('div', { class: 'pred-line' }, statusBadge(p), h('span', { class: 'pred-text' }, p.text)),
        h('p', { class: 'hint' }, [p.by && `By ${p.by}`, p.confidence && `${CONFIDENCE.find((c) => c.id === p.confidence).text} confidence`].filter(Boolean).join(' · ')),
        filled(p.falsifiers) && h('p', { class: 'falsifier' }, 'Wrong if: ', p.falsifiers.split('\n').filter(filled).join('; ')),
        filled(p.note) && h('p', { class: 'hint' }, p.note),
      )))
      : (!readOnly && notYet(5, 'What do you predict, and what would prove you wrong?')),
  )];
}

const ZONES = [zone1, zone2, zone3, zone4, zone5];

function lensNotes(b) {
  const all = STATIONS.flatMap((st) => st.lenses.map((l) => ({ ...l, n: st.n })));
  const used = all.filter((l) => filled(b.lenses[l.id]));
  if (!used.length) return null;
  return h('section', { class: 'zone lens-notes' },
    h('h3', { class: 'zone-title' }, 'Lens notes'),
    h('ul', { class: 'plain-list' }, used.map((l) => h('li', {}, h('strong', {}, l.title), ` (station ${l.n}): `, b.lenses[l.id]))),
  );
}

// ---------- Board view ----------

function scaleLabel(id) {
  return SCALES.find((s) => s.id === id)?.label || id;
}

function renderBoard() {
  const b = active();
  const done = stationStatus(b).filter(Boolean).length;
  return [
    h('p', { class: 'eyebrow' }, `The board · ${scaleLabel(b.scale)} · ${done} of ${STATION_COUNT} stations filled in`),
    h('h2', { class: 'view-title', tabindex: '-1' }, b.title),
    h('p', { class: 'why' }, 'Your whole game on one screen, read top to bottom. This is the framework’s lens on it, not established fact.'),
    h('div', { class: 'zones' }, ZONES.map((z) => z(b))),
    lensNotes(b),
    h('div', { class: 'card-actions' },
      h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: '#step-1' }, 'Edit the stations'),
      h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn nav-btn', onclick: () => downloadBoard(b) }, 'Export'),
      h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn nav-btn', onclick: () => window.print() }, 'Print'),
      h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn nav-btn danger', onclick: () => askDelete(b) }, 'Delete this game'),
    ),
  ];
}

function renderExample(id) {
  const ex = exampleById(id);
  return [
    h('p', { class: 'eyebrow' }, `Worked example · ${scaleLabel(ex.scale)}`),
    h('h2', { class: 'view-title', tabindex: '-1' }, ex.title),
    h('p', { class: 'why' }, ex.blurb),
    h('div', { class: 'card-actions top' },
      h('button', { type: 'button', class: 'ctrl ctrl-primary text-btn nav-btn', onclick: () => copyExample(ex) }, 'Copy to my games'),
      h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: '#list' }, '← All games'),
    ),
    h('div', { class: 'zones' }, ZONES.map((z) => z(ex, { readOnly: true }))),
    lensNotes(ex),
  ];
}

// ---------- List view ----------

function renderList() {
  let newTitle = '';
  let newScale = 'everyday';
  const titleId = uid();
  const titleInput = h('input', { id: titleId, class: 'input', type: 'text', maxlength: '80', placeholder: 'e.g. My team at work', autocomplete: 'off' });
  titleInput.addEventListener('input', () => { newTitle = titleInput.value; });
  const form = h('form', { class: 'new-form' },
    h('div', { class: 'field' }, h('label', { for: titleId }, 'What game are you looking at?'), titleInput),
    h('p', { class: 'mini-label' }, 'How big is it?'),
    (() => {
      const group = h('div', { class: 'chips', role: 'group', 'aria-label': 'Scale' });
      const paint = () => group.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.value === newScale)));
      for (const sc of SCALES) {
        group.append(h('button', { type: 'button', class: 'chip scale-chip', 'data-value': sc.id, onclick: () => { newScale = sc.id; paint(); } },
          h('strong', {}, sc.label), h('span', {}, sc.hint)));
      }
      paint();
      return group;
    })(),
    h('button', { type: 'submit', class: 'ctrl ctrl-primary text-btn' }, 'Start the board'),
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!newTitle.trim()) { titleInput.focus(); return; }
    const b = emptyBoard(newTitle, newScale);
    state.boards.unshift(b);
    state.activeId = b.id;
    persist();
    location.hash = '#step-1';
  });

  const fileId = uid();
  const file = h('input', { id: fileId, type: 'file', accept: 'application/json,.json', class: 'sr-only' });
  file.addEventListener('change', () => {
    const f = file.files?.[0];
    if (!f) return;
    f.text().then((text) => {
      const b = importBoard(text);
      if (!b) { showToast('That file isn’t a Game Theory board.'); return; }
      state.boards.unshift(b);
      state.activeId = b.id;
      persist();
      showToast(`Imported “${b.title}”.`);
      location.hash = '#board';
    });
    file.value = '';
  });

  return [
    h('p', { class: 'eyebrow' }, 'Game Theory'),
    h('h2', { class: 'view-title', tabindex: '-1' }, 'Your games'),
    h('p', { class: 'why' }, 'Each game gets its own board. Work through five stations, and the board fills in as you go.'),
    state.boards.length
      ? h('ul', { class: 'game-list' }, state.boards.map((b) => {
        const done = stationStatus(b).filter(Boolean).length;
        return h('li', { class: 'game-row' },
          h('div', { class: 'game-info' },
            h('p', { class: 'game-title' }, b.title),
            h('p', { class: 'hint' }, `${scaleLabel(b.scale)} · ${done} of ${STATION_COUNT} stations · ${b.players.length} player${b.players.length === 1 ? '' : 's'} · updated ${new Date(b.updatedAt).toLocaleDateString()}`),
          ),
          h('div', { class: 'game-actions' },
            h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn', onclick: () => openBoard(b, done ? 'board' : 'step-1') }, 'Open'),
            h('button', { type: 'button', class: 'del-btn', 'aria-label': `Delete ${b.title}`, onclick: () => askDelete(b) }, '×'),
          ),
        );
      }))
      : h('p', { class: 'hint' }, 'No games yet. Start one below, or open a worked example first to see how the board reads.'),

    h('section', { class: 'card-section new-game' }, h('h3', { class: 'q' }, 'Start a new game'), form),

    h('section', { class: 'card-section' },
      h('h3', { class: 'q' }, 'Worked examples'),
      h('p', { class: 'hint q-hint' }, 'Three finished boards, from a classroom to a war. Read one through before you start, or copy it and change it.'),
      h('ul', { class: 'examples' }, EXAMPLES.map((ex) => h('li', { class: 'example-card' },
        h('p', { class: 'eyebrow' }, scaleLabel(ex.scale)),
        h('p', { class: 'game-title' }, ex.title),
        h('p', { class: 'hint' }, ex.blurb),
        h('div', { class: 'game-actions' },
          h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: `#example-${ex.id}` }, 'Read it'),
          h('button', { type: 'button', class: 'link-btn', onclick: () => copyExample(ex) }, 'Copy to my games'),
        ),
      ))),
    ),

    h('section', { class: 'card-section' },
      h('h3', { class: 'q' }, 'Import a board'),
      h('p', { class: 'hint q-hint' }, 'A file you exported from this tool earlier. It stays in this browser.'),
      file,
      h('label', { for: fileId, class: 'ctrl ctrl-ghost text-btn nav-btn file-label' }, 'Choose a file…'),
    ),
  ];
}

// ---------- Actions ----------

function openBoard(b, view) {
  state.activeId = b.id;
  persist();
  if (location.hash === `#${view}`) go(view);
  else location.hash = `#${view}`;
}

function copyExample(ex) {
  const b = copyBoard(ex);
  b.title = `${ex.title} (copy)`;
  state.boards.unshift(b);
  state.activeId = b.id;
  persist();
  showToast('Copied to your games. Change anything you like.');
  location.hash = '#board';
}

function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'board';
}

function downloadBoard(b) {
  const blob = new Blob([JSON.stringify(exportBoard(b), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: `game-theory-${slug(b.title)}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Exported. The file is in your downloads.');
}

let pendingDelete = null;

function askDelete(b) {
  pendingDelete = b.id;
  $('#delete-text').textContent = `“${b.title}” and everything on its board will be removed from this browser. It can’t be undone. Export it first if you want a copy.`;
  openModal($('#delete-modal'));
}

function confirmDelete() {
  state.boards = state.boards.filter((b) => b.id !== pendingDelete);
  if (state.activeId === pendingDelete) state.activeId = state.boards[0]?.id || '';
  pendingDelete = null;
  persist();
  closeModal($('#delete-modal'));
  showToast('Deleted.');
  if (location.hash === '#list') go('list');
  else location.hash = '#list';
}

// ---------- Board bar (title + scale) ----------

function paintBoardbar() {
  const b = active();
  const show = b && (current === 'board' || current.startsWith('step-'));
  boardbarEl.hidden = !show;
  railNav.hidden = !show;
  if (!show) { boardbarEl.replaceChildren(); return; }
  const titleId = uid();
  const scaleId = uid();
  const title = h('input', { id: titleId, class: 'input title-input', type: 'text', maxlength: '80', autocomplete: 'off' });
  title.value = b.title;
  title.addEventListener('input', () => {
    b.title = title.value.trim() ? title.value : 'Untitled game';
    changed();
    const eyebrow = viewEl.querySelector('.eyebrow');
    if (eyebrow && current.startsWith('step-')) eyebrow.textContent = `Station ${current.slice(5)} of ${STATION_COUNT} · ${b.title}`;
    if (current === 'board') viewEl.querySelector('.view-title').textContent = b.title;
  });
  const scale = h('select', { id: scaleId, class: 'input' }, SCALES.map((s) => h('option', { value: s.id }, s.label)));
  scale.value = b.scale;
  scale.addEventListener('change', () => {
    const from = b.scale;
    const to = scale.value;
    // Swap default labels for the new scale's defaults; keep anything you wrote.
    b.rings = b.rings.map((label, i) => (label === RINGS[from][i] ? RINGS[to][i] : label));
    const oldVec = vectorLabels(from);
    const newVec = vectorLabels(to);
    b.cave.vectors.forEach((v, i) => { if (v.label === oldVec[i]) v.label = newVec[i]; });
    b.scale = to;
    changed();
    renderView();
    showToast(`Scale: ${scaleLabel(to)}. Nothing you entered was removed.`);
  });
  boardbarEl.replaceChildren(
    h('div', { class: 'field grow' }, h('label', { for: titleId }, 'Game'), title),
    h('div', { class: 'field' }, h('label', { for: scaleId }, 'Scale'), scale),
    h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn all-link', href: '#list' }, 'All games'),
  );
}

// ---------- Rail ----------

const RAIL = [
  ...STATIONS.map((s) => ({ view: `step-${s.n}`, num: String(s.n), text: s.title })),
  { view: 'board', num: '♟', text: 'The board' },
];

function paintRail() {
  railEl.replaceChildren(...RAIL.map((r, i) => h('li', {},
    h('a', { href: `#${r.view}`, class: 'rail-link', 'data-view': r.view },
      h('span', { class: 'rail-num', 'aria-hidden': 'true' }, r.num),
      h('span', { class: 'rail-text' }, r.text),
      i < STATION_COUNT && h('span', { class: 'sr-only rail-state' }),
    ),
  )));
  paintRailStatus();
}

function paintRailStatus() {
  const b = active();
  if (!b) return;
  const status = stationStatus(b);
  railEl.querySelectorAll('.rail-link').forEach((link, i) => {
    if (link.dataset.view === current) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
    if (i < STATION_COUNT) {
      link.classList.toggle('done', status[i]);
      link.querySelector('.rail-state').textContent = status[i] ? ' (filled in)' : '';
    }
  });
}

function centreRailOn(view) {
  const link = $(`.rail-link[data-view="${view}"]`);
  const rail = railEl.parentElement;
  if (!link || rail.scrollWidth <= rail.clientWidth) return;
  const li = link.parentElement;
  rail.scrollTo({ left: li.offsetLeft - (rail.clientWidth - li.offsetWidth) / 2, behavior: 'smooth' });
}

// ---------- Routing ----------

/** Redraw the current view in place (keeps scroll position). */
function renderView() {
  live = [];
  let nodes;
  const step = /^step-(\d)$/.exec(current);
  if (step) nodes = renderStation(Number(step[1]));
  else if (current === 'board') nodes = renderBoard();
  else if (current.startsWith('example-')) nodes = renderExample(current.slice(8));
  else nodes = renderList();
  viewEl.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
  viewEl.dataset.view = current;
  paintRailStatus();
}

/** Resolve a requested view to one that can be shown right now. */
function resolve(view) {
  if (!isView(view)) return 'list';
  if (view.startsWith('example-')) return exampleById(view.slice(8)) ? view : 'list';
  if ((view === 'board' || view.startsWith('step-')) && !active()) return 'list';
  return view;
}

function go(view, { focus = true } = {}) {
  current = resolve(view);
  if (location.hash.slice(1) !== current) history.replaceState(null, '', `#${current}`);
  state.lastView = current;
  persist();
  paintBoardbar();
  renderView();
  if (focus) {
    viewEl.querySelector('.view-title')?.focus({ preventScroll: true });
    const top = viewEl.getBoundingClientRect().top + window.scrollY - 16;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  }
  centreRailOn(current);
}

// ---------- Wiring ----------

function init() {
  initTheme();
  state = normaliseState(load(STORAGE_KEY, null));
  paintRail();
  go(location.hash.slice(1) || state.lastView, { focus: false });

  window.addEventListener('hashchange', () => {
    const view = location.hash.slice(1);
    if (view !== current) go(view);
  });

  const deleteModal = $('#delete-modal');
  const themeModal = $('#theme-modal');
  bindModals([deleteModal, themeModal]);
  $('#delete-confirm').addEventListener('click', confirmDelete);
  mountThemePicker($('#theme-grid'));
  $('#theme-btn').addEventListener('click', () => openModal(themeModal));
}

init();
