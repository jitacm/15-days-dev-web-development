import { byId, board } from './utils.js';
import { shapes, dimensions } from './elements.js';

export function coordinates(item) {
  byId('x').textContent = item.x;
  byId('y').textContent = item.y;
}

export function inspect(item) {
  byId('hint').hidden = Boolean(item);
  byId('fields').hidden = !item;

  if (!item) return;

  const shape = shapes[item.type];
  const size = dimensions(item);

  byId('type').textContent = shape.name;
  byId('label').value = item.label;
  byId('color').value = item.color;
  byId('hex').textContent = item.color.toUpperCase();

  byId('width').min = shape.minWidth;
  byId('width').max = Math.min(600, board.width - item.x);
  byId('width').value = size.width;

  byId('height').min = shape.minHeight;
  byId('height').max = Math.min(400, board.height - item.y);
  byId('height').value = size.height;

  coordinates(item);
}

export function bindProperties(change, remove) {
  byId('label').addEventListener('input', event => {
    change('label', event.target.value);
  });

  byId('color').addEventListener('input', event => {
    byId('hex').textContent = event.target.value.toUpperCase();
    change('color', event.target.value);
  });

  byId('width').addEventListener('change', event => {
    change('width', Number(event.target.value));
  });

  byId('height').addEventListener('change', event => {
    change('height', Number(event.target.value));
  });

  byId('delete').addEventListener('click', remove);
}
