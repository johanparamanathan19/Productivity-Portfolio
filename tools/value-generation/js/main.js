/**
 * Value Generation — view layer.
 *
 * Copy lives in steps.js and judgement in model.js; this file draws the
 * current view, writes every keystroke straight to storage, and routes by
 * URL hash (#step-1 … #step-7, #card) so the back button works.
 *
 * Text inputs never re-render the view (that would steal focus mid-word).
 * They update state in place and repaint only the "live" regions: the
 * chart, the summaries and the nudges, none of which contain inputs.
 */

import { initTheme, mountThemePicker } from '../../../assets/js/theme.js';
import { bindModals, openModal, closeModal } from '../../../assets/js/modal.js';
import { load, save } from '../../../assets/js/store.js';
import { showToast } from '../../../assets/js/toast.js';
import { h, filled } from '../../../assets/js/dom.js';
import { field as baseField, chips as baseChips, rating as baseRating } from '../../../assets/js/form.js';
import { createRail } from '../../../assets/js/rail.js';
import {
  STEPS, STEP_COUNT, EASE, CORNERS, FORMS, SHUFFLE, TRAPS, NEW_ANSWERS, GAMES,
  RANDOM_CATEGORIES, LEVELS, SOURCE,
} from './steps.js';
import {
  emptyState, normaliseState, isView, makeId, availability, corner, formsSummary,
  stepStatus, nudges, buildCard, lines,
} from './model.js';
import { valueChart } from './chart.js';

const STORAGE_KEY = 'valuegen.v1';

const $ = (selector) => document.querySelector(selector);
const viewEl = $('#view');

let state = emptyState();
let current = 'step-1';
/** Repaint functions for the live regions of the current view. */
let live = [];

// ---------- Persistence ----------

function persist() {
  save(STORAGE_KEY, state);
}

/** Save, then repaint previews, nudges and the rail ticks. */
function changed() {
  persist();
  live.forEach((paint) => paint());
  paintRailStatus();
}

// ---------- Builders bound to this tool ----------

const field = (o) => baseField({ ...o, onChange: changed });
const chips = (o) => baseChips({ ...o, onChange: changed });
const rating = (o) => baseRating({ ...o, onChange: changed });

/** A region that repaints itself whenever anything changes. */
function liveRegion(tag, attrs, paint) {
  const node = h(tag, attrs);
  const run = () => node.replaceChildren(...[paint()].flat(Infinity).filter(Boolean));
  live.push(run);
  run();
  return node;
}

/** A single-choice chip group that clears when the chosen chip is pressed again. */
function choice(label, options, get, set, small = true) {
  return chips({ label, small, options, isOn: (v) => get() === v, onToggle: (v) => set(get() === v ? '' : v) });
}

const delBtn = (label, onclick) => h('button', { type: 'button', class: 'del-btn', 'aria-label': label, onclick }, '×');

/** Re-render the view, then move focus to whatever matches `selector`. */
function rerenderAndFocus(selector) {
  renderView();
  $(selector)?.focus();
}

const q = (text, hint) => [h('h3', { class: 'q' }, text), hint && h('p', { class: 'hint q-hint' }, hint)];

// ---------- Step 1: what you offer ----------

