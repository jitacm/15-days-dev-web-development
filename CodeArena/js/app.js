'use strict';

const titleField = byId('title');
const tabs = document.querySelectorAll('[data-view]');
const libraryDialog = byId('library-dialog');
const playgroundList = byId('playground-list');
const libraryStatus = byId('library-status');
const writers = {};

const activeStorageKey = 'codearena.active-playground.v1';

let current = 'html';
let activePlaygroundId = null;
let playgrounds = [];
let libraryAvailable = true;

function setSaveStatus(saved, detail) {
  document.body.classList.toggle('saved', saved);
  byId('state').textContent = saved ? 'Saved' : 'Unsaved';
  byId('local').textContent =
    detail || (saved ? 'Saved locally' : 'Not saved');
}

function activate(id) {
  current = id;
  const stats = editorStats(byId(id));

  byId('language').textContent = languages[id];
  byId('language').style.color = 'var(--' + id + ')';
  byId('position').textContent =
    'Ln ' + stats.line + ', Col ' + stats.column;
  byId('count').textContent =
    stats.count + (stats.count === 1 ? ' char' : ' chars');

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
  writers[key] = bindEditor(
    key,
    activate,
    () => setSaveStatus(false)
  );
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

  for (const key of Object.keys(writers)) {
    writers[key](data[key]);
  }

  switchPanel('html');
}

function createId() {
  return 'playground-' + Date.now() + '-' +
    Math.random().toString(36).slice(2, 8);
}

function setActivePlayground(id) {
  activePlaygroundId = id;

  try {
    if (id) {
      localStorage.setItem(activeStorageKey, id);
    } else {
      localStorage.removeItem(activeStorageKey);
    }
  } catch {
    // The active selection can still work for this session.
  }
}

function saveCurrentPlayground(asNew = false) {
  const data = snapshot();
  if (!libraryAvailable) {
    showDialog(
      'Library unavailable',
      'Saved playground data could not be verified. Saving is disabled to protect your existing data.'
    );
    return false;
  }

  try {
    if (asNew || !activePlaygroundId) {
      const entry = {
        id: createId(),
        ...data
      };

      const updated = [...playgrounds, entry];
      savePlaygrounds(updated);

      playgrounds = updated;
      setActivePlayground(entry.id);
    } else {
      const index = playgrounds.findIndex(
        item => item.id === activePlaygroundId
      );

      if (index === -1) {
        setActivePlayground(null);
        return saveCurrentPlayground(true);
      }

      const updated = playgrounds.map(item =>
        item.id === activePlaygroundId
          ? { ...data, id: item.id }
          : item
      );

      savePlaygrounds(updated);
      playgrounds = updated;
    }

    setSaveStatus(true);
    renderLibrary();
    return true;
  } catch {
    setSaveStatus(false, 'Save failed');

    showDialog(
      'Save failed',
      'Your code is still in the editors. Check storage permission and available space before retrying.'
    );

    return false;
  }
}

function renderLibrary() {
  playgroundList.replaceChildren();

  if (playgrounds.length === 0) {
    libraryStatus.textContent = 'No saved playgrounds yet.';
    return;
  }

  libraryStatus.textContent =
    playgrounds.length + ' saved playground' +
    (playgrounds.length === 1 ? '' : 's');

  for (const item of playgrounds) {
    const card = document.createElement('article');
    card.className = 'playground-card';

    const heading = document.createElement('h3');
    heading.textContent = item.title;

    const actions = document.createElement('div');
    actions.className = 'playground-actions';

    const loadButton = document.createElement('button');
    loadButton.type = 'button';
    loadButton.textContent = 'Load';
    loadButton.setAttribute(
      'aria-label',
      'Load ' + item.title
    );

    loadButton.onclick = () => loadPlayground(item.id);

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute(
      'aria-label',
      'Delete ' + item.title
    );

    deleteButton.onclick = () => confirmDelete(item.id);

    actions.append(loadButton, deleteButton);
    card.append(heading, actions);
    playgroundList.append(card);
  }
}

function openLibrary() {
  try {
    playgrounds = getPlaygrounds();
    libraryAvailable = true;
    renderLibrary();
    libraryDialog.showModal();
  } catch {
    libraryAvailable = false;

    showDialog(
      'Library unavailable',
      'Saved playground data could not be read. Your existing data has not been intentionally deleted.'
    );
  }
}

function loadPlayground(id) {
  const selected = playgrounds.find(item => item.id === id);

  if (!selected) {
    showDialog('Not found', 'This playground is no longer available.');
    return;
  }

  populate(selected);
  setActivePlayground(selected.id);
  setSaveStatus(true, 'Loaded: ' + selected.title);

  // Review restored source before running it.
  renderPreview({
    html: '<p>Playground loaded. Press Run to see your output.</p>',
    css: 'p {font: 16px system-ui; color: #475569; text-align: center; margin: 12vh auto}',
    js: ''
  });

  switchPanel('html');
  libraryDialog.close();
}

