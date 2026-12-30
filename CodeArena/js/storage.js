
'use strict';

const storageKey = 'codearena.playgrounds.v2';
const legacyStorageKey = 'codearena.playground.v1';

// Generate a unique playground ID
function generatePlaygroundId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return 'playground-' + Date.now() + '-' +
    Math.random().toString(36).slice(2, 9);
}

// Validate individual playground data
function validatePlayground(data) {
  const keys = ['id', 'title', 'html', 'css', 'js'];

  if (
    !data ||
    !keys.every(key => typeof data[key] === 'string') ||
    !data.id.trim() ||
    !data.title.trim() ||
    data.title.length > 64
  ) {
    return false;
  }

  return true;
}

// Read all saved playgrounds
function getAllPlaygrounds() {
  try {
    const raw = localStorage.getItem(storageKey);

    if (raw === null) {
      return migrateLegacyPlayground();
    }

    const data = JSON.parse(raw);

    if (!Array.isArray(data)) {
      throw new Error('Invalid playground collection');
    }

    const valid = data.filter(validatePlayground);

    if (valid.length !== data.length) {
      throw new Error('Some playgrounds contain invalid data');
    }

    const ids = new Set(valid.map(item => item.id));

    if (ids.size !== valid.length) {
      throw new Error('Duplicate playground IDs');
    }

    return valid;

  } catch (error) {
    console.error('Unable to restore playgrounds:', error);
    return [];
  }
}

// Migrate the previous single-playground storage
function migrateLegacyPlayground() {
  try {
    const raw = localStorage.getItem(legacyStorageKey);

    if (raw === null) return [];

    const oldData = JSON.parse(raw);

    if (
      !oldData ||
      !['title', 'html', 'css', 'js'].every(
        key => typeof oldData[key] === 'string'
      ) ||
      !oldData.title.trim() ||
      oldData.title.length > 64
    ) {
      return [];
    }

    const migrated = {
      id: generatePlaygroundId(),
      title: oldData.title,
      html: oldData.html,
      css: oldData.css,
      js: oldData.js
    };

    localStorage.setItem(storageKey, JSON.stringify([migrated]));

    return [migrated];

  } catch (error) {
    console.error('Playground migration failed:', error);
    return [];
  }
}

// Save the complete playground collection
function saveAllPlaygrounds(playgrounds) {
  if (!Array.isArray(playgrounds)) {
    throw new Error('Invalid playground collection');
  }

  if (!playgrounds.every(validatePlayground)) {
    throw new Error('Invalid playground data');
  }

  const ids = playgrounds.map(item => item.id);

  if (new Set(ids).size !== ids.length) {
    throw new Error('Duplicate playground IDs');
  }

  localStorage.setItem(storageKey, JSON.stringify(playgrounds));
}

// Save or update one playground
function savePlayground(data) {
  if (!validatePlayground(data)) {
    throw new Error('Invalid playground data');
  }

  const playgrounds = getAllPlaygrounds();
  const index = playgrounds.findIndex(
    item => item.id === data.id
  );

  if (index === -1) {
    playgrounds.push(data);
  } else {
    playgrounds[index] = data;
  }

  saveAllPlaygrounds(playgrounds);
}

// Restore a playground using its ID
function restorePlayground(id) {
  const playgrounds = getAllPlaygrounds();

  return playgrounds.find(item => item.id === id) || null;
}

// Create a new playground
function createPlayground(title, html = '', css = '', js = '') {
  const playground = {
    id: generatePlaygroundId(),
    title: title.trim() || 'Untitled playground',
    html,
    css,
    js
  };

  if (playground.title.length > 64) {
    throw new Error('Playground title is too long');
  }

  const playgrounds = getAllPlaygrounds();

  playgrounds.push(playground);
  saveAllPlaygrounds(playgrounds);

  return playground;
}

// Rename an existing playground
function renamePlayground(id, newTitle) {
  const title = newTitle.trim();

  if (!title || title.length > 64) {
    throw new Error('Enter a valid playground name');
  }

  const playgrounds = getAllPlaygrounds();
  const playground = playgrounds.find(item => item.id === id);

  if (!playground) {
    throw new Error('Playground not found');
  }

  playground.title = title;
  saveAllPlaygrounds(playgrounds);

  return playground;
}

// Delete an existing playground
function deletePlayground(id) {
  const playgrounds = getAllPlaygrounds();
  const updated = playgrounds.filter(item => item.id !== id);

  if (updated.length === playgrounds.length) {
    throw new Error('Playground not found');
  }

  saveAllPlaygrounds(updated);
}

// Get the number of saved playgrounds
function getPlaygroundCount() {
  return getAllPlaygrounds().length;
}
