"use strict";

/* =====================================
   FLOWFORGE - UTILITY FUNCTIONS
===================================== */

// Get HTML element by ID
export const byId = id => {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`HTML element with ID "${id}" was not found.`);
  }

  return element;
};

// Keep a value within given limits
export const clamp = (value, max) => {
  return Math.max(0, Math.min(value, max));
};

// Canvas dimensions
export const board = {
  width: 1600,
  height: 1100
};

// Generate unique element ID
export function uniqueId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback for browsers without randomUUID
  return Array.from(
    crypto.getRandomValues(new Uint32Array(4)),
    value => value.toString(16).padStart(8, "0")
  ).join("");
}

// Choose readable text colour based on background colour
export function ink(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) {
    return "#000000";
  }

  const values = hex.slice(1).match(/../g).map(pair => {
    const channel = parseInt(pair, 16) / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  const brightness =
    values[0] * 0.2126 +
    values[1] * 0.7152 +
    values[2] * 0.0722;

  return brightness > 0.179 ? "#000000" : "#FFFFFF";
}

// Display confirmation dialog
export function promptUser(title, message, action, accept) {
  const dialog = byId("dialog");

  if (dialog.open) {
    return;
  }

  byId("prompt").textContent = title;
  byId("message").textContent = message;
  byId("confirm").textContent = action;

  // Show cancel button only when confirmation needs it
  const cancel = dialog.querySelector('[value="cancel"]');

  if (cancel) {
    cancel.hidden = !accept;
  }

  dialog.returnValue = "";

  dialog.onclose = () => {
    if (dialog.returnValue === "confirm" && typeof accept === "function") {
      accept();
    }
  };

  dialog.showModal();
}