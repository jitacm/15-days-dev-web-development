import { byId, board, promptUser } from './utils.js';
import { shapes, preview, createElement, sampleDiagram } from './elements.js';
import { workspace } from './workspace.js';
import { inspect, coordinates, bindProperties, bindConnection, inspectConnection, listConnections,
  nameOf } from './properties.js';
import { createConnection, joined, touching } from './connections.js';
import { connectors } from './connectors.js';
import { load, save } from './storage.js';

const blank = () => ({ name: 'Untitled diagram', elements: [], connections: [] });
const nameInput = byId('name');
const compact = matchMedia('(max-width: 1020px)');
let diagram;
let selected = null;
let selectedLink = null;
// The shape an arrow is being drawn from, while the user picks its target.
let source = null;
let dirty = false;
const canvas = workspace(pick, item => {
  coordinates(item);
  // Any arrow may need a new path, including those the moved shape now blocks.
  arrows.render(diagram);
  if (!dirty) changed();
});
const arrows = connectors(byId('board'), link => select(null, link));
const element = id => diagram.elements.find(item => item.id === id);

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
  const links = diagram.connections.length;
  byId('empty').hidden = count > 0;
  byId('count').textContent = count + (count === 1 ? ' element' : ' elements') +
    (links ? ' · ' + links + (links === 1 ? ' connection' : ' connections') : '');
  byId('selection').textContent = selected
    ? shapes[selected.type].name + ' · ' + (selected.label || 'Unlabelled')
    : selectedLink ? 'Connection · ' + nameOf(element(selectedLink.from)) + ' → ' +
      nameOf(element(selectedLink.to)) : 'No selection';
  byId('clear').disabled = count === 0;
}

function select(item, link = null) {
  connecting(null);
  selected = item;
  selectedLink = link;
  canvas.highlight(item);
  arrows.highlight(link);
  inspect(item, link);
  if (link) inspectConnection(link, element(link.from), element(link.to));
  if (item) {
    listConnections(touching(diagram.connections, item.id).map(entry => ({
      link: entry,
      text: (entry.from === item.id ? 'To ' + nameOf(element(entry.to)) : 'From ' + nameOf(element(entry.from))) +
        (entry.label ? ' · ' + entry.label : '')
    })), entry => {
      select(null, entry);
      byId('link-label').focus();
    });
  }
  summary();
}

function connecting(item, message = '') {
  source = item;
  byId('notice').classList.toggle('on', Boolean(item));
  byId('notice-text').textContent = message;
  byId('cancel').hidden = !item;
}

// Canvas clicks select a shape, or finish the arrow that is being drawn.
// Returns false when the press was used for an arrow and should not start a drag.
function pick(item) {
  if (!source || !item) return select(item);
  if (item === source) {
    connecting(source, 'Choose a different shape to connect to ' + nameOf(source) + '.');
  } else if (joined(diagram.connections, source.id, item.id)) {
    connecting(source, nameOf(source) + ' already connects to ' + nameOf(item) + '. Choose another shape.');
  } else {
    diagram.connections.push(createConnection(source.id, item.id));
    arrows.render(diagram);
    select(item);
    changed();
  }
  return false;
}

function openDiagram(data) {
  diagram = data;
  nameInput.value = data.name;
  canvas.reset(data.elements);
  arrows.render(data);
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
  panels(side !== 'left' && !byId('library').hidden, side !== 'right' && !byId('inspector').hidden);
  byId(side).focus();
}

function closeOverlay() {
  if (!byId('shade').hidden) closePanel(byId('library').hidden ? 'right' : 'left');
}

byId('left').onclick = () => panels(byId('library').hidden, !compact.matches && !byId('inspector').hidden);
byId('right').onclick = () => panels(!compact.matches && !byId('library').hidden, byId('inspector').hidden);
byId('library').querySelector('[data-close]').onclick = () => closePanel('left');
byId('inspector').querySelector('[data-close]').onclick = () => closePanel('right');
byId('shade').onclick = closeOverlay;
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || byId('dialog').open) return;
  if (source) cancelConnection();
  else closeOverlay();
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
    arrows.render(diagram);
    select(item);
    changed();
  };
  byId('tiles').append(button);
}

bindProperties((field, value) => {
  if (!selected) return;
  selected[field] = value;
  canvas.update(selected);
  summary();
  changed();
}, () => {
  if (!selected) return;
  canvas.remove(selected);
  const removed = touching(diagram.connections, selected.id);
  diagram.elements = diagram.elements.filter(item => item.id !== selected.id);
  diagram.connections = diagram.connections.filter(link => !removed.includes(link));
  arrows.render(diagram);
  select(null);
  changed();
  closeOverlay();
});

function cancelConnection() {
  const item = source;
  select(item);
  canvas.focus(item);
}
byId('cancel').onclick = cancelConnection;

bindConnection({
  start() {
    const item = selected;
    closeOverlay();
    connecting(item, 'Choose the shape that follows ' + nameOf(item) + '.');
    // Tab then moves on to the other shapes.
    canvas.focus(item);
  },
  label(value) {
    selectedLink.label = value;
    arrows.render(diagram);
    changed();
  },
  reverse() {
    const { from, to } = selectedLink;
    if (joined(diagram.connections, to, from)) {
      promptUser('Already connected', 'There is already an arrow in the other direction. Delete one of the two instead.', 'Close');
      return;
    }
    Object.assign(selectedLink, { from: to, to: from });
    arrows.render(diagram);
    select(null, selectedLink);
    changed();
  },
  remove() {
    const item = element(selectedLink.from);
    diagram.connections = diagram.connections.filter(link => link !== selectedLink);
    arrows.render(diagram);
    select(item);
    changed();
    byId('connect').focus();
  }
});

nameInput.oninput = () => {
  diagram.name = nameInput.value.trim() || 'Untitled diagram';
  changed();
};
nameInput.onblur = () => { nameInput.value = diagram.name; };

function replace(title, action, factory) {
  closeOverlay();
  const apply = () => {
    openDiagram(factory());
    changed();
  };
  if (dirty) promptUser(title, 'Unsaved edits will be discarded. The local save stays unchanged until you press Save.', action, apply);
  else apply();
}

byId('new').onclick = () => replace('Start a new diagram?', 'New diagram', blank);
byId('sample').onclick = byId('try').onclick = () => replace('Load the sample?', 'Load sample', sampleDiagram);
byId('clear').onclick = () => {
  closeOverlay();
  promptUser('Clear workspace?', 'Remove every element and connection from this diagram? The diagram name will stay the same.', 'Clear', () => {
    openDiagram({ name: diagram.name, elements: [], connections: [] });
    changed();
  });
};
byId('about').onclick = () => promptUser('About FlowForge',
  'Visual Workflow Builder · JIT ACM 15 Days Dev Challenge 2026. Choose a shape, drag it on the canvas and edit it in Properties, where you can also connect it to another shape. Save replaces the single diagram stored in this browser for this site.', 'Close');

byId('save').onclick = () => {
  try {
    save(diagram);
    dirty = false;
    status(true);
  } catch {
    status(false, 'Save failed');
    promptUser('Could not save', 'Your diagram is still open. Check available browser storage and site permissions before trying again.', 'Close');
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
  promptUser('Could not restore', 'The saved data is unreadable or unavailable. A blank diagram is open. Saving will replace any existing copy.', 'Close');
}
