"use strict";
const byId = id => document.getElementById(id);

function element(tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    return node
}

const fractions = {
    '¼': 0.25,
    '½': 0.5,
    '¾': 0.75,
    '⅓': 1 / 3,
    '⅔': 2 / 3,
    '⅛': 0.125,
    '⅜': 0.375,
    '⅝': 0.625,
    '⅞': 0.875
};

function parseQuantity(value) {
    const match = value.match(/^(\d+(?:\.\d+)?|[¼½¾⅓⅔⅛⅜⅝⅞])(?:\s+(\d+(?:\.\d+)?|[¼½¾⅓⅔⅛⅜⅝⅞]))?\s*(.*)$/);

    if (!match) return null;

    const first = fractions[match[1]] ?? Number(match[1]);
    const second = match[2]
        ? (fractions[match[2]] ?? Number(match[2]))
        : 0;

    return {
        quantity: first + second,
        remainder: match[3]
    };
}

function formatQuantity(value) {
    if (Number.isInteger(value)) return String(value);

    const whole = Math.floor(value);
    const decimal = value - whole;

    const commonFractions = [
        [0.25, '¼'],
        [0.3333, '⅓'],
        [0.5, '½'],
        [0.6667, '⅔'],
        [0.75, '¾']
    ];

    const fraction = commonFractions.find(
        ([number]) => Math.abs(decimal - number) < 0.01
    );

    if (!fraction) return Number(value.toFixed(2)).toString();

    return (whole || '') + fraction[1];
}

function scaleIngredient(ingredient, originalServings, targetServings) {
    const parsed = parseQuantity(ingredient);

    if (!parsed || originalServings <= 0) {
        return ingredient;
    }

    const scaledQuantity =
        parsed.quantity * (targetServings / originalServings);

    return formatQuantity(scaledQuantity) + ' ' + parsed.remainder;
}

function renderIngredients(item) {
    const section = element('section');
    section.className = 'ingredient-scaler';

    const heading = element('h3', 'Ingredients');

    const label = element('label', 'Target servings');
    const input = element('input');

    input.type = 'number';
    input.min = '1';
    input.max = '100';
    input.step = '1';
    input.value = item.servings;
    input.setAttribute('aria-label', 'Target servings');

    label.append(input);

    const reset = element('button', 'Reset servings');
    reset.type = 'button';
    reset.className = 'soft';

    const status = element('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    const ingredients = element('ul');

    function updateIngredients(servings) {
        ingredients.replaceChildren();

        for (const ingredient of item.ingredients) {
            const scaled = scaleIngredient(
                ingredient,
                item.servings,
                servings
            );

            ingredients.append(element('li', scaled));
        }

        status.textContent =
            'Showing ingredients for ' + servings + ' servings.';
    }

    input.addEventListener('input', () => {
        const servings = Number(input.value);

        if (!Number.isInteger(servings) || servings < 1 || servings > 100) {
            status.textContent = 'Enter a whole number from 1 to 100.';
            return;
        }

        updateIngredients(servings);
    });

    reset.addEventListener('click', () => {
        input.value = item.servings;
        updateIngredients(item.servings);
    });

    updateIngredients(item.servings);

    section.append(heading, label, reset, status, ingredients);
    byId('content').append(section);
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

function filter(category) {
    for (const button of byId('filters').children) button.setAttribute('aria-pressed', button.textContent === category)
    const grid = byId('cards')
    grid.replaceChildren()
    for (const item of recipes) {
        if (category !== 'All' && item.category !== category) continue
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
    renderIngredients(item)
    list('Method', item.instructions, true)
}
byId('open').onclick = () => describe(recipes[0])