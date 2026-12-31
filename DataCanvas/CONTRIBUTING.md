# Contributing to DataCanvas

DataCanvas is part of the JIT ACM Student Chapter’s 15 Days Dev Challenge 2026. **Your pull request is your submission.**

## Understand the application

Read the [application guide](README.md), run the sample walkthrough and follow a record from CSV text to table and plot. Distinguish missing values from zeros and the number of records from the number of chart groups. Before editing, reproduce the behaviour you are investigating and record the relevant data and environment.

Check [existing issues](https://github.com/jitacm/15-days-dev-web-development/issues) and [pull requests](https://github.com/jitacm/15-days-dev-web-development/pulls), including closed discussions. Search for DataCanvas, the affected files and the observed behaviour. Extend an existing discussion with new evidence when appropriate. Avoid duplicate reports, unnecessary pull requests, unrelated changes and formatting churn.

## Local environment

Fork the [Web Development repository](https://github.com/jitacm/15-days-dev-web-development) and replace YOUR-USERNAME with your account name. Use Git, VS Code, Live Server and a current browser with IndexedDB enabled.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development
cd DataCanvas
code .
```

Right-click index.html in VS Code and select **Open with Live Server**. Use the same browser origin throughout the storage checks. Use a test profile and synthetic data so that replacing or deleting the active file cannot affect personal records.

## Branch creation

Run the following from DataCanvas. Add the upstream remote only when it is absent from the first command’s output. Replace the branch suffix with a brief description of your work.

```bash
git remote -v
git remote add upstream https://github.com/jitacm/15-days-dev-web-development.git
git fetch upstream
git switch -c datacanvas/short-description upstream/main
```

## Architecture and standards

The four HTML documents load deferred scripts in dependency order. Shared utilities support parsing, statistics and storage. The file handler validates before storing a new entry. The controller restores records and calls table and chart functions only on relevant pages. See the [file guide](README.md#project-structure).

- **HTML** — Use semantic headings, native controls, explicit labels and meaningful link text. Preserve table header scopes, status feedback and image alternatives. Keep relative paths consistent on all four pages.
- **CSS** — Use shared tokens and the 8px layout rhythm. Keep general rules in style.css, application shell rules in dashboard.css, table styles in dataset.css and breakpoint adjustments in responsive.css. Preserve intrinsic image proportions.
- **JavaScript** — Use two-space indentation, descriptive function names and plain browser APIs. Avoid hidden global dependencies. Keep parsing and numerical calculations independent of the DOM. Render imported strings using textContent. Retain browser-only processing.
- **CSV** — Keep headers aligned with cells. Use UTF-8 and standard double-quote escaping. Treat blank strings and numeric zero separately. Preserve quoted commas and embedded line endings. Report invalid rows before replacing stored data. Never attach real participant, research or institutional records.
- **Charts** — Verify each group against a hand calculation. Record the input values, valid count, sum and mean. Check zero placement, negative bars, units, category order, skipped rows, group coverage and labels. Keep functional charts data-driven.

## Verification

Run the applicable [manual tests](README.md#manual-tests). State exactly which browsers and checks you used.

### Data accuracy

Use the sample and a small synthetic file. For instance, two records labelled A with measures 2 and 8 average to 5. A blank third measure must leave that mean unchanged. A separate category B containing zero has mean zero. Compare the table and chart with those expectations. Check that invalid imports leave the last valid dataset accessible.

Test an empty file, a header-only file, uneven row widths, quoted fields, escaped quotes and a final row without a line break. Inspect the first, middle and last pages. Confirm that clearing a test dataset survives reload and that cancelling the dialog preserves it.

### Layout and accessibility

Review the pages at 1440, 1280, 1024, 768, 390 and 360 CSS pixels. Check the menu, upload dialog, long filenames, large column headers, controls and horizontal scroll regions. Resize with a chart visible and check that the axis labels stay legible. Compare the display with a real touch device when available.

Navigate with Tab and Shift+Tab. Verify visible focus, keyboard activation, accessible control names, dialog dismissal and table headings. Check that the file picker works independently of dragging. Verify chart labels and the textual missing-cell indicators. Inspect status and error messages with accessibility tools. Record any untested conditions.

## Reproducible issue reports

Name DataCanvas in the title. Include browser version, OS, viewport, zoom, relevant commit, starting dataset and the exact sequence of actions. Provide a minimal synthetic CSV in a fenced code block. Describe expected and actual results, include the calculation where relevant and note how often the problem occurs. Redact personal information. Raise sensitive concerns privately with the event maintainers.

## Commits and pull requests

Review the diff from the DataCanvas directory. Stage new files explicitly by path because patch mode skips untracked files. Replace the example subject with a meaningful description.

```bash
git status --short
git diff -- .
git add -p -- .
git diff --cached
git commit -m "fix(datacanvas): describe the corrected behaviour"
git push -u origin HEAD
```

Use an imperative subject and an appropriate prefix such as fix, feat, docs, refactor or style. Explain non-obvious reasoning in the commit body. Check the open PR list again, then open a pull request from your branch to the main branch of jitacm/15-days-dev-web-development. Review the changed files before submission.

### Description format

```markdown
## DataCanvas — short title

### Context
What did you observe? Link related discussions.

### Changes
Explain how the affected parts work and why the change is appropriate.

### Data and verification
Describe the test input, calculation, browser, viewport and observed results.
Distinguish browser checks from simulations and identify untested behaviour.

### Visual evidence
Include comparable before-and-after screenshots for visual changes.
```

Use matching data, scroll position and viewport in screenshot pairs. Include desktop and phone views when both layouts change. Remove unrelated browser content and private information from all images.

## Responsible AI use and review

Understand every submitted line and independently verify all calculations and claims. Explain substantial AI assistance to reviewers. Check the origin and licensing of reused assets. Never share confidential data, credentials or private submissions with an external tool. Avoid automatic bulk commits and unreviewed output.

Respond to feedback respectfully and explain decisions with reproducible evidence. Push revisions to the same branch, repeat the relevant tests and summarize the results. Credit collaborators, respect privacy and discuss implementation details without personal criticism.
