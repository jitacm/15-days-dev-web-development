'use strict';

function editorStats(field) {
  // Use the moving end of a selection, including backwards selections.
  const index = field.selectionDirection === 'backward'
    ? field.selectionStart : field.selectionEnd;
  const prefix = field.value.slice(0, index);
  return {
    line: prefix.split('\n').length,
    column: index - prefix.lastIndexOf('\n'),
    count: field.value.length
  };
}

// Select a whole line and bring it into view. Lines may have been removed since
// the code ran, so stay within the current text.
function selectLine(field, line) {
  const lines = field.value.split('\n');
  const index = Math.min(Math.max(line, 1), lines.length) - 1;
  const start = lines.slice(0, index).reduce((total, text) => total + text.length + 1, 0);
  field.focus();
  field.setSelectionRange(start, start + lines[index].length);
  const height = parseFloat(getComputedStyle(field).lineHeight);
  field.scrollTop = Math.max(0, (index + 0.5) * height - field.clientHeight / 2);
  field.scrollLeft = 0;
}

function bindEditor(id, activate, edited) {
  const field = byId(id);
  const numbers = byId(id + '-lines');
  let previousLines = 0;
  let escapeTab = false;

  function syncScroll() {
    numbers.style.transform = 'translateY(' + (-field.scrollTop) + 'px)';
  }

  function updateNumbers() {
    const total = field.value.split('\n').length;
    if (previousLines !== total) {
      numbers.textContent = Array.from({ length: total }, (_, i) => i + 1).join('\n');
      previousLines = total;
    }
    syncScroll();
  }

  field.addEventListener('scroll', syncScroll);
  field.addEventListener('input', () => {
    updateNumbers();
    activate(id);
    edited();
  });
  field.addEventListener('focus', () => activate(id));
  field.addEventListener('blur', () => { escapeTab = false; });
  for (const event of ['click', 'keyup', 'select', 'selectionchange']) {
    field.addEventListener(event, () => {
      if (document.activeElement === field) activate(id);
    });
  }

  field.addEventListener('keydown', event => {
    if (event.isComposing) return;
    const leave = escapeTab;
    escapeTab = event.key === 'Escape';
    if (event.key !== 'Tab' || leave || event.shiftKey ||
        event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();

    const start = field.selectionStart;
    const end = field.selectionEnd;
    if (start === end) {
      field.setRangeText('  ', start, end, 'end');
    } else {
      const first = field.value.slice(0, start).lastIndexOf('\n') + 1;
      const last = field.value[end - 1] === '\n' ? end - 1 : end;
      const block = field.value.slice(first, last).replace(/^/gm, '  ');
      field.setRangeText(block, first, last, 'select');
    }
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });

  return value => {
    field.value = value;
    field.setSelectionRange(0, 0);
    field.scrollTop = 0;
    field.scrollLeft = 0;
    updateNumbers();
  };
}
