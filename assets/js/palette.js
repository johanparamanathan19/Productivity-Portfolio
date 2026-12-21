/**
 * Command palette: search every tool from any page.
 *
 * Load it once per page as its own module script:
 *   <script type="module" src="…/assets/js/palette.js"></script>
 *
 * It adds a search button to the page's top bar (`.topbar-actions` on a
 * tool, `.site-nav` on the home page) and opens with ⌘K / Ctrl+K, or "/"
 * when you aren't typing. It finds tools by name, tagline and tags (from
 * the registry in tools.js) plus a few actions: home, the theme picker,
 * and each theme. Styles live in base.css under "Command palette".
 */

import { TOOLS } from './tools.js';
import { THEMES, applyTheme } from './theme.js';
import { h, svg } from './dom.js';

/** The site root, worked out from where this file lives (assets/js/). */
const ROOT = new URL('../../', import.meta.url);
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const SHORTCUT = isMac ? '⌘K' : 'Ctrl K';

// ---------- The searchable entries ----------

/** Where the current page sits, so its own tool can be marked. */
function currentToolHref() {
  const path = location.pathname;
  const tool = TOOLS.find((t) => t.href && path.includes(`/${t.href.replace(/\/$/, '')}/`));
  return tool ? tool.href : null;
}

function buildEntries() {
  const here = currentToolHref();
  const tools = TOOLS.filter((t) => t.status === 'live').map((t) => ({
    id: `tool:${t.href}`,
    group: 'Tools',
    icon: t.icon,
    title: t.name,
    detail: t.tagline,
    keywords: t.tags.join(' '),
    badge: t.href === here ? 'You’re here' : '',
    run: () => { location.href = new URL(t.href, ROOT).href; },
  }));

  const actions = [
    {
      id: 'go:my-numbers',
      group: 'Actions',
      icon: '🔢',
      title: 'My Numbers',
      detail: 'Your pay, bills and savings, entered once for every money tool',
      keywords: 'profile money income salary savings figures settings',
      run: () => { location.href = new URL('my-numbers/', ROOT).href; },
    },
    {
      id: 'go:home',
      group: 'Actions',
      icon: '⌂',
      title: 'All tools',
      detail: 'Back to the home page',
      keywords: 'home start index back',
      run: () => { location.href = ROOT.href; },
    },
  ];
  const themeBtn = document.getElementById('theme-btn');
  if (themeBtn) {
    actions.push({
      id: 'theme:picker',
      group: 'Actions',
      icon: '◐',
      title: 'Change theme…',
      detail: 'Open the theme picker',
      keywords: 'theme colour color appearance dark light',
      run: () => themeBtn.click(),
    });
  }
  for (const theme of THEMES) {
    actions.push({
      id: `theme:${theme.id}`,
      group: 'Themes',
      icon: '●',
      swatch: theme.colors,
      title: `Theme: ${theme.name}`,
      detail: 'Switch the whole site to this palette',
      keywords: `theme colour color ${theme.name}`,
      run: () => applyTheme(theme.id),
    });
  }
  return [...tools, ...actions];
}

// ---------- Matching ----------

/**
 * Score an entry against the query: 0 means no match. Name matches beat
 * keyword and tagline matches; a word that starts with the query beats
 * one that merely contains it. Every word of the query must match.
 */
export function score(entry, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const title = entry.title.toLowerCase();
  const rest = `${entry.keywords} ${entry.detail}`.toLowerCase();
  let total = 0;
  for (const w of words) {
    if (title.startsWith(w)) total += 100;
    else if (new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(title)) total += 60;
    else if (title.includes(w)) total += 40;
    else if (new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(rest)) total += 20;
    else if (rest.includes(w)) total += 8;
    else return 0;
  }
  return total;
}

// ---------- The dialog ----------

let entries = [];
let results = [];
let active = 0;
let lastFocus = null;

