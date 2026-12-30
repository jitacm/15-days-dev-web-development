
'use strict';

const titleField = byId('title');
const tabs = document.querySelectorAll('[data-view]');
const writers = {};

const projectSelect = byId('playground-select');
const projectDialog = byId('project-dialog');
const projectForm = byId('project-form');
const projectName = byId('project-name');

const activeStorageKey = 'codearena.active-playground.v2';

let current = 'html';
let currentId = null;
let playgrounds = [];
let projectDialogMode = 'create';
let isDirty = false;

// ------------------------------
// SAVE STATUS
// ------------------------------

function setSaveStatus(saved, detail) {
  document.body.classList.toggle('saved', saved);

  byId('state').textContent = saved ? 'Saved' : 'Unsaved';

  byId('local').textContent =
    detail || (saved ? 'Saved locally' : 'Not saved');

  isDirty = !saved;
}

// ------------------------------
// EDITOR MANAGEMENT
// ------------------------------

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

    byId(tab.dataset.view + '-panel')
      .classList.toggle('visible', match);
  }

  if (id !== 'output') {
    activate(id);
  }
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

// ------------------------------
// PLAYGROUND DATA
// ------------------------------

function snapshot() {
  return {
    id: currentId,
    title: titleField.value.trim() || 'Untitled playground',
    html: byId('html').value,
    css: byId('css').value,
    js: byId('js').value
  };
}

function populate(data) {
  currentId = data.id;

  titleField.value = data.title;

  for (const key of Object.keys(writers)) {
    writers[key](data[key]);
  }

  projectSelect.value = currentId;

  switchPanel('html');
}

function updateProjectList() {
  projectSelect.innerHTML = '';

  for (const project of playgrounds) {
    const option = document.createElement('option');

    option.value = project.id;
    option.textContent = project.title;

    projectSelect.appendChild(option);
  }

  projectSelect.value = currentId;

  const active = playgrounds.find(
    project => project.id === currentId
  );

  byId('project-status').textContent = active
    ? playgrounds.length + ' playground' +
      (playgrounds.length === 1 ? '' : 's') + ' available'
    : '';
}

function findProject(id) {
  return playgrounds.find(project => project.id === id);
}

// ------------------------------
// SAVE CURRENT PLAYGROUND
// ------------------------------

function saveCurrent() {
  try {
    const data = snapshot();

    savePlayground(data);

    const index = playgrounds.findIndex(
      project => project.id === currentId
    );

    if (index === -1) {
      playgrounds.push(data);
    } else {
      playgrounds[index] = data;
    }

    updateProjectList();
    setSaveStatus(true);

    return true;

  } catch (error) {
    console.error('Save failed:', error);

    setSaveStatus(false, 'Save failed');

    showDialog(
      'Save failed',
      'Your code is still in the editors. Check storage permission and available space before retrying.'
    );

    return false;
  }
}

byId('save').onclick = saveCurrent;

// ------------------------------
// TITLE MANAGEMENT
// ------------------------------

titleField.oninput = () => {
  setSaveStatus(false);

  const option = projectSelect.querySelector(
    'option[value="' + currentId + '"]'
  );

  if (option) {
    option.textContent =
      titleField.value.trim() || 'Untitled playground';
  }
};

titleField.onblur = () => {
  titleField.value =
    titleField.value.trim() || 'Untitled playground';

  const option = projectSelect.querySelector(
    'option[value="' + currentId + '"]'
  );

  if (option) {
    option.textContent = titleField.value;
  }
};

// ------------------------------
// UNSAVED CHANGE PROTECTION
// ------------------------------

function askUnsavedAction() {
  if (!isDirty) return 'none';

  const save = window.confirm(
    'You have unsaved changes.\n\n' +
    'Press OK to save your changes.\n' +
    'Press Cancel for more options.'
  );

  if (save) {
    return saveCurrent() ? 'save' : 'cancel';
  }

  const discard = window.confirm(
    'Discard your unsaved changes?\n\n' +
    'Press OK to discard changes.\n' +
    'Press Cancel to stay and continue editing.'
  );

  return discard ? 'discard' : 'cancel';
}

