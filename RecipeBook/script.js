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

 let selectedCategory = 'All';

function filter(category = selectedCategory) {
    selectedCategory = category;
    const query = byId('search').value.trim().toLowerCase();

    for (const button of byId('filters').children) {
        button.setAttribute('aria-pressed', button.textContent === category);
    }

    const grid = byId('cards');
    grid.replaceChildren();

    const matches = recipes.filter(item => {
        const matchesCategory = category === 'All' || item.category === category;
        const matchesName = item.name.toLowerCase().includes(query);
        return matchesCategory && matchesName;
    });

    if (matches.length === 0) {
        grid.append(element('p', 'No matching recipes found.'));
        return;
    }

    for (const item of matches) {
        const card = element('article');
        card.className = 'card';
        const body = element('div');
        const tag = element('small', subtitle(item));
        tag.className = 'tag';
        const info = element('p', summary(item));
        info.className = 'price';
        const button = element('button', 'View recipe →');
        button.onclick = () => describe(item);
        body.append(tag, element('h3', item.name), element('p', item.description), info, button);
        card.append(photo(item), body);
        grid.append(card);
    }
}

for (const category of new Set(['All', ...recipes.map(item => item.category)])) {
    const button = element('button', category);
    button.onclick = () => filter(category);
    byId('filters').append(button);
}

byId('search').addEventListener('input', () => filter(selectedCategory));
byId('close').onclick = () => byId('details').close();
filter('All');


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