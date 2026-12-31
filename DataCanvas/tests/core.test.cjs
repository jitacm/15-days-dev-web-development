'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

function loadScript(relativePath, names, dependencies = {}) {
  const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
  return vm.runInNewContext(source + '\n;({' + names.join(',') + '})', dependencies);
}

const { parseCSV } = loadScript('js/csvParser.js', ['parseCSV']);
const { numeric, statistics, profileColumns, dataQuality, filterRows } = loadScript('js/statistics.js', ['numeric', 'statistics', 'profileColumns', 'dataQuality', 'filterRows']);
const { summarize, chartDomain, drawBars } = loadScript('js/chart.js', ['summarize', 'chartDomain', 'drawBars'], { numeric, window: { devicePixelRatio: 1 } });
const { validateFile, readFile } = loadScript('js/fileHandler.js', ['validateFile', 'readFile'], {
  FileReader: class {
    readAsText(file) {
      this.result = file.text;
      this.onload();
    }
  }
});

test('CSV parser preserves quoted commas, escaped quotes and embedded line breaks', () => {
  const parsed = parseCSV(
    'Site,Notes,Output\r\n' +
    '"East, block A","Operator said ""ready""",340\r\n' +
    'West,"Line one\nLine two",0'
  );

  assert.deepEqual(JSON.parse(JSON.stringify(parsed)), {
    headers: ['Site', 'Notes', 'Output'],
    rows: [
      ['East, block A', 'Operator said "ready"', '340'],
      ['West', 'Line one\nLine two', '0']
    ]
  });
});

test('CSV parser rejects malformed row widths and unclosed quoted fields', () => {
  assert.throws(() => parseCSV('A,B\n1,2\n3'), /Expected 2/);
  assert.throws(() => parseCSV('A,B\n1,"unfinished'), /closing quotation mark/);
});

test('CSV parser supports CR-only records and carriage returns inside quoted fields', () => {
  const parsed = parseCSV('Name,Notes\r"A","first line\rsecond line"\r"B","  trimmed  " \r');
  assert.deepEqual(JSON.parse(JSON.stringify(parsed)), {
    headers: ['Name', 'Notes'],
    rows: [['A', 'first line\rsecond line'], ['B', 'trimmed']]
  });
});

test('CSV parser ignores whitespace-only physical lines between records', () => {
  const parsed = parseCSV('Name,Value\n   \nA,1\n  \t  \nB,2\n');
  assert.deepEqual(JSON.parse(JSON.stringify(parsed)), {
    headers: ['Name', 'Value'],
    rows: [['A', '1'], ['B', '2']]
  });
});

test('numeric detection accepts finite decimal and scientific values only', () => {
  for (const value of ['0', '-2.5', '.8', '3e2', '+4.']) {
    assert.equal(numeric(value), true, value);
  }
  for (const value of ['', '1,000', '12%', 'Infinity', '1e999', 'text']) {
    assert.equal(numeric(value), false, value);
  }
});

test('statistics distinguishes blank cells from numeric zero', () => {
  const result = statistics({
    headers: ['Name', 'Count', 'Note'],
    rows: [
      ['A', '0', ''],
      ['B', '8', 'ok'],
      ['C', '', '']
    ]
  });

  assert.deepEqual(JSON.parse(JSON.stringify(result)), {
    records: 3,
    columns: 3,
    numbers: [1],
    missing: 3
  });
});

test('chart summary calculates means from valid pairs and counts skipped rows', () => {
  const result = summarize([
    ['North', '2'],
    ['North', '8'],
    ['South', '0'],
    ['South', ''],
    ['', '10'],
    ['West', 'not a number']
  ], 0, 1);

  assert.deepEqual(JSON.parse(JSON.stringify(result)), {
    bars: [
      { label: 'North', value: 5 },
      { label: 'South', value: 0 }
    ],
    skipped: 3
  });
});


