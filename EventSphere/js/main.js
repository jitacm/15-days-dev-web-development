
function detailsUrl(event) {
  return 'event.html?id=' + encodeURIComponent(event.id);
}

// Render the homepage and event cards
function renderHome() {
  const featured = events[0];
  const featureLink = document.querySelector('#featured');

  featureLink.href = detailsUrl(featured);
  featureLink.textContent =
    featured.title + ' · ' + featured.date + ' ↗';

  const grid = document.querySelector('#events');
  const template = document.querySelector('#card');

  const cards = events.map(event => {
    const card = template.content.firstElementChild.cloneNode(true);

    card.href = detailsUrl(event);
    card.querySelector('img').src = 'assets/' + event.id + '.svg';
    card.querySelector('img').alt = event.title + ' event poster';
    card.querySelector('.date').textContent = event.date;
    card.querySelector('.category').textContent = event.category;
    card.querySelector('h3').textContent = event.title;
    card.querySelector('.time').textContent = event.time;
    card.querySelector('.venue').textContent = event.venue;

    card.dataset.category = event.category;
    card.dataset.date = event.date;

    card.dataset.search = [
      event.title,
      event.category,
      event.venue,
      event.description
    ].join(' ').toLowerCase();

    return card;
  });

  grid.replaceChildren(...cards);

  setupEventFilters(grid);
}

// Search, category and date filtering
function setupEventFilters(grid) {
  const search = document.querySelector('#event-search');
  const category = document.querySelector('#category-filter');
  const date = document.querySelector('#date-filter');
  const reset = document.querySelector('#reset-filters');
  const count = document.querySelector('#event-count');
  const emptyState = document.querySelector('#empty-state');

  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    const selectedCategory = category.value;
    const selectedDate = date.value;

    let visibleCount = 0;

    grid.querySelectorAll('.card').forEach(card => {
      const matchesSearch = card.dataset.search.includes(query);

      const matchesCategory =
        !selectedCategory ||
        card.dataset.category === selectedCategory;

      const matchesDate =
        !selectedDate ||
        card.dataset.date === selectedDate;

      const isVisible =
        matchesSearch && matchesCategory && matchesDate;

      card.hidden = !isVisible;

      if (isVisible) {
        visibleCount++;
      }
    });

    count.textContent =
      `Showing ${visibleCount} of ${events.length} events`;

    emptyState.hidden = visibleCount !== 0;
  }

  search.addEventListener('input', applyFilters);
  category.addEventListener('change', applyFilters);
  date.addEventListener('change', applyFilters);

  reset.addEventListener('click', () => {
    search.value = '';
    category.value = '';
    date.value = '';

    applyFilters();
    search.focus();
  });

  applyFilters();
}

// Render the selected event details page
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

  document.querySelector('#description').textContent =
    event.description;

  setupRegistration(event.title);
}

// Demo registration form validation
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

// Initialize the correct page
if (document.querySelector('#events')) {
  renderHome();
}

if (document.querySelector('#details')) {
  renderDetails();
}
