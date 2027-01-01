import { byId, board } from './utils.js';
import { shapes, makeNode, paint, dimensions } from './elements.js';

export function workspace(select, moved) {
  const surface = byId('board');
  const view = byId('viewport');
  const nodes = new Map();

  surface.style.width = board.width + 'px';
  surface.style.height = board.height + 'px';

  let drag = null;

  function bounded(value, min, max) {
    return Math.max(min, Math.min(Math.round(value), max));
  }

  function place(item, x, y) {
    const size = dimensions(item);
    item.x = bounded(x, 0, board.width - size.width);
    item.y = bounded(y, 0, board.height - size.height);
  }

  function resize(item, width, height) {
    const shape = shapes[item.type];

    item.width = bounded(
      width,
      shape.minWidth,
      Math.min(600, board.width - item.x)
    );

    item.height = bounded(
      height,
      shape.minHeight,
      Math.min(400, board.height - item.y)
    );
  }

  function add(item) {
    const node = makeNode(item);
    const handle = document.createElement('span');

    handle.className = 'resize-handle';
    handle.setAttribute('role', 'group');
    handle.setAttribute('aria-label', 'Resize component using arrow keys');
    handle.tabIndex = 0;

    node.append(handle);
    nodes.set(item.id, node);
    surface.append(node);

    node.addEventListener('click', event => {
      if (event.target !== handle) select(item);
    });

    node.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;

      const rect = node.getBoundingClientRect();
      const size = dimensions(item);

      drag = {
        item,
        pointer: event.pointerId,
        resizing: event.target === handle,
        dx: event.clientX - rect.left,
        dy: event.clientY - rect.top,
        startX: event.clientX,
        startY: event.clientY,
        width: size.width,
        height: size.height
      };

      node.setPointerCapture(event.pointerId);
      select(item);
      event.preventDefault();
      if (drag.resizing) handle.focus();
    });

    node.addEventListener('pointermove', event => {
      if (!drag || drag.pointer !== event.pointerId || drag.item !== item) return;

      const rect = surface.getBoundingClientRect();
      const beforeX = item.x;
      const beforeY = item.y;
      const beforeSize = dimensions(item);

      if (drag.resizing) {
        const scaleX = rect.width / board.width;
        const scaleY = rect.height / board.height;

        resize(
          item,
          drag.width + (event.clientX - drag.startX) / scaleX,
          drag.height + (event.clientY - drag.startY) / scaleY
        );
      } else {
        const scaleX = rect.width / board.width;
        const scaleY = rect.height / board.height;

        place(
          item,
          (event.clientX - rect.left - drag.dx) / scaleX,
          (event.clientY - rect.top - drag.dy) / scaleY
        );
      }

      const afterSize = dimensions(item);

      if (
        beforeX !== item.x ||
        beforeY !== item.y ||
        beforeSize.width !== afterSize.width ||
        beforeSize.height !== afterSize.height
      ) {
        paint(node, item);
        moved(item);
      }
    });

    function stop(event) {
      if (drag?.pointer === event.pointerId && drag.item === item) {
        drag = null;
      }
    }

    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      node.addEventListener(name, stop);
    }

    handle.addEventListener('keydown', event => {
      const step = event.shiftKey ? 20 : 5;

      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
        return;
      }

      event.preventDefault();

      const size = dimensions(item);
      const beforeWidth = size.width;
      const beforeHeight = size.height;

      resize(
        item,
        size.width +
          (event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0),
        size.height +
          (event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0)
      );

      if (beforeWidth !== item.width || beforeHeight !== item.height) {
        paint(node, item);
        select(item);
        moved(item);
      }
    });
  }

  surface.addEventListener('pointerdown', event => {
    if (!drag && event.target === surface) select(null);
  });

  function insert(item) {
    const size = dimensions(item);
    const x = view.scrollLeft + (view.clientWidth - size.width) / 2;
    const y = view.scrollTop + (view.clientHeight - size.height) / 2;
    const available = [];

    for (
      let top = view.scrollTop + 10;
      top + size.height <= view.scrollTop + view.clientHeight;
      top += 20
    ) {
      for (
        let left = view.scrollLeft + 10;
        left + size.width <= view.scrollLeft + view.clientWidth;
        left += 20
      ) {
        if (left + size.width <= board.width && top + size.height <= board.height) {
          available.push({
            left,
            top,
            distance: Math.hypot(left - x, top - y)
          });
        }
      }
    }

    const boxes = Array.from(nodes.values(), node => node.getBoundingClientRect());
    const rect = surface.getBoundingClientRect();

    const spot = available
      .sort((a, b) => a.distance - b.distance)
      .find(({ left, top }) =>
        boxes.every(box =>
          box.right + 8 <= rect.left + left ||
          box.left >= rect.left + left + size.width + 8 ||
          box.bottom + 8 <= rect.top + top ||
          box.top >= rect.top + top + size.height + 8
        )
      );

    const shift = (nodes.size % 5) * 14;

    place(
      item,
      spot ? spot.left : x + shift,
      spot ? spot.top : y + shift
    );

    add(item);
    nodes.get(item.id).scrollIntoView({
      block: 'nearest',
      inline: 'nearest'
    });
  }

  function reset(items) {
    drag = null;
    nodes.clear();
    surface.replaceChildren();
    view.scrollTo(0, 0);

    items.forEach(add);

    if (items.length) {
      nodes.get(items[0].id).scrollIntoView({
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }

  function highlight(item) {
    for (const [id, node] of nodes) {
      node.setAttribute('aria-pressed', id === item?.id);
      node.querySelector('.resize-handle').hidden = id !== item?.id;
    }
  }

  function remove(item) {
    drag = null;
    nodes.get(item.id).remove();
    nodes.delete(item.id);
  }

  return {
    insert,
    reset,
    highlight,
    remove,
    update: item => paint(nodes.get(item.id), item)
  };
}
