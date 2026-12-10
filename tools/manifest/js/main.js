/**
 * How to Manifest — view layer.
 *
 * Copy lives in steps.js and judgement in model.js; this file draws the
 * current view, writes every keystroke straight to storage, and routes by
 * URL hash (#step-1 … #step-7, #card, #alchemy) so the back button works.
 *
 * Text inputs never trigger a full re-render — that would steal focus
 * mid-word. They update state in place; only navigation redraws the view.
 */

import { initTheme, mountThemePicker } from '../../../assets/js/theme.js';
import { bindModals, openModal, closeModal } from '../../../assets/js/modal.js';
import { load, save } from '../../../assets/js/store.js';
import { showToast } from '../../../assets/js/toast.js';
import {
  AREAS, FEELINGS, POLARITY, TOUCHES, CHECKS, EVIDENCE_KINDS, STEPS,
  SCENE_RULES, SETTLE, ALCHEMY, GRACE,
} from './steps.js';
import {
  STEP_COUNT, normaliseState, emptyState, isView, areaOf, stepStatus,
  oppositeOf, sceneScript, buildCard, addEvidence, removeEvidence, joinWords, feelingsOf,
} from './model.js';

const STORAGE_KEY = 'manifest.v1';

const $ = (selector) => document.querySelector(selector);
const viewEl = $('#view');
const railEl = $('#rail');

let state = emptyState();
let current = 'step-1';

// ---------- Persistence ----------

function persist() {
  save(STORAGE_KEY, state);
}

/** Save, and refresh the ticks on the step rail. */
function changed() {
  persist();
  paintRailStatus();
}

// ---------- DOM helper ----------

/**
 * h('p', { class: 'x', onclick: fn }, 'text', node) — tiny element builder.
 * Falsy children are skipped so conditional pieces can be inlined.
 */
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
  for (const child of children.flat()) {
    if (child == null || child === false || child === '') continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

let fieldSeq = 0;

/**
 * A labelled text input or textarea bound to one answers key.
 * @param {{key:string, label:string, placeholder?:string, hint?:string, multiline?:boolean, onInput?:(v:string)=>void, value?:()=>string, set?:(v:string)=>void}} opts
 */
function field(opts) {
  const id = `f-${++fieldSeq}`;
  const get = opts.value || (() => state.answers[opts.key]);
  const set = opts.set || ((v) => { state.answers[opts.key] = v; });
  const input = h(opts.multiline ? 'textarea' : 'input', {
    id,
    class: 'input',
    placeholder: opts.placeholder || '',
    rows: opts.multiline ? 2 : null,
    type: opts.multiline ? null : 'text',
    maxlength: opts.multiline ? '400' : '160',
    autocomplete: 'off',
  });
  input.value = get();
  input.addEventListener('input', () => {
    set(input.value);
    opts.onInput?.(input.value);
    changed();
  });
  const hintId = opts.hint ? `${id}-hint` : null;
  if (hintId) input.setAttribute('aria-describedby', hintId);
  return h('div', { class: 'field' },
    h('label', { for: id }, opts.label),
    opts.hint && h('p', { class: 'hint', id: hintId }, opts.hint),
    input,
  );
}

/**
 * A group of toggle chips. Toggling updates aria-pressed in place — no
 * re-render — so focus stays on the chip.
 * @param {{label:string, options:Array<{value:string,text:string}>, isOn:(v:string)=>boolean, onToggle:(v:string)=>void, single?:boolean}} opts
 */
function chips(opts) {
  const group = h('div', { class: 'chips', role: 'group', 'aria-label': opts.label });
  const paint = () => {
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(opts.isOn(b.dataset.value))));
  };
  for (const o of opts.options) {
    const btn = h('button', { type: 'button', class: 'chip', 'data-value': o.value }, o.text);
    btn.addEventListener('click', () => {
      opts.onToggle(o.value);
      paint();
      changed();
    });
    group.append(btn);
  }
  paint();
  return group;
}

function toggleIn(list, value) {
  const i = list.indexOf(value);
  if (i === -1) list.push(value);
  else list.splice(i, 1);
}

const fromBook = (source) => h('p', { class: 'from-book' }, 'From the book: ', h('cite', {}, source));

// ---------- Step views ----------