test('chart summary keeps finite means when large values would overflow a running sum', () => {
  const result = summarize([
    ['Same sign', '1e308'],
    ['Same sign', '1e308'],
    ['Opposite signs', '1e308'],
    ['Opposite signs', '-1e308']
  ], 0, 1);

  assert.deepEqual(JSON.parse(JSON.stringify(result)), {
    bars: [
      { label: 'Same sign', value: 1e308 },
      { label: 'Opposite signs', value: 0 }
    ],
    skipped: 0
  });
});

test('CSV parser handles a BOM, blank lines, CRLF and trailing empty cells', () => {
  const parsed = parseCSV('\uFEFFName,Value,Note\r\n\r\nA,0,\r\nB,2,ok\r\n');
  assert.deepEqual(JSON.parse(JSON.stringify(parsed)), {
    headers: ['Name', 'Value', 'Note'],
    rows: [['A', '0', ''], ['B', '2', 'ok']]
  });
});

test('CSV parser rejects duplicate or empty headers and malformed quote placement', () => {
  assert.throws(() => parseCSV('Name,Name\nA,B'), /unique/);
  assert.throws(() => parseCSV('Name,,Value\nA,B,C'), /every column a header/);
  assert.throws(() => parseCSV('Name,Value\nA,un"closed'), /Unexpected quote/);
  assert.throws(() => parseCSV('Name,Value\nA,"ok"tail'), /Unexpected text after a closing quote/);
});

test('CSV parser preserves quoted empty cells and trims surrounding field whitespace', () => {
  const parsed = parseCSV('Name,Note,Value\n  A  ,"" ,  0  \nB,"  text  ",1');
  assert.deepEqual(JSON.parse(JSON.stringify(parsed)), {
    headers: ['Name', 'Note', 'Value'],
    rows: [['A', '', '0'], ['B', 'text', '1']]
  });
});

test('CSV parser rejects NUL bytes as invalid text encoding', () => {
  assert.throws(() => parseCSV('Name,Value\nA,\0'), /UTF-8/);
});

test('CSV parser enforces the documented column and data-cell limits', () => {
  const tooManyColumns = Array.from({ length: 201 }, (_, index) => 'C' + index).join(',');
  assert.throws(() => parseCSV(tooManyColumns + '\n' + Array(201).fill('x').join(',')), /200 columns/);

  const headers = Array.from({ length: 200 }, (_, index) => 'C' + index).join(',');
  const row = Array(200).fill('x').join(',');
  const tooManyCells = headers + '\n' + Array(501).fill(row).join('\n');
  assert.throws(() => parseCSV(tooManyCells), /100,000 data cells/);
});

test('CSV parser rejects header-only input and unsupported replacement characters', () => {
  assert.throws(() => parseCSV('Name,Value\n'), /at least one data record/);
  assert.throws(() => parseCSV('Name,Value\nA,\uFFFD'), /UTF-8/);
});


test('chart domain safely scales opposite extreme finite values', () => {
  const domain = chartDomain([-1e308, 1e308]);
  assert.equal(domain.scale, 1e308);
  assert.equal(domain.low, -1);
  assert.equal(domain.high, 1);
  assert.equal(domain.range, 2);
});


test('chart domain keeps an all-zero dataset drawable', () => {
  const domain = chartDomain([0, 0, 0]);
  assert.equal(domain.low, 0);
  assert.equal(domain.high, 1);
  assert.equal(domain.range, 1);
});

test('chart domain handles large category lists without argument-limit failures', () => {
  const values = Array(150000).fill(2);
  values[0] = -4;
  const domain = chartDomain(values);
  assert.equal(domain.scale, 4);
  assert.equal(domain.low, -1);
  assert.equal(domain.high, 0.5);
  assert.equal(domain.range, 1.5);
});


