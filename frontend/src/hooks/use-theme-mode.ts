import { useCallback, useEffect, useState } from "react";
import {
  DARK_CLASS,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  applyTheme,
  getInitialTheme,
  readStoredTheme,
  setTheme as setThemeOnDom,
  type ThemeMode,
} from "#/utils/theme";

/**
 * Reads the current theme, exposes a `toggleTheme` function, and keeps every
 * instance of the hook in the same tab in sync via a window-level CustomEvent
 * fired by `setTheme()`. Also reacts to cross-tab changes via the `storage`
 * event and to OS-level color-scheme changes when no explicit preference is
 * stored.
 */
export function useThemeMode() {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof document === "undefined") return "dark";
    return document.documentElement.classList.contains(DARK_CLASS)
      ? "dark"
      : "light";
  });

  // Reapply theme on mount in case React hydration wiped the attributes that
  // the pre-hydration script in `root.tsx` had set, and listen for theme
  // changes triggered by any other toggler in this tab.
  useEffect(() => {
    const applied = getInitialTheme();
    applyTheme(applied);
    if (applied !== theme) {
      setThemeState(applied);
    }

    const onThemeChange = (event: Event) => {
      const { detail } = event as CustomEvent<{ theme: ThemeMode }>;
      if (!detail) return;
      setThemeState(detail.theme);
    };
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);

    // React to the OS-level color-scheme preference changing when the user
    // hasn't explicitly picked a theme.
    const mql =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: light)")
        : null;
    const onSystemThemeChange = (event: MediaQueryListEvent) => {
      if (readStoredTheme()) return;
      const next: ThemeMode = event.matches ? "light" : "dark";
      applyTheme(next);
      setThemeState(next);
    };
    if (mql) {
      mql.addEventListener("change", onSystemThemeChange);
    }

    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
      if (mql) {
        mql.removeEventListener("change", onSystemThemeChange);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cross-tab sync: if another browser tab changes the theme via localStorage,
  // pick it up here too.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY || !event.newValue) return;
      if (event.newValue !== "light" && event.newValue !== "dark") return;
      const next = event.newValue;
      applyTheme(next);
      setThemeState(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      setThemeOnDom(next);
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