function stepHeader(step) {
  return [
    h('p', { class: 'eyebrow' }, `Step ${step.n} of ${STEP_COUNT}`),
    h('h2', { class: 'view-title', tabindex: '-1' }, step.title),
    h('p', { class: 'why' }, step.why),
  ];
}

function stepNav(n) {
  const prev = n > 1
    ? h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: `#step-${n - 1}` }, '← Back')
    : h('span');
  const next = n < STEP_COUNT
    ? h('a', { class: 'ctrl ctrl-primary text-btn nav-btn', href: `#step-${n + 1}` }, 'Next step →')
    : h('a', { class: 'ctrl ctrl-primary text-btn nav-btn', href: '#card' }, 'See your card →');
  return h('div', { class: 'step-nav' }, prev, next);
}

function step1() {
  const a = state.answers;
  return [
    h('h3', { class: 'q' }, 'Which part of life is it about?'),
    chips({
      label: 'Area of life',
      options: AREAS.map((x) => ({ value: x.id, text: x.label })),
      isOn: (v) => a.area === v,
      onToggle: (v) => { a.area = a.area === v ? '' : v; },
    }),
    field({
      key: 'desire',
      label: 'What do you want?',
      hint: 'One line, as precise as you can make it. Leave no room for confusion.',
      placeholder: 'e.g. A senior design role at a company I respect',
      multiline: true,
    }),
    h('h3', { class: 'q' }, 'How would you feel once it’s real?'),
    h('p', { class: 'hint q-hint' }, 'This is what you’re really after. Pick as many as fit.'),
    chips({
      label: 'Feelings',
      options: FEELINGS.map((f) => ({ value: f, text: f })),
      isOn: (v) => a.feelings.includes(v),
      onToggle: (v) => toggleIn(a.feelings, v),
    }),
    field({ key: 'feelingCustom', label: 'Or in your own word', placeholder: 'e.g. light' }),
  ];
}

function step2() {
  const a = state.answers;
  let suggested = oppositeOf(a.mood);
  let moodInput;
  let oppInput;

  /** Fill in the opposite only if the person hasn't written their own. */
  const suggest = (mood) => {
    const next = oppositeOf(mood);
    if (!a.opposite.trim() || a.opposite === suggested) {
      a.opposite = next;
      if (oppInput) oppInput.value = next;
    }
    suggested = next;
  };

  const moodField = field({
    key: 'mood',
    label: 'How do you feel about it most days?',
    hint: 'Be honest. Nobody else sees this. Pick one below or write your own.',
    placeholder: 'e.g. unseen',
    onInput: suggest,
  });
  moodInput = moodField.querySelector('input');

  const oppField = field({
    key: 'opposite',
    label: 'What’s its opposite?',
    hint: 'This is the feeling you’ll practise noticing.',
    placeholder: 'e.g. seen',
  });
  oppInput = oppField.querySelector('input');

  return [
    moodField,
    chips({
      label: 'Common everyday moods',
      options: POLARITY.map(([m]) => ({ value: m, text: m })),
      isOn: (v) => a.mood.trim().toLowerCase() === v,
      onToggle: (v) => {
        a.mood = a.mood.trim().toLowerCase() === v ? '' : v;
        moodInput.value = a.mood;
        suggest(a.mood);
      },
    }),
    oppField,
    h('h3', { class: 'q' }, `When have you already felt ${a.opposite.trim() || 'that way'}?`),
    h('p', { class: 'hint q-hint' }, 'Big or small, it all counts. Stay with each one for a moment and let yourself feel it again.'),
    ...[0, 1, 2].map((i) => field({
      key: `moment-${i}`,
      label: `Moment ${i + 1}`,
      placeholder: i === 0 ? 'e.g. My manager thanked me in front of the team in March' : '',
      value: () => a.moments[i],
      set: (v) => { a.moments[i] = v; },
    })),
  ];
}

