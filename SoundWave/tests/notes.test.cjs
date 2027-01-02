'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// The app uses classic scripts that share one scope, so load them the same way here.
const source = ['utils.js', 'notes.js']
    .map(file => fs.readFileSync(path.join(__dirname, '../js', file), 'utf8').replace('"use strict";', ''));
const notes = vm.runInNewContext(source.join('\n') + '\nStudio.notes;');
const plain = value => JSON.parse(JSON.stringify(value));
const texts = list => plain(list).map(note => note.text);
const build = (...rows) => rows.reduce((list, [time, text]) => notes.add(list, time, text), []);

test('fingerprint matches the published FNV-1a value and adds the size', () => {
    assert.equal(notes.fingerprint(new TextEncoder().encode('foobar').buffer), 'bf9cf968-6');
});

test('fingerprint changes with one byte anywhere', () => {
    const bytes = new Uint8Array(100000);
    const first = notes.fingerprint(bytes.buffer);
    assert.equal(notes.fingerprint(bytes.slice().buffer), first);
    for (const index of [0, 54321, 99999]) {
        const other = bytes.slice();
        other[index] = 1;
        assert.notEqual(notes.fingerprint(other.buffer), first);
    }
});

test('clean gives one trimmed line with a limit that keeps emoji whole', () => {
    assert.equal(notes.clean('  two\tparts\n here '), 'two parts here');
    assert.equal(notes.clean(' \n\t '), '');
    const long = notes.clean('a'.repeat(299) + '🎵🎵');
    assert.ok(long.endsWith('a🎵'));
});

test('add keeps time order, and order of entry for equal times', () => {
    assert.deepEqual(texts(build([5, 'c'], [1, 'a'], [5, 'd'], [3, 'b'])), ['a', 'b', 'c', 'd']);
});

test('add ignores empty text, rounds to milliseconds and stops at the limit', () => {
    assert.equal(build([1, '  ']).length, 0);
    assert.equal(build([1.23456, 'x'])[0].time, 1.235);
    let list = [];
    for (let i = 0; i < notes.most + 5; i++) list = notes.add(list, i, 'n');
    assert.equal(list.length, notes.most);
});

test('edit and remove change one note and leave the old list for undo', () => {
    const list = build([1, 'a'], [1, 'a'], [2, 'b']);
    assert.deepEqual(texts(notes.edit(list, list[1], ' new ')), ['a', 'new', 'b']);
    assert.equal(notes.edit(list, list[1], '  '), list);
    assert.deepEqual(texts(notes.remove(list, list[0])), ['a', 'b']);
    assert.deepEqual(texts(list), ['a', 'a', 'b']);
});

test('write and read return the same notes', () => {
    const list = build([0, 'start <b>'], [4.5, '"quoted" नोट 🎵'], [12, 'end']);
    assert.deepEqual(plain(notes.read(notes.write(list), 12)), plain(list));
});

test('read drops damaged entries and sorts the rest', () => {
    const json = '[[3,"b"],[1,"a"],[-1,"x"],[99,"x"],["2","x"],[2,5],[2],null,{"time":1},[2,"  "]]';
    assert.deepEqual(texts(notes.read(json, 12)), ['a', 'b']);
    for (const bad of ['', '{', 'null', '5', '{}', '"x"']) assert.equal(notes.read(bad, 12).length, 0);
});

test('labels follow the Audacity label format', () => {
    assert.equal(notes.labels(build([61.25, 'two\twords'], [0, 'start'])),
        '0.000000\t0.000000\tstart\n61.250000\t61.250000\ttwo words\n');
});
