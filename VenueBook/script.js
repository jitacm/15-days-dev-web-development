
"use strict";

/* =========================================
   VENUEBOOK - SMART VENUE FINDER
========================================= */

const byId = id => document.getElementById(id);

function element(tag, text = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
}

/* =========================================
   GLOBAL ELEMENTS
========================================= */

const start = byId("date");
const picker = byId("place");
const plan = byId("plan");
const result = byId("result");

const dayMs = 86400000;
const key = "venuebook.bookings.v1";

let activeCategory = "All";

/* =========================================
   DATE AND PRICE UTILITIES
========================================= */

function today() {
    const now = new Date();

    return new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

start.min = today();

function money(value) {
    return "₹" + value.toLocaleString("en-IN");
}

function positive(value) {
    return Number.isSafeInteger(value) && value > 0;
}

function endDate(date, days) {
    return Date.parse(date) + days * dayMs;
}

/* =========================================
   VENUE INFORMATION
========================================= */

function subtitle(item) {
    return item.location + " · " + item.category;
}

function summary(item) {
    return money(item.dailyPrice) + " / day · " +
        item.capacity + " guests";
}

function photo(item) {
    const image = element("img");

    image.src = item.image;
    image.alt = item.name + " illustration";
    image.loading = "lazy";

    return image;
}

/* =========================================
   BOOKING FORM
========================================= */

for (const item of venues) {
    picker.add(new Option(item.name, item.id));
}

function selected() {
    return venues.find(
        item => item.id === Number(picker.value)
    );
}

function updateEstimate() {
    result.textContent = "";

    const item = selected();

    if (!item) return;

    const days = byId("days").valueAsNumber;

    byId("guests").max = item.capacity;
    byId("customer").setCustomValidity("");

    const total = days * item.dailyPrice;

    byId("quote").textContent =
        "Capacity " + item.capacity +
        " · " + money(item.dailyPrice) + " / day" +
        (
            positive(days * item.dailyPrice) && positive(days)
                ? " · Total " + money(total)
                : ""
        );
}

plan.oninput = updateEstimate;
picker.onchange = updateEstimate;

/* =========================================
   VENUE DETAILS
========================================= */

function list(title, entries, ordered = false) {
    const items = element(ordered ? "ol" : "ul");

    for (const entry of entries) {
        items.append(element("li", entry));
    }

    byId("content").append(
        element("h3", title),
        items
    );
}

function planButton(item) {
    const button = element("button", "Book this venue →");

    button.type = "button";

    button.onclick = () => {
        picker.value = item.id;

        updateEstimate();

        byId("details").close();

        byId("planner").scrollIntoView({
            behavior: "smooth"
        });

        picker.focus({
            preventScroll: true
        });
    };

    byId("content").append(button);
}

function extraDetails(item) {
    list("Available facilities", item.facilities);
    planButton(item);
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

    extraDetails(item);

    byId("details").showModal();
}

byId("close").onclick = () => {
    byId("details").close();
};

/* Optional featured venue button.
   It is safe if the button is absent from HTML. */

const openButton = byId("open");

if (openButton) {
    openButton.onclick = () => {
        describe(venues[0]);
    };
}

/* =========================================
   SMART VENUE FINDER
========================================= */

const searchInput = byId("venueSearch");
const cityFilter = byId("cityFilter");
const capacityFilter = byId("capacityFilter");
const sortFilter = byId("sortFilter");
const clearFilters = byId("clearFilters");
const cards = byId("cards");
const resultCount = byId("resultCount");

/* CITY FILTER OPTIONS */

const cities = [
    ...new Set(venues.map(item => item.location))
].sort();

for (const city of cities) {
    cityFilter.add(new Option(city, city));
}

/* CATEGORY FILTER BUTTONS */

const categories = [
    "All",
    ...new Set(venues.map(item => item.category))
];

for (const category of categories) {
    const button = element("button", category);

    button.type = "button";

    button.setAttribute(
        "aria-pressed",
        category === activeCategory
    );

    button.onclick = () => {
        activeCategory = category;
        renderVenues();
    };

    byId("filters").append(button);
}

/* FILTER AND SORT LOGIC */

function getFilteredVenues() {
    const query = searchInput.value.trim().toLowerCase();
    const city = cityFilter.value;
    const capacity = capacityFilter.valueAsNumber;
    const sort = sortFilter.value;

    let filtered = venues.filter(item => {

        const matchesSearch =
            item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query) ||
            item.location.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query);

        const matchesCity =
            city === "All" || item.location === city;

        const matchesCapacity =
            !capacityFilter.value ||
            (
                positive(capacity) &&
                item.capacity >= capacity
            );

        const matchesCategory =
            activeCategory === "All" ||
            item.category === activeCategory;

        return (
            matchesSearch &&
            matchesCity &&
            matchesCapacity &&
            matchesCategory
        );
    });

    if (sort === "low") {
        filtered.sort(
            (a, b) => a.dailyPrice - b.dailyPrice
        );
    }

    if (sort === "high") {
        filtered.sort(
            (a, b) => b.dailyPrice - a.dailyPrice
        );
    }

    return filtered;
}

/* RENDER VENUE CARDS */