function step3() {
  const a = state.answers;
  const area = areaOf(a);
  return [
    h('h3', { class: 'q' }, 'If you were already living it, what would you believe?'),
    h('p', { class: 'hint q-hint' }, `Some starting points for ${area.label.toLowerCase()}. Pick any that fit, or write your own.`),
    chips({
      label: 'Example beliefs',
      options: area.beliefs.map((b) => ({ value: b, text: b })),
      isOn: (v) => a.beliefs.includes(v),
      onToggle: (v) => toggleIn(a.beliefs, v),
    }),
    field({ key: 'beliefCustom', label: 'Your own belief', placeholder: 'e.g. Good opportunities keep finding me', multiline: true }),
    field({
      key: 'dropping',
      label: 'Which piece of “common sense” are you dropping?',
      hint: 'A belief most people around you accept, which works against what you want.',
      placeholder: `e.g. ${area.dropping}`,
      multiline: true,
    }),
    h('p', { class: 'note' }, 'Changing a belief is a decision. It doesn’t have to feel profound. Decide, and keep deciding.'),
  ];
}

function step4() {
  return [
    field({
      key: 'start',
      label: 'One thing you’ve been putting off that you’ll now do',
      hint: 'It doesn’t have to relate to your goal. Clear the inbox, update the CV, go to the gym.',
      placeholder: 'e.g. Answer messages the same day',
    }),
    field({
      key: 'stop',
      label: 'One thing you’ll stop doing',
      placeholder: 'e.g. Scrolling in bed after 11',
    }),
    field({
      key: 'practice',
      label: 'A small thing to look out for (optional)',
      hint: 'Practise on something easy: a red car, a free parking spot, a particular song. When it shows up, log it on your card. Small wins build conviction.',
      placeholder: 'e.g. A yellow car on my way to work',
    }),
    h('p', { class: 'note' }, 'Every promise you keep to yourself is evidence. Every one you break counts too, so keep them small enough to keep.'),
  ];
}

function step5() {
  const a = state.answers;
  const area = areaOf(a);
  const preview = h('p', { class: 'script' });
  const paintPreview = () => {
    const s = sceneScript(a);
    preview.textContent = s || 'Fill in who and what they say, and your scene appears here.';
    preview.classList.toggle('is-empty', !s);
  };
  let touchInput;
  const touchField = field({ key: 'touch', label: 'What touch is there?', placeholder: 'e.g. a hug', onInput: paintPreview });
  touchInput = touchField.querySelector('input');
  const nodes = [
    h('div', { class: 'settle' }, h('h3', { class: 'q' }, 'First, settle'), h('p', {}, SETTLE)),
    field({
      key: 'who',
      label: 'Who is in the scene?',
      hint: 'Someone who cares about you. If nobody comes to mind, use someone you admire or a past version of yourself.',
      placeholder: 'e.g. My sister',
      onInput: paintPreview,
    }),
    field({
      key: 'line',
      label: 'What do they say about it being real?',
      hint: 'Something natural and personal, the way they’d actually say it.',
      placeholder: `e.g. ${area.line}`,
      onInput: paintPreview,
      multiline: true,
    }),
    touchField,
    chips({
      label: 'Touch suggestions',
      options: TOUCHES.map((t) => ({ value: t, text: t })),
      isOn: (v) => a.touch === v,
      onToggle: (v) => {
        a.touch = a.touch === v ? '' : v;
        touchInput.value = a.touch;
        paintPreview();
      },
    }),
    h('h3', { class: 'q' }, 'Your scene'),
    preview,
    h('ul', { class: 'rules' }, SCENE_RULES.map((r) => h('li', {}, r))),
  ];
  paintPreview();
  return nodes;
}

function step6() {
  const a = state.answers;
  const area = areaOf(a);
  const feel = joinWords(feelingsOf(a));
  const sentenceField = field({
    key: 'sentence',
    label: 'What would you naturally say to yourself once it’s real?',
    hint: 'Picture it happening right in front of you. What’s the first thing you think? That’s your sentence.',
    placeholder: `e.g. ${area.sentence}`,
  });
  const input = sentenceField.querySelector('input');
  return [
    sentenceField,
    h('button', {
      type: 'button',
      class: 'link-btn',
      onclick: () => { a.sentence = area.sentence; input.value = area.sentence; changed(); input.focus(); },
    }, `Use the example: “${area.sentence}”`),
    h('div', { class: 'settle' },
      h('h3', { class: 'q' }, 'Through the day'),
      h('p', {}, feel
        ? `Repeat it in your head whenever you remember, and let yourself feel ${feel} as you do. You don’t need to say it out loud.`
        : 'Repeat it in your head whenever you remember, and let yourself feel what you’d feel if it were already true. You don’t need to say it out loud.'),
      h('p', {}, 'Forgetting doesn’t ruin anything. If your mood drops, that’s normal. Come back to the sentence when you notice.'),
    ),
    h('div', { class: 'settle' },
      h('h3', { class: 'q' }, 'Frequency first, action after'),
      h('p', {}, 'Once you’re holding the feeling, small nudges tend to come: apply for it, message them, change the route, finish the thing you’ve put off. Act on them quickly. They’ll feel unfamiliar, because they come from outside your usual habits.'),
      h('p', {}, 'When you act on one, add it to the evidence log on your card.'),
    ),
  ];
}

