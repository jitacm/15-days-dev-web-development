const form = document.querySelector('#builder-form');
const error = document.querySelector('#error');
const draftStatus = document.querySelector('#draft-status');
const discardButton = document.querySelector('#discard');

const blankProfile = {
  name: '',
  profession: '',
  intro: '',
  education: ''
};

function getDraft() {
  try {
    const stored = localStorage.getItem(draftKey);
    if (!stored) return null;
    const draft = JSON.parse(stored);
    return draft && typeof draft === 'object' ? draft : null;
  } catch {
    return null;
  }
}

function getFormValues() {
  const profile = {};
  fields.forEach(key => {
    profile[key] = form.elements.namedItem(key).value;
  });
  return profile;
}

function setFormValues(profile) {
  fields.forEach(key => {
    const input = form.elements.namedItem(key);
    input.value = profile[key] || '';
    input.setCustomValidity('');
    input.removeAttribute('aria-invalid');
  });
  updateLivePreview();
  updateCounts();
}

function updateLivePreview() {
  const values = getFormValues();
  document.querySelector('#preview-name').textContent =
    values.name.trim() || 'Your Name';
  document.querySelector('#preview-profession').textContent =
    values.profession.trim() || 'Your profession';
  document.querySelector('#preview-intro').textContent =
    values.intro.trim() || 'Write a short introduction about your strengths and interests.';
  document.querySelector('#preview-education').textContent =
    values.education.trim() || 'Add your degree, institution and graduation year.';
}

function updateCounts() {
  fields.forEach(key => {
    const input = form.elements.namedItem(key);
    const count = document.querySelector(`#${key}-count`);
    if (count) count.textContent = `${input.value.length} / ${input.maxLength}`;
  });
}

function saveDraft() {
  try {
    localStorage.setItem(draftKey, JSON.stringify(getFormValues()));
    draftStatus.textContent = 'Unsaved draft';
  } catch {
    draftStatus.textContent = 'Draft could not be stored';
  }
}

function clearFieldError(input) {
  input.setCustomValidity('');
  input.removeAttribute('aria-invalid');
  const fieldError = document.querySelector(`#${input.name}-error`);
  if (fieldError) fieldError.textContent = '';
  error.textContent = '';
}

function validateProfile(profile) {
  for (const key of fields) {
    const input = form.elements.namedItem(key);
    const value = profile[key].trim();

    if (!value) {
      const label = key === 'name'
        ? 'your full name'
        : key === 'profession'
          ? 'your profession'
          : key === 'intro'
            ? 'an introduction'
            : 'your education';
      const message = `Please enter ${label}.`;
      input.setCustomValidity(message);
      input.setAttribute('aria-invalid', 'true');
      const fieldError = document.querySelector(`#${key}-error`);
      if (fieldError) fieldError.textContent = message;
      input.reportValidity();
      input.focus();
      return false;
    }

    if (input.maxLength > 0 && value.length > input.maxLength) {
      const message = `Please keep this under ${input.maxLength} characters.`;
      input.setCustomValidity(message);
      input.setAttribute('aria-invalid', 'true');
      const fieldError = document.querySelector(`#${key}-error`);
      if (fieldError) fieldError.textContent = message;
      input.reportValidity();
      input.focus();
      return false;
    }
    clearFieldError(input);
  }
  return true;
}

function saveProfile(event) {
  event.preventDefault();
  const profile = getFormValues();
  fields.forEach(key => {
    profile[key] = profile[key].trim();
  });

  if (!validateProfile(profile)) {
    error.textContent = 'Please correct the highlighted fields before saving.';
    return;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(profile));
    localStorage.removeItem(draftKey);
    localStorage.removeItem(legacyStorageKey);
  } catch {
    error.textContent = 'Unable to save. Allow browser storage or free up available space.';
    return;
  }

  draftStatus.textContent = 'Saved';
  window.location.href = 'preview.html';
}

function fillForm() {
  const draft = getDraft();
  if (draft) {
    setFormValues(draft);
    draftStatus.textContent = 'Unsaved draft restored';
    return;
  }

  const saved = readProfile();
  setFormValues(saved || blankProfile);
  draftStatus.textContent = saved ? 'Saved portfolio loaded' : 'Saved portfolio protected';
}

function discardChanges() {
  const saved = readProfile();
  localStorage.removeItem(draftKey);
  setFormValues(saved || blankProfile);
  draftStatus.textContent = saved
    ? 'Changes discarded · Saved portfolio restored'
    : 'Changes discarded';
  error.textContent = '';
}

fillForm();

form.addEventListener('input', event => {
  if (!event.target.matches('input, textarea')) return;
  clearFieldError(event.target);
  updateLivePreview();
  updateCounts();
  saveDraft();
});

form.addEventListener('submit', saveProfile);
discardButton.addEventListener('click', discardChanges);
