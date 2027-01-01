# FlowForge – Visual Workflow Builder

**JIT ACM 15 Days Dev Challenge 2026 · Web Development · Intermediate**

FlowForge is a browser-based workspace for sketching a process with labelled shapes. The editor opens directly on a dotted canvas, with a component library and a properties inspector. All drawing and storage happen in the browser.

## Table of contents

- [Overview and problem statement](#overview-and-problem-statement)
- [Objectives and functionality](#objectives-and-functionality)
- [Installation](#installation)
- [User guide](#user-guide)
- [Example workflow](#example-workflow)
- [Technology and architecture](#technology-and-architecture)
- [Directory and file responsibilities](#directory-and-file-responsibilities)
- [Diagram data](#diagram-data)
- [Pointer handling and coordinates](#pointer-handling-and-coordinates)
- [Rendering lifecycle](#rendering-lifecycle)
- [Local storage](#local-storage)
- [Design system](#design-system)
- [Automated tests](#automated-tests)
- [Manual tests](#manual-tests)
- [Troubleshooting](#troubleshooting)
- [Git and GitHub workflow](#git-and-github-workflow)
- [Acknowledgements](#acknowledgements)

## Overview and problem statement

A college library has to explain what happens when a student asks for a book. The main steps are straightforward, but the outcome depends on availability. In a paragraph, the two outcomes can be hard to compare. When the procedure changes, redrawing a paper sketch takes time.

FlowForge lets a student arrange steps on a shared visual surface, place alternatives beside a decision and distinguish outcomes with labels and colour. A diagram can describe a manual procedure or the logic of an algorithm. Its meaning comes from the positions, types and text of the elements.

## Objectives and functionality

- Start a blank diagram, rename it or load the library checkout example.
- Represent actions with process rectangles, conditions with diamonds, boundaries with rounded terminals and notes with text blocks.
- Select an element, drag it within the canvas, inspect its coordinates, edit its label or fill and delete it.
- Connect shapes with arrows that follow them. Label an arrow, reverse it or delete it.
- Track the element count, current selection, canvas size and save state. Clear the canvas through a confirmation dialog.
- Save a snapshot locally and restore it by reopening the same site in the same browser profile.

## Installation

Use a modern browser with ES modules, Pointer Events, native dialogs and LocalStorage. Install Git, VS Code and its Live Server extension. Fork the [Web Development repository](https://github.com/jitacm/15-days-dev-web-development) and replace YOUR-USERNAME with your GitHub account name.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-web-development.git
cd 15-days-dev-web-development
cd FlowForge
code .
```

In VS Code, right-click `index.html` in Explorer and choose **Open with Live Server**. Alternatively, open that file and click **Go Live** in the status bar. Keep the same host and port when returning to a saved diagram. ES modules load over HTTP. No package installation, build step, account or API key is required by the app.

## User guide

1. Click the title in the top bar and enter a diagram name. A blank title becomes **Untitled diagram** when the field loses focus.
2. Open **Shapes** if the library is closed. Click or tap a tile to place its shape near the centre of the visible canvas.
3. Press a shape and drag from the point you grabbed. On a touchscreen, swipe on the blank canvas to scroll instead.
4. Select a shape and open **Properties**. Change its label or choose a background colour. The inspector displays the upper-left X and Y coordinates in pixels.
5. Click blank canvas to deselect. To remove an element, select it and use **Delete component**.
6. To show what follows a shape, select it and choose **Connect to another shape**, then pick the target. With a keyboard, press Tab to reach the target and Enter to pick it. Escape, **Cancel** or a click on blank canvas stops without connecting.
7. Select an arrow, or its entry under **Connections**, to add a label such as “Yes”, reverse it or delete it. Deleting a shape also deletes its arrows.
8. Press **Save** and check for **Saved locally**. Refresh to reopen that snapshot.
9. **Clear** removes the elements and connections after confirmation and retains the name. **New** opens an untitled diagram. **Load sample** opens an example with seven elements and five connections. New and sample ask before discarding edits. The previous local snapshot remains until you save again.

Use the information button for a quick guide. On compact screens, close a drawer with its close button, the shaded backdrop or Escape.

## Example workflow

Create a diagram called **Lab handover**. Arrange a Start / End block labelled “Start”, a Process called “Check equipment” and a Decision called “All present?” in a column. Put “Yes · Sign log” underneath and “No · Report item” to the right as two processes. Place a text annotation “Lab A” above the column. Connect Start to “Check equipment”, that step to “All present?”, and the decision to both outcomes. Give the reporting step a distinct fill and save. The footer should show six elements and four connections. Reload and check both outcomes.

## Technology and architecture

| Technology | Role |
| --- | --- |
| HTML5 | Buttons, inputs, panels, status output and modal dialogs |
| CSS3 | Design tokens, grid, flex layouts, the dotted canvas and responsive drawers |
| Vanilla JavaScript modules | Diagram state, validation, event handling and DOM updates |
| SVG | Locally drawn branding, icons and scalable shape geometry |
| Pointer Events | Mouse, pen and touch dragging with pointer capture |
| LocalStorage | One serialized diagram per site origin in the browser profile |

The application controller owns the diagram and selected object. The workspace keeps a map from element IDs to buttons and reports movement back to the controller. Properties inputs report field changes. The storage module receives only the serializable model. DOM nodes, active gestures and open drawers stay in memory.

## Directory and file responsibilities

```text
FlowForge/
├── index.html
├── README.md
├── CONTRIBUTING.md
├── assets/
│   ├── logo.svg
│   ├── favicon.svg
│   └── icons/
│       ├── close.svg
│       ├── connect.svg
│       ├── cursor.svg
│       ├── edit.svg
│       ├── info.svg
│       ├── panel.svg
│       ├── plus.svg
│       ├── sample.svg
│       ├── save.svg
│       └── trash.svg
├── css/
│   ├── variables.css
│   ├── workspace.css
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── workspace.js
│   ├── connections.js
│   ├── connectors.js
│   ├── elements.js
│   ├── properties.js
│   ├── storage.js
│   └── utils.js
└── tests/
    └── connections.test.mjs
```

| File | Responsibility |
| --- | --- |
| index.html | Editor structure, labelled controls and shared dialog |
| README.md / CONTRIBUTING.md | Operation and architecture / collaboration and review |
| logo.svg / favicon.svg | Header mark / browser tab icon |
| close.svg / cursor.svg / edit.svg | Panel dismissal / empty selection / title editing cue |
| connect.svg | Connect command |
| info.svg / panel.svg / plus.svg | About dialog / drawer toggles / new diagram |
| sample.svg / save.svg / trash.svg | Sample loading / local save / clear and delete |
| variables.css | Palette, borders and radius |
| style.css | Application shell, buttons, inspector and dialog |
| workspace.css | Grid surface, selection, scrolling and draggable nodes |
| responsive.css | Compact header, drawers and short-screen rules |
| app.js | Startup, state, commands, panel visibility and status |
| workspace.js | Placement, node lookup, pointer capture and movement |
| connections.js | Connection rules, validation and arrow paths, without DOM access |
| connectors.js | SVG arrow layer and arrow selection |
| elements.js | Shape metadata, sample content, SVG creation and label painting |
| properties.js | Inspector values and edit callbacks |
| storage.js | Snapshot validation, serialization and restoration |
| connections.test.mjs | Node tests for the connection rules and paths |
| utils.js | Board dimensions, IDs, bounds, foreground contrast and dialogs |

## Diagram data

A valid saved document looks like this. Coordinates refer to each element's bounding box in canvas pixels. IDs are stable across a save and reload.

```json
{
  "name": "Book request",
  "elements": [
    {"id":"306e478d102b402187a35702546ce56b","type":"terminal","x":46,"y":30,"label":"Start","color":"#ccfbf1"},
    {"id":"09e1713c5bf9450c8c6654a58b382ba1","type":"process","x":44,"y":145,"label":"Scan book","color":"#e0e7ff"},
    {"id":"6dc7c20edcfd488e822a097ba642acf1","type":"decision","x":32,"y":265,"label":"Available?","color":"#fef3c7"}
  ],
  "connections": [
    {"id":"5b1f0a86c2b94d0f8a3f1d2c7e604b95","from":"306e478d102b402187a35702546ce56b","to":"09e1713c5bf9450c8c6654a58b382ba1","label":""},
    {"id":"c07d9e3415aa4f6bb1d8e2f09a5c7d43","from":"09e1713c5bf9450c8c6654a58b382ba1","to":"6dc7c20edcfd488e822a097ba642acf1","label":"Found"}
  ]
}
```

A connection stores the IDs of its two shapes and a label of up to 24 characters. Arrow paths are worked out from the shape positions and are never saved. Two shapes can have one arrow in each direction, and a shape cannot connect to itself. `connections` is optional when loading, so diagrams saved before it existed still open.

The four type keys are `process`, `decision`, `terminal` and `text`. Geometry is determined by type. Names allow 60 characters and labels allow 32. Fills use six-digit hex colours. Labels are rendered as text.

## Pointer handling and coordinates

On primary pointer down, the workspace records the pointer ID and the offset inside the element. Pointer capture keeps move events directed to that button when the pointer leaves its bounds. Each move uses the current canvas rectangle from `getBoundingClientRect()`.

```text
x = clamp(round(clientX - boardLeft - grabX), 0, boardWidth - elementWidth)
y = clamp(round(clientY - boardTop  - grabY), 0, boardHeight - elementHeight)
```

For example, if the board starts at viewport X = −80, the pointer is at X = 220 and the grab offset is 20, the new X is 280. The rectangle already reflects scrolling. Adding the scroll offset again would shift the shape. Pointer up, cancellation or loss of capture ends the drag at the last valid position.

## Rendering lifecycle

1. Startup restores a validated diagram or creates a blank model. Shape tiles reuse the SVG geometry used by the canvas.
2. Insertion creates a unique ID and searches the visible area for a free position near its centre. On a crowded surface the new shape can overlap another. Drag it to separate them.
3. Selection highlights the button and updates the inspector and footer. Moving updates a CSS transform and coordinate readouts without rebuilding the canvas.
4. Arrows are drawn on one SVG layer under the shapes and recalculated whenever a shape moves. Each arrow takes the first simple right-angled path that avoids the other shapes. On a crowded canvas with no clear path it takes the direct one and can pass behind a shape.
5. Label and fill edits repaint the selected button. Deletion removes the corresponding model entry and DOM node. Replacing a diagram rebuilds the map and clears selection.

## Local storage

**Save replaces the previous snapshot** at `flowforge.diagram.v1` using JSON. Changes stay in memory until Save succeeds. Refreshing discards unsaved edits. Selection alone leaves the save state unchanged.

Loading checks the name, element array, unique IDs, supported types, coordinate bounds, label lengths, colours and connections. An unreadable snapshot opens a warning and a blank workspace without automatically overwriting the stored data. A failed write keeps the diagram open. Clearing browser site data removes the snapshot. Avoid storing sensitive information on shared devices.

## Design system

| Role | Colour |
| --- | --- |
| Background | `#F5F7FB` |
| Workspace | `#FFFFFF` |
| Primary actions | `#4F46E5` |
| Secondary status | `#14B8A6` |
| Text | `#172033` |
| Muted text | `#64748B` |
| Borders | `#E2E8F0` |
| Danger | `#DC2626` |
| Selection | `#818CF8` |

The desktop shell uses a 64px header, 240px library and 280px inspector. The 1600 × 1100px canvas keeps a fixed coordinate system. Panels become drawers at 1020px and below. The toolbar wraps into two rows at 780px and below. System fonts, compact property labels and 20px grid spacing keep the workspace readable.

## Automated tests

The connection rules and arrow paths have tests that use the runner built into Node.js 22.7 or later. Run them from the FlowForge directory. The app itself does not need Node.js.

```bash
node --test tests/connections.test.mjs
```

## Manual tests

| Action | Expected result |
| --- | --- |
| Open in a fresh browser profile | Blank workspace, zero elements and visible instructions |
| Add all four tile types | Four distinct selectable shapes and an accurate count |
| Click blank canvas | Outline disappears and inspector shows no selection |
| Drag a shape from its corner | The grabbed point stays under the pointer |
| Scroll both axes and drag again | No jump caused by scrolling |
| Drag a process past all edges | X stays within 0–1436 and Y within 0–1024 |
| Cancel a drag or release outside the shape | Subsequent pointer movement leaves the item in place |
| Enter a label such as `<b>Test</b>` | Literal characters appear without HTML formatting |
| Choose a black background | Text switches to white |
| Delete a selected shape | Count falls by one and selection clears |
| Rename, save and refresh | Title, labels, positions, fills and count return |
| Select a saved shape without moving it | Saved indicator stays unchanged |
| Edit and refresh without saving | The last saved version returns |
| Cancel Clear, then confirm Clear | First the diagram remains intact, then only the title remains |
| Connect two shapes, then drag each one | The arrow stays attached and goes around shapes in its way |
| Choose **Connect to another shape** and press Escape | No arrow is added and the first shape stays selected |
| Connect the same two shapes again | A message says they are already connected |
| Label an arrow, save and refresh | The arrow, its direction and its label return |
| Delete a shape that has arrows | Its arrows disappear and the others stay |
| Load the sample | Library checkout opens with seven elements and five connections |
| Edit the sample and cancel New | The sample and edit remain |
| Confirm New | Untitled workspace with zero elements |
| Open at 360px and 768px | Drawers open separately and can be dismissed |
| Open at 1280px | Both side panels can be toggled independently |
| Disable storage in a test profile and save | A warning appears and the open work remains editable |

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Tiles do not load | Use Live Server and check the browser console for module path errors. |
| A saved diagram appears absent | Check the browser profile, protocol, hostname and port used when saving. |
| The inspector is hidden | Select a shape and press Properties. |
| The canvas moves during a swipe | Begin the gesture on a shape to drag it, or on a blank area to scroll. |
| Save fails | Keep the tab open. Check site storage permission and available space, then retry. |

## Git and GitHub workflow

Read [CONTRIBUTING.md](CONTRIBUTING.md) before working in the repository. Check existing discussions, create a branch in your fork, test the behaviour and describe the results in the pull request against the JIT ACM repository. **Your pull request is your submission.**

## Acknowledgements

Developed for the JIT ACM Student Chapter’s 15 Days Dev Challenge 2026. The local SVG artwork and examples were created for FlowForge. Thanks to participants, mentors and reviewers for testing the editor and explaining their findings.

## MIT License

Copyright (c) 2026 FlowForge contributors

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
