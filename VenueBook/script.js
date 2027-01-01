```javascript
"use strict";

/* =====================================
   VENUEBOOK - MAIN JAVASCRIPT
===================================== */

const byId = id => document.getElementById(id);

const key = "venuebook.bookings.v1";
const dayMs = 86400000;

const picker = byId("place");
const plan = byId("plan");
const start = byId("date");

const result = byId("result");
const warning = byId("warning");
const saved = byId("saved");

let activeCategory = "All";
let searchTerm = "";


/* =====================================
   HELPER FUNCTIONS
===================================== */

function element(tag, text = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
}

function money(value) {
    return "₹" + value.toLocaleString("en-IN");
}

function positive(value) {
    return Number.isSafeInteger(value) && value > 0;
}

function today() {
    const now = new Date();

    return new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

function endDate(date, days) {
    return Date.parse(date) + days * dayMs;
}

function selected() {
    return venues.find(item => item.id === Number(picker.value));
}

function subtitle(item) {
    return item.location + " · " + item.category;
}

function summary(item) {
    return money(item.dailyPrice) +
        " / day · " + item.capacity + " guests";
}

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


/* =====================================
   INITIALIZE DATE AND VENUES
===================================== */

start.min = today();

for (const item of venues) {
    picker.add(new Option(item.name, item.id));
}


/* =====================================
   VENUE IMAGE
===================================== */

function photo(item) {
    const image = element("img");

    image.src = item.image;
    image.alt = item.name + " venue";
    image.loading = "lazy";

    return image;
}


/* =====================================
   VENUE DETAILS
===================================== */

function list(title, entries) {
    const heading = element("h3", title);
    const ul = element("ul");

    for (const entry of entries) {
        ul.append(element("li", entry));
    }

    byId("content").append(heading, ul);
}

function describe(item) {
    const content = byId("content");

    content.replaceChildren(
        element("h2", item.name),
        photo(item),
        element("small", subtitle(item)),
        element("p", item.description),
        element("strong", summary(item))
    );

    list("Available Facilities", item.facilities);

    const button = element("button", "Book This Venue →");

    button.type = "button";

    button.onclick = () => {
        picker.value = item.id;

        updateEstimate();

        byId("details").close();

        byId("planner").scrollIntoView({
            behavior: "smooth"
        });
    };

    content.append(button);

    byId("details").showModal();
}

byId("close").onclick = () => {
    byId("details").close();
};

byId("open").onclick = () => {
    describe(venues[0]);
};


/* =====================================
   VENUE SEARCH AND FILTER
===================================== */

function renderFilters() {
    const filters = byId("filters");

    filters.replaceChildren();

    const categories = [
        "All",
        ...new Set(venues.map(item => item.category))
    ];

    categories.forEach(category => {
        const button = element("button", category);

        button.type = "button";

        button.setAttribute(
            "aria-pressed",
            category === activeCategory
        );

        button.onclick = () => {
            activeCategory = category;
            renderFilters();
            renderVenues();
        };

        filters.append(button);
    });
}

function renderVenues() {
    const grid = byId("cards");

    grid.replaceChildren();

    const filtered = venues.filter(item => {
        const matchesCategory =
            activeCategory === "All" ||
            item.category === activeCategory;

        const matchesSearch = (
            item.name + " " +
            item.location + " " +
            item.category + " " +
            item.description
        ).toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    if (!filtered.length) {
        const empty = element(
            "p",
            "No venues found. Try another search."
        );

        grid.append(empty);
        return;
    }

    filtered.forEach(item => {
        const card = element("article");
        card.className = "card";

        const body = element("div");

        const tag = element("span", subtitle(item));
        tag.className = "tag";

        const price = element("p", summary(item));
        price.className = "price";

        const button = element("button", "View Venue →");

        button.type = "button";

        button.onclick = () => describe(item);

        body.append(
            tag,
            element("h3", item.name),
            element("p", item.description),
            price,
            button
        );

        card.append(photo(item), body);

        grid.append(card);
    });
}

const searchInput = byId("venueSearch");

if (searchInput) {
    searchInput.addEventListener("input", () => {
        searchTerm = searchInput.value.trim().toLowerCase();
        renderVenues();
    });
}


/* =====================================
   BOOKING PRICE CALCULATION
===================================== */

function updateEstimate() {
    const item = selected();

    if (!item) {
        byId("quote").textContent = "Select a venue";
        return;
    }

    const guests = byId("guests").valueAsNumber;
    const days = byId("days").valueAsNumber;

    byId("guests").max = item.capacity;

    byId("customer").setCustomValidity("");

    const total = item.dailyPrice * days;

    if (positive(days)) {
        byId("quote").textContent =
            money(total) + " (" + days + " days)";
    } else {
        byId("quote").textContent =
            money(item.dailyPrice) + " / day";
    }

    if (positive(guests) && guests > item.capacity) {
        warning.textContent =
            "Maximum capacity is " + item.capacity + " guests.";
    } else {
        warning.textContent = "";
    }

    result.textContent = "";
}

plan.addEventListener("input", updateEstimate);
picker.addEventListener("change", updateEstimate);


/* =====================================
   BOOKING RECORD VALIDATION
===================================== */

function validRecord(record) {
    const item = venues.find(
        entry => entry.id === record.id
    );

    if (!item) return false;

    if (
        typeof record.customer !== "string" ||
        !record.customer.trim()
    ) return false;

    if (
        typeof record.event !== "string" ||
        !record.event
    ) return false;

    if (
        !positive(record.guests) ||
        record.guests > item.capacity
    ) return false;

    if (!positive(record.days)) return false;

    if (
        !Number.isSafeInteger(record.total) ||
        record.total !== record.days * item.dailyPrice
    ) return false;

    if (
        typeof record.date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(record.date)
    ) return false;

    const timestamp = Date.parse(record.date + "T00:00:00Z");

    return Number.isFinite(timestamp) &&
        new Date(timestamp).toISOString().slice(0, 10) === record.date &&
        endDate(record.date, record.days) <= Date.parse("+010000-01-01");
}


/* =====================================
   LOCAL STORAGE
===================================== */

function readRecords() {
    try {
        const records = JSON.parse(
            localStorage.getItem(key) || "[]"
        );

        if (
            !Array.isArray(records) ||
            !records.every(validRecord)
        ) {
            throw new Error("Invalid booking records");
        }

        return records;

    } catch (error) {
        warning.textContent =
            "Booking storage is unavailable or damaged. Saving is paused.";

        return null;
    }
}

function saveRecords(records) {
    try {
        localStorage.setItem(key, JSON.stringify(records));

        warning.textContent = "";

        return true;

    } catch (error) {
        warning.textContent =
            "Unable to save booking. Check browser storage.";

        return false;
    }
}


/* =====================================
   BOOKING HISTORY
===================================== */

function recordText(record) {
    const lastDate = new Date(
        endDate(record.date, record.days - 1)
    ).toISOString().slice(0, 10);

    return record.customer +
        " · " + record.event +
        " · " + record.guests + " guests" +
        "\n" + formatDate(record.date) +
        " – " + formatDate(lastDate);
}

function display(records) {
    saved.replaceChildren();

    if (!records) return;

    const count = byId("bookingCount");

    if (count) {
        count.textContent =
            records.length + (
                records.length === 1 ? " Booking" : " Bookings"
            );
    }

    if (records.length === 0) {
        const empty = element("div");

        empty.className = "empty-state";

        empty.append(
            element("h3", "No Bookings Yet"),
            element(
                "p",
                "Your confirmed reservations will appear here."
            )
        );

        saved.append(empty);
        return;
    }

    records.forEach((record, index) => {
        const item = venues.find(
            venue => venue.id === record.id
        );

        const row = element("article");

        row.className = "booking-card";

        const details = element("div");

        details.append(
            element("h3", item.name),
            element("p", recordText(record)),
            element("strong", money(record.total))
        );

        const deleteButton = element("button", "Delete");

        deleteButton.type = "button";

        deleteButton.className = "soft";

        deleteButton.onclick = () => {
            deleteBooking(index);
        };

        row.append(details, deleteButton);

        saved.append(row);
    });
}


/* =====================================
   DELETE BOOKING
===================================== */

function deleteBooking(index) {
    const records = readRecords();

    if (!records || !records[index]) return;

    const confirmed = window.confirm(
        "Are you sure you want to delete this booking?"
    );

    if (!confirmed) return;

    records.splice(index, 1);

    if (saveRecords(records)) {
        display(records);
    }
}


/* =====================================
   CONFIRM BOOKING
===================================== */

plan.addEventListener("submit", event => {
    event.preventDefault();

    const item = selected();

    if (!item) {
        result.textContent = "Please select a venue.";
        return;
    }

    const customer = byId("customer").value.trim();

    const date = start.value;

    const days = byId("days").valueAsNumber;

    const guests = byId("guests").valueAsNumber;

    const eventType = byId("event").value;

    const record = {
        id: item.id,
        customer,
        event: eventType,
        date,
        days,
        guests,
        total: item.dailyPrice * days
    };

    if (!validRecord(record) || date < today()) {
        result.textContent =
            "Please check all booking details and enter valid dates, guests and rental days.";

        return;
    }

    const records = readRecords();

    if (!records) return;

    /* DOUBLE BOOKING CHECK */

    const conflict = records.some(existing => {

        if (existing.id !== item.id) return false;

        return (
            Date.parse(date + "T00:00:00Z") <
            endDate(existing.date, existing.days) &&

            Date.parse(existing.date + "T00:00:00Z") <
            endDate(date, days)
        );
    });

    if (conflict) {
        result.textContent =
            "This venue is already booked for the selected dates. Please choose different dates or another venue.";

        return;
    }

    /* SAVE BOOKING */

    const updatedRecords = [record, ...records];

    if (saveRecords(updatedRecords)) {

        display(updatedRecords);

        result.textContent =
            "✓ Booking confirmed successfully! " +
            item.name + " · " + money(record.total);

        plan.reset();

        updateEstimate();
    }
});


/* =====================================
   STORAGE SYNCHRONIZATION
===================================== */

window.addEventListener("storage", event => {
    if (event.key === key) {
        display(readRecords());
    }
});


/* =====================================
   INITIALIZE APPLICATION
===================================== */

renderFilters();

renderVenues();

display(readRecords());

updateEstimate();

console.log("VenueBook application initialized successfully!");
```