function step1(a) {
  return [
    field({ label: 'What do you sell?', hint: 'The product or service itself, as plainly as you can.', get: () => a.sell, set: (v) => { a.sell = v; }, placeholder: 'e.g. Weekly meal kits with recipes' }),
    field({
      label: 'What do people get from it?',
      hint: 'Not the features. What changes for them: what they feel, what they can now do, what they can say about themselves. Value can be practical, emotional, or a mix. What a jeweller’s name adds to a ring is as real as the stones.',
      get: () => a.get,
      set: (v) => { a.get = v; },
      multiline: true,
      rows: 4,
      placeholder: 'e.g. Weeknights without the “what’s for dinner” argument, and feeling like a decent cook',
    }),
    ...q('Where else could they get that?', 'Every other way a customer could get the same thing, including doing it themselves and doing nothing at all.'),
    h('ul', { class: 'rows' }, a.elsewhere.map((e) => h('li', { class: 'row-card' },
      h('div', { class: 'row-main' },
        field({ label: 'Where else', get: () => e.where, set: (v) => { e.where = v; }, focusKey: `else-${e.id}`, placeholder: 'e.g. A supermarket and a recipe app' }),
        delBtn('Remove this alternative', () => { a.elsewhere = a.elsewhere.filter((x) => x !== e); changed(); rerenderAndFocus('#add-else'); }),
      ),
      h('p', { class: 'mini-label' }, 'How easy is that for them?'),
      choice('How easy is that for them?', EASE.map((x) => ({ value: x.id, text: x.text })), () => e.ease, (v) => { e.ease = v; }),
    ))),
    h('button', {
      type: 'button', class: 'ctrl ctrl-ghost text-btn add-btn', id: 'add-else',
      onclick: () => { const e = { id: makeId('e'), where: '', ease: '' }; a.elsewhere.push(e); changed(); rerenderAndFocus(`[data-focus="else-${e.id}"]`); },
    }, '+ Add an alternative'),
    a.elsewhere.length === 0 && h('button', {
      type: 'button', class: 'link-btn',
      onclick: () => {
        a.elsewhere.push({ id: makeId('e'), where: 'They do it themselves', ease: '' }, { id: makeId('e'), where: 'They do nothing', ease: '' });
        changed();
        renderView();
      },
    }, 'Start with “do it themselves” and “do nothing”'),
    liveRegion('div', {}, () => {
      const av = availability(a.elsewhere);
      if (!av.count) return null;
      return h('p', { class: 'note' },
        av.reading === 'anywhere'
          ? 'Most of these are easy for them. If the honest answer is “almost anywhere”, hold that thought: it matters more than how good your thing is.'
          : av.reading === 'rare'
            ? 'Most of these are hard for them. That’s scarcity. Keep it in mind for step 2.'
            : `${av.easy} of ${av.count} are easy for them. Keep that in mind when you score scarcity in step 2.`);
    }),
  ];
}

// ---------- Step 2: where you sit ----------

function step2(a) {
  const dRating = rating({ label: 'Desirability', hint: 'How much people want it', get: () => a.desirability, set: (v) => { a.desirability = v; } });
  const sRating = rating({ label: 'Scarcity', hint: 'How hard it is to get elsewhere', get: () => a.scarcity, set: (v) => { a.scarcity = v; } });
  const pick = (d, s) => {
    a.desirability = d;
    a.scarcity = s;
    dRating.repaint();
    sRating.repaint();
    changed();
  };
  return [
    ...q('Score what you offer today, out of 5', 'Use your answers from step 1, and be harsh. People tend to overrate desirability and underrate scarcity. Water is more useful than gold, and that doesn’t make it more valuable.'),
    h('div', { class: 'two-col' }, dRating, sRating),
    h('div', { class: 'chart-wrap' },
      liveRegion('div', { class: 'chart-box' }, () => valueChart({ you: { d: a.desirability, s: a.scarcity }, competitors: a.competitors, onPick: pick })),
      liveRegion('div', { class: 'corner-box', 'aria-live': 'polite' }, () => cornerText(a)),
    ),
    h('p', { class: 'hint' }, 'Tip: click a square on the chart to place yourself there.'),
    ...q('Your two or three closest competitors', 'Score them the same way. They show on the chart with their initials.'),
    h('ul', { class: 'rows' }, a.competitors.map((c) => h('li', { class: 'row-card' },
      h('div', { class: 'row-main' },
        field({ label: 'Competitor', get: () => c.name, set: (v) => { c.name = v; }, focusKey: `comp-${c.id}`, max: 60, placeholder: 'e.g. Hello Dinner' }),
        delBtn('Remove this competitor', () => { a.competitors = a.competitors.filter((x) => x !== c); changed(); rerenderAndFocus('#add-comp'); }),
      ),
      h('div', { class: 'two-col' },
        rating({ label: 'Desirability', get: () => c.d, set: (v) => { c.d = v; } }),
        rating({ label: 'Scarcity', get: () => c.s, set: (v) => { c.s = v; } }),
      ),
    ))),
    a.competitors.length < 5 && h('button', {
      type: 'button', class: 'ctrl ctrl-ghost text-btn add-btn', id: 'add-comp',
      onclick: () => { const c = { id: makeId('c'), name: '', d: 0, s: 0 }; a.competitors.push(c); changed(); rerenderAndFocus(`[data-focus="comp-${c.id}"]`); },
    }, '+ Add a competitor'),
    field({ label: 'Which corner are you in, and what’s keeping you there?', get: () => a.keeping, set: (v) => { a.keeping = v; }, multiline: true, rows: 3 }),
  ];
}

