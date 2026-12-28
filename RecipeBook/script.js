"use strict";

const byId = id => document.getElementById(id);
const favouriteKey = "recipebook-favourites";
const shoppingKey = "recipebook-shopping";
const recentKey = "recipebook-recent";
const selectedCategories = new Set();
const selectedTimes = new Set();
let favouritesOnly = false;
let favouriteIds = loadIds(favouriteKey);
let recentIds = loadIds(recentKey);
let shoppingList = loadShoppingList();
let currentRecipe = null;
let timerInterval = null;
let remainingSeconds = 600;
let timerRunning = false;

function element(tag, text = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function loadIds(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(parsed)) return new Set();
    const validIds = new Set(recipes.map(item => item.id));
    return new Set(parsed.filter(id => Number.isInteger(id) && validIds.has(id)));
  } catch (error) {
    return new Set();
  }
}

function saveIds(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify([...ids]));
  } catch (error) {}
}

function loadShoppingList() {
  try {
    const parsed = JSON.parse(localStorage.getItem(shoppingKey) || "[]");
    return Array.isArray(parsed) ? parsed.filter(item =>
      item && typeof item.id === "string" && typeof item.name === "string"
    ) : [];
  } catch (error) {
    return [];
  }
}

function saveShoppingList() {
  try {
    localStorage.setItem(shoppingKey, JSON.stringify(shoppingList));
  } catch (error) {}
}

function photo(item) {
  const image = element("img");
  image.src = item.image;
  image.alt = item.name + " illustration";
  image.loading = "lazy";
  return image;
}

function totalTime(item) {
  return item.prepTime + item.cookTime;
}

function subtitle(item) {
  return item.category + " · " + item.cuisine;
}

function summary(item) {
  return item.foodType + " · " + totalTime(item) + " min";
}

function difficulty(item) {
  const score = totalTime(item) + item.instructions.length * 5;
  if (score <= 35) return "Easy";
  if (score <= 55) return "Medium";
  return "Hard";
}

function matchesTime(item) {
  if (selectedTimes.size === 0) return true;
  const total = totalTime(item);
  return [...selectedTimes].some(range => {
    if (range === "under15") return total < 15;
    if (range === "15-30") return total >= 15 && total <= 30;
    if (range === "30-45") return total > 30 && total <= 45;
    return total > 45;
  });
}

function render() {
  const search = byId("recipe-search").value.trim().toLowerCase();
  let matches = recipes.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search);
    const matchesCategory = selectedCategories.size === 0 || selectedCategories.has(item.category);
    const matchesFavourite = !favouritesOnly || favouriteIds.has(item.id);
    return matchesSearch && matchesCategory && matchesFavourite && matchesTime(item);
  });

  const sort = byId("sort-recipes").value;
  if (sort === "fastest") matches.sort((a, b) => totalTime(a) - totalTime(b));
  if (sort === "longest") matches.sort((a, b) => totalTime(b) - totalTime(a));
  if (sort === "az") matches.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "za") matches.sort((a, b) => b.name.localeCompare(a.name));

  const grid = byId("cards");
  grid.replaceChildren();
  for (const item of matches) {
    const card = element("article");
    card.className = "card";

    const favourite = element("button");
    favourite.className = "heart";
    favourite.type = "button";
    favourite.textContent = favouriteIds.has(item.id) ? "♥" : "♡";
    favourite.setAttribute("aria-pressed", String(favouriteIds.has(item.id)));
    favourite.setAttribute("aria-label", `${favouriteIds.has(item.id) ? "Remove" : "Add"} ${item.name} ${favouriteIds.has(item.id) ? "from" : "to"} favourites`);
    favourite.onclick = () => {
      if (favouriteIds.has(item.id)) favouriteIds.delete(item.id);
      else favouriteIds.add(item.id);
      saveIds(favouriteKey, favouriteIds);
      render();
    };

    const body = element("div");
    body.append(
      Object.assign(element("span", subtitle(item)), { className: "tag" }),
      element("h3", item.name),
      element("p", item.description),
      Object.assign(element("p", `${summary(item)} · ${difficulty(item)}`), { className: "price" })
    );
    const view = element("button", "View recipe →");
    view.type = "button";
    view.setAttribute("aria-label", "View recipe: " + item.name);
    view.onclick = () => describe(item);
    body.append(view);
    card.append(favourite, photo(item), body);
    grid.append(card);
  }

  const parts = [];
  if (search) parts.push(`Search: "${byId("recipe-search").value.trim()}"`);
  if (selectedCategories.size) parts.push("Categories: " + [...selectedCategories].join(", "));
  if (selectedTimes.size) parts.push("Time: " + [...selectedTimes].join(", "));
  if (favouritesOnly) parts.push("Favourites only");
  byId("active-filters").textContent = parts.length ? parts.join(" · ") : "Showing all recipes";
  byId("results-status").textContent = matches.length
    ? `${matches.length} ${matches.length === 1 ? "recipe" : "recipes"} found`
    : "No recipes match your filters. Try clearing or changing a filter.";
}