function confirmSwitch() {
  const action = askUnsavedAction();

  return action !== 'cancel';
}

function restoreCurrentProject() {
  const savedProject = findProject(currentId);

  if (!savedProject) return false;

  populate(savedProject);
  setSaveStatus(true, 'Saved version restored');

  return true;
}

// Warn users before closing or refreshing the page.
window.addEventListener('beforeunload', event => {
  if (!isDirty) return;

  event.preventDefault();
  event.returnValue = '';
});

// ------------------------------
// SWITCH PLAYGROUNDS
// ------------------------------

projectSelect.onchange = () => {
  const targetId = projectSelect.value;

  if (targetId === currentId) return;

  if (!confirmSwitch()) {
    projectSelect.value = currentId;
    return;
  }

  const target = findProject(targetId);

  if (!target) {
    projectSelect.value = currentId;
    return;
  }

  populate(target);

  setSaveStatus(true, 'Saved playground loaded');

  try {
    localStorage.setItem(activeStorageKey, currentId);
  } catch (error) {
    console.error('Active playground could not be stored:', error);
  }

  renderPreview({
    html: '<p>Playground loaded. Press Run to see your output.</p>',
    css: 'p {font: 16px system-ui; color: #475569; text-align: center; margin: 12vh auto}',
    js: ''
  });
};

// ------------------------------
// CREATE AND RENAME DIALOG
// ------------------------------

function openProjectDialog(mode) {
  projectDialogMode = mode;

  if (mode === 'create') {
    byId('project-dialog-title').textContent = 'Create Playground';
    byId('project-confirm').textContent = 'Create';
    projectName.value = '';

  } else {
    byId('project-dialog-title').textContent = 'Rename Playground';
    byId('project-confirm').textContent = 'Rename';
    projectName.value = titleField.value;
  }

  projectDialog.showModal();

  projectName.focus();
}

function closeProjectDialog() {
  projectDialog.close();
}

byId('new-playground').onclick = () => {
  if (!confirmSwitch()) return;

  openProjectDialog('create');
};

byId('rename-playground').onclick = () => {
  if (!currentId) return;

  const action = askUnsavedAction();

  if (action === 'cancel') return;

  if (action === 'discard') {
    restoreCurrentProject();
  }

  openProjectDialog('rename');
};

byId('project-cancel').onclick = closeProjectDialog;

projectForm.addEventListener('submit', event => {
  event.preventDefault();

  const name = projectName.value.trim();

  if (!name) {
    projectName.focus();
    return;
  }

  try {
    if (projectDialogMode === 'create') {
      const project = createPlayground(name);

      playgrounds.push(project);

      populate(project);

      setSaveStatus(true, 'New playground created');

      try {
        localStorage.setItem(activeStorageKey, currentId);
      } catch (error) {
        console.error('Active playground could not be stored:', error);
      }

      renderPreview({
        html: '<p>Start writing your code!</p>',
        css: 'p {font: 16px system-ui; text-align: center; margin: 12vh auto; color: #475569}',
        js: ''
      });

    } else {
      const project = renamePlayground(currentId, name);

      const index = playgrounds.findIndex(
        item => item.id === currentId
      );

      if (index !== -1) {
        playgrounds[index] = project;
      }

      titleField.value = project.title;

      setSaveStatus(true, 'Playground renamed');
    }

    updateProjectList();
    closeProjectDialog();

  } catch (error) {
    console.error('Project operation failed:', error);

    byId('project-status').textContent = error.message;
  }
});

// ------------------------------
// DELETE PLAYGROUND
// ------------------------------

