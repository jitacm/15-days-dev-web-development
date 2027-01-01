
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

const undoStack = [];
const redoStack = [];
const HISTORY_LIMIT = 100;

let pendingMove = null;

const clone = data => JSON.parse(JSON.stringify(data));

function snapshot() {
  return clone(diagram);
}

function updateHistoryButtons() {
  byId('undo').disabled = undoStack.length === 0;
  byId('redo').disabled = redoStack.length === 0;
}

function commitHistory(previous) {
  if (JSON.stringify(previous) === JSON.stringify(diagram)) return;

  undoStack.push(previous);

  if (undoStack.length > HISTORY_LIMIT) {
    undoStack.shift();
  }

  redoStack.length = 0;
  updateHistoryButtons();
}

function recordChange(callback) {
  const previous = snapshot();

  callback();

  commitHistory(previous);
}

function status(saved, message) {
  document.body.classList.toggle('saved', saved);
  byId('state').textContent = saved ? 'Saved' : 'Unsaved';
  byId('local').textContent = message || (saved ? 'Saved locally' : 'Not saved');
}

function changed() {
  dirty = true;
  status(false);
}

const canvas = workspace(select, item => {
  coordinates(item);
  changed();
});

function summary() {
  const count = diagram.elements.length;

  byId('empty').hidden = count > 0;

  byId('count').textContent =
    count + (count === 1 ? ' element' : ' elements');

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
  diagram = clone(data);

  nameInput.value = diagram.name;

  canvas.reset(diagram.elements);

  select(null);

  undoStack.length = 0;
  redoStack.length = 0;

  updateHistoryButtons();
}

function restoreSnapshot(data) {
  diagram = clone(data);

  nameInput.value = diagram.name;

  canvas.reset(diagram.elements);

  select(null);

  changed();
  summary();
}

function undo() {
  if (undoStack.length === 0) return;

  redoStack.push(snapshot());

  const previous = undoStack.pop();

  restoreSnapshot(previous);

  updateHistoryButtons();
}

function redo() {
  if (redoStack.length === 0) return;

  undoStack.push(snapshot());

  const next = redoStack.pop();

  restoreSnapshot(next);

  updateHistoryButtons();
}

byId('undo').onclick = undo;
byId('redo').onclick = redo;

// Keyboard shortcuts
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !byId('dialog').open) {
    closeOverlay();
  }

  const modifier = event.ctrlKey || event.metaKey;

  if (!modifier || event.altKey) return;

  const target = event.target;

  const typing =
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target.isContentEditable;

  if (typing) return;

  if (event.key.toLowerCase() === 'z') {
    event.preventDefault();

    if (event.shiftKey) {
      redo();
    } else {
      undo();
    }
  }

  if (event.key.toLowerCase() === 'y') {
    event.preventDefault();
    redo();
  }
});

// Capture the diagram before a shape starts moving.
byId('board').addEventListener('pointerdown', event => {
  if (event.target.closest('button')) {
    pendingMove = snapshot();
  }
});

// Save one history entry after dragging finishes.
function finishMove() {
  if (!pendingMove) return;

  commitHistory(pendingMove);
  pendingMove = null;
}

document.addEventListener('pointerup', finishMove);
document.addEventListener('pointercancel', finishMove);
byId('board').addEventListener('flowforge:moveend', finishMove);
// Panel controls
function panels(left, right) {
  byId('library').hidden = !left;
  byId('inspector').hidden = !right;

  byId('left').setAttribute('aria-expanded', left);
  byId('right').setAttribute('aria-expanded', right);

  const overlay = compact.matches && (left || right);

  byId('shade').hidden = !overlay;
  document.querySelector('.center').inert = overlay;

  if (overlay) {
    byId(left ? 'library' : 'inspector')
      .querySelector('button').focus();
  }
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

byId('left').onclick = () => {
  panels(
    byId('library').hidden,
    !compact.matches && !byId('inspector').hidden
  );
};

byId('right').onclick = () => {
  panels(
    !compact.matches && !byId('library').hidden,
    byId('inspector').hidden
  );
};

byId('library').querySelector('[data-close]').onclick =
  () => closePanel('left');

byId('inspector').querySelector('[data-close]').onclick =
  () => closePanel('right');

byId('shade').onclick = closeOverlay;

function layout() {
  panels(!compact.matches, !compact.matches);
}

compact.addEventListener('change', layout);
layout();

// Shape library
for (const [type, shape] of Object.entries(shapes)) {
  const button = document.createElement('button');

  button.append(preview(type), shape.name);

  button.onclick = () => {
    closeOverlay();

    recordChange(() => {
      const item = createElement(type, 0, 0);

      diagram.elements.push(item);
      canvas.insert(item);

      select(item);
    });

    changed();
  };

  byId('tiles').append(button);
}

// Properties and deletion
bindProperties((field, value) => {
  if (!selected) return;

  recordChange(() => {
    selected[field] = value;

    canvas.update(selected);
    summary();
  });

  changed();
}, () => {
  if (!selected) return;

  recordChange(() => {
    canvas.remove(selected);

    diagram.elements = diagram.elements.filter(
      item => item.id !== selected.id
    );

    select(null);
  });

  changed();
  closeOverlay();
});

// Diagram name
nameInput.oninput = () => {
  recordChange(() => {
    diagram.name = nameInput.value.trim() || 'Untitled diagram';
  });

  changed();
};

nameInput.onblur = () => {
  nameInput.value = diagram.name;
};

// New diagram and sample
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

byId('new').onclick = () => {
  replace('Start a new diagram?', 'New diagram', blank);
};

byId('sample').onclick = byId('try').onclick = () => {
  replace('Load the sample?', 'Load sample', sampleDiagram);
};

// Clear diagram
byId('clear').onclick = () => {
  closeOverlay();

  promptUser(
    'Clear workspace?',
    'Remove every element from this diagram? The diagram name will stay the same.',
    'Clear',
    () => {
      recordChange(() => {
        diagram.elements = [];
        canvas.reset([]);
        select(null);
      });

      changed();
    }
  );
};

// About
byId('about').onclick = () => {
  promptUser(
    'About FlowForge',
    'Visual Workflow Builder · JIT ACM 15 Days Dev Challenge 2026. Choose a shape, drag it on the canvas and edit it in Properties. Save replaces the single diagram stored in this browser for this site.',
    'Close'
  );
};

// Save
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

// Canvas dimensions
byId('size').textContent =
  board.width + ' × ' + board.height + ' px';

// Restore saved diagram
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
