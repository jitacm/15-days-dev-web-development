"use strict";

import { byId } from "./utils.js";
import { shapes } from "./elements.js";

/* =====================================
   FLOWFORGE - PROPERTIES PANEL
===================================== */

// Display element coordinates
export function coordinates(item) {
  if (!item) return;

  byId("x").textContent = Math.round(item.x);
  byId("y").textContent = Math.round(item.y);
}

// Display selected element properties
export function inspect(item) {
  const hint = byId("hint");
  const fields = byId("fields");

  // Nothing selected
  hint.hidden = Boolean(item);
  fields.hidden = !item;

  if (!item) return;

  // Check whether the element type exists
  const shape = shapes[item.type];

  if (!shape) {
    console.error("Unknown element type:", item.type);
    return;
  }

  // Update properties panel
  byId("type").textContent = shape.name;

  byId("label").value = item.label || "";

  const color = /^#[0-9a-fA-F]{6}$/.test(item.color)
    ? item.color
    : shape.fill;

  byId("color").value = color;
  byId("hex").textContent = color.toUpperCase();

  coordinates(item);
}

// Connect properties panel events
export function bindProperties(change, remove) {

  const labelInput = byId("label");
  const colorInput = byId("color");
  const deleteButton = byId("delete");

  // Update element label
  labelInput.addEventListener("input", event => {
    const value = event.target.value.slice(0, 32);

    if (event.target.value !== value) {
      event.target.value = value;
    }

    change("label", value);
  });

  // Update element colour
  colorInput.addEventListener("input", event => {
    const value = event.target.value;

    byId("hex").textContent = value.toUpperCase();

    change("color", value);
  });

  // Delete selected element
  deleteButton.addEventListener("click", () => {
    if (typeof remove === "function") {
      remove();
    }
  });
}