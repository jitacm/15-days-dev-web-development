const routeList = document.querySelector('#routes');
const pickup = document.querySelector('#pickup');
const stopList = document.querySelector('#stops');

// Share Your Journey elements
const shareCode = document.querySelector('#share-code');
const shareRoute = document.querySelector('#share-route');
const sharePickup = document.querySelector('#share-pickup');
const shareStart = document.querySelector('#share-start');
const shareEnd = document.querySelector('#share-end');
const shareDuration = document.querySelector('#share-duration');
const shareButton = document.querySelector('#share-button');
const copyButton = document.querySelector('#copy-button');
const shareStatus = document.querySelector('#share-status');

// Complete Journey Timeline elements
const timelineRoute = document.querySelector('#timeline-route');
const timelinePickup = document.querySelector('#timeline-pickup');
const timelineArrival = document.querySelector('#timeline-arrival');
const timelineDuration = document.querySelector('#timeline-duration');
const journeyTimelineList = document.querySelector('#journey-timeline-list');

const compareStop = document.querySelector('#compare-stop');
const comparisonResults = document.querySelector('#comparison-results');
const smartStop = document.querySelector('#smart-stop');
const desiredArrival = document.querySelector('#desired-arrival');
const routeFinderForm = document.querySelector('#route-finder-form');
const routeFinderResults = document.querySelector('#route-finder-results');

// Recent Searches elements
const recentSearchesList = document.querySelector('#recent-searches-list');
const clearRecentSearchesButton = document.querySelector('#clear-recent-searches');

const RECENT_SEARCHES_KEY = 'routewise-recent-searches';
const MAX_RECENT_SEARCHES = 5;

let isRestoringRecentSearch = false;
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
  renderJourneyTimeline(index);
  renderShareJourney(index);
}

// Render Share Your Journey details.
function renderShareJourney(index) {
  const { departure, stops } = currentRoute;
  const lastIndex = stops.length - 1;

  const pickupTime = departure + stops[index][1];
  const arrivalTime = departure + stops[lastIndex][1];
  const duration = arrivalTime - pickupTime;

  shareCode.textContent = currentRoute.code;
  shareRoute.textContent = currentRoute.name;
  sharePickup.textContent = stops[index][0];

  shareStart.textContent = clock(pickupTime) + ' AM';
  shareEnd.textContent = clock(arrivalTime) + ' AM';

  shareDuration.textContent = duration + ' min';
}

// Render the complete journey timeline.
function renderJourneyTimeline(index) {
  const { departure, stops } = currentRoute;
  const lastIndex = stops.length - 1;
  const lastOffset = stops[lastIndex][1];

  // Update journey summary.
  timelineRoute.textContent =
    currentRoute.code + ' · ' + currentRoute.name;

  timelinePickup.textContent = stops[index][0];

  timelineArrival.textContent =
    clock(departure + lastOffset) + ' AM';

  timelineDuration.textContent =
    (lastOffset - stops[index][1]) + ' min';

  // Clear the previous timeline.
  journeyTimelineList.replaceChildren();

  // Display every stop in journey order.
  stops.forEach(([name, offset], position) => {
    const item = document.createElement('li');
    item.className = 'journey-stop';

    let status = '';

    if (position < index) {
      item.classList.add('journey-stop--previous');
      status = 'Previous stop';
    } else if (position === index) {
      item.classList.add('journey-stop--pickup');
      status = 'Your pickup';
    } else if (position === lastIndex) {
      item.classList.add('journey-stop--destination');
      status = 'Campus destination';
    } else {
      item.classList.add('journey-stop--upcoming');
      status = 'Upcoming stop';
    }

    const content = document.createElement('div');
    content.className = 'journey-stop-content';

    const stopName = document.createElement('strong');
    stopName.className = 'journey-stop-name';
    stopName.textContent = name;

    const stopTime = document.createElement('span');
    stopTime.className = 'journey-stop-time';
    stopTime.textContent = clock(departure + offset) + ' AM';

    const stopStatus = document.createElement('span');
    stopStatus.className = 'journey-stop-status';
    stopStatus.textContent = status;

    content.append(stopName, stopTime);
    item.append(content, stopStatus);

    // Show travel time from the previous stop.
    if (position > 0) {
      const segmentDuration = offset - stops[position - 1][1];

      const gap = document.createElement('span');
      gap.className = 'journey-stop-gap';
      gap.textContent = '+' + segmentDuration + ' min from previous stop';

      item.append(gap);
    }

    journeyTimelineList.append(item);
  });
}