function updateCategoryButtons() {
  for (const button of byId("filters").children) {
    button.setAttribute("aria-pressed", String(
      button.dataset.category === "All"
        ? selectedCategories.size === 0
        : selectedCategories.has(button.dataset.category)
    ));
  }
}

const fractionMap = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };

function parseQuantity(text) {
  const match = text.trim().match(/^(\d+)?\s*(¼|½|¾|⅓|⅔|⅛)?(?:\s*([0-9]*\.?[0-9]+))?/);
  if (!match) return null;
  let value = 0;
  if (match[1]) value += Number(match[1]);
  if (match[2]) value += fractionMap[match[2]];
  if (!match[1] && !match[2] && match[3]) value = Number(match[3]);
  if (!match[1] && !match[2] && !match[3]) return null;
  return { value, end: match[0].length };
}

function formatQuantity(value) {
  if (Math.abs(value - Math.round(value)) < 0.001) return String(Math.round(value));
  const fractions = [
    [0.125, "⅛"], [1 / 3, "⅓"], [0.25, "¼"], [0.375, "⅜"],
    [0.5, "½"], [0.625, "⅝"], [0.666, "⅔"], [0.75, "¾"], [0.875, "⅞"]
  ];
  const whole = Math.floor(value);
  const decimal = value - whole;
  const match = fractions.find(([fraction]) => Math.abs(decimal - fraction) < 0.02);
  if (match) return (whole ? whole + " " : "") + match[1];
  return String(Number(value.toFixed(2)));
}

function scaleIngredient(ingredient, multiplier) {
  const parsed = parseQuantity(ingredient);
  if (!parsed) return ingredient;
  return formatQuantity(parsed.value * multiplier) + ingredient.slice(parsed.end).trimStart();
}

function list(title, entries, ordered = false) {
  const items = element(ordered ? "ol" : "ul");
  entries.forEach(entry => items.append(element("li", entry)));
  byId("content").append(Object.assign(element("h3", title), { className: "detail-heading" }), items);
}

function renderIngredients(item, servings) {
  const multiplier = servings / item.servings;
  const listElement = element("ul");
  listElement.className = "detail-ingredients";
  item.ingredients.forEach(ingredient => {
    const text = servings === item.servings ? ingredient : scaleIngredient(ingredient, multiplier);
    listElement.append(element("li", text));
  });
  return listElement;
}

