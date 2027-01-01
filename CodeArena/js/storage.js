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
function savePlayground(data) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Unable to save playground:', error);
    return false;
  }
}
