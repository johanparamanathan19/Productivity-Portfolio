/**
 * Manifestation — the scroll story.
 *
 * All the words are in index.html, so the page reads fine without script.
 * This file adds the motion on top:
 *  - measures each sticky ".scrolly" section's progress (0→1) once per frame
 *    and exposes it as --p for CSS and as a getter for the canvas scenes;
 *  - splits the definition into words and "Frequency" into letters so they
 *    can be animated;
 *  - reveals the laws as they scroll into view.
 */

import { initTheme, mountThemePicker } from '../../../assets/js/theme.js';
import { bindModals, openModal } from '../../../assets/js/modal.js';
import { scene, clamp, smooth, reducedMotion } from './canvas.js';
import { balance, frequency, keys, chain, calm } from './scenes.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ---------- Scroll progress ----------

/** progress[id] for every sticky section, updated on scroll. */
const progress = {};
const sections = $$('.scrolly');
const listeners = [];

function measure() {
  const vh = window.innerHeight;
  for (const section of sections) {
    const rect = section.getBoundingClientRect();
    const travel = rect.height - vh;
    const p = travel > 0 ? clamp(-rect.top / travel) : 0;
    progress[section.id] = p;
    section.style.setProperty('--p', p.toFixed(4));
  }
  const doc = document.documentElement;
  const total = doc.scrollHeight - vh;
  $('.scroll-meter span').style.transform = `scaleX(${total > 0 ? clamp(window.scrollY / total) : 0})`;
  listeners.forEach((fn) => fn());
}

let queued = false;
function onScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    measure();
  });
}

// ---------- Text effects ----------

/** Wrap each word of an element in a span with its index, for staggering. */
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
  el.replaceChildren(...words.flatMap((word, i) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--i', String(i));
    span.textContent = word;
    return i < words.length - 1 ? [span, ' '] : [span];
  }));
}

/** Wrap each letter in a span so it can vibrate on its own beat. */
function splitLetters(el) {
  const letters = [...el.textContent];
  el.replaceChildren(...letters.map((ch, i) => {
    const span = document.createElement('span');
    span.className = 'letter';
    span.style.setProperty('--i', String(i));
    span.textContent = ch;
    return span;
  }));
}

// ---------- Sections ----------

function setupFrequency() {
  const section = $('#frequency');
  const word = $('.freq-word');
  const lines = $$('.reveal-at', section);
  splitLetters($('.vib', word));
  // Centre the wave on the word itself, so it runs through the letters
  // rather than behind the paragraph below.
  const sticky = $('.sticky', section);
  const mid = () => {
    const box = sticky.getBoundingClientRect();
    const r = word.getBoundingClientRect();
    return box.height ? (r.top - box.top + r.height * 0.55) / box.height : 0.5;
  };
  scene($('#freq-canvas'), frequency(() => progress.frequency ?? 0, mid));
  listeners.push(() => {
    const p = progress.frequency ?? 0;
    word.style.setProperty('--amp', (0.25 + 0.75 * smooth(0, 0.75, p)).toFixed(3));
    lines.forEach((line) => line.classList.toggle('is-in', p >= Number(line.dataset.at)));
  });
}

function setupKeys() {
  const items = $$('#keys-list .key');
  const status = $('#keys-status');
  let lastCount = -1;
  let lastActive = -1;
  const LABELS = ['noise', 'noise', 'noise', 'still noisy', 'getting clearer', 'getting clearer', 'almost clean', 'one clean signal'];

  const onAlign = (count, active) => {
    if (count === lastCount && active === lastActive) return;
    lastCount = count;
    lastActive = active;
    items.forEach((item, i) => {
      item.classList.toggle('is-active', i === active);
      item.classList.toggle('is-aligned', i < count);
    });
    status.textContent = `${count} of 7 aligned · ${LABELS[count]}`;
    status.classList.toggle('is-clean', count === 7);
  };

  const keysScene = scene($('#keys-canvas'), keys(() => progress.keys ?? 0, onAlign));
  // With time frozen (reduced motion) the scene only repaints on scroll.
  listeners.push(() => keysScene.redraw());
  // Clicking a key jumps the scroll to the point where it aligns.
  items.forEach((item, i) => {
    item.addEventListener('click', () => {
      const section = $('#keys');
      const travel = section.offsetHeight - window.innerHeight;
      const top = section.offsetTop + travel * ((i + 0.6) / 7);
      window.scrollTo({ top, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    });
  });
}

function setupChain() {
  const steps = $$('#chain-steps li');
  const caps = $$('#chain-captions .chain-cap');
  // Stage 0→3, reaching 3 a little before the section ends so reality holds.
  const stage = () => clamp((progress.chain ?? 0) * 3.5 - 0.15, 0, 3);
  const chainScene = scene($('#chain-canvas'), chain(stage));
  let last = -1;
  listeners.push(() => {
    chainScene.redraw();
    const s = stage();
    const active = Math.min(3, Math.round(s));
    if (active === last) return;
    last = active;
    steps.forEach((li, i) => {
      li.classList.toggle('is-active', i === active);
      li.classList.toggle('is-past', i < active);
    });
    caps.forEach((cap, i) => cap.classList.toggle('is-active', i === active));
  });
}

function setupLaws() {
  const laws = $$('.law');
  const groups = $$('.law-grid');
  groups.forEach((grid) => $$('.law', grid).forEach((law, i) => law.style.setProperty('--d', `${i * 90}ms`)));
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  laws.forEach((law) => io.observe(law));
  $$('.law-group, .laws-head, .outro').forEach((el) => io.observe(el));
}

// ---------- Wiring ----------

function init() {
  initTheme();
  document.documentElement.classList.add('js');

  splitWords($('#definition-text'));
  scene($('#balance-canvas'), balance());
  scene($('#outro-canvas'), calm());

  setupFrequency();
  setupKeys();
  setupChain();
  setupLaws();

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  measure();

  const themeModal = $('#theme-modal');
  bindModals([themeModal]);
  mountThemePicker($('#theme-grid'));
  $('#theme-btn').addEventListener('click', () => openModal(themeModal));
}

init();
