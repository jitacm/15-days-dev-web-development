import { ink, uniqueId } from './utils.js';

export const shapes = {
  process: { name: 'Process', width: 164, height: 76, minWidth: 100, minHeight: 52, fill: '#e0e7ff', stroke: '#6366f1' },
  decision: { name: 'Decision', width: 188, height: 140, minWidth: 120, minHeight: 90, fill: '#fef3c7', stroke: '#d97706' },
  terminal: { name: 'Start / End', width: 160, height: 68, minWidth: 100, minHeight: 48, fill: '#ccfbf1', stroke: '#0d9488' },
  text: { name: 'Text', width: 172, height: 72, minWidth: 100, minHeight: 48, fill: '#f1f5f9', stroke: '#94a3b8' }
};

export function dimensions(item) {
  const shape = shapes[item.type];
  return {
    width: Number.isInteger(item.width) ? item.width : shape.width,
    height: Number.isInteger(item.height) ? item.height : shape.height
  };
}

export function createElement(type, x, y, label = shapes[type].name) {
  return {
    id: uniqueId(),
    type,
    x,
    y,
    label,
    color: shapes[type].fill,
    width: shapes[type].width,
    height: shapes[type].height
  };
}

export function sampleDiagram() {
  return {
    name: 'Library checkout',
    elements: [
      createElement('text', 40, 30, 'Library desk'),
      createElement('terminal', 46, 135, 'Start'),
      createElement('process', 44, 243, 'Scan book'),
      createElement('decision', 32, 355, 'Available?'),
      createElement('process', 44, 534, 'Yes · Issue book'),
      createElement('terminal', 46, 650, 'End'),
      createElement('process', 276, 387, 'No · Reserve')
    ]
  };
}

export function preview(type, customWidth, customHeight) {
  const shape = shapes[type];
  const width = customWidth || shape.width;
  const height = customHeight || shape.height;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');

  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const outline = document.createElementNS(ns, type === 'decision' ? 'polygon' : 'rect');

  if (type === 'decision') {
    outline.setAttribute(
      'points',
      `${width / 2},4 ${width - 4},${height / 2} ${width / 2},${height - 4} 4,${height / 2}`
    );
  } else {
    outline.setAttribute('x', 4);
    outline.setAttribute('y', 4);
    outline.setAttribute('width', width - 8);
    outline.setAttribute('height', height - 8);
    outline.setAttribute('rx', type === 'terminal' ? Math.min(30, height / 2) : 7);
    if (type === 'text') outline.setAttribute('stroke-dasharray', '6 4');
  }

  outline.setAttribute('fill', shape.fill);
  outline.setAttribute('stroke', shape.stroke);
  outline.setAttribute('stroke-width', 2);
  svg.append(outline);
  return svg;
}

export function paint(node, item) {
  const { width, height } = dimensions(item);

  node.style.transform = `translate(${item.x}px,${item.y}px)`;
  node.style.width = width + 'px';
  node.style.height = height + 'px';

  const oldPreview = node.firstElementChild;
  const newPreview = preview(item.type, width, height);
  oldPreview.replaceWith(newPreview);

  node.style.color = ink(item.color);

  const label = node.querySelector('.node-label');
  label.textContent = item.label;
  label.style.fontSize = item.label.length > 20 ? '11px' : '14px';
  label.style.lineHeight = item.label.length > 20 ? '13px' : '17px';

  node.setAttribute('aria-label', shapes[item.type].name + ' ' + item.label);
}

export function makeNode(item) {
  const node = document.createElement('button');
  node.className = 'node ' + item.type;

  const label = document.createElement('span');
  label.className = 'node-label';

  node.append(preview(item.type), label);
  paint(node, item);

  return node;
}