// Read the selected journey from the shared URL.
function getInitialJourney() {
  const params = new URLSearchParams(window.location.search);

  const requestedRoute = routes.find(
    route => route.code === params.get('route')
  );

  const route = requestedRoute || routes[0];

  const rawStop = params.get('stop');
  const stopIndex = rawStop === null ? 0 : Number(rawStop);

  const validStop =
    Number.isInteger(stopIndex) &&
    stopIndex >= 0 &&
    stopIndex < route.stops.length - 1;

  return {
    route,
    pickupIndex: validStop ? stopIndex : 0
  };
}

// Build a link for the currently selected journey.
function buildShareUrl() {
  const url = new URL(window.location.href);

  url.searchParams.set('route', currentRoute.code);
  url.searchParams.set('stop', String(pickup.selectedIndex));

  url.hash = '';

  return url.toString();
}

// Create a readable journey summary for sharing.
function getJourneyShareText() {
  const { departure, stops } = currentRoute;
  const index = pickup.selectedIndex;
  const lastIndex = stops.length - 1;

  const pickupTime = clock(departure + stops[index][1]);
  const arrivalTime = clock(departure + stops[lastIndex][1]);
  const duration = stops[lastIndex][1] - stops[index][1];

  return (
    'RouteWise Journey\n' +
    'Route: ' + currentRoute.code + ' - ' + currentRoute.name + '\n' +
    'Pickup: ' + stops[index][0] + ' at ' + pickupTime + ' AM\n' +
    'Destination: Campus Gate at ' + arrivalTime + ' AM\n' +
    'Duration: ' + duration + ' min'
  );
}

// Copy the selected journey link.
async function copyJourneyLink() {
  const url = buildShareUrl();

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';

      document.body.append(textarea);
      textarea.select();

      const copied = document.execCommand('copy');
      textarea.remove();

      if (!copied) {
        throw new Error('Copy failed');
      }
    }

    shareStatus.textContent = 'Journey link copied!';
  } catch (error) {
    shareStatus.textContent = 'Unable to copy link. Please try again.';
  }
}

// Share the selected journey using the device's share options.
async function shareJourney() {
  const url = buildShareUrl();
  const text = getJourneyShareText();

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'RouteWise Journey',
        text: text,
        url: url
      });

      shareStatus.textContent = 'Journey shared successfully!';
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }

      await copyJourneyLink();
    }
  } else {
    await copyJourneyLink();
  }
}

function selectRoute(route, selectedPickupIndex = 0) {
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
  const validPickupIndex =
    Number.isInteger(selectedPickupIndex) &&
    selectedPickupIndex >= 0 &&
    selectedPickupIndex < pickup.options.length
      ? selectedPickupIndex
      : 0;

  pickup.selectedIndex = validPickupIndex;
  updateTrip();
}

// Read and validate saved recent searches.
function getRecentSearches() {
  try {
    const savedSearches = JSON.parse(
      localStorage.getItem(RECENT_SEARCHES_KEY) || '[]'
    );

    if (!Array.isArray(savedSearches)) {
      return [];
    }

    return savedSearches
      .filter((item) => {
        if (!item || typeof item !== 'object') {
          return false;
        }

        const route = routes.find(
          (route) => route.code === item.routeCode
        );

        return (
          route &&
          Number.isInteger(item.pickupIndex) &&
          item.pickupIndex >= 0 &&
          item.pickupIndex < route.stops.length - 1
        );
      })
      .slice(0, MAX_RECENT_SEARCHES);
  } catch (error) {
    return [];
  }
}

