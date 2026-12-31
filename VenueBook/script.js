"use strict";
const byId = id => document.getElementById(id);

function element(tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    return node
}

const start = byId('date')
const dayMs = 86400000

function today() {
    const now = new Date()
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
start.min = today()

function subtitle(item) {
    return item.location + ' · ' + item.category
}

function summary(item) {
    return money(item.dailyPrice) + ' / day · ' + item.capacity + ' guests'
}

function extraDetails(item) {
    list('Facilities', item.facilities);
    planButton(item)
}
// Use UTC calendar days so daylight saving cannot change rental length.
function endDate(date, days) {
    return Date.parse(date) + days * dayMs
}

function validRecord(record) {
    const item = venues.find(entry => entry.id === record.id)
    return item && typeof record.customer === 'string' && record.customer.trim() && typeof record.event === 'string' && record.event && positive(record.guests) && record.guests <= item.capacity && positive(record.days) && record.total === record.days * item.dailyPrice && typeof record.date === 'string' && new Date(record.date).toISOString().slice(0, 10) === record.date && endDate(record.date, record.days) <= Date.parse('+010000-01-01')
}

function recordText(r) {
    return r.customer + ' · ' + r.event + ' · ' + r.guests + ' guests\n' + r.date + ' through ' + new Date(endDate(r.date, r.days - 1)).toISOString().slice(0, 10)
}

function updateEstimate() {
    result.textContent = ''
    const item = selected(),
        days = byId('days').valueAsNumber
    byId('guests').max = item.capacity
    byId('customer').setCustomValidity('')
    byId('quote').textContent = 'Capacity ' + item.capacity + ' · ' + money(item.dailyPrice) + ' / day' + (positive(days * item.dailyPrice) && positive(days) ? ' · Total ' + money(days * item.dailyPrice) : '')
}

const key = 'venuebook.bookings.v1'
const picker = byId('place')
const plan = byId('plan')
const result = byId('result')

function money(value) {
    return '₹' + value.toLocaleString('en-IN')
}
for (const item of venues) picker.add(new Option(item.name, item.id))

function selected() {
    return venues.find(item => item.id === Number(picker.value))
}

function planButton(item) {
    const button = element('button', 'Book venue')
    button.onclick = () => {
        picker.value = item.id
        updateEstimate()
        byId('details').close()
        byId('planner').scrollIntoView()
        picker.focus({
            preventScroll: true
        })
    }
    byId('content').append(button)
}
// Re-read before each save so recent records from other tabs are included.
function readRecords() {
    try {
        const records = JSON.parse(localStorage.getItem(key) ?? '[]')
        if (!Array.isArray(records) || !records.every(validRecord)) throw Error('Invalid records')
        return records
    } catch {
        byId('warning').textContent = 'Saved records are unavailable or damaged. Check browser storage. Saving is paused to protect existing records.'
        return null
    }
}

function positive(value) {
    return Number.isSafeInteger(value) && value > 0
}

function display(records) {
    const saved = byId('saved')
    saved.replaceChildren()
    if (!records) return
    if (!records.length) saved.append(element('p', 'No records yet. Your saved plans will appear here.'))
    for (const record of records) {
        const item = venues.find(entry => entry.id === record.id)
        const row = element('article')
        row.append(element('strong', item.name + ' · ' + money(record.total)), element('p', recordText(record)))
        saved.append(row)
    }
}

function save(record, records) {
    try {
        const next = [record, ...records]
        localStorage.setItem(key, JSON.stringify(next))
        display(next)
        byId('warning').textContent = ''
        return true
    } catch {
        byId('warning').textContent = 'Could not save. Check storage access and free space.'
        return false
    }
}
plan.oninput = updateEstimate
window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
        display(readRecords());
    }

    if (event.key === favouritesKey || event.key === null) {
        favouriteIds = readFavourites();
        renderVenues();
    }
});
display(readRecords())
updateEstimate()

function photo(item) {
    const image = element('img')
    image.src = item.image
    image.alt = item.name + ' illustration'
    return image
}

function list(title, entries, ordered = false) {
    const items = element(ordered ? 'ol' : 'ul')
    for (const entry of entries) items.append(element('li', entry))
    byId('content').append(element('h3', title), items)
}

function describe(item) {
    const content = byId('content')
    content.replaceChildren(element('h2', item.name), photo(item), element('small', subtitle(item)), element('p', item.description), element('strong', summary(item)))
    extraDetails(item)
    byId('details').showModal()
}

