// Builds a calendar file (.ics, RFC 5545) that repeats one pickup every weekday.
const reminderMinutes = [0, 5, 10, 15, 30];
const minuteLength = 60 * 1000;
const dayLength = 24 * 60 * minuteLength;
// India stays 5 hours 30 minutes ahead of UTC all year.
const indiaOffset = 330 * minuteLength;

// Returns midnight of the next service day, with the date in the UTC fields.
function nextServiceDay(now, pickupMinutes) {
  const indiaTime = now.getTime() + indiaOffset;
  let day = Math.floor(indiaTime / dayLength) * dayLength;
  if (indiaTime >= day + pickupMinutes * minuteLength) day += dayLength;
  while ([0, 6].includes(new Date(day).getUTCDay())) day += dayLength;
  return day;
}

function stamp(time) {
  return new Date(time).toISOString().slice(0, 19).replace(/[-:]/g, '');
}

function escapeText(text) {
  return text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
}

// Lines may hold 75 bytes. Longer ones continue after a line break and a space.
function foldLine(line) {
  const encoder = new TextEncoder();
  let folded = '';
  let size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > 75) {
      folded += '\r\n ';
      size = 1;
    }
    folded += character;
    size += bytes;
  }
  return folded;
}

function tripId(route, stopIndex) {
  const text = route.code + ' ' + route.stops[stopIndex][0];
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function tripCalendar(route, stopIndex, reminder, now = new Date()) {
  const lastStop = route.stops.length - 1;
  if (!Number.isInteger(stopIndex) || stopIndex < 0 || stopIndex >= lastStop) {
    throw new RangeError('Choose a pickup stop before the campus.');
  }
  if (!reminderMinutes.includes(reminder)) {
    throw new RangeError('Choose one of the listed reminder times.');
  }

  const [stop, offset] = route.stops[stopIndex];
  const [campus, lastOffset] = route.stops[lastStop];
  const pickupMinutes = route.departure + offset;
  const day = nextServiceDay(now, pickupMinutes);
  const start = day + pickupMinutes * minuteLength;
  const end = day + (route.departure + lastOffset) * minuteLength;
  const title = `${route.code} bus from ${stop}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RouteWise//Campus shuttle//EN',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    // The same trip keeps the same UID, so calendars can recognise it.
    `UID:${tripId(route, stopIndex)}@routewise.example`,
    `DTSTAMP:${stamp(now)}Z`,
    `DTSTART;TZID=Asia/Kolkata:${stamp(start)}`,
    `DTEND;TZID=Asia/Kolkata:${stamp(end)}`,
    'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',
    `SUMMARY:${escapeText(title)}`,
    `LOCATION:${escapeText(stop)}`,
    `DESCRIPTION:${escapeText(`${route.name} route to ${campus}. Scheduled times only.`)}`
  ];
  if (reminder > 0) {
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeText(title)}`,
      `TRIGGER:-PT${reminder}M`, 'END:VALARM');
  }
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

if (typeof module !== 'undefined') {
  module.exports = { nextServiceDay, tripCalendar, tripId };
}