// Save the selected route and pickup stop.
function saveRecentSearch(route, pickupIndex) {
  if (isRestoringRecentSearch) {
    return;
  }

  const searches = getRecentSearches();

  const updatedSearches = searches.filter(
    (item) =>
      !(
        item.routeCode === route.code &&
        item.pickupIndex === pickupIndex
      )
  );

  updatedSearches.unshift({
    routeCode: route.code,
    pickupIndex: pickupIndex
  });

  try {
    localStorage.setItem(
      RECENT_SEARCHES_KEY,
      JSON.stringify(updatedSearches.slice(0, MAX_RECENT_SEARCHES))
    );
  } catch (error) {
    // Keep RouteWise usable if browser storage is unavailable.
  }

  renderRecentSearches();
}

// Display saved recent searches.
function renderRecentSearches() {
  const searches = getRecentSearches();

  recentSearchesList.replaceChildren();

  if (searches.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'recent-search-empty';
    emptyMessage.textContent =
      'No recent searches yet. Select a route to get started.';

    recentSearchesList.append(emptyMessage);
    return;
  }

  searches.forEach((item) => {
    const route = routes.find(
      (route) => route.code === item.routeCode
    );

    const card = document.createElement('article');
    card.className = 'recent-search-item';

    const info = document.createElement('div');
    info.className = 'recent-search-info';

    const routeName = document.createElement('strong');
    routeName.textContent = route.code + ' · ' + route.name;

    const pickupName = document.createElement('span');
    pickupName.textContent =
      'Pickup: ' + route.stops[item.pickupIndex][0];

    const restoreButton = document.createElement('button');
    restoreButton.type = 'button';
    restoreButton.textContent = 'View Journey';
    restoreButton.setAttribute(
      'aria-label',
      'View ' + route.code + ' from ' +
      route.stops[item.pickupIndex][0]
    );

    restoreButton.addEventListener('click', () => {
      restoreRecentSearch(route, item.pickupIndex);
    });

    info.append(routeName, pickupName);
    card.append(info, restoreButton);

    recentSearchesList.append(card);
  });
}

// Restore a previously selected journey.
function restoreRecentSearch(route, pickupIndex) {
  isRestoringRecentSearch = true;

  try {
    selectRoute(route, pickupIndex);
  } finally {
    isRestoringRecentSearch = false;
  }
}

