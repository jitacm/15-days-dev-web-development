
"use strict";

/* ==========================================
   FLOWFORGE - VISUAL WORKFLOW BUILDER
   Main Application Controller
   ========================================== */

import { byId, board, promptUser } from "./utils.js";

import {
    shapes,
    preview,
    createElement,
    sampleDiagram
} from "./elements.js";

import { workspace } from "./workspace.js";

import {
    inspect,
    coordinates,
    bindProperties
} from "./properties.js";

import { load, save } from "./storage.js";


/* ==========================================
   1. APPLICATION STATE
   ========================================== */

const blank = () => ({
    name: "Untitled diagram",
    elements: []
});

const nameInput = byId("name");

const compact = window.matchMedia("(max-width: 1020px)");

let diagram = blank();
let selected = null;
let dirty = false;
let initialized = false;


/* ==========================================
   2. WORKSPACE INITIALIZATION
   ========================================== */

const canvas = workspace(
    select,
    item => {
        coordinates(item);

        // Mark diagram as modified after movement.
        if (!dirty) {
            changed();
        }
    }
);


/* ==========================================
   3. STATUS MANAGEMENT
   ========================================== */

function status(isSaved, message = "") {

    document.body.classList.toggle("saved", isSaved);

    byId("state").textContent = isSaved
        ? "Saved"
        : "Unsaved";

    byId("local").textContent = message ||
        (isSaved ? "Saved locally" : "Unsaved changes");

}


/* ==========================================
   4. CHANGE TRACKING
   ========================================== */

function changed() {

    dirty = true;

    status(false);

}


/* ==========================================
   5. UPDATE DIAGRAM SUMMARY
   ========================================== */

function summary() {

    const count = diagram.elements.length;

    // Empty canvas message.
    byId("empty").hidden = count > 0;

    // Element count.
    byId("count").textContent =
        `${count} ${count === 1 ? "element" : "elements"}`;

    // Current selection.
    byId("selection").textContent = selected
        ? `${shapes[selected.type].name} · ${selected.label || "Unlabelled"}`
        : "No selection";

    // Clear button state.
    byId("clear").disabled = count === 0;

}


/* ==========================================
   6. ELEMENT SELECTION
   ========================================== */

function select(item) {

    selected = item;

    canvas.highlight(item);

    inspect(item);

    summary();

}


/* ==========================================
   7. OPEN / RESET DIAGRAM
   ========================================== */

function openDiagram(data) {

    if (!data || !Array.isArray(data.elements)) {
        throw new Error("Invalid diagram data");
    }

    diagram = data;

    nameInput.value = data.name || "Untitled diagram";

    canvas.reset(data.elements);

    select(null);

    summary();

}


/* ==========================================
   8. SIDE PANEL MANAGEMENT
   ========================================== */

function panels(left, right) {

    const library = byId("library");
    const inspector = byId("inspector");
    const shade = byId("shade");

    library.hidden = !left;
    inspector.hidden = !right;

    byId("left").setAttribute(
        "aria-expanded",
        String(left)
    );

    byId("right").setAttribute(
        "aria-expanded",
        String(right)
    );

    // Show backdrop on compact screens.
    const overlay = compact.matches && (left || right);

    shade.hidden = !overlay;

    // Prevent interaction with canvas behind an open drawer.
    byId("empty").inert = overlay;
    byId("viewport").inert = overlay;

    if (overlay) {

        const activePanel = left ? library : inspector;

        activePanel.querySelector("button").focus();

    }

}


/* ==========================================
   9. CLOSE SIDE PANELS
   ========================================== */

function closePanel(side) {

    const libraryOpen = !byId("library").hidden;
    const inspectorOpen = !byId("inspector").hidden;

    panels(
        side !== "left" && libraryOpen,
        side !== "right" && inspectorOpen
    );

    byId(side).focus();

}


function closeOverlay() {

    if (byId("shade").hidden) return;

    if (!byId("library").hidden) {
        closePanel("left");
    } else {
        closePanel("right");
    }

}


/* ==========================================
   10. PANEL EVENT LISTENERS
   ========================================== */

byId("left").addEventListener("click", () => {

    panels(
        byId("library").hidden,
        !compact.matches && !byId("inspector").hidden
    );

});


byId("right").addEventListener("click", () => {

    panels(
        !compact.matches && !byId("library").hidden,
        byId("inspector").hidden
    );

});


byId("library")
    .querySelector("[data-close]")
    .addEventListener("click", () => closePanel("left"));


byId("inspector")
    .querySelector("[data-close]")
    .addEventListener("click", () => closePanel("right"));


byId("shade").addEventListener("click", closeOverlay);


/* ==========================================
   11. KEYBOARD SUPPORT
   ========================================== */

document.addEventListener("keydown", event => {

    if (event.key === "Escape" && !byId("dialog").open) {

        closeOverlay();

    }

});


/* ==========================================
   12. RESPONSIVE LAYOUT
   ========================================== */

function layout() {

    if (compact.matches) {

        panels(false, false);

    } else {

        panels(true, true);

    }

}


