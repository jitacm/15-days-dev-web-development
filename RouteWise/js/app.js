
"use strict";

const routeSelect = document.getElementById("routeSelect");
const stopSelect = document.getElementById("stopSelect");

const pickupTimeElement = document.getElementById("pickupTime");
const arrivalTimeElement = document.getElementById("arrivalTime");
const rideDurationElement = document.getElementById("rideDuration");

const departureTimeElement = document.getElementById("departureTime");
const routeNameElement = document.getElementById("routeName");
const routeTimeline = document.getElementById("routeTimeline");

function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${displayHours}:${String(mins).padStart(2, "0")} ${period}`;
}

function getSelectedRoute() {
    return routes.find(route => route.code === routeSelect.value);
}

function populateStops(route) {
    stopSelect.innerHTML = "";

    route.stops.slice(0, -1).forEach((stop, index) => {
        const option = document.createElement("option");

        option.value = index;
        option.textContent = stop.name;

        stopSelect.appendChild(option);
    });

    stopSelect.value = "0";
}

function renderTimeline(route, selectedIndex) {
    routeTimeline.innerHTML = "";

    route.stops.forEach((stop, index) => {
        const stopElement = document.createElement("div");

        stopElement.className = "timeline-stop";

        if (index === selectedIndex) {
            stopElement.classList.add("selected");
        }

        if (index === route.stops.length - 1) {
            stopElement.classList.add("destination");
        }

        const marker = document.createElement("div");
        marker.className = "stop-marker";

        const details = document.createElement("div");
        details.className = "stop-details";

        const name = document.createElement("strong");
        name.textContent = stop.name;

        const time = document.createElement("span");
        time.textContent = formatTime(route.departure + stop.offset);

        details.append(name, time);
        stopElement.append(marker, details);

        routeTimeline.appendChild(stopElement);
    });
}

function updateTrip() {
    const route = getSelectedRoute();

    if (!route) return;

    const selectedIndex = Number(stopSelect.value);
    const selectedStop = route.stops[selectedIndex];

    if (!selectedStop || selectedIndex < 0 ||
        selectedIndex >= route.stops.length - 1) {
        return;
    }

    const pickupTime = route.departure + selectedStop.offset;

    const finalStop = route.stops[route.stops.length - 1];

    const arrivalTime = route.departure + finalStop.offset;

    const remainingRide = finalStop.offset - selectedStop.offset;

    pickupTimeElement.textContent = formatTime(pickupTime);
    arrivalTimeElement.textContent = formatTime(arrivalTime);
    rideDurationElement.textContent = `${remainingRide} min`;

    departureTimeElement.textContent = formatTime(route.departure);

    routeNameElement.textContent = `${route.code} · ${route.name}`;

    renderTimeline(route, selectedIndex);
}

function handleRouteChange() {
    const route = getSelectedRoute();

    if (!route) return;

    populateStops(route);
    updateTrip();
}

routeSelect.addEventListener("change", handleRouteChange);

stopSelect.addEventListener("change", updateTrip);

// Initial rendering
handleRouteChange();
