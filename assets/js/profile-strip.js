/**
 * The line above a money tool's form that says whether it is using My
 * Numbers, and lets you switch. The rules are in profile.js; styles live in
 * base.css under "My Numbers strip".
 */

import { h } from './dom.js';
import { showToast } from './toast.js';
import {
  LINKS, OWN_KEY, PROFILE_KEY, describe, followProfile, pull, push, recordEdits,
} from './profile.js';

const PAGE = new URL('../../my-numbers/', import.meta.url).href;

/** "a, b and c" */
function listOf(items) {
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function message(toolId, state, d) {
  const labels = (names) => listOf(names.map((f) => LINKS[toolId].fields[f].label));
  if (!d.profile) {
    return d.savable.length
      ? 'Save these figures once and the other money tools can use them too.'
      : 'Enter your figures once and every money tool can use them.';
  }
  if (d.currencyDiffers) {
    return `This tool is in ${state.currency} and My Numbers is in ${d.profile.currency}, so they aren't sharing figures.`;
  }
  if (d.own.length) return `Different from My Numbers here: ${labels(d.own)}.`;
  if (d.following.length) return `Using My Numbers for ${labels(d.following)}.`;
  return 'My Numbers has nothing for this tool yet.';
}

/**
 * @param {string} toolId a key of LINKS
 * @param {{
 *   form: HTMLElement,
 *   read: () => object,            the tool's current state
 *   write: (patch: object) => void merge, repaint and persist
 * }} tool
 * @returns {{ edited: () => void }} call `edited` whenever the tool persists
 */
export function mountProfileStrip(toolId, { form, read, write }) {
  const text = h('p', { class: 'profile-strip-text' });
  const link = h('a', { class: 'profile-strip-link', href: PAGE });
  const useBtn = h('button', { type: 'button', class: 'profile-strip-btn' }, 'Use My Numbers');
  const saveBtn = h('button', { type: 'button', class: 'profile-strip-btn' }, 'Save to My Numbers');
  const strip = h('section', { class: 'profile-strip', 'aria-label': 'My Numbers' },
    text,
    h('div', { class: 'profile-strip-actions' }, useBtn, saveBtn, link),
  );
  form.parentElement.before(strip);

  function paint() {
    const state = read();
    const d = describe(toolId, state);
    text.textContent = message(toolId, state, d);
    useBtn.hidden = !d.replaceable;
    saveBtn.hidden = d.savable.length === 0;
    link.textContent = d.profile ? 'Edit My Numbers' : 'Set up My Numbers';
  }

  /** Take on whatever changed in My Numbers while this page was in the background. */
  function refresh() {
    const patch = pull(toolId, read());
    if (Object.keys(patch).length) write(patch);
    paint();
  }

  useBtn.addEventListener('click', () => {
    followProfile(toolId);
    refresh();
    link.focus(); // the button that had focus is gone
    showToast('Using My Numbers');
  });

  saveBtn.addEventListener('click', () => {
    push(toolId, read());
    refresh();
    link.focus();
    showToast('Saved to My Numbers');
  });

  // Another tab edited it, or the Back button restored this page from memory.
  window.addEventListener('storage', (e) => {
    if (e.key === null || e.key === PROFILE_KEY || e.key === OWN_KEY) refresh();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) refresh();
  });

  paint();

  return {
    edited() {
      recordEdits(toolId, read());
      paint();
    },
  };
}