function step7() {
  const a = state.answers;
  const area = areaOf(a);
  const rows = CHECKS.map((c) => h('li', { class: 'check-row' },
    h('span', { class: 'check-text', id: `chk-${c.id}` }, c.text),
    chips({
      label: c.text,
      options: [{ value: 'now', text: 'True now' }, { value: 'notyet', text: 'Not yet' }],
      isOn: (v) => a.checks[c.id] === v,
      onToggle: (v) => {
        if (a.checks[c.id] === v) delete a.checks[c.id];
        else a.checks[c.id] = v;
      },
    }),
  ));
  return [
    h('h3', { class: 'q' }, 'Check in with yourself'),
    h('p', { class: 'hint q-hint' }, 'There’s no score. “Not yet” just tells you to spend more time in step 5. Come back to these now and then.'),
    h('ul', { class: 'checks' }, rows),
    field({
      key: 'source',
      label: 'How can you be a source of it for someone else?',
      hint: 'Give a little of what you want. It tells you that you already have some.',
      placeholder: `e.g. ${area.source}`,
    }),
    h('p', { class: 'note' }, 'Getting there may make you less like the people around you. Make peace with that now, so worrying about it doesn’t hold you back.'),
    h('p', { class: 'note' }, 'If a setback hits, open ', h('a', { href: '#alchemy' }, 'When it goes wrong'), '.'),
  ];
}

const STEP_BODIES = [step1, step2, step3, step4, step5, step6, step7];

function renderStep(n) {
  const step = STEPS[n - 1];
  return [
    ...stepHeader(step),
    h('div', { class: 'step-body' }, STEP_BODIES[n - 1]()),
    fromBook(step.source),
    stepNav(n),
  ];
}

// ---------- Card ----------

const notYet = (n) => h('p', { class: 'not-yet' }, 'Not filled in yet. ', h('a', { href: `#step-${n}` }, `Go to step ${n}`));

function cardSection(title, n, ...content) {
  const body = content.flat().filter(Boolean);
  return h('section', { class: 'card-section' },
    h('h3', { class: 'group-title' }, title),
    body.length ? body : notYet(n),
  );
}

function renderEvidence({ readOnly = false, limit = Infinity } = {}) {
  const kindLabel = (id) => (EVIDENCE_KINDS.find((k) => k.id === id) || EVIDENCE_KINDS[0]).label;
  const list = h('ul', { class: 'evidence-list' });
  const items = state.evidence.slice(0, limit);
  if (!items.length) {
    list.append(h('li', { class: 'evidence-empty' }, 'Nothing yet. The first small sign counts.'));
  }
  for (const e of items) {
    list.append(h('li', { class: 'evidence-item' },
      h('span', { class: 'evidence-kind' }, kindLabel(e.kind)),
      h('span', { class: 'evidence-text' }, e.text),
      h('time', { class: 'evidence-date', datetime: e.date }, e.date),
      !readOnly && h('button', {
        type: 'button',
        class: 'evidence-del',
        'aria-label': `Remove “${e.text}”`,
        onclick: () => {
          state.evidence = removeEvidence(state.evidence, e.id);
          persist();
          render();
          $('#ev-text')?.focus();
        },
      }, '×'),
    ));
  }
  return list;
}