function describe(item) {
  currentRecipe = item;
  const originalServings = item.servings;
  let servings = originalServings;
  const content = byId("content");
  content.replaceChildren();

  content.append(
    element("h2", item.name),
    photo(item)
  );
  const meta = element("p", `${subtitle(item)} · Prep ${item.prepTime} min · Cook ${item.cookTime} min · Total ${totalTime(item)} min`);
  meta.className = "detail-meta";
  content.append(meta, element("p", item.description));

  const difficultyTag = Object.assign(element("span", difficulty(item) + " difficulty"), { className: "difficulty-tag difficulty-" + difficulty(item).toLowerCase() });
  content.append(difficultyTag);

  const servingBox = element("div");
  servingBox.className = "serving-control";
  const servingLabel = element("span", `Servings: ${servings}`);
  const minus = element("button", "−");
  const plus = element("button", "+");
  minus.type = plus.type = "button";
  minus.setAttribute("aria-label", "Decrease servings");
  plus.setAttribute("aria-label", "Increase servings");
  minus.onclick = () => {
    if (servings <= 1) return;
    servings -= 1;
    update();
  };
  plus.onclick = () => {
    servings += 1;
    update();
  };
  servingBox.append(minus, servingLabel, plus);
  content.append(servingBox);

  const ingredientHeading = element("h3", "Ingredients");
  const ingredientHolder = element("div");
  content.append(ingredientHeading, ingredientHolder);
  function update() {
    servingLabel.textContent = `Servings: ${servings}`;
    ingredientHolder.replaceChildren(renderIngredients(item, servings));
  }
  update();
  list("Method", item.instructions, true);

  const detailActions = element("div");
  detailActions.className = "detail-actions";
  const shoppingButton = element("button", "Add to Shopping List");
  shoppingButton.type = "button";
  shoppingButton.onclick = () => addIngredientsToShopping(item);

  const favButton = element("button", favouriteIds.has(item.id) ? "♥ Favourite" : "♡ Favourite");
  favButton.type = "button";
  favButton.className = "soft";
  favButton.setAttribute("aria-pressed", String(favouriteIds.has(item.id)));
  favButton.onclick = () => {
    if (favouriteIds.has(item.id)) favouriteIds.delete(item.id);
    else favouriteIds.add(item.id);
    saveIds(favouriteKey, favouriteIds);
    favButton.textContent = favouriteIds.has(item.id) ? "♥ Favourite" : "♡ Favourite";
    favButton.setAttribute("aria-pressed", String(favouriteIds.has(item.id)));
    render();
  };

  const printButton = element("button", "Print Recipe");
  printButton.type = "button";
  printButton.className = "soft";
  printButton.onclick = () => window.print();
  detailActions.append(shoppingButton, favButton, printButton);
  content.append(detailActions);

  if (!byId("details").open) byId("details").showModal();
  addRecent(item.id);
}

function addIngredientsToShopping(item) {
  item.ingredients.forEach(ingredient => {
    const id = `${item.id}:${ingredient}`;
    if (!shoppingList.some(entry => entry.id === id)) {
      shoppingList.push({ id, name: ingredient, recipe: item.name, checked: false });
    }
  });
  saveShoppingList();
  renderShoppingList();
  byId("shopping-list").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderShoppingList() {
  const listElement = byId("shopping-list");
  listElement.replaceChildren();
  if (!shoppingList.length) {
    listElement.append(Object.assign(element("li", "Your shopping list is empty."), { className: "empty-state" }));
    return;
  }
  shoppingList.forEach(item => {
    const row = element("li");
    row.className = item.checked ? "shopping-item checked" : "shopping-item";
    const label = element("label");
    const checkbox = element("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.checked;
    checkbox.setAttribute("aria-label", "Mark " + item.name + " purchased");
    checkbox.onchange = () => {
      item.checked = checkbox.checked;
      saveShoppingList();
      renderShoppingList();
    };
    const text = element("span", item.name);
    label.append(checkbox, text);
    const remove = element("button", "×");
    remove.type = "button";
    remove.className = "remove-item";
    remove.setAttribute("aria-label", "Remove " + item.name);
    remove.onclick = () => {
      shoppingList = shoppingList.filter(entry => entry.id !== item.id);
      saveShoppingList();
      renderShoppingList();
    };
    row.append(label, remove);
    listElement.append(row);
  });
}

function addRecent(id) {
  recentIds.delete(id);
  recentIds.add(id);
  const ordered = [...recentIds].reverse();
  recentIds = new Set(ordered);
  saveIds(recentKey, recentIds);
  renderRecent();
}

function renderRecent() {
  const container = byId("recent-recipes");
  container.replaceChildren();
  if (!recentIds.size) {
    container.append(Object.assign(element("p", "Open a recipe to start your history."), { className: "empty-state" }));
    return;
  }
  [...recentIds].slice(0, 6).forEach(id => {
    const item = recipes.find(recipe => recipe.id === id);
    if (!item) return;
    const card = element("article");
    card.className = "recent-card";
    card.append(photo(item), element("h3", item.name));
    const button = element("button", "View");
    button.type = "button";
    button.onclick = () => describe(item);
    card.append(button);
    container.append(card);
  });
}

function renderRecipeOfDay() {
  const date = new Date();
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  const hash = [...key].reduce((total, char) => total + char.charCodeAt(0), 0);
  const item = recipes[hash % recipes.length];
  const container = byId("recipe-of-day");
  container.replaceChildren(
    Object.assign(element("h2", "Recipe of the Day"), { className: "recipe-day-title" }),
    photo(item),
    element("h3", item.name),
    element("p", `${totalTime(item)} min · ${difficulty(item)}`)
  );
  const button = element("button", "View Recipe");
  button.type = "button";
  button.onclick = () => describe(item);
  container.append(button);
}

function formatTimer(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

function updateTimerDisplay() {
  byId("timer-display").textContent = formatTimer(remainingSeconds);
  document.title = timerRunning ? `${formatTimer(remainingSeconds)} · RecipeBook` : "RecipeBook";
}

function stopTimerInterval() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRunning = false;
  byId("timer-pause").disabled = true;
  updateTimerDisplay();
}

function startTimer() {
  if (timerRunning) return;
  if (remainingSeconds <= 0) {
    const minutes = Number(byId("timer-minutes").value) || 0;
    const seconds = Number(byId("timer-seconds").value) || 0;
    remainingSeconds = Math.max(0, minutes * 60 + seconds);
  }
  if (remainingSeconds <= 0) return;
  timerRunning = true;
  byId("timer-pause").disabled = false;
  byId("timer-pause").textContent = "Pause";
  timerInterval = setInterval(() => {
    remainingSeconds -= 1;
    updateTimerDisplay();
    if (remainingSeconds <= 0) {
      stopTimerInterval();
      alert("Cooking timer finished!");
    }
  }, 1000);
}

function pauseTimer() {
  if (!timerRunning) return;
  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;
  byId("timer-pause").textContent = "Resume";
  byId("timer-pause").disabled = false;
  updateTimerDisplay();
}

function resetTimer() {
  stopTimerInterval();
  const minutes = Number(byId("timer-minutes").value) || 0;
  const seconds = Number(byId("timer-seconds").value) || 0;
  remainingSeconds = Math.max(0, minutes * 60 + seconds);
  byId("timer-pause").textContent = "Pause";
  updateTimerDisplay();
}

for (const category of new Set(["All", ...recipes.map(item => item.category)])) {
  const button = element("button", category);
  button.type = "button";
  button.dataset.category = category;
  button.setAttribute("aria-pressed", String(category === "All"));
  button.onclick = () => {
    if (category === "All") selectedCategories.clear();
    else if (selectedCategories.has(category)) selectedCategories.delete(category);
    else selectedCategories.add(category);
    updateCategoryButtons();
    render();
  };
  byId("filters").append(button);
}

byId("recipe-search").addEventListener("input", render);
byId("sort-recipes").addEventListener("change", render);
for (const checkbox of byId("time-filters").querySelectorAll('input[type="checkbox"]')) {
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) selectedTimes.add(checkbox.value);
    else selectedTimes.delete(checkbox.value);
    render();
  });
}

