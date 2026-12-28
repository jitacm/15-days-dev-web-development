# Contributing to RecipeBook

## Introduction

Browse 15 dishes across six meal categories and open a cooking guide for each. Help home cooks compare time and dietary type and follow an ordered method.

## How to contribute

Multiple features, fixes, design improvements, performance changes and documentation updates are welcome. You can also propose ideas beyond this list. Check existing discussions for related work and explain the user need behind your changes.

## Understanding the project structure

- `index.html` defines the controls and the recipe guide.
- `style.css` sets typography, spacing, colors and responsive breakpoints.
- `script.js` handles category rendering and ingredient lists.
- `data.js` supplies local listing objects before the main script runs.
- `assets/` contains the tab icon and local listing illustrations.
- `README.md` explains usage and testing. `CONTRIBUTING.md` covers proposed work and review.

Category buttons rebuild the card grid from recipe objects. The selected object supplies the detail dialog.

## Available contribution opportunities

The suggestions below describe future work. Difficulty is a planning estimate.

| Contribution Title | Description | Expected Outcome | Suggested Files | Difficulty |
| --- | --- | --- | --- | --- |
| Recipe search functionality | Add a search box above the recipe grid. | Find dishes by a partial name regardless of case. | script.js, data.js | Beginner |
| Ingredient-based filtering | Build an ingredient selector from available recipe data. | Match recipes to ingredients already in the kitchen. | script.js, data.js | Beginner |
| Multiple category filtering | Allow combinations of meal types with a reset action. | Display breakfast and snack cards together. | script.js, data.js | Beginner |
| Cooking time filters | Offer time ranges based on prep and cooking minutes. | Find dishes within a chosen preparation window. | script.js, data.js | Beginner |
| Cuisine-based filtering | Create cuisine choices from the recipe collection. | Narrow a collection to a regional cooking style. | script.js, data.js | Beginner |
| Recipe sorting | Add ascending and descending time controls. | Order dishes by total preparation and cooking time. | script.js, data.js | Beginner |
| Favourite recipes | Add a bookmark action to each recipe card. | Keep bookmarked dishes together in a dedicated view. | index.html, script.js | Intermediate |
| LocalStorage persistence | Save browsing preferences under a dedicated key. | Restore selected preferences after reopening the collection. | index.html, script.js | Intermediate |
| Custom recipe creation | Create a recipe editor with repeatable steps. | Accept new dishes with measured ingredients and ordered steps. | index.html, script.js | Intermediate |
| Edit and delete custom recipes | Add management actions to user-created recipes. | Correct or remove personal entries while preserving sample data. | index.html, script.js | Intermediate |
| Shopping list generation | Collect selected ingredients and reconcile matching units. | Combine groceries from several dishes into a checklist. | index.html, script.js | Intermediate |
| Cooking timer | Attach an optional countdown to cooking steps. | Notify the cook when a timed step ends. | index.html, script.js | Intermediate |
| Dynamic serving quantity calculation | Offer a target serving count in the dialog. | Recalculate portions for a different household size. | index.html, script.js | Intermediate |
| Ingredient quantity adjustment | Separate numeric quantities from ingredient names and units. | Scale individual measures without altering original recipe records. | index.html, script.js | Intermediate |
| Recipe rating system | Add an accessible rating control to the detail view. | Collect and display a local score for each dish. | index.html, script.js | Intermediate |
| Recipe sharing | Prepare a plain-text dish summary with a copy action. | Copy a readable recipe summary for friends. | index.html, script.js | Intermediate |
| Printable recipe cards | Create a print layout for an open recipe. | Print ingredients and steps without navigation controls. | index.html, style.css | Beginner |
| Recently viewed recipes | Keep a short ordered list of viewed recipe IDs. | Return to a previously opened dish without searching. | index.html, script.js | Beginner |
| Random recipe suggestions | Draw a suggestion from the filtered collection. | Suggest a dish from the visible category. | index.html, script.js | Beginner |
| Meal planning calendar | Assign recipes to meal slots on a week view. | Arrange selected recipes into a weekly menu. | index.html, script.js | Advanced |
| Recipe comparison | Present selected dishes in a comparison table. | Compare preparation times and servings side by side. | script.js, data.js | Intermediate |
| Multilingual support | Separate translated labels and cooking text from layout. | Read ingredients and directions in another language. | index.html, script.js | Intermediate |
| Dark mode | Define alternate colors for cards and dialogs. | Keep cooking steps readable in dim kitchens. | index.html, style.css | Beginner |
| Image optimization | Simplify SVG paths and measure file sizes. | Reduce bytes transferred while preserving food detail. | assets/images/, data.js | Intermediate |
| Accessibility improvements | Review dialog labeling and focus restoration. | Give screen readers a clear dialog title and serving summary. | index.html, style.css | Beginner |
| Validation feedback | Check recipe times and ingredient arrays when loading the catalog. | Users can identify the exact value that needs attention. | script.js, index.html | Beginner |
| Recovery messages | Handle missing recipe data during rendering. | The recipe guide offers a clear recovery step instead of a blank area. | script.js | Intermediate |
| Rendering performance | Measure repeated updates to the recipe guide and avoid redundant DOM work. | Repeated interactions preserve focus and avoid duplicate content. | script.js | Intermediate |
| Regression scenarios | Document edge cases for category rendering and ingredient lists using fictional examples. | Reviewers can repeat the steps and compare expected results. | README.md | Beginner |
| Refactor presentation | Separate recipe formatting from DOM updates. | The same recipe values display consistently across views. | script.js | Intermediate |
| Small-screen review | Test the recipe guide with long text and narrow screens. | Controls stay visible at 320 pixels and at high zoom. | style.css | Beginner |
| Contributor walkthrough | Trace a recipe from its source to the recipe guide. | New contributors can locate the relevant functions before making edits. | README.md, CONTRIBUTING.md | Beginner |

