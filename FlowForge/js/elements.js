
"use strict";

/* ==========================================
   FLOWFORGE - ELEMENTS MODULE
   Shapes, SVG previews and rendering
   ========================================== */

import { ink, uniqueId } from "./utils.js";


/* ==========================================
   1. SHAPE DEFINITIONS
   ========================================== */

export const shapes = {

    process: {
        name: "Process",
        width: 164,
        height: 76,
        fill: "#e0e7ff",
        stroke: "#6366f1"
    },

    decision: {
        name: "Decision",
        width: 188,
        height: 140,
        fill: "#fef3c7",
        stroke: "#d97706"
    },

    terminal: {
        name: "Start / End",
        width: 160,
        height: 68,
        fill: "#ccfbf1",
        stroke: "#0d9488"
    },

    text: {
        name: "Text",
        width: 172,
        height: 72,
        fill: "#f1f5f9",
        stroke: "#94a3b8"
    }

};


/* ==========================================
   2. CONSTANTS
   ========================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

const MAX_LABEL_LENGTH = 32;

const DEFAULT_COLOR = "#e0e7ff";


/* ==========================================
   3. VALIDATION HELPERS
   ========================================== */

function validType(type) {

    return Object.prototype.hasOwnProperty.call(
        shapes,
        type
    );

}


function validColor(color) {

    return typeof color === "string" &&
        /^#[0-9a-fA-F]{6}$/.test(color);

}


function safeLabel(label) {

    return String(label ?? "")
        .slice(0, MAX_LABEL_LENGTH);

}


function getShape(type) {

    if (!validType(type)) {

        throw new Error(`Unknown component type: ${type}`);

    }

    return shapes[type];

}


/* ==========================================
   4. CREATE NEW ELEMENT
   ========================================== */

export function createElement(
    type,
    x = 0,
    y = 0,
    label
) {

    const shape = getShape(type);

    const itemLabel = safeLabel(
        label ?? shape.name
    );

    return {

        id: uniqueId(),

        type,

        x: Number.isFinite(x) ? Math.round(x) : 0,

        y: Number.isFinite(y) ? Math.round(y) : 0,

        label: itemLabel,

        color: shape.fill

    };

}


/* ==========================================
   5. SAMPLE WORKFLOW
   ========================================== */

export function sampleDiagram() {

    return {

        name: "Library Checkout Workflow",

        elements: [

            createElement(
                "text",
                40,
                30,
                "Library Desk"
            ),

            createElement(
                "terminal",
                46,
                135,
                "Start"
            ),

            createElement(
                "process",
                44,
                243,
                "Scan Book"
            ),

            createElement(
                "decision",
                32,
                355,
                "Available?"
            ),

            createElement(
                "process",
                44,
                534,
                "Yes - Issue Book"
            ),

            createElement(
                "terminal",
                46,
                650,
                "End"
            ),

            createElement(
                "process",
                276,
                387,
                "No - Reserve Book"
            )

        ]

    };

}


/* ==========================================
   6. CREATE SVG ELEMENT
   ========================================== */

function svgElement(name) {

    return document.createElementNS(
        SVG_NS,
        name
    );

}


/* ==========================================
   7. CREATE SHAPE PREVIEW
   ========================================== */

export function preview(type) {

    const shape = getShape(type);

    const {
        width,
        height,
        fill,
        stroke
    } = shape;


    // Main SVG.
    const svg = svgElement("svg");

    svg.setAttribute(
        "viewBox",
        `0 0 ${width} ${height}`
    );

    svg.setAttribute("width", width);

    svg.setAttribute("height", height);

    svg.setAttribute("aria-hidden", "true");

    svg.setAttribute("focusable", "false");


    // Create the shape outline.
    let outline;

    if (type === "decision") {

        outline = svgElement("polygon");

        outline.setAttribute(
            "points",
            `94,4 184,70 94,136 4,70`
        );

    } else {

        outline = svgElement("rect");

        outline.setAttribute("x", "4");

        outline.setAttribute("y", "4");

        outline.setAttribute(
            "width",
            width - 8
        );

        outline.setAttribute(
            "height",
            height - 8
        );

        outline.setAttribute(
            "rx",
            type === "terminal" ? "30" : "7"
        );

        if (type === "text") {

            outline.setAttribute(
                "stroke-dasharray",
                "6 4"
            );

        }

    }


    // Shape styling.
    outline.setAttribute("fill", fill);

    outline.setAttribute("stroke", stroke);

    outline.setAttribute("stroke-width", "2");

    outline.setAttribute("stroke-linejoin", "round");


    svg.append(outline);

    return svg;

}


/* ==========================================
   8. PAINT / UPDATE ELEMENT
   ========================================== */

export function paint(node, item) {

    if (!node || !item) return;

    const shape = getShape(item.type);

    const svg = node.querySelector("svg");

    const outline = svg?.firstElementChild;

    const label = node.querySelector("span");


    if (!outline || !label) {

        throw new Error("Invalid component structure.");

    }


    // Safe label and colour.
    const text = safeLabel(item.label);

    const color = validColor(item.color)
        ? item.color
        : shape.fill;


    // Keep the model consistent.
    item.label = text;

    item.color = color;


    // Position.
    node.style.transform =
        `translate(${item.x}px, ${item.y}px)`;


    // Background colour.
    outline.setAttribute("fill", color);


    // Automatic text contrast.
    node.style.color = ink(color);


    // Component label.
    label.textContent = text;


    // Responsive label sizing.
    const fontSize = text.length > 24
        ? "11px"
        : text.length > 16
            ? "12px"
            : "14px";

    label.style.fontSize = fontSize;

    label.style.lineHeight = "17px";


    // Accessibility.
    node.setAttribute(
        "aria-label",
        `${shape.name}: ${text || "Unlabelled"}`
    );

    node.setAttribute(
        "title",
        `${shape.name} - ${text || "Unlabelled"}`
    );

    node.dataset.type = item.type;

}


/* ==========================================
   9. CREATE WORKSPACE NODE
   ========================================== */

export function makeNode(item) {

    if (!item || !validType(item.type)) {

        throw new Error("Cannot create an invalid component.");

    }

    const shape = shapes[item.type];


    // Create button.
    const node = document.createElement("button");

    node.type = "button";

    node.className = `node ${item.type}`;


    // Dimensions.
    node.style.width = `${shape.width}px`;

    node.style.height = `${shape.height}px`;


    // Accessibility.
    node.setAttribute("aria-pressed", "false");

    node.setAttribute(
        "aria-label",
        `${shape.name}: ${item.label || "Unlabelled"}`
    );


    // SVG preview.
    const icon = preview(item.type);

    // Text container.
    const label = document.createElement("span");

    label.className = "node-label";

    node.append(icon, label);


    // Apply visual properties.
    paint(node, item);


    return node;

}


/* ==========================================
   10. END OF ELEMENTS MODULE
   ========================================== */