test('file validation rejects invalid extensions, empty files and files over 2 MiB', () => {
  assert.throws(() => validateFile({ name: 'data.txt', size: 12 }), /\.csv/);
  assert.throws(() => validateFile({ name: 'empty.csv', size: 0 }), /empty/);
  assert.throws(() => validateFile({ name: 'large.csv', size: 2 * 1024 * 1024 + 1 }), /2 MiB/);
  assert.doesNotThrow(() => validateFile({ name: 'valid.CSV', size: 1 }));
});

test('readFile rejects a cancelled browser file read instead of remaining pending', async () => {
  class AbortedReader {
    readAsText() { this.onabort(); }
  }
  const { readFile: readAbortedFile } = loadScript('js/fileHandler.js', ['readFile'], {
    FileReader: AbortedReader
  });
  await assert.rejects(
    readAbortedFile({ name: 'valid.csv', size: 10 }),
    /cancelled/
  );
});

test('readFile resolves file metadata and UTF-8 text after a successful read', async () => {
  class SuccessfulReader {
    readAsText(file, encoding) {
      assert.equal(encoding, 'UTF-8');
      this.result = file.text;
      this.onload();
    }
  }
  const { readFile: readSuccessfulFile } = loadScript('js/fileHandler.js', ['readFile'], {
    FileReader: SuccessfulReader
  });
  const file = { name: 'sample.csv', size: 12, text: 'Name,Value\\nA,1' };
  assert.deepEqual(
    JSON.parse(JSON.stringify(await readSuccessfulFile(file))),
    { name: 'sample.csv', size: 12, text: 'Name,Value\\nA,1' }
  );
});

test('readFile rejects browser read errors with a recoverable message', async () => {
  class FailedReader {
    readAsText() { this.onerror(); }
  }
  const { readFile: readFailedFile } = loadScript('js/fileHandler.js', ['readFile'], {
    FileReader: FailedReader
  });
  await assert.rejects(
    readFailedFile({ name: 'unreadable.csv', size: 10 }),
    /Unable to read this file/
  );
});

test('IndexedDB transaction errors reject instead of leaving storage operations pending', async () => {
  const request = {};
  let transaction;
  let closed = false;
  const database = {
    transaction() {
      transaction = {
        objectStore() {
          return { get: () => ({ result: undefined }) };
        }
      };
      return transaction;
    },
    close() { closed = true; }
  };
  const { readActive: readStoredFile } = loadScript('js/storage.js', ['readActive'], {
    indexedDB: { open: () => request }
  });

  const pending = readStoredFile();
  request.result = database;
  request.onsuccess();
  transaction.onerror();
  await assert.rejects(pending, /Local storage is unavailable/);
  assert.equal(closed, true);
});

test('IndexedDB read resolves the stored value after transaction completion', async () => {
  const request = {};
  let transaction;
  let closed = false;
  const stored = { name: 'dataset.csv', size: 18, text: 'A\\n1' };
  const database = {
    transaction() {
      transaction = {
        oncomplete: null,
        onerror: null,
        onabort: null,
        objectStore() {
          return { get: key => ({ result: key === 'active' ? stored : undefined }) };
        }
      };
      return transaction;
    },
    close() { closed = true; }
  };
  const { readActive: readStoredFile } = loadScript('js/storage.js', ['readActive'], {
    indexedDB: { open: () => request }
  });

  const pending = readStoredFile();
  request.result = database;
  request.onsuccess();
  transaction.oncomplete();
  assert.deepEqual(JSON.parse(JSON.stringify(await pending)), stored);
  assert.equal(closed, true);
});

test('IndexedDB open errors reject with the storage recovery message', async () => {
  const request = {};
  const { readActive: readStoredFile } = loadScript('js/storage.js', ['readActive'], {
    indexedDB: { open: () => request }
  });
  const pending = readStoredFile();
  request.onerror();
  await assert.rejects(pending, /Local storage is unavailable/);
});

