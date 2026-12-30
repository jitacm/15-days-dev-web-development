# CodeArena – Interactive Frontend Code Playground

**JIT ACM 15 Days Dev Challenge 2026 · Web Development**

CodeArena brings three plain-text editors and their rendered output into a single browser window. The bundled Palette Studio example runs immediately on a fresh visit. A saved playground opens for review before execution.

## Table of contents

- [Overview and objectives](#overview-and-objectives)
- [Functionality](#functionality)
- [Browser requirements and installation](#browser-requirements-and-installation)
- [User guide](#user-guide)
- [Example coding workflow](#example-coding-workflow)
- [Technology and architecture](#technology-and-architecture)
- [Editor and DOM workflow](#editor-and-dom-workflow)
- [Preview generation and isolation](#preview-generation-and-isolation)
- [Local storage](#local-storage)
- [Project structure](#project-structure)
- [Design system](#design-system)
- [Manual tests](#manual-tests)
- [Troubleshooting](#troubleshooting)
- [GitHub workflow](#github-workflow)
- [Acknowledgements](#acknowledgements)
- [MIT License](#mit-license)

## Overview and objectives

A student experimenting with a button needs to see how markup, styling and event handling work together. Separate windows make it easy to edit a file, forget to reload the right page and mistake an old result for a new one.

CodeArena keeps those inputs visible together on desktop and switches between them on small screens. The user decides when to run the code. This makes it possible to finish related edits across several files before inspecting their combined result. A local snapshot can preserve the source between sessions.

## Functionality

- Write HTML body markup, CSS rules and JavaScript in independently scrollable editors. Each has a coloured file heading, independently switchable line numbers and a visible focus state.
- Insert two-space indentation with Tab. Inspect the active language, line, column and character count in the status bar.
- Run the three sources in a sandboxed output frame. Refresh reruns the current editors and recreates the output state.
- Rename and save a playground in the current browser. Reload the page to restore the saved source.
- Reset the working copy to Palette Studio through a confirmation dialog. Use the information button for the keyboard and storage guide.

## Browser requirements and installation

Use a recent Chrome, Edge, Firefox or Safari with JavaScript, iframe sandboxing, srcdoc, native dialogs, CSS Grid and LocalStorage. Site storage permission is needed to persist code. The app has no package installation, compilation, backend or API credentials.

For a local working copy, fork the [Web Development repository](https://github.com/jitacm/15-days-dev-web-development). Install Git, VS Code and the Live Server extension. Substitute your GitHub username for YOUR-USERNAME.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development
cd CodeArena
code .
```

In VS Code Explorer, right-click `index.html` and choose **Open with Live Server**. Alternatively open that file and click **Go Live** in the status bar. Use the same URL origin on later visits to reach the same saved copy. The static files can also open directly in a browser, though storage behaviour for file URLs varies.

## User guide

1. Click the title, enter up to 64 characters and leave the field. A blank title becomes **Untitled playground**.
2. In **index.html**, write the contents of the body. The playground supplies the document shell. Omit references to the other two editor files.
3. In **style.css**, enter CSS rules without a style wrapper.
4. In **script.js**, write plain JavaScript without a script wrapper. The HTML is in the child document before this code runs.
5. Press **Run**. On desktop, inspect the lower pane. On mobile or tablet, the Output tab opens automatically. Switching tabs alone preserves the current preview.
6. Interact with the rendered component. Press **Refresh** in the output toolbar to execute the latest editor values again. This restarts the component and leaves the source untouched.
7. Press **Save** to replace the local snapshot with all three text values and the title. Save does not run code. Confirm **Saved locally** before leaving.
8. Reload the page. Review the restored source, then press Run. Edits made since the last successful save are discarded by a reload.
9. Press **Reset** to inspect the confirmation. Cancel or Escape leaves the workspace intact. Confirming replaces the working copy with the starter and runs it. Save again only if you want that version stored.

### Keyboard controls

Tab inside an editor inserts two spaces or indents selected lines. Press Escape followed by Tab to move focus forward. Shift+Tab moves backwards. Use the mouse or keyboard to select text. Status values describe the active editor, even when the output is visible.

## Example coding workflow

Try the bundled Palette Studio example. Click **Shuffle** in the output to cycle through Coastal dusk, Berry punch and Forest walk. Each palette contains five hexadecimal colour values.

To see how the three editors interact, replace their contents with these snippets.

**index.html**

```html
<button id="tap">Count taps</button>
<output id="total">0</output>
```

**style.css**

```css
body { font: 18px system-ui; padding: 24px; }
button { padding: 12px; background: navy; color: white; }
```

**script.js**

```js
const total = document.querySelector('#total');
document.querySelector('#tap').onclick = () => {
  total.textContent = Number(total.textContent) + 1;
};
```

Press Run, then click Count taps twice. The displayed value becomes 2. Change the CSS background to teal. The old output remains until Run or Refresh. After running, the button is teal and the count starts at zero again. Saving preserves the source, not the clicks.

## Technology and architecture

| Technology | Responsibility |
| --- | --- |
| HTML5 | Textareas, labels, controls, native dialog and iframe |
| CSS3 | Grid layout, flex containers, shared typography and narrow-screen panel visibility |
| Vanilla JavaScript ES6+ | DOM events, selection, editing, preview composition and storage |
| Native DOM APIs | Element lookup, text assignment, range replacement and class toggling |
| Sandboxed iframe | Independent output document for markup, styles and JavaScript |
| LocalStorage | One JSON snapshot per browser profile and origin |

Deferred scripts run in document order. Utilities and starter data load first. Storage, editor and preview functions become available before the application controller initializes. The textareas hold the current source. The controller takes a fresh snapshot for Run and Save, so preview state and saved state can differ from the editing buffer.

## Editor and DOM workflow

### Initialization and changes

The controller binds each language ID to its own textarea and line gutter. The returned writer sets the starting value, moves the caret to the beginning and resets both scroll axes. The controller restores a valid stored object or loads the bundled example. Edits update the active panel, line numbers, status and unsaved indicator without executing the text.

### Synchronized line numbers

Each editor counts logical lines by splitting its value on newline characters. An empty field has line 1 and a final newline produces an additional empty line. The editor rebuilds number text only when the line count changes. The number column and textarea share the same font, vertical padding and line height. Wrapping is disabled. A scroll handler translates only that editor’s number list by the negative vertical scroll offset. Horizontal scrolling leaves the gutter stationary.

### Keyboard and selection handling

The keydown listener intercepts unmodified Tab outside input composition and uses `setRangeText` to preserve the surrounding text. It dispatches an input event so indentation follows the same update path as typing. Escape releases the next Tab for native focus navigation.

The moving end of a selection is the selection start for a backwards selection and the selection end otherwise. The prefix before that offset determines the one-based line and column. Characters and columns use UTF-16 code units, matching native textarea selection offsets. A multi-unit emoji may therefore count as more than one character.

## Preview generation and isolation

Run and Refresh pass a plain snapshot to `renderPreview`. The renderer checks for the exact sandbox attribute before assigning a fresh document to `iframe.srcdoc`. The child document begins with a fixed Content Security Policy, adds the supplied CSS to a style element, parses the HTML body fragment and then inserts a script element containing the JavaScript. CSS and JavaScript are serialized as string literals with less-than characters escaped, so literal closing tags in those strings do not prematurely terminate the wrapper scripts.

The parent treats source as text and assigns the playground title through an input value. It never evaluates editor text as parent code. The output iframe uses `sandbox="allow-scripts"` without the same-origin permission. Its opaque origin separates it from the editor DOM and parent LocalStorage. The sandbox also withholds popup, form submission and top-level navigation permissions. A permissions policy denies camera, microphone, location, clipboard, fullscreen, payment and USB access where supported.

| Preview policy | Effect |
| --- | --- |
| `default-src 'none'` | Deny resources unless explicitly permitted |
| `style-src 'unsafe-inline'` | Allow locally supplied CSS inside the preview |
| `script-src 'unsafe-inline'` | Allow the preview scripts and inline handlers within the frame |
| `img-src data:` | Allow embedded image data |
| `connect-src 'none'` | Block script connections such as fetch and WebSocket |
| `frame-src 'none'`, `worker-src 'none'`, `object-src 'none'` | Deny nested frames, workers and embedded objects |
| `base-uri 'none'`, `form-action 'none'` | Reject base URL changes and form submissions |

**Isolation limits.** Only run code you understand. Inline code can freely change its own preview, navigate its own frame or consume excessive CPU and memory. A long loop may stall the tab. The policy limits common network requests but cannot guarantee a completely offline execution environment. Browser support and hosting policies can affect behaviour. Do not paste credentials, sensitive data or untrusted submissions. A sandbox is not a resource-limited execution service.

Technical references — [MDN iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) and [MDN Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy).

## Local storage

The parent stores a JSON string under `codearena.playground.v1`. A valid snapshot of the example above is shown below.

```json
{
  "title": "Tap counter",
  "html": "<button id=\"tap\">Count taps</button>\n<output id=\"total\">0</output>",
  "css": "body { font: 18px system-ui; padding: 24px; }\nbutton { padding: 12px; background: navy; color: white; }",
  "js": "const total = document.querySelector('#total');\ndocument.querySelector('#tap').onclick = () => {\n  total.textContent = Number(total.textContent) + 1;\n};"
}
```

Empty source fields are valid. For example, a markup-only document can be saved as follows.

```json
{"title":"Greeting","html":"<h1>Hello</h1>","css":"","js":""}
```

The loader checks that all four values are strings and the title is nonblank and within its length limit. Invalid data or inaccessible storage produces a warning and opens the starter. It does not automatically overwrite the previous entry. If saving fails, the editors retain their contents. Storage is local, unencrypted and shared with other scripts at the same origin. Clearing site data removes it.

## Project structure

```text
CodeArena/
├── index.html
├── README.md
├── CONTRIBUTING.md
├── assets/
│   ├── logo.svg
│   ├── favicon.svg
│   └── icons/
│       ├── css.svg
│       ├── edit.svg
│       ├── html.svg
│       ├── info.svg
│       ├── js.svg
│       ├── output.svg
│       ├── play.svg
│       ├── refresh.svg
│       ├── reset.svg
│       └── save.svg
├── css/
│   ├── variables.css
│   ├── style.css
│   ├── editor.css
│   └── responsive.css
└── js/
    ├── app.js
    ├── editor.js
    ├── preview.js
    ├── storage.js
    ├── starterCode.js
    └── utils.js
```

| File | Role |
| --- | --- |
| index.html | Shell, toolbar, three editors, output frame, status and dialogs |
| README.md | Setup, usage, architecture and expected results |
| CONTRIBUTING.md | Development, testing and review conventions |
| logo.svg and favicon.svg | Application mark and browser tab icon |
| html.svg, css.svg and js.svg | Language-specific panel symbols |
| edit.svg and info.svg | Title editing cue and information control |
| output.svg and refresh.svg | Preview heading and refresh action |
| play.svg, reset.svg and save.svg | Run, Reset and Save icons |
| variables.css | Colour tokens, fonts, spacing and shared line height |
| style.css | Toolbar, buttons, footer and dialog layout |
| editor.css | Panels, textareas, gutters, focus styling and preview |
| responsive.css | Single-panel mode, compact controls and mobile typography |
| app.js | Startup, status changes, active language, tabs and commands |
| editor.js | Cursor metrics, number rendering, scrolling and Tab indentation |
| preview.js | Policy, source serialization, child document and sandbox check |
| storage.js | Storage key, validation, reads and writes |
| starterCode.js | Original Palette Studio source strings |
| utils.js | Shared DOM lookup, language names and dialog handling |

## Design system

| Role | Value |
| --- | --- |
| Background / editor | `#0D1117` / `#111827` |
| Navigation / borders | `#161B22` / `#30363D` |
| Focus / Run | `#3B82F6` / `#22C55E` |
| HTML / CSS / JavaScript | `#F97316` / `#38BDF8` / `#FACC15` |
| Text / muted text | `#E6EDF3` / `#8B949E` |

Desktop uses three equal editor columns above the preview. Code is 14px monospace on a 23px line. At 1024px and below, the four panel controls switch between full-width views and editor text becomes 16px on a 25px line. The toolbar occupies two rows at 800px and below. Controls use a system sans-serif stack.

## Manual tests

| Action | Expected result |
| --- | --- |
| Visit a fresh origin | Palette Studio loads with five colour swatches |
| Click Shuffle three times | Berry punch, Forest walk, then Coastal dusk |
| Focus each editor | Its accent line, language and counts become active |
| Clear an editor and type a newline | Gutter displays lines 1 and 2 |
| Hide HTML line numbers | HTML gutter disappears and its editor expands; CSS and JavaScript gutters remain visible |
| Hide CSS and JavaScript line numbers | Each gutter toggles independently without affecting the other editors |
| Show line numbers again | Gutter returns and line numbers remain synchronized while scrolling |
| Scroll a long file horizontally and vertically | Gutter follows vertical movement only and other panes stay put |
| Put the caret after B in two lines containing A then B | Line 2, column 2 and three characters including the newline |
| Press Tab at the caret | Two spaces appear and the column advances by two |
| Select two lines and press Tab | Both lines gain two leading spaces |
| Press Escape then Tab | Focus moves out of the textarea |
| Edit markup without pressing Run | Previously rendered output stays intact |
| Run the tap counter and click twice | The preview shows 2 |
| Press Refresh | Counter returns to 0 and source stays unchanged |
| Rename, save and reload | Title and all editors return. Run is required for restored code |
| Enter markup-like text as the title | Title remains plain input text |
| Cancel Reset | Source, title and preview remain intact |
| Confirm Reset and reload without saving | Starter appears first, then the last saved copy returns on reload |
| Save with site storage blocked | Warning appears and code stays editable |
| Inspect the preview frame in browser tools | Sandbox contains only allow-scripts and the preview policy precedes user markup |
| Switch panels at 390px and 820px | One panel appears at a time and editor contents persist |
| Resize to 1366px | Three independent editor panels appear above Output |

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Old output remains | Use Run or Refresh after editing. Save only stores the source. |
| Output is blank | Check the HTML fragment, selector spelling and browser developer tools for child-script errors. |
| A linked image or font is absent | The preview restricts remote resources. Use system fonts and embedded image data. |
| A previous save is unavailable | Compare browser profile, protocol, hostname and port with the original session. |
| Tab stays inside the editor | Press Escape followed by Tab, or Shift+Tab to move backwards. |
| An editor appears alone | Below the desktop breakpoint, use the panel controls above the editor. |
| A script stalls the tab | Close the tab and reopen the playground. Inspect saved code before pressing Run. |

## GitHub workflow

Read [CONTRIBUTING.md](CONTRIBUTING.md), check existing discussions, create a branch in your fork, test the editor and submit a pull request to the Web Development repository. Describe the observed behaviour and the checks you performed. **Your pull request is your submission.**

## Acknowledgements

Created for the JIT ACM Student Chapter’s 15 Days Dev Challenge 2026. CodeArena uses native browser technologies, original local SVG artwork and the Palette Studio example. Thanks to the students and reviewers who test the playground across devices.

## MIT License

Copyright (c) 2026 CodeArena contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
