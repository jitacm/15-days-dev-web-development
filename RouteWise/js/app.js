const routeList = document.querySelector('#routes');
const pickup = document.querySelector('#pickup');
const stopList = document.querySelector('#stops');
const compareStop = document.querySelector('#compare-stop');
const comparisonResults = document.querySelector('#comparison-results');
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

// Find pickup stops that are served by at least two routes.
function getCommonStops() {
  const stopRoutes = new Map();

  for (const route of routes) {
    const pickupStops = new Set(
      route.stops.slice(0, -1).map(([name]) => name)
    );

    for (const name of pickupStops) {
      if (!stopRoutes.has(name)) {
        stopRoutes.set(name, []);
      }

      stopRoutes.get(name).push(route);
    }
  }

  return [...stopRoutes.entries()]
    .filter(([, matchingRoutes]) => matchingRoutes.length >= 2)
    .map(([name]) => name)
    .sort();
}

// Add common stops to the comparison dropdown.
function buildComparisonOptions() {
  const commonStops = getCommonStops();

  for (const name of commonStops) {
    compareStop.add(new Option(name, name));
  }

  if (commonStops.length === 0) {
    comparisonResults.textContent = 'No common pickup stops available.';
    compareStop.disabled = true;
    return;
  }

  compareStop.selectedIndex = 0;
  renderComparison();
}

// Display buses serving the selected common stop.
function renderComparison() {
  const stopName = compareStop.value;
  comparisonResults.replaceChildren();

  for (const route of routes) {
    const pickupStop = route.stops.find(
      ([name], index) =>
        index < route.stops.length - 1 && name === stopName
    );

    if (!pickupStop) {
      continue;
    }

    const pickupOffset = pickupStop[1];
    const lastOffset = route.stops[route.stops.length - 1][1];

    const card = document.createElement('article');
    card.className = 'comparison-card';

    const heading = document.createElement('h3');
    heading.textContent = route.code + ' · ' + route.name;

    const details = document.createElement('p');
    details.textContent =
      'Pickup: ' + clock(route.departure + pickupOffset) + ' AM' +
      ' · Arrival: ' + clock(route.departure + lastOffset) + ' AM' +
      ' · Ride: ' + (lastOffset - pickupOffset) + ' min';

    card.append(heading, details);
    comparisonResults.append(card);
  }
}

function buildRouteList() {
  for (const route of routes) {
    const button = document.createElement('button');
    button.value = route.code;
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
compareStop.addEventListener('change', renderComparison);
buildComparisonOptions();
selectRoute(currentRoute);
