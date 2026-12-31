'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const statisticsSource = fs.readFileSync(path.join(root, 'js/statistics.js'), 'utf8');
const chartSource = fs.readFileSync(path.join(root, 'js/chart.js'), 'utf8');
const { numeric } = vm.runInNewContext(statisticsSource + '\n;({ numeric })');
const { chartDomain } = vm.runInNewContext(
  chartSource + '\n;({ chartDomain })',
  { numeric }
);

test('chart domain provides a safe drawable range for an empty dataset', () => {
  assert.deepEqual(
    JSON.parse(JSON.stringify(chartDomain([]))),
    { scale: 1, low: 0, high: 1, range: 1 }
  );
});

test('chart domain includes zero for constant positive and negative datasets', () => {
  const positive = chartDomain([7, 7, 7]);
  assert.equal(positive.low, 0);
  assert.equal(positive.high, 1);
  assert.equal(positive.range, 1);

  const negative = chartDomain([-7, -7, -7]);
  assert.equal(negative.low, -1);
  assert.equal(negative.high, 0);
  assert.equal(negative.range, 1);
});
