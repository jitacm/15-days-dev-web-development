import { byId } from './utils.js';
import { shapes } from './elements.js';
let currentItem = null;

export function coordinates(item) {
  byId('x').textContent = item.x;
  byId('y').textContent = item.y;
}

export function inspect(item) {
  byId('hint').hidden = Boolean(item);
  byId('fields').hidden = !item;
  currentItem = item;
  if (!item) return;
  byId('lock').textContent = item.locked ? 'Unlock shape' : 'Lock shape';
  byId('lock').setAttribute('aria-pressed', String(Boolean(item.locked)));
  byId('type').textContent = shapes[item.type].name;
  byId('label').value = item.label;
  byId('color').value = item.color;
  byId('hex').textContent = item.color.toUpperCase();
  coordinates(item);
}

export function bindProperties(change, remove) {
  byId('label').addEventListener('input', event => change('label', event.target.value));
  byId('color').addEventListener('input', event => {
    byId('hex').textContent = event.target.value.toUpperCase();
    change('color', event.target.value);
  });
  byId('delete').addEventListener('click', remove);
  byId('lock').addEventListener('click', () => {
    if (!currentItem) return;
    change('locked', !currentItem.locked);
    inspect(currentItem);
  });
}