function cornerText(a) {
  const c = corner(a.desirability, a.scarcity);
  if (!c) return h('p', { class: 'hint' }, 'Score both to see which corner you’re in.');
  return [
    h('p', { class: 'eyebrow' }, 'You’re in'),
    h('p', { class: `corner-name corner-${c}` }, CORNERS[c].label),
    h('p', { class: 'hint' }, CORNERS[c].text),
    h('p', { class: 'sr-only' }, `Desirability ${a.desirability} of 5, scarcity ${a.scarcity} of 5.`),
  ];
}

// ---------- Step 3: what kind of value ----------

function step3(a) {
  return [
    ...q('Score your business against the seven forms', 'Out of 5 for how strongly you deliver each one today. Then mark any you could build.'),
    ['relief', 'desire'].map((kind) => [
      h('p', { class: 'group-title' }, kind === 'relief' ? 'Relief: what people need' : 'Desire: what people want'),
      h('ul', { class: 'forms' }, FORMS.filter((f) => f.kind === kind).map((f) => {
        const v = a.forms[f.id];
        return h('li', { class: 'form-card' },
          h('div', { class: 'form-info' },
            h('h4', {}, f.label),
            h('p', {}, f.text, ' ', h('span', { class: 'hint' }, `E.g. ${f.example}.`)),
          ),
          rating({ label: 'Today', get: () => v.today, set: (x) => { v.today = x; } }),
          chips({ label: `Could you build ${f.label}?`, small: true, options: [{ value: 'could', text: 'Could build' }], isOn: () => v.could, onToggle: () => { v.could = !v.could; } }),
        );
      })),
    ]),
    liveRegion('div', { class: 'preview' }, () => formsPreview(a)),
    field({
      label: 'Which form is doing most of the work for you now?',
      get: () => a.workingNow,
      set: (v) => { a.workingNow = v; },
      multiline: true,
      focusKey: 'working-now',
    }),
    field({
      label: 'Which form is nobody in your category offering?',
      hint: 'Forms overlap. People join a gym class to get fit, but for many of them the belonging matters more.',
      get: () => a.nobody,
      set: (v) => { a.nobody = v; },
      multiline: true,
    }),
  ];
}

function formsPreview(a) {
  const fs = formsSummary(a.forms);
  if (!fs.rated) return h('p', { class: 'hint' }, 'Score a form and the totals show here.');
  return [
    h('p', { class: 'group-title' }, 'So far'),
    h('div', { class: 'kind-bars' },
      kindBar('Relief', fs.relief, fs.reliefMax),
      kindBar('Desire', fs.desire, fs.desireMax),
    ),
    fs.strongest.length > 0 && h('p', {}, 'Strongest today: ', h('strong', {}, fs.strongest.map((f) => f.label).join(', ')), '.'),
    fs.couldBuild.length > 0 && h('p', {}, 'Could build: ', fs.couldBuild.map((f) => f.label).join(', '), '.'),
  ];
}

function kindBar(label, value, max) {
  return h('div', { class: 'kind-bar' },
    h('span', { class: 'kind-label' }, label),
    h('span', { class: 'meter', 'aria-hidden': 'true' }, h('span', { style: `width:${Math.round((value / max) * 100)}%` })),
    h('span', { class: 'kind-num' }, `${value} of ${max}`),
  );
}

// ---------- Step 4: the shuffle ----------

function step4(a) {
  return [
    ...q('Map the shuffle in your category', 'Think about the last five years and the next two. One thing per line.'),
    h('div', { class: 'shuffle-grid' }, SHUFFLE.map((b) => h('div', { class: `shuffle-box${b.future ? ' is-future' : ''}` },
      field({ label: b.label, get: () => a.shuffle[b.id], set: (v) => { a.shuffle[b.id] = v; }, multiline: true, rows: 4, max: 800 }),
    ))),
    ...q('Look back at step 1. Which box is your value drifting towards?'),
    choice('Which box is your value drifting towards?', SHUFFLE.map((b) => ({ value: b.id, text: b.label })), () => a.drift, (v) => { a.drift = v; }),
    field({ label: 'Why do you think so?', get: () => a.driftNote, set: (v) => { a.driftNote = v; }, multiline: true }),
    field({
      label: 'What in the bottom two boxes could you get to first?',
      hint: 'Things becoming scarce, or becoming wanted, are a good place to look for new value.',
      get: () => a.first,
      set: (v) => { a.first = v; },
      multiline: true,
      rows: 3,
    }),
  ];
}

