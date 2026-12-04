(() => {
  "use strict";

  const STORAGE_KEY = "go-nexus-theme";
  const VALID_MODES = new Set(["auto", "light", "dark"]);
  const root = document.documentElement;
  const mediaQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function readSavedMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return VALID_MODES.has(saved) ? saved : "auto";
    } catch (_) {
      return "auto";
    }
  }

  function resolveTheme(mode) {
    if (mode === "light" || mode === "dark") return mode;
    return mediaQuery && mediaQuery.matches ? "dark" : "light";
  }

  function applyTheme(modeInput) {
    const mode = VALID_MODES.has(modeInput) ? modeInput : readSavedMode();
    const resolved = resolveTheme(mode);

    root.dataset.themeMode = mode;
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
    root.classList.toggle("dark", resolved === "dark");

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && !document.body?.classList.contains("season-page") && !document.body?.classList.contains("alola-page") && !document.body?.classList.contains("events-page")) {
      meta.setAttribute("content", resolved === "dark" ? "#060e1c" : "#f1f5fb");
    }

    window.dispatchEvent(new CustomEvent("gn-theme-change", {
      detail: { mode, theme: resolved }
    }));
  }

  function setMode(mode) {
    const next = VALID_MODES.has(mode) ? mode : "auto";
    try {
      if (next === "auto") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch (_) {}
    applyTheme(next);
    return next;
  }

  function cycleMode() {
    const current = readSavedMode();
    const order = ["auto", "dark", "light"];
    const next = order[(order.indexOf(current) + 1) % order.length];
    return setMode(next);
  }

  function loadMonetization() {
    if (document.querySelector('script[src^="monetization.js"]')) return;
    const script = document.createElement("script");
    script.src = "monetization.js?v=studio-v4-policy-links";
    script.defer = true;
    document.head.appendChild(script);
  }

  window.GoNexusTheme = {
    getMode: readSavedMode,
    getResolved: () => resolveTheme(readSavedMode()),
    setMode,
    cycleMode
  };

  applyTheme();
  loadMonetization();

  if (mediaQuery) {
    const onSystemChange = () => {
      if (readSavedMode() === "auto") applyTheme("auto");
    };
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", onSystemChange);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(onSystemChange);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => applyTheme(), { once: true });
  }
})();
