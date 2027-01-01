import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, sampleDiagram } from '../js/elements.js';
import { createConnection, joined, labelLimit, route, touching, validConnections } from '../js/connections.js';
import { validDiagram } from '../js/storage.js';

const ids = new Set(['a', 'b', 'c']);
const link = (id, from, to, label = '') => ({ id, from, to, label });

test('accepts one arrow in each direction between two shapes', () => {
  assert.ok(validConnections([link('1', 'a', 'b', 'Yes'), link('2', 'b', 'a')], ids));
});

test('rejects broken connection lists', () => {
  const broken = {
    'not a list': {},
    'missing entry': [null],
    'unknown shape': [link('1', 'a', 'z')],
    'shape joined to itself': [link('1', 'a', 'a')],
    'same arrow twice': [link('1', 'a', 'b'), link('2', 'a', 'b')],
    'repeated id': [link('1', 'a', 'b'), link('1', 'b', 'c')],
    'empty id': [link('', 'a', 'b')],
    'label is not text': [link('1', 'a', 'b', 4)],
    'label too long': [link('1', 'a', 'b', 'x'.repeat(labelLimit + 1))]
  };
  for (const [name, list] of Object.entries(broken)) assert.equal(validConnections(list, ids), false, name);
});

test('opens diagrams saved before connections existed', () => {
  const { name, elements } = sampleDiagram();
  assert.ok(validDiagram({ name, elements }));
  assert.equal(validDiagram({ name, elements, connections: null }), false);
});

test('the sample is valid and its arrows survive serialization', () => {
  const sample = sampleDiagram();
  assert.equal(sample.connections.length, 5);
  assert.ok(validDiagram(JSON.parse(JSON.stringify(sample))));
});

test('finds the arrows that touch a shape, and respects direction', () => {
  const list = [createConnection('a', 'b'), createConnection('b', 'c'), createConnection('c', 'a')];
  assert.deepEqual(touching(list, 'b'), list.slice(0, 2));
  assert.equal(joined(list, 'a', 'b'), true);
  assert.equal(joined(list, 'b', 'a'), false);
});

test('draws a straight arrow between the facing edges of aligned shapes', () => {
  const { points, label } = route(createElement('process', 100, 100), createElement('process', 100, 300));
  assert.deepEqual(points, [{ x: 182, y: 172 }, { x: 182, y: 304 }]);
  assert.deepEqual(label, { x: 182, y: 238 });
});

test('leaves from the side when the target is beside the shape', () => {
  const left = route(createElement('process', 600, 100), createElement('process', 100, 100)).points;
  assert.deepEqual(left, [{ x: 604, y: 138 }, { x: 260, y: 138 }]);
});

test('uses right-angled corners for shapes that are not aligned', () => {
  const { points } = route(createElement('terminal', 100, 100), createElement('decision', 500, 400));
  assert.equal(points.length, 4);
  for (let i = 1; i < points.length; i += 1) {
    assert.ok(points[i].x === points[i - 1].x || points[i].y === points[i - 1].y);
  }
});

test('separates a pair of opposite arrows and keeps them on a diamond outline', () => {
  const process = createElement('process', 112, 100);
  const decision = createElement('decision', 100, 300);
  const down = route(process, decision, true).points;
  const up = route(decision, process, true).points;
  assert.equal(down[0].x - up[0].x, 28);
  // The diamond runs from (194, 304) to (284, 370).
  assert.ok(Math.abs(down.at(-1).y - (304 + 14 * 66 / 90)) < 1e-9);
});

test('goes around a shape that is in the way', () => {
  const reserve = createElement('process', 276, 387);
  const issue = createElement('process', 44, 534);
  const end = createElement('terminal', 46, 650);
  // Without the obstacle the arrow turns halfway down, which is behind "issue".
  assert.equal(route(reserve, end).points[1].y, 556.5);
  assert.deepEqual(route(reserve, end, false, [issue]).points,
    [{ x: 358, y: 459 }, { x: 358, y: 684 }, { x: 202, y: 684 }]);
});

test('falls back to the direct path when every path is blocked', () => {
  const [from, to] = [createElement('process', 100, 100), createElement('process', 100, 500)];
  const blocker = createElement('decision', 90, 280);
  assert.deepEqual(route(from, to, false, [blocker]), route(from, to));
});

test('gives finite points even when shapes overlap', () => {
  const { points, label } = route(createElement('process', 100, 100), createElement('text', 110, 110));
  for (const { x, y } of [...points, label]) assert.ok(Number.isFinite(x) && Number.isFinite(y));
});