// ---------- Step 5: fake value ----------

function step5(a) {
  return [
    ...q('Check yourself against the five traps', 'Mark any you recognise, and note where it shows up in your business.'),
    h('ul', { class: 'traps' }, TRAPS.map((t) => {
      const v = a.traps[t.id];
      return h('li', { class: 'row-card trap-card' },
        h('div', { class: 'trap-head' },
          h('h4', {}, t.label),
          chips({ label: `Is “${t.label}” us?`, small: true, options: [{ value: 'on', text: 'That’s us' }], isOn: () => v.on, onToggle: () => { v.on = !v.on; } }),
        ),
        h('p', { class: 'hint' }, t.why),
        field({ label: 'Where it shows up', get: () => v.where, set: (x) => { v.where = x; } }),
      );
    })),
    ...q('Take your value back to first principles', a.get.trim() ? `Your value from step 1: “${a.get.trim()}”` : 'Use what people get, from step 1.'),
    field({ label: 'Is it desirable? Who says so?', get: () => a.desirableWho, set: (v) => { a.desirableWho = v; }, multiline: true }),
    field({ label: 'Is it scarce? Who says so?', get: () => a.scarceWho, set: (v) => { a.scarceWho = v; }, multiline: true }),
    h('p', { class: 'mini-label' }, 'Is it new?'),
    choice('Is it new?', NEW_ANSWERS.map((x) => ({ value: x.id, text: x.text })), () => a.isNew, (v) => { a.isNew = v; }, false),
    field({ label: 'New compared with what?', get: () => a.newWhy, set: (v) => { a.newWhy = v; }, multiline: true }),
    h('p', { class: 'note' }, 'If you keep bringing it back to desirability plus scarcity, you’re unlikely to fall into any of these traps.'),
  ];
}

// ---------- Step 6: three value games ----------

function step6(a) {
  const game = GAMES.find((g) => g.id === state.game) || GAMES[0];
  return [
    h('div', { class: 'game-tabs', role: 'group', 'aria-label': 'Games' }, GAMES.map((g, i) => h('button', {
      type: 'button',
      class: 'game-tab',
      'aria-pressed': String(g.id === game.id),
      onclick: () => { state.game = g.id; persist(); renderView(); $(`.game-tab[data-game="${g.id}"]`)?.focus(); },
      'data-game': g.id,
    }, h('span', { class: 'game-num' }, `Game ${i + 1}`), h('strong', {}, g.title), h('span', { class: 'hint' }, g.short)))),
    h('section', { class: 'game', 'aria-labelledby': 'game-title' },
      h('h3', { class: 'game-title', id: 'game-title' }, game.title),
      h('p', { class: 'why' }, game.why),
      GAME_BODIES[game.id](a),
    ),
  ];
}

