import { byId } from './utils.js';
import { shapes } from './elements.js';

export function coordinates(item) {
  byId('x').textContent = item.x;
  byId('y').textContent = item.y;
}

export const nameOf = item => item.label.trim() || shapes[item.type].name;

export function inspect(item, link = null) {
  byId('hint').hidden = Boolean(item || link);
  byId('fields').hidden = !item;
  byId('link-fields').hidden = !link;
  if (!item) return;
  byId('type').textContent = shapes[item.type].name;
  byId('label').value = item.label;
  byId('color').value = item.color;
  byId('hex').textContent = item.color.toUpperCase();
  coordinates(item);
}

// Each entry is { link, text }. The list gives keyboard access to the arrows.
export function listConnections(entries, open) {
  byId('links').replaceChildren(...entries.map(({ link, text }) => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.textContent = text;
    button.onclick = () => open(link);
    row.append(button);
    return row;
  }));
}

export function inspectConnection(link, from, to) {
  byId('ends').textContent = nameOf(from) + ' → ' + nameOf(to);
  byId('link-label').value = link.label;
}

export function bindConnection({ start, label, reverse, remove }) {
  byId('connect').addEventListener('click', start);
  byId('link-label').addEventListener('input', event => label(event.target.value));
  byId('reverse').addEventListener('click', reverse);
  byId('unlink').addEventListener('click', remove);
}

export function bindProperties(change, remove) {
  byId('label').addEventListener('input', event => change('label', event.target.value));
  byId('color').addEventListener('input', event => {
    byId('hex').textContent = event.target.value.toUpperCase();
    change('color', event.target.value);
  });
  byId('delete').addEventListener('click', remove);
}
