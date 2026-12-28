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
        const cancel = element('button', 'Cancel booking')
        cancel.type = 'button'
        cancel.className = 'soft'
        cancel.setAttribute('aria-label', 'Cancel booking · ' + item.name + ' · ' + record.date)
        cancel.onclick = () => cancelBooking(record, item)
        row.append(element('strong', item.name + ' · ' + money(record.total)), element('p', recordText(record)), cancel)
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
// Re-read so bookings saved in other tabs are not overwritten.
function cancelBooking(record, item) {
    if (!confirm('Cancel the booking for ' + item.name + ' starting ' + record.date + '?')) return
    const records = readRecords()
    if (!records) return
    const index = records.findIndex(r => r.id === record.id && r.date === record.date && r.days === record.days && r.customer === record.customer)
    if (index === -1) {
        display(records)
        return
    }
    records.splice(index, 1)
    try {
        localStorage.setItem(key, JSON.stringify(records))
        display(records)
        result.textContent = 'Booking cancelled · ' + item.name + ' · ' + record.date
        byId('warning').textContent = ''
    } catch {
        byId('warning').textContent = 'Could not cancel. Check storage access and free space.'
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
    for (const button of byId('filters').children) button.setAttribute('aria-pressed', button.textContent === category)
    const grid = byId('cards')
    grid.replaceChildren()
    for (const item of venues) {
        if (category !== 'All' && item.category !== category) continue
        const card = element('article')
        card.className = 'card'
        const body = element('div')
        const tag = element('span', subtitle(item))
        tag.className = 'tag'
        const info = element('p', summary(item))
        info.className = 'price'
        const button = element('button', 'View venue →')
        button.setAttribute('aria-label', 'View venue → · ' + item.name)
        button.onclick = () => describe(item)
        body.append(tag, element('h3', item.name), element('p', item.description), info, button)
        card.append(photo(item), body)
        grid.append(card)
    }
}
for (const category of new Set(['All', ...venues.map(item => item.category)])) {
    const button = element('button', category)
    button.onclick = () => filter(category)
    byId('filters').append(button)
}
byId('close').onclick = () => byId('details').close()
filter('All')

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