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
      input.focus();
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
form.addEventListener('input', event => {
  event.target.setCustomValidity('');
  error.textContent = '';
});
form.addEventListener('input', event => {
  event.target.setCustomValidity('');
  error.textContent = '';
});

form.addEventListener('submit', saveProfile);