test('IndexedDB blocked opens reject with the storage recovery message', async () => {
  const request = {};
  const { readActive: readStoredFile } = loadScript('js/storage.js', ['readActive'], {
    indexedDB: { open: () => request }
  });
  const pending = readStoredFile();
  request.onblocked();
  await assert.rejects(pending, /Local storage is unavailable/);
});


test('statistics handles all-blank columns and zero-only numeric columns', () => {
  const result = statistics({
    headers: ['Blank', 'Zero', 'Mixed'],
    rows: [
      ['', '0', ''],
      ['', '0', 'text'],
      ['', '0', '']
    ]
  });
  assert.deepEqual(JSON.parse(JSON.stringify(result)), {
    records: 3,
    columns: 3,
    numbers: [1],
    missing: 5
  });
});

test('chart summary preserves first-seen category order and treats numeric zero as valid', () => {
  const result = summarize([
    ['Second', '0'],
    ['First', '4'],
    ['Second', '2'],
    ['First', ''],
    ['Third', '-2']
  ], 0, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), {
    bars: [
      { label: 'Second', value: 1 },
      { label: 'First', value: 4 },
      { label: 'Third', value: -2 }
    ],
    skipped: 1
  });
});


test('IndexedDB write resolves only after the active file is committed', async () => {
  const request = {};
  let transaction;
  let written;
  let closed = false;
  const database = {
    transaction(storeName, mode) {
      assert.equal(storeName, 'files');
      assert.equal(mode, 'readwrite');
      transaction = {
        oncomplete: null,
        onerror: null,
        onabort: null,
        objectStore() {
          return {
            put(file, key) {
              written = { file, key };
              return { result: key };
            }
          };
        }
      };
      return transaction;
    },
    close() { closed = true; }
  };
  const { writeActive } = loadScript('js/storage.js', ['writeActive'], {
    indexedDB: { open: () => request }
  });
  const file = { name: 'new.csv', size: 10, text: 'A\\n1' };
  const pending = writeActive(file);
  request.result = database;
  request.onsuccess();
  assert.deepEqual(written, { file, key: 'active' });
  assert.equal(closed, true);
  transaction.oncomplete();
  assert.equal(await pending, 'active');
});

test('IndexedDB clear deletes only the active key and resolves after commit', async () => {
  const request = {};
  let transaction;
  let deletedKey;
  const database = {
    transaction(storeName, mode) {
      assert.equal(storeName, 'files');
      assert.equal(mode, 'readwrite');
      transaction = {
        oncomplete: null,
        onerror: null,
        onabort: null,
        objectStore() {
          return {
            delete(key) {
              deletedKey = key;
              return { result: undefined };
            }
          };
        }
      };
      return transaction;
    },
    close() {}
  };
  const { clearActive } = loadScript('js/storage.js', ['clearActive'], {
    indexedDB: { open: () => request }
  });
  const pending = clearActive();
  request.result = database;
  request.onsuccess();
  assert.equal(deletedKey, 'active');
  transaction.oncomplete();
  assert.equal(await pending, undefined);
});

test('IndexedDB write rejects when its transaction is aborted', async () => {
  const request = {};
  let transaction;
  const database = {
    transaction() {
      transaction = {
        objectStore() {
          return { put: () => ({ result: 'active' }) };
        }
      };
      return transaction;
    },
    close() {}
  };
  const { writeActive } = loadScript('js/storage.js', ['writeActive'], {
    indexedDB: { open: () => request }
  });
  const pending = writeActive({ name: 'broken.csv', size: 10, text: 'A\\n1' });
  request.result = database;
  request.onsuccess();
  transaction.onabort();
  await assert.rejects(pending, /Local storage is unavailable/);
});

