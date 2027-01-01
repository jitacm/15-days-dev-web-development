const routeList = document.querySelector('#routes');
const pickup = document.querySelector('#pickup');
const stopList = document.querySelector('#stops');
const favToggle = document.querySelector('#fav-toggle');
const favFilter = document.querySelector('#fav-filter');

let currentRoute = routes[0];
let favRoutes = JSON.parse(localStorage.getItem('routewise_favs')) || [];
let showFavOnly = false;

function saveFavs() {
  localStorage.setItem('routewise_favs', JSON.stringify(favRoutes));
}

function updateFavButton() {
  const isFav = favRoutes.includes(currentRoute.code);
  favToggle.setAttribute('aria-pressed', isFav);
  favToggle.textContent = isFav ? '★ Saved' : '☆ Save';
}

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
    if (button.tagName === 'BUTTON') {
      button.setAttribute('aria-pressed', button.value === route.code);
    }
  }
  document.querySelector('#code').textContent = route.code;
  document.querySelector('#title').textContent = route.name + ' → Campus Gate';
  updateFavButton();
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

function buildRouteList() {
  routeList.replaceChildren();

  const sortedRoutes = [...routes].sort((a, b) => {
    return favRoutes.includes(b.code) - favRoutes.includes(a.code);
  });

  const visibleRoutes = showFavOnly
    ? sortedRoutes.filter((route) => favRoutes.includes(route.code))
    : sortedRoutes;

  if (visibleRoutes.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'fav-empty';
    emptyMsg.textContent = 'No favourite routes saved yet.';
    routeList.append(emptyMsg);
    return;
  }

  for (const route of visibleRoutes) {
    const isFav = favRoutes.includes(route.code);
    const button = document.createElement('button');
    button.value = route.code;
    button.setAttribute('aria-pressed', route.code === currentRoute.code);

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = route.code;

    const name = document.createElement('strong');
    name.textContent = isFav ? route.name + ' ★' : route.name;

    const summary = document.createElement('span');
    summary.textContent = route.stops.length + ' stops · ' + clock(route.departure) + ' AM';

    button.append(badge, name, summary);
    button.addEventListener('click', () => selectRoute(route));
    routeList.append(button);
  }
}

favToggle.addEventListener('click', () => {
  const code = currentRoute.code;
  if (favRoutes.includes(code)) {
    favRoutes = favRoutes.filter((item) => item !== code);
  } else {
    favRoutes.push(code);
  }
  saveFavs();
  updateFavButton();
  buildRouteList();
});

favFilter.addEventListener('click', () => {
  showFavOnly = !showFavOnly;
  favFilter.setAttribute('aria-pressed', showFavOnly);
  buildRouteList();
});

buildRouteList();
pickup.addEventListener('change', updateTrip);
selectRoute(currentRoute);
