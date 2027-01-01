import { byId } from './utils.js';
import { shapes } from './elements.js';

export function coordinates(item) {
  byId('x').textContent = item.x;
  byId('y').textContent = item.y;
}

export function inspect(item) {
  byId('hint').hidden = Boolean(item);
  byId('fields').hidden = !item;
  if (!item) return;
  byId('type').textContent = shapes[item.type].name;
  byId('label').value = item.label;
  byId('color').value = item.color;
  byId('hex').textContent = item.color.toUpperCase();
  coordinates(item);
}
export function bindProperties(change, remove, duplicate) {
  byId('label').addEventListener('input', event => change('label', event.target.value));
  byId('color').addEventListener('input', event => {
    byId('hex').textContent = event.target.value.toUpperCase();
    change('color', event.target.value);
  });
  byId('delete').addEventListener('click', remove);
  byId('duplicate').addEventListener('click', duplicate);
}
