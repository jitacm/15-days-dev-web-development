function detailsUrl(event) {
  return 'event.html?id=' + encodeURIComponent(event.id);
}

function renderEventCard(event) {
  const template = document.querySelector('#card');
  const card = template.content.firstElementChild.cloneNode(true);

  card.href = detailsUrl(event);
  card.querySelector('img').src = 'assets/' + event.id + '.svg';
  card.querySelector('img').alt = event.title + ' event poster';
  card.querySelector('.date').textContent = event.date;
  card.querySelector('.category').textContent = event.category;
  card.querySelector('h3').textContent = event.title;
  card.querySelector('.time').textContent = event.time;
  card.querySelector('.venue').textContent = event.venue;

  return card;
}

function getEventDate(event) {
  const [day, month] = event.date.split(' ');
  const months = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3,
    May: 4, Jun: 5, Jul: 6, Aug: 7,
    Sep: 8, Oct: 9, Nov: 10, Dec: 11
  };

  return new Date(2027, months[month], Number(day));
}

function setupEventFilters() {
  const search = document.querySelector('#event-search');
  const category = document.querySelector('#category-filter');
  const sort = document.querySelector('#event-sort');
  const clear = document.querySelector('#clear-filters');

  const grid = document.querySelector('#events');
  const count = document.querySelector('#event-count');

  const categories = [...new Set(events.map(event => event.category))];

  categories.sort().forEach(item => {
    const option = document.createElement('option');
    option.value = item;
    option.textContent = item;
    category.append(option);
  });

  function updateEvents() {
    const query = search.value.trim().toLowerCase();
    const selectedCategory = category.value;

    let filteredEvents = events.filter(event => {
      const searchableText = [
        event.title,
        event.category,
        event.venue,
        event.description
      ].join(' ').toLowerCase();

      const matchesSearch = searchableText.includes(query);
      const matchesCategory =
        selectedCategory === 'all' ||
        event.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    if (sort.value === 'date') {
      filteredEvents.sort(
        (a, b) => getEventDate(a) - getEventDate(b)
      );
    } else if (sort.value === 'title') {
      filteredEvents.sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    grid.replaceChildren();

    filteredEvents.forEach(event => {
      grid.append(renderEventCard(event));
    });

    count.textContent = filteredEvents.length === 0
      ? 'No events found. Try changing your search or filters.'
      : `Showing ${filteredEvents.length} of ${events.length} events`;
  }

  search.addEventListener('input', updateEvents);
  category.addEventListener('change', updateEvents);
  sort.addEventListener('change', updateEvents);

  clear.addEventListener('click', () => {
    search.value = '';
    category.value = 'all';
    sort.value = 'default';
    updateEvents();
    search.focus();
  });

  updateEvents();
}

function renderHome() {
  const featured = events[0];
  const featureLink = document.querySelector('#featured');

  featureLink.href = detailsUrl(featured);
  featureLink.textContent =
    featured.title + ' · ' + featured.date + ' ↗';

  setupEventFilters();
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
  document.querySelector('#poster').src =
    'assets/' + event.id + '.svg';
  document.querySelector('#poster').alt =
    event.title + ' event poster';

  document.querySelector('h1').textContent = event.title;
  document.querySelector('.category').textContent = event.category;
  document.querySelector('.date').textContent = event.date + ' 2027';
  document.querySelector('.time').textContent = event.time;
  document.querySelector('.venue').textContent = event.venue;
  document.querySelector('#description').textContent = event.description;

  setupRegistration(event.title);
}

function setupRegistration(title) {
  const form = document.querySelector('form');
  const result = document.querySelector('#result');

  form.addEventListener('submit', action => {
    action.preventDefault();

    if (!form.reportValidity()) return;

    const name = form.querySelector('#participant').value;

    result.textContent =
      'Demo complete for ' + name + ' at ' + title +
      '. No data was saved or sent, and no seat was reserved.';
  });

  form.addEventListener('change', () => {
    result.textContent = '';
  });
}

if (document.querySelector('#events')) renderHome();
if (document.querySelector('#details')) renderDetails();