// Remove all saved recent searches.
function clearRecentSearches() {
  try {
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch (error) {
    // Keep the application usable if storage is unavailable.
  }

  renderRecentSearches();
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


// Load all available pickup stops into the Smart Route Finder.
function buildSmartStopOptions() {
  const stopNames = new Set();

  for (const route of routes) {
    for (const [name] of route.stops.slice(0, -1)) {
      stopNames.add(name);
    }
  }

  for (const name of [...stopNames].sort()) {
    smartStop.add(new Option(name, name));
  }
}

// Find routes that can reach campus by the preferred arrival time.
function getSuitableRoutes(stopName, targetTime) {
  const matches = [];

  for (const route of routes) {
    const pickupStop = route.stops.find(
      ([name], index) =>
        index < route.stops.length - 1 && name === stopName
    );

    if (!pickupStop) {
      continue;
    }

    const pickupTime = route.departure + pickupStop[1];
    const arrivalTime =
      route.departure + route.stops[route.stops.length - 1][1];
    const duration = arrivalTime - pickupTime;

    if (arrivalTime <= targetTime) {
      matches.push({
        route,
        pickupTime,
        arrivalTime,
        duration
      });
    }
  }

  // Prefer the arrival closest to the requested time.
  return matches.sort(
    (a, b) =>
      b.arrivalTime - a.arrivalTime ||
      a.duration - b.duration
  );
}

// Display the recommended bus options.
function renderRouteFinderResults(matches, stopName, targetTime) {
  routeFinderResults.replaceChildren();

  if (matches.length === 0) {
    const message = document.createElement('p');
    message.textContent =
      'No scheduled bus from ' + stopName +
      ' can reach campus by ' + clock(targetTime) +
      ' AM. Please choose a later arrival time.';
    routeFinderResults.append(message);
    return;
  }

  const heading = document.createElement('h3');
  heading.textContent = 'Recommended bus options';
  routeFinderResults.append(heading);

  matches.forEach((match, index) => {
    const card = document.createElement('article');
    card.className = 'comparison-card';

    const title = document.createElement('h3');
    title.textContent =
      match.route.code + ' · ' + match.route.name +
      (index === 0 ? ' · Best match' : '');

    const details = document.createElement('p');
    details.textContent =
      'Pickup: ' + clock(match.pickupTime) + ' AM' +
      ' · Campus arrival: ' + clock(match.arrivalTime) + ' AM' +
      ' · Journey: ' + match.duration + ' min';

    card.append(title, details);
    routeFinderResults.append(card);
  });
}

// Handle the Smart Route Finder form.
function findSmartRoute(event) {
  event.preventDefault();

  const stopName = smartStop.value;
  const timeValue = desiredArrival.value;

  if (!stopName || !timeValue) {
    routeFinderResults.textContent =
      'Please select a pickup stop and arrival time.';
    return;
  }

  const [hours, minutes] = timeValue.split(':').map(Number);
  const targetTime = hours * 60 + minutes;

  const matches = getSuitableRoutes(stopName, targetTime);

  renderRouteFinderResults(matches, stopName, targetTime);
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
    button.addEventListener('click', () => {
      selectRoute(route);
      saveRecentSearch(route, pickup.selectedIndex);
    });
    routeList.append(button);
  }
}

buildRouteList();
pickup.addEventListener('change', () => {
  updateTrip();
  saveRecentSearch(currentRoute, pickup.selectedIndex);
});
shareButton.addEventListener('click', shareJourney);
copyButton.addEventListener('click', copyJourneyLink);
clearRecentSearchesButton.addEventListener('click', clearRecentSearches);
compareStop.addEventListener('change', renderComparison);
routeFinderForm.addEventListener('submit', findSmartRoute);
buildComparisonOptions();
buildSmartStopOptions();
const initialJourney = getInitialJourney();

selectRoute(
  initialJourney.route,
  initialJourney.pickupIndex
);
renderRecentSearches();

// Journey Insights
const journeyDurationList = document.querySelector('#journey-duration-list');

function buildJourneyInsights() {
  const routeDurations = routes.map((route) => {
    const firstPickup = route.stops[0];
    const campus = route.stops[route.stops.length - 1];

    return {
      route,
      duration: campus[1] - firstPickup[1]
    };
  });

  const pickupStops = new Set(
    routes.flatMap((route) =>
      route.stops.slice(0, -1).map(([name]) => name)
    )
  );

  const shortestRoute = routeDurations.reduce((shortest, current) =>
    current.duration < shortest.duration ? current : shortest
  );

  const totalDuration = routeDurations.reduce(
    (total, item) => total + item.duration,
    0
  );

  const averageDuration = totalDuration / routeDurations.length;
  const maxDuration = Math.max(
    ...routeDurations.map((item) => item.duration)
  );

  document.querySelector('#stat-routes').textContent = routes.length;
  document.querySelector('#stat-stops').textContent = pickupStops.size;

  document.querySelector('#stat-shortest').textContent =
    shortestRoute.duration + ' min';

  document.querySelector('#stat-shortest-route').textContent =
    shortestRoute.route.code + ' · ' + shortestRoute.route.name;

  document.querySelector('#stat-average').textContent =
    averageDuration.toFixed(1) + ' min';

  journeyDurationList.replaceChildren();

  for (const item of routeDurations) {
    const row = document.createElement('div');
    row.className = 'duration-item';

    const label = document.createElement('div');
    label.className = 'duration-route';
    label.textContent = item.route.code;

    const routeName = document.createElement('span');
    routeName.textContent = item.route.name;
    label.append(routeName);

    const track = document.createElement('div');
    track.className = 'duration-track';
    track.setAttribute('role', 'img');
    track.setAttribute(
      'aria-label',
      item.route.code + ' ' + item.route.name + ': ' +
      item.duration + ' minutes'
    );

    const bar = document.createElement('div');
    bar.className = 'duration-bar';
    bar.style.width = (item.duration / maxDuration * 100) + '%';
    track.append(bar);

    const value = document.createElement('span');
    value.className = 'duration-value';
    value.textContent = item.duration + ' min';

    row.append(label, track, value);
    journeyDurationList.append(row);
  }
}

buildJourneyInsights();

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
