'use strict';

const titleField = byId('title');
const tabs = document.querySelectorAll('[data-view]');
const writers = {};
let current = 'html';

function setSaveStatus(saved, detail) {
  document.body.classList.toggle('saved', saved);
  byId('state').textContent = saved ? 'Saved' : 'Unsaved';
  byId('local').textContent = detail || (saved ? 'Saved locally' : 'Not saved');
}

function activate(id) {
  current = id;
  const stats = editorStats(byId(id));
  byId('language').textContent = languages[id];
  byId('language').style.color = 'var(--' + id + ')';
  byId('position').textContent = 'Ln ' + stats.line + ', Col ' + stats.column;
  byId('count').textContent = stats.count + (stats.count === 1 ? ' char' : ' chars');
  for (const key of Object.keys(languages)) {
    byId(key + '-panel').classList.toggle('active', key === id);
  }
}

function switchPanel(id) {
  for (const tab of tabs) {
    const match = tab.dataset.view === id;
    tab.setAttribute('aria-pressed', match);
    byId(tab.dataset.view + '-panel').classList.toggle('visible', match);
  }
  if (id !== 'output') activate(id);
}

for (const tab of tabs) {
  tab.onclick = () => switchPanel(tab.dataset.view);
}
for (const key of Object.keys(languages)) {
  writers[key] = bindEditor(key, activate, () => setSaveStatus(false));
}

function snapshot() {
  return {
    title: titleField.value.trim() || 'Untitled playground',
    html: byId('html').value,
    css: byId('css').value,
    js: byId('js').value
  };
}

function populate(data) {
  titleField.value = data.title;
  for (const key of Object.keys(writers)) writers[key](data[key]);
  switchPanel('html');
}

titleField.oninput = () => setSaveStatus(false);
titleField.onblur = () => { titleField.value = titleField.value.trim() || 'Untitled playground'; };

byId('save').onclick = () => {
  try {
    savePlayground(snapshot());
    setSaveStatus(true);
  } catch {
    setSaveStatus(false, 'Save failed');
    showDialog('Save failed', 'Your code is still in the editors. Check storage permission and available space before retrying.');
  }
};

function runCode() {
  renderPreview(snapshot());
  switchPanel('output');
}
byId('run').onclick = runCode;
byId('refresh').onclick = runCode;
byId('reset').onclick = () => {
  showDialog('Reset playground?', 'Replace the title and all three editors with the starter example? The saved copy stays intact until you press Save.', () => {
    populate(starter);
    renderPreview(starter);
    setSaveStatus(false);
  });
};
byId('about').onclick = () => showDialog('CodeArena',
  'JIT ACM 15 Days Dev Challenge 2026 · Edit the three files and press Run. Save keeps one local playground. Tab inserts two spaces. Escape then Tab moves forward. Only run code you trust.');

// When a desktop workspace narrows, retain the active editor or the output.
matchMedia('(max-width: 1024px)').addEventListener('change', event => {
  if (event.matches) switchPanel(document.activeElement === byId('preview') ? 'output' : current);
});

function start() {
  let saved = null;
  let error = false;
  try {
    saved = restorePlayground();
  } catch {
    error = true;
  }
  populate(saved || starter);
  setSaveStatus(Boolean(saved), error ? 'Restore failed' : '');
  // Review restored code before running it. Only the bundled example runs on load.
  if (saved) {
    renderPreview({
      html: '<p>Playground restored. Press Run to see your output.</p>',
      css: 'p {font: 16px system-ui; color: #475569; text-align: center; margin: 12vh auto}',
      js: ''
    });
  } else {
    renderPreview(starter);
  }
  if (error) showDialog('Could not restore', 'The saved data is unavailable or invalid. Saving the starter will replace the stored copy.');
}
start();

document.querySelectorAll('[data-download]').forEach(button => {
  button.addEventListener('click', () => {
    const type = button.dataset.download;
    const filenames = {
      html: 'index.html',
      css: 'style.css',
      js: 'script.js'
    };

    const content = byId(type).value;
    const mimeTypes = {
      html: 'text/html;charset=utf-8',
      css: 'text/css;charset=utf-8',
      js: 'text/javascript;charset=utf-8'
    };

    const blob = new Blob([content], {
      type: mimeTypes[type]
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filenames[type];
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
});
