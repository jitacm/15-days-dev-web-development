import { byId, clamp, board } from './utils.js';
import { shapes, makeNode, paint } from './elements.js';
import { zoom } from './zoom.js';

export function workspace(select, moved) {
  const surface = byId('board');
  const view = zoom();
  const nodes = new Map();
  surface.style.width = board.width + 'px';
  surface.style.height = board.height + 'px';
  let drag = null;

  function place(item, x, y) {
    const shape = shapes[item.type];
    item.x = clamp(Math.round(x), board.width - shape.width);
    item.y = clamp(Math.round(y), board.height - shape.height);
  }

  function add(item) {
    const node = makeNode(item);
    nodes.set(item.id, node);
    surface.append(node);
    node.addEventListener('click', () => select(item));
    node.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      const rect = node.getBoundingClientRect();
      drag = { item, pointer: event.pointerId, dx: view.toCanvas(event.clientX - rect.left),
        dy: view.toCanvas(event.clientY - rect.top) };
      node.setPointerCapture(event.pointerId);
      select(item);
    });
    node.addEventListener('pointermove', event => {
      if (!drag || drag.pointer !== event.pointerId || drag.item !== item) return;
      const point = view.locate(event.clientX, event.clientY);
      const beforeX = item.x;
      const beforeY = item.y;
      place(item, point.x - drag.dx, point.y - drag.dy);
      if (beforeX !== item.x || beforeY !== item.y) {
        node.style.transform = 'translate(' + item.x + 'px,' + item.y + 'px)';
        moved(item);
      }
    });
    function stop(event) {
      if (drag?.pointer === event.pointerId && drag.item === item) drag = null;
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      node.addEventListener(name, stop);
    }
  }

  surface.addEventListener('pointerdown', event => {
    if (!drag && event.target === surface) select(null);
  });

  // Where every shape is, in canvas pixels.
  function outlines() {
    return Array.from(nodes.values(), node => {
      const rect = node.getBoundingClientRect();
      const start = view.locate(rect.left, rect.top);
      const end = view.locate(rect.right, rect.bottom);
      return { left: start.x, top: start.y, right: end.x, bottom: end.y };
    });
  }

  byId('zoom-fit').onclick = () => view.fit(outlines());

  function insert(item) {
    const shape = shapes[item.type];
    const area = view.visible();
    const x = area.left + (area.width - shape.width) / 2;
    const y = area.top + (area.height - shape.height) / 2;
    // Prefer the nearest free position inside the visible rectangle.
    const available = [];
    for (let top = area.top + 10; top + shape.height <= area.top + area.height; top += 20) {
      for (let left = area.left + 10; left + shape.width <= area.left + area.width; left += 20) {
        if (left + shape.width <= board.width && top + shape.height <= board.height) {
          available.push({ left, top, distance: Math.hypot(left - x, top - y) });
        }
      }
    }
    const boxes = outlines();
    const spot = available.sort((a, b) => a.distance - b.distance).find(({ left, top }) =>
      boxes.every(box => box.right + 8 <= left || box.left >= left + shape.width + 8 ||
        box.bottom + 8 <= top || box.top >= top + shape.height + 8));
    const shift = (nodes.size % 5) * 14;
    place(item, spot ? spot.left : x + shift, spot ? spot.top : y + shift);
    add(item);
    nodes.get(item.id).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function reset(items) {
    drag = null;
    nodes.clear();
    surface.replaceChildren();
    view.home();
    items.forEach(add);
    if (items.length) nodes.get(items[0].id).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function highlight(item) {
    for (const [id, node] of nodes) node.setAttribute('aria-pressed', id === item?.id);
  }

  function remove(item) {
    drag = null;
    nodes.get(item.id).remove();
    nodes.delete(item.id);
  }

  return { insert, reset, highlight, remove, update: item => paint(nodes.get(item.id), item) };
}
