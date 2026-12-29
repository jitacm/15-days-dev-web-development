const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { nextServiceDay, tripCalendar, tripId } = require('../js/calendar.js');

const source = fs.readFileSync(path.join(__dirname, '../js/routes.js'), 'utf8');
const routes = vm.runInNewContext(source + '; routes');
const marketSquare = 7 * 60 + 32;
const tuesdayNoon = new Date('2026-12-29T12:00:00+05:30');

function firstDay(now) {
  return new Date(nextServiceDay(new Date(now), marketSquare)).toISOString().slice(0, 10);
}

test('R1 from Market Square repeats 7:32 to 7:55 on weekdays', () => {
  const lines = tripCalendar(routes[0], 2, 10, tuesdayNoon).split('\r\n');
  for (const line of [
    'UID:r1-market-square@routewise.example',
    'DTSTAMP:20261229T063000Z',
    'DTSTART;TZID=Asia/Kolkata:20261230T073200',
    'DTEND;TZID=Asia/Kolkata:20261230T075500',
    'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',
    'SUMMARY:R1 bus from Market Square',
    'LOCATION:Market Square',
    'TRIGGER:-PT10M'
  ]) assert.ok(lines.includes(line), line);
});

test('the first trip is the next weekday pickup still ahead', () => {
  assert.equal(firstDay('2026-12-29T07:31:59+05:30'), '2026-12-29');
  assert.equal(firstDay('2026-12-29T07:32:00+05:30'), '2026-12-30');
  assert.equal(firstDay('2027-01-01T07:00:00+05:30'), '2027-01-01');
  assert.equal(firstDay('2027-01-01T16:00:00+05:30'), '2027-01-04');
  assert.equal(firstDay('2027-01-02T07:00:00+05:30'), '2027-01-04');
  assert.equal(firstDay('2027-01-03T23:59:00+05:30'), '2027-01-04');
});

test('the date follows India, even when UTC is on another day', () => {
  // 01:00 on Monday in India is still Sunday evening in UTC.
  assert.equal(firstDay('2027-01-03T19:30:00Z'), '2027-01-04');
  // 00:30 on Saturday in India is still Friday in UTC.
  assert.equal(firstDay('2027-01-01T19:00:00Z'), '2027-01-04');
});

test('every pickup exports its own times and id', () => {
  const ids = new Set();
  for (const route of routes) {
    for (let index = 0; index < route.stops.length - 1; index++) {
      const file = tripCalendar(route, index, 0, tuesdayNoon);
      const [, hour, minute] = file.match(/DTSTART;TZID=Asia\/Kolkata:\d{8}T(\d\d)(\d\d)00/);
      assert.equal(hour * 60 + Number(minute), route.departure + route.stops[index][1]);
      ids.add(tripId(route, index));
    }
  }
  assert.equal(ids.size, 21);
});

test('no reminder leaves the alarm out', () => {
  assert.ok(!tripCalendar(routes[0], 0, 0, tuesdayNoon).includes('VALARM'));
});

test('the campus, unknown stops and unlisted reminders are refused', () => {
  for (const index of [4, 5, -1, 1.5, NaN, '2']) {
    assert.throws(() => tripCalendar(routes[0], index, 10, tuesdayNoon), RangeError);
  }
  for (const reminder of [-5, 7, NaN, '10']) {
    assert.throws(() => tripCalendar(routes[0], 0, reminder, tuesdayNoon), RangeError);
  }
});

test('special characters are escaped and long lines are folded by bytes', () => {
  const name = 'Gate 2; East, Wing\nबस स्टॉप '.repeat(6).trim();
  const route = { code: 'R9', name: 'Test', departure: 480, stops: [[name, 0], ['Campus Gate', 9]] };
  const file = tripCalendar(route, 0, 5, tuesdayNoon);
  for (const line of file.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(!/(^|[^\r])\n/.test(file));
  const location = file.replace(/\r\n /g, '').match(/LOCATION:(.*)\r\n/)[1];
  assert.equal(location, name.replace(/[;,]/g, '\\$&').replace(/\n/g, '\\n'));
});
