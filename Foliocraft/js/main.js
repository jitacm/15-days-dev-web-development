// This starter stores one submitted portfolio per browser and origin.
const storageKey = 'foliocraft.profile.v1';
const fields = ['name', 'profession', 'intro', 'education'];

function readProfile() {
  const data = JSON.parse(localStorage.getItem(storageKey));
  if (!data) return null;

  const valid = fields.every(key =>
    typeof data[key] === 'string' && data[key].trim().length > 0
  );
  return valid ? data : null;
}

function showPreview() {
  // The homepage example always uses the sample content in the HTML.
  if (new URLSearchParams(location.search).has('example')) return;

  const message = document.querySelector('#message');
  try {
    const profile = readProfile();
    if (!profile) {
      message.textContent = 'No saved portfolio yet. Here’s an example to get you started.';
      return;
    }

    document.querySelector('#title').textContent = 'Your portfolio';
    document.querySelector('#edit').textContent = 'Edit details';
    for (const key of fields) {
      document.getElementById(key).textContent = profile[key];
    }
  } catch {
    message.textContent = 'Could not read your saved details. Showing an example instead.';
  }
}

if (document.querySelector('#edit')) showPreview();

// Display saved projects on portfolio preview
function showProjects() {
  const projectList = document.querySelector('#preview-project-list');
  if (!projectList) return;

  try {
    const saved = localStorage.getItem('foliocraft.projects.v1');
    const projects = saved ? JSON.parse(saved) : [];

    if (!Array.isArray(projects)) {
      throw new Error('Invalid project data');
    }

    projectList.replaceChildren();

    if (projects.length === 0) {
      const message = document.createElement('p');
      message.textContent = 'No projects added yet.';
      projectList.append(message);
      return;
    }

    projects.forEach(project => {
      if (
        !project ||
        typeof project.title !== 'string' ||
        typeof project.description !== 'string'
      ) return;

      const card = document.createElement('article');
      card.className = 'project-item';

      const title = document.createElement('h3');
      title.textContent = project.title;

      const description = document.createElement('p');
      description.textContent = project.description;

      card.append(title, description);
      projectList.append(card);
    });
  } catch {
    projectList.textContent = 'Could not load saved projects.';
  }
}

showProjects();