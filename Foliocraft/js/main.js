const storageKey = 'foliocraft.saved.v1';
const draftKey = 'foliocraft.draft.v1';
const legacyStorageKey = 'foliocraft.profile.v1';
const fields = ['name', 'profession', 'intro', 'education'];

function readProfile() {
  try {
    let stored = localStorage.getItem(storageKey);
    if (!stored) {
      stored = localStorage.getItem(legacyStorageKey);
      if (stored) localStorage.setItem(storageKey, stored);
    }
    if (!stored) return null;

    const data = JSON.parse(stored);
    if (!data || typeof data !== 'object') return null;

    const valid = fields.every(key =>
      typeof data[key] === 'string' && data[key].trim().length > 0
    );
    return valid ? data : null;
  } catch {
    return null;
  }
}

function showPreview() {
  const message = document.querySelector('#message');
  const isExample = new URLSearchParams(location.search).has('example');
  const kicker = document.querySelector('#preview-kicker');
  if (isExample) {
    if (kicker) kicker.textContent = 'Sample portfolio';
    if (message) message.textContent = '';
    document.querySelector('#edit').textContent = 'Build My Portfolio';
    const footerEdit = document.querySelector('#footer-edit');
    if (footerEdit) footerEdit.textContent = 'Build My Portfolio';
    return;
  }

  try {
    const profile = readProfile();
    if (!profile) {
      if (message) message.textContent = 'No saved portfolio yet. Here’s an example to get you started.';
      if (kicker) kicker.textContent = 'Example portfolio';
      return;
    }

    if (kicker) kicker.textContent = 'Saved portfolio';
    document.querySelector('#edit').textContent = 'Edit details';
    const footerEdit = document.querySelector('#footer-edit');
    if (footerEdit) footerEdit.textContent = 'Edit Details';

    for (const key of fields) {
      const element = document.getElementById(key);
      if (element) element.textContent = profile[key];
    }

    const heroIntro = document.querySelector('#intro-hero');
    if (heroIntro) heroIntro.textContent = profile.intro;

    const initials = profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join('');
    ['profile-initials', 'brand-mark', 'footer-mark'].forEach(id => {
      const element = document.getElementById(id);
      if (element) element.textContent = initials || 'FC';
    });
  } catch {
    if (message) message.textContent = 'Could not read your saved details. Showing an example instead.';
  }
}

if (document.querySelector('#edit')) showPreview();
