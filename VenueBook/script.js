
"use strict";

const byId = id => document.getElementById(id);
const dayMs = 86400000;
const key = "venuebook.bookings.v2";

const picker = byId("place");
const plan = byId("plan");
const result = byId("result");

function element(tag, text = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
}

function money(value) {
    return "₹" + Number(value).toLocaleString("en-IN");
}

function today() {
    const now = new Date();
    return new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

byId("date").min = today();

// Load venues
for (const item of venues) {
    picker.add(new Option(item.name, item.id));
}

function selected() {
    return venues.find(
        item => item.id === Number(picker.value)
    );
}

function summary(item) {
    return money(item.dailyPrice) +
        " / day · " + item.capacity + " guests";
}

// Search venues
function searchVenues() {
    const search = byId("search").value.toLowerCase();
    const category = byId("category").value;

    const grid = byId("cards");
    grid.replaceChildren();

    const filtered = venues.filter(item => {
        const matchesSearch =
            item.name.toLowerCase().includes(search) ||
            item.location.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || item.category === category;

        return matchesSearch && matchesCategory;
    });

    if (!filtered.length) {
        grid.append(element("p", "No venues found."));
        return;
    }

    filtered.forEach(item => {
        const card = element("article");
        card.className = "card";

        const image = element("img");
        image.src = item.image;
        image.alt = item.name;

        const title = element("h3", item.name);
        const location = element("p", item.location);
        const price = element("strong", summary(item));

        const button = element("button", "Book Now");
        button.onclick = () => {
            picker.value = item.id;
            updateEstimate();
            byId("planner").scrollIntoView({
                behavior: "smooth"
            });
        };

        card.append(image, title, location, price, button);
        grid.append(card);
    });
}

// Update price estimate
function updateEstimate() {
    const item = selected();
    if (!item) return;

    const days = byId("days").valueAsNumber;
    const guests = byId("guests");

    guests.max = item.capacity;

    let message =
        "Capacity: " + item.capacity +
        " guests · " + summary(item);

    if (Number.isSafeInteger(days) && days > 0) {
        message += " · Total: " +
            money(days * item.dailyPrice);
    }

    byId("quote").textContent = message;
}

// Booking storage
function readRecords() {
    try {
        const records = JSON.parse(
            localStorage.getItem(key) || "[]"
        );

        return Array.isArray(records) ? records : [];
    } catch {
        return [];
    }
}

// Display booking history
function displayBookings() {
    const saved = byId("saved");
    saved.replaceChildren();

    const records = readRecords();

    if (!records.length) {
        saved.append(
            element("p", "No bookings available.")
        );
        return;
    }

    records.forEach((record, index) => {
        const item = venues.find(
            venue => venue.id === record.id
        );

        if (!item) return;

        const card = element("article");
        card.className = "booking-card";

        card.append(
            element("h3", item.name),
            element("p", "Customer: " + record.customer),
            element("p", "Event: " + record.event),
            element("p", "Date: " + record.date),
            element("p", "Guests: " + record.guests),
            element("strong", "Total: " + money(record.total))
        );

        const cancel = element("button", "Cancel Booking");

        cancel.onclick = () => {
            if (!confirm("Cancel this booking?")) return;

            const updated = readRecords();
            updated.splice(index, 1);

            localStorage.setItem(
                key,
                JSON.stringify(updated)
            );

            displayBookings();
        };

        card.append(cancel);
        saved.append(card);
    });
}

// Submit booking
plan.onsubmit = function(event) {
    event.preventDefault();

    const item = selected();
    const customer = byId("customer").value.trim();
    const date = byId("date").value;
    const days = byId("days").valueAsNumber;
    const guests = byId("guests").valueAsNumber;
    const eventName = byId("event").value;

    if (!item || !customer || !date ||
        !Number.isSafeInteger(days) || days <= 0 ||
        !Number.isSafeInteger(guests) ||
        guests <= 0 || guests > item.capacity ||
        date < today()) {

        result.textContent = "Please check all booking details.";
        return;
    }

    const startDate = Date.parse(date);
    const endDate = startDate + days * dayMs;

    const records = readRecords();

    const conflict = records.some(record => {
        if (record.id !== item.id) return false;

        const oldStart = Date.parse(record.date);
        const oldEnd = oldStart + record.days * dayMs;

        return startDate < oldEnd && oldStart < endDate;
    });

    if (conflict) {
        result.textContent =
            "Venue already booked. Select another date.";
        return;
    }

    const booking = {
        id: item.id,
        customer,
        event: eventName,
        date,
        days,
        guests,
        total: days * item.dailyPrice
    };

    try {
        records.unshift(booking);

        localStorage.setItem(
            key,
            JSON.stringify(records)
        );

        result.textContent =
            "Booking Confirmed! Total: " +
            money(booking.total);

        plan.reset();
        byId("date").min = today();

        updateEstimate();
        displayBookings();

    } catch {
        result.textContent = "Unable to save booking.";
    }
};

// Event listeners
picker.onchange = updateEstimate;
plan.oninput = updateEstimate;

byId("search").addEventListener(
    "input",
    searchVenues
);

byId("category").addEventListener(
    "change",
    searchVenues
);

window.addEventListener("storage", () => {
    displayBookings();
});

// Initial setup
searchVenues();
displayBookings();
updateEstimate();
