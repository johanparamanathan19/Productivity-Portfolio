/**
 * Tiny DOM builders shared by the tools that draw their views in script
 * (How to Manifest, Game Theory, Value Generation, the command palette).
 *
 *   h('p', { class: 'x', onclick: fn }, 'text', node, [more, nodes])
 *   svg('circle', { cx: 4, cy: 4, r: 2 })
 *
 * Children may be nested arrays; null, false and '' are skipped, so
 * conditional pieces can be written inline.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false || child === '') continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/**
 * Build an HTML element.
 * Attributes starting with "on" become listeners; `class` and `text` are
 * shorthands; non-string values for real properties (e.g. `open: true`)
 * are set as properties; everything else becomes an attribute.
 */
export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key in node && typeof value !== 'string') node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  append(node, children);
  return node;
}

/** Build an SVG element. Every attribute is set as an attribute. */
export function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, String(value));
  }
  append(node, children);
  return node;
}

/** Add `value` to `list` if missing, remove it if present. Mutates. */
export function toggleIn(list, value) {
  const i = list.indexOf(value);
  if (i === -1) list.push(value);
  else list.splice(i, 1);
}

let seq = 0;
/** A page-unique id for pairing labels with inputs. */
export const uid = (prefix = 'f') => `${prefix}-${++seq}`;

/** True for a string with something other than whitespace in it. */
export const filled = (s) => typeof s === 'string' && s.trim() !== '';
