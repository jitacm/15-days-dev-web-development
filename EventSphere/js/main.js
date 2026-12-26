
function detailsUrl(event) {
  return 'event.html?id=' + encodeURIComponent(event.id);
}

function renderHome() {
  const featured = events[0];
  const featureLink = document.querySelector('#featured');
  featureLink.href = detailsUrl(featured);
  featureLink.textContent = featured.title + ' · ' + featured.date + ' ↗';

  const grid = document.querySelector('#events');
  const template = document.querySelector('#card');

  for (const event of events) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.href = detailsUrl(event);
    card.querySelector('img').src = 'assets/' + event.id + '.svg';
    card.querySelector('.date').textContent = event.date;
    card.querySelector('.category').textContent = event.category;
    card.querySelector('h3').textContent = event.title;
    card.querySelector('.time').textContent = event.time;
    card.querySelector('.venue').textContent = event.venue;
    grid.append(card);
  }
}

function renderDetails() {
  const id = new URLSearchParams(location.search).get('id');
  const event = events.find(item => item.id === id);

  if (!event) {
    document.querySelector('#missing').hidden = false;
    return;
  }

  document.title = event.title + ' | EventSphere';
  document.querySelector('#details').hidden = false;
  document.querySelector('#poster').src = 'assets/' + event.id + '.svg';
  document.querySelector('h1').textContent = event.title;
  document.querySelector('.category').textContent = event.category;
  document.querySelector('.date').textContent = event.date + ' 2027';
  document.querySelector('.time').textContent = event.time;
  document.querySelector('.venue').textContent = event.venue;
  document.querySelector('#description').textContent = event.description;

  setupRegistration(event.title);

  const calendarButton = document.querySelector('#calendar-btn');

  if (calendarButton) {
    calendarButton.addEventListener('click', () => addToCalendar(event));
  }
}

function setupRegistration(title) {
  const form = document.querySelector('form');
  const result = document.querySelector('#result');

  form.addEventListener('submit', action => {
    action.preventDefault();
    if (!form.reportValidity()) return;

    const name = form.querySelector('#participant').value;
    result.textContent = 'Demo complete for ' + name + ' at ' + title +
      '. No data was saved or sent, and no seat was reserved.';
  });

  form.addEventListener('change', () => {
    result.textContent = '';
  });
}

// Convert an event date and time into UTC for the calendar file.
function toCalendarDate(date, time) {
  const months = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3,
    May: 4, Jun: 5, Jul: 6, Aug: 7,
    Sep: 8, Oct: 9, Nov: 10, Dec: 11
  };

  const [day, month] = date.split(' ');
  const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);

  if (!months.hasOwnProperty(month) || !match) {
    throw new Error('Invalid event date or time.');
  }

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;

  // Event times are in India Standard Time (UTC +5:30).
  const utc = new Date(Date.UTC(
    2027,
    months[month],
    Number(day),
    hour - 5,
    minute - 30
  ));

  return utc.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeCalendarText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function addToCalendar(event) {
  try {
    const times = event.time.match(/\d{1,2}:\d{2}\s*(?:AM|PM)/gi);

    if (!times || times.length < 2) {
      throw new Error('Invalid event time.');
    }

    const start = toCalendarDate(event.date, times[0]);
    const end = toCalendarDate(event.date, times[1]);

    const calendarContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EventSphere//Event Calendar//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + event.id + '@eventsphere',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
      'DTSTART:' + start,
      'DTEND:' + end,
      'SUMMARY:' + escapeCalendarText(event.title),
      'LOCATION:' + escapeCalendarText(event.venue),
      'DESCRIPTION:' + escapeCalendarText(event.description),
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([calendarContent], {
      type: 'text/calendar;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = event.id + '.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    alert('Unable to create calendar event. Please check the event details.');
    console.error(error);
  }
}

if (document.querySelector('#events')) renderHome();
if (document.querySelector('#details')) renderDetails();
