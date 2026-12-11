/**
 * Manifestation — the canvas plumbing every scene shares.
 *
 * - Sizes each canvas for the device pixel ratio and keeps it sized.
 * - Runs a requestAnimationFrame loop only while the canvas is on screen.
 * - Reads colours from the active theme's CSS variables, and re-reads them
 *   when the theme changes, so every wave matches the picker.
 * - Under prefers-reduced-motion, time stands still: scenes are drawn only
 *   when the scroll position changes, never on a timer.
 */

import { THEME_CHANGE_EVENT } from '../../../assets/js/theme.js';

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** The theme's palette, read from CSS custom properties. */
export const colors = { accent: '#58c896', accent2: '#9be6bf', text: '#eaf5ee', dim: '#a9c4b6', bg: '#10201a' };

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const get = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
  colors.accent = get('--accent', colors.accent);
  colors.accent2 = get('--accent-2', colors.accent2);
  colors.text = get('--text', colors.text);
  colors.dim = get('--text-dim', colors.dim);
  colors.bg = get('--bg-0', colors.bg);
}
readColors();

const scenes = new Set();
document.documentElement.addEventListener(THEME_CHANGE_EVENT, () => {
  readColors();
  scenes.forEach((s) => s.redraw());
});

/**
 * A colour with an alpha, from any #rgb / #rrggbb string.
 * Anything else (a named colour, rgb()) passes through unchanged.
 */
export function alpha(color, a) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color);
  if (!m) return color;
  let hex = m[1];
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  const n = parseInt(hex, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Smooth 0→1 between edge0 and edge1. */
export function smooth(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Attach a scene to a canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {(ctx: CanvasRenderingContext2D, frame: {w:number, h:number, t:number, dt:number}) => void} draw
 * @returns {{redraw: () => void}}
 */
export function scene(canvas, draw) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let visible = false;
  let raf = 0;
  let last = 0;
  let t = 0;

  const paint = (dt) => {
    if (!w || !h) return;
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    draw(ctx, { w, h, t, dt });
    ctx.restore();
  };

  const tick = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    t += dt;
    paint(dt);
    raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (raf || reducedMotion.matches) {
      paint(0);
      return;
    }
    last = 0;
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(0);
  };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  }).observe(canvas);

  reducedMotion.addEventListener('change', () => {
    stop();
    if (visible) start();
  });

  const api = {
    /** Repaint now — used when scroll moves while time is frozen. */
    redraw() {
      if (!raf) paint(0);
    },
  };
  scenes.add(api);
  return api;
}
