export const byId = id => document.getElementById(id);
export const clamp = (value, max) => Math.max(0, Math.min(value, max));
export const board = { width: 1600, height: 1100 };

export function uniqueId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)),
    value => value.toString(16).padStart(8, '0')).join('');
}

// Choose a readable label against a custom fill.
export function ink(hex) {
  const values = hex.slice(1).match(/../g).map(pair => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const brightness = values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
  return brightness > 0.179 ? '#000000' : '#FFFFFF';
}

export function promptUser(title, message, action, accept) {
  const dialog = byId('dialog');
  byId('prompt').textContent = title;
  byId('message').textContent = message;
  byId('confirm').textContent = action;
  dialog.querySelector('[value="cancel"]').hidden = !accept;
  dialog.returnValue = '';
  dialog.onclose = () => {
    if (dialog.returnValue === 'confirm' && accept) accept();
  };
  dialog.showModal();
}