test('table renderer inserts untrusted CSV headers and cells as plain text', () => {
  function fakeNode(tag) {
    return {
      tag,
      children: [],
      textContent: '',
      className: '',
      append(...nodes) { this.children.push(...nodes); },
      replaceChildren(...nodes) { this.children = nodes; }
    };
  }
  const table = fakeNode('table');
  table.parentElement = { scrollTop: 42 };
  const nodes = { table };
  const { renderTable } = loadScript('js/table.js', ['renderTable'], {
    get: id => nodes[id],
    element: (tag, text, className) => {
      const node = fakeNode(tag);
      if (text !== undefined) node.textContent = text;
      if (className) node.className = className;
      return node;
    },
    format: value => String(value)
  });

  renderTable({
    headers: ['<img src=x onerror=alert(1)>', 'Value'],
    rows: [['<script>alert(1)</script>', '']]
  }, 0, 5);

  const [head, body] = table.children;
  const headerCell = head.children[0].children[1];
  const dataRow = body.children[0];
  assert.equal(headerCell.textContent, '<img src=x onerror=alert(1)>');
  assert.equal(dataRow.children[1].textContent, '<script>alert(1)</script>');
  assert.equal(dataRow.children[2].children[0].textContent, 'Missing');
  assert.equal(dataRow.children[1].innerHTML, undefined);
  assert.equal(table.parentElement.scrollTop, 0);
});


function createPaginationHarness() {
  function node(tag) {
    return {
      tag,
      textContent: '',
      children: [],
      disabled: false,
      onclick: null,
      scope: '',
      parentElement: null,
      setAttribute() {},
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; }
    };
  }
  const scroll = node('div');
  const parent = node('section');
  parent.insertBefore = child => { child.parentElement = parent; parent.search = child; };
  scroll.parentElement = parent;
  scroll.scrollTop = 12;
  const table = node('table');
  table.parentElement = scroll;
  const controls = {
    table,
    page: node('span'),
    prev: node('button'),
    next: node('button')
  };
  const { paginate } = loadScript('js/table.js', ['paginate'], {
    get: id => controls[id],
    element: (tag, text, className) => {
      const created = node(tag);
      if (text !== undefined) created.textContent = text;
      if (className) created.className = className;
      return created;
    },
    format: String
  });
  return { paginate, controls };
}

test('table pagination keeps empty datasets on a valid disabled page', () => {
  const { paginate, controls } = createPaginationHarness();

  paginate({ headers: ['Name'], rows: [] });

  assert.equal(controls.page.textContent, 'No matching records');
  assert.equal(controls.prev.disabled, true);
  assert.equal(controls.next.disabled, true);
  assert.equal(controls.table.children[1].children.length, 0);
});

test('table pagination moves between pages without crossing either boundary', () => {
  const { paginate, controls } = createPaginationHarness();
  const rows = Array.from({ length: 21 }, (_, i) => [String(i + 1)]);

  paginate({ headers: ['Name'], rows });
  assert.equal(controls.page.textContent, 'Page 1 of 2 · 21 records');
  assert.equal(controls.prev.disabled, true);
  assert.equal(controls.next.disabled, false);
  assert.equal(controls.table.children[1].children.length, 20);
  assert.equal(controls.table.children[1].children[0].children[0].textContent, '1');

  controls.next.onclick();
  controls.next.onclick();
  assert.equal(controls.page.textContent, 'Page 2 of 2 · 21 records');
  assert.equal(controls.prev.disabled, false);
  assert.equal(controls.next.disabled, true);
  assert.equal(controls.table.children[1].children.length, 1);
  assert.equal(controls.table.children[1].children[0].children[0].textContent, '21');

  controls.prev.onclick();
  controls.prev.onclick();
  assert.equal(controls.page.textContent, 'Page 1 of 2 · 21 records');
  assert.equal(controls.table.children[1].children.length, 20);
});

test('table pagination does not create an extra page for an exact page-size dataset', () => {
  const { paginate, controls } = createPaginationHarness();
  const rows = Array.from({ length: 20 }, (_, i) => [String(i + 1)]);

  paginate({ headers: ['Name'], rows });

  assert.equal(controls.page.textContent, 'Page 1 of 1 · 20 records');
  assert.equal(controls.prev.disabled, true);
  assert.equal(controls.next.disabled, true);
  assert.equal(controls.table.children[1].children.length, 20);
});