function gameMixing(a) {
  const m = a.mixing;
  const used = () => new Set(m.randoms.map((r) => r.category.trim().toLowerCase()));
  const addRandom = (category) => {
    const r = { id: makeId('r'), category, offerings: '' };
    m.randoms.push(r);
    changed();
    rerenderAndFocus(`[data-focus="rand-${r.id}"]`);
  };
  return [
    ...q('1. List the generic value offerings of your category', 'Why people shop the category in the first place. For a car: it gets you from A to B.'),
    h('ol', { class: 'num-fields' }, m.generic.map((_, i) => h('li', {}, field({ label: `Offering ${i + 1}`, get: () => m.generic[i], set: (v) => { m.generic[i] = v; } })))),
    ...q('2. Pick two or three unrelated categories, and list theirs', 'Completely unrelated to yours, with no overlap with your own list.'),
    h('ul', { class: 'rows' }, m.randoms.map((r) => h('li', { class: 'row-card' },
      h('div', { class: 'row-main' },
        field({ label: 'Random category', get: () => r.category, set: (v) => { r.category = v; }, focusKey: `rand-${r.id}`, max: 60 }),
        delBtn('Remove this category', () => { m.randoms = m.randoms.filter((x) => x !== r); changed(); rerenderAndFocus('#add-random'); }),
      ),
      field({ label: 'Its generic value offerings', get: () => r.offerings, set: (v) => { r.offerings = v; }, multiline: true }),
    ))),
    h('div', { class: 'btn-row' },
      h('button', {
        type: 'button', class: 'ctrl ctrl-ghost text-btn', id: 'add-random',
        onclick: () => {
          const taken = used();
          const pool = RANDOM_CATEGORIES.filter((c) => !taken.has(c.toLowerCase()));
          addRandom(pool[Math.floor(Math.random() * pool.length)] || '');
        },
      }, '🎲 Draw a random category'),
      h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn', onclick: () => addRandom('') }, '+ Add my own'),
    ),
    ...q('3. Overlay them onto your category', 'Take each borrowed offering and imagine it in your world. It will look odd at first, maybe stupid. Pull on the thread a little more.'),
    h('ul', { class: 'rows' }, m.overlays.map((o) => h('li', { class: 'row-card' },
      h('div', { class: 'row-main' },
        h('div', { class: 'two-col grow' },
          field({ label: 'Their value offering', get: () => o.theirs, set: (v) => { o.theirs = v; }, focusKey: `over-${o.id}` }),
          field({ label: 'What it could look like in our category', get: () => o.ours, set: (v) => { o.ours = v; }, multiline: true }),
        ),
        delBtn('Remove this overlay', () => { m.overlays = m.overlays.filter((x) => x !== o); changed(); rerenderAndFocus('#add-overlay'); }),
      ),
    ))),
    h('button', {
      type: 'button', class: 'ctrl ctrl-ghost text-btn add-btn', id: 'add-overlay',
      onclick: () => { const o = { id: makeId('o'), theirs: '', ours: '' }; m.overlays.push(o); changed(); rerenderAndFocus(`[data-focus="over-${o.id}"]`); },
    }, '+ Add an overlay'),
    field({ label: 'The idea worth pulling on', get: () => m.idea, set: (v) => { m.idea = v; }, multiline: true, rows: 3 }),
  ];
}

function gameBeyond(a) {
  const b = a.beyond;
  return [
    ...q('1 and 2. The main value offerings of your category, then each one in the abstract', 'First, why people shop the category itself, not your brand. Then cut each one loose from the product. For oat milk, “lower emissions” is a much bigger idea than oat milk.'),
    h('ol', { class: 'pair-list' }, b.offerings.map((_, i) => h('li', { class: 'pair' },
      field({ label: `Category offering ${i + 1}`, get: () => b.offerings[i], set: (v) => { b.offerings[i] = v; } }),
      field({ label: 'In the abstract', get: () => b.abstract[i], set: (v) => { b.abstract[i] = v; } }),
    ))),
    field({ label: '3. Who doesn’t shop your category, but might want that?', hint: 'This is your new, out-of-category audience.', get: () => b.target, set: (v) => { b.target = v; }, multiline: true }),
    field({ label: '4. How could your brand signal that value, very visibly?', get: () => b.signal, set: (v) => { b.signal = v; }, multiline: true }),
    field({ label: '5. Which channel reaches them that the rest of your category isn’t using?', hint: 'The oat drink went through coffee shops, not supermarket aisles.', get: () => b.channel, set: (v) => { b.channel = v; }, multiline: true }),
  ];
}

