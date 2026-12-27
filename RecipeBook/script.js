
"use strict";

const byId = id => document.getElementById(id);

function element(tag, text = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
}

function photo(item) {
    const image = element("img");
    image.src = item.image;
    image.alt = item.name + " illustration";
    return image;
}

function list(title, entries, ordered = false) {
    const items = element(ordered ? "ol" : "ul");

    for (const entry of entries) {
        items.append(element("li", entry));
    }

    byId("content").append(element("h3", title), items);
}

function subtitle(item) {
    return item.category + " · " + item.cuisine;
}

function totalTime(item) {
    return item.prepTime + item.cookTime;
}

function summary(item) {
    return item.foodType + " · " + totalTime(item) + " min";
}

function extraDetails(item) {
    byId("content").append(
        element(
            "p",
            "Prep " + item.prepTime +
            " min · Cook " + item.cookTime +
            " min · Serves " + item.servings
        )
    );

    list("Ingredients", item.ingredients);
    list("Method", item.instructions, true);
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

let activeCategory = "All";

function setupCategories() {
    const categories = [
        "All",
        ...new Set(recipes.map(item => item.category))
    ];

    for (const category of categories) {
        const button = element("button", category);

        button.type = "button";
        button.setAttribute(
            "aria-pressed",
            String(category === "All")
        );

        button.onclick = () => {
            activeCategory = category;
            renderRecipes();
        };

        byId("filters").append(button);
    }
}

function setupCuisines() {
    const cuisines = [...new Set(
        recipes.map(item => item.cuisine)
    )].sort();

    for (const cuisine of cuisines) {
        const option = element("option", cuisine);
        option.value = cuisine;
        byId("cuisine").append(option);
    }
}

function getFilteredRecipes() {
    const searchText = byId("search").value.trim().toLowerCase();
    const selectedCuisine = byId("cuisine").value;
    const selectedTime = byId("time").value;
    const sortOrder = byId("sort").value;

    let filtered = recipes.filter(item => {
        const matchesCategory =
            activeCategory === "All" ||
            item.category === activeCategory;

        const matchesSearch =
            item.name.toLowerCase().includes(searchText) ||
            item.description.toLowerCase().includes(searchText);

        const matchesCuisine =
            selectedCuisine === "all" ||
            item.cuisine === selectedCuisine;

        const matchesTime =
            selectedTime === "all" ||
            totalTime(item) <= Number(selectedTime);

        return (
            matchesCategory &&
            matchesSearch &&
            matchesCuisine &&
            matchesTime
        );
    });

    if (sortOrder === "asc") {
        filtered.sort((a, b) => totalTime(a) - totalTime(b));
    } else if (sortOrder === "desc") {
        filtered.sort((a, b) => totalTime(b) - totalTime(a));
    }

    return filtered;
}

function createCard(item) {
    const card = element("article");
    card.className = "card";

    const body = element("div");

    const tag = element("span", subtitle(item));
    tag.className = "tag";

    const info = element("p", summary(item));
    info.className = "price";

    const button = element("button", "View recipe →");
    button.type = "button";
    button.setAttribute("aria-label", "View recipe: " + item.name);
    button.onclick = () => describe(item);

    body.append(
        tag,
        element("h3", item.name),
        element("p", item.description),
        info,
        button
    );

    card.append(photo(item), body);
    return card;
}

function renderRecipes() {
    const grid = byId("cards");
    const filtered = getFilteredRecipes();

    grid.replaceChildren();

    for (const item of filtered) {
        grid.append(createCard(item));
    }

    for (const button of byId("filters").children) {
        button.setAttribute(
            "aria-pressed",
            String(button.textContent === activeCategory)
        );
    }

    byId("result-count").textContent =
        "Showing " + filtered.length +
        " of " + recipes.length + " recipes";

    byId("empty-state").hidden = filtered.length !== 0;
}

function clearFilters() {
    activeCategory = "All";

    byId("search").value = "";
    byId("cuisine").value = "all";
    byId("time").value = "all";
    byId("sort").value = "default";

    renderRecipes();
}

function init() {
    setupCategories();
    setupCuisines();

    byId("search").addEventListener("input", renderRecipes);
    byId("cuisine").addEventListener("change", renderRecipes);
    byId("time").addEventListener("change", renderRecipes);
    byId("sort").addEventListener("change", renderRecipes);
    byId("clear").addEventListener("click", clearFilters);

    byId("close").onclick = () => byId("details").close();
    byId("open").onclick = () => describe(recipes[0]);

    renderRecipes();
}

init();
