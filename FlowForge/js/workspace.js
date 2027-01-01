import { byId, clamp, board } from './utils.js';
import { shapes, makeNode, paint } from './elements.js';

export function workspace(select, moved, getSelected) {
  const surface = byId('board');
  const view = byId('viewport');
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
    node.addEventListener('click', event => {
      if (event.detail === 0) select(item);
    });
    node.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;

      if (event.ctrlKey || event.metaKey) {
        select({ item, toggle: true });
        return;
      }

      const currentSelection = getSelected();

      if (!currentSelection.some(selectedItem => selectedItem.id === item.id)) {
        select(item);
      }

      const group = getSelected();
      const rect = node.getBoundingClientRect();

      drag = {
        items: group.map(selectedItem => ({
          item: selectedItem,
          x: selectedItem.x,
          y: selectedItem.y
        })),
        pointer: event.pointerId,
        dx: event.clientX - rect.left,
        dy: event.clientY - rect.top,
        startX: item.x,
        startY: item.y
      };

      node.setPointerCapture(event.pointerId);
    });
    node.addEventListener('pointermove', event => {
      if (!drag || drag.pointer !== event.pointerId) return;

      const rect = surface.getBoundingClientRect();
      const deltaX = event.clientX - rect.left - drag.dx - drag.startX;
      const deltaY = event.clientY - rect.top - drag.dy - drag.startY;

      const minX = Math.max(...drag.items.map(({ x, item }) => -x));
      const minY = Math.max(...drag.items.map(({ y, item }) => -y));
      const maxX = Math.min(...drag.items.map(({ x, item }) =>
        board.width - shapes[item.type].width - x));
      const maxY = Math.min(...drag.items.map(({ y, item }) =>
        board.height - shapes[item.type].height - y));

      const moveX = Math.max(minX, Math.min(deltaX, maxX));
      const moveY = Math.max(minY, Math.min(deltaY, maxY));

      for (const entry of drag.items) {
        entry.item.x = entry.x + moveX;
        entry.item.y = entry.y + moveY;

        const element = nodes.get(entry.item.id);
        element.style.transform =
          'translate(' + entry.item.x + 'px,' + entry.item.y + 'px)';
      }

      if (moveX !== 0 || moveY !== 0) {
        drag.items.forEach(({ item }) => moved(item));
      }
    });
    function stop(event) {
      if (drag?.pointer === event.pointerId) {
        drag = null;
      }
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      node.addEventListener(name, stop);
    }
  }

  surface.addEventListener('pointerdown', event => {
    if (!drag && event.target === surface) select(null);
  });

  function insert(item) {
    const shape = shapes[item.type];
    const x = view.scrollLeft + (view.clientWidth - shape.width) / 2;
    const y = view.scrollTop + (view.clientHeight - shape.height) / 2;
    // Prefer the nearest free position inside the visible rectangle.
    const available = [];
    for (let top = view.scrollTop + 10; top + shape.height <= view.scrollTop + view.clientHeight; top += 20) {
      for (let left = view.scrollLeft + 10; left + shape.width <= view.scrollLeft + view.clientWidth; left += 20) {
        if (left + shape.width <= board.width && top + shape.height <= board.height) {
          available.push({ left, top, distance: Math.hypot(left - x, top - y) });
        }
      }
    }
    const boxes = Array.from(nodes.values(), node => node.getBoundingClientRect());
    const rect = surface.getBoundingClientRect();
    const spot = available.sort((a, b) => a.distance - b.distance).find(({ left, top }) =>
      boxes.every(box => box.right + 8 <= rect.left + left || box.left >= rect.left + left + shape.width + 8 ||
        box.bottom + 8 <= rect.top + top || box.top >= rect.top + top + shape.height + 8));
    const shift = (nodes.size % 5) * 14;
    place(item, spot ? spot.left : x + shift, spot ? spot.top : y + shift);
    add(item);
    nodes.get(item.id).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function reset(items) {
    drag = null;
    nodes.clear();
    surface.replaceChildren();
    view.scrollTo(0, 0);
    items.forEach(add);
    if (items.length) nodes.get(items[0].id).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function highlight(items) {
    const selectedIds = new Set(items.map(item => item.id));

    for (const [id, node] of nodes) {
      node.setAttribute('aria-pressed', selectedIds.has(id));
    }
  }

  function remove(item) {
    drag = null;
    nodes.get(item.id).remove();
    nodes.delete(item.id);
  }

  return { insert, reset, highlight, remove, update: item => paint(nodes.get(item.id), item) };
}
