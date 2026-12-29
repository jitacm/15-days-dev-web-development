"use strict";
const byId = id => document.getElementById(id);
const favouriteKey = 'venuebook.favourites.v1';
const selectedCategories = new Set();
let favouritesOnly = false;
let comparedIds = new Set();

function loadFavouriteIds() {
    try {
        const parsed = JSON.parse(localStorage.getItem(favouriteKey) || '[]');
        return new Set(Array.isArray(parsed) ? parsed.filter(id => venues.some(item => item.id === id)) : []);
    } catch {
        return new Set();
    }
}
let favouriteIds = loadFavouriteIds();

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
    const actions = element('div')
    actions.className = 'detail-actions'
    const favourite = element('button', favouriteIds.has(item.id) ? '♥ Favourite' : '♡ Favourite')
    favourite.type = 'button'
    favourite.setAttribute('aria-pressed', String(favouriteIds.has(item.id)))
    favourite.onclick = () => {
        if (favouriteIds.has(item.id)) favouriteIds.delete(item.id)
        else favouriteIds.add(item.id)
        localStorage.setItem(favouriteKey, JSON.stringify([...favouriteIds]))
        favourite.textContent = favouriteIds.has(item.id) ? '♥ Favourite' : '♡ Favourite'
        favourite.setAttribute('aria-pressed', String(favouriteIds.has(item.id)))
        renderVenues()
    }
    const compare = element('button', comparedIds.has(item.id) ? 'Remove from compare' : 'Compare venue')
    compare.type = 'button'
    compare.className = 'soft'
    compare.onclick = () => toggleComparison(item.id)
    actions.append(favourite, compare)
    byId('content').append(actions)
}
// Use UTC calendar days so daylight saving cannot change rental length.
function endDate(date, days) {
    return Date.parse(date) + days * dayMs
}

function validRecord(record) {
    const item = venues.find(entry => entry.id === record.id)
    return item && typeof record.customer === 'string' && record.customer.trim() && typeof record.event === 'string' && record.event && positive(record.guests) && record.guests <= item.capacity && positive(record.days) && positive(record.total) && typeof record.date === 'string' && new Date(record.date).toISOString().slice(0, 10) === record.date && endDate(record.date, record.days) <= Date.parse('+010000-01-01')
}

function recordText(r) {
    return r.customer + ' · ' + r.event + ' · ' + r.guests + ' guests\n' + r.date + ' through ' + new Date(endDate(r.date, r.days - 1)).toISOString().slice(0, 10)
}

