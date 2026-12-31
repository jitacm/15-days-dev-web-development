'use strict';

function validateFile(file) {
  if (!file || !/\.csv$/i.test(file.name)) throw Error('Select one file with a .csv extension.');
  if (!file.size) throw Error('This CSV is empty.');
  if (file.size > 2 * 1024 * 1024) throw Error('Select a CSV up to 2 MiB.');
}

function readFile(file) {
  validateFile(file);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(Error('Unable to read this file. Select it again.'));
    reader.onabort = () => reject(Error('File reading was cancelled. Select it again.'));
    reader.onload = () => resolve({ name: file.name, size: file.size, text: reader.result });
    reader.readAsText(file, 'UTF-8');
  });
}

async function sampleFile() {
  const response = await fetch('data/energy_consumption.csv');
  if (!response.ok) throw Error('Sample unavailable. Check the local data folder.');
  const blob = await response.blob();
  return { name: 'energy_consumption.csv', size: blob.size, text: await blob.text() };
}

function bindUploads() {
  const dialog = get('importer');
  const drop = get('drop');
  let busy = false;

  async function importData(load) {
    if (busy) return;
    busy = true;
    message('');
    get('problem').textContent = '';
    try {
      const file = await load();
      parseCSV(file.text);
      await writeActive(file);
      location.href = 'dashboard.html';
    } catch (error) {
      const reason = error.message || 'The dataset could not be imported.';
      if (dialog.open) get('problem').textContent = reason;
      else message(reason);
    } finally {
      busy = false;
    }
  }

  document.querySelectorAll('[data-import]').forEach(button => {
    button.onclick = () => {
      get('problem').textContent = '';
      dialog.showModal();
    };
  });
  document.querySelectorAll('[data-sample]').forEach(button => {
    button.onclick = () => importData(sampleFile);
  });
  get('pick').onclick = () => get('file').click();
  get('file').onchange = event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (file) importData(() => readFile(file));
  };
  drop.ondragover = event => {
    event.preventDefault();
    drop.classList.add('over');
  };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = event => {
    event.preventDefault();
    drop.classList.remove('over');
    const files = event.dataTransfer.files;
    if (files.length !== 1) get('problem').textContent = 'Drop exactly one CSV file.';
    else importData(() => readFile(files[0]));
  };
}
