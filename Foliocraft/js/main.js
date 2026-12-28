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
const colours = ['#bf3e15', '#2457a7', '#6b3fa0'];
if (colours.includes(profile.accent)) {
  document.documentElement.style.setProperty(
    '--accent', profile.accent
  );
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
