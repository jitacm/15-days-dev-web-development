
'use strict';

const storageKey = 'codearena.playground.v1';
const libraryKey = 'codearena.playgrounds.v1';

function validatePlayground(data) {
  const keys = ['title', 'html', 'css', 'js'];

  return Boolean(
    data &&
    keys.every(key => typeof data[key] === 'string') &&
    data.title.trim() &&
    data.title.length <= 64
  );
}

function restorePlayground() {
  const raw = localStorage.getItem(storageKey);

  if (raw === null) return null;

  const data = JSON.parse(raw);

  if (!validatePlayground(data)) {
    throw new Error('Unreadable playground');
  }

  return data;
}

function getPlaygrounds() {
  const raw = localStorage.getItem(libraryKey);

  if (raw === null) {
    return [];
  }

  const data = JSON.parse(raw);

  if (!Array.isArray(data)) {
    throw new Error('Unreadable playground library');
  }

  const ids = new Set();

  for (const item of data) {
    if (
      !item ||
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      ids.has(item.id) ||
      !validatePlayground(item)
    ) {
      throw new Error('Unreadable playground library');
    }

    ids.add(item.id);
  }

  return data;
}

function savePlaygrounds(playgrounds) {
  localStorage.setItem(libraryKey, JSON.stringify(playgrounds));
}

function migratePlayground() {
  const raw = localStorage.getItem(libraryKey);

  if (raw !== null) {
    return getPlaygrounds();
  }

  const legacy = restorePlayground();

  const migrated = legacy
    ? [{ ...legacy, id: 'legacy-' + Date.now() }]
    : [];

  savePlaygrounds(migrated);

  return migrated;
}