byId("favourites-only").addEventListener("click", event => {
  favouritesOnly = !favouritesOnly;
  event.currentTarget.setAttribute("aria-pressed", String(favouritesOnly));
  event.currentTarget.textContent = favouritesOnly ? "♥ Favourites" : "♡ Favourites";
  render();
});

byId("clear-filters").addEventListener("click", () => {
  byId("recipe-search").value = "";
  byId("sort-recipes").value = "default";
  selectedCategories.clear();
  selectedTimes.clear();
  favouritesOnly = false;
  for (const checkbox of byId("time-filters").querySelectorAll('input[type="checkbox"]')) checkbox.checked = false;
  byId("favourites-only").setAttribute("aria-pressed", "false");
  byId("favourites-only").textContent = "♡ Favourites";
  updateCategoryButtons();
  render();
});

byId("close").onclick = () => byId("details").close();
byId("details").addEventListener("click", event => {
  if (event.target === byId("details")) byId("details").close();
});
byId("open").onclick = () => describe(recipes[0]);

byId("clear-shopping").onclick = () => {
  shoppingList = [];
  saveShoppingList();
  renderShoppingList();
};
byId("clear-recent").onclick = () => {
  recentIds.clear();
  saveIds(recentKey, recentIds);
  renderRecent();
};

byId("timer-start").onclick = startTimer;
byId("timer-pause").onclick = () => timerRunning ? pauseTimer() : startTimer();
byId("timer-reset").onclick = resetTimer;
for (const input of [byId("timer-minutes"), byId("timer-seconds")]) {
  input.addEventListener("change", () => {
    if (!timerRunning) resetTimer();
  });
}

renderShoppingList();
renderRecent();
renderRecipeOfDay();
render();
resetTimer();
