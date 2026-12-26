const form = document.querySelector('form');
const error = document.querySelector('#error');

function fillForm() {
  try {
    const profile = readProfile();
    if (!profile) return;

    for (const key of fields) {
      form.elements.namedItem(key).value = profile[key];
    }
  } catch {
    error.textContent = 'Could not load saved details. You can still fill out the form.';
  }
}

function saveProfile(event) {
  event.preventDefault();
  const profile = {};

  // HTML checks required fields and length. Also reject whitespace alone.
  for (const key of fields) {
    const input = form.elements.namedItem(key);
    const value = input.value.trim();
    if (!value) {
      input.setCustomValidity('Please enter more than spaces.');
      input.reportValidity();
      return;
    }
    profile[key] = value;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(profile));
  } catch {
    error.textContent = 'Unable to save. Allow site storage or free up space and try again.';
    return;
  }
  location.href = 'preview.html';
}

fillForm();
form.addEventListener('input', event => event.target.setCustomValidity(''));
form.addEventListener('submit', saveProfile);

// Dynamic Project Management
const projectStorageKey = 'foliocraft.projects.v1';
const projectForm = document.querySelector('#project-form');
const projectTitle = document.querySelector('#project-title');
const projectDescription = document.querySelector('#project-description');
const projectError = document.querySelector('#project-error');
const projectList = document.querySelector('#project-list');
const projectSubmit = document.querySelector('#project-submit');

let projects = [];
let editingIndex = -1;

// Load saved projects safely
function loadProjects() {
  try {
    const saved = localStorage.getItem(projectStorageKey);
    if (!saved) return;

    const data = JSON.parse(saved);

    if (!Array.isArray(data) || !data.every(project =>
      project &&
      typeof project.title === 'string' &&
      typeof project.description === 'string' &&
      project.title.trim() &&
      project.description.trim()
    )) {
      throw new Error('Invalid project data');
    }

    projects = data;
  } catch {
    projectError.textContent =
      'Could not load saved projects. Please check browser storage.';
  }
}

// Display projects safely
function renderProjects() {
  projectList.replaceChildren();

  if (projects.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'note';
    emptyMessage.textContent = 'No projects added yet.';
    projectList.append(emptyMessage);
    return;
  }

  projects.forEach((project, index) => {
    const card = document.createElement('article');
    card.className = 'project-item';

    const title = document.createElement('h3');
    title.textContent = project.title;

    const description = document.createElement('p');
    description.textContent = project.description;

    const actions = document.createElement('div');
    actions.className = 'project-actions';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.textContent = 'Edit';
    editButton.dataset.action = 'edit';
    editButton.dataset.index = index;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.dataset.action = 'delete';
    deleteButton.dataset.index = index;

    actions.append(editButton, deleteButton);
    card.append(title, description, actions);
    projectList.append(card);
  });
}

// Save project data
function saveProjects(updatedProjects) {
  try {
    localStorage.setItem(
      projectStorageKey,
      JSON.stringify(updatedProjects)
    );
    return true;
  } catch {
    projectError.textContent =
      'Unable to save projects. Check browser storage and try again.';
    return false;
  }
}

// Add or update a project
projectForm.addEventListener('submit', event => {
  event.preventDefault();
  projectError.textContent = '';

  const title = projectTitle.value.trim();
  const description = projectDescription.value.trim();

  if (!title || !description) {
    projectError.textContent =
      'Please enter both project title and description.';
    return;
  }

  const updatedProjects = [...projects];

  const project = { title, description };

  if (editingIndex === -1) {
    updatedProjects.push(project);
  } else {
    updatedProjects[editingIndex] = project;
  }

  if (!saveProjects(updatedProjects)) return;

  projects = updatedProjects;
  projectForm.reset();
  editingIndex = -1;
  projectSubmit.textContent = 'Add Project';
  renderProjects();
});

// Edit or delete a project
projectList.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const index = Number(button.dataset.index);

  if (!Number.isInteger(index) || !projects[index]) return;

  projectError.textContent = '';

  if (button.dataset.action === 'edit') {
    editingIndex = index;
    projectTitle.value = projects[index].title;
    projectDescription.value = projects[index].description;
    projectSubmit.textContent = 'Update Project';
    projectTitle.focus();
  }

  if (button.dataset.action === 'delete') {
    const updatedProjects = projects.filter(
      (_, projectIndex) => projectIndex !== index
    );

    if (!saveProjects(updatedProjects)) return;

    projects = updatedProjects;

    if (editingIndex === index) {
      editingIndex = -1;
      projectForm.reset();
      projectSubmit.textContent = 'Add Project';
    } else if (editingIndex > index) {
      editingIndex--;
    }

    renderProjects();
  }
});

// Initial loading
loadProjects();
renderProjects();