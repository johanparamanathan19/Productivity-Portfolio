/**
 * The step rail used by the guided tools: a row of numbered links, one per
 * step, that scrolls sideways on narrow screens. Styles in guide.css.
 *
 *   const rail = createRail(listEl, [
 *     { view: 'step-1', num: '1', text: 'Get clear', step: true },
 *     { view: 'card', num: '★', text: 'Your card' },
 *   ]);
 *   rail.status('step-1', [true, false, …]);  // current view + done flags
 *   rail.centre('step-1');
 *
 * Items with `step: true` get a done tick and a screen-reader "(filled in)";
 * the done flags are matched to them in order.
 */

import { h } from './dom.js';

/**
 * @param {HTMLOListElement} listEl
 * @param {Array<{view: string, num: string, text: string, step?: boolean}>} items
 */
export function createRail(listEl, items) {
  listEl.replaceChildren(...items.map((r) => h('li', {},
    h('a', { href: `#${r.view}`, class: 'rail-link', 'data-view': r.view },
      h('span', { class: 'rail-num', 'aria-hidden': 'true' }, r.num),
      h('span', { class: 'rail-text' }, r.text),
      r.step && h('span', { class: 'sr-only rail-state' }),
    ),
  )));

  /**
   * @param {string} current the view to mark as current
   * @param {boolean[]} done one flag per step item, in order
   */
  function status(current, done = []) {
    let i = 0;
    listEl.querySelectorAll('.rail-link').forEach((link) => {
      if (link.dataset.view === current) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
      const state = link.querySelector('.rail-state');
      if (!state) return;
      const isDone = Boolean(done[i]);
      i += 1;
      link.classList.toggle('done', isDone);
      state.textContent = isDone ? ' (filled in)' : '';
    });
  }

  /** Scroll only the rail (not the page) so `view` is in sight. */
  function centre(view) {
    const link = listEl.querySelector(`.rail-link[data-view="${view}"]`);
    const rail = listEl.parentElement;
    if (!link || !rail || rail.scrollWidth <= rail.clientWidth) return;
    const li = link.parentElement;
    rail.scrollTo({ left: li.offsetLeft - (rail.clientWidth - li.offsetWidth) / 2, behavior: 'smooth' });
  }

  return { status, centre };
}
