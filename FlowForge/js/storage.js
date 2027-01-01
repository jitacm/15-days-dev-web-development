"use strict";

import { board } from "./utils.js";
import { shapes } from "./elements.js";

const key = "flowforge.diagram.v1";

/* =====================================
   FLOWFORGE - LOCAL STORAGE
===================================== */

// Validate diagram before saving or loading
export function validDiagram(data) {
  if (
    !data ||
    typeof data !== "object" ||
    typeof data.name !== "string" ||
    !data.name.trim() ||
    data.name.length > 60 ||
    !Array.isArray(data.elements)
  ) {
    return false;
  }

  const ids = new Set();

  return data.elements.every(item => {
    if (
      !item ||
      typeof item.id !== "string" ||
      !item.id.trim() ||
      ids.has(item.id) ||
      typeof item.type !== "string" ||
      !Object.hasOwn(shapes, item.type)
    ) {
      return false;
    }

    ids.add(item.id);

    const shape = shapes[item.type];

    return (
      Number.isInteger(item.x) &&
      item.x >= 0 &&
      item.x <= board.width - shape.width &&

      Number.isInteger(item.y) &&
      item.y >= 0 &&
      item.y <= board.height - shape.height &&

      typeof item.label === "string" &&
      item.label.length <= 32 &&

      typeof item.color === "string" &&
      /^#[0-9a-f]{6}$/i.test(item.color)
    );
  });
}

// Load saved diagram from browser storage
export function load() {
  try {
    const raw = localStorage.getItem(key);

    if (raw === null) {
      return null;
    }

    const diagram = JSON.parse(raw);

    if (!validDiagram(diagram)) {
      throw new Error("Saved diagram contains invalid data.");
    }

    return diagram;

  } catch (error) {
    console.error("FlowForge loading error:", error);

    throw new Error(
      "Unable to load your saved diagram. The saved data may be corrupted or browser storage may be unavailable."
    );
  }
}

// Save diagram to browser storage
export function save(diagram) {
  if (!validDiagram(diagram)) {
    throw new Error("Cannot save: diagram data is invalid.");
  }

  try {
    const data = JSON.stringify(diagram);

    localStorage.setItem(key, data);

    return true;

  } catch (error) {
    console.error("FlowForge saving error:", error);

    if (error.name === "QuotaExceededError") {
      throw new Error(
        "Browser storage is full. Please free some space and try again."
      );
    }

    throw new Error(
      "Unable to save the diagram. Check your browser storage settings."
    );
  }
}