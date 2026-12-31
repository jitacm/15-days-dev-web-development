'use strict';

// A single active CSV is shared by the pages on this origin.
function storeFile(mode, operation) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('DataCanvas', 1);
    const fail = () => reject(Error('Local storage is unavailable. Check browser site permissions and free space.'));
    request.onerror = fail;
    request.onblocked = fail;
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => {
      const database = request.result;
      try {
        const tx = database.transaction('files', mode);
        const action = operation(tx.objectStore('files'));
        tx.oncomplete = () => resolve(action.result);
        tx.onabort = fail;
      } catch {
        fail();
      } finally {
        database.close();
      }
    };
  });
}

const readActive = () => storeFile('readonly', store => store.get('active'));
const writeActive = file => storeFile('readwrite', store => store.put(file, 'active'));
const clearActive = () => storeFile('readwrite', store => store.delete('active'));
