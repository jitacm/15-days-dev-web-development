import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleDiagram, shapes } from '../js/elements.js';
import { bound, extent, fitScale, limits, step, wheelFactor } from '../js/zoom.js';

const boxOf = ({ type, x, y }) => ({
  left: x, top: y, right: x + shapes[type].width, bottom: y + shapes[type].height
});

test('steps through the presets in both directions', () => {
  assert.equal(step(1, 1), 1.25);
  assert.equal(step(1, -1), 0.8);
});

test('steps to the nearest preset from a scale in between', () => {
  assert.equal(step(0.9, 1), 1);
  assert.equal(step(0.9, -1), 0.8);
});

test('stays inside the limits', () => {
  assert.equal(step(limits.max, 1), limits.max);
  assert.equal(step(limits.min, -1), limits.min);
  assert.equal(bound(50), limits.max);
  assert.equal(bound(0), limits.min);
});

test('reaches every preset and returns without drifting', () => {
  let scale = limits.min;
  let count = 0;
  while (scale < limits.max && count < 50) { scale = step(scale, 1); count += 1; }
  for (let i = 0; i < count; i += 1) scale = step(scale, -1);
  assert.equal(scale, limits.min);
});

test('measures the box around the sample', () => {
  assert.deepEqual(extent(sampleDiagram().elements.map(boxOf)), { x: 32, y: 30, width: 408, height: 688 });
});

test('uses the whole canvas when there are no shapes', () => {
  assert.deepEqual(extent([]), { x: 0, y: 0, width: 1600, height: 1100 });
});

test('fits the tighter direction and leaves a margin', () => {
  const canvas = { width: 1600, height: 1100 };
  assert.equal(fitScale(canvas, 760, 600), (760 - 64) / 1600);
  assert.equal(fitScale(canvas, 1500, 600), (600 - 64) / 1100);
});

test('does not enlarge a small diagram or go below the minimum', () => {
  const box = extent([boxOf({ type: 'process', x: 700, y: 500 })]);
  assert.equal(fitScale(box, 1200, 800), 1);
  assert.equal(fitScale({ width: 1600, height: 1100 }, 100, 50), limits.min);
});

test('wheel up zooms in, wheel down undoes it, and a large delta is capped', () => {
  const up = wheelFactor({ deltaY: -30, deltaMode: 0 });
  const down = wheelFactor({ deltaY: 30, deltaMode: 0 });
  assert.ok(up > 1);
  assert.ok(Math.abs(up * down - 1) < 1e-12);
  assert.equal(wheelFactor({ deltaY: -5000, deltaMode: 0 }), wheelFactor({ deltaY: -40, deltaMode: 0 }));
  assert.equal(wheelFactor({ deltaY: 1, deltaMode: 1 }), wheelFactor({ deltaY: 16, deltaMode: 0 }));
});