compact.addEventListener("change", layout);

layout();


/* ==========================================
   13. COMPONENT LIBRARY
   ========================================== */

function createTiles() {

    const container = byId("tiles");

    container.replaceChildren();

    for (const [type, shape] of Object.entries(shapes)) {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "component-tile";

        button.title = `Add ${shape.name}`;

        button.append(
            preview(type),
            document.createTextNode(shape.name)
        );

        button.addEventListener("click", () => {

            closeOverlay();

            try {

                const item = createElement(type, 0, 0);

                diagram.elements.push(item);

                canvas.insert(item);

                select(item);

                changed();

            } catch (error) {

                console.error("Component creation failed:", error);

                promptUser(
                    "Unable to add component",
                    "Something went wrong while creating this shape.",
                    "Close"
                );

            }

        });

        container.append(button);

    }

}

createTiles();


/* ==========================================
   14. PROPERTIES MANAGEMENT
   ========================================== */

bindProperties(

    // Update property.
    (field, value) => {

        if (!selected) return;

        selected[field] = value;

        canvas.update(selected);

        summary();

        changed();

    },

    // Delete selected component.
    () => {

        if (!selected) return;

        const id = selected.id;

        canvas.remove(selected);

        diagram.elements = diagram.elements.filter(
            item => item.id !== id
        );

        select(null);

        changed();

        closeOverlay();

    }

);


/* ==========================================
   15. DIAGRAM RENAMING
   ========================================== */

nameInput.addEventListener("input", () => {

    diagram.name = nameInput.value.trim() || "Untitled diagram";

    changed();

});


nameInput.addEventListener("blur", () => {

    nameInput.value = diagram.name;

});


/* ==========================================
   16. NEW DIAGRAM / LOAD SAMPLE
   ========================================== */

function replace(title, action, factory) {

    closeOverlay();

    const apply = () => {

        try {

            openDiagram(factory());

            changed();

        } catch (error) {

            console.error("Diagram replacement failed:", error);

            promptUser(
                "Operation failed",
                "The requested diagram could not be opened.",
                "Close"
            );

        }

    };

    if (dirty) {

        promptUser(
            title,
            "Unsaved edits will be discarded. Your previous local save will remain unchanged.",
            action,
            apply
        );

    } else {

        apply();

    }

}


/* ==========================================
   17. NEW BUTTON
   ========================================== */

byId("new").addEventListener("click", () => {

    replace(
        "Start a new diagram?",
        "New diagram",
        blank
    );

});


/* ==========================================
   18. SAMPLE WORKFLOW BUTTON
   ========================================== */

function loadSample() {

    replace(
        "Load the sample?",
        "Load sample",
        sampleDiagram
    );

}


byId("sample").addEventListener("click", loadSample);

byId("try").addEventListener("click", loadSample);


/* ==========================================
   19. CLEAR WORKSPACE
   ========================================== */

byId("clear").addEventListener("click", () => {

    if (diagram.elements.length === 0) return;

    closeOverlay();

    promptUser(
        "Clear workspace?",
        "Remove every element from this diagram? The diagram name will stay the same.",
        "Clear",
        () => {

            openDiagram({
                name: diagram.name,
                elements: []
            });

            changed();

        }
    );

});


/* ==========================================
   20. ABOUT FLOWFORGE
   ========================================== */

byId("about").addEventListener("click", () => {

    promptUser(
        "About FlowForge",

        "Visual Workflow Builder · JIT ACM 15 Days Dev Challenge 2026. Add shapes, drag them across the canvas, edit their properties and save your workflow locally in your browser.",

        "Close"
    );

});


/* ==========================================
   21. SAVE DIAGRAM
   ========================================== */

byId("save").addEventListener("click", () => {

    try {

        // Save current diagram.
        save(diagram);

        dirty = false;

        status(true, "Saved locally");

    } catch (error) {

        console.error("Save failed:", error);

        status(false, "Save failed");

        promptUser(
            "Could not save",
            "Your diagram is still open. Check browser storage permissions and available space, then try again.",
            "Close"
        );

    }

});


/* ==========================================
   22. CANVAS DIMENSIONS
   ========================================== */

byId("size").textContent =
    `${board.width} × ${board.height} px`;


/* ==========================================
   23. APPLICATION STARTUP
   ========================================== */

function initialize() {

    if (initialized) return;

    initialized = true;

    try {

        const savedDiagram = load();

        openDiagram(savedDiagram || blank());

        dirty = false;

        status(
            Boolean(savedDiagram),
            savedDiagram ? "Saved locally" : "New diagram"
        );

    } catch (error) {

        console.error("Diagram restoration failed:", error);

        openDiagram(blank());

        dirty = false;

        status(false, "Could not restore");

        promptUser(
            "Could not restore",
            "The saved data is unreadable or unavailable. A blank diagram is open. Saving may replace the existing saved copy.",
            "Close"
        );

    }

}


// Start application.
initialize();


/* ==========================================
   END OF FLOWFORGE APP.JS
   ========================================== */
