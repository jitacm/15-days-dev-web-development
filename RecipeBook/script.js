"use strict";
const byId = id => document.getElementById(id);

function element(tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    return node
}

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
let searchTerm = '';
function filter(category) {
    for (const button of byId('filters').children) button.setAttribute('aria-pressed', button.textContent === category)
    const grid = byId('cards')
    grid.replaceChildren()
    for (const item of recipes) {
        if (category !== 'All' && item.category !== category) continue
if (!item.name.toLowerCase().includes(searchTerm.toLowerCase())) continue
        const card = element('article')
        card.className = 'card'
        const body = element('div')
        const tag = element('span', subtitle(item))
        tag.className = 'tag'
        const info = element('p', summary(item))
        info.className = 'price'
        const button = element('button', 'View recipe →')
        button.setAttribute('aria-label', 'View recipe → · ' + item.name)
        button.onclick = () => describe(item)
        body.append(tag, element('h3', item.name), element('p', item.description), info, button)
        card.append(photo(item), body)
        grid.append(card)
    }
}
for (const category of new Set(['All', ...recipes.map(item => item.category)])) {
    const button = element('button', category)
    button.onclick = () => filter(category)
    byId('filters').append(button)
}
byId('close').onclick = () => byId('details').close()
filter('All')

function subtitle(item) {
    return item.category + ' · ' + item.cuisine
}

function summary(item) {
    return item.foodType + ' · ' + (item.prepTime + item.cookTime) + ' min'
}

function extraDetails(item) {
    byId('content').append(element('p', 'Prep ' + item.prepTime + ' min · Cook ' + item.cookTime + ' min · Serves ' + item.servings))
    list('Ingredients', item.ingredients)
    list('Method', item.instructions, true)
}
byId('open').onclick = () => describe(recipes[0])
const searchInput = element('input')
searchInput.type = 'search'
searchInput.placeholder = 'Search recipes...'
searchInput.setAttribute('aria-label', 'Search recipes')

byId('filters').before(searchInput)

searchInput.addEventListener('input', () => {
    searchTerm = searchInput.value.trim()
    const activeButton = [...byId('filters').children]
        .find(button => button.getAttribute('aria-pressed') === 'true')

    filter(activeButton ? activeButton.textContent : 'All')
})
