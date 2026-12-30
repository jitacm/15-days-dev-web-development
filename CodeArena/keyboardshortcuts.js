/**
 * CodeArena - Keyboard Shortcuts
 * Feature: Run code using Ctrl + Enter
 */

(function () {
  "use strict";

  document.addEventListener("keydown", function (event) {
    // Ctrl + Enter or Cmd + Enter
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key === "Enter"
    ) {
      event.preventDefault();

      const runButton = document.querySelector(
        '#runBtn, #run-btn, .run-btn, [data-action="run"]'
      );

      if (runButton && !runButton.disabled) {
        runButton.click();
      } else {
        console.warn("CodeArena: Run button not found.");
      }
    }
  });

  console.log("CodeArena keyboard shortcuts loaded!");

})();
