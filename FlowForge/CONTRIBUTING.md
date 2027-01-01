# Contributing to FlowForge

FlowForge is part of the JIT ACM 15 Days Dev Challenge 2026 Web Development track. **Your pull request is your submission.**

## Understand the editor

Read the [README](README.md) and run the application before changing it. Try the library checkout sample, move a shape after scrolling, change a label and compare the current workspace with the snapshot that returns after a refresh. Use a separate browser profile for destructive tests.

Search [issues](https://github.com/jitacm/15-days-dev-web-development/issues) and [pull requests](https://github.com/jitacm/15-days-dev-web-development/pulls) for FlowForge, relevant filenames and the behaviour you observed. Check closed discussions as well. Add new evidence to an existing discussion when it describes the same behaviour.

## Fork, clone and branch

Fork [jitacm/15-days-dev-web-development](https://github.com/jitacm/15-days-dev-web-development) on GitHub. Replace YOUR-USERNAME with your account name.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development
cd FlowForge
code .
```

From the FlowForge directory, create a branch from the current upstream main branch. Add the upstream remote only if it is absent from `git remote -v`. Replace the sample branch name with a short description of your work.

```bash
git remote -v
git remote add upstream https://github.com/jitacm/15-days-dev-web-development.git
git fetch upstream
git switch -c flowforge/short-description upstream/main
```

Install Live Server in VS Code, right-click `index.html` and select **Open with Live Server**. Keep the host and port consistent during persistence tests.

## Architecture and conventions

- **HTML** — Keep the editor shell in `index.html`. Use native buttons and labelled inputs. Keep IDs unique and synchronize control names, expanded states and panel visibility.
- **CSS** — Use the tokens in `variables.css`. Keep shell styles in `style.css`, board and node rules in `workspace.css` and breakpoint rules in `responsive.css`. Preserve visible focus, text contrast and stable element dimensions during movement.
- **JavaScript** — Use ES modules, two-space indentation, descriptive camelCase names and explicit relative imports with file extensions. Use `const` for stable bindings and `let` for reassignment. Insert user labels through `textContent`.
- **State** — Trace editor actions through `app.js`. Shape geometry and SVG generation belong to `elements.js`, pointer state to `workspace.js` and field binding to `properties.js`. Keep snapshot validation in `storage.js` and shared helpers in `utils.js`. Preserve valid saved diagrams and keep browser objects out of serialized data.
- **Assets** — Keep SVGs local and document the origin and licence of material you submit. Keep the project runnable as static files with no build step.

## Verify behaviour

### Pointer interaction

Use the same shape at the centre and corners of the board. Grab it from different points and verify that the pointer offset stays constant. Scroll horizontally and vertically and repeat the drag. Compare the inspector coordinates to the bounds in the README. Release outside the shape and verify that dragging ends. On a touch device, compare a swipe over blank space with a drag beginning on a shape. Record the input methods actually tested.

### Responsive layout

Check narrow portrait screens around 320px and 390px, a tablet around 768px and a desktop around 1280px. Resize across 780px and 1020px with a selection active. Verify the diagram name, status, panel toggles, colour input and destructive actions remain reachable. Scroll the inspector on a short screen. Confirm that changing viewport size does not alter saved coordinates.

### Accessibility

Use Tab and Shift+Tab to inspect focus order. Activate buttons with Enter and Space. Verify that Escape cancels dialogs and dismisses compact panels. Check input names in the accessibility tree, selection states, status text and focus visibility at increased browser zoom. Confirm labels remain legible with both light and dark fills. Report any checks you could not perform.

### Storage and regression checks

Run the relevant [manual tests](README.md#manual-tests) and report the observed results. Save a named diagram, reload the same origin and compare labels, colours, coordinates and counts. Check that cancelling a destructive action preserves the current work. Test blocked storage only in a disposable browser profile. Protect any existing saved diagram before testing.

## Report reproducible issues

Use a title that names FlowForge and the observed behaviour. Include the commit or branch, browser version, operating system, viewport size, zoom and input device. State the starting diagram, selection and scroll position. Give numbered reproduction steps, expected behaviour, actual behaviour and how often it occurs. Use fictional labels and redact personal information from logs and images.

## Commit and submit

Inspect your changes from the FlowForge directory. Stage the intended files and inspect the staged diff. Replace the example commit subject with a description of what changed.

```bash
git status --short
git diff -- .
git add -p -- .
git diff --cached
git commit -m "fix(flowforge): describe the corrected behaviour"
git push -u origin HEAD
```

Use `git add` with explicit paths for new files because patch mode skips untracked files. Use a short imperative subject with an appropriate prefix such as `fix`, `feat`, `docs`, `style` or `refactor`. Keep editor settings, generated archives and unrelated projects out of the diff.

On GitHub, open a pull request from your branch to `jitacm/15-days-dev-web-development` on `main`. Check the **Files changed** tab and include FlowForge in the title. In the description, explain the observed problem, your reasoning, changed behaviour, verification steps, test results and remaining uncertainty. Link any related issue. For visual changes attach before-and-after screenshots at comparable viewport sizes, using fictional content. Include phone and desktop views when both layouts change.

## Responsible AI usage

Use AI assistance sparingly. Read and understand every change before committing it. Independently reproduce claims, check licences and test the result yourself. Describe substantial assistance in the PR so reviewers understand your process. Never upload secrets, personal data or private code to external tools. Avoid automated bulk commits, repeated PRs and unverified issue reports.

## Review and community conduct

Respond to review comments with evidence and explain tradeoffs respectfully. Push review revisions to the same branch, rerun affected checks and summarize the results in the discussion. Keep conversations relevant and welcoming. Credit other people’s work, respect privacy and raise sensitive concerns privately with event mentors.
