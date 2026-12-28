
const form = document.querySelector('form');
const error = document.querySelector('#error');

const previewFields = {
  name: document.querySelector('#live-name'),
  profession: document.querySelector('#live-profession'),
  intro: document.querySelector('#live-intro'),
  education: document.querySelector('#live-education')
};

const placeholders = {
  name: 'Your Name',
  profession: 'Your Profession',
  intro: 'Your introduction will appear here as you type.',
  education: 'Your education details will appear here.'
};

function updatePreview() {
  for (const key of fields) {
    const input = form.elements.namedItem(key);
    const value = input.value.trim();

    previewFields[key].textContent = value || placeholders[key];
  }
}

function fillForm() {
  try {
    const profile = readProfile();

    if (profile) {
      for (const key of fields) {
        form.elements.namedItem(key).value = profile[key];
      }
    }
  } catch {
    error.textContent =
      'Could not load saved details. You can still fill out the form.';
  }

  updatePreview();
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
    error.textContent =
      'Unable to save. Allow site storage or free up space and try again.';
    return;
  }

  location.href = 'preview.html';
}

fillForm();

form.addEventListener('input', event => {
  event.target.setCustomValidity('');
  error.textContent = '';
  updatePreview();
});

form.addEventListener('submit', saveProfile);