byId('delete-playground').onclick = () => {
  if (!currentId) return;

  if (!confirmSwitch()) return;

  if (playgrounds.length <= 1) {
    showDialog(
      'Cannot delete playground',
      'CodeArena must have at least one playground. Create another playground before deleting this one.'
    );

    return;
  }

  const project = findProject(currentId);

  if (!project) return;

  const confirmed = window.confirm(
    'Are you sure you want to delete "' +
    project.title +
    '"?\n\nThis action cannot be undone.'
  );

  if (!confirmed) return;

  try {
    deletePlayground(currentId);

    playgrounds = playgrounds.filter(
      item => item.id !== currentId
    );

    const nextProject = playgrounds[0];

    populate(nextProject);

    setSaveStatus(true, 'Playground deleted');

    try {
      localStorage.setItem(activeStorageKey, currentId);
    } catch (error) {
      console.error('Active playground could not be stored:', error);
    }

    updateProjectList();

    renderPreview({
      html: '<p>Playground loaded. Press Run to see your output.</p>',
      css: 'p {font: 16px system-ui; text-align: center; margin: 12vh auto; color: #475569}',
      js: ''
    });

  } catch (error) {
    console.error('Delete failed:', error);

    showDialog('Delete failed', error.message);
  }
};

// ------------------------------
// RUN AND REFRESH
// ------------------------------

function runCode() {
  renderPreview(snapshot());
  switchPanel('output');
}

byId('run').onclick = runCode;
byId('refresh').onclick = runCode;

// ------------------------------
// RESET PLAYGROUND
// ------------------------------

byId('reset').onclick = () => {
  const action = askUnsavedAction();

  if (action === 'cancel') return;

  if (action === 'discard') {
    restoreCurrentProject();
  }

  showDialog(
    'Reset playground?',
    'Replace the current playground title and all three editors with the starter example? Other playgrounds will remain unchanged.',
    () => {
      populate({
        id: currentId,
        title: starter.title,
        html: starter.html,
        css: starter.css,
        js: starter.js
      });

      renderPreview(starter);

      setSaveStatus(false);

      updateProjectList();
    }
  );
};

// ------------------------------
// ABOUT
// ------------------------------

byId('about').onclick = () => {
  showDialog(
    'CodeArena',
    'JIT ACM 15 Days Dev Challenge 2026. Create and manage multiple playgrounds, edit HTML, CSS and JavaScript, and run your code in an isolated preview. Save your projects locally. Tab inserts two spaces. Escape then Tab moves forward. Only run code you trust.'
  );
};

// ------------------------------
// RESPONSIVE WORKSPACE
// ------------------------------

const responsiveQuery = matchMedia('(max-width: 1024px)');

responsiveQuery.addEventListener('change', event => {
  if (event.matches) {
    switchPanel(
      document.activeElement === byId('preview')
        ? 'output'
        : current
    );
  }
});

// ------------------------------
// INITIALIZATION
// ------------------------------

function start() {
  let error = false;

  try {
    playgrounds = getAllPlaygrounds();
  } catch (err) {
    console.error('Restore failed:', err);
    error = true;
  }

  if (playgrounds.length === 0) {
    try {
      const initial = createPlayground(
        starter.title,
        starter.html,
        starter.css,
        starter.js
      );

      playgrounds.push(initial);

    } catch (err) {
      console.error('Initial playground creation failed:', err);

      populate({
        id: 'temporary-default',
        title: starter.title,
        html: starter.html,
        css: starter.css,
        js: starter.js
      });

      renderPreview(starter);
      setSaveStatus(false, 'Storage unavailable');

      return;
    }
  }

  let savedActiveId = null;

  try {
    savedActiveId = localStorage.getItem(activeStorageKey);
  } catch (err) {
    console.error('Active playground could not be restored:', err);
    error = true;
  }

  const activeProject =
    playgrounds.find(project => project.id === savedActiveId) ||
    playgrounds[0];

  populate(activeProject);

  updateProjectList();

  setSaveStatus(true, error ? 'Restore warning' : '');

  try {
    localStorage.setItem(activeStorageKey, currentId);
  } catch (err) {
    console.error('Active playground could not be stored:', err);
  }

  // Review saved code before executing it.
  if (
    activeProject.html === starter.html &&
    activeProject.css === starter.css &&
    activeProject.js === starter.js
  ) {
    renderPreview(starter);
  } else {
    renderPreview({
      html: '<p>Playground restored. Press Run to see your output.</p>',
      css: 'p {font: 16px system-ui; color: #475569; text-align: center; margin: 12vh auto}',
      js: ''
    });
  }

  if (error) {
    showDialog(
      'Could not restore',
      'Some saved playground data could not be restored.'
    );
  }
}

start();
