import { uniqueId } from './utils.js';
import { shapes } from './elements.js';

export const labelLimit = 24;
// Two shapes linked both ways get parallel arrows instead of one on top of the other.
const spread = 14;
// Outlines are drawn 4px inside the bounding box.
const inset = 4;
// Room for the arrowhead after a corner.
const clearance = 16;

export function createConnection(from, to, label = '') {
  return { id: uniqueId(), from, to, label };
}

export const touching = (connections, id) => connections.filter(link => link.from === id || link.to === id);

export const joined = (connections, from, to) => connections.some(link => link.from === from && link.to === to);

export function validConnections(connections, elementIds) {
  if (!Array.isArray(connections)) return false;
  const ids = new Set();
  const pairs = new Set();
  return connections.every(link => {
    if (!link || typeof link.id !== 'string' || !link.id || ids.has(link.id) ||
        !elementIds.has(link.from) || !elementIds.has(link.to) || link.from === link.to ||
        typeof link.label !== 'string' || link.label.length > labelLimit) return false;
    const pair = JSON.stringify([link.from, link.to]);
    if (pairs.has(pair)) return false;
    ids.add(link.id);
    pairs.add(pair);
    return true;
  });
}

// The point where an arrow meets a shape, `offset` away from the middle of one side.
function port(box, side, offset) {
  const vertical = side === 'top' || side === 'bottom';
  // A diamond recedes from its bounding box away from its corners.
  const slope = box.type !== 'decision' ? 0 : vertical
    ? (box.height / 2 - inset) / (box.width / 2 - inset) : (box.width / 2 - inset) / (box.height / 2 - inset);
  const depth = inset + Math.abs(offset) * slope;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  if (side === 'top') return { x: x + offset, y: box.y + depth };
  if (side === 'bottom') return { x: x + offset, y: box.y + box.height - depth };
  if (side === 'left') return { x: box.x + depth, y: y + offset };
  return { x: box.x + box.width - depth, y: y + offset };
}

// Every segment is horizontal or vertical, so its bounding box is the segment itself.
const crosses = (points, box) => points.slice(1).some((end, i) => {
  const start = points[i];
  return Math.max(start.x, end.x) > box.x && Math.min(start.x, end.x) < box.x + box.width &&
    Math.max(start.y, end.y) > box.y && Math.min(start.y, end.y) < box.y + box.height;
});

// Returns the corner points of an arrow and the place for its label, in canvas pixels.
// Takes the first simple path that avoids the other shapes, or the most direct one if none does.
export function route(from, to, paired = false, others = []) {
  const [a, b, ...boxes] = [from, to, ...others].map(item => {
    const { width, height } = shapes[item.type];
    return { type: item.type, x: item.x, y: item.y, width, height };
  });
  const gapX = Math.max(b.x - a.x - a.width, a.x - b.x - b.width);
  const gapY = Math.max(b.y - a.y - a.height, a.y - b.y - b.height);
  const right = b.x + b.width / 2 >= a.x + a.width / 2;
  const below = b.y + b.height / 2 >= a.y + a.height / 2;
  const offsetX = paired ? (below ? spread : -spread) : 0;
  const offsetY = paired ? (right ? spread : -spread) : 0;
  const [outX, inX] = right ? ['right', 'left'] : ['left', 'right'];
  const [outY, inY] = below ? ['bottom', 'top'] : ['top', 'bottom'];

  const upright = () => {
    const start = port(a, outY, offsetX);
    const end = port(b, inY, offsetX);
    const y = (start.y + end.y) / 2;
    return start.x === end.x ? [start, end] : [start, { x: start.x, y }, { x: end.x, y }, end];
  };
  const sideways = () => {
    const start = port(a, outX, offsetY);
    const end = port(b, inX, offsetY);
    const x = (start.x + end.x) / 2;
    return start.y === end.y ? [start, end] : [start, { x, y: start.y }, { x, y: end.y }, end];
  };

  const paths = gapY >= gapX ? [upright()] : [sideways()];
  // One-corner paths need the shapes to be clear of each other on both axes.
  const down = port(a, outY, offsetX);
  const across = port(b, inX, offsetY);
  if ((right ? across.x - down.x : down.x - across.x) > clearance &&
      (below ? across.y - down.y : down.y - across.y) > clearance) {
    paths.push([down, { x: down.x, y: across.y }, across]);
  }
  const out = port(a, outX, offsetY);
  const into = port(b, inY, offsetX);
  if ((right ? into.x - out.x : out.x - into.x) > clearance &&
      (below ? into.y - out.y : out.y - into.y) > clearance) {
    paths.push([out, { x: into.x, y: out.y }, into]);
  }
  if (Math.min(gapX, gapY) > clearance) paths.push(gapY >= gapX ? sideways() : upright());

  const points = paths.find(path => !boxes.some(box => crosses(path, box))) || paths[0];
  return { points, label: labelPoint(points, paired) };
}

// The label sits on the longest segment. On straight pairs it stays nearer its starting shape.
function labelPoint(points, paired) {
  const length = i => Math.abs(points[i + 1].x - points[i].x) + Math.abs(points[i + 1].y - points[i].y);
  let longest = 0;
  for (let i = 1; i < points.length - 1; i += 1) if (length(i) > length(longest)) longest = i;
  const share = paired && points.length === 2 ? 0.35 : 0.5;
  const [start, end] = [points[longest], points[longest + 1]];
  return { x: start.x + (end.x - start.x) * share, y: start.y + (end.y - start.y) * share };
}
