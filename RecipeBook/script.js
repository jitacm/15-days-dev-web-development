"use strict";

const byId = id => document.getElementById(id);

const selectedCategories = new Set();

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

function summary(item) {
    return item.foodType + " · " +
        (item.prepTime + item.cookTime) + " min";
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

function createCategoryButtons() {
    const filters = byId("filters");

    const categories = [
        "All",
        ...new Set(recipes.map(item => item.category))
    ];

    for (const category of categories) {
        const button = element("button", category);

        button.type = "button";
        button.setAttribute(
            "aria-pressed",
            category === "All" ? "true" : "false"
        );

        button.addEventListener("click", () => {
            if (category === "All") {
                selectedCategories.clear();
            } else if (selectedCategories.has(category)) {
                selectedCategories.delete(category);
            } else {
                selectedCategories.add(category);
            }

            renderRecipes();
        });

        filters.append(button);
    }
}

function matchesSearch(item, query) {
    if (!query) return true;

    const searchableText = [
        item.name,
        ...item.ingredients
    ].join(" ").toLowerCase();

    return searchableText.includes(query);
}

function getFilteredRecipes() {
    const query = byId("recipe-search").value
        .trim()
        .toLowerCase();

    const sortOrder = byId("sort-recipes").value;

    let results = recipes.filter(item => {
        const matchesCategory =
            selectedCategories.size === 0 ||
            selectedCategories.has(item.category);

        return matchesCategory && matchesSearch(item, query);
    });

    if (sortOrder === "fastest") {
        results.sort(
            (a, b) =>
                (a.prepTime + a.cookTime) -
                (b.prepTime + b.cookTime)
        );
    } else if (sortOrder === "longest") {
        results.sort(
            (a, b) =>
                (b.prepTime + b.cookTime) -
                (a.prepTime + a.cookTime)
        );
    }

    return results;
}

function updateCategoryButtons() {
    for (const button of byId("filters").children) {
        const category = button.textContent;

        const isSelected = category === "All"
            ? selectedCategories.size === 0
            : selectedCategories.has(category);

        button.setAttribute(
            "aria-pressed",
            String(isSelected)
        );
    }
}

function renderRecipes() {
    const grid = byId("cards");
    const status = byId("results-status");

    const results = getFilteredRecipes();

    grid.replaceChildren();
    updateCategoryButtons();

    const count = results.length;

    status.textContent = count === 0
        ? "No recipes found. Try another search or clear your filters."
        : count === 1
            ? "Showing 1 recipe."
            : "Showing " + count + " recipes.";

    if (count === 0) {
        const message = element(
            "p",
            "No recipes found. Try another search or clear your filters."
        );

        message.className = "empty-state";
        grid.append(message);
        return;
    }

    for (const item of results) {
        const card = element("article");
        card.className = "card";

        const body = element("div");

        const tag = element("span", subtitle(item));
        tag.className = "tag";

        const info = element("p", summary(item));
        info.className = "price";

        const button = element("button", "View recipe");
        button.type = "button";
        button.setAttribute(
            "aria-label",
            "View recipe: " + item.name
        );

        button.addEventListener("click", () => describe(item));

        body.append(
            tag,
            element("h3", item.name),
            element("p", item.description),
            info,
            button
        );

        card.append(photo(item), body);
        grid.append(card);
    }
}

function clearFilters() {
    byId("recipe-search").value = "";
    byId("sort-recipes").value = "default";

    selectedCategories.clear();

    renderRecipes();
}

createCategoryButtons();

byId("recipe-search").addEventListener(
    "input",
    renderRecipes
);

byId("sort-recipes").addEventListener(
    "change",
    renderRecipes
);

byId("clear-filters").addEventListener(
    "click",
    clearFilters
);

byId("close").addEventListener(
    "click",
    () => byId("details").close()
);

byId("open").addEventListener(
    "click",
    () => describe(recipes[0])
);

renderRecipes();
