/**
 * Game Theory — the drawings.
 *
 * Small inline SVGs: the nested rings, the vitality gauge and the three
 * vectors. Colours come from CSS classes that use the theme's variables,
 * so every theme works without extra code. Each drawing is decorative
 * (aria-hidden); main.js always renders a text equivalent next to it.
 */

const NS = 'http://www.w3.org/2000/svg';

function s(tag, attrs = {}, ...children) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    node.setAttribute(k, String(v));
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

const clip = (text, n) => (text.length > n ? `${text.slice(0, n - 1)}…` : text);

/**
 * Concentric rings, innermost first, with each player as a dot in the
 * ring whose game drives them most.
 * @param {string[]} labels six ring labels
 * @param {Array<{name:string, ring:number, leverage:number}>} players
 */
export function ringsSVG(labels, players) {
  const size = 340;
  const c = size / 2;
  const step = 26;
  const svg = s('svg', { viewBox: `0 0 ${size} ${size}`, class: 'rings-svg', 'aria-hidden': 'true', focusable: 'false' });

  for (let i = labels.length - 1; i >= 0; i -= 1) {
    const r = step * (i + 1);
    svg.append(s('circle', { cx: c, cy: c, r, class: `ring ring-${i}` }));
    svg.append(s('text', { x: c, y: c - r + 11, class: 'ring-label', 'text-anchor': 'middle' }, clip(labels[i], 14)));
  }

  const byRing = new Map();
  for (const p of players) {
    if (p.ring < 0) continue;
    if (!byRing.has(p.ring)) byRing.set(p.ring, []);
    byRing.get(p.ring).push(p);
  }
  for (const [ring, list] of byRing) {
    const r = step * (ring + 1) - step / 2;
    list.forEach((p, k) => {
      // Spread players round the ring, starting each ring at a different
      // angle so neighbours don't stack, and keeping clear of the labels
      // at the top (the 30° either side of 12 o'clock).
      const start = (ring * 97) % 300;
      const deg = 30 + ((start + (300 / list.length) * k) % 300);
      const rad = (deg * Math.PI) / 180;
      const x = c + r * Math.sin(rad);
      const y = c - r * Math.cos(rad);
      const radius = 4 + Math.max(p.leverage, 1);
      svg.append(s('circle', { cx: x, cy: y, r: radius, class: 'dot' }));
      svg.append(s('text', { x, y: y + radius + 11, class: 'dot-label', 'text-anchor': 'middle' }, clip(p.name || 'Unnamed', 14)));
    });
  }
  return svg;
}

/**
 * A half-circle gauge for a 0–100 value (null draws an empty track).
 * @param {number|null} value
 */
export function gaugeSVG(value) {
  const svg = s('svg', { viewBox: '0 0 120 68', class: 'gauge-svg', 'aria-hidden': 'true', focusable: 'false' });
  const arc = 'M 10 60 A 50 50 0 0 1 110 60';
  svg.append(s('path', { d: arc, class: 'gauge-track', pathLength: 100 }));
  if (value != null) {
    svg.append(s('path', { d: arc, class: 'gauge-fill', pathLength: 100, 'stroke-dasharray': `${value} 100` }));
  }
  svg.append(s('text', { x: 60, y: 58, class: 'gauge-num', 'text-anchor': 'middle' }, value == null ? '–' : String(value)));
  return svg;
}

/**
 * Three arrows aimed at one outcome. An arrow that agrees reaches the
 * target; one that doesn't veers off; an empty one is a faint stub.
 * @param {Array<{reasoning:string, agrees:string}>} vectors
 */
export function vectorsSVG(vectors) {
  const svg = s('svg', { viewBox: '0 0 300 150', class: 'vectors-svg', 'aria-hidden': 'true', focusable: 'false' });
  svg.append(s('defs', {},
    s('marker', { id: 'gt-head', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
      s('path', { d: 'M 0 0 L 10 5 L 0 10 z', class: 'arrow-head' })),
  ));
  const target = { x: 252, y: 75 };
  svg.append(s('circle', { cx: target.x, cy: target.y, r: 22, class: 'target-outer' }));
  svg.append(s('circle', { cx: target.x, cy: target.y, r: 9, class: 'target-inner' }));
  const starts = [25, 75, 125];
  vectors.forEach((v, i) => {
    const y0 = starts[i];
    const has = v.reasoning && v.reasoning.trim() !== '';
    let end;
    let cls;
    if (!has) {
      end = { x: 90, y: y0 + (75 - y0) * 0.25 };
      cls = 'vec vec-empty';
    } else if (v.agrees === 'yes') {
      end = { x: target.x - 24, y: target.y + (y0 - 75) * 0.12 };
      cls = 'vec vec-yes';
    } else if (v.agrees === 'no') {
      end = { x: 200, y: y0 + (y0 - 75) * 0.5 + (y0 === 75 ? -40 : 0) };
      cls = 'vec vec-no';
    } else {
      end = { x: 170, y: y0 + (75 - y0) * 0.5 };
      cls = 'vec vec-unsure';
    }
    svg.append(s('line', { x1: 18, y1: y0, x2: end.x, y2: end.y, class: cls, 'marker-end': has ? 'url(#gt-head)' : null }));
    svg.append(s('text', { x: 8, y: y0 + 4, class: 'vec-num', 'text-anchor': 'middle' }, String(i + 1)));
  });
  return svg;
}
