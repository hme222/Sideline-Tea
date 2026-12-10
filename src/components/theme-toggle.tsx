"use client";

// Switches every token between its light and dark value by setting data-mode on <html>.
// The choice is remembered on this device; with no choice made, the device setting decides.
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const isDark =
      root.dataset.mode === "dark" ||
      (!root.dataset.mode &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    const next = isDark ? "light" : "dark";
    root.dataset.mode = next;
    try {
      localStorage.setItem("mode", next);
    } catch {
      // Private browsing can block storage. The switch still works for this visit.
    }
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle}>
      Light / dark
    </button>
  );
}
