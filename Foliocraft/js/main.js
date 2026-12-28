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
// Dark and Light Mode Toggle
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('theme');

  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
  }

  const themeButton = document.createElement('button');
  themeButton.textContent = savedTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
  themeButton.setAttribute('aria-label', 'Toggle dark and light mode');

  themeButton.style.cssText = `
    position: fixed;
    top: 15px;
    right: 15px;
    z-index: 9999;
    padding: 10px 16px;
    border-radius: 25px;
    border: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  `;

  document.body.appendChild(themeButton);

  themeButton.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');

    const isDark = document.body.classList.contains('dark-mode');

    localStorage.setItem('theme', isDark ? 'dark' : 'light');

    themeButton.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  });
});