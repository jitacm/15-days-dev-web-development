'use strict';
const get = id => document.getElementById(id);
const format = n => n.toLocaleString('en-IN');
const sizeText = bytes => format(bytes) + ' bytes';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function message(text) {
  get('alert').textContent = text;
  get('alert').hidden = !text;
}
