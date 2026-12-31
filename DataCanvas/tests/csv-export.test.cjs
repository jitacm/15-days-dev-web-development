'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'table.js'), 'utf8');

function harness() {
  const downloads = [];
  const revoked = [];
  class FakeBlob {
    constructor(parts, options) { this.parts = parts; this.type = options.type; }
  }
  const document = {
    body: { append(node) { downloads.push(node); } },
    createElement(tag) {
      assert.equal(tag, 'a');
      return { click() { this.clicked = true; }, remove() { this.removed = true; } };
    }
  };
  const api = vm.runInNewContext(source + '\n;({ csvField, exportCSV })', {
    Blob: FakeBlob,
    URL: {
      createObjectURL(blob) { downloads.blob = blob; return 'blob:test'; },
      revokeObjectURL(url) { revoked.push(url); }
    },
    document
  });
  return { ...api, downloads, revoked };
}

test('CSV export quotes commas, quotes and line breaks and preserves UTF-8 with BOM', () => {
  const h = harness();
  const count = h.exportCSV(
    { name: 'sales data.csv', headers: ['Name', 'Notes'] },
    [['A, B', 'said "hello"'], ['Zoë', 'first line\nsecond line']]
  );
  assert.equal(count, 2);
  assert.equal(h.downloads.blob.type, 'text/csv;charset=utf-8;');
  assert.equal(
    h.downloads.blob.parts[0],
    '\uFEFFName,Notes\r\n"A, B","said ""hello"""\r\nZoë,"first line\nsecond line"'
  );
  assert.equal(h.downloads[0].download, 'sales-data-export.csv');
  assert.equal(h.downloads[0].href, 'blob:test');
  assert.equal(h.downloads[0].clicked, true);
  assert.equal(h.downloads[0].removed, true);
  assert.deepEqual(h.revoked, ['blob:test']);
});

test('CSV export rejects empty datasets without creating a download', () => {
  const h = harness();
  assert.throws(
    () => h.exportCSV({ headers: ['Name'], rows: [] }, []),
    /no records to export/
  );
  assert.equal(h.downloads.length, 0);
});

test('CSV field serializer leaves plain values readable and escapes embedded quotes', () => {
  const h = harness();
  assert.equal(h.csvField('plain'), 'plain');
  assert.equal(h.csvField('a"b'), '"a""b"');
  assert.equal(h.csvField(null), '');
});
