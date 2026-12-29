const routeList = document.querySelector('#routes');
const pickup = document.querySelector('#pickup');
const stopList = document.querySelector('#stops');
const routeSearch = document.querySelector('#route-search');
const clearSearch = document.querySelector('#clear-search');
const searchStatus = document.querySelector('#search-status');
const noResults = document.querySelector('#no-results');
let currentRoute = routes[0];

// This timetable contains morning services only.
function clock(minutes) {
  const hour = Math.floor(minutes / 60);
  return hour + ':' + String(minutes % 60).padStart(2, '0');
}

function updateTrip() {
  const { departure, stops } = currentRoute;
  const index = pickup.selectedIndex;
  const offset = stops[index][1];
  const lastOffset = stops[stops.length - 1][1];

  document.querySelector('#start').textContent = clock(departure + offset);
  document.querySelector('#end').textContent = clock(departure + lastOffset);
  document.querySelector('#duration').textContent = (lastOffset - offset) + ' min';

  for (const [position, row] of Array.from(stopList.children).entries()) {
    row.classList.toggle('selected', position === index);
    row.classList.toggle('earlier', position < index);
  }
}

function selectRoute(route) {
  currentRoute = route;
  for (const button of routeList.children) {
    button.setAttribute('aria-pressed', button.value === route.code);
  }
  document.querySelector('#code').textContent = route.code;
  document.querySelector('#title').textContent = route.name + ' → Campus Gate';
  pickup.replaceChildren();
  stopList.replaceChildren();

  route.stops.forEach(([name, offset], index) => {
    // The campus is the destination, so it cannot be a pickup.
    if (index < route.stops.length - 1) {
      pickup.add(new Option(name, index));
    }
    const row = document.createElement('li');
    const time = document.createElement('strong');
    time.textContent = clock(route.departure + offset);
    row.append(name, time);
    stopList.append(row);
  });
  pickup.selectedIndex = 0;
  updateTrip();
}

function filterRoutes() {
  const query = routeSearch.value.trim().toLowerCase();
  let visibleCount = 0;

  for (const [index, route] of routes.entries()) {
    const searchableText = [
      route.code,
      route.name,
      ...route.stops.map(([stop]) => stop)
    ].join(' ').toLowerCase();
    const matches = !query || searchableText.includes(query);

    routeList.children[index].hidden = !matches;
    if (matches) visibleCount++;
  }

  clearSearch.hidden = !query;
  noResults.hidden = visibleCount !== 0;
  searchStatus.textContent = query
    ? 'Found ' + visibleCount + ' of ' + routes.length + ' routes'
    : 'Showing all ' + routes.length + ' routes';
}

function buildRouteList() {
  for (const route of routes) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = route.code;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', route.code + ': ' + route.name);
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = route.code;
    const name = document.createElement('strong');
    name.textContent = route.name;
    const summary = document.createElement('span');
    summary.textContent = route.stops.length + ' stops · ' + clock(route.departure) + ' AM';
    button.append(badge, name, summary);
    button.addEventListener('click', () => selectRoute(route));
    routeList.append(button);
  }
}

buildRouteList();
pickup.addEventListener('change', updateTrip);
routeSearch.addEventListener('input', filterRoutes);
clearSearch.addEventListener('click', () => {
  routeSearch.value = '';
  filterRoutes();
  routeSearch.focus();
});
routeSearch.addEventListener('keydown', event => {
  if (event.key === 'Escape' && routeSearch.value) {
    routeSearch.value = '';
    filterRoutes();
  }
});
filterRoutes();
selectRoute(currentRoute);