function updateEstimate() {
    result.textContent = ''
    const item = selected(),
        days = byId('days').valueAsNumber
    const guests = byId('guests').valueAsNumber || 0
    const catering = byId('catering').checked ? guests * 900 : 0
    const decoration = byId('decoration').checked ? 12000 : 0
    const base = positive(days) ? days * item.dailyPrice : 0
    const subtotal = base + catering + decoration
    const discount = Number(byId('discount').value) || 0
    const total = subtotal * (1 - discount / 100)
    byId('catering-cost').textContent = guests ? ' ' + money(guests * 900) : ''
    byId('guests').max = item.capacity
    byId('customer').setCustomValidity('')
    byId('quote').textContent = 'Capacity ' + item.capacity + ' · ' + money(item.dailyPrice) + ' / day' + (positive(base) ? ' · Total ' + money(Math.round(total)) : '')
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

function saveList(records) {
    try {
        localStorage.setItem(key, JSON.stringify(records))
        byId('warning').textContent = ''
        return true
    } catch {
        byId('warning').textContent = 'Could not save. Check storage access and free space.'
        return false
    }
}

function loadRecordIntoForm(record) {
    picker.value = record.id
    byId('customer').value = record.customer
    byId('event').value = record.event
    start.value = record.date
    byId('guests').value = record.guests
    byId('days').value = record.days
    byId('catering').checked = Boolean(record.catering)
    byId('decoration').checked = Boolean(record.decoration)
    byId('discount').value = record.discount || '0'
    updateEstimate()
    byId('planner').scrollIntoView({ behavior: 'smooth' })
}

function printReceipt(record) {
    const item = venues.find(entry => entry.id === record.id)
    const pane = window.open('', '_blank', 'width=700,height=700')
    if (!pane) return
    pane.document.write(`<html><body><h1>VenueBook Receipt</h1><h2>${item.name}</h2><p>Booking ID: ${record.bookingId || record.id}</p><p>${record.customer} · ${record.event}</p><p>${record.date} through ${new Date(endDate(record.date, record.days - 1)).toISOString().slice(0, 10)}</p><p>${record.guests} guests · ${record.days} days</p><h3>${money(record.total)}</h3></body></html>`)
    pane.document.close()
    pane.print()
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
        const actions = element('div')
        actions.className = 'history-actions'
        const cancel = element('button', 'Cancel')
        cancel.type = 'button'
        cancel.className = 'soft'
        cancel.onclick = () => {
            if (!confirm('Cancel this booking?')) return
            const next = records.filter(entry => entry !== record)
            if (saveList(next)) display(next)
        }
        const modify = element('button', 'Modify')
        modify.type = 'button'
        modify.className = 'soft'
        modify.onclick = () => loadRecordIntoForm(record)
        const print = element('button', 'Receipt')
        print.type = 'button'
        print.className = 'soft'
        print.onclick = () => printReceipt(record)
        actions.append(modify, cancel, print)
        row.append(actions)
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
window.addEventListener('storage', () => display(readRecords()))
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

function filter(category) {
    if (category === 'All') selectedCategories.clear()
    else if (selectedCategories.has(category)) selectedCategories.delete(category)
    else selectedCategories.add(category)
    updateCategoryButtons()
    renderVenues()
}
function updateCategoryButtons() {
    for (const button of byId('filters').children) {
        const category = button.dataset.category
        button.setAttribute('aria-pressed', String(category === 'All' ? selectedCategories.size === 0 : selectedCategories.has(category)))
    }
}
function renderVenues() {
    const search = byId('venue-search').value.trim().toLowerCase()
    const city = byId('city-filter').value
    const capacity = Number(byId('capacity-filter').value) || 0
    const minPrice = Number(byId('price-min').value) || 0
    const maxPrice = Number(byId('price-max').value) || Infinity
    let matches = venues.filter(item =>
        (!search || item.name.toLowerCase().includes(search) || item.location.toLowerCase().includes(search)) &&
        (!city || item.location === city) &&
        item.capacity >= capacity &&
        item.dailyPrice >= minPrice &&
        item.dailyPrice <= maxPrice &&
        (!selectedCategories.size || selectedCategories.has(item.category)) &&
        (!favouritesOnly || favouriteIds.has(item.id))
    )
    const sort = byId('venue-sort').value
    if (sort === 'price-low') matches.sort((a, b) => a.dailyPrice - b.dailyPrice)
    if (sort === 'price-high') matches.sort((a, b) => b.dailyPrice - a.dailyPrice)
    if (sort === 'capacity-low') matches.sort((a, b) => a.capacity - b.capacity)
    if (sort === 'capacity-high') matches.sort((a, b) => b.capacity - a.capacity)
    if (sort === 'name') matches.sort((a, b) => a.name.localeCompare(b.name))

    const grid = byId('cards')
    grid.replaceChildren()
    matches.forEach(item => {
        const card = element('article')
        card.className = 'card'
        const favourite = element('button', favouriteIds.has(item.id) ? '♥' : '♡')
        favourite.type = 'button'
        favourite.className = 'venue-heart'
        favourite.setAttribute('aria-label', (favouriteIds.has(item.id) ? 'Remove ' : 'Add ') + item.name + ' favourites')
        favourite.setAttribute('aria-pressed', String(favouriteIds.has(item.id)))
        favourite.onclick = () => {
            favouriteIds.has(item.id) ? favouriteIds.delete(item.id) : favouriteIds.add(item.id)
            localStorage.setItem(favouriteKey, JSON.stringify([...favouriteIds]))
            renderVenues()
        }
        const body = element('div')
        const tag = element('span', subtitle(item)); tag.className = 'tag'
        const info = element('p', summary(item)); info.className = 'price'
        const button = element('button', 'View venue →')
        button.type = 'button'
        button.setAttribute('aria-label', 'View venue: ' + item.name)
        button.onclick = () => describe(item)
        body.append(tag, element('h3', item.name), element('p', item.description), info, button)
        card.append(favourite, photo(item), body)
        grid.append(card)
    })
    byId('discovery-status').textContent = matches.length
        ? matches.length + (matches.length === 1 ? ' venue found' : ' venues found')
        : 'No venues match these filters.'
}
for (const category of new Set(['All', ...venues.map(item => item.category)])) {
    const button = element('button', category)
    button.type = 'button'
    button.dataset.category = category
    button.setAttribute('aria-pressed', String(category === 'All'))
    button.onclick = () => filter(category)
    byId('filters').append(button)
}
for (const city of [...new Set(venues.map(item => item.location))].sort()) byId('city-filter').add(new Option(city, city))
for (const id of ['venue-search', 'city-filter', 'capacity-filter', 'price-min', 'price-max', 'venue-sort']) {
    byId(id).addEventListener(['venue-search', 'capacity-filter', 'price-min', 'price-max'].includes(id) ? 'input' : 'change', renderVenues)
}
byId('favourites-only').onclick = event => {
    favouritesOnly = !favouritesOnly
    event.currentTarget.setAttribute('aria-pressed', String(favouritesOnly))
    event.currentTarget.textContent = favouritesOnly ? '♥ Favourites' : '♡ Favourites'
    renderVenues()
}
byId('clear-discovery').onclick = () => {
    byId('venue-search').value = ''
    byId('city-filter').value = ''
    byId('capacity-filter').value = ''
    byId('price-min').value = ''
    byId('price-max').value = ''
    byId('venue-sort').value = 'default'
    selectedCategories.clear()
    favouritesOnly = false
    byId('favourites-only').setAttribute('aria-pressed', 'false')
    byId('favourites-only').textContent = '♡ Favourites'
    updateCategoryButtons()
    renderVenues()
}
byId('close').onclick = () => byId('details').close()
renderVenues()

byId('open').onclick = () => describe(venues[0])
function toggleComparison(id) {
    if (comparedIds.has(id)) comparedIds.delete(id)
    else if (comparedIds.size < 3) comparedIds.add(id)
    else {
        alert('Compare up to three venues.')
        return
    }
    renderComparison()
    renderVenues()
}

function renderComparison() {
    const panel = byId('comparison-panel')
    panel.hidden = comparedIds.size === 0
    panel.replaceChildren()
    if (!comparedIds.size) return
    const heading = element('h2', 'Venue Comparison')
    panel.append(heading)
    const table = element('table')
    const head = element('thead')
    const headRow = element('tr')
    headRow.append(element('th', 'Venue'))
    for (const id of comparedIds) {
        const item = venues.find(entry => entry.id === id)
        headRow.append(element('th', item.name))
    }
    head.append(headRow)
    table.append(head)
    const rows = [
        ['City', id => venues.find(v => v.id === id).location],
        ['Capacity', id => venues.find(v => v.id === id).capacity + ' guests'],
        ['Daily rate', id => money(venues.find(v => v.id === id).dailyPrice)],
        ['Facilities', id => venues.find(v => v.id === id).facilities.join(', ')]
    ]
    for (const [label, getter] of rows) {
        const row = element('tr')
        row.append(element('th', label))
        for (const id of comparedIds) row.append(element('td', getter(id)))
        table.append(row)
    }
    panel.append(table)
    const clear = element('button', 'Clear comparison')
    clear.type = 'button'
    clear.className = 'soft'
    clear.onclick = () => {
        comparedIds.clear()
        renderComparison()
        renderVenues()
    }
    panel.append(clear)
}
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
        total: 0,
        bookingId: 'VB-' + Date.now().toString(36).toUpperCase(),
        catering: byId('catering').checked,
        decoration: byId('decoration').checked,
        discount: byId('discount').value
    }
    const cateringCharge = record.catering ? record.guests * 900 : 0
    const decorationCharge = record.decoration ? 12000 : 0
    const subtotal = item.dailyPrice * days + cateringCharge + decorationCharge
    record.total = Math.round(subtotal * (1 - Number(record.discount) / 100))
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