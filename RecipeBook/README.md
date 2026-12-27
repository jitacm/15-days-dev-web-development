# RecipeBook – Digital Recipe Collection

**JIT ACM 15 Days Dev Challenge 2026**  · Web Development

[Run locally](#how-to-run-locally) · [User instructions](#user-instructions) · [Testing](#testing-guidelines) · [Troubleshooting](#troubleshooting) · [Contributing](#contribution-guidelines)

## Project overview

Browse 15 dishes across six meal categories and open a cooking guide for each.

## Problem statement

A list of dish names alone makes it difficult to compare cooking effort or prepare ingredients.

## Project objectives

Help home cooks compare time and dietary type and follow an ordered method.

## Existing features

- Featured lemon poha and category controls
- Recipe cards with dietary information and time
- Details with quantities, servings and ordered steps

## Technology stack

HTML5 provides the structure for the recipe guide. CSS Grid, Flexbox and media queries adapt the layout to small screens. Vanilla JavaScript handles category rendering and ingredient lists. All interactions run locally without persistent storage.

## Concepts covered

Array filtering, DOM lists, dialog controls and responsive grids.

## Project structure

```text
RecipeBook/
├── index.html
├── style.css
├── script.js
├── data.js
├── assets/
│   ├── images/
│   └── favicon.svg
├── README.md
└── CONTRIBUTING.md
```

## File descriptions

- `index.html` defines the controls and the recipe guide.
- `style.css` sets typography, spacing, colors and responsive breakpoints.
- `script.js` handles category rendering and ingredient lists.
- `data.js` supplies local listing objects before the main script runs.
- `assets/` contains the tab icon and local listing illustrations.
- `README.md` explains usage and testing. `CONTRIBUTING.md` covers proposed work and review.

## How to run locally

Open `index.html` in a modern browser, keeping the folder structure intact. Alternatively, open this folder in VS Code and launch `index.html` with Live Server. No dependency installation or backend configuration is required. The application works offline.

### Local setup checklist

1. Open the `RecipeBook` folder in your editor. Keep the `assets` directory next to `index.html`.
2. For direct use, double-click `index.html`. For Live Server, right-click that file in VS Code and select **Open with Live Server** if the extension is installed.
3. Check that the page displays the featured lemon poha and 15 cards under All.
4. For development, open the browser console and reload. Resolve any missing file or script errors before testing your changes.

## Application workflow

Category buttons rebuild the card grid from recipe objects. The selected object supplies the detail dialog.

## Data structure

Each recipe has an id, name, image, description, category, cuisine, foodType, prepTime and cookTime in minutes, servings and arrays of ingredients and instructions.

## User instructions

1. Open the featured dish or scroll to Recipes.
2. Filter by meal type and press View recipe.
3. Read the ingredients and method, then close the dialog. All restores the full grid.

### Worked example · Cook lemon poha

Open **View recipe** in the featured section. The recipe serves two. It takes five minutes to prepare and ten to cook, so its card shows **15 min**. The ingredient list includes thick poha, peanuts, oil, turmeric, lemon and salt. Follow the numbered method in order. Close the dialog to return to the collection.

Try **Beverages** next. Mango lassi has five minutes of preparation and zero cooking time. Its total is five minutes. A value of zero is meaningful for a drink.

### Recipe index

Times below are minutes. Each card shows preparation time plus cooking time. Opening the card reveals both components separately.

| Dish | Category | Cuisine | Food type | Prep | Cook | Serves |
| --- | --- | --- | --- | --- | --- | --- |
| Lemon poha | Breakfast | Indian | Vegetarian | 5 | 10 | 2 |
| Berry pancakes | Breakfast | American | Non-vegetarian | 8 | 12 | 2 |
| Masala toast | Breakfast | Indian | Vegetarian | 5 | 6 | 2 |
| Rajma rice | Lunch | Indian | Vegetarian | 8 | 16 | 2 |
| Pesto pasta | Lunch | Italian | Vegetarian | 5 | 12 | 2 |
| Tuna rolls | Lunch | American | Non-vegetarian | 10 | 0 | 2 |
| Paneer skillet | Dinner | Indian | Vegetarian | 10 | 15 | 2 |
| Egg fried rice | Dinner | Chinese | Non-vegetarian | 8 | 8 | 2 |
| Tomato soup | Dinner | Italian | Vegetarian | 8 | 20 | 2 |
| Corn chaat | Snacks | Indian | Vegetarian | 5 | 4 | 2 |
| Bruschetta | Snacks | Italian | Vegetarian | 8 | 5 | 2 |
| Cardamom kheer | Desserts | Indian | Vegetarian | 5 | 35 | 4 |
| Cocoa parfait | Desserts | French-inspired | Vegetarian | 10 | 0 | 2 |
| Mango lassi | Beverages | Indian | Vegetarian | 5 | 0 | 2 |
| Mint lemonade | Beverages | International | Vegetarian | 6 | 0 | 2 |

### How the catalogue works

1. The browser reads `data.js` before `script.js`. Both files use ordinary deferred scripts so local files can load without a network request.
2. A JavaScript `Set` collects distinct categories. The page adds **All** before the category names.
3. `filter(category)` updates each button's pressed state, empties the card grid and renders matching recipes. It leaves the original array unchanged.
4. `summary(item)` adds numeric preparation and cooking times. `describe(item)` opens the selected recipe in a native dialog.
5. `extraDetails(item)` calls `list()` to render ingredients as bullets and instructions as numbered steps.

### Example record from the collection

```json
{
  "id": 1,
  "image": "assets/images/1.svg",
  "name": "Lemon poha",
  "category": "Breakfast",
  "cuisine": "Indian",
  "prepTime": 5,
  "cookTime": 10,
  "servings": 2,
  "foodType": "Vegetarian",
  "description": "Tender rice flakes with golden peanuts and a bright lemon finish.",
  "ingredients": [
    "2 cups thick poha",
    "2 tbsp peanuts",
    "1 tbsp oil",
    "¼ tsp turmeric",
    "½ lemon",
    "Salt"
  ],
  "instructions": [
    "Rinse the flakes briefly and drain for five minutes.",
    "Toast peanuts in oil until fragrant, then stir in turmeric.",
    "Fold in poha and salt. Cover on low heat for four minutes and finish with lemon juice."
  ]
}
```

The image path is relative to `index.html`. Keep times and servings numeric. Reusing a category with different capitalization creates another filter. The featured headline and image are written directly in HTML, while its button opens `recipes[0]`. When reviewing changes to the first record, check both places together.

## Input validation

There is no free-text form. The category buttons come from the data. Check that new recipes use unique IDs, nonnegative times, positive servings and nonempty lists.

## Current limitations

Recipes are local examples. Category selection resets on reload.

## Future enhancements

Find dishes by a partial name regardless of case. Match recipes to ingredients already in the kitchen. Display breakfast and snack cards together. These are proposed extensions.

## Contribution opportunities

Multiple features, fixes, design improvements, performance changes and documentation updates are welcome. You can also propose ideas beyond this list.

- **Recipe search functionality** — Find dishes by a partial name regardless of case.
- **Ingredient-based filtering** — Match recipes to ingredients already in the kitchen.
- **Multiple category filtering** — Display breakfast and snack cards together.
- **Cooking time filters** — Find dishes within a chosen preparation window.
- **Cuisine-based filtering** — Narrow a collection to a regional cooking style.
- **Recipe sorting** — Order dishes by total preparation and cooking time.
- **Favourite recipes** — Keep bookmarked dishes together in a dedicated view.
- **LocalStorage persistence** — Restore selected preferences after reopening the collection.
- **Custom recipe creation** — Accept new dishes with measured ingredients and ordered steps.
- **Edit and delete custom recipes** — Correct or remove personal entries while preserving sample data.
- **Shopping list generation** — Combine groceries from several dishes into a checklist.
- **Cooking timer** — Notify the cook when a timed step ends.
- **Dynamic serving quantity calculation** — Recalculate portions for a different household size.
- **Ingredient quantity adjustment** — Scale individual measures without altering original recipe records.
- **Recipe rating system** — Collect and display a local score for each dish.
- **Recipe sharing** — Copy a readable recipe summary for friends.
- **Printable recipe cards** — Print ingredients and steps without navigation controls.
- **Recently viewed recipes** — Return to a previously opened dish without searching.
- **Random recipe suggestions** — Suggest a dish from the visible category.
- **Meal planning calendar** — Arrange selected recipes into a weekly menu.
- **Recipe comparison** — Compare preparation times and servings side by side.
- **Multilingual support** — Read ingredients and directions in another language.
- **Dark mode** — Keep cooking steps readable in dim kitchens.
- **Image optimization** — Reduce bytes transferred while preserving food detail.
- **Accessibility improvements** — Give screen readers a clear dialog title and serving summary.
- **Validation feedback** — Users can identify the exact value that needs attention.
- **Recovery messages** — The recipe guide offers a clear recovery step instead of a blank area.
- **Rendering performance** — Repeated interactions preserve focus and avoid duplicate content.
- **Regression scenarios** — Reviewers can repeat the steps and compare expected results.
- **Refactor presentation** — The same recipe values display consistently across views.
- **Small-screen review** — Controls stay visible at 320 pixels and at high zoom.
- **Contributor walkthrough** — New contributors can locate the relevant functions before making edits.

## Testing guidelines

- Count 15 cards under All and check each category against its labels.
- Open lemon poha and verify 5 minutes of prep plus 10 minutes of cooking.
- Open a drink with zero cooking time. Check its method and close with Escape.

Repeat the workflow offline and at mobile, tablet and desktop widths. Check keyboard focus, readable text, local assets and the browser console.
### Quick Testing Checklist

Before submitting a pull request for RecipeBook, verify these basics:

- **All 15 cards load:** Open `index.html` offline and confirm **Lemon poha** appears in the featured section with all **15** recipe cards under **All**.
- **Category filtering & reset:** Click through each meal category (Breakfast, Lunch, Dinner, Snacks, Desserts, Beverages) to confirm the grid updates and **All** restores all 15 cards.
- **Prep + cook totals:** Open **Lemon poha** and verify **5 min** prep + **10 min** cook (**15 min** total), then open a drink with zero cook time like **Mango lassi** (**5 min** total) to confirm `0` cook time displays cleanly.
- **Dialog & Escape key:** Verify **View recipe** opens the native dialog with bulleted ingredients and numbered instructions, and closes with **Escape**.
- **Responsive & console check:** Resize across mobile, tablet, and desktop widths to confirm local SVG assets load and the browser console shows no errors.
## Troubleshooting

| Symptom | What to check |
| --- | --- |
| A recipe seems missing | Select All. A category replaces the previous selection. |
| The page shows the feature but no cards | Check that data.js is beside index.html and that the recipes array contains valid JavaScript. |
| A dish has a missing illustration | Compare the image path and filename, including uppercase and lowercase letters. |
| The instructions appear out of order | Check the order of the instructions array in the source record. |

## Contribution guidelines

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the project workflow, suggested files and review checklist.

### GitHub workflow

1. Fork the [web development repository](https://github.com/jitacm/15-days-dev-web-development) and clone your fork. Replace `YOUR-USERNAME` below.
2. Create a descriptive branch and open the project directory.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development/RecipeBook
git switch -c docs/recipebook-usage-examples
```

3. Make your changes. Run the checks above and review `git diff`. For a documentation update, the following commands stage the README and publish the branch to your fork.

```bash
git add README.md
git diff --cached
git commit -m "docs: clarify RecipeBook usage examples"
git push -u origin docs/recipebook-usage-examples
```

4. Open a pull request against the original repository. Include the reason for the change, the affected files and the checks you ran. Add before-and-after screenshots for visual changes when useful. Respond to review comments on the same branch.

Keep examples fictional and omit credentials, local browser data and unrelated files from commits.

## Acknowledgements and asset attribution

Prepared for the JIT ACM student developer community. All SVG artwork in this folder is original project artwork. No external image or font service is required.
