"use client";

import { useEffect } from "react";
import { loadSettings } from "@/lib/conversations";

/** Applies the persisted theme (or system preference) to <html data-theme>. */
export function useThemeSync() {
  useEffect(() => {
    function apply() {
      const settings = loadSettings();
      const resolved =
        settings.theme === "system"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : settings.theme;
      document.documentElement.setAttribute("data-theme", resolved);
    }

    apply();

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    mql.addEventListener("change", apply);

    // Re-apply when Settings page writes to localStorage in another tab/view.
    window.addEventListener("storage", apply);

    // Poll-free same-tab sync: settings page calls this via a custom event.
    window.addEventListener("nexa:settings-changed", apply);

    return () => {
      mql.removeEventListener("change", apply);
      window.removeEventListener("storage", apply);
      window.removeEventListener("nexa:settings-changed", apply);
    };
  }, []);
}
