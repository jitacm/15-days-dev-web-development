import { byId, board, promptUser } from './utils.js';
import { shapes, preview, createElement, sampleDiagram } from './elements.js';
import { workspace } from './workspace.js';
import { inspect, coordinates, bindProperties } from './properties.js';
import { load, save } from './storage.js';

const blank = () => ({ name: 'Untitled diagram', elements: [] });
const nameInput = byId('name');
const compact = matchMedia('(max-width: 1020px)');
let diagram;
let selected = null;
let dirty = false;

const canvas = workspace(select, item => {
  coordinates(item);
  inspect(item);
  if (!dirty) changed();
});

function status(saved, message) {
  document.body.classList.toggle('saved', saved);
  byId('state').textContent = saved ? 'Saved' : 'Unsaved';
  byId('local').textContent = message || (saved ? 'Saved locally' : 'Not saved');
}

function changed() {
  dirty = true;
  status(false);
}

function summary() {
  const count = diagram.elements.length;
  byId('empty').hidden = count > 0;
  byId('count').textContent = count + (count === 1 ? ' element' : ' elements');
  byId('selection').textContent = selected
    ? shapes[selected.type].name + ' · ' + (selected.label || 'Unlabelled')
    : 'No selection';
  byId('clear').disabled = count === 0;
}

function select(item) {
  selected = item;
  canvas.highlight(item);
  inspect(item);
  summary();
}

function openDiagram(data) {
  diagram = data;
  nameInput.value = data.name;
  canvas.reset(data.elements);
  select(null);
}

function panels(left, right) {
  byId('library').hidden = !left;
  byId('inspector').hidden = !right;
  byId('left').setAttribute('aria-expanded', left);
  byId('right').setAttribute('aria-expanded', right);
  const overlay = compact.matches && (left || right);
  byId('shade').hidden = !overlay;
  document.querySelector('.center').inert = overlay;
  if (overlay) byId(left ? 'library' : 'inspector').querySelector('button').focus();
}

function closePanel(side) {
  panels(
    side !== 'left' && !byId('library').hidden,
    side !== 'right' && !byId('inspector').hidden
  );
  byId(side).focus();
}

function closeOverlay() {
  if (!byId('shade').hidden) {
    closePanel(byId('library').hidden ? 'right' : 'left');
  }
}

byId('left').onclick = () =>
  panels(byId('library').hidden, !compact.matches && !byId('inspector').hidden);

byId('right').onclick = () =>
  panels(!compact.matches && !byId('library').hidden, byId('inspector').hidden);

byId('library').querySelector('[data-close]').onclick = () => closePanel('left');
byId('inspector').querySelector('[data-close]').onclick = () => closePanel('right');
byId('shade').onclick = closeOverlay;

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !byId('dialog').open) closeOverlay();
});

function layout() {
  panels(!compact.matches, !compact.matches);
}

compact.addEventListener('change', layout);
layout();

for (const [type, shape] of Object.entries(shapes)) {
  const button = document.createElement('button');
  button.append(preview(type), shape.name);

  button.onclick = () => {
    closeOverlay();
    const item = createElement(type, 0, 0);
    diagram.elements.push(item);
    canvas.insert(item);
    select(item);
    changed();
  };

  byId('tiles').append(button);
}

bindProperties((field, value) => {
  if (!selected) return;

  if (field === 'width' || field === 'height') {
    const shape = shapes[selected.type];
    const isWidth = field === 'width';

    const minimum = isWidth ? shape.minWidth : shape.minHeight;
    const maximum = Math.min(
      isWidth ? 600 : 400,
      (isWidth ? board.width : board.height) -
        (isWidth ? selected.x : selected.y)
    );

    const numeric = Number(value);

    if (!Number.isFinite(numeric)) return;

    selected[field] = Math.max(
      minimum,
      Math.min(Math.round(numeric), maximum)
    );
  } else {
    selected[field] = value;
  }

  canvas.update(selected);
  coordinates(selected);
  inspect(selected);
  summary();
  changed();
}, () => {
  if (!selected) return;

  canvas.remove(selected);
  diagram.elements = diagram.elements.filter(item => item.id !== selected.id);
  select(null);
  changed();
  closeOverlay();
});

nameInput.oninput = () => {
  diagram.name = nameInput.value.trim() || 'Untitled diagram';
  changed();
};

nameInput.onblur = () => {
  nameInput.value = diagram.name;
};

function replace(title, action, factory) {
  closeOverlay();

  const apply = () => {
    openDiagram(factory());
    changed();
  };

  if (dirty) {
    promptUser(
      title,
      'Unsaved edits will be discarded. The local save stays unchanged until you press Save.',
      action,
      apply
    );
  } else {
    apply();
  }
}

byId('new').onclick = () => replace('Start a new diagram?', 'New diagram', blank);

byId('sample').onclick = byId('try').onclick = () =>
  replace('Load the sample?', 'Load sample', sampleDiagram);

byId('clear').onclick = () => {
  closeOverlay();

  promptUser(
    'Clear workspace?',
    'Remove every element from this diagram? The diagram name will stay the same.',
    'Clear',
    () => {
      openDiagram({ name: diagram.name, elements: [] });
      changed();
    }
  );
};

byId('about').onclick = () =>
  promptUser(
    'About FlowForge',
    'Visual Workflow Builder · JIT ACM 15 Days Dev Challenge 2026. Choose a shape, drag it on the canvas and edit it in Properties. Save replaces the single diagram stored in this browser for this site.',
    'Close'
  );

byId('save').onclick = () => {
  try {
    save(diagram);
    dirty = false;
    status(true);
  } catch {
    status(false, 'Save failed');
    promptUser(
      'Could not save',
      'Your diagram is still open. Check available browser storage and site permissions before trying again.',
      'Close'
    );
  }
};

byId('size').textContent = board.width + ' × ' + board.height + ' px';

try {
  const saved = load();
  openDiagram(saved || blank());
  status(Boolean(saved));
} catch {
  openDiagram(blank());
  status(false, 'Could not restore');

  promptUser(
    'Could not restore',
    'The saved data is unreadable or unavailable. A blank diagram is open. Saving will replace any existing copy.',
    'Close'
  );
}