let activeCategory = 'All';
// Favourite venues
const favouritesKey = 'venuebook.favourites.v1';
let favouriteIds = new Set();
let showOnlyFavourites = false;

function readFavourites() {
    try {
        const saved = JSON.parse(localStorage.getItem(favouritesKey) || '[]');

        if (!Array.isArray(saved)) {
            return new Set();
        }

        const validIds = new Set(venues.map(venue => venue.id));

        return new Set(
            saved.filter(id =>
                Number.isInteger(id) && validIds.has(id)
            )
        );
    } catch {
        return new Set();
    }
}

function saveFavourites() {
    try {
        localStorage.setItem(
            favouritesKey,
            JSON.stringify([...favouriteIds])
        );
        return true;
    } catch {
        return false;
    }
}

favouriteIds = readFavourites();

const locationFilter = byId('location-filter');
const minPriceInput = byId('min-price');
const maxPriceInput = byId('max-price');
const capacityInput = byId('capacity-filter');
const sortSelect = byId('sort-by');
const clearCapacityButton = byId('clear-capacity');
const showAllButton = byId('show-all');
const showFavouritesButton = byId('show-favourites');

showAllButton.onclick = () => {
    showOnlyFavourites = false;
    showAllButton.setAttribute('aria-pressed', 'true');
    showFavouritesButton.setAttribute('aria-pressed', 'false');
    renderVenues();
};

showFavouritesButton.onclick = () => {
    showOnlyFavourites = true;
    showAllButton.setAttribute('aria-pressed', 'false');
    showFavouritesButton.setAttribute('aria-pressed', 'true');
    renderVenues();
};
const locations = [...new Set(venues.map(item => item.location))]
    .sort((a, b) => a.localeCompare(b));

for (const location of locations) {
    const option = element('option', location);
    option.value = location;
    locationFilter.append(option);
}

function renderVenues() {
    const query = byId('venue-search').value.trim().toLowerCase();
    const activeLocation = locationFilter.value;

    const minPrice = minPriceInput.value === ''
        ? 0
        : Number(minPriceInput.value);

    const maxPrice = maxPriceInput.value === ''
        ? Infinity
        : Number(maxPriceInput.value);

    const capacityValue = capacityInput.value;
    const expectedGuests = capacityValue === ''
        ? null
        : capacityInput.valueAsNumber;

    if (capacityValue !== '' &&
        (!Number.isSafeInteger(expectedGuests) || expectedGuests < 1)) {
        byId('cards').replaceChildren();
        byId('search-status').textContent =
            'Enter a positive whole number of guests.';
        return;
    }

    if (minPrice > maxPrice) {
        byId('cards').replaceChildren();
        byId('search-status').textContent =
            'Minimum price cannot be greater than maximum price.';
        return;
    }

    for (const button of byId('filters').children) {
        button.setAttribute('aria-pressed', button.textContent === activeCategory);
    }

    const grid = byId('cards');
    grid.replaceChildren();

    const filteredVenues = venues.filter(item => {
        const categoryMatch =
            activeCategory === 'All' || item.category === activeCategory;

        const nameMatch = item.name.toLowerCase().includes(query);

        const locationMatch =
            activeLocation === 'All' || item.location === activeLocation;

        const priceMatch =
            item.dailyPrice >= minPrice && item.dailyPrice <= maxPrice;

        const capacityMatch =
            expectedGuests === null || item.capacity >= expectedGuests;
        const favouriteMatch =
            !showOnlyFavourites || favouriteIds.has(item.id);

        return categoryMatch &&
            nameMatch &&
            locationMatch &&
            priceMatch &&
            capacityMatch &&
            favouriteMatch;
    });

    const sortValue = sortSelect.value;

    const sortFunctions = {
        'name-asc': (a, b) => a.name.localeCompare(b.name),
        'name-desc': (a, b) => b.name.localeCompare(a.name),
        'price-asc': (a, b) => a.dailyPrice - b.dailyPrice,
        'price-desc': (a, b) => b.dailyPrice - a.dailyPrice,
        'capacity-asc': (a, b) => a.capacity - b.capacity,
        'capacity-desc': (a, b) => b.capacity - a.capacity
    };

    const sortedVenues = sortValue === 'default'
        ? filteredVenues
        : [...filteredVenues].sort(sortFunctions[sortValue]);

    const count = sortedVenues.length;

    for (const item of sortedVenues) {
        const card = element('article');
        card.className = 'card';

        const body = element('div');
        const tag = element('span', subtitle(item));
        tag.className = 'tag';

        const info = element('p', summary(item));
        info.className = 'price';

        const favouriteButton = element(
    'button',
    favouriteIds.has(item.id) ? '★ Remove from favourites' : '☆ Add to favourites'
);

favouriteButton.type = 'button';
favouriteButton.className = 'favourite-button';
favouriteButton.setAttribute(
    'aria-pressed',
    String(favouriteIds.has(item.id))
);
favouriteButton.setAttribute(
    'aria-label',
    (favouriteIds.has(item.id) ? 'Remove from favourites: ' : 'Add to favourites: ') + item.name
);

favouriteButton.onclick = () => {
    const wasFavourite = favouriteIds.has(item.id);

    if (wasFavourite) {
        favouriteIds.delete(item.id);
    } else {
        favouriteIds.add(item.id);
    }

    if (!saveFavourites()) {
        if (wasFavourite) {
            favouriteIds.add(item.id);
        } else {
            favouriteIds.delete(item.id);
        }

        byId('search-status').textContent =
            'Could not save favourites. Check browser storage settings.';
        return;
    }

    renderVenues();
};

        const button = element('button', 'View venue →');
        button.type = 'button';
        button.setAttribute('aria-label', 'View venue → · ' + item.name);
        button.onclick = () => describe(item);

        body.append(
            tag,
            element('h3', item.name),
            element('p', item.description),
            info,
            favouriteButton,
            button
        );
        card.append(photo(item), body);
        grid.append(card);
    }

    if (count === 0 && showOnlyFavourites && favouriteIds.size === 0) {
        byId('search-status').textContent =
            'You have no favourite venues yet. Select "Add to favourites" on a venue to save it here.';
    } else if (count === 0 && showOnlyFavourites) {
        byId('search-status').textContent =
            'No favourite venues match these filters. Try changing your filters or browse All Venues.';
    } else if (count === 0) {
        byId('search-status').textContent =
            'No venues found. Try another name, location, category, price range or guest count.';
    } else {
        byId('search-status').textContent = `Showing ${count} venue(s).`;
    }
}
function filter(category) {
    activeCategory = category;
    renderVenues();
}
for (const category of new Set(['All', ...venues.map(item => item.category)])) {
    const button = element('button', category)
    button.onclick = () => filter(category)
    byId('filters').append(button)
}
byId('close').onclick = () => byId('details').close()
filter('All')

