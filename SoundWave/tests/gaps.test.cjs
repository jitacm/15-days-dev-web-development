'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// The app uses classic scripts that share one scope, so load them the same way here.
const source = ['utils.js', 'gaps.js']
    .map(file => fs.readFileSync(path.join(__dirname, '../js', file), 'utf8').replace('"use strict";', ''));
const gaps = vm.runInNewContext(source.join('\n') + '\nStudio.gaps;');
const plain = value => JSON.parse(JSON.stringify(value));
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, actual + ' is not ' + expected);

// One level for each 10 ms block: [[seconds, level], ...]
const levels = parts => parts.flatMap(([seconds, value]) => Array(Math.round(seconds * 100)).fill(value));
const rounded = list => plain(list).map(gap => [gap.start, gap.end].map(value => Number(value.toFixed(3))));

test('measures a sine wave and a square wave correctly', () => {
    const sine = Float32Array.from({ length: 480 }, (_, i) => Math.sin(2 * Math.PI * i / 48));
    near(gaps.level([sine], 0, 480), Math.SQRT1_2);
    near(gaps.level([Float32Array.from({ length: 480 }, (_, i) => i % 2 ? 1 : -1)], 0, 480), 1);
});

test('ignores a constant offset but not a sound in only one channel', () => {
    const offset = new Float32Array(480).fill(0.25);
    near(gaps.level([offset], 0, 480), 0);
    const tone = Float32Array.from({ length: 480 }, (_, i) => i % 2 ? 0.5 : -0.5);
    near(gaps.level([new Float32Array(480), tone], 0, 480), 0.5);
});

test('converts decibels to amplitude', () => {
    near(gaps.amplitude(0), 1);
    near(gaps.amplitude(-20), 0.1);
    near(gaps.amplitude(-60), 0.001);
});

test('finds gaps at the start, in the middle and at the end', () => {
    const list = gaps.find(levels([[1, 0], [2, 0.3], [1.5, 0.001], [1, 0.3], [0.8, 0]]), -45, 0.5, 6.3);
    assert.deepEqual(rounded(list), [[0, 1], [3, 4.5], [5.5, 6.3]]);
    near(gaps.total(list), 3.3);
});

test('uses the recording length when the last block is not full', () => {
    assert.deepEqual(rounded(gaps.find(levels([[1, 0.3], [1, 0]]), -45, 0.5, 1.996)), [[1, 1.996]]);
});

test('applies the shortest length and the threshold', () => {
    const data = levels([[1, 0.3], [0.4, 0], [1, 0.3], [0.5, 0.004], [1, 0.3]]);
    assert.equal(gaps.find(data, -45, 0.5, 3.9).length, 1);
    assert.equal(gaps.find(data, -45, 0.4, 3.9).length, 2);
    assert.equal(gaps.find(data, -50, 0.4, 3.9).length, 1);
});

test('handles silence throughout and sound throughout', () => {
    assert.deepEqual(rounded(gaps.find(levels([[3, 0]]), -45, 0.5, 3)), [[0, 3]]);
    assert.deepEqual(rounded(gaps.find(levels([[3, 0.5]]), -45, 0.5, 3)), []);
});

const list = [{ start: 0, end: 1 }, { start: 3, end: 4.5 }, { start: 5.5, end: 6.3 }];

test('lands just before sound returns, or where the sound stops at the end', () => {
    assert.deepEqual(list.map(gap => gaps.landing(gap, 6.3)), [0.5, 4, 5.5]);
    assert.equal(gaps.landing({ start: 2, end: 2.3 }, 6.3), 2);
});

test('steps forwards and backwards through the gaps', () => {
    assert.equal(gaps.neighbour(list, 0, 1, 6.3), 0.5);
    assert.equal(gaps.neighbour(list, 0.5, 1, 6.3), 4);
    assert.equal(gaps.neighbour(list, 5.5, 1, 6.3), null);
    assert.equal(gaps.neighbour(list, 5.5, -1, 6.3), 4);
    assert.equal(gaps.neighbour(list, 0.5, -1, 6.3), null);
});

test('skips from inside a gap without cutting its edges or skipping twice', () => {
    assert.equal(gaps.skip(list, 3.05, 6.3), null);
    near(gaps.skip(list, 3.2, 6.3), 4.35);
    assert.equal(gaps.skip(list, 4.35, 6.3), null);
    assert.equal(gaps.skip(list, 5.7, 6.3), 6.3);
    assert.equal(gaps.skip(list, 2, 6.3), null);
    assert.equal(gaps.skip([{ start: 1, end: 1.3 }], 1.16, 5), null);
});
