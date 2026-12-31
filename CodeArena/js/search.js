'use strict';

const searchInput = document.getElementById('search-query');
const findNext = document.getElementById('find-next');
const findPrev = document.getElementById('find-prev');
const findStatus = document.getElementById('find-status');

function findText(direction) {
  const query = searchInput.value;
  const field = document.querySelector('.panel.active textarea');

  if (!query.trim()) {
    findStatus.textContent = 'Enter text to find';
    return;
  }

  if (!field) {
    findStatus.textContent = 'Select an editor first';
    return;
  }

  const content = field.value;
  const start = field.selectionStart;
  const end = field.selectionEnd;
  let index;

  if (direction === 'next') {
    index = content.indexOf(query, end > start ? end : start);
    if (index < 0) index = content.indexOf(query);
  } else {
    index = content.lastIndexOf(query, Math.max(0, start - 1));
    if (index < 0) index = content.lastIndexOf(query);
  }

  if (index < 0) {
    findStatus.textContent = 'No matches found';
    return;
  }

  field.focus();
  field.setSelectionRange(index, index + query.length);
  findStatus.textContent = 'Match found';
}

findNext.addEventListener('click', () => findText('next'));
findPrev.addEventListener('click', () => findText('prev'));

searchInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    findText(event.shiftKey ? 'prev' : 'next');
  }
})