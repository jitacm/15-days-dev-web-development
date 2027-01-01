import { board } from './utils.js';
import { shapes } from './elements.js';
import { validConnections } from './connections.js';

const key = 'flowforge.diagram.v1';

export function validDiagram(data) {
  if (!data || typeof data.name !== 'string' || !data.name.trim() ||
      data.name.length > 60 || !Array.isArray(data.elements)) return false;
  const ids = new Set();
  const elementsValid = data.elements.every(item => {
    if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id) ||
        typeof item.type !== 'string' || !Object.hasOwn(shapes, item.type)) return false;
    ids.add(item.id);
    const { width, height } = shapes[item.type];
    return Number.isInteger(item.x) && item.x >= 0 && item.x <= board.width - width &&
      Number.isInteger(item.y) && item.y >= 0 && item.y <= board.height - height &&
      typeof item.label === 'string' && item.label.length <= 32 &&
      typeof item.color === 'string' && /^#[0-9a-f]{6}$/i.test(item.color);
  });
  // Diagrams saved before connections existed have no list.
  return elementsValid && (data.connections === undefined || validConnections(data.connections, ids));
}

export function load() {
  const raw = localStorage.getItem(key);
  if (raw === null) return null;
  const diagram = JSON.parse(raw);
  if (!validDiagram(diagram)) throw new Error('Invalid diagram');
  diagram.connections ??= [];
  return diagram;
}

export function save(diagram) {
  if (!validDiagram(diagram)) throw new Error('Invalid diagram');
  localStorage.setItem(key, JSON.stringify(diagram));
}
