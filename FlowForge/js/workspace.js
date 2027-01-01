
"use strict";

/* ==========================================
   FLOWFORGE - WORKSPACE ENGINE
   Shape placement, selection and dragging
   ========================================== */

import { byId, clamp, board } from "./utils.js";

import {
    shapes,
    makeNode,
    paint
} from "./elements.js";


export function workspace(select, moved) {

    /* ======================================
       1. WORKSPACE REFERENCES
       ====================================== */

    const surface = byId("board");
    const view = byId("viewport");

    const nodes = new Map();

    let drag = null;

    surface.style.width = `${board.width}px`;
    surface.style.height = `${board.height}px`;


    /* ======================================
       2. VALIDATE ELEMENT
       ====================================== */

    function validItem(item) {

        return Boolean(
            item &&
            typeof item.id === "string" &&
            item.id.length > 0 &&
            shapes[item.type]
        );

    }


    /* ======================================
       3. POSITION ELEMENT
       ====================================== */

    function place(item, x, y) {

        const shape = shapes[item.type];

        item.x = clamp(
            Math.round(x),
            board.width - shape.width
        );

        item.y = clamp(
            Math.round(y),
            board.height - shape.height
        );

    }


    /* ======================================
       4. UPDATE ELEMENT POSITION
       ====================================== */

    function updatePosition(node, item) {

        node.style.transform =
            `translate(${item.x}px, ${item.y}px)`;

    }


    /* ======================================
       5. STOP DRAGGING
       ====================================== */

    function stopDrag(event, item) {

        if (!drag) return;

        if (
            drag.pointer !== event.pointerId ||
            drag.item !== item
        ) {
            return;
        }

        drag = null;

    }


    /* ======================================
       6. ADD ELEMENT TO CANVAS
       ====================================== */

    function add(item) {

        if (!validItem(item)) {
            throw new Error("Invalid workflow component.");
        }

        if (nodes.has(item.id)) {
            throw new Error("Duplicate component ID.");
        }

        const node = makeNode(item);

        nodes.set(item.id, node);

        surface.append(node);


        /* ----------------------------------
           Initial position
           ---------------------------------- */

        updatePosition(node, item);


        /* ----------------------------------
           Select element
           ---------------------------------- */

        node.addEventListener("click", () => {

            select(item);

        });


        /* ----------------------------------
           Pointer down
           ---------------------------------- */

        node.addEventListener("pointerdown", event => {

            if (
                drag ||
                !event.isPrimary ||
                event.button !== 0
            ) {
                return;
            }

            const rect = node.getBoundingClientRect();

            drag = {

                item,

                pointer: event.pointerId,

                dx: event.clientX - rect.left,

                dy: event.clientY - rect.top

            };

            try {

                node.setPointerCapture(event.pointerId);

            } catch (error) {

                console.warn("Pointer capture unavailable:", error);

                drag = null;

                return;

            }

            select(item);

        });


        /* ----------------------------------
           Pointer movement
           ---------------------------------- */

        node.addEventListener("pointermove", event => {

            if (
                !drag ||
                drag.pointer !== event.pointerId ||
                drag.item !== item
            ) {
                return;
            }

            const rect = surface.getBoundingClientRect();

            const previousX = item.x;
            const previousY = item.y;

            const newX =
                event.clientX - rect.left - drag.dx;

            const newY =
                event.clientY - rect.top - drag.dy;

            place(item, newX, newY);

            // Update only when position changes.
            if (
                previousX !== item.x ||
                previousY !== item.y
            ) {

                updatePosition(node, item);

                moved(item);

            }

        });


        /* ----------------------------------
           End pointer interaction
           ---------------------------------- */

        for (const eventName of [
            "pointerup",
            "pointercancel",
            "lostpointercapture"
        ]) {

            node.addEventListener(eventName, event => {

                stopDrag(event, item);

            });

        }


        /* ----------------------------------
           Keyboard accessibility
           ---------------------------------- */

        node.addEventListener("keydown", event => {

            if (!event.altKey) return;

            const step = event.shiftKey ? 20 : 5;

            let newX = item.x;
            let newY = item.y;

            switch (event.key) {

                case "ArrowLeft":
                    newX -= step;
                    break;

                case "ArrowRight":
                    newX += step;
                    break;

                case "ArrowUp":
                    newY -= step;
                    break;

                case "ArrowDown":
                    newY += step;
                    break;

                default:
                    return;

            }

            event.preventDefault();

            const oldX = item.x;
            const oldY = item.y;

            place(item, newX, newY);

            if (oldX !== item.x || oldY !== item.y) {

                updatePosition(node, item);

                moved(item);

            }

        });

    }


    /* ======================================
       7. CLEAR SELECTION ON EMPTY CANVAS
       ====================================== */

    surface.addEventListener("pointerdown", event => {

        if (
            !drag &&
            event.target === surface
        ) {

            select(null);

        }

    });


    /* ======================================
       8. FIND EMPTY POSITION
       ====================================== */

    function findPosition(item) {

        const shape = shapes[item.type];

        const centerX =
            view.scrollLeft +
            (view.clientWidth - shape.width) / 2;

        const centerY =
            view.scrollTop +
            (view.clientHeight - shape.height) / 2;

        const existing = [];

        const surfaceRect = surface.getBoundingClientRect();

        for (const node of nodes.values()) {

            const rect = node.getBoundingClientRect();

            existing.push({

                left: rect.left - surfaceRect.left,

                top: rect.top - surfaceRect.top,

                right: rect.right - surfaceRect.left,

                bottom: rect.bottom - surfaceRect.top

            });

        }


        // Search near the visible canvas centre.
        const candidates = [];

        for (
            let y = Math.max(0, Math.round(view.scrollTop + 10));
            y + shape.height <= Math.min(board.height, view.scrollTop + view.clientHeight);
            y += 20
        ) {

            for (
                let x = Math.max(0, Math.round(view.scrollLeft + 10));
                x + shape.width <= Math.min(board.width, view.scrollLeft + view.clientWidth);
                x += 20
            ) {

                candidates.push({

                    x,

                    y,

                    distance: Math.hypot(
                        x - centerX,
                        y - centerY
                    )

                });

            }

        }


        candidates.sort((a, b) => a.distance - b.distance);


        // Find a position without overlapping existing shapes.
        const spot = candidates.find(position => {

            return existing.every(box => {

                const gap = 8;

                return (

                    position.x + shape.width + gap <= box.left ||

                    position.x >= box.right + gap ||

                    position.y + shape.height + gap <= box.top ||

                    position.y >= box.bottom + gap

                );

            });

        });


        // Use centre with a small offset if no free space exists.
        const offset = (nodes.size % 5) * 14;

        return {

            x: spot ? spot.x : centerX + offset,

            y: spot ? spot.y : centerY + offset

        };

    }


    /* ======================================
       9. INSERT NEW ELEMENT
       ====================================== */

    function insert(item) {

        if (!validItem(item)) {

            throw new Error("Cannot insert invalid component.");

        }

        if (nodes.has(item.id)) {

            throw new Error("Component already exists.");

        }

        const position = findPosition(item);

        place(
            item,
            position.x,
            position.y
        );

        add(item);

        const node = nodes.get(item.id);

        node.scrollIntoView({

            block: "nearest",

            inline: "nearest"

        });

    }


    /* ======================================
       10. RESET WORKSPACE
       ====================================== */

    function reset(items) {

        if (!Array.isArray(items)) {

            throw new Error("Invalid element collection.");

        }

        drag = null;

        nodes.clear();

        surface.replaceChildren();

        view.scrollTo({

            left: 0,

            top: 0,

            behavior: "instant"

        });


        // Check for duplicate IDs before rendering.
        const ids = new Set();

        for (const item of items) {

            if (!validItem(item) || ids.has(item.id)) {

                throw new Error("Invalid or duplicate diagram element.");

            }

            ids.add(item.id);

        }


        items.forEach(item => {

            place(item, item.x, item.y);

            add(item);

        });


        if (items.length > 0) {

            nodes.get(items[0].id).scrollIntoView({

                block: "nearest",

                inline: "nearest"

            });

        }

    }


    /* ======================================
       11. HIGHLIGHT SELECTED ELEMENT
       ====================================== */

    function highlight(item) {

        for (const [id, node] of nodes) {

            const active = id === item?.id;

            node.setAttribute(
                "aria-pressed",
                String(active)
            );

            node.classList.toggle(
                "selected",
                active
            );

        }

    }


    /* ======================================
       12. REMOVE ELEMENT
       ====================================== */

    function remove(item) {

        if (!item || !nodes.has(item.id)) return;

        const node = nodes.get(item.id);

        if (drag?.item === item) {

            drag = null;

        }

        if (node.hasPointerCapture?.(drag?.pointer)) {

            node.releasePointerCapture(drag.pointer);

        }

        node.remove();

        nodes.delete(item.id);

    }


    /* ======================================
       13. UPDATE ELEMENT
       ====================================== */

    function update(item) {

        if (!validItem(item)) return;

        const node = nodes.get(item.id);

        if (!node) return;

        paint(node, item);

        updatePosition(node, item);

    }


    /* ======================================
       14. PUBLIC WORKSPACE API
       ====================================== */

    return {

        insert,

        reset,

        highlight,

        remove,

        update

    };

}

/* ==========================================
   END OF WORKSPACE.JS
   ========================================== */
