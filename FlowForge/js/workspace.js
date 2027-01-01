
import { byId, clamp, board } from './utils.js';
import { shapes, makeNode, paint } from './elements.js';

export function workspace(select, moved) {
  const surface = byId('board');
  const view = byId('viewport');
  const nodes = new Map();

  surface.style.width = board.width + 'px';
  surface.style.height = board.height + 'px';

  let drag = null;

  function place(item, x, y) {
    const shape = shapes[item.type];

    item.x = clamp(
      Math.round(x),
      board.width - shape.width
    );

    item.y = clamp(
      Math.round(y),
      board.height - shape.height
    );
  }

  function add(item) {
    const node = makeNode(item);

    nodes.set(item.id, node);
    surface.append(node);

    node.addEventListener('click', () => {
      select(item);
    });

    node.addEventListener('pointerdown', event => {
      if (
        drag ||
        !event.isPrimary ||
        event.button !== 0
      ) return;

      const rect = node.getBoundingClientRect();

      drag = {
        item,
        pointer: event.pointerId,
        dx: event.clientX - rect.left,
        dy: event.clientY - rect.top,
        startX: item.x,
        startY: item.y
      };

      node.setPointerCapture(event.pointerId);

      select(item);
    });

    node.addEventListener('pointermove', event => {
      if (
        !drag ||
        drag.pointer !== event.pointerId ||
        drag.item !== item
      ) return;

      // The surface rectangle already includes scroll offsets.
      const rect = surface.getBoundingClientRect();

      const beforeX = item.x;
      const beforeY = item.y;

      place(
        item,
        event.clientX - rect.left - drag.dx,
        event.clientY - rect.top - drag.dy
      );

      if (
        beforeX !== item.x ||
        beforeY !== item.y
      ) {
        node.style.transform =
          'translate(' + item.x + 'px,' + item.y + 'px)';

        moved(item);
      }
    });

    function stop(event) {
      if (
        !drag ||
        drag.pointer !== event.pointerId ||
        drag.item !== item
      ) return;

      const changedPosition =
        drag.startX !== item.x ||
        drag.startY !== item.y;

      drag = null;

      if (changedPosition) {
        // Notify the application that the drag has finished.
        surface.dispatchEvent(
          new CustomEvent('flowforge:moveend', {
            detail: {
              item,
              x: item.x,
              y: item.y
            }
          })
        );
      }
    }

    for (const name of [
      'pointerup',
      'pointercancel',
      'lostpointercapture'
    ]) {
      node.addEventListener(name, stop);
    }
  }

  // Deselect when clicking an empty part of the canvas.
  surface.addEventListener('pointerdown', event => {
    if (!drag && event.target === surface) {
      select(null);
    }
  });

  function insert(item) {
    const shape = shapes[item.type];

    const x =
      view.scrollLeft +
      (view.clientWidth - shape.width) / 2;

    const y =
      view.scrollTop +
      (view.clientHeight - shape.height) / 2;

    // Find the nearest available position.
    const available = [];

    for (
      let top = view.scrollTop + 10;
      top + shape.height <= view.scrollTop + view.clientHeight;
      top += 20
    ) {
      for (
        let left = view.scrollLeft + 10;
        left + shape.width <= view.scrollLeft + view.clientWidth;
        left += 20
      ) {
        if (
          left + shape.width <= board.width &&
          top + shape.height <= board.height
        ) {
          available.push({
            left,
            top,
            distance: Math.hypot(left - x, top - y)
          });
        }
      }
    }

    const boxes = Array.from(
      nodes.values(),
      node => node.getBoundingClientRect()
    );

    const rect = surface.getBoundingClientRect();

    const spot = available
      .sort((a, b) => a.distance - b.distance)
      .find(({ left, top }) =>
        boxes.every(box =>
          box.right + 8 <= rect.left + left ||
          box.left >= rect.left + left + shape.width + 8 ||
          box.bottom + 8 <= rect.top + top ||
          box.top >= rect.top + top + shape.height + 8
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
      node.setAttribute(
        'aria-pressed',
        id === item?.id
      );
    }
  }

  function remove(item) {
    drag = null;

    const node = nodes.get(item.id);

    if (node) {
      node.remove();
      nodes.delete(item.id);
    }
  }

  function update(item) {
    const node = nodes.get(item.id);

    if (node) {
      paint(node, item);
    }
  }

  return {
    insert,
    reset,
    highlight,
    remove,
    update
  };
}
