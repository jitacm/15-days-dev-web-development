/* RouteWise Dark Mode / Light Mode */

(() => {
  const STORAGE_KEY = "routewise-theme";

  const savedTheme = localStorage.getItem(STORAGE_KEY);
  const initialTheme = savedTheme === "dark" ? "dark" : "light";

  const style = document.createElement("style");

  style.textContent = `
    html[data-routewise-theme="dark"] {
      color-scheme: dark;
      background: #111827;
    }

    html[data-routewise-theme="dark"] body {
      background: #111827 !important;
      color: #f3f4f6 !important;
    }

    html[data-routewise-theme="dark"] body
    :where(header, nav, main, section, article, footer,
    .card, .container, table, th, td, input, select, textarea) {
      background-color: #1f2937;
      color: #f3f4f6;
      border-color: #374151;
    }

    html[data-routewise-theme="dark"] a {
      color: #93c5fd;
    }

    #routewise-theme-toggle {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 99999;
      border: none;
      border-radius: 30px;
      padding: 12px 16px;
      background: #2563eb;
      color: white;
      font-size: 14px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 4px 14px #0004;
    }
  `;

  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "routewise-theme-toggle";
  button.type = "button";

  function applyTheme(theme) {
    document.documentElement.setAttribute(
      "data-routewise-theme",
      theme
    );

    localStorage.setItem(STORAGE_KEY, theme);

    button.textContent =
      theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
  }

  button.addEventListener("click", () => {
    const current = document.documentElement.getAttribute(
      "data-routewise-theme"
    );

    applyTheme(current === "dark" ? "light" : "dark");
  });

  function init() {
    document.body.appendChild(button);
    applyTheme(initialTheme);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