test('IndexedDB does not write if a blocked open later succeeds', async () => {
  const request = {};
  let transactionStarted = false;
  let databaseClosed = false;
  const { writeActive } = loadScript('js/storage.js', ['writeActive'], {
    indexedDB: { open: () => request }
  });

  const pending = writeActive({ name: 'late.csv', size: 10, text: 'A\\n1' });
  request.onblocked();
  await assert.rejects(pending, /Local storage is unavailable/);

  request.result = {
    transaction() {
      transactionStarted = true;
      throw Error('A blocked request must not start a transaction');
    },
    close() { databaseClosed = true; }
  };
  request.onsuccess();

  assert.equal(transactionStarted, false);
  assert.equal(databaseClosed, true);
});


test('bar renderer keeps extreme positive and negative values on a finite canvas', () => {
  const rectangles = [];
  const context = {
    scale() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    fillText() {},
    save() {},
    translate() {},
    rotate() {},
    restore() {},
    measureText(value) { return { width: String(value).length * 6 }; },
    fillRect(x, y, width, height) {
      rectangles.push({ x, y, width, height });
    }
  };
  const canvas = {
    parentElement: { clientWidth: 640 },
    style: {},
    getContext() { return context; }
  };

  drawBars(canvas, [
    { label: 'Negative extreme', value: -1e308 },
    { label: 'Positive extreme', value: 1e308 }
  ], 'Category', 'Measure');

  assert.equal(canvas.width, 640);
  assert.equal(canvas.height, 352);
  assert.ok(rectangles.length >= 3); // zero baseline plus two data bars
  assert.ok(rectangles.every(rectangle =>
    Object.values(rectangle).every(Number.isFinite)
  ));
  const bars = rectangles.slice(-2);
  assert.equal(bars.length, 2);
  assert.ok(bars.every(bar => bar.height >= 0));
  assert.ok(bars.every(bar => bar.width > 0));
});


test('chart setup explains missing pairs and requires regenerate after changing columns', () => {
  function select(value) {
    return {
      value,
      selectedIndex: 0,
      disabled: false,
      options: [],
      add(option) { this.options.push(option); }
    };
  }
  const x = select('0');
  const y = select('1');
  const canvas = {
    hidden: false,
    parentElement: { scrollLeft: 12 },
    setAttribute(name, value) { this[name] = value; }
  };
  const note = { textContent: '' };
  const generate = { disabled: false, onclick: null };
  const nodes = { x, y, chart: canvas, note, generate };
  let observed = false;
  const { setupChart } = loadScript('js/chart.js', ['setupChart'], {
    get: id => nodes[id],
    Option: class { constructor(text, value) { this.text = text; this.value = value; } },
    ResizeObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(target) { observed = target === canvas.parentElement; }
    },
    window: { devicePixelRatio: 1 },
    numeric
  });

  setupChart({
    headers: ['Category', 'Metric'],
    rows: [['North', ''], ['South', 'not numeric']]
  }, { numbers: [1] });

  assert.equal(observed, true);
  assert.equal(x.options.length, 2);
  assert.equal(y.options.length, 1);
  assert.equal(canvas.hidden, true);
  assert.equal(note.textContent, 'No complete pairs for these columns.');

  x.onchange();
  assert.equal(note.textContent, 'Press Generate chart to display these columns.');
  generate.onclick();
  assert.equal(canvas.hidden, true);
  assert.equal(note.textContent, 'No complete pairs for these columns.');
});


test('sample CSV loader reports unavailable responses clearly', async () => {
  const { sampleFile } = loadScript('js/fileHandler.js', ['sampleFile'], {
    fetch: async url => {
      assert.equal(url, 'data/energy_consumption.csv');
      return { ok: false };
    }
  });

  await assert.rejects(sampleFile(), /Sample unavailable/);
});