const input = h('input', {
  class: 'palette-input',
  type: 'text',
  placeholder: 'Search tools and actions…',
  autocomplete: 'off',
  spellcheck: 'false',
  role: 'combobox',
  'aria-expanded': 'true',
  'aria-controls': 'palette-list',
  'aria-autocomplete': 'list',
  'aria-label': 'Search tools and actions',
});
const list = h('ul', { class: 'palette-list', id: 'palette-list', role: 'listbox', 'aria-label': 'Results' });
const empty = h('p', { class: 'palette-empty', hidden: true }, 'Nothing matches. Try a tag like “money” or “focus”.');
const dialog = h('div', { class: 'palette', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search' },
  h('div', { class: 'palette-head' },
    h('span', { class: 'palette-icon', 'aria-hidden': 'true' }, searchIcon(18)),
    input,
    h('kbd', { class: 'palette-esc' }, 'Esc'),
  ),
  list,
  empty,
  h('p', { class: 'palette-foot', 'aria-hidden': 'true' },
    h('span', {}, h('kbd', {}, '↑'), h('kbd', {}, '↓'), ' to move'),
    h('span', {}, h('kbd', {}, '↵'), ' to open'),
    h('span', {}, h('kbd', {}, SHORTCUT), ' to toggle'),
  ),
);
const backdrop = h('div', { class: 'palette-backdrop', hidden: true }, dialog);

function searchIcon(size) {
  return svg('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' },
    svg('circle', { cx: 11, cy: 11, r: 7 }),
    svg('line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 }));
}

function render() {
  const q = input.value.trim();
  results = entries
    .map((e, i) => ({ e, s: score(e, q), i }))
    .filter((x) => x.s > 0)
    // With no query, keep registry order and hide the per-theme entries.
    .filter((x) => q || x.e.group !== 'Themes')
    .sort((a, b) => (q ? b.s - a.s : 0) || a.i - b.i)
    .map((x) => x.e);
  active = Math.min(active, Math.max(results.length - 1, 0));

  let group = '';
  const items = [];
  results.forEach((e, i) => {
    if (e.group !== group) {
      group = e.group;
      items.push(h('li', { class: 'palette-group', role: 'presentation' }, group));
    }
    items.push(h('li', {
      class: 'palette-item',
      id: `palette-opt-${i}`,
      role: 'option',
      'aria-selected': String(i === active),
      onmousemove: () => { if (active !== i) { active = i; paintActive(); } },
      onclick: () => choose(i),
    },
    h('span', { class: 'palette-mark', 'aria-hidden': 'true', style: e.swatch ? `color:${e.swatch[0]}` : null }, e.icon),
    h('span', { class: 'palette-text' },
      h('span', { class: 'palette-title' }, e.title),
      h('span', { class: 'palette-detail' }, e.detail),
    ),
    e.badge && h('span', { class: 'palette-badge' }, e.badge)));
  });
  list.replaceChildren(...items);
  empty.hidden = results.length > 0;
  paintActive();
}

function paintActive() {
  list.querySelectorAll('.palette-item').forEach((el) => {
    const on = el.id === `palette-opt-${active}`;
    el.setAttribute('aria-selected', String(on));
    if (on) el.scrollIntoView({ block: 'nearest' });
  });
  if (results.length) input.setAttribute('aria-activedescendant', `palette-opt-${active}`);
  else input.removeAttribute('aria-activedescendant');
}

function choose(i) {
  const e = results[i];
  if (!e) return;
  close();
  e.run();
}

function open() {
  if (!backdrop.hidden) return;
  lastFocus = document.activeElement;
  entries = buildEntries();
  input.value = '';
  active = 0;
  render();
  backdrop.hidden = false;
  document.documentElement.classList.add('palette-open');
  input.focus();
}

function close() {
  if (backdrop.hidden) return;
  backdrop.hidden = true;
  document.documentElement.classList.remove('palette-open');
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

input.addEventListener('input', () => { active = 0; render(); });
input.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    active = results.length ? (active + 1) % results.length : 0;
    paintActive();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    active = results.length ? (active - 1 + results.length) % results.length : 0;
    paintActive();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    choose(active);
  } else if (event.key === 'Tab') {
    // Keep focus in the dialog: the input is its only stop.
    event.preventDefault();
  }
});
backdrop.addEventListener('click', (event) => { if (event.target === backdrop) close(); });

/** True while the person is typing somewhere, so "/" stays a character. */
function isTyping(target) {
  return target instanceof HTMLElement
    && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

document.addEventListener('keydown', (event) => {
  const k = event.key.toLowerCase();
  if (k === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
    event.preventDefault();
    if (backdrop.hidden) open();
    else close();
  } else if (event.key === '/' && backdrop.hidden && !isTyping(event.target) && !event.metaKey && !event.ctrlKey) {
    event.preventDefault();
    open();
  } else if (event.key === 'Escape' && !backdrop.hidden) {
    // Capture phase: close only the palette, not a modal behind it.
    event.preventDefault();
    event.stopImmediatePropagation();
    close();
  }
}, true);

// ---------- The trigger in the top bar ----------

function mountTrigger() {
  const bar = document.querySelector('.topbar-actions, .site-nav');
  if (!bar) return;
  const btn = h('button', {
    type: 'button',
    class: 'palette-trigger',
    'aria-label': `Search tools (${SHORTCUT})`,
    title: `Search tools (${SHORTCUT})`,
    onclick: open,
  },
  searchIcon(16),
  h('span', { class: 'palette-trigger-text' }, 'Search'),
  h('kbd', { class: 'palette-trigger-kbd', 'aria-hidden': 'true' }, SHORTCUT));
  // Sit just before the theme button where there is one (the home page's
  // nav has links first); otherwise lead the tool's action buttons.
  const themeBtn = bar.querySelector('#theme-btn');
  if (themeBtn) themeBtn.before(btn);
  else bar.prepend(btn);
}

document.body.append(backdrop);
mountTrigger();