## Feature development guidelines

Trace the existing workflow before changing category rendering and ingredient lists. Preserve the current behavior for users who do not use your addition. Keep direct browser startup and offline use working.

Each recipe has an id, name, image, description, category, cuisine, foodType, prepTime and cookTime in minutes, servings and arrays of ingredients and instructions.

## UI/UX improvement guidelines

Keep the recipe guide readable with long values and narrow viewports. Use clear action labels, useful empty states and visible feedback. Check that new controls work with touch and a keyboard.

## JavaScript development guidelines

Use native browser APIs, named functions and clear variable names. Build user text with `textContent`. Keep validation separate from rendering. There is no free-text form. The category buttons come from the data. Check that new recipes use unique IDs, nonnegative times, positive servings and nonempty lists. For persistent changes, document the key, validate loaded data and preserve records when reads fail.

## CSS styling guidelines

Extend the variables in `:root` and the existing responsive rules. Test wrapping in the recipe guide at 320, 768 and 1366 pixels. Preserve visible focus and contrast.

## Bug reporting guidelines

Include the browser, viewport, starting state, steps, expected behavior and observed result. Include a fictional recipe example and relevant console messages with private details removed.

## Documentation guidelines

Update [README.md](./README.md) when the workflow or data shape changes. Show how to exercise new controls and describe limitations. Record the source and license of added assets.

## Accessibility improvements

Check heading order, meaningful labels and focus movement around the recipe guide. Read important updates with a screen reader. Avoid communicating errors through color alone.

## Performance optimization

Measure repeated interactions with the recipe guide. Avoid duplicate listeners and unnecessary redraws. Keep local assets compact and verify offline startup.

## Testing requirements

Open `index.html` directly or use VS Code Live Server. Run these regression checks alongside tests for your changes.

- Count 15 cards under All and check each category against its labels.
- Open lemon poha and verify 5 minutes of prep plus 10 minutes of cooking.
- Open a drink with zero cooking time. Check its method and close with Escape.

Repeat with keyboard navigation, a narrow screen and the network disabled. Note any browser-specific limits in the pull request.

## GitHub contribution workflow

Fork [15-days-dev-web-development](https://github.com/jitacm/15-days-dev-web-development) on GitHub. Replace YOUR-USERNAME with your account name.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development/RecipeBook
git switch -c feature/recipebook-search
```

Implement and test your changes. Review the diff and stage the relevant files. For example, a change to the main script can use these commands.

```bash
git status
git diff
git add script.js
git diff --cached
git commit -m "feat: implement recipe search functionality"
git push -u origin feature/recipebook-search
```

Open a pull request from your fork against the original repository. Respond to maintainer feedback and push revisions to the same branch.

## Branch naming guidelines

Use descriptive names such as `feature/recipebook-search` or `docs/recipebook-testing`.

## Commit message guidelines

Describe the change with an action verb. Examples include `feat: implement recipe search functionality` and `docs: clarify recipe testing steps`.

## Pull request guidelines

Mention RecipeBook in the title. Summarize what changed, how it affects the recipe guide and how reviewers can verify it. Link relevant issues and describe compatibility or storage changes.

## Pull request checklist

- [ ] The application opens and runs correctly.
- [ ] Existing functionality remains operational.
- [ ] Changes and edge cases have been tested.
- [ ] The browser console has no errors.
- [ ] The responsive layout is maintained.
- [ ] Code is readable and consistently formatted.
- [ ] Documentation is updated where needed.
- [ ] Screenshots accompany visual changes where useful.
- [ ] No unnecessary files are committed.
- [ ] No sensitive information is included.
- [ ] Related issue is linked in the PR description (for example, `Fixes #<issue-number>`).

## Code quality standards

Follow the surrounding indentation, keep HTML, CSS and JavaScript separate, and explain non-obvious decisions. Avoid global side effects, external dependencies and machine-specific paths.

## Community conduct

Welcome newcomers, credit contributions and discuss code respectfully. Give reproducible examples and constructive feedback, and protect contributors’ privacy.
