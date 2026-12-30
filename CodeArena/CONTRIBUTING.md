# Contributing to CodeArena

CodeArena is part of the JIT ACM 15 Days Dev Challenge 2026 Web Development track. **Your pull request is your submission.**

## Understand the workspace

Read the [README](README.md), run Palette Studio and try the tap counter example. Compare what happens when you edit, run, refresh, save and reload. The editable source, active output document and saved snapshot have different lifetimes.

Search both [issues](https://github.com/jitacm/15-days-dev-web-development/issues) and [pull requests](https://github.com/jitacm/15-days-dev-web-development/pulls) for CodeArena, relevant filenames and the observed behaviour. Check open and closed discussions. Link related work and add relevant evidence to an existing report when it already describes the behaviour.

## Fork and run locally

Fork [jitacm/15-days-dev-web-development](https://github.com/jitacm/15-days-dev-web-development) into your account. Replace YOUR-USERNAME with your GitHub handle.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development
cd CodeArena
code .
```

Install Live Server in VS Code. Open `index.html`, right-click and choose **Open with Live Server**. Keep the same origin when verifying persistence. Use a separate browser profile or origin for tests that overwrite saved data.

## Branches and remotes

From the CodeArena directory, inspect the remotes. Add upstream only when it is absent. Create a branch from the current upstream main branch and use a short, descriptive name such as `codearena/short-description`. Substitute the actual description before creating the branch.

```bash
git remote -v
git remote add upstream https://github.com/jitacm/15-days-dev-web-development.git
git fetch upstream
git switch -c codearena/short-description upstream/main
```

## Architecture and coding standards

### HTML

Keep the application shell in `index.html`. Use native textareas, buttons and dialogs. Give each control a unique accessible name. Preserve the relationships between panel IDs, labels, tab controls and their target editors. Mark decorative SVG icons with empty alternative text. The output iframe must have a descriptive title.

### CSS

Use the shared tokens in `css/variables.css`. Keep shell styles in `style.css`, editing geometry in `editor.css` and breakpoints in `responsive.css`. Preserve matched padding, font and line height between textareas and gutters. Keep horizontal overflow within the appropriate editor. Test keyboard focus and readable contrast at increased browser zoom.

### JavaScript

Use plain browser JavaScript, two-space indentation and descriptive camelCase names. Preserve deferred script order. Shared DOM and dialog helpers live in `utils.js`. The content in `starterCode.js` is plain text until the child document runs it.

Trace initialization and commands through `app.js`. Keep selection math and keyboard handlers in `editor.js`, child document construction in `preview.js`, message validation in `consoleLog.js` and local snapshot validation in `storage.js`. Use native DOM properties for plain text. Keep unrelated projects and generated files out of the diff.

## Preview isolation

Treat the title, editor values and restored snapshots as untrusted data. Review stored source before running it. Never run user JavaScript in the editor window. Keep the iframe sandbox limited to `allow-scripts`. Preserve the opaque origin, restrictive permissions, no-referrer setting and early preview policy. Do not grant same-origin access or insert playground HTML into the parent DOM.

Verify that CSS and JavaScript remain text during document assembly, including strings containing literal closing tags. Keep the policy ahead of user-controlled markup. Review changes to the sandbox, resource loading, storage and document construction explicitly. Never use personal information, credentials or untrusted submissions as test fixtures.

## Verification

### Editor and output

- Open `tests/index.html` with Live Server and confirm that every check passes.
- Run the [manual cases](README.md#manual-tests) relevant to the change. Check each language independently using empty input, trailing newlines, long lines, pasted blocks, backwards selections and scrolling.
- Compare the first visible line number with the corresponding text after scrolling. Verify the other editors retain their scroll position.
- Check the active language, line, column and count before and after indentation. Compare typing with pasting and deleting.
- Use the starter and tap counter to distinguish manual execution from editing. Verify Refresh rebuilds the preview without changing source.
- Save and reload on the same origin. Verify the code returns without automatic execution. Compare cancelling Reset with confirming it.

### Keyboard and accessibility

Navigate using Tab and Shift+Tab. Inside each editor, check Tab indentation, Escape followed by Tab and backwards focus movement. Verify that focus is visible on toolbar buttons, tabs, textareas and dialog actions. Confirm Escape dismisses the reset dialog. Inspect button names, tab pressed states and save feedback using browser accessibility tools.

### Responsive layouts

Check a phone around 360px, tablet around 820px and desktop around 1366px. Resize across 800px and 1024px. Verify that all controls remain reachable, the active editor remains readable, Run reveals the output on compact screens and source survives orientation changes. Check scrolling with the software keyboard open when a touch device is available.

## Reporting an issue

Include CodeArena in the title. Describe the browser and version, OS, viewport, zoom, input method, starting source and save state. Provide numbered reproduction steps, a minimal non-sensitive example, expected result, actual result and frequency. Redact personal information and unrelated browser content. Report sensitive security concerns privately to the event maintainers.

## Commits and pull requests

Review the files before staging. Run these commands from CodeArena. Replace the example subject with an accurate description of your change. Stage new files explicitly by path because patch mode skips untracked files.

```bash
git status --short
git diff -- .
git add -p -- .
git diff --cached
git commit -m "fix(codearena): describe the corrected behaviour"
git push -u origin HEAD
```

Use a concise imperative subject with a prefix such as `fix`, `feat`, `docs`, `refactor` or `style`. Explain non-obvious decisions in the commit body. Check the pull request list again before opening a PR against `jitacm/15-days-dev-web-development` on `main`. Confirm the base and head branches and inspect **Files changed**.

### Pull request template

```markdown
## CodeArena — short title

### Context
Describe the observed behaviour and link related discussions.

### Changes
Explain what changed and why. Identify affected files.

### Verification
List browser versions, viewport sizes, steps, expected and actual results.
State which tests were simulated or could not be performed.

### Preview and storage
Describe any effect on isolation, resource loading or saved data.

### Visual evidence
Attach relevant before-and-after screenshots for interface changes.
```

For visual changes, use the same editor content, viewport and zoom in both screenshots. Include desktop and mobile views when both layouts are affected. Crop out personal details and avoid exposing private code.

## Responsible AI usage and community conduct

Use AI assistance sparingly and explain substantial assistance in the pull request. Read and understand each submitted line, verify behaviour independently and check the origin and licence of reused material. Do not upload secrets or private submissions to external services. Avoid automated bulk commits and duplicate reports.

Discuss code respectfully and give credit for others’ work. Respond to review comments with evidence, push revisions to the same branch and summarize the checks you repeated. Keep discussions constructive and relevant to the project.