test('sample CSV loader returns the bundled file metadata and text', async () => {
  const { sampleFile } = loadScript('js/fileHandler.js', ['sampleFile'], {
    fetch: async () => ({
      ok: true,
      blob: async () => ({
        size: 18,
        text: async () => 'Site,Usage\\nNorth,12'
      })
    })
  });

  assert.deepEqual(
    JSON.parse(JSON.stringify(await sampleFile())),
    {
      name: 'energy_consumption.csv',
      size: 18,
      text: 'Site,Usage\\nNorth,12'
    }
  );
});


function uploadHarness(overrides = {}) {
  const handlers = {};
  const messages = [];
  const problem = { textContent: '' };
  const dialog = {
    open: false,
    showModal() { this.open = true; }
  };
  const drop = {
    classList: {
      add() {},
      remove() {}
    }
  };
  const elements = {
    importer: dialog,
    problem,
    drop,
    pick: { click() {} },
    file: { files: [], value: '' }
  };
  const sampleButtons = [{ onclick: null }];
  const importButtons = [{ onclick: null }];
  const document = {
    querySelectorAll(selector) {
      return selector === '[data-sample]'
        ? sampleButtons
        : selector === '[data-import]'
          ? importButtons
          : [];
    }
  };
  const dependencies = {
    document,
    get: id => elements[id],
    message: value => messages.push(value),
    parseCSV: overrides.parseCSV || (() => ({ headers: ['A'], rows: [['1']] })),
    writeActive: overrides.writeActive || (async () => {}),
    fetch: overrides.fetch || (async () => ({
      ok: true,
      blob: async () => ({ size: 10, text: async () => 'A\\n1' })
    })),
    location: { href: '' }
  };
  const api = loadScript('js/fileHandler.js', ['bindUploads'], dependencies);
  api.bindUploads();
  const sampleButton = sampleButtons[0];
  const importButton = importButtons[0];
  return { elements, messages, sampleButton, importButton, dependencies };
}

test('upload flow reports invalid CSV without writing or navigating', async () => {
  const harness = uploadHarness({
    fetch: async () => ({
      ok: true,
      blob: async () => ({ size: 10, text: async () => 'invalid' })
    }),
    parseCSV: () => { throw Error('Malformed CSV data.'); }
  });
  harness.elements.importer.open = true;

  await harness.sampleButton.onclick();

  assert.equal(harness.elements.problem.textContent, 'Malformed CSV data.');
  assert.equal(harness.dependencies.location.href, '');
});

test('upload flow reports storage failures and keeps the page in place', async () => {
  const harness = uploadHarness({
    writeActive: async () => { throw Error('Storage unavailable.'); }
  });
  harness.elements.importer.open = true;

  await harness.sampleButton.onclick();

  assert.equal(harness.elements.problem.textContent, 'Storage unavailable.');
  assert.equal(harness.dependencies.location.href, '');
});

test('upload flow prevents duplicate imports while a read is pending', async () => {
  let release;
  let writes = 0;
  const harness = uploadHarness({
    fetch: () => new Promise(resolve => { release = resolve; }),
    writeActive: async () => { writes++; }
  });

  const first = harness.sampleButton.onclick();
  const second = harness.sampleButton.onclick();
  release({
    ok: true,
    blob: async () => ({ size: 10, text: async () => 'A\\n1' })
  });
  await Promise.all([first, second]);

  assert.equal(writes, 1);
  assert.equal(harness.dependencies.location.href, 'dashboard.html');
});

