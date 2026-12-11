/**
 * Form controls for the guided tools: a labelled text field, toggle
 * chips, and a 1–5 rating. Styles live in assets/css/guide.css.
 *
 * None of these re-render anything. They update state through the
 * callbacks you pass, repaint only themselves (so focus stays put), and
 * then call `onChange`, where the tool saves and refreshes its previews.
 */

import { h, uid } from './dom.js';

export const RATING_WORDS = ['', 'Very low', 'Low', 'Middling', 'High', 'Very high'];

/**
 * A labelled text input or textarea.
 * @param {{
 *   label: string, get: () => string, set: (v: string) => void,
 *   onChange?: () => void, onInput?: (v: string) => void,
 *   placeholder?: string, hint?: string, multiline?: boolean, rows?: number,
 *   max?: number, focusKey?: string
 * }} o
 */
export function field(o) {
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
  input.addEventListener('input', () => {
    o.set(input.value);
    o.onInput?.(input.value);
    o.onChange?.();
  });
  const hintId = o.hint ? `${id}-hint` : null;
  if (hintId) input.setAttribute('aria-describedby', hintId);
  return h('div', { class: 'field' },
    h('label', { for: id }, o.label),
    o.hint && h('p', { class: 'hint', id: hintId }, o.hint),
    input,
  );
}

/**
 * A group of toggle chips (single or multi choice, decided by onToggle).
 * @param {{
 *   label: string, options: Array<{value: string, text: string|Node|Array}>,
 *   isOn: (v: string) => boolean, onToggle: (v: string) => void,
 *   onChange?: () => void, small?: boolean, chipClass?: string
 * }} o
 */
export function chips(o) {
  const group = h('div', { class: `chips${o.small ? ' chips-small' : ''}`, role: 'group', 'aria-label': o.label });
  const paint = () => {
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(o.isOn(b.dataset.value))));
  };
  for (const opt of o.options) {
    group.append(h('button', {
      type: 'button',
      class: `chip${o.chipClass ? ` ${o.chipClass}` : ''}`,
      'data-value': opt.value,
      onclick: () => {
        o.onToggle(opt.value);
        paint();
        o.onChange?.();
      },
    }, opt.text));
  }
  paint();
  return group;
}

/**
 * A 1–5 rating as five pressable buttons. Pressing the current value
 * clears it back to unrated (0).
 * @param {{ label: string, get: () => number, set: (v: number) => void, onChange?: () => void, hint?: string }} o
 */
export function rating(o) {
  const id = uid('r');
  const word = h('span', { class: 'rating-word' });
  const group = h('div', { class: 'rating', role: 'group', 'aria-labelledby': id });
  const paint = () => {
    const v = o.get();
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
      onclick: () => {
        o.set(o.get() === n ? 0 : n);
        paint();
        o.onChange?.();
      },
    }, String(n)));
  }
  paint();
  const node = h('div', { class: 'rating-field' },
    h('span', { class: 'rating-label', id }, o.label),
    o.hint && h('span', { class: 'hint rating-hint' }, o.hint),
    h('div', { class: 'rating-row' }, group, word),
  );
  /** Let callers repaint after changing the value from elsewhere. */
  node.repaint = paint;
  return node;
}
