'use strict';

const byId = id => document.getElementById(id);
const languages = { html: 'HTML', css: 'CSS', js: 'JavaScript' };

function showDialog(title, message, confirmAction, confirmLabel = 'Reset') {
  const dialog = byId('dialog');

  byId('question').textContent = title;
  byId('message').textContent = message;
  byId('accept').textContent = confirmAction ? confirmLabel : 'Close';

  dialog.querySelector('[value="cancel"]').hidden = !confirmAction;
  dialog.returnValue = '';

  dialog.onclose = () => {
    if (dialog.returnValue === 'accept' && confirmAction) {
      confirmAction();
    }
  };

  dialog.showModal();
}
