import { board, byId, clamp } from './utils.js';

export const limits = { min: 0.2, max: 2 };
const steps = [0.2, 0.25, 0.33, 0.5, 0.67, 0.8, 1, 1.25, 1.5, 2];
const margin = 32;
// Height kept free at the bottom so the zoom controls do not cover a shape.
const controls = 56;

export const bound = scale => Math.min(limits.max, Math.max(limits.min, scale));

// The next preset above or below the current scale, which may lie between two presets.
export function step(scale, direction) {
  const gap = 0.001;
  const next = direction > 0 ? steps.find(value => value > scale + gap)
    : steps.findLast(value => value < scale - gap);
  return next ?? bound(scale);
}

// The box around a list of boxes, or the whole canvas when the list is empty.
export function extent(boxes) {
  if (!boxes.length) return { x: 0, y: 0, ...board };
  const x = Math.min(...boxes.map(box => box.left));
  const y = Math.min(...boxes.map(box => box.top));
  return {
    x,
    y,
    width: Math.max(...boxes.map(box => box.right)) - x,
    height: Math.max(...boxes.map(box => box.bottom)) - y
  };
}

// The largest scale that shows the whole box. Small diagrams are not enlarged past 100%.
export function fitScale(box, width, height) {
  return bound(Math.min(1, (width - margin * 2) / box.width, (height - margin * 2) / box.height));
}

// One wheel notch or a small pinch movement, as a multiplier. Lines are converted to pixels.
export function wheelFactor({ deltaY, deltaMode }) {
  const pixels = deltaMode === 1 ? deltaY * 16 : deltaY;
  return Math.exp(-Math.max(-40, Math.min(40, pixels)) * 0.006);
}

export function zoom() {
  const view = byId('viewport');
  const sheet = byId('sheet');
  const surface = byId('board');
  let scale = 1;

  // The sheet takes up the scaled size, so the scrollbars match what is visible.
  function apply() {
    sheet.style.width = board.width * scale + 'px';
    sheet.style.height = board.height * scale + 'px';
    surface.style.transform = scale === 1 ? '' : 'scale(' + scale + ')';
    const percent = Math.round(scale * 100) + '%';
    byId('zoom-reset').textContent = percent;
    byId('zoom-reset').setAttribute('aria-label', 'Zoom ' + percent + ', return to 100%');
    byId('zoom-out').disabled = scale <= limits.min;
    byId('zoom-in').disabled = scale >= limits.max;
  }

  // Converts a distance on screen to canvas pixels.
  const toCanvas = distance => distance / scale;

  // Converts a screen position to canvas pixels. The rectangle already includes scrolling.
  function locate(clientX, clientY) {
    const rect = surface.getBoundingClientRect();
    return { x: toCanvas(clientX - rect.left), y: toCanvas(clientY - rect.top) };
  }

  // Scrolls so that a canvas point appears at a screen position, as far as the edges allow.
  function align(point, clientX, clientY) {
    const rect = surface.getBoundingClientRect();
    view.scrollLeft += rect.left + point.x * scale - clientX;
    view.scrollTop += rect.top + point.y * scale - clientY;
  }

  function middle() {
    const rect = view.getBoundingClientRect();
    return [rect.left + view.clientWidth / 2, rect.top + view.clientHeight / 2];
  }

  // Changes the scale while the canvas point under `at` stays where it is.
  function set(next, at = middle()) {
    const point = locate(...at);
    scale = bound(next);
    apply();
    align(point, ...at);
  }

  function fit(boxes) {
    const box = extent(boxes);
    scale = fitScale(box, view.clientWidth, view.clientHeight - controls);
    apply();
    const [x, y] = middle();
    align({ x: box.x + box.width / 2, y: box.y + box.height / 2 }, x, y - controls / 2);
  }

  // The part of the canvas on screen, in canvas pixels.
  function visible() {
    const rect = view.getBoundingClientRect();
    const start = locate(rect.left, rect.top);
    const end = locate(rect.left + view.clientWidth, rect.top + view.clientHeight);
    const left = clamp(start.x, board.width);
    const top = clamp(start.y, board.height);
    return { left, top, width: clamp(end.x, board.width) - left, height: clamp(end.y, board.height) - top };
  }

  // Browsers report a trackpad pinch as a wheel event with Ctrl held.
  view.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    set(scale * wheelFactor(event), [event.clientX, event.clientY]);
  }, { passive: false });

  byId('zoom-out').onclick = () => set(step(scale, -1));
  byId('zoom-in').onclick = () => set(step(scale, 1));
  byId('zoom-reset').onclick = () => set(1);
  apply();
  return { toCanvas, locate, visible, fit, home: () => view.scrollTo(0, 0) };
}