function renderVenues() {
    const filtered = getFilteredVenues();

    cards.replaceChildren();

    resultCount.textContent =
        "Showing " + filtered.length +
        " of " + venues.length + " venues";

    for (const button of byId("filters").children) {
        button.setAttribute(
            "aria-pressed",
            button.textContent === activeCategory
        );
    }

    if (!filtered.length) {
        const empty = element("div");

        empty.className = "empty-state";

        empty.append(
            element("h3", "No venues found"),
            element(
                "p",
                "Try changing your search or filters to discover more venues."
            )
        );

        cards.append(empty);

        return;
    }

    for (const item of filtered) {
        const card = element("article");
        card.className = "card";

        const body = element("div");

        const tag = element("span", subtitle(item));
        tag.className = "tag";

        const description = element("p", item.description);

        const info = element("p", summary(item));
        info.className = "price";

        const button = element("button", "View venue →");

        button.type = "button";

        button.setAttribute(
            "aria-label",
            "View venue " + item.name
        );

        button.onclick = () => describe(item);

        body.append(
            tag,
            element("h3", item.name),
            description,
            info,
            button
        );

        card.append(
            photo(item),
            body
        );

        cards.append(card);
    }
}

/* FILTER EVENT LISTENERS */

searchInput.addEventListener("input", renderVenues);

cityFilter.addEventListener("change", renderVenues);

capacityFilter.addEventListener("input", renderVenues);

sortFilter.addEventListener("change", renderVenues);

/* CLEAR ALL FILTERS */

clearFilters.addEventListener("click", () => {
    searchInput.value = "";
    cityFilter.value = "All";
    capacityFilter.value = "";
    sortFilter.value = "default";

    activeCategory = "All";

    renderVenues();
});

/* =========================================
   BOOKING STORAGE AND VALIDATION
========================================= */

function validRecord(record) {
    if (!record || typeof record !== "object") {
        return false;
    }

    const item = venues.find(
        entry => entry.id === record.id
    );

    return Boolean(
        item &&
        typeof record.customer === "string" &&
        record.customer.trim() &&
        typeof record.event === "string" &&
        record.event &&
        positive(record.guests) &&
        record.guests <= item.capacity &&
        positive(record.days) &&
        record.total === record.days * item.dailyPrice &&
        typeof record.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(record.date) &&
        !Number.isNaN(Date.parse(record.date)) &&
        new Date(record.date).toISOString().slice(0, 10) === record.date &&
        Number.isFinite(endDate(record.date, record.days)) &&
        endDate(record.date, record.days) <= Date.UTC(10000, 0, 1)
    );
}

function recordText(record) {
    return record.customer + " · " +
        record.event + " · " +
        record.guests + " guests\n" +
        record.date + " through " +
        new Date(
            endDate(record.date, record.days - 1)
        ).toISOString().slice(0, 10);
}

/* READ SAVED BOOKINGS */

function readRecords() {
    try {
        const records = JSON.parse(
            localStorage.getItem(key) ?? "[]"
        );

        if (
            !Array.isArray(records) ||
            !records.every(validRecord)
        ) {
            throw Error("Invalid records");
        }

        return records;

    } catch {
        byId("warning").textContent =
            "Saved records are unavailable or damaged. Check browser storage. Saving is paused to protect existing records.";

        return null;
    }
}

/* DISPLAY BOOKING HISTORY */

function display(records) {
    const saved = byId("saved");

    saved.replaceChildren();

    if (!records) return;

    if (!records.length) {
        saved.append(
            element(
                "p",
                "No records yet. Your saved plans will appear here."
            )
        );

        return;
    }

    for (const record of records) {
        const item = venues.find(
            entry => entry.id === record.id
        );

        const row = element("article");

        row.append(
            element(
                "strong",
                item.name + " · " + money(record.total)
            ),
            element("p", recordText(record))
        );

        saved.append(row);
    }
}

/* SAVE BOOKING */

function save(record, records) {
    try {
        const next = [record, ...records];

        localStorage.setItem(
            key,
            JSON.stringify(next)
        );

        display(next);

        byId("warning").textContent = "";

        return true;

    } catch {
        byId("warning").textContent =
            "Could not save. Check storage access and free space.";

        return false;
    }
}

/* =========================================
   BOOKING SUBMISSION
========================================= */

plan.onsubmit = event => {
    event.preventDefault();

    const item = selected();

    if (!item) {
        result.textContent = "Please select a venue.";
        return;
    }

    const customer = byId("customer").value.trim();

    if (!customer) {
        byId("customer").setCustomValidity(
            "Enter a customer name."
        );

        byId("customer").reportValidity();

        return;
    }

    const date = start.value;
    const days = byId("days").valueAsNumber;

    const record = {
        id: item.id,
        customer,
        event: byId("event").value,
        date,
        days,
        guests: byId("guests").valueAsNumber,
        total: item.dailyPrice * days
    };

    if (
        date < today() ||
        !validRecord(record)
    ) {
        result.textContent =
            "Check your date, guest capacity and rental duration. Use valid dates through year 9999.";

        return;
    }

    const records = readRecords();

    if (!records) return;

    /* CHECK DATE CONFLICTS */

    const conflict = records.some(existing =>
        existing.id === item.id &&
        Date.parse(date) < endDate(existing.date, existing.days) &&
        Date.parse(existing.date) < endDate(date, days)
    );

    if (conflict) {
        result.textContent =
            "This venue is already booked for part of that period. Change the dates or venue.";

        return;
    }

    /* CONFIRM BOOKING */

    if (save(record, records)) {
        result.textContent =
            "Booking confirmed · " +
            item.name + " · " +
            money(record.total) + "\n" +
            recordText(record);
    }
};

/* =========================================
   INITIALIZATION
========================================= */

window.addEventListener("storage", () => {
    display(readRecords());
});

display(readRecords());

updateEstimate();

renderVenues();