function evidenceForm() {
  const text = h('input', { class: 'input', id: 'ev-text', type: 'text', maxlength: '200', placeholder: 'e.g. Saw the yellow car twice today', autocomplete: 'off' });
  const kind = h('select', { class: 'input', id: 'ev-kind', 'aria-label': 'What kind of evidence' },
    EVIDENCE_KINDS.map((k) => h('option', { value: k.id }, k.label)));
  const form = h('form', { class: 'evidence-form' },
    h('label', { for: 'ev-text', class: 'sr-only' }, 'What happened?'),
    text, kind,
    h('button', { type: 'submit', class: 'ctrl ctrl-primary text-btn' }, 'Add'),
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!text.value.trim()) { text.focus(); return; }
    state.evidence = addEvidence(state.evidence, { text: text.value, kind: kind.value }, new Date());
    persist();
    render();
    $('#ev-text')?.focus();
    showToast('Added to your evidence');
  });
  return form;
}

function renderCard() {
  const c = buildCard(state.answers);
  return [
    h('p', { class: 'eyebrow' }, `Your card · ${c.complete} of ${STEP_COUNT} steps filled in`),
    h('h2', { class: 'view-title', tabindex: '-1' }, c.desire || 'Your practice'),
    c.feelings && h('p', { class: 'why' }, `What you’re really after: feeling ${c.feelings}.`),

    h('div', { class: 'sentence-block' },
      h('p', { class: 'group-title' }, 'Your sentence, all day'),
      c.sentence ? h('blockquote', { class: 'sentence' }, c.sentence) : notYet(6),
    ),

    h('div', { class: 'card-grid' },
      cardSection('Your scene, when relaxed', 5, c.scene && h('p', { class: 'script' }, c.scene)),
      cardSection('What you believe now', 3,
        c.beliefs.length > 0 && h('ul', { class: 'plain-list' }, c.beliefs.map((b) => h('li', {}, b))),
        c.dropping && h('p', { class: 'dropping' }, 'Dropping: ', h('s', {}, c.dropping)),
      ),
      cardSection('Keeping your word', 4,
        (c.start || c.stop || c.practice) && h('dl', { class: 'promise' },
          c.start && [h('dt', {}, 'Doing'), h('dd', {}, c.start)],
          c.stop && [h('dt', {}, 'Stopping'), h('dd', {}, c.stop)],
          c.practice && [h('dt', {}, 'Watching for'), h('dd', {}, c.practice)],
        ),
      ),
      cardSection('Where you’re moving from', 2,
        c.mood && c.opposite && h('p', {}, `From ${c.mood} to `, h('strong', {}, c.opposite), '.'),
        c.moments.length > 0 && h('ul', { class: 'plain-list' }, c.moments.map((m) => h('li', {}, m))),
      ),
      cardSection('Letting go', 7,
        Object.keys(state.answers.checks).length > 0 && h('ul', { class: 'plain-list check-summary' },
          c.checks.filter((x) => x.answer).map((x) => h('li', { 'data-answer': x.answer },
            h('span', { class: 'check-mark' }, x.answer === 'now' ? 'True now' : 'Not yet'), ' ', x.text))),
        c.source && h('p', {}, 'Being a source of it: ', c.source),
      ),
    ),

    h('section', { class: 'card-section evidence' },
      h('h3', { class: 'group-title' }, `Evidence log · ${state.evidence.length}`),
      h('p', { class: 'hint' }, 'Wins, nudges you acted on, promises kept, small things that showed up. This only grows. There’s no streak to break.'),
      evidenceForm(),
      renderEvidence(),
    ),

    h('div', { class: 'card-actions' },
      h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: '#step-1' }, 'Edit the steps'),
      h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: '#alchemy' }, 'When it goes wrong'),
      h('button', { type: 'button', class: 'ctrl ctrl-ghost text-btn nav-btn danger', onclick: () => openModal($('#reset-modal')) }, 'Start over'),
    ),
  ];
}

// ---------- When it goes wrong ----------

