import { board } from './utils.js';
import { joined, route } from './connections.js';

const svg = (name, className) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  if (className) node.setAttribute('class', className);
  return node;
};

// Draws the arrows on one SVG layer underneath the shapes.
export function connectors(surface, pick) {
  const layer = svg('svg', 'links');
  layer.setAttribute('width', board.width);
  layer.setAttribute('height', board.height);
  layer.setAttribute('aria-hidden', 'true');
  const groups = new Map();

  function create(link) {
    const group = svg('g', 'link');
    // The wide transparent line makes a thin arrow easy to click or tap.
    group.append(svg('path', 'hit'), svg('path', 'line'), svg('path', 'head'), svg('text'));
    group.addEventListener('click', () => pick(link));
    groups.set(link.id, group);
    layer.append(group);
    return group;
  }

  function draw(diagram, link) {
    const [hit, line, head, text] = (groups.get(link.id) || create(link)).children;
    const find = id => diagram.elements.find(item => item.id === id);
    const others = diagram.elements.filter(item => item.id !== link.from && item.id !== link.to);
    const { points, label } = route(find(link.from), find(link.to),
      joined(diagram.connections, link.to, link.from), others);
    const path = 'M' + points.map(({ x, y }) => x + ' ' + y).join('L');
    hit.setAttribute('d', path);
    line.setAttribute('d', path);
    const tip = points.at(-1);
    const before = points.at(-2);
    const turn = Math.atan2(tip.y - before.y, tip.x - before.x) * 180 / Math.PI;
    head.setAttribute('d', 'M0 0L-11 -5.5L-11 5.5Z');
    head.setAttribute('transform', 'translate(' + tip.x + ' ' + tip.y + ') rotate(' + turn + ')');
    text.setAttribute('x', label.x);
    text.setAttribute('y', label.y);
    text.textContent = link.label;
  }

  function render(diagram) {
    if (layer.parentNode !== surface) surface.prepend(layer);
    const current = new Set(diagram.connections.map(link => link.id));
    for (const [id, group] of groups) {
      if (current.has(id)) continue;
      group.remove();
      groups.delete(id);
    }
    diagram.connections.forEach(link => draw(diagram, link));
  }

  function highlight(link) {
    for (const [id, group] of groups) group.classList.toggle('active', id === link?.id);
  }

  return { render, highlight };
}
