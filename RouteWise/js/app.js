const routeList = document.querySelector('#routes');
const pickup = document.querySelector('#pickup');
const stopList = document.querySelector('#stops');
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
selectRoute(currentRoute);

// ========================================
// Dark Mode Toggle
// ========================================

const themeToggle = document.querySelector('#theme-toggle');
const themeIcon = themeToggle.querySelector('span');

function applyTheme(theme) {
  const isDark = theme === 'dark';

  document.documentElement.dataset.theme = theme;

  themeIcon.textContent = isDark ? '☀' : '☾';

  themeToggle.setAttribute(
    'aria-label',
    isDark ? 'Switch to light mode' : 'Switch to dark mode'
  );

  themeToggle.setAttribute(
    'title',
    isDark ? 'Switch to light mode' : 'Switch to dark mode'
  );

  themeToggle.setAttribute('aria-pressed', String(isDark));
}

// Load the saved theme preference
const savedTheme = localStorage.getItem('routewise-theme');

applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

// Toggle between Light Mode and Dark Mode
themeToggle.addEventListener('click', () => {
  const nextTheme =
    document.documentElement.dataset.theme === 'dark'
      ? 'light'
      : 'dark';

  localStorage.setItem('routewise-theme', nextTheme);

  applyTheme(nextTheme);
});
