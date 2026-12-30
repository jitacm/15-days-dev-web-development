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

- Featured lemon poha recipe and responsive navigation
- Recipe cards with dietary information and cooking time
- Case-insensitive recipe name and ingredient search
- Multiple category selection and combined filtering
- Cooking-time sorting: fastest first and longest first
- Clear filters to reset search, categories and sorting
- Live recipe result count and no-results feedback
- Recipe details with ingredients, servings and ordered instructions
- Responsive footer with project information and useful links
- Keyboard-accessible controls and recipe details dialog
- Offline support without backend or dependency installation

## Technology stack

HTML5 provides the structure for the recipe collection, search controls, category filters and recipe guide. CSS Grid, Flexbox and media queries create a responsive layout for mobile, tablet and desktop screens. Vanilla JavaScript handles recipe search, ingredient matching, multiple category selection, cooking-time sorting, result updates and recipe details. All interactions use local project files and work offline without a backend or external dependencies.

## Concepts covered

JavaScript arrays and Sets, case-insensitive string matching, combined filtering, sorting, DOM manipulation, event handling, accessible status updates, native HTML dialogs, CSS Grid, Flexbox and responsive web design.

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

- `index.html` defines the page structure, navigation, search controls, category filters, recipe details dialog and footer.
- `style.css` manages typography, colors, spacing, recipe cards, responsive layouts and footer styling.
- `script.js` handles recipe search, ingredient matching, multiple category filtering, sorting, result messages and recipe details.
- `data.js` supplies the local recipe objects used by the application.
- `assets/` contains the favicon and local recipe illustrations.
- `README.md` explains project features, usage and testing.
- `CONTRIBUTING.md` describes contribution opportunities and the review workflow.

## How to run locally

Open `index.html` in a modern browser, keeping the folder structure intact. Alternatively, open this folder in VS Code and launch `index.html` with Live Server. No dependency installation or backend configuration is required. The application works offline.

### Local setup checklist

1. Open the `RecipeBook` folder in your editor. Keep the `assets` directory next to `index.html`.
2. For direct use, double-click `index.html`. For Live Server, right-click that file in VS Code and select **Open with Live Server** if the extension is installed.
3. Check that the page displays the featured lemon poha, search controls, category filters and 15 recipe cards under All.
4. For development, open the browser console and reload. Resolve any missing file or script errors before testing your changes.

## Application workflow

1. The browser loads recipe data from `data.js`.
2. Category buttons allow users to select one or multiple categories.
3. The search field matches recipe names and ingredients without case sensitivity.
4. Search and category selections work together to narrow the results.
5. The sorting control arranges recipes by total preparation and cooking time.
6. The result status displays the number of matching recipes or a no-results message.
7. Clear filters resets the search, category selections and sorting order.
8. Selecting View recipe opens a dialog with the recipe description, ingredients and instructions.
9. The Close button or Escape key closes the recipe dialog.

## Data structure

Each recipe has an id, name, image, description, category, cuisine, foodType, prepTime and cookTime in minutes, servings and arrays of ingredients and instructions.

## User instructions

1. Open the featured recipe or scroll to Explore Recipes.
2. Enter a recipe name or ingredient in the search field.
3. Select one or more categories to filter recipes.
4. Use search and category filters together to narrow the results.
5. Choose Fastest first or Longest first to sort recipes by total cooking time.
6. Check the result count and read the message if no recipes match.
7. Select Clear filters to reset all search, category and sorting controls.
8. Press View recipe to read ingredients, servings and cooking instructions.
9. Close the recipe dialog using the Close button or Escape key.
10. Use the footer links to navigate to other sections or visit the project-related links.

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

1. The browser loads `data.js` before `script.js`, making the recipe collection available to the application.
2. A JavaScript `Set` stores the selected categories and prevents duplicate selections.
3. The search function checks recipe names and ingredient lists using case-insensitive matching.
4. The filtering function combines the selected categories and search query to find matching recipes.
5. The sorting function orders the filtered results by total preparation and cooking time.
6. The rendering function updates recipe cards, category button states and result messages.
7. If no recipes match, the application displays a helpful empty state.
8. Selecting a recipe opens its details in a native HTML dialog.
9. The Clear filters control resets the search field, category selections and sorting order.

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

- Recipes are provided as local sample data.
- Search, category selections and sorting are not saved after reloading the page.
- The application does not currently support adding or editing recipes.
- Contact and social links direct users to external project-related pages.

## Future enhancements

- Favourite recipes and saved collections
- LocalStorage persistence for user preferences
- Custom recipe creation, editing and deletion
- Shopping list generation
- Cooking timer with notifications
- Dynamic serving quantity calculation
- Ingredient quantity adjustment
- Recipe rating and sharing
- Printable recipe cards
- Recently viewed recipes
- Random recipe suggestions
- Meal planning calendar
- Recipe comparison
- Multilingual support
- Dark mode
- Image optimization

## Contribution opportunities

Multiple features, fixes, design improvements, performance changes and documentation updates are welcome. You can also propose ideas beyond this list.

- **Cooking time filters** — Find dishes within a chosen preparation window.
- **Cuisine-based filtering** — Narrow a collection to a regional cooking style.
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
- **Validation feedback** — Users can identify the exact value that needs attention.
- **Recovery messages** — The recipe guide offers a clear recovery step instead of a blank area.
- **Rendering performance** — Repeated interactions preserve focus and avoid duplicate content.
- **Regression scenarios** — Reviewers can repeat the steps and compare expected results.
- **Refactor presentation** — The same recipe values display consistently across views.
- **Small-screen review** — Controls stay visible at 320 pixels and at high zoom.
- **Contributor walkthrough** — New contributors can locate the relevant functions before making edits.

## Testing guidelines

- Check that All displays 15 recipe cards and category selections show the correct recipes.
- Search using a partial recipe name with different letter cases.
- Search using an ingredient, such as lemon or peanuts.
- Select multiple categories and verify that both are applied.
- Combine a search query with category selections.
- Check that Fastest first and Longest first sort recipes by total cooking time.
- Use Clear filters and verify that all controls reset.
- Search for a term with no matching recipes and check the empty-state message.
- Open lemon poha and verify 5 minutes of preparation and 10 minutes of cooking.
- Open mango lassi and verify zero cooking time. Close the dialog with Escape.
- Check the navigation links and footer links.
- Repeat the workflow using direct browser startup without Live Server.
- Test at 320 px, 768 px and 1366 px viewport widths.
- Check keyboard navigation, visible focus and the browser console.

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