function gameWeakness(a) {
  const w = a.weakness;
  const addFromList = () => {
    const have = new Set(w.rows.map((r) => r.weakness.trim().toLowerCase()));
    const fresh = lines(w.weaknesses).filter((x) => !have.has(x.toLowerCase()));
    if (!fresh.length) { showToast('Every weakness on your list already has a row.'); return; }
    for (const x of fresh) w.rows.push({ id: makeId('w'), weakness: x, unlock: '', who: '' });
    changed();
    renderView();
  };
  return [
    ...q('1. Your strengths and weaknesses, compared with the competition', 'One per line.'),
    h('div', { class: 'two-col' },
      field({ label: 'Strengths', get: () => w.strengths, set: (v) => { w.strengths = v; }, multiline: true, rows: 5, max: 800 }),
      field({ label: 'Weaknesses', get: () => w.weaknesses, set: (v) => { w.weaknesses = v; }, multiline: true, rows: 5, max: 800 }),
    ),
    ...q('2 and 3. What if you were even worse at them?', 'How might that actually be good for people? What could it unlock, and who would value it?'),
    h('ul', { class: 'rows' }, w.rows.map((r) => h('li', { class: 'row-card' },
      h('div', { class: 'row-main' },
        field({ label: 'Weakness', get: () => r.weakness, set: (v) => { r.weakness = v; }, focusKey: `weak-${r.id}` }),
        delBtn('Remove this row', () => { w.rows = w.rows.filter((x) => x !== r); changed(); rerenderAndFocus('#add-weak'); }),
      ),
      h('div', { class: 'two-col' },
        field({ label: 'If we were even worse at it, what could that unlock?', get: () => r.unlock, set: (v) => { r.unlock = v; }, multiline: true }),
        field({ label: 'Who would value that?', get: () => r.who, set: (v) => { r.who = v; }, multiline: true }),
      ),
    ))),
    h('div', { class: 'btn-row' },
      h('button', {
        type: 'button', class: 'ctrl ctrl-ghost text-btn', id: 'add-weak',
        onclick: () => { const r = { id: makeId('w'), weakness: '', unlock: '', who: '' }; w.rows.push(r); changed(); rerenderAndFocus(`[data-focus="weak-${r.id}"]`); },
      }, '+ Add a row'),
      lines(w.weaknesses).length > 0 && h('button', { type: 'button', class: 'link-btn', onclick: addFromList }, 'Add a row for each weakness on my list'),
    ),
    field({ label: '4. Name the new form of value that needs that weakness to work', get: () => w.newValue, set: (v) => { w.newValue = v; }, multiline: true, rows: 3 }),
  ];
}

const GAME_BODIES = { mixing: gameMixing, beyond: gameBeyond, weakness: gameWeakness };

// ---------- Step 7: the strategy hierarchy ----------

function step7(a) {
  return [
    ...q('Fill it in, top first', 'Each level only exists to serve the one above it.'),
    h('ol', { class: 'hierarchy' }, LEVELS.map((lv) => {
      const valueField = field({ label: lv.label, hint: lv.hint, get: () => a.hierarchy[lv.id], set: (v) => { a.hierarchy[lv.id] = v; }, multiline: true, rows: 3, focusKey: `level-${lv.id}` });
      return h('li', { class: `level level-${lv.id}` },
        valueField,
        lv.id === 'value' && filled(a.get) && !filled(a.hierarchy.value) && h('button', {
          type: 'button', class: 'link-btn',
          onclick: () => { a.hierarchy.value = a.get; changed(); rerenderAndFocus('[data-focus="level-value"]'); },
        }, 'Start from what people get (step 1)'),
      );
    })),
    ...q('What in your business isn’t aimed at this value?', 'Products, projects, departments, habits. List what you’d stop.'),
    h('ol', { class: 'num-fields' }, a.stop.map((_, i) => h('li', {},
      field({ label: `Stop ${i + 1}`, get: () => a.stop[i], set: (v) => { a.stop[i] = v; }, focusKey: `stop-${i}` }),
    ))),
    a.stop.length < 8 && h('button', {
      type: 'button', class: 'link-btn',
      onclick: () => { a.stop.push(''); changed(); rerenderAndFocus(`[data-focus="stop-${a.stop.length - 1}"]`); },
    }, '+ Add another'),
    h('p', { class: 'note' }, 'Then share it with your team, and put them through it too.'),
  ];
}

const STEP_BODIES = [step1, step2, step3, step4, step5, step6, step7];

// ---------- Step frame ----------

function nudgeBox(n) {
  return liveRegion('div', { class: 'nudges', 'aria-live': 'polite' }, () => {
    const list = nudges(state.answers)[n];
    if (!list.length) return null;
    return [h('p', { class: 'group-title' }, 'Be harsh'), h('ul', {}, list.map((t) => h('li', {}, t)))];
  });
}

const fromWorkbook = () => h('p', { class: 'from-book' }, 'From the workbook ', h('cite', {}, SOURCE.title), ` by ${SOURCE.author}, in our own words.`);

function stepNav(n) {
  const prev = n > 1
    ? h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: `#step-${n - 1}` }, '← Back')
    : h('span');
  const next = n < STEP_COUNT
    ? h('a', { class: 'ctrl ctrl-primary text-btn nav-btn', href: `#step-${n + 1}` }, 'Next step →')
    : h('a', { class: 'ctrl ctrl-primary text-btn nav-btn', href: '#card' }, 'See it on one page →');
  return h('div', { class: 'step-nav' }, prev, next);
}

