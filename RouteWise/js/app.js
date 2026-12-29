const routeList = document.querySelector('#routes');
const pickup = document.querySelector('#pickup');
const stopList = document.querySelector('#stops');

const toCollege = document.querySelector('#to-college');
const returnHome = document.querySelector('#return-home');

let currentRoute = routes[0];
let isReturn = false;

function clock(minutes) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;

  return displayHour + ':' +
    String(minute).padStart(2, '0') + ' ' + period;
}

function getJourney() {
  if (!isReturn) {
    return {
      departure: currentRoute.departure,
      stops: currentRoute.stops
    };
  }

  const lastOffset =
    currentRoute.stops[currentRoute.stops.length - 1][1];

  return {
    departure: currentRoute.returnDeparture,
    stops: [...currentRoute.stops].reverse().map(([name, offset]) => [
      name,
      lastOffset - offset
    ])
  };
}

function updateTrip() {
  const { departure, stops } = getJourney();
  const index = pickup.selectedIndex;

  const offset = stops[index][1];
  const lastOffset = stops[stops.length - 1][1];

  document.querySelector('#start').textContent =
    clock(departure + offset);

  document.querySelector('#end').textContent =
    clock(departure + lastOffset);

  document.querySelector('#duration').textContent =
    (lastOffset - offset) + ' min';

  for (const [position, row] of
    Array.from(stopList.children).entries()) {
    row.classList.toggle('selected', position === index);
    row.classList.toggle('earlier', position < index);
  }
}

function selectRoute(route) {
  currentRoute = route;

  for (const button of routeList.children) {
    button.setAttribute(
      'aria-pressed',
      button.value === route.code
    );
  }

  document.querySelector('#code').textContent = route.code;

  const { departure, stops } = getJourney();

  document.querySelector('#title').textContent = isReturn
    ? 'Campus Gate → ' + route.name
    : route.name + ' → Campus Gate';

  pickup.replaceChildren();
  stopList.replaceChildren();

  stops.forEach(([name, offset], index) => {
    if (index < stops.length - 1) {
      pickup.add(new Option(name, index));
    }

    const row = document.createElement('li');
    const time = document.createElement('strong');

    time.textContent = clock(departure + offset);

    row.append(name, time);
    stopList.append(row);
  });

  pickup.selectedIndex = 0;
  updateTrip();
}

function changeJourney(returnJourney) {
  isReturn = returnJourney;

  toCollege.classList.toggle('active', !isReturn);
  returnHome.classList.toggle('active', isReturn);

  selectRoute(currentRoute);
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
    summary.textContent =
      route.stops.length + ' stops · ' + clock(route.departure);

    button.append(badge, name, summary);

    button.addEventListener('click', () => selectRoute(route));

    routeList.append(button);
  }
}

buildRouteList();

pickup.addEventListener('change', updateTrip);

toCollege.addEventListener('click', () => changeJourney(false));
returnHome.addEventListener('click', () => changeJourney(true));

selectRoute(currentRoute);