byId('venue-search').addEventListener('input', renderVenues);
locationFilter.addEventListener('change', renderVenues);
minPriceInput.addEventListener('input', renderVenues);
maxPriceInput.addEventListener('input', renderVenues);
capacityInput.addEventListener('input', renderVenues);
sortSelect.addEventListener('change', renderVenues);

byId('clear-search').onclick = () => {
    byId('venue-search').value = '';
    renderVenues();
    byId('venue-search').focus();
};

byId('clear-price').onclick = () => {
    minPriceInput.value = '';
    maxPriceInput.value = '';
    renderVenues();
    minPriceInput.focus();
};

clearCapacityButton.onclick = () => {
    capacityInput.value = '';
    renderVenues();
    capacityInput.focus();
};

byId('open').onclick = () => describe(venues[0])
plan.onsubmit = e => {
    e.preventDefault()
    const item = selected(),
        customer = byId('customer').value.trim()
    if (!customer) {
        byId('customer').setCustomValidity('Enter a customer name.');
        byId('customer').reportValidity();
        return
    }
    const date = start.value,
        days = byId('days').valueAsNumber
    const record = {
        id: item.id,
        customer,
        event: byId('event').value,
        date,
        days,
        guests: byId('guests').valueAsNumber,
        total: item.dailyPrice * days
    }
    if (date < today() || !validRecord(record)) {
        result.textContent = 'Check your date and rental duration. Use dates through year 9999.';
        return
    }
    const records = readRecords()
    if (!records) return
    // End dates are exclusive. Adjacent reservations are allowed.
    const conflict = records.some(r => r.id === item.id && Date.parse(date) < endDate(r.date, r.days) && Date.parse(r.date) < endDate(date, days))
    if (conflict) {
        result.textContent = 'This venue is already booked for part of that period. Change the dates or venue.';
        return
    }
    if (save(record, records)) result.textContent = 'Booking confirmed · ' + item.name + ' · ' + money(record.total) + '\n' + recordText(record)
}