function renderAlchemy() {
  return [
    h('p', { class: 'eyebrow' }, 'When it goes wrong'),
    h('h2', { class: 'view-title', tabindex: '-1' }, 'A setback isn’t a reset'),
    h('p', { class: 'why' }, 'Setbacks will happen. What matters is how you meet them, so you don’t slide back into the old pattern.'),
    h('ul', { class: 'grace' }, GRACE.map((g) => h('li', {}, h('strong', {}, g.title), h('span', {}, g.text)))),
    h('h3', { class: 'q' }, 'Work through the feeling'),
    h('p', { class: 'hint q-hint' }, 'Tick each step as you go. Nothing here is saved; it’s just for this moment.'),
    h('ol', { class: 'alchemy' }, ALCHEMY.map((st, i) => {
      const id = `al-${i}`;
      return h('li', {},
        h('input', { type: 'checkbox', id }),
        h('label', { for: id }, h('strong', {}, st.title), h('span', {}, st.text)),
      );
    })),
    h('p', { class: 'note' }, 'Don’t push negative feelings down. Feel them fully until they pass. Pretending to be positive only hides them.'),
    h('h3', { class: 'q' }, 'Remember your rise'),
    renderEvidence({ readOnly: true, limit: 8 }),
    fromBook('The Law of Emotion · What to Do When Reality Goes Wrong'),
    h('div', { class: 'step-nav' },
      h('a', { class: 'ctrl ctrl-ghost text-btn nav-btn', href: '#card' }, '← Back to your card'),
      h('span'),
    ),
  ];
}

// ---------- Rail ----------

const RAIL = [
  ...STEPS.map((s) => ({ view: `step-${s.n}`, num: String(s.n), text: s.title })),
  { view: 'card', num: '★', text: 'Your card' },
];

function paintRail() {
  railEl.replaceChildren(...RAIL.map((r, i) => h('li', {},
    h('a', { href: `#${r.view}`, class: 'rail-link', 'data-view': r.view },
      h('span', { class: 'rail-num', 'aria-hidden': 'true' }, r.num),
      h('span', { class: 'rail-text' }, r.text),
      i < STEP_COUNT && h('span', { class: 'sr-only rail-state' }),
    ),
  )));
  paintRailStatus();
}

function paintRailStatus() {
  const status = stepStatus(state.answers);
  railEl.querySelectorAll('.rail-link').forEach((link, i) => {
    const isCurrent = link.dataset.view === current || (current === 'alchemy' && link.dataset.view === 'card');
    if (isCurrent) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
    if (i < STEP_COUNT) {
      link.classList.toggle('done', status[i]);
      link.querySelector('.rail-state').textContent = status[i] ? ' (filled in)' : '';
    }
  });
}

// ---------- Routing ----------

function render({ focus = false } = {}) {
  const n = /^step-(\d)$/.exec(current);
  const nodes = n ? renderStep(Number(n[1])) : current === 'alchemy' ? renderAlchemy() : renderCard();
  viewEl.replaceChildren(...nodes.flat().filter(Boolean));
  viewEl.dataset.view = current;
  paintRailStatus();
  if (focus) {
    viewEl.querySelector('.view-title')?.focus({ preventScroll: true });
    const top = viewEl.getBoundingClientRect().top + window.scrollY - 16;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  }
}

function go(view, { focus = true } = {}) {
  current = view;
  state.lastView = view;
  persist();
  render({ focus });
  centreRailOn(view);
}

/** Scroll only the rail (not the page) so the current step is in view. */
function centreRailOn(view) {
  const link = $(`.rail-link[data-view="${view === 'alchemy' ? 'card' : view}"]`);
  const rail = railEl.parentElement;
  if (!link || rail.scrollWidth <= rail.clientWidth) return;
  const li = link.parentElement;
  rail.scrollTo({ left: li.offsetLeft - (rail.clientWidth - li.offsetWidth) / 2, behavior: 'smooth' });
}

function viewFromHash() {
  const hash = location.hash.slice(1);
  return isView(hash) ? hash : null;
}

// ---------- Wiring ----------

function init() {
  initTheme();
  state = normaliseState(load(STORAGE_KEY, null));
  current = viewFromHash() || state.lastView;
  paintRail();
  if (location.hash.slice(1) !== current) history.replaceState(null, '', `#${current}`);
  render();
  centreRailOn(current);

  window.addEventListener('hashchange', () => {
    const view = viewFromHash();
    if (view && view !== current) go(view);
  });

  const resetModal = $('#reset-modal');
  const themeModal = $('#theme-modal');
  bindModals([resetModal, themeModal]);
  $('#reset-confirm').addEventListener('click', () => {
    state = emptyState();
    persist();
    closeModal(resetModal);
    paintRail();
    if (location.hash === '#step-1') go('step-1');
    else location.hash = '#step-1';
    showToast('Cleared. Starting fresh.');
  });

  mountThemePicker($('#theme-grid'));
  $('#theme-btn').addEventListener('click', () => openModal(themeModal));
}

init();
