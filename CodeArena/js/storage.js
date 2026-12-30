'use strict';

const storageKey = 'codearena.playground.v1';

function restorePlayground() {
  const raw = localStorage.getItem(storageKey);
  if (raw === null) return null;
  const data = JSON.parse(raw);
  const keys = ['title', 'html', 'css', 'js'];
  if (!data || !keys.every(key => typeof data[key] === 'string') ||
      !data.title.trim() || data.title.length > 64) {
    throw new Error('Unreadable playground');
  }
  return data;
}

function savePlayground(data) {
  localStorage.setItem(storageKey, JSON.stringify(data));
}

const consoleKey = 'codearena.console.v1';

// open is null until the user opens or closes the console.
function restoreConsolePreferences(storage = () => localStorage) {
  const preferences = { open: null, filter: 'all' };
  try {
    const data = JSON.parse(storage().getItem(consoleKey));
    if (typeof data?.open === 'boolean') preferences.open = data.open;
    if (Object.hasOwn(consoleFilters, data?.filter)) preferences.filter = data.filter;
  } catch { /* The console works without stored preferences. */ }
  return preferences;
}

function saveConsolePreferences({ open, filter }, storage = () => localStorage) {
  try {
    storage().setItem(consoleKey, JSON.stringify({ open, filter }));
  } catch { /* Keep the choice for this visit only. */ }
}