test('drop zone rejects multiple files before attempting an import', () => {
  let writes = 0;
  const harness = uploadHarness({
    writeActive: async () => { writes++; }
  });
  let prevented = false;

  harness.elements.drop.ondrop({
    preventDefault() { prevented = true; },
    dataTransfer: { files: [{ name: 'one.csv' }, { name: 'two.csv' }] }
  });

  assert.equal(prevented, true);
  assert.equal(harness.elements.problem.textContent, 'Drop exactly one CSV file.');
  assert.equal(writes, 0);
});

test('column profiling reports types, missing values, distinct values and numeric ranges', () => {
  const result = profileColumns({
    headers: ['Region', 'Revenue', 'Comment', 'Empty'],
    rows: [
      ['North', '10', 'ok', ''],
      ['South', '20', 'ok', ''],
      ['North', '', 'review', '']
    ]
  });

  assert.deepEqual(JSON.parse(JSON.stringify(result)), [
    { index: 0, name: 'Region', type: 'categorical', missing: 0, unique: 2, numericCount: 0, min: null, max: null, mean: null },
    { index: 1, name: 'Revenue', type: 'numeric', missing: 1, unique: 2, numericCount: 2, min: 10, max: 20, mean: 15 },
    { index: 2, name: 'Comment', type: 'categorical', missing: 0, unique: 2, numericCount: 0, min: null, max: null, mean: null },
    { index: 3, name: 'Empty', type: 'categorical', missing: 3, unique: 0, numericCount: 0, min: null, max: null, mean: null }
  ]);
});

test('column profiling keeps numeric means finite for extreme values', () => {
  const result = profileColumns({
    headers: ['Measurement'],
    rows: [['1e308'], ['1e308']]
  });

  assert.equal(result[0].mean, 1e308);
  assert.equal(result[0].min, 1e308);
  assert.equal(result[0].max, 1e308);
});

test('row filtering searches all columns case-insensitively and preserves source rows', () => {
  const rows = [['North', 'Solar'], ['South', 'Wind'], ['East', 'Solar']];
  const result = filterRows({ rows, query: ' SOL ' });

  assert.deepEqual(result, [rows[0], rows[2]]);
  assert.notEqual(result, rows);
  assert.equal(rows.length, 3);
});

test('row filtering can be restricted to selected columns', () => {
  const rows = [['North', 'Solar'], ['South', 'Wind'], ['Solar', 'Hydro']];
  assert.deepEqual(
    filterRows({ rows, query: 'solar', columnIndices: [1] }),
    [rows[0]]
  );
});

test('row filtering returns a copy for blank queries and ignores invalid column indices', () => {
  const rows = [['North', 'Solar'], ['South', 'Wind']];
  const all = filterRows({ rows, query: '   ' });
  assert.deepEqual(all, rows);
  assert.notEqual(all, rows);
  assert.deepEqual(
    filterRows({ rows, query: 'north', columnIndices: [-1, 1, 1.5] }),
    []
  );
});

test('row filtering rejects malformed row collections', () => {
  assert.throws(() => filterRows({ rows: null, query: 'x' }), /Rows must be an array/);
});

test('data quality measures completeness across every cell', () => {
  const result = dataQuality({
    headers: ['A', 'B'],
    rows: [['1', ''], ['2', 'ready']]
  });
  assert.deepEqual(JSON.parse(JSON.stringify(result)), {
    score: 75,
    totalCells: 4,
    populated: 3,
    missing: 1,
    columns: [
      { index: 0, name: 'A', missing: 0, total: 2, score: 100, status: 'Complete' },
      { index: 1, name: 'B', missing: 1, total: 2, score: 50, status: 'Missing values' }
    ]
  });
});

test('data quality returns zero for datasets with no cells', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(dataQuality({
    headers: ['A', 'B'],
    rows: []
  }))), {
    score: 0, totalCells: 0, populated: 0, missing: 0,
    columns: [
      { index: 0, name: 'A', missing: 0, total: 0, score: 0, status: 'No records' },
      { index: 1, name: 'B', missing: 0, total: 0, score: 0, status: 'No records' }
    ]
  });
});
