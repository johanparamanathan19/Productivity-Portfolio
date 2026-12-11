/**
 * Value Generation — the value chart.
 *
 * Scarcity across, desirability up, both 1–5, with the four corners from
 * the workbook. The value corner (3 and up on both) is shaded. Your
 * business is the filled dot; competitors are ringed dots with initials.
 *
 * With `onPick`, each of the 25 cells is clickable and places your dot
 * there. That's a mouse shortcut only: the ratings next to the chart are
 * the keyboard way in, so the drawing itself stays aria-hidden.
 */

import { svg } from '../../../assets/js/dom.js';
import { initials } from './model.js';

const L = 46;   // plot left
const R = 326;  // plot right
const T = 30;   // plot top
const B = 280;  // plot bottom
const CW = (R - L) / 5;
const CH = (B - T) / 5;

const cx = (s) => L + (s - 0.5) * CW;
const cy = (d) => B - (d - 0.5) * CH;

/**
 * @param {{ you: {d:number, s:number}, competitors: Array<{name:string, d:number, s:number}>, onPick?: (d:number, s:number) => void }} o
 */
export function valueChart(o) {
  const root = svg('svg', { viewBox: '0 0 340 330', class: 'vchart', 'aria-hidden': 'true', focusable: 'false' });

  // The value corner, then the quadrant lines between 2 and 3.
  const midX = L + 2 * CW;
  const midY = B - 2 * CH;
  root.append(
    svg('rect', { x: midX, y: T, width: R - midX, height: midY - T, class: 'vchart-value' }),
    svg('line', { x1: midX, y1: T, x2: midX, y2: B, class: 'vchart-mid' }),
    svg('line', { x1: L, y1: midY, x2: R, y2: midY, class: 'vchart-mid' }),
    svg('line', { x1: L, y1: B, x2: R + 6, y2: B, class: 'vchart-axis' }),
    svg('line', { x1: L, y1: B, x2: L, y2: T - 6, class: 'vchart-axis' }),
  );

  const label = (x, y, text, anchor, cls = '') => svg('text', { x, y, 'text-anchor': anchor, class: `vchart-corner ${cls}` }, text);
  root.append(
    // Outside the plot, so a dot in a corner cell never covers its name.
    label(L, T - 10, 'Commodity', 'start'),
    label(R, T - 10, 'Value', 'end', 'is-value'),
    label(L, B + 40, 'Pollution', 'start'),
    label(R, B + 40, 'Who cares', 'end'),
  );

  for (let v = 1; v <= 5; v += 1) {
    root.append(
      svg('text', { x: cx(v), y: B + 16, 'text-anchor': 'middle', class: 'vchart-tick' }, String(v)),
      svg('text', { x: L - 10, y: cy(v) + 4, 'text-anchor': 'end', class: 'vchart-tick' }, String(v)),
    );
  }
  root.append(
    svg('text', { x: (L + R) / 2, y: B + 40, 'text-anchor': 'middle', class: 'vchart-axis-label' }, 'Scarcity →'),
    svg('text', { x: 12, y: (T + B) / 2, 'text-anchor': 'middle', class: 'vchart-axis-label', transform: `rotate(-90 12 ${(T + B) / 2})` }, 'Desirability →'),
  );

  if (o.onPick) {
    for (let s = 1; s <= 5; s += 1) {
      for (let d = 1; d <= 5; d += 1) {
        root.append(svg('rect', {
          x: L + (s - 1) * CW, y: B - d * CH, width: CW, height: CH,
          class: 'vchart-cell',
          onclick: () => o.onPick(d, s),
        }));
      }
    }
  }

  // Competitors that share a cell are nudged apart so each stays legible.
  const taken = new Map();
  const spot = (d, s) => {
    const key = `${d}:${s}`;
    const n = taken.get(key) || 0;
    taken.set(key, n + 1);
    const offsets = [[0, 0], [16, -12], [-16, -12], [16, 12], [-16, 12]];
    const [dx, dy] = offsets[n % offsets.length];
    return [cx(s) + dx, cy(d) + dy];
  };
  if (o.you.d && o.you.s) spot(o.you.d, o.you.s);
  for (const c of o.competitors) {
    if (!c.d || !c.s) continue;
    const [x, y] = spot(c.d, c.s);
    root.append(
      svg('circle', { cx: x, cy: y, r: 11, class: 'vchart-them' }),
      svg('text', { x, y: y + 3.5, 'text-anchor': 'middle', class: 'vchart-them-text' }, initials(c.name)),
    );
  }
  if (o.you.d && o.you.s) {
    const x = cx(o.you.s);
    const y = cy(o.you.d);
    root.append(
      svg('circle', { cx: x, cy: y, r: 14, class: 'vchart-you' }),
      svg('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'vchart-you-text' }, 'You'),
    );
  }
  return root;
}