function renderStep(n) {
  const step = STEPS[n - 1];
  return [
    h('p', { class: 'eyebrow' }, `Step ${n} of ${STEP_COUNT} · ${step.eyebrow}`),
    h('h2', { class: 'view-title', tabindex: '-1' }, step.title),
    h('p', { class: 'why' }, step.why),
    h('div', { class: 'step-body' }, STEP_BODIES[n - 1](state.answers)),
    nudgeBox(n),
    fromWorkbook(),
    stepNav(n),
  ];
}

// ---------- The one-page summary ----------

const notYet = (n, text = 'Not filled in yet.') => h('p', { class: 'not-yet' }, `${text} `, h('a', { href: `#step-${n}` }, `Go to step ${n}`));

function section(title, n, ...content) {
  const body = content.flat(Infinity).filter(Boolean);
  return h('section', { class: 'sum-section' },
    h('div', { class: 'sum-head' },
      h('h3', { class: 'group-title' }, title),
      h('a', { class: 'edit-link', href: `#step-${n}` }, 'Edit'),
    ),
    body.length ? body : notYet(n),
  );
}

const para = (label, text) => filled(text) && h('p', {}, h('span', { class: 'sum-label' }, label), ' ', text);

function renderCard() {
  const a = state.answers;
  const c = buildCard(a);
  const fs = c.forms;
  const games = [
    filled(a.mixing.idea) && ['Value mixing', a.mixing.idea],
    filled(a.beyond.target) && ['Beyond the market', [a.beyond.target, filled(a.beyond.signal) && ` Signal: ${a.beyond.signal}`, filled(a.beyond.channel) && ` Channel: ${a.beyond.channel}`].filter(Boolean).join('')],
    filled(a.weakness.newValue) && ['From a weakness', a.weakness.newValue],
  ].filter(Boolean);

  return [
    h('p', { class: 'eyebrow' }, `Your business on one page · ${c.complete} of ${STEP_COUNT} steps filled in`),
    h('h2', { class: 'view-title', tabindex: '-1' }, a.hierarchy.value.trim() || a.get.trim() || a.sell.trim() || 'Your business'),
    h('p', { class: 'why' }, 'Value is desirability plus scarcity. Here is where yours stands, and where more of it might come from.'),

    h('ol', { class: 'hierarchy summary' }, LEVELS.map((lv) => h('li', { class: `level level-${lv.id}` },
      h('p', { class: 'level-name' }, lv.label),
      filled(a.hierarchy[lv.id]) ? h('p', { class: 'level-text' }, a.hierarchy[lv.id]) : notYet(7),
    ))),

    h('div', { class: 'sum-grid' },
      section('What you offer', 1,
        para('Sell:', a.sell),
        para('People get:', a.get),
        c.availability.count > 0 && h('p', { class: 'hint' }, `${c.availability.count} alternative${c.availability.count === 1 ? '' : 's'}, ${c.availability.easy} easy to reach${c.availability.reading === 'anywhere' ? ': close to “almost anywhere”.' : '.'}`),
      ),
      section('Where you sit', 2,
        c.corner && [
          h('div', { class: 'chart-box small' }, valueChart({ you: { d: a.desirability, s: a.scarcity }, competitors: a.competitors })),
          h('p', {}, h('strong', { class: `corner-name corner-${c.corner}` }, CORNERS[c.corner].label), ` · desirability ${a.desirability}, scarcity ${a.scarcity}`),
          a.competitors.filter((x) => x.d && x.s && filled(x.name)).length > 0 && h('p', { class: 'hint' },
            a.competitors.filter((x) => x.d && x.s && filled(x.name)).map((x) => `${x.name}: ${CORNERS[corner(x.d, x.s)].label}`).join(' · ')),
          filled(a.keeping) && h('p', {}, a.keeping),
        ],
      ),
      section('What kind of value', 3,
        fs.rated > 0 && [
          h('ul', { class: 'form-bars' }, FORMS.map((f) => h('li', {},
            h('span', { class: 'form-name' }, f.label),
            h('span', { class: `meter kind-${f.kind}`, 'aria-hidden': 'true' }, h('span', { style: `width:${a.forms[f.id].today * 20}%` })),
            h('span', { class: 'kind-num' }, a.forms[f.id].today ? `${a.forms[f.id].today}/5` : '–', a.forms[f.id].could ? ' · could build' : ''),
          ))),
          h('p', { class: 'hint' }, `Relief ${fs.relief} of ${fs.reliefMax} · desire ${fs.desire} of ${fs.desireMax}`),
        ],
        para('Doing the work:', a.workingNow),
        para('Nobody offers:', a.nobody),
      ),
      section('The shuffle', 4,
        SHUFFLE.some((b) => filled(a.shuffle[b.id])) && h('div', { class: 'shuffle-mini' }, SHUFFLE.map((b) => h('div', { class: `shuffle-cell${b.id === a.drift ? ' is-drift' : ''}${b.future ? ' is-future' : ''}` },
          h('p', { class: 'sum-label' }, b.label, b.id === a.drift ? ' · you’re drifting here' : ''),
          lines(a.shuffle[b.id]).length ? h('ul', {}, lines(a.shuffle[b.id]).map((l) => h('li', {}, l))) : h('p', { class: 'hint' }, '–'),
        ))),
        para('Get there first:', a.first),
      ),
      section('Fake value check', 5,
        c.traps.length > 0 && h('ul', { class: 'plain-list' }, c.traps.map((t) => h('li', {}, h('strong', {}, t.label), filled(a.traps[t.id].where) ? `: ${a.traps[t.id].where}` : ''))),
        para('Desirable, says who:', a.desirableWho),
        para('Scarce, says who:', a.scarceWho),
        a.isNew && h('p', {}, h('span', { class: 'sum-label' }, 'New:'), ' ', NEW_ANSWERS.find((x) => x.id === a.isNew).text, filled(a.newWhy) ? `. ${a.newWhy}` : ''),
      ),
      section('New value to try', 6,
        games.length > 0 && h('dl', { class: 'promise' }, games.map(([label, text]) => [h('dt', {}, label), h('dd', {}, text)])),
      ),
      section('Stop doing', 7,
        c.stop.length > 0 && h('ol', { class: 'plain-list' }, c.stop.map((s) => h('li', {}, s))),
      ),
    ),

    h('div', { class: 'card-actions' },
      h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: '#step-1' }, 'Edit the steps'),
      h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn nav-btn', onclick: () => window.print() }, 'Print'),
      h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn nav-btn danger', onclick: () => openModal($('#reset-modal')) }, 'Start over'),
    ),
    fromWorkbook(),
  ];
}

