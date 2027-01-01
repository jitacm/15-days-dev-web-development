import { ink, uniqueId } from './utils.js';
import { createConnection } from './connections.js';

export const shapes = {
  process: { name: 'Process', width: 164, height: 76, fill: '#e0e7ff', stroke: '#6366f1' },
  decision: { name: 'Decision', width: 188, height: 140, fill: '#fef3c7', stroke: '#d97706' },
  terminal: { name: 'Start / End', width: 160, height: 68, fill: '#ccfbf1', stroke: '#0d9488' },
  text: { name: 'Text', width: 172, height: 72, fill: '#f1f5f9', stroke: '#94a3b8' }
};

export function createElement(type, x, y, label = shapes[type].name) {
  return { id: uniqueId(), type, x, y, label, color: shapes[type].fill };
}

export function sampleDiagram() {
  const elements = [
    createElement('text', 40, 30, 'Library desk'),
    createElement('terminal', 46, 135, 'Start'),
    createElement('process', 44, 243, 'Scan book'),
    createElement('decision', 32, 355, 'Available?'),
    createElement('process', 44, 534, 'Yes · Issue book'),
    createElement('terminal', 46, 650, 'End'),
    createElement('process', 276, 387, 'No · Reserve')
  ];
  const [, start, scan, available, issue, end, reserve] = elements.map(item => item.id);
  return {
    name: 'Library checkout',
    elements,
    connections: [[start, scan], [scan, available], [available, issue], [issue, end], [available, reserve]]
      .map(([from, to]) => createConnection(from, to))
  };
}

// The same SVG geometry is used in the library and the workspace.
export function preview(type) {
  const { width, height, fill, stroke } = shapes[type];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
  svg.setAttribute('aria-hidden', 'true');
  const outline = document.createElementNS(ns, type === 'decision' ? 'polygon' : 'rect');
  if (type === 'decision') {
    outline.setAttribute('points', '94,4 184,70 94,136 4,70');
  } else {
    outline.setAttribute('x', 4);
    outline.setAttribute('y', 4);
    outline.setAttribute('width', width - 8);
    outline.setAttribute('height', height - 8);
    outline.setAttribute('rx', type === 'terminal' ? 30 : 7);
    if (type === 'text') outline.setAttribute('stroke-dasharray', '6 4');
  }
  outline.setAttribute('fill', fill);
  outline.setAttribute('stroke', stroke);
  outline.setAttribute('stroke-width', 2);
  svg.append(outline);
  return svg;
}

export function paint(node, item) {
  node.style.transform = 'translate(' + item.x + 'px,' + item.y + 'px)';
  node.firstElementChild.firstElementChild.setAttribute('fill', item.color);
  node.style.color = ink(item.color);
  const label = node.lastElementChild;
  label.textContent = item.label;
  label.style.fontSize = item.label.length > 20 ? '11px' : '14px';
  label.style.lineHeight = item.label.length > 20 ? '13px' : '17px';
  node.setAttribute('aria-label', shapes[item.type].name + ' ' + item.label);
}

export function makeNode(item) {
  const shape = shapes[item.type];
  const node = document.createElement('button');
  node.className = 'node ' + item.type;
  node.style.width = shape.width + 'px';
  node.style.height = shape.height + 'px';
  node.append(preview(item.type), document.createElement('span'));
  paint(node, item);
  return node;
}