function confirmDelete(id) {
  const selected = playgrounds.find(item => item.id === id);

  if (!selected) return;

  showDialog(
    'Delete playground?',
    'Delete "' + selected.title + '"? This action cannot be undone.',
    () => deletePlayground(id),
    'Delete'
  );
}

function deletePlayground(id) {
  if (!libraryAvailable) {
    showDialog(
      'Library unavailable',
      'Saved playground data could not be verified. Deleting is disabled to protect your existing data.'
    );
    return;
  }

  try {
    const updated = playgrounds.filter(item => item.id !== id);

    savePlaygrounds(updated);
    playgrounds = updated;

    if (activePlaygroundId === id) {
      const next = playgrounds[0] || null;

      if (next) {
        populate(next);
        setActivePlayground(next.id);
        setSaveStatus(true, 'Loaded: ' + next.title);

        renderPreview({
          html: '<p>Playground loaded. Press Run to see your output.</p>',
          css: 'p {font: 16px system-ui; color: #475569; text-align: center; margin: 12vh auto}',
          js: ''
        });
      } else {
        setActivePlayground(null);
        populate(starter);
        renderPreview(starter);
        setSaveStatus(false);
      }
    }

    renderLibrary();
  } catch {
    showDialog(
      'Delete failed',
      'The playground could not be deleted. Your saved data has been preserved.'
    );
  }
}

function saveAsNew() {
  if (!libraryAvailable) {
    showDialog(
      'Library unavailable',
      'Saved playground data could not be verified. Saving is disabled to protect your existing data.'
    );
    return;
  }

  const suggested = titleField.value.trim() || 'Untitled playground';
  const name = window.prompt('Enter a name for the new playground:', suggested);

  if (name === null) return;

  const cleanName = name.trim();

  if (!cleanName || cleanName.length > 64) {
    showDialog(
      'Invalid name',
      'Enter a name between 1 and 64 characters.'
    );
    return;
  }

  titleField.value = cleanName;

  if (saveCurrentPlayground(true)) {
    libraryDialog.close();
  }
}

titleField.oninput = () => setSaveStatus(false);

titleField.onblur = () => {
  titleField.value =
    titleField.value.trim() || 'Untitled playground';
};

byId('save').onclick = () => saveCurrentPlayground();

byId('library').onclick = openLibrary;
byId('close-library').onclick = () => libraryDialog.close();
byId('save-as').onclick = saveAsNew;

function runCode() {
  renderPreview(snapshot());
  switchPanel('output');
}

byId('run').onclick = runCode;
byId('refresh').onclick = runCode;

byId('reset').onclick = () => {
  showDialog(
    'Reset playground?',
    'Replace the title and all three editors with the starter example? Your saved copy stays intact.',
    () => {
      populate(starter);
      renderPreview(starter);
      setActivePlayground(null);
      setSaveStatus(false);
    }
  );
};

byId('about').onclick = () => showDialog(
  'CodeArena',
  'JIT ACM 15 Days Dev Challenge 2026 · Edit the three files and press Run. Save manages your current playground. My Playgrounds stores multiple projects locally. Tab inserts two spaces. Escape then Tab moves forward. Only run code you trust.'
);

matchMedia('(max-width: 1024px)').addEventListener('change', event => {
  if (event.matches) {
    switchPanel(
      document.activeElement === byId('preview')
        ? 'output'
        : current
    );
  }
});

function start() {
  let error = false;

  try {
    playgrounds = migratePlayground();

    let savedId = null;

    try {
      savedId = localStorage.getItem(activeStorageKey);
    } catch {
      // Continue with the first available playground.
    }

    const saved = playgrounds.find(item => item.id === savedId)
      || playgrounds[0]
      || null;

    if (saved) {
      setActivePlayground(saved.id);
      populate(saved);
      setSaveStatus(true);

      renderPreview({
        html: '<p>Playground restored. Press Run to see your output.</p>',
        css: 'p {font: 16px system-ui; color: #475569; text-align: center; margin: 12vh auto}',
        js: ''
      });
    } else {
      setActivePlayground(null);
      populate(starter);
      setSaveStatus(false);
      renderPreview(starter);
    }
  } catch {
    libraryAvailable = false;
    error = true;
    playgrounds = [];
    setActivePlayground(null);
    populate(starter);
    setSaveStatus(false, 'Restore failed');
    renderPreview(starter);
  }

  if (error) {
    showDialog(
      'Could not restore',
      'The saved data is unavailable or invalid. Check browser storage before saving again.'
    );
  }
}

start();