// ---------- Rail ----------

const rail = createRail($('#rail'), [
  ...STEPS.map((s) => ({ view: `step-${s.n}`, num: String(s.n), text: s.title, step: true })),
  { view: 'card', num: '★', text: 'One page' },
]);

function paintRailStatus() {
  rail.status(current, stepStatus(state.answers));
}

// ---------- Routing ----------

/** Redraw the current view in place (keeps scroll position). */
function renderView() {
  live = [];
  const n = /^step-(\d)$/.exec(current);
  const nodes = n ? renderStep(Number(n[1])) : renderCard();
  viewEl.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
  viewEl.dataset.view = current;
  paintRailStatus();
}

function go(view, { focus = true } = {}) {
  current = isView(view) ? view : 'step-1';
  if (location.hash.slice(1) !== current) history.replaceState(null, '', `#${current}`);
  state.lastView = current;
  persist();
  renderView();
  if (focus) {
    viewEl.querySelector('.view-title')?.focus({ preventScroll: true });
    const top = viewEl.getBoundingClientRect().top + window.scrollY - 16;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  }
  rail.centre(current);
}

// ---------- Wiring ----------

function init() {
  initTheme();
  state = normaliseState(load(STORAGE_KEY, null));
  go(isView(location.hash.slice(1)) ? location.hash.slice(1) : state.lastView, { focus: false });

  window.addEventListener('hashchange', () => {
    const view = location.hash.slice(1);
    if (isView(view) && view !== current) go(view);
  });

  const resetModal = $('#reset-modal');
  const themeModal = $('#theme-modal');
  bindModals([resetModal, themeModal]);
  $('#reset-confirm').addEventListener('click', () => {
    state = emptyState();
    persist();
    closeModal(resetModal);
    if (location.hash === '#step-1') go('step-1');
    else location.hash = '#step-1';
    showToast('Cleared. Starting fresh.');
  });

  mountThemePicker($('#theme-grid'));
  $('#theme-btn').addEventListener('click', () => openModal(themeModal));
}

init();
