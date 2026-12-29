
const routeList = document.querySelector('#routes');
const pickup = document.querySelector('#pickup');
const stopList = document.querySelector('#stops');

const pickupError = document.querySelector('#pickup-error');
const routeError = document.querySelector('#route-error');

const codeElement = document.querySelector('#code');
const titleElement = document.querySelector('#title');

let currentRoute = null;

// This timetable contains morning services only.
function clock(minutes) {
  const hour = Math.floor(minutes / 60);
  return hour + ':' + String(minutes % 60).padStart(2, '0');
}

// Validate route information.
function validateRoute(route) {
  if (!route || typeof route !== 'object') {
    return false;
  }

  if (
    typeof route.code !== 'string' ||
    !route.code.trim() ||
    typeof route.name !== 'string' ||
    !route.name.trim()
  ) {
    return false;
  }

  if (
    !Number.isInteger(route.departure) ||
    route.departure < 0 ||
    route.departure >= 1440
  ) {
    return false;
  }

  if (!Array.isArray(route.stops) || route.stops.length < 2) {
    return false;
  }

  let previousOffset = -1;

  for (const stop of route.stops) {
    if (
      !Array.isArray(stop) ||
      typeof stop[0] !== 'string' ||
      !stop[0].trim() ||
      !Number.isInteger(stop[1]) ||
      stop[1] < 0 ||
      stop[1] <= previousOffset
    ) {
      return false;
    }

    previousOffset = stop[1];
  }

  if (
    route.stops[0][1] !== 0 ||
    route.stops[route.stops.length - 1][0] !== 'Campus Gate'
  ) {
    return false;
  }

  return true;
}

// Show or hide validation messages.
function showError(element, message) {
  if (!element) return;

  element.textContent = message;
  element.hidden = !message;
}

// Reset timetable information.
function resetTrip() {
  document.querySelector('#start').textContent = '--';
  document.querySelector('#end').textContent = '--';
  document.querySelector('#duration').textContent = '--';
  stopList.replaceChildren();

  pickup.replaceChildren(
    new Option('No valid pickup stop available', '')
  );

  pickup.disabled = true;
}

// Validate the selected pickup stop and update the trip.
function updateTrip() {
  showError(pickupError, '');

  if (!validateRoute(currentRoute)) {
    resetTrip();

    showError(
      routeError,
      'Unable to display this route. Please select a valid route.'
    );

    return;
  }

  const stops = currentRoute.stops;
  const index = Number(pickup.value);

  const validIndex =
    pickup.value !== '' &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < stops.length - 1 &&
    String(index) === pickup.value;

  if (!validIndex) {
    document.querySelector('#start').textContent = '--';
    document.querySelector('#end').textContent = '--';
    document.querySelector('#duration').textContent = '--';

    showError(
      pickupError,
      'The selected pickup stop is unavailable. Please select a valid stop.'
    );

    return;
  }

  const offset = stops[index][1];
  const lastOffset = stops[stops.length - 1][1];

  document.querySelector('#start').textContent =
    clock(currentRoute.departure + offset);

  document.querySelector('#end').textContent =
    clock(currentRoute.departure + lastOffset);

  document.querySelector('#duration').textContent =
    (lastOffset - offset) + ' min';

  for (const [position, row] of Array.from(stopList.children).entries()) {
    row.classList.toggle('selected', position === index);
    row.classList.toggle('earlier', position < index);
  }
}

// Select a route and populate its timetable.
function selectRoute(route) {
  if (!validateRoute(route)) {
    currentRoute = null;

    resetTrip();

    codeElement.textContent = '';
    titleElement.textContent = 'Invalid route';

    showError(
      routeError,
      'This route contains invalid or unavailable timetable information.'
    );

    return;
  }

  currentRoute = route;

  showError(routeError, '');
  showError(pickupError, '');

  for (const button of routeList.children) {
    button.setAttribute(
      'aria-pressed',
      String(button.value === route.code)
    );
  }

  codeElement.textContent = route.code;

  titleElement.textContent =
    route.name + ' → Campus Gate';

  pickup.replaceChildren();
  stopList.replaceChildren();

  route.stops.forEach(([name, offset], index) => {

    // Campus Gate cannot be a pickup stop.
    if (index < route.stops.length - 1) {
      pickup.add(new Option(name, String(index)));
    }

    const row = document.createElement('li');

    const time = document.createElement('strong');

    time.textContent = clock(route.departure + offset);

    row.append(name, time);

    stopList.append(row);
  });

  if (pickup.options.length === 0) {
    pickup.disabled = true;

    showError(
      pickupError,
      'No valid pickup stops are available for this route.'
    );

    return;
  }

  pickup.disabled = false;
  pickup.selectedIndex = 0;

  updateTrip();
}

// Build the list of valid routes.
function buildRouteList() {
  routeList.replaceChildren();

  if (!Array.isArray(routes)) {
    resetTrip();

    showError(
      routeError,
      'Route information is currently unavailable.'
    );

    return;
  }

  const validRoutes = routes.filter(validateRoute);

  if (validRoutes.length === 0) {
    resetTrip();

    showError(
      routeError,
      'No valid bus routes are currently available.'
    );

    return;
  }

  const routeCodes = new Set();

  for (const route of validRoutes) {
    if (routeCodes.has(route.code)) {
      continue;
    }

    routeCodes.add(route.code);

    const button = document.createElement('button');

    button.type = 'button';
    button.value = route.code;

    const badge = document.createElement('span');

    badge.className = 'badge';
    badge.textContent = route.code;

    const name = document.createElement('strong');

    name.textContent = route.name;

    const summary = document.createElement('span');

    summary.textContent =
      route.stops.length + ' stops · ' +
      clock(route.departure) + ' AM';

    button.append(badge, name, summary);

    button.addEventListener('click', () => selectRoute(route));

    routeList.append(button);
  }

  if (routeList.children.length === 0) {
    resetTrip();

    showError(
      routeError,
      'No unique valid routes are available.'
    );

    return;
  }

  selectRoute(
    validRoutes.find(route =>
      route.code === routeList.firstElementChild.value
    )
  );
}

// Event listener for pickup selection.
pickup.addEventListener('change', updateTrip);

// Initialize application.
buildRouteList();
